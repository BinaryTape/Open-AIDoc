---
status: beta
---

# A2A 伺服器

--8<-- "versioning-snippets.md:beta"

A2A 伺服器透過 A2A 協定公開你的代理（agent）。
它接收來自 A2A 用戶端的請求、執行你的代理邏輯、追蹤代理處理的任務，
並將結果串流回傳。
它實作了 [A2A 協定規格](https://a2a-protocol.org/v1.0.1/specification/) 1.0 版。

若要先嘗試最小化伺服器，請參閱[快速入門](../getting-started.md)。

## 相依性 {id="dependencies"}

A2A 相依性**未**包含在 `koog-agents` 中。若要使用 A2A 伺服器，請將以下相依性新增至你的 `build.gradle.kts`：

```kotlin
dependencies {
    // A2A 伺服器及其記憶體內存儲
    implementation("ai.koog:a2a-server:$koogVersion")

    // HTTP JSON-RPC 傳輸與 Ktor 路由
    // (若要使用其他伺服器架構，請改為相依 a2a-transport-core-jsonrpc)
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 伺服器引擎（選擇符合你需求的引擎）以及用於串流的 Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

## 伺服器運作方式 {id="how-the-server-works"}

伺服器將傳輸層連接至你的代理邏輯：

```mermaid
flowchart LR
    Client["A2A 用戶端"] --> Transport["伺服器傳輸"]
    Transport --> Server["A2AServer"]
    Server -->|"每則訊息一個回合"| Executor["AgentExecutor"]
    Executor -->|"事件"| Processor["TurnEventProcessor"]
    Processor --> Storage[("TaskStorage")]
    Processor --> Streams["任務串流"]
    Processor --> Push["推送通知"]
```

<!--- CLEAR -->

* **伺服器傳輸**接收來自用戶端的請求，將其傳遞給伺服器，
  並將回應傳回。Koog 提供 JSON-RPC 傳輸，你可以搭配 Ktor 路由或其他架構透過 HTTP 提供服務。請參閱 [HTTP 傳輸](transport.md)。
* [`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) 驗證每個請求並實作
  A2A 操作：傳送訊息、讀取、列出與取消任務、訂閱任務，
  以及管理推送通知設定。
* 啟動或接續任務的訊息會開始一個**回合 (turn)**：
  伺服器呼叫一次你的 [`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor)。
  伺服器會一次執行任務的一個回合。
  請參閱[代理執行器](agent-executor.md)。
* 執行器透過 [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor) 傳送事件。
  處理器檢查事件、將其儲存於任務存儲中，
  並將其傳遞給關注該任務的每個用戶端。

## 完整伺服器設定 {id="complete-server-setup"}

以下範例從頭開始執行一個 A2A 伺服器。執行器建立任務，工作一秒鐘，
然後完成任務。

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.AgentSkill
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE
import kotlinx.coroutines.delay

-->
```kotlin
fun main() {
    // 1. 建立包含代理邏輯的代理執行器
    val agentExecutor = object : AgentExecutor {
        override suspend fun execute(
            context: RequestContext<SendMessageRequest>,
            eventProcessor: TurnEventProcessor
        ) {
            // 建立任務；伺服器會將使用者訊息新增至其歷程記錄中
            eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)

            // 模擬一些工作
            delay(1000)

            // 附帶回覆以完成任務
            eventProcessor.sendStatusUpdate(
                TaskState.TASK_STATE_COMPLETED,
                eventProcessor.agentMessage(listOf(TextPart("Task completed successfully!"))),
            )
        }
    }

    // 2. 使用代理卡（agent card）描述代理
    val agentCard = AgentCard(
        name = "Worker Agent",
        description = "An agent that completes a task after some work",
        version = "1.0.0",
        supportedInterfaces = listOf(
            AgentInterface(
                url = "http://localhost:8080/a2a",
                protocolBinding = TransportProtocol.JSONRPC,
                protocolVersion = "1.0",
            )
        ),
        capabilities = AgentCapabilities(streaming = true),
        defaultInputModes = listOf("text/plain"),
        defaultOutputModes = listOf("text/plain"),
        skills = listOf(
            AgentSkill(
                id = "work",
                name = "Work",
                description = "Completes a task",
                tags = listOf("work"),
            )
        ),
    )

    // 3. 建立 A2A 伺服器（或其擴充版本）
    val a2aServer = A2AServer(agentExecutor, agentCard)

    // 4. 在伺服器之上建立 JSON-RPC 傳輸
    val transport = JsonRpcServerTransport(a2aServer)

    // 5. 使用 Ktor 提供傳輸與代理卡服務
    embeddedServer(CIO, port = 8080) {
        install(SSE) // 串流支援所需

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-server-01.kt -->

若要在現有的 Ktor 應用程式中提供代理服務，請將相同的路由掛載到其 `routing` 區塊中。

Ktor 並非必要。`JsonRpcServerTransport` 不依賴任何 HTTP 架構，
因此你可以使用其他架構（例如 Spring）來提供代理服務，
請參閱[使用其他伺服器架構](transport.md#use-another-server-framework)。

!!! note

    `A2AServer` 不會驗證或授權請求。在向不受信任的用戶端公開代理之前，
    請按照[安全性](security.md)中所述新增驗證與授權。

## 伺服器參數 {id="server-parameters"}

除了必要的 `agentExecutor` 和 `agentCard` 之外，`A2AServer` 還具有以下選用參數：

| 參數 | 預設值 | 用途 |
|---|---|---|
| `agentCardExtended` | `null` | 提供給有請求的用戶端的延伸代理卡。請參閱[延伸代理卡](#extended-agent-card)。 |
| `taskStorage` | `InMemoryTaskStorage()` | 伺服器儲存任務、其歷程記錄以及產物（artifact）的位置。記憶體內存儲適用於開發與測試。請參閱[儲存與租戶](storage.md)。 |
| `pushConfigStorage` | `null` | 推送通知設定的存儲。僅在設定了此項與 `pushSender`，且代理卡宣告了 `pushNotifications` 時，推送通知才會運作。請參閱[推送通知](push-notifications.md)。 |
| `pushSender` | `null` | 傳送推送通知，例如 `SimplePushNotificationSender`。請參閱[推送通知](push-notifications.md#send-notifications)。 |
| `pushDelivery` | `PushDeliveryConfig.Resync()` | 處理落後的 Webhook 時推送通知的排隊方式。請參閱[緩慢的 Webhook](push-notifications.md#slow-webhooks)。 |
| `streamDelivery` | `StreamDeliveryConfig.Evict()` | 當串流用戶端讀取事件速度不夠快時，伺服器的處理方式。請參閱[緩慢的用戶端](streaming.md#slow-clients)。 |
| `idGenerator` | `UuidIdGenerator` | 產生伺服器建立的任務、上下文、推送通知設定與訊息的 ID。預設會產生隨機 UUID。請參閱[任務儲存](storage.md#task-storage)。 |
| `coroutineScope` | `CoroutineScope(SupervisorJob())` | 回合、代理工作（job）與事件處理的協同程式作用域。代理失敗不會取消該作用域。 |
| `loadReferencedTasks` | `false` | 伺服器是否在回合開始前讀取訊息的 `referenceTaskIds` 中列出的任務，並將其作為 `RequestContext.referencedTasks` 傳遞。 |

有關每個參數的完整協定約定，請參閱 [`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) API 參考。

## 代理卡 {id="agent-card"}

代理卡是向用戶端描述你的代理的 JSON 文件。
用戶端通常會從知名的路徑 `/.well-known/agent-card.json` 擷取它，
你可以使用 `a2aAgentCardRoute` 路由來提供該路徑的服務。請參閱[代理卡路由](transport.md#agent-card-route)。

[`AgentCard`](api:a2a-core::ai.koog.a2a.model.AgentCard) 包含以下主要欄位：

| 欄位 | 用途 |
|---|---|
| `name`, `description`, `version` | 代理的身分識別。版本格式由你決定。 |
| `supportedInterfaces` | 在何處以及如何連接到代理。每個項目都有一個 `url`、一個 `protocolBinding`、一個 `protocolVersion`，以及選用的 `tenant`。首選第一個項目。 |
| `capabilities` | 代理的選用功能：`streaming`、`pushNotifications`、`extendedAgentCard` 和 `extensions`。 |
| `securitySchemes`, `securityRequirements` | 用戶端的驗證方式。請參閱下方範例。 |
| `defaultInputModes`, `defaultOutputModes` | 代理預設接受和產生的 MIME 類型。 |
| `skills` | 代理能執行的事項。每個技能都有一個 `id`、一個 `name`、一個 `description` 和 `tags`。 |
| `provider`, `iconUrl`, `documentationUrl` | 關於提供者和代理的選用資訊。 |

以下代理卡宣告了一個適用於協定 1.0 版、作用域限於租戶的 JSON-RPC 介面，支援串流、必要的擴充套件，以及 Bearer 權杖驗證：

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentExtension
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.AgentProvider
import ai.koog.a2a.model.AgentSkill
import ai.koog.a2a.model.HTTPAuthSecurityScheme
import ai.koog.a2a.model.SecurityRequirement
import ai.koog.a2a.model.StringList
import ai.koog.a2a.model.TransportProtocol

-->
```kotlin
val agentCard = AgentCard(
    // 身分識別
    name = "Recipe Assistant",
    description = "An agent that gives cooking advice and generates recipes",
    version = "2.1.0",

    // 如何連接代理
    supportedInterfaces = listOf(
        AgentInterface(
            url = "https://api.example.com/a2a",
            protocolBinding = TransportProtocol.JSONRPC,
            protocolVersion = "1.0",
            tenant = "kitchen", // 選用：用戶端在每個請求的 `tenant` 欄位中傳送此值
        )
    ),

    // 選用功能
    capabilities = AgentCapabilities(
        streaming = true,
        pushNotifications = false,
        extendedAgentCard = false,
        extensions = listOf(
            AgentExtension(
                uri = "https://example.com/extensions/units/v1",
                description = "Converts the units of the recipes",
                required = true,
            )
        ),
    ),

    // 內容類型
    defaultInputModes = listOf("text/plain", "image/jpeg"),
    defaultOutputModes = listOf("text/plain", "application/json"),

    // 驗證：配置結構的鍵名即為需求所參照的名稱
    securitySchemes = mapOf(
        "bearer" to HTTPAuthSecurityScheme(
            scheme = "Bearer",
            bearerFormat = "JWT",
            description = "JWT token authentication",
        )
    ),
    securityRequirements = listOf(
        SecurityRequirement(schemes = mapOf("bearer" to StringList(listOf("read", "write"))))
    ),

    // 技能
    skills = listOf(
        AgentSkill(
            id = "recipe-generation",
            name = "Recipe generation",
            description = "Generates recipes from ingredients and dietary restrictions",
            tags = listOf("cooking", "recipes"),
            examples = listOf("Create a vegan pasta recipe with mushrooms"),
        )
    ),

    // 品牌標識
    iconUrl = "https://example.com/agent-icon.png",
    documentationUrl = "https://docs.example.com/recipe-agent",
    provider = AgentProvider(organization = "CookingAI Inc.", url = "https://cookingai.com"),
)
```
<!--- KNIT example-agent-to-agent-server-02.kt -->

傳遞給 `A2AServer` 的代理卡不僅僅是說明文件，因為伺服器會強制執行其宣告的內容：

* 若 `capabilities.streaming` 不為 `true`，伺服器將拒絕 SendStreamingMessage 和 SubscribeToTask 請求，並擲出不受支援的操作錯誤。請參閱[回應與串流](streaming.md)。
* 只有當 `capabilities.pushNotifications` 為 `true`，且伺服器同時具備推送通知設定存儲與傳送器時，推送通知才會運作。
* 只有當 `capabilities.extendedAgentCard` 為 `true` 時，延伸代理卡請求才會運作。
* 伺服器會拒絕未啟用代理卡標記為 `required` 之所有擴充套件的請求。請參閱[擴充套件](transport.md#extensions)。

請確保提供給用戶端的代理卡與傳遞給 `A2AServer` 的代理卡完全相同。
`securitySchemes` 和 `securityRequirements` 欄位僅向用戶端描述驗證方式，伺服器本身不會強制執行它們。請參閱[安全性](security.md)。

### 延伸代理卡 {id="extended-agent-card"}

代理可以向經過身分驗證的用戶端提供更詳細的代理卡，例如包含非公開的額外技能。
若要啟用此功能，請在代理卡中將 `capabilities.extendedAgentCard` 設為 `true`，並將延伸代理卡作為 `agentCardExtended` 傳遞給伺服器。
用戶端隨後可透過 GetExtendedAgentCard 操作取得它。

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.AgentSkill
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor

val agentExecutor = object : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

val agentCard = AgentCard(
    name = "Recipe Assistant",
    description = "An agent that gives cooking advice and generates recipes",
    version = "2.1.0",
    supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a", TransportProtocol.JSONRPC, "1.0")),
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = listOf(AgentSkill("recipes", "Recipes", "Generates recipes", listOf("cooking"))),
)

-->
```kotlin
// 用戶端發現的卡片會宣告延伸卡片的存在
val publicCard = agentCard.copy(
    capabilities = agentCard.capabilities.copy(extendedAgentCard = true)
)

val extendedCard = publicCard.copy(
    skills = publicCard.skills + AgentSkill(
        id = "meal-planning",
        name = "Meal planning",
        description = "Plans the meals of a week for subscribed users",
        tags = listOf("cooking", "planning"),
    )
)

val a2aServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = publicCard,
    agentCardExtended = extendedCard,
)
```
<!--- KNIT example-agent-to-agent-server-03.kt -->

在以下情況下，伺服器會使 GetExtendedAgentCard 失敗：

* 代理卡未宣告 `extendedAgentCard`：請求因操作不受支援而失敗。
* 代理卡已宣告該功能，但未設定 `agentCardExtended`：請求失敗並顯示「extended agent card not configured」（延伸代理卡未設定）錯誤。

預設情況下，伺服器會將延伸代理卡傳回給所有能夠呼叫伺服器的人。
若要將其限制給經過驗證的用戶端，請在 `checkRequest` 中對 `GetExtendedAgentCard` 進行授權，
請參閱[安全性](security.md#authorize-the-operations)。
與其他操作不同，GetExtendedAgentCard 不需要啟用代理卡標記為必要的擴充套件，
以便用戶端能夠從延伸代理卡中得知該啟用哪些擴充套件。

## 擴充 A2AServer {id="extending-a2aserver"}

`A2AServer` 是一個 `open` 類別，你可以在兩個層級上對其進行自訂：

* [掛鉤（Hooks）](#hooks)是 `protected open` 成員，用於許多操作所共享的行為。
* [協定方法（Protocol methods）](#protocol-methods)：`A2AServer` 實作的每個操作也都是 `open` 的，
  因此你可以自訂單一操作。

### 掛鉤 {id="hooks"}

掛鉤以及用於停止伺服器的兩個公用 `open` 方法如下：

| 成員 | 用途 |
|---|---|
| `checkRequest(method, ctx)` | 在每個操作之前執行。用於授權請求，請參閱[安全性](security.md)。預設會檢查必要的擴充套件，因此請呼叫 `super` 以保留該檢查。 |
| `failureMessage(taskId, contextId, error)` | 建構伺服器標記為失敗之任務的狀態訊息。請參閱[失敗狀況](agent-executor.md#failures)。 |
| `validatePushNotificationConfig(config, ctx)` | 拒絕不想要的推送通知設定，例如不在允許清單中的 Webhook URL。請參閱[驗證設定](push-notifications.md#validate-the-configs)。 |
| `shutdown(gracePeriod)` 與 `cancel(cause)` | 停止伺服器。覆寫時必須呼叫 `super`，因為只有 `super` 才會停止回合並停止接收請求。請參閱[關閉](shutdown.md)。 |

<!--- INCLUDE
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.transport.A2AMethod
import ai.koog.a2a.transport.ServerCallContext
import kotlin.time.Duration

-->
```kotlin
class MyA2AServer(
    agentExecutor: AgentExecutor,
    agentCard: AgentCard,
) : A2AServer(agentExecutor, agentCard) {
    override suspend fun checkRequest(method: A2AMethod, ctx: ServerCallContext) {
        super.checkRequest(method, ctx) // 保留必要擴充套件的檢查

        // 針對每個操作的自訂檢查，例如授權
    }

    override suspend fun shutdown(gracePeriod: Duration) {
        super.shutdown(gracePeriod) // 必要：停止回合與請求的接收

        // 釋放你自訂的資源
    }
}
```
<!--- KNIT example-agent-to-agent-server-04.kt -->

### 協定方法 {id="protocol-methods"}

`A2AServer` 實作了傳輸層針對每個請求呼叫的 `RequestHandler` 介面的所有方法，
且每個方法都是 `open` 的：

| 方法 | 操作 |
|---|---|
| `onSendMessage(request, ctx)` 與 `onSendMessageStreaming(request, ctx)` | SendMessage 與 SendStreamingMessage |
| `onGetTask(request, ctx)`, `onListTasks(request, ctx)` | GetTask 與 ListTasks |
| `onCancelTask(request, ctx)` | CancelTask |
| `onSubscribeToTask(request, ctx)` | SubscribeToTask |
| `onCreateTaskPushNotificationConfig`, `onGetTaskPushNotificationConfig`, `onListTaskPushNotificationConfigs`, `onDeleteTaskPushNotificationConfig` | 推送通知設定操作 |
| `onGetExtendedAgentCard(request, ctx)` | GetExtendedAgentCard |

覆寫方法以僅自訂該操作，例如僅對某些操作要求使用者身分，
或僅對某些操作在呼叫上下文中新增資料。

#### 掛鉤或方法 {id="hook-or-method"}

* 當規則適用於每個操作時，請使用 `checkRequest`。
  它僅接收操作（`A2AMethod`）和呼叫上下文，而不接收請求本身，
  因此它可以根據方法和上下文狀態做出判斷。
* 當僅有部分操作需要自訂、需要請求物件本身，
  或者希望在伺服器使用呼叫上下文之前變更該操作的呼叫上下文時，請覆寫方法。

#### 覆寫時必須遵循的規則 {id="what-an-override-must-keep"}

[`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) API 參考的「Extending」章節總結了這些規則：

* **呼叫 `super`。**
  `super` 中的伺服器程式碼會檢查伺服器尚未關閉、呼叫 `checkRequest`、驗證請求、
  管理任務的回合，並使用呼叫上下文透過存儲讀寫呼叫資料。
  若覆寫未呼叫 `super`，這些都不會發生：你的覆寫將完全取代該操作，
  包括 `checkRequest` 中的授權。
* **將變更後的呼叫上下文傳遞給 `super`。**
  `ServerCallContext` 是不可變的（immutable），因此請使用 `copy(state = ctx.state + (key to value))` 衍生新的上下文，
  其中 `key` 是 `StateKey`，請參閱[呼叫上下文](transport.md#call-context)。
  傳遞給 `super` 的上下文就是 `checkRequest`、存儲以及代理（`RequestContext.callContext`）所看到的上下文。
  除非刻意為之，否則請勿變更 `tenant`：伺服器及其存儲會以此劃分資料作用域。
* **`super` 之前的程式碼會優先執行。**
  它會在關閉檢查與 `checkRequest` 之前執行。
* **使用 A2A 例外狀況拒絕請求。**
  傳輸層會以對應的錯誤碼回應 `A2AException`。
  對於缺少使用者身分的情況，請使用 `A2AUnauthenticatedException`；對於不允許呼叫該操作的使用者，請使用 `A2APermissionDeniedException`，請參閱[安全性](security.md#authentication-errors)與[錯誤](../errors.md)。
* **串流方法回傳冷 `Flow`。**
  `onSendMessageStreaming` 與 `onSubscribeToTask` 不是 `suspend` 函式，在傳輸層收集（collect）該 flow 之前不會執行任何動作。
  從呼叫中擲出的錯誤，或在 flow 第一個事件之前失敗的錯誤，會變成一般錯誤回應而非串流。
  若要在串流開始前進行掛起（suspend），請自行建構 flow：
  `flow { /* 你的掛起程式碼 */; emitAll(super.onSubscribeToTask(request, ctx)) }`。
* **`onSendMessage` 不會呼叫 `onSendMessageStreaming`。**
  這兩個方法僅共用伺服器的內部程式碼，因此若要自訂傳送訊息的這兩種方式，必須同時覆寫這兩個方法。

以下範例僅對 `onCancelTask` 要求經過驗證的使用者，並為兩種 SendMessage 方法的呼叫上下文新增一個值，以供代理讀取。
使用者來自路由放入上下文的狀態，請參閱[安全性](security.md#pass-the-user-to-the-server)。

<!--- INCLUDE
import ai.koog.a2a.exceptions.A2AUnauthenticatedException
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.CancelTaskRequest
import ai.koog.a2a.model.Event
import ai.koog.a2a.model.ResponseEvent
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.transport.ServerCallContext
import ai.koog.a2a.transport.StateKey
import kotlinx.coroutines.flow.Flow

data class AuthenticatedUser(val id: String)

val UserKey = StateKey<AuthenticatedUser>("authenticated_user")

fun planOf(user: AuthenticatedUser?): String = if (user == null) "free" else "pro"

-->
```kotlin
// 呼叫者的方案，伺服器會將其新增至代理的呼叫上下文中
val PlanKey = StateKey<String>("plan")

class PlanA2AServer(
    agentExecutor: AgentExecutor,
    agentCard: AgentCard,
) : A2AServer(agentExecutor, agentCard) {
    // 只有取消任務需要使用者身分，其他操作保持開放
    override suspend fun onCancelTask(request: CancelTaskRequest, ctx: ServerCallContext): Task {
        if (ctx.getFromStateOrNull(UserKey) == null) {
            throw A2AUnauthenticatedException("Authentication required to cancel a task")
        }
        return super.onCancelTask(request, ctx) // 保留驗證、回合和存儲作用域
    }

    // 兩種傳送訊息的方法都在其呼叫上下文中取得方案
    override suspend fun onSendMessage(request: SendMessageRequest, ctx: ServerCallContext): ResponseEvent =
        super.onSendMessage(request, ctx.withPlan())

    override fun onSendMessageStreaming(request: SendMessageRequest, ctx: ServerCallContext): Flow<Event> =
        super.onSendMessageStreaming(request, ctx.withPlan())

    private fun ServerCallContext.withPlan(): ServerCallContext =
        copy(state = state + (PlanKey to planOf(getFromStateOrNull(UserKey))))
}

class PlanAwareAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 讀取伺服器新增的值
        val plan = context.callContext.getFromState(PlanKey)

        eventProcessor.sendMessage(
            eventProcessor.agentMessage(listOf(TextPart("Your plan: $plan")), taskId = null)
        )
    }
}
```
<!--- KNIT example-agent-to-agent-server-05.kt -->

## 後續步驟 {id="whats-next"}

* 在 [HTTP 傳輸](transport.md)中將伺服器掛載於 Ktor 並設定路由。
* 在[代理執行器](agent-executor.md)中實作你的代理邏輯。
* 透過[安全性](security.md)保護伺服器，並透過[關閉](shutdown.md)正常停止伺服器。
* 在 [A2A 與 Koog 整合](../a2a-koog-integration.md)中透過 A2A 提供 Koog 代理服務。
* 在[錯誤](../errors.md)中查看用戶端收到的錯誤代碼。
* 使用 [A2A 用戶端](../client/index.md)呼叫你的伺服器。