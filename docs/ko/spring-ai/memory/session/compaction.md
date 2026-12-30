# 컴팩션(Compaction)

대화가 길어지면 모델의 컨텍스트 윈도우(context window)를 초과하게 됩니다.
컴팩션(Compaction)은 대화의 일관성을 유지하면서 활성 뷰(active view)를 크기에 맞게 줄여줍니다.
컴팩션은 두 가지 추상화를 기반으로 동작합니다. **트리거(trigger)**는 실행 시점을 결정하고, **전략(strategy)**은 뷰에서 제외할 대상을 결정합니다.

## 진입점 {#_entry_point}

`SessionService.compact(id, trigger, strategy)`는 활성 뷰를 대상으로 트리거를 평가하고, 트리거가 발동할 때만 전략을 실행합니다.
전략의 결과는 한 번의 버전 검사 추가(version-checked append)를 통해 하나의 `COMPACTION` 경계(boundary) 이벤트와 그 뒤를 잇는 요약 이벤트들로 기록됩니다. 뷰에서 제외될 항목이 없으면 아무것도 기록되지 않습니다.
로그는 절대 수정되지 않으며, 경계 이벤트가 그 시점부터 뷰를 구성하는 이벤트들을 지정합니다.

```java
CompactionResult result = sessionService.compact(sessionId,
        new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

result.isUnchanged();           // 뷰에서 제외된 항목이 없으며 아무것도 기록되지 않음
result.coveredEvents();         // 뷰에서 제외된 이벤트 목록(로그에는 그대로 유지됨)
result.pinnedEvents();          // 뷰의 맨 처음에 유지됨: 시스템 프롬프트, 프리앰블(preamble), 이전 요약
result.preservedEvents();       // 그대로 보존된 최근 이벤트 목록
result.summary();               // 메시지 형태의 요약 턴(일반 윈도우의 경우 비어 있음)
result.tokensEstimatedSaved();  // 요약을 제외한 추정 절약 토큰 수

// 무조건 컴팩션 실행
sessionService.compact(sessionId, request -> true, strategy);
```

`ChatClient`를 사용할 때 [`SessionTurnAdvisor`](./chat-client.md)는 호출이 반환된 후 자동으로 `compact`를 호출하므로 애플리케이션에서 직접 호출할 일은 거의 없습니다.

![The compaction types](/spring-ai/session/session-compaction-classes.svg)

![A compaction pass](/spring-ai/session/session-compaction-sequence.svg)

## 트리거 {#_triggers}

`CompactionTrigger`는 세션, 세션의 활성 뷰, 뷰의 턴 수를 담고 있는 `CompactionRequest`를 기반으로 결정을 내리는 함수형 인터페이스입니다.

```java
// 뷰에 20개 이상의 턴이 있는 경우: 합성되지 않은 실제 사용자 메시지만 카운트됨
new TurnCountTrigger(20);

// 뷰의 추정 토큰 수가 4000에 도달하는 경우
TokenCountTrigger.builder().threshold(4000).build();
TokenCountTrigger.builder().threshold(4000).tokenCountEstimator(myEstimator).build();

// 여러 조건 중 하나라도 만족하는 경우
CompositeCompactionTrigger.anyOf(new TurnCountTrigger(20), TokenCountTrigger.builder().threshold(4000).build());
```

`TokenCountTrigger`는 `TokenCountEstimator`(기본값은 JTokkit)를 사용하여 모델로 전송되는 내용, 즉 가장 최근에 저장된 시스템 메시지, 요약 및 대화의 토큰을 계산합니다. 이는 토큰 예산(token budget)에서 사용하는 것과 동일한 측정 방식이므로 임계값(threshold)과 예산이 동일한 단위로 표현됩니다.

## 윈도우 전략 {#_the_window_strategy}

`WindowCompactionStrategy`는 최근 대화를 뷰에 유지하고 나머지는 커버(cover)하여 제외합니다.
`CompactionWindow`는 유지할 양을 지정하며, 마지막 이벤트 기준, 마지막 턴 기준, 또는 토큰 예산에 맞추는 방식이 있습니다.

```java
WindowCompactionStrategy.builder().lastEvents(20).build();     // 기본 윈도우: 마지막 20개 이벤트
WindowCompactionStrategy.builder().lastTurns(10).build();      // 마지막 10개 턴
WindowCompactionStrategy.builder().tokenBudget(4000).build();  // 추정 토큰 4000개에 맞는 분량

WindowCompactionStrategy.builder()
    .window(CompactionWindow.lastTurns(10))
    .tokenCountEstimator(myEstimator)                           // 토큰 예산 및 절약 추정치 계산용
    .build();
```

| 윈도우 | 유지 대상 | 적합한 사용 사례 |
| --- | --- | --- |
| `lastEvents(n)` | 마지막 `n`개의 대화 이벤트 | 예측 가능하고 비용이 들지 않는 윈도우 |
| `lastTurns(n)` | 마지막 `n`개의 완전한 턴(대화의 형태를 따름: 짧은 턴 10개와 도구 호출이 많은 턴 10개 모두 동일하게 10개로 계산됨) | 턴 구조로 이루어진 대화 |
| `tokenBudget(maxTokens)` | 고정된 이벤트(pinned events)의 토큰을 제외한 후, 예산에 맞는 추정 토큰을 가진 가장 최신 이벤트들(연속된 접미사 형태) | 엄격한 컨텍스트 윈도우 제한이 필요한 경우 |

### 1회 패스 동작 방식 {#_one_pass}

윈도우 종류와 관계없이 컴팩션 패스(pass)는 동일한 작업을 수행합니다:

![How the window strategy chooses the cut](/spring-ai/session/session-compaction-activity.svg)

1. 가장 최근에 저장된 시스템 메시지는 뷰의 맨 앞에 고정(pinned)되며 절대 요약되지 않습니다.
   그보다 앞서 저장된 모든 시스템 메시지는 대체(supersede)되며, 잘라내는 패스가 실행될 때 위치와 상관없이(유지되는 윈도우 내부에 있더라도) 뷰에서 제외됩니다.
2. 첫 번째 턴 이전의 이벤트(미리 시딩된 프리앰블)도 함께 고정됩니다.
3. 요약기(summarizer)가 없는 경우, 이전 패스가 남긴 요약이 고정되어 그대로 이어집니다. 요약기가 있는 경우, 이전 요약은 새로운 요약을 생성하기 위해 요약기에 전달되고 새 요약에 의해 커버됩니다.
4. 윈도우는 턴 사이에서 대략적인 잘라내기 지점(raw cut)을 정합니다.
   턴이 쪼개지지 않도록 잘라내기 지점은 다음 턴의 시작 위치로 앞으로 이동합니다. 또한 모든 것을 커버하게 될 경우에는 최신 턴 위치로 뒤로 이동하여, 최신 턴 하나만으로도 윈도우를 초과하더라도 최신 턴은 항상 유지됩니다.
5. 잘라내기 지점 이전의 턴들은 뷰에서 제외(covered)되고, 나머지 턴들은 유지(preserved)됩니다.

고정된 이벤트(pinned events)는 이벤트나 턴 윈도우의 슬롯을 차지하지 않으며, 토큰 예산에서 가장 먼저 차감됩니다.
고정된 이벤트가 대화를 담을 공간을 남겨둘 수 있도록 토큰 예산의 크기를 조정하거나, 시스템 프롬프트를 세션 외부에 두어야 합니다.

어떤 윈도우를 사용하든 두 가지 보장이 따릅니다:

- **유지되는 윈도우는 항상 턴의 시작 부분부터 시작합니다.**
  도구 결과나 어시스턴트의 응답은 해당 턴을 시작한 사용자 메시지 없이 단독으로 유지되지 않습니다.
- **가장 최신 턴은 항상 유지됩니다.**
  긴 도구 호출 루프 등으로 인해 최신 턴 하나만으로 윈도우를 초과하더라도 항상 유지되므로, 컴팩션이 진행 중인 턴을 커버하여 제외하는 일은 절대 없습니다.
  잘라낼 턴이 없는 경우에는 아무것도 커버되지 않으며 요약기도 호출되지 않습니다.

```text
3개 이벤트 윈도우   [u1, a1, u2, a2a, | a2b, u3, a3]   대략적인 잘라내기 지점이 턴 2 내부에 위치함
유지되는 윈도우     [u1, a1, u2, a2a, a2b, | u3, a3]   다음 턴의 시작 지점으로 이동됨
```

### 특수한 케이스 {#_the_tricky_cases}

`S`는 저장된 시스템 메시지, `U`와 `A`는 각각 사용자 및 어시스턴트 메시지, `Σ`는 요약 턴을 나타냅니다.

| 케이스 | 변경 전 뷰 | 윈도우 | 변경 후 뷰 | 커버된 이벤트(Covered) |
| --- | --- | --- | --- | --- |
| 잘라내기 지점이 턴 중간에 걸침 | `U1 A1 U2 A2a A2b U3 A3` | `lastEvents(3)` | `U3 A3` | `U1 A1 U2 A2a A2b` |
| 최신 턴 단독으로 윈도우를 초과함 | `U1 A1 U2 A2 A3 A4` | `lastEvents(2)` | `U2 A2 A3 A4` | `U1 A1` |
| 전체 기록이 하나의 거대한 턴임 | `U1 A1 A2 A3` | `lastEvents(2)` | 변경 없음 | 없음 |
| 세션 도중 시스템 메시지 업데이트(잘라내기 불필요) | `S:v1 U1 A1 S:v2 U2 A2` | `lastEvents(20)` | 변경 없음 | 없음 |
| 이전 턴에 시스템 프롬프트가 저장되어 있음 | `U1 S A1 U2 A2 U3 A3` | `lastEvents(2)` | `S U3 A3` | `U1 A1 U2 A2` |
| 시스템 프롬프트가 포함된 토큰 예산(11토큰, 턴당 21토큰) | `S U A U A` | `tokenBudget(45)` | `S U A` | 더 오래된 턴 |
| 이전 요약이 있는 상태에서 요약기 실행 | `Σold U1 A1 U2 A2 U3 A3` | `lastEvents(2)` + summarizer | `Σnew U3 A3` | `Σold U1 A1 U2 A2` |

네 번째 케이스에서 `S:v1`은 잘라내기를 통해 커버될 때까지 뷰에 남아 있습니다. 어드바이저(advisor)는 어차피 가장 최근에 저장된 시스템 메시지만 사용합니다.
여섯 번째 케이스에서는 시스템 프롬프트의 토큰이 예산에서 먼저 차감되어 34토큰이 남으므로 최신 턴만 포함될 수 있습니다. 시스템 프롬프트가 없었다면 두 턴(42토큰) 모두 포함될 수 있습니다.

## 뷰에서 제외되는 내용 요약하기 {#session-compaction-summarizer}

`CompactionSummarizer`는 커버된 턴들을 이를 대신할 하나의 요약 턴으로 압축합니다. 모델이 사용자/어시스턴트의 교차 방식을 계속 인식할 수 있도록 사용자의 "섀도우 프롬프트(shadow prompt)"와 어시스턴트의 요약으로 구성됩니다.
이는 `SummaryRequest`, 세션, 기반이 될 이전 요약, 커버된 이벤트, 연속성을 위해 보존된 이벤트를 전달받아 요약 턴의 메시지들을 반환하는 함수형 인터페이스입니다.
메시지를 반환하지 않는 요약기는 작업을 거부(decline)한 것으로 처리됩니다. 이때 뷰는 그대로 유지되고 아무것도 기록되지 않으므로, 모델 호출이 실패하더라도 대화 기록이 유실되지 않습니다.

`ChatModelSummarizer`는 롤링 요약(rolling summary)을 생성하기 위해 `ChatModel`을 호출하며, 더 작은 모델을 사용해야 하는 경우 자체 `ChatOptions`를 지정할 수 있습니다.
이전 요약이 컨텍스트로 다시 제공되므로 각 요약은 이전 요약을 바탕으로 작성되며, 연속성을 위해 보존된 이벤트 중 처음 `overlapSize`개의 이벤트가 인용됩니다. 이때 저장된 시스템 메시지는 절대 포함되지 않습니다.

```java
CompactionStrategy strategy = WindowCompactionStrategy.builder()
    .lastTurns(10)
    .summarizer(ChatModelSummarizer.builder(chatModel)
        .chatOptions(ChatOptions.builder().model("small-model").build())  // 선택 사항: 요약 호출 옵션
        .overlapSize(2)                             // 연속성을 위해 인용할 보존 이벤트 수 (기본값: 2)
        .systemPrompt("...")                        // 선택 사항: 요약 호출용 시스템 프롬프트
        .shadowPrompt("Fasse unser Gespräch zusammen.")  // 선택 사항: 요약 턴을 시작하는 사용자 메시지
        .eventFormatter(event -> ...)               // 선택 사항: 프롬프트 내 이벤트 렌더링 방식
        .onSummarizationFailure(request -> ...)     // 선택 사항: 호출 실패 또는 빈 응답 시 호출됨
        .build())
    .build();
```

요약 호출은 `ChatModel`로 직접 전달됩니다. 어떤 어드바이저도 이를 보지 못하며 대화 내용으로 저장되지도 않습니다.

모델 호출이 실패하거나 응답이 null 또는 공백인 경우 `WARN` 레벨로 로그가 기록되고, 실패 콜백이 호출되며, 뷰는 변경되지 않습니다.
요약기는 실패한 모델 호출의 예외를 내부에서 처리하므로 예외가 외부로 전파되지 않습니다.
패스의 다른 부분(예: 자체 작성한 전략이나 요약기)에서 발생한 예외는 `SessionService.compact` 외부로 전파되지만, `SessionTurnAdvisor`가 이를 잡아 로그를 남기므로 사용자의 호출은 정상적으로 성공합니다.

`EventText.of(event)`는 토큰 추정과 기본 프롬프트에서 사용하는 이벤트의 한 줄 렌더링 형식입니다(`User: …`, `Assistant: …`, `Assistant [tool calls: name(args)]`, `Tool [responses: name -> data]`).
따라서 도구 호출과 도구 결과는 `null`을 반환하는 `getText()` 대신 전체 렌더링 텍스트를 기준으로 토큰을 계산합니다.

## 패스 기록 방식 {#session-compaction-boundary}

전략은 "지금 뷰가 어떤 모습이어야 하는가?"라는 한 가지 질문에 답합니다.
저장소(store)에는 "무엇을 써야 하는가?"라는 또 다른 질문이 주어집니다.
전략과 상관없이 그에 대한 답은 항상 동일한 형태를 가집니다. 바로 페이로드가 `CompactionBoundary`인 하나의 `COMPACTION` 이벤트와 그 뒤를 잇는 요약 메시지당 하나의 합성 `MESSAGE` 이벤트이며, `appendEvents(sessionId, events, expectedVersion)`를 통해 추가됩니다.

- **뷰는 위치가 아니라 ID로 지정됩니다.**
  경계 이벤트는 뷰 순서대로 고정된 이벤트, 요약 이벤트, 보존된 이벤트의 ID를 나열합니다. 첫 번째 경계 이전에 저장된 고정 시스템 메시지는 이후의 모든 경계 이벤트에서 다시 지정됩니다.
- **지정되지 않은 항목은 커버(제외)됩니다.**
  커버된 이벤트는 목록에 나열되지 않으며, `coveredEventCount`와 `tokensEstimatedSaved`는 리포팅을 위해 보관됩니다.
- **뷰는 읽을 때마다 프로젝션(투영)됩니다.**
  `CompactionBoundary.project(log)`는 로그를 기준으로 최신 경계 이벤트의 ID들을 확인한 후 경계 뒤에 오는 모든 이벤트를 추가합니다.
  경계 이벤트 자체나 이전 경계 이벤트는 뷰에 포함되지 않습니다.

```text
변경 전 로그    U1 A1 ⊥1 Σold U2 A2 U3 A3
변경 전 뷰      Σold U2 A2 U3 A3                 (⊥1은 Σold를 가리키며, U2 A2 U3 A3가 그 뒤를 따름)

lastEvents(2)를 사용하는 요약 패스:
  covered   = [Σold U2 A2]      pinned = []      preserved = [U3 A3]      summary = [Σnew]

추가된 내용     ⊥2 {summary: [Σnew], preserved: [U3, A3]}   Σnew

변경 후 로그    U1 A1 ⊥1 Σold U2 A2 U3 A3 ⊥2 Σnew
변경 후 뷰      Σnew U3 A3
```

기존의 모든 이벤트는 해당 위치와 내용을 그대로 유지합니다.
`Σold`는 로그에 남아 있으므로 이번 패스 이전에 모델에 전달되었던 내용을 계속 보여줍니다.
새로운 요약은 쓰기 작업이 아니라 프로젝션(projection)에 의해 `U3` 앞에 배치됩니다. 쓰기 작업은 단순 추가(append) 방식으로 처리되어 비용이 저렴하고 로그를 충실한 기록으로 유지할 수 있습니다.