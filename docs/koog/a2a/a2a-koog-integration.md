---
status: beta
---

# A2A 与 Koog 集成

--8<-- "versioning-snippets.md:beta"

Koog 在两个方向上将 A2A 协议与 Koog agent 进行了集成：

* **通过 A2A 提供 Koog agent 服务。** 在 A2A [agent 执行器](server/agent-executor.md)内部运行 Koog agent，以便任何 A2A 客户端都可以与其通信。
* **从 Koog agent 调用 A2A agent。** 为 Koog agent 提供一组 [A2A 客户端](client/index.md)，使其节点能够向远程 A2A agent 发送消息。

该集成由两个 agent 特性（feature）以及一组消息转换器组成。
它不会添加任何节点：你需要按照[编写你自己的节点](#write-your-own-nodes)中的说明，编写工作流所需的节点。
本页面假定你已经知道如何设置 [A2A 服务器](server/index.md)和 [A2A 客户端](client/index.md)。
如果还不了解，请从[快速入门指南](getting-started.md)开始。

| 模块                         | 用途                                                                                              |
|------------------------------|---------------------------------------------------------------------------------------------------|
| `agents-features-a2a-server` | `A2AAgentServer` 特性：让 agent 的节点能够访问 agent 运行所在的 A2A 轮次（turn）。                 |
| `agents-features-a2a-client` | `A2AAgentClient` 特性：让 agent 的节点能够访问一组 `A2AClient`。                                   |
| `agents-features-a2a-core`   | A2A 消息与 Koog 消息之间的转换器。被上述两个特性模块所包含。                                      |

## 依赖项 {id="dependencies"}

A2A 依赖项**未**包含在 `koog-agents` 中。请根据你的用例将相应模块添加到 `build.gradle.kts` 中。

若要通过 A2A 提供 Koog agent 服务：

```kotlin
dependencies {
    // Koog A2A 服务器集成特性，包含 A2A 服务器和转换器
    implementation("ai.koog:agents-features-a2a-server:$koogVersion")

    // HTTP JSON-RPC 传输
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 服务器引擎（选择符合你需求的引擎）以及用于流式传输的 Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

若要从 Koog agent 调用 A2A agent：

```kotlin
dependencies {
    // Koog A2A 客户端集成特性，包含 A2A 客户端和转换器
    implementation("ai.koog:agents-features-a2a-client:$koogVersion")

    // HTTP JSON-RPC 传输
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 客户端引擎（选择符合你需求的引擎）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 通过 A2A 提供 Koog agent 服务 {id="serve-a-koog-agent-over-a2a"}

[`A2AAgentServer`](api:agents-features-a2a-server::ai.koog.agents.a2a.server.feature.A2AAgentServer) 特性持有 agent 运行所在的 A2A 轮次（turn）的两个对象：

* `context`：[`RequestContext`](api:a2a-server::ai.koog.a2a.server.turn.RequestContext)，包含请求、上下文 ID 和任务 ID，以及已存储的任务（如果该消息是继续之前的任务）。
* `eventProcessor`：[`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor)，agent 将事件发送至此。

agent 的任何节点都可以通过 `withA2AAgentServer { context / eventProcessor }` 读取它们。
关于 context 和 processor 提供的详细功能，请参阅 [Agent 执行器](server/agent-executor.md)。

### 在执行器中安装特性 {id="install-the-feature-in-an-executor"}

一个轮次对应一次 `AgentExecutor.execute` 调用，因此该特性必须在执行器中安装：为每个轮次创建 agent，使用该轮次的 `context` 和 `eventProcessor` 安装 `A2AAgentServer`，并运行 agent 直至完成。
切勿在多个轮次之间共享同一个 agent，因为该特性绑定到了单个轮次上。

以下示例使用了一个带有图策略（graph strategy）的 agent，该策略将在下一节中定义。

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.agents.a2a.server.feature.A2AAgentServer
import ai.koog.agents.core.agent.AIAgent
import ai.koog.agents.core.dsl.builder.strategy
import ai.koog.prompt.executor.clients.openai.OpenAIModels
import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor

val a2aStrategy = strategy<String, String>("a2a-agent") {
    nodeStart then nodeFinish
}

-->
```kotlin
class KoogAgentExecutor : AgentExecutor {
    private val promptExecutor = simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY"))

    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 为每个轮次创建 agent，使其获取该轮次的 context 和 event processor
        val agent = AIAgent(
            promptExecutor = promptExecutor,
            llmModel = OpenAIModels.Chat.GPT4o,
            strategy = a2aStrategy,
        ) {
            install(A2AAgentServer) {
                this.context = context
                this.eventProcessor = eventProcessor
            }
        }

        // 当 execute 返回时该轮次结束，因此需运行 agent 直至完成
        agent.run(context.params.message.parts.filterIsInstance<TextPart>().joinToString("\n") { it.text })
    }
}
```
<!--- KNIT example-agent-to-agent-koog-integration-01.kt -->

### 从节点发送事件 {id="send-events-from-nodes"}

agent 通过从其节点发送事件来向客户端报告进度。
事件的规则与任何[执行器](server/agent-executor.md#send-events)相同：

* 在 agent 结束之前，发送一个终态任务状态（如 `TASK_STATE_COMPLETED`），或中断状态（如 `TASK_STATE_INPUT_REQUIRED`）。
* `Message` 回复会关闭轮次，且仅允许在不继续现有任务的轮次中使用。

发送事件的一种便捷方式是**节点工厂（node factory）**：一个返回节点的函数，以便你可以在多个策略中重用它。下面的工厂在 agent 开始工作时创建任务，并在 agent 得到答案时完成该任务。

<!--- INCLUDE
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask
import ai.koog.agents.a2a.server.feature.withA2AAgentServer
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node

-->
```kotlin
fun nodeStartA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { input ->
        withA2AAgentServer {
            eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)
        }
        input
    }

fun nodeCompleteA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { answer ->
        withA2AAgentServer {
            eventProcessor.sendStatusUpdate(
                TaskState.TASK_STATE_COMPLETED,
                eventProcessor.agentMessage(listOf(TextPart(answer))),
            )
        }
        answer
    }
```
<!--- KNIT example-agent-to-agent-koog-integration-02.kt -->

在策略中将这些工厂与实际执行工作的节点一起使用：

<!--- INCLUDE
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node
import ai.koog.agents.core.dsl.builder.strategy

fun nodeStartA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> = node(name) { it }

fun nodeCompleteA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> = node(name) { it }

-->
```kotlin
val a2aStrategy = strategy<String, String>("a2a-agent") {
    val startTask by nodeStartA2ATask()

    val askLLM by node<String, String> { question ->
        llm.writeSession {
            appendPrompt { user(question) }
            requestLLMWithoutTools().textContent()
        }
    }

    val completeTask by nodeCompleteA2ATask()

    nodeStart then startTask then askLLM then completeTask then nodeFinish
}
```
<!--- KNIT example-agent-to-agent-koog-integration-03.kt -->

### 提供执行器服务 {id="serve-the-executor"}

将执行器传递给 `A2AServer` 并通过 HTTP 提供服务，操作与[快速入门指南](getting-started.md#serve-the-agent-over-http)中完全一致。
有关服务器的配置选项，请参阅 [A2A 服务器](server/index.md)。

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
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
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

class KoogAgentExecutor : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

private val agentCard = AgentCard(
    name = "Koog Agent",
    description = "A Koog agent served over A2A",
    version = "1.0.0",
    supportedInterfaces = listOf(
        AgentInterface(
            url = "http://localhost:9999/a2a",
            protocolBinding = TransportProtocol.JSONRPC,
            protocolVersion = "1.0",
        )
    ),
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = listOf(
        AgentSkill(
            id = "answer",
            name = "Answer",
            description = "Answers questions",
            tags = listOf("answer"),
        )
    ),
)

-->
```kotlin
fun main() {
    val a2aServer = A2AServer(
        agentExecutor = KoogAgentExecutor(),
        agentCard = agentCard,
    )
    val transport = JsonRpcServerTransport(a2aServer)

    embeddedServer(CIO, port = 9999) {
        install(SSE) // 流式传输所必需

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-koog-integration-04.kt -->

### 保持对话 {id="keep-the-conversation"}

A2A 服务器不会保留 agent 的对话，该特性也不会。
如果你的 agent 需要跨消息的记忆能力，请在执行器中将 [`ContextMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.ContextMessageStorage) 绑定到该轮次的 context，并将其传递给你的节点，正如 `simplejoke` 和 `advancedjoke` [示例](#examples)中所做的那样。
后文介绍的转换器可将存储的 A2A 消息转换为 Koog 消息以供 Prompt 使用。
关于存储本身的详细信息，请参阅[对话记忆](server/agent-executor.md#conversation-memory)。

<!--- CLEAR -->

## 从 Koog agent 调用 A2A agent {id="call-a2a-agents-from-a-koog-agent"}

[`A2AAgentClient`](api:agents-features-a2a-client::ai.koog.agents.a2a.client.feature.A2AAgentClient) 特性持有一个 [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient) 的映射（Map），以你自选的 agent ID 作为键。
agent 的任何节点都可以通过 `withA2AAgentClient { a2aClientOrThrow(agentId) }` 获取客户端，如果没有使用该 ID 注册的客户端，则会抛出 `NoSuchElementException`。

你需要自行创建并配置客户端（如 [A2A 客户端](client/index.md)中所述），并自行关闭它们：该特性不会自动关闭客户端。
按照[调用与流式传输](client/calls.md)中的说明使用客户端。

以下示例编写了一个节点工厂，用于将问题发送给远程 agent 并返回其回答的文本，同时展示了一个使用该工厂的策略，以及一个安装了该客户端的 agent。
远程 agent 要么回复 `Message`，要么回复 `Task`，因此该节点对两者都进行了处理。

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
import ai.koog.agents.a2a.client.feature.A2AAgentClient
import ai.koog.agents.a2a.client.feature.a2aClientOrThrow
import ai.koog.agents.a2a.client.feature.withA2AAgentClient
import ai.koog.agents.core.agent.AIAgent
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node
import ai.koog.agents.core.dsl.builder.strategy
import ai.koog.prompt.executor.clients.openai.OpenAIModels
import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
@OptIn(ExperimentalUuidApi::class)
fun nodeAskA2AAgent(agentId: String, name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { question ->
        withA2AAgentClient {
            val request = SendMessageRequest(
                message = Message(
                    messageId = Uuid.random().toString(),
                    role = Role.ROLE_USER,
                    parts = listOf(TextPart(question)),
                )
            )

            val parts = when (val response = a2aClientOrThrow(agentId).sendMessage(request)) {
                is Message -> response.parts
                is Task -> response.status.message?.parts.orEmpty()
            }

            parts.filterIsInstance<TextPart>().joinToString("\n") { it.text }
        }
    }

val askRemoteStrategy = strategy<String, String>("ask-remote-agent") {
    val askJokeAgent by nodeAskA2AAgent("jokes")

    val retell by node<String, String> { joke ->
        llm.writeSession {
            appendPrompt { user("Retell this joke in one sentence: $joke") }
            requestLLMWithoutTools().textContent()
        }
    }

    nodeStart then askJokeAgent then retell then nodeFinish
}

suspend fun main() {
    val agentCard = UrlAgentCardResolver(baseUrl = "http://localhost:9999").use { it.resolve() }
    val agentInterface = agentCard.supportedInterfaces.first {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    }
    val transport = HttpJsonRpcClientTransport(agentInterface)

    A2AClient(card = agentCard, transport = transport).use { jokeClient ->
        val agent = AIAgent(
            promptExecutor = simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY")),
            llmModel = OpenAIModels.Chat.GPT4o,
            strategy = askRemoteStrategy,
        ) {
            install(A2AAgentClient) {
                a2aClients = mapOf("jokes" to jokeClient)
            }
        }

        println(agent.run("Tell me a joke about Kotlin"))
    }
}
```
<!--- KNIT example-agent-to-agent-koog-integration-05.kt -->

## 编写你自己的节点 {id="write-your-own-nodes"}

这些特性提供了对 A2A 轮次和 A2A 客户端的访问能力，但 Koog agent 如何使用它们取决于你的工作流。
因此，该集成并未附带任何开箱即用的现成节点：请为你的 agent 量身编写节点和节点工厂函数，并将 agent 的 A2A 特定逻辑放入其中。
如果你曾使用过 0.3 集成中的 `nodeA2A*` 节点，请参阅[从 0.3 迁移](migration-from-v0_3.md#koog-agent-features)。
这里的节点属于普通的 Koog 节点，因此[自定义节点](../custom-nodes.md)中的所有内容均适用。

提供 A2A 服务的 agent 节点通常执行以下操作之一：

* 读取请求：`withA2AAgentServer { context.params.message }`，或通过 `withA2AAgentServer { context.task }` 读取已存储的任务。
* 将先前的消息加载到 prompt 中，并使用 [`toKoogMessage`](#convert-messages) 进行转换。
* 发送事件：创建任务、更改其状态、发送工件（artifact）或回复消息。
* 请求客户端提供更多输入，并结束轮次。

下面的工厂展示了后三种操作：加载任务历史记录、将结果作为工件发送，以及向客户端提问。

<!--- INCLUDE
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendArtifact
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.agents.a2a.core.toKoogMessage
import ai.koog.agents.a2a.server.feature.withA2AAgentServer
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node

-->
```kotlin
// 如果该消息是继续之前的任务，则将任务历史记录放入 prompt 中
fun nodeLoadA2ATaskHistory(name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { input ->
        val task = withA2AAgentServer { context.task }

        if (task != null) {
            val history = (task.history.orEmpty() + listOfNotNull(task.status.message)).map { it.toKoogMessage() }

            llm.writeSession {
                appendPrompt { messages(history) }
            }
        }

        input
    }

// 将结果作为任务的工件发送，并将其传递下去
fun nodeSendA2AArtifact(artifactId: String, name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { result ->
        withA2AAgentServer {
            eventProcessor.sendArtifact(parts = listOf(TextPart(result)), artifactId = artifactId)
        }
        result
    }

// 向客户端提问；agent 必须在此节点之后结束，因为该轮次将在中断状态下结束
fun nodeAskA2AUser(name: String? = null): AIAgentNodeDelegate<String, Unit> =
    node(name) { question ->
        withA2AAgentServer {
            eventProcessor.sendStatusUpdate(
                TaskState.TASK_STATE_INPUT_REQUIRED,
                eventProcessor.agentMessage(listOf(TextPart(question))),
            )
        }
    }
```
<!--- KNIT example-agent-to-agent-koog-integration-06.kt -->

`advancedjoke` [示例](#examples)在一个完整的图策略中组合了此类节点：它对请求进行分类、创建任务、通过 `TASK_STATE_INPUT_REQUIRED` 要求进一步澄清，并将笑话作为工件进行交付。

<!--- CLEAR -->

## 转换消息 {id="convert-messages"}

`agents-features-a2a-core` 模块负责在 A2A 消息与 Koog 消息之间进行相互转换。
你需要使用它来将 A2A 消息注入 LLM prompt，以及将 LLM 响应转换为 A2A 消息。

| 函数                                                                                                                    | 功能说明                                                                       |
|-------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| [`A2AMessage.toKoogMessage()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toKoogMessage)                     | 将 A2A 消息转换为 Koog 的 `Message.User` 或 `Message.Assistant`。             |
| [`Message.toA2AMessage()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toA2AMessage)                          | 将 Koog 的 `Message.User` 或 `Message.Assistant` 转换为 A2A 消息。             |
| [`Part.toKoogPart()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toKoogPart)                                 | 将一个 A2A part 转换为 Koog 内容部分（content part）。                         |
| [`MessagePart.ContentPart.toA2APart()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toA2APart)                | 将一个 Koog 内容部分（content part）转换为 A2A part。                         |

`A2AMessage` 是 `ai.koog.a2a.model.Message` 的类型别名，用于避免与 Koog 的 `Message` 发生命名冲突。

### 角色 (Roles) {id="roles"}

| A2A 角色          | Koog 消息           |
|-------------------|---------------------|
| `ROLE_USER`       | `Message.User`      |
| `ROLE_AGENT`      | `Message.Assistant` |
| `ROLE_UNSPECIFIED` | 不进行转换：`toKoogMessage` 会抛出 `IllegalArgumentException` |

对于除 `Message.User` 和 `Message.Assistant` 之外的任何 Koog 消息，`toA2AMessage` 都会抛出 `IllegalArgumentException`。
它仅转换消息的内容部分（文本和附件）。

### 内容部分 (Parts) {id="parts"}

Part 按顺序进行一对一转换。

| A2A part                  | Koog part                                                                                         |
|---------------------------|---------------------------------------------------------------------------------------------------|
| `TextPart`                | `MessagePart.Text`                                                                                |
| 带有 `filename` 的 `TextPart` | 包含纯文本内容的 `MessagePart.Attachment`。MIME 类型为 `mediaType`，若无则为 `text/plain`。         |
| `DataPart`                | 包含格式化美化后的数据 JSON 的 `MessagePart.Text`。Koog 没有结构化数据 part。                     |
| `FileBytesPart`           | 包含二进制内容的 `MessagePart.Attachment`                                                         |
| `FileUrlPart`             | 包含 URL 内容的 `MessagePart.Attachment`                                                          |

对于文件，MIME 类型为 `mediaType`；如果不存在，则为 `application/octet-stream`。
附件的类型取决于 MIME 类型：

| MIME 类型       | 附件源 (Attachment source) |
|-----------------|--------------------------|
| `image/*`       | `AttachmentSource.Image` |
| `video/*`       | `AttachmentSource.Video` |
| `audio/*`       | `AttachmentSource.Audio` |
| 其他任何类型    | `AttachmentSource.File`  |

包含纯文本内容的附件始终为 `AttachmentSource.File`。
附件的 `format` 是 `filename` 的扩展名（如果存在）；否则为 MIME 子类型：例如 `image/png` 对应 `png`。

反向转换将 `MessagePart.Text` 映射为 `TextPart`，
将包含纯文本内容的附件映射为带有该附件 `filename` 和 `mediaType` 的 `TextPart`，
将二进制内容映射为 `FileBytesPart`，并将 URL 内容映射为 `FileUrlPart`。

### A2A 元数据 {id="a2a-metadata"}

Koog 消息无法容纳 A2A 消息包含的所有内容。
转换器会将剩余信息保存在一个 [`MessageA2AMetadata`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.MessageA2AMetadata) 对象中，`toKoogMessage` 会将其存储在 Koog 消息的元数据中，键名为 `MESSAGE_A2A_METADATA_KEY`（`a2a_metadata`）：

| 属性               | 内容                                                                            |
|--------------------|---------------------------------------------------------------------------------|
| `messageId`        | A2A 消息的 ID。                                                                 |
| `contextId`、`taskId` | 消息的上下文和任务。                                                           |
| `referenceTaskIds` | 该消息引用的任务 ID。                                                           |
| `metadata`         | 消息的元数据。                                                                  |
| `extensions`       | 消息扩展的 URI。                                                                |
| `parts`            | Koog part 无法容纳的 part 详细信息，见下文。                                    |

`parts` 是一个与 Koog 消息的内容部分对齐的列表：`parts[i]` 对应第 i 个 part。
每个条目是一个包含 Koog part 无法容纳的 `filename`、`mediaType` 和 `metadata` 的 `PartA2AMetadata`，如果无需存储任何内容则为 `null`。
对于转换为附件的 part，仅存储 `metadata`，因为附件本身已包含文件名和 MIME 类型。

`toA2AMessage` 会重新读取该元数据并将其还原，因此消息在往返转换后仍能保持完整。
当 Koog part 和存储的条目都具有某个值时，以 Koog part 为准。
如果内容部分的数量与 `parts` 的大小不一致（例如因为你编辑了消息），则存储的 `parts` 将被忽略，但仍会使用消息级别的属性。
`DataPart` 的 JSON 结构不会被还原：它将作为包含 JSON 文本的 `TextPart` 返回。

使用 `metaInfo.getA2AMetadata()` 读取 Koog 消息的元数据。
向 `toA2AMessage(a2aMetadata)` 传入 `MessageA2AMetadata` 可覆盖存储的元数据，例如用于设置回复的 ID，如下面的示例所示。
在没有任何元数据的情况下，`toA2AMessage` 会生成一个随机的 `messageId`。

<!--- INCLUDE
import ai.koog.a2a.model.FileUrlPart
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.agents.a2a.core.A2AMessage
import ai.koog.agents.a2a.core.MessageA2AMetadata
import ai.koog.agents.a2a.core.getA2AMetadata
import ai.koog.agents.a2a.core.toA2AMessage
import ai.koog.agents.a2a.core.toKoogMessage
import ai.koog.prompt.message.Message
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
fun convertIncomingMessage() {
    val a2aMessage = A2AMessage(
        messageId = "message-1",
        role = Role.ROLE_USER,
        contextId = "context-1",
        parts = listOf(
            TextPart("What is on this picture?"),
            FileUrlPart(url = "https://example.com/cat.png", filename = "cat.png", mediaType = "image/png"),
        ),
    )

    // 包含文本部分和图像附件的 Message.User
    val koogMessage = a2aMessage.toKoogMessage()
    println(koogMessage)

    // MessageA2AMetadata(messageId = "message-1", contextId = "context-1", ...)
    println(koogMessage.metaInfo.getA2AMetadata())

    // 原始 A2A 消息
    println(koogMessage.toA2AMessage())
}

@OptIn(ExperimentalUuidApi::class)
suspend fun replyWithLLMResponse(
    response: Message.Assistant,
    context: RequestContext<SendMessageRequest>,
    eventProcessor: TurnEventProcessor
) {
    val reply = response.toA2AMessage(
        a2aMetadata = MessageA2AMetadata(
            messageId = Uuid.random().toString(),
            contextId = context.contextId,
        )
    )

    eventProcessor.sendMessage(reply)
}
```
<!--- KNIT example-agent-to-agent-koog-integration-07.kt -->

## 示例 {id="examples"}

[A2A 示例](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)在 A2A 的两端均运行带有 LLM 的 Koog agent。
它们使用了 OpenAI、Anthropic 和 Google 模型，因此在运行之前请设置 `OPENAI_API_KEY`、`ANTHROPIC_API_KEY` 和 `GOOGLE_API_KEY` 环境变量。
在一个终端中启动服务器，在另一个终端中启动客户端。

| 示例                                                                                                                                                              | 功能展示                                                                                                                                                      | 运行方式                                                                                            |
|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------|
| [`simplejoke`](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/simplejoke)                     | 一个聊天风格的笑话 agent，它使用消息进行回复，并将每个上下文的对话保存在消息存储中。它直接调用 LLM 并使用转换器，而不使用额外特性。                           | `./gradlew runExampleSimpleJokeAgentServer`（端口 9998），然后运行 `./gradlew runExampleSimpleJokeAgentClient` |
| [`advancedjoke`](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/advancedjoke)                 | 一个基于任务的笑话 agent，具备图策略并使用 `A2AAgentServer` 特性。它会要求澄清、将笑话作为工件交付，并向客户端流式传输事件。                                    | `./gradlew runExampleAdvancedJokeAgentServer`（端口 9999），然后运行 `./gradlew runExampleAdvancedJokeAgentClient` |

针对已弃用的 A2A 0.3 SDK 的示例在 [A2A 0.3 SDK 文档](v0_3/index.md)中进行了介绍。