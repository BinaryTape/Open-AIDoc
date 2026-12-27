---
status: beta
---

# シャットダウン

--8<-- "versioning-snippets.md:beta"

`A2AServer` の停止方法には次の2つがあります。

* `shutdown(gracePeriod)` はグレースフル（正常終了）な停止方法です。処理中の作業を最大で `gracePeriod` の間待機し、サーバーがシャットダウンされると復帰する `suspend` 関数です。デフォルトの期間はゼロで、その場合は直ちにシャットダウンします。
* `cancel()` は、猶予期間なしの `shutdown()` と同様に、待機することなく即座にシャットダウンします。

仕様（コントラクト）の詳細については、[`A2AServer.shutdown`](api:a2a-server::ai.koog.a2a.server.A2AServer.shutdown) および [`A2AServer.cancel`](api:a2a-server::ai.koog.a2a.server.A2AServer.cancel) の API リファレンスを参照してください。

## グレース期間 (Grace period) {id="grace-period"}

グレース期間の開始時点から、サーバーは新しい作業を受け付けなくなります。
SendMessage、SendStreamingMessage、および新しい SubscribeToTask リクエストは、内部エラー（`-32603`）「Server is shutting down」で失敗します。これには、タスクの実行中ターンを待機しているメッセージも含まれます。
GetTask、ListTasks、CancelTask、プッシュ通知設定操作などのその他の操作は、引き続き受け付けられます。

グレース期間中、サーバーは次の項目をこの順序で待機します。

1. すべての実行中のターン（すなわち、すべての `AgentExecutor.execute` 呼び出し）が終了し、クライアントが通常のレスポンスを受信すること。
2. 保留中のすべての[プッシュ通知](push-notifications.md)が送信されること。

オープン状態の SubscribeToTask ストリームは待機しません。これらはオープンのまま維持され、実行中のターンのイベントを受信し続けます。

## サーバーがシャットダウンしたとき {id="when-the-server-shuts-down"}

両方の待機が完了するか、またはグレース期間が経過したときのいずれか早い時点で、サーバーは `cancel()` と同様にシャットダウンします。

* **オープン状態のストリームが終了します。**
  タスクの終端状態（terminal state）をすでに配信済みのストリームは正常に終了します。
  それ以外のストリームは最後のイベントとして内部エラー「Server is shut down」を受信し、待機中のブロッキング SendMessage もこのエラーで失敗します。
  待機が期限内に完了した場合、各ストリームはまずキューに残っているイベントを受信します（[遅延クライアント](streaming.md#slow-clients)を参照）。期限に達した際、および `cancel()` 実行時には、それらのイベントは破棄されます。
  シャットダウンエラーには、理由が `SERVER_SHUTDOWN` である `google.rpc.ErrorInfo` の詳細情報が含まれます。[エラー](../errors.md#error-details)を参照してください。
* **実行中のエージェントがキャンセルされます。**
  タスクは最後に保存された状態を維持します。`TASK_STATE_FAILED` や `TASK_STATE_CANCELED` に遷移することはありません。
* **保留中のプッシュ通知が破棄されます。**

その後は、すべてのリクエストが内部エラー「Server is shut down」で失敗します。

`shutdown` は並行して何度でも呼び出すことができます。すべての呼び出しは同じシャットダウンを待機し、最も早いデッドライン（期限）が優先されます。
`cancel()` を呼び出すか、`shutdown` 内で待機しているコルーチンをキャンセルすると、サーバーは直ちにシャットダウンし、待機中の呼び出しから復帰します。
外部から `A2AServer` に渡した `coroutineScope` をキャンセルすることもシャットダウンとして扱われますが、`shutdown` や `cancel` がそのスコープをキャンセルすることはありません。

## アプリケーションの停止 {id="stop-the-application"}

Ktor サーバーを停止する**前**に `a2aServer.shutdown(...)` を呼び出してください。
HTTP サーバーが先に停止した場合、エージェントが動作し続けている間にクライアントの接続が切断され、クライアントには最終イベントではなく切断された接続が提示されてしまいます。

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE
import kotlin.time.Duration.Companion.seconds

-->
```kotlin
suspend fun runAgent(a2aServer: A2AServer, transport: JsonRpcServerTransport, agentCard: AgentCard) {
    val server = embeddedServer(CIO, port = 8080) {
        install(SSE)

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.startSuspend(wait = false)

    // その後、アプリケーションが停止するとき：
    a2aServer.shutdown(gracePeriod = 30.seconds) // 最初にターンをドレイン（完了）させる
    server.stopSuspend(gracePeriodMillis = 1_000, timeoutMillis = 5_000) // 次に HTTP サーバーを停止する
}
```
<!--- KNIT example-agent-to-agent-shutdown-01.kt -->

`SimplePushNotificationSender` を使用している場合は、シャットダウン後にクローズしてください。

## シャットダウンを遅延させる可能性のある要因 {id="what-can-delay-the-shutdown"}

シャットダウンには制限時間が設けられていますが、中断できない要因がいくつか存在します。

* キャンセルを無視するエージェントは、シャットダウン後も実行を継続する可能性があります。
* イベントの保存やインラインプッシュ通知設定の保存など、サーバーがキャンセル不可としているストレージへの書き込み処理：ストレージが遅い場合、シャットダウンが遅延します。
* CancelTask リクエストによる実行中の `AgentExecutor.cancel`：これが復帰するまで、そのタスクのターンは終了できません。

## shutdown のオーバーライド {id="override-shutdown"}

独自のリソースを解放できるように、`shutdown` と `cancel` は `open` になっています。
オーバーライドする場合は常に `super` を呼び出す必要があります。ターンを停止し、サーバーがリクエストを受け付けないようにできるのは `super` のみだからです。
これを呼び出さないと、実行中のエージェントやオープン状態のストリームがそのまま放置され、リクエストも引き続き受け付けられてしまいます。
実装例については、[A2AServer の拡張](index.md#extending-a2aserver)を参照してください。

サーバーはすべての操作の前、`checkRequest` が実行される前に自身の状態をチェックします。
そのため、`checkRequest` での独自のチェックではシャットダウンを意識する必要はなく、そこでの `super` 呼び出しは必須拡張機能のチェックのみを行います。