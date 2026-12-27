---
status: beta
---

# 셧다운(Shutdown)

--8<-- "versioning-snippets.md:beta"

`A2AServer`에는 종료하는 두 가지 방법이 있습니다:

* `shutdown(gracePeriod)`는 정상적인 종료(graceful shutdown) 방식입니다. 진행 중인 작업(work in flight)을 최대 `gracePeriod` 동안 기다리는 `suspend` 함수이며, 서버가 셧다운되면 반환됩니다. 기본 유예 기간(grace period)은 0으로, 즉시 셧다운됩니다.
* `cancel()`은 유예 기간이 없는 `shutdown()`과 마찬가지로 기다리지 않고 즉시 셧다운합니다.

세부 명세는 [`A2AServer.shutdown`](api:a2a-server::ai.koog.a2a.server.A2AServer.shutdown) 및
[`A2AServer.cancel`](api:a2a-server::ai.koog.a2a.server.A2AServer.cancel)의 API 레퍼런스에 있습니다.

## 유예 기간(Grace period) {id="grace-period"}

유예 기간이 시작되면 서버는 새로운 작업을 수락하지 않습니다:
SendMessage, SendStreamingMessage 및 새로운 SubscribeToTask 요청은 "Server is shutting down"이라는 내부 에러(`-32603`)와 함께 실패합니다. 여기에는 해당 태스크의 실행 중인 턴(turn)을 기다리는 메시지도 포함됩니다.
GetTask, ListTasks, CancelTask 및 푸시 알림 설정 작업과 같은 다른 작업은 계속 수락됩니다.

유예 기간 동안 서버는 다음 순서대로 대기합니다:

1. 클라이언트가 정상적인 응답을 받을 수 있도록 실행 중인 모든 턴, 즉 모든 `AgentExecutor.execute` 호출이 종료될 때까지 대기합니다.
2. 대기 중인 모든 [푸시 알림](push-notifications.md)이 전송될 때까지 대기합니다.

열려 있는 SubscribeToTask 스트림은 기다리지 않습니다. 해당 스트림은 계속 열려 있으며, 실행 중인 턴의 이벤트를 계속 수신합니다.

## 서버가 셧다운될 때 {id="when-the-server-shuts-down"}

두 대기 작업이 모두 완료되거나 유예 기간이 지나면(둘 중 먼저 도달하는 시점), 서버는 `cancel()`이 수행하는 방식대로 셧다운됩니다:

* **열려 있는 스트림이 종료됩니다.**
  태스크의 최종 상태(terminal state)를 이미 전달한 스트림은 정상적으로 종료됩니다.
  그 외의 모든 스트림은 마지막 이벤트로 "Server is shut down" 내부 에러를 수신하며, 아직 대기 중인 블로킹 SendMessage도 해당 에러와 함께 실패합니다.
  대기 작업이 제시간에 완료되었다면, 모든 스트림은 먼저 대기열에 남아 있는 이벤트를 수신합니다([느린 클라이언트](streaming.md#slow-clients) 참조). 마감 시간(deadline)에 도달하거나 `cancel()` 호출 시 이러한 이벤트는 버려집니다.
  셧다운 에러에는 사유가 `SERVER_SHUTDOWN`인 `google.rpc.ErrorInfo` 세부 정보가 포함됩니다([에러](../errors.md#error-details) 참조).
* **실행 중인 에이전트가 취소됩니다.**
  태스크는 마지막으로 저장된 상태를 유지하며, `TASK_STATE_FAILED`나 `TASK_STATE_CANCELED`로 변경되지 않습니다.
* **대기 중인 푸시 알림은 버려집니다.**

그 이후의 모든 요청은 "Server is shut down" 내부 에러와 함께 실패합니다.

`shutdown`은 동시 및 반복적으로 호출될 수 있습니다. 모든 호출은 동일한 셧다운을 기다리며, 가장 빠른 마감 시간이 적용됩니다.
`cancel()`을 호출하거나 `shutdown`에서 대기 중인 코루틴을 취소하면 서버가 즉시 셧다운되고 대기 중인 호출이 반환됩니다.
외부에서 `A2AServer`에 전달한 `coroutineScope`를 취소하는 것도 셧다운으로 처리되지만, `shutdown`과 `cancel`이 해당 스코프를 직접 취소하지는 않습니다.

## 애플리케이션 중지 {id="stop-the-application"}

Ktor 서버를 중지하기 **전에** `a2aServer.shutdown(...)`을 호출하세요.
HTTP 서버가 먼저 중지되면 에이전트가 계속 실행 중인 상태에서 클라이언트와의 연결이 끊어지며, 클라이언트는 최종 이벤트 대신 끊어진 연결을 마주하게 됩니다.

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE
import kotlin.time.Duration.Companion.seconds

-->
```kotlin
suspend fun runAgent(a2aServer: A2AServer, transport: JsonRpcServerTransport, agentCard: AgentCard) {
    val server = embeddedServer(CIO, port = 8080) {
        install(SSE)

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.startSuspend(wait = false)

    // 이후 애플리케이션이 중지될 때:
    a2aServer.shutdown(gracePeriod = 30.seconds) // 먼저 턴(turn)을 드레인(종료 대기)
    server.stopSuspend(gracePeriodMillis = 1_000, timeoutMillis = 5_000) // 그런 다음 HTTP 서버 중지
}
```
<!--- KNIT example-agent-to-agent-shutdown-01.kt -->

`SimplePushNotificationSender`를 사용하는 경우 셧다운 후에 닫으세요(close).

## 셧다운을 지연시킬 수 있는 요인 {id="what-can-delay-the-shutdown"}

셧다운은 중단할 수 없는 몇 가지 사항을 제외하고는 제한된 시간 내에 완료됩니다:

* 취소를 무시하는 에이전트는 셧다운 후에도 계속 실행될 수 있습니다.
* 이벤트 저장이나 인라인 푸시 알림 설정 저장 등 서버가 취소 불가능하게 만든 스토리지 쓰기 작업: 스토리지가 느리면 셧다운이 지연됩니다.
* CancelTask 요청으로 실행 중인 `AgentExecutor.cancel`: 해당 호출이 반환될 때까지 해당 태스크의 턴이 종료될 수 없습니다.

## shutdown 재정의(Override) {id="override-shutdown"}

자체 리소스를 해제할 수 있도록 `shutdown` 및 `cancel`은 `open`으로 선언되어 있습니다.
이를 재정의(override)할 때는 항상 `super`를 호출해야 합니다. `super`만이 턴을 중지하고 서버가 요청을 수락하지 않도록 만듭니다.
`super` 호출이 없으면 실행 중인 에이전트와 열려 있는 스트림이 그대로 남겨지고, 요청도 계속 수락됩니다.
예제는 [A2AServer 확장](index.md#extending-a2aserver)을 참조하세요.

서버는 `checkRequest`가 실행되기 전, 즉 모든 작업 전에 상태를 확인합니다.
따라서 `checkRequest`의 자체 검사 로직에서는 셧다운 상태를 고려할 필요가 없으며, 그곳의 `super` 호출은 필수 확장에 대한 검사만 유지합니다.