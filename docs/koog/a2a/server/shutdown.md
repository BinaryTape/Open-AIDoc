---
status: beta
---

# 关闭

--8<-- "versioning-snippets.md:beta"

`A2AServer` 有两种停止方式：

* `shutdown(gracePeriod)` 属于优雅关闭方式。它是一个 `suspend` 函数，最多等待正在进行中的工作 `gracePeriod` 时长，并在服务器关闭后返回。默认宽限期为零，表示立即关闭。
* `cancel()` 则会立即关闭而不进行等待，如同不带宽限期的 `shutdown()`。

相关约定详见 [`A2AServer.shutdown`](api:a2a-server::ai.koog.a2a.server.A2AServer.shutdown) 和 [`A2AServer.cancel`](api:a2a-server::ai.koog.a2a.server.A2AServer.cancel) 的 API 参考。

## 宽限期 {id="grace-period"}

自宽限期开始起，服务器将不再接受新工作：
SendMessage、SendStreamingMessage 以及新的 SubscribeToTask 请求都会失败，并返回内部错误（`-32603`）"Server is shutting down"。这也包括等待其任务当前运行轮次的消息。
其他操作，如 GetTask、ListTasks、CancelTask 以及推送通知配置操作，仍会被接受。

在宽限期内，服务器按以下顺序依次等待：

1. 所有正在运行的轮次（即每个 `AgentExecutor.execute` 调用）结束，以便其客户端能收到常规响应。
2. 发送所有待处理的[推送通知](push-notifications.md)。

服务器不会等待已打开的 SubscribeToTask 流：它们会保持打开状态，并继续接收正在运行轮次的事件。

## 服务器关闭时 {id="when-the-server-shuts-down"}

当上述两项等待均已完成，或者宽限期已过（以先到者为准）时，服务器将执行与 `cancel()` 相同的关闭操作：

* **已打开的流终止。**
  已经传递了其任务终止状态的流会正常结束。
  其他任何流都会收到内部错误 "Server is shut down" 作为其最后一个事件，仍在等待的阻塞式 SendMessage 也会因此而失败。
  如果等待及时结束，每个流首先会接收仍在其队列中排队的事件（参见[慢速客户端](streaming.md#slow-clients)）；在截止时间到达时以及调用 `cancel()` 时，这些事件将被丢弃。
  关闭错误包含一个原因（reason）为 `SERVER_SHUTDOWN` 的 `google.rpc.ErrorInfo` 详情，参见[错误](../errors.md#error-details)。
* **正在运行的智能体被取消。**
  任务保留其最后存储的状态：它们不会被转移到 `TASK_STATE_FAILED` 或 `TASK_STATE_CANCELED`。
* **待处理的推送通知被丢弃。**

此后，每个请求都会失败并返回内部错误 "Server is shut down"。

`shutdown` 可以被并发且重复调用：所有调用都在等待同一次关闭，并以最早的截止时间为准。
调用 `cancel()` 或取消在 `shutdown` 中等待的协程，会立即使服务器关闭，等待中的调用也会随之返回。
取消从外部传递给 `A2AServer` 的 `coroutineScope` 也算作一次关闭，而 `shutdown` 和 `cancel` 则绝不会取消该作用域。

## 停止应用程序 {id="stop-the-application"}

请在停止 Ktor 服务器**之前**调用 `a2aServer.shutdown(...)`。
如果 HTTP 服务器先停止，客户端的连接将被切断，而智能体仍会继续运行，导致客户端看到的是连接中断而非最终事件。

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

    // 稍后，当应用程序停止时：
    a2aServer.shutdown(gracePeriod = 30.seconds) // 先排空轮次
    server.stopSuspend(gracePeriodMillis = 1_000, timeoutMillis = 5_000) // 然后停止 HTTP 服务器
}
```
<!--- KNIT example-agent-to-agent-shutdown-01.kt -->

如果使用了 `SimplePushNotificationSender`，请在关闭完成后将其关闭。

## 哪些情况可能会延迟关闭 {id="what-can-delay-the-shutdown"}

关闭操作是有时限的，但有少数无法中断的情况除外：

* 忽略取消信号的智能体在服务器关闭后可能会继续运行。
* 服务器设置为不可取消的存储写入操作（例如存储事件或保存内联推送通知配置）：较慢的存储会延迟关闭。
* CancelTask 请求中正在运行的 `AgentExecutor.cancel`：在该方法返回之前，该任务的轮次无法结束。

## 重写 shutdown {id="override-shutdown"}

`shutdown` 和 `cancel` 均为 `open`，以便你释放自己的资源。
重写时必须始终调用 `super`：只有 `super` 才会停止轮次并让服务器停止接收请求。
如果不调用 `super`，正在运行的智能体和已打开的流将不受影响，并且服务器仍会继续接受请求。
示例请参阅[扩展 A2AServer](index.md#extending-a2aserver)。

服务器会在每次操作之前、`checkRequest` 运行之前检查其自身状态。
因此你在 `checkRequest` 中的自定义检查无需关心关闭状态，那里的 `super` 调用仅保留对必需扩展项的检查。