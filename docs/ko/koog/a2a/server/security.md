---
status: beta
---

# 보안

--8<-- "versioning-snippets.md:beta"

`A2AServer` 자체는 어떠한 인증이나 인가도 수행하지 않습니다.
신뢰할 수 없는 클라이언트에 에이전트를 노출하기 전에 다음 사항들을 추가하세요:

1. HTTP 계층에서의 [인증(Authentication)](#authenticate-in-ktor).
2. 서버, 스토리지 및 에이전트가 사용자를 읽을 수 있도록 하는 [호출 컨텍스트(Call context) 내 사용자 전달](#pass-the-user-to-the-server).
3. `checkRequest`에서 모든 작업에 대한 [인가(Authorization)](#authorize-the-operations).
4. 사용자가 서로의 데이터를 볼 수 없도록 하는 [범위가 지정된 스토리지(Scoped storages)](#hide-the-data-of-other-users).

에이전트 카드의 `securitySchemes` 및 `securityRequirements` 필드는 클라이언트에 대한 인증 방식을 설명할 뿐이며, 서버가 이를 강제하지는 않습니다.

## Ktor에서 인증하기 {id="authenticate-in-ktor"}

A2A가 실행되기 전에 유효한 자격 증명이 없는 요청에 대해 HTTP 401 및 `WWW-Authenticate` 챌린지로 응답하도록 HTTP 계층에서 요청을 인증하세요.
Ktor Authentication 플러그인(`io.ktor:ktor-server-auth`)의 `authenticate { }` 블록으로 트랜스포트 라우트(transport route)를 감싸면 됩니다.

클라이언트가 인증 방법을 확인할 수 있도록 에이전트 카드 라우트는 블록 외부에 두세요.
에이전트 카드를 공개해서는 안 되는 경우에는 해당 라우트도 블록으로 감싸세요. 이러한 이유로 에이전트 카드는 `Cache-Control`에 `public`을 설정하지 않습니다.

## 서버로 사용자 전달하기 {id="pass-the-user-to-the-server"}

라우트는 `customizeCallContext` 람다를 사용하여 HTTP 호출의 데이터를 호출 컨텍스트에 넣을 수 있습니다. 자세한 내용은 [호출 컨텍스트](transport.md#call-context)를 참조하세요.
다음 예제는 베어러 토큰(bearer token)을 인증하고 사용자를 전달합니다:

<!--- INCLUDE
import ai.koog.a2a.exceptions.A2APermissionDeniedException
import ai.koog.a2a.exceptions.A2AUnauthenticatedException
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.tasks.TaskStorage
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.transport.A2AMethod
import ai.koog.a2a.transport.ServerCallContext
import ai.koog.a2a.transport.StateKey
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.Application
import io.ktor.server.application.install
import io.ktor.server.auth.Authentication
import io.ktor.server.auth.authenticate
import io.ktor.server.auth.bearer
import io.ktor.server.auth.principal
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

fun userForToken(token: String): AuthenticatedUser? =
    if (token.isNotEmpty()) AuthenticatedUser(id = token, permissions = setOf("SendMessage", "GetTask")) else null

-->
```kotlin
// The data of the authenticated user, and the key that passes it through the call context
data class AuthenticatedUser(val id: String, val permissions: Set<String>)

val UserKey = StateKey<AuthenticatedUser>("authenticated_user")

// The principal that the Ktor authentication provider produces
data class UserPrincipal(val user: AuthenticatedUser)

fun Application.a2aModule(transport: JsonRpcServerTransport) {
    install(SSE)
    install(Authentication) {
        bearer("auth-bearer") {
            authenticate { credential ->
                // Look the token up in your user store
                userForToken(credential.token)?.let { UserPrincipal(it) }
            }
        }
    }

    routing {
        authenticate("auth-bearer") {
            a2aJsonRpcTransportRoute("/a2a", transport) { ctx ->
                // Pass the authenticated user on
                val principal = principal<UserPrincipal>()
                if (principal == null) ctx else ctx.copy(state = ctx.state + (UserKey to principal.user))
            }
        }
    }
}
```
<!--- KNIT example-agent-to-agent-security-01.kt -->

Ktor의 기본 401 응답은 본문(body)이 비어 있습니다.
JSON 오류와 같은 본문을 전송하려면 `jwt { challenge { ... } }`와 같이 사용자 지정 가능한 챌린지가 포함된 인증 제공자를 사용하거나 401에 대한 `StatusPages` 핸들러를 사용하세요.

## 작업 인가하기 {id="authorize-the-operations"}

한 곳에서 모든 작업을 인가하려면 `A2AServer`의 `checkRequest`를 오버라이드하세요.
이는 스트리밍, 구독, 취소, 목록 조회 및 푸시 알림 작업을 포함한 모든 작업에 대해, 작업이 요청의 유효성을 검사하고 어떤 동작을 수행하기 전에 실행됩니다.
서버 종료 확인 후, 그리고 트랜스포트의 버전 확인 후에 호출됩니다.

`checkRequest`는 요청 내용 자체가 아닌 메서드와 호출 컨텍스트만 수신합니다.
일부 작업만 인가하거나 요청 내용에 따라 결정을 내리려면 `onCancelTask`와 같은 [프로토콜 메서드](index.md#protocol-methods)를 대신 오버라이드하고 내부에서 `super`를 호출하세요.

* 필수 확장 기능(required extensions) 검사를 유지하려면 `super.checkRequest`를 호출하세요.
* 라우트가 `authenticate`로 감싸져 있지 않은 경우와 같이 사용자가 없는 경우 `A2AUnauthenticatedException`을 던지세요.
* 사용자가 해당 메서드를 호출할 권한이 없는 경우 `A2APermissionDeniedException`을 던지세요.

<!--- INCLUDE
import ai.koog.a2a.exceptions.A2APermissionDeniedException
import ai.koog.a2a.exceptions.A2AUnauthenticatedException
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.tasks.TaskStorage
import ai.koog.a2a.transport.A2AMethod
import ai.koog.a2a.transport.ServerCallContext
import ai.koog.a2a.transport.StateKey

data class AuthenticatedUser(val id: String, val permissions: Set<String>)

val UserKey = StateKey<AuthenticatedUser>("authenticated_user")
-->
```kotlin
class AuthorizedA2AServer(
    agentExecutor: AgentExecutor,
    agentCard: AgentCard,
    taskStorage: TaskStorage,
) : A2AServer(agentExecutor = agentExecutor, agentCard = agentCard, taskStorage = taskStorage) {
    override suspend fun checkRequest(method: A2AMethod, ctx: ServerCallContext) {
        super.checkRequest(method, ctx) // Keeps the required extensions check

        val user = ctx.getFromStateOrNull(UserKey)
            ?: throw A2AUnauthenticatedException("Authentication required")
        if (method.value !in user.permissions) {
            throw A2APermissionDeniedException("Insufficient permissions for ${method.value}")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-security-02.kt -->

이는 [확장 에이전트 카드(extended agent card)](index.md#extended-agent-card)도 제한합니다. 기본적으로 서버를 호출할 수 있는 모든 사용자가 이를 가져올 수 있으므로, 읽기 권한이 있는 사용자에게만 `GetExtendedAgentCard`를 허용하세요.

### 인증 오류 {id="authentication-errors"}

A2A 사양에는 인증 및 인가에 대한 오류가 정의되어 있지 않으므로, 이 SDK는 a2a-go SDK의 코드를 사용합니다.
다른 모든 A2A 오류와 마찬가지로 이러한 오류는 HTTP 상태 코드 200과 함께 JSON-RPC 오류로 전송됩니다.
전체 코드 목록은 [오류](../errors.md)를 참조하세요.

| 예외 | 코드 | 발생 조건 |
|--------------------------------|----------|-----------------------------------------|
| `A2AUnauthenticatedException`  | `-31401` | 자격 증명이 누락되었거나 유효하지 않은 경우. |
| `A2APermissionDeniedException` | `-31403` | 사용자가 해당 작업을 호출할 권한이 없는 경우. |

HTTP 401 및 챌린지로 대신 응답하려면 위에서 설명한 대로 HTTP 계층에서 인증하세요.

## 다른 사용자의 데이터 숨기기 {id="hide-the-data-of-other-users"}

다른 사용자의 작업(task)이나 푸시 알림 설정에 대해 위의 오류들을 사용하지 마세요.
사양상 리소스가 존재한다는 사실 자체를 드러내는 것이 금지되어 있습니다.
다른 사용자의 작업이 "찾을 수 없음(not found)"으로 보고되도록 호출 컨텍스트 상태의 사용자를 기준으로 [`TaskStorage`](storage.md#scope-the-data)의 범위를 지정하세요.

## 에이전트에서 사용자 읽기 {id="read-the-user-in-the-agent"}

에이전트는 `RequestContext.callContext`를 통해 호출 컨텍스트로 전달한 사용자를 읽을 수 있습니다:

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.transport.StateKey

data class AuthenticatedUser(val id: String, val permissions: Set<String>)

val UserKey = StateKey<AuthenticatedUser>("authenticated_user")
-->
```kotlin
class PersonalAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // Retrieve the authenticated user from the context
        val user = context.callContext.getFromState(UserKey)

        // Use the user information for the personalized behavior of the agent
        eventProcessor.sendMessage(
            eventProcessor.agentMessage(
                parts = listOf(TextPart("Hello ${user.id}, how can I help you today?")),
                taskId = null,
            )
        )
    }
}
```
<!--- KNIT example-agent-to-agent-security-03.kt -->