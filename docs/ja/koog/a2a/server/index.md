---
status: beta
---

# A2A サーバー

--8<-- "versioning-snippets.md:beta"

A2A サーバーは、A2A プロトコルを介してエージェントを公開します。
A2A クライアントからのリクエストを受信し、エージェントロジックを実行して、エージェントが処理するタスクを追跡し、その結果をストリーミングで返します。
これは [A2A プロトコル仕様](https://a2a-protocol.org/v1.0.1/specification/) バージョン 1.0 を実装しています。

まず最小限のサーバーを試すには、[Getting started](../getting-started.md) を参照してください。

## 依存関係 {id="dependencies"}

A2A の依存関係は `koog-agents` には**含まれていません**。A2A サーバーを使用するには、以下の依存関係を `build.gradle.kts` に追加してください：

```kotlin
dependencies {
    // A2A サーバーおよびそのインメモリストレージ
    implementation("ai.koog:a2a-server:$koogVersion")

    // HTTP JSON-RPC トランスポートおよび Ktor ルート
    // (別のサーバーフレームワークを使用する場合は、代わりに a2a-transport-core-jsonrpc に依存)
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor サーバーエンジン (ニーズに合ったものを選択) およびストリーミング用の Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

## サーバーの仕組み {id="how-the-server-works"}

サーバーはトランスポートとエージェントロジックを接続します:

```mermaid
flowchart LR
    Client["A2A クライアント"] --> Transport["サーバートランスポート"]
    Transport --> Server["A2AServer"]
    Server -->|"メッセージごとに1ターン"| Executor["AgentExecutor"]
    Executor -->|"イベント"| Processor["TurnEventProcessor"]
    Processor --> Storage[("TaskStorage")]
    Processor --> Streams["タスクのストリーム"]
    Processor --> Push["プッシュ通知"]
```

<!--- CLEAR -->

* **サーバートランスポート (Server transport)** はクライアントからリクエストを受信してサーバーに渡し、レスポンスを返送します。Koog は JSON-RPC トランスポートを提供しており、Ktor ルートまたは別のフレームワークを使用して HTTP 経由で提供できます。[HTTP トランスポート](transport.md) を参照してください。
* [`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) はすべてのリクエストを検証し、A2A 操作（メッセージの送信、タスクの読み取り・一覧表示・キャンセル、タスクの購読、プッシュ通知設定の管理）を実装します。
* タスクを開始または継続するメッセージによって**ターン (turn)** が開始されます。サーバーは [`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor) を1回呼び出します。サーバーはタスクのターンを1つずつ順に実行します。[Agent executor](agent-executor.md) を参照してください。
* エグゼキュータは [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor) を通じてイベントを送信します。プロセッサはイベントを検証し、タスクストレージに保存して、タスクをフォローしているすべてのクライアントに配信します。

## 完全なサーバーセットアップ {id="complete-server-setup"}

次の例は、ゼロから A2A サーバーを実行するものです。エグゼキュータはタスクを作成し、1秒間処理を行ってからタスクを完了します。

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.AgentSkill
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE
import kotlinx.coroutines.delay

-->
```kotlin
fun main() {
    // 1. エージェントのロジックを含むエージェントエグゼキュータを作成
    val agentExecutor = object : AgentExecutor {
        override suspend fun execute(
            context: RequestContext<SendMessageRequest>,
            eventProcessor: TurnEventProcessor
        ) {
            // タスクを作成。サーバーはユーザーメッセージをその履歴に追加
            eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)

            // いくつかの処理をシミュレート
            delay(1000)

            // 返答とともにタスクを完了
            eventProcessor.sendStatusUpdate(
                TaskState.TASK_STATE_COMPLETED,
                eventProcessor.agentMessage(listOf(TextPart("Task completed successfully!"))),
            )
        }
    }

    // 2. エージェントカードでエージェントを記述
    val agentCard = AgentCard(
        name = "Worker Agent",
        description = "An agent that completes a task after some work",
        version = "1.0.0",
        supportedInterfaces = listOf(
            AgentInterface(
                url = "http://localhost:8080/a2a",
                protocolBinding = TransportProtocol.JSONRPC,
                protocolVersion = "1.0",
            )
        ),
        capabilities = AgentCapabilities(streaming = true),
        defaultInputModes = listOf("text/plain"),
        defaultOutputModes = listOf("text/plain"),
        skills = listOf(
            AgentSkill(
                id = "work",
                name = "Work",
                description = "Completes a task",
                tags = listOf("work"),
            )
        ),
    )

    // 3. A2A サーバー（またはその拡張バージョン）を作成
    val a2aServer = A2AServer(agentExecutor, agentCard)

    // 4. サーバー上に JSON-RPC トランスポートを作成
    val transport = JsonRpcServerTransport(a2aServer)

    // 5. Ktor でトランスポートとエージェントカードを提供
    embeddedServer(CIO, port = 8080) {
        install(SSE) // ストリーミングサポートに必要

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-server-01.kt -->

既存の Ktor アプリケーションでエージェントを提供するには、同じルートをその `routing` ブロックにマウントします。

Ktor は必須ではありません。`JsonRpcServerTransport` は特定の HTTP フレームワークに依存しないため、Spring などの別のフレームワークを使用してエージェントを提供できます。[別のサーバーフレームワークを使用する](transport.md#use-another-server-framework) を参照してください。

!!! note

    `A2AServer` はリクエストの認証や認可を行いません。信頼できないクライアントにエージェントを公開する前に、[セキュリティ](security.md) で説明されているように認証と認可を追加してください。

## サーバーのパラメータ {id="server-parameters"}

必須の `agentExecutor` および `agentCard` のほかに、`A2AServer` には以下のオプションパラメータがあります:

| パラメータ | デフォルト値 | 目的 |
|---|---|---|
| `agentCardExtended` | `null` | 拡張エージェントカードを要求するクライアント向けの拡張エージェントカード。[拡張エージェントカード](#extended-agent-card) を参照してください。 |
| `taskStorage` | `InMemoryTaskStorage()` | サーバーがタスク、その履歴、およびアーティファクトを保存する場所。インメモリストレージは開発およびテスト向けです。[ストレージとテナント](storage.md) を参照してください。 |
| `pushConfigStorage` | `null` | プッシュ通知設定のストレージ。プッシュ通知は、これと `pushSender` の両方が設定されており、かつカードが `pushNotifications` を宣言している場合にのみ機能します。[プッシュ通知](push-notifications.md) を参照してください。 |
| `pushSender` | `null` | プッシュ通知を送信します（例: `SimplePushNotificationSender`）。[プッシュ通知](push-notifications.md#send-notifications) を参照してください。 |
| `pushDelivery` | `PushDeliveryConfig.Resync()` | 処理が遅れている Webhook に対してプッシュ通知をキューイングする方法。[低速な Webhook](push-notifications.md#slow-webhooks) を参照してください。 |
| `streamDelivery` | `StreamDeliveryConfig.Evict()` | ストリームのクライアントがイベントを十分に速く読み取らない場合にサーバーが実行する処理。[低速なクライアント](streaming.md#slow-clients) を参照してください。 |
| `idGenerator` | `UuidIdGenerator` | サーバーが作成するタスク、コンテキスト、プッシュ通知設定、およびメッセージの ID を生成します。デフォルトではランダムな UUID を生成します。[タスクストレージ](storage.md#task-storage) を参照してください。 |
| `coroutineScope` | `CoroutineScope(SupervisorJob())` | ターン、エージェントジョブ、およびイベント処理のスコープ。エージェントが失敗してもキャンセルされません。 |
| `loadReferencedTasks` | `false` | ターンが開始される前に、サーバーがメッセージの `referenceTaskIds` にリストされているタスクを読み取り、`RequestContext.referencedTasks` として渡すかどうか。 |

各パラメータの詳細な仕様については、[`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) API リファレンスを参照してください。

## エージェントカード {id="agent-card"}

エージェントカードは、クライアントに対してエージェントの概要を説明する JSON ドキュメントです。
クライアントは通常、ウェルノウンパスである `/.well-known/agent-card.json` からこれを取得します。このパスは `a2aAgentCardRoute` ルートを使用して提供します。[エージェントカードのルート](transport.md#agent-card-route) を参照してください。

[`AgentCard`](api:a2a-core::ai.koog.a2a.model.AgentCard) には以下の主なフィールドがあります:

| フィールド | 目的 |
|---|---|
| `name`, `description`, `version` | エージェントの識別情報。バージョン形式は任意です。 |
| `supportedInterfaces` | エージェントへの接続先と接続方法。各エントリには `url`、`protocolBinding`、`protocolVersion`、およびオプションの `tenant` が含まれます。最初のエントリが優先されます。 |
| `capabilities` | エージェントのオプション機能: `streaming`、`pushNotifications`、`extendedAgentCard`、および `extensions`。 |
| `securitySchemes`, `securityRequirements` | クライアントの認証方法。以下の例を参照してください。 |
| `defaultInputModes`, `defaultOutputModes` | エージェントがデフォルトで受け入れ、生成する MIME タイプ。 |
| `skills` | エージェントが実行できること。各スキルには `id`、`name`、`description`、および `tags` があります。 |
| `provider`, `iconUrl`, `documentationUrl` | プロバイダーおよびエージェントに関するオプション情報。 |

次のカードは、テナントにスコープ設定されたプロトコルバージョン 1.0 の JSON-RPC インターフェース、ストリーミングサポート、必須の拡張機能、および Bearer トークン認証を宣言しています:

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentExtension
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.AgentProvider
import ai.koog.a2a.model.AgentSkill
import ai.koog.a2a.model.HTTPAuthSecurityScheme
import ai.koog.a2a.model.SecurityRequirement
import ai.koog.a2a.model.StringList
import ai.koog.a2a.model.TransportProtocol

-->
```kotlin
val agentCard = AgentCard(
    // 識別情報
    name = "Recipe Assistant",
    description = "An agent that gives cooking advice and generates recipes",
    version = "2.1.0",

    // エージェントへの接続方法
    supportedInterfaces = listOf(
        AgentInterface(
            url = "https://api.example.com/a2a",
            protocolBinding = TransportProtocol.JSONRPC,
            protocolVersion = "1.0",
            tenant = "kitchen", // オプション: クライアントはすべてのリクエストの tenant フィールドでこれを送信
        )
    ),

    // オプション機能
    capabilities = AgentCapabilities(
        streaming = true,
        pushNotifications = false,
        extendedAgentCard = false,
        extensions = listOf(
            AgentExtension(
                uri = "https://example.com/extensions/units/v1",
                description = "Converts the units of the recipes",
                required = true,
            )
        ),
    ),

    // コンテンツタイプ
    defaultInputModes = listOf("text/plain", "image/jpeg"),
    defaultOutputModes = listOf("text/plain", "application/json"),

    // 認証: スキームのキーは requirements が参照する名前
    securitySchemes = mapOf(
        "bearer" to HTTPAuthSecurityScheme(
            scheme = "Bearer",
            bearerFormat = "JWT",
            description = "JWT token authentication",
        )
    ),
    securityRequirements = listOf(
        SecurityRequirement(schemes = mapOf("bearer" to StringList(listOf("read", "write"))))
    ),

    // スキル
    skills = listOf(
        AgentSkill(
            id = "recipe-generation",
            name = "Recipe generation",
            description = "Generates recipes from ingredients and dietary restrictions",
            tags = listOf("cooking", "recipes"),
            examples = listOf("Create a vegan pasta recipe with mushrooms"),
        )
    ),

    // ブランディング
    iconUrl = "https://example.com/agent-icon.png",
    documentationUrl = "https://docs.example.com/recipe-agent",
    provider = AgentProvider(organization = "CookingAI Inc.", url = "https://cookingai.com"),
)
```
<!--- KNIT example-agent-to-agent-server-02.kt -->

`A2AServer` に渡すカードは単なる記述にとどまりません。サーバーはカードが宣言している内容を強制するためです:

* `capabilities.streaming` が `true` でない場合、サーバーは SendStreamingMessage および SubscribeToTask リクエストを非サポート操作エラーで拒否します。[レスポンスとストリーミング](streaming.md) を参照してください。
* プッシュ通知は、`capabilities.pushNotifications` が `true` であり、かつサーバーにプッシュ通知設定ストレージと送信処理 (sender) の両方が存在する場合にのみ機能します。
* 拡張カードのリクエストは、`capabilities.extendedAgentCard` が `true` の場合にのみ機能します。
* サーバーは、カードで `required` とマークされているすべての拡張機能を有効化していないリクエストを拒否します。[拡張機能](transport.md#extensions) を参照してください。

クライアントに提供するカードと `A2AServer` に渡すカードが同一であることを確認してください。
`securitySchemes` および `securityRequirements` フィールドはクライアントに対して認証方法を説明しているだけであり、サーバーがそれらを強制することはありません。[セキュリティ](security.md) を参照してください。

### 拡張エージェントカード {id="extended-agent-card"}

エージェントは、認証済みクライアントに対して、一般公開されていない追加のスキルなどを含む、より詳細なカードを提供できます。
これを有効にするには、カード内で `capabilities.extendedAgentCard` を `true` に設定し、サーバーに `agentCardExtended` として拡張カードを渡します。
クライアントは GetExtendedAgentCard 操作を使用してこれを取得します。

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.AgentSkill
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor

val agentExecutor = object : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

val agentCard = AgentCard(
    name = "Recipe Assistant",
    description = "An agent that gives cooking advice and generates recipes",
    version = "2.1.0",
    supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a", TransportProtocol.JSONRPC, "1.0")),
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = listOf(AgentSkill("recipes", "Recipes", "Generates recipes", listOf("cooking"))),
)

-->
```kotlin
// クライアントが見つけるカードで、拡張カードが存在することを通知する
val publicCard = agentCard.copy(
    capabilities = agentCard.capabilities.copy(extendedAgentCard = true)
)

val extendedCard = publicCard.copy(
    skills = publicCard.skills + AgentSkill(
        id = "meal-planning",
        name = "Meal planning",
        description = "Plans the meals of a week for subscribed users",
        tags = listOf("cooking", "planning"),
    )
)

val a2aServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = publicCard,
    agentCardExtended = extendedCard,
)
```
<!--- KNIT example-agent-to-agent-server-03.kt -->

サーバーは、次の場合に GetExtendedAgentCard を失敗させます:

* カードが `extendedAgentCard` を宣言していない場合: リクエストは非サポート操作として失敗します。
* カードが宣言しているものの、`agentCardExtended` が設定されていない場合: リクエストは「extended agent card not configured（拡張エージェントカードが構成されていません）」エラーで失敗します。

デフォルトでは、サーバーはサーバーを呼び出し可能な全員に拡張カードを返します。
認証されたクライアントのみに制限するには、`checkRequest` で `GetExtendedAgentCard` を認可してください。[セキュリティ](security.md#authorize-the-operations) を参照してください。
他の操作とは異なり、GetExtendedAgentCard はカードで必須とマークされた拡張機能を要求しないため、クライアントは拡張カードからどの拡張機能をアクティブにすべきかを知ることができます。

## A2AServer の拡張 {id="extending-a2aserver"}

`A2AServer` は `open` クラスであり、2つのレベルでカスタマイズできます:

* [フック](#hooks): 多くの操作で共有される動作を定義する `protected open` メンバーです。
* [プロトコルメソッド](#protocol-methods): `A2AServer` が実装するすべての操作も `open` であるため、個々の操作をカスタマイズできます。

### フック {id="hooks"}

フックおよびサーバーを停止する2つのパブリックな `open` メソッドは以下のとおりです:

| メンバー | 用途 |
|---|---|
| `checkRequest(method, ctx)` | すべての操作の前に実行されます。リクエストの認可に使用します。[セキュリティ](security.md) を参照してください。デフォルト実装では必須の拡張機能をチェックするため、このチェックを維持するには `super` を呼び出してください。 |
| `failureMessage(taskId, contextId, error)` | サーバーが失敗としてマークしたタスクのステータスメッセージを構築します。[失敗](agent-executor.md#failures) を参照してください。 |
| `validatePushNotificationConfig(config, ctx)` | 許可リストにない Webhook URL など、不要なプッシュ通知設定を拒否します。[設定の検証](push-notifications.md#validate-the-configs) を参照してください。 |
| `shutdown(gracePeriod)` および `cancel(cause)` | サーバーを停止します。ターンおよびリクエストの受け付けを停止するのは `super` のみであるため、オーバーライドでは必ず `super` を呼び出す必要があります。[シャットダウン](shutdown.md) を参照してください。 |

<!--- INCLUDE
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.transport.A2AMethod
import ai.koog.a2a.transport.ServerCallContext
import kotlin.time.Duration

-->
```kotlin
class MyA2AServer(
    agentExecutor: AgentExecutor,
    agentCard: AgentCard,
) : A2AServer(agentExecutor, agentCard) {
    override suspend fun checkRequest(method: A2AMethod, ctx: ServerCallContext) {
        super.checkRequest(method, ctx) // 必須の拡張機能チェックを維持

        // 認可など、すべての操作に対する独自のチェック
    }

    override suspend fun shutdown(gracePeriod: Duration) {
        super.shutdown(gracePeriod) // 必須: ターンおよびリクエストの受け付けを停止

        // 独自のリソースを解放
    }
}
```
<!--- KNIT example-agent-to-agent-server-04.kt -->

### プロトコルメソッド {id="protocol-methods"}

`A2AServer` は、トランスポートがすべてのリクエストに対して呼び出す `RequestHandler` インターフェースのすべてのメソッドを実装しており、それらはすべて `open` です:

| メソッド | 操作 |
|---|---|
| `onSendMessage(request, ctx)` および `onSendMessageStreaming(request, ctx)` | SendMessage および SendStreamingMessage |
| `onGetTask(request, ctx)`, `onListTasks(request, ctx)` | GetTask および ListTasks |
| `onCancelTask(request, ctx)` | CancelTask |
| `onSubscribeToTask(request, ctx)` | SubscribeToTask |
| `onCreateTaskPushNotificationConfig`, `onGetTaskPushNotificationConfig`, `onListTaskPushNotificationConfigs`, `onDeleteTaskPushNotificationConfig` | プッシュ通知設定の各操作 |
| `onGetExtendedAgentCard(request, ctx)` | GetExtendedAgentCard |

特定の操作に対してのみユーザーを必須にする場合や、特定の操作でのみ呼び出しコンテキストにデータを追加する場合など、その操作のみをカスタマイズするにはメソッドをオーバーライドします。

#### フックかメソッドか {id="hook-or-method"}

* すべての操作に適用されるルールには `checkRequest` を使用します。
  これはリクエスト自体ではなく、操作 (`A2AMethod`) と呼び出しコンテキストのみを受け取るため、メソッドとコンテキストの状態に基づいて判断できます。
* 一部の操作にのみカスタマイズが必要な場合、リクエスト自体が必要な場合、またはサーバーが使用する前に操作の呼び出しコンテキストを変更したい場合は、メソッドをオーバーライドします。

#### オーバーライドで維持すべき事項 {id="what-an-override-must-keep"}

[`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) API リファレンスの「Extending」セクションに、これらのルールがまとめられています。

* **`super` を呼び出すこと。**
  `super` 内のサーバーコードは、サーバーがシャットダウンされていないことを確認し、`checkRequest` を呼び出し、リクエストを検証し、タスクのターンを管理し、呼び出しコンテキストを使用してストレージ経由で呼び出しデータの読み書きを行います。
  オーバーライドで `super` を呼び出さない場合、これらは一切実行されません。オーバーライドによって、`checkRequest` での認可を含め、操作が完全に置き換えられます。
* **変更した呼び出しコンテキストを `super` に渡すこと。**
  `ServerCallContext` は不変（イミュータブル）であるため、`copy(state = ctx.state + (key to value))` で新しいコンテキストを派生させます。ここで `key` は `StateKey` です。[呼び出しコンテキスト](transport.md#call-context) を参照してください。
  `super` に渡したコンテキストは、`checkRequest`、ストレージ、およびエージェント (`RequestContext.callContext`) が参照するものになります。
  意図的でない限り、`tenant` を変更しないでください。サーバーとそのストレージはテナントによってデータをスコープ分けします。
* **`super` より前のコードが先に実行されること。**
  これはシャットダウンチェックや `checkRequest` より前に実行されます。
* **A2A 例外で拒否すること。**
  トランスポートは `A2AException` をそのエラーコードとともに返答します。
  ユーザーが存在しない場合は `A2AUnauthenticatedException` を、その操作の呼び出しが許可されていないユーザーの場合は `A2APermissionDeniedException` を使用してください。[セキュリティ](security.md#authentication-errors) および [エラー](../errors.md) を参照してください。
* **ストリーミングメソッドはコールドな `Flow` を返すこと。**
  `onSendMessageStreaming` および `onSubscribeToTask` は `suspend` 関数ではなく、トランスポートがフローを collect するまで何も実行されません。
  呼び出しからスローされたエラー、または最初のイベントの前にフローを失敗させるエラーは、ストリームではなく通常のエラーレスポンスになります。
  ストリームが開始される前に中断（suspend）処理を行いたい場合は、独自にフローを構築してください:
  `flow { /* 独自の suspend コード */; emitAll(super.onSubscribeToTask(request, ctx)) }`
* **`onSendMessage` は `onSendMessageStreaming` を呼び出さないこと。**
  これら2つのメソッドはサーバーの内部コードのみを共有しているため、メッセージ送信の両方の方法をカスタマイズするには両方をオーバーライドしてください。

以下の例では、`onCancelTask` にのみ認証済みユーザーを要求し、エージェントが読み取れるように両方の SendMessage メソッドの呼び出しコンテキストに値を追加します。
ユーザーはルートがコンテキストに設定した状態から取得されます。[セキュリティ](security.md#pass-the-user-to-the-server) を参照してください。

<!--- INCLUDE
import ai.koog.a2a.exceptions.A2AUnauthenticatedException
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.CancelTaskRequest
import ai.koog.a2a.model.Event
import ai.koog.a2a.model.ResponseEvent
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.transport.ServerCallContext
import ai.koog.a2a.transport.StateKey
import kotlinx.coroutines.flow.Flow

data class AuthenticatedUser(val id: String)

val UserKey = StateKey<AuthenticatedUser>("authenticated_user")

fun planOf(user: AuthenticatedUser?): String = if (user == null) "free" else "pro"

-->
```kotlin
// サーバーがエージェントのために呼び出しコンテキストに追加する、呼び出し元のプラン
val PlanKey = StateKey<String>("plan")

class PlanA2AServer(
    agentExecutor: AgentExecutor,
    agentCard: AgentCard,
) : A2AServer(agentExecutor, agentCard) {
    // タスクのキャンセルのみユーザーを要求し、他の操作はオープンのまま
    override suspend fun onCancelTask(request: CancelTaskRequest, ctx: ServerCallContext): Task {
        if (ctx.getFromStateOrNull(UserKey) == null) {
            throw A2AUnauthenticatedException("Authentication required to cancel a task")
        }
        return super.onCancelTask(request, ctx) // 検証、ターン、ストレージのスコープ分けを維持
    }

    // どちらのメッセージ送信方法でも呼び出しコンテキストにプランを設定
    override suspend fun onSendMessage(request: SendMessageRequest, ctx: ServerCallContext): ResponseEvent =
        super.onSendMessage(request, ctx.withPlan())

    override fun onSendMessageStreaming(request: SendMessageRequest, ctx: ServerCallContext): Flow<Event> =
        super.onSendMessageStreaming(request, ctx.withPlan())

    private fun ServerCallContext.withPlan(): ServerCallContext =
        copy(state = state + (PlanKey to planOf(getFromStateOrNull(UserKey))))
}

class PlanAwareAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // サーバーが追加した値を読み取る
        val plan = context.callContext.getFromState(PlanKey)

        eventProcessor.sendMessage(
            eventProcessor.agentMessage(listOf(TextPart("Your plan: $plan")), taskId = null)
        )
    }
}
```
<!--- KNIT example-agent-to-agent-server-05.kt -->

## 次のステップ {id="whats-next"}

* サーバーを Ktor にマウントし、ルートを設定する: [HTTP トランスポート](transport.md)
* エージェントのロジックを実装する: [Agent executor](agent-executor.md)
* [セキュリティ](security.md) でサーバーを保護し、[シャットダウン](shutdown.md) で正常に停止する
* A2A 経由で Koog エージェントを提供する: [A2A と Koog の統合](../a2a-koog-integration.md)
* クライアントが受け取るエラーコードを確認する: [エラー](../errors.md)
* [A2A クライアント](../client/index.md) でサーバーを呼び出す