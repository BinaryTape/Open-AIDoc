---
status: beta
---

# 스토리지와 테넌트

--8<-- "versioning-snippets.md:beta"

A2A 서버는 플러그 가능한 스토리지에 데이터를 보관합니다. `a2a-server` 모듈은 개발 및 테스트를 위한 인메모리 구현을 제공합니다. 프로덕션 환경의 경우, 사용 중인 데이터베이스를 기반으로 스토리지 인터페이스를 직접 구현하세요.

| 스토리지 | `A2AServer` 파라미터 | 기본값 | 저장 대상 |
|---|---|---|---|
| [`TaskStorage`](api:a2a-server::ai.koog.a2a.server.tasks.TaskStorage) | `taskStorage` | `InMemoryTaskStorage()` | 상태, 히스토리, 아티팩트를 포함한 태스크. |
| [`PushNotificationConfigStorage`](api:a2a-server::ai.koog.a2a.server.notifications.PushNotificationConfigStorage) | `pushConfigStorage` | `null` | 푸시 알림의 웹훅(Webhook) 설정. [푸시 알림](push-notifications.md)을 참조하세요. |
| [`MessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.MessageStorage) | 없음 | 없음 | 에이전트의 대화 메모리. 서버는 이를 사용하지 않습니다. [대화 메모리](agent-executor.md#conversation-memory)를 참조하세요. |

인메모리 스토리지의 모든 데이터는 프로세스가 중지되면 사라집니다.
서버가 종료될 때 태스크는 마지막으로 저장된 상태를 유지합니다. 서버가 태스크를 최종 상태(terminal state)로 전환하지 않으며, 재시작 후에도 해당 에이전트를 재개하지 않습니다.
[종료](shutdown.md)를 참조하세요.

## 태스크 스토리지 {id="task-storage"}

서버는 에이전트가 전송하는 모든 이벤트를 `TaskStorage`에 기록하고, 클라이언트의 작업을 위해 태스크를 읽습니다. 세부 규약은 [`TaskStorage`](api:a2a-server::ai.koog.a2a.server.tasks.TaskStorage) API 레퍼런스에 명시되어 있습니다.
주요 내용은 다음과 같습니다:

* **단일 태스크의 쓰기 작업은 직렬화됩니다.**
  서버는 태스크 락(lock) 하에서 태스크에 대한 `update` 및 `appendHistory`를 한 번에 하나씩 호출합니다.
  쓰기 호출 컨텍스트와 동일한 컨텍스트에서의 읽기는 해당 쓰기 결과를 반환합니다.
  다른 태스크에 대한 읽기 및 작업은 쓰기와 동시에 실행되므로, 스토리지는 동시 사용에 대해 안전(thread-safe)해야 합니다.
* **스토리지가 느리면 해당 태스크가 지연됩니다.**
  `update`는 취소할 수 없으며, 이벤트 발행, 구독, 해당 태스크 턴의 종료를 지연시킵니다.
* **스토리지에서 읽기 제한을 적용합니다.**
  `get`은 `historyLength`를 적용하고, `list`는 `historyLength` 및 `includeArtifacts`를 적용합니다([히스토리 길이](streaming.md#history-length) 참조).
  `list`는 상태 타임스탬프 기준으로 최신순 정렬된 태스크를 반환하며, `statusTimestampAfter`는 해당 타임스탬프로 필터링합니다.
  존재 여부 확인 등 태스크의 일부만 필요한 서버 자체의 읽기 작업은 `TaskProjection`을 사용하므로, 스토리지에서 해당 `get`을 재정의(override)하여 더 적은 데이터를 가져올 수 있습니다.
* **`update`는 저장된 태스크에 이벤트를 적용하는 효과를 가져야 합니다.**
  존재하지 않는 태스크에 대한 `Task` 이벤트는 해당 태스크를 생성합니다. 읽기 시 태스크 ID, 컨텍스트 ID, 마지막으로 기록된 상태, 보관 중인 메시지 ID를 여전히 반환하는 한, 스토리지는 보존 기간 제한 등을 위해 보관하는 데이터를 정리(trim)하거나 편집(redact)할 수 있습니다.
* **태스크 ID는 모든 스코프에서 고유합니다.**
  스토리지에 이미 다른 소유자 또는 테넌트 하에 존재하는 ID를 가진 태스크를 생성하려는 `Task` 이벤트는 거부되어야 합니다.
  서버는 새 태스크의 ID를 `A2AServer`의 [`IdGenerator`](api:a2a-server::ai.koog.a2a.server.turn.IdGenerator) 파라미터에서 가져옵니다. 기본값은 임의의 UUID를 생성합니다. 커스텀 생성기는 모든 테넌트와 소유자 전체에서 고유해야 하며, 클라이언트 입력에서 파생된 값을 생성해서는 안 됩니다.

### 스토리지 오류 {id="storage-errors"}

* 존재하지 않는 태스크에 대한 이벤트 등 이벤트가 적용되지 않은 경우에만 `update`에서 `TaskOperationException`을 발생시키세요.
  서버는 이를 유효하지 않은 에이전트 응답으로 에이전트에 보고합니다.
* `update`에서 발생하는 다른 모든 예외는 스토리지에서 이벤트가 적용되었는지 여부를 알 수 없음을 의미합니다.
  이 경우 서버는 클라이언트에게 GetTask 또는 SubscribeToTask로 재동기화하도록 지시하는 오류와 함께 태스크의 스트림을 종료하며, 해당 이벤트에 대한 푸시 알림을 전송하지 않습니다.
  스토리지에서 쓰기가 커밋되었는지(예: 다시 읽어보는 방식 등으로) 확인할 수 있다면 그렇게 확인하고, 쓰기에 성공한 경우 정상적으로 반환해야 합니다.
* 읽기 작업에서 발생하는 다른 모든 예외는 에이전트에 전달되며, 에이전트가 이를 처리하지 않는 한 내부 오류로 인해 해당 턴이 실패합니다.
* 호출자 자체가 취소된 경우에만 `CancellationException`이 외부로 전파되도록 하세요.
  스토리지에 `withTimeout` 등으로 인한 내부 타임아웃이 있는 경우, 일반 예외로 감싸서 던져야 합니다.

서버가 클라이언트에 오류를 보고하는 방식에 대한 자세한 내용은 [오류](../errors.md#how-the-server-reports-errors)를 참조하세요.

## 데이터 스코프 지정 {id="scope-the-data"}

서버는 요청의 [`ServerCallContext`](api:a2a-core::ai.koog.a2a.transport.ServerCallContext)를 이를 받는 모든 스토리지 메서드에 전달합니다. 에이전트가 전송하는 이벤트는 해당 턴의 요청 컨텍스트와 함께 기록됩니다.
커스텀 스토리지는 `ServerCallContext.state`에서 읽은 소유자(owner) 및 `ServerCallContext.tenant`를 기준으로 데이터의 스코프를 지정할 수 있습니다.
인메모리 스토리지는 컨텍스트를 무시하므로 모든 호출자가 모든 태스크를 볼 수 있습니다.

호출자가 볼 권한이 없는 태스크나 푸시 알림 설정은 '접근 금지(forbidden)'가 아닌 **'찾을 수 없음(not found)'**으로 보고되어야 합니다. A2A 사양에서는 리소스의 존재 여부를 노출하는 것을 허용하지 않습니다.
스토리지는 이러한 리소스를 존재하지 않는 것(`null`, 빈 목록 또는 no-op)으로 보고하며, 서버는 이를 '태스크를 찾을 수 없음' 오류로 변환합니다.
[보안](security.md#hide-the-data-of-other-users)을 참조하세요.

스코프 지정을 일관되게 유지하기 위한 몇 가지 규칙은 다음과 같습니다:

* 태스크는 최소한 해당 턴이 끝나거나 취소될 때까지는 이를 생성하거나 업데이트한 컨텍스트에 계속 표시되어야 합니다.
* 소유자를 인식하는 스토리지는 `Task` 이벤트가 태스크를 생성할 때만 소유자를 기록합니다. 이후의 이벤트 및 강제 취소는 해당 태스크에 대해 작업을 수행할 권한이 있는 다른 호출자의 컨텍스트와 함께 전달될 수 있습니다.
* 푸시 알림 설정의 경우 `getAll(taskId)`에는 스코프가 적용되지 않습니다. 서버는 이를 사용하여 모든 호출자의 설정으로 알림을 보냅니다.

## 테넌트 {id="tenants"}

테넌트는 하나의 서버에서 여러 태스크 집합을 분리하여 호스팅할 수 있게 해주는 선택적 스코프입니다(예: 제품의 고객별 분리).
호출의 테넌트는 `ServerCallContext.tenant`이며, 다음 소스에서 가져옵니다:

1. 전송 계층(transport)은 JSON-RPC 요청에 `tenant` 필드가 있는 경우 해당 필드로부터 테넌트를 설정합니다.
   클라이언트는 일반적으로 에이전트 카드의 `AgentInterface`에 있는 `tenant`에서 테넌트를 가져옵니다.
2. 그런 다음 라우트의 `customizeCallContext`가 실행되며, 여기서 테넌트를 대체할 수 있습니다.
   서버와 스토리지는 이 함수가 반환하는 컨텍스트의 테넌트를 사용합니다.

스토리지는 항상 `ServerCallContext`에서 테넌트를 읽어야 하며, 요청의 `tenant` 필드에서 직접 읽어서는 안 됩니다.
해당 필드는 유선(wire) 전송용 필드일 뿐이며, 일부 스토리지 호출에는 요청 자체가 없기 때문입니다.

보안 경계를 넘어서는 안 되는 경우 클라이언트가 지정한 테넌트를 신뢰하지 마세요.
그러한 경우에는 인증된 사용자나 게이트웨이가 설정한 헤더 등 서버가 결정한 값으로 대체하세요:

<!--- INCLUDE
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.routing.Route

-->
```kotlin
fun Route.tenantRoute(transport: JsonRpcServerTransport) {
    a2aJsonRpcTransportRoute("/a2a", transport) { ctx ->
        // 요청의 테넌트를 무시하고 신뢰할 수 있는 게이트웨이가 설정한 헤더의 값을 사용합니다
        ctx.copy(tenant = request.headers["X-Organization"])
    }
}
```
<!--- KNIT example-agent-to-agent-storage-01.kt -->

호출 컨텍스트에 대한 자세한 내용은 [호출 컨텍스트](transport.md#call-context)를 참조하세요.