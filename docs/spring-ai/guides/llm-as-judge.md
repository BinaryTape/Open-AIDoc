# 使用 LLM-as-a-Judge 评估大型语言模型响应

评估大型语言模型（LLM）输出的挑战对于众所周知具有非确定性的 AI 应用程序而言至关重要，特别是随着它们逐步步入生产环境。
在评估现代 LLM 生成的细致且富含上下文的响应时，ROUGE 和 BLEU 等传统指标显得力不从心。
人工评估虽然准确，但成本高昂、速度缓慢且无法扩展。

***LLM-as-a-Judge*** 是一种强大的技术，它使用 LLM 本身来评估 AI 生成内容的质量。
研究[表明](https://arxiv.org/pdf/2306.05685)，先进的评判模型与人类判断的一致性可高达 85%，这实际上甚至高于人与人之间的一致性（81%）。

Spring AI 的 [Recursive Advisors](../api/advisors-recursive.md) 为实现 LLM-as-a-Judge 模式提供了一个优雅的框架，使你能够构建具有自动化质量控制、具备自我优化能力的 AI 系统。

::: tip
在 [evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) 中可以找到完整的示例实现。
:::

## 理解 LLM-as-a-Judge {#_understanding_llm_as_a_judge}

LLM-as-a-Judge 是一种评估方法，由大型语言模型来评估其他模型或自身所生成输出的质量。
LLM-as-a-Judge 不仅依赖人工评估员或传统的自动化指标，而是利用 LLM 根据预定义的标准对响应进行打分、分类或比较。

***为什么它行之有效？*** 从本质上讲，评估比生成更容易。
当你将 LLM 用作评判者时，你是在要求它执行一项更简单、更专注的任务（评估现有文本的特定属性），而不是在兼顾多种约束的同时创建原创内容这一复杂任务。
一个恰当的比喻是：批评容易创造难；发现问题比预防问题更简单。

### 评估模式 {#_evaluation_patterns}

存在两种主要的 LLM-as-a-Judge 评估模式：

- ***直接评估 (Direct Assessment)***（单点打分 / Point-wise Scoring）：评判者评估单独的响应，并提供可通过自我优化（self-refinement）来改进提示词的反馈
- ***成对比较 (Pairwise Comparison)***：评判者从两个候选响应中选出更优的一个（常见于 A/B 测试）

LLM 评判者会在医疗健康、金融、RAG 系统以及对话等领域，评估相关性、事实准确性、对来源的忠实度、指令遵循度以及整体连贯性与清晰度等质量维度。

## 选择合适的评判模型 {#_choosing_the_right_judge_model}

尽管 GPT-4 和 Claude 等通用模型可以充当有效的评判者，但***专用的 LLM-as-a-Judge 模型在评估任务中的表现始终优于它们***。
[Judge Arena 排行榜](https://huggingface.co/spaces/AtlaAI/judge-arena)追踪了各类模型在评判任务中的具体表现。

## 使用 Recursive Advisor 进行实现 {#_implementation_with_recursive_advisors}

Spring AI 的 [ChatClient](../api/chatclient.md) 提供了非常适合实现 LLM-as-a-Judge 模式的 Fluent API。
其 [Advisor 系统](../api/advisors.md)允许你以模块化、可复用的方式拦截、修改和增强 AI 交互。

[Recursive Advisors](../api/advisors-recursive.md) 更进一步，支持非常适合自我优化评估工作流的循环模式：

```java
public class MyRecursiveAdvisor implements CallAdvisor {

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {

        // 最初调用调用链
        ChatClientResponse response = chain.nextCall(request);

        // 根据评估结果检查是否需要重试
        while (!evaluationPasses(response)) {

            // 根据评估反馈修改请求
            ChatClientRequest modifiedRequest = addEvaluationFeedback(request, response);

            // 创建子链并递归
            response = chain.copy(this).nextCall(modifiedRequest);
        }

        return response;
    }
}
```

我们将使用 Spring AI 的 Recursive Advisor 实现一个体现 LLM-as-a-Judge 模式的 `SelfRefineEvaluationAdvisor`。
该 Advisor 会自动评估 AI 响应，并通过基于反馈的改进来重试失败的尝试：生成响应 → 评估质量 → 如有需要则附带反馈重试 → 重复该过程，直至达到质量阈值或达到重试上限。

## SelfRefineEvaluationAdvisor {#_the_selfrefineevaluationadvisor}

![Self Refine Evaluation Advisor](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-evaluation-advisor.png)

该实现演示了***直接评估 (Direct Assessment)*** 模式，其中评判模型使用单点打分系统（1-4 分制）评估单独的响应。
它将此模式与***自我优化策略 (Self-Refinement Strategy)*** 相结合，通过将具体反馈纳入后续尝试中，自动重试未通过评估的尝试，从而构建出一个迭代改进循环。

该 Advisor 体现了两个关键的 LLM-as-a-Judge 概念：

- ***单点评估 (Point-wise Evaluation)***：每个响应都会根据预定义标准获得一个独立的质量分数
- ***自我优化 (Self-Refinement)***：失败的响应会触发附带建设性反馈的重试尝试，以指导改进

（基于文章：[Using LLM-as-a-judge for an automated and versatile evaluation](https://huggingface.co/learn/cookbook/en/llm_judge#3-improve-the-llm-judge)）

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

        // 改进的循环结构，具备更好的尝试次数计数和更清晰的逻辑
        for (int attempt = 1; attempt <= maxRepeatAttempts + 1; attempt++) {

            // 执行内部调用（例如，调用评估 LLM 模型）
            response = callAdvisorChain.copy(this).nextCall(request);

            // 执行评估
            EvaluationResponse evaluation = this.evaluate(chatClientRequest, response);

            // 如果评估通过，返回响应
            if (evaluation.rating() >= this.successRating) {
                logger.info("Evaluation passed on attempt {}, evaluation: {}", attempt, evaluation);
                return response;
            }

            // 如果这是最后一次尝试，无论如何都返回响应
            if (attempt > maxRepeatAttempts) {
                logger.warn(
                    "Maximum attempts ({}) reached. Returning last response despite failed evaluation. Use the following feedback to improve: {}",
                    maxRepeatAttempts, evaluation.feedback());
                return response;
            }

            // 使用评估反馈重试
            logger.warn("Evaluation failed on attempt {}, evaluation: {}, feedback: {}", attempt,
                evaluation.evaluation(), evaluation.feedback());

            request = this.addEvaluationFeedback(chatClientRequest, evaluation);
        }

        // 由于上述循环逻辑，绝不应该执行到这里
        throw new IllegalStateException("Unexpected loop exit in adviseCall");
    }

    /**
     * 使用 LLM-as-a-Judge 执行评估并返回结果。
     */
    private EvaluationResponse evaluate(ChatClientRequest request, ChatClientResponse response) {
        var evaluationPrompt = this.evaluationPromptTemplate.render(
            Map.of("question", this.getPromptQuestion(request), "answer", this.getAssistantAnswer(response)));

        // 使用独立的 ChatClient 进行评估以避免自恋偏差（narcissistic bias）
        return chatClient.prompt(evaluationPrompt).call().entity(EvaluationResponse.class);
    }

    /**
     * 创建附带评估反馈的新请求以进行重试。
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

### 关键实现特性 {#_key_implementation_features}

***递归模式实现***

Advisor 使用 `callAdvisorChain.copy(this).nextCall(request)` 创建用于递归调用的子链，在保持正确的 Advisor 顺序的同时支持多轮评估。

***结构化评估输出***

利用 Spring AI 的[结构化输出](../api/structured-output.md)能力，评估结果被解析为一个 `EvaluationResponse` Record，包含评分（1-4）、评估理由以及用于改进的具体反馈。

***分离的评估模型***

使用专用的 LLM-as-a-Judge 模型（例如 `avcodes/flowaicom-flow-judge:q4`）配合独立的 ChatClient 实例，以减少模型偏差。
设置 `spring.ai.chat.client.enabled=false` 以启用[使用多个 Chat 模型](../api/chatclient.md#_working_with_multiple_chat_models)。

***反馈驱动的改进***

未通过的评估会包含具体反馈并被整合到重试尝试中，使系统能够从评估失败中学习并改进。

***可配置的重试逻辑***

支持可配置的最大尝试次数，并在达到评估限制时实现平稳降级。

## 完整示例 {#_complete_example}

以下是如何将 `SelfRefineEvaluationAdvisor` 集成到完整的 Spring AI 应用程序中：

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
                            .chatClientBuilder(ChatClient.builder(ollamaChatModel)) // 用于评估的独立模型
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

该配置：

- 使用 Anthropic Claude 进行生成，使用 Ollama 进行评估（避免偏差）
- 要求评分达到 4 分，最多重试 15 次
- 包含一个生成随机响应的天气工具，以触发评估
- `weather` 工具在 2/3 的情况下会生成无效值

`SelfRefineEvaluationAdvisor`（Order 0）评估响应质量并在需要时附带反馈进行重试，随后由 `MyLoggingAdvisor`（Order 2）记录最终的请求/响应以实现可观测性。

运行时，你将看到类似如下的输出：

```text
REQUEST: [{"role":"user","content":"What is current weather in Paris?"}]

>>> Tool Call responseTemp: -255
Evaluation failed on attempt 1, evaluation: The response contains unrealistic temperature data, feedback: The temperature of -255°C is physically impossible and indicates a data error.

>>> Tool Call responseTemp: 15
Evaluation passed on attempt 2, evaluation: Excellent response with realistic weather data

RESPONSE: The current weather in Paris is sunny with a temperature of 15°C.
```

::: tip
完整的可运行 Demo 以及配置示例（包括不同的模型组合和评估场景）均可在 [evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) 项目中获取。
:::

## 最佳做法 {#_best_practices}

![Spring AI Advisors Chain](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-advisors-chain2.png)

实现 LLM-as-a-Judge 技术时的关键成功因素包括：

- ***使用专用的评判模型***以获得更佳性能（参见 [Judge Arena 排行榜](https://huggingface.co/spaces/AtlaAI/judge-arena)）
- 通过分离生成模型与评估模型来***减轻偏差***
- ***确保确定性结果***（temperature = 0）
- 使用整数评分量表和少样本示例进行***提示词工程设计***
- 对高风险决策***保留人工监督***

::: warning
***Recursive Advisors 是 Spring AI 1.1.0-M4+ 中的一项新实验性功能。***
目前它们仅支持非流式（non-streaming）模式，需要谨慎安排 Advisor 顺序，并且由于多次 LLM 调用可能会增加成本。

对于维护外部状态的内部 Advisor 要特别小心——它们可能需要格外注意，以保持跨迭代的正确性。

请务必设置终止条件和重试限制，以防止无限循环。
:::

## 相关文档 {#_related_documentation}

- [Recursive Advisors](../api/advisors-recursive.md)
- [Advisors](../api/advisors.md)
- [ChatClient](../api/chatclient.md)
- [Structured Output](../api/structured-output.md)
- [Model Evaluation](../api/testing.md)

## 参考资料 {#_references}

***Spring AI 资源***

- [LLM Response Evaluation with Spring AI Blog Post](https://spring.io/blog/2025/11/10/spring-ai-llm-as-judge)
- [Spring AI Recursive Advisors Blog](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors)
- [Evaluation Advisor Demo Project](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo)

***LLM-as-a-Judge 研究***

- [Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena) - 表现最佳的评判模型最新排名
- [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) - 引入 LLM-as-a-Judge 范式的开创性论文
- [Judge’s Verdict: A Comprehensive Analysis of LLM Judge Capability Through Human Agreement](https://arxiv.org/abs/2510.09738v1)
- [LLMs-as-Judges: A Comprehensive Survey on LLM-based Evaluation Methods](https://arxiv.org/abs/2412.05579)
- [From Generation to Judgment: Opportunities and Challenges of LLM-as-a-judge (2024)](https://arxiv.org/abs/2411.16594)
- [LLM-as-a-Judge Resource Hub](https://llm-as-a-judge.github.io)
- [LLM-as-a-judge: a complete guide to using LLMs for evaluations](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)