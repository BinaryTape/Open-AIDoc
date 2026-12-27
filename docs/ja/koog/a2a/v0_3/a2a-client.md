---
status: deprecated
---

# A2A 0.3 クライアント

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

A2A クライアントを使用すると、ネットワーク経由で A2A 準拠のエージェントと通信できます。
エージェントの検出（agent discovery）、メッセージの送受信、タスク管理、リアルタイムストリーミング応答を処理する、[A2A プロトコル仕様](https://a2a-protocol.org/latest/specification/)の完全な実装を提供します。

## 依存関係 {id="dependencies"}

プロジェクトで A2A クライアントを使用するには、`build.gradle.kts` に以下の依存関係を追加します:

```kotlin
dependencies {
    // コア A2A クライアントライブラリ
    implementation("ai.koog:a2a-v0_3-client:$koogVersion")

    // HTTP JSON-RPC トランスポート（最も一般的）
    implementation("ai.koog:a2a-v0_3-transport-client-jsonrpc-http:$koogVersion")

    // Ktor クライアントエンジン（ニーズに合わせて選択）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 概要 {id="overview"}

A2A クライアントは、アプリケーションと A2A 準拠エージェントの間の架け橋として機能します。
プロトコルの準拠性を維持し、堅牢なセッション管理を提供しながら、通信ライフサイクル全体をオーケストレーションします。

## コアコンポーネント {id="core-components"}

### A2AClient {id="a2aclient"}

完全な A2A プロトコルを実装するメインのクライアントクラスです。中央コーディネーターとして機能し、以下の役割を担います:

- プラガブルなリゾルバーを通じて接続とエージェント検出を**管理**
- 自動的なプロトコル準拠を伴うメッセージ交換とタスク操作を**オーケストレーション**
- エージェントがサポートしている場合に、ストリーミング応答とリアルタイム通信を**処理**
- 堅牢なアプリケーションのための包括的なエラーハンドリングとフォールバックメカニズムを**提供**

`A2AClient` は、2 つの必須パラメータを受け取ります:

* `ClientTransport`: ネットワーク通信層を処理します
* `AgentCardResolver`: エージェントの検出とメタデータの取得を処理します

`A2AClient` インターフェースは、A2A エージェントと対話するための主要なメソッドをいくつか提供します:

* `connect` メソッド - エージェントに接続してその機能を取得します。エージェントが実行できる処理を検出し、AgentCard をキャッシュします
* `sendMessage` メソッド - 単純なリクエスト・レスポンスパターンのために、エージェントにメッセージを送信して単一の応答を受信します
* `sendMessageStreaming` メソッド - リアルタイム応答のためにストリーミングサポート付きでメッセージを送信します。部分的なメッセージやタスクの更新を含むイベントの Flow を返します
* `getTask` メソッド - 特定のタスクのステータスと詳細をクエリします
* `cancelTask` メソッド - エージェントがキャンセルをサポートしている場合、実行中のタスクをキャンセルします
* `cachedAgentCard` メソッド - ネットワークリクエストを行わずにキャッシュされたエージェントカードを取得します。connect がまだ呼び出されていない場合は null を返します

### ClientTransport {id="clienttransport"}

`ClientTransport` インターフェースは低レベルのネットワーク通信を処理し、A2A クライアントがプロトコルロジックを管理します。
トランスポート固有の詳細を抽象化し、さまざまなプロトコルをシームレスに使用できるようにします。

#### HTTP JSON-RPC トランスポート {id="http-json-rpc-transport"}

A2A エージェントで最も一般的なトランスポートです:

<!--- INCLUDE
import ai.koog.a2a.v0_3.transport.client.jsonrpc.http.HttpJSONRPCClientTransport
import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.serialization.kotlinx.json.json

-->
```kotlin
val transport = HttpJSONRPCClientTransport(
    url = "https://agent.example.com/a2a",        // エージェントのエンドポイント URL
    baseHttpClient = HttpClient(CIO) {            // オプション: カスタム HTTP クライアント
        install(ContentNegotiation) {
            json()
        }
        install(HttpTimeout) {
            requestTimeoutMillis = 30000
        }
    }
)
```
<!--- KNIT example-agent-to-agent-legacy-client-01.kt -->

### AgentCardResolver {id="agentcardresolver"}

`AgentCardResolver` インターフェースは、エージェントのメタデータと機能を取得します。
さまざまなソースからのエージェント検出を可能にし、最適なパフォーマンスのためのキャッシング戦略をサポートします。

#### URL Agent Card Resolver {id="url-agent-card-resolver"}

A2A の規則に従って HTTP エンドポイントからエージェントカードを取得します:

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.UrlAgentCardResolver
import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO

-->
```kotlin
val agentCardResolver = UrlAgentCardResolver(
    baseUrl = "https://agent.example.com",           // エージェントサービスのベース URL
    path = "/.well-known/agent-card.json",           // 標準のエージェントカードの場所
    baseHttpClient = HttpClient(CIO),                // オプション: カスタム HTTP クライアント
)
```
<!--- KNIT example-agent-to-agent-legacy-client-02.kt -->

## クイックスタート {id="quickstart"}

### 1. クライアントの作成 {id="1-create-the-client"}

トランスポートとエージェントカードリゾルバーを定義し、クライアントを作成します。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.client.UrlAgentCardResolver
import ai.koog.a2a.v0_3.transport.client.jsonrpc.http.HttpJSONRPCClientTransport

-->
```kotlin
// HTTP JSON-RPC トランスポート
val transport = HttpJSONRPCClientTransport(
    url = "https://agent.example.com/a2a"
)

// エージェントカードリゾルバー
val agentCardResolver = UrlAgentCardResolver(
    baseUrl = "https://agent.example.com",
    path = "/.well-known/agent-card.json"
)

// クライアントの作成
val client = A2AClient(transport, agentCardResolver)
```
<!--- KNIT example-agent-to-agent-legacy-client-03.kt -->

### 2. 接続と検出 {id="2-connect-and-discover"}

エージェントに接続し、そのカードを取得します。
エージェントカードを取得することで、その機能を問い合わせたり、ストリーミングをサポートしているかどうかの確認など、その他の操作を実行したりできます。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient

suspend fun connect(client: A2AClient) {
-->
<!--- SUFFIX
}
-->
```kotlin
// 接続してエージェントの機能を取得
client.connect()
val agentCard = client.cachedAgentCard()

println("Connected to: ${agentCard.name}")
println("Supports streaming: ${agentCard.capabilities.streaming}")
```
<!--- KNIT example-agent-to-agent-legacy-client-04.kt -->

### 3. メッセージの送信 {id="3-send-messages"}

エージェントにメッセージを送信し、単一の応答を受信します。
応答は、エージェントが直接応答した場合はメッセージ、エージェントがタスクを実行している場合はタスクイベントになります。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.Role
import ai.koog.a2a.v0_3.model.Task
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.transport.Request
import java.util.UUID

suspend fun sendMessage(client: A2AClient) {
-->
<!--- SUFFIX
}
-->
```kotlin
val message = Message(
    messageId = UUID.randomUUID().toString(),
    role = Role.User,
    parts = listOf(TextPart("Hello, agent!")),
    contextId = "conversation-1"
)

val request = Request(data = MessageSendParams(message))
val response = client.sendMessage(request)

// レスポンスの処理
when (val event = response.data) {
    is Message -> {
        val text = event.parts
            .filterIsInstance<TextPart>()
            .joinToString { it.text }
        print(text) // 部分的なレスポンスを出力
    }
    is Task -> {
        if (event.status.state == TaskState.Completed) {
            println("\nTask completed")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-client-05.kt -->

### 4. ストリーミングによるメッセージの送信 {id="4-send-messages-streaming"}

A2A クライアントは、リアルタイム通信のためのストリーミング応答をサポートしています。
単一の応答を受信する代わりに、メッセージやタスクの更新を含むイベントの `Flow` を返します。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.TaskStatusUpdateEvent
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.transport.Request

suspend fun sendMessageStreaming(client: A2AClient, request: Request<MessageSendParams>) {
-->
<!--- SUFFIX
}
-->
```kotlin
// エージェントがストリーミングをサポートしているか確認
if (client.cachedAgentCard().capabilities.streaming == true) {
    client.sendMessageStreaming(request).collect { response ->
        when (val event = response.data) {
            is Message -> {
                val text = event.parts
                    .filterIsInstance<TextPart>()
                    .joinToString { it.text }
                print(text) // 部分的なレスポンスを出力
            }
            is TaskStatusUpdateEvent -> {
                if (event.final) {
                    println("\nTask completed")
                }
            }
            else -> {}
        }
    }
} else {
    // 非ストリーミングへのフォールバック
    val response = client.sendMessage(request)
    // 単一のレスポンスを処理
}
```
<!--- KNIT example-agent-to-agent-legacy-client-06.kt -->

### 5. タスクの管理 {id="5-manage-tasks"}

A2A クライアントは、ステータスを問い合わせたりキャンセルしたりすることで、サーバータスクを制御するメソッドを提供します。

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.model.TaskIdParams
import ai.koog.a2a.v0_3.model.TaskQueryParams
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.a2a.v0_3.transport.Request

suspend fun manageTasks(client: A2AClient) {
-->
<!--- SUFFIX
}
-->
```kotlin
// タスクのステータスをクエリ
val taskRequest = Request(data = TaskQueryParams(id = "task-123"))
val taskResponse = client.getTask(taskRequest)
val task = taskResponse.data

println("Task state: ${task.status.state}")

// 実行中のタスクをキャンセル
if (task.status.state == TaskState.Working) {
    val cancelRequest = Request(data = TaskIdParams(id = "task-123"))
    val cancelledTask = client.cancelTask(cancelRequest).data
    println("Task cancelled: ${cancelledTask.status.state}")
}
```
<!--- KNIT example-agent-to-agent-legacy-client-07.kt -->