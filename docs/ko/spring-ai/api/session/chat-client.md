# ChatClient 연동

`SessionAdvisors`는 세션을 `ChatClient`에 연결해주므로, 애플리케이션 코드에서 수동으로 히스토리를 로드하거나 추가할 필요가 없습니다.
`ChatClient`는 세션을 다루는 하나의 하네스(harness)이며, 자체적으로는 상태를 갖지 않습니다. 어드바이저가 뷰를 읽고 이벤트를 추가하며, 세션이 상태를 유지합니다.
`SessionAdvisors`는 `ChatClient` 호출이 거치는 두 위치 각각에 대해 하나씩, 총 두 개의 어드바이저를 생성합니다.

- `SessionMemoryAdvisor`는 도구 호출 루프(tool-calling loop) 내부에서 각 모델 호출마다 동작합니다.
  활성 뷰(active view)를 프롬프트로 로드하고, 요청의 사용자 메시지 또는 도구 결과와 모델의 응답을 저장합니다.
- `SessionTurnAdvisor`는 루프 외부에서 각 `ChatClient` 호출마다 동작하므로, 루프가 어떻게 종료되었든 해당 호출의 최종 응답을 확인합니다.
  하나의 호출은 사용자 메시지, 도구 라운드, 응답으로 구성된 세션의 한 [턴(turn)](./concepts.md#session-concepts-turn)입니다.
  처음 사용될 때 세션을 생성하고, 모델 라운드 없이 종료된 도구 루프의 결과를 저장하며, 호출이 반환된 후 세션을 압축(compaction)합니다.

각 어드바이저를 등록했을 때 제공되는 기능은 다음과 같습니다.

| 등록 대상 | 제공되는 기능 |
| --- | --- |
| `SessionAdvisors`를 통해 둘 다 등록 | 세션 전체 기능: 히스토리, 압축, 모델 라운드 없이 종료된 루프의 결과 저장. |
| `SessionMemoryAdvisor`만 등록 | 히스토리 제공(압축 미제공), `returnDirect` 도구의 결과는 저장되지 않음. |
| `SessionTurnAdvisor`만 등록 | 대화 내용 없음: 메시지를 저장하지 않음. |

두 어드바이저 모두 `spring-ai-session-advisor`에 포함되어 있으며, 코어 모듈은 `ChatClient`에 대한 의존성이 없습니다.

![도구 호출 루프 주변의 세션 어드바이저](/spring-ai/session/spring-ai-session-advisors.png)

## 어드바이저의 역할 {#_what_the_advisors_do}

![세션 어드바이저를 통한 ChatClient 호출 흐름](/spring-ai/session/session-chat-client-sequence.svg)

매 모델 호출마다 메모리 어드바이저는 다음과 같이 동작합니다.

1. 모든 요청에 반드시 존재해야 하는 `SESSION_ID_CONTEXT_KEY`에서 세션 ID를 확인하고, 세션이 존재하지 않으면 새로 생성합니다.
   어드바이저가 생성한 세션에는 [에이전트 속성](./concepts.md#session-concepts-session)과 같은 `SESSION_METADATA_CONTEXT_KEY`의 메타데이터가 부여됩니다.
2. 설정된 `eventFilter`와 요청별 필터를 병합하여 활성 뷰를 읽으며, 항상 뷰 내에서만 동작합니다. 압축에 포함된 이벤트는 프롬프트에 절대 도달하지 않습니다.
3. 프롬프트를 구성합니다. 저장된 최신 시스템 메시지(있는 경우)와 요청의 시스템 메시지를 먼저 배치(정확히 중복되는 내용은 한 번만 포함)한 다음, 요청에 아직 포함되지 않은 히스토리를 배치하고, 마지막으로 요청의 메시지를 배치합니다.
   도구 루프의 두 번째 라운드부터는 루프의 프롬프트가 지금까지의 턴을 이미 포함하고 있으므로, 그 이전의 히스토리만 앞에 추가됩니다.
4. `MessageFilter`의 조건에 따라 요청의 마지막 사용자 메시지를 저장하거나, 도구 결과는 항상 저장합니다.
5. 모델이 응답한 후 `MessageFilter`의 조건에 따라 응답을 저장합니다. 단, 도구 호출(tool calls)이 포함된 응답은 항상 저장됩니다.

매 `ChatClient` 호출마다 턴 어드바이저는 세션을 찾거나 생성하며, 이전 턴에서 결과 없이 남겨진 도구 호출에 응답합니다. 호출이 반환되면 모델 라운드 없이 종료된 루프의 도구 결과(`returnDirect` 도구 또는 도구 호출 한도 초과)를 저장하고 압축 트리거를 실행합니다.

## 설정 {#_setup}

`SessionAdvisors`는 `ChatClient`가 자체 등록하는 도구 호출 루프를 기준으로 기본 순서에 맞춰 두 어드바이저를 모두 생성합니다. 턴 어드바이저는 루프 외부(`Ordered.HIGHEST_PRECEDENCE + 200`), 메모리 어드바이저는 루프 내부(`HIGHEST_PRECEDENCE + 1000`)에 배치됩니다.

![세션 어드바이저 클래스 구조](/spring-ai/session/session-advisors-classes.svg)

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
        .asyncCompaction(true)                                    // 응답이 반환된 후 압축 수행
        .sessionIdInToolContext(true)                             // 세션 도구가 세션 ID를 찾을 수 있도록 허용
        .memory(memory -> memory.eventFilter(EventFilter.lastN(50)))  // 메모리 어드바이저 커스터마이징
        .build())                                                 // List<Advisor>: 턴 어드바이저, 그 다음 메모리 어드바이저
    .build();

String answer = chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

어드바이저의 순서를 직접 제어하려면 개별적으로 빌드하십시오.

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

압축 트리거와 전략은 함께 설정해야 합니다. 하나만 설정하면 `build()` 호출 시 예외가 발생합니다.
`asyncCompaction(true)`를 설정하면 응답이 반환된 후 어드바이저의 `Scheduler`에서 압축이 실행되므로, 요약 전략을 사용하더라도 응답 지연 시간에 모델 호출 시간이 추가되지 않습니다. 이때 블로킹 호출자의 스레드 로컬(ThreadLocal)이나 리액티브 호출자의 Reactor 컨텍스트 등 보안 컨텍스트를 포함한 호출자의 컨텍스트가 함께 전달됩니다.
하나의 어드바이저에서는 세션당 한 번에 하나의 압축만 실행됩니다. 새 턴의 쓰기 작업이 진행 중인 압축을 추월하더라도 해당 변경 사항은 뷰에 유지되며 동일한 요약으로 완료됩니다. 다른 압축의 경계가 발생하거나 턴이 계속해서 압축을 추월하는 경우에만 다음 턴까지 대기합니다.
압축은 최선형(best-effort)으로 수행되므로, 실패하더라도 로그만 기록되고 응답은 정상적으로 반환됩니다.

`sessionIdInToolContext(true)`를 설정하면 턴 어드바이저가 각 호출의 도구 컨텍스트에 세션 ID를 전달하므로, 호출 시 `toolContext(..)`를 설정하지 않아도 [세션 리콜 도구](./recall.md#session-recall-tool)가 세션 ID를 찾을 수 있습니다.
이 옵션은 기본적으로 비활성화되어 있습니다. 활성화하면 해당 호출의 모든 도구가 세션 ID를 볼 수 있으며, MCP 서버 또한 세션 ID를 요청 메타데이터로 수신하게 됩니다. 자세한 영향은 [도구에 세션 ID 제공하기](./recall.md#session-recall-session-id)를 참고하십시오.

::: info
메모리 어드바이저의 기본 순서는 `ToolCallingAdvisor`의 루프 내부에 위치하므로 라운드마다 한 번씩 실행됩니다.
이는 의도된 동작입니다. 각 라운드의 프롬프트는 세션으로부터 다시 구성되며, 각 라운드의 마지막 메시지와 모델 응답만 저장됩니다.
`SessionMemoryAdvisor`는 `MemoryAdvisor`이므로, `ChatClient`가 자체 등록하는 루프는 자체 히스토리를 끈 상태로 실행되어 시스템 프롬프트와 마지막 도구 결과만 전송합니다. 히스토리가 켜진 상태로 구성된 루프는 지금까지의 턴을 전송하며(로드된 히스토리는 이 내용으로 끝남), 겹치지 않는 이전 히스토리만 앞에 추가됩니다.
메시지는 동일성(identity)이 아닌 내용(content)을 기준으로 비교되므로 저장소에서 메시지 메타데이터를 유지하지 않더라도 정상적으로 검사가 이루어집니다.
시스템 메시지가 없는 요청에 대해 루프가 대체제로 생성하는 빈 시스템 메시지는 전송되지 않습니다.
:::

## 컨텍스트 키 {#session-chat-client-keys}

| 키 | 값 | 용도 |
| --- | --- | --- |
| `SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY` | `"chat_memory_conversation_id"` (`MemoryAdvisor.CONVERSATION_ID`와 동일) | 호출이 실행되는 세션입니다. `SessionAdvisors.session(id)`를 통해 설정합니다. 이 키를 생략하면 서로 다른 사용자의 히스토리가 자동으로 합쳐지는 문제를 방지하기 위해 `IllegalStateException`이 발생합니다. |
| `SessionMemoryAdvisor.SESSION_METADATA_CONTEXT_KEY` | `"chat_memory_session_metadata"` | 어드바이저가 최초 사용 시 생성하는 세션에 적용할 메타데이터 `Map<String, Object>`입니다. 기존 세션의 경우 무시됩니다. `.defaultAdvisors(a -> a.param(SESSION_METADATA_CONTEXT_KEY, Map.of(SessionAttributes.AGENT_NAME, "support")))`와 같이 에이전트 속성을 한 번 설정해 둘 수 있으며, 요청 시 자체 맵을 전달하면 해당 기본값이 통째로 대체됩니다. |
| `SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY` | `"chat_memory_event_filter"` | 어드바이저 설정 위에 병합되는 요청별 `EventFilter`입니다. |
| `SessionMemoryAdvisor.REQUEST_EVENT_ID_CONTEXT_KEY` | `"chat_memory_request_event_id"` | 어드바이저가 설정합니다. 요청의 마지막 사용자 메시지 또는 도구 메시지를 저장한 이벤트의 ID이며, 저장된 메시지가 없으면 존재하지 않습니다. 전달된 요청이나 `call().chatClientResponse().context()`에서 읽을 수 있습니다. |
| `SessionMemoryAdvisor.RESPONSE_EVENT_IDS_CONTEXT_KEY` | `"chat_memory_response_event_ids"` | 어드바이저가 응답에 설정합니다. 응답의 어시스턴트 메시지를 저장한 이벤트의 ID 목록(`List<String>`)이며, 저장된 메시지가 없으면 빈 목록입니다. |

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

요청의 필터는 `EventFilter.merge`를 통해 어드바이저의 필터와 병합됩니다. 요청 필터의 타입과 윈도우가 우선 적용되고 플래그는 OR 연산으로 합쳐지며, 뷰는 항상 병합에 포함됩니다.
자세한 내용은 [이벤트 필터링](./event-filter.md)을 참고하십시오.

## 저장되는 데이터 {#session-chat-client-stored}

`EventFilter`가 저장된 이벤트 중 어떤 것을 프롬프트로 로드할지 제어한다면, `MessageFilter`는 어떤 메시지를 애초에 저장할지 제어합니다.
필터에 의해 거부된 메시지는 영구 저장되지 않으며, 모델로 나가는 프롬프트에는 영향을 주지 않습니다.

|  | `EventFilter` (읽기 측) | `MessageFilter` (쓰기 측) |
| --- | --- | --- |
| 적용 시점 | 모델 호출 전 히스토리를 로드할 때 | 요청의 메시지 및 응답을 추가할 때 |
| 처리 대상 | 저장된 `SessionEvent` | 저장 대상인 `Message` |
| 거부된 항목 | 로그에는 유지되나 프롬프트에서는 숨겨짐 | 영구적으로 저장되지 않음 |
| 도구 메시지 | 쌍을 이루지 못하고 남겨진 도구 호출이나 결과는 프롬프트에서 제외됨 | 필터 조건과 관계없이 항상 저장됨 |

```java
SessionMemoryAdvisor.builder(sessionService)
    // 빈 응답은 건너뛰면서, "confidential"이 포함된 메시지는 절대 저장하지 않음
    .messageFilter(MessageFilter.containsText("confidential").negate().and(MessageFilter.skipEmptyMessages()))
    .build();
```

| 팩토리 메서드 | 동작 방식 |
| --- | --- |
| `MessageFilter.all()` | 모든 메시지를 저장합니다. |
| `MessageFilter.skipEmptyMessages()` | 텍스트, 도구 호출, 미디어가 없는 어시스턴트 메시지를 건너뜁니다(기본값). 일부 모델은 빈 어시스턴트 메시지가 히스토리로 재전송될 경우 거부합니다. |
| `MessageFilter.byMessageType(types…)` | 지정된 메시지 타입만 저장합니다. |
| `MessageFilter.containsText(keyword)` | 텍스트에 해당 키워드가 포함된 메시지만 대소문자 구분 없이 저장합니다. |

`MessageFilter`는 함수형 인터페이스이며, `and()`, `or()`, `negate()`를 사용하여 필터를 조합할 수 있습니다.
커스텀 필터를 지정하면 기본값을 대체하므로, 빈 메시지 방지 보호 기능을 유지하려면 `skipEmptyMessages()`와 조합하여 사용하십시오.

도구 호출과 도구 결과는 필터 설정과 관계없이 항상 저장됩니다. 둘 중 하나만 존재하면 모든 AI 제공업체(Provider)에서 거부하는 잘못된 프롬프트가 되기 때문입니다.
프롬프트에서 도구 트래픽을 제외하려면 저장 시점이 아닌 읽기 시점에 숨겨야 합니다. 그러면 어드바이저가 결과가 없는 도구 호출을 자동으로 제외합니다.

```java
SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.builder().messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT)).build())
    .build();
```

## 도구 호출 무결성 {#session-chat-client-integrity}

모든 제공업체는 도구 호출이 포함된 어시스턴트 메시지 뒤에 해당 호출에 응답하는 도구 메시지가 바로 이어지지 않는 프롬프트를 거부합니다.
어드바이저는 로그를 직접 수정하지 않고도 양쪽 끝단에서 이러한 문제를 방지합니다.

- **윈도우를 통한 턴의 온전성 유지.**
  저장소는 `lastN` 윈도우 범위를 해당 턴의 시작 지점까지 확장하므로, 도구 결과 없이 도구 호출만 단독으로 읽히는 일이 없습니다.
- **읽기 가드(Read Guard).**
  히스토리를 로드한 후, 바로 뒤따르는 도구 메시지에 의해 모든 호출이 응답되지 않은 어시스턴트 도구 호출은 프롬프트에서 제외되며, 앞선 호출에 대응하지 않는 도구 메시지도 프롬프트에서 제외됩니다.
  어드바이저는 `TOOL` 이벤트를 숨기는 `messageTypes` 필터나 중간에 실패한 루프 등 예상되는 원인을 `WARN` 로그로 남깁니다.
- **쓰기 측 처리.**
  도구 호출과 도구 결과는 항상 저장됩니다.
  호출 후 모델 라운드 없이 종료되는 루프(`returnDirect` 도구 또는 도구 호출 한도 초과)는 자체적으로 결과를 저장하지 않습니다.
  이 경우 `SessionTurnAdvisor`가 결과를 저장합니다. 즉, 직접 반환된 결과를 저장하거나, 한도 초과의 경우 실행된 호출의 결과, 한도를 초과한 호출에 대한 위반 내용, 그리고 그 이후 호출에 대한 메모를 저장합니다.
- **이전 턴에서 미완료로 남겨진 호출 처리.**
  한 턴이 도구 호출만 저장되고 결과가 없는 상태로 끝날 수 있습니다. 예를 들어 [확인이 필요한 도구 호출](../tools/tool-call-confirmation.md)에서 루프가 일시 중지되었는데 사용자가 결정 대신 새 메시지를 보냈거나, 응답이 저장된 후 루프가 실패한 경우입니다.
  다음 턴이 시작될 때 `SessionTurnAdvisor`는 로그에서 이러한 각 호출에 대해 `SessionTurnAdvisor.UNANSWERED_TOOL_RESULT`("No result was recorded for this tool call.")로 응답을 기록합니다. 이를 통해 모델은 호출 내역을 인식할 수 있으며, 읽기 가드가 항목을 제외하지 않게 됩니다.
  이 텍스트는 로그가 파악하고 있는 정보만을 명시합니다. 즉, 실패한 루프 이후에도 도구가 실제로 실행되었을 가능성을 배제하지 않습니다.
  확인 절차를 재개할 때처럼 해당 호출에 대한 결과를 직접 전달하는 요청은 그대로 유지됩니다.
  쓰기 작업에는 버전 검사가 적용되므로 다른 작성자가 먼저 결과를 저장한 경우 아무것도 추가되지 않습니다.

로그 기록 방식으로 인해 다음과 같은 세 가지 제약 사항이 따릅니다.

- **세션당 한 번에 하나의 호출만 허용.**
  로그만으로는 특정 턴이 아직 실행 중인지 여부를 알 수 없습니다.
  도구가 아직 실행 중인 세션에서 두 번째 호출이 발생하면 중단된 일시 중지 상태와 동일하게 미응답 도구 호출을 발견하고 이에 응답을 기록해 버립니다. 이후 실제 결과가 두 번째 응답으로 도착하면 읽기 가드가 이를 누락 처리합니다.
  또한 단일 세션에서 두 개의 호출이 동시에 실행되면 메시지가 뒤섞입니다.
  따라서 애플리케이션 레벨에서 세션의 호출을 순차적으로 직렬화(serialize)해야 합니다.
- **새 입력이 들어오면 일시 중지 상태가 종료됨.**
  새 메시지가 수락되면 일시 중지되었던 호출에 대한 미응답 처리가 완료됩니다.
  그 이후에는 해당 확인 절차를 다시 재개하지 마십시오. 전달된 도구 결과가 중복 응답으로 처리됩니다.
  사용자의 거부 의사를 기록하려면 새 메시지를 수락하기 전에 직접 해당 호출을 거부(deny) 처리해야 합니다. 자세한 내용은 [중단된 일시 중지](../tools/tool-call-confirmation.md#abandoned-pauses)를 참고하십시오.
- **전부 또는 전무(All or Nothing).**
  열려 있는 호출 중 일부에 대한 결과만 포함된 요청은 전체가 그대로 유지되며, 이후 읽기 가드가 프롬프트에서 해당 응답과 결과들을 제외합니다.

## 스트리밍 및 스레드 {#_streaming_and_threads}

두 어드바이저 모두 `call()` 및 `stream()` 호출 시 세션 읽기 및 쓰기 작업을 `Scheduler`(기본값: `BaseAdvisor.DEFAULT_SCHEDULER`)에서 실행합니다.
스트림 방식에서는 응답 집계와 압축 작업이 스케줄러로 다시 발행되므로 모델의 스트리밍 스레드에서는 어떠한 작업도 실행되지 않습니다.
스트리밍된 청크(chunk)에는 `RESPONSE_EVENT_IDS_CONTEXT_KEY`가 포함되지 않습니다.