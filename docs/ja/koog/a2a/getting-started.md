---
status: beta
---

# A2A 入門

--8<-- "versioning-snippets.md:beta"

このページでは、HTTP 経由で提供されるエコーエージェントと、それを呼び出すクライアントという、最小限の動作する A2A セットアップについて説明します。
現在の A2A SDK（プロトコルバージョン 1.0）を使用しています。
プロトコルについて先に確認したい場合は、[A2A の概要](index.md) を参照してください。

## 依存関係 {id="dependencies"}

A2A の依存関係は `koog-agents` には含まれて**いません**。必要なモジュールを `build.gradle.kts` に追加してください。

サーバー側:

```kotlin
dependencies {
    // A2A サーバーとインメモリストレージ
    implementation("ai.koog:a2a-server:$koogVersion")

    // HTTP JSON-RPC トランスポートと Ktor ルート
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor サーバーエンジン（ニーズに合わせて選択）とストリーミング用 Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

クライアント側:

```kotlin
dependencies {
    // A2A クライアントとエージェントカードリゾルバー
    implementation("ai.koog:a2a-client:$koogVersion")

    // HTTP JSON-RPC トランスポート
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor クライアントエンジン（ニーズに合わせて選択）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## エコーサーバーを作成する {id="create-an-echo-server"}

A2A サーバーは 4 つの部分で構成されます。

* エージェントのロジックを含む**エージェントエグゼキューター (agent executor)**。
* クライアントに対してエージェントを説明する**エージェントカード (agent card)**。
* エージェントエグゼキューター、カード、ストレージを接続する **A2A サーバー**。
* A2A サーバーを HTTP 経由で提供する**トランスポート (transport)**。

### エージェントエグゼキューターを実装する {id="implement-the-agent-executor"}

[`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor) は、クライアントがメッセージを送信するたびに、会話の 1 ターンを処理します。
`TurnEventProcessor` を通じてイベントを送信することで進捗を報告します。

以下のエグゼキューターはタスクを作成し、受信したテキストを繰り返すメッセージでタスクを完了します。
すべてのターンは、`TASK_STATE_COMPLETED` などの終了状態（terminal state）、または `TASK_STATE_INPUT_REQUIRED` などの中断状態（interrupted state）で終了する必要があります。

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

        // タスクを作成。サーバーはユーザーメッセージをその履歴に追加します
        eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)

        // 返信でタスクを完了
        eventProcessor.sendStatusUpdate(
            TaskState.TASK_STATE_COMPLETED,
            eventProcessor.agentMessage(listOf(TextPart("Echo: $text")))
        )
    }
}
```
<!--- KNIT example-agent-to-agent-getting-started-01.kt -->

`sendTask`、`sendStatusUpdate`、および `agentMessage` ヘルパーはターンのタスク ID とコンテキスト ID を自動で補完するため、手動でイベントを構築する必要はありません。

### エージェントカードでエージェントを記述する {id="describe-the-agent-with-an-agent-card"}

エージェントカードは、クライアントがエージェントを検出（ディスカバリー）するために使用する JSON ドキュメントです。
`supportedInterfaces` の各エントリは、どこにリクエストを送信すべきか、どのプロトコルバインディングとバージョンを使用すべきかをクライアントに伝えます。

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

### HTTP 経由でエージェントを提供する {id="serve-the-agent-over-http"}

エグゼキューターとカードから [`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) を作成し、それを `JsonRpcServerTransport` でラップして、2 つのルートを持つ Ktor アプリケーションにマウントします。

* `a2aJsonRpcTransportRoute` は、エージェントカードの URL で A2A JSON-RPC エンドポイントを提供します。
* `a2aAgentCardRoute` は、クライアントがエージェントを検出できるように、well-known パスでエージェントカードを提供します。

トランスポートは Server-Sent Events（SSE）を使用してイベントをストリーミングするため、アプリケーションには Ktor の `SSE` プラグインをインストールする必要があります。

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
        install(SSE) // ストリーミングに必要

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-getting-started-03.kt -->

!!! note

    `A2AServer` はリクエストの認証や認可を行いません。信頼できないクライアントにエージェントを公開する前に、[セキュリティ](server/security.md) で説明されているように認証と認可を追加してください。

## クライアントからエージェントを呼び出す {id="call-the-agent-from-a-client"}

A2A クライアントは、次の手順でエージェントを呼び出します。

1. `AgentCardResolver` を使用してエージェントカードを取得する。
2. カードからクライアントがサポートするインターフェースを選択する。
3. そのインターフェース用のトランスポートを作成する。
4. カードとトランスポートから [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient) を作成する。

`UrlAgentCardResolver` は、デフォルトで well-known パスからカードを取得します。
クライアントは、エージェントの優先度順にリストされている `supportedInterfaces` からインターフェースを選択します。
ここでは、プロトコルバージョン 1.x の最初の JSON-RPC インターフェースを選択しています。
バージョンの重要性については、[インターフェースの選択](client/index.md#select-an-interface) を参照してください。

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
    // エージェントを検出
    val agentCard = UrlAgentCardResolver(baseUrl = "http://localhost:9999").use { it.resolve() }

    // プロトコルバージョン 1.x の最初の JSON-RPC インターフェースを選択
    val agentInterface = agentCard.supportedInterfaces.first {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    }

    // 接続
    val transport = HttpJsonRpcClientTransport(agentInterface)

    // クライアントがトランスポートを所有し、クローズする
    A2AClient(card = agentCard, transport = transport).use { client ->
        val request = SendMessageRequest(
            message = Message(
                messageId = Uuid.random().toString(),
                role = Role.ROLE_USER,
                parts = listOf(TextPart("Hello, A2A!")),
            )
        )

        // タスクが終了状態または中断状態に達するまで待機
        when (val response = client.sendMessage(request)) {
            is Message -> println("Message: ${response.parts}")
            is Task -> println("Task ${response.status.state}: ${response.status.message?.parts}")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-getting-started-04.kt -->

`sendMessage` は、エージェントが直接応答した場合は `Message` を返し、エージェントがタスクを処理する場合は `Task` を返します。
上記のエコーエージェントはタスクを作成するため、ステータスメッセージに応答が含まれた `TASK_STATE_COMPLETED` 状態の `Task` が返されます。

!!! tip

    サーバーの実行中にブラウザで `http://localhost:9999/.well-known/agent-card.json` を開くと、クライアントが検出するエージェントカードを確認できます。

## サンプル {id="examples"}

Koog の LLM を利用したジョークエージェントの提供や、A2A 経由でのクライアントチャットの完全なサンプルについては、[A2A のサンプル](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)（`simplejoke` および `advancedjoke`）を参照してください。

## 次のステップ {id="whats-next"}

* [A2A の概要](index.md) を読んで、プロトコルの概念と Koog がそれらをどのようにサポートしているかを学びましょう。
* [A2A サーバー](server/index.md) でサーバーの設定方法を学び、[エージェントエグゼキューター](server/agent-executor.md) でエージェントロジックの実装方法を学びましょう。
* [A2A クライアント](client/index.md) でクライアントの接続方法を学び、[呼び出しとストリーミング](client/calls.md) でメッセージの送信、結果のストリーミング、タスクの管理方法を学びましょう。
* [A2A と Koog の統合](a2a-koog-integration.md) を参照して、A2A 経由で Koog エージェントを提供したり、Koog エージェントから A2A エージェントを呼び出したりしてみましょう。
* [セキュリティ](server/security.md) でサーバーを保護し、[エラー](errors.md) について確認しましょう。
* 非推奨の 0.3 SDK を使用している場合は、[0.3 からの移行](migration-from-v0_3.md) を参照してください。