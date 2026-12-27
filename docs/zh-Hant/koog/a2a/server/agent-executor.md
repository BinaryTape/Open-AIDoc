---
status: beta
---

# Agent 執行器

--8<-- "versioning-snippets.md:beta"

[`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor) 介面是您實作 Agent 邏輯的地方。
它是 A2A 協定與您的 Agent 之間的橋樑：伺服器呼叫它，而它則透過事件回報。

執行器有兩個方法：

* `execute` 處理來自用戶端的一則訊息。這是您唯一必須實作的方法。
* `cancel` 處理取消任務的請求。它是可選的：預設情況下，伺服器會以「task not cancelable（任務不可取消）」錯誤拒絕取消。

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
        // 在此處實作 Agent 邏輯
    }

    override suspend fun cancel(
        context: RequestContext<CancelTaskRequest>,
        eventProcessor: TurnEventProcessor,
        agentJob: Deferred<Unit>?
    ) {
        // 在此處取消 Agent，可選
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-01.kt -->

## 輪次 (Turns) {id="turns"}

一個**輪次 (turn)** 是一次 `execute` 的呼叫：伺服器會為每個 SendMessage 和 SendStreamingMessage 請求啟動一個輪次。
`execute` 讀取請求、傳送事件，並在此訊息的工作完成或需要用戶端繼續時返回。
從 `execute` 返回即代表結束該輪次。

伺服器一次只執行一個任務的一個輪次。
若某個任務已有正在執行的輪次，該任務收到的訊息將會無時間限制地等待該輪次結束，無論用戶端是否要求立即返回。

!!! warning

    請勿從 `execute` 傳送訊息給您自己的任務（例如透過此伺服器的用戶端）。
    該訊息會等待目前輪次結束，而目前輪次又在等待該訊息，從而導致永遠等待。

試圖延續處於終止狀態之任務的訊息將會失敗，並回傳不支援的操作錯誤，因為該任務已無法繼續。

關於輪次執行期間用戶端會收到什麼內容，請參閱[回應與串流](streaming.md)。

## 請求上下文 {id="request-context"}

`execute` 會取得一個描述該請求的 [`RequestContext`](api:a2a-server::ai.koog.a2a.server.turn.RequestContext)：

* `params`：`SendMessageRequest`。即使用戶端省略了 `taskId` 和 `contextId`，該訊息中也包含已解析出的 `taskId` 與 `contextId`。
* `contextId` 與 `taskId`：此輪次的上下文 ID 與任務 ID。若用戶端未提供，伺服器會自動產生，且您的 Agent 在新上下文中回覆或建立任務時必須使用它們。
* `task`：若此訊息延續現有任務，則為已存儲的任務，否則為 `null`。它是輪次開始時的任務狀態，包含其完整的歷程記錄和產物 (artifacts)，但不包含此請求中的訊息（該訊息位於 `params` 中）。
* `referencedTasks`：此訊息在 `referenceTaskIds` 中參照的任務。僅當您在建立 `A2AServer` 時設定 `loadReferencedTasks = true`，伺服器才會讀取它們。否則，該清單為 `null`。
* `callContext`：請求的標頭、擴充套件和租戶，以及自訂狀態。請參閱[呼叫上下文 (Call context)](transport.md#call-context)。`A2AServer` 可以針對特定操作向狀態新增內容，請參閱[協定方法 (Protocol methods)](index.md#protocol-methods)。

## 傳送事件 {id="send-events"}

Agent 透過 [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor) 將其結果傳送給用戶端。
處理器會檢查每個事件，將其儲存於任務存儲中，並傳遞給發送請求的用戶端以及所有訂閱該任務的用戶端。
當傳送呼叫返回時，該事件即已儲存。

建置並傳送事件最簡單的方法是使用以下幫助程式，它們會自動填入該輪次的任務 ID、上下文 ID 以及時間戳記：

| 幫助程式 | 功能說明 |
|---|---|
| `sendTask(state, message)` | 建立此輪次的任務。這是建立任務的輪次所發出的第一個事件。 |
| `sendStatusUpdate(state, message)` | 變更任務狀態，並可選地設定狀態訊息。 |
| `sendArtifact(parts, artifactId, ...)` | 傳送產物或產物區塊：任務的輸出（例如文件）。 |
| `agentMessage(parts, taskId = ...)` | 建置 Agent 的訊息。它不會傳送任何內容：請將結果傳遞給上述幫助程式或 `sendMessage`。 |

如果您需要幫助程式未設定的欄位，請自行建置事件，並使用 `sendTaskEvent(event)` 傳送任務事件，或使用 `sendMessage(message)` 傳送訊息。

### 以訊息回覆 {id="reply-with-a-message"}

對於簡單的對話式 Agent，可以直接以訊息回覆。
此回覆不屬於任何任務，且僅會傳遞給發送請求的用戶端。
伺服器不會儲存它。
請將 `taskId = null` 傳遞給 `agentMessage`，因為該回覆不隸屬於任務。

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

### 處理任務 {id="work-with-a-task"}

如果您的 Agent 工作需要多個步驟或耗費時間，或者產生的結果用戶端稍後可能想獲取，請使用任務。任務具有狀態、訊息歷程記錄和產物。
新任務的第一個事件必須是任務本身，您需透過 `sendTask` 傳送。
在此之後，傳送狀態和產物更新。

以下執行器會建立任務、以兩個區塊傳送一份報告作為產物，並完成該任務：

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
        // 建立任務；伺服器會將使用者訊息新增至其歷程記錄中
        eventProcessor.sendTask(
            TaskState.TASK_STATE_WORKING,
            eventProcessor.agentMessage(listOf(TextPart("Writing the report...")))
        )

        // 分區塊傳送一個產物：所有區塊共用相同的產物 ID
        eventProcessor.sendArtifact(
            parts = listOf(TextPart("Introduction. ")),
            artifactId = "report",
            name = "Report",
        )
        eventProcessor.sendArtifact(
            parts = listOf(TextPart("Conclusion.")),
            artifactId = "report",
            append = true, // 附加到先前傳送的產物中
            lastChunk = true,
        )

        // 完成任務
        eventProcessor.sendStatusUpdate(TaskState.TASK_STATE_COMPLETED)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-03.kt -->

狀態更新沒有 `final` 旗標。
輪次在 `execute` 返回時結束，而終止狀態則結束任務。

### 要求用戶端提供更多輸入 {id="ask-the-client-for-more-input"}

任務可以等待用戶端。傳送 `TASK_STATE_INPUT_REQUIRED` 狀態（或 `TASK_STATE_AUTH_REQUIRED`）並附帶一則告知用戶端 Agent 需要何種資訊的訊息，然後從 `execute` 返回。
用戶端隨後會傳送包含任務 ID 的後續訊息，這將啟動一個新的輪次。
在該輪次中，`context.task` 為儲存的任務，而新訊息則位於 `context.params` 中。

對於後續訊息，Agent 可以立即傳送狀態和產物更新，而無需再次傳送 `Task`。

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
            // 新任務：詢問詳細資訊並結束輪次
            eventProcessor.sendTask(
                TaskState.TASK_STATE_INPUT_REQUIRED,
                eventProcessor.agentMessage(listOf(TextPart("What should the joke be about?")))
            )
        } else {
            // 任務的後續處理：用戶端的回答位於請求訊息中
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

### 自行建置事件 {id="build-events-yourself"}

幫助程式涵蓋了常見情況。
如果您有更多需求（例如任務已包含產物），請自行建置事件並使用 `sendTaskEvent` 傳送。
在此情況下，您需要自行填入任務 ID、上下文 ID 和時間戳記。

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

### 事件規則 {id="event-rules"}

處理器會驗證您的 Agent 傳送的每個事件，並拒絕無效事件：

* **一個輪次只能處理訊息或任務事件中的一種，絕不能兩者兼有。**
  一個輪次只能傳送一則訊息，之後處理器便會關閉。
* **現有任務上的輪次僅傳送任務事件。** 它可以立即傳送狀態與產物更新，且無法以訊息回覆。
* **每個事件都必須帶有該輪次的 ID。** 所有事件的上下文 ID 以及任務事件的任務 ID 必須與處理器的 `contextId` 和 `taskId` 一致。幫助程式會為您處理這一點。
* **終止狀態會關閉處理器。** Agent 在此之後傳送的事件將會被拒絕。
* **現有任務的 `Task` 事件將被忽略。** 伺服器會記錄日誌，既不儲存也不傳遞它。若要變更現有任務，請傳送狀態與產物更新。
* **處理器在 `execute` 返回時關閉。**

請僅從接收到該處理器的 `execute` 或 `cancel` 呼叫（包括其子協同程式）中傳送事件。
不支援從其他位置傳送事件（例如透過您先前儲存的處理器）。

如需完整的協定規格，請參閱 [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor) API 參考。

## 以最終狀態結束輪次 {id="end-the-turn-in-a-final-state"}

在 `execute` 返回之前，請傳送任務應處於的狀態：終止狀態（如 `TASK_STATE_COMPLETED` 或 `TASK_STATE_FAILED`），或是中斷狀態（如 `TASK_STATE_INPUT_REQUIRED` 或 `TASK_STATE_AUTH_REQUIRED`）。

如果輪次以其他狀態結束（例如 `TASK_STATE_WORKING`），阻塞式的 SendMessage 會傳回尚未完成的任務，這不符合 A2A 規範。
串流請求結束時將不會帶有可供用戶端採取行動的狀態，且用戶端必須呼叫 GetTask 或 SubscribeToTask 來確認發生了什麼事。請參閱 [SendStreamingMessage](streaming.md#sendstreamingmessage)。

## 歷程記錄 {id="history"}

伺服器會自動將請求中的使用者訊息新增到任務歷程記錄中，因此 Agent 不需要自行處理：

* 對於新任務，它會將訊息新增至 Agent 傳送的第一個 `Task` 中。
* 對於後續訊息，它會在該輪次的第一個狀態或產物更新之前新增該訊息。
  任務先前的狀態訊息會在該使用者訊息之前移入歷程記錄。
  若 Agent 未傳送此類更新，則該訊息不會被儲存。

## 失敗處理 {id="failures"}

伺服器處理 `execute` 擲出的例外如下（關於用戶端看到的錯誤碼，請參閱[錯誤](../errors.md)）：

* **在第一個事件之前擲出的 `A2AException`** 會拒絕該請求：用戶端會收到該錯誤，且任務（若存在）不會改變。可用此方式拒絕無效輸入。
* **任何其他例外，或在第一個事件之後擲出的任何例外，** 都會使輪次失敗。伺服器會將尚未終止的任務移至 `TASK_STATE_FAILED` 狀態，並附帶一般的狀態訊息，同時通知該任務的所有串流。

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
            // 尚未傳送任何內容，因此任務保持其狀態，且用戶端會收到錯誤
            throw A2AContentTypeNotSupportedException("Only text input is supported")
        }

        eventProcessor.sendTask(TaskState.TASK_STATE_COMPLETED)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-06.kt -->

Agent 自行擲出的例外（包括來自 `withTimeout` 等的 `CancellationException`）也屬於失敗。只有來自伺服器的取消（例如來自 CancelTask 或關閉程序）才不會使任務失敗。

### 自訂失敗訊息 {id="customize-the-failure-message"}

用戶端會看到失敗任務的狀態訊息。
若要變更此訊息，請繼承 `A2AServer` 並覆寫 `failureMessage`。
伺服器會自動設定傳回訊息的任務 ID、上下文 ID 以及角色。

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

請保持 `failureMessage` 簡短，且除非是專為用戶端準備的內容，否則請勿在訊息中包含例外詳細資訊：

* 伺服器會在 Agent 工作完成之後且輪次結束之前呼叫它。在它返回之前，對同一個任務的後續請求均須等待。
* 若它擲出例外，伺服器將使用預設訊息「Task failed due to an internal error」。

## 取消任務 {id="cancel-a-task"}

CancelTask 請求會呼叫 `AgentExecutor.cancel`。預設情況下，它會擲出「task not cancelable」錯誤。
若要支援取消功能，請覆寫 `cancel`。
它應停止 Agent 並將任務移至 `TASK_STATE_CANCELED`：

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
        delay(60_000) // 長時間工作
        eventProcessor.sendStatusUpdate(TaskState.TASK_STATE_COMPLETED)
    }

    override suspend fun cancel(
        context: RequestContext<CancelTaskRequest>,
        eventProcessor: TurnEventProcessor,
        agentJob: Deferred<Unit>?
    ) {
        // 取消正在執行的 Agent（若存在），並等待其停止
        agentJob?.cancelAndJoin()

        // 將任務標記為已取消，並附帶自訂訊息
        eventProcessor.sendStatusUpdate(
            TaskState.TASK_STATE_CANCELED,
            eventProcessor.agentMessage(listOf(TextPart("The task was canceled by the user")))
        )
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-08.kt -->

取消機制的運作方式：

* 伺服器在呼叫 `cancel` 之前，會先拒絕對未知任務以及已處於終止狀態之任務的請求。
* `cancel` 與請求同步執行，因此應該快速完成。
* `agentJob` 是正在執行輪次的工作 (job)，若沒有輪次在執行則為 `null`。
* `cancel` 的 `eventProcessor` 是正在執行輪次的處理器（若有的話）。即使在您取消 `agentJob` 之後，它也會保持開啟直到 `cancel` 返回，因此輪次不會在取消完成前結束。其事件會傳送至該任務的每個串流。
* 若 `cancel` 正常返回，但任務尚未進入終止狀態，伺服器會自行取消正在執行的 Agent 工作並設定 `TASK_STATE_CANCELED`（不帶狀態訊息）。
* 若 `cancel` 擲出例外，該例外會傳遞給傳送 CancelTask 的用戶端。若在此之前已取消 `agentJob`，伺服器還會將該任務移至 `TASK_STATE_FAILED`（除非它已處於終止狀態）。
* 伺服器關閉時也會取消正在執行的 Agent，請參閱[關閉 (Shutdown)](shutdown.md)。關閉程序結束輪次時不會等待 Agent，因此 Agent 在被取消期間傳送的事件（例如來自 `finally` 區塊）可能會被拒絕。任務將保留其最後儲存的狀態。

## 對話記憶 {id="conversation-memory"}

A2A 伺服器會儲存任務，但不會儲存 Agent 的對話。以訊息形式發送的回覆完全不會被儲存，且任務的歷程記錄僅包含該任務的訊息。
如果您的 Agent 需要跨訊息的記憶，則必須自行維護。

為此，`a2a-server` 模組提供了一個可選的現成抽象層。
伺服器絕不會讀取或寫入它：由您的執行器來繫結並使用它。

* [`MessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.MessageStorage) 是按上下文分組的訊息存儲介面。每次呼叫都會取得請求的 `ServerCallContext`，以便實作能夠限定訊息的作用域（例如依使用者和租戶劃分）。
* [`InMemoryMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.InMemoryMessageStorage) 是用於開發與測試的記憶體內實作。它會忽略呼叫上下文，因此所有呼叫者都能看到所有訊息。
* [`ContextMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.ContextMessageStorage) 則是繫結到特定上下文與呼叫上下文的 `MessageStorage` 檢視。它會檢查訊息是否具有繫結的上下文 ID，並將呼叫上下文傳遞給每次呼叫。它具有 `save`、`getAll`、`deleteAll` 及 `replaceAll`。

在 `execute` 中使用目前輪次的上下文建立該檢視：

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
    // 在輪次之間保留所有上下文的訊息
    private val messageStorage = InMemoryMessageStorage()

    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 將存儲繫結至目前輪次的上下文
        val contextMessages = ContextMessageStorage(context.contextId, context.callContext, messageStorage)

        // 對話較早之前的訊息，接著是新訊息
        val earlierMessages = contextMessages.getAll()
        contextMessages.save(context.params.message)

        val reply = eventProcessor.agentMessage(
            listOf(TextPart("I remember ${earlierMessages.size} earlier messages.")),
            taskId = null,
        )

        // 將回覆也保存在記憶中，然後回應給用戶端
        contextMessages.save(reply)
        eventProcessor.sendMessage(reply)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-09.kt -->

用戶端可以傳送任何上下文 ID，因此在正式環境的 Agent 中，請自行實作 `MessageStorage`，並依據 `ServerCallContext.state` 中的擁有者以及 `ServerCallContext.tenant` 來對訊息進行分區（請參閱[租戶](storage.md#tenants)）。
實作必須確保並行使用安全：伺服器是針對每個任務將輪次序列化，而非針對每個上下文，因此同一個上下文的輪次可能同時執行。
僅在呼叫者本身被取消時才允許 `CancellationException` 逃逸。
若您的存儲具有內部逾時，請將其包裝為一般例外。