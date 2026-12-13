# 이벤트 필터링

`EventFilter`는 `SessionService.getEvents(id, filter)`가 반환할 대상을 선택합니다. 즉, 전체 로그인지 아니면 활성 뷰(active view)인지, 어떤 이벤트 및 메시지 타입인지, 합성 요약(synthetic summary) 이벤트의 포함 여부 및 윈도우(window)를 결정합니다.
이는 읽기 측(read-side) 필터입니다. 필터에서 제외된 이벤트는 로그에 그대로 남아 있으며, 결과에서만 제외됩니다.

## 단축 메서드 {#_shortcuts}

```java
// 경계(boundary) 및 가려진 이벤트를 포함한 로그의 모든 이벤트
sessionService.getEvents(id, EventFilter.all());

// 활성 뷰의 메시지 이벤트: 컨텍스트 윈도우
sessionService.getEvents(id, EventFilter.active());

// 가장 최근 20개의 이벤트 (윈도우가 속한 턴의 시작 지점까지 확장됨)
sessionService.getEvents(id, EventFilter.lastN(20));
```

## 빌더 {#_builder}

```java
EventFilter filter = EventFilter.builder()
    .activeView(true)                                         // 전체 로그 대신 뷰를 대상으로 함
    .messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT))
    .eventTypes(Set.of(EventType.MESSAGE))                   // 커스텀 타입을 포함한 모든 타입
    .excludeSynthetic(true)                                   // 요약 이벤트 제외
    .lastN(50)                                                // 윈도우: 가장 최근에 일치하는 50개, 온전한 턴(whole turns) 유지
    .build();

EventFilter again = filter.toBuilder().lastN(10).build();
```

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `activeView` | `boolean` | `true`인 경우, 필터는 전체 로그 대신 가장 최근의 압축 경계(compaction boundary)가 정의한 활성 뷰에 적용됩니다. 즉, 고정(pinned) 이벤트, 요약 및 보존된 이벤트가 먼저 오고 그 이후에 추가된 모든 이벤트가 옵니다. `EventFilter.active()`가 이를 설정합니다. |
| `messageTypes` | `Set<MessageType>` | 지정된 타입의 메시지를 포함하는 이벤트만 유지합니다. 빈 세트는 제한이 없음을 의미합니다. |
| `eventTypes` | `Set<EventType>` | 애플리케이션 자체 커스텀 타입(`EventType.of("MY_APP.PROGRESS")`)을 포함하여 지정된 타입의 이벤트만 유지합니다. 빈 세트는 모든 타입을 의미합니다. `EventFilter.active()`는 `MESSAGE`를 설정합니다. |
| `excludeSynthetic` | `boolean` | `true`인 경우, 압축(compaction) 시 작성된 합성 이벤트가 제외됩니다. |
| `window` | `EventFilter.Window` | 기본값인 `Window.ALL`, 또는 빌더의 `lastN(n)`이 설정하는 `Window.last(n)`입니다. `n`은 양수여야 합니다. |

일치하는 이벤트에 대해 뷰가 가장 먼저 적용되고, 그 다음 조건들이 적용되며, 윈도우가 마지막으로 적용됩니다.

![How a read is answered](/spring-ai/session/session-event-filter-activity.svg)

## 온전한 턴을 유지하는 윈도우 {#session-event-filter-turns}

`lastN` 윈도우는 하한선(lower bound)입니다.
가장 오래된 이벤트가 [턴 시작(turn start)](./concepts.md#session-concepts-turn)이 아닌 경우, 윈도우는 그 이전의 가장 가까운 턴 시작 지점까지 뒤로 확장됩니다. 따라서 질문이 잘린 어시스턴트의 응답이나, 도구 호출(tool call)이 없는 도구 결과(tool result), 섀도 프롬프트(shadow prompt)가 없는 요약으로 결과가 시작되는 일이 발생하지 않습니다.
따라서 도구 호출은 결과 없이 반환되지 않으며, 해당 윈도우로부터 구성된 프롬프트는 모든 프로바이더(provider)가 수용할 수 있는 형태가 됩니다.

```text
log:          U1 A1 U2 A2[tool call] T2[result] A2'
lastN(2):     U2 A2[tool call] T2[result] A2'      "T2 A2'"에서 턴 시작 지점까지 확장됨
lastN(5):     U1 A1 U2 A2[tool call] T2[result] A2'
```

확장은 1개 턴으로 제한되며, 적용할 수 없는 경우에는 건너뜁니다. 예를 들어 첫 번째 턴 이전의 이벤트 프리앰블(preamble)에 윈도우가 걸치거나, 사용자 메시지를 숨기는 `messageTypes` 필터가 적용된 경우에는 기본 윈도우(plain window)를 반환합니다.
로그보다 큰 윈도우는 로그 전체를 반환합니다.

`EventFilter.apply(events)`는 리스트로 유지되는 로그에 대한 전체 읽기 작업의 레퍼런스 구현체입니다. JDBC 리포지토리는 조건과 윈도우를 SQL로 푸시다운(push down) 처리하며, 윈도우가 턴 중간에 걸치는 경우 범위가 제한된 추가 쿼리 하나를 통해 윈도우를 확장합니다.

## 필터 병합 {#_merging_filters}

`EventFilter.merge(other)`는 두 필터를 결합합니다. 다른 필터의 타입과 윈도우가 현재 필터의 것을 대체하지만, `Window.ALL`인 경우에는 윈도우를 변경하지 않고 그대로 유지합니다. 또한 두 플래그는 OR 연산으로 결합되므로 어느 한쪽이라도 활성화되어 있으면 적용됩니다.
`SessionMemoryAdvisor`는 이 방식으로 자체 필터 위에 [요청별 필터(per-request filter)](./chat-client.md#session-chat-client-filter)를 병합하며, 프롬프트가 압축으로 가려진 이벤트를 절대 참조하지 않도록 항상 `EventFilter.active()`를 함께 병합합니다.

```java
EventFilter merged = EventFilter.lastN(50).merge(EventFilter.lastN(5));
// merged.window() == Window.last(5): 요청 수준의 윈도우가 우선함

EventFilter view = EventFilter.lastN(50).merge(EventFilter.active());
// 윈도우는 유지되고, 뷰 플래그와 MESSAGE 타입이 추가됨
```

## 저장 대상 {#_what_is_stored}

`EventFilter`는 읽기 작업이 무엇을 반환할지 결정합니다.
애초에 무엇이 저장될지는 쓰기 측(write-side)에서 결정됩니다. `SessionMemoryAdvisor`의 `MessageFilter`는 어떤 메시지를 영구 저장할지 지정합니다. 자세한 내용은 [저장 대상(What is stored)](./chat-client.md#session-chat-client-stored)을 참고하세요.