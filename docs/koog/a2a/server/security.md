---
status: beta
---

# 安全

--8<-- "versioning-snippets.md:beta"

`A2AServer` 本身不执行身份验证，也不执行授权。
在将 agent 暴露给不受信任的客户端之前，请添加以下内容：

1. HTTP 层的[身份验证](#authenticate-in-ktor)。
2. [调用上下文中的用户](#pass-the-user-to-the-server)，以便服务器、其存储以及你的 agent 可以读取该用户。
3. 在 `checkRequest` 中对每个操作进行[授权](#authorize-the-operations)。
4. [限定作用域的存储](#hide-the-data-of-other-users)，使用户无法查看彼此的数据。

agent card 的 `securitySchemes` 和 `securityRequirements` 字段仅向客户端描述身份验证方式，服务器本身不会强制执行它们。

## 在 Ktor 中进行身份验证 {id="authenticate-in-ktor"}

在 HTTP 层对请求进行身份验证，以便在 A2A 运行之前，没有有效凭据的请求会被响应 HTTP 401 以及 `WWW-Authenticate` 质询。
将传输路由包裹在 Ktor Authentication 插件 (`io.ktor:ktor-server-auth`) 的 `authenticate { }` 代码块中。

请将 agent card 路由保留在该代码块之外，以便客户端可以获知如何进行身份验证。
如果该 card 绝不能公开，也可以包裹其路由：正因如此，它在 `Cache-Control` 中未设置 `public`。

## 将用户传递给服务器 {id="pass-the-user-to-the-server"}

路由可以通过其 `customizeCallContext` lambda 表达式将来自 HTTP 调用的数据放入调用上下文中，参见[调用上下文](transport.md#call-context)。
以下示例对 Bearer 令牌进行身份验证并继续传递用户：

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
// 已验证用户的数据，以及在调用上下文中传递该数据的键
data class AuthenticatedUser(val id: String, val permissions: Set<String>)

val UserKey = StateKey<AuthenticatedUser>("authenticated_user")

// Ktor 身份验证提供程序生成的主体 (principal)
data class UserPrincipal(val user: AuthenticatedUser)

fun Application.a2aModule(transport: JsonRpcServerTransport) {
    install(SSE)
    install(Authentication) {
        bearer("auth-bearer") {
            authenticate { credential ->
                // 在你的用户存储中查找令牌
                userForToken(credential.token)?.let { UserPrincipal(it) }
            }
        }
    }

    routing {
        authenticate("auth-bearer") {
            a2aJsonRpcTransportRoute("/a2a", transport) { ctx ->
                // 继续传递已验证的用户
                val principal = principal<UserPrincipal>()
                if (principal == null) ctx else ctx.copy(state = ctx.state + (UserKey to principal.user))
            }
        }
    }
}
```
<!--- KNIT example-agent-to-agent-security-01.kt -->

Ktor 默认的 401 响应正文为空。
若要发送正文（例如 JSON 格式的错误），请使用支持可自定义质询的身份验证提供程序，例如 `jwt { challenge { ... } }`，或者针对 401 使用 `StatusPages` 处理程序。

## 授权操作 {id="authorize-the-operations"}

在 `A2AServer` 中重写 `checkRequest` 即可在一个位置授权所有操作。
它会在每个操作验证其请求并执行任何具体行为之前针对所有操作运行，包括流式传输、订阅、取消、列出和推送通知等操作。
它在停机检查以及传输的版本检查之后被调用。

`checkRequest` 仅接收方法和调用上下文，而不接收请求。
若要仅授权部分操作，或者根据请求的内容做出判断，请改为重写[协议方法](index.md#protocol-methods)（例如 `onCancelTask`），并在其中调用 `super`。

* 调用 `super.checkRequest` 以保留对所需扩展程序的检查。
* 当不存在用户时（例如路由未包裹在 `authenticate` 中），抛出 `A2AUnauthenticatedException`。
* 当用户无权调用该方法时，抛出 `A2APermissionDeniedException`。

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
        super.checkRequest(method, ctx) // 保留对所需扩展程序的检查

        val user = ctx.getFromStateOrNull(UserKey)
            ?: throw A2AUnauthenticatedException("Authentication required")
        if (method.value !in user.permissions) {
            throw A2APermissionDeniedException("Insufficient permissions for ${method.value}")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-security-02.kt -->

这也会限制[扩展 agent card](index.md#extended-agent-card)：默认情况下，所有能够调用服务器的人都可以获取它，因此请仅向允许读取它的用户开放 `GetExtendedAgentCard` 权限。

### 身份验证错误 {id="authentication-errors"}

A2A 规范未定义针对身份验证和授权的错误，因此 SDK 使用 a2a-go SDK 的代码。
与所有其他 A2A 错误一样，这些错误会以 HTTP 状态 200 的 JSON-RPC 错误形式发送。
有关代码的完整列表，请参阅[错误](../errors.md)。

| 异常                           | 代码     | 触发时机                                |
|--------------------------------|----------|-----------------------------------------|
| `A2AUnauthenticatedException`  | `-31401` | 凭据缺失或无效。                         |
| `A2APermissionDeniedException` | `-31403` | 用户无权调用该操作。                    |

若要改为以 HTTP 401 和质询进行响应，请按上文所述在 HTTP 层进行身份验证。

## 隐藏其他用户的数据 {id="hide-the-data-of-other-users"}

请勿对其他用户的任务或推送通知配置使用上述错误：规范禁止暴露资源的存在性。
请根据调用上下文状态中的用户限定 [`TaskStorage`](storage.md#scope-the-data) 的作用域，以便将其他用户的任务报告为未找到。

## 在 agent 中读取用户 {id="read-the-user-in-the-agent"}

agent 可以从 `RequestContext.callContext` 中读取你通过调用上下文传递的用户：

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
        // 从上下文中检索已验证的用户
        val user = context.callContext.getFromState(UserKey)

        // 使用用户信息实现 agent 的个性化行为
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