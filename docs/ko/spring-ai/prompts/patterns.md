# 프롬프트 엔지니어링 패턴 (Prompt Engineering Patterns)

포괄적인 [프롬프트 엔지니어링 가이드(Prompt Engineering Guide)](https://www.kaggle.com/whitepaper-prompt-engineering)를 기반으로 한 프롬프트 엔지니어링 기법의 실용적인 구현체입니다.
가이드에서 효과적인 프롬프트 엔지니어링의 이론, 원칙, 패턴을 다루는 반면, 여기서는 Spring AI의 유연한 [ChatClient API](../chatclient/index.md)를 사용하여 이러한 개념을 실제 작동하는 Java 코드로 구현하는 방법을 보여줍니다.
이 글에서 사용된 데모 소스 코드는 [프롬프트 엔지니어링 패턴 예제(Prompt Engineering Patterns Examples)](https://github.com/spring-projects/spring-ai-examples/tree/main/prompt-engineering/prompt-engineering-patterns)에서 확인할 수 있습니다.

## 1. 설정 (Configuration) {#_1_configuration}

설정 섹션에서는 Spring AI를 사용하여 대규모 언어 모델(LLM)을 설정하고 튜닝하는 방법을 간략히 설명합니다.
사용 사례에 맞는 LLM 제공자(Provider)를 선택하고, 모델 출력의 품질, 스타일, 형식을 제어하는 중요한 생성 파라미터를 구성하는 방법을 다룹니다.

### LLM 제공자 선택 {#_llm_provider_selection}

프롬프트 엔지니어링을 진행하려면 먼저 모델을 선택해야 합니다.
Spring AI는 [다양한 LLM 제공자](../integrations/models/comparison.md)(예: OpenAI, Anthropic, Google GenAI, AWS Bedrock, Ollama 등)를 지원하므로 애플리케이션 코드를 변경하지 않고도 설정만 업데이트하여 제공자를 전환할 수 있습니다.
선택한 스타터 의존성 `spring-ai-starter-model-<MODEL-PROVIDER-NAME>`을 추가하기만 하면 됩니다.
예를 들어 Anthropic Claude API를 활성화하는 방법은 다음과 같습니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

다음과 같이 LLM 모델 이름을 지정할 수 있습니다.

```java
.options(ChatOptions.builder()
        .model("claude-sonnet-4-6"))  // Anthropic의 Claude 모델 사용
```

각 모델을 활성화하는 방법에 대한 자세한 정보는 [참조 문서](../models/chat.md)에서 확인할 수 있습니다.

### LLM 출력 설정 {#_llm_output_configuration}

![chat options flow](https://docs.spring.io/spring-ai/reference/_images/chat-options-flow.jpg)

프롬프트 엔지니어링 기법을 자세히 살펴보기 전에 LLM의 출력 동작을 구성하는 방법을 이해하는 것이 중요합니다.
Spring AI는 [ChatOptions](../models/chat.md#_chat_options) 빌더를 통해 생성의 다양한 측면을 제어할 수 있는 여러 설정 옵션을 제공합니다.

모든 설정은 아래 예제와 같이 프로그래밍 방식으로 적용하거나 시작 시 Spring 애플리케이션 속성(application properties)을 통해 적용할 수 있습니다.

#### 온도 (Temperature) {#_temperature}

온도(Temperature)는 모델 응답의 무작위성 또는 "창의성"을 제어합니다.

- **낮은 값 (0.0-0.3)**: 보다 결정론적이고 집중된 응답입니다.
  사실에 기반한 질문, 분류 또는 일관성이 중요한 작업에 더 적합합니다.
- **중간 값 (0.4-0.7)**: 결정론과 창의성 간의 균형을 이룹니다.
  일반적인 사용 사례에 적합합니다.
- **높은 값 (0.8-1.0)**: 더 창의적이고 다양하며 잠재적으로 예상치 못한 응답입니다.
  창의적인 글쓰기, 브레인스토밍 또는 다양한 옵션 생성에 더 적합합니다.

```java
.options(ChatOptions.builder()
        .temperature(0.1))  // 매우 결정론적인 출력
```

기법마다 서로 다른 온도 설정이 유리하므로 온도를 이해하는 것은 프롬프트 엔지니어링에서 매우 중요합니다.

::: info 샘플링 옵션과 최신 모델
추론 모델(Reasoning models)을 포함한 많은 최신 모델은 `temperature`, `topK`, `topP`와 같은 샘플링 옵션을 무시하거나 거부합니다.
예를 들어, 최신 Anthropic API는 이를 더 이상 허용하지 않으므로 Spring AI의 Anthropic 연동은 이를 무시하고 경고를 기록하며, 대부분의 OpenAI 추론 모델은 기본 온도만 허용합니다.
사용 중인 모델의 옵션은 해당 [제공자 페이지](../integrations/models/index.md)에서 확인하세요.
이 페이지의 Claude를 사용하는 예제에서는 해당 옵션을 설정하지 않습니다.
:::

#### 출력 길이 (MaxTokens) {#_output_length_maxtokens}

`maxTokens` 파라미터는 모델이 응답에서 생성할 수 있는 토큰(단어 조각) 수를 제한합니다.

- **낮은 값 (5-25)**: 단일 단어, 짧은 문구 또는 분류 레이블에 적합합니다.
- **중간 값 (50-500)**: 단락 또는 짧은 설명에 적합합니다.
- **높은 값 (1000+)**: 긴 형식의 콘텐츠, 스토리 또는 복잡한 설명에 적합합니다.

```java
.options(ChatOptions.builder()
        .maxTokens(250))  // 중간 길이의 응답
```

불필요한 장황함 없이 완전한 응답을 얻으려면 적절한 출력 길이를 설정하는 것이 중요합니다.

#### 샘플링 제어 (Top-K 및 Top-P) {#_sampling_controls_top_k_and_top_p}

이 파라미터들은 생성 중 토큰 선택 프로세스를 세밀하게 제어할 수 있게 해줍니다.

- **Top-K**: 가장 가능성이 높은 상위 K개의 토큰으로 토큰 선택을 제한합니다.
  값이 높을수록(예: 40-50) 다양성이 커집니다.
- **Top-P (nucleus sampling)**: 누적 확률이 P를 초과하는 가장 작은 토큰 세트에서 동적으로 선택합니다. 대개 0.8-0.95 사이의 값을 사용합니다.

```java
.options(ChatOptions.builder()
        .topK(40)      // 상위 40개 토큰만 고려
        .topP(0.8))     // 확률 질량의 80%를 차지하는 토큰에서 샘플링
```

이러한 샘플링 제어는 온도와 연계되어 응답 특성을 형성합니다.

#### 구조화된 응답 형식 (Structured Response Format) {#_structured_response_format}

일반 텍스트 응답(`.content()` 사용)과 더불어, Spring AI는 `.entity()` 메서드를 사용하여 LLM 응답을 Java 객체에 직접 매핑하는 작업을 간단하게 만들어 줍니다.

```java
enum Sentiment {
    POSITIVE, NEUTRAL, NEGATIVE
}

Sentiment result = chatClient.prompt("...")
        .call()
        .entity(Sentiment.class);
```

이 기능은 모델에 구조화된 데이터를 반환하도록 지시하는 시스템 프롬프트와 결합할 때 특히 강력합니다.

#### 모델 전용 옵션 (Model-Specific Options) {#_model_specific_options}

이식성이 뛰어난 `ChatOptions`가 다양한 LLM 제공자 간에 일관된 인터페이스를 제공하지만, Spring AI는 특정 제공자의 기능 및 구성을 노출하는 모델 전용 옵션 클래스도 제공합니다.
이러한 모델 전용 옵션을 사용하면 각 LLM 제공자의 고유한 기능을 활용할 수 있습니다.

```java
// OpenAI 전용 옵션 사용
OpenAiChatOptions.Builder openAiOptions = OpenAiChatOptions.builder()
        .model("gpt-5.4-mini")
        .reasoningEffort("low")     // OpenAI 전용 파라미터
        .verbosity("low")           // OpenAI 전용 파라미터
        .responseFormat(ResponseFormat.builder().type(ResponseFormat.Type.JSON_OBJECT).build());  // OpenAI 전용 JSON 모드

String openAiResult = chatClient.prompt("...")
        .options(openAiOptions)
        .call()
        .content();

// Anthropic 전용 옵션 사용
AnthropicChatOptions.Builder anthropicOptions = AnthropicChatOptions.builder()
        .model("claude-sonnet-4-6")
        .maxTokens(4096)
        .thinkingEnabled(2048);     // Anthropic 전용 사고 예산(thinking budget) (최소 1024, maxTokens 미만)

String anthropicResult = chatClient.prompt("...")
        .options(anthropicOptions)
        .call()
        .content();
```

각 모델 제공자는 공통 인터페이스를 구현하면서 제공자별 파라미터를 노출하는 자체 챗 옵션 구현체(예: `OpenAiChatOptions`, `AnthropicChatOptions`, `MistralAiChatOptions`)를 가지고 있습니다.
`ChatClient`는 `options(…)` 및 `defaultOptions(…)`를 통해 옵션을 빌더 형태로 받아 각 요청마다 이를 빌드합니다.
이러한 접근 방식을 사용하면 여러 제공자 간의 호환성을 위해 이식 가능한 옵션을 사용하거나, 특정 제공자의 고유한 기능에 접근해야 할 때 모델 전용 옵션을 유연하게 사용할 수 있습니다.

모델 전용 옵션을 사용할 경우 코드가 해당 제공자에 종속되어 이식성이 저하된다는 점에 유의하세요.
이는 고급 제공자 전용 기능의 사용과 애플리케이션 내 제공자 독립성 유지 사이의 트레이드오프(trade-off)입니다.

## 2. 프롬프트 엔지니어링 기법 {#_2_prompt_engineering_techniques}

아래의 각 섹션에서는 가이드에 소개된 특정 프롬프트 엔지니어링 기법을 구현합니다.
"Prompt Engineering" 가이드와 이 구현들을 함께 살펴보면, 어떤 프롬프트 엔지니어링 기법이 존재하는지뿐만 아니라 프로덕션 Java 애플리케이션에서 이를 어떻게 효과적으로 구현할 수 있는지 깊이 이해할 수 있습니다.

### 2.1 제로샷 프롬프팅 (Zero-Shot Prompting) {#_2_1_zero_shot_prompting}

제로샷 프롬프팅은 어떤 예시도 제공하지 않고 AI에 작업을 수행하도록 요청하는 방식입니다.
이 접근법은 처음부터 지시사항을 이해하고 실행하는 모델의 능력을 테스트합니다.
대규모 언어 모델은 방대한 텍스트 코퍼스를 학습했기 때문에 명시적인 데모 없이도 "번역", "요약", "분류"와 같은 작업이 무엇을 수반하는지 이해할 수 있습니다.

제로샷은 모델이 학습 과정에서 유사한 예시를 보았을 가능성이 높고 프롬프트 길이를 최소화하려는 간단한 작업에 이상적입니다.
그러나 작업의 복잡성과 지시사항이 얼마나 잘 작성되었는지에 따라 성능이 달라질 수 있습니다.

```java
// 섹션 2.1 구현: 일반 프롬프팅 / 제로샷 (15페이지)
public void pt_zero_shot(ChatClient chatClient) {
    enum Sentiment {
        POSITIVE, NEUTRAL, NEGATIVE
    }

    Sentiment reviewSentiment = chatClient.prompt("""
            Classify movie reviews as POSITIVE, NEUTRAL or NEGATIVE.
            Review: "Her" is a disturbing study revealing the direction
            humanity is headed if AI is allowed to keep evolving,
            unchecked. I wish there were more movies like this masterpiece.
            Sentiment:
            """)
            .options(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(5))
            .call()
            .entity(Sentiment.class);

    System.out.println("Output: " + reviewSentiment);
}
```

이 예제는 예시를 제공하지 않고 영화 리뷰 감성을 분류하는 방법을 보여줍니다.
Java enum에 직접 매핑하는 `.entity(Sentiment.class)`를 확인해 보세요.
이를 지원하는 모델에서는 `0.1`과 같이 낮은 온도를 설정하면 분류 결과가 더 결정론적이 됩니다.

**참고 문헌:** Brown, T. B., et al. (2020).
"Language Models are Few-Shot Learners." arXiv:2005.14165.
[https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.2 원샷 & 퓨샷 프롬프팅 (One-Shot & Few-Shot Prompting) {#_2_2_one_shot_few_shot_prompting}

퓨샷(Few-shot) 프롬프팅은 모델의 응답을 안내하기 위해 하나 이상의 예시를 제공하는 기법으로, 특히 특정 출력 형식이 필요한 작업에 유용합니다.
원하는 입력-출력 쌍의 예시를 모델에 보여줌으로써, 명시적인 파라미터 업데이트 없이도 패턴을 학습하고 이를 새로운 입력에 적용할 수 있습니다.

원샷(One-shot)은 단일 예시를 제공하므로, 예시를 구성하는 비용이 많이 들거나 패턴이 비교적 단순할 때 유용합니다.
퓨샷은 여러 예시(일반적으로 3~5개)를 사용하여 모델이 더 복잡한 작업의 패턴을 더 잘 이해하도록 돕거나 올바른 출력의 다양한 변형을 보여줍니다.

````java
// 섹션 2.2 구현: 원샷 & 퓨샷 (16페이지)
public void pt_one_shot_few_shots(ChatClient chatClient) {
    String pizzaOrder = chatClient.prompt("""
            Parse a customer's pizza order into valid JSON

            EXAMPLE 1:
            I want a small pizza with cheese, tomato sauce, and pepperoni.
            JSON Response:
            ```
            {
                "size": "small",
                "type": "normal",
                "ingredients": ["cheese", "tomato sauce", "pepperoni"]
            }
            ```

            EXAMPLE 2:
            Can I get a large pizza with tomato sauce, basil and mozzarella.
            JSON Response:
            ```
            {
                "size": "large",
                "type": "normal",
                "ingredients": ["tomato sauce", "basil", "mozzarella"]
            }
            ```

            Now, I would like a large pizza, with the first half cheese and mozzarella.
            And the other tomato sauce, ham and pineapple.
            """)
            .options(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(250))
            .call()
            .content();
}
````

퓨샷 프롬프팅은 특정 서식이 필요한 작업, 엣지 케이스 처리, 또는 예시 없이는 작업 정의가 모호할 수 있는 경우에 특히 효과적입니다.
예시의 품질과 다양성은 성능에 중대한 영향을 미칩니다.

**참고 문헌:** Brown, T. B., et al. (2020).
"Language Models are Few-Shot Learners." arXiv:2005.14165.
[https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.3 시스템, 맥락 및 역할 프롬프팅 (System, contextual and role prompting) {#_2_3_system_contextual_and_role_prompting}

#### 시스템 프롬프팅 (System Prompting) {#_system_prompting}

시스템 프롬프팅은 언어 모델의 전반적인 컨텍스트와 목적을 설정하여 모델이 수행해야 하는 작업의 "큰 그림"을 정의합니다.
특정 사용자 쿼리와는 별개로 모델 응답에 대한 행동 프레임워크, 제약 조건 및 상위 목표를 설정합니다.

시스템 프롬프트는 대화 전반에 걸쳐 지속적인 "미션 선언문" 역할을 하여 출력 형식, 어조, 윤리적 경계 또는 역할 정의와 같은 글로벌 파라미터를 설정할 수 있습니다.
특정 작업에 초점을 맞추는 사용자 프롬프트와 달리, 시스템 프롬프트는 모든 사용자 프롬프트가 해석되어야 하는 방식을 규정합니다.

```java
// 섹션 2.3.1 구현: 시스템 프롬프팅
public void pt_system_prompting_1(ChatClient chatClient) {
    String movieReview = chatClient
            .prompt()
            .system("Classify movie reviews as positive, neutral or negative. Only return the label in uppercase.")
            .user("""
                    Review: "Her" is a disturbing study revealing the direction
                    humanity is headed if AI is allowed to keep evolving,
                    unchecked. It's so disturbing I couldn't watch it.

                    Sentiment:
                    """)
            .options(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(5))
            .call()
            .content();
}
```

시스템 프롬프팅은 Spring AI의 엔티티 매핑 기능과 결합할 때 특히 강력합니다.

```java
// 섹션 2.3.1 구현: JSON 출력을 사용하는 시스템 프롬프팅
record MovieReviews(Movie[] movie_reviews) {
    enum Sentiment {
        POSITIVE, NEUTRAL, NEGATIVE
    }

    record Movie(Sentiment sentiment, String name) {
    }
}

MovieReviews movieReviews = chatClient
        .prompt()
        .system("""
                Classify movie reviews as positive, neutral or negative. Return
                valid JSON.
                """)
        .user("""
                Review: "Her" is a disturbing study revealing the direction
                humanity is headed if AI is allowed to keep evolving,
                unchecked. It's so disturbing I couldn't watch it.

                JSON Response:
                """)
        .call()
        .entity(MovieReviews.class);
```

시스템 프롬프트는 멀티턴 대화, 여러 쿼리에 걸친 일관된 동작 보장, 모든 응답에 적용되어야 하는 JSON 출력과 같은 형식 제약 조건을 설정하는 데 특히 유용합니다.

**참고 문헌:** OpenAI.
(2022).
"System Message." [https://platform.openai.com/docs/guides/chat/introduction](https://platform.openai.com/docs/guides/chat/introduction)

#### 역할 프롬프팅 (Role Prompting) {#_role_prompting}

역할 프롬프팅은 모델에 특정 역할이나 페르소나를 부여하여 콘텐츠를 생성하는 방식에 영향을 줍니다.
모델에 특정 정체성, 전문 지식 또는 관점을 부여함으로써 응답의 스타일, 어조, 깊이 및 프레이밍을 조정할 수 있습니다.

역할 프롬프팅은 다양한 전문 분야와 커뮤니케이션 스타일을 시뮬레이션하는 모델의 능력을 활용합니다.
일반적인 역할로는 전문가(예: "당신은 노련한 데이터 사이언티스트입니다"), 직업인(예: "여행 가이드 역할을 해주세요"), 또는 스타일 캐릭터(예: "셰익스피어처럼 설명해 주세요") 등이 있습니다.

```java
// 섹션 2.3.2 구현: 역할 프롬프팅
public void pt_role_prompting_1(ChatClient chatClient) {
    String travelSuggestions = chatClient
            .prompt()
            .system("""
                    I want you to act as a travel guide. I will write to you
                    about my location and you will suggest 3 places to visit near
                    me. In some cases, I will also give you the type of places I
                    will visit.
                    """)
            .user("""
                    My suggestion: "I am in Amsterdam and I want to visit only museums."
                    Travel Suggestions:
                    """)
            .call()
            .content();
}
```

역할 프롬프팅은 스타일 지침을 추가하여 더욱 강화할 수 있습니다.

```java
// 섹션 2.3.2 구현: 스타일 지침이 포함된 역할 프롬프팅
public void pt_role_prompting_2(ChatClient chatClient) {
    String humorousTravelSuggestions = chatClient
            .prompt()
            .system("""
                    I want you to act as a travel guide. I will write to you about
                    my location and you will suggest 3 places to visit near me in
                    a humorous style.
                    """)
            .user("""
                    My suggestion: "I am in Amsterdam and I want to visit only museums."
                    Travel Suggestions:
                    """)
            .call()
            .content();
}
```

이 기법은 특화된 도메인 지식을 활용하거나, 응답 전반에 걸쳐 일관된 어조를 유지하며, 사용자와 더 매력적이고 개인화된 상호작용을 만들 때 특히 효과적입니다.

**참고 문헌:** Shanahan, M., et al. (2023).
"Role-Play with Large Language Models." arXiv:2305.16367.
[https://arxiv.org/abs/2305.16367](https://arxiv.org/abs/2305.16367)

#### 맥락 프롬프팅 (Contextual Prompting) {#_contextual_prompting}

맥락(Contextual) 프롬프팅은 컨텍스트 파라미터를 전달하여 모델에 추가적인 배경 정보를 제공합니다.
이 기법은 기본 지시사항을 복잡하게 만들지 않으면서 특정 상황에 대한 모델의 이해를 풍부하게 하여 더욱 관련성 높고 맞춤화된 응답을 도출합니다.

문맥 정보를 제공함으로써 모델이 현재 쿼리와 관련된 특정 도메인, 대상 사용자, 제약 조건 또는 배경 사실을 이해하도록 도울 수 있습니다.
이를 통해 보다 정확하고 관련성 높으며 적절하게 구성된 응답을 얻을 수 있습니다.

```java
// 섹션 2.3.3 구현: 맥락 프롬프팅
public void pt_contextual_prompting(ChatClient chatClient) {
    String articleSuggestions = chatClient
            .prompt()
            .user(u -> u.text("""
                    Suggest 3 topics to write an article about with a few lines of
                    description of what this article should contain.

                    Context: {context}
                    """)
                    .param("context", "You are writing for a blog about retro 80's arcade video games."))
            .call()
            .content();
}
```

Spring AI는 컨텍스트 변수를 주입하는 param() 메서드를 통해 맥락 프롬프팅을 깔끔하게 구현할 수 있도록 지원합니다.
이 기법은 모델에 특정 도메인 지식이 필요할 때, 특정 대상이나 시나리오에 응답을 맞출 때, 그리고 응답이 특정 제약 조건이나 요구사항을 준수하도록 보장할 때 특히 유용합니다.

**참고 문헌:** Liu, P., et al. (2021).
"What Makes Good In-Context Examples for GPT-3?" arXiv:2101.06804.
[https://arxiv.org/abs/2101.06804](https://arxiv.org/abs/2101.06804)

### 2.4 스텝백 프롬프팅 (Step-Back Prompting) {#_2_4_step_back_prompting}

스텝백(Step-back) 프롬프팅은 먼저 배경 지식을 습득함으로써 복잡한 요청을 더 단순한 단계로 분해합니다.
이 기법은 모델이 특정 질의를 다루기 전에 당면한 질문에서 한 걸음 물러나("step back") 문제와 관련된 더 넓은 맥락, 기본 원칙 또는 일반적인 지식을 먼저 고려하도록 유도합니다.

복잡한 문제를 더 관리하기 쉬운 구성 요소로 분해하고 기본 지식을 먼저 확립함으로써, 모델은 어려운 질문에 대해 보다 정확한 응답을 제공할 수 있습니다.

```java
// 섹션 2.4 구현: 스텝백 프롬프팅
public void pt_step_back_prompting(ChatClient.Builder chatClientBuilder) {
    // 챗 클라이언트의 공통 옵션 설정
    var chatClient = chatClientBuilder
            .defaultOptions(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(1024))
            .build();

    // 먼저 상위 수준의 개념을 가져옴
    String stepBack = chatClient
            .prompt("""
                    Based on popular first-person shooter action games, what are
                    5 fictional key settings that contribute to a challenging and
                    engaging level storyline in a first-person shooter video game?
                    """)
            .call()
            .content();

    // 그런 다음 메인 작업에서 해당 개념을 사용
    String story = chatClient
            .prompt()
            .user(u -> u.text("""
                    Write a one paragraph storyline for a new level of a first-
                    person shooter video game that is challenging and engaging.

                    Context: {step-back}
                    """)
                    .param("step-back", stepBack))
            .call()
            .content();
}
```

스텝백 프롬프팅은 복잡한 추론 작업, 전문적인 도메인 지식이 필요한 문제, 그리고 즉각적인 답변보다는 더 포괄적이고 사려 깊은 응답을 원할 때 특히 효과적입니다.

**참고 문헌:** Zheng, Z., et al. (2023).
"Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models." arXiv:2310.06117.
[https://arxiv.org/abs/2310.06117](https://arxiv.org/abs/2310.06117)

### 2.5 생각의 사슬 (Chain of Thought, CoT) {#_2_5_chain_of_thought_cot}

생각의 사슬(Chain of Thought, CoT) 프롬프팅은 모델이 문제를 단계별로 추론하도록 유도하여 복잡한 추론 작업의 정확도를 향상시킵니다.
모델에게 풀이 과정을 보여주거나 논리적인 단계에 따라 문제를 고민하도록 명시적으로 요청함으로써, 다단계 추론이 필요한 작업에서 성능을 크게 향상시킬 수 있습니다.

CoT는 인간이 복잡한 문제를 해결하는 방식과 유사하게, 최종 답변을 내놓기 전에 중간 추론 단계를 생성하도록 모델을 유도하는 방식으로 작동합니다.
이를 통해 모델의 사고 과정이 명시적으로 드러나고 더 정확한 결론에 도달할 수 있습니다.

```java
// 섹션 2.5 구현: 생각의 사슬(CoT) - 제로샷 접근법
public void pt_chain_of_thought_zero_shot(ChatClient chatClient) {
    String output = chatClient
            .prompt("""
                    When I was 3 years old, my partner was 3 times my age. Now,
                    I am 20 years old. How old is my partner?

                    Let's think step by step.
                    """)
            .call()
            .content();
}

// 섹션 2.5 구현: 생각의 사슬(CoT) - 퓨샷 접근법
public void pt_chain_of_thought_singleshot_fewshots(ChatClient chatClient) {
    String output = chatClient
            .prompt("""
                    Q: When my brother was 2 years old, I was double his age. Now
                    I am 40 years old. How old is my brother? Let's think step
                    by step.
                    A: When my brother was 2 years, I was 2 * 2 = 4 years old.
                    That's an age difference of 2 years and I am older. Now I am 40
                    years old, so my brother is 40 - 2 = 38 years old. The answer
                    is 38.
                    Q: When I was 3 years old, my partner was 3 times my age. Now,
                    I am 20 years old. How old is my partner? Let's think step
                    by step.
                    A:
                    """)
            .call()
            .content();
}
```

"단계별로 생각해 봅시다(Let’s think step by step)"라는 핵심 문구가 모델로 하여금 추론 과정을 드러내도록 촉발합니다.
CoT는 수학 문제, 논리적 추론 작업 및 다단계 추론이 필요한 모든 질문에 특히 유용합니다.
중간 추론 과정을 명확히 함으로써 오류를 줄이는 데 도움이 됩니다.

**참고 문헌:** Wei, J., et al. (2022).
"Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." arXiv:2201.11903.
[https://arxiv.org/abs/2201.11903](https://arxiv.org/abs/2201.11903)

### 2.6 자기 일관성 (Self-Consistency) {#_2_6_self_consistency}

자기 일관성(Self-consistency)은 모델을 여러 번 실행하고 결과를 집계하여 보다 신뢰할 수 있는 답변을 얻는 기법입니다.
이 기술은 동일한 문제에 대해 다양한 추론 경로를 샘플링하고 다수결 투표를 통해 가장 일관된 답변을 선택함으로써 LLM 출력의 변동성을 해결합니다.

서로 다른 온도나 샘플링 설정으로 여러 추론 경로를 생성한 다음 최종 답변을 집계함으로써, 자기 일관성은 복잡한 추론 작업의 정확도를 향상시킵니다.
본질적으로 이는 LLM 출력을 위한 앙상블(ensemble) 기법입니다.

```java
// 섹션 2.6 구현: 자기 일관성
public void pt_self_consistency(ChatClient chatClient) {
    String email = """
            Hi,
            I have seen you use Wordpress for your website. A great open
            source content management system. I have used it in the past
            too. It comes with lots of great user plugins. And it's pretty
            easy to set up.
            I did notice a bug in the contact form, which happens when
            you select the name field. See the attached screenshot of me
            entering text in the name field. Notice the JavaScript alert
            box that I inv0k3d.
            But for the rest it's a great website. I enjoy reading it. Feel
            free to leave the bug in the website, because it gives me more
            interesting things to read.
            Cheers,
            Harry the Hacker.
            """;

    record EmailClassification(Classification classification, String reasoning) {
        enum Classification {
            IMPORTANT, NOT_IMPORTANT
        }
    }

    int importantCount = 0;
    int notImportantCount = 0;

    // 동일한 입력으로 모델을 5회 실행
    for (int i = 0; i < 5; i++) {
        EmailClassification output = chatClient
                .prompt()
                .user(u -> u.text("""
                        Email: {email}
                        Classify the above email as IMPORTANT or NOT IMPORTANT. Let's
                        think step by step and explain why.
                        """)
                        .param("email", email))
                .options(ChatOptions.builder()
                        .temperature(1.0))  // 더 다양한 결과를 위해 높은 온도 설정
                .call()
                .entity(EmailClassification.class);

        // 결과 카운트
        if (output.classification() == EmailClassification.Classification.IMPORTANT) {
            importantCount++;
        } else {
            notImportantCount++;
        }
    }

    // 다수결 투표로 최종 분류 결정
    String finalClassification = importantCount > notImportantCount ?
            "IMPORTANT" : "NOT IMPORTANT";
}
```

자기 일관성은 중대한 결정, 복잡한 추론 작업, 그리고 단일 응답이 제공할 수 있는 것보다 더 높은 확신도의 답변이 필요할 때 특히 유용합니다.
다만 여러 번의 API 호출로 인해 컴퓨팅 비용과 대기 시간(latency)이 증가한다는 트레이드오프가 있습니다.

**참고 문헌:** Wang, X., et al. (2022).
"Self-Consistency Improves Chain of Thought Reasoning in Language Models." arXiv:2203.11171.
[https://arxiv.org/abs/2203.11171](https://arxiv.org/abs/2203.11171)

### 2.7 생각의 트리 (Tree of Thoughts, ToT) {#_2_7_tree_of_thoughts_tot}

생각의 트리(Tree of Thoughts, ToT)는 여러 추론 경로를 동시에 탐색하여 생각의 사슬(Chain of Thought)을 확장하는 고급 추론 프레임워크입니다.
이 프레임워크는 문제 해결을 검색 프로세스로 취급하여 모델이 다양한 중간 단계를 생성하고, 그 유망성을 평가하며, 가장 유망한 경로를 탐색하도록 합니다.

이 기법은 접근 방식이 여러 가지인 복잡한 문제나 최적의 경로를 찾기 전에 다양한 대안을 탐색해야 하는 솔루션에 특히 강력합니다.

::: info
원본 "Prompt Engineering" 가이드에는 복잡성 때문인지 ToT에 대한 구현 예제가 제공되지 않습니다.
아래는 핵심 개념을 보여주는 간소화된 예제입니다.
:::

게임 해결 ToT 예제:

```java
// 섹션 2.7 구현: 생각의 트리(ToT) - 게임 해결 예제
public void pt_tree_of_thoughts_game(ChatClient chatClient) {
    // 1단계: 여러 초기 수 생성
    String initialMoves = chatClient
            .prompt("""
                    You are playing a game of chess. The board is in the starting position.
                    Generate 3 different possible opening moves. For each move:
                    1. Describe the move in algebraic notation
                    2. Explain the strategic thinking behind this move
                    3. Rate the move's strength from 1-10
                    """)
            .options(ChatOptions.builder()
                    .temperature(0.7))
            .call()
            .content();

    // 2단계: 가장 유망한 수 평가 및 선택
    String bestMove = chatClient
            .prompt()
            .user(u -> u.text("""
                    Analyze these opening moves and select the strongest one:
                    {moves}

                    Explain your reasoning step by step, considering:
                    1. Position control
                    2. Development potential
                    3. Long-term strategic advantage

                    Then select the single best move.
                    """).param("moves", initialMoves))
            .call()
            .content();

    // 3단계: 최선의 수로부터 향후 게임 상태 탐색
    String gameProjection = chatClient
            .prompt()
            .user(u -> u.text("""
                    Based on this selected opening move:
                    {best_move}

                    Project the next 3 moves for both players. For each potential branch:
                    1. Describe the move and counter-move
                    2. Evaluate the resulting position
                    3. Identify the most promising continuation

                    Finally, determine the most advantageous sequence of moves.
                    """).param("best_move", bestMove))
            .call()
            .content();
}
```

**참고 문헌:** Yao, S., et al. (2023).
"Tree of Thoughts: Deliberate Problem Solving with Large Language Models." arXiv:2305.10601.
[https://arxiv.org/abs/2305.10601](https://arxiv.org/abs/2305.10601)

### 2.8 자동 프롬프트 엔지니어링 (Automatic Prompt Engineering, APE) {#_2_8_automatic_prompt_engineering}

자동 프롬프트 엔지니어링(Automatic Prompt Engineering)은 대체 프롬프트를 생성하고 평가하는 데 AI를 활용합니다.
이 메타 기법은 언어 모델 자체를 활용하여 다양한 프롬프트 변형을 생성, 개선 및 벤치마킹함으로써 특정 작업에 대한 최적의 구성을 찾아냅니다.

체계적으로 프롬프트 변형을 생성하고 평가함으로써, APE는 특히 복잡한 작업에서 수동 엔지니어링보다 더 효과적인 프롬프트를 찾아낼 수 있습니다.
이는 AI를 사용하여 AI 자체의 성능을 향상시키는 방법입니다.

```java
// 섹션 2.8 구현: 자동 프롬프트 엔지니어링
public void pt_automatic_prompt_engineering(ChatClient chatClient) {
    // 동일한 요청의 변형 생성
    String orderVariants = chatClient
            .prompt("""
                    We have a band merchandise t-shirt webshop, and to train a
                    chatbot we need various ways to order: "One Metallica t-shirt
                    size S". Generate 10 variants, with the same semantics but keep
                    the same meaning.
                    """)
            .options(ChatOptions.builder()
                    .temperature(1.0))  // 창의성을 위해 높은 온도 설정
            .call()
            .content();

    // 최적의 변형 평가 및 선택
    String output = chatClient
            .prompt()
            .user(u -> u.text("""
                    Please perform BLEU (Bilingual Evaluation Understudy) evaluation on the following variants:
                    ----
                    {variants}
                    ----

                    Select the instruction candidate with the highest evaluation score.
                    """).param("variants", orderVariants))
            .call()
            .content();
}
```

APE는 프로덕션 시스템용 프롬프트를 최적화하고, 수동 프롬프트 엔지니어링이 한계에 부딪힌 까다로운 작업을 해결하며, 대규모 환경에서 체계적으로 프롬프트 품질을 향상시키는 데 특히 유용합니다.

**참고 문헌:** Zhou, Y., et al. (2022). "Large Language Models Are Human-Level Prompt Engineers." arXiv:2211.01910. [https://arxiv.org/abs/2211.01910](https://arxiv.org/abs/2211.01910)

### 2.9 코드 프롬프팅 (Code Prompting) {#_2_9_code_prompting}

코드 프롬프팅은 코드 관련 작업을 위한 특화된 기법을 의미합니다.
이 기법들은 프로그래밍 언어를 이해하고 생성하는 LLM의 능력을 활용하여 새 코드 작성, 기존 코드 설명, 문제 디버깅, 언어 간 코드 변환 등을 수행할 수 있게 합니다.

효과적인 코드 프롬프팅을 위해서는 일반적으로 명확한 사양, 적절한 컨텍스트(라이브러리, 프레임워크, 스타일 가이드라인), 그리고 때로는 유사한 코드 예시가 필요합니다.
보다 결정론적인 출력을 얻기 위해 온도 설정은 대개 낮게(0.1-0.3) 유지됩니다.

````java
// 섹션 2.9.1 구현: 코드 작성을 위한 프롬프트
public void pt_code_prompting_writing_code(ChatClient chatClient) {
    String bashScript = chatClient
            .prompt("""
                    Write a code snippet in Bash, which asks for a folder name.
                    Then it takes the contents of the folder and renames all the
                    files inside by prepending the name draft to the file name.
                    """)
            .options(ChatOptions.builder()
                    .temperature(0.1))  // 결정론적 코드를 위해 낮은 온도 설정
            .call()
            .content();
}

// 섹션 2.9.2 구현: 코드 설명을 위한 프롬프트
public void pt_code_prompting_explaining_code(ChatClient chatClient) {
    String code = """
            #!/bin/bash
            echo "Enter the folder name: "
            read folder_name
            if [ ! -d "$folder_name" ]; then
            echo "Folder does not exist."
            exit 1
            fi
            files=( "$folder_name"/* )
            for file in "${files[@]}"; do
            new_file_name="draft_$(basename "$file")"
            mv "$file" "$new_file_name"
            done
            echo "Files renamed successfully."
            """;

    String explanation = chatClient
            .prompt()
            .user(u -> u.text("""
                    Explain to me the below Bash code:
                    ```
                    {code}
                    ```
                    """).param("code", code))
            .call()
            .content();
}

// 섹션 2.9.3 구현: 코드 변환을 위한 프롬프트
public void pt_code_prompting_translating_code(ChatClient chatClient) {
    String bashCode = """
            #!/bin/bash
            echo "Enter the folder name: "
            read folder_name
            if [ ! -d "$folder_name" ]; then
            echo "Folder does not exist."
            exit 1
            fi
            files=( "$folder_name"/* )
            for file in "${files[@]}"; do
            new_file_name="draft_$(basename "$file")"
            mv "$file" "$new_file_name"
            done
            echo "Files renamed successfully."
            """;

    String pythonCode = chatClient
            .prompt()
            .user(u -> u.text("""
                    Translate the below Bash code to a Python snippet:
                    {code}
                    """).param("code", bashCode))
            .call()
            .content();
}
````

코드 프롬프팅은 자동화된 코드 문서화, 프로토타이핑, 프로그래밍 개념 학습 및 프로그래밍 언어 간 변환에 특히 유용합니다.
퓨샷 프롬프팅이나 생각의 사슬과 같은 기법과 결합하면 그 효과를 더욱 높일 수 있습니다.

**참고 문헌:** Chen, M., et al. (2021). "Evaluating Large Language Models Trained on Code." arXiv:2107.03374. [https://arxiv.org/abs/2107.03374](https://arxiv.org/abs/2107.03374)

## 결론 {#_conclusion}

Spring AI는 주요 프롬프트 엔지니어링 기법을 구현할 수 있는 우아한 Java API를 제공합니다.
이러한 기법을 Spring의 강력한 엔티티 매핑 및 fluent API와 결합하면 깔끔하고 유지보수하기 쉬운 코드로 정교한 AI 기반 애플리케이션을 구축할 수 있습니다.

가장 효과적인 접근 방식은 여러 기법을 결합하는 경우가 많습니다. 예를 들어 시스템 프롬프트와 퓨샷 예시를 함께 사용하거나, 생각의 사슬을 역할 프롬프팅과 결합하는 식입니다.
Spring AI의 유연한 API를 사용하면 이러한 조합을 간단하게 구현할 수 있습니다.

프로덕션 애플리케이션의 경우 다음 사항을 염두에 두어야 합니다.

1. 다양한 파라미터(온도, top-k, top-p)로 프롬프트 테스트하기
2. 중요한 의사 결정에는 자기 일관성(Self-consistency) 사용 고려하기
3. 타입 안전한(type-safe) 응답을 위해 Spring AI의 엔티티 매핑 활용하기
4. 애플리케이션별 특화 지식을 제공하기 위해 맥락 프롬프팅(Contextual prompting) 사용하기

이러한 기법들과 Spring AI의 강력한 추상화를 활용하면 일관되고 고품질의 결과를 제공하는 견고한 AI 기반 애플리케이션을 개발할 수 있습니다.

## 참고 자료 {#_references}

1. Brown, T. B., et al. (2020). "Language Models are Few-Shot Learners." arXiv:2005.14165.
2. Wei, J., et al. (2022). "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." arXiv:2201.11903.
3. Wang, X., et al. (2022). "Self-Consistency Improves Chain of Thought Reasoning in Language Models." arXiv:2203.11171.
4. Yao, S., et al. (2023). "Tree of Thoughts: Deliberate Problem Solving with Large Language Models." arXiv:2305.10601.
5. Zhou, Y., et al. (2022). "Large Language Models Are Human-Level Prompt Engineers." arXiv:2211.01910.
6. Zheng, Z., et al. (2023). "Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models." arXiv:2310.06117.
7. Liu, P., et al. (2021). "What Makes Good In-Context Examples for GPT-3?" arXiv:2101.06804.
8. Shanahan, M., et al. (2023). "Role-Play with Large Language Models." arXiv:2305.16367.
9. Chen, M., et al. (2021). "Evaluating Large Language Models Trained on Code." arXiv:2107.03374.
10. [Spring AI Documentation](../index.md)
11. [ChatClient API Reference](../chatclient/index.md)
12. [Google’s Prompt Engineering Guide](https://www.kaggle.com/whitepaper-prompt-engineering)