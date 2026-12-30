---
status: beta
---

# 呼び出しとストリーミング

--8<-- "versioning-snippets.md:beta"

このページでは、[`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient) の操作について説明します。
メッセージの送信、結果の読み取り、ストリームによるタスクの追跡、タスクおよびプッシュ通知の管理方法を扱います。
すでにクライアントが準備されていることを前提としています。[A2A クライアント](index.md) を参照してください。

| 操作                               | メソッド                                                                                           | 結果                        |
|------------------------------------|---------------------------------------------------------------------------------------------------|-----------------------------|
| SendMessage                        | `sendMessage`                                                                                     | `Message` または `Task`     |
| SendStreamingMessage               | `sendMessageStreaming`                                                                            | `Flow<Event>`               |
| SubscribeToTask                    | `subscribeToTask`                                                                                 | `Flow<Event>`               |
| GetTask、ListTasks、CancelTask     | `getTask`、`listTasks`、`cancelTask`                                                              | `Task`、`ListTasksResponse` |
| プッシュ通知設定                   | `createTaskPushNotificationConfig`、`getTaskPushNotificationConfig`、`listTaskPushNotificationConfigs`、`deleteTaskPushNotificationConfig` | `TaskPushNotificationConfig` |
| GetExtendedAgentCard               | `getExtendedAgentCard`                                                                            | `AgentCard`                 |

すべてのメソッドは、最後の引数として任意の [呼び出しコンテキスト (call context)](index.md#call-context) を受け取ります。

## メッセージの送信 {id="send-a-message"}

`sendMessage` はユーザーの `Message` を含む `SendMessageRequest` を送信し、`ResponseEvent` を返します。
エージェントが直接回答した場合は `Message`、エージェントがタスクを処理する場合は `Task` のいずれかになります。
両方を処理できるように実装してください。

* デフォルトでは、この呼び出しはブロッキングです。タスクが終端状態（terminal state）または中断状態（interrupted state、`TASK_STATE_INPUT_REQUIRED` もしくは `TASK_STATE_AUTH_REQUIRED`）に達したとき、あるいはターンが終了したときにサーバーが応答します。
  エージェントが動作している間は呼び出しが続く可能性があるため、[タイムアウト](index.md#timeouts) に注意してください。
* リクエストの `configuration` で `returnImmediately = true` を設定すると、サーバーはタスクを作成するとすぐにそれを返し、エージェントは処理を続行します。
  その後は、[ストリーム](#subscribe-to-a-task)、[GetTask](#get-list-and-cancel-tasks)、または [プッシュ通知](#push-notification-configs) を使用してタスクを追跡します。
* `configuration` の `historyLength` は、返されるタスク内の履歴メッセージ数を制限します。
  詳細については [履歴の長さ (History length)](../server/streaming.md#history-length) を参照してください。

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
        // エージェントがタスクを生成せず直接応答した場合
        is Message -> println("Message: ${response.parts}")

        // エージェントがタスクを処理している場合: 状態と結果を読み取ります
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

### 会話の継続 {id="continue-a-conversation"}

`contextId` は、1つの会話に属するメッセージとタスクをグループ化します。
エージェントはこれを新しいタスクに割り当て、レスポンスに含めて返します。
会話を継続するには、次のメッセージにその ID を含めて送信します。

* タスクが中断状態にある場合は、そのタスクの `taskId` を含めてメッセージを送信することで応答します。
  エージェントは同じタスクを継続します。
* タスクが終端状態にある場合、継続することはできません。サーバーはそのタスク宛てのメッセージを拒否します。
  同じ会話内で新しいタスクを開始するには、`contextId` を指定し、`taskId` は含めずに新しいメッセージを送信してください。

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
    // タスクは TASK_STATE_INPUT_REQUIRED で待機中: 回答を送信して処理を継続します
    if (task.status.state == TaskState.TASK_STATE_INPUT_REQUIRED) {
        client.sendMessage(userRequest(answer, contextId = task.contextId, taskId = task.id))
    }
}
```
<!--- KNIT example-agent-to-agent-client-calls-02.kt -->

## メッセージのストリーミング {id="stream-a-message"}

`sendMessageStreaming` は `sendMessage` と同様にメッセージを送信し、ターンのイベントが発生するたびに返します。
エージェントはカード内で `streaming` 機能を宣言している必要があります。

返される `Flow<Event>` はコールド（cold）です。収集（collect）するたびに新しいリクエストが送信され、
収集をキャンセルすると接続が解放されます。
イベントは以下のいずれかです。

* `Task`: タスクのスナップショット。タスクの場合、ストリームはここから始まります。
* `Message`: エージェントからのメッセージ。ストリームを終了させます。
* `TaskStatusUpdateEvent`: オプションのメッセージを含む、タスクの新しい状態。
* `TaskArtifactUpdateEvent`: アーティファクト、またはそのチャンク（部分データ）。
  `append = true` のチャンクは、それ以前に受信した同じ `artifactId` を持つアーティファクトの続きとなります。
  `lastChunk = true` はその最後のチャンクであることを示します。

ストリームがいつ、どのように終了するかはサーバーによって異なります。[SendStreamingMessage](../server/streaming.md#sendstreamingmessage) を参照してください。
要約すると、`Message` の受信時、終端状態への到達時、またはターンの終了時にストリームは終了します。
ターンの終了時におけるタスクの状態は必ずしも終端状態とは限らないため、結果が必要な場合はストリームだけに依存しないでください。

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

サポートされていない操作など、リクエストにエラーがある場合、収集（collection）は最初のイベントの前に例外をスローします。
シャットダウンや低速なクライアントなど、最初のイベント以降にエラーが発生した場合は、それまでに受信したイベントの後に例外がスローされます。
詳細は [エラー](#errors) を参照してください。

## タスクのサブスクライブ {id="subscribe-to-a-task"}

`subscribeToTask` は、自身が開始していないタスクを追跡したり、タスクの追跡を再開したりします。
これにも `streaming` 機能が必要です。

* ストリームは現在の `Task` から始まり、その後のすべてのイベントを配信します。
* ターンを跨いでタスクを追跡し、終端状態で終了します。
  `sendMessageStreaming` とは異なり、ターンの終了時には終了しません。
* タスクが存在しないか、すでに終端状態にある場合、呼び出しは失敗します。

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

## 終了したストリームからの復旧 {id="recover-from-an-ended-stream"}

タスクの結果が判明する前にストリームが終了することがあります。

* ターンが中断状態で終了した、またはサーバーが別の理由でストリームを終了した。
* ネットワークによって接続が切断された。トランスポート層では通常の終了と区別できないため、サーバーがストリームを終了したかのようにフローが完了します。
* サーバーが低速なリーダー（slow reader）を排除し、理由 `SLOW_CONSUMER` の `ErrorInfo` 詳細を含む内部エラー（`-32603`）を収集がスローした。
  [低速なクライアント (Slow clients)](../server/streaming.md#slow-clients) を参照してください。
* サーバーがイベントを保存できず、収集が理由 `STREAM_INTERRUPTED` で同じエラーをスローした。

これらいずれの場合でも、タスク自体には影響しません。
`getTask` でタスクを読み取り、まだ実行中であれば `subscribeToTask` で再度追跡してください。
以下の例ではこの処理を行い、上記2つのエラーをストリームの終了と同様に扱っています。
実際のアプリケーションでは、試行回数の上限も設定してください。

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

    // エージェントがメッセージで応答した場合など、ストリームがタスクを送信しなかった場合
    val id = taskId ?: return null

    // 現在の状態のタスクを読み取り、停止するまで追跡します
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

## タスクの取得、一覧表示、キャンセル {id="get-list-and-cancel-tasks"}

* `getTask` は ID によってタスクを返します。存在しないタスク、または呼び出し元から参照できないタスクの場合は、`A2ATaskNotFoundException` で失敗します。履歴を制限するには `historyLength` を使用します。
* `listTasks` はタスクのページを返します（最終更新日時が新しい順）。
  `contextId`、`status`、または `statusTimestampAfter` でフィルタリングできます。
  履歴は `historyLength` で制限され、アーティファクトは `includeArtifacts = true` の場合にのみ返されます。
  ページサイズはデフォルトで 50、最大で 100 です。
  空になるまで、レスポンスの `nextPageToken` を次のリクエストの `pageToken` として渡してください。
* `cancelTask` はエージェントにタスクのキャンセルを要求し、そのタスクを返します。
  タスクが終端状態にある場合、またはエージェントがキャンセル以外の状態でタスクを終了した場合は、`A2ATaskNotCancelableException` で失敗します。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.CancelTaskRequest
import ai.koog.a2a.model.GetTaskRequest
import ai.koog.a2a.model.ListTasksRequest
import ai.koog.a2a.model.Task

-->
```kotlin
suspend fun manageTasks(client: A2AClient, taskId: String, contextId: String) {
    // 直近5件のメッセージとともにタスクを読み取ります
    val task = client.getTask(GetTaskRequest(id = taskId, historyLength = 5))
    println("Task ${task.id} is ${task.status.state}")

    // 会話のすべてのタスクを、履歴なしでページごとに読み取ります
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

    // タスクをキャンセルします
    val canceled = client.cancelTask(CancelTaskRequest(id = taskId))
    println("Task ${canceled.id} is ${canceled.status.state}")
}
```
<!--- KNIT example-agent-to-agent-client-calls-06.kt -->

## プッシュ通知設定 {id="push-notification-configs"}

ストリームの代わりに、クライアントはタスクの変更時にサーバーが呼び出す Webhook を登録できます。
エージェントはカード内で `pushNotifications` 機能を宣言している必要があり、サーバーにはストレージと送信機能（sender）が必要です。
[プッシュ通知](../server/push-notifications.md) を参照してください。

* `createTaskPushNotificationConfig` は、既存のタスクに対する設定を登録します。
  `taskId` と `url` は必須です。`token` と `authentication` は、Webhook が呼び出しを検証できるようにサーバーが送信する情報です。`id` を指定しない場合、サーバーが自動的に割り当てます。
* `getTaskPushNotificationConfig` と `deleteTaskPushNotificationConfig` は、`taskId` と設定の `id` を受け取ります。
* `listTaskPushNotificationConfigs` は、タスクの設定一覧を返します。ページネーション用の `pageSize` と `pageToken` が用意されていますが、サーバー側で無視される場合があります。

タスクが存在する前に設定を登録するには、メッセージリクエストの `configuration` に `taskId` を含めずに設定を指定します。サーバーは、そのリクエストによって作成または継続されるタスクに設定を関連付けます。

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

## 拡張エージェントカード {id="extended-agent-card"}

エージェントは、認証されたクライアントに対してより詳細なカードを提供できます。[拡張エージェントカード (Extended agent card)](../server/index.md#extended-agent-card) を参照してください。
`getExtendedAgentCard` はそれを返し、クライアントのカード自体は変更されません。
呼び出しコンテキストで認証情報を渡すため、呼び出し元によって結果が異なる場合があります。
この呼び出しには、クライアントのカード内で `extendedAgentCard` 機能が宣言されている必要があります。

拡張カードを使用する（スキルや拡張機能を確認するなど）には、そこから別のクライアントを作成します。
拡張カードからインターフェースを再度選択してください。
トランスポート間で 1 つの HTTP クライアントを共有することで、クライアントの負荷を低く保つことができます。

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

後から拡張カードを更新する場合は、公開カードから構築したクライアントで `getExtendedAgentCard` を呼び出してください。
拡張カードから構築されたクライアントでは、その機能が宣言されていない可能性があります。

## 機能チェック {id="capability-checks"}

クライアントはカードの機能を読み取り、エージェントが操作をサポートしていない場合は、リクエストを送信する前に例外をスローします。

| 機能                 | 操作                                                          | 例外                                       |
|----------------------|---------------------------------------------------------------|--------------------------------------------|
| `streaming`          | `sendMessageStreaming`、`subscribeToTask`                     | `A2AUnsupportedOperationException`         |
| `pushNotifications`  | 4 つのプッシュ通知設定操作                                    | `A2APushNotificationNotSupportedException` |
| `extendedAgentCard`  | `getExtendedAgentCard`                                        | `A2AUnsupportedOperationException`         |

ストリーミング操作は、フローを収集（collect）したときではなく、メソッドを呼び出したときにスローされます。

## エラー {id="errors"}

呼び出しは、次の 2 つの型のいずれかをスローします。

* `A2AException`: サーバーから返されたプロトコルエラー、および上記の機能チェックの失敗。
  クライアントはエラーコードからサブクラスを復元するため、例えば `A2ATaskNotFoundException` などをキャッチできます。
* `A2AClientException`: ネットワークエラー、タイムアウト、不正なレスポンスなど、その他のすべての障害。

キャンセル（Cancellation）はラップされません。
エラーコードとエラー処理の詳細については、[エラー](../errors.md#how-the-client-reports-errors) を参照してください。