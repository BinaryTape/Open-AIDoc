---
status: beta
---

# 關閉

--8<-- "versioning-snippets.md:beta"

`A2AServer` 有兩種停止方式：

* `shutdown(gracePeriod)` 是溫和（graceful）的關閉方式。它是一個 `suspend` 函式，最多等待進行中的工作達到 `gracePeriod` 的時間，並在伺服器關閉後返回。預設寬限期為零，即立即關閉。
* `cancel()` 會立即關閉而不等待，其效果如同不帶寬限期的 `shutdown()`。

具體合約內容請參閱
[`A2AServer.shutdown`](api:a2a-server::ai.koog.a2a.server.A2AServer.shutdown) 與
[`A2AServer.cancel`](api:a2a-server::ai.koog.a2a.server.A2AServer.cancel) 的 API 參考。

## 寬限期 {id="grace-period"}

從寬限期開始，伺服器不再接受新工作：
SendMessage、SendStreamingMessage 以及新的 SubscribeToTask 請求會失敗，並回傳內部錯誤 (`-32603`)「Server is shutting down」。這包括等待其任務執行中輪次（running turn）的訊息。
其他操作，如 GetTask、ListTasks、CancelTask 以及推播通知設定操作，仍會被接受。

在寬限期內，伺服器會依序等待下列事項：

1. 每個執行中的輪次（即每個 `AgentExecutor.execute` 呼叫）結束，以便其用戶端收到正常的回應。
2. 每個待處理的[推播通知](push-notifications.md)皆已發送。

它不會等待開啟中的 SubscribeToTask 串流：這些串流會保持開啟狀態，並持續接收執行中輪次的事件。

## 當伺服器關閉時 {id="when-the-server-shuts-down"}

當兩項等待均結束，或者寬限期已過（以先發生者為準）時，伺服器會如同呼叫 `cancel()` 一樣進行關閉：

* **開啟中的串流結束。**
  已傳送其任務終結狀態（terminal state）的串流會正常結束。
  任何其他串流都會收到內部錯誤「Server is shut down」作為其最後一個事件，
  且仍在等待的阻塞式 SendMessage 也會因此失敗。
  如果等待及時結束，每個串流會先接收仍在佇列中的事件
  （請參閱[慢速用戶端 (Slow clients)](streaming.md#slow-clients)）；在截止時間到達時以及在呼叫 `cancel()` 時，這些事件將被捨棄。
  關閉錯誤包含原因為 `SERVER_SHUTDOWN` 的 `google.rpc.ErrorInfo` 詳細資訊，請參閱[錯誤](../errors.md#error-details)。
* **執行中的代理（agent）會被取消。**
  任務會保留其最後儲存的狀態：它們不會被變更為 `TASK_STATE_FAILED` 或 `TASK_STATE_CANCELED`。
* **捨棄待處理的推播通知。**

在此之後，每個請求都會失敗並回傳內部錯誤「Server is shut down」。

`shutdown` 可以並行且重複呼叫：所有的呼叫都會等待同一次關閉，
並以最早的截止時間為準。
呼叫 `cancel()`，或取消在 `shutdown` 中等待的協同程式，會立即關閉伺服器，
且等待中的呼叫將會返回。
取消從外部傳遞給 `A2AServer` 的 `coroutineScope` 也算作一次關閉，
而 `shutdown` 與 `cancel` 本身則永遠不會取消該作用域。

## 停止應用程式 {id="stop-the-application"}

請在停止 Ktor 伺服器**之前**呼叫 `a2aServer.shutdown(...)`。
如果 HTTP 伺服器先停止，用戶端的連線會在代理仍在執行時被切斷，
用戶端看到的將是斷開的連線，而不是最終的事件。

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

    // 稍後，當應用程式停止時：
    a2aServer.shutdown(gracePeriod = 30.seconds) // 先排空輪次
    server.stopSuspend(gracePeriodMillis = 1_000, timeoutMillis = 5_000) // 接著停止 HTTP 伺服器
}
```
<!--- KNIT example-agent-to-agent-shutdown-01.kt -->

如果您使用 `SimplePushNotificationSender`，請在關閉完成後將其關閉（close）。

## 什麼情況會延遲關閉 {id="what-can-delay-the-shutdown"}

關閉是有時間限制的，但有少數幾種情況是它無法中斷的：

* 忽略取消操作的代理可能會在關閉後繼續執行。
* 伺服器設為不可取消的存儲寫入作業，例如儲存事件或儲存內嵌推播通知設定：較慢的存儲將會延遲關閉。
* 正在執行的 CancelTask 請求之 `AgentExecutor.cancel`：在它返回之前，該任務的輪次無法結束。

## 覆寫關閉邏輯 {id="override-shutdown"}

`shutdown` 與 `cancel` 均為 `open`，方便您釋放自己的資源。
覆寫時必須一律呼叫 `super`：只有 `super` 才能停止輪次並使伺服器停止接受請求。
若沒有呼叫它，執行中的代理與開啟中的串流將不受影響，且伺服器仍會繼續接受請求。
相關範例請參閱[擴充 A2AServer](index.md#extending-a2aserver)。

伺服器會在每次操作之前、`checkRequest` 執行之前檢查其狀態。
因此您在 `checkRequest` 中的自訂檢查無需關心關閉狀態，且其中的 `super` 呼叫僅會保留對必要擴充套件的檢查。