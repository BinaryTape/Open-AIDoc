---
status: beta
---

# 응답 및 스트리밍

--8<-- "versioning-snippets.md:beta"

클라이언트는 세 가지 방식으로 메시지의 결과를 받을 수 있습니다. 단일 응답(SendMessage), 이벤트 스트림(SendStreamingMessage 및 SubscribeToTask), 또는 푸시 알림입니다.
이 페이지에서는 앞의 두 가지 경우에서 서버가 전송하는 내용과 클라이언트가 스트림을 너무 느리게 읽을 때 발생하는 상황을 설명합니다. 푸시 알림에 대한 자세한 내용은 [푸시 알림](push-notifications.md)을 참조하세요.

세부 사양은 [`A2AServer.onSendMessage`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSendMessage), [`onSendMessageStreaming`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSendMessageStreaming) 및 [`onSubscribeToTask`](api:a2a-server::ai.koog.a2a.server.A2AServer.onSubscribeToTask)의 API 레퍼런스에 명시되어 있습니다.

## SendMessage {id="sendmessage"}

SendMessage는 [턴(turn)](agent-executor.md#turns)을 시작하고 다음 중 하나로 응답합니다:

* 요청에서 무엇을 요구하든 관계없이 에이전트가 전송하는 `Message`.
* 클라이언트가 `returnImmediately`를 `true`로 설정한 경우: 해당 턴의 첫 번째 태스크 이벤트 이후의 태스크.
* 그렇지 않은 경우: 종료(terminal) 또는 중단(interrupted) 상태(`TASK_STATE_INPUT_REQUIRED` 또는 `TASK_STATE_AUTH_REQUIRED`)에 도달하거나 턴이 종료되는 시점 중 먼저 발생하는 시점의 태스크. 이 블로킹 모드가 기본값입니다.

응답에 포함되는 태스크는 GetTask가 읽는 방식과 동일하게 태스크 스토리지에서 읽어옵니다.
응답이 반환된 후에도 에이전트는 계속 실행됩니다.

응답이 준비되기 전에 서버가 종료되면 요청은 내부 오류로 실패합니다.
[종료(Shutdown)](shutdown.md)를 참조하세요.

## 히스토리 길이 {id="history-length"}

`historyLength` 필드는 서버가 반환하는 태스크의 히스토리를 제한합니다.
`null`(설정되지 않음)은 제한 없음을 의미하고, `0`은 히스토리를 제외하며, `N`은 가장 최근의 `N`개 메시지를 유지합니다.
음수 값은 invalid params(유효하지 않은 파라미터) 오류와 함께 거부됩니다.

이 필드는 GetTask, ListTasks, 그리고 SendMessage 및 SendStreamingMessage의 `configuration`에서 지원됩니다.
스트림에서는 첫 번째 이벤트를 포함한 모든 `Task` 이벤트의 히스토리를 제한합니다.
SubscribeToTask에는 `historyLength`가 없으며, 첫 번째 이벤트로 전체 히스토리가 포함된 태스크를 전달합니다.

서버는 태스크 자체를 직접 잘라내지(trim) 않습니다. [`TaskStorage`](storage.md#task-storage)가 태스크를 읽을 때 이 제한을 적용하므로, 커스텀 스토리지를 구현할 때도 동일하게 처리해야 합니다.

## SendStreamingMessage {id="sendstreamingmessage"}

SendStreamingMessage는 SendMessage처럼 턴을 실행하며, 이벤트를 기다리는 대신 스트리밍합니다.
클라이언트는 카드에 `streaming` 기능(capability)이 필요하며, 애플리케이션에는 Ktor `SSE` 플러그인이 필요합니다.
[Ktor에 트랜스포트 마운트](transport.md#mount-the-transport-in-ktor)를 참조하세요.

* 기존 태스크로 전송하는 메시지의 경우, 스트림은 턴 시작 전에 저장되어 있던 태스크 상태로 시작합니다.
  새 태스크의 경우, 에이전트의 첫 번째 이벤트(`Task` 또는 `Message`)로 시작합니다.
* 스트림은 다음 중 가장 먼저 발생하는 시점에 종료됩니다:
    * 에이전트의 `Message` 전송 시점
    * 서버가 설정하는 `TASK_STATE_FAILED` 및 `TASK_STATE_CANCELED`를 포함한 태스크의 종료(terminal) 상태
    * 해당 시점의 태스크 상태와 관계없이 턴이 종료되는 시점
* 턴이 계속되는 동안에는 중단(interrupted) 상태가 되어도 스트림이 종료되지 않습니다.
  에이전트가 클라이언트를 기다릴 때 스트림을 종료하려면 [Agent executor](agent-executor.md#end-the-turn-in-a-final-state)에 설명된 대로 해당 상태에서 턴을 종료하세요.
  다른 상태에서 종료된 스트림은 클라이언트가 후속 조치를 취할 상태가 남지 않으므로, GetTask 또는 SubscribeToTask를 호출해야 합니다.
* 지원되지 않는 작업(unsupported operation)과 같은 요청 오류는 스트림이 아닌 일반 JSON-RPC 응답으로 반환됩니다.
  서버 종료 등 첫 번째 이벤트 이후에 발생하는 오류는 스트림의 마지막 이벤트가 됩니다.
  [오류](../errors.md)를 참조하세요.

클라이언트와의 연결이 끊겨도 태스크가 취소되지는 않습니다. 에이전트는 계속 실행되며, 이벤트도 여전히 저장됩니다.

## SubscribeToTask {id="subscribetotask"}

SubscribeToTask를 사용하면 클라이언트가 직접 시작하지 않은 태스크를 추적하거나, 기존 태스크 추적을 재개할 수 있습니다.

* 스트림은 현재 태스크 상태로 시작하여 이후에 발생하는 태스크의 모든 이벤트를 전달합니다.
* SendStreamingMessage와 달리 턴의 끝이나 중단(interrupted) 상태에서 종료되지 않습니다.
  여러 턴에 걸쳐 태스크를 추적하며, 종료(terminal) 상태에서 끝납니다.
  또한 입력을 대기 중인 태스크처럼 실행 중인 턴이 없을 때도 작동합니다.
* 태스크가 존재하지 않거나 이미 종료(terminal) 상태인 경우, 스트림이 시작되기 전에 요청이 실패합니다.

## 느린 클라이언트 처리 {id="slow-clients"}

각 스트림에는 고유한 이벤트 큐가 있습니다. 에이전트가 이벤트를 전송하면 서버는 이를 저장하고,
모든 스트림이 동일한 순서로 이벤트를 수신할 수 있도록 해당 태스크의 모든 스트림 큐에 이벤트를 넣습니다.
클라이언트가 이벤트를 충분히 빠르게 읽지 못하면 큐가 가득 차게 됩니다.
이후 서버가 취하는 조치는 `A2AServer`의 `streamDelivery` 파라미터 설정에 따라 달라집니다:

| 설정                                    | 큐가 가득 찼을 때 동작                                                                         |
|---------------------------------------|------------------------------------------------------------------------------------------------|
| `StreamDeliveryConfig.Evict` (기본값)  | 에이전트는 `timeout` 동안 대기하며, 이후에도 여전히 가득 차 있는 스트림을 서버가 오류와 함께 종료합니다. 태스크는 계속 진행됩니다. |
| `StreamDeliveryConfig.Suspend`        | 에이전트는 클라이언트가 읽을 때까지 대기합니다. 이벤트가 절대 삭제되지 않습니다.                                |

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
// 스트림당 최대 128개의 이벤트를 대기열에 두고, 클라이언트가 따라잡을 수 있도록 10초간 대기합니다.
val evictingServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    streamDelivery = StreamDeliveryConfig.Evict(capacity = 128, timeout = 10.seconds),
)

// 이벤트를 절대 삭제하지 않습니다: 에이전트는 뒤처진 클라이언트를 대기합니다.
val suspendingServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    streamDelivery = StreamDeliveryConfig.Suspend(capacity = 16),
)
```
<!--- KNIT example-agent-to-agent-streaming-01.kt -->

### Evict {id="evict"}

기본값은 `Evict(capacity = 64, timeout = 30.seconds)`입니다.
타임아웃은 이벤트별로 적용되며 모든 스트림이 공유합니다. 지연된 스트림의 수와 관계없이 하나의 이벤트를 전송할 때 최대 `timeout`까지만 대기하며, 그때까지 여전히 가득 차 있는 모든 스트림은 퇴출(evict)됩니다.

퇴출된 스트림의 클라이언트는 이전에 큐에 들어있던 이벤트를 순서대로 정상 수신합니다.
그 후 스트림은 "-32603" 내부 오류("Stream closed because the client is not reading events fast enough; resubscribe with SubscribeToTask or call GetTask")와 함께 실패합니다.
이 오류에는 `SLOW_CONSUMER`를 원인으로 하고 메타데이터의 `taskId` 키에 태스크 ID를 포함하는 `google.rpc.ErrorInfo` 세부 정보가 포함됩니다.
태스크, 에이전트 및 해당 태스크의 다른 스트림에는 영향을 주지 않습니다.

스트림 퇴출 시 태스크의 종료(terminal) 이벤트가 누락될 수 있으므로, 퇴출 후 클라이언트는 GetTask 또는 SubscribeToTask를 통해서만 최종 상태를 확인할 수 있습니다.
스토리지에 태스크의 이벤트를 쓰지 못하고 서버가 쓰기 작업의 반영 여부를 알 수 없을 때도 원인이 `STREAM_INTERRUPTED`로 설정된 동일한 오류가 발생하며 해당 태스크의 스트림이 종료됩니다.

### Suspend {id="suspend"}

`Suspend(capacity = 0)`은 이벤트를 절대 삭제하지 않습니다.
기본 용량이 0이면 에이전트는 모든 이벤트마다 모든 클라이언트를 대기합니다.
연결을 유지한 채 읽기를 멈춘 클라이언트가 있으면, 해당 클라이언트가 다시 읽거나 연결을 끊거나 서버가 종료될 때까지 전체 태스크가 일시 중지됩니다. 이 일시 중지는 다음 항목에 영향을 미칩니다:

* 에이전트 및 해당 태스크의 다른 모든 스트림
* CancelTask, 후속 메시지 및 해당 태스크에 대한 새로운 SubscribeToTask 요청
* 턴의 종료

다른 태스크에는 영향을 미치지 않습니다.
클라이언트가 정상적으로 읽을 것이라는 신뢰가 있거나, 태스크가 일시 중지되는 것보다 스트림을 잃는 것이 더 치명적인 경우에만 `Suspend`를 사용하세요.

### 클라이언트에서의 복구 {id="recover-on-the-client"}

클라이언트는 현재 태스크를 읽는 GetTask나 현재 태스크부터 다시 시작하는 SubscribeToTask를 사용하여 퇴출되거나 중단된 스트림에서 복구할 수 있습니다.
클라이언트는 오류 세부 정보를 통해 어떤 상황인지 구분할 수 있습니다.
태스크가 멈출 때까지 추적하는 예제는 [종료된 스트림에서 복구](../client/calls.md#recover-from-an-ended-stream)를 참조하세요.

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

    // 스트림이 태스크 종료 전에 끝나거나 퇴출될 수 있으므로, 현재 상태의 태스크를 읽어옵니다.
    return taskId?.let { client.getTask(GetTaskRequest(id = it)) }
}
```
<!--- KNIT example-agent-to-agent-streaming-02.kt -->

## 영향을 받지 않는 항목 {id="what-is-not-affected"}

* 블로킹 방식이든 `returnImmediately`를 사용하든 관계없이 SendMessage 요청은 절대 퇴출되지 않습니다.
  서버는 인프로세스(in-process)로 이벤트를 읽으며 `streamDelivery` 설정과 무관하게 항상 이벤트를 기다립니다.
* 푸시 알림은 자체 큐를 가지고 있으므로 스트림을 기다리지 않으며, 그 반대도 마찬가지입니다.
  [푸시 알림](push-notifications.md#delivery)을 참조하세요.

## 연결이 끊긴 클라이언트 감지 {id="detect-disconnected-clients"}

서버는 스트림에 대한 쓰기 작업이 실패할 때만 해당 스트림의 클라이언트 연결이 끊어졌음을 감지합니다.
유휴(idle) 스트림을 정리하려면 SSE 하트비트를 활성화하세요. [SSE 하트비트](transport.md#sse-heartbeat)를 참조하세요.