---
status: beta
---

# A2A と Koog の統合

--8<-- "versioning-snippets.md:beta"

Koog は、A2A プロトコルと Koog エージェントを以下の 2 つの方向で統合します：

* **A2A 経由で Koog エージェントを提供する。** A2A [エージェントエグゼキューター](server/agent-executor.md)内で Koog エージェントを実行し、任意の A2A クライアントがそれと通信できるようにします。
* **Koog エージェントから A2A エージェントを呼び出す。** Koog エージェントに一連の [A2A クライアント](client/index.md)を提供し、そのノードがリモートの A2A エージェントにメッセージを送信できるようにします。

この統合は、2 つのエージェント機能（agent features）と一連のメッセージコンバーターで構成されています。
ノードは追加されません。[独自のノードを作成する](#write-your-own-nodes)で説明されているように、ワークフローに必要なノードを作成します。
このページでは、[A2A サーバー](server/index.md)と [A2A クライアント](client/index.md)のセットアップ方法を理解していることを前提としています。
まだセットアップしたことがない場合は、[Getting started](getting-started.md) から始めてください。

| モジュール | 目的 |
|------------------------------|---------------------------------------------------------------------------------------------------|
| `agents-features-a2a-server` | `A2AAgentServer` 機能：エージェントのノードに、エージェントが実行されている A2A ターンへのアクセスを提供します。 |
| `agents-features-a2a-client` | `A2AAgentClient` 機能：エージェントのノードに、一連の `A2AClient` へのアクセスを提供します。 |
| `agents-features-a2a-core`   | A2A メッセージと Koog メッセージ間のコンバーター。両方の機能モジュールに含まれています。 |

## 依存関係 {id="dependencies"}

A2A の依存関係は `koog-agents` には**含まれていません**。ユースケースに応じたモジュールを `build.gradle.kts` に追加してください。

A2A 経由で Koog エージェントを提供する場合：

```kotlin
dependencies {
    // Koog A2A サーバー統合機能。A2A サーバーとコンバーターが含まれます
    implementation("ai.koog:agents-features-a2a-server:$koogVersion")

    // HTTP JSON-RPC トランスポート
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor サーバーエンジン（ニーズに合わせて選択）およびストリーミング用の Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

Koog エージェントから A2A エージェントを呼び出す場合：

```kotlin
dependencies {
    // Koog A2A クライアント統合機能。A2A クライアントとコンバーターが含まれます
    implementation("ai.koog:agents-features-a2a-client:$koogVersion")

    // HTTP JSON-RPC トランスポート
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor クライアントエンジン（ニーズに合わせて選択）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## A2A 経由で Koog エージェントを提供する {id="serve-a-koog-agent-over-a2a"}

[`A2AAgentServer`](api:agents-features-a2a-server::ai.koog.agents.a2a.server.feature.A2AAgentServer) 機能は、エージェントが実行されている A2A ターンの 2 つのオブジェクトを保持します：

* `context`：リクエスト、コンテキスト ID とタスク ID、およびメッセージがタスクを継続している場合は保存されたタスクを含む [`RequestContext`](api:a2a-server::ai.koog.a2a.server.turn.RequestContext)。
* `eventProcessor`：エージェントがイベントを送信する先の [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor)。

エージェントの任意のノードは、`withA2AAgentServer { context / eventProcessor }` を使用してこれらを読み取ることができます。
コンテキストとプロセッサーが提供する機能の詳細については、[Agent executor](server/agent-executor.md) を参照してください。

### エグゼキューターに機能をインストールする {id="install-the-feature-in-an-executor"}

ターンとは `AgentExecutor.execute` の 1 回の呼び出しであるため、機能はエグゼキューターからインストールする必要があります。各ターンに対してエージェントを作成し、そのターンの `context` と `eventProcessor` で `A2AAgentServer` をインストールし、エージェントを完了まで実行します。
機能は単一のターンにバインドされているため、複数のターン間で 1 つのエージェントを共有しないでください。

以下の例では、次のセクションで定義されているグラフ戦略（graph strategy）を持つエージェントを使用しています。

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.agents.a2a.server.feature.A2AAgentServer
import ai.koog.agents.core.agent.AIAgent
import ai.koog.agents.core.dsl.builder.strategy
import ai.koog.prompt.executor.clients.openai.OpenAIModels
import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor

val a2aStrategy = strategy<String, String>("a2a-agent") {
    nodeStart then nodeFinish
}

-->
```kotlin
class KoogAgentExecutor : AgentExecutor {
    private val promptExecutor = simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY"))

    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // このターンの context と event processor を取得できるように、各ターンごとにエージェントを作成します
        val agent = AIAgent(
            promptExecutor = promptExecutor,
            llmModel = OpenAIModels.Chat.GPT4o,
            strategy = a2aStrategy,
        ) {
            install(A2AAgentServer) {
                this.context = context
                this.eventProcessor = eventProcessor
            }
        }

        // execute が戻るとターンが終了するため、エージェントを完了まで実行します
        agent.run(context.params.message.parts.filterIsInstance<TextPart>().joinToString("\n") { it.text })
    }
}
```
<!--- KNIT example-agent-to-agent-koog-integration-01.kt -->

### ノードからイベントを送信する {id="send-events-from-nodes"}

エージェントは、ノードからイベントを送信することによって進捗をクライアントに報告します。
イベントのルールは、他のすべての[エグゼキューター](server/agent-executor.md#send-events)と同じです：

* エージェントが終了する前に、`TASK_STATE_COMPLETED` などの終了タスク状態、または `TASK_STATE_INPUT_REQUIRED` などの中断状態を送信します。
* `Message` による応答はターンを終了し、タスクを継続しないターンに対してのみ許可されます。

イベントを送信する便利な方法は、**ノードファクトリ**（node factory）です。これはノードを返す関数であり、複数の戦略で再利用できます。以下のファクトリは、エージェントが作業を開始したときにタスクを作成し、エージェントの回答でタスクを完了します。

<!--- INCLUDE
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask
import ai.koog.agents.a2a.server.feature.withA2AAgentServer
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node

-->
```kotlin
fun nodeStartA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { input ->
        withA2AAgentServer {
            eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)
        }
        input
    }

fun nodeCompleteA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { answer ->
        withA2AAgentServer {
            eventProcessor.sendStatusUpdate(
                TaskState.TASK_STATE_COMPLETED,
                eventProcessor.agentMessage(listOf(TextPart(answer))),
            )
        }
        answer
    }
```
<!--- KNIT example-agent-to-agent-koog-integration-02.kt -->

実際の処理を行うノードとともに、戦略内でこれらのファクトリを使用します：

<!--- INCLUDE
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node
import ai.koog.agents.core.dsl.builder.strategy

fun nodeStartA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> = node(name) { it }

fun nodeCompleteA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> = node(name) { it }

-->
```kotlin
val a2aStrategy = strategy<String, String>("a2a-agent") {
    val startTask by nodeStartA2ATask()

    val askLLM by node<String, String> { question ->
        llm.writeSession {
            appendPrompt { user(question) }
            requestLLMWithoutTools().textContent()
        }
    }

    val completeTask by nodeCompleteA2ATask()

    nodeStart then startTask then askLLM then completeTask then nodeFinish
}
```
<!--- KNIT example-agent-to-agent-koog-integration-03.kt -->

### エグゼキューターを提供する {id="serve-the-executor"}

[Getting started](getting-started.md#serve-the-agent-over-http) とまったく同様に、エグゼキューターを `A2AServer` に渡し、HTTP 経由で提供します。
サーバーのオプションについては、[A2A server](server/index.md) を参照してください。

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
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
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

class KoogAgentExecutor : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

private val agentCard = AgentCard(
    name = "Koog Agent",
    description = "A Koog agent served over A2A",
    version = "1.0.0",
    supportedInterfaces = listOf(
        AgentInterface(
            url = "http://localhost:9999/a2a",
            protocolBinding = TransportProtocol.JSONRPC,
            protocolVersion = "1.0",
        )
    ),
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = listOf(
        AgentSkill(
            id = "answer",
            name = "Answer",
            description = "Answers questions",
            tags = listOf("answer"),
        )
    ),
)

-->
```kotlin
fun main() {
    val a2aServer = A2AServer(
        agentExecutor = KoogAgentExecutor(),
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
<!--- KNIT example-agent-to-agent-koog-integration-04.kt -->

### 会話を保持する {id="keep-the-conversation"}

A2A サーバーはエージェントの会話を保持せず、この機能も保持しません。
エージェントがメッセージを跨いだメモリを必要とする場合は、`simplejoke` および `advancedjoke` の[サンプル](#examples)のように、エグゼキューター内のターンのコンテキストに [`ContextMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.ContextMessageStorage) をバインドし、ノードに渡します。
以下のコンバーターは、保存された A2A メッセージをプロンプト用の Koog メッセージに変換します。
ストレージ自体については、[Conversation memory](server/agent-executor.md#conversation-memory) を参照してください。

<!--- CLEAR -->

## Koog エージェントから A2A エージェントを呼び出す {id="call-a2a-agents-from-a-koog-agent"}

[`A2AAgentClient`](api:agents-features-a2a-client::ai.koog.agents.a2a.client.feature.A2AAgentClient) 機能は、任意の agent ID をキーとする [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient) のマップを保持します。
エージェントの任意のノードは、`withA2AAgentClient { a2aClientOrThrow(agentId) }` でクライアントを取得できます。この ID でクライアントが登録されていない場合、`NoSuchElementException` がスローされます。

[A2A client](client/index.md) で説明されているように、クライアントの作成と設定は開発者自身が行い、クローズも自身で行います（この機能はそれらをクローズしません）。
[Calls and streaming](client/calls.md) で説明されているようにクライアントを使用してください。

以下の例では、リモートエージェントに質問を送信してその回答のテキストを返すノードファクトリ、それを使用する戦略、およびクライアントがインストールされたエージェントを作成しています。
リモートエージェントは `Message` または `Task` のいずれかで応答するため、ノードは両方を処理します。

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
import ai.koog.agents.a2a.client.feature.A2AAgentClient
import ai.koog.agents.a2a.client.feature.a2aClientOrThrow
import ai.koog.agents.a2a.client.feature.withA2AAgentClient
import ai.koog.agents.core.agent.AIAgent
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node
import ai.koog.agents.core.dsl.builder.strategy
import ai.koog.prompt.executor.clients.openai.OpenAIModels
import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
@OptIn(ExperimentalUuidApi::class)
fun nodeAskA2AAgent(agentId: String, name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { question ->
        withA2AAgentClient {
            val request = SendMessageRequest(
                message = Message(
                    messageId = Uuid.random().toString(),
                    role = Role.ROLE_USER,
                    parts = listOf(TextPart(question)),
                )
            )

            val parts = when (val response = a2aClientOrThrow(agentId).sendMessage(request)) {
                is Message -> response.parts
                is Task -> response.status.message?.parts.orEmpty()
            }

            parts.filterIsInstance<TextPart>().joinToString("\n") { it.text }
        }
    }

val askRemoteStrategy = strategy<String, String>("ask-remote-agent") {
    val askJokeAgent by nodeAskA2AAgent("jokes")

    val retell by node<String, String> { joke ->
        llm.writeSession {
            appendPrompt { user("Retell this joke in one sentence: $joke") }
            requestLLMWithoutTools().textContent()
        }
    }

    nodeStart then askJokeAgent then retell then nodeFinish
}

suspend fun main() {
    val agentCard = UrlAgentCardResolver(baseUrl = "http://localhost:9999").use { it.resolve() }
    val agentInterface = agentCard.supportedInterfaces.first {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    }
    val transport = HttpJsonRpcClientTransport(agentInterface)

    A2AClient(card = agentCard, transport = transport).use { jokeClient ->
        val agent = AIAgent(
            promptExecutor = simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY")),
            llmModel = OpenAIModels.Chat.GPT4o,
            strategy = askRemoteStrategy,
        ) {
            install(A2AAgentClient) {
                a2aClients = mapOf("jokes" to jokeClient)
            }
        }

        println(agent.run("Tell me a joke about Kotlin"))
    }
}
```
<!--- KNIT example-agent-to-agent-koog-integration-05.kt -->

## 独自のノードを作成する {id="write-your-own-nodes"}

機能によって A2A ターンや A2A クライアントへのアクセスが提供されますが、Koog エージェントがそれらを使って何を行うかはワークフローに依存します。
そのため、この統合にはあらかじめ用意されたノードは含まれていません。エージェントに合わせて調整したノードやノードファクトリ関数を作成し、その中にエージェント固有の A2A 処理を記述してください。
0.3 統合の `nodeA2A*` ノードを使用していた場合は、[0.3 からの移行](migration-from-v0_3.md#koog-agent-features)を参照してください。
ノードは通常の Koog ノードであるため、[カスタムノード](../custom-nodes.md)のすべての内容が適用されます。

A2A を提供するエージェントのノードは、通常、次のいずれかを行います：

* リクエストの読み取り: `withA2AAgentServer { context.params.message }`、または `withA2AAgentServer { context.task }` による保存されたタスクの読み取り。
* 過去のメッセージをプロンプトに読み込み、[`toKoogMessage`](#convert-messages) で変換する。
* イベントの送信: タスクの作成、ステータスの変更、アーティファクトの送信、またはメッセージによる応答。
* クライアントに追加の入力を要求し、ターンを終了する。

以下のファクトリは、最後の 3 つ（タスク履歴の読み込み、アーティファクトとしての結果の送信、クライアントへの質問）を示しています。

<!--- INCLUDE
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendArtifact
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.agents.a2a.core.toKoogMessage
import ai.koog.agents.a2a.server.feature.withA2AAgentServer
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node

-->
```kotlin
// メッセージがタスクを継続している場合、タスクの履歴をプロンプトに追加する
fun nodeLoadA2ATaskHistory(name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { input ->
        val task = withA2AAgentServer { context.task }

        if (task != null) {
            val history = (task.history.orEmpty() + listOfNotNull(task.status.message)).map { it.toKoogMessage() }

            llm.writeSession {
                appendPrompt { messages(history) }
            }
        }

        input
    }

// 結果をタスクのアーティファクトとして送信し、後続に渡す
fun nodeSendA2AArtifact(artifactId: String, name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { result ->
        withA2AAgentServer {
            eventProcessor.sendArtifact(parts = listOf(TextPart(result)), artifactId = artifactId)
        }
        result
    }

// クライアントに質問する。ターンが中断状態で終了するため、エージェントはこのノードの後に終了する必要がある
fun nodeAskA2AUser(name: String? = null): AIAgentNodeDelegate<String, Unit> =
    node(name) { question ->
        withA2AAgentServer {
            eventProcessor.sendStatusUpdate(
                TaskState.TASK_STATE_INPUT_REQUIRED,
                eventProcessor.agentMessage(listOf(TextPart(question))),
            )
        }
    }
```
<!--- KNIT example-agent-to-agent-koog-integration-06.kt -->

`advancedjoke` の[サンプル](#examples)は、このようなノードを完全なグラフ戦略として組み合わせています。リクエストを分類し、タスクを作成し、`TASK_STATE_INPUT_REQUIRED` で説明を求め、ジョークをアーティファクトとして配信します。

<!--- CLEAR -->

## メッセージの変換 {id="convert-messages"}

`agents-features-a2a-core` モジュールは、A2A メッセージと Koog メッセージの間を変換します。
これは、A2A メッセージを LLM プロンプトに入力したり、LLM のレスポンスを A2A メッセージに変換したりするために必要です。

| 関数 | 動作 |
|-------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| [`A2AMessage.toKoogMessage()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toKoogMessage)                     | A2A メッセージを Koog の `Message.User` または `Message.Assistant` に変換します。 |
| [`Message.toA2AMessage()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toA2AMessage)                          | Koog の `Message.User` または `Message.Assistant` を A2A メッセージに変換します。 |
| [`Part.toKoogPart()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toKoogPart)                                 | 1 つの A2A パートを Koog コンテンツパートに変換します。 |
| [`MessagePart.ContentPart.toA2APart()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toA2APart)                | 1 つの Koog コンテンツパートを A2A パートに変換します。 |

`A2AMessage` は `ai.koog.a2a.model.Message` の型エイリアスであり、Koog の `Message` との衝突を回避します。

### ロール {id="roles"}

| A2A ロール | Koog メッセージ |
|-------------------|---------------------|
| `ROLE_USER`       | `Message.User`      |
| `ROLE_AGENT`      | `Message.Assistant` |
| `ROLE_UNSPECIFIED` | 変換不可：`toKoogMessage` は `IllegalArgumentException` をスローします |

`toA2AMessage` は、`Message.User` および `Message.Assistant` 以外の Koog メッセージに対して `IllegalArgumentException` をスローします。
メッセージのコンテンツパート（テキストおよび添付ファイル）のみを変換します。

### パート {id="parts"}

パートは 1 対 1 かつ順序通りに変換されます。

| A2A パート | Koog パート |
|---------------------------|---------------------------------------------------------------------------------------------------|
| `TextPart`                | `MessagePart.Text`                                                                                |
| `filename` 付きの `TextPart` | プレーンテキストコンテンツを持つ `MessagePart.Attachment`。MIME タイプは `mediaType`、または `text/plain`。 |
| `DataPart`                | データの整形された JSON を含む `MessagePart.Text`。Koog には構造化データパートがありません。 |
| `FileBytesPart`           | バイナリコンテンツを持つ `MessagePart.Attachment` |
| `FileUrlPart`             | URL コンテンツを持つ `MessagePart.Attachment` |

ファイルの場合、MIME タイプは `mediaType`、または指定がない場合は `application/octet-stream` になります。
添付ファイルのタイプは MIME タイプに従います：

| MIME タイプ | 添付ファイルのソース |
|-----------------|--------------------------|
| `image/*`       | `AttachmentSource.Image` |
| `video/*`       | `AttachmentSource.Video` |
| `audio/*`       | `AttachmentSource.Audio` |
| その他すべて | `AttachmentSource.File`  |

プレーンテキストコンテンツを持つ添付ファイルは、常に `AttachmentSource.File` です。
添付ファイルの `format` は、`filename` に拡張子がある場合はその拡張子、そうでない場合は MIME サブタイプになります（例: `image/png` は `png`）。

逆方向の変換では、`MessagePart.Text` を `TextPart` にマッピングし、プレーンテキストコンテンツを持つ添付ファイルをその添付ファイルの `filename` と `mediaType` を持つ `TextPart` に、バイナリコンテンツを `FileBytesPart` に、URL コンテンツを `FileUrlPart` にマッピングします。

### A2A メタデータ {id="a2a-metadata"}

Koog メッセージは、A2A メッセージが持つすべての情報を保持することはできません。
コンバーターは、残りの情報を [`MessageA2AMetadata`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.MessageA2AMetadata) オブジェクトに保持し、`toKoogMessage` はそれを `MESSAGE_A2A_METADATA_KEY` キー（`a2a_metadata`）で Koog メッセージのメタデータに保存します：

| プロパティ | 内容 |
|--------------------|---------------------------------------------------------------------------------|
| `messageId`        | A2A メッセージの ID。 |
| `contextId`, `taskId` | メッセージのコンテキストとタスク。 |
| `referenceTaskIds` | メッセージが参照するタスクの ID。 |
| `metadata`         | メッセージのメタデータ。 |
| `extensions`       | メッセージの拡張機能の URI。 |
| `parts`            | Koog パートで保持できないパートの詳細（以下を参照）。 |

`parts` は Koog メッセージのコンテンツパートに対応するリストであり、`parts[i]` は i 番目のパートに属します。
各エントリは、Koog パートで保持できない `filename`、`mediaType`、および `metadata` を持つ `PartA2AMetadata`、または保存するものがない場合は `null` です。
添付ファイルになるパートについては、添付ファイル自体が独自のファイル名と MIME タイプを持つため、`metadata` のみが保存されます。

`toA2AMessage` はメタデータを再度読み込んで復元するため、メッセージはラウンドトリップ（相互変換）しても情報が維持されます。
Koog パートと保存されたエントリの両方に値がある場合は、Koog パートが優先されます。
メッセージを編集したなどの理由でコンテンツパートの数が `parts` のサイズと異なる場合、保存された `parts` は無視され、メッセージレベルのプロパティは引き続き使用されます。
`DataPart` の JSON の構造は復元されず、JSON をテキストとして持つ `TextPart` として戻ります。

Koog メッセージのメタデータは `metaInfo.getA2AMetadata()` で読み取ります。
以下の例のように、返信の ID を設定するなど、保存されているメタデータを上書きするには、`toA2AMessage(a2aMetadata)` に `MessageA2AMetadata` を渡します。
メタデータがない場合、`toA2AMessage` はランダムな `messageId` を生成します。

<!--- INCLUDE
import ai.koog.a2a.model.FileUrlPart
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.agents.a2a.core.A2AMessage
import ai.koog.agents.a2a.core.MessageA2AMetadata
import ai.koog.agents.a2a.core.getA2AMetadata
import ai.koog.agents.a2a.core.toA2AMessage
import ai.koog.agents.a2a.core.toKoogMessage
import ai.koog.prompt.message.Message
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
fun convertIncomingMessage() {
    val a2aMessage = A2AMessage(
        messageId = "message-1",
        role = Role.ROLE_USER,
        contextId = "context-1",
        parts = listOf(
            TextPart("What is on this picture?"),
            FileUrlPart(url = "https://example.com/cat.png", filename = "cat.png", mediaType = "image/png"),
        ),
    )

    // テキストパートと画像添付ファイルを持つ Message.User
    val koogMessage = a2aMessage.toKoogMessage()
    println(koogMessage)

    // MessageA2AMetadata(messageId = "message-1", contextId = "context-1", ...)
    println(koogMessage.metaInfo.getA2AMetadata())

    // 元の A2A メッセージ
    println(koogMessage.toA2AMessage())
}

@OptIn(ExperimentalUuidApi::class)
suspend fun replyWithLLMResponse(
    response: Message.Assistant,
    context: RequestContext<SendMessageRequest>,
    eventProcessor: TurnEventProcessor
) {
    val reply = response.toA2AMessage(
        a2aMetadata = MessageA2AMetadata(
            messageId = Uuid.random().toString(),
            contextId = context.contextId,
        )
    )

    eventProcessor.sendMessage(reply)
}
```
<!--- KNIT example-agent-to-agent-koog-integration-07.kt -->

## サンプル {id="examples"}

[A2A サンプル](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)は、A2A の両側で LLM を使用して Koog エージェントを実行します。
これらは OpenAI、Anthropic、および Google のモデルを使用するため、実行する前に `OPENAI_API_KEY`、`ANTHROPIC_API_KEY`、および `GOOGLE_API_KEY` 環境変数を設定してください。
一方のターミナルでサーバーを起動し、もう一方のターミナルでクライアントを起動します。

| サンプル | 内容 | 実行方法 |
|-----------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------|
| [`simplejoke`](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/simplejoke)                     | メッセージで応答し、各コンテキストの会話をメッセージストレージに保持するチャットスタイルのジョークエージェント。LLM を直接呼び出し、機能（features）を使用せずにコンバーターを使用します。 | `./gradlew runExampleSimpleJokeAgentServer`（ポート 9998）、その後 `./gradlew runExampleSimpleJokeAgentClient` |
| [`advancedjoke`](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/advancedjoke)                 | グラフ戦略と `A2AAgentServer` 機能を備えたタスクベースのジョークエージェント。説明を求め、ジョークをアーティファクトとして配信し、イベントをクライアントにストリーミングします。 | `./gradlew runExampleAdvancedJokeAgentServer`（ポート 9999）、その後 `./gradlew runExampleAdvancedJokeAgentClient` |

非推奨となった A2A 0.3 SDK のサンプルについては、[A2A 0.3 SDK ドキュメント](v0_3/index.md)で説明されています。