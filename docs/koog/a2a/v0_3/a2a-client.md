---
status: deprecated
---

# A2A 0.3 客户端

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

A2A 客户端使你能够通过网络与符合 A2A 规范的 Agent 进行通信。
它提供了 [A2A 协议规范](https://a2a-protocol.org/latest/specification/) 的完整实现，负责处理 Agent 发现、消息交换、任务管理以及实时流式响应。

## 依赖项 {id="dependencies"}

要在项目中使用 A2A 客户端，请将以下依赖项添加到 `build.gradle.kts` 中：

```kotlin
dependencies {
    // A2A 客户端核心库
    implementation("ai.koog:a2a-v0_3-client:$koogVersion")

    // HTTP JSON-RPC 传输（最常用）
    implementation("ai.koog:a2a-v0_3-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 客户端引擎（选择满足你需求的一款）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 概述 {id="overview"}

A2A 客户端充当应用程序与符合 A2A 规范的 Agent 之间的桥梁。
它在保持协议合规性并提供稳健会话管理的同时，统筹编排整个通信生命周期。

## 核心组件 {id="core-components"}

### A2AClient {id="a2aclient"}

实现完整 A2A 协议的主客户端类。它充当中心协调器，负责：

- **管理** 连接并通过可插拔解析器进行 Agent 发现
- **编排** 消息交换和任务操作，自动保证协议合规性
- **处理** 流式响应以及在 Agent 支持时的实时通信
- 为稳健的应用程序 **提供** 全面的错误处理与回退机制

`A2AClient` 接受两个必需形参：

* `ClientTransport`：负责处理网络通信层
* `AgentCardResolver`：负责处理 Agent 发现和元数据检索

`A2AClient` 接口提供了几个与 A2A Agent 交互的关键方法：

* `connect` 方法 - 用于连接到 Agent 并检索其能力，从而发现该 Agent 可以执行的操作并缓存 AgentCard
* `sendMessage` 方法 - 用于向 Agent 发送消息并接收单一响应，适用于简单的请求-响应模式
* `sendMessageStreaming` 方法 - 用于发送支持流式传输的消息以获取实时响应，返回包含部分消息和任务更新的事件 Flow
* `getTask` 方法 - 用于查询特定任务的状态和详细信息
* `cancelTask` 方法 - 在 Agent 支持取消的情况下，用于取消正在运行的任务
* `cachedAgentCard` 方法 - 无需发起网络请求即可获取缓存的 AgentCard，如果尚未调用 `connect` 则返回 null

### ClientTransport {id="clienttransport"}

`ClientTransport` 接口处理底层网络通信，而 A2A 客户端则管理协议逻辑。
它抽象了传输相关的具体细节，使你可以无缝使用不同的协议。

#### HTTP JSON-RPC 传输 {id="http-json-rpc-transport"}

A2A Agent 最常用的传输：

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
    url = "https://agent.example.com/a2a",        // Agent 端点 URL
    baseHttpClient = HttpClient(CIO) {            // 可选：自定义 HTTP 客户端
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

`AgentCardResolver` 接口用于检索 Agent 元数据和能力。
它支持从各种来源发现 Agent，并支持缓存策略以实现最佳性能。

#### URL Agent Card 解析器 {id="url-agent-card-resolver"}

按照 A2A 规范从 HTTP 端点获取 AgentCard：

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.UrlAgentCardResolver
import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO

-->
```kotlin
val agentCardResolver = UrlAgentCardResolver(
    baseUrl = "https://agent.example.com",           // Agent 服务的基础 URL
    path = "/.well-known/agent-card.json",           // 标准 AgentCard 位置
    baseHttpClient = HttpClient(CIO),                // 可选：自定义 HTTP 客户端
)
```
<!--- KNIT example-agent-to-agent-legacy-client-02.kt -->

## 快速入门 {id="quickstart"}

### 1. 创建客户端 {id="1-create-the-client"}

定义传输与 AgentCard 解析器，并创建客户端。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.client.UrlAgentCardResolver
import ai.koog.a2a.v0_3.transport.client.jsonrpc.http.HttpJSONRPCClientTransport

-->
```kotlin
// HTTP JSON-RPC 传输
val transport = HttpJSONRPCClientTransport(
    url = "https://agent.example.com/a2a"
)

// AgentCard 解析器
val agentCardResolver = UrlAgentCardResolver(
    baseUrl = "https://agent.example.com",
    path = "/.well-known/agent-card.json"
)

// 创建客户端
val client = A2AClient(transport, agentCardResolver)
```
<!--- KNIT example-agent-to-agent-legacy-client-03.kt -->

### 2. 连接与发现 {id="2-connect-and-discover"}

连接到 Agent 并检索其 AgentCard。
获取 Agent 的 AgentCard 后，你便可以查询其能力并执行其他操作，例如检查它是否支持流式传输。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient

suspend fun connect(client: A2AClient) {
-->
<!--- SUFFIX
}
-->
```kotlin
// 连接并检索 Agent 能力
client.connect()
val agentCard = client.cachedAgentCard()

println("Connected to: ${agentCard.name}")
println("Supports streaming: ${agentCard.capabilities.streaming}")
```
<!--- KNIT example-agent-to-agent-legacy-client-04.kt -->

### 3. 发送消息 {id="3-send-messages"}

向 Agent 发送消息并接收单一响应。
如果 Agent 直接响应，则响应可以是该消息本身；如果 Agent 正在执行任务，则响应可以是一个任务事件。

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

// 处理响应
when (val event = response.data) {
    is Message -> {
        val text = event.parts
            .filterIsInstance<TextPart>()
            .joinToString { it.text }
        print(text) // 流式输出部分响应
    }
    is Task -> {
        if (event.status.state == TaskState.Completed) {
            println("\nTask completed")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-client-05.kt -->

### 4. 流式发送消息 {id="4-send-messages-streaming"}

A2A 客户端支持用于实时通信的流式响应。
它不会接收单一响应，而是返回一个包含消息和任务更新的事件 `Flow`。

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
// 检查 Agent 是否支持流式传输
if (client.cachedAgentCard().capabilities.streaming == true) {
    client.sendMessageStreaming(request).collect { response ->
        when (val event = response.data) {
            is Message -> {
                val text = event.parts
                    .filterIsInstance<TextPart>()
                    .joinToString { it.text }
                print(text) // 流式输出部分响应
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
    // 回退到非流式
    val response = client.sendMessage(request)
    // 处理单一响应
}
```
<!--- KNIT example-agent-to-agent-legacy-client-06.kt -->

### 5. 管理任务 {id="5-manage-tasks"}

A2A 客户端提供了通过查询服务器任务的状态并取消它们来控制这些任务的方法。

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
// 查询任务状态
val taskRequest = Request(data = TaskQueryParams(id = "task-123"))
val taskResponse = client.getTask(taskRequest)
val task = taskResponse.data

println("Task state: ${task.status.state}")

// 取消正在运行的任务
if (task.status.state == TaskState.Working) {
    val cancelRequest = Request(data = TaskIdParams(id = "task-123"))
    val cancelledTask = client.cancelTask(cancelRequest).data
    println("Task cancelled: ${cancelledTask.status.state}")
}
```
<!--- KNIT example-agent-to-agent-legacy-client-07.kt -->