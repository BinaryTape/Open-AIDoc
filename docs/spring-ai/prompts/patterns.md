# 提示工程模式 (Prompt Engineering Patterns)

基于全面的[提示工程指南 (Prompt Engineering Guide)](https://www.kaggle.com/whitepaper-prompt-engineering)的提示工程技术实用实现。
该指南涵盖了有效提示工程的理论、原则和模式，而在这里，我们将演示如何使用 Spring AI 流畅的 [ChatClient API](../chatclient/index.md) 将这些概念转化为可运行的 Java 代码。
本文中使用的演示源代码位于：[提示工程模式示例 (Prompt Engineering Patterns Examples)](https://github.com/spring-projects/spring-ai-examples/tree/main/prompt-engineering/prompt-engineering-patterns)。

## 1. 配置 {#_1_configuration}

配置部分概述了如何使用 Spring AI 设置和调优大型语言模型（LLM）。
它涵盖了针对你的用例选择合适的大语言模型提供商，以及配置控制模型输出质量、风格和格式的重要生成形参。

### LLM 提供商选择 {#_llm_provider_selection}

在进行提示工程时，首先需要选择一个模型。
Spring AI 支持[多个 LLM 提供商](../integrations/models/comparison.md)（例如 OpenAI、Anthropic、Google GenAI、AWS Bedrock、Ollama 等），允许你在不更改应用程序代码的情况下切换提供商——只需更新配置即可。
只需添加所选的 starter 依赖项 `spring-ai-starter-model-<MODEL-PROVIDER-NAME>`。
例如，以下是启用 Anthropic Claude API 的方法：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

你可以像这样指定 LLM 模型名称：

```java
.options(ChatOptions.builder()
        .model("claude-sonnet-4-6"))  // 使用 Anthropic 的 Claude 模型
```

在[参考文档](../models/chat.md)中可以找到启用每个模型的详细信息。

### LLM 输出配置 {#_llm_output_configuration}

![chat options flow](https://docs.spring.io/spring-ai/reference/_images/chat-options-flow.jpg)

在我们深入探讨提示工程技术之前，了解如何配置 LLM 的输出行为至关重要。
Spring AI 提供了多个配置选项，使你能够通过 [ChatOptions](../models/chat.md#_chat_options) 构建器控制生成的各个方面。

所有配置都可以通过代码以编程方式应用（如下文示例所示），也可以在启动时通过 Spring 应用程序属性进行设置。

#### Temperature {#_temperature}

Temperature 控制模型响应的随机性或“创造力”。

- **较低值 (0.0-0.3)**：更确定、更专注的响应。
  更适合事实性问题、分类或对一致性要求极高的任务。
- **中等值 (0.4-0.7)**：在确定性与创造力之间取得平衡。
  适合通用用例。
- **较高值 (0.8-1.0)**：更具创造力、更多样化且可能带来惊喜的响应。
  更适合创意写作、头脑风暴或生成多样化选项。

```java
.options(ChatOptions.builder()
        .temperature(0.1))  // 非常确定性的输出
```

理解 Temperature 对提示工程至关重要，因为不同的技术受益于不同的 Temperature 设置。

::: info 采样选项与当前模型
许多当前模型（特别是推理模型）会忽略或拒绝采样选项 `temperature`、`topK` 和 `topP`。
例如，Spring AI 的 Anthropic 集成会忽略它们并记录警告，因为当前的 Anthropic API 不再接受它们，并且大多数 OpenAI 推理模型仅接受默认的 Temperature。
请在其[提供商页面](../integrations/models/index.md)上查看你所用模型的选项。
本页中使用 Claude 的示例未对它们进行设置。
:::

#### 输出长度 (MaxTokens) {#_output_length_maxtokens}

`maxTokens` 形参限制了模型在响应中可以生成的 token（词元片段）数量。

- **低值 (5-25)**：适用于单个单词、短语或分类标签。
- **中等值 (50-500)**：适用于段落或简短解释。
- **高值 (1000+)**：适用于长篇内容、故事或复杂解释。

```java
.options(ChatOptions.builder()
        .maxTokens(250))  // 中等长度响应
```

设置适当的输出长度对于确保在没有不必要冗长内容的情况下获得完整响应非常重要。

#### 采样控制 (Top-K 与 Top-P) {#_sampling_controls_top_k_and_top_p}

这些形参使你能够在生成过程中对 token 选择过程进行细粒度控制。

- **Top-K**：将 token 选择限制为 K 个最可能的下一个 token。
  较高的值（例如 40-50）会引入更多多样性。
- **Top-P（核采样）**：从累积概率超过 P 的最小 token 集合中动态选择。常见值为 0.8-0.95。

```java
.options(ChatOptions.builder()
        .topK(40)      // 仅考虑前 40 个 token
        .topP(0.8))     // 从覆盖 80% 概率质量的 token 中采样
```

这些采样控制与 Temperature 协同工作，以塑造响应特征。

#### 结构化响应格式 {#_structured_response_format}

除了纯文本响应（使用 `.content()`）之外，Spring AI 还使得使用 `.entity()` 方法直接将 LLM 响应映射到 Java 对象变得非常简单。

```java
enum Sentiment {
    POSITIVE, NEUTRAL, NEGATIVE
}

Sentiment result = chatClient.prompt("...")
        .call()
        .entity(Sentiment.class);
```

当与指示模型返回结构化数据的系统提示词结合使用时，此功能尤其强大。

#### 特定于模型的选项 {#_model_specific_options}

虽然可移植的 `ChatOptions` 为不同的 LLM 提供商提供了一致的接口，但 Spring AI 还提供了特定于模型的选项类，用以公开特定于提供商的功能和配置。
这些特定于模型的选项允许你充分利用每个 LLM 提供商的特有功能。

```java
// 使用特定于 OpenAI 的选项
OpenAiChatOptions.Builder openAiOptions = OpenAiChatOptions.builder()
        .model("gpt-5.4-mini")
        .reasoningEffort("low")     // 特定于 OpenAI 的形参
        .verbosity("low")           // 特定于 OpenAI 的形参
        .responseFormat(ResponseFormat.builder().type(ResponseFormat.Type.JSON_OBJECT).build());  // 特定于 OpenAI 的 JSON 模式

String openAiResult = chatClient.prompt("...")
        .options(openAiOptions)
        .call()
        .content();

// 使用特定于 Anthropic 的选项
AnthropicChatOptions.Builder anthropicOptions = AnthropicChatOptions.builder()
        .model("claude-sonnet-4-6")
        .maxTokens(4096)
        .thinkingEnabled(2048);     // 特定于 Anthropic 的思考预算（至少 1024，且低于 maxTokens）

String anthropicResult = chatClient.prompt("...")
        .options(anthropicOptions)
        .call()
        .content();
```

每个模型提供商都有自己的聊天选项实现（例如 `OpenAiChatOptions`、`AnthropicChatOptions`、`MistralAiChatOptions`），在实现通用接口的同时公开了特定于提供商的形参。
`ChatClient` 通过 `options(…)` 和 `defaultOptions(…)` 接收作为构建器的选项，并为每个请求构建它们。
这种方法使你能够灵活地使用可移植选项以实现跨提供商兼容性，或者在需要访问特定提供商的独特功能时使用特定于模型的选项。

请注意，使用特定于模型的选项时，你的代码将与该特定提供商绑定，从而降低可移植性。
这是在访问高级特定于提供商的功能与保持应用程序中提供商独立性之间的一种权衡。

## 2. 提示工程技术 {#_2_prompt_engineering_techniques}

下面的每个部分都实现了指南中特定的提示工程技术。
通过遵循“提示工程”指南以及这些实现，你不仅能够透彻理解有哪些可用的提示工程技术，还能掌握如何在生产环境 Java 应用程序中有效地实现它们。

### 2.1 零样本提示 (Zero-Shot Prompting) {#_2_1_zero_shot_prompting}

零样本提示是指在不提供任何示例的情况下要求 AI 执行任务。
这种方法测试了模型从头开始理解和执行指令的能力。
大型语言模型在海量文本语料库上进行训练，这使得它们无需显式演示即可理解“翻译”、“摘要”或“分类”等任务的含义。

零样本非常适合简单的任务，在这些任务中，模型可能在训练期间见过类似的示例，并且当你希望尽量减少提示词长度时也非常适用。
但是，其表现可能会根据任务复杂性以及指令表述的优劣而有所不同。

```java
// 第 2.1 节实现：常规提示 / 零样本（第 15 页）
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

此示例展示了如何在不提供示例的情况下对电影评论的情感进行分类。
请注意直接映射到 Java 枚举的 `.entity(Sentiment.class)`。
对于支持它的模型，较低的 Temperature（如 `0.1`）会使分类更具确定性。

**参考文献：** Brown, T. B., et al. (2020).
"Language Models are Few-Shot Learners." arXiv:2005.14165.
[https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.2 单样本与少样本提示 (One-Shot &amp; Few-Shot Prompting) {#_2_2_one_shot_few_shot_prompting}

少样本提示为模型提供一个或多个示例以帮助引导其响应，这对于需要特定输出格式的任务特别有用。
通过向模型展示所需输入-输出对的示例，它可以在无需显式更新形参的情况下学习该模式并将其应用于新输入。

单样本提供单个示例，这在示例获取成本较高或模式相对简单时非常有用。
少样本使用多个示例（通常为 3-5 个），以帮助模型更好地理解更复杂任务中的模式，或展示正确输出的不同变体。

````java
// 第 2.2 节实现：单样本与少样本（第 16 页）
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

少样本提示对于需要特定格式设置、处理边缘情况或在没有示例时任务定义可能模糊的任务尤其有效。
示例的质量和多样性会显著影响性能表现。

**参考文献：** Brown, T. B., et al. (2020).
"Language Models are Few-Shot Learners." arXiv:2005.14165.
[https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.3 系统提示、上下文提示与角色提示 (System, Contextual and Role Prompting) {#_2_3_system_contextual_and_role_prompting}

#### 系统提示 (System Prompting) {#_system_prompting}

系统提示为语言模型设置整体上下文和目标，定义模型应该执行任务的“全局愿景”。
它独立于特定的用户查询，为模型的响应建立了行为框架、约束和高级目标。

系统提示在整个对话中充当持久的“任务说明书”，允许你设置全局形参，如输出格式、语气、道德边界或角色定义。
与侧重于特定任务的用户提示不同，系统提示定义了应如何解释所有用户提示。

```java
// 第 2.3.1 节实现：系统提示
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

当与 Spring AI 的实体映射功能结合使用时，系统提示尤其强大：

```java
// 第 2.3.1 节实现：带 JSON 输出的系统提示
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

系统提示对于多轮对话特别有价值，可以确保跨多个查询的一致行为，并用于建立应应用于所有响应的格式约束（如 JSON 输出）。

**参考文献：** OpenAI.
(2022).
"System Message." [https://platform.openai.com/docs/guides/chat/introduction](https://platform.openai.com/docs/guides/chat/introduction)

#### 角色提示 (Role Prompting) {#_role_prompting}

角色提示指示模型采用特定的角色或人设，这会影响其生成内容的方式。
通过为模型分配特定的身份、专业背景或视角，你可以影响其响应的风格、语气、深度和阐述框架。

角色提示利用了模型模拟不同专业领域和沟通风格的能力。
常见的角色包括专家（例如，“你是一位经验丰富的数据科学家”）、专业人士（例如，“充当导游”）或风格化角色（例如，“像莎士比亚那样进行解释”）。

```java
// 第 2.3.2 节实现：角色提示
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

角色提示可以通过风格指令进行强化：

```java
// 第 2.3.2 节实现：带风格指令的角色提示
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

该技术对于获取特定领域知识、在各项响应中实现一致的语气以及与用户创建更具吸引力且个性化的交互特别有效。

**参考文献：** Shanahan, M., et al. (2023).
"Role-Play with Large Language Models." arXiv:2305.16367.
[https://arxiv.org/abs/2305.16367](https://arxiv.org/abs/2305.16367)

#### 上下文提示 (Contextual Prompting) {#_contextual_prompting}

上下文提示通过传递上下文形参为模型提供额外的背景信息。
这种技术丰富了模型对特定情况的理解，使模型能够提供更相关、更量身定制的响应，而不会使主要指令变得杂乱。

通过提供上下文信息，你可以帮助模型了解与当前查询相关的特定领域、受众、约束或背景事实。
这会带来更准确、更相关且表述得当的响应。

```java
// 第 2.3.3 节实现：上下文提示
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

Spring AI 通过使用 `param()` 方法注入上下文变量，使上下文提示变得简洁清晰。
当模型需要特定领域知识、针对特定受众或场景调整响应以及确保响应符合特定约束或要求时，该技术尤为重要。

**参考文献：** Liu, P., et al. (2021).
"What Makes Good In-Context Examples for GPT-3?" arXiv:2101.06804.
[https://arxiv.org/abs/2101.06804](https://arxiv.org/abs/2101.06804)

### 2.4 后退提示 (Step-Back Prompting) {#_2_4_step_back_prompting}

后退提示通过首先获取背景知识，将复杂的请求分解为更简单的步骤。
这种技术鼓励模型在解决具体问题之前，先从当前问题中“退后一步”，思考与问题相关的更广泛背景、基本原理或常识。

通过将复杂问题分解为更易于管理的组件并首先建立基础知识，模型可以针对难题提供更准确的答案。

```java
// 第 2.4 节实现：后退提示
public void pt_step_back_prompting(ChatClient.Builder chatClientBuilder) {
    // 为聊天客户端设置常用选项
    var chatClient = chatClientBuilder
            .defaultOptions(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(1024))
            .build();

    // 首先获取高级概念
    String stepBack = chatClient
            .prompt("""
                    Based on popular first-person shooter action games, what are
                    5 fictional key settings that contribute to a challenging and
                    engaging level storyline in a first-person shooter video game?
                    """)
            .call()
            .content();

    // 然后在主任务中使用这些概念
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

后退提示对于复杂推理任务、需要专业领域知识的问题，以及当你希望获得更全面和深思熟虑的响应而非即时答案时尤其有效。

**参考文献：** Zheng, Z., et al. (2023).
"Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models." arXiv:2310.06117.
[https://arxiv.org/abs/2310.06117](https://arxiv.org/abs/2310.06117)

### 2.5 思维链 (CoT, Chain of Thought) {#_2_5_chain_of_thought_cot}

思维链提示鼓励模型对问题进行逐步推理，从而提高复杂推理任务的准确性。
通过明确要求模型展示其工作过程或按逻辑步骤思考问题，你可以显著提高需要多步推理的任务的表现。

CoT 的运作方式是鼓励模型在生成最终答案之前先生成中间推理步骤，这类似于人类解决复杂问题的方式。
这使得模型的思考过程显式化，并有助于其得出更准确的结论。

```java
// 第 2.5 节实现：思维链 (CoT) - 零样本方法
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

// 第 2.5 节实现：思维链 (CoT) - 少样本方法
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

关键短语“让我们一步一步思考 (Let's think step by step)”会触发模型展示其推理过程。
CoT 对于数学问题、逻辑推理任务以及任何需要多步推理的问题都特别有价值。
它通过将中间推理显式化来帮助减少错误。

**参考文献：** Wei, J., et al. (2022).
"Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." arXiv:2201.11903.
[https://arxiv.org/abs/2201.11903](https://arxiv.org/abs/2201.11903)

### 2.6 自我一致性 (Self-Consistency) {#_2_6_self_consistency}

自我一致性涉及多次运行模型并聚合结果，以获得更可靠的答案。
该技术通过针对同一问题采样不同的推理路径并通过多数投票选择最一致的答案，来解决 LLM 输出中的多变性问题。

通过使用不同的 Temperature 或采样设置生成多条推理路径，然后聚合最终答案，自我一致性提高了复杂推理任务的准确性。
它本质上是针对 LLM 输出的一种集成方法。

```java
// 第 2.6 节实现：自我一致性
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

    // 使用相同的输入运行模型 5 次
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
                        .temperature(1.0))  // 较高的 Temperature 以增加多样性
                .call()
                .entity(EmailClassification.class);

        // 统计结果
        if (output.classification() == EmailClassification.Classification.IMPORTANT) {
            importantCount++;
        } else {
            notImportantCount++;
        }
    }

    // 通过多数投票确定最终分类
    String finalClassification = importantCount > notImportantCount ?
            "IMPORTANT" : "NOT IMPORTANT";
}
```

自我一致性对于高风险决策、复杂推理任务以及当你需要比单一响应更具确信度的答案时尤为重要。
其代价是由于多次 API 调用而增加了计算成本和延迟。

**参考文献：** Wang, X., et al. (2022).
"Self-Consistency Improves Chain of Thought Reasoning in Language Models." arXiv:2203.11171.
[https://arxiv.org/abs/2203.11171](https://arxiv.org/abs/2203.11171)

### 2.7 思维树 (ToT, Tree of Thoughts) {#_2_7_tree_of_thoughts_tot}

思维树 (ToT) 是一种高级推理框架，它通过同时探索多条推理路径来扩展思维链。
它将解决问题视为一个搜索过程，在此过程中，模型生成不同的中间步骤，评估它们的前景，并探索最有希望的路径。

对于具有多种可能解决途径的复杂问题，或者解决方案需要在找到最佳路径之前探索各种替代方案时，该技术尤为强大。

::: info
原版的“提示工程”指南可能由于其复杂性而没有提供 ToT 的实现示例。
下面是一个展示核心概念的简化示例。
:::

博弈求解 ToT 示例：

```java
// 第 2.7 节实现：思维树 (ToT) - 博弈求解示例
public void pt_tree_of_thoughts_game(ChatClient chatClient) {
    // 步骤 1：生成多个初始走法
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

    // 步骤 2：评估并选择最有前途的走法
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

    // 步骤 3：从最佳走法开始探索未来的棋局状态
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

**参考文献：** Yao, S., et al. (2023).
"Tree of Thoughts: Deliberate Problem Solving with Large Language Models." arXiv:2305.10601.
[https://arxiv.org/abs/2305.10601](https://arxiv.org/abs/2305.10601)

### 2.8 自动提示工程 (Automatic Prompt Engineering) {#_2_8_automatic_prompt_engineering}

自动提示工程利用 AI 来生成和评估备选提示词。
这种元技术利用语言模型本身来创建、优化和基准测试不同的提示词变体，以找到针对特定任务的最佳表述。

通过系统地生成和评估提示词变体，APE 可以找到比人工工程更有效的提示词，特别是对于复杂任务。
这是一种利用 AI 提高自身性能的方法。

```java
// 第 2.8 节实现：自动提示工程
public void pt_automatic_prompt_engineering(ChatClient chatClient) {
    // 生成同一请求的变体
    String orderVariants = chatClient
            .prompt("""
                    We have a band merchandise t-shirt webshop, and to train a
                    chatbot we need various ways to order: "One Metallica t-shirt
                    size S". Generate 10 variants, with the same semantics but keep
                    the same meaning.
                    """)
            .options(ChatOptions.builder()
                    .temperature(1.0))  // 高 Temperature 以提升创造力
            .call()
            .content();

    // 评估并选择最佳变体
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

APE 对于优化生产系统的提示词、解决人工提示工程已达瓶颈的挑战性任务，以及在大规模场景下系统地提高提示词质量特别有价值。

**参考文献：** Zhou, Y., et al. (2022). "Large Language Models Are Human-Level Prompt Engineers." arXiv:2211.01910. [https://arxiv.org/abs/2211.01910](https://arxiv.org/abs/2211.01910)

### 2.9 代码提示 (Code Prompting) {#_2_9_code_prompting}

代码提示是指针对代码相关任务的专业技术。
这些技术利用了 LLM 理解和生成编程语言的能力，使其能够编写新代码、解释现有代码、调试问题以及在不同语言之间进行转换。

有效的代码提示通常涉及清晰的规范、适当的上下文（库、框架、代码风格指南），有时还包括类似代码的示例。
Temperature 设置通常较低 (0.1-0.3)，以获得更具确定性的输出。

````java
// 第 2.9.1 节实现：用于编写代码的提示词
public void pt_code_prompting_writing_code(ChatClient chatClient) {
    String bashScript = chatClient
            .prompt("""
                    Write a code snippet in Bash, which asks for a folder name.
                    Then it takes the contents of the folder and renames all the
                    files inside by prepending the name draft to the file name.
                    """)
            .options(ChatOptions.builder()
                    .temperature(0.1))  // 低 Temperature 以获得确定性代码
            .call()
            .content();
}

// 第 2.9.2 节实现：用于解释代码的提示词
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

// 第 2.9.3 节实现：用于转换代码的提示词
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

代码提示对于自动化代码文档编写、原型设计、学习编程概念以及在编程语言之间进行代码转换尤其有价值。
通过将其与少样本提示或思维链等技术相结合，可以进一步提高其有效性。

**参考文献：** Chen, M., et al. (2021). "Evaluating Large Language Models Trained on Code." arXiv:2107.03374. [https://arxiv.org/abs/2107.03374](https://arxiv.org/abs/2107.03374)

## 结论 {#_conclusion}

Spring AI 提供了一套优雅的 Java API，用于实现所有主要的提示工程技术。
通过将这些技术与 Spring 强大的实体映射和流式 API 相结合，开发者可以使用简洁、可维护的代码构建复杂的 AI 赋能应用程序。

最有效的方法通常涉及结合多种技术——例如，将系统提示与少样本示例结合使用，或者将思维链与角色提示结合使用。
Spring AI 灵活的 API 使这些组合的实现变得简单直接。

对于生产级应用程序，请记住：

1. 使用不同的形参（temperature、top-k、top-p）测试提示词
2. 考虑对关键决策使用自我一致性
3. 利用 Spring AI 的实体映射获取类型安全的响应
4. 使用上下文提示提供特定于应用程序的知识

借助这些技术和 Spring AI 强大的抽象能力，你可以构建可靠的 AI 驱动应用程序，并提供一致的高质量结果。

## 参考文献 {#_references}

1. Brown, T. B., et al. (2020). "Language Models are Few-Shot Learners." arXiv:2005.14165.
2. Wei, J., et al. (2022). "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." arXiv:2201.11903.
3. Wang, X., et al. (2022). "Self-Consistency Improves Chain of Thought Reasoning in Language Models." arXiv:2203.11171.
4. Yao, S., et al. (2023). "Tree of Thoughts: Deliberate Problem Solving with Large Language Models." arXiv:2305.10601.
5. Zhou, Y., et al. (2022). "Large Language Models Are Human-Level Prompt Engineers." arXiv:2211.01910.
6. Zheng, Z., et al. (2023). "Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models." arXiv:2310.06117.
7. Liu, P., et al. (2021). "What Makes Good In-Context Examples for GPT-3?" arXiv:2101.06804.
8. Shanahan, M., et al. (2023). "Role-Play with Large Language Models." arXiv:2305.16367.
9. Chen, M., et al. (2021). "Evaluating Large Language Models Trained on Code." arXiv:2107.03374.
10. [Spring AI 文档](../index.md)
11. [ChatClient API 参考](../chatclient/index.md)
12. [Google 提示工程指南](https://www.kaggle.com/whitepaper-prompt-engineering)