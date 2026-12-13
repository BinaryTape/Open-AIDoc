# Chat Model API

Chat Model API 使开发者能够将由 AI 驱动的聊天补全能力集成到其应用程序中。它利用预训练语言模型（如 GPT，Generative Pre-trained Transformer），针对用户的自然语言输入生成类人响应。

该 API 的典型工作机制是：向 AI 模型发送一个 prompt 或部分对话，模型基于其训练数据和对自然语言模式的理解生成补全内容或对话的后续内容。随后，补全后的响应会返回给应用程序，应用程序可以将其呈现给用户或用于进一步处理。

`Spring AI Chat Model API` 旨在作为一个简单且可移植的接口，用于与各种 [AI 模型](../concepts.md#_models)进行交互，允许开发者以最少的代码更改在不同模型之间进行切换。
该设计与 Spring 的模块化和可互换性理念保持一致。

此外，借助用于输入封装的 `Prompt` 和用于输出处理的 `ChatResponse` 等配套类，Chat Model API 统一了与 AI 模型的通信。
它管理了请求准备与响应解析的复杂性，提供了直接且简化的 API 交互。

您可以在[可用实现](./chatmodel.md#_available_implementations)章节中了解更多关于可用实现的信息，并在[聊天模型对比](./chat/comparison.md)章节中查看详细对比。

## API 概述 {#_api_overview}

本节提供 Spring AI Chat Model API 接口及相关类的指南。

### ChatModel {#_chatmodel}

以下是 [ChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatModel.java) 接口定义：

```java
public interface ChatModel extends Model<Prompt, ChatResponse>, StreamingChatModel {

	default String call(String message) {...}

    @Override
	ChatResponse call(Prompt prompt);
}

```

带 `String` 形参的 `call()` 方法简化了初次使用，避免了更复杂的 `Prompt` 和 `ChatResponse` 类带来的复杂性。
在实际应用程序中，更常见的做法是使用接收 `Prompt` 实例并返回 `ChatResponse` 的 `call()` 方法。

### StreamingChatModel {#_streamingchatmodel}

以下是 [StreamingChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/StreamingChatModel.java) 接口定义：

```java
public interface StreamingChatModel extends StreamingModel<Prompt, ChatResponse> {

    default Flux<String> stream(String message) {...}

    @Override
	Flux<ChatResponse> stream(Prompt prompt);
}
```

`stream()` 方法与 `ChatModel` 类似，接收一个 `String` 或 `Prompt` 形参，但它使用响应式 Flux API 以流式传输响应。

### Prompt {#_prompt}

[Prompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-client-chat/src/main/java/org/springframework/ai/chat/prompt/Prompt.java) 是一个 `ModelRequest`，封装了一个 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 对象列表以及可选的模型请求选项。
以下清单展示了 `Prompt` 类的截断版本，排除了构造函数和其他实用方法：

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

`Message` 接口封装了 `Prompt` 的文本内容、元数据特性集合，以及被称为 `MessageType` 的分类。

该接口定义如下：

```java
public interface Content {

	String getText();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

多模态消息类型还实现了 `MediaContent` 接口，提供 `Media` 内容对象的列表。

```java
public interface MediaContent extends Content {

	Collection<Media> getMedia();

}
```

`Message` 接口有多种实现，对应于 AI 模型可以处理的消息类别：

![Spring AI Message API](/spring-ai/spring-ai-message-api.jpg)

聊天补全端点根据对话角色来区分消息类别，由 `MessageType` 进行有效映射。

例如，OpenAI 可识别针对不同对话角色的消息类别，如 `system`、`user`、`function` 或 `assistant`。

尽管术语 `MessageType` 可能暗示某种特定的消息格式，但在本上下文中，它实际上指定了消息在对话中所扮演的角色。

对于不使用特定角色的 AI 模型，`UserMessage` 实现充当标准类别，通常代表用户生成的询问或指令。
要理解实际应用以及 `Prompt` 与 `Message` 之间的关系（特别是在这些角色或消息类别的背景下），请参阅 [Prompts](./prompt.md) 章节中的详细说明。

#### 聊天选项 {#_chat_options}

代表可以传递给 AI 模型的选项。`ChatOptions` 类是 `ModelOptions` 的子类，用于定义可传递给 AI 模型的少量可移植选项。
`ChatOptions` 类定义如下：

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

此外，每个特定于模型的 ChatModel/StreamingChatModel 实现都可以拥有自己的选项，以便传递给 AI 模型。例如，OpenAI Chat Completion 模型具有其专属选项，如 `logitBias`、`seed` 和 `user`。

Spring AI 提供了一套完善的系统来配置和使用 Chat Models。
它允许在启动时设置默认配置，同时也提供了根据每次请求覆盖这些设置的灵活性。
这种方法使开发者能够轻松应对不同的 AI 模型并根据需要调整参数，一切都在 Spring AI 框架提供的统一接口内完成。

使用 `ChatModel.call() / ChatModel/stream()` 时，传入的 prompt 需要包含一套完整的选项，这些选项将完全优先于模型中设置的选项（或者在 `Prompt` 中使用 `null` 选项以使用模型的默认值）。

[ChatClient](./chatclient.md) 抽象允许采用增量方法，用户可以提供一个“增量 (delta)”定制器，在按次请求的基础上覆盖默认选项。

以下流程图说明了 Spring AI 如何处理 Chat Models 的配置和执行：

![chat model conversions](/spring-ai/chat-model-conversions.png)

1. 启动配置 - ChatModel/StreamingChatModel 使用“启动时”聊天选项进行初始化。这些选项在 ChatModel 初始化期间设置，旨在提供默认配置。
2. 运行时配置 - 对于每个请求，Prompt 都可以包含运行时聊天选项：它们会完全覆盖启动选项。
3. 输入处理 - “转换输入 (Convert Input)”步骤将输入指令转换为模型特定的原生格式。
4. 输出处理 - “转换输出 (Convert Output)”步骤将模型的响应转换为标准化的 `ChatResponse` 格式。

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

[ChatResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatResponse.java) 类保存了 AI 模型的输出，其中每个 `Generation` 实例包含单个 prompt 所产生的可能多个输出之一。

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

`AssistantMessage`、`UserMessage`、`ToolResponseMessage` 的内容是一个有序的 `MessagePart` 条目列表，可通过 `getParts()` 获取。
Part 是以下类型之一，均位于 `org.springframework.ai.chat.messages.part` 软件包中：

| Part | 内容 |
| --- | --- |
| `TextPart` | 一段连续文本。 |
| `ReasoningPart` | 模型的推理内容：文本、可选摘要、`redacted` 标志，以及必须原样返回的提供商负载（例如签名）。 |
| `ToolCallPart` | 工具调用，包装了 `AssistantMessage.ToolCall`；特定于提供商的额外字段位于其特性中。 |
| `ToolResultPart` | 包含内容 part 列表的工具结果，当工具结果携带除文本之外的内容时使用。 |
| `MediaPart` | 图像、音频、视频或文档 `Media`。 |
| `UnknownPart` | Spring AI 未建模的提供商块，以原始 JSON 形式保留，以便可以回放给同一提供商。 |

熟悉的访问器是这些 part 按其顺序的视图：`getText()` 拼接 `TextPart` 条目，`getMedia()` 选取 `MediaPart` 条目；而在 `AssistantMessage` 上，`getToolCalls()` 选取完整的 `ToolCallPart` 条目，`getReasoning()` 选取 `ReasoningPart` 条目。
包含 part 但没有文本 part 的消息具有空文本。

通过构造函数或 `content(…)`, `text(…)`, `toolCalls(…)` 与 `media(…)` 构建器方法构建的消息会按传统顺序获取其 part：文本在前，其次是工具调用，然后是媒体，因此现有代码可以不受影响继续工作。
若要控制顺序，请直接添加各个 part：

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

一个 part 可以携带一个包含 `provider`、`kind` 以及不透明 `data` 的 `OpaquePayload`，例如 Anthropic 的思考签名或 Gemini 的思维签名。
生成该负载的聊天模型会在下一次请求中原封不动地回放它，而其他聊天模型则会跳过它，因此对话历史可以在不同提供商之间迁移。
提供商页面记录了每个聊天模型所生成的负载和特性。

在进行流式传输时，每个数据块携带的 part 都标记有其所属内容块的索引和一个 `partial` 标志，参见 `StreamingParts`。
由 `ChatClient` 和 advisors 使用的 `MessageAggregator` 会从这些块中重建完整的 part，并剥离流式特性，从而使聚合后的消息与阻塞调用返回的消息相同。
部分 `ToolCallPart` 是一个工具调用实参增量，仅用于流式展示：它并不是工具调用，聚合器会跳过它，完整的调用将在相同索引处紧随其后，参见[流式工具调用实参](./tools.md#streaming-tool-call-arguments)。

## 可用实现 {#_available_implementations}

该图说明了统一的接口 `ChatModel` 和 `StreamingChatModel` 如何用于与来自不同提供商的各种 AI 聊天模型进行交互，从而在为客户端应用程序保持一致 API 的同时，轻松集成和切换不同的 AI 服务。

![spring ai chat completions clients](/spring-ai/spring-ai-chat-completions-clients.jpg)

- [OpenAI Chat Completion](./chat/openai-chat.md)（支持流式传输、多模态和函数调用）
- [Ollama Chat Completion](./chat/ollama-chat.md)（支持流式传输、多模态和函数调用）
- [Amazon Bedrock](./bedrock.md)
- [Mistral AI Chat Completion](./chat/mistralai-chat.md)（支持流式传输和函数调用）
- [Anthropic Chat Completion](./chat/anthropic-chat.md)（支持流式传输和函数调用）
- [Qxotic jinfer Chat](./chat/jinfer-chat.md)（JVM 内本地推理；支持流式传输、多模态和函数调用）

::: tip
在[聊天模型对比](./chat/comparison.md)章节中可以查看可用 Chat Models 的详细对比。
:::

## Chat Model API {#_chat_model_api}

Spring AI Chat Model API 构建在 Spring AI `Generic Model API` 之上，提供了特定于 Chat 的抽象和实现。
这使得能够轻松集成和切换不同的 AI 服务，同时为客户端应用程序保持一致的 API。
以下类图说明了 Spring AI Chat Model API 的主要类和接口。

![spring ai chat api](/spring-ai/spring-ai-chat-api.jpg)