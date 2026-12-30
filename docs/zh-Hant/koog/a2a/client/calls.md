---
status: beta
---

# 呼叫與串流

--8<-- "versioning-snippets.md:beta"

本頁說明 [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient) 的操作方式：
如何傳送訊息、讀取結果、透過串流追蹤任務，以及管理任務與推播通知。
本文假設你已經擁有一個用戶端，請參閱 [A2A 用戶端](index.md)。

| 操作                               | 方法                                                                                              | 結果                        |
|------------------------------------|---------------------------------------------------------------------------------------------------|-----------------------------|
| SendMessage                        | `sendMessage`                                                                                     | `Message` 或 `Task`         |
| SendStreamingMessage               | `sendMessageStreaming`                                                                            | `Flow<Event>`               |
| SubscribeToTask                    | `subscribeToTask`                                                                                 | `Flow<Event>`               |
| GetTask, ListTasks, CancelTask     | `getTask`, `listTasks`, `cancelTask`                                                              | `Task`, `ListTasksResponse` |
| 推播通知設定                       | `createTaskPushNotificationConfig`, `getTaskPushNotificationConfig`, `listTaskPushNotificationConfigs`, `deleteTaskPushNotificationConfig` | `TaskPushNotificationConfig` |
| GetExtendedAgentCard               | `getExtendedAgentCard`                                                                            | `AgentCard`                 |

每個方法都接受一個選填的[呼叫上下文](index.md#call-context)作為其最後一個引數。

## 傳送訊息 {id="send-a-message"}

`sendMessage` 會傳送包含使用者 `Message` 的 `SendMessageRequest`，並傳回 `ResponseEvent`：
如果代理直接回覆，則為 `Message`；如果代理透過任務進行處理，則為 `Task`。
請務必同時處理這兩種情況。

* 預設情況下，此呼叫是阻塞的：伺服器會在任務達到終止狀態、中斷狀態（`TASK_STATE_INPUT_REQUIRED` 或 `TASK_STATE_AUTH_REQUIRED`），或當回合結束時做出回應。
  呼叫的持續時間可能與代理工作時間一樣長，因此請注意[逾時](index.md#timeouts)設定。
* 若在請求的 `configuration` 中設定 `returnImmediately = true`，伺服器會在建立任務後立即傳回該任務，而代理則會繼續在背景執行。
  接著你可以透過[串流](#subscribe-to-a-task)、[GetTask](#get-list-and-cancel-tasks) 或[推播通知](#push-notification-configs)來追蹤該任務。
* `configuration` 中的 `historyLength` 可限制傳回任務中歷程記錄的訊息數量，請參閱[歷程記錄長度](../server/streaming.md#history-length)。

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
        // 代理直接回覆，未建立任務
        is Message -> println("Message: ${response.parts}")

        // 代理使用任務處理：讀取其狀態與結果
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

### 繼續對話 {id="continue-a-conversation"}

`contextId` 用於將同一個對話中的訊息與任務進行分組。
代理會將其指派給新任務，並在回應中帶回。
若要繼續該對話，請在下一則訊息中附帶此 ID。

* 若任務處於中斷狀態，可透過傳送包含該任務 `taskId` 的訊息來回覆。代理會繼續處理同一個任務。
* 若任務已處於終止狀態，則無法繼續：伺服器將拒絕傳送至該任務的訊息。
  請傳送包含 `contextId` 且不包含 `taskId` 的新訊息，以在同一個對話中啟動新任務。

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
    // 任務在 TASK_STATE_INPUT_REQUIRED 狀態等待：回覆將使其繼續執行
    if (task.status.state == TaskState.TASK_STATE_INPUT_REQUIRED) {
        client.sendMessage(userRequest(answer, contextId = task.contextId, taskId = task.id))
    }
}
```
<!--- KNIT example-agent-to-agent-client-calls-02.kt -->

## 串流訊息 {id="stream-a-message"}

`sendMessageStreaming` 與 `sendMessage` 一樣會傳送訊息，但會在回合的事件發生時即時傳回。
代理必須在其名片（card）中宣告具備 `streaming` 功能。

傳回的 `Flow<Event>` 為冷流（cold flow）：每次收集（collection）都會傳送新請求，
而取消收集則會釋放連線。
事件為下列其中之一：

* `Task`：任務的快照。對於包含任務的流程，串流會以此事件開始。
* `Message`：代理的訊息。它會結束串流。
* `TaskStatusUpdateEvent`：任務的新狀態，包含選填的訊息。
* `TaskArtifactUpdateEvent`：產物（artifact）或其區塊。
  包含 `append = true` 的區塊會接續先前具有相同 `artifactId` 的產物。
  `lastChunk = true` 則標記其最後一個區塊。

串流何時結束以及如何結束取決於伺服器，請參閱 [SendStreamingMessage](../server/streaming.md#sendstreamingmessage)。
簡而言之，它會在遇到 `Message`、終止狀態或回合結束時結束。
回合結束時任務的狀態不一定處於終止狀態，因此若需要最終結果，請勿僅依賴串流。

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

請求中的錯誤（例如不支援的操作）會導致收集在收到第一個事件之前拋出例外。
第一個事件之後發生的錯誤（例如伺服器關閉或用戶端過慢）則會在先前的事件送達後拋出例外。
請參閱[錯誤](#errors)。

## 訂閱任務 {id="subscribe-to-a-task"}

`subscribeToTask` 用於追蹤非由你啟動的任務，或是繼續追蹤某個任務。
它同樣需要 `streaming` 功能。

* 串流會以當前的 `Task` 開始，接著傳送後續的所有事件。
* 它會跨回合追蹤任務，直到任務達到終止狀態為止。
  與 `sendMessageStreaming` 不同，它不會在回合結束時結束。
* 若任務不存在或已處於終止狀態，呼叫將會失敗。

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

## 從中斷的串流中復原 {id="recover-from-an-ended-stream"}

串流可能會在你知道任務結果之前結束：

* 回合在中斷狀態下結束，或伺服器因其他原因結束了串流。
* 網路斷線。傳輸層無法將其與正常結束區分開來，因此 flow 會如同伺服器主動結束串流一樣完成。
* 伺服器驅逐了讀取過慢的用戶端，收集拋出內部錯誤（`-32603`），其 `ErrorInfo` 細節原因為 `SLOW_CONSUMER`。
  請參閱[過慢的用戶端](../server/streaming.md#slow-clients)。
* 伺服器無法儲存事件，收集拋出相同的錯誤，原因為 `STREAM_INTERRUPTED`。

在所有這些情況下，任務本身都不受影響。
可以使用 `getTask` 讀取它，如果它仍在執行中，可使用 `subscribeToTask` 再次追蹤。
以下範例示範了此操作，並將上述兩種錯誤視為串流結束進行處理。
在實際應用程式中，還應限制重試次數。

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

    // 串流未傳回任何任務，例如代理已直接回覆訊息
    val id = taskId ?: return null

    // 讀取當前的任務狀態，並持續追蹤直到它停止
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

## 取得、列出與取消任務 {id="get-list-and-cancel-tasks"}

* `getTask` 依 ID 傳回任務。若任務不存在或對呼叫者不可見，將失敗並拋出 `A2ATaskNotFoundException`。使用 `historyLength` 可限制其歷程記錄長度。
* `listTasks` 傳回一頁任務清單，依最近更新時間降冪排序。
  可依 `contextId`、`status` 或 `statusTimestampAfter` 進行篩選。
  歷程記錄受限於 `historyLength`，且僅在 `includeArtifacts = true` 時傳回產物。
  預設每頁大小為 50，上限為 100。
  請將回應中的 `nextPageToken` 作為下一個請求的 `pageToken` 傳入，直到其為空值。
* `cancelTask` 請求代理取消任務，並傳回該任務。
  若任務已處於終止狀態，或代理以取消以外的狀態完成該任務，則會失敗並拋出 `A2ATaskNotCancelableException`。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.CancelTaskRequest
import ai.koog.a2a.model.GetTaskRequest
import ai.koog.a2a.model.ListTasksRequest
import ai.koog.a2a.model.Task

-->
```kotlin
suspend fun manageTasks(client: A2AClient, taskId: String, contextId: String) {
    // 讀取任務及其最後 5 則訊息
    val task = client.getTask(GetTaskRequest(id = taskId, historyLength = 5))
    println("Task ${task.id} is ${task.status.state}")

    // 逐頁讀取對話中的所有任務（不包含其歷程記錄）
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

    // 取消任務
    val canceled = client.cancelTask(CancelTaskRequest(id = taskId))
    println("Task ${canceled.id} is ${canceled.status.state}")
}
```
<!--- KNIT example-agent-to-agent-client-calls-06.kt -->

## 推播通知設定 {id="push-notification-configs"}

用戶端可以註冊 Webhook，讓伺服器在任務發生變更時進行呼叫，以此取代串流。
代理必須在其名片中宣告具備 `pushNotifications` 功能，且伺服器必須具備儲存與傳送機制，
請參閱[推播通知](../server/push-notifications.md)。

* `createTaskPushNotificationConfig` 為現有任務註冊設定。
  `taskId` 與 `url` 為必填欄位。`token` 與 `authentication` 是伺服器傳送至你的 Webhook 的內容，
  以便驗證該呼叫。如果未設定 `id`，伺服器會自動指派一個。
* `getTaskPushNotificationConfig` 與 `deleteTaskPushNotificationConfig` 接受該設定的 `taskId` 與 `id`。
* `listTaskPushNotificationConfigs` 傳回任務的所有設定。它支援分頁用的 `pageSize` 與 `pageToken`，
  但伺服器可能會忽略它們。

若要在任務建立之前註冊設定，請在訊息請求的 `configuration` 中指定該設定（無需填入 `taskId`）：伺服器會將其附加至該請求所建立或接續的任務中。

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

## 延伸代理名片 {id="extended-agent-card"}

代理可以向經過身分驗證的用戶端提供更詳細的名片，請參閱[延伸代理名片](../server/index.md#extended-agent-card)。
`getExtendedAgentCard` 會傳回該名片，而用戶端原本的名片保持不變。
請在呼叫上下文中傳遞憑據，因此不同呼叫者獲得的結果可能會有所不同。
此呼叫要求用戶端的名片中必須宣告具備 `extendedAgentCard` 功能。

若要使用延伸名片（例如查看其技能或擴充套件），請從中建立另一個用戶端。
再次從延伸名片中選取介面。
在傳輸層之間共用同一個 HTTP 用戶端可以保持用戶端的輕量開銷。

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

若稍後需要重新整理延伸名片，請在根據公開名片建置的用戶端上呼叫 `getExtendedAgentCard`：
因為根據延伸名片建置的用戶端本身可能不會宣告該功能。

## 功能檢查 {id="capability-checks"}

若代理不支援某項操作，用戶端會在傳送任何請求之前讀取其名片的功能並拋出例外：

| 功能                 | 操作                                                          | 例外                                       |
|----------------------|---------------------------------------------------------------|--------------------------------------------|
| `streaming`          | `sendMessageStreaming`, `subscribeToTask`                     | `A2AUnsupportedOperationException`         |
| `pushNotifications`  | 四個推播通知設定操作                                          | `A2APushNotificationNotSupportedException` |
| `extendedAgentCard`  | `getExtendedAgentCard`                                        | `A2AUnsupportedOperationException`         |

串流操作會在呼叫它們時立即拋出例外，而不是在收集 flow 時。

## 錯誤 {id="errors"}

呼叫會拋出以下兩種類型之一：

* `A2AException`：用於伺服器傳回的協定錯誤，以及上述失敗的功能檢查。
  用戶端會從錯誤碼還原具體的子類別，因此你可以明確攔截例如 `A2ATaskNotFoundException`。
* `A2AClientException`：用於所有其他失敗，例如網路錯誤、逾時或格式錯誤的回應。

取消操作（Cancellation）永遠不會被包裝。
有關錯誤代碼與錯誤處理的詳細資訊，請參閱[錯誤](../errors.md#how-the-client-reports-errors)。