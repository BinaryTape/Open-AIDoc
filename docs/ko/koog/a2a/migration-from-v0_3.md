---
status: beta
---

# A2A 0.3에서 마이그레이션하기

--8<-- "versioning-snippets.md:beta"

Koog는 두 가지 버전의 A2A 프로토콜을 지원합니다.
현재 SDK는 프로토콜 버전 1.0을 구현합니다.
프로토콜 버전 0.3을 구현하는 이전 SDK는 지원 중단(deprecated)되었으며, 별도의 아티팩트와 패키지에 동결된 복사본(frozen copy)으로 유지됩니다.
해당 문서는 [A2A 0.3 SDK](v0_3/index.md) 섹션에서 확인할 수 있습니다.

이 페이지에서는 세 가지 상황을 다룹니다:

* [당분간 0.3 유지하기](#keep-03-for-now): 0.3 SDK를 유지하며 아티팩트와 import만 업데이트합니다.
* [1.0으로 전환하기](#move-to-10): 현재 SDK에 맞게 코드를 다시 작성합니다.
* [전환 기간 동안 두 버전 모두 실행하기](#run-both-versions-during-a-transition): 하나의 애플리케이션에서 두 버전의 에이전트를 모두 제공하거나 호출합니다.

## 당분간 0.3 유지하기 {id="keep-03-for-now"}

0.3 SDK는 이전과 동일한 코드이며, 아티팩트 ID와 패키지만 새로 변경되었습니다.
동작 방식과 와이어 포맷(wire format)은 변경되지 않았습니다.
지원 중단되었으며 새로운 기능은 추가되지 않습니다.

### 아티팩트 {id="artifacts"}

0.3 SDK의 모든 `a2a-*` 및 `agents-features-a2a-*` 아티팩트에는 `v0_3` 인픽스(infix)가 추가되었습니다.
기존의 `a2a-*` 및 `agents-features-a2a-*` ID는 이제 현재 SDK에 속하며, 다른 Koog 모듈과 동일한 버전을 유지합니다.

| 0.3 아티팩트                                | 현재 (1.0) 아티팩트                   |
|---------------------------------------------|---------------------------------------|
| `a2a-v0_3-core`                             | `a2a-core`                            |
| `a2a-v0_3-client`                           | `a2a-client`                          |
| `a2a-v0_3-server`                           | `a2a-server`                          |
| `a2a-v0_3-transport-core-jsonrpc`           | `a2a-transport-core-jsonrpc`          |
| `a2a-v0_3-transport-client-jsonrpc-http`    | `a2a-transport-client-jsonrpc-http`   |
| `a2a-v0_3-transport-server-jsonrpc-http`    | `a2a-transport-server-jsonrpc-http`   |
| `agents-features-a2a-v0_3-core`             | `agents-features-a2a-core`            |
| `agents-features-a2a-v0_3-client`           | `agents-features-a2a-client`          |
| `agents-features-a2a-v0_3-server`           | `agents-features-a2a-server`          |

예를 들어 0.3 서버를 유지하려면 다음과 같이 의존성을 변경합니다:

```kotlin
dependencies {
    // 이전: ai.koog:a2a-server 및 ai.koog:a2a-transport-server-jsonrpc-http
    implementation("ai.koog:a2a-v0_3-server:$koogVersion")
    implementation("ai.koog:a2a-v0_3-transport-server-jsonrpc-http:$koogVersion")
}
```

<!--- CLEAR -->

### 패키지 {id="packages"}

패키지 경로에 `v0_3` 세그먼트가 추가되었습니다. 클래스와 함수 이름은 그대로 유지됩니다.

| 0.3 패키지 접두사                         | 대체 대상                         |
|-------------------------------------------|-----------------------------------|
| `ai.koog.a2a.v0_3`                        | `ai.koog.a2a`                     |
| `ai.koog.agents.a2a.v0_3`                 | `ai.koog.agents.a2a`              |

예를 들어, `ai.koog.a2a.server.A2AServer`는 `ai.koog.a2a.v0_3.server.A2AServer`가 되었고,
`ai.koog.agents.a2a.server.feature.A2AAgentServer`는 `ai.koog.agents.a2a.v0_3.server.feature.A2AAgentServer`가 되었습니다.
import를 업데이트하면 이전과 동일하게 코드가 컴파일됩니다.

### Deprecation 경고 {id="deprecation-warnings"}

0.3 모듈의 모든 공개 선언에는 경고 수준의 `@Deprecated` 어노테이션과 함께 "The Koog A2A 0.3 SDK is deprecated. Migrate to the A2A 1.0 SDK in ai.koog.a2a."라는 메시지가 표시됩니다.
1.0 API는 단순히 0.3 API의 이름을 바꾼 것이 아니므로 어노테이션에 `ReplaceWith`가 포함되어 있지 않습니다.
차이점에 대한 자세한 내용은 [1.0으로 전환하기](#move-to-10)를 참조하세요.

빌드 설정에서 경고를 에러로 처리하도록 되어 있다면, 마이그레이션할 때까지 지원 중단 경고를 억제(suppress)해야 합니다.
0.3 클래스의 `import` 문에서도 경고가 발생하는데, 함수에 붙인 `@Suppress("DEPRECATION")`으로는 이를 억제할 수 없습니다.
해당 어노테이션은 선언 내부의 사용에 대해서만 적용되기 때문입니다.
파일 전체에 대해 경고를 억제하려면 `package` 줄 앞에 `@file:Suppress("DEPRECATION")`을 추가하세요. 이는 import 문에도 적용됩니다:

```kotlin
@file:Suppress("DEPRECATION")

package com.example.agents

import ai.koog.a2a.v0_3.client.UrlAgentCardResolver

val resolver = UrlAgentCardResolver("http://localhost:8080")
```
<!--- KNIT example-agent-to-agent-migration-suppress-own-package-01.kt -->

또한, 0.3 모듈 자체에서 사용하는 것처럼 `-Xwarning-level=DEPRECATION:disabled` 컴파일러 옵션을 사용하여 모듈 전체에서 경고를 비활성화할 수도 있습니다.

### 메시지 메타데이터 키 및 기능 스토리지 키 {id="message-metadata-key-and-feature-storage-keys"}

동일한 클래스패스에서 1.0 모듈과 충돌하지 않도록 0.3 기능 모듈의 일부 영속화 이름(persisted names)이 변경되었습니다:

| 이름                                     | 0.3 값                             | 1.0 값                           |
|------------------------------------------|------------------------------------|----------------------------------|
| Koog 메시지 메타데이터의 `MessageA2AMetadata` 키 (`MESSAGE_A2A_METADATA_KEY`) | `a2a_0_3_metadata` | `a2a_metadata` |
| `A2AAgentServer` 기능의 스토리지 키        | `agents-features-a2a-v0_3-server` | `agents-features-a2a-server`     |
| `A2AAgentClient` 기능의 스토리지 키        | `agents-features-a2a-v0_3-client` | `agents-features-a2a-client`     |

메타데이터 키는 데이터베이스의 대화 기록과 같이 A2A 메시지에서 변환된 Koog 메시지를 영속화하는 경우에 중요합니다:

* 0.3 기능은 `a2a_0_3_metadata`만 읽고 씁니다.
  이전 키인 `a2a_metadata` 아래에 저장된 메시지는 0.3 기능 관점에서는 A2A 메타데이터가 없는 것으로 처리됩니다.
  즉, `getA2AMetadata()`는 `null`을 반환하고, `toA2AMessage()`는 메시지에 새로운 임의의 `messageId`를 부여하며 `contextId`, `taskId`, `referenceTaskIds`, `extensions`, `metadata`를 설정하지 않습니다.
  메타데이터를 유지하려면 저장된 메시지에서 이전 키의 값을 새 키로 복사하세요.
* 1.0 기능은 `a2a_metadata`만 읽고 씁니다.
  1.0의 `MessageA2AMetadata`는 0.3과 동일한 필드를 가지며 선택적 필드인 `parts`가 하나 더 추가되었으므로, 재배치 전에 0.3 SDK에서 `a2a_metadata` 아래에 작성된 JSON은 변경 없이 디코딩됩니다.
  `a2a_0_3_metadata` 아래의 JSON은 1.0 기능에서 무시되므로, 저장된 메시지를 1.0으로 이전할 때 키 이름을 변경하세요.

기능 스토리지 키는 에이전트 파이프라인의 내부 이름입니다.
이 키들은 키 이름이 서로 다르기 때문에 허용되는 동일한 에이전트에 두 버전의 기능을 모두 설치하는 경우에만 중요합니다.

### 예제 {id="examples"}

0.3 예제는 A2A 예제의
[`v0_3` 디렉터리](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/v0_3)에 있습니다.
해당 Gradle 실행 태스크에는 `V0_3` 접미사가 붙어 있습니다:

* `runExampleSimpleJokeAgentServerV0_3` 및 `runExampleSimpleJokeAgentClientV0_3`
* `runExampleAdvancedJokeAgentServerV0_3` 및 `runExampleAdvancedJokeAgentClientV0_3`

## 1.0으로 전환하기 {id="move-to-10"}

A2A 프로토콜에 호환성을 깨뜨리는 변경(breaking change)이 발생했고 SDK가 해당 프로토콜을 따르기 때문에, 1.0 SDK는 0.3 SDK와 소스 호환성이 보장되지 않습니다.
A2A 타입을 다루는 모든 부분을 검토할 계획을 세우세요.
1.0 API를 사용하여 서버와 클라이언트를 빌드하는 [시작하기](getting-started.md)부터 살펴보는 것을 권장합니다.

### 프로토콜 변경 사항 {id="protocol-changes"}

아래 목록은 SDK 사용자의 코드에 영향을 주는 변경 사항을 다룹니다.
프로토콜 전체 내용은 [A2A specification, version 1.0.1](https://a2a-protocol.org/v1.0.1/specification/)을 참조하세요.

* **메서드 이름.** JSON-RPC 메서드 이름이 작업(operation)에 따라 명명됩니다.

    | 0.3                                    | 1.0                                  |
    |----------------------------------------|--------------------------------------|
    | `message/send`                         | `SendMessage`                        |
    | `message/stream`                       | `SendStreamingMessage`               |
    | `tasks/get`                            | `GetTask`                            |
    | `tasks/cancel`                         | `CancelTask`                         |
    | `tasks/resubscribe`                    | `SubscribeToTask`                    |
    | `tasks/pushNotificationConfig/set`     | `CreateTaskPushNotificationConfig`   |
    | `tasks/pushNotificationConfig/get`     | `GetTaskPushNotificationConfig`      |
    | `tasks/pushNotificationConfig/list`    | `ListTaskPushNotificationConfigs`    |
    | `tasks/pushNotificationConfig/delete`  | `DeleteTaskPushNotificationConfig`   |
    | `agent/getAuthenticatedExtendedCard`   | `GetExtendedAgentCard`               |
    | (없음)                                 | `ListTasks`                          |

* **프로토콜 버전 헤더.** 모든 요청에는 `A2A-Version` 헤더가 포함되어야 합니다.
  이 헤더가 없는 요청은 버전 0.3 요청으로 처리됩니다.
  0.3의 `X-A2A-Extensions` 헤더는 이제 `A2A-Extensions`가 되었습니다.
* **`kind` 판별자(discriminator) 제거.** 메시지, 태스크, 파트 및 이벤트에 더 이상 `kind` 필드가 없습니다.
  `SendMessage`는 `task` 또는 `message` 멤버를 포함하는 객체를 반환하며, 모든 스트림 이벤트는 `task`, `message`, `statusUpdate`, `artifactUpdate` 중 하나의 멤버를 포함하는 객체입니다.
* **`final` 플래그 제거.** 상태 업데이트(status update)에서 더 이상 마지막 업데이트인지 여부를 표시하지 않습니다.
  클라이언트는 태스크의 상태(state)를 확인합니다. 즉, 최종 상태(terminal state)는 태스크를 종료하고, `TASK_STATE_INPUT_REQUIRED`와 같은 중단 상태(interrupted state)는 태스크를 일시 중지합니다.
* **Enum 값.** 태스크 상태와 역할은 `TASK_STATE_*` 및 `ROLE_*` 형식을 사용합니다(예: `TASK_STATE_COMPLETED`, `ROLE_USER`). 각 enum에는 `UNSPECIFIED` 값이 존재합니다.
* **기본적으로 블로킹(Blocking).** `SendMessage`는 태스크가 최종 상태나 중단 상태에 도달할 때까지 대기합니다.
  설정의 `blocking` 옵션은 반대 의미를 갖는 `returnImmediately`로 대체되었습니다.
  `blocking`이 없던 0.3 서버는 턴(turn)의 첫 번째 이벤트를 반환했습니다.
* **스트림.** 태스크 스트림의 첫 번째 이벤트는 `Task` 스냅샷이며, 메시지만 포함된 응답의 스트림에는 하나의 메시지만 포함됩니다.
  `SubscribeToTask` 또한 스냅샷으로 시작되며, 최종 상태에 있는 태스크에 대해서는 거부됩니다.
* **에이전트 카드.** `url`, `preferredTransport`, `additionalInterfaces`, `protocolVersion` 대신 `supportedInterfaces`가 사용됩니다. 각 인터페이스는 고유한 `url`, `protocolBinding`, `protocolVersion` 및 선택적 `tenant`를 가집니다.
  `security`는 `securityRequirements`로, `supportsAuthenticatedExtendedCard`는 `capabilities.extendedAgentCard`로 변경되었으며, `stateTransitionHistory`는 제거되었습니다.
  API 키 스키마에는 `in` 대신 `location`이 사용됩니다.
* **파트.** 파일 파트는 `raw`(바이트) 또는 `url` 중 하나이며, 모든 파트는 `filename`과 `mediaType`을 가질 수 있습니다.
* **테넌트(Tenants).** 요청에는 클라이언트가 카드의 에이전트 인터페이스에서 가져오는 선택적 `tenant`가 포함됩니다.
* **푸시 알림.** 푸시 알림 설정은 `url`, `token`, `authentication`을 가진 플랫한(flat) 객체이며, 웹훅은 스트림과 동일한 스트림 응답 객체를 수신합니다.
* **에러.** 에러 코드는 대부분 동일합니다.
  `-32007` 코드는 이제 "extended agent card not configured"를 의미하며, `-32008`(extension support required)과 `-32009`(version not supported) 코드가 새로 추가되었습니다.
  프로토콜 에러는 상세 정보(details)에 `ErrorInfo` 항목을 포함합니다.
  [에러](errors.md)를 참조하세요.

### API 매핑 {id="api-mapping"}

아래 표는 Koog의 0.3 API를 1.0 API에 매핑한 것입니다.
0.3 API의 클래스 이름은 `ai.koog.a2a.v0_3` 패키지에 있습니다.

#### 클라이언트 {id="client"}

| 0.3                                                                          | 1.0                                                                                                           |
|------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------|
| `A2AClient(transport, agentCardResolver)` 호출 후 `connect()`                 | `A2AClient(card, transport)`. 카드를 먼저 조회(resolve)해야 하며, `connect()`는 없습니다.                       |
| `cachedAgentCard()`, `getAgentCard()`                                        | `client.card`는 클라이언트가 바인딩된 카드입니다. 새 카드는 `AgentCardResolver`를 통해 조회하세요.               |
| `HttpJSONRPCClientTransport(url = ...)`                                      | `HttpJsonRpcClientTransport(agentInterface)`. 인터페이스는 `card.supportedInterfaces`에서 선택합니다.         |
| `UrlAgentCardResolver(baseUrl, path, httpClient)`                            | `UrlAgentCardResolver(baseUrl, path, baseHttpClient)`. `AutoCloseable`을 구현합니다.                         |
| `Request(data = params)` 및 `Response<T>` 래퍼                               | 없음. 요청 객체를 전달하고 결과 객체를 직접 받습니다.                                                         |
| `MessageSendParams`, `MessageSendConfiguration`                              | `SendMessageRequest`, `SendMessageConfiguration`                                                              |
| `TaskQueryParams(id)`, `TaskIdParams(id)`                                    | `GetTaskRequest(id)`, `CancelTaskRequest(id)`, `SubscribeToTaskRequest(id)`                                   |
| `sendMessage`가 `Response<CommunicationEvent>` (`Message` 또는 `Task`)를 반환 | `sendMessage`가 `ResponseEvent` (`Message` 또는 `Task`)를 반환합니다.                                          |
| `sendMessageStreaming`이 `Flow<Response<Event>>`를 반환                      | `sendMessageStreaming`이 `Flow<Event>`를 반환합니다.                                                           |
| `resubscribeTask`                                                            | `subscribeToTask`                                                                                             |
| 캐시된 카드를 교체하는 `getAuthenticatedExtendedAgentCard`                    | 확장 카드를 반환하며 `card`를 변경하지 않는 `getExtendedAgentCard`                                             |
| `setTaskPushNotificationConfig`, `listTaskPushNotificationConfig`            | `createTaskPushNotificationConfig`, `listTaskPushNotificationConfigs`                                         |
| (없음)                                                                       | `listTasks`                                                                                                   |
| `A2AClient`가 closeable하지 않음                                              | `A2AClient`는 `AutoCloseable`이며 전송 계층(transport)을 소유합니다. `close()`를 호출하면 전송 계층도 닫힙니다. |
| `Role.User`, `Role.Agent`                                                    | `Role.ROLE_USER`, `Role.ROLE_AGENT`                                                                           |
| `TaskState.Working`, `Completed`, `InputRequired`, ...                       | `TaskState.TASK_STATE_WORKING`, `TASK_STATE_COMPLETED`, `TASK_STATE_INPUT_REQUIRED`, ...                      |
| `TaskStatusUpdateEvent.final`, `event.kind`                                  | `event.status.state.terminal`. `kind`는 없으며, 타입으로 이벤트를 일치시킵니다.                               |
| `FilePart(FileWithBytes)`, `FilePart(FileWithUri)`                           | `FileBytesPart`, `FileUrlPart`. `filename`과 `mediaType`은 모든 파트에 존재합니다.                           |
| 설정의 `blocking = true`                                                     | 기본값입니다. 기존의 기본 동작을 원하면 `returnImmediately = true`로 설정하세요.                             |

1.0 클라이언트에 대한 자세한 내용은 [A2A 클라이언트](client/index.md) 및 [호출 및 스트리밍](client/calls.md)을 참조하세요.

아래 예제는 0.3 클라이언트가 `Request`, `response.data`, `event.final`을 사용했던 방식을 1.0 방식으로 메시지를 전송하고 스트림을 읽도록 변경한 코드입니다:

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.client.UrlAgentCardResolver
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TaskStatusUpdateEvent
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport
import ai.koog.a2a.validation.hasMajorVersion
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
@OptIn(ExperimentalUuidApi::class)
suspend fun askAgent(baseUrl: String, text: String) {
    // 0.3: val client = A2AClient(HttpJSONRPCClientTransport(url), UrlAgentCardResolver(baseUrl)); client.connect()
    val card = UrlAgentCardResolver(baseUrl).use { it.resolve() }
    // URL은 카드에서 가져옵니다: 프로토콜 버전 1.x인 첫 번째 JSON-RPC 인터페이스 선택
    val agentInterface = card.supportedInterfaces.first {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    }
    val transport = HttpJsonRpcClientTransport(agentInterface)

    A2AClient(card, transport).use { client ->
        // 0.3: Request(data = MessageSendParams(Message(role = Role.User, ...)))
        val request = SendMessageRequest(
            message = Message(
                messageId = Uuid.random().toString(),
                role = Role.ROLE_USER,
                parts = listOf(TextPart(text)),
            )
        )

        // 0.3: response.data
        when (val response = client.sendMessage(request)) {
            is Message -> println("Message: ${response.parts}")
            is Task -> println("Task ${response.status.state}")
        }

        // 0.3: 마지막 업데이트를 찾기 위한 event.final이 포함된 Flow<Response<Event>>
        client.sendMessageStreaming(request).collect { event ->
            when (event) {
                is Message -> println("Message: ${event.parts}")
                is TaskStatusUpdateEvent -> if (event.status.state.terminal) println("The task is finished")
                else -> Unit
            }
        }
    }
}
```
<!--- KNIT example-agent-to-agent-migration-01.kt -->

#### 서버 {id="server"}

| 0.3                                                                                  | 1.0                                                                                                                           |
|--------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------|
| `AgentExecutor.execute(RequestContext<MessageSendParams>, SessionEventProcessor)`    | `AgentExecutor.execute(RequestContext<SendMessageRequest>, TurnEventProcessor)`                                               |
| `ai.koog.a2a.v0_3.server.session` 패키지                                            | `ai.koog.a2a.server.turn` 패키지                                                                                             |
| `AgentExecutor.cancel(RequestContext<TaskIdParams>, ...)`                            | `AgentExecutor.cancel(RequestContext<CancelTaskRequest>, ...)`                                                                |
| `SessionEventProcessor.sendMessage`, `sendTaskEvent`, `close`                        | `TurnEventProcessor.sendMessage`, `sendTaskEvent` 및 도우미 함수 `sendTask`, `sendStatusUpdate`, `sendArtifact`, `agentMessage`. `close`는 없습니다. |
| `final = true`를 포함한 마지막 상태 업데이트                                         | `sendStatusUpdate`로 최종 또는 중단 상태를 전송하고 `execute`에서 반환(return)합니다. 턴은 `execute`가 반환될 때 종료됩니다. |
| `taskId = context.taskId`를 포함한 응답 메시지                                       | 메시지 응답은 태스크의 일부가 아닙니다: `taskId = null` (예: `agentMessage(parts, taskId = null)`).                          |
| `context.messageStorage` (`ContextMessageStorage`), `context.taskStorage`            | 제거되었습니다. `A2AServer`에는 `messageStorage` 파라미터가 없습니다. `context.task`, `context.referencedTasks`, 그리고 선택적인 `MessageStorage` 도우미를 사용하세요. [대화 메모리](server/agent-executor.md#conversation-memory)를 참조하세요. |
| `A2AServer(agentExecutor, agentCard, ..., messageStorage, ...)`                      | 새로운 파라미터인 `pushDelivery`, `streamDelivery`, `loadReferencedTasks`가 포함된 `A2AServer(agentExecutor, agentCard, ...)`. [A2A 서버](server/index.md#server-parameters)를 참조하세요. |
| `TaskStorage`, `PushNotificationConfigStorage` 구현체                                | 인터페이스가 변경되었습니다. 커스텀 스토리지를 다시 작성해야 합니다. [스토리지 및 테넌트](server/storage.md)를 참조하세요.   |
| `AgentCard(protocolVersion, url, preferredTransport, additionalInterfaces, security, supportsAuthenticatedExtendedCard, ...)` | `AgentCard(supportedInterfaces = listOf(AgentInterface(url, protocolBinding, protocolVersion)), securityRequirements, ...)` 및 `capabilities.extendedAgentCard`. [에이전트 카드](server/index.md#agent-card)를 참조하세요. |
| `HttpJSONRPCServerTransport(server).start(engineFactory, port, path, wait, agentCard, agentCardPath)`, `stop()` | 독립형(standalone) 서버가 제거되었습니다. Ktor 애플리케이션에 `a2aJsonRpcTransportRoute` 및 `a2aAgentCardRoute` 라우트를 마운트하세요. [HTTP 전송 계층](server/transport.md)을 참조하세요. |
| `transport.transportRoutes(route, path)`                                             | `route.a2aJsonRpcTransportRoute(path, transport, heartbeatPeriod, customizeCallContext)`                                      |
| `A2AConsts.AGENT_CARD_WELL_KNOWN_PATH`                                               | `A2APaths.AGENT_CARD_WELL_KNOWN_PATH`                                                                                         |
| `JSONRPCServerTransport`                                                             | 지원되지 않는 `A2A-Version` 값을 거부하는 `JsonRpcServerTransport`                                                           |
| `JSONRPCJson`                                                                        | 네트워크 상의 A2A 모델을 위한 `Json` 설정인 `A2AJson`                                                                        |
| `ai.koog.a2a.transport.jsonrpc.A2AMethod`                                            | `ai.koog.a2a.transport.A2AMethod`                                                                                             |
| 인증, 확장 및 종료(shutdown): 전용 API 없음                                         | [보안](server/security.md), [HTTP 전송 계층](server/transport.md#extensions), [종료](server/shutdown.md)를 참조하세요.      |

1.0 서버에 대한 자세한 내용은 [A2A 서버](server/index.md) 및 [에이전트 Executor](server/agent-executor.md)를 참조하세요.

아래 예제는 1.0 방식으로 턴을 종료하는 executor와 `transport.start(...)`를 대체하는 Ktor 애플리케이션을 보여줍니다:

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

-->
```kotlin
class MigratedAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 0.3: sendTaskEvent(TaskStatusUpdateEvent(..., state = Working, final = false))
        eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)

        // 0.3: sendTaskEvent(TaskStatusUpdateEvent(..., state = Completed, final = true))
        eventProcessor.sendStatusUpdate(
            TaskState.TASK_STATE_COMPLETED,
            eventProcessor.agentMessage(listOf(TextPart("Done"))),
        )
    }
}

// 0.3: HttpJSONRPCServerTransport(server).start(CIO, port = 9999, path = "/a2a", wait = true, agentCard = agentCard)
fun startServer(agentCard: AgentCard) {
    val transport = JsonRpcServerTransport(A2AServer(MigratedAgentExecutor(), agentCard))

    embeddedServer(CIO, port = 9999) {
        install(SSE) // 스트리밍에 필요

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-migration-02.kt -->

#### Koog 에이전트 기능(feature) {id="koog-agent-features"}

두 기능은 기존의 이름, `Config`, 그리고 `a2aAgentServer()`, `withA2AAgentServer`, `a2aAgentClient()`, `withA2AAgentClient`, `a2aClientOrThrow` 접근자(accessor)를 그대로 유지합니다.
기능 노드(feature node)들은 제거되었습니다.

| 0.3                                                                                | 1.0                                                                                                                       |
|------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------|
| `A2AAgentServer(context: RequestContext<MessageSendParams>, eventProcessor: SessionEventProcessor)` | `A2AAgentServer(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor)`              |
| `nodeA2ARespondMessage`, `nodeA2ARespondTaskEvent`                                 | 제거되었습니다. `withA2AAgentServer` 내부에서 `eventProcessor.sendMessage`, `sendStatusUpdate`, `sendArtifact`를 호출하는 노드를 작성하세요. |
| `nodeA2AMessageStorageSave`, `nodeA2AMessageStorageLoad`, `nodeA2AMessageStorageReplace` | `context.messageStorage`와 함께 제거되었습니다. executor에서 `ContextMessageStorage`를 바인딩하고 노드에서 사용하세요.   |
| `nodeA2ATaskGet`, `nodeA2ATaskGetAll`, `A2ATaskGetParams`, `A2ATaskGetAllParams`   | 제거되었습니다. `withA2AAgentServer`를 통해 `context.task` 및 `context.referencedTasks`를 읽으세요.                       |
| `A2AAgentClient(a2aClients: Map<String, A2AClient>)`                               | 동일하며, 1.0의 `A2AClient`를 사용합니다.                                                                                 |
| 13개의 `nodeA2AClient*` 노드, `A2AClientRequest`, `A2AClientAgentInfo`            | 제거되었습니다. `withA2AAgentClient` 내부에서 `a2aClientOrThrow(agentId)`를 호출하는 노드를 작성하세요.                   |
| `toKoogMessage`, `toA2AMessage`, `toKoogPart`, `toA2APart`                         | 이름은 동일합니다. 1.0 파트 매핑에 대해서는 [메시지 변환](a2a-koog-integration.md#convert-messages)을 참조하세요.        |
| `a2a_0_3_metadata` 아래의 `MessageA2AMetadata`                                      | 새로운 선택적 `parts`가 포함된 `a2a_metadata` 아래의 `MessageA2AMetadata`. [메타데이터 키](#message-metadata-key-and-feature-storage-keys)를 참조하세요. |

기능 자체는 의도적으로 얇게(thin) 설계되었으므로, 노드는 몇 줄의 코드로 작성할 수 있습니다.
제거된 노드를 대체하는 노드 팩토리에 대해서는 [자체 노드 작성하기](a2a-koog-integration.md#write-your-own-nodes)를 참조하세요.

### 와이어 호환성(Wire compatibility) {id="wire-compatibility"}

0.3과 1.0 SDK는 상호 통신할 수 없습니다:

* 1.0 서버는 0.3 클라이언트의 요청에 대해 "version not supported" 에러(`-32009`)로 응답합니다.
  0.3 클라이언트는 `A2A-Version` 헤더를 전송하지 않는데, 사양에서는 이를 버전 `0.3`으로 취급하며, 서버는 메서드 이름을 확인하기 전에 버전을 검사하므로 `message/send`와 같은 0.3 메서드 이름도 이 에러를 받게 됩니다. 서버가 허용하지 않는 버전의 요청 또한 마찬가지로 처리됩니다.
* 0.3 클라이언트는 1.0 서버의 카드를 읽을 수 없습니다. 1.0 카드에는 `url`이 없기 때문입니다.
* 1.0 클라이언트는 0.3 서버의 카드를 사용할 수 없습니다. 0.3 카드에는 `supportedInterfaces`가 없기 때문입니다.
  또한 1.0 클라이언트는 0.3 서버가 알지 못하는 `SendMessage`를 호출합니다.

`JsonRpcServerTransport`의 `supportedVersions`에 `0.3`을 추가해도 이는 해결되지 않습니다. 버전 헤더가 없는 요청이 버전 검사만 통과하도록 할 뿐입니다.

다운타임 없이 마이그레이션하려면 아래 설명된 대로 두 버전을 나란히 실행하고 클라이언트를 하나씩 이전하세요.

## 전환 기간 동안 두 버전 모두 실행하기 {id="run-both-versions-during-a-transition"}

두 SDK는 서로 다른 아티팩트와 패키지를 사용하므로 하나의 클래스패스에 함께 둘 수 있습니다.
0.3 서버와 1.0 서버는 하나의 Ktor 애플리케이션 내에서 서로 다른 경로로 실행될 수도 있습니다.
이는 애플리케이션 내에 `ContentNegotiation` 플러그인이 있는 경우와 없는 경우 모두, 각 버전의 클라이언트로 스트리밍을 포함해 각각 호출하여 하나의 애플리케이션에서 두 서버를 함께 실행하는 방식으로 검증되었습니다.

다음을 유의하세요:

* **의존성.** `a2a-server`와 `a2a-v0_3-server`와 같이 두 버전의 아티팩트를 모두 추가합니다.
  0.3 클래스는 `ai.koog.a2a.v0_3`에서 import하고, [deprecation 경고](#deprecation-warnings)를 억제합니다.
* **경로.** 1.0의 경우 `/a2a`, 0.3의 경우 `/v0_3/agent`와 같이 각 전송 계층을 고유한 경로에 마운트합니다.
  각 카드는 자체 전송 계층의 경로를 가리킵니다. 0.3 카드는 `url`, 1.0 카드는 `supportedInterfaces`에 해당합니다.
* **에이전트 카드.** well-known 경로인 `/.well-known/agent-card.json`에는 하나의 카드만 제공할 수 있습니다.
  1.0 클라이언트가 기본적으로 이 경로를 찾으므로 여기에 1.0 카드를 제공하고, 0.3 카드는 다른 경로에서 제공하세요.
  그런 다음 0.3 클라이언트는 해당 경로를 `UrlAgentCardResolver(baseUrl, path)`에 전달해야 합니다.
  well-known 경로에서 1.0 카드를 가져온 0.3 클라이언트는 이를 읽지 못하고 실패합니다.
* **`SSE` 플러그인.** 두 전송 계층 모두 이 플러그인이 필요합니다. 애플리케이션 레벨에서 한 번만 설치(install)하세요.
* **`ContentNegotiation` 플러그인.** 1.0 라우트는 이를 설치하지 않으며, 0.3의 `transportRoutes`는 자체 라우트를 위해 이를 설치합니다.
  애플리케이션에서 `ContentNegotiation`을 직접 설치하는 경우 `routing { }` 블록 내에 설치하세요.
  0.3 라우트 옆의 애플리케이션 레벨에 설치하면 시작 시 `DuplicatePluginException`이 발생하며 실패합니다.
* **0.3 카드 라우트.** `transportRoutes`는 카드를 제공하지 않습니다. `get(...)` 등을 사용하여 직접 제공하세요.

아래 예제는 지원 중단된 0.3 API를 사용하므로 문서 빌드 시 deprecation 경고가 억제된 상태로 컴파일됩니다. 자체 코드에서는 [Deprecation 경고](#deprecation-warnings)에 설명된 대로 경고를 억제하세요.
이 코드는 `transport10`, `agentCard10`, `transport03`, `agentCard03`이 [A2A 서버](server/index.md) 및 [0.3 문서](v0_3/a2a-server.md)에 설명된 대로 생성되었다고 가정합니다.

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCard as AgentCard10
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import ai.koog.a2a.v0_3.model.AgentCard
import ai.koog.a2a.v0_3.transport.jsonrpc.model.JSONRPCJson
import ai.koog.a2a.v0_3.transport.server.jsonrpc.http.HttpJSONRPCServerTransport
import io.ktor.http.ContentType
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.response.respondText
import io.ktor.server.routing.get
import io.ktor.server.routing.route
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

val transport10: JsonRpcServerTransport get() = TODO()
val agentCard10: AgentCard10 get() = TODO()
val transport03: HttpJSONRPCServerTransport get() = TODO()
val agentCard03: AgentCard get() = TODO()

fun main() {
-->
<!--- SUFFIX
}
-->
```kotlin
embeddedServer(CIO, port = 8080) {
    install(SSE)

    routing {
        // 1.0: 엔드포인트 및 well-known 경로의 카드
        a2aJsonRpcTransportRoute("/a2a", transport10)
        a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard10)

        // 0.3: 엔드포인트 및 다른 경로의 카드
        route("/v0_3") {
            transport03.transportRoutes(this, "/agent") // HttpJSONRPCServerTransport
            get("/agent-card.json") {
                call.respondText(
                    JSONRPCJson.encodeToString(AgentCard.serializer(), agentCard03),
                    ContentType.Application.Json,
                )
            }
        }
    }
}.start(wait = true)
```
<!--- KNIT example-agent-to-agent-legacy-migration-01.kt -->

이제 0.3 클라이언트는 `UrlAgentCardResolver(baseUrl = "http://localhost:8080", path = "/v0_3/agent-card.json")`으로 카드를 읽고, 1.0 클라이언트는 `UrlAgentCardResolver(baseUrl = "http://localhost:8080")`으로 카드를 읽습니다.

마지막 0.3 클라이언트가 1.0으로 전환되면 0.3 라우트와 아티팩트를 제거하세요.