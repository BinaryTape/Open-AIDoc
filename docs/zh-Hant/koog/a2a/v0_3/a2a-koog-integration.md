---
status: deprecated
---

# A2A 0.3 與 Koog 整合

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

Koog 提供與 A2A 協定的無縫整合，允許你將 Koog agent 公開為 A2A 伺服器，並將 Koog agent 連線至其他符合 A2A 規範的 agent。

## 相依性 {id="dependencies"}

A2A Koog 整合需要特定的功能模組，取決於你的使用案例：

### 將 Koog Agent 公開為 A2A 伺服器 {id="for-exposing-koog-agents-as-a2a-servers"}

將這些相依性新增至你的 `build.gradle.kts`：

```kotlin
dependencies {
    // Koog A2A 伺服器整合功能
    implementation("ai.koog:agents-features-a2a-v0_3-server:$koogVersion")

    // HTTP JSON-RPC 傳輸
    implementation("ai.koog:a2a-v0_3-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 伺服器引擎（選擇符合你需求的引擎）
    implementation("io.ktor:ktor-server-netty:$ktorVersion")
}
```

<!--- CLEAR -->

### 將 Koog Agent 連線至 A2A Agent {id="for-connecting-koog-agents-to-a2a-agents"}

將這些相依性新增至你的 `build.gradle.kts`：

```kotlin
dependencies {
    // Koog A2A 用戶端整合功能
    implementation("ai.koog:agents-features-a2a-v0_3-client:$koogVersion")

    // HTTP JSON-RPC 傳輸
    implementation("ai.koog:a2a-v0_3-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 用戶端引擎（選擇符合你需求的引擎）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 概觀 {id="overview"}

此整合支援兩種主要模式：

1. **將 Koog agent 公開為 A2A 伺服器** - 讓你的 Koog agent 可透過 A2A 協定被探索與存取
2. **將 Koog agent 連線至 A2A agent** - 讓你的 Koog agent 與其他符合 A2A 規範的 agent 進行通訊

## 將 Koog Agent 公開為 A2A 伺服器 {id="exposing-koog-agents-as-a2a-servers"}

### 使用 A2A 功能定義 Koog Agent {id="define-koog-agent-with-a2a-feature"}

首先讓我們定義一個 Koog agent。agent 的邏輯可以有所不同，但以下是一個包含工具的基本單次執行 agent 範例。
agent 接收來自使用者的訊息，並將其轉發給 LLM。
如果 LLM 回應包含工具呼叫，agent 會執行該工具並將結果轉發給 LLM。
如果 LLM 回應包含助理訊息，agent 會將助理訊息傳送給使用者並結束。

在輸入調整大小時（On input resize），agent 會向 A2A 用戶端傳送包含輸入訊息的任務已提交事件。
在每次工具呼叫時，agent 會向 A2A 用戶端傳送包含工具呼叫與結果的任務執行中事件。
收到助理訊息時，agent 會向 A2A 用戶端傳送包含助理訊息的任務已完成事件。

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
 * 建立具有 A2A 功能的 Koog agent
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
        // 在此宣告工具
    },
    strategy = strategy<A2AMessage, Unit>("test") {
        val nodeSetup by node<A2AMessage, Unit> { inputMessage ->
            // 將 A2A 訊息轉換為 Koog 訊息的便利函式
            val input = inputMessage.toKoogMessage()
            llm.writeSession {
                appendPrompt {
                    message(input)
                }
            }
            // 傳送更新事件至 A2A 用戶端
            withA2AAgentServer {
                sendTaskUpdate("Request submitted: ${input.textContent()}", TaskState.Submitted)
            }
        }

        // 呼叫 LLM
        val nodeLLMRequest by node<Unit, Message.Assistant> {
            llm.writeSession {
                requestLLM()
            }
        }

        // 執行工具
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

        // 傳送助理訊息
        val nodeProcessAssistant by node<String, Unit> { assistantMessage ->
            withA2AAgentServer {
                sendTaskUpdate(assistantMessage, TaskState.Completed)
            }
        }

        edge(nodeStart forwardTo nodeSetup)
        edge(nodeSetup forwardTo nodeLLMRequest)

        // 如果 LLM 傳回工具呼叫，則轉發至工具處理節點，然後再返回 LLM
        edge(nodeLLMRequest forwardTo nodeProcessTool onToolCalls { true })
        edge(nodeProcessTool forwardTo nodeLLMRequest)

        // 如果 LLM 傳回助理訊息，則轉發至助理處理節點，然後結束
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
 * 傳送任務更新事件至 A2A 用戶端的便利函式
 * @param content 訊息內容
 * @param state 任務狀態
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

## A2AAgentServer 功能機制 {id="a2aagentserver-feature-mechanism"}

`A2AAgentServer` 是一個 Koog agent 功能，可實現 Koog agent 與 A2A 協定之間的無縫整合。
`A2AAgentServer` 功能提供了對 `RequestContext` 和 `SessionEventProcessor` 實體的存取，這些實體用於在 Koog agent 內部與 A2A 用戶端進行通訊。

若要安裝該功能，請在 agent 上呼叫 `install` 函式，並傳入 `A2AAgentServer` 功能以及 `RequestContext` 和 `SessionEventProcessor`：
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
// 安裝功能
install(A2AAgentServer) {
    this.context = context
    this.eventProcessor = eventProcessor
}
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-02.kt -->

若要從 Koog agent 策略中存取這些實體，該功能提供了一個 `withA2AAgentServer` 函式，允許 agent 節點在其執行環境中存取 A2A 伺服器功能。
它會檢索已安裝的 `A2AAgentServer` 功能，並將其作為操作區塊的接收者（receiver）。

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
// 在 agent 節點內使用
withA2AAgentServer {
    // 此時 'this' 為 A2AAgentServer 執行個體
    sendTaskUpdate("Processing your request...", TaskState.Working)
}
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-03.kt -->

### 啟動 A2A 伺服器 {id="start-a2a-server"}
執行伺服器後，Koog agent 將可透過 A2A 協定被探索與存取。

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
// 伺服器設定
val server = A2AServer(agentExecutor = KoogAgentExecutor(), agentCard = agentCard)
val transport = HttpJSONRPCServerTransport(server)
transport.start(engineFactory = Netty, port = 8080, path = "/chat", wait = true)
```
<!--- KNIT example-agent-to-agent-legacy-koog-integration-04.kt -->

## 將 Koog Agent 連線至 A2A Agent {id="connecting-koog-agents-to-a2a-agents"}

### 建立 A2A 用戶端並連線至 A2A 伺服器 {id="create-a2a-client-and-connect-to-the-a2a-server"}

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

### 建立 Koog Agent 並將 A2A 用戶端新增至 A2AAgentClient 功能 {id="create-koog-agent-and-add-a2a-client-to-a2aagentclient-feature"}
若要從你的 Koog agent 連線至 A2A agent，你可以使用 A2AAgentClient 功能，它提供了用於連線至 A2A agent 的用戶端 API。
用戶端的原理與伺服器相同：你安裝該功能並傳入 `A2AAgentClient` 功能以及 `RequestContext` 和 `SessionEventProcessor`。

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
        // 在此宣告工具
    },
    strategy = strategy<String, Unit>("test") {

        val nodeCheckStreaming by nodeA2AClientGetAgentCard().transform { it.capabilities.streaming }

        val nodeA2ASendMessageStreaming by nodeA2AClientSendMessageStreaming()
        val nodeA2ASendMessage by nodeA2AClientSendMessage()

        val nodeProcessStreaming by node<Flow<Response<Event>>, Unit> {
            it.collect { response ->
                when (response.data) {
                    is Task -> {
                        // 處理任務
                    }

                    is A2AMessage -> {
                        // 處理訊息
                    }

                    is TaskStatusUpdateEvent -> {
                        // 處理任務狀態更新
                    }

                    is TaskArtifactUpdateEvent -> {
                        // 處理任務產物更新
                    }
                }
            }
        }

        val nodeProcessEvent by node<CommunicationEvent, Unit> { event ->
            when (event) {
                is Task -> {
                    // 處理任務
                }

                is A2AMessage -> {
                    // 處理訊息
                }
            }
        }

        // 如果支援串流，傳送訊息、處理回應並結束
        edge(nodeStart forwardTo nodeCheckStreaming transformed { agentId })
        edge(
            nodeCheckStreaming forwardTo nodeA2ASendMessageStreaming
                onCondition { it == true } transformed { buildA2ARequest(agentId) }
        )
        edge(nodeA2ASendMessageStreaming forwardTo nodeProcessStreaming)
        edge(nodeProcessStreaming forwardTo nodeFinish)

        // 如果不支援串流，傳送訊息、處理回應並結束
        edge(
            nodeCheckStreaming forwardTo nodeA2ASendMessage
                onCondition { it == false } transformed { buildA2ARequest(agentId) }
        )
        edge(nodeA2ASendMessage forwardTo nodeProcessEvent)
        edge(nodeProcessEvent forwardTo nodeFinish)

        // 如果無法取得 agent card，印出訊息並結束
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