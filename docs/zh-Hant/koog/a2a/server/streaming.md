---
status: beta
---

# 回應與串流

--8<-- "versioning-snippets.md:beta"

用戶端可以透過三種方式獲取訊息的結果：作為單一回應 (SendMessage)、作為事件串流 (SendStreamingMessage 與 SubscribeToTask)，或是作為推播通知。
本頁面說明伺服器在前兩種情況下發送的內容，以及當用戶端讀取串流過慢時會發生什麼情況。關於推播通知，請參閱[推播通知](push-notifications.md)。

相關約定可在以下 API 參考文件中找到：
[`A2AServer.onSendMessage`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSendMessage)、
[`onSendMessageStreaming`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSendMessageStreaming) 以及
[`onSubscribeToTask`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSubscribeToTask)。

## SendMessage {id="sendmessage"}

SendMessage 會啟動一個[輪次 (turn)](agent-executor.md#turns) 並回傳以下其中一項回應：

* Agent 發送的 `Message`，無論請求要求的是什麼。
* 若用戶端將 `returnImmediately` 設為 `true`：則回傳該輪次第一個任務事件發生後的任務狀態。
* 否則，回傳處於第一個終止狀態或中斷狀態 (`TASK_STATE_INPUT_REQUIRED` 或 `TASK_STATE_AUTH_REQUIRED`) 的任務，或是當輪次結束時的任務，以先發生者為準。
  此阻塞模式為預設值。

回應中的任務是從任務存儲讀取的，讀取方式與 GetTask 相同。
在回應回傳後，Agent 會繼續保持執行。

如果伺服器在回應準備就緒前關閉，則該請求會因內部錯誤而失敗。
請參閱[關閉](shutdown.md)。

## 歷史長度 {id="history-length"}

`historyLength` 欄位限制了伺服器回傳的任務歷史記錄：
`null`（未設定）表示無限制，`0` 會捨棄歷史記錄，而 `N` 則保留最近的 `N` 則訊息。
負值將會被拒絕並傳回參數無效錯誤。

GetTask、ListTasks 以及 SendMessage 和 SendStreamingMessage 的 `configuration` 都接受此設定。
在串流中，它會限制每個 `Task` 事件的歷史記錄，包括第一個事件。
SubscribeToTask 沒有 `historyLength`：它的第一個事件是帶有完整歷史記錄的任務。

伺服器本身不會裁減任務。[`TaskStorage`](storage.md#task-storage) 會在讀取任務時套用此限制，因此自訂存儲也必須這樣做。

## SendStreamingMessage {id="sendstreamingmessage"}

SendStreamingMessage 與 SendMessage 一樣執行一個輪次，但會串流傳輸其事件而不是等待它們完成。
用戶端需要在 Card 中具備 `streaming` 能力，且應用程式需要 Ktor `SSE` 外掛程式。
請參閱[在 Ktor 中掛載傳輸協定](transport.md#mount-the-transport-in-ktor)。

* 對於針對現有任務的訊息，串流會以輪次開始前存儲的任務狀態開始。
  對於新任務，它會以 Agent 的第一個事件開始：`Task` 或 `Message`。
* 串流會在以下情況最早發生時結束：
    * Agent 的 `Message`；
    * 任務達到終止狀態，包括伺服器設定的 `TASK_STATE_FAILED` 和 `TASK_STATE_CANCELED`；
    * 輪次結束，無論當時任務處於何種狀態。
* 中斷狀態在輪次繼續進行時不會結束串流。
  若要在 Agent 等待用戶端時結束串流，請在該狀態下結束輪次，
  如[Agent 執行器](agent-executor.md#end-the-turn-in-a-final-state)中所述。
  在其他狀態下結束的串流會讓用戶端沒有可供操作的狀態，因此必須呼叫 GetTask 或 SubscribeToTask。
* 請求本身的錯誤（例如不支援的操作）會是一般的 JSON-RPC 回應，而不是串流。
  第一個事件之後發生的錯誤（例如伺服器關閉）則是串流的最後一個事件。
  請參閱[錯誤](../errors.md)。

中斷連線的用戶端不會取消任務：Agent 會繼續執行，且其事件仍會被儲存。

## SubscribeToTask {id="subscribetotask"}

SubscribeToTask 允許用戶端關注一個非由自己啟動的任務，或是繼續關注某個任務。

* 串流以當前任務開始，接著傳遞該任務後續的所有事件。
* 與 SendStreamingMessage 不同，它不會在輪次結束或處於中斷狀態時結束。
  它會跨輪次持續追蹤任務，直到達到終止狀態才結束。
  在沒有輪次正在執行的情況下也可以運作，例如等待輸入的任務。
* 若任務不存在，或已經處於終止狀態，請求將會在串流開始前失敗。

## 慢速用戶端 {id="slow-clients"}

每個串流都有自己的事件佇列。當 Agent 發送事件時，伺服器會儲存該事件，
並將其放入該任務每個串流的佇列中，以便所有串流都能以相同的順序接收事件。
讀取速度不夠快的用戶端會導致其佇列被填滿。
伺服器隨後的處理方式取決於 `A2AServer` 的 `streamDelivery` 參數：

| 設定                                   | 佇列滿載時會發生什麼事                                                                                          |
|---------------------------------------|--------------------------------------------------------------------------------------------------------------------------------|
| `StreamDeliveryConfig.Evict`（預設值） | Agent 會等待 `timeout` 的時間，然後伺服器會將仍然滿載的串流以錯誤結束。任務會繼續進行。                                          |
| `StreamDeliveryConfig.Suspend`        | Agent 會一直等待直到用戶端讀取為止。絕不會丟棄任何事件。                                                                         |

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
// 等待用戶端跟上進度 10 秒，每個串流最多可排入 128 個事件佇列
val evictingServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    streamDelivery = StreamDeliveryConfig.Evict(capacity = 128, timeout = 10.seconds),
)

// 絕不丟棄事件：Agent 會等待落後的用戶端
val suspendingServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    streamDelivery = StreamDeliveryConfig.Suspend(capacity = 16),
)
```
<!--- KNIT example-agent-to-agent-streaming-01.kt -->

### Evict {id="evict"}

`Evict(capacity = 64, timeout = 30.seconds)` 為預設值。
逾時是針對單一事件計算並由所有串流共用：無論有多少串流停滯，發送單一事件最多只會等待 `timeout` 的時間，屆時所有仍然滿載的串流都會被驅逐 (evict)。

被驅逐的串流用戶端仍會按順序收到先前已排入佇列的事件。
接著串流會因內部錯誤 (`-32603`) 而失敗："Stream closed because the client is not reading events fast enough; resubscribe with SubscribeToTask or call GetTask"。
該錯誤包含一個 `google.rpc.ErrorInfo` 詳細資訊，其 reason 為 `SLOW_CONSUMER`，並在其中繼資料的 `taskId` 鍵中帶有該任務的 ID。
任務本身、Agent 以及該任務的其他串流均不受影響。

驅逐可能會截斷任務的終止事件，因此在此之後，用戶端只能透過 GetTask 或 SubscribeToTask 得知最終狀態。
當存儲無法寫入任務的事件，且伺服器無法判斷該寫入是否已生效時，同樣的錯誤（reason 為 `STREAM_INTERRUPTED`）會結束該任務的所有串流。

### Suspend {id="suspend"}

`Suspend(capacity = 0)` 絕不會丟棄事件。
在預設容量為 0 的情況下，Agent 會在每個事件上等待所有用戶端。
持續保持連線但停止讀取的用戶端會使其整個任務暫停，直到它進行讀取、斷開連線或伺服器關閉為止。該暫停會影響：

* Agent 以及該任務的所有其他串流；
* CancelTask、後續訊息，以及該任務的新 SubscribeToTask 請求；
* 該輪次的結束。

其他任務不受影響。
僅在信任用戶端會正常讀取，或者串流遺失的代價高於暫停任務時，才使用 `Suspend`。

### 在用戶端復原 {id="recover-on-the-client"}

用戶端可透過 GetTask（讀取當前任務）或 SubscribeToTask（從當前任務重新開始）從被驅逐或中斷的串流中復原。
用戶端可根據錯誤詳細資訊來辨別情況。
關於持續追蹤任務直到其停止的範例，請參閱[從已結束的串流復原](../client/calls.md#recover-from-an-ended-stream)。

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

    // 串流可能會在任務達到終止狀態前結束，或被驅逐：讀取任務當前的狀態
    return taskId?.let { client.getTask(GetTaskRequest(id = it)) }
}
```
<!--- KNIT example-agent-to-agent-streaming-02.kt -->

## 不受影響的部分 {id="what-is-not-affected"}

* 無論是阻塞模式還是帶有 `returnImmediately` 的 SendMessage 請求，都絕不會被驅逐：
  伺服器會在同處理程序內讀取其事件並始終等待它們，無論 `streamDelivery` 的設定為何。
* 推播通知有自己的佇列，絕不會等待串流，反之亦然。
  請參閱[推播通知](push-notifications.md#delivery)。

## 偵測中斷連線的用戶端 {id="detect-disconnected-clients"}

伺服器僅在向串流寫入失敗時才會察覺該用戶端已離線。
若要釋放閒置的串流，請啟用 SSE 心跳機制，請參閱 [SSE 心跳](transport.md#sse-heartbeat)。