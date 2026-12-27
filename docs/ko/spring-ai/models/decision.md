---
title: "결정 모델"
---

# 결정 모델 {#_title}

애플리케이션 내의 수많은 결정은 '예' 또는 '아니오', 소수의 카테고리 중 하나, 척도(scale) 상의 한 단계와 같이 미리 알려진 소규모의 가능한 결과 집합을 가집니다.
챗 모델(chat model)에 이를 물어볼 수도 있지만, 자유 형식 텍스트로 응답하므로 해당 텍스트를 신뢰할 수 있는 '예' 또는 '아니오'로 직접 변환해야 합니다.
결정 모델(decision model)은 바로 이러한 결정을 위해 만들어졌습니다.
가능한 결과를 정의하면 모델이 그중 하나를 선택하고 각 결과가 얼마나 유력한지(확률이 어느 정도인지) 알려줍니다.

이로 인해 결정 모델은 고객 메시지를 주제별로 분류하여 적절한 팀에 전달하는 등의 분류(classification) 작업에 매우 적합합니다.
또한 프롬프트 인젝션(prompt injection)이 챗 모델에 도달하기 전에 차단하거나, 검색된 문서에서 뒷받침되지 않는 챗 답변을 감지하는 등의 가드레일(guardrail) 역할로도 잘 동작합니다.
뿐만 아니라 고객이 제품 파손을 신고했는지 확인하거나 고객 만족도를 파악하는 등 일상적인 비즈니스 로직을 처리하는 데에도 유용합니다.

결정 모델은 동일한 작업을 수행하는 챗 모델보다 일반적으로 더 빠르고 비용이 저렴합니다.
각 결과의 가능성(확률)을 보고하므로, 애플리케이션은 모델이 어느 정도로 확신할 때 답변에 따라 동작할지 결정할 수 있습니다.

결정 모델은 규칙 엔진(rule engine)이 아닌 머신러닝 모델이므로, 답변이 결정론적(deterministic)이지 않으며 틀릴 수도 있습니다.
각 결정마다 답변이 틀렸을 때 어떤 일이 일어날지 고려해야 합니다.
오류로 인한 비용이 큰 경우에는 사람이 답변을 검토하도록 하거나 안전한 기본값을 사용하세요.

## 빠른 시작 {#_quick_start}

[사용 가능한 구현체](#available-implementations) 중 하나를 선택하고 해당 Spring Boot 스타터를 추가하세요.
결정 모델을 사용해 보는 가장 빠른 방법은 Ollama입니다.
로컬 머신에서 실행되며 API 키가 필요하지 않습니다.
Ollama 0.40.4 이상 버전을 설치하고 시작한 다음, 프로젝트에 Spring AI Ollama 스타터를 추가하세요.

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 Ollama 통합의 기본 결정 모델인 `d1-omni:600m`을 가져옵니다(pull).

```shellscript
ollama pull d1-omni:600m
```

Spring AI는 `spring.ai.ollama.init.pull-model-strategy=when_missing` 설정을 통해 애플리케이션 시작 시 모델을 자동으로 가져올 수도 있습니다.
자세한 내용은 [모델 자동 풀링](../integrations/models/ollama/decision.md#auto-pulling-models)을 참조하세요.

스타터는 `DecisionModel` 빈을 생성합니다.
이를 주입하고 질문을 전달해 보세요.

```java
@Service
class SupportTriage {

    private final DecisionModel decisionModel;

    SupportTriage(DecisionModel decisionModel) {
        this.decisionModel = decisionModel;
    }

    void triage() {
        DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
            .text("My new headphones arrived yesterday, but the left side doesn't work. Can I get my money back?")
            .question("defect", YesNoQuestion.builder()
                .text("Does the customer report a defect?")
                .whenYes("Part of the item does not work as it should")
                .whenNo("The item works, and the message is about something else")
                .build())
            .question("topic", ChoiceQuestion.builder()
                .text("What is the message about?")
                .option("delivery", "Where an order is, or when it will arrive")
                .option("product", "A problem with an item the customer received")
                .option("account", "Login, address or payment details")
                .option("other", "None of the above")
                .build())
            .question("satisfaction", ScoreQuestion.of("How satisfied is the customer?", "unhappy", "neutral", "happy"))
            .build());

        boolean defect = response.getYesNo("defect").isYes();
        String topic = response.getChoice("topic").getValue();
        int satisfaction = response.getScore("satisfaction").getNearestLevel();
    }

}
```

이 프롬프트는 고객 메시지에 대해 각 종류별로 하나씩, 이름이 지정된 3가지 질문을 던집니다.
응답에는 각 질문에 대한 하나의 답변이 포함됩니다.
이 페이지의 나머지 부분에서는 각 요소를 설명하며, 프로바이더 페이지에서도 동일한 예제를 사용합니다.

다음 다이어그램은 예제 전체를 보여줍니다. 입력과 3개의 질문이 포함된 프롬프트, 모델이 각 가능한 결과에 대해 보고한 확률이 포함된 답변, 그리고 코드에서 각 답변으로부터 읽어오는 값을 나타냅니다.
확률 및 코드가 결과를 처리하는 방식은 예시입니다.

![지원 트리아지 예시: 입력 1개, 질문 3개, 결정 모델 호출 1회, 확률이 포함된 답변 3개, 코드에서 읽어오는 값](/spring-ai/decision/decision-triage-example.svg)

## 질문하기 {#_asking_questions}

`DecisionPrompt`는 입력과 이에 대해 물어볼 질문들, 그리고 선택적으로 호출 설정을 담습니다.

![프롬프트](/spring-ai/decision/decision-request-classes.svg)

텍스트 하나와 한두 개의 질문만 있는 경우, 프롬프트를 직접 빌드할 필요가 없으므로 `call(String, Map)`을 사용하는 것이 더 간결합니다.

```java
DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

### 질문 {#_questions}

질문에는 세 가지 종류가 있으며, 모든 프로바이더가 세 가지를 모두 지원합니다.

| 질문 | 질문 내용 | 답변 |
| --- | --- | --- |
| `YesNoQuestion` | 어떤 내용이 참인지 여부. 선택 사항인 `whenYes` 및 `whenNo` 기준을 통해 무엇을 '예'와 '아니오'로 간주할지 지정합니다. | '예'에 대한 확률을 포함하는 `YesNoAnswer`. |
| `ChoiceQuestion` | 제공된 옵션 중 어떤 것이 입력에 적합한지. 각 옵션에는 이름과 선택적으로 설명이 포함됩니다. | 선택된 옵션을 포함하는 `ChoiceAnswer`, 프로바이더가 보고하는 경우 각 옵션의 확률도 포함됩니다. |
| `ScoreQuestion` | `unhappy`, `neutral`, `happy`와 같이 순서가 있는 척도의 어느 단계가 입력에 적합한지. 각 단계에는 레이블과 선택적으로 설명이 포함됩니다. | 기대 단계(expected level)를 포함하는 `ScoreAnswer`, 프로바이더가 보고하는 경우 각 단계의 확률도 포함됩니다. |

`DecisionQuestion`과 `DecisionAnswer`는 봉인된 인터페이스(sealed interface)입니다.
질문이나 답변에 대해 `switch` 문을 사용하면 모든 종류를 다룰 수 있으며, 컴파일러가 누락된 케이스가 없는지 확인합니다.

더 신뢰할 수 있는 답변을 얻는 데 도움이 되는 팁은 다음과 같습니다.

- 코드가 다음 단계에서 무엇을 수행하는지에 따라 질문의 종류를 선택하세요.
  코드가 두 갈래 경로 중 하나를 선택할 때는 `YesNoQuestion`을, 여러 경로 중 하나를 선택할 때는 `ChoiceQuestion`을, 우선순위와 같은 단계가 필요할 때는 `ScoreQuestion`을 사용하세요.
- 이름만으로는 여러 가지로 해석될 수 있는 경우 설명을 추가하세요.
  예제에서 `product` 옵션만으로는 제품에 대한 모든 질문을 의미할 수 있으므로, 고객이 받은 제품에 문제가 있는 경우를 의미한다는 설명을 추가했습니다.
  `whenYes`와 `whenNo` 기준도 예/아니오 질문에 대해 동일한 역할을 합니다.
- 하나의 광범위한 질문보다는 여러 개의 구체적인 질문을 하세요.
  프로바이더는 동일한 입력에 대해 한 번의 호출로 모든 질문에 답변하므로, 세 번째 질문을 추가하는 비용은 호출을 세 번 하는 것보다 훨씬 저렴하며 각 답변은 고유한 임계값을 유지합니다.
- 결정에 필요한 내용만 전송하세요.
  짧은 메시지나 몇 개의 관련 필드만 보내는 것이 전체 고객 레코드나 긴 대화 내용을 보내는 것보다 더 명확한 답변을 제공합니다.
- 실제 프로덕션에 적용하기 전에 결정하기 어려운 입력을 포함하여 실제 입력을 대상으로 질문을 테스트해 보세요.
  확률이 `0.5` 부근에 머물거나 여러 옵션에 고르게 분산되어 있다면 문구를 변경하여 다시 시도해 보세요.

답변은 질문과 동일한 순서로 반환됩니다.
`Map.of(…)`는 순서를 보장하지 않으므로 순서가 중요한 경우 빌더에 질문을 하나씩 추가하거나 `LinkedHashMap`을 사용하세요.

### 입력 {#_inputs}

입력(input)은 질문이 다루는 대상입니다.
`DecisionInput`은 세 가지 종류의 입력을 제공하며, `DecisionPrompt` 빌더에는 각각에 해당하는 메서드가 있습니다.

| 입력 | 사용 용도 |
| --- | --- |
| `text(String)` | 고객 메시지와 같은 일반 텍스트. 이미지가 포함된 텍스트의 경우 `content(MessagePart...)`를 사용합니다. 챗 메시지와 동일하게 `TextPart` 뒤에 `MediaPart`가 오는 등의 콘텐츠 파트를 지원합니다. |
| `fields(Map)` | 고객 메시지와 고객의 주문 수량처럼 이름이 지정된 필드로 구성된 입력. 모델은 각 값을 필드 이름과 함께 수신하므로 각 값이 무엇을 의미하는지 파악할 수 있습니다. 값으로는 문자열, 숫자, 불리언, null, 맵 및 리스트를 사용할 수 있습니다. 최상위 필드는 이미지와 같은 콘텐츠 파트를 담을 수도 있습니다. 필드 순서를 유지하려면 `LinkedHashMap`을 사용하세요. |
| `conversation(List<Message>)` | `ChatModel`이 받는 것과 동일한 `Message` 타입으로 구성된 대화. 마지막 어시스턴트 답변이 정확한지 확인하는 등 주고받은 대화 내용을 검사할 때 사용합니다. |

모든 종류의 입력에 대해 `call(DecisionInput, Map)`은 `call(String, Map)`과 동일하게 동작합니다.

```java
Map<String, Object> customer = new LinkedHashMap<>();
customer.put("message", "This is the third time my order arrives late.");
customer.put("orders", 12);
customer.put("late_deliveries", 3);

DecisionResponse repeated = decisionModel.call(DecisionInput.fields(customer),
        Map.of("repeated", YesNoQuestion.of("Does the customer say that the problem happened before?")));

// 예상 결과: no, 어시스턴트가 반품이 아닌 배송 날짜에 대해 이야기하고 있기 때문입니다.
DecisionResponse answered = decisionModel.call(
        DecisionInput.conversation(List.of(
            new UserMessage("Can I return the headphones?"),
            new AssistantMessage("Your order will arrive on Friday."))),
        Map.of("answered", YesNoQuestion.of("Does the last assistant message answer the user's question?")));
```

모든 프로바이더가 모든 종류의 입력이나 콘텐츠 파트(예: 이미지)를 지원하는 것은 아닙니다.
자세한 내용은 프로바이더 페이지를 참조하세요.

### 옵션 {#_options}

`DecisionOptions`는 사용할 모델과 같은 호출 설정을 담습니다.
프롬프트에 이를 설정하여 한 번의 호출에 대해 모델의 기본 설정을 재정의할 수 있습니다.
예를 들어 Ollama의 경우 한 번의 호출에 더 큰 모델을 사용할 수 있습니다.

```java
DecisionPrompt prompt = DecisionPrompt.builder()
    .text("Where is my order? I ordered it two weeks ago.")
    .question("topic", ChoiceQuestion.of("What is the message about?",
            "delivery", "product", "account", "other"))
    .options(DecisionOptions.builder().model("d1-omni:2b").build())
    .build();
```

옵션은 불변(immutable)입니다.
`mutate()`는 기존 값에서 시작하는 빌더를 반환하며, `combineWith(…)`는 다른 빌더가 설정한 값을 현재 빌더에 설정합니다.
이것이 모델이 기본 설정과 프롬프트 설정을 결합하는 방식입니다. 프롬프트의 설정은 명시적으로 설정된 항목만 변경하고, 나머지는 모델의 기본 설정이 적용됩니다.
각 프로바이더는 더 많은 설정이 포함된 자체 옵션 클래스를 제공하며, 해당 클래스는 각 프로바이더 페이지에 설명되어 있습니다.

## 답변 읽기 {#_reading_answers}

`DecisionResponse`는 각 질문에 대한 하나의 답변과 호출의 메타데이터를 담고 있습니다.

![응답](/spring-ai/decision/decision-response-classes.svg)

질문의 종류에 맞는 메서드(`getYesNo(name)`, `getChoice(name)`, `getScore(name)`)를 사용하여 질문 이름으로 답변을 가져옵니다.
`getAnswer(name, Class)`는 모든 종류의 답변에 대해 동일한 작업을 수행합니다.
`hasAnswer(name)`은 거절(refusal)을 포함하여 응답에 해당 질문에 대한 답변이 있는지 여부를 알려줍니다.

### 예/아니오 답변 {#_yesno_answers}

`YesNoAnswer`는 `getProbability()`를 통해 '예'의 확률을 제공합니다.
`isYes()`는 해당 확률이 `0.5` 이상일 때 '예(true)'를 반환합니다.
`isYes(double)`을 사용하면 직접 임계값을 지정할 수 있습니다.

```java
// 모델이 매우 확신할 때만 자동으로 수리 티켓을 오픈합니다
boolean defect = response.getYesNo("defect").isYes(0.9);
```

### 선택형 답변 {#_choice_answers}

`ChoiceAnswer`는 `getValue()`를 통해 선택된 옵션을 제공합니다.
프로바이더가 보고하는 경우 각 옵션의 확률도 제공합니다.

- `getProbability()`: 선택된 옵션의 확률
- `getProbability(option)`: 특정 옵션의 확률
- `getRankedOptions()`: 가장 유력한 옵션부터 가장 덜 유력한 옵션 순으로 정렬된 전체 옵션 목록

선택된 옵션의 확률이 두 번째 옵션보다 근소하게만 높다면 메시지가 명확하지 않다는 뜻입니다.
이러한 경우에는 사람이 직접 처리하는 것이 더 적절할 수 있습니다.

`ChoiceAnswer`는 일치하는 항목이 전혀 없는 경우에도 항상 옵션 중 하나를 지정합니다.
"해당 항목 없음"이 유효한 결과 중 하나라면 선택 질문 옆에 `YesNoQuestion`을 함께 질문하세요.

### 점수형 답변 {#_score_answers}

`ScoreAnswer`의 결과를 읽는 데는 세 가지 방법이 있습니다.

- `getNearestLevel()`: `0`부터 시작하는 가장 유력한 단계의 위치입니다.
  실제 동작을 처리할 때 이 값을 사용하세요.
  두 단계의 확률이 동일한 경우 기대 단계(expected level)에 더 가까운 단계를 반환합니다.
- `getValue()`: 기대 단계, 즉 각 확률로 가중치를 부여한 평균 단계입니다.
  `0`과 (단계 수 - 1) 사이의 소수(decimal number)입니다.
  예를 들어 `1.5`는 모델이 두 번째 단계와 세 번째 단계 사이에서 고민하고 있음을 의미합니다.
- `getRoundedLevel()`: 가장 가까운 단계로 반올림된 기대 단계입니다.

프로바이더가 보고하는 경우 `getProbabilities()`는 각 단계의 확률도 포함합니다.
확률이 제공되지 않거나 0보다 큰 확률이 없는 경우 `getNearestLevel()`은 `getRoundedLevel()`과 동일한 단계를 반환합니다.

기대 단계는 모델이 낮게 평가한 단계일 수도 있습니다.

```java
// levels unhappy, neutral, happy에 대한 확률이 각각 0.5, 0, 0.5인 경우
ScoreAnswer satisfaction = response.getScore("satisfaction");
satisfaction.getNearestLevel();  // 0 (unhappy): happy와 확률이 같고 1.0과의 거리도 동일하므로 첫 번째 항목이 선택됨
satisfaction.getValue();         // 1.0: 확률로 가중치를 부여한 평균 단계
satisfaction.getRoundedLevel();  // 1 (neutral): 해당 단계의 확률은 0이었음
```

### 확률 및 신뢰도 {#_probabilities_and_confidence}

확률은 모델이 가능한 각 결과에 부여한 값입니다.
이 확률이 답변의 정확성을 보장하지는 않습니다.
또한 모델 간에 또는 문구가 다른 질문 간에 확률을 단순 비교할 수도 없습니다.
애플리케이션의 실제 예제를 기반으로 모델을 테스트하여 임계값을 설정하고, 모델을 변경할 때 다시 테스트하세요.

`ChoiceAnswer`와 `ScoreAnswer`에는 `getConfidence()`도 있습니다.
이는 전체 답변에 대해 얼마나 확신하는지에 대한 프로바이더 자체의 추정치(`0`에서 `1` 사이)입니다.
프로바이더가 이를 보고하지 않으면 `null`이 됩니다.

### 거절 {#_refusals}

프로바이더는 특정 질문에 대한 답변을 거절하면서도 다른 질문에는 정상적으로 답변할 수 있습니다.
거절된 질문은 `RefusalAnswer`를 받게 되며, 해당 질문에 대해 `response.isRefused(name)`은 `true`를 반환합니다.
거절된 질문에 대해 `getYesNo(name)`과 같은 유형별 메서드를 호출하면 `IllegalStateException`이 발생합니다.
거절이 발생하더라도 전체 호출이 실패하지는 않습니다.

### 메타데이터 {#_metadata}

`response.getMetadata()`는 호출 시 소비된 토큰 사용량을 포함합니다.
프로바이더가 보고하는 경우 응답 ID 및 답변을 생성한 모델 정보도 포함됩니다.

## 사용 가능한 구현체 {#available-implementations}

- [Google GenAI 결정 모델](../integrations/models/google-genai/decision.md)
- [Ollama 결정 모델](../integrations/models/ollama/decision.md)
- [OpenAI 결정 모델](../integrations/models/openai/decision.md)
- [Quixotic AI 결정 모델](../integrations/models/jinfer/decision.md) (로컬, JVM 내 인퍼런스용)
- [System One 결정 모델](../integrations/models/systemone.md) (TypeSafe, Laya, llmman, Ollama용)

## 관찰 가능성 {#_observability}

Spring AI는 다른 모델의 호출과 동일한 방식으로 결정 모델 호출을 관찰(관측)합니다.
`decision` 작업 이름을 가진 `gen_ai.client.operation` 관측(observation)을 사용합니다.
자세한 내용은 [결정 모델 관찰 가능성](../observability/index.md#_decision_model)을 참조하세요.

## Spring AI에서의 활용 {#_usage_in_spring_ai}

다른 Spring AI 기능에서도 결정 모델을 활용합니다.

- [RAG 파이프라인](../rag/index.md)에서 [`DecisionDocumentReranker`](../rag/modules.md#_decisiondocumentreranker)는 검색된 각 문서가 쿼리에 답할 수 있는지 질문하여 문서를 재정렬(rerank)합니다.
  [`DecisionDocumentFilter`](../rag/modules.md#_decisiondocumentfilter)는 문서가 프롬프트에 도달하기 전에 프롬프트 인젝션, 모순, 관련성 여부를 검사합니다.
- [도구 검색](../tools/tool-search.md)에서 [`DecisionToolIndex`](../tools/tool-search.md#decision-tool-index)는 요청을 처리할 수 있는 도구를 선택하거나 처리할 수 있는 도구가 없음을 보고합니다.

## 결정 모델 기반 확장 {#decision-extensions}

::: tip 커뮤니티: Spring AI Decision Extensions
[Spring AI Decision Extensions](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/)는 `DecisionModel` API를 기반으로 구축된 빌딩 블록을 제공하는 커뮤니티 관리 라이브러리입니다.
오직 API에만 의존하므로 사용 가능한 모든 구현체와 함께 동작합니다.
:::

| 빌딩 블록 | 역할 |
| --- | --- |
| [`DecisionJudge`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionJudge/) | 각각 고유한 임계값을 가진 구체적인 기준들로 구성되어 한 번의 호출로 모두 평가하는 판사 모델(model-as-a-judge)입니다. [`DecisionEvaluator`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionEvaluator/)는 이를 [`Evaluator`](../evaluation/evaluators.md) 인터페이스 뒤에 배치합니다. |
| [`DecisionSelfRefineAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/self-refine/DecisionSelfRefineAdvisor/) | 모든 챗 응답을 평가하고, 기준에 미치지 못할 경우 피드백으로 결함을 전달하여 모델을 다시 호출하는 어드바이저입니다. |
| [`DecisionGuardrailAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/guardrails/DecisionGuardrailAdvisor/) | 텍스트당 한 번의 결정 호출을 통해 위험 요소(hazards) 집합에 대해 사용자 메시지와 응답을 검별하는 어드바이저입니다. |
| [`DecisionConfidenceGate`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionConfidenceGate/), [`DecisionConsistency`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionConsistency/), [`DecisionCompositeScore`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionCompositeScore/) | 답변에 따라 동작하기 위한 패턴: 실행할지, 확인할지, 에스컬레이션할지 여부 결정, 호출 간 답변의 변동 폭 측정, 여러 점수를 하나로 종합 계산. |
| [`DecisionChatModel`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/chat/DecisionChatModel/) | `ChatClient.entity(…)`가 타입이 지정된 분류 결과를 반환할 수 있도록 `ChatModel` 인터페이스 뒤에 배치된 결정 모델입니다. 해당 프로젝트에서는 이를 실험적 기능으로 표시하고 있습니다. |
| [`StubDecisionModel`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/testing/StubDecisionModel/) | 프로바이더 없이 판사 및 가드레일을 테스트하기 위한 스크립트 기반 결정 모델입니다. |

다음 `ChatClient`는 사용자 메시지를 검열하고, 두 가지 기준에 따라 모든 답변을 평가하며, 답변이 기준에 미치지 못하면 모델을 다시 호출하고, 최종 응답을 검열합니다.

```java
DecisionJudge judge = DecisionJudge.builder(decisionModel)
    .score("helpfulness", ScoreQuestion.builder()
            .text("How well does `assistant_answer` address `user_question`?")
            .level("Terrible: irrelevant or off-topic")
            .level("Mostly unhelpful: misses the main point")
            .level("Mostly helpful: minor gaps")
            .level("Excellent: fully and correctly addressed")
            .build(), 2.0)
    .yesNo("is_plausible", YesNoQuestion.builder()
            .text("Are the values in `assistant_answer` physically plausible?")
            .whenNo("Contains an impossible or absurd value")
            .build(), 0.7)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(
            DecisionGuardrailAdvisor.input(decisionModel),
            DecisionSelfRefineAdvisor.builder().judge(judge).maxRepeatAttempts(3).build(),
            DecisionGuardrailAdvisor.output(decisionModel))
    .build();
```

`helpfulness` 기준은 확률의 절반 이상이 세 번째 단계(`2.0`) 이상에 있을 때 통과되며, `is_plausible`은 '예'의 확률이 `0.7` 이상일 때 통과됩니다.
설치 및 설정에 대한 자세한 내용은 [프로젝트 문서](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/)를 참조하세요.