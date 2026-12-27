---
status: beta
---

# HTTP トランスポート

--8<-- "versioning-snippets.md:beta"

[`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) は HTTP について何も関知しません。
トランスポートがそれをネットワークに接続します。
Koog は HTTP 経由の JSON-RPC トランスポートを提供しており、これは以下の 2 つの部分で構成されています。

* [`JsonRpcServerTransport`](api:a2a-transport-core-jsonrpc::ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport)
  は JSON-RPC リクエストを解析し、それをサーバーに渡し、結果やエラーを JSON-RPC レスポンスに変換します。
  特定の HTTP フレームワークに依存しないため、任意のサーバーフレームワークで使用できます。
  詳細は [他のサーバーフレームワークを使用する](#use-another-server-framework) を参照してください。
* `a2a-transport-server-jsonrpc-http` モジュールが提供する Ktor ルートの `a2aJsonRpcTransportRoute` および `a2aAgentCardRoute` は、
  トランスポートとエージェントカードを Ktor アプリケーションにマウントします。

依存関係については、[A2A サーバー](index.md#dependencies) を参照してください。

## JSON-RPC トランスポート {id="json-rpc-transport"}

サーバーからトランスポートを作成します。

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

トランスポートは、サーバーに渡す前にすべてのリクエストをチェックします。

* **リクエストエンベロープ（Request envelope）：** リクエストは、`"jsonrpc": "2.0"`、文字列の `method`、
  および文字列または整数の `id` を持つ JSON オブジェクトである必要があります。有効な JSON ではない本文はパースエラー（`-32700`）となり、
  その他の不正な形式のリクエストは無効なリクエストエラー（Invalid Request error: `-32600`）となります。
  すべての A2A オペレーションは結果を返すため、`id` のないリクエストおよびバッチ処理はサポートされていません。
* **プロトコルバージョン：** クライアントは、対応している A2A バージョンを `A2A-Version` ヘッダーで指定します。
  読み取られるのはヘッダーのみです。JSON-RPC バインディングでは、サービスパラメータを HTTP ヘッダーとして送信することが要求されるため
  （[セクション 9.2](https://a2a-protocol.org/v1.0.1/specification/#92-service-parameter-transmission)）、
  `A2A-Version` クエリパラメータは無視されます。
  トランスポートは `supportedVersions` に含まれるバージョンのみを受け入れ、デフォルトでは `1.0` です。
  バージョンはメジャー番号とマイナー番号で比較されます。
  ヘッダーのないリクエストは、仕様で要求されているとおりバージョン `0.3` のリクエストとして扱われるため、
  `-32009` の「version not supported」エラーになります。[エラー](../errors.md) を参照してください。
  このチェックはメソッド名が解決される前に実行されるため、`message/send` などの 0.3 のメソッド名を持つ 0.3 のリクエストも、
  「method not found」ではなく `-32009` エラーになります。前の項目で説明した不正な形式のリクエストは、
  バージョンに関係なく `-32700` または `-32600` になります。
  [0.3 からの移行](../migration-from-v0_3.md#wire-compatibility) を参照してください。

詳細については、[`JsonRpcServerTransport`](api:a2a-transport-core-jsonrpc::ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport)
の API リファレンスを参照してください。

!!! note

    `supportedVersions` に `0.3` を追加すると、ヘッダーのないリクエストもバージョンチェックを通過できるようになりますが、
    SDK が 0.3 プロトコルを解釈できるようになるわけではありません。

## 他のサーバーフレームワークを使用する {id="use-another-server-framework"}

`JsonRpcServerTransport` は `a2a-transport-core-jsonrpc` モジュールに含まれており、特定の HTTP フレームワークには依存しません。
Spring、Quarkus、Micronaut など、Ktor 以外のフレームワークでエージェントを提供するには、
そのモジュールに依存関係を設定し、各リクエストをトランスポートに渡すエンドポイントを記述します。

```kotlin
dependencies {
    implementation("ai.koog:a2a-server:$koogVersion")
    implementation("ai.koog:a2a-transport-core-jsonrpc:$koogVersion")
    // お使いのサーバーフレームワーク
}
```

<!--- CLEAR -->

トランスポートの `handleRequest` 関数がエントリポイントです。
これはすでに [トランスポートが行う処理](#json-rpc-transport) のすべてを実行します。リクエストの解析と検証、
プロトコルバージョンの確認、メソッドの解決、サーバーの呼び出し、そしてエラーの JSON-RPC エラーレスポンスへの変換を行います。
エンドポイント側で行う必要があるのは、HTTP 関連の処理のみです。

* **リクエスト：** `POST` リクエストの生（raw）の本文を読み取り、`requestRaw` として渡します。
  リクエストヘッダーは大文字と小文字を区別しない名前で `ServerCallContext` に渡します。
  `withCaseInsensitiveNames` を参照してください。
  コンテキストは `A2A-Version` および `A2A-Extensions` ヘッダーを自動で読み取るため、すべてのヘッダーをそのまま渡してください。
  認証されたユーザーなど、独自のデータをコンテキストに追加するには、`customizeCallContext` を渡します。
  [コールコンテキスト](#call-context) を参照してください。
* **単一レスポンス：** `respond` は、結果またはエラーのいずれかである JSON-RPC レスポンスを受け取ります。
  これを `application/json` として送信します。JSON-RPC のエラーはレスポンス本文の一部であるため、
  Ktor ルートは常に `200` ステータスコードを使用します。
* **ストリーム：** `respondStreaming` は、SendStreamingMessage および SubscribeToTask に対する JSON-RPC レスポンスの `Flow` を受け取ります。
  各レスポンスを `text/event-stream` コンテンツタイプの 1 つの Server-Sent Event として送信します。
  `handleRequest` はストリームが終了した後にのみ戻るため、ラムダ内または並行して実行されるコルーチン内で flow を collect します。
  クライアントが切断された場合は collection をキャンセルし、タスクはストリームなしで継続します。

次の例は、Spring WebFlux コントローラーの実装です。
JSON レスポンスとストリームを選択できるように、レスポンスを直接書き込みます。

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

                // レスポンスごとにフラッシュされる 1 つの SSE イベント。ストリームが終了するかクライアントが切断されたときに呼び出しが戻る
                val events = jsonRpcResponses.map { Mono.just(bytes("data: ${A2AJson.encodeToString(it)}\n\n")) }
                response.writeAndFlushWith(events.asFlux()).awaitSingleOrNull()
            },
        )
    }
}
```
<!--- KNIT example-agent-to-agent-transport-02.kt -->

コントローラーの他の依存関係と同様に、`JsonRpcServerTransport` を Bean として提供します。
`suspend` ハンドラーにはクラスパス上に `kotlinx-coroutines-reactor` と `kotlin-reflect` が必要ですが、
Kotlin を使用する Spring Boot WebFlux アプリケーションには通常これらが含まれています。

Ktor ルートは上記の例以上の処理を行います。必要に応じて以下の処理を再現してください。

* **エージェントカード：** トランスポートはエージェントカードを配信しません。
  クライアントがエージェントを検出できるように、`GET` パス（理想的には `/.well-known/agent-card.json`）でカードを JSON として配信します。
  `a2aAgentCardRoute` は `ETag`、`Cache-Control`、および `Last-Modified` ヘッダーを追加し、
  条件付きリクエストに対して `304 Not Modified` で応答します。[エージェントカードルート](#agent-card-route) を参照してください。
* **SSE ヘッダー：** ストリームの場合、Ktor ルートは `Cache-Control: no-store`、`Connection: keep-alive`、
  および `X-Accel-Buffering: no` も設定します。これにより、nginx などのリバースプロキシによるイベントのバッファリングを防ぎます。
* **ハートビート：** Ktor ルートは `heartbeatPeriod` ごとに SSE コメント行（`: heartbeat`）を書き込むことができ、
  クライアントが切断されたストリームが解放されるようにします。[SSE ハートビート](#sse-heartbeat) を参照してください。
  これがない場合、ストリームはタスクが終了するか書き込みが失敗したときにのみ解放されます。

## Ktor でトランスポートをマウントする {id="mount-the-transport-in-ktor"}

`a2aJsonRpcTransportRoute` は、Ktor アプリケーションの特定のパスにトランスポートをマウントします。
このルートは、その単一のパスですべての A2A オペレーションを処理します。
通常のオペレーションには JSON レスポンスが返され、ストリーミングオペレーション
（SendStreamingMessage および SubscribeToTask）には各イベントが JSON-RPC レスポンスである Server-Sent Events のストリームが返されます。
[レスポンスとストリーミング](streaming.md) を参照してください。
ストリームが開始される前に発生したエラーは、通常の JSON レスポンスとして返されます。

このルートには、以下の要件とパラメータがあります。

* アプリケーションに `SSE` プラグインがインストールされている必要があります。そうでない場合、ルートのマウントは失敗します。
* このルートは `ContentNegotiation` をインストールしないため、それをインストールしているアプリケーションにもマウントできます。
* `heartbeatPeriod` はストリーム上のハートビートを有効にします。[SSE ハートビート](#sse-heartbeat) を参照してください。
* `customizeCallContext` は各呼び出しのコンテキストを拡張します。[コールコンテキスト](#call-context) を参照してください。

このルートはエージェントカードを配信しません。エージェントカードの配信には [`a2aAgentCardRoute`](#agent-card-route) を使用してください。

### 複数のエージェントをマウントする {id="mount-several-agents"}

1 つのアプリケーションから複数のエージェントを提供するには、エージェントごとにサーバーとトランスポートを作成し、
それらを異なるパス配下にマウントします。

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
    val firstTransport = JsonRpcServerTransport(A2AServer(SilentAgentExecutor(), firstAgentCard)) // 1 つ目のエージェント
    val secondTransport = JsonRpcServerTransport(A2AServer(SilentAgentExecutor(), secondAgentCard)) // 2 つ目のエージェント

    embeddedServer(CIO, port = 8080) {
        install(SSE)

        // その他の設定...

        routing {
            // その他のルート...

            // エージェントのトランスポートルート
            route("/a2a") {
                a2aJsonRpcTransportRoute("/agent-1", firstTransport)
                a2aJsonRpcTransportRoute("/agent-2", secondTransport)
            }

            // エージェントのエージェントカードルート
            route("/agent-cards") {
                a2aAgentCardRoute("/agent-1", firstAgentCard)
                a2aAgentCardRoute("/agent-2", secondAgentCard)
            }
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-transport-03.kt -->

各サーバーは独自のストレージを持っているため、エージェント間でタスクが共有されることはありません。

## エージェントカードルート {id="agent-card-route"}

`a2aAgentCardRoute` は、指定されたパスで HTTP キャッシュヘッダーとともにエージェントカードを提供します。
クライアントがベース URL からエージェントを検出できるように、周知のパスである `A2APaths.AGENT_CARD_WELL_KNOWN_PATH`（`/.well-known/agent-card.json`）でカードを提供してください。

このルートは作成時にカードを一度だけシリアライズするため、キャッシュバリデータは常に本文と一致します。
これは、ルートが作成された後に行われたカードへの変更は反映されないことも意味します。
すべてのレスポンスには以下のヘッダーが付加されます。

* `ETag`: 本文から派生した weak タグ。
* `Cache-Control: max-age=...`: クライアントがカードを再利用できる期間。デフォルトでは 1 時間です。
  ルートが認証の背後にある可能性があるため、このルートは `public` を付加しません。
* `Last-Modified`: カードの最終変更日時。デフォルトではルートが作成された日時です。

一致する `If-None-Match` ヘッダーを持つリクエスト、またはそれが存在せず、`Last-Modified` より前ではない `If-Modified-Since` ヘッダーを持つリクエストには、本文なしの `304 Not Modified` レスポンスが返されます。

次の例では、キャッシュの有効期間を 10 分に設定し、再起動後やサーバーのレプリカ間でも一貫性を保つように `Last-Modified` を固定しています。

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

`Cache-Control` を省略するには `cacheMaxAge` に `null` を渡し、`Last-Modified` を省略するには `lastModified` に `null` を渡します。
負の `cacheMaxAge` を指定すると `IllegalArgumentException` がスローされます。

## コールコンテキスト {id="call-context"}

すべてのリクエストは [`ServerCallContext`](api:a2a-core::ai.koog.a2a.transport.ServerCallContext) を使用して処理されます。
サーバーはこれをストレージに渡し、エージェントは `RequestContext.callContext` から読み取ります。
これには以下が保持されます。

* `headers`: リクエストの HTTP ヘッダー。大文字と小文字を区別しない名前で検索します。
* `state`: 独自の型付き値のマップ。デフォルトでは空です。
  キーは `StateKey<T>` オブジェクトであり、`getFromState` および `getFromStateOrNull` がキーによって値を読み取ります。
  格納されている値の型がキーの型と一致しない場合、`IllegalStateException` をスローします。
* `requestedVersion`: `A2A-Version` ヘッダーからの A2A バージョン。
* `requestedExtensions`: クライアントが有効化した拡張機能。[拡張機能](#extensions) を参照してください。
* `tenant`: リクエストの `tenant` フィールドからの、呼び出しのテナント。[テナント](storage.md#tenants) を参照してください。

トランスポートはリクエストからコンテキストを構築し、ルートの `customizeCallContext` を呼び出します。
これを使用して、認証されたユーザーなどの HTTP 呼び出しからのデータを `state` に設定します。
この関数は suspend 関数であり、バージョンチェックとメソッドチェックに合格したすべてのリクエストに対して実行され、
Ktor の `ApplicationCall` をレシーバーとして持ちます。
これが返すコンテキストが、そのままサーバーに渡されます。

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
// コールコンテキスト内の認証済みユーザーのキー
val UserKey = StateKey<String>("user")

fun Application.a2aModule(transport: JsonRpcServerTransport) {
    install(SSE)
    install(Authentication) { // io.ktor:ktor-server-auth が必要
        basic("auth-basic") {
            validate { credentials ->
                // ユーザーストアに対して認証情報を検証
                if (isValidUser(credentials.name, credentials.password)) UserIdPrincipal(credentials.name) else null
            }
        }
    }

    routing {
        authenticate("auth-basic") {
            a2aJsonRpcTransportRoute("/a2a", transport) { ctx ->
                // 認証済みユーザーをサーバーおよびエージェントに渡す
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
        // エージェント内でユーザーを読み取る
        val user = context.callContext.getFromStateOrNull(UserKey) ?: "stranger"

        eventProcessor.sendMessage(
            eventProcessor.agentMessage(listOf(TextPart("Hello, $user!")), taskId = null)
        )
    }
}
```
<!--- KNIT example-agent-to-agent-transport-05.kt -->

`customizeCallContext` に関するいくつかの詳細：

* これはトランスポートがバージョンをチェックし、メソッドを解決し、リクエストから `tenant` を設定した後に実行されるため、
  これらのチェックによって拒否されたリクエストに対しては呼び出されません。
  `tenant` を変更することができ、サーバーとそのストレージは返されたコンテキストのテナントを使用します。
* コンテキストを拡張することを目的としていますが、例外をスローすることでリクエストを拒否することもできます。
  `A2AException` はその例外のコードと詳細を含む JSON-RPC エラーとして応答され、
  その他の例外は内部エラー（internal error）として応答され、サーバーは呼び出されません。
  その場合、ストリーミングリクエストであってもストリームではなくプレーンな JSON エラーが返されます。
* 上記のように、認証されていないリクエストはルート上の Ktor 認証で拒否し、
  オペレーションの認可は `checkRequest` で行ってください。
  `customizeCallContext` から例外をスローするのは、コンテキストを構築できない場合のみにしてください。
  認可の完全な例については、[セキュリティ](security.md) を参照してください。

## 拡張機能 {id="extensions"}

クライアントは、拡張機能 URI のカンマ区切りリストを保持する `A2A-Extensions` ヘッダーを使用して、
利用したい拡張機能を有効化します。
トランスポートはそれらを `ServerCallContext.requestedExtensions` に格納します。

* カードで拡張機能が `required` として宣言されている場合、サーバーはそれを有効化していないクライアントからの GetExtendedAgentCard を除くすべてのオペレーションを拒否し、`-32008` の「extension support required」エラーを返します。[エラー](../errors.md) を参照してください。
  `checkRequest` をオーバーライドすることでこのチェックを変更できます。[A2AServer の拡張](index.md#extending-a2aserver) を参照してください。
* オプショナルな拡張機能の処理はエージェントに委ねられます。
  エージェントは `requestedExtensions` を読み取って、クライアントが有効化した拡張機能を確認します。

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

## SSE ハートビート {id="sse-heartbeat"}

サーバーは、ストリーミング中のクライアントへの書き込みが失敗したときにのみ、そのクライアントが切断されたことに気付きます。
入力を待機しているタスクへのサブスクリプションなど、アイドル状態のままのストリームは、
そうでない場合、タスクが終了するかサーバーが停止するまで保持され続けます。

そのようなストリームを解放するには、`a2aJsonRpcTransportRoute` に `heartbeatPeriod` を渡します。
これにより、サーバーは各周期ごとに SSE コメント行（`: heartbeat`）を書き込み、接続が切断された後にストリームが解放されるようになります。
周期を短くすると、クリーンアップがより早くなります。
デフォルトでは、`heartbeatPeriod` は `null` であり、ハートビートは送信されません。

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

また、ハートビートは、読み取りタイムアウトや無通信タイムアウトに依存しているクライアントに対して、アイドル状態のストリームを維持する役割も果たします。
これがない場合、無通信のストリームはクライアント側でタイムアウトする可能性があります。

切断検知はベストエフォートであり、エンジンに依存します。書き込みの失敗が必要であり、検知には数周期かかります。
Netty 上の Ktor 3.3.3 では、未読データがある状態で接続を閉じたクライアント（TCP リセット）は検知されない可能性があり、
そのストリームはタスクが終了するかサーバーが停止したときに終了します。