# Event Filtering

`EventFilter`는 `SessionService.getEvents(id, filter)`가 반환하는 내용을 선택합니다. 전체 로그 또는 활성 뷰(active view), 이벤트 및 메시지 유형, 합성 요약 이벤트(synthetic summary events)의 포함 여부, 그리고 윈도우(window)를 지정할 수 있습니다.
이는 읽기 측(read-side) 필터로, 제외된 이벤트라도 로그에는 그대로 유지되며 결과에서만 누락됩니다.

## Shortcuts {#_shortcuts}

```java
// 경계 및 압축된 이벤트를 포함한 로그의 모든 이벤트
sessionService.getEvents(id, EventFilter.all());

// 활성 뷰의 메시지 이벤트: 컨텍스트 윈도우
sessionService.getEvents(id, EventFilter.active());

// 가장 최근 20개의 이벤트 (윈도우가 걸쳐 있는 턴의 시작 지점까지 확장됨)
sessionService.getEvents(id, EventFilter.lastN(20));
```

## Builder {#_builder}

```java
EventFilter filter = EventFilter.builder()
    .activeView(true)                                         // 로그 대신 뷰를 대상으로 지정
    .messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT))
    .eventTypes(Set.of(EventType.MESSAGE))                   // 사용자 정의 타입을 포함한 모든 타입
    .excludeSynthetic(true)                                   // 요약 이벤트 제외
    .lastN(50)                                                // 윈도우: 일치하는 가장 최근 50개, 온전한 턴 단위
    .build();

EventFilter again = filter.toBuilder().lastN(10).build();
```

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `activeView` | `boolean` | `true`인 경우, 필터가 전체 로그 대신 가장 최근의 압축 경계(compaction boundary)가 정의한 활성 뷰에 적용됩니다. 고정된(pinned) 이벤트, 요약 및 보존된 이벤트가 먼저 오고, 그 이후에 추가된 모든 항목이 이어집니다. `EventFilter.active()`가 이를 설정합니다. |
| `messageTypes` | `Set<MessageType>` | 해당 유형의 메시지를 포함하는 이벤트만 유지합니다. 빈 세트는 제한이 없음을 의미합니다. |
| `eventTypes` | `Set<EventType>` | 해당 유형의 이벤트만 유지하며, 애플리케이션 자체 이벤트(`EventType.of("MY_APP.PROGRESS")`)도 포함될 수 있습니다. 빈 세트는 모든 타입을 의미합니다. `EventFilter.active()`는 `MESSAGE`를 설정합니다. |
| `excludeSynthetic` | `boolean` | `true`인 경우, 압축 과정에서 작성된 합성 이벤트가 제외됩니다. |
| `window` | `EventFilter.Window` | 기본값인 `Window.ALL` 또는 빌더의 `lastN(n)`이 설정하는 `Window.last(n)`입니다. `n`은 양수여야 합니다. |

조건(criteria)이 먼저 적용되고, 그보다 앞서 뷰(view)가 적용되며, 조건에 일치하는 이벤트에 마지막으로 윈도우(window)가 적용됩니다.

![How a read is answered](/spring-ai/session/session-event-filter-activity.svg)

## Windows keep turns whole {#session-event-filter-turns}

`lastN` 윈도우는 하한선(lower bound) 역할을 합니다.
가장 오래된 이벤트가 [턴의 시작(turn start)](./concepts.md#session-concepts-turn)이 아닌 경우, 윈도우는 그 이전의 가장 가까운 턴 시작 지점까지 뒤로 확장됩니다. 따라서 질문이 잘린 어시스턴트 응답, 도구 호출(tool call)이 누락된 도구 결과(tool result), 섀도 프롬프트(shadow prompt)가 없는 요약 등으로 결과가 시작되지 않습니다.
그러므로 도구 호출이 결과 없이 반환되는 일은 없으며, 해당 윈도우로부터 구성된 프롬프트는 모든 프로바이더가 문제없이 수용할 수 있습니다.

```text
log:          U1 A1 U2 A2[tool call] T2[result] A2'
lastN(2):     U2 A2[tool call] T2[result] A2'      "T2 A2'"에서 턴 시작 지점까지 확장됨
lastN(5):     U1 A1 U2 A2[tool call] T2[result] A2'
```

확장은 한 턴으로 제한되며, 적용할 수 없는 경우에는 건너뜁니다. 예를 들어 윈도우가 첫 번째 턴 이전의 이벤트 프리앰블(preamble)에 위치하거나, 사용자 메시지를 숨기는 `messageTypes` 필터가 적용된 경우에는 기본 윈도우를 그대로 반환합니다.
윈도우가 로그보다 크면 전체 로그를 반환합니다.

`EventFilter.apply(events)`는 리스트로 유지되는 로그에 대한 전체 읽기 참조 구현(reference implementation)입니다. JDBC 리포지토리는 조건과 윈도우를 SQL 레벨로 푸시다운하며, 윈도우가 턴 중간에 걸치는 경우 하나의 바운디드 추가 쿼리(bounded extra query)를 통해 윈도우를 확장합니다.

## Merging filters {#_merging_filters}

`EventFilter.merge(other)`는 두 필터를 결합합니다. 다른 필터의 타입과 윈도우가 현재 필터의 것을 대체하지만, `Window.ALL`은 기존 윈도우를 그대로 유지하며, 두 플래그는 OR 연산되어 어느 한쪽이라도 활성화되어 있으면 활성화됩니다.
`SessionMemoryAdvisor`는 이 방식으로 자체 필터 위에 [요청별 필터(per-request filter)](./chat-client.md#session-chat-client-filter)를 병합하며, 프롬프트가 압축 대상 이벤트를 참조하지 않도록 항상 `EventFilter.active()`를 함께 병합합니다.

```java
EventFilter merged = EventFilter.lastN(50).merge(EventFilter.lastN(5));
// merged.window() == Window.last(5): 요청 레벨의 윈도우가 우선 적용됨

EventFilter view = EventFilter.lastN(50).merge(EventFilter.active());
// 윈도우는 유지되고, 뷰 플래그와 MESSAGE 타입이 추가됨
```

## What is stored {#_what_is_stored}

`EventFilter`는 읽기 작업에서 반환할 대상을 결정합니다.
애초에 저장되는 대상은 쓰기 측(write side)에서 결정됩니다. `SessionMemoryAdvisor`의 `MessageFilter`는 어떤 메시지를 영속화할지 지정합니다. 자세한 내용은 [What is stored](./chat-client.md#session-chat-client-stored)를 참조하세요.