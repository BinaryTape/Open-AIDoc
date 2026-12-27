---
status: beta
---

# 푸시 알림

--8<-- "versioning-snippets.md:beta"

스트림을 계속 열어두고 싶지 않은 클라이언트는 **웹훅(webhook)**을 등록할 수 있습니다.
그러면 서버는 클라이언트가 초기 응답을 받은 후, 작업(task)이 변경될 때마다 해당 웹훅을 호출합니다.
이 페이지에서는 푸시 알림을 활성화하는 방법, 서버가 웹훅 설정을 관리하는 방법,
그리고 전송이 실패했을 때 어떤 일이 발생하는지 설명합니다.
결과를 얻는 다른 방법에 대해서는 [응답 및 스트리밍](streaming.md)을 참조하세요.

## 푸시 알림 활성화 {id="enable-push-notifications"}

푸시 알림은 다음 조건이 모두 충족될 때만 작동합니다. 그렇지 않으면 모든 푸시 알림 작업 및
인라인 설정이 포함된 SendMessage 요청이 "push notification not supported" 오류(`-32003`)와 함께 실패합니다.

* 에이전트 카드(agent card)에 `capabilities.pushNotifications = true`가 선언되어 있어야 합니다.
* `A2AServer`에 설정을 저장하는 `pushConfigStorage`인 [`PushNotificationConfigStorage`](api:a2a-server::ai.koog.a2a.server.notifications.PushNotificationConfigStorage)가
  있어야 합니다.
* `A2AServer`에 웹훅을 호출하는 `pushSender`인 [`PushNotificationSender`](api:a2a-server::ai.koog.a2a.server.notifications.PushNotificationSender)가
  있어야 합니다.

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.notifications.InMemoryPushNotificationConfigStorage
import ai.koog.a2a.server.notifications.PushDeliveryConfig
import ai.koog.a2a.server.notifications.SimplePushNotificationSender
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import kotlin.time.Duration.Companion.seconds

val agentExecutor = object : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

-->
```kotlin
// The card must declare the capability
val agentCard = AgentCard(
    name = "Report Agent",
    description = "An agent that writes reports",
    version = "1.0.0",
    supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a", TransportProtocol.JSONRPC, "1.0")),
    capabilities = AgentCapabilities(streaming = true, pushNotifications = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = emptyList(),
)

// The sender owns an HTTP client: close it after the server is shut down
val pushSender = SimplePushNotificationSender(timeout = 10.seconds)

val a2aServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    pushConfigStorage = InMemoryPushNotificationConfigStorage(),
    pushSender = pushSender,
    pushDelivery = PushDeliveryConfig.Resync(capacity = 32),
)
```
<!--- KNIT example-agent-to-agent-push-notifications-01.kt -->

`InMemoryPushNotificationConfigStorage`는 개발 및 테스트용입니다.
프로덕션 환경에서는 사용하는 데이터베이스에 맞게 `PushNotificationConfigStorage`를 구현하세요.
자세한 내용은 [스토리지 및 테넌트](storage.md)를 참조하세요.

## 설정 관리 {id="manage-the-configs"}

푸시 알림 설정에는 웹훅의 `url`이 포함되며, 선택적으로 `id`, `token`,
그리고 발송자(sender)가 웹훅을 호출할 때 사용할 `authentication` 상세 정보(스키마 및 자격 증명)가 포함됩니다.
클라이언트는 CreateTaskPushNotificationConfig, GetTaskPushNotificationConfig,
ListTaskPushNotificationConfigs, DeleteTaskPushNotificationConfig 작업을 통해 작업의 설정을 관리합니다.

* 설정은 기존 작업에 속합니다. 존재하지 않거나 호출자에게 보이지 않는 작업에 대한 작업 요청은 작업 없음(task not found) 오류로 실패합니다.
* `url`은 비어 있어서는 안 됩니다.
* 클라이언트가 `id`를 전송하지 않으면 서버는 자체 `IdGenerator`를 사용하여 ID를 생성합니다.
  작업의 기존 `id`로 설정을 저장하면 해당 설정이 대체됩니다.
* 서버는 설정의 테넌트를 호출의 테넌트로 지정합니다.

클라이언트는 SendMessage 또는 SendStreamingMessage 요청의 `configuration`에 설정을 등록할 수도 있으며,
이는 작업이 생성되기 전에 등록할 수 있는 유일한 방법입니다.

* 서버는 에이전트가 시작되기 전에 설정을 저장합니다.
  설정에 `id`가 없으면 작업의 ID가 사용되므로, 동일한 설정을 다시 보내면 기존 설정이 대체됩니다.
* 턴(turn)이 시작되지 않으면 설정이 저장되지 않으며, 턴에서 작업이 생성되지 않으면 서버가 설정을 삭제합니다.

### 설정 검증 {id="validate-the-configs"}

서버는 웹훅의 위치를 확인하지 않습니다. 클라이언트가 URL을 직접 선택하므로, 악의적인 클라이언트가 서버로 하여금
내부 주소를 호출하도록 유도할 수 있습니다(SSRF).
허용 목록(allow-list)에 없는 웹훅 URL 등 원하지 않는 설정을 거부하려면 `A2AServer`의 `validatePushNotificationConfig`를 재정의하세요.
이 메서드는 서버가 작업 ID와 설정 ID를 설정한 후, 작업 요청과 인라인 설정 모두에 대해 실행됩니다.
설정을 거부하려면 `A2AInvalidParamsException`과 같은 `A2AException`을 던지세요. 그러면 요청이 해당 오류와 함께 실패합니다.

<!--- INCLUDE
import ai.koog.a2a.exceptions.A2AInvalidParamsException
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.TaskPushNotificationConfig
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.notifications.PushNotificationConfigStorage
import ai.koog.a2a.server.notifications.PushNotificationSender
import ai.koog.a2a.transport.ServerCallContext
import io.ktor.http.Url
import io.ktor.http.URLProtocol

-->
```kotlin
class AllowListA2AServer(
    agentExecutor: AgentExecutor,
    agentCard: AgentCard,
    pushConfigStorage: PushNotificationConfigStorage,
    pushSender: PushNotificationSender,
    private val allowedHosts: Set<String>,
) : A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    pushConfigStorage = pushConfigStorage,
    pushSender = pushSender,
) {
    override suspend fun validatePushNotificationConfig(config: TaskPushNotificationConfig, ctx: ServerCallContext) {
        val url = runCatching { Url(config.url) }.getOrNull()

        if (url == null || url.protocol != URLProtocol.HTTPS || url.host !in allowedHosts) {
            throw A2AInvalidParamsException("The webhook URL is not allowed")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-push-notifications-02.kt -->

## 전송 {id="delivery"}

서버는 저장하는 모든 작업 이벤트를 해당 작업의 모든 설정으로 푸시합니다.
여기에는 에이전트의 상태 및 아티팩트 업데이트와 실패 또는 취소 상태처럼 서버가 직접 수행하는 업데이트가 포함됩니다.
`Message` 응답, 작업이 이미 존재하여 무시되는 `Task` 이벤트, 서버가 히스토리에 추가하는 사용자 메시지는 푸시하지 않습니다.

전송에는 다음과 같은 특성이 있습니다.

* **푸시 알림은 백그라운드에서 전송됩니다.** 에이전트와 작업의 스트림은 웹훅을 기다리지 않습니다.
* **각 설정마다 고유한 큐(queue)가 있습니다.** 느린 웹훅이 있더라도 해당 작업의 다른 웹훅이 지연되지 않습니다.
  설정은 작업의 이벤트를 저장된 순서대로 수신합니다.
* **서버는 이벤트를 저장할 때가 아니라, 큐에 있는 이벤트의 차례가 되었을 때 작업의 설정을 읽습니다.**
  턴 진행 중에 생성된 설정이라도 이전에 저장된 이벤트를 수신할 수 있으며, 마지막 이벤트 이후에 삭제된 설정도 해당 이벤트를 수신할 수 있습니다.
* **스토리지에 안정적으로 기록되지 못한 이벤트는 알림이 전송되지 않습니다.**

### 느린 웹훅 {id="slow-webhooks"}

`A2AServer`의 `pushDelivery` 파라미터는 웹훅 큐가 증가할 때의 동작을 결정합니다.

* `PushDeliveryConfig.Resync(capacity = 64)`가 기본값입니다. 설정의 큐에 `capacity`만큼의 이벤트가 대기 중인 상태에서
  새 이벤트가 도착하면, 서버는 대기 중인 이벤트와 새 이벤트를 모두 삭제하고 대신 현재 작업 상태를 전송합니다.
  웹훅은 중간 이벤트를 놓칠 수 있지만, 최종 상태를 포함하여 항상 작업의 최신 상태를 전달받습니다.
  작업 상태 이후에 오는 이벤트는 이미 포함된 상태를 반복할 수 있습니다.
  서버가 작업을 읽을 수 없는 경우에는 아무것도 전송하지 않습니다.
* `PushDeliveryConfig.Unbounded`는 이벤트를 절대 버리지 않으므로, 느린 웹훅의 백로그(backlog)에 따라 서버 메모리 사용량이 증가합니다.

### 실패 처리 {id="failures"}

알림 전송에 실패하면 발송자가 예외를 발생시킵니다. 서버는 이를 기록(log)하고
재시도하지 않으며, 해당 설정의 다음 이벤트로 넘어갑니다.
재시도가 필요하거나 실패를 기록하고 싶다면 발송자를 다른 `PushNotificationSender`로 감싸십시오.
정상적인 종료(graceful shutdown)는 대기 중인 알림이 완료될 때까지 기다립니다. 자세한 내용은 [종료](shutdown.md)를 참조하세요.

## 알림 전송 {id="send-notifications"}

[`SimplePushNotificationSender`](api:a2a-server::ai.koog.a2a.server.notifications.SimplePushNotificationSender)는
각 알림을 설정의 URL로 HTTP `POST` 요청을 통해 전송합니다.

* 본문은 `StreamResponse` 형태의 이벤트(예: `{"task": {...}}`)입니다.
  수신 측에서 주로 전자만을 허용하기 때문에, 콘텐츠 유형은 사양에서 권장하는 `application/a2a+json` 대신 `application/json`을 사용합니다.
* 설정에 자격 증명이 포함된 `authentication`이 있는 경우, 발송자는 `Authorization: <scheme> <credentials>` 헤더를 설정합니다.
* 설정에 `token`이 있는 경우, 발송자는 이를 `X-A2A-Notification-Token` 헤더에 담아 전송합니다.
  이는 Python A2A SDK의 관례이며 사양의 일부는 아닙니다.
* 요청은 `timeout`의 제한을 받으며, 기본값은 15초입니다.
  HTTP 상태 코드가 300 이상이거나, 타임아웃 또는 연결 오류가 발생하면 예외가 발생하며 실패합니다.

발송자는 URL을 검증하지 않습니다. [설정 검증](#validate-the-configs)을 참조하세요.

발송자는 기본적으로 HTTP 클라이언트를 직접 생성하여 소유하며, `close()` 시 이를 닫습니다.
자체 `baseHttpClient`를 전달하면 발송자는 이를 기반으로 클라이언트를 파생시키며, 전달된 원본 클라이언트는 닫지 않습니다.
파생된 클라이언트는 기본 헤더 및 인증과 같은 원본 클라이언트의 모든 플러그인과 기본 설정을 유지하며,
원격 클라이언트가 선택한 URL을 대상으로 하는 웹훅 요청에 이를 적용합니다.
따라서 자격 증명이 포함된 클라이언트가 아닌 전용 클라이언트를 전달해야 합니다.

### 커스텀 발송자 작성 {id="write-your-own-sender"}

요청을 변경하거나 재시도 로직을 추가하려면 `PushNotificationSender`를 구현하세요.
`send`를 구현할 때는 다음 규칙을 따라야 합니다.

* 알림이 전송되지 않은 경우 예외를 발생시킵니다.
* `send`에 걸리는 시간을 제한해야 합니다. 동일한 설정의 후속 알림과
  정상적인 종료(graceful shutdown) 작업이 이를 기다리기 때문입니다.
* `CancellationException`을 전파해야 합니다. 서버가 중지될 때 실행 중인 `send`를 취소합니다.

다음 발송자는 전송 실패 시 재시도를 수행합니다.

<!--- INCLUDE
import ai.koog.a2a.model.Event
import ai.koog.a2a.model.TaskPushNotificationConfig
import ai.koog.a2a.server.notifications.PushNotificationSender
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay
import kotlin.time.Duration.Companion.seconds

-->
```kotlin
class RetryingPushNotificationSender(
    private val delegate: PushNotificationSender,
    private val attempts: Int = 3,
) : PushNotificationSender {
    override suspend fun send(config: TaskPushNotificationConfig, event: Event) {
        repeat(attempts - 1) {
            try {
                return delegate.send(config, event)
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                delay(1.seconds)
            }
        }

        // The last attempt throws its failure to the server, which logs it
        delegate.send(config, event)
    }
}
```
<!--- KNIT example-agent-to-agent-push-notifications-03.kt -->