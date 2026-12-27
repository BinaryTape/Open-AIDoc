---
status: beta
---

# Agent executor

--8<-- "versioning-snippets.md:beta"

[`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor) インターフェースは、エージェントのロジックを実装する場所です。
これは A2A プロトコルとエージェントをつなぐ架け橋であり、サーバーがそれを呼び出し、エージェントはイベントによって結果を報告します。

エグゼキュータには2つのメソッドがあります。

* `execute`: クライアントからの1つのメッセージを処理します。これは実装が必須となる唯一のメソッドです。
* `cancel`: タスクのキャンセルリクエストを処理します。これは任意（オプショナル）であり、デフォルトではサーバーはキャンセルを "task not cancelable"（タスクはキャンセル不可）エラーで拒否します。

<!--- INCLUDE
import ai.koog.a2a.model.CancelTaskRequest
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import kotlinx.coroutines.Deferred

-->
```kotlin
class MyAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // ここにエージェントのロジックを記述
    }

    override suspend fun cancel(
        context: RequestContext<CancelTaskRequest>,
        eventProcessor: TurnEventProcessor,
        agentJob: Deferred<Unit>?
    ) {
        // ここでエージェントをキャンセル（任意）
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-01.kt -->

## ターン (Turns) {id="turns"}

**ターン (turn)** は `execute` の1回の呼び出しです。サーバーは、SendMessage および SendStreamingMessage リクエストごとにターンを開始します。
`execute` はリクエストを読み取り、イベントを送信し、このメッセージに対する処理が終了したとき、または継続のためにクライアントの操作が必要になったときにリターンします。
`execute` からリターンすることによって、ターンが終了します。

サーバーは、1つのタスクのターンを1つずつ順番に実行します。
実行中のターンを持つタスク宛てのメッセージは、クライアントが即時リターンを要求したかどうかに関わらず、時間制限なしでそのターンが終了するのを待機します。

!!! warning

    `execute` 内から自身のタスクにメッセージを送信しないでください（例: このサーバーのクライアント経由など）。
    そのメッセージは現在のターンが終了するのを待ち、ターンはそのメッセージを待つため、永久に待機（デッドロック）することになります。

終端状態（terminal state）にあるタスクを継続しようとするメッセージは、タスクを継続できないためサポートされていない操作エラーで失敗します。

ターン実行中にクライアントが受信する内容については、[Responses and streaming](streaming.md) を参照してください。

## リクエストコンテキスト (Request context) {id="request-context"}

`execute` は、リクエストを記述した [`RequestContext`](api:a2a-server::ai.koog.a2a.server.turn.RequestContext) を受け取ります:

* `params`: `SendMessageRequest` です。クライアントが省略した場合でも、メッセージには解決済みの `taskId` と `contextId` が含まれます。
* `contextId` および `taskId`: このターンのコンテキストとタスクの ID です。
  クライアントから指定されなかった場合、サーバーがこれらを生成するため、エージェントが新しいコンテキストで返信したりタスクを作成したりする際にはこれらを使用する必要があります。
* `task`: メッセージが既存のタスクを継続する場合は保存されているタスク、それ以外の場合は `null` です。
  これはターンの開始時点でのタスクであり、完全な履歴とアーティファクトを含みますが、このリクエストのメッセージ（`params` 内にある）は含まれません。
* `referencedTasks`: メッセージが `referenceTaskIds` で参照しているタスクです。
  サーバーは、`loadReferencedTasks = true` で `A2AServer` を作成した場合にのみこれらを読み込みます。
  それ以外の場合、リストは `null` になります。
* `callContext`: リクエストのヘッダー、拡張機能、テナント、およびカスタム状態です。[Call context](transport.md#call-context) を参照してください。
  `A2AServer` は特定の操作のために状態を追加できます。[Protocol methods](index.md#protocol-methods) を参照してください。

## イベントの送信 (Send events) {id="send-events"}

エージェントは [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor) を通じてクライアントに結果を送信します。
プロセッサはすべてのイベントを検証し、タスクストレージに保存して、リクエストを行ったクライアントおよびそのタスクをサブスクライブしているすべてのクライアントに配信します。
送信呼び出しが返ると、イベントは保存されています。

イベントを構築して送信する最もシンプルな方法は、タスク ID、コンテキスト ID、およびターンのタイムスタンプを自動入力する以下のヘルパーを使用することです:

| ヘルパー | 説明 |
|------------------------------------------------|-------------------------------------------------------------------------------------------------------------------|
| `sendTask(state, message)`                     | このターンのタスクを作成します。タスクを作成するターンの最初のイベントになります。 |
| `sendStatusUpdate(state, message)`             | タスクの状態を変更し、オプションでステータスメッセージを設定します。 |
| `sendArtifact(parts, artifactId, ...)`         | アーティファクト、またはアーティファクトのチャンク（ドキュメントなど、タスクの出力）を送信します。 |
| `agentMessage(parts, taskId = ...)`            | エージェントのメッセージを構築します。これは何も送信しません。結果を上記のヘルパーまたは `sendMessage` に渡します。 |

ヘルパーで設定されないフィールドが必要な場合は、イベントを独自に構築し、タスクイベントには `sendTaskEvent(event)`、メッセージには `sendMessage(message)` を使用して送信します。

### メッセージで返信する {id="reply-with-a-message"}

シンプルなチャットスタイルのエージェントの場合は、メッセージで返信します。
この返信はいかなるタスクの一部でもなく、リクエストを行ったクライアントにのみ配信されます。
サーバーはこれを保存しません。
返信はタスクに属さないため、`agentMessage` には `taskId = null` を渡してください。

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage

-->
```kotlin
class SimpleAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        eventProcessor.sendMessage(
            eventProcessor.agentMessage(listOf(TextPart("Hello from the agent!")), taskId = null)
        )
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-02.kt -->

### タスクを使用する {id="work-with-a-task"}

エージェントの処理が複数のステップや時間を要する場合、またはクライアントが後から取得したい可能性のある結果を生成する場合は、タスクを使用します。タスクには状態、メッセージの履歴、およびアーティファクトがあります。
新しいタスクの最初のイベントはタスク自体でなければならず、`sendTask` で送信します。
その後、ステータスやアーティファクトの更新を送信します。

以下のエグゼキュータはタスクを作成し、レポートをアーティファクトとして2つのチャンクで送信し、タスクを完了します:

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendArtifact
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask

-->
```kotlin
class ReportAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // タスクを作成。サーバーはその履歴にユーザーメッセージを追加します
        eventProcessor.sendTask(
            TaskState.TASK_STATE_WORKING,
            eventProcessor.agentMessage(listOf(TextPart("Writing the report...")))
        )

        // アーティファクトをチャンク単位で送信: すべてのチャンクでアーティファクトIDが共有されます
        eventProcessor.sendArtifact(
            parts = listOf(TextPart("Introduction. ")),
            artifactId = "report",
            name = "Report",
        )
        eventProcessor.sendArtifact(
            parts = listOf(TextPart("Conclusion.")),
            artifactId = "report",
            append = true, // 先ほど送信したアーティファクトに追加
            lastChunk = true,
        )

        // タスクを完了
        eventProcessor.sendStatusUpdate(TaskState.TASK_STATE_COMPLETED)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-03.kt -->

ステータスの更新には `final` フラグはありません。
`execute` からリターンするとターンが終了し、終端状態によってタスクが終了します。

### クライアントにさらなる入力を求める {id="ask-the-client-for-more-input"}

タスクはクライアントを待機できます。エージェントが必要とする情報をクライアントに伝えるメッセージとともに `TASK_STATE_INPUT_REQUIRED` 状態（または `TASK_STATE_AUTH_REQUIRED`）を送信し、`execute` からリターンします。
その後、クライアントがタスク ID を含むフォローアップメッセージを送信すると、新しいターンが開始されます。
そのターンでは、`context.task` が保存されているタスクとなり、新しいメッセージは `context.params` に格納されます。

フォローアップの場合、エージェントは `Task` を再送することなく、すぐにステータスやアーティファクトの更新を送信できます。

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask

-->
```kotlin
class ClarifyingAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        if (context.task == null) {
            // 新規タスク: 詳細を尋ねてターンを終了
            eventProcessor.sendTask(
                TaskState.TASK_STATE_INPUT_REQUIRED,
                eventProcessor.agentMessage(listOf(TextPart("What should the joke be about?")))
            )
        } else {
            // タスクへのフォローアップ: クライアントの回答はリクエストのメッセージに含まれる
            val topic = context.params.message.parts.filterIsInstance<TextPart>().joinToString(" ") { it.text }
            eventProcessor.sendStatusUpdate(
                TaskState.TASK_STATE_COMPLETED,
                eventProcessor.agentMessage(listOf(TextPart("A joke about $topic...")))
            )
        }
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-04.kt -->

### イベントを独自に構築する {id="build-events-yourself"}

ヘルパーは一般的なケースをカバーしています。
すでにアーティファクトを持っているタスクなど、それ以上の構成が必要な場合は、イベントを独自に構築して `sendTaskEvent` で送信します。
この場合、タスク ID、コンテキスト ID、およびタイムスタンプは自身で設定します。

<!--- INCLUDE
import ai.koog.a2a.model.Artifact
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TaskStatus
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import kotlin.time.Clock

-->
```kotlin
class DraftAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        eventProcessor.sendTaskEvent(
            Task(
                id = context.taskId,
                contextId = context.contextId,
                status = TaskStatus(TaskState.TASK_STATE_WORKING, timestamp = Clock.System.now()),
                artifacts = listOf(Artifact(artifactId = "draft", parts = listOf(TextPart("Draft")))),
            )
        )

        // ...
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-05.kt -->

### イベントのルール {id="event-rules"}

プロセッサはエージェントが送信するすべてのイベントを検証し、無効なイベントを拒否します:

* **ターンはメッセージまたはタスクイベントのいずれか一方のみを処理し、両方を同時に処理することはありません。**
  ターンが送信できるメッセージは1つのみで、送信後にプロセッサは閉じられます。
* **既存のタスクに対するターンはタスクイベントのみを送信します。** ステータスやアーティファクトの更新をすぐに送信でき、メッセージで返信することはできません。
* **すべてのイベントにはターンの ID が含まれます。** すべてのイベントのコンテキスト ID、およびタスクイベントのタスク ID は、プロセッサの `contextId` および `taskId` でなければなりません。ヘルパーがこれを自動的に行います。
* **終端状態になるとプロセッサが閉じられます。** その後にエージェントが送信したイベントは拒否されます。
* **既存のタスクに対する `Task` イベントは無視されます。** サーバーはそれをログに記録しますが、保存も配信もしません。
  既存のタスクを変更するには、ステータスやアーティファクトの更新を送信してください。
* **`execute` からリターンするとプロセッサは閉じられます。**

イベントの送信は、プロセッサを受け取った `execute` または `cancel` の呼び出し（その子コルーチンを含む）からのみ行ってください。
保持しておいたプロセッサを介するなど、他の場所からの送信はサポートされていません。

完全な仕様については、[`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor) API リファレンスを参照してください。

## 最終状態でターンを終了する {id="end-the-turn-in-a-final-state"}

`execute` からリターンする前に、タスクがあるべき状態を送信してください:
`TASK_STATE_COMPLETED` や `TASK_STATE_FAILED` などの終端状態（terminal state）、
または `TASK_STATE_INPUT_REQUIRED` や `TASK_STATE_AUTH_REQUIRED` などの処理待ち状態（interrupted state）です。

ターンが他の状態（例えば `TASK_STATE_WORKING` など）で終了した場合、ブロッキングの SendMessage は完了していないタスクを返し、これは A2A 仕様に準拠しません。
ストリーミングリクエストはクライアントがアクションを起こせる状態なしで終了するため、何が起きたかを確認するにはクライアントが GetTask または SubscribeToTask を呼び出す必要があります。[SendStreamingMessage](streaming.md#sendstreamingmessage) を参照してください。

## 履歴 (History) {id="history"}

サーバー自体がリクエストのユーザーメッセージをタスク履歴に追加するため、エージェントがこれを行う必要はありません:

* 新規タスクの場合、エージェントが送信する最初の `Task` にメッセージを追加します。
* フォローアップの場合、そのターンの最初のステータスまたはアーティファクト更新の直前にメッセージを追加します。
  タスクの以前のステータスメッセージは、ユーザーメッセージの前の履歴に移動します。
  エージェントがそのような更新を送信しなかった場合、メッセージは保存されません。

## エラーと失敗 (Failures) {id="failures"}

サーバーは、`execute` がスローした例外を次のように処理します
（クライアントに表示されるエラーコードについては、[Errors](../errors.md) を参照してください）:

* **最初のイベントより前にスローされた `A2AException`** はリクエストを拒否します。クライアントはそのエラーを受け取り、タスクが存在する場合でも変更されません。
  無効な入力を拒否するために使用してください。
* **その他のすべての例外、または最初のイベント以降の例外** は、ターンを失敗させます。
  サーバーは終端状態でないタスクを一般的なステータスメッセージとともに `TASK_STATE_FAILED` に遷移させ、タスクのすべてのストリームに通知します。

<!--- INCLUDE
import ai.koog.a2a.exceptions.A2AContentTypeNotSupportedException
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.sendTask

-->
```kotlin
class TextOnlyAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        if (context.params.message.parts.none { it is TextPart }) {
            // まだ何も送信されていないため、タスクの状態は保持され、クライアントがエラーを受け取ります
            throw A2AContentTypeNotSupportedException("Only text input is supported")
        }

        eventProcessor.sendTask(TaskState.TASK_STATE_COMPLETED)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-06.kt -->

`CancellationException`（例えば `withTimeout` によるものなど）を含め、エージェント自身がスローした例外も失敗として扱われます。CancelTask やシャットダウンなど、サーバー側から発生したキャンセルのみがタスクを失敗させません。

### 失敗メッセージのカスタマイズ {id="customize-the-failure-message"}

クライアントには失敗したタスクのステータスメッセージが表示されます。
これを変更するには、`A2AServer` を継承して `failureMessage` をオーバーライドします。
サーバーは、返されるメッセージのタスク ID、コンテキスト ID、およびロールを自動的に設定します。

<!--- INCLUDE
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import kotlinx.coroutines.TimeoutCancellationException

-->
```kotlin
class MyA2AServer(
    agentExecutor: AgentExecutor,
    agentCard: AgentCard
) : A2AServer(agentExecutor, agentCard) {
    override suspend fun failureMessage(taskId: String, contextId: String, error: Throwable): Message =
        Message(
            messageId = idGenerator.generateMessageId(taskId, contextId),
            role = Role.ROLE_AGENT,
            parts = listOf(
                TextPart(
                    if (error is TimeoutCancellationException) {
                        "The agent took too long to answer."
                    } else {
                        "The agent failed to answer."
                    }
                )
            )
        )
}
```
<!--- KNIT example-agent-to-agent-agent-executor-07.kt -->

`failureMessage` は短く保ち、クライアント向けの情報でない限り、例外の詳細をメッセージに含めないでください:

* サーバーはエージェントのジョブが完了した後、ターンが終了する前にこれを呼び出します。
  これが返るまで、同じタスクに対するフォローアップリクエストは待機します。
* 例外がスローされた場合、サーバーはデフォルトのメッセージ "Task failed due to an internal error" を使用します。

## タスクのキャンセル {id="cancel-a-task"}

CancelTask リクエストは `AgentExecutor.cancel` を呼び出します。デフォルトでは、"task not cancelable" エラーをスローします。
キャンセルをサポートするには、`cancel` をオーバーライドします。
エージェントを停止し、タスクを `TASK_STATE_CANCELED` に遷移させる必要があります:

<!--- INCLUDE
import ai.koog.a2a.model.CancelTaskRequest
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.delay

-->
```kotlin
class CancellableAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)
        delay(60_000) // 時間のかかる処理
        eventProcessor.sendStatusUpdate(TaskState.TASK_STATE_COMPLETED)
    }

    override suspend fun cancel(
        context: RequestContext<CancelTaskRequest>,
        eventProcessor: TurnEventProcessor,
        agentJob: Deferred<Unit>?
    ) {
        // 実行中のエージェントがあればキャンセルし、停止するまで待機
        agentJob?.cancelAndJoin()

        // カスタムメッセージとともにタスクをキャンセル済みとしてマーク
        eventProcessor.sendStatusUpdate(
            TaskState.TASK_STATE_CANCELED,
            eventProcessor.agentMessage(listOf(TextPart("The task was canceled by the user")))
        )
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-08.kt -->

キャンセルの仕組み:

* サーバーは、未知のタスクに対するリクエスト、およびすでに終端状態にあるタスクに対するリクエストを、`cancel` を呼び出す前に拒否します。
* `cancel` はリクエストと同期して実行されるため、迅速に終了する必要があります。
* `agentJob` は実行中のターンのジョブ、またはターンが実行されていない場合は `null` です。
* `cancel` の `eventProcessor` は、実行中のターンがある場合はそのプロセッサです。
  `agentJob` をキャンセルした後でも `cancel` が返るまで開いたままとなるため、キャンセル処理が完了する前にターンが終了することはありません。
  そのイベントはタスクのすべてのストリームに到達します。
* `cancel` が正常に終了したもののタスクが終端状態でない場合、サーバーは実行中のエージェントジョブをキャンセルし、ステータスメッセージなしで自動的に `TASK_STATE_CANCELED` を設定します。
* `cancel` が例外をスローした場合、その例外は CancelTask を送信したクライアントに届きます。
  その前に `agentJob` をキャンセルしていた場合、タスクが終端状態でない限り、サーバーはタスクを `TASK_STATE_FAILED` にも遷移させます。
* サーバーのシャットダウンも実行中のエージェントをキャンセルします。[Shutdown](shutdown.md) を参照してください。シャットダウンはエージェントを待たずにターンを終了するため、キャンセル処理中（例: `finally` ブロックなど）にエージェントが送信したイベントは拒否される可能性があります。
  タスクは最後に保存された状態を保持します。

## 会話メモリ (Conversation memory) {id="conversation-memory"}

A2A サーバーはタスクを保存しますが、エージェントの会話は保存しません。メッセージによる返信は一切保存されず、タスクの履歴にはそのタスクのメッセージのみが含まれます。
エージェントが複数のメッセージにまたがるメモリを必要とする場合は、独自に保持する必要があります。

このため、`a2a-server` モジュールには、オプションで利用可能な既製の抽象化が用意されています。
サーバーがこれを読み書きすることはなく、エグゼキュータがこれをバインドして使用します。

* [`MessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.MessageStorage): コンテキストごとにグループ化されたメッセージストレージのインターフェースです。すべての呼び出しはリクエストの `ServerCallContext` を受け取るため、実装によってメッセージのスコープを（例えばユーザーやテナントごとに）制限できます。
* [`InMemoryMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.InMemoryMessageStorage): 開発およびテスト用のインメモリ実装です。コールコンテキストを無視するため、すべての呼び出し元がすべてのメッセージを参照できます。
* [`ContextMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.ContextMessageStorage): 1つのコンテキストおよび1つのコールコンテキストにバインドされた `MessageStorage` のビューです。
  メッセージがバインドされたコンテキスト ID を持っていることを検証し、すべての呼び出しにコールコンテキストを渡します。
  `save`、`getAll`、`deleteAll`、および `replaceAll` を備えています。

現在のターンのコンテキストを使用して、`execute` 内でビューを作成します:

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.messages.ContextMessageStorage
import ai.koog.a2a.server.messages.InMemoryMessageStorage
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage

-->
```kotlin
class ChatAgentExecutor : AgentExecutor {
    // ターンの間で全コンテキストのメッセージを保持
    private val messageStorage = InMemoryMessageStorage()

    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // ストレージを現在のターンのコンテキストにバインド
        val contextMessages = ContextMessageStorage(context.contextId, context.callContext, messageStorage)

        // 会話の過去のメッセージ、その後に新しいメッセージ
        val earlierMessages = contextMessages.getAll()
        contextMessages.save(context.params.message)

        val reply = eventProcessor.agentMessage(
            listOf(TextPart("I remember ${earlierMessages.size} earlier messages.")),
            taskId = null,
        )

        // 返信もメモリに保持し、クライアントに応答
        contextMessages.save(reply)
        eventProcessor.sendMessage(reply)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-09.kt -->

クライアントは任意のコンテキスト ID を送信できるため、本番環境用のエージェントでは、`MessageStorage` を独自に実装し、`ServerCallContext.state` 内の所有者および `ServerCallContext.tenant` によってメッセージをパーティション分割してください
（[Tenants](storage.md#tenants) を参照）。
実装は並行して安全に使用（スレッドセーフ）できる必要があります。サーバーはタスクごとにターンを直列化しますが、コンテキストごとには行わないため、同じコンテキストのターンが同時に実行される可能性があります。
`CancellationException` は、呼び出し元自体がキャンセルされた場合にのみ外部へ伝播させてください。
ストレージに内部タイムアウトがある場合は、通常の例外でラップしてください。