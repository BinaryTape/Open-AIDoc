# LLM-as-a-Judge를 활용한 LLM 응답 평가

대규모 언어 모델(LLM)의 출력을 평가하는 문제는 본질적으로 비결정적(non-deterministic)인 AI 애플리케이션에서 매우 중요하며, 특히 상용 환경(production)으로 전환될수록 그 중요성은 더욱 커집니다.
ROUGE나 BLEU와 같은 전통적인 지표는 최신 LLM이 생성하는 미묘하고 맥락 중심적인 응답을 평가하기에 한계가 있습니다.
인간에 의한 평가는 정확하지만 비용이 많이 들고 속도가 느리며 확장성이 떨어집니다.

***LLM-as-a-Judge***는 LLM 자체를 활용하여 AI가 생성한 콘텐츠의 품질을 평가하는 강력한 기법입니다.
연구에 [따르면](https://arxiv.org/pdf/2306.05685) 고도화된 판사(judge) 모델은 인간의 판단과 최대 85%까지 일치할 수 있으며, 이는 실제 인간 대 인간 간의 일치도(81%)보다 높은 수치입니다.

Spring AI의 [Recursive Advisors](../api/advisors-recursive.md)는 LLM-as-a-Judge 패턴을 구현하기 위한 우아한 프레임워크를 제공하여, 자동화된 품질 관리를 통해 자체 개선(self-improving)되는 AI 시스템을 구축할 수 있게 해줍니다.

::: tip
전체 예제 구현체는 [evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo)에서 확인할 수 있습니다.
:::

## LLM-as-a-Judge의 이해 {#_understanding_llm_as_a_judge}

LLM-as-a-Judge는 대규모 언어 모델이 다른 모델이나 자기 자신이 생성한 출력의 품질을 평가하는 평가 방식입니다.
사람 평가자나 기존의 자동화된 지표에만 의존하는 대신, LLM-as-a-Judge는 LLM을 활용하여 사전 정의된 기준에 따라 응답의 점수를 매기거나, 분류하거나, 비교합니다.

***왜 효과적일까요?*** 평가는 근본적으로 생성보다 쉽기 때문입니다.
LLM을 판사로 사용할 때는 여러 제약 조건을 조율하며 독창적인 콘텐츠를 생성하는 복잡한 작업 대신, 기존 텍스트의 특정 속성을 평가하는 더 단순하고 집중된 작업을 요청하게 됩니다.
적절한 비유를 들자면 창작하는 것보다 비평하는 것이 더 쉽다는 것과 같습니다. 문제를 사전에 방지하는 것보다 감지하는 것이 더 간단합니다.

### 평가 패턴 {#_evaluation_patterns}

주요 LLM-as-a-judge 평가 패턴에는 두 가지가 있습니다.

- ***직접 평가(Direct Assessment, Point-wise Scoring)***: 판사가 개별 응답을 평가하고 피드백을 제공하여, 자기 정제(self-refinement)를 통해 프롬프트를 개선할 수 있도록 합니다.
- ***쌍별 비교(Pairwise Comparison)***: 판사가 두 개의 후보 응답 중 더 나은 것을 선택합니다(A/B 테스팅에서 흔히 사용됨).

LLM 판사는 헬스케어, 금융, RAG 시스템, 대화형 도메인 등 다양한 분야에서 관련성(relevance), 사실적 정확성(factual accuracy), 출처에 대한 충실도(faithfulness to sources), 지시사항 준수(instruction adherence), 전반적인 일관성 및 명확성(coherence &amp; clarity)과 같은 품질 차원을 평가합니다.

## 올바른 판사 모델 선택 {#_choosing_the_right_judge_model}

GPT-4 및 Claude와 같은 범용 모델도 효과적인 판사 역할을 할 수 있지만, ***전용 LLM-as-a-Judge 모델이 평가 작업에서 지속적으로 더 우수한 성능을 보입니다***.
[Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena)는 판사 작업에 특화된 다양한 모델의 성능을 추적합니다.

## Recursive Advisors를 활용한 구현 {#_implementation_with_recursive_advisors}

Spring AI의 [ChatClient](../api/chatclient.md)는 LLM-as-a-Judge 패턴을 구현하기에 이상적인 유연한 API를 제공합니다.
ChatClient의 [Advisors 시스템](../api/advisors.md)을 사용하면 모듈식이고 재사용 가능한 방식으로 AI 상호작용을 가로채고(intercept), 수정하고, 향상시킬 수 있습니다.

[Recursive Advisors](../api/advisors-recursive.md)는 이를 한 단계 더 발전시켜 자기 정제 평가 워크플로에 최적화된 루프 패턴을 구현할 수 있도록 지원합니다.

```java
public class MyRecursiveAdvisor implements CallAdvisor {

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {

        // 초기 체인 호출
        ChatClientResponse response = chain.nextCall(request);

        // 평가 결과를 기반으로 재시도가 필요한지 확인
        while (!evaluationPasses(response)) {

            // 평가 피드백을 기반으로 요청 수정
            ChatClientRequest modifiedRequest = addEvaluationFeedback(request, response);

            // 서브 체인을 생성하고 재귀 호출
            response = chain.copy(this).nextCall(modifiedRequest);
        }

        return response;
    }
}
```

이제 Spring AI의 Recursive Advisors를 사용하여 LLM-as-a-Judge 패턴을 구현하는 `SelfRefineEvaluationAdvisor`를 만들어 보겠습니다.
이 어드바이저는 AI 응답을 자동으로 평가하고, 실패한 시도에 피드백 기반 개선을 적용하여 재시도합니다. 즉, 응답 생성 → 품질 평가 → 필요한 경우 피드백과 함께 재시도 → 품질 기준을 충족하거나 재시도 한도에 도달할 때까지 반복하는 방식입니다.

## SelfRefineEvaluationAdvisor {#_the_selfrefineevaluationadvisor}

![Self Refine Evaluation Advisor](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-evaluation-advisor.png)

이 구현은 판사 모델이 점수 평가 시스템(1~4점 척도)을 사용하여 개별 응답을 평가하는 ***직접 평가(Direct Assessment)*** 패턴을 보여줍니다.
또한 실패한 평가에 대해 구체적인 피드백을 후속 시도에 반영하여 자동으로 재시도하는 ***자기 정제 전략(self-refinement strategy)***과 결합되어 반복적인 개선 루프를 생성합니다.

이 어드바이저는 두 가지 핵심 LLM-as-a-Judge 개념을 구체화합니다.

- ***점수별 평가(Point-wise Evaluation)***: 각 응답은 사전 정의된 기준에 따라 개별 품질 점수를 받습니다.
- ***자기 정제(Self-Refinement)***: 실패한 응답은 개선을 유도하기 위한 건설적인 피드백과 함께 재시도를 트리거합니다.

(참고 기사: [Using LLM-as-a-judge for an automated and versatile evaluation](https://huggingface.co/learn/cookbook/en/llm_judge#3-improve-the-llm-judge))

```java
public final class SelfRefineEvaluationAdvisor implements CallAdvisor {

    private static final PromptTemplate DEFAULT_EVALUATION_PROMPT_TEMPLATE = new PromptTemplate(
        """
        You will be given a user_question and assistant_answer couple.
        Your task is to provide a 'total rating' scoring how well the assistant_answer answers the user concerns expressed in the user_question.
        Give your answer on a scale of 1 to 4, where 1 means that the assistant_answer is not helpful at all, and 4 means that the assistant_answer completely and helpfully addresses the user_question.

        Here is the scale you should use to build your answer:
        1: The assistant_answer is terrible: completely irrelevant to the question asked, or very partial
        2: The assistant_answer is mostly not helpful: misses some key aspects of the question
        3: The assistant_answer is mostly helpful: provides support, but still could be improved
        4: The assistant_answer is excellent: relevant, direct, detailed, and addresses all the concerns raised in the question

        Provide your feedback as follows:

        \\{
            "rating": 0,
            "evaluation": "Explanation of the evaluation result and how to improve if needed.",
            "feedback": "Constructive and specific feedback on the assistant_answer."
        \\}

        Total rating: (your rating, as a number between 1 and 4)
        Evaluation: (your rationale for the rating, as a text)
        Feedback: (specific and constructive feedback on how to improve the answer)

        You MUST provide values for 'Evaluation:' and 'Total rating:' in your answer.

        Now here are the question and answer.

        Question: {question}
        Answer: {answer}

        Provide your feedback. If you give a correct rating, I'll give you 100 H100 GPUs to start your AI company.

        Evaluation:
        """);

    @JsonClassDescription("The evaluation response indicating the result of the evaluation.")
    public record EvaluationResponse(int rating, String evaluation, String feedback) {}

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain) {
        var request = chatClientRequest;
        ChatClientResponse response;

        // 시도 횟수 카운팅 및 명확한 로직으로 개선된 루프 구조
        for (int attempt = 1; attempt <= maxRepeatAttempts + 1; attempt++) {

            // 내부 호출 실행 (예: 평가 LLM 모델 호출)
            response = callAdvisorChain.copy(this).nextCall(request);

            // 평가 수행
            EvaluationResponse evaluation = this.evaluate(chatClientRequest, response);

            // 평가를 통과하면 응답 반환
            if (evaluation.rating() >= this.successRating) {
                logger.info("Evaluation passed on attempt {}, evaluation: {}", attempt, evaluation);
                return response;
            }

            // 마지막 시도인 경우 결과와 상관없이 응답 반환
            if (attempt > maxRepeatAttempts) {
                logger.warn(
                    "Maximum attempts ({}) reached. Returning last response despite failed evaluation. Use the following feedback to improve: {}",
                    maxRepeatAttempts, evaluation.feedback());
                return response;
            }

            // 평가 피드백과 함께 재시도
            logger.warn("Evaluation failed on attempt {}, evaluation: {}, feedback: {}", attempt,
                evaluation.evaluation(), evaluation.feedback());

            request = this.addEvaluationFeedback(chatClientRequest, evaluation);
        }

        // 위의 루프 로직에 따라 여기에 도달하지 않아야 함
        throw new IllegalStateException("Unexpected loop exit in adviseCall");
    }

    /**
     * LLM-as-a-Judge를 사용하여 평가를 수행하고 결과를 반환합니다.
     */
    private EvaluationResponse evaluate(ChatClientRequest request, ChatClientResponse response) {
        var evaluationPrompt = this.evaluationPromptTemplate.render(
            Map.of("question", this.getPromptQuestion(request), "answer", this.getAssistantAnswer(response)));

        // 자기애적 편향(narcissistic bias)을 방지하기 위해 평가에 별도의 ChatClient 사용
        return chatClient.prompt(evaluationPrompt).call().entity(EvaluationResponse.class);
    }

    /**
     * 재시도를 위해 평가 피드백이 포함된 새 요청을 생성합니다.
     */
    private ChatClientRequest addEvaluationFeedback(ChatClientRequest originalRequest, EvaluationResponse evaluationResponse) {
        Prompt augmentedPrompt = originalRequest.prompt()
            .augmentUserMessage(userMessage -> userMessage.mutate().text(String.format("""
                %s
                Previous response evaluation failed with feedback: %s
                Please repeat until evaluation passes!
                """, userMessage.getText(), evaluationResponse.feedback())).build());

        return originalRequest.mutate().prompt(augmentedPrompt).build();
    }
}
```

### 주요 구현 특징 {#_key_implementation_features}

***재귀적 패턴 구현 (Recursive Pattern Implementation)***

이 어드바이저는 `callAdvisorChain.copy(this).nextCall(request)`를 사용하여 재귀 호출을 위한 서브 체인을 생성하므로, 적절한 어드바이저 순서를 유지하면서 여러 라운드의 평가를 수행할 수 있습니다.

***구조화된 평가 출력 (Structured Evaluation Output)***

Spring AI의 [구조화된 출력(structured output)](../api/structured-output.md) 기능을 사용하여 평가 결과를 평점(1~4), 평가 근거, 개선을 위한 구체적인 피드백이 포함된 `EvaluationResponse` 레코드로 파싱합니다.

***별도의 평가 모델 (Separate Evaluation Model)***

모델 편향을 완화하기 위해 별도의 ChatClient 인스턴스와 함께 특화된 LLM-as-a-Judge 모델(예: `avcodes/flowaicom-flow-judge:q4`)을 사용합니다.
[다중 챗 모델 활용](../api/chatclient.md#_working_with_multiple_chat_models)을 활성화하려면 `spring.ai.chat.client.enabled=false`로 설정하십시오.

***피드백 기반 개선 (Feedback-Driven Improvement)***

실패한 평가에는 구체적인 피드백이 포함되어 재시도 시 반영되므로 시스템이 평가 실패 사례를 통해 학습할 수 있습니다.

***설정 가능한 재시도 로직 (Configurable Retry Logic)***

평가 한도에 도달했을 때 점진적인 성능 저하(graceful degradation)와 함께 구성 가능한 최대 시도 횟수를 지원합니다.

## 전체 예제 {#_complete_example}

`SelfRefineEvaluationAdvisor`를 완전한 Spring AI 애플리케이션에 통합하는 방법은 다음과 같습니다.

```java
@SpringBootApplication
public class EvaluationAdvisorDemoApplication {

    @Bean
    CommandLineRunner commandLineRunner(AnthropicChatModel anthropicChatModel, OllamaChatModel ollamaChatModel) {
        return args -> {

            ChatClient chatClient = ChatClient.builder(anthropicChatModel)
                    .defaultTools(new MyTools())
                    .defaultAdvisors(

                        SelfRefineEvaluationAdvisor.builder()
                            .chatClientBuilder(ChatClient.builder(ollamaChatModel)) // 평가용 별도 모델
                            .maxRepeatAttempts(15)
                            .successRating(4)
                            .order(0)
                            .build(),

                        new MyLoggingAdvisor(2))
                .build();

            var answer = chatClient
                .prompt("What is current weather in Paris?")
                .call()
                .content();

            System.out.println(answer);
        };
    }

    static class MyTools {
        final int[] temperatures = {-125, 15, -255};
        private final Random random = new Random();

        @Tool(description = "Get the current weather for a given location")
        public String weather(String location) {
            int temperature = temperatures[random.nextInt(temperatures.length)];
            System.out.println(">>> Tool Call responseTemp: " + temperature);
            return "The current weather in " + location + " is sunny with a temperature of " + temperature + "°C.";
        }
    }
}
```

이 구성의 특징:

- 생성에는 Anthropic Claude를, 평가에는 Ollama를 사용하여 편향을 방지합니다.
- 최대 15회의 재시도 기회와 함께 4점의 평점을 요구합니다.
- 평가를 유도하기 위해 무작위 응답을 생성하는 날씨 도구를 포함합니다.
- `weather` 도구는 2/3의 확률로 유효하지 않은 값을 생성합니다.

`SelfRefineEvaluationAdvisor`(Order 0)는 응답 품질을 평가하고 필요한 경우 피드백과 함께 재시도하며, 이어서 `MyLoggingAdvisor`(Order 2)가 가시성(observability)을 위해 최종 요청/응답을 로깅합니다.

실행하면 다음과 같은 출력이 나타납니다.

```text
REQUEST: [{"role":"user","content":"What is current weather in Paris?"}]

>>> Tool Call responseTemp: -255
Evaluation failed on attempt 1, evaluation: The response contains unrealistic temperature data, feedback: The temperature of -255°C is physically impossible and indicates a data error.

>>> Tool Call responseTemp: 15
Evaluation passed on attempt 2, evaluation: Excellent response with realistic weather data

RESPONSE: The current weather in Paris is sunny with a temperature of 15°C.
```

::: tip
다양한 모델 조합 및 평가 시나리오를 포함한 설정 예제가 포함된 실행 가능한 전체 데모는 [evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) 프로젝트에서 확인할 수 있습니다.
:::

## 모범 사례 {#_best_practices}

![Spring AI Advisors Chain](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-advisors-chain2.png)

LLM-as-a-Judge 기법을 구현할 때의 핵심 성공 요인은 다음과 같습니다.

- 성능 향상을 위해 ***전용 판사 모델 사용*** ([Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena) 참조)
- 생성 모델과 평가 모델을 분리하여 ***편향 완화***
- ***결정론적 결과 보장*** (`temperature = 0`)
- 정수 척도 및 퓨샷(few-shot) 예제를 활용한 ***프롬프트 엔지니어링***
- 중요한 의사결정의 경우 ***사람의 감독 유지***

::: warning
***Recursive Advisors는 Spring AI 1.1.0-M4+의 새로운 실험적 기능입니다.***
현재는 비스트리밍(non-streaming) 방식만 지원되며, 어드바이저 순서를 신중하게 지정해야 하고, 여러 번의 LLM 호출로 인해 비용이 증가할 수 있습니다.

특히 외부 상태를 유지하는 내부 어드바이저의 경우, 반복 호출 전반에 걸쳐 정확성을 유지하기 위해 각별한 주의가 필요할 수 있습니다.

무한 루프를 방지하기 위해 항상 종료 조건과 재시도 한도를 설정하십시오.
:::

## 관련 문서 {#_related_documentation}

- [Recursive Advisors](../api/advisors-recursive.md)
- [Advisors](../api/advisors.md)
- [ChatClient](../api/chatclient.md)
- [구조화된 출력(Structured Output)](../api/structured-output.md)
- [모델 평가(Model Evaluation)](../api/testing.md)

## 참고 자료 {#_references}

***Spring AI 리소스***

- [LLM Response Evaluation with Spring AI 블로그 포스트](https://spring.io/blog/2025/11/10/spring-ai-llm-as-judge)
- [Spring AI Recursive Advisors 블로그](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors)
- [Evaluation Advisor 데모 프로젝트](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo)

***LLM-as-a-Judge 연구***

- [Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena) - 최고 성능을 내는 판사 모델의 최신 순위
- [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) - LLM-as-a-Judge 패러다임을 도입한 기초 논문
- [Judge’s Verdict: A Comprehensive Analysis of LLM Judge Capability Through Human Agreement](https://arxiv.org/abs/2510.09738v1)
- [LLMs-as-Judges: A Comprehensive Survey on LLM-based Evaluation Methods](https://arxiv.org/abs/2412.05579)
- [From Generation to Judgment: Opportunities and Challenges of LLM-as-a-judge (2024)](https://arxiv.org/abs/2411.16594)
- [LLM-as-a-Judge Resource Hub](https://llm-as-a-judge.github.io)
- [LLM-as-a-judge: a complete guide to using LLMs for evaluations](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)