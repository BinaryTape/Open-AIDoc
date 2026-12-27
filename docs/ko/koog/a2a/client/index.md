---
status: beta
---

# A2A 클라이언트

--8<-- "versioning-snippets.md:beta"

A2A 클라이언트는 A2A 서버로 요청을 전송합니다.
이 문서에서는 클라이언트를 에이전트에 연결하는 방법, 즉 에이전트 카드를 찾고, 인터페이스를 선택하며,
트랜스포트(Transport)를 생성하고, 테넌트(Tenant), 헤더 및 타임아웃을 구성하는 방법을 설명합니다.
메시지 전송 및 태스크 관리에 대한 내용은 [호출 및 스트리밍](calls.md)을 참조하세요.
최소 동작 클라이언트는 [시작하기](../getting-started.md#call-the-agent-from-a-client)를 참조하세요.

## 의존성 {id="dependencies"}

A2A 의존성은 `koog-agents`에 포함되어 있지 **않습니다**. `build.gradle.kts`에 다음을 추가하세요.

```kotlin
dependencies {
    // A2A 클라이언트 및 에이전트 카드 리졸버
    implementation("ai.koog:a2a-client:$koogVersion")

    // HTTP JSON-RPC 트랜스포트
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 클라이언트 엔진 (필요에 맞는 것을 선택)
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 클라이언트 구성 방식 {id="how-the-client-is-built"}

[`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient)는 하나의 에이전트 카드와 하나의 트랜스포트에 바인딩됩니다.

* **에이전트 카드(Agent card)**는 에이전트를 설명합니다. 클라이언트는 에이전트 카드의 기능을 읽어, 에이전트가 지원하지 않는 작업을 호출할 때 요청을 보내기 전에 조기에 실패하도록(fail early) 처리합니다. 자세한 내용은 [기능 검사](calls.md#capability-checks)를 참조하세요.
* **트랜스포트(Transport)**는 요청을 전송합니다. 트랜스포트는 카드의 `AgentInterface`로부터 에이전트의 URL, 테넌트 및 프로토콜 버전을 가져와 파악합니다.

클라이언트를 생성하는 단계는 다음과 같습니다.

1. `AgentCardResolver`를 사용하여 에이전트 카드를 리졸브(resolve)합니다.
2. 카드에서 사용하려는 인터페이스를 선택합니다.
3. 해당 인터페이스에 대한 트랜스포트를 생성합니다.
4. 카드와 트랜스포트로부터 `A2AClient`를 생성합니다.

클라이언트는 한 번 생성된 후에는 변경되지 않습니다.
인증된 사용자의 확장 카드 등 다른 카드를 사용하려면 다른 클라이언트를 새로 생성하세요.

## 에이전트 카드 리졸브 {id="resolve-the-agent-card"}

[`AgentCardResolver`](api:a2a-client::ai.koog.a2a.client.AgentCardResolver)는 에이전트 카드를 가져옵니다.
SDK는 두 가지 리졸버를 제공합니다.

* `UrlAgentCardResolver`는 `baseUrl` + `path`로부터 HTTP를 통해 카드를 다운로드합니다.
  기본 경로는 `/.well-known/agent-card.json`입니다.
  snake_case 필드 이름을 사용하는 카드를 지원하며, 동일한 필드가 두 가지 표기법으로 모두 존재하는 카드는 거부합니다.
  네트워크 오류, 2xx가 아닌 상태 코드, 잘못된 형식의 카드 등 모든 실패는 `A2AClientException`으로 발생합니다.
* `ExplicitAgentCardResolver`는 직접 전달한 카드를 반환합니다. 구성 파일 등에서 카드를 이미 가지고 있는 경우에 사용하세요.

다른 방식으로 카드를 가져오기 위해 `AgentCardResolver`를 직접 구현할 수도 있습니다.

`UrlAgentCardResolver`는 `AutoCloseable`입니다.
자체 HTTP 클라이언트를 생성하며, `close()` 시 이를 종료합니다.
`baseHttpClient`로 고유한 클라이언트를 전달하면, 리졸버는 해당 클라이언트로부터 자체 클라이언트를 파생시키고, 플러그인을 유지하며, 전달한 클라이언트를 절대 닫지 않습니다.

<!--- INCLUDE
import ai.koog.a2a.client.ExplicitAgentCardResolver
import ai.koog.a2a.client.UrlAgentCardResolver
import ai.koog.a2a.model.AgentCard

-->
```kotlin
suspend fun resolveCards(knownCard: AgentCard) {
    // https://agent.example.com/.well-known/agent-card.json에서 카드 가져오기
    val wellKnownCard = UrlAgentCardResolver(baseUrl = "https://agent.example.com").use { it.resolve() }

    // 다른 경로에서 카드 가져오기
    val customPathCard = UrlAgentCardResolver(
        baseUrl = "https://agent.example.com",
        path = "/cards/recipes.json",
    ).use { it.resolve() }

    // 이미 가지고 있는 카드 사용하기
    val explicitCard = ExplicitAgentCardResolver(knownCard).resolve()

    println(listOf(wellKnownCard, customPathCard, explicitCard).map { it.name })
}
```
<!--- KNIT example-agent-to-agent-client-01.kt -->

## 인터페이스 선택 {id="select-an-interface"}

카드는 에이전트에 접근할 수 있는 경로를 `supportedInterfaces`에 나열합니다.
각 [`AgentInterface`](api:a2a-core::ai.koog.a2a.model.AgentInterface)는 URL, 프로토콜 바인딩, 프로토콜 버전 및 선택적으로 테넌트를 가집니다.

클라이언트는 이 목록에서 하나의 인터페이스를 선택합니다.
A2A 사양([섹션 8.3.2](https://a2a-protocol.org/v1.0.1/specification/#832-client-protocol-selection))에 따라 카드는 에이전트의 선호도 순으로 인터페이스를 나열하므로, 사용할 수 있는 첫 번째 인터페이스가 가장 적합한 인터페이스입니다.

바인딩에 해당하는 트랜스포트가 있고 프로토콜 버전이 1.x인 경우 해당 인터페이스를 사용할 수 있습니다.
두 가지 모두 확인해야 합니다. 카드에 `0.3` 인터페이스가 나열되어 있을 수도 있으며, 서버는 해당 인터페이스에 대한 모든 호출을 `-32009` 오류로 거부합니다.
SDK가 트랜스포트를 제공하는 바인딩은 `JSONRPC`가 유일합니다.

URL과 테넌트가 함께 유지되도록 선택한 인터페이스를 트랜스포트에 전달하세요.

## 트랜스포트 및 클라이언트 생성 {id="create-the-transport-and-the-client"}

[`HttpJsonRpcClientTransport`](api:a2a-transport-client-jsonrpc-http::ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport)는 인터페이스의 URL로 HTTP를 통해 JSON-RPC 요청을 전송합니다.
단항(Unary) 작업은 일반 HTTP POST 요청이며, 스트리밍 작업은 응답을 Server-Sent Events(SSE)로 읽습니다.
인터페이스가 프로토콜 버전 1.x의 JSON-RPC 인터페이스가 아닌 경우 트랜스포트는 `IllegalArgumentException`을 발생시킵니다.

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.client.UrlAgentCardResolver
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport
import ai.koog.a2a.validation.hasMajorVersion

-->
```kotlin
suspend fun connect(baseUrl: String): A2AClient {
    val card = UrlAgentCardResolver(baseUrl).use { it.resolve() }
    val agentInterface = card.supportedInterfaces.firstOrNull {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    } ?: error("The agent has no JSON-RPC interface of protocol version 1.x")

    return A2AClient(card, HttpJsonRpcClientTransport(agentInterface))
}
```
<!--- KNIT example-agent-to-agent-client-02.kt -->

클라이언트는 트랜스포트의 소유권을 가지므로, 클라이언트를 닫으면 트랜스포트도 함께 닫힙니다.
`A2AClient`는 `AutoCloseable`이므로 작업이 끝나면 `use { }`를 사용하거나 `close()`를 호출하세요.

트랜스포트와 그 뒷단의 HTTP 클라이언트는 다음 규칙을 따릅니다.

* `baseHttpClient`가 없으면 트랜스포트는 기본 엔진을 사용하여 자체 Ktor HTTP 클라이언트를 생성하고, 엔진을 포함하여 해당 클라이언트를 닫습니다.
  JVM에서는 Ktor 클라이언트 엔진이 클래스패스에 있어야 합니다.
* `baseHttpClient`가 전달되면 트랜스포트는 해당 클라이언트로부터 자체 클라이언트를 파생시키며 엔진, 프록시, 인증, 기본 요청, 로깅 및 타임아웃 설정을 유지합니다.
  트랜스포트를 닫아도 전달한 클라이언트나 해당 엔진은 절대 닫히지 않습니다. A2A 클라이언트가 종료된 후 직접 닫으세요.
* 트랜스포트는 항상 SSE 재연결을 비활성화하고, 2xx가 아닌 응답에 대해 실패를 발생시키며, 전달한 클라이언트의 `ContentNegotiation`을 무시하고 자체 JSON 구성으로 요청과 응답을 직렬화합니다.
* 클라이언트에 `HttpRequestRetry`가 설정되어 있는 경우 트랜스포트에도 적용되며, 멱등성(idempotent)이 없는 `SendMessage`를 재전송할 수 있습니다. 이를 염두에 두고 재시도를 구성하세요.

## 테넌트 및 프로토콜 버전 {id="tenant-and-protocol-version"}

트랜스포트는 A2A 사양이 클라이언트에 요구하는 대로 `AgentInterface`의 두 가지 항목을 모든 요청에 적용합니다.

* **테넌트(Tenant).** 요청에 `tenant`가 없거나 비어 있는 경우 트랜스포트는 이를 인터페이스의 `tenant`로 설정합니다.
  요청에 직접 설정한 테넌트가 우선 적용됩니다.
* **프로토콜 버전.** 트랜스포트는 인터페이스의 `protocolVersion`을 포함하여 `A2A-Version` 헤더를 전송합니다.
  서버는 지원되는 버전이 없는 요청을 거부합니다. 자세한 내용은 [HTTP 트랜스포트](../server/transport.md#json-rpc-transport)를 참조하세요.
  [호출 컨텍스트](#call-context)에 이미 `A2A-Version` 헤더가 있는 경우 트랜스포트는 이를 유지합니다.
  헤더 이름은 대소문자를 구분하지 않습니다.

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport

-->
```kotlin
suspend fun sendWithTenant(card: AgentCard, message: Message) {
    // 일반적으로 card.supportedInterfaces에서 이 인터페이스를 선택합니다
    val agentInterface = AgentInterface(
        url = "https://agent.example.com/a2a",
        protocolBinding = TransportProtocol.JSONRPC,
        protocolVersion = "1.0",
        tenant = "kitchen",
    )

    A2AClient(card, HttpJsonRpcClientTransport(agentInterface)).use { client ->
        // 테넌트 "kitchen" 및 "A2A-Version: 1.0" 헤더와 함께 전송됨
        client.sendMessage(SendMessageRequest(message))

        // 요청의 테넌트가 우선 적용됨: 테넌트 "bakery"와 함께 전송됨
        client.sendMessage(SendMessageRequest(message, tenant = "bakery"))
    }
}
```
<!--- KNIT example-agent-to-agent-client-03.kt -->

테넌트가 의미하는 바는 서버가 결정합니다. 자세한 내용은 [테넌트](../server/storage.md#tenants)를 참조하세요.

## 호출 컨텍스트 {id="call-context"}

클라이언트의 모든 작업은 마지막 인수로 선택적 파라미터인 [`ClientCallContext`](api:a2a-core::ai.koog.a2a.transport.ClientCallContext)를 받습니다.
이 컨텍스트는 두 부분으로 구성됩니다.

* `headers`는 트랜스포트가 요청에 추가하는 HTTP 헤더(예: `Authorization`)입니다.
* `state`는 `StateKey`를 키로 사용하는 사용자 정의 타입 값의 맵입니다.
  트랜스포트는 이를 전송하지 않습니다. 클라이언트 또는 트랜스포트 서브클래스의 코드에서 이를 읽어,
  예를 들어 호출을 수행하는 사용자의 자격 증명을 선택하는 등의 용도로 사용합니다.
  `getFromState` 또는 `getFromStateOrNull`을 사용하여 읽을 수 있습니다.

한 곳에서 모든 호출에 헤더를 추가하려면 `A2AClient`의 서브클래스에서 `prepareContext`를 오버라이드하세요.
모든 작업은 트랜스포트에 도달하기 전에 이 메서드를 통해 컨텍스트를 전달합니다.
트랜스포트는 그 이후에 테넌트와 `A2A-Version` 헤더를 추가하므로, 여기서는 해당 값들을 설정하지 않아도 됩니다.

### 확장 (Extensions) {id="extensions"}

클라이언트는 `A2A-Extensions` 헤더를 관리하지 않습니다.
확장을 활성화하려면 호출별로 또는 `prepareContext`에서 확장의 URI가 포함된 헤더를 컨텍스트에 추가하세요.
에이전트 카드가 확장을 필수로 표시한 경우, 서버는 이를 활성화하지 않은 호출을 `-32008` 오류로 거부합니다. 자세한 내용은 [확장](../server/transport.md#extensions)을 참조하세요.

다음 클라이언트는 호출 상태(call state)에서 사용자를 읽어와 모든 호출에 사용자 헤더와 확장을 추가합니다.

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.consts.A2AHeaders
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.transport.ClientCallContext
import ai.koog.a2a.transport.ClientTransport
import ai.koog.a2a.transport.StateKey
import io.ktor.http.HttpHeaders

-->
```kotlin
data class User(val id: String)

object StateKeys {
    val USER = StateKey<User>("user")
}

class UserA2AClient(card: AgentCard, transport: ClientTransport) : A2AClient(card, transport) {
    override fun prepareContext(ctx: ClientCallContext): ClientCallContext {
        val user = ctx.getFromStateOrNull(StateKeys.USER) ?: return ctx

        return ctx.copy(
            headers = ctx.headers + mapOf(
                "X-User-Id" to listOf(user.id),
                A2AHeaders.A2A_EXTENSIONS to listOf("https://example.com/extensions/units/v1"),
            )
        )
    }
}

suspend fun callAsUser(client: UserA2AClient, request: SendMessageRequest, token: String) {
    val ctx = ClientCallContext(
        headers = mapOf(HttpHeaders.Authorization to listOf("Bearer $token")),
        state = mapOf(StateKeys.USER to User("42")),
    )

    client.sendMessage(request, ctx)
}
```
<!--- KNIT example-agent-to-agent-client-04.kt -->

## 타임아웃 {id="timeouts"}

트랜스포트는 자체적으로 타임아웃을 설정하지 않으며, 엔진 및 `baseHttpClient`의 타임아웃이 적용됩니다.

* 스트림은 예를 들어 태스크가 입력을 기다리는 동안이나 에이전트가 첫 번째 이벤트를 보내기 전까지 오랫동안 유휴(idle) 상태를 유지할 수 있습니다.
  일부 엔진은 기본적으로 이러한 스트림을 중단합니다. OkHttp는 10초 동안 읽기가 없을 때, Apache5는 소켓 비활성 상태가 10초 지속될 때 연결을 끊습니다.
* 블로킹 `sendMessage`는 에이전트가 태스크를 처리하는 시간만큼 걸릴 수 있습니다.
  `returnImmediately`를 사용하거나 요청 타임아웃을 길게 설정하세요. 자세한 내용은 [호출 및 스트리밍](calls.md#send-a-message)을 참조하세요.

스트림에 대해서는 무제한 소켓 타임아웃을, 단항 호출에 대해서는 요청 타임아웃을 지정하여 HTTP 클라이언트에 `HttpTimeout`을 설치하세요.
Ktor는 SSE 요청에 요청 타임아웃을 적용하지 않으므로 단항 호출만 제한되며, 긴 `SendMessage`의 타임아웃은 직접 제어할 수 있습니다.

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport
import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.HttpTimeoutConfig

-->
```kotlin
suspend fun callWithTimeouts(card: AgentCard, agentInterface: AgentInterface) {
    HttpClient(CIO) {
        install(HttpTimeout) {
            socketTimeoutMillis = HttpTimeoutConfig.INFINITE_TIMEOUT_MS
            requestTimeoutMillis = 60_000
        }
    }.use { httpClient ->
        // A2A 클라이언트를 닫아도 httpClient는 닫히지 않으며, 이 블록에서 닫힙니다
        A2AClient(card, HttpJsonRpcClientTransport(agentInterface, httpClient)).use { client ->
            println(client.card.name)
        }
    }
}
```
<!--- KNIT example-agent-to-agent-client-05.kt -->

## 다음 단계 {id="whats-next"}

* [호출 및 스트리밍](calls.md)에서 메시지 전송, 결과 스트리밍 및 태스크 관리에 대해 알아보세요.
* [오류](../errors.md#how-the-client-reports-errors)에서 클라이언트가 오류를 수신하는 방식을 확인하세요.
* [A2A 및 Koog 연동](../a2a-koog-integration.md#call-a2a-agents-from-a-koog-agent)에서 Koog 에이전트로부터 A2A 에이전트를 호출하는 방법을 살펴보세요.
* 완전한 클라이언트 구현 예제는 [A2A 예제](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)를 참조하세요.