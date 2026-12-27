---
status: deprecated
---

# A2A 0.3 と Koog の統合

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

Koog は A2A プロトコルとのシームレスな統合を提供しており、Koog エージェントを A2A サーバーとして公開したり、Koog エージェントを他の A2A 準拠エージェントに接続したりすることができます。

## 依存関係 {id="dependencies"}

A2A Koog の統合には、ユースケースに応じて特定の機能モジュールが必要です。

### Koog エージェントを A2A サーバーとして公開する場合 {id="for-exposing-koog-agents-as-a2a-servers"}

`build.gradle.kts` に以下の依存関係を追加します。

```kotlin
dependencies {
    // Koog A2A server integration feature
    implementation("ai.koog:agents-features-a2a-v0_3-server:$koogVersion")

    // HTTP JSON-RPC transport
    implementation("ai.koog:a2a-v0_3-transport-server-jsonrpc-http:$koogVersion")

    // Ktor server engine (choose one that fits your needs)
    implementation("io.ktor:ktor-server-netty:$ktorVersion")
}
```

<!--- CLEAR -->

### Koog エージェントを A2A エージェントに接続する場合 {id="for-connecting-koog-agents-to-a2a-agents"}

`build.gradle.kts` に以下の依存関係を追加します。

```kotlin
dependencies {
    // Koog A2A client integration feature
    implementation("ai.koog:agents-features-a2a-v0_3-client:$koogVersion")

    // HTTP JSON-RPC transport
    implementation("ai.koog:a2a-v0_3-transport-client-jsonrpc-http:$koogVersion")

    // Ktor client engine (choose one that fits your needs)
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 概要 {id="overview"}

この統合により、主に2つのパターンが可能になります。

1. **Koog エージェントを A2A サーバーとして公開する** - Koog エージェントを A2A プロトコル経由で検出およびアクセス可能にします
2. **Koog エージェントを A2A エージェントに接続する** - Koog エージェントが他の A2A 準拠エージェントと通信できるようにします

## Koog エージェントを A2A サーバーとして公開する {id="exposing-koog-agents-as-a2a-servers"}

### A2A 機能を備えた Koog エージェントの定義 {id="define-koog-agent-with-a2a-feature"}

まず Koog エージェントを定義しましょう。エージェントのロジックは様々ですが、ここではツールを備えた基本的なシングルランエージェントの例を示します。
このエージェントはユーザーからメッセージを受信し、それを LLM に転送します。
LLM の応答にツール呼び出しが含まれている場合、エージェントはツールを実行して結果を LLM に転送します。
LLM の応答にアシスタントメッセージが含まれている場合、エージェントはユーザーにアシスタントメッセージを送信して終了します。

入力の受信時、エージェントは入力メッセージを含むタスク送信（task submitted）イベントを A2A クライアントに送信します。
各ツール呼び出し時、エージェントはツール呼び出しと結果を含むタスク処理中（task working）イベントを A2A クライアントに送信します。
アシスタントメッセージの受信時、エージェントはアシスタントメッセージを含むタスク完了（task complete）イベントを A2A クライアントに送信します。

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
 * A2A 機能を備えた Koog エージェントを作成する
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
        // Declare tools here
    },
    strategy = strategy<A2AMessage, Unit>("test") {
        val nodeSetup by node<A2AMessage, Unit> { inputMessage ->
            // Convenience function to transform A2A message into Koog message
            val input = inputMessage.toKoogMessage()
            llm.writeSession {
                appendPrompt {
                    message(input)
                }
            }
            // Send update event to A2A client
            withA2AAgentServer {
                sendTaskUpdate("Request submitted: ${input.textContent()}", TaskState.Submitted)
            }
        }

        // Calling llm
        val nodeLLMRequest by node<Unit, Message.Assistant> {
            llm.writeSession {
                requestLLM()
            }
        }

        // Executing tools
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

        // Sending assistant message
        val nodeProcessAssistant by node<String, Unit> { assistantMessage ->
            withA2AAgentServer {
                sendTaskUpdate(assistantMessage, TaskState.Completed)
            }
        }

        edge(nodeStart forwardTo nodeSetup)
        edge(nodeSetup forwardTo nodeLLMRequest)

        // If a tool call is returned from llm, forward to the tool processing node and then back to llm
        edge(nodeLLMRequest forwardTo nodeProcessTool onToolCalls { true })
        edge(nodeProcessTool forwardTo nodeLLMRequest)

        // If an assistant message is returned from llm, forward to the assistant processing node and then to finish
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
 * A2A クライアントにタスク更新イベントを送信するための便利な関数
 * @param content メッセージ内容
 * @param state タスク状態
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

## A2AAgentServer 機能の仕組み {id="a2aagentserver-feature-mechanism"}

`A2AAgentServer` は、Koog エージェントと A2A プロトコル間のシームレスな統合を可能にする Koog エージェント機能（Feature）です。
`A2AAgentServer` 機能は、Koog エージェント内で A2A クライアントと通信するために使用される `RequestContext` および `SessionEventProcessor` エンティティへのアクセスを提供します。

この機能をインストールするには、エージェントで `install` 関数を呼び出し、`RequestContext` および `SessionEventProcessor` と共に `A2AAgentServer` 機能を渡します。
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
// Install the feature
install(A2AAgentServer) {
    this.context = context
    this.eventProcessor = eventProcessor
}
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-02.kt -->

Koog エージェントの戦略（Strategy）からこれらのエンティティにアクセスするために、この機能は `withA2AAgentServer` 関数を提供します。これにより、エージェントノードはその実行コンテキスト内で A2A サーバー機能にアクセスできるようになります。
これは、インストールされた `A2AAgentServer` 機能をフェッチし、アクションブロックのレシーバーとして提供します。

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
// Usage within agent nodes
withA2AAgentServer {
    // 'this' is now A2AAgentServer instance
    sendTaskUpdate("Processing your request...", TaskState.Working)
}
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-03.kt -->

### A2A サーバーの起動 {id="start-a2a-server"}
サーバーを実行すると、Koog エージェントが A2A プロトコル経由で検出およびアクセス可能になります。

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
// Server setup
val server = A2AServer(agentExecutor = KoogAgentExecutor(), agentCard = agentCard)
val transport = HttpJSONRPCServerTransport(server)
transport.start(engineFactory = Netty, port = 8080, path = "/chat", wait = true)
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-04.kt -->

## Koog エージェントを A2A エージェントに接続する {id="connecting-koog-agents-to-a2a-agents"}

### A2A クライアントを作成して A2A サーバーに接続する {id="create-a2a-client-and-connect-to-the-a2a-server"}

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

### Koog エージェントを作成し、A2AAgentClient 機能に A2A クライアントを追加する {id="create-koog-agent-and-add-a2a-client-to-a2aagentclient-feature"}
Koog エージェントから A2A エージェントに接続するには、A2A エージェントに接続するためのクライアント API を提供する `A2AAgentClient` 機能を使用できます。
クライアントの仕組みはサーバーと同じです。機能をインストールし、`RequestContext` および `SessionEventProcessor` と共に `A2AAgentClient` 機能を渡します。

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
        // declare tools here
    },
    strategy = strategy<String, Unit>("test") {

        val nodeCheckStreaming by nodeA2AClientGetAgentCard().transform { it.capabilities.streaming }

        val nodeA2ASendMessageStreaming by nodeA2AClientSendMessageStreaming()
        val nodeA2ASendMessage by nodeA2AClientSendMessage()

        val nodeProcessStreaming by node<Flow<Response<Event>>, Unit> {
            it.collect { response ->
                when (response.data) {
                    is Task -> {
                        // Process task
                    }

                    is A2AMessage -> {
                        // Process message
                    }

                    is TaskStatusUpdateEvent -> {
                        // Process task status update
                    }

                    is TaskArtifactUpdateEvent -> {
                        // Process task artifact update
                    }
                }
            }
        }

        val nodeProcessEvent by node<CommunicationEvent, Unit> { event ->
            when (event) {
                is Task -> {
                    // Process task
                }

                is A2AMessage -> {
                    // Process message
                }
            }
        }

        // If streaming is supported, send a message, process response and finish
        edge(nodeStart forwardTo nodeCheckStreaming transformed { agentId })
        edge(
            nodeCheckStreaming forwardTo nodeA2ASendMessageStreaming
                onCondition { it == true } transformed { buildA2ARequest(agentId) }
        )
        edge(nodeA2ASendMessageStreaming forwardTo nodeProcessStreaming)
        edge(nodeProcessStreaming forwardTo nodeFinish)

        // If streaming is not supported, send a message, process response and finish
        edge(
            nodeCheckStreaming forwardTo nodeA2ASendMessage
                onCondition { it == false } transformed { buildA2ARequest(agentId) }
        )
        edge(nodeA2ASendMessage forwardTo nodeProcessEvent)
        edge(nodeProcessEvent forwardTo nodeFinish)

        // If streaming is not supported, send a message, process response and finish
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