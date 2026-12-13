# 使用 LLM-as-a-Judge 進行 LLM 回應評估

評估大型語言模型 (LLM) 的輸出對於眾所周知具非確定性 (non-deterministic) 的 AI 應用程式至關重要，特別是在邁向生產環境的過程中。
當評估現代 LLM 所產生的細緻且具上下文關聯的回應時，傳統指標（如 ROUGE 和 BLEU）已顯得力不從心。
人工評估雖然準確，但成本高昂、速度緩慢且無法規模化。

***LLM-as-a-Judge*** 是一種強大的技術，它利用 LLM 本身來評估 AI 產生內容的品質。
研究[表明](https://arxiv.org/pdf/2306.05685)，先進的評判模型與人類判斷的一致性可高達 85%，這實際上高於人類與人類之間的一致性（81%）。

Spring AI 的[遞迴 Advisors (Recursive Advisors)](../api/advisors-recursive.md) 提供了一個簡潔優雅的架構來實作 LLM-as-a-Judge 模式，使您能夠建構具備自動化品質控制的自我改進型 AI 系統。

::: tip
在 [evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) 中可找到完整的範例實作。
:::

## 理解 LLM-as-a-Judge {#_understanding_llm_as_a_judge}

LLM-as-a-Judge 是一種評估方法，由大型語言模型來評估其他模型或其自身所產生輸出的品質。
LLM-as-a-Judge 不僅僅依賴人工評估者或傳統的自動化指標，而是利用 LLM 根據預先定義的標準對回應進行評分、分類或比較。

***為什麼這種方法有效？*** 評估從根本上來說比生成更為容易。
當您將 LLM 用作評判時，您是在要求它執行一項更簡單、更聚焦的任務（評估現有文字的特定屬性），而不是在平衡多重條件的同時建立原創內容的複雜任務。
一個貼切的比喻是：批評比創作更容易。發現問題比預防問題更簡單。

### 評估模式 {#_evaluation_patterns}

LLM-as-a-judge 主要有兩種評估模式：

- ***直接評估 (Direct Assessment)***（單點評分，Point-wise Scoring）：評判模型評估單一回應，提供可透過自我改進來改善提示 (prompt) 的回饋
- ***成對比較 (Pairwise Comparison)***：評判模型從兩個候選回應中選擇較佳者（常見於 A/B 測試）

LLM 評判會針對醫療保健、金融、RAG 系統和對話等多個領域，評估相關性、事實準確性、對來源的忠實度、指令遵循度以及整體連貫性與清晰度等品質維度。

## 選擇合適的評判模型 {#_choosing_the_right_judge_model}

雖然通用模型（如 GPT-4 和 Claude）可以作為有效的評判，但***專門的 LLM-as-a-Judge 模型在評估任務中的表現始終優於它們***。
[Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena) 追蹤了專門用於評判任務的各種模型效能。

## 使用遞迴 Advisors 實作 {#_implementation_with_recursive_advisors}

Spring AI 的 [ChatClient](../api/chatclient.md) 提供流暢的 API，非常適合實作 LLM-as-a-Judge 模式。
其 [Advisors 系統](../api/advisors.md)允許您以模組化、可重複使用的方式攔截、修改和增強 AI 互動。

[Recursive Advisors](../api/advisors-recursive.md) 則更進一步，支援迴圈模式，非常適合自我改進的評估工作流程：

```java
public class MyRecursiveAdvisor implements CallAdvisor {

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {

        // 最初呼叫鏈
        ChatClientResponse response = chain.nextCall(request);

        // 根據評估檢查是否需要重試
        while (!evaluationPasses(response)) {

            // 根據評估回饋修改請求
            ChatClientRequest modifiedRequest = addEvaluationFeedback(request, response);

            // 建立子鏈並進行遞迴呼叫
            response = chain.copy(this).nextCall(modifiedRequest);
        }

        return response;
    }
}
```

我們將實作一個體現 LLM-as-a-Judge 模式的 `SelfRefineEvaluationAdvisor`，並結合使用 Spring AI 的 Recursive Advisors。
此 advisor 會自動評估 AI 回應，並透過回饋驅動的改進來重試失敗的嘗試：生成回應 → 評估品質 → 必要時帶入回饋重試 → 重複直到達到品質門檻或達到重試次數上限。

## SelfRefineEvaluationAdvisor {#_the_selfrefineevaluationadvisor}

![Self Refine Evaluation Advisor](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-evaluation-advisor.png)

此實作示範了***直接評估 (Direct Assessment)*** 模式，其中評判模型使用單點評分系統（1-4 分級）來評估個別回應。
它將此與***自我改進策略 (self-refinement strategy)*** 相結合，透過將具體回饋納入後續嘗試中，自動重試未通過的評估，形成一個反覆運算改善的迴圈。

該 advisor 體現了兩個核心 LLM-as-a-Judge 概念：

- ***單點評估 (Point-wise Evaluation)***：每個回應根據預先定義的標準獲得個別品質評分
- ***自我改進 (Self-Refinement)***：失敗的回應會觸發帶有建設性回饋的重試嘗試，以指導改進

（基於文章：[Using LLM-as-a-judge for an automated and versatile evaluation](https://huggingface.co/learn/cookbook/en/llm_judge#3-improve-the-llm-judge)）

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

        // 改進的迴圈結構，具備更佳的嘗試計數與更清晰的邏輯
        for (int attempt = 1; attempt <= maxRepeatAttempts + 1; attempt++) {

            // 進行內部呼叫（例如呼叫評估 LLM 模型）
            response = callAdvisorChain.copy(this).nextCall(request);

            // 執行評估
            EvaluationResponse evaluation = this.evaluate(chatClientRequest, response);

            // 若評估通過，回傳回應
            if (evaluation.rating() >= this.successRating) {
                logger.info("Evaluation passed on attempt {}, evaluation: {}", attempt, evaluation);
                return response;
            }

            // 若這是最後一次嘗試，無論如何都回傳回應
            if (attempt > maxRepeatAttempts) {
                logger.warn(
                    "Maximum attempts ({}) reached. Returning last response despite failed evaluation. Use the following feedback to improve: {}",
                    maxRepeatAttempts, evaluation.feedback());
                return response;
            }

            // 帶入評估回饋進行重試
            logger.warn("Evaluation failed on attempt {}, evaluation: {}, feedback: {}", attempt,
                evaluation.evaluation(), evaluation.feedback());

            request = this.addEvaluationFeedback(chatClientRequest, evaluation);
        }

        // 由於上述迴圈邏輯，理論上絕不會執行到這裡
        throw new IllegalStateException("Unexpected loop exit in adviseCall");
    }

    /**
     * 使用 LLM-as-a-Judge 執行評估並回傳結果。
     */
    private EvaluationResponse evaluate(ChatClientRequest request, ChatClientResponse response) {
        var evaluationPrompt = this.evaluationPromptTemplate.render(
            Map.of("question", this.getPromptQuestion(request), "answer", this.getAssistantAnswer(response)));

        // 評估使用獨立的 ChatClient 以避免自戀偏差 (narcissistic bias)
        return chatClient.prompt(evaluationPrompt).call().entity(EvaluationResponse.class);
    }

    /**
     * 建立帶有評估回饋的新請求以進行重試。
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

### 主要實作特色 {#_key_implementation_features}

***遞迴模式實作***

此 advisor 使用 `callAdvisorChain.copy(this).nextCall(request)` 建立用於遞迴呼叫的子鏈，從而在維持適當 advisor 順序的同時支援多輪評估。

***結構化評估輸出***

利用 Spring AI 的[結構化輸出 (Structured Output)](../api/structured-output.md) 功能，評估結果會被剖析為 `EvaluationResponse` record，其中包含評分（1-4 分）、評估理由以及用於改進的具體回饋。

***獨立的評估模型***

使用專門的 LLM-as-a-Judge 模型（例如 `avcodes/flowaicom-flow-judge:q4`）搭配不同的 ChatClient 執行個體，以減輕模型偏差。
設定 `spring.ai.chat.client.enabled=false` 即可啟用[使用多個 Chat 模型](../api/chatclient.md#_working_with_multiple_chat_models)。

***回饋驅動的改進***

未通過的評估會包含具體回饋，這些回饋會被納入重試嘗試中，使系統能夠從評估失敗中學習改進。

***可設定的重試邏輯***

支援可設定的重試次數上限，當達到評估限制時可進行正常降級 (graceful degradation)。

## 完整範例 {#_complete_example}

以下說明如何將 `SelfRefineEvaluationAdvisor` 整合到完整的 Spring AI 應用程式中：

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
                            .chatClientBuilder(ChatClient.builder(ollamaChatModel)) // 用於評估的獨立模型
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

此設定：

- 使用 Anthropic Claude 進行生成，並使用 Ollama 進行評估（避免偏差）
- 要求評分為 4 分，最多重試 15 次
- 包含一個產生隨機回應以觸發評估的天氣工具
- `weather` 工具在 2/3 的情況下會產生無效值

`SelfRefineEvaluationAdvisor`（Order 0）負責評估回應品質並視需要帶入回饋進行重試，隨後由 `MyLoggingAdvisor`（Order 2）記錄最終的請求／回應以供可觀測性分析。

執行時，您會看到類似如下的輸出：

```text
REQUEST: [{"role":"user","content":"What is current weather in Paris?"}]

>>> Tool Call responseTemp: -255
Evaluation failed on attempt 1, evaluation: The response contains unrealistic temperature data, feedback: The temperature of -255°C is physically impossible and indicates a data error.

>>> Tool Call responseTemp: 15
Evaluation passed on attempt 2, evaluation: Excellent response with realistic weather data

RESPONSE: The current weather in Paris is sunny with a temperature of 15°C.
```

::: tip
包含不同模型組合和評估情境等設定範例的完整可執行展示專案，可在 [evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) 專案中取得。
:::

## 最佳實務 {#_best_practices}

![Spring AI Advisors Chain](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-advisors-chain2.png)

實作 LLM-as-a-Judge 技術的關鍵成功因素包括：

- ***使用專用的評判模型***以獲得更佳效能（請參閱 [Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena)）
- 透過獨立的生成／評估模型來***減輕偏差***
- ***確保結果的確定性***（temperature = 0）
- 使用整數等級與少樣本範例 (few-shot examples) 來***設計提示詞***
- 在高風險決策中***保持人工監督***

::: warning
***Recursive Advisors 是 Spring AI 1.1.0-M4+ 中的一項全新實驗性功能。***
目前它們僅支援非串流模式，需要謹慎安排 advisor 的順序，並且可能因多次 LLM 呼叫而增加成本。

對於維護外部狀態的內部 advisor 要格外小心——它們可能需要額外處理以確保在跨迭代時的正確性。

務必設定終止條件與重試限制以防止無窮迴圈。
:::

## 相關文件 {#_related_documentation}

- [Recursive Advisors](../api/advisors-recursive.md)
- [Advisors](../api/advisors.md)
- [ChatClient](../api/chatclient.md)
- [結構化輸出 (Structured Output)](../api/structured-output.md)
- [模型評估 (Model Evaluation)](../api/testing.md)

## 參考資料 {#_references}

***Spring AI 資源***

- [LLM Response Evaluation with Spring AI 部落格文章](https://spring.io/blog/2025/11/10/spring-ai-llm-as-judge)
- [Spring AI Recursive Advisors 部落格](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors)
- [Evaluation Advisor 展示專案](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo)

***LLM-as-a-Judge 研究***

- [Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena) - 表現最佳評判模型的最新排名
- [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) - 提出 LLM-as-a-Judge 範式的基礎論文
- [Judge’s Verdict: A Comprehensive Analysis of LLM Judge Capability Through Human Agreement](https://arxiv.org/abs/2510.09738v1)
- [LLMs-as-Judges: A Comprehensive Survey on LLM-based Evaluation Methods](https://arxiv.org/abs/2412.05579)
- [From Generation to Judgment: Opportunities and Challenges of LLM-as-a-judge (2024)](https://arxiv.org/abs/2411.16594)
- [LLM-as-a-Judge Resource Hub](https://llm-as-a-judge.github.io)
- [LLM-as-a-judge: a complete guide to using LLMs for evaluations](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)