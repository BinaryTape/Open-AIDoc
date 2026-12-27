---
status: deprecated
---

# A2A 0.3 및 Koog 연동

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

Koog는 A2A 프로토콜과의 매끄러운 연동을 제공하여 Koog 에이전트를 A2A 서버로 노출하고, Koog 에이전트를 다른 A2A 호환 에이전트에 연결할 수 있도록 지원합니다.

## 의존성 {id="dependencies"}

A2A Koog 연동에는 사용 사례에 따라 특정 기능 모듈이 필요합니다:

### Koog 에이전트를 A2A 서버로 노출하는 경우 {id="for-exposing-koog-agents-as-a2a-servers"}

`build.gradle.kts`에 다음 의존성을 추가합니다:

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

### Koog 에이전트를 A2A 에이전트에 연결하는 경우 {id="for-connecting-koog-agents-to-a2a-agents"}

`build.gradle.kts`에 다음 의존성을 추가합니다:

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

## 개요 {id="overview"}

이 연동은 두 가지 주요 패턴을 지원합니다:

1. **Koog 에이전트를 A2A 서버로 노출** - Koog 에이전트를 A2A 프로토콜을 통해 검색 및 접근할 수 있도록 만듭니다.
2. **Koog 에이전트를 A2A 에이전트에 연결** - Koog 에이전트가 다른 A2A 호환 에이전트와 통신할 수 있도록 합니다.

## Koog 에이전트를 A2A 서버로 노출하기 {id="exposing-koog-agents-as-a2a-servers"}

### A2A 기능이 포함된 Koog 에이전트 정의 {id="define-koog-agent-with-a2a-feature"}

먼저 Koog 에이전트를 정의해 보겠습니다. 에이전트의 로직은 다양할 수 있지만, 여기서는 도구(tools)를 사용하는 기본적인 단일 실행 에이전트의 예시를 다룹니다.
에이전트는 사용자로부터 메시지를 받아 이를 LLM으로 전달합니다.
LLM 응답에 도구 호출(tool call)이 포함되어 있으면 에이전트는 도구를 실행하고 그 결과를 LLM에 전달합니다.
LLM 응답에 어시스턴트 메시지가 포함되어 있으면 에이전트는 사용자에게 어시스턴트 메시지를 보내고 종료합니다.

입력 수신 시 에이전트는 입력 메시지와 함께 task submitted 이벤트를 A2A 클라이언트로 전송합니다.
각 도구 호출 시 에이전트는 도구 호출 및 결과와 함께 task working 이벤트를 A2A 클라이언트로 전송합니다.
어시스턴트 메시지 수신 시 에이전트는 어시스턴트 메시지와 함께 task complete 이벤트를 A2A 클라이언트로 전송합니다.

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
 * Create a Koog agent with A2A feature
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
 * Convenience function to send task update event to A2A client
 * @param content The message content
 * @param state The task state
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

## A2AAgentServer 기능 메커니즘 {id="a2aagentserver-feature-mechanism"}

`A2AAgentServer`는 Koog 에이전트와 A2A 프로토콜 간의 매끄러운 연동을 가능하게 하는 Koog 에이전트 기능(feature)입니다.
`A2AAgentServer` 기능은 Koog 에이전트 내부에서 A2A 클라이언트와 통신하는 데 사용되는 `RequestContext` 및 `SessionEventProcessor` 엔티티에 대한 접근을 제공합니다.

기능을 설치하려면 에이전트에서 `install` 함수를 호출하고 `A2AAgentServer` 기능과 함께 `RequestContext` 및 `SessionEventProcessor`를 전달합니다:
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

Koog 에이전트 전략에서 이러한 엔티티에 접근할 수 있도록, 이 기능은 에이전트 노드가 자체 실행 컨텍스트 내에서 A2A 서버 기능에 접근할 수 있게 해주는 `withA2AAgentServer` 함수를 제공합니다. 
이 함수는 설치된 `A2AAgentServer` 기능을 가져와 액션 블록의 수신 객체(receiver)로 제공합니다.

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

### A2A 서버 시작 {id="start-a2a-server"}
서버를 실행하면 Koog 에이전트를 A2A 프로토콜을 통해 검색하고 접근할 수 있게 됩니다.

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

## Koog 에이전트를 A2A 에이전트에 연결하기 {id="connecting-koog-agents-to-a2a-agents"}

### A2A 클라이언트 생성 및 A2A 서버 연결 {id="create-a2a-client-and-connect-to-the-a2a-server"}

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

### Koog 에이전트 생성 및 A2AAgentClient 기능에 A2A 클라이언트 추가 {id="create-koog-agent-and-add-a2a-client-to-a2aagentclient-feature"}
Koog 에이전트에서 A2A 에이전트에 연결하려면 A2A 에이전트에 연결하기 위한 클라이언트 API를 제공하는 A2AAgentClient 기능을 사용할 수 있습니다.
클라이언트의 원리는 서버와 동일합니다. 기능을 설치하고 `A2AAgentClient` 기능과 함께 `RequestContext` 및 `SessionEventProcessor`를 전달합니다.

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