---
title: "세션 개념"
---

# 세션 개념 {#_title}

대화가 저장되고 읽히는 방식은 네 가지 개념으로 설명됩니다. 바로 세션, 세션의 이벤트, 이벤트들이 형성하는 턴(turn), 그리고 모델이 바라보는 로그의 뷰(view)입니다.

![핵심 세션 타입](/spring-ai/session/session-core-classes.svg)

## 세션(Session) {#session-concepts-session}

`Session`은 하나의 연속된 대화에 대한 고유 식별자(identity)입니다.
메타데이터만 보관하는 불변(immutable) 값 객체이며, 이벤트는 별도로 저장되고 필요할 때 조회됩니다.

| 필드 | 설명 |
| --- | --- |
| `id` | 세션 식별자: 요청에서 지정한 값이거나 무작위 UUID입니다. |
| `createdAt` | 세션이 생성된 시각입니다. |
| `expiresAt` | 세션 만료 시각입니다. 서비스가 생성한 세션에는 항상 이 값이 존재하며, 요청의 `timeToLive` 또는 서비스 기본값인 60일이 적용됩니다. 직접 빌드한 `Session`에는 기본적으로 설정되지 않아 빌더에서 직접 지정하지 않는 한 만료되지 않습니다. |
| `metadata` | 임의의 메타데이터: 소유자, 에이전트 속성, 태그 및 애플리케이션에서 추가하는 모든 데이터가 포함됩니다. |

세션에는 소유자(owner) 필드가 별도로 없습니다.
누구의 세션인지는 Spring Session의 principal-name 인덱스 형태를 따르는 메타데이터 속성으로 관리됩니다. 모든 저장소는 `SessionAttributes.PRINCIPAL_NAME`을 인덱싱하므로, `findByMetadata(SessionAttributes.PRINCIPAL_NAME, "alice")`를 호출하여 특정 사용자의 세션 목록을 조회할 수 있습니다.
`SessionAttributes.AGENT_NAME`, `AGENT_VERSION`, `AGENT_MODEL`은 세션이 실행하는 에이전트를 라벨링하여 목록 조회 및 UI 표시용으로 사용되며, `SessionAttributes.agentName(session)`을 통해 이를 다시 읽어올 수 있습니다.

```java
Session session = sessionService.create(CreateSessionRequest.builder()
    .id("session-abc")                       // 선택 사항: 지정하지 않으면 무작위 UUID 생성
    .timeToLive(Duration.ofDays(7))          // 선택 사항: 지정하지 않으면 서비스 기본값 사용
    .metadata(SessionAttributes.PRINCIPAL_NAME, "alice")
    .metadata(SessionAttributes.AGENT_NAME, "support")
    .build());
```

이미 사용 중인 id로 `create`를 호출하면 `SessionAlreadyExistsException`이 발생하며, 기존 세션은 변경되지 않고 그대로 유지됩니다. 동일한 id를 동시에 생성하려는 두 호출자가 있는 경우 하나는 세션을 얻고 다른 하나는 예외를 받게 되므로, 두 번째 호출자는 첫 번째 호출자가 생성한 세션을 읽을 수 있습니다.

## SessionEvent {#session-concepts-event}

`SessionEvent`는 `EventType`을 가지는 불변 값 객체입니다.
`MESSAGE` 이벤트는 Spring AI의 `Message`를 래핑하며, 메시지 객체에서 의도적으로 생략된 식별자(identity), 소유권, 순서, 프레임워크 플래그만을 추가합니다.
그 외의 모든 이벤트 타입은 동일한 로그에 런타임 상태를 기록하며, 메시지 대신 `payload` 맵에 데이터를 담습니다.

| 필드 | 설명 |
| --- | --- |
| `id` | 이벤트 식별자로, 기본값은 무작위 UUID입니다. 이벤트 id는 세션 간에도 고유합니다. |
| `sessionId` | 이벤트가 속한 세션의 id입니다. |
| `timestamp` | 이벤트가 기록된 시각으로, 기본값은 `Instant.now()`입니다. |
| `type` | 이벤트가 기록하는 내용입니다. 대화 메시지의 경우 기본값인 `MESSAGE`입니다. |
| `message` | `MESSAGE` 이벤트의 Spring AI 메시지입니다. 메시지가 없는 이벤트에서 `getMessage()`를 호출하면 예외가 발생하므로 먼저 `hasMessage()`로 확인하십시오. |
| `payload` | 메시지가 아닌 이벤트의 JSON 직렬화 가능한 데이터입니다. 메시지 이벤트의 경우 비어 있습니다. |
| `metadata` | `METADATA_SYNTHETIC`, `METADATA_COMPACTION_SOURCE`, `METADATA_COMPACTION_ID`와 같은 프레임워크 플래그 및 애플리케이션에서 추가한 임의의 데이터입니다. |

이벤트는 한 번 추가(append)되면 절대 변경되지 않습니다.
컴팩션(compaction)은 이벤트를 플래그 처리하거나 이동시키지 않으며, 이후의 뷰를 정의하는 `COMPACTION` 이벤트를 추가할 뿐입니다([활성 뷰](#session-concepts-view) 참조).

```java
// 현재 시각으로 타임스탬프가 지정된 메시지 이벤트
SessionEvent event = SessionEvent.builder()
    .sessionId(sessionId)
    .message(new UserMessage("Hello"))
    .build();

// 메타데이터 및 명시적 타임스탬프를 포함하는 이벤트
SessionEvent custom = SessionEvent.builder()
    .sessionId(sessionId)
    .timestamp(Instant.parse("2026-06-01T12:00:00Z"))
    .message(new AssistantMessage("Response"))
    .metadata("model", "gpt-5")
    .build();

// 애플리케이션 자체 이벤트: 메시지 대신 페이로드 포함
SessionEvent progress = SessionEvent.builder()
    .sessionId(sessionId)
    .type(EventType.of("MY_APP.PROGRESS"))
    .payload("step", "research")
    .build();
```

### 이벤트 타입 {#_event_types}

`EventType`은 확장 가능(open)합니다. 타입은 곧 그 이름입니다.
잘 알려진(well-known) 기본 타입으로는 대화 메시지인 `MESSAGE`, 그리고 페이로드로 `CompactionBoundary`를 갖는 컴팩션 경계인 `COMPACTION`이 있습니다.
애플리케이션은 `EventType.of("MY_APP.PROGRESS")`와 같이 자체 타입을 정의할 수 있습니다. 대문자, 숫자, 밑줄, 점을 사용할 수 있으며 최대 64자까지 가능합니다.
모든 저장소는 타입 이름을 보존하므로 타입별 필터링이 모든 타입에 대해 동작합니다. 단, 프롬프트 조합(assembly) 및 컴팩션에는 `MESSAGE` 이벤트만 참여합니다.

`EventType.canCarryMessage()`는 해당 타입의 이벤트가 메시지를 담을 수 있는지 여부를 나타냅니다.
`SessionService.getMessages()` 및 `getActiveMessages()`는 메시지를 담지 않는 이벤트를 건너뜁니다.

### 메시지 타입 {#_message_types}

| 메시지 | 합성(Synthetic) 여부 | 의미 | 컴팩션(Compaction) |
| --- | --- | --- | --- |
| `UserMessage` | 아니오 | 실제 사용자 입력; 턴을 시작함 | 해당 턴과 함께 처리(커버)됨 |
| `AssistantMessage` | 아니오 | 에이전트의 응답 (도구 호출 포함/미포함) | 해당 턴과 함께 처리(커버)되며, 도구 결과와 분리되지 않음 |
| `ToolResponseMessage` | 아니오 | 도구의 출력 결과 | 해당 턴과 함께 처리(커버)됨 |
| `SystemMessage` | 아니오 | 저장된 시스템 프롬프트: 대화가 아닌 구성(설정)이며, 저장은 선택 사항(opt-in)임 | 가장 최신 메시지가 뷰의 맨 처음에 고정(pin)되고, 이전 메시지들은 커버됨. 절대 요약되지 않음. [시스템 메시지](./system-messages.md) 참조 |
| `UserMessage` | 예 | 요약 턴을 여는 섀도우(shadow) 프롬프트 | 일반 윈도우에 의해 고정됨. 다음 요약에 의해 대체 및 커버됨 |
| `AssistantMessage` | 예 | 요약 턴을 닫는 요약 | 위와 동일. 텍스트는 다음 요약 시 이전 요약으로 전달됨 |

`SessionEvent.isSynthetic()`은 컴팩션에 의해 작성된 이벤트의 경우 `true`를 반환합니다. `EventFilter.excludeSynthetic(true)`를 사용하면 조회 시 이러한 합성 이벤트를 제외할 수 있습니다.

## 턴(Turn) {#session-concepts-turn}

턴은 대화의 원자적 단위(atomic unit)입니다. 하나의 사용자 메시지와 다음 사용자 메시지 직전까지의 모든 내용, 즉 어시스턴트 응답, 도구 호출, 도구 실행 결과가 하나의 턴을 이룹니다.
턴은 [챗 메모리](../chat-memory.md)에서 축출(evict)할 때 사용하는 단위이기도 하며, 도구 라운드를 포함한 단일 `ChatClient` 호출에 해당합니다. 턴 내에서 일어나는 개별 모델 호출을 라운드(round)라고 합니다.

```text
Turn 1: [USER "What is Spring AI?"]  [ASSISTANT "Spring AI is..."]
Turn 2: [USER "Can it use tools?"]   [ASSISTANT (tool call)]  [TOOL result]  [ASSISTANT "Yes, ..."]
Turn 3: [USER "Show me an example"]  [ASSISTANT "Here is..."]
```

메시지 수가 아닌 턴 단위로 작업하면 컴팩션 시 도구 호출과 그 결과가 분리되거나, 질문을 남겨둔 채 그에 대한 응답만 커버되는 현상을 방지할 수 있습니다.
읽기 작업도 동일한 규칙을 따릅니다. `lastN` 윈도우는 해당 윈도우가 걸쳐 있는 턴의 시작 지점까지 역으로 확장되므로(`SessionEvent.isTurnStart()`가 사용자 메시지를 표시함), 윈도우로부터 빌드된 프롬프트가 턴 중간에서 시작하는 일은 발생하지 않습니다.
`CompactionRequest.currentTurnCount()`는 비합성(non-synthetic) 사용자 메시지만 계산하므로, 요약 턴의 섀도우 프롬프트로 인해 `TurnCountTrigger`가 감지하는 카운트가 부풀려지지 않습니다.

## 활성 뷰(The active view) {#session-concepts-view}

로그는 추가 전용(append-only)입니다. 이벤트는 한 번 추가되면 절대 수정되거나 이동되거나 플래그가 변경되지 않습니다.
시간이 지나면서 변하는 것은 **뷰(view)**, 즉 모델로 전송되는 로그의 일부 영역입니다.
컴팩션은 뷰가 시작되는 이벤트를 id로 지정하는 `COMPACTION` 경계 이벤트를 추가합니다. 여기에는 고정된 이벤트(가장 최근에 저장된 시스템 메시지 및 일반 윈도우의 경우 이전 요약), 커버된 내용을 대신하는 요약 이벤트, 그리고 보존된 최근 이벤트들이 포함됩니다.
경계 이벤트 이후에 추가된 모든 이벤트 역시 뷰에 포함되며, 경계 이전의 다른 모든 이벤트는 **커버(covered)**됩니다.

![이벤트의 라이프사이클](/spring-ai/session/session-event-lifecycle.svg)

- **뷰에 포함됨(In the view):** 컨텍스트 윈도우의 일부입니다.
- **커버됨(Covered):** 가장 최신 경계에서 지정하지 않은 이벤트입니다. 오래된 턴, 더 새로운 시스템 메시지로 대체된 이전 시스템 메시지, 또는 새로운 요약으로 대체된 이전 요약 등이 해당합니다.
  이후의 경계는 자신이 컴팩션한 뷰의 이벤트만을 지정하므로, 한 번 커버된 이벤트는 계속 커버된 상태로 유지됩니다.
  해당 이벤트는 로그에 그대로 남아 있으며, `EventFilter.all()`을 통해 여전히 읽을 수 있습니다.
- **삭제됨(Gone):** `delete` 또는 `deleteExpiredSessions`를 통해 전체 세션이 삭제될 때만 제거됩니다.
  컴팩션은 절대 이벤트를 삭제하지 않습니다.

뷰는 일종의 프로젝션(projection)입니다.
`EventFilter.active()`를 사용한 읽기는 가장 최신 경계가 지정한 순서대로 이벤트를 반환하고, 그 뒤에 그 이후 추가된 모든 이벤트를 덧붙여 반환합니다. `CompactionBoundary.project(log)`가 이에 대한 참조 구현입니다.
뷰가 곧 대화입니다. 경계는 메시지 이벤트를 지정하므로, 경계 이전에 기록된 다른 타입의 이벤트는 뷰에 포함되지 않지만, 경계 이후에 기록된 이벤트는 뷰에 포함됩니다.
런타임 상태는 뷰를 거치지 않고 `eventTypes`를 사용하여 로그에서 직접 읽으십시오.

## SessionService {#session-concepts-service}

`SessionService`는 애플리케이션과 어드바이저(advisor)들이 사용하는 API이며, `DefaultSessionService`가 `SessionRepository`를 기반으로 이를 구현합니다.
세션의 생성부터 정리까지의 라이프사이클은 다양한 통합, 직접 구현한 루프 또는 `ChatClient` 어드바이저를 통해 구동됩니다.

![세션의 생성부터 정리까지의 라이프사이클](/spring-ai/session/session-lifecycle-sequence.svg)

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .defaultTimeToLive(Duration.ofDays(30))    // 기본값은 60일
    .allowSystemMessages(false)                // 기본값; 시스템 메시지 참조
    .build();

// 1. 세션 생성
Session session = sessionService.create(CreateSessionRequest.builder().build());

// 2. 이벤트 추가; 축약 메서드는 Message를 SessionEvent로 래핑함
sessionService.appendMessage(session.id(), new UserMessage("What is Spring AI?"));
sessionService.appendMessage(session.id(), new AssistantMessage("Spring AI is..."));

// 3. 활성 뷰를 프롬프트용 메시지 목록으로 조회
List<Message> history = sessionService.getActiveMessages(session.id());

// 4. 전체 로그를 이벤트 목록으로 조회
List<SessionEvent> log = sessionService.getEvents(session.id(), EventFilter.all());

// 5. 트리거 발동 시 컴팩션 수행
sessionService.compact(session.id(), new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

// 6. 단일 세션 삭제 또는 스케줄러를 통한 만료 세션 일괄 삭제
sessionService.delete(session.id());
int removed = sessionService.deleteExpiredSessions(Instant.now());
```

| 메서드 | 설명 |
| --- | --- |
| `create(CreateSessionRequest)` | 요청에 명시된 id, 유효 기간(TTL) 및 메타데이터로 세션을 생성합니다. 이미 존재하는 id의 경우 `SessionAlreadyExistsException`을 던집니다. |
| `findOrCreate(CreateSessionRequest)` | 요청의 id에 해당하는 세션을 반환하며, 없는 경우 요청 정보를 바탕으로 생성합니다. 동시 첫 사용 시에도 안전하며 저장된 세션이 우선합니다. |
| `findById(id)` | 세션을 반환하거나 없으면 `null`을 반환합니다. |
| `findByMetadata(name, value)` | 인덱싱된 키에 해당 값을 메타데이터로 가지고 있는 세션 목록을 가장 오래된 순서대로 반환합니다. |
| `appendEvent(event)`, `appendMessage(id, message)` | 로그에 이벤트를 추가합니다. `allowSystemMessages(true)`가 설정되어 있지 않으면 `SystemMessage`는 거부됩니다. |
| `appendEvents(id, events, expectedVersion)`, `getEventVersion(id)` | 로그의 버전이 이전에 읽은 버전과 동일할 때만 여러 이벤트를 한 번에 추가하며, 버전이 달라졌다면 `false`를 반환합니다. 버전은 새 이벤트가 추가될 때마다, 그리고 배치 추가가 성공할 때마다 1씩 증가합니다. [낙관적 동시성](#optimistic-concurrency)을 참조하십시오. |
| `getEvents(id, filter)`, `getEvents(id)` | [필터](./event-filter.md)가 선택한 이벤트를 로그 순서대로 반환하며, 필터가 없으면 전체 로그를 반환합니다. |
| `getMessages(id)`, `getActiveMessages(id)` | 전체 로그 또는 활성 뷰의 메시지를 반환합니다. |
| `searchEvents(id, query)` | 전체 로그에서 키워드 검색으로 찾은 메시지 이벤트를 페이지 단위로 반환합니다. [회상(Recall)](./recall.md)을 참조하십시오. |
| `compact(id, trigger, strategy)` | 활성 뷰를 대상으로 트리거를 평가하고, 발동 시 전략(strategy)을 실행하여 결과를 기록합니다. [컴팩션](./compaction.md)을 참조하십시오. |
| `delete(id)` | 세션과 해당 세션의 이벤트들을 삭제합니다. 톰스톤(tombstone)은 남기지 않습니다. |
| `deleteExpiredSessions(before)` | 지정한 시각 이전에 만료된 모든 세션과 이벤트를 삭제하고 삭제된 세션 수를 반환합니다. 세션은 자동으로 정리되지 않으므로 스케줄러를 통해 호출해야 합니다. |

### 멱등한 이벤트 추가(Idempotent appends) {#_idempotent_appends}

이미 커밋된 id에 대해 `appendEvent`를 재시도하는 것은 오류를 내거나 중복을 발생시키지 않는 no-op(아무 작업도 하지 않음)이며, 로그의 버전을 증가시키지 않습니다.
`InMemorySessionRepository`는 해당 세션의 이벤트 목록에서 id를 확인하고, `JdbcSessionRepository`는 삽입 전에 조회합니다.
JDBC 저장소에서는 이벤트 id가 전체 이벤트 테이블의 기본 키(primary key)이므로, 다른 세션에 속한 id를 재사용하면 재전송(replay)으로 처리되는 대신 `IllegalStateException`이 발생합니다.
기본 id는 무작위 UUID이므로, 호출자가 자체 id를 직접 제공하는 경우에만 이 동작이 영향을 미칩니다.

### 낙관적 동시성(Optimistic concurrency) {#optimistic-concurrency}

`SessionRepository.getEventVersion(sessionId)`는 새 이벤트가 추가될 때마다, 그리고 `appendEvents` 호출이 성공할 때마다 증가하는 카운터입니다.
두 기능 모두 `SessionService`에도 동일한 의미로 제공되므로, 로그를 기반으로 구축된 모든 기능은 컴팩션과 동일한 방식으로 쓰기 작업을 수행할 수 있습니다. 즉, 버전을 읽고, 쓰기 작업이 의존하는 데이터를 읽은 다음, `appendEvents(sessionId, events, expectedVersion)`을 호출하고, 반환값이 `false`인 경우 다시 읽어 재시도합니다.
`DefaultSessionService.compact`는 버전을 읽고, 최신 경계를 읽고, 뷰를 읽은 후 전략(strategy)의 결과로부터 경계 및 요약 이벤트를 생성한 뒤 해당 버전을 `appendEvents(sessionId, events, expectedVersion)`에 전달합니다.
그 사이에 다른 작성자가 로그를 변경한 경우, compare-and-swap은 `false`를 반환합니다.
새로운 경계가 추가된 경우 이 결과는 폐기됩니다. 이미 사라진 뷰를 기반으로 생성되었기 때문입니다.
단순 추가 작업이었던 경우 결과는 리베이스(rebase)됩니다. 뷰를 읽은 이후 추가된 이벤트들이 보존될 테일(tail)에 그대로 병합되고, 동일한 요약이 유지되며, 최대 2회까지 쓰기를 재시도합니다.
따라서 추가 작업이 발생하더라도 요약이 낭비되지 않고, 컴팩션이 모델이 막 참조하려던 내용을 덮어버리지 않으며, 쓰기 작업을 지속적으로 앞지르는 세션에 대해서만 다음 패스까지 작업을 보류하게 됩니다.

### 정렬 순서(Ordering) {#_ordering}

이벤트는 실제 시계(wall-clock) 타임스탬프가 아닌 삽입 순서대로 반환됩니다.
JDBC 저장소는 이를 위해 단조 증가하는 `seq` 컬럼을 유지하므로, 컴팩션 시점에 기록되고 컴팩션 시각으로 타임스탬프가 찍힌 요약 이벤트들도 경계가 지정한 올바른 위치에 자리하게 됩니다.