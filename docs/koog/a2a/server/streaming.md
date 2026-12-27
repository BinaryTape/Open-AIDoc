---
status: beta
---

# 响应与流式传输

--8<-- "versioning-snippets.md:beta"

客户端可以通过三种方式获取消息的结果：作为单个响应 (SendMessage)、作为事件流 (SendStreamingMessage 和 SubscribeToTask)，或者作为推送通知。
本页介绍了服务器在前两种情况下发送的内容，以及当客户端读取流过慢时会发生什么。关于推送通知，请参阅[推送通知](push-notifications.md)。

协定请参见 [`A2AServer.onSendMessage`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSendMessage)、[`onSendMessageStreaming`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSendMessageStreaming) 以及 [`onSubscribeToTask`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSubscribeToTask) 的 API 参考文档。

## SendMessage {id="sendmessage"}

SendMessage 会启动一个[轮次 (turn)](agent-executor.md#turns)并响应以下内容之一：

* 智能体发送的 `Message`，无论请求索取的是什么。
* 如果客户端将 `returnImmediately` 设置为 `true`：轮次中第一个任务事件发生后的任务。
* 否则，返回处于首个终止状态或中断状态（`TASK_STATE_INPUT_REQUIRED` 或 `TASK_STATE_AUTH_REQUIRED`）时的任务，或者当轮次结束时的任务，以先到者为准。该阻塞模式为默认设置。

响应中的任务是从任务存储中读取的，与 GetTask 读取任务的方式相同。
响应返回后，智能体将继续运行。

如果在响应准备就绪之前服务器关闭，则请求失败并返回内部错误。
请参阅[关闭](shutdown.md)。

## 历史记录长度 {id="history-length"}

`historyLength` 字段限制了服务器返回的任务历史记录：
`null`（未设置）表示无限制，`0` 会丢弃历史记录，`N` 则保留最近的 `N` 条消息。
负值会被拒绝并返回无效参数错误。

GetTask、ListTasks 以及 SendMessage 和 SendStreamingMessage 的 `configuration` 都接受该字段。
在流中，它会限制每个 `Task` 事件的历史记录，包括第一个事件。
SubscribeToTask 没有 `historyLength`：它的第一个事件是带有完整历史记录的任务。

服务器本身不会裁剪任务。[`TaskStorage`](storage.md#task-storage) 会在读取任务时应用该限制，因此自定义存储也必须这样做。

## SendStreamingMessage {id="sendstreamingmessage"}

SendStreamingMessage 像 SendMessage 一样运行轮次，并以流式传输其事件而不是等待它们全部完成。
客户端在卡片中需要 `streaming` 功能，并且应用程序需要 Ktor `SSE` 插件。
请参阅[在 Ktor 中挂载传输协议](transport.md#mount-the-transport-in-ktor)。

* 对于针对现有任务的消息，流将从轮次开始前存储的任务开始。对于新任务，它将从智能体的第一个事件开始：`Task` 或 `Message`。
* 流在以下情况中最先发生时结束：
    * 智能体的 `Message`；
    * 任务的终止状态，包括服务器设置的 `TASK_STATE_FAILED` 和 `TASK_STATE_CANCELED`；
    * 轮次结束，无论此时任务处于何种状态。
* 当轮次继续进行时，中断状态不会结束流。要在智能体等待客户端时结束流，请在该状态下结束轮次，如[智能体执行器](agent-executor.md#end-the-turn-in-a-final-state)中所述。在其他状态下结束的流会使客户端失去可执行操作的状态，因此客户端必须调用 GetTask 或 SubscribeToTask。
* 请求错误（例如不支持的操作）是普通的 JSON-RPC 响应，而不是流。在第一个事件之后的错误（例如关闭）是流的最后一个事件。请参阅[错误](../errors.md)。

客户端断开连接不会取消任务：智能体仍会继续执行，并且其事件仍会被存储。

## SubscribeToTask {id="subscribetotask"}

SubscribeToTask 允许客户端关注未由其启动的任务，或恢复关注某个任务。

* 流从当前任务开始，然后传递该任务之后发生的每个事件。
* 与 SendStreamingMessage 不同，它不会在轮次结束或中断状态时结束。它跨轮次关注任务，并在终止状态下结束。它在没有轮次正在运行时也可以工作，例如对于正在等待输入的任务。
* 如果任务不存在或已处于终止状态，则请求会在流启动之前失败。

## 慢客户端 {id="slow-clients"}

每个流都有自己的事件队列。当智能体发送事件时，服务器会存储该事件，并将其放入任务的每个流的队列中，以便所有流以相同的顺序获取事件。
读取不够快的客户端会导致其队列被填满。
服务器随后的行为取决于 `A2AServer` 的 `streamDelivery` 形参：

| 配置 | 当队列满时发生的情况 |
|---------------------------------------|--------------------------------------------------------------------------------------------------------------------------------|
| `StreamDeliveryConfig.Evict`（默认） | 智能体等待 `timeout`，随后服务器结束仍处于满状态的流并报错。任务将继续进行。 |
| `StreamDeliveryConfig.Suspend` | 智能体一直等待直到客户端读取。绝不会丢弃任何事件。 |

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
// 等待客户端跟上，最多等待 10 秒，每个流最多排队 128 个事件
val evictingServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    streamDelivery = StreamDeliveryConfig.Evict(capacity = 128, timeout = 10.seconds),
)

// 从不丢弃事件：智能体会等待落后的客户端
val suspendingServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    streamDelivery = StreamDeliveryConfig.Suspend(capacity = 16),
)
```
<!--- KNIT example-agent-to-agent-streaming-01.kt -->

### Evict {id="evict"}

`Evict(capacity = 64, timeout = 30.seconds)` 是默认配置。
超时时间是针对每个事件的，并且由所有流共享：无论有多少流停滞，发送单个事件最多等待 `timeout` 时间，届时仍处于满状态的每个流都会被逐出。

被逐出流的客户端仍会按顺序接收之前已排队的事件。
随后该流失败，并抛出内部错误 (`-32603`) "Stream closed because the client is not reading events fast enough; resubscribe with SubscribeToTask or call GetTask"。
该错误包含一个原因 (reason) 为 `SLOW_CONSUMER` 的 `google.rpc.ErrorInfo` 详情，并且其元数据的 `taskId` 键中包含该任务的 ID。
该任务、智能体以及该任务的其他流均不受影响。

逐出可能会截断任务的终止事件，因此发生逐出后，客户端只能通过 GetTask 或 SubscribeToTask 查明最终状态。
当存储无法写入任务事件且服务器无法确定写入是否已生效时，带有原因 `STREAM_INTERRUPTED` 的相同错误将结束该任务的所有流。

### Suspend {id="suspend"}

`Suspend(capacity = 0)` 绝不会丢弃事件。
在默认容量为 0 的情况下，智能体在处理每个事件时都会等待每个客户端。
如果客户端保持连接但停止读取，则会暂停其整个任务，直到其恢复读取、断开连接或服务器关闭为止。该暂停会影响：

* 智能体以及该任务的每个其他流；
* 该任务的 CancelTask、后续消息以及新的 SubscribeToTask 请求；
* 轮次的结束。

其他任务不受影响。
仅在信任客户端能够及时读取，或者丢失流比暂停任务后果更严重时，才应使用 `Suspend`。

### 在客户端恢复 {id="recover-on-the-client"}

客户端可以通过 GetTask（读取当前任务）或 SubscribeToTask（从当前任务重新开始）从被逐出或中断的流中恢复。
客户端可以根据错误详情区分具体情况。
有关跟踪任务直至其停止的示例，请参阅[从已结束的流中恢复](../client/calls.md#recover-from-an-ended-stream)。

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

    // 流可能会在任务终止前结束，或者被逐出：读取任务当前的最新状态
    return taskId?.let { client.getTask(GetTaskRequest(id = it)) }
}
```
<!--- KNIT example-agent-to-agent-streaming-02.kt -->

## 不受影响的内容 {id="what-is-not-affected"}

* 无论是阻塞模式还是带有 `returnImmediately` 的 SendMessage 请求，都绝不会被逐出：服务器在进程内读取其事件，并且无论 `streamDelivery` 的设置如何，都会始终等待它们。
* 推送通知有其独立的队列，绝不会等待流，反之亦然。请参阅[推送通知](push-notifications.md#delivery)。

## 检测断开连接的客户端 {id="detect-disconnected-clients"}

仅当向流的客户端写入失败时，服务器才会注意到该客户端已断开。
要释放空闲的流，请启用 SSE 心跳，请参阅 [SSE 心跳](transport.md#sse-heartbeat)。