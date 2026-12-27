---
status: beta
---

# A2A 使用入门

--8<-- "versioning-snippets.md:beta"

本页面将引导你完成最简单的可运行 A2A 设置：一个通过 HTTP 提供服务的 echo 智能体，以及一个调用它的客户端。
它使用当前的 A2A SDK（协议版本 1.0）。
若要先了解该协议，请参阅 [A2A 概览](index.md)。

## 依赖项 {id="dependencies"}

A2A 依赖项**未**包含在 `koog-agents` 中。请将所需模块添加到你的 `build.gradle.kts` 中。

对于服务器：

```kotlin
dependencies {
    // A2A 服务器及其内存存储
    implementation("ai.koog:a2a-server:$koogVersion")

    // HTTP JSON-RPC 传输与 Ktor 路由
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 服务器引擎（选择符合你需求的一个）以及用于流式传输的 Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

对于客户端：

```kotlin
dependencies {
    // A2A 客户端与 agent card 解析器
    implementation("ai.koog:a2a-client:$koogVersion")

    // HTTP JSON-RPC 传输
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 客户端引擎（选择符合你需求的一个）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 创建 echo 服务器 {id="create-an-echo-server"}

一个 A2A 服务器由四个部分组成：

* **agent executor**：包含智能体的业务逻辑。
* **agent card**：向客户端描述智能体的信息。
* **A2A server**：连接 agent executor、card 和存储。
* **transport**：通过 HTTP 提供 A2A 服务器服务。

### 实现 agent executor {id="implement-the-agent-executor"}

每当客户端发送消息时，[`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor) 都会处理一轮（turn）对话。
它通过 `TurnEventProcessor` 发送事件来报告进度。

下面的 executor 会创建一个任务，然后用一条重复接收到文本的消息来完成该任务。
每一轮对话都必须以终态（如 `TASK_STATE_COMPLETED`）或中断状态（如 `TASK_STATE_INPUT_REQUIRED`）结束。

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

        // 创建任务；服务器会将用户消息添加到其历史记录中
        eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)

        // 使用回复完成任务
        eventProcessor.sendStatusUpdate(
            TaskState.TASK_STATE_COMPLETED,
            eventProcessor.agentMessage(listOf(TextPart("Echo: $text")))
        )
    }
}
```
<!--- KNIT example-agent-to-agent-getting-started-01.kt -->

`sendTask`、`sendStatusUpdate` 和 `agentMessage` 辅助函数会自动填充该轮的 task ID 和 context ID，因此你无需手动构建这些事件。

### 使用 agent card 描述智能体 {id="describe-the-agent-with-an-agent-card"}

agent card 是一个 JSON 文档，客户端通过它来发现你的智能体。
`supportedInterfaces` 中的每个条目都会告诉客户端向何处发送请求，以及使用哪种协议绑定和版本。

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

### 通过 HTTP 提供智能体服务 {id="serve-the-agent-over-http"}

通过 executor 和 card 创建一个 [`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer)，将其包装在 `JsonRpcServerTransport` 中，并使用两个路由将其挂载到 Ktor 应用程序中：

* `a2aJsonRpcTransportRoute` 在 agent card 指定的 URL 上提供 A2A JSON-RPC 端点服务。
* `a2aAgentCardRoute` 在已知（well-known）路径上提供 agent card 服务，以便客户端发现该智能体。

该传输通过 Server-Sent Events 流式传输事件，因此应用程序必须安装 Ktor `SSE` 插件。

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
        install(SSE) // 流式传输所需

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-getting-started-03.kt -->

!!! note

    `A2AServer` 不会对请求进行身份验证或授权。在将智能体暴露给不受信任的客户端之前，请按照[安全性](server/security.md)中所述添加身份验证和授权。

## 从客户端调用智能体 {id="call-the-agent-from-a-client"}

A2A 客户端通过以下步骤调用智能体：

1. 使用 `AgentCardResolver` 获取 agent card。
2. 从 card 中选择客户端支持的接口。
3. 为该接口创建传输。
4. 基于 card 和 transport 创建一个 [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient)。

`UrlAgentCardResolver` 默认从已知路径获取 card。
客户端从 `supportedInterfaces` 中选取一个接口，该列表按照智能体的偏好顺序排列：此处选择协议版本为 1.x 的第一个 JSON-RPC 接口。
有关版本为何重要的说明，请参阅[选择接口](client/index.md#select-an-interface)。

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
    // 发现智能体
    val agentCard = UrlAgentCardResolver(baseUrl = "http://localhost:9999").use { it.resolve() }

    // 选取协议版本为 1.x 的第一个 JSON-RPC 接口
    val agentInterface = agentCard.supportedInterfaces.first {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    }

    // 连接到该接口
    val transport = HttpJsonRpcClientTransport(agentInterface)

    // 客户端拥有该 transport 并负责将其关闭
    A2AClient(card = agentCard, transport = transport).use { client ->
        val request = SendMessageRequest(
            message = Message(
                messageId = Uuid.random().toString(),
                role = Role.ROLE_USER,
                parts = listOf(TextPart("Hello, A2A!")),
            )
        )

        // 等待任务达到终态或中断状态
        when (val response = client.sendMessage(request)) {
            is Message -> println("Message: ${response.parts}")
            is Task -> println("Task ${response.status.state}: ${response.status.message?.parts}")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-getting-started-04.kt -->

如果智能体直接回复，`sendMessage` 会返回一个 `Message`；如果智能体通过任务进行处理，则返回一个 `Task`。
上述 echo 智能体创建了一个任务，因此你会收到一个处于 `TASK_STATE_COMPLETED` 状态的 `Task`，其状态消息中包含回复内容。

!!! tip

    在服务器运行期间，可以在浏览器中打开 `http://localhost:9999/.well-known/agent-card.json` 查看客户端所发现的 agent card。

## 示例 {id="examples"}

有关通过 A2A 提供由 Koog LLM 驱动的笑话智能体服务以及客户端聊天的完整示例，请参阅 [A2A 示例](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)（`simplejoke` 和 `advancedjoke`）。

## 后续步骤 {id="whats-next"}

* 阅读 [A2A 概览](index.md)，了解协议概念以及 Koog 如何对其提供支持。
* 在 [A2A 服务器](server/index.md)中了解如何配置服务器，并在 [Agent executor](server/agent-executor.md) 中了解如何实现智能体逻辑。
* 在 [A2A 客户端](client/index.md)中了解如何连接客户端，并在[调用与流式传输](client/calls.md)中了解如何发送消息、流式传输结果和管理任务。
* 在 [A2A 与 Koog 集成](a2a-koog-integration.md)中了解如何通过 A2A 提供 Koog 智能体服务，或从 Koog 智能体调用 A2A 智能体。
* 参阅[安全性](server/security.md)保护服务器安全，并阅读关于[错误](errors.md)的说明。
* 如果你使用的是已弃用的 0.3 SDK，请参阅[从 0.3 迁移](migration-from-v0_3.md)。