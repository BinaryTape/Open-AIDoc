# ChatClient 연동

`SessionAdvisors`는 세션을 `ChatClient`에 연결해 주므로, 애플리케이션 코드에서 수동으로 히스토리를 로드하거나 추가할 필요가 없습니다.
`ChatClient`는 세션 위의 하네스(harness) 중 하나로서 자체적으로는 상태를 갖지 않습니다(stateless). 즉, 어드바이저가 뷰를 읽고 이벤트를 추가하며, 상태는 세션이 유지합니다.
`SessionAdvisors`는 `ChatClient` 호출이 이루어지는 위치마다 하나씩, 총 두 개의 어드바이저를 생성합니다.

- `SessionMemoryAdvisor`는 툴 호출(tool-calling) 루프 내부에서 각 모델 호출 시 동작합니다.
  활성 뷰를 프롬프트로 로드하고, 요청의 사용자 메시지나 툴 결과 및 모델의 응답을 저장합니다.
- `SessionTurnAdvisor`는 루프 외부의 각 `ChatClient` 호출 시 동작하므로, 루프가 어떻게 종료되었든 호출의 최종 응답을 확인합니다.
  하나의 호출은 사용자 메시지, 툴 라운드, 응답으로 구성된 세션의 한 [턴(turn)](./concepts.md#session-concepts-turn)입니다.
  처음 사용할 때 세션을 생성하고, 모델 라운드 없이 종료된 툴 루프의 결과를 저장하며, 호출이 반환된 후 세션을 압축(compact)합니다.

각 어드바이저가 단독으로 제공하는 기능은 다음과 같습니다.

| 등록 형태 | 제공되는 기능 |
| --- | --- |
| `SessionAdvisors`를 통한 둘 다 등록 | 세션 전체 기능: 히스토리, 압축, 모델 라운드 없이 종료된 루프의 결과 저장. |
| `SessionMemoryAdvisor`만 등록 | 압축 없는 히스토리 기능 제공. `returnDirect` 툴의 결과는 저장되지 않음. |
| `SessionTurnAdvisor`만 등록 | 대화와 관련된 기능 없음: 메시지를 저장하지 않음. |

두 어드바이저 모두 `spring-ai-session-advisor`에 위치하며, 코어 모듈은 `ChatClient`에 의존성을 갖지 않습니다.

![툴 호출 루프 주변의 세션 어드바이저](/spring-ai/session/spring-ai-session-advisors.png)

## 어드바이저의 역할 {#_what_the_advisors_do}

![세션 어드바이저를 통한 ChatClient 호출](/spring-ai/session/session-chat-client-sequence.svg)

모든 모델 호출 시 메모리 어드바이저는 다음 작업을 수행합니다.

1. 모든 요청에 반드시 존재해야 하는 `SESSION_ID_CONTEXT_KEY`로부터 세션 ID를 확인(resolve)하고, 세션이 존재하지 않으면 생성합니다.
   어드바이저가 생성한 세션은 [에이전트 속성(agent attributes)](./concepts.md#session-concepts-session)과 같은 `SESSION_METADATA_CONTEXT_KEY`의 메타데이터를 가져옵니다.
2. 설정된 `eventFilter`와 요청별 필터를 병합하여 활성 뷰를 읽으며, 항상 뷰 범위 내에서 동작합니다. 압축에 포함된 이벤트는 프롬프트에 도달하지 않습니다.
3. 프롬프트를 구성합니다. 저장된 최신 시스템 메시지(있는 경우)와 요청의 시스템 메시지를 먼저 배치(정확히 중복되는 내용은 한 번만 포함)하고, 요청에 아직 포함되지 않은 히스토리를 배치한 후, 요청의 메시지를 배치합니다.
   툴 루프의 두 번째 라운드부터는 루프의 프롬프트가 지금까지의 턴 내용을 포함하므로, 그 이전의 히스토리만 앞에 추가(prepend)됩니다.
4. 요청의 마지막 사용자 메시지(`MessageFilter` 적용 대상) 또는 툴 결과를 항상 저장합니다.
5. 모델이 응답한 후 응답을 저장합니다(`MessageFilter` 적용 대상). 단, 툴 호출이 포함된 응답은 항상 저장됩니다.

모든 `ChatClient` 호출 시 턴 어드바이저는 세션을 찾거나 생성하며, 이전 턴에서 결과 없이 남겨진 툴 호출에 응답합니다. 호출이 반환되면 모델 라운드 없이 종료된 루프(`returnDirect` 툴 또는 툴 호출 제한 초과)의 툴 결과를 저장하고 압축 트리거를 실행합니다.

## 설정 {#_setup}

`SessionAdvisors`는 `ChatClient`가 자체적으로 등록하는 툴 호출 루프 주변에 기본 순서로 두 어드바이저를 모두 구성합니다. 턴 어드바이저는 루프 외부(`Ordered.HIGHEST_PRECEDENCE + 200`), 메모리 어드바이저는 루프 내부(`HIGHEST_PRECEDENCE + 1000`)에 배치됩니다.

![세션 어드바이저](/spring-ai/session/session-advisors-classes.svg)

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
        .asyncCompaction(true)                                    // 응답이 반환된 후 압축 수행
        .sessionIdInToolContext(true)                             // 세션 툴이 세션 ID를 찾을 수 있도록 허용
        .memory(memory -> memory.eventFilter(EventFilter.lastN(50)))  // 메모리 어드바이저 커스터마이징
        .build())                                                 // List<Advisor>: 턴 어드바이저 후 메모리 어드바이저 순
    .build();

String answer = chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

어드바이저의 순서를 직접 지정하려면 하나씩 빌드하십시오.

```java
SessionTurnAdvisor turn = SessionTurnAdvisor.builder(sessionService)
    .compactionTrigger(new TurnCountTrigger(20))
    .compactionStrategy(WindowCompactionStrategy.builder().lastTurns(10).build())
    .asyncCompaction(true)
    .build();

SessionMemoryAdvisor memory = SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.lastN(50))
    .messageFilter(MessageFilter.skipEmptyMessages())
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(turn, memory)
    .build();
```

압축 트리거와 전략은 함께 설정해야 합니다. 둘 중 하나만 설정하면 `build()`에서 예외를 던집니다.
`asyncCompaction(true)`를 설정하면 응답이 반환된 후 어드바이저의 `Scheduler`에서 압축이 실행되므로, 요약 전략을 사용하더라도 응답 지연 시간에 모델 호출이 추가되지 않습니다. 이때 보안 컨텍스트와 같은 호출자의 컨텍스트도 함께 전달됩니다. 즉, 블로킹 호출자의 thread local이나 리액티브 호출자가 Reactor 컨텍스트에 담고 있는 내용이 전달됩니다.
하나의 어드바이저에서 세션당 한 번에 하나의 압축만 실행됩니다. 새로운 턴의 쓰기 작업이 진행 중인 압축을 앞지르면, 해당 변경 사항을 뷰에 유지한 채 동일한 요약으로 완료되며, 다른 압축 경계가 발생하거나 턴이 계속해서 앞지르는 경우에만 다음 턴까지 대기합니다.
압축은 최선 노력(best-effort) 방식으로 작동하므로 실패 시 로그가 기록되고 응답은 정상 반환됩니다.

`sessionIdInToolContext(true)`를 사용하면 턴 어드바이저가 각 호출의 툴 컨텍스트에 세션 ID를 주입하므로, 호출 시 `toolContext(..)`를 설정하지 않아도 [세션 리콜 툴](./recall.md#session-recall-tool)이 세션 ID를 찾을 수 있습니다.
이 기능은 기본적으로 비활성화되어 있습니다. 활성화하면 해당 호출의 모든 툴에서 세션 ID를 볼 수 있으며, MCP 서버는 이를 요청 메타데이터로 수신합니다.
자세한 영향은 [툴에 세션 ID 전달하기](./recall.md#session-recall-session-id)를 참조하십시오.

::: info
메모리 어드바이저의 기본 순서는 `ToolCallingAdvisor`의 루프 내부에 위치하므로 라운드마다 한 번씩 실행됩니다.
이는 의도된 동작입니다. 각 라운드의 프롬프트는 세션으로부터 다시 빌드되며, 각 라운드의 마지막 메시지와 모델의 응답만 저장됩니다.
`SessionMemoryAdvisor`는 `MemoryAdvisor`이므로, `ChatClient`가 자체 등록하는 루프는 자체 히스토리를 끈 상태로 실행되어 시스템 프롬프트와 마지막 툴 결과만 전송합니다. 히스토리가 켜진 상태로 구성된 루프는 지금까지의 턴을 전송하고 로드된 히스토리는 이 턴으로 끝나므로, 겹치는 부분 이전의 히스토리만 앞에 추가됩니다.
메시지는 동일성(identity)이 아닌 내용(content)으로 비교되므로, 리포지토리가 메시지 메타데이터를 유지하지 않는 경우에도 이 검사가 유효합니다.
시스템 메시지가 없는 요청에 대한 루프의 대체물인 빈 시스템 메시지는 전송되지 않습니다.
:::

## 컨텍스트 키 {#session-chat-client-keys}

| 키 | 값 | 용도 |
| --- | --- | --- |
| `SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY` | `"chat_memory_conversation_id"`, `MemoryAdvisor.CONVERSATION_ID`와 동일 | 호출이 실행되는 세션. `SessionAdvisors.session(id)`를 통해 설정. 생략 시 `IllegalStateException` 발생(기본 세션을 공유하면 여러 사용자의 히스토리가 무분별하게 병합될 수 있음). |
| `SessionMemoryAdvisor.SESSION_METADATA_CONTEXT_KEY` | `"chat_memory_session_metadata"` | 어드바이저가 처음 사용할 때 생성하는 세션용 메타데이터 `Map<String, Object>`. 기존 세션에서는 무시됨. `.defaultAdvisors(a -> a.param(SESSION_METADATA_CONTEXT_KEY, Map.of(SessionAttributes.AGENT_NAME, "support")))`와 같이 에이전트 속성을 한 번 설정할 수 있으며, 자체 맵을 전달하는 요청은 해당 기본값을 통째로 대체함. |
| `SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY` | `"chat_memory_event_filter"` | 어드바이저의 필터 위에 병합되는 요청별 `EventFilter`. |
| `SessionMemoryAdvisor.REQUEST_EVENT_ID_CONTEXT_KEY` | `"chat_memory_request_event_id"` | 어드바이저가 설정: 요청의 마지막 사용자 또는 툴 메시지를 저장한 이벤트의 ID. 저장된 것이 없으면 비어 있음. 전달된 요청이나 `call().chatClientResponse().context()`에서 확인 가능. |
| `SessionMemoryAdvisor.RESPONSE_EVENT_IDS_CONTEXT_KEY` | `"chat_memory_response_event_ids"` | 응답 시 어드바이저가 설정: 응답의 어시스턴트 메시지를 저장한 이벤트 ID 목록(`List<String>`). 저장된 것이 없으면 비어 있음. |

## 요청별 필터 {#session-chat-client-filter}

어드바이저를 재구성하지 않고 단일 호출의 히스토리를 좁히려면 `EVENT_FILTER_CONTEXT_KEY`와 함께 `EventFilter`를 전달하십시오.

```java
String answer = chatClient.prompt()
    .user("Quick summary please")
    .advisors(a -> a
        .param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId)
        .param(SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY, EventFilter.lastN(5)))
    .call()
    .content();
```

요청의 필터는 `EventFilter.merge`를 통해 어드바이저의 필터 위에 병합됩니다. 타입과 윈도우는 요청의 필터가 우선 적용되며, 플래그는 OR 연산되고, 뷰는 항상 병합됩니다.
자세한 내용은 [이벤트 필터링](./event-filter.md)을 참조하십시오.

## 저장되는 항목 {#session-chat-client-stored}

`EventFilter`가 저장된 이벤트 중 프롬프트에 로드할 항목을 제어하는 반면, `MessageFilter`는 어떤 메시지를 저장할지 자체를 제어합니다.
필터에서 거부된 메시지는 절대 영속화되지 않으며, 나가는 프롬프트에는 영향을 주지 않습니다.

|  | `EventFilter` (읽기 측) | `MessageFilter` (쓰기 측) |
| --- | --- | --- |
| 적용 시점 | 모델 호출 전 히스토리를 로드할 때 | 요청의 메시지 및 응답을 추가할 때 |
| 대상 | 저장된 `SessionEvent` | 저장 대상인 `Message` |
| 거부된 항목 | 로그에 유지되나 프롬프트에서는 숨겨짐 | 절대 작성되지 않음 |
| 툴 메시지 | 짝이 없는 툴 호출 또는 결과는 프롬프트에서 제외됨 | 필터 조건과 관계없이 항상 저장됨 |

```java
SessionMemoryAdvisor.builder(sessionService)
    // "confidential"이 포함된 메시지는 절대 저장하지 않으며, 빈 응답도 계속 건너뜀
    .messageFilter(MessageFilter.containsText("confidential").negate().and(MessageFilter.skipEmptyMessages()))
    .build();
```

| 팩토리 | 동작 |
| --- | --- |
| `MessageFilter.all()` | 모든 메시지를 저장합니다. |
| `MessageFilter.skipEmptyMessages()` | 텍스트, 툴 호출, 미디어가 없는 어시스턴트 메시지를 건너뜁니다(기본값). 일부 모델은 히스토리로 재전송된 빈 어시스턴트 메시지를 거부합니다. |
| `MessageFilter.byMessageType(types…)` | 지정된 메시지 타입만 저장합니다. |
| `MessageFilter.containsText(keyword)` | 텍스트에 해당 키워드가 포함된 메시지만 대소문자 구분 없이 저장합니다. |

`MessageFilter`는 함수형 인터페이스이며, `and()`, `or()`, `negate()`를 사용해 필터를 조합할 수 있습니다.
커스텀 필터는 기본값을 대체하므로, 빈 메시지 보호 기능을 유지하려면 `skipEmptyMessages()`와 함께 조합하십시오.

툴 호출과 툴 결과는 필터 조건과 관계없이 항상 저장됩니다. 둘 중 하나만 존재하면 모든 프로바이더가 해당 프롬프트를 거부하기 때문입니다.
툴 트래픽이 프롬프트에 포함되지 않도록 하려면 읽기 시점에 숨겨야 합니다. 그러면 어드바이저는 결과가 남지 않은 툴 호출을 프롬프트에서 제외합니다.

```java
SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.builder().messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT)).build())
    .build();
```

## 툴 호출 무결성 {#session-chat-client-integrity}

모든 프로바이더는 툴 호출이 포함된 어시스턴트 메시지 바로 뒤에 이에 응답하는 툴 메시지가 따라오지 않는 프롬프트를 거부합니다.
어드바이저는 로그를 건드리지 않고 양쪽 끝에서 이러한 문제를 방지합니다.

- **윈도우를 통한 턴의 온전성 유지.**
  리포지토리는 `lastN` 윈도우를 해당 윈도우가 걸쳐 있는 턴의 시작 지점까지 확장하므로, 툴 호출이 결과 없이 읽히는 경우가 발생하지 않습니다.
- **읽기 가드(Read guard).**
  히스토리를 로드한 후, 바로 뒤따르는 툴 메시지로 모든 호출이 응답되지 않은 어시스턴트 툴 호출은 프롬프트에서 제외되며, 앞선 호출에 응답하지 않는 툴 메시지도 프롬프트에서 제외됩니다.
  어드바이저는 `TOOL` 이벤트를 숨기는 `messageTypes` 필터나 중간에 실패한 루프 등 유력한 원인을 명시하여 `WARN` 로그를 남깁니다.
- **쓰기 측.**
  툴 호출과 툴 결과는 항상 저장됩니다.
  호출 후 모델 라운드 없이 종료되는 루프(예: `returnDirect` 툴 또는 툴 호출 제한 초과)는 자체 결과를 저장하지 않습니다.
  이때 `SessionTurnAdvisor`가 결과를 저장합니다. 즉, 직접 반환된 결과를 저장하거나, 제한 초과의 경우 실행된 호출의 결과, 제한을 위반한 호출에 대한 초과 정보, 그 이후 호출에 대한 메모를 저장합니다.
- **이전 턴에서 미해결 상태로 남겨진 호출.**
  턴이 저장된 툴 호출만 있고 결과는 없는 상태로 끝날 수 있습니다. [확인이 필요한 툴 호출](../../tools/confirmation.md)에서 루프가 일시 정지되었는데 사용자가 결정 대신 새 메시지를 보냈거나, 응답이 저장된 후 루프가 실패한 경우가 이에 해당합니다.
  다음 턴이 시작될 때 `SessionTurnAdvisor`는 로그의 각 미해결 호출에 대해 `SessionTurnAdvisor.UNANSWERED_TOOL_RESULT`("No result was recorded for this tool call.")로 응답합니다. 이를 통해 모델은 호출을 인식하고, 읽기 가드는 제외할 항목이 없게 됩니다.
  이 텍스트는 로그가 인지하는 사실만을 나타내며 그 이상을 의미하지는 않습니다(실패한 루프 이후에도 툴이 실제로 실행되었을 수 있음).
  확인이 재개되는 경우와 같이 이러한 호출에 대한 결과를 포함하는 요청은 그대로 유지됩니다.
  쓰기 작업은 버전 검사를 거칩니다. 다른 쓰기 주체가 결과를 먼저 저장한 경우 아무것도 추가되지 않습니다.

로그가 기록하는 방식으로 인해 다음과 같은 세 가지 제한 사항이 발생합니다.

- **세션당 한 번에 하나의 호출만 허용.**
  로그는 턴이 아직 실행 중인지 여부를 나타내지 않습니다.
  툴이 아직 실행 중인 세션에 대해 두 번째 호출이 발생하면 일시 정지 후 중단된 상태와 동일한 미해결 툴 호출을 발견하여 응답을 채우게 됩니다. 이후 실제 결과가 두 번째 응답으로 도착하면 읽기 가드가 이를 삭제합니다.
  또한 한 세션에서 두 개의 호출이 동시에 실행되면 메시지가 뒤섞이게 됩니다.
  애플리케이션에서 세션의 호출을 직렬화(serialize)하십시오.
- **새 입력은 일시 정지 상태를 종료함.**
  새 메시지가 수락되면 일시 정지되었던 호출에 응답이 채워집니다.
  그 이후에는 해당 확인을 재개하지 마십시오. 툴 결과가 중복 응답으로 처리됩니다.
  사용자가 거부했음을 기록하려면 새 메시지를 수락하기 전에 직접 호출을 거부 처리하십시오. 자세한 내용은 [Abandoned Pauses](../../tools/confirmation.md#abandoned-pauses)를 참조하십시오.
- **모두 또는 전무(All or nothing).**
  미해결 호출 중 일부에 대한 결과만 가져오는 요청은 전체가 그대로 유지되며, 이후 읽기 가드가 응답과 해당 결과를 프롬프트에서 제외합니다.

::: tip 커뮤니티: Spring AI Session Extensions
커뮤니티 관리 프로젝트인 [Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/)는 턴이 실행 중인지 여부를 세션 로그에 기록합니다.
해당 프로젝트의 [턴 어드바이저](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/)는 세션 어드바이저를 감싸는 형태로 동작합니다.
턴이 실행되는 동안 동일 세션의 두 번째 호출을 거부하고, 다른 인스턴스가 실행 중인 턴을 중단할 수 있게 하며, 확인 대기 중인 툴 호출을 모든 인스턴스에서 재개 가능한 대기(parked) 턴으로 유지합니다.
:::

## 스트리밍 및 스레드 {#_streaming_and_threads}

`stream()` 호출의 경우, 두 어드바이저 모두 `Scheduler`(기본값은 `BaseAdvisor.DEFAULT_SCHEDULER`)에서 세션 읽기 및 쓰기를 실행합니다.
`call()`의 경우 호출 스레드에서 이를 실행하며, `asyncCompaction(true)`가 설정된 비동기 압축만 스케줄러에서 실행됩니다.
스트림에서는 응답의 집계 및 압축이 다시 스케줄러에 발행되므로, 모델의 스트리밍 스레드에서는 아무 작업도 실행되지 않습니다.
스트리밍된 청크에는 `RESPONSE_EVENT_IDS_CONTEXT_KEY`가 포함되지 않습니다.