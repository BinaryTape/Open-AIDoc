---
status: beta
---

# HTTP 트랜스포트

--8<-- "versioning-snippets.md:beta"

[`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer)는 HTTP에 대해 전혀 알지 못합니다.
트랜스포트(Transport)가 서버를 네트워크에 연결합니다.
Koog는 두 부분으로 구성된 HTTP 기반 JSON-RPC 트랜스포트를 제공합니다:

* [`JsonRpcServerTransport`](api:a2a-transport-core-jsonrpc::ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport)는
  JSON-RPC 요청을 파싱하여 서버에 전달하고, 결과와 에러를 JSON-RPC 응답으로 변환합니다.
  특정 HTTP 프레임워크에 의존하지 않으므로 어떤 서버 프레임워크와도 함께 사용할 수 있습니다.
  [다른 서버 프레임워크 사용하기](#use-another-server-framework)를 참조하세요.
* `a2a-transport-server-jsonrpc-http` 모듈의 Ktor 라우트인 `a2aJsonRpcTransportRoute` 및 `a2aAgentCardRoute`는
  트랜스포트와 에이전트 카드를 Ktor 애플리케이션에 마운트합니다.

의존성에 대해서는 [A2A 서버](index.md#dependencies)를 참조하세요.

## JSON-RPC 트랜스포트 {id="json-rpc-transport"}

서버로부터 트랜스포트를 생성합니다:

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport

val a2aServer = A2AServer(
    agentExecutor = object : AgentExecutor {
        override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
    },
    agentCard = AgentCard(
        name = "Echo Agent",
        description = "An agent that repeats what you say",
        version = "1.0.0",
        supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a", TransportProtocol.JSONRPC, "1.0")),
        capabilities = AgentCapabilities(streaming = true),
        defaultInputModes = listOf("text/plain"),
        defaultOutputModes = listOf("text/plain"),
        skills = emptyList(),
    ),
)

-->
```kotlin
val transport = JsonRpcServerTransport(a2aServer)
```
<!--- KNIT example-agent-to-agent-transport-01.kt -->

트랜스포트는 요청을 서버로 전달하기 전에 모든 요청을 검사합니다:

* **요청 엔벨로프(Request envelope).** 요청은 `"jsonrpc": "2.0"`, 문자열 `method`,
  문자열 또는 정수 `id`를 가진 JSON 객체여야 합니다. 유효한 JSON이 아닌 본문은 파싱 에러(`-32700`)를 받으며,
  그 외 잘못된 형식의 요청은 Invalid Request 에러(`-32600`)를 받습니다.
  모든 A2A 작업은 결과를 반환하므로 `id`가 없는 요청과 배치(batch) 요청은 지원되지 않습니다.
* **프로토콜 버전.** 클라이언트는 자신이 사용하는 A2A 버전을 `A2A-Version` 헤더에 명시합니다.
  오직 헤더만 읽습니다. JSON-RPC 바인딩 사양에서는 서비스 매개변수를 HTTP 헤더로 전송하도록 요구하므로
  ([섹션 9.2](https://a2a-protocol.org/v1.0.1/specification/#92-service-parameter-transmission)),
  `A2A-Version` 쿼리 파라미터는 무시됩니다.
  트랜스포트는 `supportedVersions`에 포함된 버전만 허용하며, 기본값은 `1.0`입니다.
  버전은 주 버전(major)과 부 버전(minor) 번호로 비교됩니다.
  헤더가 없는 요청은 사양에 따라 버전 `0.3` 요청으로 취급되므로
  `-32009` "지원되지 않는 버전(version not supported)" 에러를 받습니다. [에러](../errors.md)를 참조하세요.
  이 검사는 메서드 이름을 확인하기 전에 실행되므로, `message/send`와 같은 0.3 메서드 이름을 가진 0.3 요청도
  "method not found"가 아닌 `-32009` 에러를 받게 됩니다. 이전 항목에서 설명한 형식 오류가 있는 요청은
  버전에 관계없이 `-32700` 또는 `-32600` 에러를 받습니다.
  [0.3에서 마이그레이션](../migration-from-v0_3.md#wire-compatibility)을 참조하세요.

자세한 내용은 [`JsonRpcServerTransport`](api:a2a-transport-core-jsonrpc::ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport)
API 레퍼런스를 참조하세요.

!!! note

    `supportedVersions`에 `0.3`을 추가하면 헤더가 없는 요청이 버전 검사를 통과할 수 있지만,
    그렇다고 SDK가 0.3 프로토콜을 이해하게 되는 것은 아닙니다.

## 다른 서버 프레임워크 사용하기 {id="use-another-server-framework"}

`JsonRpcServerTransport`는 어떠한 HTTP 프레임워크에도 의존하지 않는 `a2a-transport-core-jsonrpc` 모듈에 포함되어 있습니다.
Spring, Quarkus, Micronaut 등 Ktor 이외의 프레임워크로 에이전트를 서빙하려면 해당 모듈에 의존성을 추가하고,
각 요청을 트랜스포트로 전달하는 엔드포인트를 작성하세요:

```kotlin
dependencies {
    implementation("ai.koog:a2a-server:$koogVersion")
    implementation("ai.koog:a2a-transport-core-jsonrpc:$koogVersion")
    // 사용하는 서버 프레임워크
}
```

<!--- CLEAR -->

트랜스포트의 `handleRequest` 함수가 진입점입니다.
이 함수는 [트랜스포트가 수행하는](#json-rpc-transport) 모든 작업(요청 파싱 및 유효성 검사,
프로토콜 버전 확인, 메서드 확인, 서버 호출, 에러를 JSON-RPC 에러 응답으로 변환)을 이미 처리합니다.
엔드포인트에서는 HTTP와 관련된 부분만 처리하면 됩니다:

* **요청(Request).** `POST` 요청의 원시(raw) 본문을 읽어 `requestRaw`로 전달합니다.
  요청 헤더는 대소문자를 구분하지 않는 이름으로 `ServerCallContext`에 전달합니다(`withCaseInsensitiveNames` 참조).
  컨텍스트가 `A2A-Version` 및 `A2A-Extensions` 헤더를 자체적으로 읽으므로 모든 헤더를 그대로 전달하세요.
  인증된 사용자와 같은 고유 데이터를 컨텍스트에 추가하려면 `customizeCallContext`를 전달합니다.
  [호출 컨텍스트](#call-context)를 참조하세요.
* **단일 응답(Single response).** `respond`는 결과 또는 에러 형태의 JSON-RPC 응답을 받습니다.
  이를 `application/json`으로 전송합니다. JSON-RPC 에러도 응답 본문의 일부이므로,
  Ktor 라우트는 항상 `200` 상태 코드를 사용합니다.
* **스트림(Stream).** `respondStreaming`은 SendStreamingMessage 및 SubscribeToTask에 대한 JSON-RPC 응답의 `Flow`를 받습니다.
  각 응답을 `text/event-stream` 콘텐츠 타입의 Server-Sent Event 하나로 전송합니다.
  `handleRequest`는 스트림이 종료된 후에만 반환되므로, 람다 내부 또는 동시 실행되는 코루틴에서 flow를 수집(collect)해야 합니다.
  클라이언트 연결이 끊어지면 수집을 취소하고 작업은 스트림 없이 계속 진행됩니다.

다음 예제는 Spring WebFlux 컨트롤러입니다.
JSON 응답과 스트림 중에서 선택할 수 있도록 응답을 직접 작성합니다:

<!--- INCLUDE
import ai.koog.a2a.serialization.A2AJson
import ai.koog.a2a.transport.ServerCallContext
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.withCaseInsensitiveNames
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.reactor.asFlux
import kotlinx.coroutines.reactor.awaitSingleOrNull
import org.springframework.http.MediaType
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ServerWebExchange
import reactor.core.publisher.Mono

-->
```kotlin
@RestController
class A2AController(private val transport: JsonRpcServerTransport) {

    @PostMapping("/a2a")
    suspend fun handle(@RequestBody body: String, exchange: ServerWebExchange) {
        val response = exchange.response
        fun bytes(text: String) = response.bufferFactory().wrap(text.encodeToByteArray())

        transport.handleRequest(
            requestRaw = body,
            ctx = ServerCallContext(headers = exchange.request.headers.withCaseInsensitiveNames()),
            respond = { jsonRpcResponse ->
                response.headers.contentType = MediaType.APPLICATION_JSON
                response.writeWith(Mono.just(bytes(A2AJson.encodeToString(jsonRpcResponse)))).awaitSingleOrNull()
            },
            respondStreaming = { jsonRpcResponses ->
                response.headers.contentType = MediaType.TEXT_EVENT_STREAM
                response.headers.cacheControl = "no-store"
                response.headers.add("X-Accel-Buffering", "no")

                // 응답당 하나의 플러시된 SSE 이벤트; 호출은 스트림이 종료되거나 클라이언트가 연결을 끊을 때 반환됨
                val events = jsonRpcResponses.map { Mono.just(bytes("data: ${A2AJson.encodeToString(it)}\n\n")) }
                response.writeAndFlushWith(events.asFlux()).awaitSingleOrNull()
            },
        )
    }
}
```
<!--- KNIT example-agent-to-agent-transport-02.kt -->

컨트롤러의 다른 의존성과 마찬가지로 `JsonRpcServerTransport`를 빈(bean)으로 제공하세요.
`suspend` 핸들러는 클래스패스에 `kotlinx-coroutines-reactor` 및 `kotlin-reflect`가 필요하며,
Kotlin을 사용하는 Spring Boot WebFlux 애플리케이션에는 보통 이들이 포함되어 있습니다.

Ktor 라우트는 위의 예제보다 더 많은 기능을 수행합니다. 필요한 경우 다음 사항을 직접 구현할 수 있습니다:

* **에이전트 카드.** 트랜스포트는 에이전트 카드를 서빙하지 않습니다.
  클라이언트가 에이전트를 찾을 수 있도록 `GET` 경로(이상적으로는 `/.well-known/agent-card.json`)에서 카드를 JSON으로 서빙하세요.
  `a2aAgentCardRoute`는 `ETag`, `Cache-Control`, `Last-Modified` 헤더를 추가하고, 조건부 요청에 대해 `304 Not Modified`로
  응답합니다. [에이전트 카드 라우트](#agent-card-route)를 참조하세요.
* **SSE 헤더.** 스트림의 경우 Ktor 라우트는 `Cache-Control: no-store`, `Connection: keep-alive`,
  `X-Accel-Buffering: no`도 설정하여 nginx와 같은 리버스 프록시가 이벤트를 버퍼링하지 않도록 방지합니다.
* **하트비트.** Ktor 라우트는 클라이언트 연결이 끊긴 스트림을 해제할 수 있도록 `heartbeatPeriod`마다
  SSE 주석 줄(`: heartbeat`)을 작성할 수 있습니다. [SSE 하트비트](#sse-heartbeat)를 참조하세요.
  하트비트가 없으면 작업이 종료되거나 쓰기에 실패할 때만 스트림이 해제됩니다.

## Ktor에 트랜스포트 마운트하기 {id="mount-the-transport-in-ktor"}

`a2aJsonRpcTransportRoute`는 Ktor 애플리케이션의 특정 경로에 트랜스포트를 마운트합니다.
이 라우트는 해당 단일 경로에서 모든 A2A 작업을 처리합니다.
일반 작업은 JSON 응답을 받고, 스트리밍 작업(SendStreamingMessage 및 SubscribeToTask)은
모든 이벤트가 JSON-RPC 응답인 Server-Sent Events 스트림을 받습니다. [응답 및 스트리밍](streaming.md)을 참조하세요.
스트림이 시작되기 전에 발생하는 에러는 일반 JSON 응답으로 반환됩니다.

이 라우트의 요구사항과 파라미터는 다음과 같습니다:

* 애플리케이션에 `SSE` 플러그인이 설치되어 있어야 합니다. 그렇지 않으면 라우트 마운트에 실패합니다.
* 이 라우트는 `ContentNegotiation`을 설치하지 않으므로, 해당 플러그인이 설치된 애플리케이션에도 마운트할 수 있습니다.
* `heartbeatPeriod`는 스트림의 하트비트를 활성화합니다. [SSE 하트비트](#sse-heartbeat)를 참조하세요.
* `customizeCallContext`는 각 호출의 컨텍스트를 확장합니다. [호출 컨텍스트](#call-context)를 참조하세요.

이 라우트는 에이전트 카드를 서빙하지 않으므로, 에이전트 카드를 서빙하려면 [`a2aAgentCardRoute`](#agent-card-route)를 사용하세요.

### 여러 에이전트 마운트하기 {id="mount-several-agents"}

하나의 애플리케이션에서 여러 에이전트를 서빙하려면 각 에이전트마다 서버와 트랜스포트를 생성하고
서로 다른 경로 아래에 마운트합니다:

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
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
import io.ktor.server.routing.route
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

class SilentAgentExecutor : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

fun cardAt(path: String) = AgentCard(
    name = "Agent at $path",
    description = "An agent served at $path",
    version = "1.0.0",
    supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a$path", TransportProtocol.JSONRPC, "1.0")),
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = emptyList(),
)

val firstAgentCard = cardAt("/agent-1")
val secondAgentCard = cardAt("/agent-2")

-->
```kotlin
fun main() {
    val firstTransport = JsonRpcServerTransport(A2AServer(SilentAgentExecutor(), firstAgentCard)) // 첫 번째 에이전트
    val secondTransport = JsonRpcServerTransport(A2AServer(SilentAgentExecutor(), secondAgentCard)) // 두 번째 에이전트

    embeddedServer(CIO, port = 8080) {
        install(SSE)

        // 기타 설정...

        routing {
            // 기타 라우트...

            // 에이전트의 트랜스포트 라우트
            route("/a2a") {
                a2aJsonRpcTransportRoute("/agent-1", firstTransport)
                a2aJsonRpcTransportRoute("/agent-2", secondTransport)
            }

            // 에이전트의 에이전트 카드 라우트
            route("/agent-cards") {
                a2aAgentCardRoute("/agent-1", firstAgentCard)
                a2aAgentCardRoute("/agent-2", secondAgentCard)
            }
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-transport-03.kt -->

각 서버는 자체 스토리지를 가지므로 에이전트 간에 작업을 공유하지 않습니다.

## 에이전트 카드 라우트 {id="agent-card-route"}

`a2aAgentCardRoute`는 HTTP 캐싱 헤더와 함께 특정 경로에서 에이전트 카드를 서빙합니다.
클라이언트가 기본 URL을 통해 에이전트를 검색(discovery)할 수 있도록 잘 알려진 경로인 `A2APaths.AGENT_CARD_WELL_KNOWN_PATH`(`/.well-known/agent-card.json`)에서 카드를 서빙하세요.

이 라우트는 카드가 생성될 때 한 번 직렬화하므로 캐시 유효성 검사기(validator)는 항상 본문과 일치합니다.
이는 라우트 생성 이후 카드가 변경되더라도 반영되지 않음을 의미하기도 합니다.
모든 응답에는 다음 헤더가 포함됩니다:

* `ETag`: 본문에서 파생된 약한 태그(weak tag).
* `Cache-Control: max-age=...`: 클라이언트가 카드를 재사용할 수 있는 기간입니다. 기본값은 1시간입니다.
  라우트가 인증 뒤에 있을 수 있으므로 `public` 지시문은 추가되지 않습니다.
* `Last-Modified`: 카드가 마지막으로 변경된 시간입니다. 기본값은 라우트가 생성된 시간입니다.

일치하는 `If-None-Match` 헤더가 있거나, 이 헤더가 없고 `Last-Modified`보다 이전이 아닌 `If-Modified-Since` 헤더가 포함된 요청은
본문 없이 `304 Not Modified` 응답을 받습니다.

다음 예제에서는 캐시 유효 기간을 10분으로 설정하고, 서버 재시작 후 및 여러 서버 복제본 간에도 동일하게 유지되도록 `Last-Modified`를 고정합니다:

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import io.ktor.server.application.Application
import io.ktor.server.routing.routing
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Instant

val agentCard = AgentCard(
    name = "Echo Agent",
    description = "An agent that repeats what you say",
    version = "1.0.0",
    supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a", TransportProtocol.JSONRPC, "1.0")),
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = emptyList(),
)

-->
```kotlin
fun Application.agentCardModule() {
    routing {
        a2aAgentCardRoute(
            path = A2APaths.AGENT_CARD_WELL_KNOWN_PATH,
            agentCard = agentCard,
            cacheMaxAge = 10.minutes,
            lastModified = Instant.parse("2026-01-15T00:00:00Z"),
        )
    }
}
```
<!--- KNIT example-agent-to-agent-transport-04.kt -->

`Cache-Control`을 생략하려면 `cacheMaxAge`에 `null`을 전달하고, `Last-Modified`를 생략하려면 `lastModified`에 `null`을 전달하세요.
음수 값의 `cacheMaxAge`는 `IllegalArgumentException`을 발생시킵니다.

## 호출 컨텍스트 {id="call-context"}

모든 요청은 [`ServerCallContext`](api:a2a-core::ai.koog.a2a.transport.ServerCallContext)를 사용하여 처리됩니다.
서버는 이를 자체 스토리지에 전달하며, 에이전트는 `RequestContext.callContext`에서 이를 읽을 수 있습니다.
여기에는 다음 정보가 포함됩니다:

* `headers`: 요청의 HTTP 헤더입니다. 대소문자를 구분하지 않는 이름으로 조회합니다.
* `state`: 직접 정의한 타입이 지정된 값들의 맵입니다. 기본값은 비어 있습니다.
  키는 `StateKey<T>` 객체이며, `getFromState` 및 `getFromStateOrNull`을 통해 키로 값을 읽습니다.
  저장된 값의 타입이 키의 타입과 일치하지 않으면 `IllegalStateException`을 발생시킵니다.
* `requestedVersion`: `A2A-Version` 헤더에서 가져온 A2A 버전입니다.
* `requestedExtensions`: 클라이언트가 활성화한 확장입니다. [확장](#extensions)을 참조하세요.
* `tenant`: 요청의 `tenant` 필드에서 가져온 호출 테넌트입니다. [테넌트](storage.md#tenants)를 참조하세요.

트랜스포트는 요청으로부터 컨텍스트를 구성한 다음, 라우트의 `customizeCallContext`를 호출합니다.
이를 사용하여 인증된 사용자와 같은 HTTP 호출 데이터를 `state`에 넣을 수 있습니다.
이 함수는 일시 중단(suspending) 함수이며, 버전 및 메서드 검사를 통과한 모든 요청에 대해 실행되고,
Ktor의 `ApplicationCall`을 수신 객체(receiver)로 갖습니다.
이 함수가 반환하는 컨텍스트는 서버에 그대로 전달됩니다.

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.transport.StateKey
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.Application
import io.ktor.server.application.install
import io.ktor.server.auth.Authentication
import io.ktor.server.auth.UserIdPrincipal
import io.ktor.server.auth.authenticate
import io.ktor.server.auth.basic
import io.ktor.server.auth.principal
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

fun isValidUser(name: String, password: String): Boolean = name.isNotEmpty() && password.isNotEmpty()

-->
```kotlin
// 호출 컨텍스트에서 인증된 사용자를 나타내는 키
val UserKey = StateKey<String>("user")

fun Application.a2aModule(transport: JsonRpcServerTransport) {
    install(SSE)
    install(Authentication) { // io.ktor:ktor-server-auth 필요
        basic("auth-basic") {
            validate { credentials ->
                // 사용자 저장소를 기준으로 자격 증명 확인
                if (isValidUser(credentials.name, credentials.password)) UserIdPrincipal(credentials.name) else null
            }
        }
    }

    routing {
        authenticate("auth-basic") {
            a2aJsonRpcTransportRoute("/a2a", transport) { ctx ->
                // 인증된 사용자를 서버와 에이전트에 전달
                ctx.copy(state = ctx.state + (UserKey to principal<UserIdPrincipal>()!!.name))
            }
        }
    }
}

class GreetingAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 에이전트에서 사용자 읽기
        val user = context.callContext.getFromStateOrNull(UserKey) ?: "stranger"

        eventProcessor.sendMessage(
            eventProcessor.agentMessage(listOf(TextPart("Hello, $user!")), taskId = null)
        )
    }
}
```
<!--- KNIT example-agent-to-agent-transport-05.kt -->

`customizeCallContext`의 몇 가지 세부 사항:

* 트랜스포트가 버전을 확인하고, 메서드를 확인하며, 요청에서 `tenant`를 설정한 후에 실행되므로,
  해당 검사에서 거부된 요청에 대해서는 호출되지 않습니다.
  `tenant`를 변경할 수 있으며, 서버와 스토리지는 반환된 컨텍스트의 테넌트를 사용합니다.
* 컨텍스트를 확장하기 위한 용도이지만, 예외를 던져 요청을 거부할 수도 있습니다.
  `A2AException`이 발생하면 해당 예외의 코드와 세부 정보를 담은 JSON-RPC 에러로 응답하고,
  그 외의 예외는 내부 에러(internal error)로 응답하며 서버는 호출되지 않습니다.
  이 경우 스트리밍 요청도 스트림이 아닌 일반 JSON 에러를 받습니다.
* 위 예제처럼 라우트의 Ktor 인증을 통해 인증되지 않은 요청을 거부하고,
  `checkRequest`에서 작업 권한을 부여하세요.
  `customizeCallContext`에서는 컨텍스트를 구성할 수 없는 경우에만 예외를 던져야 합니다.
  인가에 대한 전체 예제는 [보안](security.md)을 참조하세요.

## 확장 {id="extensions"}

클라이언트는 쉼표로 구분된 확장 URI 목록을 담고 있는 `A2A-Extensions` 헤더를 통해 사용하려는 확장을 활성화합니다.
트랜스포트는 이를 `ServerCallContext.requestedExtensions`에 넣습니다.

* 카드가 확장을 `required`로 선언한 경우, 서버는 이를 활성화하지 않은 클라이언트의 GetExtendedAgentCard를 제외한
  모든 작업을 `-32008` "확장 지원 필요(extension support required)" 에러로 거부합니다. [에러](../errors.md)를 참조하세요.
  `checkRequest`를 재정의하여 이 검사를 변경할 수 있습니다. [A2AServer 확장](index.md#extending-a2aserver)을 참조하세요.
* 선택적 확장의 처리는 에이전트에 달려 있습니다.
  에이전트는 클라이언트가 어떤 확장을 활성화했는지 확인하기 위해 `requestedExtensions`를 읽습니다:

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor

-->
```kotlin
const val UNITS_EXTENSION = "https://example.com/extensions/units/v1"

class RecipeAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        val convertUnits = UNITS_EXTENSION in context.callContext.requestedExtensions
        // ...
        println("Convert units: $convertUnits")
    }
}
```
<!--- KNIT example-agent-to-agent-transport-06.kt -->

## SSE 하트비트 {id="sse-heartbeat"}

서버는 스트리밍 클라이언트에 대한 쓰기 작업이 실패할 때만 클라이언트의 연결이 끊어졌음을 감지합니다.
입력을 기다리는 작업에 대한 구독처럼 유휴(idle) 상태로 유지되는 스트림은,
하트비트가 없으면 작업이 끝나거나 서버가 중지될 때까지 유지됩니다.

이러한 스트림을 해제하려면 `a2aJsonRpcTransportRoute`에 `heartbeatPeriod`를 전달하세요.
그러면 서버가 주기마다 SSE 주석 줄(`: heartbeat`)을 작성하여 연결이 닫힌 후 스트림이 해제되도록 합니다.
주기가 짧을수록 더 빠르게 정리됩니다.
기본적으로 `heartbeatPeriod`는 `null`이며 하트비트가 전송되지 않습니다.

<!--- INCLUDE
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.routing.Route
import kotlin.time.Duration.Companion.seconds

-->
```kotlin
fun Route.heartbeatRoute(transport: JsonRpcServerTransport) {
    a2aJsonRpcTransportRoute("/a2a", transport, heartbeatPeriod = 5.seconds)
}
```
<!--- KNIT example-agent-to-agent-transport-07.kt -->

또한 하트비트는 읽기 타임아웃이나 비활성 타임아웃에 의존하는 클라이언트를 위해 유휴 스트림을 활성 상태로 유지해 줍니다.
하트비트가 없으면 조용히 유지되는 스트림이 클라이언트 측에서 타임아웃될 수 있습니다.

연결 끊김 감지는 최선형(best-effort) 방식이며 엔진에 따라 달라집니다. 쓰기 실패가 발생해야 하며 몇 주기가 걸립니다.
Netty 기반의 Ktor 3.3.3에서는 클라이언트가 읽지 않은 데이터가 있는 상태로 연결을 종료하는 경우(TCP reset) 감지되지 않을 수 있으며,
이 경우 해당 스트림은 작업이 끝나거나 서버가 중지될 때 종료됩니다.