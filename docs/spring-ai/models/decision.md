---
title: "决策模型"
---

# 决策模型 {#_title}

应用程序中的许多决策都只有一组小而确定的可能结果：是或否、少数类别之一，或者某个等级量表中的级别。
你可以向聊天模型提问，但它会以自由文本进行回答，你必须自行将该文本转换为可靠的是或否。
决策模型正是为这些决策而设计的。
你描述可能的结果，模型会选择一个结果并告诉你每个结果的可能性有多大。

这使得决策模型非常适合分类场景，例如按主题对客户消息进行分类，并将每条消息发送给正确的团队。
它们还可以充当护栏，例如在 Prompt 注入到达聊天模型之前将其拦截，或者查找检索到的文档不支持的聊天回答。
它们还有助于日常业务逻辑，例如了解客户是否报告了损坏的产品，或者客户的满意度如何。

对于相同的问题，决策模型通常比聊天模型更快、成本更低。
它会报告每个结果的可能性大小，因此你的应用程序可以决定模型在对答案采取行动之前必须有多确信。

决策模型仍然是机器学习模型，而不是规则引擎：其答案不是确定性的，并且可能会出错。
对于每个决策，请考虑当答案错误时会发生什么。
当出错的代价很高时，可以让专人检查答案，或者使用安全的默认值。

## 快速入门 {#_quick_start}

选择一个[可用实现](#available-implementations)并添加其 Spring Boot starter。
尝试决策模型最快的方式是 Ollama。
它在你的计算机上运行，不需要 API 密钥。
安装 Ollama 0.40.4 或更高版本，启动它，并将 Spring AI Ollama starter 添加到你的项目中：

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
有关将 Spring AI BOM 添加到构建文件的说明，请参阅[依赖项管理](../get-started/project-setup.md#dependency-management)部分。
:::

然后拉取 `d1-omni:600m`，这是 Ollama 集成的默认决策模型：

```shellscript
ollama pull d1-omni:600m
```

Spring AI 也可以在启动时通过 `spring.ai.ollama.init.pull-model-strategy=when_missing` 为你拉取模型。
详细信息请参阅[自动拉取模型](../integrations/models/ollama/decision.md#auto-pulling-models)。

该 starter 会创建一个 `DecisionModel` bean。
将其注入，并向其提问：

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

提示词提问了关于客户消息的三个命名问题，每种类型各一个。
响应中包含每个问题的一个答案。
本页的其余部分将解释各个组成部分，各提供商页面也使用相同的示例。

下图展示了整个示例：包含输入和三个问题的提示词、包含模型为每个可能结果报告的概率的答案，以及代码从每个答案中读取的内容。
概率以及代码对结果的处理均为示例。

![支持会诊示例：一个输入、三个问题、一次决策模型调用、三个答案及其概率，以及代码从答案中读取的内容](/spring-ai/decision/decision-triage-example.svg)

## 提问 {#_asking_questions}

`DecisionPrompt` 保存输入、要针对其提出的问题，以及可选的调用设置。

![提示词](/spring-ai/decision/decision-request-classes.svg)

当你只有一个文本和一个或两个问题时，`call(String, Map)` 更简短，因为你不需要构建提示词：

```java
DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

### 问题 {#_questions}

有三种类型的问题，并且每个提供商都支持这三种问题。

| 问题 | 询问内容 | 答案 |
| --- | --- | --- |
| `YesNoQuestion` | 某事是否为真。可选的 `whenYes` 和 `whenNo` 条件说明了什么算作“是”，什么算作“否”。 | `YesNoAnswer`，包含“是”的概率。 |
| `ChoiceQuestion` | 提供的选项中哪一个符合输入。每个选项都有一个名称以及可选的描述。 | `ChoiceAnswer`，包含所选选项；当提供商报告时，还包含每个选项的概率。 |
| `ScoreQuestion` | 有序量表中的哪个级别符合输入，例如 `unhappy`、`neutral`、`happy`。每个级别都有一个标签以及可选的描述。 | `ScoreAnswer`，包含期望级别；当提供商报告时，还包含每个级别的概率。 |

`DecisionQuestion` 和 `DecisionAnswer` 是密封接口。
针对问题或答案的 `switch` 可以覆盖每种类型，并且编译器会检查是否有遗漏。

这些提示有助于你获得更可靠的答案：

- 根据你的代码接下来的操作选择问题的类型。
  当代码执行两条路径之一时使用 `YesNoQuestion`，当执行多条路径之一时使用 `ChoiceQuestion`，当需要级别（如优先级）时使用 `ScoreQuestion`。
- 当仅靠名称可能产生多种理解时，请添加描述。
  在示例中，仅凭 `product` 选项可能意味着关于产品的任何问题，因此其描述说明它是关于客户收到的商品的问题。
  `whenYes` 和 `whenNo` 条件对是/否问题起到相同的作用。
- 提出几个狭义的具体问题，而不是一个宽泛的问题。
  提供商会针对相同的输入回答一次调用中的每个问题，因此第三个问题的成本远低于第三次调用，并且每个答案都保留自己的阈值。
- 仅发送决策所需的内容。
  简短的消息或几个相关字段比完整的客户记录或冗长的对话能给出更清晰的答案。
- 在依赖这些问题之前，先在实际输入上进行测试，包括难以判定的输入。
  如果概率一直接近 `0.5`，或者分散在多个选项上，请更改用词并重试。

答案返回的顺序与问题相同。
`Map.of(…)` 没有顺序保证，因此当顺序对你很重要时，请将问题逐个添加到构建器中，或者使用 `LinkedHashMap`。

### 输入 {#_inputs}

输入是问题所围绕的内容。
`DecisionInput` 提供了三种输入，`DecisionPrompt` 构建器为每种输入都提供了一个方法。

| 输入 | 适用场景 |
| --- | --- |
| `text(String)` | 纯文本，例如客户消息。对于包含图片的文本，请使用 `content(MessagePart...)`。它接受与聊天消息相同的内容部分，例如 `TextPart` 后跟 `MediaPart`。 |
| `fields(Map)` | 由命名字段组成的输入，例如客户消息以及有关客户订单的数值。模型获取每个值及其名称，因此知道每个值的含义。值可以是字符串、数字、布尔值、null、Map 和 List。顶层字段还可以包含内容部分，例如图片。使用 `LinkedHashMap` 保持字段顺序。 |
| `conversation(List<Message>)` | 由 `ChatModel` 所接受的相同 `Message` 类型组成的对话。用于检查一段交流，例如最后一条助手回答是否正确。 |

对于任何类型的输入，`call(DecisionInput, Map)` 的用法都与 `call(String, Map)` 相同：

```java
Map<String, Object> customer = new LinkedHashMap<>();
customer.put("message", "This is the third time my order arrives late.");
customer.put("orders", 12);
customer.put("late_deliveries", 3);

DecisionResponse repeated = decisionModel.call(DecisionInput.fields(customer),
        Map.of("repeated", YesNoQuestion.of("Does the customer say that the problem happened before?")));

// 预期：否，因为助手谈论的是送达日期，而不是退货
DecisionResponse answered = decisionModel.call(
        DecisionInput.conversation(List.of(
            new UserMessage("Can I return the headphones?"),
            new AssistantMessage("Your order will arrive on Friday."))),
        Map.of("answered", YesNoQuestion.of("Does the last assistant message answer the user's question?")));
```

并不是每个提供商都支持每种输入或内容部分（如图片）。
详情请参阅各提供商页面。

### 选项 {#_options}

`DecisionOptions` 保存调用的设置，例如要使用的模型。
在提示词中设置它可以在单次调用中更改模型的默认设置。
例如，使用 Ollama 时，你可以在单次调用中使用更大的模型：

```java
DecisionPrompt prompt = DecisionPrompt.builder()
    .text("Where is my order? I ordered it two weeks ago.")
    .question("topic", ChoiceQuestion.of("What is the message about?",
            "delivery", "product", "account", "other"))
    .options(DecisionOptions.builder().model("d1-omni:2b").build())
    .build();
```

选项是不可变的。
`mutate()` 返回一个从现有值开始的构建器，而 `combineWith(…)` 会在构建器上设置另一个构建器设置的值。
这就是模型将其默认设置与提示词设置相结合的方式：提示词的设置仅更改其明确指定的内容，而模型的默认设置适用于其余部分。
每个提供商都有自己的选项类，包含更多设置，详见其各自的页面。

## 读取答案 {#_reading_answers}

`DecisionResponse` 包含每个问题的一个答案以及调用的元数据。

![响应](/spring-ai/decision/decision-response-classes.svg)

通过问题的名称，使用对应类型的方法获取问题的答案：`getYesNo(name)`、`getChoice(name)` 或 `getScore(name)`。
`getAnswer(name, Class)` 对任何类型的答案都执行相同的操作。
`hasAnswer(name)` 指示响应中是否包含对问题的答案，包括拒绝回答的情况。

### 是/否答案 {#_yesno_answers}

`YesNoAnswer` 包含“是”的概率，通过 `getProbability()` 获取。
`isYes()` 在该概率至少为 `0.5` 时回答 yes。
使用 `isYes(double)`，你可以自定义阈值：

```java
// 仅在模型非常确信时才自动创建维修工单
boolean defect = response.getYesNo("defect").isYes(0.9);
```

### 选择题答案 {#_choice_answers}

`ChoiceAnswer` 包含所选选项，通过 `getValue()` 获取。
当提供商报告时，它还包含每个选项的概率：

- 所选选项的 `getProbability()`；
- 任意选项的 `getProbability(option)`；
- 所有选项的 `getRankedOptions()`，按可能性从大到小排序。

如果所选选项的可能性仅略高于第二个选项，则说明消息不够明确。
在这种情况下，由人工处理可能会更好。

`ChoiceAnswer` 总是会指定一个选项，即使没有任何一个选项合适。
当“以上都不是”是一个实际可能的结果时，请在选择题旁边将其作为 `YesNoQuestion` 提出。

### 评分答案 {#_score_answers}

`ScoreAnswer` 提供了三种读取结果的方式：

- `getNearestLevel()`：最可能级别的索引位置，从 `0` 开始。
  建议使用此方法采取后续操作。
  如果两个级别的可能性相同，它将返回更接近期望级别的那个。
- `getValue()`：期望级别，即按概率加权的平均级别。
  它是介于 `0` 和级别数减一之间的小数。
  例如，`1.5` 意味着模型在第二个级别和第三个级别之间摇摆不定。
- `getRoundedLevel()`：期望级别，四舍五入到最近的级别。

当提供商报告时，`getProbabilities()` 还会返回每个级别的概率。
若没有这些概率，或者没有任何概率大于零，`getNearestLevel()` 将返回与 `getRoundedLevel()` 相同的级别。

期望级别可能是模型认为不太可能的级别：

```java
// 级别 unhappy、neutral、happy 上的概率分别为 0.5、0、0.5
ScoreAnswer satisfaction = response.getScore("satisfaction");
satisfaction.getNearestLevel();  // 0，unhappy：与 happy 概率相同且距离 1.0 一样近，因此取第一个
satisfaction.getValue();         // 1.0，按概率加权的平均级别
satisfaction.getRoundedLevel();  // 1，neutral，其概率实际上完全为 0
```

### 概率与置信度 {#_probabilities_and_confidence}

概率是模型赋予每个可能结果的值。
它们不能保证答案是正确的。
你也不能跨模型或跨不同措辞的问题来比较它们。
请通过在应用程序的真实示例上测试模型来选择阈值，并在更换模型时重新测试。

`ChoiceAnswer` 和 `ScoreAnswer` 还具有 `getConfidence()`。
它是提供商自身对整个答案确定程度的估计值，介于 `0` 到 `1` 之间。
当提供商未报告时，它为 `null`。

### 拒绝回答 {#_refusals}

提供商可以拒绝回答某个问题，但仍会回答其他问题。
该问题会得到一个 `RefusalAnswer`，并且 `response.isRefused(name)` 对其返回 `true`。
针对具体类型的方法（如 `getYesNo(name)`）在遇到被拒绝的问题时会抛出 `IllegalStateException`。
拒绝回答不会导致调用失败。

### 元数据 {#_metadata}

`response.getMetadata()` 包含调用的 token 用量。
当提供商报告时，它还包含响应 ID 和作出回答的模型。

## 可用实现 {#available-implementations}

- [Google GenAI 决策模型](../integrations/models/google-genai/decision.md)
- [Ollama 决策模型](../integrations/models/ollama/decision.md)
- [OpenAI 决策模型](../integrations/models/openai/decision.md)
- [Quixotic AI 决策模型](../integrations/models/jinfer/decision.md)，用于本地、JVM 内推理
- [System One 决策模型](../integrations/models/systemone.md)，适用于 TypeSafe、Laya、llmman 和 Ollama

## 可观测性 {#_observability}

Spring AI 观察决策模型调用的方式与其他模型的调用相同。
它使用 `gen_ai.client.operation` 观测点，操作名称为 `decision`。
请参阅[决策模型可观测性](../observability/index.md#_decision_model)。

## 在 Spring AI 中的使用 {#_usage_in_spring_ai}

其他 Spring AI 功能也使用决策模型。

- 在 [RAG 流水线](../rag/index.md)中，[`DecisionDocumentReranker`](../rag/modules.md#_decisiondocumentreranker) 通过询问每个文档是否回答了查询来对检索到的文档进行重新排序。
  [`DecisionDocumentFilter`](../rag/modules.md#_decisiondocumentfilter) 在文档到达提示词之前，检查它们是否存在 Prompt 注入、矛盾以及相关性。
- 在[工具搜索](../tools/tool-search.md)中，[`DecisionToolIndex`](../tools/tool-search.md#decision-tool-index) 会选出能够处理请求的工具，或者报告没有工具可以处理。

## 基于决策模型的构建 {#decision-extensions}

::: tip 社区：Spring AI 决策扩展
[Spring AI Decision Extensions](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/) 是构建在 `DecisionModel` API 之上的社区维护构建块库。
它仅依赖于该 API，因此可与任何可用实现配合使用。
:::

| 构建块 | 功能说明 |
| --- | --- |
| [`DecisionJudge`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionJudge/) | 一种由狭义标准组成的 model-as-a-judge，每个标准都有自己的阈值，全部在一次调用中得到回答。[`DecisionEvaluator`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionEvaluator/) 将其封装在 [`Evaluator`](../evaluation/evaluators.md) 接口之后。 |
| [`DecisionSelfRefineAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/self-refine/DecisionSelfRefineAdvisor/) | 一个评估每个聊天回答的 Advisor；当回答未达预期时，会以缺陷作为反馈再次调用模型。 |
| [`DecisionGuardrailAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/guardrails/DecisionGuardrailAdvisor/) | 针对一系列风险对用户消息和回复进行筛查的 Advisor，对每个文本执行一次决策调用。 |
| [`DecisionConfidenceGate`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionConfidenceGate/)、[`DecisionConsistency`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionConsistency/)、[`DecisionCompositeScore`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionCompositeScore/) | 针对答案采取行动的模式：是执行、确认还是上报；多次调用之间答案的变化幅度；以及将多个评分加权为一个综合评分。 |
| [`DecisionChatModel`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/chat/DecisionChatModel/) | 位于 `ChatModel` 接口背后的决策模型，使得 `ChatClient.entity(…)` 能够返回类型化分类结果。该项目将其标记为实验性功能。 |
| [`StubDecisionModel`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/testing/StubDecisionModel/) | 脚本化决策模型，用于在没有提供商的情况下测试评估器和护栏。 |

下面的 `ChatClient` 会筛查用户消息，根据两个标准评判每个回答，当回答未达标时再次调用模型，并筛查回复：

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

`helpfulness` 标准在至少有一半概率位于第三个级别（`2.0`）或以上时通过，而 `is_plausible` 在“是”的概率至少为 `0.7` 时通过。
有关安装和配置，请参阅[项目文档](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/)。