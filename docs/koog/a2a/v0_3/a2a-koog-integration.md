---
status: deprecated
---

# A2A 0.3 与 Koog 集成

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

Koog 提供了与 A2A 协议的无缝集成，允许你将 Koog agent 作为 A2A 服务器公开，并将 Koog agent 连接到其他符合 A2A 规范的 agent。

## 依赖项 {id="dependencies"}

A2A Koog 集成需要根据你的用例引入特定的 feature 模块：

### 将 Koog Agent 公开为 A2A 服务器 {id="for-exposing-koog-agents-as-a2a-servers"}

将以下依赖项添加到你的 `build.gradle.kts` 中：

```kotlin
dependencies {
    // Koog A2A 服务器集成 feature
    implementation("ai.koog:agents-features-a2a-v0_3-server:$koogVersion")

    // HTTP JSON-RPC 传输
    implementation("ai.koog:a2a-v0_3-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 服务器引擎（选择符合你需求的一个）
    implementation("io.ktor:ktor-server-netty:$ktorVersion")
}
```

<!--- CLEAR -->

### 将 Koog Agent 连接到 A2A Agent {id="for-connecting-koog-agents-to-a2a-agents"}

将以下依赖项添加到你的 `build.gradle.kts` 中：

```kotlin
dependencies {
    // Koog A2A 客户端集成 feature
    implementation("ai.koog:agents-features-a2a-v0_3-client:$koogVersion")

    // HTTP JSON-RPC 传输
    implementation("ai.koog:a2a-v0_3-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 客户端引擎（选择符合你需求的一个）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 概述 {id="overview"}

该集成支持两种主要模式：

1. **将 Koog agent 公开为 A2A 服务器** - 使你的 Koog agent 可通过 A2A 协议被发现和访问
2. **将 Koog agent 连接到 A2A agent** - 让你的 Koog agent 与其他符合 A2A 规范的 agent 进行通信

## 将 Koog Agent 公开为 A2A 服务器 {id="exposing-koog-agents-as-a2a-servers"}

### 定义带有 A2A feature 的 Koog Agent {id="define-koog-agent-with-a2a-feature"}

首先来定义一个 Koog agent。Agent 的逻辑可以有所不同，但这里提供了一个带有工具的基础单次运行 agent 示例。
Agent 接收来自用户的消息，并将其转发给 LLM。
如果 LLM 响应包含工具调用，agent 将执行该工具并将结果转发给 LLM。
如果 LLM 响应包含助手消息，agent 将助手消息发送给用户并结束。

在输入调整大小时，agent 会向 A2A 客户端发送一个包含输入消息的 task submitted（任务已提交）事件。
在每次工具调用时，agent 会向 A2A 客户端发送包含工具调用及其结果的 task working（任务进行中）事件。
在收到助手消息时，agent 会向 A2A 客户端发送包含助手消息的 task complete（任务已完成）事件。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.Role
import ai.koog.a2a.v0_3.model.Task
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.a2a.v0_3.model.TaskStatus
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import ai.koog.agents.a2a.v0_3.core.A2AMessage
import ai.koog.agents.a2a.v0_3.core.toKoogMessage
import ai.koog.agents.a2a.v0_3.server.feature.A2AAgentServer
import ai.koog.agents.a2a.v0_3.server.feature.withA2AAgentServer
import ai.koog.agents.core.agent.AIAgent
import ai.koog.agents.core.agent.config.AIAgentConfig
import ai.koog.agents.core.dsl.builder.node
import ai.koog.agents.core.dsl.builder.strategy
import ai.koog.agents.core.dsl.extension.ToolCalls
import ai.koog.agents.core.dsl.extension.onTextMessage
import ai.koog.agents.core.dsl.extension.onToolCalls
import ai.koog.agents.core.tools.ToolRegistry
import ai.koog.prompt.dsl.prompt
import ai.koog.prompt.executor.clients.google.GoogleLLMClient
import ai.koog.prompt.executor.clients.google.GoogleModels
import ai.koog.prompt.executor.llms.MultiLLMPromptExecutor
import ai.koog.prompt.llm.LLMProvider
import ai.koog.prompt.message.Message
import kotlin.time.Clock
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
/**
 * 创建带有 A2A feature 的 Koog agent
 */
@OptIn(ExperimentalUuidApi::class)
private fun createAgent(
    context: RequestContext<MessageSendParams>,
    eventProcessor: SessionEventProcessor,
) = AIAgent(
    promptExecutor = MultiLLMPromptExecutor(
        LLMProvider.Google to GoogleLLMClient("api-key")
    ),
    toolRegistry = ToolRegistry {
        // 在此处声明工具
    },
    strategy = strategy<A2AMessage, Unit>("test") {
        val nodeSetup by node<A2AMessage, Unit> { inputMessage ->
            // 将 A2A 消息转换为 Koog 消息的便捷函数
            val input = inputMessage.toKoogMessage()
            llm.writeSession {
                appendPrompt {
                    message(input)
                }
            }
            // 向 A2A 客户端发送更新事件
            withA2AAgentServer {
                sendTaskUpdate("Request submitted: ${input.textContent()}", TaskState.Submitted)
            }
        }

        // 调用 LLM
        val nodeLLMRequest by node<Unit, Message.Assistant> {
            llm.writeSession {
                requestLLM()
            }
        }

        // 执行工具
        val nodeProcessTool by node<ToolCalls, Unit> { toolCalls ->
            withA2AAgentServer {
                sendTaskUpdate("Executing tools: ${toolCalls.toolCalls.joinToString { it.tool }}", TaskState.Working)
            }

            val toolResults = environment.executeTools(toolCalls.toolCalls)

            llm.writeSession {
                appendPrompt {
                    user {
                        toolResults.forEach { toolResult(it.toMessagePart()) }
                    }
                }
            }
            withA2AAgentServer {
                sendTaskUpdate("Tool results: ${toolResults.joinToString { it.output }}", TaskState.Working)
            }
        }

        // 发送助手消息
        val nodeProcessAssistant by node<String, Unit> { assistantMessage ->
            withA2AAgentServer {
                sendTaskUpdate(assistantMessage, TaskState.Completed)
            }
        }

        edge(nodeStart forwardTo nodeSetup)
        edge(nodeSetup forwardTo nodeLLMRequest)

        // 如果从 LLM 返回了工具调用，转发到工具处理节点，然后返回给 LLM
        edge(nodeLLMRequest forwardTo nodeProcessTool onToolCalls { true })
        edge(nodeProcessTool forwardTo nodeLLMRequest)

        // 如果从 LLM 返回了助手消息，转发到助手处理节点，然后结束
        edge(nodeLLMRequest forwardTo nodeProcessAssistant onTextMessage { true })
        edge(nodeProcessAssistant forwardTo nodeFinish)
    },
    agentConfig = AIAgentConfig(
        prompt = prompt("agent") { system("You are a helpful assistant.") },
        model = GoogleModels.Gemini2_5Pro,
        maxAgentIterations = 10
    ),
) {
    install(A2AAgentServer) {
        this.context = context
        this.eventProcessor = eventProcessor
    }
}

/**
 * 向 A2A 客户端发送任务更新事件的便捷函数
 * @param content 消息内容
 * @param state 任务状态
 */
@OptIn(ExperimentalUuidApi::class)
private suspend fun A2AAgentServer.sendTaskUpdate(
    content: String,
    state: TaskState,
) {
    val message = A2AMessage(
        messageId = Uuid.random().toString(),
        role = Role.Agent,
        parts = listOf(
            TextPart(content)
        ),
        contextId = context.contextId,
        taskId = context.taskId,
    )

    val task = Task(
        id = context.taskId,
        contextId = context.contextId,
        status = TaskStatus(
            state = state,
            message = message,
            timestamp = Clock.System.now(),
        )
    )
    eventProcessor.sendTaskEvent(task)
}
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-01.kt -->

## A2AAgentServer Feature 机制 {id="a2aagentserver-feature-mechanism"}

`A2AAgentServer` 是一个 Koog agent feature，用于在 Koog agent 与 A2A 协议之间实现无缝集成。
`A2AAgentServer` feature 提供了对 `RequestContext` 和 `SessionEventProcessor` 实体的访问，这些实体用于在 Koog agent 内部与 A2A 客户端进行通信。

要安装此 feature，请在 agent 上调用 `install` 函数，并传入 `A2AAgentServer` feature 以及 `RequestContext` 和 `SessionEventProcessor`：
<!--- INCLUDE
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import ai.koog.agents.a2a.v0_3.server.feature.A2AAgentServer
import ai.koog.agents.core.agent.AIAgent
import ai.koog.prompt.executor.clients.openai.OpenAIModels
import ai.koog.prompt.executor.model.PromptExecutor

fun agentWithFeature(
    promptExecutor: PromptExecutor,
    context: RequestContext<MessageSendParams>,
    eventProcessor: SessionEventProcessor,
) = AIAgent(promptExecutor = promptExecutor, llmModel = OpenAIModels.Chat.GPT4o) {
-->
<!--- SUFFIX
}
-->
```kotlin
// 安装该 feature
install(A2AAgentServer) {
    this.context = context
    this.eventProcessor = eventProcessor
}
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-02.kt -->

为了从 Koog agent 策略中访问这些实体，该 feature 提供了 `withA2AAgentServer` 函数，允许 agent 节点在其执行上下文中访问 A2A 服务器功能。
它会检索已安装的 `A2AAgentServer` feature，并将其作为 action 块的接收者（receiver）提供。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.agents.a2a.v0_3.server.feature.A2AAgentServer
import ai.koog.agents.a2a.v0_3.server.feature.withA2AAgentServer
import ai.koog.agents.core.agent.context.AIAgentContext

suspend fun A2AAgentServer.sendTaskUpdate(content: String, state: TaskState) {}

suspend fun AIAgentContext.processRequest() {
-->
<!--- SUFFIX
}
-->
```kotlin
// 在 agent 节点内的用法
withA2AAgentServer {
    // 此时的 'this' 为 A2AAgentServer 实例
    sendTaskUpdate("Processing your request...", TaskState.Working)
}
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-03.kt -->

### 启动 A2A 服务器 {id="start-a2a-server"}
运行服务器后，Koog agent 将可通过 A2A 协议被发现和访问。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.AgentCapabilities
import ai.koog.a2a.v0_3.model.AgentCard
import ai.koog.a2a.v0_3.model.AgentSkill
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.TransportProtocol
import ai.koog.a2a.v0_3.server.A2AServer
import ai.koog.a2a.v0_3.server.agent.AgentExecutor
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import ai.koog.a2a.v0_3.transport.server.jsonrpc.http.HttpJSONRPCServerTransport
import io.ktor.server.netty.Netty

class KoogAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<MessageSendParams>,
        eventProcessor: SessionEventProcessor
    ) {
    }
}

suspend fun startServer() {
-->
<!--- SUFFIX
}
-->
```kotlin
val agentCard = AgentCard(
    name = "Koog Agent",
    url = "http://localhost:9999/koog",
    description = "Simple universal agent powered by Koog",
    version = "1.0.0",
    protocolVersion = "0.3.0",
    preferredTransport = TransportProtocol.JSONRPC,
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text"),
    defaultOutputModes = listOf("text"),
    skills = listOf(
        AgentSkill(
            id = "koog",
            name = "Koog Agent",
            description = "Universal agent powered by Koog. Supports tool calling.",
            tags = listOf("chat", "tool"),
        )
    )
)
// 服务器设置
val server = A2AServer(agentExecutor = KoogAgentExecutor(), agentCard = agentCard)
val transport = HttpJSONRPCServerTransport(server)
transport.start(engineFactory = Netty, port = 8080, path = "/chat", wait = true)
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-04.kt -->

## 将 Koog Agent 连接到 A2A Agent {id="connecting-koog-agents-to-a2a-agents"}

### 创建 A2A 客户端并连接到 A2A 服务器 {id="create-a2a-client-and-connect-to-the-a2a-server"}

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.client.UrlAgentCardResolver
import ai.koog.a2a.v0_3.transport.client.jsonrpc.http.HttpJSONRPCClientTransport

suspend fun connectClient() {
-->
<!--- SUFFIX
}
-->
```kotlin
val transport = HttpJSONRPCClientTransport(url = "http://localhost:9999/koog")
val agentCardResolver =
    UrlAgentCardResolver(baseUrl = "http://localhost:9999", path = "/koog")
val client = A2AClient(transport = transport, agentCardResolver = agentCardResolver)

val agentId = "koog"
client.connect()
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-05.kt -->

### 创建 Koog Agent 并将 A2A 客户端添加到 A2AAgentClient Feature {id="create-koog-agent-and-add-a2a-client-to-a2aagentclient-feature"}
要从你的 Koog Agent 连接到 A2A agent，你可以使用 A2AAgentClient feature，它提供了用于连接 A2A agent 的客户端 API。
客户端的原理与服务器相同：安装该 feature，并传入 `A2AAgentClient` feature 以及 `RequestContext` 和 `SessionEventProcessor`。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.model.CommunicationEvent
import ai.koog.a2a.v0_3.model.Event
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.Role
import ai.koog.a2a.v0_3.model.Task
import ai.koog.a2a.v0_3.model.TaskArtifactUpdateEvent
import ai.koog.a2a.v0_3.model.TaskStatusUpdateEvent
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.transport.ClientCallContext
import ai.koog.a2a.v0_3.transport.Response
import ai.koog.agents.a2a.v0_3.client.feature.A2AAgentClient
import ai.koog.agents.a2a.v0_3.client.feature.A2AClientRequest
import ai.koog.agents.a2a.v0_3.client.feature.nodeA2AClientGetAgentCard
import ai.koog.agents.a2a.v0_3.client.feature.nodeA2AClientSendMessage
import ai.koog.agents.a2a.v0_3.client.feature.nodeA2AClientSendMessageStreaming
import ai.koog.agents.a2a.v0_3.core.A2AMessage
import ai.koog.agents.core.agent.AIAgent
import ai.koog.agents.core.agent.config.AIAgentConfig
import ai.koog.agents.core.agent.context.AIAgentGraphContextBase
import ai.koog.agents.core.agent.context.agentInput
import ai.koog.agents.core.dsl.builder.node
import ai.koog.agents.core.dsl.builder.strategy
import ai.koog.agents.core.tools.ToolRegistry
import ai.koog.prompt.dsl.prompt
import ai.koog.prompt.executor.clients.google.GoogleLLMClient
import ai.koog.prompt.executor.clients.google.GoogleModels
import ai.koog.prompt.executor.llms.MultiLLMPromptExecutor
import ai.koog.prompt.llm.LLMProvider
import kotlinx.coroutines.flow.Flow
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

val agentId = "koog"
val client: A2AClient get() = TODO()

-->
```kotlin
val agent = AIAgent(
    promptExecutor = MultiLLMPromptExecutor(
        LLMProvider.Google to GoogleLLMClient("api-key")
    ),
    toolRegistry = ToolRegistry {
        // 在此处声明工具
    },
    strategy = strategy<String, Unit>("test") {

        val nodeCheckStreaming by nodeA2AClientGetAgentCard().transform { it.capabilities.streaming }

        val nodeA2ASendMessageStreaming by nodeA2AClientSendMessageStreaming()
        val nodeA2ASendMessage by nodeA2AClientSendMessage()

        val nodeProcessStreaming by node<Flow<Response<Event>>, Unit> {
            it.collect { response ->
                when (response.data) {
                    is Task -> {
                        // 处理任务
                    }

                    is A2AMessage -> {
                        // 处理消息
                    }

                    is TaskStatusUpdateEvent -> {
                        // 处理任务状态更新
                    }

                    is TaskArtifactUpdateEvent -> {
                        // 处理任务工件更新
                    }
                }
            }
        }

        val nodeProcessEvent by node<CommunicationEvent, Unit> { event ->
            when (event) {
                is Task -> {
                    // 处理任务
                }

                is A2AMessage -> {
                    // 处理消息
                }
            }
        }

        // 如果支持流式传输，则发送消息、处理响应并结束
        edge(nodeStart forwardTo nodeCheckStreaming transformed { agentId })
        edge(
            nodeCheckStreaming forwardTo nodeA2ASendMessageStreaming
                onCondition { it == true } transformed { buildA2ARequest(agentId) }
        )
        edge(nodeA2ASendMessageStreaming forwardTo nodeProcessStreaming)
        edge(nodeProcessStreaming forwardTo nodeFinish)

        // 如果不支持流式传输，则发送消息、处理响应并结束
        edge(
            nodeCheckStreaming forwardTo nodeA2ASendMessage
                onCondition { it == false } transformed { buildA2ARequest(agentId) }
        )
        edge(nodeA2ASendMessage forwardTo nodeProcessEvent)
        edge(nodeProcessEvent forwardTo nodeFinish)

        // 如果不支持流式传输，则发送消息、处理响应并结束
        edge(nodeCheckStreaming forwardTo nodeFinish onCondition { it == null }
            transformed { println("Failed to get agents card") }
        )

    },
    agentConfig = AIAgentConfig(
        prompt = prompt("agent") { system("You are a helpful assistant.") },
        model = GoogleModels.Gemini2_5Pro,
        maxAgentIterations = 10
    ),
) {
    install(A2AAgentClient) {
        this.a2aClients = mapOf(agentId to client)
    }
}

@OptIn(ExperimentalUuidApi::class)
private fun AIAgentGraphContextBase.buildA2ARequest(agentId: String): A2AClientRequest<MessageSendParams> =
    A2AClientRequest(
        agentId = agentId,
        callContext = ClientCallContext.Default,
        params = MessageSendParams(
            message = A2AMessage(
                messageId = Uuid.random().toString(),
                role = Role.User,
                parts = listOf(
                    TextPart(agentInput as String)
                )
            )
        )
    )
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-06.kt -->