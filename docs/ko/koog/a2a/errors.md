---
status: beta
---

# 오류

--8<-- "versioning-snippets.md:beta"

A2A 서버와 클라이언트는 동일한 예외 세트를 사용하여 프로토콜 오류를 보고합니다.
서버는 예외를 코드, 메시지, 상세 정보(details)를 담은 오류 응답으로 변환하고,
클라이언트는 이 응답을 다시 동일한 타입의 예외로 복원합니다.
이 페이지에서는 오류 코드를 나열하고 서버와 클라이언트가 오류를 처리하는 방법을 설명합니다.

## 오류 코드 {id="error-codes"}

모든 오류는 봉인된 클래스(sealed class)인
[`A2AException`](api:a2a-core::ai.koog.a2a.exceptions.A2AException)의 서브클래스입니다.
코드는 [`A2AErrorCodes`](api:a2a-core::ai.koog.a2a.exceptions.A2AErrorCodes)의 상수입니다.

| 코드     | 예외                                       | 발생 조건                                                                                                                                            |
|----------|--------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `-32700` | `A2AParseException`                        | 요청 본문이 유효한 JSON이 아닙니다.                                                                                                                  |
| `-32600` | `A2AInvalidRequestException`               | JSON이 유효한 JSON-RPC 요청이 아닙니다. 예를 들어 요청에 `id`가 없거나 배치(batch) 요청인 경우입니다.                                               |
| `-32601` | `A2AMethodNotFoundException`               | 메서드가 존재하지 않습니다.                                                                                                                           |
| `-32602` | `A2AInvalidParamsException`                | 매개변수가 유효하지 않습니다. 예를 들어 파트가 없는 메시지, 음수 `historyLength`, 범위를 벗어난 `pageSize`, 또는 비어 있는 웹훅 URL 등이 있습니다.      |
| `-32603` | `A2AInternalErrorException`                | 예기치 않은 오류, [느린 클라이언트 스트림](server/streaming.md#evict), 또는 [종료](server/shutdown.md)인 경우입니다.                                   |
| `-32001` | `A2ATaskNotFoundException`                 | 작업이 존재하지 않거나 호출자에게 표시되지 않습니다.                                                                                                  |
| `-32002` | `A2ATaskNotCancelableException`            | 작업이 이미 종료 상태(terminal state)이거나 취소됨(canceled)이 아닌 다른 종료 상태로 끝났습니다.                                                    |
| `-32003` | `A2APushNotificationNotSupportedException` | [푸시 알림](server/push-notifications.md#enable-push-notifications)이 활성화되어 있지 않습니다.                                                       |
| `-32004` | `A2AUnsupportedOperationException`         | 지원되지 않는 작업(operation)입니다. 예를 들어 카드에 스트리밍이 선언되지 않았거나, 계속 진행하려는 작업이 이미 종료 상태인 경우입니다.             |
| `-32005` | `A2AContentTypeNotSupportedException`      | 에이전트가 메시지의 미디어 타입을 지원하지 않습니다. 에이전트가 이를 던지며, 자세한 내용은 [실패](server/agent-executor.md#failures)를 참조하세요.   |
| `-32006` | `A2AInvalidAgentResponseException`         | 에이전트가 유효하지 않은 이벤트를 보냈거나 새 작업에 대해 이벤트를 전혀 보내지 않았습니다.                                                           |
| `-32007` | `A2AExtendedAgentCardNotConfiguredException` | 카드에서 확장 카드를 선언했지만 서버에 존재하지 않습니다.                                                                                             |
| `-32008` | `A2AExtensionSupportRequiredException`     | 카드가 필수로 표시한 확장을 클라이언트가 활성화하지 않았습니다. [확장](server/transport.md#extensions)을 참조하세요.                                  |
| `-32009` | `A2AVersionNotSupportedException`          | 메서드를 알 수 없는 경우라도 요청의 `A2A-Version`이 지원되지 않거나 헤더가 누락되었습니다. [HTTP 전송](server/transport.md#json-rpc-transport)을 참조하세요. |
| `-31401` | `A2AUnauthenticatedException`              | 자격 증명이 누락되었거나 유효하지 않습니다. [보안](server/security.md#authentication-errors)을 참조하세요.                                            |
| `-31403` | `A2APermissionDeniedException`             | 사용자에게 해당 작업을 호출할 권한이 없습니다. [보안](server/security.md#authentication-errors)을 참조하세요.                                        |

A2A 사양에서는 마지막 두 코드를 정의하지 않습니다. SDK는 a2a-go SDK의 코드를 사용합니다.
클라이언트가 알지 못하는 코드는 `A2AUnknownException`이 되며, 응답의 `errorCode`를 유지합니다.

## 오류 상세 정보 {id="error-details"}

오류에는 메시지와 함께 전송되는 구조화된 항목인 `details` 목록이 포함됩니다.
A2A 고유 코드를 가진 모든 오류의 경우, 첫 번째 항목은 도메인이 `a2a-protocol.org`이고 원인(reason)이 대문자로 된 오류 이름(예: `TASK_NOT_FOUND`)인 [`ErrorInfo`](api:a2a-core::ai.koog.a2a.exceptions.ErrorInfo)입니다.
서버가 전송하는 예외의 `details`에 메타데이터가 포함되어 있거나 다른 에이전트로부터 수신하여 이미 이 항목이 포함되어 있는 경우, 서버는 항목을 새로 추가하는 대신 맨 앞으로 이동시킵니다.

`A2AException.reason`은 details를 읽지 않습니다. 이는 예외의 오류 코드에서 파생되므로, `-32603`과 같은 표준 JSON-RPC 코드의 경우에는 `null`입니다.

서버는 내부 오류(`-32603`)에 다음과 같은 reason을 추가합니다.
이들은 메타데이터에 `taskId`를 포함하여 `details` 내의 `ErrorInfo` 항목으로만 존재하므로, 이들에 대해 `A2AException.reason`은 `null`입니다. 해당 항목의 reason을 문자열로 매칭하세요:

| 원인                 | 발생 조건                                                                                                                         |
|----------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| `SLOW_CONSUMER`      | 클라이언트가 스트림을 충분히 빠르게 읽지 못하여 서버가 종료했습니다. [느린 클라이언트](server/streaming.md#slow-clients)를 참조하세요. |
| `STREAM_INTERRUPTED` | 스토리지에서 작업의 이벤트를 쓰는 데 실패하여 해당 스트림이 종료되었습니다. 클라이언트는 GetTask 또는 SubscribeToTask로 다시 동기화해야 합니다. |
| `SERVER_SHUTDOWN`    | 서버가 종료 중이거나 종료되었습니다. [종료](server/shutdown.md)를 참조하세요.                                                     |

클라이언트에서 이러한 reason을 매칭하는 예제는 [종료된 스트림 복구](client/calls.md#recover-from-an-ended-stream)를 참조하세요.

## 서버에서 오류를 보고하는 방법 {id="how-the-server-reports-errors"}

서버 전송 계층은 모든 예외를 오류 응답으로 변환합니다:

* `A2AException`은 코드, 메시지 및 상세 정보를 유지합니다.
* 그 외의 모든 예외는 고정 메시지 "Internal error"를 갖는 내부 오류(`-32603`)가 됩니다. 서버는 예외를 로깅하며, 내부 세부 정보가 유출되지 않도록 해당 메시지를 클라이언트로 전송하지 않습니다.
* JSON-RPC 전송은 모든 오류를 HTTP 상태 코드 200과 함께 JSON-RPC 오류 객체로 전송합니다. 단, A2A가 실행되기 전에 Ktor가 자체적으로 HTTP 401로 응답하는 인증 오류는 예외입니다.
* 스트림이 시작되기 전에 발생하는 오류는 스트림이 아닌 일반 JSON 응답입니다. 스트림의 첫 번째 이벤트 이후에 발생하는 오류는 스트림의 마지막 이벤트가 됩니다.

자체 코드에서 `A2AException`을 던질 수 있으며, 클라이언트는 동일한 코드로 이를 수신합니다:

* 에이전트의 `execute`에서 첫 번째 이벤트를 보내기 전에 요청을 거부하기 위해 던질 수 있습니다. [실패](server/agent-executor.md#failures)를 참조하세요. 첫 번째 이벤트 이후의 모든 예외는 작업을 실패 처리합니다.
* 작업을 거부하기 위해 `checkRequest`에서 던질 수 있습니다. [보안](server/security.md)을 참조하세요.
* 웹훅 설정을 거부하기 위해 `validatePushNotificationConfig`에서 던질 수 있습니다. [설정 유효성 검사](server/push-notifications.md#validate-the-configs)를 참조하세요.
* 라우트의 `customizeCallContext`에서 던질 수 있습니다. [호출 컨텍스트](server/transport.md#call-context)를 참조하세요.

## 클라이언트에서 오류를 보고하는 방법 {id="how-the-client-reports-errors"}

클라이언트 호출은 다음 두 가지 타입 중 하나를 던집니다:

* 서버가 반환한 프로토콜 오류에 대한 `A2AException`. 클라이언트는 오류 코드로부터 구체적인 서브클래스를 복원하므로, 예를 들어 `A2ATaskNotFoundException`을 catch할 수 있습니다. 세부 정보는 `details`에 있습니다. 또한 클라이언트는 호출에 에이전트 카드가 선언하지 않은 기능이 필요한 경우 요청을 보내기 전에 이 예외를 던집니다. 스트리밍 및 확장 카드의 경우 `A2AUnsupportedOperationException`, 푸시 알림 설정의 경우 `A2APushNotificationNotSupportedException`이 발생합니다.
* 그 외의 모든 실패에 대한 [`A2AClientException`](api:a2a-core::ai.koog.a2a.exceptions.A2AClientException): 네트워크 장애, 타임아웃, 예기치 않은 HTTP 상태 또는 잘못된 형식의 응답 등이 해당됩니다. 원래의 실패 원인은 `cause`에 포함됩니다.

취소(Cancellation)는 래핑되지 않으며, `CancellationException`은 호출자에게 그대로 전달됩니다.
클라이언트 작업에 대한 내용은 [호출 및 스트리밍](client/calls.md)을 참조하세요.

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.exceptions.A2AClientException
import ai.koog.a2a.exceptions.A2AException
import ai.koog.a2a.exceptions.A2ATaskNotFoundException
import ai.koog.a2a.model.GetTaskRequest
import ai.koog.a2a.model.Task

-->
```kotlin
suspend fun findTask(client: A2AClient, taskId: String): Task? = try {
    client.getTask(GetTaskRequest(id = taskId))
} catch (e: A2ATaskNotFoundException) {
    // 작업이 존재하지 않거나 이 클라이언트에 표시되지 않음
    null
} catch (e: A2AException) {
    // 서버가 반환한 기타 모든 오류
    println("The server rejected the request: ${e.errorCode} ${e.message}")
    throw e
} catch (e: A2AClientException) {
    // 호출 자체가 실패함
    println("The call failed: ${e.message}")
    throw e
}
```
<!--- KNIT example-agent-to-agent-errors-01.kt -->

작업이 종료 상태에 도달하기 전이라도 스트림이 오류 없이 끝날 수 있습니다. 네트워크 문제로 끊어진 스트림 역시 서버가 종료한 것처럼 끝납니다. 작업의 결과에 의존하는 경우, GetTask로 최종 상태를 확인하세요.
[응답 및 스트리밍](server/streaming.md) 및 [종료된 스트림 복구](client/calls.md#recover-from-ended-stream)를 참조하세요.