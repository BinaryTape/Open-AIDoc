---
status: beta
---

# 安全性

--8<-- "versioning-snippets.md:beta"

`A2AServer` 本身不進行任何身份驗證與授權。
在將 Agent 公開給不受信任的用戶端之前，請加入以下內容：

1. HTTP 層中的[身份驗證](#authenticate-in-ktor)。
2. [呼叫上下文中的使用者](#pass-the-user-to-the-server)，以便伺服器、其存儲和你的 Agent 可以讀取它。
3. 在 `checkRequest` 中對每個操作進行[授權](#authorize-the-operations)。
4. [限定作用域的存儲](#hide-the-data-of-other-users)，使使用者無法看到彼此的資料。

Agent 卡片的 `securitySchemes` 與 `securityRequirements` 欄位僅向用戶端描述身份驗證方式，伺服器本身不會強制執行它們。

## 在 Ktor 中進行身份驗證 {id="authenticate-in-ktor"}

在 HTTP 層驗證請求，以便在 A2A 執行之前，針對沒有有效憑據的請求回傳 HTTP 401 以及 `WWW-Authenticate` 質詢 (challenge)。
將傳輸路由包裝在 Ktor Authentication 外掛程式 (`io.ktor:ktor-server-auth`) 的 `authenticate { }` 區塊中。

將 Agent 卡片路由保持在該區塊之外，以便用戶端能夠發現如何進行身份驗證。
如果卡片不得公開，也請將其路由包裝起來：出於此原因，它未在 `Cache-Control` 中設定 `public`。

## 將使用者傳遞給伺服器 {id="pass-the-user-to-the-server"}

路由可以透過其 `customizeCallContext` Lambda 將來自 HTTP 呼叫的資料放入呼叫上下文中，請參閱[呼叫上下文](transport.md#call-context)。
以下範例驗證 Bearer 權杖並將使用者傳遞下去：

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
// 已驗證使用者的資料，以及在呼叫上下文中傳遞該資料的鍵
data class AuthenticatedUser(val id: String, val permissions: Set<String>)

val UserKey = StateKey<AuthenticatedUser>("authenticated_user")

// Ktor 身份驗證提供者所產生的主體 (Principal)
data class UserPrincipal(val user: AuthenticatedUser)

fun Application.a2aModule(transport: JsonRpcServerTransport) {
    install(SSE)
    install(Authentication) {
        bearer("auth-bearer") {
            authenticate { credential ->
                // 在你的使用者存放區中查詢權杖
                userForToken(credential.token)?.let { UserPrincipal(it) }
            }
        }
    }

    routing {
        authenticate("auth-bearer") {
            a2aJsonRpcTransportRoute("/a2a", transport) { ctx ->
                // 傳遞已驗證的使用者
                val principal = principal<UserPrincipal>()
                if (principal == null) ctx else ctx.copy(state = ctx.state + (UserKey to principal.user))
            }
        }
    }
}
```
<!--- KNIT example-agent-to-agent-security-01.kt -->

Ktor 預設的 401 回應主體為空。
若要傳送主體內容（例如 JSON 錯誤），請使用具有可自訂質詢的身份驗證提供者，例如 `jwt { challenge { ... } }`，或是針對 401 的 `StatusPages` 處理常式。

## 授權操作 {id="authorize-the-operations"}

在 `A2AServer` 中覆寫 `checkRequest`，以便在同一個地方對每個操作進行授權。
它會在操作驗證其請求並執行任何操作之前，針對每個操作執行（包括串流、訂閱、取消、列出以及推播通知操作）。
它會在關閉檢查以及傳輸版本檢查之後被呼叫。

`checkRequest` 僅接收方法與呼叫上下文，不接收請求。
若只要授權部分操作，或根據請求的內容來做決定，請改為覆寫[通訊協定方法](index.md#protocol-methods)（例如 `onCancelTask`），並在其中呼叫 `super`。

* 呼叫 `super.checkRequest` 以保留對必要擴充套件的檢查。
* 當沒有使用者時拋出 `A2AUnauthenticatedException`，例如當路由未被包裝在 `authenticate` 中時。
* 當使用者不允許呼叫該方法時拋出 `A2APermissionDeniedException`。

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
        super.checkRequest(method, ctx) // 保留必要擴充套件的檢查

        val user = ctx.getFromStateOrNull(UserKey)
            ?: throw A2AUnauthenticatedException("Authentication required")
        if (method.value !in user.permissions) {
            throw A2APermissionDeniedException("Insufficient permissions for ${method.value}")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-security-02.kt -->

這也會限制[擴充 Agent 卡片](index.md#extended-agent-card)：預設情況下，任何可以呼叫伺服器的人都可以取得它，因此請僅允許可以讀取它的使用者呼叫 `GetExtendedAgentCard`。

### 身份驗證錯誤 {id="authentication-errors"}

A2A 規範未針對身份驗證與授權定義錯誤，因此 SDK 使用了 a2a-go SDK 的代碼。
就像所有其他 A2A 錯誤一樣，這些錯誤會作為 HTTP 狀態 200 的 JSON-RPC 錯誤傳送。
如需代碼的完整清單，請參閱[錯誤](../errors.md)。

| 例外狀況 | 代碼 | 發生時機 |
|--------------------------------|----------|-----------------------------------------|
| `A2AUnauthenticatedException`  | `-31401` | 缺少憑據或憑據無效。 |
| `A2APermissionDeniedException` | `-31403` | 使用者不允許呼叫該操作。 |

若要改為回傳 HTTP 401 與質詢，請按照上述說明在 HTTP 層進行身份驗證。

## 隱藏其他使用者的資料 {id="hide-the-data-of-other-users"}

請勿對其他使用者的任務或推播通知設定使用上述錯誤：規範禁止洩漏資源是否存在。
請根據呼叫上下文狀態中的使用者來限定 [`TaskStorage`](storage.md#scope-the-data) 的作用域，以便將其他使用者的任務報告為未找到。

## 在 Agent 中讀取使用者 {id="read-the-user-in-the-agent"}

Agent 會從 `RequestContext.callContext` 讀取你透過呼叫上下文傳遞的使用者：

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
        // 從上下文中檢索已驗證的使用者
        val user = context.callContext.getFromState(UserKey)

        // 將使用者資訊用於 Agent 的個人化行為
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