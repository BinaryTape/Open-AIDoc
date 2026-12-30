---
status: beta
---

# A2A クライアント

--8<-- "versioning-snippets.md:beta"

A2A クライアントは、A2A サーバーにリクエストを送信します。
このページでは、クライアントをエージェントに接続する方法（エージェントカードの検索、インターフェースの選択、トランスポートの作成、テナント、ヘッダー、タイムアウトの設定など）について説明します。
メッセージの送信やタスクの管理については、[呼び出しとストリーミング](calls.md)を参照してください。
最小限の動作するクライアントについては、[入門ガイド](../getting-started.md#call-the-agent-from-a-client)を参照してください。

## 依存関係 {id="dependencies"}

A2A の依存関係は `koog-agents` に**含まれていません**。`build.gradle.kts` に以下を追加してください。

```kotlin
dependencies {
    // A2A クライアントおよびエージェントカードリゾルバー
    implementation("ai.koog:a2a-client:$koogVersion")

    // HTTP JSON-RPC トランスポート
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor クライアントエンジン（ニーズに合ったものを選択してください）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## クライアントの構成方法 {id="how-the-client-is-built"}

[`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient) は、1 つのエージェントカードと 1 つのトランスポートにバインドされます。

* **エージェントカード**はエージェントについて記述します。エージェントがサポートしていない操作を呼び出した場合、クライアントはそのケーパビリティ（機能）を読み取り、リクエストを送信する前に早期に失敗（fail early）させます。[ケーパビリティチェック](calls.md#capability-checks)を参照してください。
* **トランスポート**はリクエストを送信します。トランスポートは、カードの `AgentInterface` から取得したエージェントの URL、テナント、およびプロトコルバージョンを認識しています。

クライアントを作成する手順：

1. `AgentCardResolver` を使用してエージェントカードを解決（取得）します。
2. カードから使用するインターフェースを選択します。
3. そのインターフェース用のトランスポートを作成します。
4. カードとトランスポートから `A2AClient` を作成します。

クライアントは一度作成されると変更されません。
別のカード（例えば認証されたユーザーの拡張カードなど）を使用する場合は、別のクライアントを作成してください。

## エージェントカードの解決 {id="resolve-the-agent-card"}

[`AgentCardResolver`](api:a2a-client::ai.koog.a2a.client.AgentCardResolver) はエージェントカードを取得します。
SDK は 2 つのリゾルバーを提供しています。

* `UrlAgentCardResolver` は、`baseUrl` + `path` から HTTP 経由でカードをダウンロードします。
  パスはデフォルトで `/.well-known/agent-card.json` です。
  snake_case のフィールド名を持つカードを受け入れ、同じフィールドが両方の表記で存在するカードは拒否します。
  ネットワークエラー、2xx 以外のステータス、不正な形式のカードなどの障害は、`A2AClientException` としてスローされます。
* `ExplicitAgentCardResolver` は、渡されたカードをそのまま返します。設定ファイルなどからすでにカードを取得している場合に使用します。

`AgentCardResolver` を独自に実装して、別の方法でカードを取得することも可能です。

`UrlAgentCardResolver` は `AutoCloseable` です。
独自の HTTP クライアントを作成し、`close()` でそれをクローズします。
独自のクライアントを `baseHttpClient` として渡した場合、リゾルバーはそこから独自のクライアントを派生させ、プラグインを維持し、渡されたクライアントをクローズすることはありません。

<!--- INCLUDE
import ai.koog.a2a.client.ExplicitAgentCardResolver
import ai.koog.a2a.client.UrlAgentCardResolver
import ai.koog.a2a.model.AgentCard

-->
```kotlin
suspend fun resolveCards(knownCard: AgentCard) {
    // https://agent.example.com/.well-known/agent-card.json からカードを取得
    val wellKnownCard = UrlAgentCardResolver(baseUrl = "https://agent.example.com").use { it.resolve() }

    // 別のパスからカードを取得
    val customPathCard = UrlAgentCardResolver(
        baseUrl = "https://agent.example.com",
        path = "/cards/recipes.json",
    ).use { it.resolve() }

    // すでに持っているカードを使用
    val explicitCard = ExplicitAgentCardResolver(knownCard).resolve()

    println(listOf(wellKnownCard, customPathCard, explicitCard).map { it.name })
}
```
<!--- KNIT example-agent-to-agent-client-01.kt -->

## インターフェースの選択 {id="select-an-interface"}

カードには、エージェントへアクセスする方法が `supportedInterfaces` にリストされています。
各 [`AgentInterface`](api:a2a-core::ai.koog.a2a.model.AgentInterface) は、URL、プロトコルバインディング、プロトコルバージョン、およびオプションでテナントを持ちます。

クライアントはこのリストからインターフェースを 1 つ選択します。
A2A 仕様（[セクション 8.3.2](https://a2a-protocol.org/v1.0.1/specification/#832-client-protocol-selection)）にあるとおり、カードにはエージェントの優先順位順にインターフェースがリストされているため、使用可能な最初のインターフェースが最適なものになります。

バインディングに対応するトランスポートが存在し、かつプロトコルバージョンが 1.x である場合、そのインターフェースは使用可能です。
両方を確認してください。カードには `0.3` のインターフェースも記載される可能性があり、サーバーはそのようなインターフェースへのすべての呼び出しをエラー `-32009` で拒否します。
SDK がトランスポートを用意しているバインディングは `JSONRPC` のみです。

選択したインターフェースをトランスポートに渡し、URL とテナントが常にセットで扱われるようにします。

## トランスポートとクライアントの作成 {id="create-the-transport-and-the-client"}

[`HttpJsonRpcClientTransport`](api:a2a-transport-client-jsonrpc-http::ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport)
は、インターフェースの URL へ HTTP 経由で JSON-RPC リクエストを送信します。
単一呼び出し（Unary）操作は通常の HTTP POST リクエストであり、ストリーミング操作はレスポンスを Server-Sent Events（SSE）として読み取ります。
インターフェースがプロトコルバージョン 1.x の JSON-RPC インターフェースでない場合、トランスポートは `IllegalArgumentException` をスローします。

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

クライアントがトランスポートの所有権を持つため、クライアントをクローズするとトランスポートもクローズされます。
`A2AClient` は `AutoCloseable` です。処理が完了したら `use { }` を使用するか `close()` を呼び出してください。

トランスポートとその背後にある HTTP クライアントは、次のルールに従います。

* `baseHttpClient` を指定しない場合、トランスポートはデフォルトのエンジンで独自の Ktor HTTP クライアントを作成し、エンジンを含めてクローズします。
  JVM では、Ktor クライアントエンジンがクラスパス上に存在する必要があります。
* `baseHttpClient` を指定した場合、トランスポートはそこから独自のクライアントを派生させ、そのエンジン、プロキシ、認証、デフォルトリクエスト、ロギング、およびタイムアウト設定を維持します。
  トランスポートをクローズしても、渡されたクライアントやそのエンジンがクローズされることはありません。A2A クライアントの後に自身でクローズしてください。
* トランスポートは常に SSE の再接続を無効化し、2xx 以外のレスポンスで失敗し、渡されたクライアントの `ContentNegotiation` を無視して独自の JSON 設定でリクエストとレスポンスをシリアライズします。
* 渡されたクライアントに `HttpRequestRetry` が設定されている場合、それはトランスポートにも適用され、冪等（idempotent）ではない `SendMessage` が再送される可能性があります。それを念頭に置いてリトライを設定してください。

## テナントとプロトコルバージョン {id="tenant-and-protocol-version"}

トランスポートは、A2A 仕様がクライアントに要求するとおり、`AgentInterface` の 2 つの要素をすべてのリクエストに適用します。

* **テナント (Tenant):** リクエストに `tenant` がない場合、または空白の場合、トランスポートはインターフェースの `tenant` を設定します。
  リクエスト側で設定したテナントが優先されます。
* **プロトコルバージョン (Protocol version):** トランスポートは、インターフェースの `protocolVersion` を含む `A2A-Version` ヘッダーを送信します。
  サーバーはサポートされているバージョンのないリクエストを拒否します。[HTTP トランスポート](../server/transport.md#json-rpc-transport)を参照してください。
  [呼び出しコンテキスト](#call-context)にすでに `A2A-Version` ヘッダーが存在する場合、トランスポートはそれを維持します。
  ヘッダー名は大文字と小文字を区別しません。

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
    // 通常はこれを card.supportedInterfaces から選択します
    val agentInterface = AgentInterface(
        url = "https://agent.example.com/a2a",
        protocolBinding = TransportProtocol.JSONRPC,
        protocolVersion = "1.0",
        tenant = "kitchen",
    )

    A2AClient(card, HttpJsonRpcClientTransport(agentInterface)).use { client ->
        // テナント "kitchen" とヘッダー "A2A-Version: 1.0" を付けて送信
        client.sendMessage(SendMessageRequest(message))

        // リクエストのテナントが優先され、テナント "bakery" で送信
        client.sendMessage(SendMessageRequest(message, tenant = "bakery"))
    }
}
```
<!--- KNIT example-agent-to-agent-client-03.kt -->

テナントが何を意味するかはサーバー側が決定します。[テナント](../server/storage.md#tenants)を参照してください。

## 呼び出しコンテキスト (Call context) {id="call-context"}

クライアントのすべての操作は、最後の引数としてオプションの
[`ClientCallContext`](api:a2a-core::ai.koog.a2a.transport.ClientCallContext) を受け取ります。
これには 2 つの部分があります。

* `headers` は、トランスポートがリクエストに追加する HTTP ヘッダー（例: `Authorization`）です。
* `state` は、`StateKey` をキーとする独自の型付き値のマップです。
  トランスポートはこれを送信しません。クライアントまたはトランスポートのサブクラス内のコードが、例えば呼び出しを行うユーザーの認証情報を選択するためなどにこれを読み取ります。
  `getFromState` または `getFromStateOrNull` を使用して読み取ります。

すべての呼び出しに対してヘッダーを 1 か所で追加するには、`A2AClient` のサブクラスで `prepareContext` をオーバーライドします。
すべての操作は、トランスポートに到達する前にこのメソッドを経由してコンテキストを渡します。
トランスポートはその後でテナントと `A2A-Version` ヘッダーを追加するため、ここでそれらを設定する必要はありません。

### 拡張機能 (Extensions) {id="extensions"}

クライアントは `A2A-Extensions` ヘッダーを自動管理しません。
拡張機能を有効にするには、呼び出しごと、または `prepareContext` 内で、拡張機能の URI を含めたヘッダーをコンテキストに追加します。
エージェントカードで拡張機能が必須（required）としてマークされている場合、サーバーはそれを有効にしていない呼び出しを `-32008` エラーで拒否します。[拡張機能](../server/transport.md#extensions)を参照してください。

次のクライアントは、呼び出し状態（call state）からユーザーを読み取り、すべての呼び出しにユーザーヘッダーと拡張機能を追加します。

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

## タイムアウト {id="timeouts"}

トランスポート自体はタイムアウトを設定しません。エンジンおよび `baseHttpClient` のタイムアウトが適用されます。

* ストリームは、例えばタスクが入力を待っている間や、エージェントが最初のイベントを送信する前など、長時間アイドル状態のままになることがあります。
  一部のエンジンはデフォルトでこのようなストリームを切断します（OkHttp は読み取りが 10 秒停止した後、Apache5 はソケットの非アクティブ状態が 10 秒続いた後）。
* ブロッキングな `sendMessage` は、エージェントがタスクを処理している間ずっと時間がかかる場合があります。
  `returnImmediately` を使用するか、長いリクエストタイムアウトを設定してください。[呼び出しとストリーミング](calls.md#send-a-message)を参照してください。

ストリーム向けにはソケットタイムアウトを無期限にし、単一呼び出し向けにはリクエストタイムアウトを設定した `HttpTimeout` を HTTP クライアントにインストールします。
Ktor は SSE リクエストにリクエストタイムアウトを適用しないため、単一呼び出しのみが制限され、長時間の `SendMessage` に対するタイムアウトを自身でコントロールできます。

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
        // A2A クライアントをクローズしても httpClient はクローズされません（このブロックがクローズします）
        A2AClient(card, HttpJsonRpcClientTransport(agentInterface, httpClient)).use { client ->
            println(client.card.name)
        }
    }
}
```
<!--- KNIT example-agent-to-agent-client-05.kt -->

## 次のステップ {id="whats-next"}

* メッセージの送信、結果のストリーミング、およびタスクの管理については、[呼び出しとストリーミング](calls.md)を参照してください。
* クライアントがエラーを受け取る方法については、[エラー](../errors.md#how-the-client-reports-errors)を参照してください。
* Koog エージェントから A2A エージェントを呼び出す方法については、[A2A と Koog の統合](../a2a-koog-integration.md#call-a2a-agents-from-a-koog-agent)を参照してください。
* 完全なクライアントの実装例については、[A2A のサンプルコード](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)を参照してください。