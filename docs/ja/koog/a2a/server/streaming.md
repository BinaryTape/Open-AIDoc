---
status: beta
---

# レスポンスとストリーミング

--8<-- "versioning-snippets.md:beta"

クライアントは、メッセージの結果を次の3つの方法で取得できます：単一のレスポンス（SendMessage）、イベントのストリーム（SendStreamingMessage および SubscribeToTask）、またはプッシュ通知です。
このページでは、最初の2つのケースでサーバーが送信する内容と、クライアントのストリーム読み取りが遅すぎる場合に何が起きるかについて説明します。プッシュ通知については、[プッシュ通知](push-notifications.md)を参照してください。

コントラクトは、[`A2AServer.onSendMessage`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSendMessage)、[`onSendMessageStreaming`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSendMessageStreaming)、および [`onSubscribeToTask`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSubscribeToTask) のAPIリファレンスに記載されています。

## SendMessage {id="sendmessage"}

SendMessage は[ターン](agent-executor.md#turns)を開始し、次のいずれかをレスポンスとして返します：

* リクエストの内容にかかわらず、エージェントが送信する `Message`。
* クライアントが `returnImmediately` を `true` に設定している場合：ターンの最初のタスクイベント後のタスク。
* それ以外の場合：終端状態（terminal state）または中断状態（interrupted state：`TASK_STATE_INPUT_REQUIRED` または `TASK_STATE_AUTH_REQUIRED`）の最初の時点、あるいはターン終了時のタスク（どちらか早い方）。このブロッキングモードがデフォルトです。

レスポンスに含まれるタスクは、GetTask が読み取るのと同様に、タスクストレージから読み取られます。
レスポンスが返された後も、エージェントは実行を継続します。

レスポンスの準備ができる前にサーバーがシャットダウンされた場合、リクエストは内部エラー（internal error）で失敗します。
[シャットダウン](shutdown.md)を参照してください。

## 履歴の長さ（History length） {id="history-length"}

`historyLength` フィールドは、サーバーが返すタスクの履歴を制限します：
`null`（未設定）は無制限、`0` は履歴を破棄、`N` は最新の `N` 件のメッセージを保持します。
負の値は、無効なパラメータエラー（invalid params error）として拒否されます。

これは GetTask、ListTasks、および SendMessage と SendStreamingMessage の `configuration` で受け入れられます。
ストリーム内では、最初のイベントを含むすべての `Task` イベントの履歴を制限します。
SubscribeToTask には `historyLength` はありません。その最初のイベントは、完全な履歴を持つタスクになります。

サーバーはタスク自体をトリム（切り詰め）しません。[`TaskStorage`](storage.md#task-storage) がタスクを読み取るときに制限を適用するため、カスタムストレージも同様に行う必要があります。

## SendStreamingMessage {id="sendstreamingmessage"}

SendStreamingMessage は、SendMessage と同様にターンを実行し、イベントの完了を待機する代わりにストリーミングします。
クライアントはカード内で `streaming` 機能を必要とし、アプリケーションには Ktor の `SSE` プラグインが必要です。
[Ktor でトランスポートをマウントする](transport.md#mount-the-transport-in-ktor)を参照してください。

* 既存のタスクに対するメッセージの場合、ストリームはターン前の状態で保存されているタスクから開始されます。新規タスクの場合、エージェントの最初のイベント（`Task` または `Message`）から開始されます。
* ストリームは、以下のうち最も早い時点で終了します：
    * エージェントの `Message`
    * サーバーが設定する `TASK_STATE_FAILED` および `TASK_STATE_CANCELED` を含む、タスクの終端状態
    * その時点のタスクの状態にかかわらず、ターンの終了
* ターンが継続している間は、中断状態になってもストリームは終了しません。
  エージェントがクライアントを待機しているときにストリームを終了するには、[Agent executor](agent-executor.md#end-the-turn-in-a-final-state) で説明されているように、その状態でターンを終了してください。
  別の状態で終了したストリームでは、クライアントが対処すべき状態が残されないため、クライアントは GetTask または SubscribeToTask を呼び出す必要があります。
* サポートされていない操作など、リクエスト自体のエラーはストリームではなく通常の JSON-RPC レスポンスになります。
  シャットダウンなど、最初のイベント以降のエラーは、ストリームの最後のイベントになります。
  [エラー](../errors.md)を参照してください。

クライアントが切断してもタスクはキャンセルされません。エージェントは処理を続行し、そのイベントは引き続き保存されます。

## SubscribeToTask {id="subscribetotask"}

SubscribeToTask を使用すると、クライアントは自身が開始していないタスクを追跡したり、タスクの追跡を再開したりできます。

* ストリームは現在のタスクから開始され、その後のタスクのすべてのイベントを配信します。
* SendStreamingMessage とは異なり、ターンの終了時や中断状態では終了しません。
  ターンをまたいでタスクを追跡し、終端状態で終了します。
  また、入力を待機しているタスクなど、ターンが実行されていない場合でも機能します。
* タスクが存在しない場合、またはすでに終端状態にある場合、リクエストはストリームが開始される前に失敗します。

## 読み取りが遅いクライアント（Slow clients） {id="slow-clients"}

すべてのストリームには独自のイベントキューがあります。エージェントがイベントを送信すると、サーバーはそれを保存し、すべてのストリームが同じ順序でイベントを受信できるように、タスクのすべてのストリームのキューに追加します。
読み取りが十分に速くないクライアントは、自身のキューをいっぱいにします。
その場合にサーバーが何を行うかは、`A2AServer` の `streamDelivery` パラメータによって決まります：

| 設定 | キューがいっぱいになった場合の動作 |
|---------------------------------------|--------------------------------------------------------------------------------------------------------------------------------|
| `StreamDeliveryConfig.Evict`（デフォルト） | エージェントは `timeout` の間待機し、その後サーバーはまだいっぱいになっているストリームをエラーで終了します。タスクは続行されます。 |
| `StreamDeliveryConfig.Suspend` | エージェントはクライアントが読み取るまで待機します。イベントが破棄されることはありません。 |

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.StreamDeliveryConfig
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import kotlin.time.Duration.Companion.seconds

val agentExecutor = object : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

val agentCard = AgentCard(
    name = "Report Agent",
    description = "An agent that writes reports",
    version = "1.0.0",
    supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a", TransportProtocol.JSONRPC, "1.0")),
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = emptyList(),
)

-->
```kotlin
// クライアントが追いつくのを10秒待機し、ストリームあたり最大128件のイベントをキューイングする
val evictingServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    streamDelivery = StreamDeliveryConfig.Evict(capacity = 128, timeout = 10.seconds),
)

// イベントを決して破棄しない: エージェントは遅れているクライアントを待機する
val suspendingServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    streamDelivery = StreamDeliveryConfig.Suspend(capacity = 16),
)
```
<!--- KNIT example-agent-to-agent-streaming-01.kt -->

### Evict {id="evict"}

`Evict(capacity = 64, timeout = 30.seconds)` がデフォルトです。
タイムアウトはイベントごとであり、すべてのストリームで共有されます。停滞しているストリームがいくつあっても、1つのイベントの送信は最大で `timeout` だけ待機し、その時点でまだいっぱいのストリームはすべて退去（evict）されます。

退去されたストリームのクライアントも、それ以前にキューイングされていたイベントは順序どおりに受信します。
その後、ストリームは「Stream closed because the client is not reading events fast enough; resubscribe with SubscribeToTask or call GetTask」という内部エラー（`-32603`）で失敗します。
このエラーには、reason が `SLOW_CONSUMER` で、メタデータの `taskId` キーにタスクの ID を持つ `google.rpc.ErrorInfo` の詳細が含まれます。
タスク、エージェント、およびタスクの他のストリームは影響を受けません。

退去によってタスクの終端イベントが遮断される可能性があるため、退去後にクライアントが最終状態を確認するには GetTask または SubscribeToTask を使用するしかありません。
ストレージがタスクのイベントの書き込みに失敗し、サーバーがその書き込みが適用されたかどうかを判断できない場合にも、reason が `STREAM_INTERRUPTED` である同様のエラーによってタスクのストリームが終了します。

### Suspend {id="suspend"}

`Suspend(capacity = 0)` はイベントを決して破棄しません。
デフォルトのキャパシティ 0 では、エージェントはイベントごとにすべてのクライアントを待機します。
接続を維持したまま読み取りを停止したクライアントがあると、そのクライアントが読み取るか、切断されるか、サーバーがシャットダウンするまで、タスク全体が一時停止します。この一時停止は以下に影響します：

* エージェントおよびそのタスクの他のすべてのストリーム
* CancelTask、後続のメッセージ、およびそのタスクに対する新しい SubscribeToTask リクエスト
* ターンの終了

他のタスクは影響を受けません。
`Suspend` は、クライアントが確実に読み取ると信頼できる場合、またはストリームを失うことがタスクを一時停止することよりも悪い場合にのみ使用してください。

### クライアント側でのリカバリ {id="recover-on-the-client"}

クライアントは、現在のタスクを読み取る GetTask、または現在のタスクから再開する SubscribeToTask を使用して、退去または中断されたストリームからリカバリします。
クライアントはエラーの詳細から状況を判別できます。
タスクが停止するまで追跡する例については、[終了したストリームからのリカバリ](../client/calls.md#recover-from-an-ended-stream)を参照してください。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.exceptions.A2AInternalErrorException
import ai.koog.a2a.exceptions.ErrorInfo
import ai.koog.a2a.model.GetTaskRequest
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task

-->
```kotlin
suspend fun sendAndReadTask(client: A2AClient, request: SendMessageRequest): Task? {
    var taskId: String? = null

    try {
        client.sendMessageStreaming(request).collect { event ->
            taskId = event.taskId ?: taskId
            println("Received an event of the task $taskId")
        }
    } catch (e: A2AInternalErrorException) {
        val isSlowConsumer = e.details.filterIsInstance<ErrorInfo>().any { it.reason == "SLOW_CONSUMER" }
        if (!isSlowConsumer) throw e
    }

    // タスクが終端状態になる前にストリームが終了するか、退去される可能性があるため、現在の状態のタスクを読み取る
    return taskId?.let { client.getTask(GetTaskRequest(id = it)) }
}
```
<!--- KNIT example-agent-to-agent-streaming-02.kt -->

## 影響を受けないもの {id="what-is-not-affected"}

* SendMessage リクエスト（ブロッキングまたは `returnImmediately` を伴う）は決して退去されません。サーバーはプロセス内でそのイベントを読み取り、`streamDelivery` の設定にかかわらず常に待機します。
* プッシュ通知には独自のキューがあり、ストリームを待機することも、ストリームを待たせることもありません。[プッシュ通知](push-notifications.md#delivery)を参照してください。

## 切断されたクライアントの検出 {id="detect-disconnected-clients"}

サーバーは、ストリームのクライアントへの書き込みが失敗したときに初めて、そのクライアントが存在しなくなったことを検知します。
アイドル状態のストリームを解放するには、SSE ハートビートを有効にしてください。[SSE ハートビート](transport.md#sse-heartbeat)を参照してください。