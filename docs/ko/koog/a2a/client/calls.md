---
status: beta
---

# 호출 및 스트리밍

--8<-- "versioning-snippets.md:beta"

이 페이지에서는 [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient)의 작업에 대해 설명합니다.
메시지를 전송하고 결과를 읽는 방법, 스트림으로 태스크를 추적하는 방법, 그리고 태스크 및 푸시 알림을 관리하는 방법을 다룹니다.
클라이언트가 이미 준비되어 있다고 가정합니다. 자세한 내용은 [A2A client](index.md)를 참고하세요.

| 작업                               | 메서드                                                                                            | 결과                        |
|------------------------------------|---------------------------------------------------------------------------------------------------|-----------------------------|
| SendMessage                        | `sendMessage`                                                                                     | `Message` 또는 `Task`       |
| SendStreamingMessage               | `sendMessageStreaming`                                                                            | `Flow<Event>`               |
| SubscribeToTask                    | `subscribeToTask`                                                                                 | `Flow<Event>`               |
| GetTask, ListTasks, CancelTask     | `getTask`, `listTasks`, `cancelTask`                                                              | `Task`, `ListTasksResponse` |
| 푸시 알림 설정                     | `createTaskPushNotificationConfig`, `getTaskPushNotificationConfig`, `listTaskPushNotificationConfigs`, `deleteTaskPushNotificationConfig` | `TaskPushNotificationConfig` |
| GetExtendedAgentCard               | `getExtendedAgentCard`                                                                            | `AgentCard`                 |

모든 메서드는 선택적 매개변수인 [호출 컨텍스트(call context)](index.md#call-context)를 마지막 인자로 받습니다.

## 메시지 전송 {id="send-a-message"}

`sendMessage`는 사용자의 `Message`가 포함된 `SendMessageRequest`를 전송하고, `ResponseEvent`를 반환합니다.
에이전트가 직접 응답하면 `Message`를, 태스크를 통해 작업하면 `Task`를 반환합니다.
두 경우를 모두 처리해야 합니다.

* 기본적으로 이 호출은 블로킹(blocking) 방식으로 동작합니다. 태스크가 종료 상태(terminal state)나 중단된 상태(interrupted state, `TASK_STATE_INPUT_REQUIRED` 또는 `TASK_STATE_AUTH_REQUIRED`)에 도달하거나 턴(turn)이 종료될 때 서버가 응답합니다.
  에이전트가 작업하는 동안 호출이 계속 유지될 수 있으므로 [타임아웃](index.md#timeouts)에 유의하세요.
* 요청의 `configuration`에서 `returnImmediately = true`로 설정하면 서버는 태스크를 생성하자마자 이를 반환하고, 에이전트는 계속 작업을 진행합니다.
  그 후 [스트림](#subscribe-to-a-task), [GetTask](#get-list-and-cancel-tasks), 또는 [푸시 알림](#push-notification-configs)을 통해 태스크를 추적할 수 있습니다.
* `configuration`의 `historyLength`는 반환되는 태스크의 히스토리 메시지 수를 제한합니다.
  자세한 내용은 [히스토리 길이](../server/streaming.md#history-length)를 참고하세요.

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
        // 태스크 없이 에이전트가 직접 응답한 경우
        is Message -> println("Message: ${response.parts}")

        // 에이전트가 태스크로 작업하는 경우: 상태 및 결과를 확인합니다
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

### 대화 이어가기 {id="continue-a-conversation"}

`contextId`는 하나의 대화에 속한 메시지와 태스크들을 그룹화합니다.
에이전트는 이를 새 태스크에 할당하며, 응답에 포함되어 전달됩니다.
대화를 이어가려면 다음 메시지에 이 값을 함께 전송하세요.

* 태스크가 중단된 상태인 경우, 해당 태스크의 `taskId`를 포함하여 메시지를 보내 응답할 수 있습니다.
  에이전트는 동일한 태스크를 이어서 진행합니다.
* 태스크가 종료된 상태라면 이어서 진행할 수 없으며, 서버는 해당 태스크로 전달되는 메시지를 거부합니다.
  동일한 대화 내에서 새 태스크를 시작하려면 `taskId` 없이 `contextId`만 포함하여 새 메시지를 전송하세요.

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
    // 태스크가 TASK_STATE_INPUT_REQUIRED 상태로 대기 중입니다. 답변을 보내 작업을 재개합니다
    if (task.status.state == TaskState.TASK_STATE_INPUT_REQUIRED) {
        client.sendMessage(userRequest(answer, contextId = task.contextId, taskId = task.id))
    }
}
```
<!--- KNIT example-agent-to-agent-client-calls-02.kt -->

## 메시지 스트리밍 {id="stream-a-message"}

`sendMessageStreaming`은 `sendMessage`와 마찬가지로 메시지를 전송하지만, 해당 턴 동안 발생하는 이벤트를 실시간으로 반환합니다.
에이전트는 자신의 카드에 `streaming` 기능을 선언해야 합니다.

반환되는 `Flow<Event>`는 콜드 스트림(cold flow)입니다. 수집(collect)할 때마다 새로운 요청이 전송되며,
수집을 취소하면 연결이 해제됩니다.
이벤트는 다음 중 하나입니다:

* `Task`: 태스크의 스냅샷입니다. 태스크의 경우 스트림이 이 이벤트로 시작됩니다.
* `Message`: 에이전트의 메시지입니다. 이 이벤트와 함께 스트림이 종료됩니다.
* `TaskStatusUpdateEvent`: 선택적 메시지가 포함된 태스크의 새로운 상태입니다.
* `TaskArtifactUpdateEvent`: 아티팩트(artifact) 또는 그 일부 조각(chunk)입니다.
  `append = true`인 청크는 이전에 전달된 동일한 `artifactId`를 가진 아티팩트를 이어갑니다.
  `lastChunk = true`는 마지막 청크임을 나타냅니다.

스트림이 언제, 어떻게 종료되는지는 서버에 따라 달라집니다. 자세한 내용은 [SendStreamingMessage](../server/streaming.md#sendstreamingmessage)를 참고하세요.
요약하자면, 스트림은 `Message`가 전달되거나, 종료 상태에 도달하거나, 턴이 끝날 때 종료됩니다.
턴이 끝났을 때의 태스크 상태가 항상 종료 상태인 것은 아니므로, 최종 결과가 필요한 경우 스트림에만 의존해서는 안 됩니다.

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

지원되지 않는 작업과 같이 요청 자체에 오류가 있으면 첫 번째 이벤트가 발생하기 전에 수집 과정에서 예외가 발생합니다(throw).
셧다운이나 느린 클라이언트(slow client)와 같이 첫 번째 이벤트 이후에 발생하는 오류는 이전 이벤트들이 전달된 후에 예외를 발생시킵니다.
자세한 내용은 [오류](#errors)를 참고하세요.

## 태스크 구독 {id="subscribe-to-a-task"}

`subscribeToTask`는 사용자가 직접 시작하지 않은 태스크를 추적하거나, 기존에 추적하던 태스크를 다시 추적할 때 사용합니다.
이 작업 역시 `streaming` 기능이 필요합니다.

* 스트림은 현재 `Task` 상태로 시작하여 이후 발생하는 모든 이벤트를 전달합니다.
* 여러 턴에 걸쳐 태스크를 추적하며, 최종 종료 상태(terminal state)에 도달하면 스트림이 종료됩니다.
  `sendMessageStreaming`과 달리 턴이 끝났다고 해서 스트림이 끝나지 않습니다.
* 태스크가 존재하지 않거나 이미 종료 상태라면 호출이 실패합니다.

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

## 종료된 스트림 복구하기 {id="recover-from-an-ended-stream"}

태스크의 결과를 확인하기 전에 스트림이 종료될 수 있습니다:

* 턴이 중단된 상태로 끝났거나, 다른 이유로 서버가 스트림을 종료한 경우입니다.
* 네트워크 연결이 끊긴 경우입니다. 전송 계층(transport)에서는 정상적인 종료와 구분할 수 없으므로,
  서버가 스트림을 정상 종료한 것처럼 플로우가 완료됩니다.
* 서버가 느린 수신자(slow reader)를 연결에서 제외하여, 컬렉션에서 `SLOW_CONSUMER` 사유가 담긴 `ErrorInfo` 상세 정보와 함께
  내부 오류(`-32603`) 예외가 발생한 경우입니다.
  자세한 내용은 [느린 클라이언트](../server/streaming.md#slow-clients)를 참고하세요.
* 서버가 이벤트를 저장하지 못하여, 사유가 `STREAM_INTERRUPTED`인 동일한 오류로 인해
  수집 중 예외가 발생한 경우입니다.

이러한 모든 경우에도 태스크 자체에는 영향이 없습니다.
`getTask`로 상태를 확인하고, 여전히 실행 중이라면 `subscribeToTask`로 다시 추적하면 됩니다.
아래 예제에서는 이를 수행하며, 위의 두 오류를 스트림의 정상 종료처럼 처리합니다.
실제 애플리케이션에서는 재시도 횟수도 제한해야 합니다.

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

    // 에이전트가 메시지로 응답하는 등 스트림에서 태스크가 전달되지 않은 경우
    val id = taskId ?: return null

    // 현재 상태의 태스크를 읽어오고 종료될 때까지 추적합니다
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

## 태스크 조회, 목록 가져오기 및 취소 {id="get-list-and-cancel-tasks"}

* `getTask`는 ID로 태스크를 조회하여 반환합니다. 존재하지 않거나 호출자에게 표시 권한이 없는 태스크는
  `A2ATaskNotFoundException`과 함께 실패합니다. `historyLength`를 사용하여 히스토리 개수를 제한할 수 있습니다.
* `listTasks`는 가장 최근에 업데이트된 순서대로 태스크 목록의 한 페이지를 반환합니다.
  `contextId`, `status`, 또는 `statusTimestampAfter`로 필터링할 수 있습니다.
  히스토리는 `historyLength`로 제한되며, 아티팩트는 `includeArtifacts = true`인 경우에만 반환됩니다.
  페이지 크기는 기본 50개이며 최대 100개입니다.
  비어 있을 때까지 응답의 `nextPageToken`을 다음 요청의 `pageToken`으로 전달합니다.
* `cancelTask`는 에이전트에 태스크 취소를 요청하고 해당 태스크를 반환합니다.
  태스크가 이미 종료되었거나, 에이전트가 취소 상태 이외의 상태로 작업을 완료한 경우
  `A2ATaskNotCancelableException`과 함께 실패합니다.

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.CancelTaskRequest
import ai.koog.a2a.model.GetTaskRequest
import ai.koog.a2a.model.ListTasksRequest
import ai.koog.a2a.model.Task

-->
```kotlin
suspend fun manageTasks(client: A2AClient, taskId: String, contextId: String) {
    // 마지막 메시지 5개와 함께 태스크를 조회합니다
    val task = client.getTask(GetTaskRequest(id = taskId, historyLength = 5))
    println("Task ${task.id} is ${task.status.state}")

    // 히스토리 없이 대화의 모든 태스크를 페이지 단위로 조회합니다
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

    // 태스크를 취소합니다
    val canceled = client.cancelTask(CancelTaskRequest(id = taskId))
    println("Task ${canceled.id} is ${canceled.status.state}")
}
```
<!--- KNIT example-agent-to-agent-client-calls-06.kt -->

## 푸시 알림 설정 {id="push-notification-configs"}

스트림 대신 클라이언트는 태스크가 변경될 때 서버가 호출할 웹후크(webhook)를 등록할 수 있습니다.
에이전트는 카드에 `pushNotifications` 기능을 선언해야 하며, 서버에는 스토리지와 발신자가 구성되어 있어야 합니다.
자세한 내용은 [푸시 알림](../server/push-notifications.md)을 참고하세요.

* `createTaskPushNotificationConfig`는 기존 태스크에 대한 설정을 등록합니다.
  `taskId`와 `url`은 필수 항목입니다. `token` 및 `authentication`은 웹후크가 호출을 검증할 수 있도록 서버가 웹후크로 전달하는 값입니다.
  `id`를 지정하지 않으면 서버가 임의로 할당합니다.
* `getTaskPushNotificationConfig` 및 `deleteTaskPushNotificationConfig`는 `taskId`와 설정의 `id`를 인자로 받습니다.
* `listTaskPushNotificationConfigs`는 특정 태스크의 설정 목록을 반환합니다. 페이징을 위한 `pageSize` 및 `pageToken` 매개변수가 제공되지만,
  서버에 따라 무시될 수 있습니다.

태스크가 생성되기 전에 설정을 등록하려면 메시지 요청의 `configuration`에 `taskId` 없이 설정값을 전달하세요.
그러면 서버가 해당 요청으로 생성되거나 이어지는 태스크에 이 설정을 연결합니다.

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

## 확장 에이전트 카드 {id="extended-agent-card"}

에이전트는 인증된 클라이언트에 더 상세한 카드를 제공할 수 있습니다. 자세한 내용은
[확장 에이전트 카드](../server/index.md#extended-agent-card)를 참고하세요.
`getExtendedAgentCard`는 이 카드를 반환하며, 클라이언트의 카드는 변경되지 않고 유지됩니다.
호출 컨텍스트에 인증 정보(credentials)를 전달하여 호출자마다 다른 결과를 받을 수 있습니다.
이 호출을 사용하려면 클라이언트 카드에 `extendedAgentCard` 기능이 있어야 합니다.

기술(skills)이나 확장(extensions)을 확인하는 등 확장 카드를 활용하려면, 이 확장 카드로 새로운 클라이언트를 생성하세요.
확장 카드에서 인터페이스를 다시 선택합니다.
여러 전송 계층 간에 하나의 HTTP 클라이언트를 공유하면 클라이언트를 가볍게 유지할 수 있습니다.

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

나중에 확장 카드를 새로고침하려면 공개 카드(public card)로 빌드한 클라이언트에서 `getExtendedAgentCard`를 호출하세요.
확장 카드로 빌드된 클라이언트는 해당 기능을 선언하지 않았을 수도 있습니다.

## 기능 확인 {id="capability-checks"}

클라이언트는 카드의 기능을 확인하고, 에이전트가 해당 작업을 지원하지 않는 경우 요청을 전송하기 전에 예외를 발생시킵니다:

| 기능                  | 작업                                                          | 예외                                       |
|----------------------|---------------------------------------------------------------|--------------------------------------------|
| `streaming`          | `sendMessageStreaming`, `subscribeToTask`                     | `A2AUnsupportedOperationException`         |
| `pushNotifications`  | 네 가지 푸시 알림 설정 작업                                   | `A2APushNotificationNotSupportedException` |
| `extendedAgentCard`  | `getExtendedAgentCard`                                        | `A2AUnsupportedOperationException`         |

스트리밍 작업은 플로우(flow)를 수집할 때가 아니라 호출하는 시점에 예외를 발생시킵니다.

## 오류 {id="errors"}

호출 시 다음 두 가지 유형 중 하나의 예외가 발생합니다:

* 서버가 반환한 프로토콜 오류 및 위에서 설명한 기능 확인 실패 시 발생하는 `A2AException`입니다.
  클라이언트는 오류 코드로부터 서브클래스를 복원하므로, 예를 들어 `A2ATaskNotFoundException`과 같은 특정 예외를 직접 잡아서(catch) 처리할 수 있습니다.
* 네트워크 오류, 타임아웃, 잘못된 형식의 응답 등 그 외의 모든 실패 시 발생하는 `A2AClientException`입니다.

취소(Cancellation) 예외는 래핑되지 않습니다.
오류 코드 및 오류 처리에 대한 자세한 내용은 [오류](../errors.md#how-the-client-reports-errors)를 참고하세요.