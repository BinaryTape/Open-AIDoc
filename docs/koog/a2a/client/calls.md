---
status: beta
---

# 调用与流式传输

--8<-- "versioning-snippets.md:beta"

本页面介绍了 [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient) 的各项操作：
如何发送消息、读取结果、通过流跟踪任务，以及管理任务与推送通知。
本文假定你已经拥有一个客户端，请参阅 [A2A 客户端](index.md)。

| 操作                               | 方法                                                                                              | 结果                         |
|------------------------------------|---------------------------------------------------------------------------------------------------|------------------------------|
| SendMessage                        | `sendMessage`                                                                                     | `Message` 或 `Task`          |
| SendStreamingMessage               | `sendMessageStreaming`                                                                            | `Flow<Event>`                |
| SubscribeToTask                    | `subscribeToTask`                                                                                 | `Flow<Event>`                |
| GetTask, ListTasks, CancelTask     | `getTask`、`listTasks`、`cancelTask`                                                              | `Task`、`ListTasksResponse`  |
| 推送通知配置                       | `createTaskPushNotificationConfig`、`getTaskPushNotificationConfig`、`listTaskPushNotificationConfigs`、`deleteTaskPushNotificationConfig` | `TaskPushNotificationConfig` |
| GetExtendedAgentCard               | `getExtendedAgentCard`                                                                            | `AgentCard`                  |

每个方法都接受一个可选的[调用上下文](index.md#call-context)作为其最后一个实参。

## 发送消息 {id="send-a-message"}

`sendMessage` 会发送包含用户 `Message` 的 `SendMessageRequest`，并返回一个 `ResponseEvent`：
如果智能体直接回答，则为 `Message`；如果智能体通过任务进行处理，则为 `Task`。
两者都需要处理。

* 默认情况下，该调用是阻塞的：服务器会在任务达到终止状态（terminal state）或中断状态（interrupted state）
  （`TASK_STATE_INPUT_REQUIRED` 或 `TASK_STATE_AUTH_REQUIRED`），或者当轮次结束时响应。
  调用的持续时间可能与智能体工作的时间一样长，因此请注意[超时](index.md#timeouts)设置。
* 在请求的 `configuration` 中设置 `returnImmediately = true` 时，服务器在创建任务后立即返回该任务，而智能体则继续工作。
  随后可以通过[流](#subscribe-to-a-task)、[GetTask](#get-list-and-cancel-tasks) 或[推送通知](#push-notification-configs)来跟踪该任务。
* `configuration` 中的 `historyLength` 用于限制返回任务中的历史消息数量，
  请参阅[历史记录长度](../server/streaming.md#history-length)。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageConfiguration
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TextPart
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
@OptIn(ExperimentalUuidApi::class)
fun userRequest(text: String, contextId: String? = null, taskId: String? = null) = SendMessageRequest(
    message = Message(
        messageId = Uuid.random().toString(),
        role = Role.ROLE_USER,
        parts = listOf(TextPart(text)),
        contextId = contextId,
        taskId = taskId,
    )
)

suspend fun ask(client: A2AClient, text: String) {
    when (val response = client.sendMessage(userRequest(text))) {
        // 智能体直接进行了回复，未创建任务
        is Message -> println("Message: ${response.parts}")

        // 智能体通过任务进行处理：读取其状态和结果
        is Task -> {
            println("Task ${response.id} is ${response.status.state}")
            response.status.message?.let { println("Status message: ${it.parts}") }
            response.artifacts?.forEach { println("Artifact ${it.artifactId}: ${it.parts}") }
        }
    }
}

suspend fun startTask(client: A2AClient, text: String): String {
    val request = userRequest(text).copy(
        configuration = SendMessageConfiguration(returnImmediately = true)
    )

    return when (val response = client.sendMessage(request)) {
        is Task -> response.id
        is Message -> error("The agent answered with a message, so there is no task to follow")
    }
}
```
<!--- KNIT example-agent-to-agent-client-calls-01.kt -->

### 继续对话 {id="continue-a-conversation"}

`contextId` 将同一对话的消息和任务归为一组。
智能体会将其分配给新任务，并在响应中携带它。
若要继续对话，请在下一条消息中将其发送。

* 如果任务处于中断状态，请通过发送包含该任务 `taskId` 的消息来对其做出回复。
  智能体将继续执行同一个任务。
* 如果任务已处于终止状态，则无法继续：服务器会拒绝发送给它的消息。
  此时请发送包含该 `contextId` 且不包含 `taskId` 的新消息，以在同一对话中启动一个新任务。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

@OptIn(ExperimentalUuidApi::class)
fun userRequest(text: String, contextId: String? = null, taskId: String? = null) = SendMessageRequest(
    message = Message(
        messageId = Uuid.random().toString(),
        role = Role.ROLE_USER,
        parts = listOf(TextPart(text)),
        contextId = contextId,
        taskId = taskId,
    )
)
-->
```kotlin
suspend fun answerQuestion(client: A2AClient, task: Task, answer: String) {
    // 任务处于 TASK_STATE_INPUT_REQUIRED 状态等待：回复将使其继续执行
    if (task.status.state == TaskState.TASK_STATE_INPUT_REQUIRED) {
        client.sendMessage(userRequest(answer, contextId = task.contextId, taskId = task.id))
    }
}
```
<!--- KNIT example-agent-to-agent-client-calls-02.kt -->

## 流式传输消息 {id="stream-a-message"}

`sendMessageStreaming` 像 `sendMessage` 一样发送消息，并在轮次的事件发生时实时返回它们。
智能体必须在其卡片中声明 `streaming` 能力。

返回的 `Flow<Event>` 是冷的（cold）：每次收集（collection）都会发送一个新请求，
取消收集则会释放连接。
事件包含以下类型之一：

* `Task`：任务的快照。对于任务而言，流会以此开始。
* `Message`：智能体的消息。它标志着流的结束。
* `TaskStatusUpdateEvent`：任务的新状态，附带可选的消息。
* `TaskArtifactUpdateEvent`：工件（artifact）或其数据块。
  带有 `append = true` 的数据块会追加到之前具有相同 `artifactId` 的工件中。
  `lastChunk = true` 标记其为最后一个数据块。

流何时结束以及如何结束取决于服务器，请参阅 [SendStreamingMessage](../server/streaming.md#sendstreamingmessage)。
简而言之，流会在遇到 `Message`、终止状态或轮次结束时终止。
轮次结束时任务的状态并不总是终止状态，因此如果您需要最终结果，请不要仅依赖流。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.Event
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TaskArtifactUpdateEvent
import ai.koog.a2a.model.TaskStatusUpdateEvent
import ai.koog.a2a.model.TextPart
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

@OptIn(ExperimentalUuidApi::class)
fun userRequest(text: String, contextId: String? = null, taskId: String? = null) = SendMessageRequest(
    message = Message(
        messageId = Uuid.random().toString(),
        role = Role.ROLE_USER,
        parts = listOf(TextPart(text)),
        contextId = contextId,
        taskId = taskId,
    )
)
-->
```kotlin
fun describe(event: Event): String = when (event) {
    is Task -> "Task ${event.id}: ${event.status.state}"
    is TaskStatusUpdateEvent -> "Status: ${event.status.state}"
    is TaskArtifactUpdateEvent -> "Artifact ${event.artifact.artifactId}: ${event.artifact.parts}"
    is Message -> "Message: ${event.parts}"
}

suspend fun stream(client: A2AClient, text: String) {
    client.sendMessageStreaming(userRequest(text)).collect { event -> println(describe(event)) }
}
```
<!--- KNIT example-agent-to-agent-client-calls-03.kt -->

请求中的错误（例如不支持的操作）会导致收集在产生第一个事件之前抛出异常。
产生第一个事件之后的错误（例如服务关闭或客户端响应过慢）会导致其在之前的事件发出后抛出异常。
请参阅[错误](#errors)。

## 订阅任务 {id="subscribe-to-a-task"}

`subscribeToTask` 用于跟踪非当前会话启动的任务，或者恢复跟踪某个任务。
它同样需要 `streaming` 能力。

* 流从当前的 `Task` 开始，然后传递后续的每个事件。
* 它会跨轮次跟踪任务，并在到达终止状态时结束。
  与 `sendMessageStreaming` 不同，它不会在轮次结束时终止。
* 如果任务不存在或已处于终止状态，该调用将会失败。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.Event
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.SubscribeToTaskRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TaskArtifactUpdateEvent
import ai.koog.a2a.model.TaskStatusUpdateEvent

fun describe(event: Event): String = when (event) {
    is Task -> "Task ${event.id}: ${event.status.state}"
    is TaskStatusUpdateEvent -> "Status: ${event.status.state}"
    is TaskArtifactUpdateEvent -> "Artifact ${event.artifact.artifactId}: ${event.artifact.parts}"
    is Message -> "Message: ${event.parts}"
}
-->
```kotlin
suspend fun follow(client: A2AClient, taskId: String) {
    client.subscribeToTask(SubscribeToTaskRequest(id = taskId)).collect { event -> println(describe(event)) }
}
```
<!--- KNIT example-agent-to-agent-client-calls-04.kt -->

## 从已结束的流中恢复 {id="recover-from-an-ended-stream"}

流可能会在您得知任务结果之前结束：

* 轮次在中断状态下结束，或者服务器因其他原因结束了流。
* 网络中断了连接。传输层无法将其与正常结束区分开来，因此流的完成就如同服务器主动结束了流一样。
* 服务器驱逐了读取过慢的读取者，收集抛出了一个内部错误（`-32603`），其 `ErrorInfo` 详情中的原因为 `SLOW_CONSUMER`。
  请参阅[慢速客户端](../server/streaming.md#slow-clients)。
* 服务器无法存储事件，收集抛出了相同的错误，原因为 `STREAM_INTERRUPTED`。

在所有这些情况下，任务本身均不受影响。
可以使用 `getTask` 读取它；如果它仍在运行，则可以使用 `subscribeToTask` 再次跟踪它。
下面的示例展示了这一做法，并将上述两个错误视为流的结束。
在实际应用程序中，还应限制重试尝试的次数。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.exceptions.A2AException
import ai.koog.a2a.exceptions.A2AInternalErrorException
import ai.koog.a2a.exceptions.ErrorInfo
import ai.koog.a2a.model.Event
import ai.koog.a2a.model.GetTaskRequest
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.SubscribeToTaskRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TaskArtifactUpdateEvent
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TaskStatusUpdateEvent
import kotlinx.coroutines.delay
import kotlin.time.Duration.Companion.seconds

fun describe(event: Event): String = when (event) {
    is Task -> "Task ${event.id}: ${event.status.state}"
    is TaskStatusUpdateEvent -> "Status: ${event.status.state}"
    is TaskArtifactUpdateEvent -> "Artifact ${event.artifact.artifactId}: ${event.artifact.parts}"
    is Message -> "Message: ${event.parts}"
}
-->
```kotlin
private fun A2AException.endsStream(): Boolean = this is A2AInternalErrorException &&
    details.filterIsInstance<ErrorInfo>().any { it.reason == "SLOW_CONSUMER" || it.reason == "STREAM_INTERRUPTED" }

private fun TaskState.isRunning(): Boolean =
    this == TaskState.TASK_STATE_SUBMITTED || this == TaskState.TASK_STATE_WORKING

suspend fun streamToCompletion(client: A2AClient, request: SendMessageRequest): Task? {
    var taskId: String? = null

    try {
        client.sendMessageStreaming(request).collect { event ->
            taskId = event.taskId ?: taskId
            println(describe(event))
        }
    } catch (e: A2AException) {
        if (!e.endsStream()) throw e
    }

    // 流未发送任务，例如因为智能体直接回复了消息
    val id = taskId ?: return null

    // 读取当前任务的状态，并跟踪直至其停止
    var task = client.getTask(GetTaskRequest(id = id))
    while (task.status.state.isRunning()) {
        delay(1.seconds)
        try {
            client.subscribeToTask(SubscribeToTaskRequest(id = id)).collect { event -> println(describe(event)) }
        } catch (e: A2AException) {
            if (!e.endsStream()) throw e
        }
        task = client.getTask(GetTaskRequest(id = id))
    }

    return task
}
```
<!--- KNIT example-agent-to-agent-client-calls-05.kt -->

## 获取、列出与取消任务 {id="get-list-and-cancel-tasks"}

* `getTask` 根据任务 ID 返回任务。如果任务不存在或对调用方不可见，则会失败并抛出 `A2ATaskNotFoundException`。使用 `historyLength` 可限制其历史记录。
* `listTasks` 返回一页任务，按最近更新的时间倒序排列。
  可以通过 `contextId`、`status` 或 `statusTimestampAfter` 对其进行筛选。
  历史记录受 `historyLength` 限制，且仅在 `includeArtifacts = true` 时才返回工件。
  默认分页大小为 50，最大为 100。
  将响应中的 `nextPageToken` 作为下一次请求的 `pageToken` 传入，直到其为空。
* `cancelTask` 请求智能体取消任务，并返回该任务。
  如果任务已处于终止状态，或者智能体以非已取消（canceled）状态完成该任务，则会失败并抛出 `A2ATaskNotCancelableException`。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.CancelTaskRequest
import ai.koog.a2a.model.GetTaskRequest
import ai.koog.a2a.model.ListTasksRequest
import ai.koog.a2a.model.Task

-->
```kotlin
suspend fun manageTasks(client: A2AClient, taskId: String, contextId: String) {
    // 读取任务及其最近 5 条消息
    val task = client.getTask(GetTaskRequest(id = taskId, historyLength = 5))
    println("Task ${task.id} is ${task.status.state}")

    // 逐页读取某个对话的所有任务，不包含历史记录
    val tasks = mutableListOf<Task>()
    var pageToken: String? = null
    do {
        val page = client.listTasks(
            ListTasksRequest(contextId = contextId, pageToken = pageToken, historyLength = 0)
        )
        tasks += page.tasks
        pageToken = page.nextPageToken.ifEmpty { null }
    } while (pageToken != null)
    println("Tasks of the conversation: ${tasks.size}")

    // 取消任务
    val canceled = client.cancelTask(CancelTaskRequest(id = taskId))
    println("Task ${canceled.id} is ${canceled.status.state}")
}
```
<!--- KNIT example-agent-to-agent-client-calls-06.kt -->

## 推送通知配置 {id="push-notification-configs"}

除了流之外，客户端还可以注册一个 Webhook，服务器会在任务发生变化时调用该 Webhook。
智能体必须在其卡片中声明 `pushNotifications` 能力，且服务器必须具备存储和发送程序，请参阅[推送通知](../server/push-notifications.md)。

* `createTaskPushNotificationConfig` 为现有任务注册配置。
  `taskId` 和 `url` 是必填项。`token` 和 `authentication` 是服务器发送到您的 Webhook 的内容，以便 Webhook 验证调用。如果您未设置 `id`，服务器将自动分配一个。
* `getTaskPushNotificationConfig` 和 `deleteTaskPushNotificationConfig` 接收 `taskId` 以及配置的 `id`。
* `listTaskPushNotificationConfigs` 返回任务的各项配置。它包含用于分页的 `pageSize` 和 `pageToken`，服务器可能会忽略它们。

要在任务创建之前注册配置，可以在不包含 `taskId` 的消息请求的 `configuration` 中进行设置：服务器会将其附加到该请求所创建或继续的任务上。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.AuthenticationInfo
import ai.koog.a2a.model.DeleteTaskPushNotificationConfigRequest
import ai.koog.a2a.model.GetTaskPushNotificationConfigRequest
import ai.koog.a2a.model.ListTaskPushNotificationConfigsRequest
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageConfiguration
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskPushNotificationConfig
import ai.koog.a2a.model.TextPart
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

@OptIn(ExperimentalUuidApi::class)
fun userRequest(text: String) = SendMessageRequest(
    message = Message(
        messageId = Uuid.random().toString(),
        role = Role.ROLE_USER,
        parts = listOf(TextPart(text)),
    )
)
-->
```kotlin
suspend fun managePushConfigs(client: A2AClient, taskId: String) {
    val created = client.createTaskPushNotificationConfig(
        TaskPushNotificationConfig(
            taskId = taskId,
            url = "https://client.example.com/a2a/webhook",
            token = "webhook-token",
            authentication = AuthenticationInfo(scheme = "Bearer", credentials = "webhook-credentials"),
        )
    )
    val configId = checkNotNull(created.id)

    val config = client.getTaskPushNotificationConfig(
        GetTaskPushNotificationConfigRequest(taskId = taskId, id = configId)
    )
    val configs = client.listTaskPushNotificationConfigs(ListTaskPushNotificationConfigsRequest(taskId = taskId))
    println("${config.url}: ${configs.configs.size} config(s)")

    client.deleteTaskPushNotificationConfig(DeleteTaskPushNotificationConfigRequest(taskId = taskId, id = configId))
}

suspend fun sendWithWebhook(client: A2AClient, text: String) {
    val request = userRequest(text).copy(
        configuration = SendMessageConfiguration(
            taskPushNotificationConfig = TaskPushNotificationConfig(url = "https://client.example.com/a2a/webhook")
        )
    )

    client.sendMessage(request)
}
```
<!--- KNIT example-agent-to-agent-client-calls-07.kt -->

## 扩展智能体卡片 {id="extended-agent-card"}

智能体可以向经过身份验证的客户端提供更详细的卡片，请参阅[扩展智能体卡片](../server/index.md#extended-agent-card)。
`getExtendedAgentCard` 会返回该卡片，而客户端自身的卡片保持不变。
请在调用上下文中传递凭据，以便针对不同调用方返回不同的结果。
该调用要求客户端卡片中具有 `extendedAgentCard` 能力。

若要使用扩展卡片（例如查看其技能或扩展程序），可以根据扩展卡片创建另一个客户端。
从扩展卡片中重新选取接口。
在不同传输层之间共享同一个 HTTP 客户端有助于降低客户端的开销。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.GetExtendedAgentCardRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.ClientCallContext
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport
import ai.koog.a2a.validation.hasMajorVersion
import io.ktor.client.HttpClient
-->
```kotlin
suspend fun connectWithExtendedCard(
    client: A2AClient,
    ctx: ClientCallContext,
    httpClient: HttpClient,
): A2AClient {
    val extendedCard = client.getExtendedAgentCard(GetExtendedAgentCardRequest(), ctx)
    val agentInterface = extendedCard.supportedInterfaces.first {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    }

    return A2AClient(extendedCard, HttpJsonRpcClientTransport(agentInterface, httpClient))
}
```
<!--- KNIT example-agent-to-agent-client-calls-08.kt -->

若要在稍后刷新扩展卡片，请在根据公开卡片构建的客户端上调用 `getExtendedAgentCard`：根据扩展卡片构建的客户端可能不会声明该能力。

## 能力检查 {id="capability-checks"}

客户端会读取其卡片的能力，如果智能体不支持某项操作，客户端将在发送任何请求之前抛出异常：

| 能力                 | 操作                                                          | 异常                                       |
|----------------------|---------------------------------------------------------------|--------------------------------------------|
| `streaming`          | `sendMessageStreaming`、`subscribeToTask`                     | `A2AUnsupportedOperationException`         |
| `pushNotifications`  | 四个推送通知配置操作                                          | `A2APushNotificationNotSupportedException` |
| `extendedAgentCard`  | `getExtendedAgentCard`                                        | `A2AUnsupportedOperationException`         |

流式操作在被调用时抛出异常，而不是在收集流时。

## 错误 {id="errors"}

调用会抛出两种类型之一的异常：

* `A2AException`：用于服务器返回的协议错误，以及上述未通过的能力检查。
  客户端会根据错误代码还原具体的子类，因此你可以捕获诸如 `A2ATaskNotFoundException` 等异常。
* `A2AClientException`：用于所有其他失败情况，例如网络错误、超时或响应格式错误。

取消操作绝不会被包装。
关于错误代码和错误处理，请参阅[错误](../errors.md#how-the-client-reports-errors)。