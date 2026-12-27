---
status: beta
---

# Agent 执行器

--8<-- "versioning-snippets.md:beta"

[`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor) 接口是实现 Agent 逻辑的地方。
它是 A2A 协议与你的 Agent 之间的桥梁：服务器调用它，而它通过事件进行汇报。

执行器包含两个方法：

* `execute` 处理来自客户端的一条消息。这是你必须实现的唯一方法。
* `cancel` 处理取消任务的请求。它是可选的：默认情况下，服务器会拒绝取消操作并返回“task not cancelable”（任务不可取消）错误。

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
        // 此处编写 Agent 逻辑
    }

    override suspend fun cancel(
        context: RequestContext<CancelTaskRequest>,
        eventProcessor: TurnEventProcessor,
        agentJob: Deferred<Unit>?
    ) {
        // 此处取消 Agent，可选
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-01.kt -->

## 轮次 (Turns) {id="turns"}

**轮次 (turn)** 是指对 `execute` 的一次调用：服务器会为每个 SendMessage 和 SendStreamingMessage 请求启动一个轮次。
`execute` 读取请求、发送事件，并在完成针对该消息的工作或需要客户端继续交互时返回。
从 `execute` 返回即可结束该轮次。

服务器一次只运行一个任务的一个轮次。
若某任务已有正在运行的轮次，发送给该任务的消息将无时间限制地等待当前轮次结束，无论客户端是否要求立即返回。

!!! warning

    请勿在 `execute` 中向自己的任务发送消息（例如通过该服务器的客户端发送）。
    该消息会等待当前轮次结束，而当前轮次又在等待该消息，从而导致永久死锁等待。

若发送消息尝试继续处于终态的任务，将失败并抛出操作不受支持错误，因为该任务无法继续。

有关轮次运行期间客户端获取的内容，请参阅[响应与流式传输](streaming.md)。

## 请求上下文 {id="request-context"}

`execute` 会获取一个描述该请求的 [`RequestContext`](api:a2a-server::ai.koog.a2a.server.turn.RequestContext)：

* `params`：`SendMessageRequest`。即使客户端省略了 `taskId` 和 `contextId`，该消息中也包含解析后的这两个 ID。
* `contextId` 与 `taskId`：当前轮次的上下文 ID 与任务 ID。
  如果客户端未提供它们，服务器会生成它们；当 Agent 在新上下文中回复或创建任务时，必须使用这些 ID。
* `task`：若消息用于继续现有任务，则为已存储的任务；否则为 `null`。
  它是轮次开始时的任务状态，包含其完整的历史记录和工件 (artifacts)，但不包含当前请求的消息（该消息位于 `params` 中）。
* `referencedTasks`：消息在 `referenceTaskIds` 中引用的任务。
  仅当你使用 `loadReferencedTasks = true` 创建 `A2AServer` 时，服务器才会读取它们。否则该列表为 `null`。
* `callContext`：请求的标头、扩展与租户，以及自定义状态。请参阅[调用上下文](transport.md#call-context)。
  `A2AServer` 可以为特定操作向状态添加内容，请参阅[协议方法](index.md#protocol-methods)。

## 发送事件 {id="send-events"}

Agent 通过 [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor) 将结果发送给客户端。
该处理器会检查每个事件，将其保存到任务存储中，并传递给请求的客户端以及订阅了该任务的每个客户端。
当发送调用返回时，事件即已保存。

构建和发送事件最简单的方法是使用以下帮助程序，它们会自动填充当前轮次任务的 ID、上下文 ID 和时间戳：

| 帮助程序 | 作用 |
|---|---|
| `sendTask(state, message)` | 创建当前轮次的任务。这是创建任务的轮次中的第一个事件。 |
| `sendStatusUpdate(state, message)` | 更改任务的状态，并可选地设置状态消息。 |
| `sendArtifact(parts, artifactId, ...)` | 发送工件或工件块：任务的输出，例如文档。 |
| `agentMessage(parts, taskId = ...)` | 构建 Agent 的消息。它不发送任何内容：将结果传递给上述帮助程序或 `sendMessage`。 |

如果你需要设置帮助程序未涵盖的字段，请自行构建事件，并通过 `sendTaskEvent(event)` 发送任务事件，或通过 `sendMessage(message)` 发送消息。

### 回复消息 {id="reply-with-a-message"}

对于简单的聊天风格 Agent，直接回复一条消息即可。
该回复不属于任何任务，仅传递给发起请求的客户端。
服务器不会存储它。
请向 `agentMessage` 传入 `taskId = null`，因为该回复不属于任务。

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

### 操作任务 {id="work-with-a-task"}

如果 Agent 的工作需要多个步骤或较长时间，亦或生成的结果可能需要客户端稍后获取，请使用任务。
任务具有状态、消息历史记录和工件。
新任务的第一个事件必须是任务本身，通过 `sendTask` 发送。
之后，再发送状态和工件更新。

以下执行器创建了一个任务，分两块发送一份报告作为工件，然后完成该任务：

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
        // 创建任务；服务器会将用户消息添加到其历史记录中
        eventProcessor.sendTask(
            TaskState.TASK_STATE_WORKING,
            eventProcessor.agentMessage(listOf(TextPart("Writing the report...")))
        )

        // 分块发送一个工件：所有块共享同一个工件 ID
        eventProcessor.sendArtifact(
            parts = listOf(TextPart("Introduction. ")),
            artifactId = "report",
            name = "Report",
        )
        eventProcessor.sendArtifact(
            parts = listOf(TextPart("Conclusion.")),
            artifactId = "report",
            append = true, // 追加到之前发送的工件
            lastChunk = true,
        )

        // 完成任务
        eventProcessor.sendStatusUpdate(TaskState.TASK_STATE_COMPLETED)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-03.kt -->

状态更新没有 `final` 标志。
当 `execute` 返回时轮次结束，而终态会结束该任务。

### 请求客户端提供更多输入 {id="ask-the-client-for-more-input"}

任务可以等待客户端输入。发送带有说明 Agent 需求的消息以及 `TASK_STATE_INPUT_REQUIRED` 状态（或 `TASK_STATE_AUTH_REQUIRED`），然后从 `execute` 返回。
客户端随后会发送包含任务 ID 的后续消息，从而启动一个新的轮次。
在该轮次中，`context.task` 即为已存储的任务，新消息位于 `context.params` 中。

对于后续跟进，Agent 可以立即发送状态和工件更新，无需再次发送 `Task`。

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
            // 新任务：索取详细信息并结束本轮
            eventProcessor.sendTask(
                TaskState.TASK_STATE_INPUT_REQUIRED,
                eventProcessor.agentMessage(listOf(TextPart("What should the joke be about?")))
            )
        } else {
            // 任务后续：客户端的回复位于请求的消息中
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

### 自行构建事件 {id="build-events-yourself"}

帮助程序涵盖了常见场景。
如果你有更多需求（例如创建已经包含工件的任务），请自行构建事件并使用 `sendTaskEvent` 发送。
在这种情况下，你需要自行填充任务 ID、上下文 ID 和时间戳。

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

### 事件规则 {id="event-rules"}

处理器会验证 Agent 发送的每个事件，并拒绝无效事件：

* **一个轮次要么处理消息，要么处理任务事件，绝不能两者兼有。**
  一个轮次只能发送一条消息，发送后处理器将关闭。
* **现有任务上的轮次只能发送任务事件。** 它可以直接发送状态和工件更新，不能回复消息。
* **每个事件都必须带有当前轮次的 ID。** 所有事件的上下文 ID 以及任务事件的任务 ID 必须是处理器的 `contextId` 和 `taskId`。帮助程序会自动为你处理此项。
* **进入终态将关闭处理器。** Agent 在此之后发送的事件将被拒绝。
* **现有任务的 `Task` 事件将被忽略。** 服务器会记录日志，但既不保存也不传递该事件。要修改现有任务，请发送状态和工件更新。
* **当 `execute` 返回时，处理器关闭。**

仅允许在接收到处理器的 `execute` 或 `cancel` 调用（包括其子协程）中发送事件。
不支持从其他位置发送（例如通过你存储的处理器发送）。

完整规范请参阅 [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor) API 参考。

## 以终态结束轮次 {id="end-the-turn-in-a-final-state"}

在 `execute` 返回之前，请发送任务应处的状态：
终态（例如 `TASK_STATE_COMPLETED` 或 `TASK_STATE_FAILED`）或中断状态（例如 `TASK_STATE_INPUT_REQUIRED` 或 `TASK_STATE_AUTH_REQUIRED`）。

如果轮次以其他状态（例如 `TASK_STATE_WORKING`）结束，阻塞式 SendMessage 会返回未完成的任务，这不符合 A2A 规范。
流式请求结束时如果缺少客户端可采取操作的状态，客户端必须调用 GetTask 或 SubscribeToTask 才能了解发生了什么。请参阅 [SendStreamingMessage](streaming.md#sendstreamingmessage)。

## 历史记录 {id="history"}

服务器会自动将请求中的用户消息添加到任务历史记录中，因此 Agent 无需手动处理：

* 对于新任务，它会将该消息添加到 Agent 发送的第一个 `Task` 中。
* 对于后续轮次，它会在该轮次的第一个状态或工件更新之前添加该消息。任务先前的状态消息会移动到该用户消息之前的历史记录中。如果 Agent 未发送此类更新，则该消息不会被保存。

## 失败处理 {id="failures"}

服务器对 `execute` 抛出的异常处理如下（有关客户端看到的错误代码，请参阅[错误](../errors.md)）：

* **在第一个事件之前抛出的 `A2AException`** 会拒绝该请求：客户端会收到该错误，并且任务（如果存在）不会发生改变。
  可用于拒绝无效输入。
* **任何其他异常，或在第一个事件之后发生的任何异常，** 均会导致轮次失败。
  服务器会将非终态任务变更为 `TASK_STATE_FAILED`（带有通用状态消息），并通知该任务的所有流。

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
            // 尚未发送任何内容，因此任务保持其状态，客户端收到错误
            throw A2AContentTypeNotSupportedException("Only text input is supported")
        }

        eventProcessor.sendTask(TaskState.TASK_STATE_COMPLETED)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-06.kt -->

Agent 自身抛出的异常（包括 `CancellationException`，例如由 `withTimeout` 产生）也会被视为失败。只有来自服务器本身的取消（例如来自 CancelTask 或停机关机流程）才不会使任务失败。

### 自定义失败消息 {id="customize-the-failure-message"}

客户端可以看到失败任务的状态消息。
如需自定义该消息，请继承 `A2AServer` 并重写 `failureMessage`。
服务器会自动设置返回消息的任务 ID、上下文 ID 和角色 (role)。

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

请保持 `failureMessage` 简短，并且除非是提供给客户端查看的内容，否则不要在消息中包含异常详情：

* 服务器在 Agent 作业完成之后、轮次结束之前调用它。在其返回之前，针对同一任务的后续请求将处于等待状态。
* 如果该方法抛出异常，服务器将使用默认消息：“Task failed due to an internal error”。

## 取消任务 {id="cancel-a-task"}

CancelTask 请求会调用 `AgentExecutor.cancel`。默认情况下，它会抛出“task not cancelable”（任务不可取消）错误。
要支持取消功能，请重写 `cancel`。
它应该停止 Agent 并将任务转为 `TASK_STATE_CANCELED` 状态：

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
        delay(60_000) // 耗时任务
        eventProcessor.sendStatusUpdate(TaskState.TASK_STATE_COMPLETED)
    }

    override suspend fun cancel(
        context: RequestContext<CancelTaskRequest>,
        eventProcessor: TurnEventProcessor,
        agentJob: Deferred<Unit>?
    ) {
        // 取消正在运行的 Agent（如果存在），并等待其停止
        agentJob?.cancelAndJoin()

        // 将任务标记为已取消，并附带自定义消息
        eventProcessor.sendStatusUpdate(
            TaskState.TASK_STATE_CANCELED,
            eventProcessor.agentMessage(listOf(TextPart("The task was canceled by the user")))
        )
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-08.kt -->

取消机制的运作方式：

* 在调用 `cancel` 之前，如果任务未知或已处于终态，服务器会直接拒绝请求。
* `cancel` 与请求同步运行，因此应当迅速完成。
* `agentJob` 是正在运行的轮次的作业 (Job)；若当前没有正在运行的轮次，则为 `null`。
* `cancel` 的 `eventProcessor` 是正在运行轮次的处理器（如果存在）。它会一直保持打开状态，直到 `cancel` 返回，即使在取消 `agentJob` 之后也是如此，因此轮次在取消完成之前无法结束。其事件会发送至该任务的每个流。
* 如果 `cancel` 正常返回，但任务尚未处于终态，服务器会取消正在运行的 Agent 作业，并自动设置为 `TASK_STATE_CANCELED`（不带状态消息）。
* 如果 `cancel` 抛出异常，该异常会传递给发送 CancelTask 的客户端。若在此之前已取消了 `agentJob`，只要任务未处于终态，服务器还会将任务转为 `TASK_STATE_FAILED`。
* 服务器停机关闭也会取消正在运行的 Agent，请参阅[关闭](shutdown.md)。停机关闭会直接结束轮次而无需等待 Agent，因此 Agent 在取消过程中发送的事件（例如在 `finally` 块中）可能会被拒绝。任务将保留其最后保存的状态。

## 会话记忆 {id="conversation-memory"}

A2A 服务器存储任务，但不存储 Agent 的会话。消息回复完全不会被存储，并且任务的历史记录仅包含该任务的消息。
如果 Agent 需要跨消息的记忆能力，则必须由其自身维护。

为此，`a2a-server` 模块提供了一个可选的开箱即用抽象。
服务器从不主动读写它：由你的执行器进行绑定和使用。

* [`MessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.MessageStorage) 是按上下文分组的消息存储接口。每次调用都会获取请求的 `ServerCallContext`，以便实现可以根据用户和租户等对消息进行范围划分。
* [`InMemoryMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.InMemoryMessageStorage) 是用于开发和测试的内存中实现。它会忽略调用上下文，因此每个调用方都可以看到所有消息。
* [`ContextMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.ContextMessageStorage) 是绑定到特定上下文和调用上下文的 `MessageStorage` 视图。它会检查消息是否具有绑定的上下文 ID，并将调用上下文传递给每次调用。它提供 `save`、`getAll`、`deleteAll` 和 `replaceAll` 方法。

在 `execute` 中使用当前轮次的上下文创建该视图：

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
    // 在轮次之间保留所有上下文的消息
    private val messageStorage = InMemoryMessageStorage()

    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 将存储绑定到当前轮次的上下文
        val contextMessages = ContextMessageStorage(context.contextId, context.callContext, messageStorage)

        // 先获取会话的历史消息，再保存新消息
        val earlierMessages = contextMessages.getAll()
        contextMessages.save(context.params.message)

        val reply = eventProcessor.agentMessage(
            listOf(TextPart("I remember ${earlierMessages.size} earlier messages.")),
            taskId = null,
        )

        // 同时将回复保留在记忆中，然后响应客户端
        contextMessages.save(reply)
        eventProcessor.sendMessage(reply)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-09.kt -->

客户端可以发送任何上下文 ID，因此对于生产环境的 Agent，请自行实现 `MessageStorage`，并根据 `ServerCallContext.state` 中的所有者以及 `ServerCallContext.tenant` 对消息进行分区（请参阅[租户](storage.md#tenants)）。
实现必须是并发安全的：服务器按任务（而非按上下文）串行化轮次，因此同一上下文的轮次可能会并发运行。
仅当调用方自身被取消时，才允许抛出 `CancellationException`。如果你的存储有内部超时机制，请将其包装为普通异常。