---
status: beta
---

# A2A와 Koog 연동

--8<-- "versioning-snippets.md:beta"

Koog는 두 가지 방향으로 A2A 프로토콜을 Koog 에이전트와 연동합니다:

* **A2A를 통해 Koog 에이전트 제공하기.** Koog 에이전트를 A2A [에이전트 실행기(agent executor)](server/agent-executor.md) 내에서 실행하여 모든 A2A 클라이언트가 에이전트와 통신할 수 있도록 합니다.
* **Koog 에이전트에서 A2A 에이전트 호출하기.** Koog 에이전트에 일련의 [A2A 클라이언트](client/index.md)들을 제공하여 노드가 원격 A2A 에이전트에 메시지를 보낼 수 있도록 합니다.

이 연동은 두 개의 에이전트 기능(feature)과 메시지 변환기 세트로 구성됩니다.
기본 노드는 추가되지 않으므로, [자체 노드 작성](#write-your-own-nodes)에 설명된 대로 워크플로에 필요한 노드를 직접 작성해야 합니다.
이 문서는 사용자가 [A2A 서버](server/index.md) 및 [A2A 클라이언트](client/index.md) 설정 방법을 알고 있다고 가정합니다.
아직 익숙하지 않다면 [시작 가이드](getting-started.md)를 먼저 확인하세요.

| 모듈 | 용도 |
|------------------------------|---------------------------------------------------------------------------------------------------|
| `agents-features-a2a-server` | `A2AAgentServer` 기능: 에이전트의 노드가 해당 에이전트가 실행되는 A2A 턴(turn)에 접근할 수 있도록 합니다. |
| `agents-features-a2a-client` | `A2AAgentClient` 기능: 에이전트의 노드가 일련의 `A2AClient` 집합에 접근할 수 있도록 합니다. |
| `agents-features-a2a-core` | A2A 메시지와 Koog 메시지 간의 변환기입니다. 두 기능 모듈 모두에 포함되어 있습니다. |

## 의존성 {id="dependencies"}

A2A 의존성은 `koog-agents`에 포함되어 있지 **않습니다**. 사용 사례에 맞는 모듈을 `build.gradle.kts`에 추가하세요.

A2A를 통해 Koog 에이전트를 제공하려면:

```kotlin
dependencies {
    // Koog A2A 서버 연동 기능(A2A 서버 및 변환기 포함)
    implementation("ai.koog:agents-features-a2a-server:$koogVersion")

    // HTTP JSON-RPC 전송(transport)
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 서버 엔진(요구 사항에 맞는 엔진 선택) 및 스트리밍을 위한 Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

Koog 에이전트에서 A2A 에이전트를 호출하려면:

```kotlin
dependencies {
    // Koog A2A 클라이언트 연동 기능(A2A 클라이언트 및 변환기 포함)
    implementation("ai.koog:agents-features-a2a-client:$koogVersion")

    // HTTP JSON-RPC 전송(transport)
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 클라이언트 엔진(요구 사항에 맞는 엔진 선택)
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## A2A를 통해 Koog 에이전트 제공하기 {id="serve-a-koog-agent-over-a2a"}

[`A2AAgentServer`](api:agents-features-a2a-server::ai.koog.agents.a2a.server.feature.A2AAgentServer) 기능은 에이전트가 실행되는 A2A 턴의 두 가지 객체를 보유합니다:

* `context`: 요청, 컨텍스트 및 작업 ID, 그리고 메시지가 기존 작업을 이어가는 경우 저장된 작업을 포함하는 [`RequestContext`](api:a2a-server::ai.koog.a2a.server.turn.RequestContext)입니다.
* `eventProcessor`: 에이전트가 이벤트를 전송할 대상인 [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor)입니다.

에이전트의 모든 노드는 `withA2AAgentServer { context / eventProcessor }`를 사용하여 이 객체들을 읽을 수 있습니다.
컨텍스트와 프로세서가 제공하는 기능에 대한 자세한 내용은 [Agent executor](server/agent-executor.md)를 참조하세요.

### 실행기에 기능 설치하기 {id="install-the-feature-in-an-executor"}

한 번의 턴은 `AgentExecutor.execute`의 한 번의 호출이므로, 기능은 실행기 내에서 설치되어야 합니다.
즉, 각 턴마다 에이전트를 생성하고, 해당 턴의 `context` 및 `eventProcessor`로 `A2AAgentServer`를 설치한 후, 에이전트가 완료될 때까지 실행합니다.
이 기능은 단일 턴에 바인딩되므로 여러 턴 간에 하나의 에이전트를 공유해서는 안 됩니다.

아래 예제는 다음 섹션에서 정의할 그래프 전략(graph strategy)을 사용하는 에이전트를 사용합니다.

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
        // 이번 턴의 컨텍스트와 이벤트 프로세서를 가져올 수 있도록 매 턴마다 에이전트를 생성합니다.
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

        // execute가 반환되면 턴이 종료되므로, 에이전트가 완료될 때까지 실행합니다.
        agent.run(context.params.message.parts.filterIsInstance<TextPart>().joinToString("\n") { it.text })
    }
}
```
<!--- KNIT example-agent-to-agent-koog-integration-01.kt -->

### 노드에서 이벤트 전송하기 {id="send-events-from-nodes"}

에이전트는 노드에서 이벤트를 전송하여 진행 상황을 클라이언트에 보고합니다.
이벤트에 대한 규칙은 일반적인 [실행기](server/agent-executor.md#send-events)와 동일합니다:

* 에이전트가 완료되기 전에 `TASK_STATE_COMPLETED`와 같은 최종 작업 상태 또는 `TASK_STATE_INPUT_REQUIRED`와 같은 중단 상태를 전송해야 합니다.
* `Message` 응답은 턴을 종료하며, 기존 작업을 이어가지 않는 턴에서만 허용됩니다.

이벤트를 전송하는 편리한 방법은 **노드 팩토리(node factory)**를 사용하는 것입니다. 노드 팩토리는 노드를 반환하는 함수로, 여러 전략에서 재사용할 수 있습니다. 아래의 팩토리는 에이전트가 작업을 시작할 때 태스크를 생성하고, 에이전트의 답변으로 작업을 완료합니다.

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

실제 작업을 수행하는 노드와 함께 전략에서 이 팩토리들을 사용합니다:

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

### 실행기 제공하기 {id="serve-the-executor"}

[시작 가이드](getting-started.md#serve-the-agent-over-http)에서와 동일하게 실행기를 `A2AServer`에 전달하고 HTTP를 통해 제공합니다.
서버의 옵션에 대한 자세한 내용은 [A2A server](server/index.md)를 참조하세요.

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
        install(SSE) // 스트리밍에 필요

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-koog-integration-04.kt -->

### 대화 유지하기 {id="keep-the-conversation"}

A2A 서버는 에이전트의 대화를 보관하지 않으며, 이 연동 기능 역시 마찬가지입니다.
에이전트가 메시지 간에 메모리를 유지해야 하는 경우, 실행기 내에서 턴의 컨텍스트에 [`ContextMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.ContextMessageStorage)를 바인딩하고 `simplejoke` 및 `advancedjoke` [예제](#examples)처럼 이를 노드에 전달하세요.
아래 변환기들은 저장된 A2A 메시지를 프롬프트용 Koog 메시지로 변환합니다.
저장소 자체에 대한 자세한 내용은 [대화 메모리(Conversation memory)](server/agent-executor.md#conversation-memory)를 참조하세요.

<!--- CLEAR -->

## Koog 에이전트에서 A2A 에이전트 호출하기 {id="call-a2a-agents-from-a-koog-agent"}

[`A2AAgentClient`](api:agents-features-a2a-client::ai.koog.agents.a2a.client.feature.A2AAgentClient) 기능은 사용자가 지정한 에이전트 ID를 키로 하는 [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient) 맵을 보유합니다.
에이전트의 모든 노드는 `withA2AAgentClient { a2aClientOrThrow(agentId) }`를 통해 클라이언트를 가져올 수 있으며, 이 ID로 등록된 클라이언트가 없으면 `NoSuchElementException`이 발생합니다.

[A2A client](client/index.md)에 설명된 대로 클라이언트를 직접 생성 및 구성해야 하며, 기능이 클라이언트를 닫지 않으므로 직접 닫아야(close) 합니다.
클라이언트 사용법은 [호출 및 스트리밍](client/calls.md)을 참조하세요.

아래 예제는 원격 에이전트에 질문을 보내고 답변 텍스트를 반환하는 노드 팩토리, 이를 사용하는 전략, 클라이언트가 설치된 에이전트를 작성하는 방법을 보여줍니다.
원격 에이전트는 `Message` 또는 `Task`로 응답하므로, 노드는 두 경우를 모두 처리합니다.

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

## 자체 노드 작성 {id="write-your-own-nodes"}

이 기능들은 A2A 턴과 A2A 클라이언트에 대한 접근 권한을 제공하지만, Koog 에이전트가 이를 통해 무엇을 할지는 워크플로에 따라 다릅니다.
그렇기 때문에 연동 모듈은 미리 만들어진 노드를 제공하지 않습니다. 에이전트에 맞춘 노드와 노드 팩토리 함수를 직접 작성하고, 에이전트의 A2A 고유 로직을 여기에 배치하세요.
0.3 연동 버전의 `nodeA2A*` 노드를 사용했었다면 [0.3에서 마이그레이션](migration-from-v0_3.md#koog-agent-features)을 참조하세요.
노드는 일반적인 Koog 노드이므로, [커스텀 노드](../custom-nodes.md)의 모든 내용이 동일하게 적용됩니다.

A2A 서비스를 제공하는 에이전트의 노드는 대개 다음 작업 중 하나를 수행합니다:

* 요청 읽기: `withA2AAgentServer { context.params.message }`, 또는 저장된 작업 읽기: `withA2AAgentServer { context.task }`.
* 이전 메시지를 프롬프트에 로드하기([`toKoogMessage`](#convert-messages)를 사용하여 변환).
* 이벤트 전송: 작업 생성, 상태 변경, 아티팩트(artifact) 전송 또는 메시지로 회신.
* 클라이언트에 추가 입력을 요청하고 턴을 종료.

아래 팩토리는 마지막 세 가지 작업을 보여줍니다: 작업 이력 로드, 결과를 아티팩트로 전송, 클라이언트에게 질문하기.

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
// 메시지가 작업을 이어가는 경우, 작업 이력을 프롬프트에 추가합니다.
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

// 결과를 작업의 아티팩트로 전송하고 다음으로 전달합니다.
fun nodeSendA2AArtifact(artifactId: String, name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { result ->
        withA2AAgentServer {
            eventProcessor.sendArtifact(parts = listOf(TextPart(result)), artifactId = artifactId)
        }
        result
    }

// 클라이언트에게 질문을 던집니다. 턴이 중단(interrupted) 상태로 종료되므로 이 노드 이후 에이전트가 완료되어야 합니다.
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

`advancedjoke` [예제](#examples)는 이러한 노드들을 완전한 그래프 전략으로 결합합니다.
요청을 분류하고, 작업을 생성하고, `TASK_STATE_INPUT_REQUIRED`로 설명을 요청하며, 농담을 아티팩트로 전달합니다.

<!--- CLEAR -->

## 메시지 변환 {id="convert-messages"}

`agents-features-a2a-core` 모듈은 A2A 메시지와 Koog 메시지 간의 변환을 지원합니다.
A2A 메시지를 LLM 프롬프트에 넣거나 LLM 응답을 A2A 메시지로 변환할 때 필요합니다.

| 함수 | 동작 |
|-------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| [`A2AMessage.toKoogMessage()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toKoogMessage) | A2A 메시지를 Koog의 `Message.User` 또는 `Message.Assistant`로 변환합니다. |
| [`Message.toA2AMessage()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toA2AMessage) | Koog의 `Message.User` 또는 `Message.Assistant`를 A2A 메시지로 변환합니다. |
| [`Part.toKoogPart()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toKoogPart) | 단일 A2A 파트를 Koog 콘텐츠 파트로 변환합니다. |
| [`MessagePart.ContentPart.toA2APart()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toA2APart) | 단일 Koog 콘텐츠 파트를 A2A 파트로 변환합니다. |

`A2AMessage`는 Koog `Message`와의 이름 충돌을 방지하기 위한 `ai.koog.a2a.model.Message`의 타입 별칭(type alias)입니다.

### 역할(Roles) {id="roles"}

| A2A 역할 | Koog 메시지 |
|-------------------|---------------------|
| `ROLE_USER` | `Message.User` |
| `ROLE_AGENT` | `Message.Assistant` |
| `ROLE_UNSPECIFIED` | 변환되지 않음: `toKoogMessage`에서 `IllegalArgumentException` 발생 |

`toA2AMessage`는 `Message.User`와 `Message.Assistant` 이외의 다른 Koog 메시지에 대해 `IllegalArgumentException`을 발생시킵니다.
메시지의 콘텐츠 파트(텍스트 및 첨부 파일)만 변환합니다.

### 파트(Parts) {id="parts"}

파트는 순서대로 일대일로 변환됩니다.

| A2A 파트 | Koog 파트 |
|---------------------------|---------------------------------------------------------------------------------------------------|
| `TextPart` | `MessagePart.Text` |
| `filename`이 있는 `TextPart` | 일반 텍스트 콘텐츠를 가진 `MessagePart.Attachment`. MIME 타입은 `mediaType` 또는 `text/plain`. |
| `DataPart` | 데이터의 서식화된(pretty-printed) JSON을 포함하는 `MessagePart.Text`. Koog에는 구조화된 데이터 파트가 없습니다. |
| `FileBytesPart` | 바이너리 콘텐츠를 가진 `MessagePart.Attachment` |
| `FileUrlPart` | URL 콘텐츠를 가진 `MessagePart.Attachment` |

파일의 경우, MIME 타입은 `mediaType`이며 지정되지 않은 경우 `application/octet-stream`이 됩니다.
첨부 파일의 타입은 MIME 타입을 따릅니다:

| MIME 타입 | 첨부 파일 소스(Attachment source) |
|-----------------|--------------------------|
| `image/*` | `AttachmentSource.Image` |
| `video/*` | `AttachmentSource.Video` |
| `audio/*` | `AttachmentSource.Audio` |
| 기타 모든 타입 | `AttachmentSource.File` |

일반 텍스트 콘텐츠를 가진 첨부 파일은 항상 `AttachmentSource.File`입니다.
첨부 파일의 `format`은 `filename`에 확장자가 있는 경우 그 확장자이며, 그렇지 않은 경우 MIME 서브타입입니다(예: `image/png`는 `png`).

역방향 변환은 다음과 같이 매핑됩니다:
* `MessagePart.Text` -> `TextPart`
* 일반 텍스트 콘텐츠 첨부 파일 -> 첨부 파일의 `filename` 및 `mediaType`을 가진 `TextPart`
* 바이너리 콘텐츠 -> `FileBytesPart`
* URL 콘텐츠 -> `FileUrlPart`

### A2A 메타데이터 {id="a2a-metadata"}

Koog 메시지에는 A2A 메시지가 가진 모든 정보를 담을 수 없습니다.
변환기는 남은 정보를 [`MessageA2AMetadata`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.MessageA2AMetadata) 객체에 보관하며, `toKoogMessage`는 이를 `MESSAGE_A2A_METADATA_KEY` 키(`a2a_metadata`) 아래의 Koog 메시지 메타데이터에 저장합니다:

| 프로퍼티 | 내용 |
|--------------------|---------------------------------------------------------------------------------|
| `messageId` | A2A 메시지의 ID입니다. |
| `contextId`, `taskId` | 메시지의 컨텍스트 및 작업입니다. |
| `referenceTaskIds` | 메시지가 참조하는 작업의 ID 목록입니다. |
| `metadata` | 메시지의 메타데이터입니다. |
| `extensions` | 메시지 확장의 URI 목록입니다. |
| `parts` | Koog 파트에 담을 수 없는 파트 세부 정보입니다(아래 참조). |

`parts`는 Koog 메시지의 콘텐츠 파트와 일치하도록 정렬된 리스트입니다: `parts[i]`는 i번째 파트에 해당합니다.
항목은 Koog 파트에 담을 수 없는 `filename`, `mediaType`, `metadata`를 포함하는 `PartA2AMetadata`이거나, 저장할 항목이 없는 경우 `null`입니다.
첨부 파일로 변환되는 파트의 경우, 첨부 파일 자체에 파일 이름과 MIME 타입이 있으므로 `metadata`만 저장됩니다.

`toA2AMessage`는 메타데이터를 다시 읽어 복원하므로, 메시지가 왕복 변환(round trip)되어도 정보가 보존됩니다.
Koog 파트와 저장된 항목 모두에 값이 있는 경우 Koog 파트의 값이 우선합니다.
메시지를 수정한 경우 등 콘텐츠 파트의 수가 `parts`의 크기와 다른 경우 저장된 `parts`는 무시되지만, 메시지 수준의 프로퍼티는 계속 사용됩니다.
`DataPart`의 JSON 구조는 복원되지 않고 JSON 텍스트를 가진 `TextPart`로 반환됩니다.

Koog 메시지의 메타데이터는 `metaInfo.getA2AMetadata()`로 읽을 수 있습니다.
아래 예제처럼 회신 ID를 설정하는 등 저장된 메타데이터를 재정의하려면 `toA2AMessage(a2aMetadata)`에 `MessageA2AMetadata`를 전달하세요.
메타데이터가 없으면 `toA2AMessage`는 무작위 `messageId`를 생성합니다.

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

    // 텍스트 파트와 이미지 첨부 파일이 포함된 Message.User
    val koogMessage = a2aMessage.toKoogMessage()
    println(koogMessage)

    // MessageA2AMetadata(messageId = "message-1", contextId = "context-1", ...)
    println(koogMessage.metaInfo.getA2AMetadata())

    // 원본 A2A 메시지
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

## 예제 {id="examples"}

[A2A 예제](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)는 A2A의 양쪽 모두에서 LLM을 사용하는 Koog 에이전트를 실행합니다.
OpenAI, Anthropic, Google 모델을 사용하므로, 실행하기 전에 `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY` 환경 변수를 설정하세요.
한 터미널에서 서버를 시작하고 다른 터미널에서 클라이언트를 시작합니다.

| 예제 | 내용 | 실행 방법 |
|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------|
| [`simplejoke`](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/simplejoke) | 메시지로 응답하고 각 컨텍스트의 대화를 메시지 저장소에 보관하는 챗(chat) 스타일의 농담 에이전트입니다. 기능(feature) 없이 LLM을 직접 호출하고 변환기를 사용합니다. | `./gradlew runExampleSimpleJokeAgentServer` (포트 9998) 실행 후 `./gradlew runExampleSimpleJokeAgentClient` 실행 |
| [`advancedjoke`](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/advancedjoke) | 그래프 전략과 `A2AAgentServer` 기능을 사용하는 작업 기반(task-based) 농담 에이전트입니다. 추가 설명을 요청하고, 농담을 아티팩트로 전달하며, 클라이언트에 이벤트를 스트리밍합니다. | `./gradlew runExampleAdvancedJokeAgentServer` (포트 9999) 실행 후 `./gradlew runExampleAdvancedJokeAgentClient` 실행 |

더 이상 사용되지 않는(deprecated) A2A 0.3 SDK용 예제는 [A2A 0.3 SDK 설명서](v0_3/index.md)에 기술되어 있습니다.