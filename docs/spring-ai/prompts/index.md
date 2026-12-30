---
title: "提示词"
---

# 提示词 (Prompts) {#_title}

提示词是引导 AI 模型生成特定输出的输入内容。
这些提示词的设计与措辞会显著影响模型的响应。

在 Spring AI 中与 AI 模型进行最底层的交互时，处理提示词在某种程度上类似于在 Spring MVC 中管理“视图 (View)”。
这涉及创建带有动态内容占位符的大量文本。
然后，系统会根据用户请求或应用程序中的其他代码来替换这些占位符。
另一个类比是包含特定表达式占位符的 SQL 语句。

随着 Spring AI 的不断发展，它将为与 AI 模型的交互引入更高层次的抽象。
本节介绍的基础类在角色和功能性上可以比作 JDBC。
例如，`ChatModel` 类类似于 JDK 中的核心 JDBC 库。
`ChatClient` 类则可以比作 `JdbcClient`，它构建在 `ChatModel` 之上，并通过 `Advisor` 提供更高级的构造，用于考量与模型的历史交互、通过额外的上下文文档增强提示词，以及引入智能体 (agentic) 行为。

在 AI 领域中，提示词的结构随着时间的推移不断演进。
起初，提示词只是简单的字符串。
随着时间的发展，它们逐渐包含了供特定输入使用的占位符（例如 AI 模型能够识别的 "USER:"）。
OpenAI 通过在将多个消息字符串交由 AI 模型处理之前，将其归类为不同的角色，从而为提示词引入了更多的结构。

## API 概述 {#_api_overview}

### Prompt {#_prompt}

通常会使用 `ChatModel` 的 `call()` 方法，该方法接收一个 `Prompt` 实例并返回一个 `ChatResponse`。

`Prompt` 类充当有序的 `Message` 对象列表以及请求参数 `ChatOptions` 的容器。
每个 `Message` 都体现了提示词中的独特角色，其内容和意图各不相同。
这些角色可以包含多种元素，从用户查询到 AI 生成的响应，再到相关的背景信息。
这种安排实现了与 AI 模型之间复杂而详尽的交互，因为提示词由多个消息构建而成，每个消息都被分配了在对话中扮演的特定角色。

以下是 Prompt 类的精简版本，为简洁起见省略了构造函数和实用方法：

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions chatOptions;
}
```

#### 便捷方法 {#_convenience_methods}

`Prompt` 类提供了几个便捷方法，用于按角色访问消息：

***单条消息访问：***

- `getUserMessage()`：返回提示词中的最后一条用户消息，如果不存在则返回一个空的 `UserMessage`
- `getSystemMessage()`：返回提示词中的第一条系统消息，如果不存在则返回一个空的 `SystemMessage`
- `getLastUserOrToolResponseMessage()`：返回最后一条用户或工具响应消息，对保持对话连续性很有用

***多条消息访问：***

- `getUserMessages()`：返回提示词中所有用户消息的列表，保留其原始顺序
- `getSystemMessages()`：返回提示词中所有系统消息的列表，保留其原始顺序

这些方法在处理多轮对话或需要按角色处理消息时特别有用。

### Message {#_message}

`Message` 接口封装了 `Prompt` 的文本内容、一组元数据属性以及被称为 `MessageType` 的分类。

该接口定义如下：

```java
public interface Content {

	@Nullable String getText();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

多模态消息类型还实现了 `MediaContent` 接口，提供 `Media` 内容对象列表。

```java
public interface MediaContent extends Content {

	List<Media> getMedia();

}
```

`AbstractMessage` 的所有子类都将其内容保存为有序的 `MessagePart` 条目列表，可通过 `getParts()` 获取。
`getText()` 会连接 `TextPart` 条目，而 `getMedia()`（在 `UserMessage` 中）会按 part 的顺序筛选 `MediaPart` 条目，因此这两个访问器始终保持为对这些 part 的有效视图。
文本和媒体因而可以在用户消息中交错排列：只需按照它们应当传递给模型的顺序添加 part 即可。

```java
UserMessage message = UserMessage.builder()
    .part(TextPart.of("What is in this picture?"))
    .part(MediaPart.of(image))
    .part(TextPart.of("Answer in one sentence."))
    .build();
```

`text(…)` 和 `media(…)` 构建器方法保持正常运作并替换相应的 part，因此通过 `mutate().text(…)` 重写问题的 advisor 可以保留媒体。
没有显式 part 的构建器会产生旧版顺序：先文本后媒体。
`AssistantMessage` 构建器遵循相同的规则：`content(…)`、`toolCalls(…)` 和 `media(…)` 会就地替换文本、工具调用和媒体 part，因此 `mutate().content(…)` 会在不移动推理或工具调用的情况下重写文本，而 `mutate().toolCalls(List.of())` 会移除工具调用。
同样，`ToolResponseMessage` 构建器上的 `responses(…)` 会替换其工具结果 part。
这些 setter 在构建消息时生效，因此它们也会替换在调用 setter 之后添加到构建器中的同类型 part。
当构建器中不包含 setter 类型的 part 时，新 part 会放置在旧版顺序指定的位置：文本在工具调用和媒体 part 之前，工具调用在媒体 part 之前，媒体在最后。
`getMedia()` 列表是不可修改的视图；请通过构建器添加媒体。

`Message` 接口的各种实现对应于 AI 模型可以处理的不同消息类别。
模型根据对话角色来区分消息类别。

![The Message API](/spring-ai/spring-ai-message-api.svg)

这些角色通过 `MessageType` 进行有效映射，如下所述。

#### 角色 {#_roles}

每个消息都被分配了一个特定角色。
这些角色对消息进行分类，向 AI 模型阐明提示词各个部分的上下文和目的。
这种结构化的方法增强了与 AI 通信的细微差别和有效性，因为提示词的每个部分都在交互中扮演着独特且明确的角色。

主要角色包括：

- 系统角色 (System Role)：指导 AI 的行为和响应风格，为 AI 如何解读和回复输入设定参数或规则。这类似于在开始对话之前向 AI 提供指令。
- 用户角色 (User Role)：代表用户的输入——他们向 AI 提出的问题、命令或陈述。该角色至关重要，因为它构成了 AI 响应的基础。
- 助手角色 (Assistant Role)：AI 对用户输入的响应。它不仅是一个答案或反应，对于维持对话的流程也至关重要。通过跟踪 AI 之前的响应（即其“助手角色”消息），系统可以确保交互具有连贯性并符合上下文。助手消息还可以包含函数工具调用 (Function Tool Call) 请求信息。这就像 AI 中的特殊功能，在需要执行超出单纯对话的特定功能（如计算、获取数据或其他任务）时使用。
- 工具/函数角色 (Tool/Function Role)：工具/函数角色专注于返回响应工具调用助手消息的附加信息。

在 Spring AI 中，角色以枚举形式表示，如下所示：

```java
public enum MessageType {

	USER("user"),

	ASSISTANT("assistant"),

	SYSTEM("system"),

	TOOL("tool");

    ...
}
```

### PromptTemplate {#_prompttemplate}

在 Spring AI 中进行提示词模板化的一个关键组件是 `PromptTemplate` 类，旨在方便创建结构化提示词，随后将其发送给 AI 模型进行处理：

```java
public class PromptTemplate implements PromptTemplateActions, PromptTemplateMessageActions {

    // Other methods to be discussed later
}
```

该类使用 `TemplateRenderer` API 来渲染模板。
默认情况下，Spring AI 使用 `StTemplateRenderer` 实现，该实现基于 Terence Parr 开发的开源 [StringTemplate](https://www.stringtemplate.org/) 引擎。
模板变量由 `{}` 语法标识，但你也可以配置分隔符以使用其他语法。

```java
public interface TemplateRenderer extends BiFunction<String, Map<String, ? extends @Nullable Object>, String> {

	@Override
	String apply(String template, Map<String, ? extends @Nullable Object> variables);

}
```

Spring AI 使用 `TemplateRenderer` 接口来处理将变量实际替换到模板字符串中的操作。
默认实现使用 [StringTemplate](https://www.stringtemplate.org/)。
如果需要自定义逻辑，你可以提供自己的 `TemplateRenderer` 实现。
对于不需要模板渲染的场景（例如，模板字符串已完整），可以使用提供的 `NoOpTemplateRenderer`。

**使用带有 '<' 和 '>' 分隔符的自定义 StringTemplate 渲染器示例**

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

该类实现的接口支持提示词创建的不同方面：

`PromptTemplateStringActions` 专注于创建和渲染提示词字符串，代表提示词生成的最基本形式。

`PromptTemplateMessageActions` 专为通过生成和操作 `Message` 对象来创建提示词而设计。

`PromptTemplateActions` 旨在返回 `Prompt` 对象，该对象可以传递给 `ChatModel` 以生成响应。

虽然这些接口在很多项目中可能不会被广泛使用，但它们展示了创建提示词的不同方法。

实现的接口如下：

```java
public interface PromptTemplateStringActions {

	String render();

	String render(Map<String, Object> model);

}
```

方法 `String render()`：在没有外部输入的情况下将提示词模板渲染为最终的字符串格式，适用于没有占位符或动态内容的模板。

方法 `String render(Map<String, Object> model)`：增强渲染功能以包含动态内容。它使用一个 `Map<String, Object>`，其中 map 的键是提示词模板中的占位符名称，值是要插入的动态内容。

```java
public interface PromptTemplateMessageActions {

	Message createMessage();

    Message createMessage(List<Media> mediaList);

	Message createMessage(Map<String, Object> model);

}
```

方法 `Message createMessage()`：在没有附加数据的情况下创建 `Message` 对象，用于静态或预定义的消息内容。

方法 `Message createMessage(List<Media> mediaList)`：创建包含静态文本和媒体内容的 `Message` 对象。

方法 `Message createMessage(Map<String, Object> model)`：扩展消息创建以集成动态内容，接受一个 `Map<String, Object>`，其中每个条目表示消息模板中的占位符及其对应的动态值。

```java
public interface PromptTemplateActions extends PromptTemplateStringActions {

	Prompt create();

	Prompt create(ChatOptions modelOptions);

	Prompt create(Map<String, Object> model);

	Prompt create(Map<String, Object> model, ChatOptions modelOptions);

}
```

方法 `Prompt create()`：在没有外部数据输入的情况下生成 `Prompt` 对象，非常适合静态或预定义的提示词。

方法 `Prompt create(ChatOptions modelOptions)`：在没有外部数据输入且带有特定聊天请求选项的情况下生成 `Prompt` 对象。

方法 `Prompt create(Map<String, Object> model)`：扩展提示词创建功能以包含动态内容，接受一个 `Map<String, Object>`，其中每个 map 条目是提示词模板中的占位符及其关联的动态值。

方法 `Prompt create(Map<String, Object> model, ChatOptions modelOptions)`：扩展提示词创建功能以包含动态内容，接受一个 `Map<String, Object>`（每个 map 条目是提示词模板中的占位符及其关联的动态值）以及特定聊天请求选项。

## 使用示例 {#_example_usage}

以下展示了一个取自 [PromptTemplates AI Workshop](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/2-README-prompt-templating.md) 的简单示例。

```java
PromptTemplate promptTemplate = new PromptTemplate("Tell me a {adjective} joke about {topic}");

Prompt prompt = promptTemplate.create(Map.of("adjective", adjective, "topic", topic));

return chatModel.call(prompt).getResult();
```

另一个取自 [Roles AI Workshop](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/3-README-prompt-roles.md) 的示例如下所示。

```java
String userText = """
    Tell me about three famous pirates from the Golden Age of Piracy and why they did.
    Write at least a sentence for each pirate.
    """;

Message userMessage = new UserMessage(userText);

String systemText = """
  You are a helpful AI assistant that helps people find information.
  Your name is {name}
  You should reply to the user's request with your name and also in the style of a {voice}.
  """;

SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemText);
Message systemMessage = systemPromptTemplate.createMessage(Map.of("name", name, "voice", voice));

Prompt prompt = new Prompt(List.of(userMessage, systemMessage));

List<Generation> response = chatModel.call(prompt).getResults();
```

这展示了如何通过使用 `SystemPromptTemplate` 传入占位符值来创建具有系统角色的 `Message`，从而构建 `Prompt` 实例。
然后将角色为 `user` 的消息与角色为 `system` 的消息组合在一起形成提示词。
接着将提示词传递给 ChatModel 以获取生成式响应。

### 使用自定义模板渲染器 {#_using_a_custom_template_renderer}

你可以通过实现 `TemplateRenderer` 接口并将其传递给 `PromptTemplate` 构建器的 `renderer(…)` 方法来使用自定义模板渲染器。
你也可以继续使用默认的 `StTemplateRenderer`，但采用自定义配置。

默认情况下，模板变量由 `{}` 语法标识。
如果你计划在提示词中包含 JSON，可能需要使用不同的语法以避免与 JSON 语法冲突。
例如，你可以使用 `<` 和 `>` 分隔符。

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

### 缺失的模板变量 {#_missing_template_variables}

默认情况下，`StTemplateRenderer` 会检查模板中的每个变量是否都有值，如果缺少则抛出 `IllegalStateException`。
其构建器的 `validationMode(…)` 方法接收一个 `ValidationMode`（位于 `org.springframework.ai.template` 中），用于更改此项检查：

- `THROW`（默认）：抛出异常。
- `WARN`：记录警告并继续渲染模板。
- `NONE`：跳过检查。

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().validationMode(ValidationMode.WARN).build())
    .template("Tell me a {adjective} joke about {topic}")
    .build();
```

与 StringTemplate 函数名称匹配的标识符（例如 `first` 或 `length`）在检查中会被视作变量。
在构建器上调用 `validateStFunctions()` 可将其排除。

### 使用资源替代原始字符串 {#_using_resources_instead_of_raw_strings}

Spring AI 支持 `org.springframework.core.io.Resource` 抽象，因此你可以将提示词数据存放在文件中，并直接在 `PromptTemplate` 中使用。
例如，你可以在 Spring 托管组件中定义一个字段来检索 `Resource`。

```java
@Value("classpath:/prompts/system-message.st")
private Resource systemResource;
```

然后直接将该资源传递给 `SystemPromptTemplate`。

```java
SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemResource);
```

## 提示工程 {#_prompt_engineering}

在生成式 AI 中，创建提示词是开发者的关键任务。
这些提示词的质量和结构会显著影响 AI 输出的效果。
投入时间和精力来精心设计提示词可以极大提升 AI 输出的结果质量。

分享和讨论提示词是 AI 社区的常见做法。
这种协作方式不仅创造了一个共享的学习环境，还能发掘并推广高效的提示词。
该领域的研究通常涉及分析和比较不同的提示词，以评估它们在各种情况下的有效性。
例如，一项重要研究表明，以“深吸一口气，一步一步解决这个问题 (Take a deep breath and work on this problem step by step)”作为提示词的开头，可以显著提高解决问题的效率。
这凸显了精心挑选的措辞对生成式 AI 系统性能的影响。

掌握提示词的最有效用法是一项长期的挑战，尤其是在 AI 技术日新月异的发展背景下。
应当认识到提示工程的重要性，并考虑利用来自社区和研究的洞察来改进提示词创建策略。

### 创建有效的提示词 {#_creating_effective_prompts}

在开发提示词时，整合几个关键组件以确保清晰度和有效性至关重要：

- **指令 (Instructions)**：向 AI 提供清晰明确的指令，就像与人交流一样。这种清晰度对于帮助 AI“理解”预期目标至关重要。
- **外部上下文 (External Context)**：必要时包含相关的背景信息或针对 AI 响应的具体指引。这种“外部上下文”为提示词设定框架，帮助 AI 掌握全局情况。
- **用户输入 (User Input)**：这是最直观的部分——用户的直接请求或问题，构成了提示词的核心。
- **输出指示 (Output Indicator)**：这部分可能有些棘手。它涉及指定 AI 响应所需的格式，例如 JSON。然而请注意，AI 可能并不总是严格遵守此格式。例如，它可能会在实际 JSON 数据前加上诸如“这是您的 JSON”之类的短语，或者有时会生成不准确的类 JSON 结构。

在构建提示词时，为 AI 提供预期问答格式的示例会非常有帮助。
这种做法有助于 AI“理解”查询的结构和意图，从而产生更准确、更相关的响应。
虽然本文档未对这些技术进行深入探讨，但它们为进一步探索 AI 提示工程提供了起点。

以下是供进一步研究的资源列表。

#### 简单技术 {#_simple_techniques}

- **https://www.promptingguide.ai/introduction/examples.en#text-summarization[文本摘要 (Text Summarization)]**：<br>
  将冗长文本浓缩为简明摘要，在捕获关键点和主要思想的同时省略次要细节。
- **https://www.promptingguide.ai/introduction/examples.en#question-answering[问答 (Question Answering)]**：<br>
  专注于根据用户提出的问题从给定文本中得出具体答案。核心在于精准定位并提取与查询相关的信息。
- **https://www.promptingguide.ai/introduction/examples.en#text-classification[文本分类 (Text Classification)]**：<br>
  系统性地将文本归类为预定义的类别或组，分析文本并根据其内容将其分配给最合适的类别。
- **https://www.promptingguide.ai/introduction/examples.en#conversation[对话 (Conversation)]**：<br>
  创建交互式对话，使 AI 能够与用户进行来回交流，模拟自然的对话流程。
- **https://www.promptingguide.ai/introduction/examples.en#code-generation[代码生成 (Code Generation)]**：<br>
  根据特定的用户需求或描述生成功能性代码段，将自然语言指令转换为可执行代码。

#### 高级技术 {#_advanced_techniques}

- **https://www.promptingguide.ai/techniques/zeroshot[零样本 (Zero-shot)] 与 [少样本学习 (Few-shot Learning)](https://www.promptingguide.ai/techniques/fewshot)**：<br>
  使模型在对特定问题类型几乎没有或完全没有先验示例的情况下做出准确预测或响应，利用习得的泛化能力来理解并执行新任务。
- **https://www.promptingguide.ai/techniques/cot[思维链 (Chain-of-Thought)]**：<br>
  将多个 AI 响应链接起来，创建连贯且具备上下文感知能力的对话。它有助于 AI 保持讨论的主线，确保相关性和连续性。
- **https://www.promptingguide.ai/techniques/react[ReAct (Reason + Act)]**：<br>
  在该方法中，AI 首先分析（推理）输入，然后确定最合适的行动方案或响应。它将理解与决策相结合。

#### Microsoft 指南 {#_microsoft_guidance}

- **https://github.com/microsoft/guidance[提示词创建与优化框架 (Framework for Prompt Creation and Optimization)]**：<br>
  Microsoft 提供了一种结构化的方法来开发和提炼提示词。该框架指导用户创建有效的提示词，以引出 AI 模型所需的响应，从而在清晰度和效率方面优化交互。

## 令牌 (Tokens) {#_tokens}

令牌是 AI 模型处理文本的核心，充当将文字（按照人类的理解）转换为 AI 模型可处理格式的桥梁。
这种转换分两个阶段进行：输入时文字被转换为令牌，随后在输出时这些令牌再转换回文字。

分词（Tokenization，即将文本拆分为令牌的过程）是 AI 模型理解和处理语言的基础。
AI 模型使用这种分词后的格式来理解并响应提示词。

为了更好地理解令牌，可以将其视为单词的一部分。
通常，一个令牌大约代表四分之三个单词。
例如，莎士比亚全集总计约 900,000 个单词，可转换为约 120 万个令牌。

可以使用 [OpenAI Tokenizer UI](https://platform.openai.com/tokenizer) 进行尝试，了解文字是如何转换为令牌的。

除在 AI 处理中的技术作用外，令牌还具有实际影响，特别是在计费和模型能力方面：

- 计费：AI 模型服务通常根据令牌使用量计费。输入（提示词）和输出（响应）都会计入总令牌数，因此更简短的提示词更具成本效益。
- 模型限制：不同的 AI 模型具有不同的令牌限制，定义了其“上下文窗口 (context window)”——即它们一次可以处理的最大信息量。例如，GPT-3 的限制是 4K 令牌，而像 Claude 2 和 Meta Llama 2 等其他模型的限制为 100K 令牌，某些研究模型甚至可以处理多达 100 万个令牌。
- 上下文窗口：模型的令牌限制决定了其上下文窗口。超出该限制的输入将无法被模型处理。仅发送最少且有效的信息集进行处理至关重要。例如，在查询《哈姆雷特》时，无需包含莎士比亚所有其他作品的令牌。
- 响应元数据：AI 模型响应的元数据中包含所使用的令牌数量，这是管理使用量和成本的关键信息。