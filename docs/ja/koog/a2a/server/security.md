---
status: beta
---

# セキュリティ

--8<-- "versioning-snippets.md:beta"

`A2AServer` 自体は認証（Authentication）も認可（Authorization）も行いません。
信頼できないクライアントにエージェントを公開する前に、以下を追加してください:

1. HTTPレイヤーでの[認証](#authenticate-in-ktor)。
2. サーバー、ストレージ、およびエージェントがユーザー情報を読み取れるようにするための[呼び出しコンテキスト内のユーザー](#pass-the-user-to-the-server)。
3. `checkRequest` でのすべての操作の[認可](#authorize-the-operations)。
4. ユーザー同士がお互いのデータを閲覧できないようにするための[スコープ付きストレージ](#hide-the-data-of-other-users)。

エージェントカードの `securitySchemes` および `securityRequirements` フィールドは、クライアントに対して認証方法を説明しているだけであり、サーバー側でこれらを強制することはありません。

## Ktorでの認証 {id="authenticate-in-ktor"}

有効な認証情報のないリクエストに対して、A2Aが実行される前にHTTP 401および `WWW-Authenticate` チャレンジで応答されるよう、HTTPレイヤーでリクエストを認証します。
トランスポートルートをKtor Authenticationプラグイン（`io.ktor:ktor-server-auth`）の `authenticate { }` ブロックでラップします。

クライアントが認証方法を検出できるように、エージェントカードのルートはこのブロックの外に保持してください。
エージェントカードをパブリックに公開してはならない場合は、そのルートも同様にラップしてください。この理由から、このルートは `Cache-Control` に `public` を設定しません。

## サーバーへのユーザー情報の受け渡し {id="pass-the-user-to-the-server"}

ルートは、`customizeCallContext` ラムダを使用してHTTP呼び出しのデータを呼び出しコンテキストに格納できます。[呼び出しコンテキスト](transport.md#call-context)を参照してください。
以下の例では、Bearerトークンを認証し、ユーザー情報を後続に渡します:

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
// 認証されたユーザーのデータ、およびそれを呼び出しコンテキスト経由で渡すためのキー
data class AuthenticatedUser(val id: String, val permissions: Set<String>)

val UserKey = StateKey<AuthenticatedUser>("authenticated_user")

// Ktor認証プロバイダーが生成するプリンシパル
data class UserPrincipal(val user: AuthenticatedUser)

fun Application.a2aModule(transport: JsonRpcServerTransport) {
    install(SSE)
    install(Authentication) {
        bearer("auth-bearer") {
            authenticate { credential ->
                // ユーザーストアでトークンを検索
                userForToken(credential.token)?.let { UserPrincipal(it) }
            }
        }
    }

    routing {
        authenticate("auth-bearer") {
            a2aJsonRpcTransportRoute("/a2a", transport) { ctx ->
                // 認証されたユーザーを後続に渡す
                val principal = principal<UserPrincipal>()
                if (principal == null) ctx else ctx.copy(state = ctx.state + (UserKey to principal.user))
            }
        }
    }
}
```
<!--- KNIT example-agent-to-agent-security-01.kt -->

Ktorのデフォルトの401レスポンスにはボディがありません。
JSONエラーなどのボディを送信するには、カスタマイズ可能なチャレンジを持つ認証プロバイダー（例: `jwt { challenge { ... } }`）を使用するか、401に対する `StatusPages` ハンドラーを使用してください。

## 操作の認可 {id="authorize-the-operations"}

`A2AServer` の `checkRequest` をオーバーライドして、すべての操作を一箇所で認可します。
これは、操作がリクエストを検証して何らかの処理を行う前に、ストリーミング、購読、キャンセル、一覧取得、およびプッシュ通知の各操作を含むすべての操作に対して実行されます。
シャットダウンのチェック後、およびトランスポートのバージョンチェック後に呼び出されます。

`checkRequest` はメソッドと呼び出しコンテキストのみを受け取り、リクエスト自体は受け取りません。
一部の操作のみを認可したい場合や、リクエストの内容に基づいて判断したい場合は、代わりに `onCancelTask` などの[プロトコルメソッド](index.md#protocol-methods)をオーバーライドし、その中で `super` を呼び出してください。

* 必須拡張機能のチェックを維持するために、`super.checkRequest` を呼び出します。
* ルートが `authenticate` でラップされていない場合など、ユーザーが存在しない場合は `A2AUnauthenticatedException` をスローします。
* ユーザーにメソッドの呼び出し権限がない場合は `A2APermissionDeniedException` をスローします。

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
        super.checkRequest(method, ctx) // 必須拡張機能のチェックを維持

        val user = ctx.getFromStateOrNull(UserKey)
            ?: throw A2AUnauthenticatedException("Authentication required")
        if (method.value !in user.permissions) {
            throw A2APermissionDeniedException("Insufficient permissions for ${method.value}")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-security-02.kt -->

これにより、[拡張エージェントカード](index.md#extended-agent-card)へのアクセスも制限されます。デフォルトではサーバーを呼び出せるすべてのユーザーがこれを取得できるため、読み取りを許可されたユーザーにのみ `GetExtendedAgentCard` を許可してください。

### 認証エラー {id="authentication-errors"}

A2A仕様では認証および認可のエラーが定義されていないため、SDKは a2a-go SDK のコードを使用しています。
他のすべてのA2Aエラーと同様に、これらのエラーはHTTPステータス200のJSON-RPCエラーとして送信されます。
コードの完全なリストについては、[エラー](../errors.md)を参照してください。

| 例外                           | コード   | 発生条件                                |
|--------------------------------|----------|-----------------------------------------|
| `A2AUnauthenticatedException`  | `-31401` | 認証情報が存在しないか、無効です。       |
| `A2APermissionDeniedException` | `-31403` | ユーザーに操作を呼び出す権限がありません。 |

代わりにHTTP 401とチャレンジで応答したい場合は、上記のようにHTTPレイヤーで認証を行ってください。

## 他のユーザーのデータを隠蔽する {id="hide-the-data-of-other-users"}

他のユーザーのタスクやプッシュ通知設定に対して上記のエラーを使用しないでください。仕様ではリソースが存在すること自体を明かすことが禁止されています。
呼び出しコンテキストの状態にあるユーザー情報に基づいて [`TaskStorage`](storage.md#scope-the-data) のスコープを分離し、他のユーザーのタスクが見つからない（Not Found）として報告されるようにしてください。

## エージェント内でユーザー情報を読み取る {id="read-the-user-in-the-agent"}

エージェントは、呼び出しコンテキスト経由で渡されたユーザー情報を `RequestContext.callContext` から読み取ります:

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
        // コンテキストから認証されたユーザーを取得
        val user = context.callContext.getFromState(UserKey)

        // ユーザー情報を使用してエージェントのパーソナライズされた動作を実現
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