# 컴팩션(Compaction)

대화가 길어지면 모델의 컨텍스트 윈도우(context window) 크기를 초과하게 됩니다.
컴팩션(Compaction)은 대화의 일관성을 유지하면서 활성 뷰(active view)를 크기에 맞게 줄여줍니다.
컴팩션은 두 가지 추상화를 기반으로 동작합니다. **트리거(trigger)**는 실행 시점을 결정하고, **전략(strategy)**은 뷰에서 제외할 대상을 결정합니다.

## 엔트리 포인트 {#_entry_point}

`SessionService.compact(id, trigger, strategy)`는 활성 뷰를 대상으로 트리거를 평가하고, 트리거가 발동될 때만 전략을 실행합니다.
전략의 결과는 하나의 버전 확인 추가(version-checked append) 작업으로 기록되며, 하나의 `COMPACTION` 경계 이벤트(boundary event) 뒤에 요약 이벤트들이 이어집니다. 뷰에서 제외될 항목이 없다면 아무것도 기록되지 않습니다.
로그는 절대 수정되지 않습니다. 경계 이벤트는 그 시점부터 뷰를 구성할 이벤트들을 지정합니다.

```java
CompactionResult result = sessionService.compact(sessionId,
        new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

result.isUnchanged();           // 뷰에서 제외된 항목이 없으며, 아무것도 기록되지 않음
result.coveredEvents();         // 뷰에서 제외된 이벤트; 로그에는 그대로 남아 있음
result.pinnedEvents();          // 뷰의 맨 처음에 유지됨: 시스템 프롬프트, 프리앰블(preamble), 이전 요약
result.preservedEvents();       // 그대로 보존된 최근 이벤트
result.summary();               // 메시지 형태의 요약 턴; 일반 윈도우인 경우 비어 있음
result.tokensEstimatedSaved();  // 요약을 제외한 예상 절약 토큰 수

// 무조건 컴팩션 수행
sessionService.compact(sessionId, request -> true, strategy);
```

`ChatClient`를 사용할 때 [`SessionTurnAdvisor`](./chat-client.md)는 호출이 반환된 후 자동으로 `compact`를 호출하므로, 애플리케이션에서 직접 호출하는 일은 거의 없습니다.

![컴팩션 타입](/spring-ai/session/session-compaction-classes.svg)

![컴팩션 패스 과정](/spring-ai/session/session-compaction-sequence.svg)

## 트리거 {#_triggers}

`CompactionTrigger`는 `CompactionRequest`(세션, 해당 활성 뷰, 뷰의 턴 수)를 기반으로 실행 여부를 결정하는 함수형 인터페이스입니다.

```java
// 뷰에 20개 이상의 턴이 있는 경우: 합성되지 않은 순수 사용자 메시지만 계산
new TurnCountTrigger(20);

// 뷰의 예상 토큰 수가 4000에 도달한 경우
TokenCountTrigger.builder().threshold(4000).build();
TokenCountTrigger.builder().threshold(4000).tokenCountEstimator(myEstimator).build();

// 여러 조건 중 하나라도 충족되는 경우
CompositeCompactionTrigger.anyOf(new TurnCountTrigger(20), TokenCountTrigger.builder().threshold(4000).build());
```

`TokenCountTrigger`는 토큰 예산(token budget)에서 사용하는 것과 동일한 측정 방식인 `TokenCountEstimator`(기본값은 JTokkit)를 사용하여 모델로 전송되는 내용(가장 최근에 저장된 시스템 메시지, 요약본, 대화 내용)을 계산하므로, 임계값(threshold)과 예산은 동일한 단위로 표현됩니다.

## 윈도우 전략 {#_the_window_strategy}

`WindowCompactionStrategy`는 최근 대화를 뷰에 유지하고 나머지는 제외(cover)합니다.
`CompactionWindow`는 유지할 크기(마지막 이벤트 수, 마지막 턴 수, 또는 토큰 예산에 맞는 크기)를 지정합니다.

```java
WindowCompactionStrategy.builder().lastEvents(20).build();     // 기본 윈도우: 마지막 20개 이벤트
WindowCompactionStrategy.builder().lastTurns(10).build();      // 마지막 10개 턴
WindowCompactionStrategy.builder().tokenBudget(4000).build();  // 예상 토큰 4000개에 들어가는 크기

WindowCompactionStrategy.builder()
    .window(CompactionWindow.lastTurns(10))
    .tokenCountEstimator(myEstimator)                           // 토큰 예산 및 절약 토큰 추정에 사용
    .build();
```

| 윈도우 | 유지 대상 | 적합한 사용처 |
| --- | --- | --- |
| `lastEvents(n)` | 마지막 `n`개의 대화 이벤트 | 예측 가능하고 오버헤드가 없는 윈도우가 필요할 때 |
| `lastTurns(n)` | 마지막 `n`개의 완전한 턴(대화 형태를 그대로 반영하므로, 짧은 10개 턴과 도구 호출이 많은 10개 턴 모두 동일하게 10개로 계산됨) | 턴 단위로 구조화된 대화 |
| `tokenBudget(maxTokens)` | 고정(pinned) 이벤트의 토큰을 차감한 후, 예상 토큰이 예산에 맞는 연속된 접미사(suffix) 형태의 가장 최신 이벤트들 | 엄격한 컨텍스트 윈도우 제한이 필요할 때 |

### 단일 패스 동작 방식 {#_one_pass}

어떤 윈도우를 사용하든 단일 패스(pass)는 동일한 방식으로 동작합니다.

![윈도우 전략이 분할 지점을 선택하는 방식](/spring-ai/session/session-compaction-activity.svg)

1. 가장 최근에 저장된 시스템 메시지가 뷰의 맨 앞에 고정(pinned)되며 절대 요약되지 않습니다.
   그보다 이전에 저장된 모든 시스템 메시지는 대체(superseded)되며, 위치가 어디든(심지어 유지되는 윈도우 내부라도) 분할(cut)이 일어나는 패스에서 뷰를 벗어납니다.
2. 첫 번째 턴 이전의 이벤트인 사전 시드 프리앰블(pre-seeded preamble) 역시 고정됩니다.
3. 요약기(summarizer)가 없으면 이전 패스에서 남긴 요약이 고정되어 그대로 이어집니다. 요약기가 있으면 이전 요약으로서 새 요약기에 전달되고 새 요약에 의해 제외(covered)됩니다.
4. 윈도우는 턴들 사이의 원시 분할 지점(raw cut)을 제공합니다.
   턴이 쪼개지지 않도록 분할 지점은 다음 턴의 시작 위치로 앞으로 이동하며, 모든 대화가 제외될 위기인 경우에는 가장 최신 턴으로 뒤로 이동하므로 최신 턴 하나만으로도 윈도우를 초과하더라도 해당 턴은 유지됩니다.
5. 분할 지점 이전의 턴들은 뷰에서 제외(covered)되고, 나머지는 보존(preserved)됩니다.

고정된 이벤트는 이벤트 윈도우나 턴 윈도우의 슬롯을 차지하지 않으며, 토큰 예산에서 가장 먼저 차감됩니다.
고정된 이벤트가 대화 공간을 침범하지 않도록 토큰 예산을 적절히 설정하거나, 시스템 프롬프트를 세션 외부에 보관하십시오.

윈도우 유형에 관계없이 다음 두 가지가 보장됩니다.

- **유지되는 윈도우는 반드시 턴의 시작 부분에서 출발합니다.**
  도구 결과나 어시스턴트의 응답은 해당 턴을 시작한 사용자 메시지 없이 단독으로 유지되지 않습니다.
- **가장 최신 턴은 항상 유지됩니다.**
  예를 들어 긴 도구 호출 루프 등으로 인해 최신 턴 하나가 윈도우를 단독으로 초과하더라도 그대로 유지되므로, 컴팩션이 진행 중인 턴을 제외하는 일은 절대 없습니다.
  분할할 수 있는 턴이 없다면 아무것도 제외되지 않으며 요약기도 호출되지 않습니다.

```text
3개 이벤트 윈도우   [u1, a1, u2, a2a, | a2b, u3, a3]   원시 분할 지점이 턴 2의 내부에 위치함
유지되는 형태       [u1, a1, u2, a2a, a2b, | u3, a3]   다음 턴 시작 지점으로 이동됨
```

### 까다로운 케이스들 {#_the_tricky_cases}

`S`는 저장된 시스템 메시지, `U`와 `A`는 사용자와 어시스턴트 메시지, `Σ`는 요약 턴입니다.

| 케이스 | 컴팩션 전 뷰 | 윈도우 | 컴팩션 후 뷰 | 제외됨(Covered) |
| --- | --- | --- | --- | --- |
| 분할 지점이 턴 중간에 걸침 | `U1 A1 U2 A2a A2b U3 A3` | `lastEvents(3)` | `U3 A3` | `U1 A1 U2 A2a A2b` |
| 최신 턴 단독으로 윈도우 초과 | `U1 A1 U2 A2 A3 A4` | `lastEvents(2)` | `U2 A2 A3 A4` | `U1 A1` |
| 전체 히스토리가 크기 초과인 하나의 턴임 | `U1 A1 A2 A3` | `lastEvents(2)` | 변경 없음 | 없음 |
| 세션 중간에 시스템 메시지가 업데이트됨, 분할 불필요 | `S:v1 U1 A1 S:v2 U2 A2` | `lastEvents(20)` | 변경 없음 | 없음 |
| 오래된 턴 안에 시스템 프롬프트가 저장됨 | `U1 S A1 U2 A2 U3 A3` | `lastEvents(2)` | `S U3 A3` | `U1 A1 U2 A2` |
| 시스템 프롬프트가 있는 토큰 예산(11토큰, 턴당 21토큰) | `S U A U A` | `tokenBudget(45)` | `S U A` | 이전 턴 |
| 이전 요약이 있는 요약기 사용 | `Σold U1 A1 U2 A2 U3 A3` | `lastEvents(2)` + 요약기 | `Σnew U3 A3` | `Σold U1 A1 U2 A2` |

네 번째 케이스에서 `S:v1`은 분할에 의해 제외될 때까지 뷰에 남아 있지만, 어드바이저는 어차피 가장 최근에 저장된 시스템 메시지만 사용합니다.
여섯 번째 케이스에서는 시스템 프롬프트의 토큰이 예산에서 먼저 차감되어 34토큰이 남으므로 가장 최신 턴만 들어갈 수 있습니다. 시스템 프롬프트가 없었다면 두 턴(42토큰) 모두 포함될 수 있습니다.

## 뷰에서 제외되는 내용 요약하기 {#session-compaction-summarizer}

`CompactionSummarizer`는 제외된 턴들을 이를 대신할 요약 턴으로 압축합니다. 이때 사용자 "섀도우 프롬프트(shadow prompt)"와 어시스턴트 요약으로 구성되어 모델이 계속해서 사용자/어시스턴트의 교대 구조를 인식할 수 있도록 합니다.
이는 `SummaryRequest`(세션, 기반으로 삼을 이전 요약, 제외된 이벤트들, 연속성을 위한 보존 이벤트들)를 전달받아 요약 턴의 메시지들을 반환하는 함수형 인터페이스입니다.
메시지를 반환하지 않는 요약기는 요청을 거부(decline)한 것으로 간주되어 뷰는 그대로 유지되고 아무것도 기록되지 않으므로, 모델 호출이 실패해도 히스토리가 유실되지 않습니다.

`ChatModelSummarizer`는 `ChatModel`에 롤링 요약(rolling summary)을 요청하며, 더 작은 모델을 사용해야 하는 경우 자체 `ChatOptions`를 지정할 수 있습니다.
이전 요약이 컨텍스트로 다시 제공되므로 각 요약은 이전 요약들을 바탕으로 구축되며, 연속성을 위해 처음 `overlapSize`개의 보존된 이벤트가 인용됩니다. 저장된 시스템 메시지는 절대 포함되지 않습니다.

```java
CompactionStrategy strategy = WindowCompactionStrategy.builder()
    .lastTurns(10)
    .summarizer(ChatModelSummarizer.builder(chatModel)
        .chatOptions(ChatOptions.builder().model("small-model").build())  // 선택 사항: 요약 호출용 옵션
        .overlapSize(2)                             // 연속성을 위해 인용할 보존 이벤트 수; 기본값은 2
        .systemPrompt("...")                        // 선택 사항: 요약 호출의 시스템 프롬프트
        .shadowPrompt("Fasse unser Gespräch zusammen.")  // 선택 사항: 요약 턴을 여는 사용자 메시지
        .eventFormatter(event -> ...)               // 선택 사항: 프롬프트에서 이벤트가 렌더링되는 방식
        .onSummarizationFailure(request -> ...)     // 선택 사항: 호출 실패 또는 빈 응답 시 호출됨
        .build())
    .build();
```

요약 호출은 `ChatModel`로 직접 전달되므로 어드바이저를 거치지 않으며 대화 내용으로도 저장되지 않습니다.

모델 호출이 실패하거나 `null` 또는 빈 응답이 오면 `WARN` 레벨로 로그가 남고 실패 콜백이 호출되며 뷰는 변경되지 않습니다.
모델 호출에서 발생한 예외는 `SessionService.compact` 밖으로 전파되지만, `SessionTurnAdvisor`가 이를 잡아 로그를 남기므로 사용자의 원래 호출은 정상적으로 성공합니다.

`EventText.of(event)`는 토큰 추정과 기본 프롬프트에서 사용하는 이벤트의 한 줄 렌더링 형식(`User: …`, `Assistant: …`, `Assistant [tool calls: name(args)]`, `Tool [responses: name -> data]`)입니다.
따라서 도구 호출과 도구 결과는 둘 다 `null`인 `getText()`가 아니라 전체 렌더링 텍스트를 기준으로 계산됩니다.

## 패스 기록 방식 {#session-compaction-boundary}

전략은 "지금 뷰가 어떤 모습이어야 하는가?"라는 한 가지 질문에 답합니다.
저장소에는 "무엇을 기록해야 하는가?"라는 다른 질문이 던져집니다.
이에 대한 답은 전략에 상관없이 동일한 형태를 가집니다. 페이로드가 `CompactionBoundary`인 하나의 `COMPACTION` 이벤트와 그 뒤를 잇는 요약 메시지당 하나의 합성 `MESSAGE` 이벤트로 구성되며, `appendEvents(sessionId, events, expectedVersion)`를 통해 추가됩니다.

- **뷰는 위치가 아니라 ID로 지정됩니다.**
  경계 이벤트는 고정된 이벤트, 요약 이벤트, 보존된 이벤트의 ID를 뷰 순서대로 나열합니다. 첫 번째 경계 이전에 저장된 고정 시스템 메시지는 이후의 모든 경계 이벤트에 의해 다시 지정됩니다.
- **지정되지 않은 항목은 제외(covered)됩니다.**
  제외된 이벤트는 목록에 나열되지 않으며, `coveredEventCount`와 `tokensEstimatedSaved`가 리포팅을 위해 유지됩니다.
- **뷰는 읽을 때마다 프로젝션(투영)됩니다.**
  `CompactionBoundary.project(log)`는 최신 경계의 ID들을 로그와 대조하여 해석한 다음, 경계 이후의 모든 이벤트를 덧붙입니다.
  경계 자체나 이전 경계 이벤트는 뷰에 포함되지 않습니다.

```text
이전 로그        U1 A1 ⊥1 Σold U2 A2 U3 A3
이전 뷰          Σold U2 A2 U3 A3                 (⊥1이 Σold를 지정하며, U2 A2 U3 A3가 그 뒤를 따름)

lastEvents(2)를 사용한 요약 패스:
  covered   = [Σold U2 A2]      pinned = []      preserved = [U3 A3]      summary = [Σnew]

추가된 내용      ⊥2 {summary: [Σnew], preserved: [U3, A3]}   Σnew

이후 로그        U1 A1 ⊥1 Σold U2 A2 U3 A3 ⊥2 Σnew
이후 뷰          Σnew U3 A3
```

기존의 모든 이벤트는 위치와 내용을 그대로 유지합니다.
`Σold`는 로그에 그대로 남아 있으므로, 이번 패스 이전에 모델에 전달되었던 내용을 계속 보여줍니다.
새 요약은 쓰기 작업이 아니라 프로젝션에 의해 `U3` 앞에 배치됩니다. 즉, 쓰기는 단순한 추가(append) 작업으로 유지되므로 비용이 저렴하고 로그를 충실한 기록으로 보존할 수 있습니다.