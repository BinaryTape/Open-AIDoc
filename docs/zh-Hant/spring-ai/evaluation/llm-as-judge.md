# 使用 LLM-as-a-Judge 進行 LLM 回應評估

評估大型語言模型 (LLM) 輸出的挑戰，對於以非確定性著稱的 AI 應用程式而言至關重要，特別是在邁向生產環境時。
傳統指標（如 ROUGE 和 BLEU）在評估現代 LLM 所產生的細微、富含上下文的回應時顯得力不從心。
人工評估雖然準確，但成本高昂、速度緩慢且無法規模化。

***LLM-as-a-Judge***（LLM 作為評判者）是一項強大的技術，它利用 LLM 本身來評估 AI 生成內容的品質。
研究[表明](https://arxiv.org/pdf/2306.05685)，先進的評判模型與人類判斷的一致性最高可達 85%，這實際上高於人類評估者彼此之間的一致性 (81%)。

Spring AI 的 [Recursive Advisors](../advisors/recursive.md)（遞迴 Advisor）提供了一個優雅的架構來實作 LLM-as-a-Judge 模式，使您能夠構建具備自動化品質控制、可自我改進的 AI 系統。

::: tip
在 [evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) 中可找到完整的範例實作。
:::

## 理解 LLM-as-a-Judge {#_understanding_llm_as_a_judge}

LLM-as-a-Judge 是一種評估方法，由大型語言模型來評估其他模型或其自身所產生輸出的品質。
LLM-as-a-Judge 並非僅依賴人工評估員或傳統的自動化指標，而是利用 LLM 根據預先定義的標準對回應進行評分、分類或比較。

***為什麼它行得通？*** 從本質上講，評估比生成更容易。
當您使用 LLM 作為評判者時，您是要求它執行一項更簡單、更聚焦的任務（評估現有文字的特定屬性），而不是在平衡多種約束條件的同時建立原創內容的複雜任務。
一個貼切的比喻是：批評往往比創作容易。
發現問題比預防問題更簡單。

### 評估模式 {#_evaluation_patterns}

主要有兩種 LLM-as-a-judge 評估模式：

- ***Direct Assessment***（直接評估 / 逐點評分）：評判者評估單一回應，提供可透過自我完善 (Self-Refinement) 來改善提示詞的回饋。
- ***Pairwise Comparison***（成對比較）：評判者從兩個候選回應中選出較佳者（常見於 A/B 測試）。

LLM 評判者在醫療保健、金融、RAG 系統和對話等領域中，評估品質維度，例如相關性、事實準確性、對來源的忠實度、指令遵循度，以及整體的連貫性與清晰度。

## 選擇合適的評判模型 {#_choosing_the_right_judge_model}

雖然通用模型（如 GPT-4 和 Claude）可以作為有效的評判者，但***專門的 LLM-as-a-Judge 模型在評估任務中的表現始終優於它們***。
[Judge Arena 排行榜](https://huggingface.co/spaces/AtlaAI/judge-arena)追蹤了專門用於評判任務的各種模型的效能表現。

## 使用 Recursive Advisors 進行實作 {#_implementation_with_recursive_advisors}

Spring AI 的 [ChatClient](../chatclient/index.md) 提供了非常適合實作 LLM-as-a-Judge 模式的流式 API。
其 [Advisors 系統](../advisors/index.md)可讓您以模組化、可重複使用的方式攔截、修改並增強 AI 互動。

[Recursive Advisors](../advisors/recursive.md) 更進一步支援迴圈模式，非常適合自我完善的評估工作流程：

```java
public class MyRecursiveAdvisor implements CallAdvisor {

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {

        // 像每一輪一樣，呼叫其餘鏈的副本
        ChatClientResponse response = chain.copy(this).nextCall(request);

        // 檢查是否需要根據評估結果進行重試
        while (!evaluationPasses(response)) {

            // 根據評估回饋修改請求
            ChatClientRequest modifiedRequest = addEvaluationFeedback(request, response);

            // 建立子鏈並進行遞迴
            response = chain.copy(this).nextCall(modifiedRequest);
        }

        return response;
    }
}
```

我們將實作一個 `SelfRefineEvaluationAdvisor`，它使用 Spring AI 的 Recursive Advisors 來呈現 LLM-as-a-Judge 模式。
該 Advisor 會自動評估 AI 回應，並以回饋驅動改進的方式重試失敗的嘗試：生成回應 → 評估品質 → 如有需要則帶入回饋重試 → 重複此過程直至達到品質閾值或達到重試上限。

## SelfRefineEvaluationAdvisor 實作 {#_the_selfrefineevaluationadvisor}

![Self Refine Evaluation Advisor](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-evaluation-advisor.png)

此實作展示了 ***Direct Assessment***（直接評估）模式，其中評判模型使用逐點評分系統（1-4 分級）來評估個別回應。
它將此模式與***自我完善策略***相結合，透過將具體回饋納入後續嘗試中，自動重試未通過評估的回應，從而建立迭代改進迴圈。

該 Advisor 體現了兩個核心的 LLM-as-a-Judge 概念：

- ***逐點評估 (Point-wise Evaluation)***：每個回應根據預先定義的標準獲得個別的品質評分。
- ***自我完善 (Self-Refinement)***：未通過評估的回應會觸發帶有建設性回饋的重試嘗試，以指導改進。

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

        // 改進的迴圈結構，具有更佳的嘗試計數和更清晰的邏輯
        for (int attempt = 1; attempt <= maxRepeatAttempts + 1; attempt++) {

            // 進行內部呼叫（例如呼叫評估 LLM 模型）
            response = callAdvisorChain.copy(this).nextCall(request);

            // 執行評估
            EvaluationResponse evaluation = this.evaluate(chatClientRequest, response);

            // 若評估通過，則傳回回應
            if (evaluation.rating() >= this.successRating) {
                logger.info("Evaluation passed on attempt {}, evaluation: {}", attempt, evaluation);
                return response;
            }

            // 若已是最後一次嘗試，無論如何都傳回回應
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

        // 由於上述迴圈邏輯，此處永遠不應被執行到
        throw new IllegalStateException("Unexpected loop exit in adviseCall");
    }

    /**
     * 使用 LLM-as-a-Judge 執行評估並傳回結果。
     */
    private EvaluationResponse evaluate(ChatClientRequest request, ChatClientResponse response) {
        var evaluationPrompt = this.evaluationPromptTemplate.render(
            Map.of("question", this.getPromptQuestion(request), "answer", this.getAssistantAnswer(response)));

        // 使用獨立的 ChatClient 進行評估，以避免自戀偏差 (narcissistic bias)
        return chatClient.prompt(evaluationPrompt).call().entity(EvaluationResponse.class);
    }

    /**
     * 建立帶有評估回饋的新請求以供重試。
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

### 關鍵實作特性 {#_key_implementation_features}

***遞迴模式實作***

此 Advisor 使用 `callAdvisorChain.copy(this).nextCall(request)` 建立子鏈以進行遞迴呼叫，在維持正確 Advisor 順序的同時支援多輪評估。

***結構化評估輸出***

利用 Spring AI 的[結構化輸出](../structured-output/index.md)功能，評估結果會被剖析為包含評分 (1-4)、評估理由以及具體改進回饋的 `EvaluationResponse` Record。

***獨立的評估模型***

使用專門的 LLM-as-a-Judge 模型（例如 `avcodes/flowaicom-flow-judge:q4`）搭配不同的 ChatClient 執行個體，以減輕模型偏見。
若要為每個模型建立 `ChatClient`，請參閱[使用多個聊天模型](../chatclient/multiple-models.md)。

***回饋驅動的改進***

未通過的評估包含具體的回饋，這些回饋會被納入重試嘗試中，使系統能夠從評估失敗中學習。

***可配置的重試邏輯***

支援可配置的最大嘗試次數，並在達到評估限制時實現平穩降級。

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
                            .chatClientBuilder(ChatClient.builder(ollamaChatModel)) // 獨立的評估模型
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

- 使用 Anthropic Claude 進行生成，並使用 Ollama 進行評估（避免偏見）。
- 要求評分達到 4 分，最多重試 15 次。
- 包含一個生成隨機回應以觸發評估的天氣工具。
- `weather` 工具在 2/3 的情況下會生成無效值。

`SelfRefineEvaluationAdvisor`（順序 0）評估回應品質並在需要時帶入回饋重試，隨後由 `MyLoggingAdvisor`（順序 2）記錄最終的請求/回應以供可觀測性分析。

執行時，您將會看到類似如下的輸出：

```text
REQUEST: [{"role":"user","content":"What is current weather in Paris?"}]

>>> Tool Call responseTemp: -255
Evaluation failed on attempt 1, evaluation: The response contains unrealistic temperature data, feedback: The temperature of -255°C is physically impossible and indicates a data error.

>>> Tool Call responseTemp: 15
Evaluation passed on attempt 2, evaluation: Excellent response with realistic weather data

RESPONSE: The current weather in Paris is sunny with a temperature of 15°C.
```

::: tip
包含不同模型組合和評估情境等組態範例的完整可執行展示，可在 [evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) 專案中取得。
:::

## 最佳實務 {#_best_practices}

![Spring AI Advisors Chain](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-advisors-chain2.png)

實作 LLM-as-a-Judge 技術的關鍵成功因素包括：

- ***使用專用評判模型***以獲得更佳效能（請參閱 [Judge Arena 排行榜](https://huggingface.co/spaces/AtlaAI/judge-arena)）。
- 透過獨立的生成／評估模型來***減輕偏差***。
- ***確保結果的確定性*** (temperature = 0)。
- 運用整數分級與少樣本範例 (few-shot examples) 來***設計提示詞***。
- 對於高風險決策***保持人工監督***。

::: warning
遞迴 Advisor 會針對單一請求多次呼叫模型，這會增加延遲與成本。
遞迴 Advisor 還需要仔細安排 Advisor 的順序。
此處展示的 `SelfRefineEvaluationAdvisor` 僅實作了 `CallAdvisor`，因此它適用於 `call()`，而不適用於 `stream()`。

對於維護外部狀態的內部 Advisor 要特別小心：它們可能需要額外關注，以確保在各次迭代之間保持正確性。

務必設定終止條件與重試限制，以防止無限迴圈。
:::

::: tip 社群：Spring AI Decision Extensions
[`DecisionSelfRefineAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/self-refine/DecisionSelfRefineAdvisor/) 使用[決策模型 (Decision Model)](../models/decision.md)作為評判者來執行相同的自我完善迴圈。
評判者回答具型別的問題，因此其評判結果無需剖析。
請參閱[以決策模型為基礎進行建構](../models/decision.md#decision-extensions)。
:::

## 相關文件 {#_related_documentation}

- [Recursive Advisors](../advisors/recursive.md)
- [Advisors](../advisors/index.md)
- [ChatClient](../chatclient/index.md)
- [結構化輸出 (Structured Output)](../structured-output/index.md)
- [模型評估 (Model Evaluation)](./evaluators.md)

## 參考資料 {#_references}

***Spring AI 資源***

- [LLM Response Evaluation with Spring AI 部落格文章](https://spring.io/blog/2025/11/10/spring-ai-llm-as-judge-blog-post)
- [Spring AI Recursive Advisors 部落格](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors)
- [Evaluation Advisor 展示專案](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo)

***LLM-as-a-Judge 研究***

- [Judge Arena 排行榜](https://huggingface.co/spaces/AtlaAI/judge-arena) - 表現最佳評判模型的最新排名
- [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) - 介紹 LLM-as-a-Judge 範式的基礎論文
- [Judge’s Verdict: A Comprehensive Analysis of LLM Judge Capability Through Human Agreement](https://arxiv.org/abs/2510.09738v1)
- [LLMs-as-Judges: A Comprehensive Survey on LLM-based Evaluation Methods](https://arxiv.org/abs/2412.05579)
- [From Generation to Judgment: Opportunities and Challenges of LLM-as-a-judge (2024)](https://arxiv.org/abs/2411.16594)
- [LLM-as-a-Judge 資源中心](https://llm-as-a-judge.github.io)
- [LLM-as-a-judge: 使用 LLM 進行評估的完整指南](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)