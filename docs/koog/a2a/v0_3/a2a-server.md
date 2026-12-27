---
status: deprecated
---

# A2A 0.3 服务器

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

A2A 服务器允许您通过标准化的 A2A (Agent-to-Agent) 协议公开 AI agent。它提供了 [A2A 协议规范](https://a2a-protocol.org/latest/specification/) 的完整实现，负责处理客户端请求、执行 agent 逻辑、管理复杂的任务生命周期，并支持实时流式响应。

## 依赖项 {id="dependencies"}

要在您的项目中使用 A2A 服务器，请将以下依赖项添加到您的 `build.gradle.kts` 中：

```kotlin
dependencies {
    // 核心 A2A 服务器库
    implementation("ai.koog:a2a-v0_3-server:$koogVersion")

    // HTTP JSON-RPC 传输（最常用）
    implementation("ai.koog:a2a-v0_3-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 服务器引擎（选择符合您需求的引擎）
    implementation("io.ktor:ktor-server-netty:$ktorVersion")
}
```

<!--- CLEAR -->

## 概述 {id="overview"}

A2A 服务器充当 A2A 协议传输层与自定义 agent 逻辑之间的桥梁。
它在保持协议合规性并提供强大的会话管理的同时，编排整个请求生命周期。

## 核心组件 {id="core-components"}

### A2AServer {id="a2aserver"}

实现完整 A2A 协议的主服务器类。它充当核心协调器，负责：

- 根据协议规范**验证**传入请求
- **管理**并发会话与任务生命周期
- **编排**传输层、存储层与业务逻辑层之间的通信
- **处理**所有协议操作：消息发送、任务查询、取消操作、推送通知

`A2AServer` 接受两个必需形参：

* `AgentExecutor`：定义 agent 的业务逻辑实现
* `AgentCard`：定义 agent 的功能与元数据

以及若干可选形参，可用于自定义其存储与传输行为。

### AgentExecutor {id="agentexecutor"}

`AgentExecutor` 接口是实现 agent 核心业务逻辑的地方。
它充当 A2A 协议与特定 AI agent 功能之间的桥梁。
要启动 agent 的执行，必须实现用于定义 agent 逻辑的 `execute` 方法。
要取消 agent，必须实现 `cancel` 方法。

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
        // Agent 逻辑位于此处
    }

    override suspend fun cancel(
        context: RequestContext<TaskIdParams>,
        eventProcessor: SessionEventProcessor,
        agentJob: Deferred<Unit>?
    ) {
        // 在此处取消 agent，可选
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-server-01.kt -->

`RequestContext` 提供了关于当前请求的丰富信息，
包括当前会话的 `contextId` 和 `taskId`、发送的 `message` 以及请求的 `params`。

`SessionEventProcessor` 负责与客户端通信：

- **`sendMessage(message)`**：发送即时响应（聊天式交互）
- **`sendTaskEvent(event)`**：发送任务相关更新（长时间运行的操作）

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
// 用于即时响应（例如聊天机器人）
eventProcessor.sendMessage(
    Message(
        messageId = generateId(),
        role = Role.Agent,
        parts = listOf(TextPart("Here's your answer!")),
        contextId = context.contextId
    )
)

// 用于基于任务的操作
eventProcessor.sendTaskEvent(
    TaskStatusUpdateEvent(
        contextId = context.contextId,
        taskId = context.taskId,
        status = TaskStatus(
            state = TaskState.Working,
            message = Message(/* 进度更新 */),
            timestamp = Clock.System.now()
        ),
        final = false  // 后续还有更多更新
    )
)
```
<!--- KNIT example-agent-to-agent-legacy-server-02.kt -->

### AgentCard {id="agentcard"}

`AgentCard` 充当 agent 的自描述清单。它向客户端说明 agent 可以执行的操作、如何与其通信以及具有哪些安全要求。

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
    // 基本身份标识
    name = "Advanced Recipe Assistant",
    description = "AI agent specialized in cooking advice, recipe generation, and meal planning",
    version = "2.1.0",
    protocolVersion = "0.3.0",

    // 通信设置
    url = "https://api.example.com/a2a",
    preferredTransport = TransportProtocol.JSONRPC,

    // 可选：多传输协议支持
    additionalInterfaces = listOf(
        AgentInterface("https://api.example.com/a2a", TransportProtocol.JSONRPC),
    ),

    // 功能声明
    capabilities = AgentCapabilities(
        streaming = true,              // 支持实时响应
        pushNotifications = true,      // 发送异步通知
        stateTransitionHistory = true  // 维护任务历史记录
    ),

    // 内容类型支持
    defaultInputModes = listOf("text/plain", "text/markdown", "image/jpeg"),
    defaultOutputModes = listOf("text/plain", "text/markdown", "application/json"),

    // 定义可用的安全方案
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

    // 指定安全要求（要求的逻辑或关系）
    security = listOf(
        mapOf("bearer" to listOf("read", "write")),  // 选项 1：具有 read/write 作用域的 JWT
        mapOf("api-key" to emptyList())              // 选项 2：API 密钥
    ),

    // 为已通过身份验证的用户启用扩展卡片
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

    // 可选：品牌信息
    iconUrl = "https://example.com/agent-icon.png",
    documentationUrl = "https://docs.example.com/recipe-agent",
    provider = AgentProvider(
        organization = "CookingAI Inc.",
        url = "https://cookingai.com"
    )
)
```
<!--- KNIT example-agent-to-agent-legacy-server-03.kt -->

### 传输层 {id="transport-layer"}

A2A 本身支持多种用于与客户端通信的传输协议。
目前，Koog 提供了基于 HTTP 的 JSON-RPC 服务器传输实现。

#### HTTP JSON-RPC 传输 {id="http-json-rpc-transport"}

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
    engineFactory = CIO,           // Ktor 引擎（CIO、Netty、Jetty）
    port = 8080,                   // 服务器端口
    path = "/a2a",                 // API 端点路径
    wait = true                    // 阻塞直到服务器停止
)
```
<!--- KNIT example-agent-to-agent-legacy-server-04.kt -->

### 存储 {id="storage"}

A2A 服务器采用可插拔的存储架构，将不同类型的数据分离开来。
所有存储实现都是可选的，开发时默认使用内存变体。

- **TaskStorage**：任务生命周期管理 - 存储和管理任务状态、历史记录与工件
- **MessageStorage**：会话历史记录 - 管理会话上下文中的消息历史记录
- **PushNotificationConfigStorage**：Webhook 管理 - 管理用于异步通知的 Webhook 配置

## 快速入门 {id="quickstart"}

### 1. 创建 AgentCard {id="1-create-agentcard"}
定义 agent 的功能与元数据。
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

    // 通信设置
    url = "https://api.example.com/a2a",
    preferredTransport = TransportProtocol.JSONRPC,

    // 功能声明
    capabilities =
        AgentCapabilities(
            streaming = true,              // 支持实时响应
            pushNotifications = true,      // 发送异步通知
            stateTransitionHistory = true  // 维护任务历史记录
        ),

    // 内容类型支持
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

### 2. 创建 AgentExecutor {id="2-create-an-agentexecutor"}
在 executor 中实现 agent 逻辑，处理传入请求并发送响应。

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

        // 回显用户的消息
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

### 2. 创建服务器 {id="2-create-the-server"}
将 agent executor 和 agent card 传递给服务器。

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

### 3. 添加传输层 {id="3-add-transport-layer"}
创建传输层并启动服务器。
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
// HTTP JSON-RPC 传输
val transport = HttpJSONRPCServerTransport(server)
transport.start(
    engineFactory = CIO,
    port = 8080,
    path = "/agent",
    wait = true
)
```
<!--- KNIT example-agent-to-agent-legacy-server-08.kt -->

## Agent 实现模式 {id="agent-implementation-patterns"}

### 简单响应 Agent {id="simple-response-agent"}
如果 agent 仅需响应单条消息，可以将其实现为简单 agent。
当 agent 的执行逻辑并不复杂且不耗时时，也可以使用此模式。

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

### 基于任务的 Agent {id="task-based-agent"}
如果 agent 的执行逻辑较复杂且需要多个步骤，可以将其实现为基于任务的 agent。
当 agent 的执行逻辑耗时且需要挂起时，也可以使用此模式。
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
        // 发送运行中状态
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

        // 执行任务...

        // 发送完成状态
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