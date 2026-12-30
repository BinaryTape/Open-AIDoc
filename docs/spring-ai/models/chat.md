# Chat Model API

Chat Model API 为开发者提供了将基于 AI 的聊天补全（chat completion）功能集成到其应用程序中的能力。
它利用预训练语言模型（例如 GPT，即 Generative Pre-trained Transformer），针对用户的自然语言输入生成类似人类的回答。

该 API 通常的工作方式是向 AI 模型发送一个 prompt 或部分对话内容，然后模型根据其训练数据和对自然语言模式的理解生成对话的补全或后续内容。
随后，补全后的响应会返回给应用程序，应用程序可以将其展示给用户或用于进一步处理。

`Spring AI Chat Model API` 旨在提供一个简单且可移植的接口来与各种 [AI 模型](../concepts.md#_models)交互，使开发者能够以最少的代码更改在不同模型之间进行切换。
这种设计符合 Spring 模块化和可互换性的理念。

此外，借助用于输入封装的 `Prompt` 和用于输出处理的 `ChatResponse` 等配套类，Chat Model API 统一了与 AI 模型的通信方式。
它管理了请求准备和响应解析的复杂性，提供了直接且简化的 API 交互。

您可以在[可用实现](./chat.md#_available_implementations)部分了解更多关于可用实现的信息，并在 [Chat 模型对比](../integrations/models/comparison.md)部分查看详细比较。

## API 概览 {#_api_overview}

本节提供了 Spring AI Chat Model API 接口及相关类的指南。

### ChatModel {#_chatmodel}

以下是 [ChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatModel.java) 接口定义：

```java
public interface ChatModel extends Model<Prompt, ChatResponse>, StreamingChatModel {

	default String call(String message) {...}

    @Override
	ChatResponse call(Prompt prompt);
}

```

带有 `String` 形参的 `call()` 方法简化了初次使用，避免了更复杂的 `Prompt` 和 `ChatResponse` 类带来的繁琐。
在实际应用中，更常见的做法是使用接收 `Prompt` 实例并返回 `ChatResponse` 的 `call()` 方法。

### StreamingChatModel {#_streamingchatmodel}

以下是 [StreamingChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/StreamingChatModel.java) 接口定义：

```java
public interface StreamingChatModel extends StreamingModel<Prompt, ChatResponse> {

    default Flux<String> stream(String message) {...}

    @Override
	Flux<ChatResponse> stream(Prompt prompt);
}
```

`stream()` 方法与 `ChatModel` 类似，接收 `String` 或 `Prompt` 形参，但它使用响应式 Flux API 流式传输响应。

### Prompt {#_prompt}

[Prompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/Prompt.java) 是一个 `ModelRequest`，它封装了一个 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 对象列表以及可选的模型请求选项。
以下代码清单展示了 `Prompt` 类的截断版本，省略了构造函数和其他实用方法：

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions modelOptions;

	@Override
	public ChatOptions getOptions() {...}

	@Override
	public List<Message> getInstructions() {...}

    // constructors and utility methods omitted
}
```

#### Message {#_message}

`Message` 接口封装了 `Prompt` 的文本内容、元数据属性集合以及称为 `MessageType` 的分类。

接口定义如下：

```java
public interface Content {

	String getText();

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

`Message` 接口有多种实现，对应于 AI 模型可以处理的消息类别：

![Message API](/spring-ai/spring-ai-message-api.svg)

聊天补全端点根据对话角色区分消息类别，这些角色由 `MessageType` 进行有效映射。

例如，OpenAI 能够识别 `system`（或 `developer`）、`user`、`assistant` 和 `tool` 角色。

虽然术语 `MessageType` 可能暗示某种特定的消息格式，但在这种上下文中，它实际上指定了消息在对话中扮演的角色。

对于不使用特定角色的 AI 模型，`UserMessage` 实现充当标准类别，通常代表用户生成的查询或指令。
要了解 `Prompt` 和 `Message` 的实际应用及其关系（尤其是在这些角色或消息类别的背景下），请参阅 [Prompt](../prompts/index.md) 部分中的详细说明。

#### Chat 选项 {#_chat_options}

表示可以传递给 AI 模型的选项。
`ChatOptions` 接口继承了 `ModelOptions`，并定义了所有聊天模型通用的若干选项。
定义如下：

```java
public interface ChatOptions extends ModelOptions {

	String getModel();
	Double getFrequencyPenalty();
	Integer getMaxTokens();
	Double getPresencePenalty();
	List<String> getStopSequences();
	Double getTemperature();
	Integer getTopK();
	Double getTopP();
	ChatOptions.Builder<?> mutate();

}
```

此外，每个特定于模型的 ChatModel/StreamingChatModel 实现都可以拥有自己的选项，以便传递给 AI 模型。
例如，OpenAI Chat Completion 模型拥有自己的选项，如 `logitBias`、`seed` 和 `user`。

Spring AI 提供了一套完善的系统来配置和使用 Chat 模型。
它允许在启动时设置默认配置，同时也提供了按每个请求单独重写这些设置的灵活性。
这种方式使开发者能够轻松使用不同的 AI 模型并根据需要调整参数，所有这些都在 Spring AI 框架提供的统一接口内完成。

当你直接调用 `ChatModel.call()` 或 `ChatModel.stream()` 时，请传入该模型对应的选项类型，例如 `OpenAiChatOptions`。
大多数模型会直接使用 prompt 中的选项：它们会替换模型的默认选项，而不是与之合并。
若要更改某一个选项并保留其他默认值，请以模型的选项为基础进行修改，例如 `chatModel.getOptions().mutate().model("gpt-5.4").build()`，这也能够提供正确的选项类型。
选项为 `null` 的 prompt 将使用模型的默认设置。

相比之下，[ChatClient](../chatclient/index.md) 则会进行合并：在客户端或请求上设置的选项会与模型的默认选项相结合，因此只有你明确设置的值才会覆盖它们。
请参阅[其他默认值](../chatclient/defaults.md#_other_defaults)。

以下流程图展示了 Spring AI 如何处理 Chat 模型的配置与执行：

![chat model conversions](/spring-ai/chat-model-conversions.png)

1. 启动配置 - ChatModel/StreamingChatModel 使用“启动（Start-Up）”Chat 选项进行初始化。这些选项在 ChatModel 初始化期间设置，旨在提供默认配置。
2. 运行时配置 - 对于每个请求，Prompt 都可以包含运行时 chat 选项。在直接调用 `ChatModel` 时，大多数模型会使用它们来替代启动选项；而 `ChatClient` 则会先将其与启动选项合并。
3. 输入处理 - “转换为 LLM 请求（Convert to LLM request）”步骤将输入指令转换为原生且特定于模型的格式。
4. 输出处理 - “转换为 ChatResponse（Convert to ChatResponse）”步骤将模型的响应转换为标准化的 `ChatResponse` 格式。

### ChatResponse {#ChatResponse}

`ChatResponse` 类的结构如下：

```java
public class ChatResponse implements ModelResponse<Generation> {

    private final ChatResponseMetadata chatResponseMetadata;
	private final List<Generation> generations;

	@Override
	public ChatResponseMetadata getMetadata() {...}

    @Override
	public List<Generation> getResults() {...}

    // other methods omitted
}
```

[ChatResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatResponse.java) 类保存 AI 模型的输出，其中每个 `Generation` 实例包含单个 prompt 所产生的可能多个输出之一。

`ChatResponse` 类还携带关于 AI 模型响应的 `ChatResponseMetadata` 元数据。

### Generation {#Generation}

最后，[Generation](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/Generation.java) 类继承自 `ModelResult`，用于表示模型输出（助手消息）及相关元数据：

```java
public class Generation implements ModelResult<AssistantMessage> {

	private final AssistantMessage assistantMessage;
	private ChatGenerationMetadata chatGenerationMetadata;

	@Override
	public AssistantMessage getOutput() {...}

	@Override
	public ChatGenerationMetadata getMetadata() {...}

    // other methods omitted
}
```

### Message Parts {#message-parts}

`AssistantMessage`、`UserMessage`、`ToolResponseMessage` 的内容是一个有序的 `MessagePart` 条目列表，可以通过 `getParts()` 获取。
part 是以下类型之一，均位于 `org.springframework.ai.chat.messages.part` 包中：

| Part | 内容 |
| --- | --- |
| `TextPart` | 一段连续文本。 |
| `ReasoningPart` | 模型的推理过程：文本、可选摘要、`redacted` 标志，以及必须原封不动回传的提供商有效载荷（例如签名）。 |
| `ToolCallPart` | 工具调用，包装了 `AssistantMessage.ToolCall`；特定于提供商的额外字段保存在其属性中。 |
| `ToolResultPart` | 包含内容部件列表的工具结果，用于工具结果携带除文本之外的更多内容时。 |
| `MediaPart` | 图像、音频、视频或文档 `Media`。 |
| `UnknownPart` | Spring AI 未建模的提供商数据块，以原始 JSON 形式保留，以便可以回放给同一个提供商。 |

常用的访问器方法是按部件顺序对各个部件的视图：`getText()` 会拼接各个 `TextPart` 条目，`getMedia()` 选取 `MediaPart` 条目，而在 `AssistantMessage` 上，`getToolCalls()` 选取完整的 `ToolCallPart` 条目，`getReasoning()` 选取 `ReasoningPart` 条目。
包含部件但不含文本部件的消息其文本为空。

通过构造函数或 `content(…)`、`text(…)`、`toolCalls(…)` 和 `media(…)` 构建器方法创建的消息会按旧版顺序获取其部件：文本优先，然后是工具调用，最后是媒体，因此现有代码可保持不变继续运行。
若要控制顺序，请直接添加部件：

```java
UserMessage question = UserMessage.builder()
    .part(TextPart.of("What changed between these two charts?"))
    .part(MediaPart.of(firstChart))
    .part(MediaPart.of(secondChart))
    .build();

ChatResponse response = chatModel.call(new Prompt(question));
AssistantMessage answer = response.getResult().getOutput();
for (ReasoningPart reasoning : answer.getReasoning()) {
    System.out.println("Reasoning: " + reasoning.text());
}
System.out.println(answer.getText());
```

一个部件可以携带一个包含 `provider`、`kind` 和不透明 `data` 的 `OpaquePayload`，例如 Anthropic thinking 签名或 Gemini thought 签名。
生成该有效载荷的聊天模型会在下一次请求中原样回传它，而其他聊天模型则会跳过它，因此对话历史可以在不同提供商之间迁移。
提供商文档页面记录了每个聊天模型生成的有效载荷和属性。

进行流式传输时，每个数据块（chunk）携带的部件都标记有其所属内容块的索引和一个 `partial` 标志，参见 `StreamingParts`。
由 `ChatClient` 和 Advisor 使用的 `MessageAggregator` 会从这些块中重建完整的部件，并去除流式传输属性，因此聚合后的消息与阻塞调用返回的消息相同。
部分（partial）`ToolCallPart` 是工具调用实参增量，仅用于流式展示：它并不是工具调用，聚合器会跳过它，完整的调用会在相同的索引处紧随其后，参见[流式工具调用实参](../tools/loop.md#streaming-tool-call-arguments)。

## 可用实现 {#_available_implementations}

每个聊天模型都同时实现了 `ChatModel` 和 `StreamingChatModel`，因此针对这些接口编写的代码适用于任何提供商。
[模型提供商](../integrations/models/index.md)页面列出了实现了聊天模型的提供商，而 [Chat 模型对比](../integrations/models/comparison.md)则对比了它们的功能特性，例如工具调用、多模态和结构化输出。

## Chat Model API {#_chat_model_api}

Spring AI Chat Model API 构建在 Spring AI `Generic Model API` 之上，提供了特定于 Chat 的抽象和实现。
这样既便于集成和在不同 AI 服务之间切换，又能为客户端应用程序保持一致的 API。
下面的类图展示了 Spring AI Chat Model API 的主要类和接口。

![Chat Model API 与通用 Model API](/spring-ai/spring-ai-chat-api.svg)