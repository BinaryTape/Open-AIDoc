---
status: beta
---

# 開始使用 A2A

--8<-- "versioning-snippets.md:beta"

本頁面將引導您完成最小的可行 A2A 設定：一個透過 HTTP 提供服務的回音 Agent (echo agent)，以及呼叫它的用戶端。
其使用目前的 A2A SDK（通訊協定版本 1.0）。
若要先了解通訊協定，請參閱 [A2A 概觀](index.md)。

## 相依性 {id="dependencies"}

A2A 相依性**未**包含在 `koog-agents` 中。請將所需的模組新增至您的 `build.gradle.kts`。

伺服器端：

```kotlin
dependencies {
    // A2A 伺服器及其記憶體內儲存空間
    implementation("ai.koog:a2a-server:$koogVersion")

    // HTTP JSON-RPC 傳輸與 Ktor 路由
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 伺服器引擎（選擇符合您需求的引擎）與用於串流的 Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

用戶端：

```kotlin
dependencies {
    // A2A 用戶端與 Agent 卡片解析器
    implementation("ai.koog:a2a-client:$koogVersion")

    // HTTP JSON-RPC 傳輸
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 用戶端引擎（選擇符合您需求的引擎）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 建立回音伺服器 {id="create-an-echo-server"}

一個 A2A 伺服器由四個部分組成：

* 包含您 Agent 邏輯的 **Agent 執行器 (agent executor)**。
* 向用戶端描述該 Agent 的 **Agent 卡片 (agent card)**。
* 連接 Agent 執行器、卡片和儲存空間的 **A2A 伺服器**。
* 透過 HTTP 提供 A2A 伺服器服務的**傳輸機制 (transport)**。

### 實作 Agent 執行器 {id="implement-the-agent-executor"}

每當用戶端傳送訊息時，[`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor) 會處理對話的一個輪次 (turn)。
它透過 `TurnEventProcessor` 傳送事件來回報進度。

下方的執行器會建立一個任務 (task)，然後傳送重複其所接收文字的訊息來完成該任務。
每個輪次都必須以終止狀態結束（例如 `TASK_STATE_COMPLETED`），
或以中斷狀態結束（例如 `TASK_STATE_INPUT_REQUIRED`）。

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask

-->
```kotlin
class EchoAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        val text = context.params.message.parts
            .filterIsInstance<TextPart>()
            .joinToString(" ") { it.text }

        // 建立任務；伺服器會將使用者訊息新增至其歷程記錄中
        eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)

        // 以回覆完成任務
        eventProcessor.sendStatusUpdate(
            TaskState.TASK_STATE_COMPLETED,
            eventProcessor.agentMessage(listOf(TextPart("Echo: $text")))
        )
    }
}
```
<!--- KNIT example-agent-to-agent-getting-started-01.kt -->

`sendTask`、`sendStatusUpdate` 和 `agentMessage` 協助程式會填入該輪次的任務 ID 與上下文 ID，
因此您不需要手動建構這些事件。

### 使用 Agent 卡片描述 Agent {id="describe-the-agent-with-an-agent-card"}

Agent 卡片是一份 JSON 文件，用戶端用它來發現您的 Agent。
`supportedInterfaces` 中的每個項目都會告訴用戶端要將請求傳送到何處，以及應使用哪種通訊協定繫結和版本。

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.AgentSkill
import ai.koog.a2a.model.TransportProtocol

-->
```kotlin
val agentCard = AgentCard(
    name = "Echo Agent",
    description = "An agent that repeats what you say",
    version = "1.0.0",
    supportedInterfaces = listOf(
        AgentInterface(
            url = "http://localhost:9999/a2a",
            protocolBinding = TransportProtocol.JSONRPC,
            protocolVersion = "1.0",
        )
    ),
    capabilities = AgentCapabilities(
        streaming = true,
        pushNotifications = false,
        extendedAgentCard = false,
    ),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = listOf(
        AgentSkill(
            id = "echo",
            name = "Echo",
            description = "Repeats the text of the message",
            tags = listOf("echo"),
        )
    ),
)
```
<!--- KNIT example-agent-to-agent-getting-started-02.kt -->

### 透過 HTTP 提供 Agent 服務 {id="serve-the-agent-over-http"}

從執行器和卡片建立 [`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer)，
將其包裝在 `JsonRpcServerTransport` 中，並掛載到具有兩個路由的 Ktor 應用程式中：

* `a2aJsonRpcTransportRoute` 透過 Agent 卡片中的 URL 提供 A2A JSON-RPC 端點服務。
* `a2aAgentCardRoute` 在已知路徑 (well-known path) 提供 Agent 卡片，以便用戶端能夠發現該 Agent。

該傳輸機制透過 Server-Sent Events 串流事件，因此應用程式必須安裝 Ktor `SSE` 外掛程式。

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

class EchoAgentExecutor : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

val agentCard: AgentCard = TODO()

-->
```kotlin
fun main() {
    val a2aServer = A2AServer(
        agentExecutor = EchoAgentExecutor(),
        agentCard = agentCard,
    )
    val transport = JsonRpcServerTransport(a2aServer)

    embeddedServer(CIO, port = 9999) {
        install(SSE) // 串流所需

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-getting-started-03.kt -->

!!! note

    `A2AServer` 不會對請求進行驗證或授權。在向不受信任的用戶端公開 Agent 之前，
    請按照[安全性](server/security.md)中所述新增驗證和授權。

## 從用戶端呼叫 Agent {id="call-the-agent-from-a-client"}

A2A 用戶端執行以下步驟來呼叫 Agent：

1. 使用 `AgentCardResolver` 擷取 Agent 卡片。
2. 從卡片中選取用戶端所支援的介面。
3. 為該介面建立傳輸機制。
4. 從卡片和傳輸機制建立 [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient)。

`UrlAgentCardResolver` 預設會從已知路徑擷取卡片。
用戶端從 `supportedInterfaces` 中挑選介面，清單依據 Agent 的偏好順序排列：
在此處為第一個通訊協定版本為 1.x 的 JSON-RPC 介面。
請參閱[選取介面](client/index.md#select-an-interface)了解版本為何重要。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.client.UrlAgentCardResolver
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport
import ai.koog.a2a.validation.hasMajorVersion
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
@OptIn(ExperimentalUuidApi::class)
suspend fun main() {
    // 探索 Agent
    val agentCard = UrlAgentCardResolver(baseUrl = "http://localhost:9999").use { it.resolve() }

    // 挑選通訊協定版本為 1.x 的第一個 JSON-RPC 介面
    val agentInterface = agentCard.supportedInterfaces.first {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    }

    // 連線至該介面
    val transport = HttpJsonRpcClientTransport(agentInterface)

    // 用戶端擁有傳輸機制並負責關閉它
    A2AClient(card = agentCard, transport = transport).use { client ->
        val request = SendMessageRequest(
            message = Message(
                messageId = Uuid.random().toString(),
                role = Role.ROLE_USER,
                parts = listOf(TextPart("Hello, A2A!")),
            )
        )

        // 等待任務達到終止狀態或中斷狀態
        when (val response = client.sendMessage(request)) {
            is Message -> println("Message: ${response.parts}")
            is Task -> println("Task ${response.status.state}: ${response.status.message?.parts}")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-getting-started-04.kt -->

如果 Agent 直接回覆，`sendMessage` 會傳回 `Message`；如果 Agent 透過任務處理，則會傳回 `Task`。
上述回音 Agent 會建立任務，因此您會獲得一個處於 `TASK_STATE_COMPLETED` 狀態的 `Task`，
且回覆內容包含在其狀態訊息中。

!!! tip

    伺服器執行時，在瀏覽器中開啟 `http://localhost:9999/.well-known/agent-card.json` 即可查看用戶端所探索到的 Agent 卡片。

## 範例 {id="examples"}

若要查看透過 A2A 提供 Koog LLM 驅動的笑話 Agent 以及用戶端對話的完整範例，
請參閱 [A2A 範例](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)
（`simplejoke` 和 `advancedjoke`）。

## 後續步驟 {id="whats-next"}

* 閱讀 [A2A 概觀](index.md)以了解通訊協定概念以及 Koog 如何支援它們。
* 在 [A2A 伺服器](server/index.md)中了解如何設定伺服器，並在 [Agent 執行器](server/agent-executor.md)中了解如何實作您的 Agent 邏輯。
* 在 [A2A 用戶端](client/index.md)中了解如何連接用戶端，並在[呼叫與串流](client/calls.md)中了解如何傳送訊息、串流結果以及管理任務。
* 在 [A2A 與 Koog 整合](a2a-koog-integration.md)中了解如何透過 A2A 提供 Koog Agent 服務，或從 Koog Agent 呼叫 A2A Agent。
* 透過[安全性](server/security.md)保護伺服器安全，並閱讀有關[錯誤](errors.md)的內容。
* 如果您使用的是已棄用的 0.3 SDK，請參閱[從 0.3 遷移](migration-from-v0_3.md)。