---
status: deprecated
---

# A2A 0.3 伺服器

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

A2A 伺服器讓你能透過標準化的 A2A (Agent-to-Agent) 協定公開 AI agent。它提供了 [A2A 協定規格](https://a2a-protocol.org/latest/specification/) 的完整實作，負責處理用戶端請求、執行 agent 邏輯、管理複雜的任務生命週期，並支援即時串流回應。

## 相依性 {id="dependencies"}

要在你的專案中使用 A2A 伺服器，請將以下相依性新增至你的 `build.gradle.kts`：

```kotlin
dependencies {
    // 核心 A2A 伺服器程式庫
    implementation("ai.koog:a2a-v0_3-server:$koogVersion")

    // HTTP JSON-RPC 傳輸（最常見）
    implementation("ai.koog:a2a-v0_3-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 伺服器引擎（選擇符合你需求的引擎）
    implementation("io.ktor:ktor-server-netty:$ktorVersion")
}
```

<!--- CLEAR -->

## 概觀 {id="overview"}

A2A 伺服器扮演了 A2A 協定傳輸層與你的自訂 agent 邏輯之間的橋樑。 
它在維持協定合規性並提供健全工作階段管理的同時，協調整個請求生命週期。

## 核心元件 {id="core-components"}

### A2AServer {id="a2aserver"}

實作完整 A2A 協定的主要伺服器類別。它作為核心協調器，負責：

- 依據協定規格**驗證**傳入的請求
- **管理**並行工作階段與任務生命週期
- **協調**傳輸層、存儲層與商務邏輯層之間的通訊
- **處理**所有協定操作：訊息傳送、任務查詢、取消、推播通知

`A2AServer` 接受兩個必要參數：

* `AgentExecutor`：定義 agent 的商務邏輯實作
* `AgentCard`：定義 agent 功能與元資料

以及可用於自訂其存儲與傳輸行為的多個選用參數。

### AgentExecutor {id="agentexecutor"}

`AgentExecutor` 介面是你實作 agent 核心商務邏輯的地方。 
它作為 A2A 協定與你的特定 AI agent 功能之間的橋樑。
若要啟動 agent 的執行，你必須實作 `execute` 方法，在其中定義 agent 的邏輯。
若要取消 agent，你必須實作 `cancel` 方法。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.TaskIdParams
import ai.koog.a2a.v0_3.server.agent.AgentExecutor
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import kotlinx.coroutines.Deferred

-->
```kotlin
class MyAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<MessageSendParams>,
        eventProcessor: SessionEventProcessor
    ) {
        // 在此處編寫 Agent 邏輯
    }

    override suspend fun cancel(
        context: RequestContext<TaskIdParams>,
        eventProcessor: SessionEventProcessor,
        agentJob: Deferred<Unit>?
    ) {
        // 在此處取消 agent，選用
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-server-01.kt -->

`RequestContext` 提供有關目前請求的豐富資訊，
包括目前工作階段的 `contextId` 與 `taskId`、傳送的 `message` 以及請求的 `params`。

`SessionEventProcessor` 與用戶端進行通訊：

- **`sendMessage(message)`**：傳送即時回應（聊天風格的互動）
- **`sendTaskEvent(event)`**：傳送任務相關的更新（長時間執行的操作）

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.Role
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.a2a.v0_3.model.TaskStatus
import ai.koog.a2a.v0_3.model.TaskStatusUpdateEvent
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import kotlin.time.Clock

fun generateId(): String = "message-id"

// A stand-in for the progress message, which the snippet leaves out
fun Message(): Message = Message(messageId = generateId(), role = Role.Agent, parts = emptyList())

suspend fun sendEvents(context: RequestContext<MessageSendParams>, eventProcessor: SessionEventProcessor) {
-->
<!--- SUFFIX
}
-->
```kotlin
// 用於即時回應（如聊天機器人）
eventProcessor.sendMessage(
    Message(
        messageId = generateId(),
        role = Role.Agent,
        parts = listOf(TextPart("Here's your answer!")),
        contextId = context.contextId
    )
)

// 用於基於任務的操作
eventProcessor.sendTaskEvent(
    TaskStatusUpdateEvent(
        contextId = context.contextId,
        taskId = context.taskId,
        status = TaskStatus(
            state = TaskState.Working,
            message = Message(/* 進度更新 */),
            timestamp = Clock.System.now()
        ),
        final = false  // 後續還有更多更新
    )
)
```
<!--- KNIT example-agent-to-agent-legacy-server-02.kt -->

### AgentCard {id="agentcard"}

`AgentCard` 作為你的 agent 的自我描述資訊清單。它向用戶端說明你的 agent 能做什麼、如何與其通訊，以及具有哪些安全性需求。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.APIKeySecurityScheme
import ai.koog.a2a.v0_3.model.AgentCapabilities
import ai.koog.a2a.v0_3.model.AgentCard
import ai.koog.a2a.v0_3.model.AgentInterface
import ai.koog.a2a.v0_3.model.AgentProvider
import ai.koog.a2a.v0_3.model.AgentSkill
import ai.koog.a2a.v0_3.model.HTTPAuthSecurityScheme
import ai.koog.a2a.v0_3.model.In
import ai.koog.a2a.v0_3.model.TransportProtocol

-->
```kotlin
val agentCard = AgentCard(
    // 基本身分識別
    name = "Advanced Recipe Assistant",
    description = "AI agent specialized in cooking advice, recipe generation, and meal planning",
    version = "2.1.0",
    protocolVersion = "0.3.0",

    // 通訊設定
    url = "https://api.example.com/a2a",
    preferredTransport = TransportProtocol.JSONRPC,

    // 選用：多傳輸支援
    additionalInterfaces = listOf(
        AgentInterface("https://api.example.com/a2a", TransportProtocol.JSONRPC),
    ),

    // 功能宣告
    capabilities = AgentCapabilities(
        streaming = true,              // 支援即時回應
        pushNotifications = true,      // 傳送非同步通知
        stateTransitionHistory = true  // 維護任務歷程記錄
    ),

    // 內容類型支援
    defaultInputModes = listOf("text/plain", "text/markdown", "image/jpeg"),
    defaultOutputModes = listOf("text/plain", "text/markdown", "application/json"),

    // 定義可用的安全性配置
    securitySchemes = mapOf(
        "bearer" to HTTPAuthSecurityScheme(
            scheme = "Bearer",
            bearerFormat = "JWT",
            description = "JWT token authentication"
        ),
        "api-key" to APIKeySecurityScheme(
            `in` = In.Header,
            name = "X-API-Key",
            description = "API key for service authentication"
        )
    ),

    // 指定安全性需求（需求的邏輯 OR）
    security = listOf(
        mapOf("bearer" to listOf("read", "write")),  // 選項 1：具有讀取/寫入範圍的 JWT
        mapOf("api-key" to emptyList())              // 選項 2：API 金鑰
    ),

    // 為已驗證使用者啟用擴充卡片
    supportsAuthenticatedExtendedCard = true,
    
    // 技能/功能
    skills = listOf(
        AgentSkill(
            id = "recipe-generation",
            name = "Recipe Generation",
            description = "Generate custom recipes based on ingredients, dietary restrictions, and preferences",
            tags = listOf("cooking", "recipes", "nutrition"),
            examples = listOf(
                "Create a vegan pasta recipe with mushrooms",
                "I have chicken, rice, and vegetables. What can I make?"
            )
        ),
        AgentSkill(
            id = "meal-planning",
            name = "Meal Planning",
            description = "Plan weekly meals and generate shopping lists",
            tags = listOf("meal-planning", "nutrition", "shopping")
        )
    ),

    // 選用：品牌形象
    iconUrl = "https://example.com/agent-icon.png",
    documentationUrl = "https://docs.example.com/recipe-agent",
    provider = AgentProvider(
        organization = "CookingAI Inc.",
        url = "https://cookingai.com"
    )
)
```
<!--- KNIT example-agent-to-agent-legacy-server-03.kt -->

### 傳輸層 {id="transport-layer"}

A2A 本身支援多種用於與用戶端通訊的傳輸協定。 
目前，Koog 提供了基於 HTTP 的 JSON-RPC 伺服器傳輸實作。

#### HTTP JSON-RPC 傳輸 {id="http-json-rpc-transport"}

<!--- INCLUDE
import ai.koog.a2a.v0_3.server.A2AServer
import ai.koog.a2a.v0_3.transport.server.jsonrpc.http.HttpJSONRPCServerTransport
import io.ktor.server.cio.CIO

suspend fun startTransport(server: A2AServer) {
-->
<!--- SUFFIX
}
-->
```kotlin
val transport = HttpJSONRPCServerTransport(server)
transport.start(
    engineFactory = CIO,           // Ktor 引擎 (CIO, Netty, Jetty)
    port = 8080,                   // 伺服器連接埠
    path = "/a2a",                 // API 端點路徑
    wait = true                    // 阻塞直到伺服器停止
)
```
<!--- KNIT example-agent-to-agent-legacy-server-04.kt -->

### 存儲 {id="storage"}

A2A 伺服器採用可插拔的存儲架構，將不同類型的資料分開處理。
所有存儲實作都是選用的，在開發時預設為記憶體內變體。

- **TaskStorage**：任務生命週期管理 - 存儲並管理任務狀態、歷程記錄和構件
- **MessageStorage**：對話歷程記錄 - 管理對話上下文中的訊息歷程記錄
- **PushNotificationConfigStorage**：Webhook 管理 - 管理用於非同步通知的 Webhook 設定

## 快速入門 {id="quickstart"}

### 1. 建立 AgentCard {id="1-create-agentcard"}
定義你的 agent 功能與元資料。
<!--- INCLUDE
import ai.koog.a2a.v0_3.model.AgentCapabilities
import ai.koog.a2a.v0_3.model.AgentCard
import ai.koog.a2a.v0_3.model.AgentSkill
import ai.koog.a2a.v0_3.model.TransportProtocol

-->
```kotlin
val agentCard = AgentCard(
    name = "IO Assistant",
    description = "AI agent specialized in input modification",
    version = "2.1.0",
    protocolVersion = "0.3.0",

    // 通訊設定
    url = "https://api.example.com/a2a",
    preferredTransport = TransportProtocol.JSONRPC,

    // 功能宣告
    capabilities =
        AgentCapabilities(
            streaming = true,              // 支援即時回應
            pushNotifications = true,      // 傳送非同步通知
            stateTransitionHistory = true  // 維護任務歷程記錄
        ),

    // 內容類型支援
    defaultInputModes = listOf("text/plain", "text/markdown", "image/jpeg"),
    defaultOutputModes = listOf("text/plain", "text/markdown", "application/json"),

    // 技能/功能
    skills = listOf(
        AgentSkill(
            id = "echo",
            name = "echo",
            description = "Echoes back user messages",
            tags = listOf("io"),
        )
    )
)
```
<!--- KNIT example-agent-to-agent-legacy-server-05.kt -->

### 2. 建立 AgentExecutor {id="2-create-an-agentexecutor"}
在 executor 中實作 agent 邏輯、處理傳入請求並傳送回應。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.Role
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.server.agent.AgentExecutor
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import java.util.UUID

-->
```kotlin
class EchoAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<MessageSendParams>,
        eventProcessor: SessionEventProcessor
    ) {
        val userMessage = context.params.message
        val userText = userMessage.parts
            .filterIsInstance<TextPart>()
            .joinToString(" ") { it.text }

        // 回顯使用者的訊息
        val response = Message(
            messageId = UUID.randomUUID().toString(),
            role = Role.Agent,
            parts = listOf(TextPart("You said: $userText")),
            contextId = context.contextId,
            taskId = context.taskId
        )

        eventProcessor.sendMessage(response)
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-server-06.kt -->

### 2. 建立伺服器 {id="2-create-the-server"}
將 agent executor 與 agent card 傳遞給伺服器。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.AgentCard
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.server.A2AServer
import ai.koog.a2a.v0_3.server.agent.AgentExecutor
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor

val agentCard: AgentCard get() = TODO()

class EchoAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<MessageSendParams>,
        eventProcessor: SessionEventProcessor
    ) {
    }
}

-->
```kotlin
val server = A2AServer(
    agentExecutor = EchoAgentExecutor(),
    agentCard = agentCard
)
```
<!--- KNIT example-agent-to-agent-legacy-server-07.kt -->

### 3. 新增傳輸層 {id="3-add-transport-layer"}
建立傳輸層並啟動伺服器。
<!--- INCLUDE
import ai.koog.a2a.v0_3.server.A2AServer
import ai.koog.a2a.v0_3.transport.server.jsonrpc.http.HttpJSONRPCServerTransport
import io.ktor.server.cio.CIO

suspend fun startServer(server: A2AServer) {
-->
<!--- SUFFIX
}
-->
```kotlin
// HTTP JSON-RPC 傳輸
val transport = HttpJSONRPCServerTransport(server)
transport.start(
    engineFactory = CIO,
    port = 8080,
    path = "/agent",
    wait = true
)
```
<!--- KNIT example-agent-to-agent-legacy-server-08.kt -->

## Agent 實作模式 {id="agent-implementation-patterns"}

### 簡易回應 Agent {id="simple-response-agent"}
如果你的 agent 只需要回應單一訊息，你可以將其實作為簡易 agent。 
若 agent 執行邏輯並不複雜且不耗時，也可以採用此方式。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.Role
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.server.agent.AgentExecutor
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import java.util.UUID

-->
```kotlin
class SimpleAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<MessageSendParams>,
        eventProcessor: SessionEventProcessor
    ) {
        val response = Message(
            messageId = UUID.randomUUID().toString(),
            role = Role.Agent,
            parts = listOf(TextPart("Hello from agent!")),
            contextId = context.contextId,
            taskId = context.taskId
        )

        eventProcessor.sendMessage(response)
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-server-09.kt -->

### 基於任務的 Agent {id="task-based-agent"}
如果你的 agent 執行邏輯較為複雜且需要多個步驟，你可以將其實作為基於任務的 agent。
若 agent 執行邏輯相當耗時且涉及暫停（suspending）操作，也可以使用此方式。
<!--- INCLUDE
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.a2a.v0_3.model.TaskStatus
import ai.koog.a2a.v0_3.model.TaskStatusUpdateEvent
import ai.koog.a2a.v0_3.server.agent.AgentExecutor
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import kotlin.time.Clock

-->
```kotlin
class TaskAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<MessageSendParams>,
        eventProcessor: SessionEventProcessor
    ) {
        // 傳送工作進行中狀態
        eventProcessor.sendTaskEvent(
            TaskStatusUpdateEvent(
                contextId = context.contextId,
                taskId = context.taskId,
                status = TaskStatus(
                    state = TaskState.Working,
                    timestamp = Clock.System.now()
                ),
                final = false
            )
        )

        // 執行工作...

        // 傳送完成狀態
        eventProcessor.sendTaskEvent(
            TaskStatusUpdateEvent(
                contextId = context.contextId,
                taskId = context.taskId,
                status = TaskStatus(
                    state = TaskState.Completed,
                    timestamp = Clock.System.now()
                ),
                final = true
            )
        )
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-server-10.kt -->