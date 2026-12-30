---
status: beta
---

# A2A 시작하기

--8<-- "versioning-snippets.md:beta"

이 페이지에서는 HTTP를 통해 서비스되는 에코 에이전트와 이를 호출하는 클라이언트로 구성된 가장 작은 규모의 동작 가능한 A2A 설정을 단계별로 안내합니다.
현재 A2A SDK(프로토콜 버전 1.0)를 사용합니다.
프로토콜에 대해 먼저 알아보려면 [A2A 개요](index.md)를 참조하세요.

## 의존성 {id="dependencies"}

A2A 의존성은 `koog-agents`에 포함되어 있지 **않습니다**. 필요한 모듈을 `build.gradle.kts`에 추가하세요.

서버의 경우:

```kotlin
dependencies {
    // A2A 서버 및 인메모리 스토리지
    implementation("ai.koog:a2a-server:$koogVersion")

    // HTTP JSON-RPC 트랜스포트 및 Ktor 라우트
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 서버 엔진(필요에 맞는 엔진 선택) 및 스트리밍을 위한 Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

클라이언트의 경우:

```kotlin
dependencies {
    // A2A 클라이언트 및 에이전트 카드 리졸버
    implementation("ai.koog:a2a-client:$koogVersion")

    // HTTP JSON-RPC 트랜스포트
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 클라이언트 엔진(필요에 맞는 엔진 선택)
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 에코 서버 만들기 {id="create-an-echo-server"}

A2A 서버는 네 가지 부분으로 구성됩니다.

* 에이전트 로직을 포함하는 **에이전트 실행기(agent executor)**.
* 클라이언트에게 에이전트를 설명하는 **에이전트 카드(agent card)**.
* 에이전트 실행기, 카드, 스토리지를 연결하는 **A2A 서버**.
* HTTP를 통해 A2A 서버를 제공하는 **트랜스포트(transport)**.

### 에이전트 실행기 구현하기 {id="implement-the-agent-executor"}

[`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor)는 클라이언트가 메시지를 보낼 때마다
대화의 1개 턴(turn)을 처리합니다.
`TurnEventProcessor`를 통해 이벤트를 전송하여 진행 상황을 보고합니다.

아래 실행기는 작업을 생성한 다음, 수신한 텍스트를 반복하는 메시지와 함께 작업을 완료합니다.
모든 턴은 `TASK_STATE_COMPLETED`와 같은 최종(terminal) 상태나
`TASK_STATE_INPUT_REQUIRED`와 같은 중단된(interrupted) 상태로 끝나야 합니다.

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

        // 작업을 생성합니다. 서버가 사용자 메시지를 해당 작업의 히스토리에 추가합니다.
        eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)

        // 응답과 함께 작업을 완료합니다.
        eventProcessor.sendStatusUpdate(
            TaskState.TASK_STATE_COMPLETED,
            eventProcessor.agentMessage(listOf(TextPart("Echo: $text")))
        )
    }
}
```
<!--- KNIT example-agent-to-agent-getting-started-01.kt -->

`sendTask`, `sendStatusUpdate`, `agentMessage` 도우미 함수는 해당 턴의 작업 ID와 컨텍스트 ID를 자동으로 채워주므로,
이벤트를 직접 수동으로 빌드할 필요가 없습니다.

### 에이전트 카드로 에이전트 설명하기 {id="describe-the-agent-with-an-agent-card"}

에이전트 카드는 클라이언트가 에이전트를 탐색(discover)하는 데 사용하는 JSON 문서입니다.
`supportedInterfaces`의 각 항목은 클라이언트에게 요청을 보낼 위치와 사용할 프로토콜 바인딩 및 버전을 알려줍니다.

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

### HTTP를 통해 에이전트 서비스하기 {id="serve-the-agent-over-http"}

실행기와 카드를 바탕으로 [`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer)를 생성하고,
이를 `JsonRpcServerTransport`로 감싼 뒤 두 개의 라우트가 있는 Ktor 애플리케이션에 마운트합니다.

* `a2aJsonRpcTransportRoute`는 에이전트 카드의 URL에서 A2A JSON-RPC 엔드포인트를 제공합니다.
* `a2aAgentCardRoute`는 클라이언트가 에이전트를 탐색할 수 있도록 잘 알려진 경로(well-known path)에서 에이전트 카드를 제공합니다.

트랜스포트는 Server-Sent Events로 이벤트를 스트리밍하므로, 애플리케이션에 Ktor `SSE` 플러그인을 설치해야 합니다.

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
        install(SSE) // 스트리밍에 필요함

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-getting-started-03.kt -->

!!! note

    `A2AServer`는 요청을 인증(authentication)하거나 인가(authorization)하지 않습니다. 신뢰할 수 없는 클라이언트에 에이전트를 노출하기 전에
    [보안](server/security.md)에 설명된 대로 인증 및 인가를 추가하세요.

## 클라이언트에서 에이전트 호출하기 {id="call-the-agent-from-a-client"}

A2A 클라이언트는 다음 단계에 따라 에이전트를 호출합니다.

1. `AgentCardResolver`를 사용하여 에이전트 카드를 가져옵니다.
2. 카드에서 클라이언트가 지원하는 인터페이스를 선택합니다.
3. 해당 인터페이스를 위한 트랜스포트를 생성합니다.
4. 카드와 트랜스포트를 바탕으로 [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient)를 생성합니다.

`UrlAgentCardResolver`는 기본적으로 잘 알려진 경로에서 카드를 가져옵니다.
클라이언트는 에이전트의 선호도 순으로 나열된 `supportedInterfaces`에서 인터페이스를 선택합니다.
여기서는 프로토콜 버전이 1.x인 첫 번째 JSON-RPC 인터페이스를 선택합니다.
버전이 중요한 이유는 [인터페이스 선택](client/index.md#select-an-interface)을 참조하세요.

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
    // 에이전트 탐색
    val agentCard = UrlAgentCardResolver(baseUrl = "http://localhost:9999").use { it.resolve() }

    // 프로토콜 버전이 1.x인 첫 번째 JSON-RPC 인터페이스 선택
    val agentInterface = agentCard.supportedInterfaces.first {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    }

    // 인터페이스에 연결
    val transport = HttpJsonRpcClientTransport(agentInterface)

    // 클라이언트가 트랜스포트를 소유하며 이를 닫습니다
    A2AClient(card = agentCard, transport = transport).use { client ->
        val request = SendMessageRequest(
            message = Message(
                messageId = Uuid.random().toString(),
                role = Role.ROLE_USER,
                parts = listOf(TextPart("Hello, A2A!")),
            )
        )

        // 작업이 최종 또는 중단된 상태에 도달할 때까지 대기합니다
        when (val response = client.sendMessage(request)) {
            is Message -> println("Message: ${response.parts}")
            is Task -> println("Task ${response.status.state}: ${response.status.message?.parts}")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-getting-started-04.kt -->

`sendMessage`는 에이전트가 직접 응답하는 경우 `Message`를 반환하고, 에이전트가 작업을 통해 동작하는 경우 `Task`를 반환합니다.
위의 에코 에이전트는 작업을 생성하므로, 상태 메시지에 응답이 포함된 `TASK_STATE_COMPLETED` 상태의 `Task`를 받게 됩니다.

!!! tip

    서버가 실행 중인 동안 브라우저에서 `http://localhost:9999/.well-known/agent-card.json`을 열어
    클라이언트가 탐색하게 될 에이전트 카드를 확인할 수 있습니다.

## 예제 {id="examples"}

Koog LLM 기반 유머 에이전트를 서비스하고 A2A를 통해 클라이언트와 대화하는 완전한 예제는
[A2A 예제](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)
(`simplejoke` 및 `advancedjoke`)를 참조하세요.

## 다음 단계 {id="whats-next"}

* [A2A 개요](index.md)를 읽고 프로토콜 개념과 Koog가 이를 지원하는 방법을 알아보세요.
* [A2A 서버](server/index.md)에서 서버를 구성하는 방법을 알아보고, [에이전트 실행기](server/agent-executor.md)에서 에이전트 로직을 구현하는 방법을 알아보세요.
* [A2A 클라이언트](client/index.md)에서 클라이언트를 연결하는 방법을 알아보고, [호출 및 스트리밍](client/calls.md)에서 메시지 전송, 결과 스트리밍, 작업 관리 방법을 알아보세요.
* [A2A 및 Koog 연동](a2a-koog-integration.md)에서 A2A를 통해 Koog 에이전트를 서비스하거나 Koog 에이전트에서 A2A 에이전트를 호출해 보세요.
* [보안](server/security.md)을 통해 서버를 보호하고, [오류](errors.md)에 대해 읽어보세요.
* 사용 중단된(deprecated) 0.3 SDK를 사용하는 경우 [0.3에서 마이그레이션](migration-from-v0_3.md)을 참조하세요.