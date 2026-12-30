---
status: deprecated
---

# A2A 0.3 用戶端

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

A2A 用戶端可讓您透過網路與符合 A2A 規範的 Agent 進行通訊。
它提供了 [A2A 通訊協定規格](https://a2a-protocol.org/latest/specification/) 的完整實作，負責處理 Agent 探索、訊息交換、任務管理以及即時串流回應。

## 相依性 {id="dependencies"}

要在專案中使用 A2A 用戶端，請將以下相依性新增至您的 `build.gradle.kts`：

```kotlin
dependencies {
    // 核心 A2A 用戶端程式庫
    implementation("ai.koog:a2a-v0_3-client:$koogVersion")

    // HTTP JSON-RPC 傳輸（最常見）
    implementation("ai.koog:a2a-v0_3-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 用戶端引擎（選擇符合您需求的引擎）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 概觀 {id="overview"}

A2A 用戶端充當您的應用程式與符合 A2A 規範的 Agent 之間的橋樑。
它在維護通訊協定相容性的同時編排整個通訊生命週期，並提供健全的工作階段管理。

## 核心組建 {id="core-components"}

### A2AClient {id="a2aclient"}

實作完整 A2A 通訊協定的主要用戶端類別。它作為核心協調器，負責：

- **管理** 連線以及透過可插拔的解析器進行 Agent 探索
- **編排** 訊息交換與任務操作，並具備自動通訊協定相容性
- **處理** 串流回應以及在 Agent 支援時的即時通訊
- **提供** 完善的錯誤處理與備援機制，以建構健全的應用程式

`A2AClient` 接受兩個必填參數：

* `ClientTransport`：處理網路通訊層
* `AgentCardResolver`：處理 Agent 探索與元資料擷取

`A2AClient` 介面提供了數個用於與 A2A Agent 互動的關鍵方法：

* `connect` 方法 - 用於連線至 Agent 並擷取其功能，以探索該 Agent 能執行的操作並快取 AgentCard
* `sendMessage` 方法 - 用於傳送訊息給 Agent 並接收單一回應，適用於簡單的請求-回應模式
* `sendMessageStreaming` 方法 - 用於傳送支援串流的訊息以取得即時回應，這會傳回包含部分訊息與任務更新事件的 Flow
* `getTask` 方法 - 用於查詢特定任務的狀態與詳細資訊
* `cancelTask` 方法 - 在 Agent 支援取消的情況下取消正在執行的任務
* `cachedAgentCard` 方法 - 無需發送網路請求即可取得已快取的 Agent 卡片，如果尚未呼叫 `connect`，則傳回 null

### ClientTransport {id="clienttransport"}

`ClientTransport` 介面負責處理底層網路通訊，而 A2A 用戶端則管理通訊協定邏輯。
它抽象化了傳輸特定的細節，讓您能無縫使用不同的通訊協定。

#### HTTP JSON-RPC 傳輸 {id="http-json-rpc-transport"}

A2A Agent 最常見的傳輸方式：

<!--- INCLUDE
import ai.koog.a2a.v0_3.transport.client.jsonrpc.http.HttpJSONRPCClientTransport
import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.serialization.kotlinx.json.json

-->
```kotlin
val transport = HttpJSONRPCClientTransport(
    url = "https://agent.example.com/a2a",        // Agent 端點 URL
    baseHttpClient = HttpClient(CIO) {            // 選用：自訂 HTTP 用戶端
        install(ContentNegotiation) {
            json()
        }
        install(HttpTimeout) {
            requestTimeoutMillis = 30000
        }
    }
)
```
<!--- KNIT example-agent-to-agent-legacy-client-01.kt -->

### AgentCardResolver {id="agentcardresolver"}

`AgentCardResolver` 介面用於擷取 Agent 元資料與功能。
它支援從各種來源探索 Agent，並支援快取策略以達到最佳效能。

#### URL Agent 卡片解析器 {id="url-agent-card-resolver"}

遵循 A2A 慣例從 HTTP 端點擷取 Agent 卡片：

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.UrlAgentCardResolver
import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO

-->
```kotlin
val agentCardResolver = UrlAgentCardResolver(
    baseUrl = "https://agent.example.com",           // Agent 服務的基礎 URL
    path = "/.well-known/agent-card.json",           // 標準 Agent 卡片位置
    baseHttpClient = HttpClient(CIO),                // 選用：自訂 HTTP 用戶端
)
```
<!--- KNIT example-agent-to-agent-legacy-client-02.kt -->

## 快速入門 {id="quickstart"}

### 1. 建立用戶端 {id="1-create-the-client"}

定義傳輸與 Agent 卡片解析器，然後建立用戶端。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.client.UrlAgentCardResolver
import ai.koog.a2a.v0_3.transport.client.jsonrpc.http.HttpJSONRPCClientTransport

-->
```kotlin
// HTTP JSON-RPC 傳輸
val transport = HttpJSONRPCClientTransport(
    url = "https://agent.example.com/a2a"
)

// Agent 卡片解析器
val agentCardResolver = UrlAgentCardResolver(
    baseUrl = "https://agent.example.com",
    path = "/.well-known/agent-card.json"
)

// 建立用戶端
val client = A2AClient(transport, agentCardResolver)
```
<!--- KNIT example-agent-to-agent-legacy-client-03.kt -->

### 2. 連線與探索 {id="2-connect-and-discover"}

連線至 Agent 並擷取其卡片。
取得 Agent 的卡片後，您便能查詢其功能並執行其他操作，例如檢查其是否支援串流。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient

suspend fun connect(client: A2AClient) {
-->
<!--- SUFFIX
}
-->
```kotlin
// 連線並擷取 Agent 功能
client.connect()
val agentCard = client.cachedAgentCard()

println("Connected to: ${agentCard.name}")
println("Supports streaming: ${agentCard.capabilities.streaming}")
```
<!--- KNIT example-agent-to-agent-legacy-client-04.kt -->

### 3. 傳送訊息 {id="3-send-messages"}

傳送訊息至 Agent 並接收單一回應。
如果 Agent 直接回應，則回應可以是訊息；如果 Agent 正在執行任務，則回應可以是任務事件。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.Role
import ai.koog.a2a.v0_3.model.Task
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.transport.Request
import java.util.UUID

suspend fun sendMessage(client: A2AClient) {
-->
<!--- SUFFIX
}
-->
```kotlin
val message = Message(
    messageId = UUID.randomUUID().toString(),
    role = Role.User,
    parts = listOf(TextPart("Hello, agent!")),
    contextId = "conversation-1"
)

val request = Request(data = MessageSendParams(message))
val response = client.sendMessage(request)

// 處理回應
when (val event = response.data) {
    is Message -> {
        val text = event.parts
            .filterIsInstance<TextPart>()
            .joinToString { it.text }
        print(text) // 串流部分回應
    }
    is Task -> {
        if (event.status.state == TaskState.Completed) {
            println("\nTask completed")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-client-05.kt -->

### 4. 以串流方式傳送訊息 {id="4-send-messages-streaming"}

A2A 用戶端支援串流回應以進行即時通訊。
它不會只接收單一回應，而是傳回包含訊息與任務更新事件的 `Flow`。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.TaskStatusUpdateEvent
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.transport.Request

suspend fun sendMessageStreaming(client: A2AClient, request: Request<MessageSendParams>) {
-->
<!--- SUFFIX
}
-->
```kotlin
// 檢查 Agent 是否支援串流
if (client.cachedAgentCard().capabilities.streaming == true) {
    client.sendMessageStreaming(request).collect { response ->
        when (val event = response.data) {
            is Message -> {
                val text = event.parts
                    .filterIsInstance<TextPart>()
                    .joinToString { it.text }
                print(text) // 串流部分回應
            }
            is TaskStatusUpdateEvent -> {
                if (event.final) {
                    println("\nTask completed")
                }
            }
            else -> {}
        }
    }
} else {
    // 備援至非串流
    val response = client.sendMessage(request)
    // 處理單一回應
}
```
<!--- KNIT example-agent-to-agent-legacy-client-06.kt -->

### 5. 管理任務 {id="5-manage-tasks"}

A2A 用戶端提供了透過查詢狀態與取消伺服器任務來控制它們的方法。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.model.TaskIdParams
import ai.koog.a2a.v0_3.model.TaskQueryParams
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.a2a.v0_3.transport.Request

suspend fun manageTasks(client: A2AClient) {
-->
<!--- SUFFIX
}
-->
```kotlin
// 查詢任務狀態
val taskRequest = Request(data = TaskQueryParams(id = "task-123"))
val taskResponse = client.getTask(taskRequest)
val task = taskResponse.data

println("Task state: ${task.status.state}")

// 取消正在執行的任務
if (task.status.state == TaskState.Working) {
    val cancelRequest = Request(data = TaskIdParams(id = "task-123"))
    val cancelledTask = client.cancelTask(cancelRequest).data
    println("Task cancelled: ${cancelledTask.status.state}")
}
```
<!--- KNIT example-agent-to-agent-legacy-client-07.kt -->