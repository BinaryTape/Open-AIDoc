---
title: "决策模型"
---

# 决策模型 {#_title}

应用程序中的许多决策都只有一组小而明确的可能结果：是或否、几个类别中的一个，或者量表上的一个等级。
你可以向聊天模型提问，但它会以自由文本作答，你必须自行将该文本转换为可靠的是或否。
决策模型正是为这些决策而设计的。
你描述可能的结果，模型会选择其中一个，并告诉你每个结果的可能性有多大。

这使得决策模型非常适合用于分类，例如按主题对客户消息进行分类，并将每条消息发送给正确的团队。
它们还可以很好地用作护栏 (guardrails)，例如在提示注入 (prompt injection) 到达聊天模型之前将其拦截，或者找出检索到的文档不支持的聊天回答。
它们还有助于处理日常业务逻辑，例如查明客户是否报告了损坏的产品，或者客户的满意度如何。

与询问相同内容的聊天模型相比，决策模型通常更快且更便宜。
它会报告每个结果的可能性，因此你的应用程序可以决定模型在根据答案采取操作之前必须具备多大的确定性。

决策模型仍然是机器学习模型，而不是规则引擎：它的答案不是确定性的，并且可能会出错。
对于每个决策，请考虑当答案错误时会发生什么。
当犯错的代价很高时，请让人工核对答案或使用安全的默认值。

## 快速入门 {#_quick_start}

选择一种[可用实现](#available-implementations)并添加其 Spring Boot starter。
试用决策模型最快的方法是使用 Ollama。
它在你的本地计算机上运行，不需要 API 密钥。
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
请参阅[依赖项管理](../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

然后拉取 `d1-omni:600m`，这是 Ollama 集成的默认决策模型：

```shellscript
ollama pull d1-omni:600m
```

Spring AI 还可以在启动时通过 `spring.ai.ollama.init.pull-model-strategy=when_missing` 为你拉取模型。
详情请参阅[自动拉取模型](./decision/ollama-decision.md#auto-pulling-models)。

Starter 会创建一个 `DecisionModel` bean。
注入它，并向它提问：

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

该提示词针对客户消息提出了三个命名问题，每种类型各一个。
响应中每个问题包含一个答案。
本文的其余部分将解释各个组成部分，各提供商页面也使用了相同的示例。

## 提问 {#_asking_questions}

`DecisionPrompt` 包含输入、针对该输入提出的问题，以及可选的调用设置。

![The prompt](/spring-ai/decision/decision-request-classes.svg)

当你只有一段文本和一个或两个问题时，`call(String, Map)` 更简短，因为你无需构建提示词：

```java
DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

### 问题 {#_questions}

有三种类型的问题，并且每个提供商都支持全部这三种类型。

| 问题 | 询问内容 | 答案 |
| --- | --- | --- |
| `YesNoQuestion` | 某事是否为真。可选的 `whenYes` 和 `whenNo` 标准说明了什么算作“是”，什么算作“否”。 | `YesNoAnswer`，包含为“是”的概率。 |
| `ChoiceQuestion` | 所提供的选项中哪一个符合输入。每个选项都有一个名称，以及可选的描述。 | `ChoiceAnswer`，包含所选选项，以及在提供商报告时每个选项的概率。 |
| `ScoreQuestion` | 有序量表中的哪一个等级符合输入，例如 `unhappy`、`neutral`、`happy`。每个等级都有一个标签，以及可选的描述。 | `ScoreAnswer`，包含期望等级，以及在提供商报告时每个等级的概率。 |

`DecisionQuestion` 和 `DecisionAnswer` 是密封接口 (sealed interfaces)。
针对问题或答案的 `switch` 可以覆盖每种类型，并且编译器会检查是否遗漏了任何类型。

以下提示有助于你获得更可靠的答案：

- 根据代码下一步的操作来选择问题的类型。
  当代码执行两条路径之一时使用 `YesNoQuestion`，当执行多条路径之一时使用 `ChoiceQuestion`，当需要诸如优先级之类的等级时使用 `ScoreQuestion`。
- 当仅凭名称可能产生多种解读时，请添加描述。
  在示例中，仅凭 `product` 选项可能意味着关于产品的任何问题，因此其描述说明它是关于客户收到的商品出现的问题。
  `whenYes` 和 `whenNo` 标准对是/否问题也起到同样的作用。
- 提出几个具体明确的问题，而不是一个宽泛的问题。
  提供商会针对同一输入回答单次调用中的每个问题，因此添加第三个问题的开销远低于进行第三次调用，而且每个答案都保留其各自的阈值。
- 仅发送决策所需的内容。
  简短的消息或几个相关字段比完整的客户记录或冗长的对话能给出更清晰的答案。
- 在正式采用之前，请先在真实输入上测试你的问题，包括那些难以决定的输入。
  如果概率接近 `0.5`，或者分散在多个选项中，请更改措辞并重试。

答案返回的顺序与问题的顺序相同。
`Map.of(…)` 是无序的，因此当顺序对你很重要时，请逐个将问题添加到 builder 中，或使用 `LinkedHashMap`。

### 输入 {#_inputs}

输入是问题所针对的内容。
`DecisionInput` 提供了三种输入类型，`DecisionPrompt` builder 为它们各自提供了一个方法。

| 输入 | 适用场景 |
| --- | --- |
| `text(String)` | 纯文本，例如客户消息。对于包含图像的文本，请使用 `content(MessagePart…)`。它接收与聊天消息相同的内容部分，例如 `TextPart` 后跟一个 `MediaPart`。 |
| `fields(Map)` | 由命名字段组成的输入，例如客户消息以及有关客户订单的数据。模型会获取每个值及其名称，从而了解每个值的含义。值可以是字符串、数字、布尔值、null、Map 和 List。顶级字段还可以包含内容部分，例如图像。使用 `LinkedHashMap` 可保持字段的顺序。 |
| `conversation(List<Message>)` | 对话，由与 `ChatModel` 接收的相同 `Message` 类型组成。用于检查一段交流，例如最后一条助手回复是否正确。 |

对于任何类型的输入，`call(DecisionInput, Map)` 的用法与 `call(String, Map)` 类似：

```java
Map<String, Object> customer = new LinkedHashMap<>();
customer.put("message", "This is the third time my order arrives late.");
customer.put("orders", 12);
customer.put("late_deliveries", 3);

DecisionResponse repeated = decisionModel.call(DecisionInput.fields(customer),
        Map.of("repeated", YesNoQuestion.of("Does the customer say that the problem happened before?")));

// 预期：否，因为助手讨论的是送达日期，而不是退货
DecisionResponse answered = decisionModel.call(
        DecisionInput.conversation(List.of(
            new UserMessage("Can I return the headphones?"),
            new AssistantMessage("Your order will arrive on Friday."))),
        Map.of("answered", YesNoQuestion.of("Does the last assistant message answer the user's question?")));
```

并非每个提供商都支持每种类型的输入或内容部分（如图像）。
详情请参阅各提供商页面。

### 选项 {#_options}

`DecisionOptions` 包含调用的设置，例如要使用的模型。
在 prompt 上进行设置可以更改模型在单次调用中的默认设置。
例如，在 Ollama 中，你可以在单次调用中使用更大的模型：

```java
DecisionPrompt prompt = DecisionPrompt.builder()
    .text("Where is my order? I ordered it two weeks ago.")
    .question("topic", ChoiceQuestion.of("What is the message about?",
            "delivery", "product", "account", "other"))
    .options(DecisionOptions.builder().model("d1-omni:2b").build())
    .build();
```

Options 是不可变的。
`mutate()` 返回一个从现有值开始的 builder，而 `combineWith(…)` 会将另一个 builder 设置的值应用到当前 builder 上。
模型就是通过这种方式将其默认设置与 prompt 的设置相结合的：prompt 的设置仅更改其明确指定的内容，而模型的默认设置则适用于其余部分。
每个提供商都有各自包含更多设置的选项类，详见其各自的页面。

## 读取答案 {#_reading_answers}

`DecisionResponse` 包含每个问题的一个答案以及调用的元数据。

![The response](/spring-ai/decision/decision-response-classes.svg)

通过问题名称及其对应类型的方法来获取答案：`getYesNo(name)`、`getChoice(name)` 或 `getScore(name)`。
`getAnswer(name, Class)` 对任何类型的答案都执行相同的操作。
`hasAnswer(name)` 用于判断响应中是否包含某个问题的答案（包括拒绝）。

### 是/否答案 {#_yesno_answers}

`YesNoAnswer` 包含为“是”的概率，可通过 `getProbability()` 获取。
当该概率至少为 `0.5` 时，`isYes()` 返回 true（即“是”）。
通过 `isYes(double)`，你可以自定义阈值：

```java
// 仅在模型非常确定时才自动创建维修工单
boolean defect = response.getYesNo("defect").isYes(0.9);
```

### 单选答案 {#_choice_answers}

`ChoiceAnswer` 包含选中的选项，可通过 `getValue()` 获取。
当提供商报告时，它还包含每个选项的概率：

- 所选选项的 `getProbability()`；
- 任意选项的 `getProbability(option)`；
- 所有选项的 `getRankedOptions()`，按可能性从大到小排列。

如果所选选项的可能性仅略高于第二项，则说明消息不够明确。
在这种情况下，人工处理可能会更好。

`ChoiceAnswer` 总是会指定一个选项，即使没有一个选项符合也是如此。
当“以上皆非”是一种可能出现的结果时，可以在该选择题旁边将其作为一个 `YesNoQuestion` 提出。

### 评分答案 {#_score_answers}

`ScoreAnswer` 提供了三种读取结果的方式：

- `getNearestLevel()`：最可能的等级位置，从 `0` 开始。
  可据此采取操作。
  如果两个等级的可能性相同，它将返回更接近期望等级的那个。
- `getValue()`：期望等级，即按概率加权的平均等级。
  它是一个介于 `0` 与等级总数减一之间的浮点数。
  例如，`1.5` 表示模型在第二个等级和第三个等级之间摇摆不定。
- `getRoundedLevel()`：四舍五入到最近等级的期望等级。

当提供商报告时，`getProbabilities()` 还包含每个等级的概率。
若未报告，或所有概率均不大于零，则 `getNearestLevel()` 返回与 `getRoundedLevel()` 相同的等级。

期望等级可能是模型认为不太可能出现的等级：

```java
// 在 unhappy、neutral、happy 等级上的概率分别为 0.5、0、0.5
ScoreAnswer satisfaction = response.getScore("satisfaction");
satisfaction.getNearestLevel();  // 0，unhappy：与 happy 可能性相同且同样接近 1.0，因此第一个胜出
satisfaction.getValue();         // 1.0，按概率加权的平均等级
satisfaction.getRoundedLevel();  // 1，neutral，其概率完全为 0
```

### 概率与置信度 {#_probabilities_and_confidence}

概率是模型赋予每个可能结果的值。
它们并不能保证答案一定是正确的。
你也不能在不同的模型之间或在措辞不同的问题之间比较它们。
请通过在应用程序的实际示例上测试模型来选择阈值，并在更换模型时重新进行测试。

`ChoiceAnswer` 和 `ScoreAnswer` 还提供了 `getConfidence()`。
这是提供商自身对整个答案的确定程度估计，介于 `0` 和 `1` 之间。
当提供商未报告时，该值为 `null`。

### 拒绝 {#_refusals}

提供商可以拒绝回答其中一个问题，同时仍回答其他问题。
被拒绝的问题会获得一个 `RefusalAnswer`，并且 `response.isRefused(name)` 会对其返回 `true`。
用于获取各类型答案的方法（如 `getYesNo(name)`）在遇到被拒绝的问题时会抛出 `IllegalStateException`。
拒绝不会导致调用失败。

### 元数据 {#_metadata}

`response.getMetadata()` 包含调用的 Token 使用量。
当提供商报告时，它还包含响应 ID 和作答的模型。

## 可用实现 {#available-implementations}

- [Ollama 决策模型](./decision/ollama-decision.md)
- [OpenAI 决策模型](./decision/openai-decision.md)
- [System One 决策模型](./decision/systemone-decision.md)，适用于 TypeSafe、Laya、llmman 和 Ollama

## 可观测性 {#_observability}

Spring AI 对决策模型调用的观测方式与其他模型调用相同。
它使用 `gen_ai.client.operation` 观测，操作名称为 `decision`。
请参阅[决策模型可观测性](../observability/index.md#_decision_model)。

## 在 Spring AI 中的用法 {#_usage_in_spring_ai}

其他 Spring AI 功能也使用了决策模型。

- 在 [RAG 流水线](./retrieval-augmented-generation.md)中，[`DecisionDocumentReranker`](./retrieval-augmented-generation.md#_decisiondocumentreranker) 通过询问每个检索到的文档是否回答了查询来对它们进行排序。
  [`DecisionDocumentFilter`](./retrieval-augmented-generation.md#_decisiondocumentfilter) 会在文档到达提示词之前，检查它们是否存在提示注入、矛盾以及相关性。
- 在[工具搜索](./tools/tool-search-tool.md)中，[`DecisionToolIndex`](./tools/tool-search-tool.md#decision-tool-index) 会挑选出能够处理请求的工具，或者报告没有工具可以处理。