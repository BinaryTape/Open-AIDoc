---
title: "세션 개념"
---

# 세션 개념 {#_title}

대화가 저장되고 읽히는 방식을 설명하는 네 가지 핵심 개념이 있습니다. 바로 세션(session), 세션의 이벤트(event), 이벤트가 형성하는 턴(turn), 그리고 모델이 바라보는 로그의 뷰(view)입니다.

![The core session types](/spring-ai/session/session-core-classes.svg)

## 세션 (Session) {#session-concepts-session}

`Session`은 하나의 연속된 대화에 대한 고유 식별자(identity)입니다.
메타데이터만 보유하는 불변(immutable) 값 객체이며, 이벤트는 별도로 저장되고 필요에 따라 읽어옵니다.

| 필드 | 설명 |
| --- | --- |
| `id` | 세션 식별자입니다. 요청에 포함된 값이거나 임의의 UUID입니다. |
| `createdAt` | 세션이 생성된 시각입니다. |
| `expiresAt` | 세션 만료 시각입니다. 서비스가 생성한 세션에는 항상 만료 시각이 존재합니다. 요청의 `timeToLive`이거나 서비스 기본값인 60일입니다. 직접 생성한 `Session`은 빌더에서 별도로 설정하지 않는 한 만료 시각이 없으므로 절대 만료되지 않습니다. |
| `metadata` | 임의의 메타데이터입니다. 소유자, 에이전트 속성, 태그 및 애플리케이션에서 추가한 모든 정보가 포함됩니다. |

세션에는 별도의 소유자(owner) 필드가 없습니다.
세션이 누구에게 속해 있는지는 Spring Session의 프린시펄 이름(principal-name) 인덱스 형태를 따르는 메타데이터 속성입니다. 모든 저장소는 `SessionAttributes.PRINCIPAL_NAME`을 인덱싱하므로, `findByMetadata(SessionAttributes.PRINCIPAL_NAME, "alice")`를 호출하여 특정 사용자의 세션 목록을 조회할 수 있습니다.
`SessionAttributes.AGENT_NAME`, `AGENT_VERSION`, `AGENT_MODEL`은 목록 표시 및 UI를 위해 세션이 실행하는 에이전트에 라벨을 지정하며, `SessionAttributes.agentName(session)`을 통해 이를 다시 읽어올 수 있습니다.

```java
Session session = sessionService.create(CreateSessionRequest.builder()
    .id("session-abc")                       // 선택 사항: 지정하지 않으면 임의의 UUID
    .timeToLive(Duration.ofDays(7))          // 선택 사항: 지정하지 않으면 서비스 기본값
    .metadata(SessionAttributes.PRINCIPAL_NAME, "alice")
    .metadata(SessionAttributes.AGENT_NAME, "support")
    .build());
```

이미 사용 중인 ID로 `create`를 호출하면 `SessionAlreadyExistsException`이 발생하며, 기존 세션은 변경되지 않고 그대로 유지됩니다. 두 호출자가 동시에 동일한 ID를 생성하려고 하면 하나는 세션을 얻고 다른 하나는 예외를 받으므로, 두 번째 호출자는 첫 번째 호출자가 생성한 세션을 읽을 수 있습니다.

## 세션 이벤트 (SessionEvent) {#session-concepts-event}

`SessionEvent`는 `EventType`을 갖는 불변 값 객체입니다.
`MESSAGE` 이벤트는 Spring AI의 `Message`를 감싸며, 메시지에서 의도적으로 생략된 식별자, 소유권, 순서, 프레임워크 플래그만을 추가합니다.
그 외의 모든 이벤트 타입은 동일한 로그에 런타임 상태를 기록하며, 메시지 대신 `payload` 맵에 데이터를 담습니다.

| 필드 | 설명 |
| --- | --- |
| `id` | 이벤트 식별자이며, 기본값은 임의의 UUID입니다. 이벤트 ID는 세션 간에 고유합니다. |
| `sessionId` | 이벤트가 속한 세션입니다. |
| `timestamp` | 이벤트가 기록된 시각이며, 기본값은 `Instant.now()`입니다. |
| `type` | 이벤트가 기록하는 내용입니다. 대화 메시지의 경우 기본값인 `MESSAGE`입니다. |
| `message` | `MESSAGE` 이벤트의 Spring AI 메시지입니다. 메시지가 없는 이벤트에서 `getMessage()`를 호출하면 예외가 발생하므로 먼저 `hasMessage()`로 확인해야 합니다. |
| `payload` | 메시지가 아닌 이벤트의 JSON 직렬화 가능한 데이터입니다. 메시지 이벤트의 경우 비어 있습니다. |
| `metadata` | `METADATA_SYNTHETIC`, `METADATA_COMPACTION_SOURCE`, `METADATA_COMPACTION_ID`와 같은 프레임워크 플래그 및 애플리케이션에서 추가한 모든 정보입니다. |

이벤트는 한 번 추가(append)되면 절대 변경되지 않습니다.
압축(Compaction)이 수행되더라도 이벤트를 표시(flag)하거나 이동하지 않습니다. 대신 그 이후의 뷰를 정의하는 `COMPACTION` 이벤트를 추가합니다([활성 뷰](#session-concepts-view) 참조).

```java
// 현재 시각으로 타임스탬프가 지정된 메시지 이벤트
SessionEvent event = SessionEvent.builder()
    .sessionId(sessionId)
    .message(new UserMessage("Hello"))
    .build();

// 메타데이터와 결정론적 타임스탬프를 포함하는 이벤트
SessionEvent custom = SessionEvent.builder()
    .sessionId(sessionId)
    .timestamp(Instant.parse("2026-06-01T12:00:00Z"))
    .message(new AssistantMessage("Response"))
    .metadata("model", "gpt-5.4-mini")
    .build();

// 애플리케이션 자체 이벤트: 메시지 대신 페이로드를 가짐
SessionEvent progress = SessionEvent.builder()
    .sessionId(sessionId)
    .type(EventType.of("MY_APP.PROGRESS"))
    .payload("step", "research")
    .build();
```

### 이벤트 타입 {#_event_types}

`EventType`은 열려 있는 구조이며, 타입은 곧 해당 이름입니다.
잘 알려진 타입으로는 대화 메시지인 `MESSAGE`와, 페이로드가 `CompactionBoundary`인 압축 경계 `COMPACTION`이 있습니다.
애플리케이션은 `EventType.of("MY_APP.PROGRESS")`와 같이 자체 타입을 정의할 수 있습니다. 대문자, 숫자, 밑줄, 마침표를 사용할 수 있으며 최대 64자까지 가능합니다.
모든 저장소는 이름을 보존하며 타입별 필터는 어떤 저장소에서든 동작합니다. 프롬프트 조합 및 압축에는 `MESSAGE` 이벤트만 참여합니다.

`EventType.canCarryMessage()`는 해당 타입의 이벤트가 메시지를 담을 수 있는지 여부를 나타냅니다.
`SessionService.getMessages()` 및 `getActiveMessages()`는 메시지를 담지 않는 이벤트를 건너뜁니다.

### 메시지 타입 {#_message_types}

| 메시지 | 인공 생성 여부(Synthetic) | 의미 | 압축(Compaction) |
| --- | --- | --- | --- |
| `UserMessage` | 아니오 | 실제 사용자 입력이며, 턴(turn)을 시작합니다. | 해당 턴과 함께 커버됩니다. |
| `AssistantMessage` | 아니오 | 도구 호출 유무와 무관한 에이전트의 응답입니다. | 해당 턴과 함께 커버되며, 도구 결과와 절대 분리되지 않습니다. |
| `ToolResponseMessage` | 아니오 | 도구의 출력 결과입니다. | 해당 턴과 함께 커버됩니다. |
| `SystemMessage` | 아니오 | 저장된 시스템 프롬프트입니다. 대화가 아닌 설정에 해당하며 저장은 선택 사항(opt-in)입니다. | 최신 항목이 뷰의 가장 앞쪽에 고정(pinned)되고 이전 항목들은 커버됩니다. 절대 요약되지 않습니다. [시스템 메시지](./system-messages.md)를 참조하세요. |
| `UserMessage` | 예 | 요약 턴을 여는 섀도우 프롬프트(shadow prompt)입니다. | 일반 윈도우에 의해 고정(pinned)되며, 다음 요약에 의해 교체 및 커버됩니다. |
| `AssistantMessage` | 예 | 요약 턴을 닫는 요약 내용입니다. | 위와 동일하며, 해당 텍스트는 이전 요약으로서 다음 요약에 제공됩니다. |

`SessionEvent.isSynthetic()`은 압축 작업에 의해 작성된 이벤트에 대해 `true`를 반환합니다. `EventFilter.excludeSynthetic(true)`를 사용하면 조회 시 이러한 이벤트를 숨길 수 있습니다.

## 턴 (Turn) {#session-concepts-turn}

턴은 대화의 원자적 단위입니다. 사용자 메시지 하나와 다음 사용자 메시지 전까지의 모든 것(어시스턴트 응답, 도구 호출, 도구 결과)을 포함합니다.
이는 [챗 메모리(chat memory)](../chat-memory.md)가 축출(evict)하는 단위이기도 하며, 도구 라운드를 포함한 하나의 `ChatClient` 호출이 구성하는 단위이기도 합니다. 턴 내에서의 모델 호출 하나는 라운드(round)가 됩니다.

```text
Turn 1: [USER "What is Spring AI?"]  [ASSISTANT "Spring AI is..."]
Turn 2: [USER "Can it use tools?"]   [ASSISTANT (tool call)]  [TOOL result]  [ASSISTANT "Yes, ..."]
Turn 3: [USER "Show me an example"]  [ASSISTANT "Here is..."]
```

메시지 수가 아닌 턴 단위로 작업하면 도구 호출과 그 결과가 압축으로 인해 분리되거나, 질문을 남겨둔 채 그에 대한 응답만 커버되는 현상을 방지할 수 있습니다.
조회(read)도 동일한 규칙을 따릅니다. `lastN` 윈도우는 해당 윈도우가 위치한 턴의 시작 지점까지 확장되므로(`SessionEvent.isTurnStart()`가 사용자 메시지를 표시함), 윈도우로 생성된 프롬프트는 결코 턴 중간에서 시작되지 않습니다.
`CompactionRequest.currentTurnCount()`는 인공 생성(synthetic)이 아닌 사용자 메시지만 카운트하므로, 요약 턴의 섀도우 프롬프트로 인해 `TurnCountTrigger`가 감지하는 카운트가 부풀려지지 않습니다.

## 활성 뷰 (The active view) {#session-concepts-view}

로그는 추가 전용(append-only)입니다. 이벤트는 한 번 추가되면 수정되거나 이동되거나 플래그가 지정되지 않습니다.
시간이 지남에 따라 변하는 것은 모델로 전송되는 로그의 일부인 **뷰(view)**입니다.
압축이 실행되면 뷰가 시작되는 이벤트를 ID로 지정하는 `COMPACTION` 경계 이벤트가 추가됩니다. 여기에는 고정된 이벤트(가장 최근에 저장된 시스템 메시지 및 일반 윈도우의 경우 이전 요약), 커버된 내용을 대신하는 요약 이벤트, 그리고 보존된 최근 이벤트가 포함됩니다.
경계 이벤트 이후에 추가된 모든 것도 뷰에 포함되며, 경계 이벤트 이전의 다른 모든 것은 **커버(covered)**됩니다.

![The lifecycle of an event](/spring-ai/session/session-event-lifecycle.svg)

- **뷰에 포함됨(In the view):** 컨텍스트 윈도우의 일부입니다.
- **커버됨(Covered):** 가장 최신의 경계 이벤트가 이를 지정하지 않은 상태입니다. 오래된 턴, 더 새로운 시스템 메시지로 대체된 저장된 시스템 메시지, 또는 새로운 요약으로 대체된 이전 요약 등이 해당합니다.
  이후의 경계 이벤트는 자신이 압축한 뷰의 이벤트만을 지정하므로, 한 번 커버된 이벤트는 계속 커버된 상태로 유지됩니다.
  하지만 로그에는 계속 남아 있으므로 `EventFilter.all()`을 통해 여전히 읽을 수 있습니다.
- **삭제됨(Gone):** `delete` 또는 `deleteExpiredSessions`를 통해 전체 세션이 삭제될 때만 제거됩니다.
  압축 작업은 절대 이벤트를 삭제하지 않습니다.

뷰는 일종의 프로젝션(projection)입니다.
`EventFilter.active()`를 통한 조회는 최신 경계가 지정한 이벤트를 해당 순서대로 반환하고, 그 뒤에 경계 이후 추가된 모든 이벤트를 덧붙여 반환합니다. `CompactionBoundary.project(log)`가 이에 대한 참조 구현체입니다.
뷰는 곧 대화 자체를 의미합니다. 경계는 메시지 이벤트를 지정하므로 경계 이전에 기록된 다른 타입의 이벤트는 뷰에 포함되지 않지만, 경계 이후에 기록된 이벤트는 뷰에 포함됩니다.
런타임 상태는 뷰 없이 `eventTypes`를 사용하여 로그에서 직접 읽으십시오.

## SessionService {#session-concepts-service}

`SessionService`는 애플리케이션과 어드바이저(advisors)가 사용하는 API이며, `DefaultSessionService`가 `SessionRepository`를 기반으로 이를 구현합니다.
세션의 생성부터 정리까지의 라이프사이클은 연동 모듈, 자체 루프 또는 `ChatClient` 어드바이저에 의해 제어됩니다:

![A session from creation to cleanup](/spring-ai/session/session-lifecycle-sequence.svg)

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .defaultTimeToLive(Duration.ofDays(30))    // 기본값 60일
    .allowSystemMessages(false)                // 기본값; '시스템 메시지' 참조
    .build();

// 1. 생성
Session session = sessionService.create(CreateSessionRequest.builder().build());

// 2. 이벤트 추가; 축약 메서드는 Message를 SessionEvent로 감쌉니다.
sessionService.appendMessage(session.id(), new UserMessage("What is Spring AI?"));
sessionService.appendMessage(session.id(), new AssistantMessage("Spring AI is..."));

// 3. 프롬프트용 메시지 형태의 활성 뷰
List<Message> history = sessionService.getActiveMessages(session.id());

// 4. 이벤트 형태의 전체 로그
List<SessionEvent> log = sessionService.getEvents(session.id(), EventFilter.all());

// 5. 트리거가 발생할 때 압축 수행
sessionService.compact(session.id(), new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

// 6. 단일 세션 삭제 또는 스케줄러를 통한 만료 세션 일괄 삭제
sessionService.delete(session.id());
int removed = sessionService.deleteExpiredSessions(Instant.now());
```

| 메서드 | 설명 |
| --- | --- |
| `create(CreateSessionRequest)` | 요청의 ID, 유효 기간(TTL), 메타데이터를 사용하여 세션을 생성합니다. 이미 사용 중인 ID인 경우 `SessionAlreadyExistsException`을 던집니다. |
| `findOrCreate(CreateSessionRequest)` | 요청의 ID에 해당하는 세션을 조회하며, 세션이 없으면 요청을 기반으로 생성합니다. 동시 첫 사용 환경에서도 안전하며 저장된 세션이 우선권을 갖습니다. |
| `findById(id)` | 세션을 반환하거나 없으면 `null`을 반환합니다. |
| `findByMetadata(name, value)` | 메타데이터의 인덱싱된 키에 해당 값을 가진 세션들을 오래된 순서대로 반환합니다. |
| `appendEvent(event)`, `appendMessage(id, message)` | 로그에 이벤트를 추가합니다. `allowSystemMessages(true)`가 설정되어 있지 않으면 `SystemMessage`는 거부됩니다. |
| `appendEvents(id, events, expectedVersion)`, `getEventVersion(id)` | 로그의 버전이 읽었을 때의 버전과 일치하는 경우에만 여러 이벤트를 한 번에 추가합니다. 버전이 달라졌다면 `false`를 반환합니다. 버전은 새 이벤트가 추가될 때마다, 그리고 일괄 추가가 성공할 때마다 1씩 증가합니다. [낙관적 동시성 제어](#optimistic-concurrency)를 참조하세요. |
| `getEvents(id, filter)`, `getEvents(id)` | [필터](./event-filter.md)에 의해 선택된 이벤트를 로그 순서대로 반환합니다. 필터가 없으면 전체 로그를 반환합니다. |
| `getMessages(id)`, `getActiveMessages(id)` | 전체 로그 또는 활성 뷰의 메시지 목록을 반환합니다. |
| `searchEvents(id, query)` | 전체 로그에서 키워드 검색으로 찾은 메시지 이벤트를 페이지 단위로 반환합니다. [회상(Recall)](./recall.md)을 참조하세요. |
| `compact(id, trigger, strategy)` | 활성 뷰를 대상으로 트리거를 평가하고, 트리거가 발동되면 전략을 실행하여 결과를 기록합니다. [압축](./compaction.md)을 참조하세요. |
| `delete(id)` | 세션과 해당 이벤트를 삭제합니다. 툼스톤(tombstone)은 남기지 않습니다. |
| `deleteExpiredSessions(before)` | 지정된 시점 이전에 만료된 모든 세션과 이벤트를 삭제하고 삭제된 개수를 반환합니다. 세션은 자동으로 정리되지 않으므로 스케줄러에서 이 메서드를 호출해야 합니다. |

### 멱등성을 보장하는 추가 (Idempotent appends) {#_idempotent_appends}

이미 커밋된 ID에 대해 `appendEvent`를 재시도하는 것은 에러나 중복 저장이 아닌 무작업(no-op)으로 처리되며, 로그 버전을 증가시키지 않습니다.
`InMemorySessionRepository`는 해당 세션의 이벤트에서 ID가 있는지 확인하고, `JdbcSessionRepository`는 삽입 전에 ID를 조회합니다.
JDBC 저장소에서는 이벤트 ID가 전체 이벤트 테이블의 기본 키(PK)이므로 다른 세션에 속한 ID를 재사용하면 재전송으로 처리되는 대신 `IllegalStateException`이 발생합니다.
기본 ID는 임의의 UUID이므로 호출자가 자체 ID를 제공하는 경우에만 이 동작이 중요합니다.

### 낙관적 동시성 제어 (Optimistic concurrency) {#optimistic-concurrency}

`SessionRepository.getEventVersion(sessionId)`는 새 이벤트가 추가될 때마다, 그리고 `appendEvents` 호출이 성공할 때마다 증가하는 카운터입니다.
두 기능 모두 동일한 의미로 `SessionService`에도 제공되므로, 로그 기반으로 구축된 모든 기능은 압축과 동일한 방식으로 데이터를 기록할 수 있습니다. 즉, 버전을 읽고 쓰기가 의존하는 데이터를 읽은 후 `appendEvents(sessionId, events, expectedVersion)`를 호출하며, `false`가 반환되면 다시 읽는 방식입니다.
`DefaultSessionService.compact`는 버전을 읽은 다음 최신 경계와 뷰를 읽고, 전략의 결과로부터 경계 및 요약 이벤트를 생성한 후 해당 버전을 `appendEvents(sessionId, events, expectedVersion)`에 전달합니다.
그 사이에 다른 작성자가 로그를 변경한 경우 compare-and-swap 작업은 `false`를 반환합니다.
만약 더 새로운 경계가 추가되었다면, 이미 사라진 뷰를 기반으로 한 결과이므로 이번 압축 결과는 폐기됩니다.
단순 추가 작업이었던 경우 결과는 리베이스(rebase)됩니다. 뷰를 읽은 이후에 추가된 이벤트들이 보존될 말미(tail)에 그대로 병합되고 동일한 요약이 유지된 상태로 최대 두 번까지 쓰기를 재시도합니다.
따라서 다른 추가 작업이 발생하더라도 요약 결과를 낭비하지 않으며, 압축이 모델이 보려던 내용을 덮어씌우는 일도 발생하지 않습니다. 지속적으로 쓰기를 추월하는 세션이 있을 때만 다음 주기로 작업을 미룹니다.

### 정렬 (Ordering) {#_ordering}

이벤트는 시스템 시계(wall-clock) 타임스탬프가 아닌 삽입 순서대로 반환됩니다.
JDBC 리포지토리는 이를 위해 단조 증가하는(monotonic) `seq` 컬럼을 유지하므로, 압축 시점의 타임스탬프가 찍혀 생성된 요약 이벤트들도 경계가 지정한 정확한 위치에 배치됩니다.