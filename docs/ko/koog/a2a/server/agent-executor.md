---
status: beta
---

# Agent executor

--8<-- "versioning-snippets.md:beta"

[`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor) 인터페이스는 에이전트의 로직을 구현하는 곳입니다.
A2A 프로토콜과 에이전트 사이의 가교 역할을 하며, 서버가 이를 호출하고 에이전트는 이벤트를 통해 보고합니다.

실행기(executor)에는 두 가지 메서드가 있습니다.

* `execute`: 클라이언트로부터 수신된 단일 메시지를 처리합니다. 반드시 구현해야 하는 유일한 메서드입니다.
* `cancel`: 태스크 취소 요청을 처리합니다. 선택 사항이며, 기본적으로 서버는 "task not cancelable" 오류와 함께 취소를 거부합니다.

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
        // 에이전트 로직 구현
    }

    override suspend fun cancel(
        context: RequestContext<CancelTaskRequest>,
        eventProcessor: TurnEventProcessor,
        agentJob: Deferred<Unit>?
    ) {
        // 에이전트 취소 로직 구현(선택 사항)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-01.kt -->

## 턴 (Turns) {id="turns"}

**턴(turn)**은 `execute`의 한 번의 호출을 의미합니다. 서버는 모든 SendMessage 및 SendStreamingMessage 요청마다 턴을 시작합니다.
`execute`는 요청을 읽고, 이벤트를 전송하며, 이 메시지에 대한 작업을 마쳤거나 클라이언트의 후속 조치가 필요할 때 반환(return)됩니다.
`execute`에서 반환되면 해당 턴이 종료됩니다.

서버는 한 태스크의 턴들을 한 번에 하나씩 순차적으로 실행합니다.
이미 실행 중인 턴이 있는 태스크에 도착한 메시지는, 클라이언트가 즉시 반환을 요청했는지 여부와 상관없이 시간제한 없이 해당 턴이 끝날 때까지 대기합니다.

!!! warning

    `execute` 내부에서 이 서버의 클라이언트 등을 통해 자신의 태스크로 메시지를 보내지 마십시오.
    해당 메시지는 현재 턴이 끝나기를 기다리고, 턴은 메시지를 기다리므로 무한 대기 상태에 빠지게 됩니다.

태스크를 계속 진행할 수 없으므로, 종료 상태(terminal state)에 있는 태스크를 계속 진행하려는 메시지는 지원되지 않는 작업(unsupported operation) 오류로 실패합니다.

턴이 실행되는 동안 클라이언트가 수신하는 내용에 대해서는 [응답 및 스트리밍(Responses and streaming)](streaming.md)을 참조하십시오.

## 요청 컨텍스트 (Request context) {id="request-context"}

`execute`는 요청을 설명하는 [`RequestContext`](api:a2a-server::ai.koog.a2a.server.turn.RequestContext)를 받습니다.

* `params`: `SendMessageRequest` 객체입니다. 클라이언트가 생략했더라도 메시지에는 확인된 `taskId` 및 `contextId`가 포함되어 있습니다.
* `contextId` 및 `taskId`: 이번 턴의 컨텍스트 및 태스크 ID입니다.
  클라이언트가 이를 제공하지 않은 경우 서버가 생성하며, 에이전트가 새 컨텍스트에서 응답하거나 태스크를 생성할 때 이를 사용해야 합니다.
* `task`: 메시지가 기존 태스크를 이어가는 경우 저장된 태스크이며, 그렇지 않으면 `null`입니다.
  전체 히스토리와 아티팩트를 포함한 턴 시작 시점의 태스크 상태이며, `params`에 포함된 이번 요청의 메시지는 아직 포함되지 않은 상태입니다.
* `referencedTasks`: 메시지가 `referenceTaskIds`에서 참조하는 태스크 목록입니다.
  `A2AServer`를 `loadReferencedTasks = true`로 생성한 경우에만 서버가 이를 읽어옵니다.
  그렇지 않은 경우 이 목록은 `null`입니다.
* `callContext`: 요청의 헤더, 확장(extension), 테넌트(tenant) 및 커스텀 상태입니다. [호출 컨텍스트(Call context)](transport.md#call-context)를 참조하십시오.
  특정 작업에 대해 `A2AServer`가 상태를 추가할 수 있습니다. [프로토콜 메서드(Protocol methods)](index.md#protocol-methods)를 참조하십시오.

## 이벤트 전송 {id="send-events"}

에이전트는 [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor)를 통해 결과를 클라이언트에게 보냅니다.
프로세서는 모든 이벤트를 확인하고, 태스크 스토리지에 저장한 다음, 요청을 보낸 클라이언트 및 해당 태스크를 구독 중인 모든 클라이언트에게 전달합니다.
전송 호출이 반환되면 이벤트가 저장된 것입니다.

이벤트를 구성하고 전송하는 가장 간단한 방법은 태스크 ID, 컨텍스트 ID 및 해당 턴의 타임스탬프를 자동으로 채워주는 다음 헬퍼(helper)들을 사용하는 것입니다.

| 헬퍼 | 기능 |
|------------------------------------------------|-------------------------------------------------------------------------------------------------------------------|
| `sendTask(state, message)`                     | 이번 턴의 태스크를 생성합니다. 태스크를 생성하는 턴의 첫 번째 이벤트입니다. |
| `sendStatusUpdate(state, message)`             | 태스크의 상태를 변경하고, 선택적으로 상태 메시지를 설정합니다. |
| `sendArtifact(parts, artifactId, ...)`         | 문서와 같은 태스크의 출력물인 아티팩트(artifact) 또는 아티팩트의 청크(chunk)를 전송합니다. |
| `agentMessage(parts, taskId = ...)`            | 에이전트의 메시지를 빌드합니다. 직접 전송하지는 않으며, 결과를 위의 헬퍼들이나 `sendMessage`에 전달합니다. |

헬퍼가 설정하지 않는 필드가 필요한 경우, 직접 이벤트를 빌드하여 태스크 이벤트의 경우 `sendTaskEvent(event)`, 메시지의 경우 `sendMessage(message)`를 사용하여 전송하십시오.

### 메시지로 응답하기 {id="reply-with-a-message"}

단순한 챗봇 형태의 에이전트인 경우, 메시지로 응답합니다.
이 응답은 어떤 태스크에도 속하지 않으며, 요청을 보낸 클라이언트에게만 전달됩니다.
서버는 이를 저장하지 않습니다.
응답이 태스크에 속하지 않으므로 `agentMessage`에 `taskId = null`을 전달하십시오.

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

### 태스크 작업하기 {id="work-with-a-task"}

에이전트의 작업이 여러 단계로 이루어지거나 시간이 걸리는 경우, 또는 클라이언트가 나중에 가져올 수 있는 결과를 생성하는 경우에는 태스크(task)를 사용하십시오. 태스크에는 상태, 메시지 히스토리, 아티팩트가 포함됩니다.
새 태스크의 첫 번째 이벤트는 `sendTask`로 전송하는 태스크 자체여야 합니다.
그 후 상태 및 아티팩트 업데이트를 전송합니다.

다음 실행기는 태스크를 생성하고, 보고서를 두 개의 청크로 나누어 아티팩트로 전송한 후 태스크를 완료합니다.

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
        // 태스크를 생성합니다. 서버가 사용자 메시지를 히스토리에 추가합니다.
        eventProcessor.sendTask(
            TaskState.TASK_STATE_WORKING,
            eventProcessor.agentMessage(listOf(TextPart("Writing the report...")))
        )

        // 아티팩트를 여러 청크로 나누어 전송합니다. 모든 청크는 동일한 아티팩트 ID를 공유합니다.
        eventProcessor.sendArtifact(
            parts = listOf(TextPart("Introduction. ")),
            artifactId = "report",
            name = "Report",
        )
        eventProcessor.sendArtifact(
            parts = listOf(TextPart("Conclusion.")),
            artifactId = "report",
            append = true, // 이전에 전송된 아티팩트에 덧붙임
            lastChunk = true,
        )

        // 태스크를 완료합니다.
        eventProcessor.sendStatusUpdate(TaskState.TASK_STATE_COMPLETED)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-03.kt -->

상태 업데이트에는 별도의 `final` 플래그가 없습니다.
`execute`가 반환되면 턴이 종료되고, 종료 상태가 되면 태스크가 종료됩니다.

### 클라이언트에 추가 입력 요청하기 {id="ask-the-client-for-more-input"}

태스크는 클라이언트를 대기할 수 있습니다. 에이전트에게 필요한 것이 무엇인지 클라이언트에게 알리는 메시지와 함께 `TASK_STATE_INPUT_REQUIRED`(또는 `TASK_STATE_AUTH_REQUIRED`) 상태를 전송하고 `execute`에서 반환하십시오.
그러면 클라이언트는 태스크 ID가 포함된 후속 메시지를 전송하여 새 턴을 시작합니다.
해당 턴에서 `context.task`는 저장된 태스크가 되며, 새 메시지는 `context.params`에 들어 있습니다.

후속 턴에서는 에이전트가 `Task`를 다시 전송할 필요 없이 상태 및 아티팩트 업데이트를 즉시 전송할 수 있습니다.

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
            // 새 태스크: 세부 정보를 요청하고 턴을 종료합니다.
            eventProcessor.sendTask(
                TaskState.TASK_STATE_INPUT_REQUIRED,
                eventProcessor.agentMessage(listOf(TextPart("What should the joke be about?")))
            )
        } else {
            // 태스크의 후속 작업: 클라이언트의 답변이 요청 메시지에 포함되어 있습니다.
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

### 이벤트를 직접 구성하기 {id="build-events-yourself"}

헬퍼 함수들은 일반적인 경우를 지원합니다.
예를 들어 이미 아티팩트가 포함된 태스크를 다루는 등 더 많은 기능이 필요한 경우, 이벤트를 직접 빌드하여 `sendTaskEvent`로 전송하십시오.
이 경우 태스크 ID, 컨텍스트 ID 및 타임스탬프를 직접 채워 넣어야 합니다.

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

### 이벤트 규칙 {id="event-rules"}

프로세서는 에이전트가 보내는 모든 이벤트를 검증하고, 유효하지 않은 이벤트는 거부합니다.

* **하나의 턴은 메시지 또는 태스크 이벤트 중 하나만 처리하며, 둘 다 처리할 수는 없습니다.**
  턴은 메시지를 하나만 전송할 수 있으며, 전송 후 프로세서는 닫힙니다.
* **기존 태스크에 대한 턴은 태스크 이벤트만 전송합니다.** 상태 및 아티팩트 업데이트를 즉시 전송할 수 있으며, 메시지로 응답할 수는 없습니다.
* **모든 이벤트에는 해당 턴의 ID가 있어야 합니다.** 모든 이벤트의 컨텍스트 ID와 태스크 이벤트의 태스크 ID는 프로세서의 `contextId` 및 `taskId`와 일치해야 합니다. 헬퍼 함수를 사용하면 이 작업이 자동으로 처리됩니다.
* **종료 상태가 되면 프로세서가 닫힙니다.** 그 이후에 에이전트가 전송하는 이벤트는 거부됩니다.
* **기존 태스크에 대한 `Task` 이벤트는 무시됩니다.** 서버는 이를 로그에 기록할 뿐 저장하거나 전달하지 않습니다.
  기존 태스크를 변경하려면 상태 및 아티팩트 업데이트를 전송하십시오.
* **`execute`가 반환되면 프로세서가 닫힙니다.**

이벤트는 자식 코루틴을 포함하여 프로세서를 전달받은 `execute` 또는 `cancel` 호출 내에서만 전송해야 합니다.
저장해 둔 프로세서를 사용하는 등 다른 위치에서 전송하는 것은 지원되지 않습니다.

전체 계약 사항은 [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor) API 레퍼런스를 참조하십시오.

## 최종 상태로 턴 종료하기 {id="end-the-turn-in-a-final-state"}

`execute`가 반환되기 전에 태스크가 도달해야 하는 상태를 전송하십시오.
`TASK_STATE_COMPLETED` 또는 `TASK_STATE_FAILED`와 같은 종료 상태(terminal state)이거나, `TASK_STATE_INPUT_REQUIRED` 또는 `TASK_STATE_AUTH_REQUIRED`와 같은 중단 상태(interrupted state)여야 합니다.

턴이 `TASK_STATE_WORKING`과 같은 다른 상태로 종료되면, 블로킹 방식의 SendMessage는 완료되지 않은 태스크를 반환하게 되며, 이는 A2A 명세를 따르지 않는 동작입니다.
스트리밍 요청은 클라이언트가 조치할 수 있는 상태 없이 끝나게 되므로, 클라이언트는 무슨 일이 일어났는지 확인하기 위해 GetTask 또는 SubscribeToTask를 호출해야 합니다. [SendStreamingMessage](streaming.md#sendstreamingmessage)를 참조하십시오.

## 히스토리 {id="history"}

서버가 요청의 사용자 메시지를 태스크 히스토리에 직접 추가하므로, 에이전트가 이를 직접 처리할 필요가 없습니다.

* 새 태스크의 경우, 에이전트가 전송하는 첫 번째 `Task`에 메시지를 추가합니다.
* 후속 작업의 경우, 해당 턴의 첫 번째 상태 또는 아티팩트 업데이트 직전에 메시지를 추가합니다.
  태스크의 이전 상태 메시지는 사용자 메시지보다 앞서 히스토리로 이동합니다.
  에이전트가 이러한 업데이트를 보내지 않으면 메시지는 저장되지 않습니다.

## 실패 처리 {id="failures"}

서버는 `execute`에서 던져진 예외를 다음과 같이 처리합니다.
(클라이언트가 보게 되는 오류 코드는 [오류(Errors)](../errors.md)를 참조하십시오.)

* **첫 번째 이벤트가 발생하기 전에 던져진 `A2AException`**은 요청을 거부합니다. 클라이언트는 해당 오류를 수신하며, 태스크가 이미 존재하더라도 변경되지 않습니다.
  유효하지 않은 입력을 거부할 때 이를 사용하십시오.
* **그 외의 모든 예외 또는 첫 번째 이벤트 이후에 발생하는 모든 예외**는 턴을 실패 처리합니다.
  서버는 종료 상태가 아닌 태스크를 일반적인 상태 메시지와 함께 `TASK_STATE_FAILED`로 전환하고, 태스크의 모든 스트림에 알립니다.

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
            // 아직 아무것도 전송되지 않았으므로 태스크 상태는 유지되고 클라이언트는 오류를 수신합니다.
            throw A2AContentTypeNotSupportedException("Only text input is supported")
        }

        eventProcessor.sendTask(TaskState.TASK_STATE_COMPLETED)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-06.kt -->

`withTimeout` 등에서 발생하는 `CancellationException`을 포함하여 에이전트 자체에서 발생하는 예외 역시 실패로 간주됩니다. CancelTask나 서버 종료(shutdown)와 같이 서버로부터 발생한 취소만이 태스크를 실패 상태로 만들지 않습니다.

### 실패 메시지 커스텀하기 {id="customize-the-failure-message"}

클라이언트는 실패한 태스크의 상태 메시지를 확인할 수 있습니다.
이를 변경하려면 `A2AServer`를 상속하고 `failureMessage`를 재정의(override)하십시오.
반환되는 메시지의 태스크 ID, 컨텍스트 ID 및 역할(role)은 서버가 직접 설정합니다.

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

`failureMessage`는 간결하게 유지하고, 클라이언트에게 노출하기 위한 목적이 아니라면 예외 세부 정보를 메시지에 포함하지 마십시오.

* 서버는 에이전트 작업이 완료된 후, 턴이 끝나기 전에 이를 호출합니다.
  이 메서드가 반환될 때까지 동일한 태스크에 대한 후속 요청은 대기합니다.
* 이 메서드에서 예외가 발생하면 서버는 기본 메시지인 "Task failed due to an internal error"를 사용합니다.

## 태스크 취소하기 {id="cancel-a-task"}

CancelTask 요청은 `AgentExecutor.cancel`을 호출합니다. 기본적으로는 "task not cancelable" 오류를 발생시킵니다.
취소를 지원하려면 `cancel`을 재정의하십시오.
이 메서드는 에이전트를 중지하고 태스크를 `TASK_STATE_CANCELED`로 전환해야 합니다.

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
        delay(60_000) // 시간이 오래 걸리는 작업
        eventProcessor.sendStatusUpdate(TaskState.TASK_STATE_COMPLETED)
    }

    override suspend fun cancel(
        context: RequestContext<CancelTaskRequest>,
        eventProcessor: TurnEventProcessor,
        agentJob: Deferred<Unit>?
    ) {
        // 실행 중인 에이전트가 있다면 취소하고 중지될 때까지 대기
        agentJob?.cancelAndJoin()

        // 커스텀 메시지와 함께 태스크를 취소됨(canceled) 상태로 표시
        eventProcessor.sendStatusUpdate(
            TaskState.TASK_STATE_CANCELED,
            eventProcessor.agentMessage(listOf(TextPart("The task was canceled by the user")))
        )
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-08.kt -->

취소 동작 방식:

* 서버는 `cancel`을 호출하기 전에 알 수 없는 태스크 또는 이미 종료 상태인 태스크에 대한 요청을 먼저 거부합니다.
* `cancel`은 요청과 동기적으로 실행되므로 신속하게 완료되어야 합니다.
* `agentJob`은 실행 중인 턴의 잡(job)이며, 실행 중인 턴이 없으면 `null`입니다.
* `cancel`의 `eventProcessor`는 실행 중인 턴의 프로세서가 있는 경우 해당 프로세서가 됩니다.
  `agentJob`을 취소한 후에도 `cancel`이 반환될 때까지 프로세서는 열려 있으므로 취소가 완료되기 전에 턴이 끝날 수 없습니다.
  이 프로세서의 이벤트는 태스크의 모든 스트림에 도달합니다.
* `cancel`이 정상적으로 반환되었으나 태스크가 종료 상태가 아닌 경우, 서버는 실행 중인 에이전트 잡을 취소하고 상태 메시지 없이 직접 `TASK_STATE_CANCELED`로 설정합니다.
* `cancel`에서 예외가 발생하면 CancelTask를 보낸 클라이언트에게 해당 예외가 전달됩니다.
  그 전에 `agentJob`을 취소한 경우, 서버는 태스크가 이미 종료 상태가 아닌 한 태스크를 `TASK_STATE_FAILED`로 전환합니다.
* 서버 셧다운 시에도 실행 중인 에이전트가 취소됩니다. [종료(Shutdown)](shutdown.md)를 참조하십시오. 셧다운은 에이전트를 기다리지 않고 턴을 종료하므로, `finally` 블록 등에서 에이전트가 취소되는 동안 전송하는 이벤트는 거부될 수 있습니다.
  태스크는 마지막으로 저장된 상태를 유지합니다.

## 대화 메모리 {id="conversation-memory"}

A2A 서버는 태스크는 저장하지만, 에이전트의 대화 자체는 저장하지 않습니다. 메시지를 통한 응답은 전혀 저장되지 않으며, 태스크의 히스토리에는 해당 태스크의 메시지만 포함됩니다.
메시지 전반에 걸친 메모리가 필요한 에이전트라면 이를 직접 관리해야 합니다.

이를 위해 `a2a-server` 모듈은 바로 사용할 수 있는 선택적 추상화를 제공합니다.
서버는 이를 직접 읽거나 쓰지 않으며, 개발자의 실행기가 이를 바인딩하여 사용합니다.

* [`MessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.MessageStorage)는 컨텍스트별로 그룹화된 메시지 저장소 인터페이스입니다. 모든 호출은 요청의 `ServerCallContext`를 수신하므로, 구현체에서 사용자나 테넌트 등을 기준으로 메시지의 범위를 지정할 수 있습니다.
* [`InMemoryMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.InMemoryMessageStorage)는 개발 및 테스트를 위한 인메모리 구현체입니다. 호출 컨텍스트를 무시하므로 모든 호출자가 모든 메시지를 볼 수 있습니다.
* [`ContextMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.ContextMessageStorage)는 단일 컨텍스트 및 단일 호출 컨텍스트에 바인딩된 `MessageStorage`의 뷰(view)입니다.
  메시지가 바인딩된 컨텍스트 ID를 가지고 있는지 확인하고, 모든 호출에 호출 컨텍스트를 전달합니다.
  `save`, `getAll`, `deleteAll`, `replaceAll` 메서드를 제공합니다.

현재 턴의 컨텍스트를 사용하여 `execute` 내에서 뷰를 생성하십시오.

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
    // 턴 사이에 모든 컨텍스트의 메시지를 유지
    private val messageStorage = InMemoryMessageStorage()

    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 스토리지와 현재 턴의 컨텍스트를 바인딩
        val contextMessages = ContextMessageStorage(context.contextId, context.callContext, messageStorage)

        // 대화의 이전 메시지들을 가져온 후 새 메시지 저장
        val earlierMessages = contextMessages.getAll()
        contextMessages.save(context.params.message)

        val reply = eventProcessor.agentMessage(
            listOf(TextPart("I remember ${earlierMessages.size} earlier messages.")),
            taskId = null,
        )

        // 응답 또한 메모리에 유지한 후 클라이언트에게 응답
        contextMessages.save(reply)
        eventProcessor.sendMessage(reply)
    }
}
```
<!--- KNIT example-agent-to-agent-agent-executor-09.kt -->

클라이언트는 임의의 컨텍스트 ID를 보낼 수 있으므로, 프로덕션 환경의 에이전트의 경우 `MessageStorage`를 직접 구현하고 `ServerCallContext.state`의 소유자 및 `ServerCallContext.tenant`를 기준으로 메시지를 파티셔닝하십시오 ([테넌트(Tenants)](storage.md#tenants) 참조).
구현체는 동시 사용(concurrent use)에 안전해야 합니다. 서버는 컨텍스트별이 아니라 태스크별로 턴을 직렬화하므로, 동일한 컨텍스트의 턴들이 동시에 실행될 수 있습니다.
호출자 자체가 취소된 경우에만 `CancellationException`이 외부로 전파되도록 하십시오.
저장소에 내부 타임아웃이 있는 경우, 일반적인 예외로 감싸서 던져야 합니다.