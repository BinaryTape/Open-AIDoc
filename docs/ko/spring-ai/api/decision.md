---
title: "의사결정 모델"
---

# 의사결정 모델 {#_title}

애플리케이션 내의 수많은 결정은 '예/아니오', 몇 가지 범주 중 하나, 척도상의 특정 단계처럼 작고 명확하게 정해진 결과 집합을 가집니다.
챗 모델(chat model)에 물어볼 수도 있지만, 자유 형식의 텍스트로 응답하기 때문에 해당 텍스트를 신뢰할 수 있는 '예/아니오'로 직접 변환해야 합니다.
의사결정 모델(Decision model)은 이러한 결정을 위해 만들어졌습니다.
가능한 결과들을 정의하면, 모델이 그중 하나를 선택하고 각 결과가 얼마나 유력한지(확률)를 알려줍니다.

따라서 의사결정 모델은 고객 메시지를 주제별로 분류하여 적절한 팀으로 전달하는 등의 분류(classification) 작업에 매우 적합합니다.
또한 프롬프트 인젝션(prompt injection)이 챗 모델에 도달하기 전에 차단하거나, 검색된 문서에서 뒷받침되지 않는 챗 답변을 찾아내는 가드레일(guardrail)로도 훌륭하게 작동합니다.
고객이 제품 불량을 보고하는지 여부를 확인하거나 고객의 만족도를 파악하는 등 일상적인 비즈니스 로직 처리에도 유용합니다.

동일한 질문을 할 때 의사결정 모델은 일반적으로 챗 모델보다 더 빠르고 비용이 저렴합니다.
각 결과의 가능성(확률)을 알려주므로, 애플리케이션은 해당 응답을 바탕으로 동작하기 전에 모델이 얼마나 확신해야 하는지 기준을 설정할 수 있습니다.

의사결정 모델은 규칙 엔진(rule engine)이 아닌 머신러닝 모델이므로 응답이 결정론적(deterministic)이지 않으며 틀릴 수 있습니다.
각 결정마다 응답이 잘못되었을 때 어떤 일이 발생할지 고려해야 합니다.
오류로 인한 위험이나 비용이 큰 경우에는 사람이 답변을 검토하도록 하거나 안전한 기본값을 사용하세요.

## 빠른 시작 {#_quick_start}

[사용 가능한 구현체](#available-implementations) 중 하나를 선택하고 해당 Spring Boot 스타터를 추가하세요.
의사결정 모델을 사용해 보는 가장 빠른 방법은 Ollama를 사용하는 것입니다.
로컬 머신에서 실행되며 API 키가 필요하지 않습니다.
Ollama 0.40.4 이상 버전을 설치하고 실행한 후, 프로젝트에 Spring AI Ollama 스타터를 추가합니다:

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../getting-started.md#dependency-management) 섹션을 참고하세요.
:::

그런 다음 Ollama 연동의 기본 의사결정 모델인 `d1-omni:600m`을 풀(pull)합니다:

```shellscript
ollama pull d1-omni:600m
```

Spring AI는 `spring.ai.ollama.init.pull-model-strategy=when_missing` 설정을 통해 애플리케이션 시작 시 모델을 자동으로 다운로드하도록 할 수도 있습니다.
자세한 내용은 [모델 자동 다운로드(Auto-pulling Models)](./decision/ollama-decision.md#auto-pulling-models)를 참고하세요.

스타터는 `DecisionModel` 빈(bean)을 생성합니다.
이를 주입하여 질문을 보낼 수 있습니다:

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
응답에는 각 질문에 대한 답변이 하나씩 포함됩니다.
이 문서의 나머지 부분에서는 각 요소를 설명하며, 제공자(provider) 페이지에서도 동일한 예제를 사용합니다.

## 질문하기 {#_asking_questions}

`DecisionPrompt`는 입력값, 해당 입력에 대해 물어볼 질문, 그리고 선택적으로 호출 설정을 담고 있습니다.

![The prompt](/spring-ai/decision/decision-request-classes.svg)

텍스트 하나와 한두 개의 질문만 있는 경우, 프롬프트를 따로 빌드할 필요가 없으므로 `call(String, Map)`을 사용하는 것이 더 간결합니다:

```java
DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

### 질문 종류 {#_questions}

질문에는 세 가지 종류가 있으며, 모든 제공자가 세 가지를 모두 지원합니다.

| 질문 | 질문 내용 | 응답 |
| --- | --- | --- |
| `YesNoQuestion` | 어떤 내용이 참인지 여부. 선택 사항인 `whenYes` 및 `whenNo` 기준을 통해 무엇을 '예'로 보고 무엇을 '아니오'로 볼지 정의할 수 있습니다. | `YesNoAnswer` ('예'일 확률 포함). |
| `ChoiceQuestion` | 제공된 옵션 중 입력에 부합하는 옵션. 각 옵션은 이름과 선택적 설명을 가집니다. | `ChoiceAnswer` (선택된 옵션 및 제공자가 지원하는 경우 각 옵션의 확률 포함). |
| `ScoreQuestion` | `unhappy`, `neutral`, `happy`와 같이 순서가 있는 척도에서 어떤 단계가 입력에 부합하는지 여부. 각 단계는 레이블과 선택적 설명을 가집니다. | `ScoreAnswer` (기대 단계 및 제공자가 지원하는 경우 각 단계의 확률 포함). |

`DecisionQuestion`과 `DecisionAnswer`는 봉인된 인터페이스(sealed interface)입니다.
질문이나 답변에 대한 `switch` 문을 사용하면 모든 종류를 포괄할 수 있으며 컴파일러가 누락된 케이스가 없는지 검사합니다.

다음 팁을 참고하면 더 신뢰할 수 있는 답변을 얻을 수 있습니다:

- 코드의 다음 동작에 맞춰 질문의 종류를 선택하세요.
  코드가 두 가지 분기 중 하나를 실행해야 한다면 `YesNoQuestion`을, 여러 분기 중 하나라면 `ChoiceQuestion`을, 우선순위와 같은 단계가 필요하다면 `ScoreQuestion`을 사용합니다.
- 이름만으로는 여러 가지로 해석될 여지가 있다면 설명을 추가하세요.
  위 예제에서 `product` 옵션은 이름만으로는 제품에 대한 모든 문의를 의미할 수 있으므로, 고객이 수령한 상품의 문제에 관한 것이라는 설명을 추가했습니다.
  `whenYes`와 `whenNo` 기준도 예/아니오 질문에 대해 동일한 역할을 합니다.
- 하나의 포괄적인 질문보다는 여러 개의 구체적인 질문을 하세요.
  제공자는 동일한 입력에 대해 한 번의 호출로 모든 질문에 답변하므로, 질문을 하나 더 추가하는 비용이 호출을 한 번 더 하는 것보다 훨씬 적으며 각 답변마다 독립적인 임계값을 유지할 수 있습니다.
- 결정에 필요한 정보만 전달하세요.
  전체 고객 기록이나 긴 대화 내용보다는 짧은 메시지나 몇 가지 관련 필드만 전달할 때 더 명확한 답변을 얻을 수 있습니다.
- 실제 프로덕션에 적용하기 전에 판단하기 어려운 입력을 포함하여 실제 입력 데이터를 대상으로 질문을 테스트해 보세요.
  확률이 `0.5`에 가깝게 유지되거나 여러 옵션에 고르게 분산된다면 문구를 수정하고 다시 시도하세요.

답변은 질문과 동일한 순서로 반환됩니다.
`Map.of(…)`는 순서를 보장하지 않으므로 순서가 중요하다면 빌더에 질문을 하나씩 추가하거나 `LinkedHashMap`을 사용하세요.

### 입력값 {#_inputs}

입력값(input)은 질문의 대상이 되는 데이터입니다.
`DecisionInput`은 세 가지 종류의 입력을 제공하며, `DecisionPrompt` 빌더에는 각각에 대응하는 메서드가 있습니다.

| 입력 | 용도 |
| --- | --- |
| `text(String)` | 고객 메시지와 같은 일반 텍스트. 이미지가 포함된 텍스트의 경우 `content(MessagePart…)`를 사용합니다. `TextPart` 뒤에 `MediaPart`가 오는 것처럼 챗 메시지와 동일한 콘텐츠 파트를 받습니다. |
| `fields(Map)` | 고객 메시지와 고객의 주문 수치 데이터처럼 이름이 지정된 필드로 구성된 입력. 모델은 각 값과 함께 필드명을 받으므로 각 값이 무엇을 의미하는지 파악할 수 있습니다. 값으로는 문자열, 숫자, 불리언, null, 맵, 리스트를 사용할 수 있습니다. 최상위 필드는 이미지와 같은 콘텐츠 파트를 담을 수도 있습니다. 필드의 순서를 유지하려면 `LinkedHashMap`을 사용하세요. |
| `conversation(List<Message>)` | `ChatModel`이 사용하는 것과 동일한 `Message` 타입으로 구성된 대화. 어시스턴트의 마지막 응답이 올바른지 등 대화 내용을 검증할 때 사용합니다. |

모든 종류의 입력에 대해 `call(DecisionInput, Map)`은 `call(String, Map)`과 동일한 방식으로 동작합니다:

```java
Map<String, Object> customer = new LinkedHashMap<>();
customer.put("message", "This is the third time my order arrives late.");
customer.put("orders", 12);
customer.put("late_deliveries", 3);

DecisionResponse repeated = decisionModel.call(DecisionInput.fields(customer),
        Map.of("repeated", YesNoQuestion.of("Does the customer say that the problem happened before?")));

// 예상 결과: no, 어시스턴트가 반품이 아닌 배송일에 대해 이야기하고 있기 때문
DecisionResponse answered = decisionModel.call(
        DecisionInput.conversation(List.of(
            new UserMessage("Can I return the headphones?"),
            new AssistantMessage("Your order will arrive on Friday."))),
        Map.of("answered", YesNoQuestion.of("Does the last assistant message answer the user's question?")));
```

모든 제공자가 이미지와 같은 모든 종류의 입력이나 콘텐츠 파트를 지원하는 것은 아닙니다.
자세한 내용은 각 제공자 페이지를 참고하세요.

### 옵션 {#_options}

`DecisionOptions`는 사용할 모델 등 호출에 대한 설정을 담습니다.
단일 호출에 대해 모델의 기본 설정을 변경하려면 프롬프트에 이를 설정하세요.
예를 들어 Ollama를 사용할 때 특정 호출에만 더 큰 모델을 적용할 수 있습니다:

```java
DecisionPrompt prompt = DecisionPrompt.builder()
    .text("Where is my order? I ordered it two weeks ago.")
    .question("topic", ChoiceQuestion.of("What is the message about?",
            "delivery", "product", "account", "other"))
    .options(DecisionOptions.builder().model("d1-omni:2b").build())
    .build();
```

옵션은 불변(immutable)입니다.
`mutate()`는 기존 값에서 시작하는 빌더를 반환하며, `combineWith(…)`는 다른 빌더에 설정된 값을 해당 빌더에 적용합니다.
모델이 기본 설정과 프롬프트의 설정을 결합하는 방식이 바로 이렇습니다. 프롬프트의 설정은 명시적으로 지정된 항목만 변경하고, 나머지에는 모델의 기본 설정이 적용됩니다.
각 제공자는 추가 설정이 포함된 자체 옵션 클래스를 제공하며, 자세한 내용은 해당 페이지에 설명되어 있습니다.

## 답변 확인하기 {#_reading_answers}

`DecisionResponse`는 각 질문에 대한 답변 하나와 호출의 메타데이터를 담고 있습니다.

![The response](/spring-ai/decision/decision-response-classes.svg)

질문의 이름과 해당 종류에 맞는 메서드(`getYesNo(name)`, `getChoice(name)`, `getScore(name)`)를 사용하여 질문에 대한 답변을 가져올 수 있습니다.
`getAnswer(name, Class)`는 모든 종류의 답변에 대해 동일하게 동작합니다.
`hasAnswer(name)`은 응답 거절(refusal)을 포함하여 응답에 해당 질문에 대한 답변이 포함되어 있는지를 알려줍니다.

### 예/아니오 답변 {#_yesno_answers}

`YesNoAnswer`는 `getProbability()`를 통해 '예'일 확률을 제공합니다.
`isYes()`는 해당 확률이 `0.5` 이상일 때 '예'로 판정합니다.
`isYes(double)`을 사용하면 임계값을 직접 지정할 수 있습니다:

```java
// 모델의 확신도가 매우 높을 때만 수리 접수 티켓을 자동으로 생성
boolean defect = response.getYesNo("defect").isYes(0.9);
```

### 선택형 답변 {#_choice_answers}

`ChoiceAnswer`는 `getValue()`를 통해 선택된 옵션을 제공합니다.
제공자가 지원하는 경우 각 옵션의 확률도 함께 제공됩니다:

- `getProbability()`: 선택된 옵션의 확률
- `getProbability(option)`: 특정 옵션의 확률
- `getRankedOptions()`: 가장 유력한 옵션부터 가장 덜 유력한 옵션 순으로 정렬된 모든 옵션 목록

선택된 옵션의 확률이 두 번째 옵션보다 아주 약간만 높다면 메시지가 명확하지 않다는 뜻입니다.
이런 경우에는 사람이 직접 처리하는 것이 더 나을 수 있습니다.

`ChoiceAnswer`는 일치하는 옵션이 전혀 없는 경우에도 항상 옵션 중 하나를 반환합니다.
"해당 없음"이 실제 발생 가능한 결과라면, 선택형 질문과 함께 별도의 `YesNoQuestion`으로 질의하세요.

### 점수형 답변 {#_score_answers}

`ScoreAnswer`의 결과를 읽는 세 가지 방법이 있습니다:

- `getNearestLevel()`: 가장 유력한 단계의 위치(`0`부터 시작).
  실제 로직을 처리할 때 이 값을 사용합니다.
  두 단계의 확률이 같다면 기대 단계(expected level)에 더 가까운 단계를 반환합니다.
- `getValue()`: 기대 단계, 즉 각 단계에 확률로 가중치를 부여한 평균 단계입니다.
  `0`과 전체 단계 수에서 1을 뺀 값 사이의 소수(decimal number)입니다.
  예를 들어 `1.5`는 모델의 판단이 두 번째 단계와 세 번째 단계 사이에 양분되어 있음을 의미합니다.
- `getRoundedLevel()`: 가장 가까운 단계로 반올림된 기대 단계입니다.

제공자가 지원하는 경우 `getProbabilities()`를 통해 각 단계의 확률도 확인할 수 있습니다.
이 정보가 없거나 확률이 0보다 큰 단계가 없는 경우, `getNearestLevel()`은 `getRoundedLevel()`과 동일한 단계를 반환합니다.

기대 단계는 모델이 가능성이 낮다고 판단한 단계가 될 수도 있습니다:

```java
// unhappy, neutral, happy 단계에 대해 각각 0.5, 0, 0.5의 확률인 경우
ScoreAnswer satisfaction = response.getScore("satisfaction");
satisfaction.getNearestLevel();  // 0, unhappy: happy와 확률이 같고 1.0과의 거리도 같으므로 첫 번째 단계가 선택됨
satisfaction.getValue();         // 1.0, 확률 가중 평균 단계
satisfaction.getRoundedLevel();  // 1, neutral: 확률이 전혀 없는 단계임
```

### 확률과 신뢰도 {#_probabilities_and_confidence}

확률은 모델이 가능한 각 결과에 부여한 값입니다.
이 확률이 답변의 정확성을 보장하지는 않습니다.
또한 모델 간에, 혹은 문구가 다른 질문 간에는 이 확률을 단순 비교할 수 없습니다.
애플리케이션의 실제 예제를 통해 모델을 테스트하여 임계값을 선정하고, 모델을 변경할 때 다시 테스트하세요.

`ChoiceAnswer`와 `ScoreAnswer`에는 `getConfidence()`도 제공됩니다.
이는 전체 답변에 대해 얼마나 확신하는지에 대한 제공자 자체의 추정치(`0`에서 `1` 사이의 값)입니다.
제공자가 이를 보고하지 않는 경우 `null`입니다.

### 응답 거절 {#_refusals}

제공자는 특정 질문에 대한 답변을 거절하면서도 다른 질문에는 정상적으로 답변할 수 있습니다.
해당 질문은 `RefusalAnswer`를 받게 되며, `response.isRefused(name)`은 이에 대해 `true`를 반환합니다.
거절된 질문에 대해 `getYesNo(name)`과 같은 각 유형별 메서드를 호출하면 `IllegalStateException`이 발생합니다.
응답 거절이 발생하더라도 전체 호출이 실패하지는 않습니다.

### 메타데이터 {#_metadata}

`response.getMetadata()`에는 해당 호출의 토큰 사용량이 포함됩니다.
제공자가 지원하는 경우 응답 ID 및 응답을 생성한 모델 정보도 포함됩니다.

## 지원되는 구현체 {#available-implementations}

- [Ollama Decision Models](./decision/ollama-decision.md)
- [OpenAI Decision Models](./decision/openai-decision.md)
- [System One Decision Models](./decision/systemone-decision.md) (TypeSafe, Laya, llmman 및 Ollama 지원)

## 관찰 가능성 {#_observability}

Spring AI는 다른 모델의 호출과 동일한 방식으로 의사결정 모델 호출을 관찰(observability 추적)합니다.
`decision` 작업 이름과 함께 `gen_ai.client.operation` 관측(observation)을 사용합니다.
자세한 내용은 [의사결정 모델 관찰 가능성](../observability/index.md#_decision_model)을 참고하세요.

## Spring AI에서의 활용 {#_usage_in_spring_ai}

다른 Spring AI 기능에서도 의사결정 모델을 활용합니다.

- [RAG 파이프라인](./retrieval-augmented-generation.md)에서 [`DecisionDocumentReranker`](./retrieval-augmented-generation.md#_decisiondocumentreranker)는 각 문서가 쿼리에 답변할 수 있는지 질의하여 검색된 문서를 재정렬(rerank)합니다.
  [`DecisionDocumentFilter`](./retrieval-augmented-generation.md#_decisiondocumentfilter)는 문서가 프롬프트에 도달하기 전에 프롬프트 인젝션, 모순, 관련성 여부를 검사합니다.
- [도구 검색(tool search)](./tools/tool-search-tool.md)에서 [`DecisionToolIndex`](./tools/tool-search-tool.md#decision-tool-index)는 요청을 처리할 수 있는 도구를 선택하거나, 처리할 수 있는 도구가 없음을 알려줍니다.