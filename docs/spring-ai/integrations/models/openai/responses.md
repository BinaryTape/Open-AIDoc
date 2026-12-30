# OpenAI Responses API

Spring AI 通过 `OpenAiResponsesChatModel` 支持 OpenAI 的 Responses API (`/v1/responses`)，这是除 [OpenAI Chat](./chat.md) 中介绍的 Chat Completions 之外的第二个 OpenAI `ChatModel`。

Responses API 是 OpenAI 推出新功能的端点。
选择它的两个原因：

- ***推理与工具调用结合。*** 从 GPT-5.4 开始，Chat Completions 不支持在推理力度（reasoning effort）非 `none` 的情况下进行工具调用。
  而 Responses 支持。
  如果您基于当前的旗舰模型构建 agent，这不仅是一项缺失的功能，更是一个关乎正确性的差距。
- ***推理摘要与服务端执行的工具。*** 网络搜索、文件搜索、代码解释器、远程 MCP 和图像生成都在 OpenAI 自身的请求内部运行，并且会返回推理摘要而不是将其隐藏。

::: warning
`OpenAiResponsesChatModel` 是***无状态的***。
每次调用都会发送完整的 `Prompt`；绝不会要求 OpenAI 记住您的对话。
这里的“Responses API”并不意味着“OpenAI 为您存储线程（thread）”——请参阅[无状态性](#statelessness)。
:::

::: warning
在所有对话记忆（chat memory）仓库中，只有 `InMemoryChatMemoryRepository` 能保存包括推理在内的完整对话。
[会话记忆](../../../memory/session/index.md)存储了每条消息的组成部分，因此其仓库（例如 [JDBC 仓库](../../stores/session-jdbc.md)）同样能保留推理内容。

即便丢失了连续性，对话仍然可以正常进行且回答依旧正确；只是模型在每一轮都会从头开始推理。
在单个工具循环内，连续性始终得以保持，因为对话记忆位于循环之外。
:::

## 先决条件 {#_prerequisites}

与 [OpenAI Chat](./chat.md) 相同：通过 `spring.ai.openai.api-key` 设置 API 密钥，并将 `spring-ai-starter-model-openai` starter 添加到类路径中。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

## 选择端点 {#_selecting_the_endpoint}

OpenAI 是 Spring AI 的默认聊天提供程序，且 `ChatClient` 自动配置需要恰好一个 `ChatModel` bean，因此这两个 OpenAI 端点是互斥的，不能同时配置。
可以通过一个属性来选择使用哪一个：

```properties
# chat-completions (默认值) | responses
spring.ai.openai.chat.api=responses
```

设置为 `responses` 时，自动配置会创建一个 `OpenAiResponsesChatModel` bean，而不会创建 `OpenAiChatModel` bean。
连接设置保持不变，仍在 `spring.ai.openai` 下。

如果您确实两者都需要——例如使用 Chat Completions 进行低成本分类，使用 Responses 构建 agent——请将该属性保留为默认值，并自行声明第二个模型：

```java
@Bean
OpenAiResponsesChatModel agentChatModel() {
	return OpenAiResponsesChatModel.builder()
		.options(OpenAiResponsesChatOptions.builder()
			.model("gpt-5.4-mini")
			.reasoningEffort("medium")
			.build())
		.build();
}
```

请注意，声明第二个 `ChatModel` bean 会导致 `ChatClient` 自动配置产生歧义，因此请将其中一个标记为 `@Primary`，或者显式构建您的 `ChatClient` 实例。

## 聊天属性 {#_chat_properties}

`spring.ai.openai.responses` 前缀用于配置该模型。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.responses.model | 要使用的模型。 | `gpt-5.4-mini` |
| spring.ai.openai.responses.max-output-tokens | 生成 token 的上限，包含推理 token。 | - |
| spring.ai.openai.responses.temperature | 采样温度。 | - |
| spring.ai.openai.responses.top-p | 核采样 (Nucleus sampling)。 | - |
| spring.ai.openai.responses.reasoning-effort | `none`、`minimal`、`low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.reasoning-summary | `auto`、`concise` 或 `detailed`。 | - |
| spring.ai.openai.responses.verbosity | `low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.strict | 是否将工具 schema 作为严格模式发送。 | false |
| spring.ai.openai.responses.parallel-tool-calls | 模型是否可以同时请求多个工具。 | - |
| spring.ai.openai.responses.max-tool-calls | 单次响应中工具调用的上限。 | - |
| spring.ai.openai.responses.tool-choice | `auto`、`none`、`required`，或指定函数或托管工具类型的 JSON 对象。 | - |
| spring.ai.openai.responses.include | 额外的响应字段，例如 `web_search_call.results`。 | - |
| spring.ai.openai.responses.truncation | 上下文溢出时舍弃项为 `auto`，直接失败为 `disabled`。 | - |
| spring.ai.openai.responses.service-tier | 处理层级。 | - |
| spring.ai.openai.responses.prompt-cache-key | 提示词缓存的缓存键。 | - |
| spring.ai.openai.responses.safety-identifier | 稳定且不可识别最终用户身份的 ID。 | - |
| spring.ai.openai.responses.metadata | 附加到响应的任意键/值对。 | - |
| spring.ai.openai.responses.extra-body | 额外的请求体属性。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.enabled | 启用服务端网络搜索。 | false |
| spring.ai.openai.responses.hosted-tools.web-search.search-context-size | `low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.allowed-domains | 将结果限制在这些域名内。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.vector-store-ids | 要搜索的向量存储；设置后即启用该工具。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.max-num-results | 最大结果数。 | - |
| spring.ai.openai.responses.hosted-tools.code-interpreter.enabled | 启用服务端 Python 执行。 | false |
| spring.ai.openai.responses.hosted-tools.image-generation.enabled | 启用服务端图像生成。 | false |

::: info
默认模型 `gpt-5.4-mini` 仅在推理力度为 `none`（也是其默认值）时才接受 `temperature` 和 `top-p`。
:::

连接属性（`api-key`、`base-url`、`timeout`、`max-retries`、`proxy`、`custom-headers`、Microsoft Foundry 以及 GitHub Models 标志）在 `spring.ai.openai` 下与其他 OpenAI 模型共享，并且可以在 `spring.ai.openai.responses` 下按模型进行重写。

所有这些设置也可以通过 `OpenAiResponsesChatOptions` 在每个请求级别进行配置：

```java
ChatResponse response = chatModel.call(new Prompt("Plan a two-day trip to Rome.",
		OpenAiResponsesChatOptions.builder()
			.model("gpt-5.4-mini")
			.reasoningEffort("medium")
			.reasoningSummary("auto")
			.maxOutputTokens(1024)
			.build()));
```

## 无状态性 {#statelessness}

Spring AI 目前仅实现了 Responses API 的无状态模式。

因此，每次请求都会发送 `store: false`，且不可配置。
有两个原因，两者都是出于正确性考虑而非偏好：

- OpenAI 无需保留任何内容。
  对话保存在 `Prompt` 中，且既不支持 `previous_response_id`，也不支持服务端对话，因此存储的响应只是一份无人读取的副本。
- 这是让推理重放（reasoning replay）得以工作的关键机制。
  若设为 `store: true`，OpenAI 会在服务端保留推理内容供 `previous_response_id` 寻址，且不会返回可供传回的推理内容，因此 `include: ["reasoning.encrypted_content"]` 将一无所获，连续性也会悄然丢失。

因此，OpenAI 不会代表 Spring AI 保留响应；您组织的数据保留设置仍适用于请求本身。

## 助手轮次的无损重放 {#lossless-replay}

推理模型将其思维链作为***不透明的加密 blob*** 返回，您无法读取它。
为了在工具调用或后续轮次中保持模型的思路，必须在下一次请求中原样传回该 blob。
丢弃它不会产生错误——只会导致更差的回答、消耗更多的 token 以及重复的工作。

因此，一个完整的助手轮次并不是单一的一条消息，而是一份类型化项的记录（transcript）——先是一个推理项，接着是它产生的函数调用，然后是文本消息。
该记录就是助手消息中按顺序排列的 `List<MessagePart>`，每一项对应一个 part，这样就保留了交织顺序，并且加密 blob 会随其所属的推理一同传递：

| 输出项 | 消息 part |
| --- | --- |
| `reasoning` | `ReasoningPart`，其 `payload()` 是 `OpaquePayload("openai.responses", "encrypted_content", <blob>)` |
| `message` | `TextPart` |
| `function_call` | `ToolCallPart`，其 `ToolCall.id()` 是 `call_id` |
| 带有结果的 `image_generation_call` | `MediaPart`，也可通过 `getMedia()` 访问 |
| 其他任何内容，包括 SDK 尚未建模的项类型 | `UnknownPart`，逐字保留该项 |

在下一次请求中，每个 part 都会按其顺序转换回其来源的项。
项 ID、项状态以及助手消息的 `phase` 都会随附在 part 的 `attributes()` 中，因为缺少它们就无法重建该项。

有两样东西有意不进行重放：前一个助手轮次中的引用 `annotations`（它们在生成元数据中仍可读取，但对模型没有用处），以及生成的媒体（API 没有对应的输入项）。

仅当推理 part 的载荷（payload）来自当前提供程序时才会进行重放，这由 `ReasoningPart.replayableTo("openai.responses")` 报告。
Responses API 会拒绝不带自身加密内容的推理，因此由 Anthropic 或 Bedrock 生成的推理 part，或者载荷在传递途中丢失的推理 part，将被跳过并记录一条 `DEBUG` 日志，而不是直接发送并被拒绝。
该轮对话仍会继续进行；模型只是会从头开始推理。

## 工具调用 {#_tool_calling}

应用端工具的使用方式与 `OpenAiChatModel` 完全相同，都是通过 `ToolCallingAdvisor` 进行。
该模型本身不运行工具循环。

```java
String answer = ChatClient.create(chatModel)
	.prompt()
	.advisors(ToolCallingAdvisor.builder().build())
	.tools(new WeatherTools())
	.user("What is the weather in Paris?")
	.call()
	.content();
```

该端点特有的两种行为：

- ***除非设置了 `strict`，否则工具 schema 会以非严格模式发送。***
  当省略该标志时，Responses API 会尝试严格模式，而 Spring AI 生成的 schema 通常不满足该模式，因此显式发送非严格模式可确保工具在两个 OpenAI 模型之间表现一致。
- ***服务端执行的工具绝不会作为工具调用出现。***
  它们会报告在生成元数据的 `openai.responses.hosted_tool_calls` 键下，因此 `ToolCallingAdvisor` 绝不会去查找名为 `web_search` 的本地回调。

## 服务端执行的工具 {#_server_executed_tools}

这些工具在 OpenAI 的请求内部运行；您的应用程序无需执行任何操作。

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5.4-mini")
	.hostedTools(
			new HostedTool.WebSearch("high", List.of("spring.io")),
			HostedTool.FileSearch.of("vs_abc123"),
			HostedTool.CodeInterpreter.of(),
			HostedTool.Mcp.of("my-server", "https://mcp.example.com"),
			HostedTool.ImageGeneration.of())
	.build();
```

`HostedTool.Raw` 是在 Spring AI 为 OpenAI 发布的新工具提供类型定义之前的应急方案：

```java
new HostedTool.Raw(Map.of("type", "local_shell"))
```

来自网络搜索和文件搜索的引用会落在生成元数据的 `annotations` 键下。
生成的图像会作为助手消息上的 `Media` 返回，并带有该项报告的 `output_format` 标签。

MCP 审批的往返流程尚未实现，因此 `HostedTool.Mcp` 在构造时会拒绝 `requireApproval = "always"`：因为 `mcp_approval_request` 会在工具未运行的情况下结束该轮次。
请使用 `never`。

## 推理 {#_reasoning}

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5.4-mini")
	.reasoningEffort("medium")
	.reasoningSummary("auto")
	.build();

ChatResponse response = chatModel.call(new Prompt("...", options));
String summary = response.getResult().getMetadata().get(OpenAiResponsesMetadata.REASONING_CONTENT);
```

OpenAI 绝不返回原始推理文本——仅返回摘要和加密 blob。
推理 token 计数可通过原生使用量对象 `response.getMetadata().getUsage().getNativeUsage()` 获取。

Spring AI 始终会在请求中添加 `include: ["reasoning.encrypted_content"]`。
这是该模型上仅有的两个框架级默认设置之一，其存在是为了保证正确性：如果没有返回 blob，重放推理轮次将变成不可能，而不仅仅是降级。
另一个则是上述的非严格模式工具 schema。

## 结构化输出 {#_structured_output}

`ChatClient.entity()` 的用法保持不变。
在底层，`response_format` 转换为 `text.format`。

```java
ActorFilms films = ChatClient.create(chatModel)
	.prompt("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class);
```

## 多模态输入 {#_multimodal_input}

支持图像（通过 URL 或字节）和 PDF。

::: code-group

```java [MediaPart]
var media = Media.builder()
    .mimeType(MimeTypeUtils.IMAGE_PNG)
    .data(new ClassPathResource("/chart.png"))
    .build();

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain this chart."))
    .part(MediaPart.of(media))
    .build();

String description = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();
```

```java [media(…)]
var media = Media.builder()
    .mimeType(MimeTypeUtils.IMAGE_PNG)
    .data(new ClassPathResource("/chart.png"))
    .build();

String description = ChatClient.create(chatModel)
    .prompt()
    .user(user -> user.text("Explain this chart.").media(media))
    .call()
    .content();
```

:::

该端点不支持音频输入和输出，且会提示明确的拒绝信息；如需处理音频，请使用 `OpenAiChatModel`。

## 类型化访问轮次记录 {#_typed_access_to_the_turn_transcript}

对于希望获取记录而非扁平化消息的情况，可以读取各个 part：

```java
ChatResponse response = chatModel.call(new Prompt("..."));
AssistantMessage message = response.getResult().getOutput();

for (MessagePart part : message.getParts()) {
	if (part instanceof ReasoningPart reasoning) {
		System.out.println("thought: " + reasoning.summary());
	}
	else if (part instanceof ToolCallPart toolCall) {
		System.out.println("calls: " + toolCall.toolCall().name());
	}
	else if (part instanceof UnknownPart hostedTool) {
		System.out.println("ran server-side: " + hostedTool.kind());
	}
}
```

`getReasoning()`、`getToolCalls()`、`getMedia()` 和 `getText()` 是对同一列表的视图，因此熟悉的访问器依然有效。
这里不存在特定于 OpenAI 的 `AssistantMessage` 子类：各个 part 都是提供程序中立的，这使得重放在流式聚合或对话记忆往返之后仍能继续正常工作。

## 元数据参考 {#metadata-reference}

助手消息不携带任何元数据。
一轮对话中超出其各个 part 之外所报告的所有内容，描述的都是单次响应而非消息本身，因此它们存放在生成和响应元数据中；某些对话记忆仓库会持久化消息元数据，而另一些则会丢弃，这使得消息元数据不适合存放任何重要内容。
这与 `OpenAiChatModel` 不同，后者在消息上发布了 `id`、`role`、`finishReason`、`refusal`、`annotations` 和 `reasoningContent`。
下面的键在适用的地方保留了这些名称，因此更换 bean 仅改变了您读取它们的位置。

在生成元数据中，使用 `response.getResult().getMetadata()` 读取：

| 键 | 含义 |
| --- | --- |
| `getFinishReason()` | `STOP`、`TOOL_CALLS`、`LENGTH` 或 `CONTENT_FILTER`，通过类型化访问器而非键读取 |
| `openai.responses.status` | `completed`、`incomplete`、`failed` 等 |
| `openai.responses.incomplete_reason` | `max_output_tokens` 或 `content_filter` |
| `openai.responses.hosted_tool_calls` | 服务端执行的工具调用，作为 `{type, id, status}` 条目 |
| `refusal` | 模型的拒绝文本，或空字符串 |
| `annotations` | 附加到生成文本的引用 |
| `reasoningContent` | 推理摘要：推理项之间以换行符分隔，单个项的摘要条目之间以空行分隔 |

`reasoningContent` 是一个扁平化视图，发布在 `OpenAiChatModel` 和 DeepSeek 使用的键下。
权威形式是 `ReasoningPart`，它将每个推理项分开保留在为其提供依据的工具调用之间，并携带重放所需的加密内容。

`openai.responses.hosted_tool_calls` 总结了单个请求内的活动，因此下一轮无需重放；每个项的权威副本是它所映射到的 `UnknownPart`，该 part 逐字保存该项。

`annotations` 键仅在名称上与 `OpenAiChatModel` 一致。
此模型发布的是 `List<Map<String, Object>>`；而 `OpenAiChatModel` 发布的是 OpenAI SDK 自身的注解对象。
当您互换这两个 bean 时，对条目进行强制类型转换的代码需要进行相应调整。

在响应元数据中，使用 `response.getMetadata()` 读取：

| 键 | 含义 |
| --- | --- |
| `getId()` | 响应的 `resp_…` ID，通过类型化访问器读取 |
| `openai.responses.created_at` | 响应创建时间，自纪元以来的秒数 |
| `openai.responses.status` | `completed`、`incomplete`、`failed` 等 |
| `openai.responses.incomplete_reason` | `max_output_tokens` 或 `content_filter` |

请注意，在流式聚合期间，`response.getMetadata()` 会根据一组固定的字段重新构建，因此 `openai.responses.*` 键存在于每个流式块中，但不存在于聚合后的响应中。
`getId()`、`getModel()` 和 `getUsage()` 在聚合后仍会保留。

完成原因：
`STOP`、`TOOL_CALLS`、`LENGTH`（因 `max_output_tokens` 而未完成）和 `CONTENT_FILTER`。
`failed` 响应会抛出 `OpenAiResponsesException`，而不是返回空回答。

## 限制 {#_limitations}

| 领域 | 行为 |
| --- | --- |
| `n`、停止序列 (stop sequences)、频率和状态惩罚 (frequency and presence penalties)、`seed`、`logit_bias`、`topK` | Responses 中没有对等项。针对每个选项发出一次警告后予以忽略。 |
| 音频输入和输出 | 端点不支持。会提示明确的拒绝信息。 |
| 服务端对话状态 | 尚未实现；请参阅[无状态性](#statelessness)。 |
| `store` | 始终以 `false` 发送且不可配置，因为存储的响应不会返回可用于重放的推理。请参阅[无状态性](#statelessness)。 |
| 后台执行、上下文压缩、MCP 审批、WebSocket 模式 | 尚未实现。 |
| 跨轮次的推理连续性 | 除 `InMemoryChatMemoryRepository` 之外的对话记忆仓库均会丢失该连续性，因为它们不持久化消息的各个 part。使用 `InMemoryChatMemoryRepository`、[会话记忆](../../../memory/session/index.md)仓库以及在工具循环内均可保留。请参阅[助手轮次的无损重放](#lossless-replay)。 |
| OpenAI 兼容的后端（vLLM、Ollama、LiteLLM、网关等） | 通常实现 `/v1/chat/completions` 但不实现 `/v1/responses`。出于该原因，Chat Completions 仍然是默认设置。 |
| GitHub Models | GitHub Models 不支持 Responses API |

## 从 Chat Completions 迁移 {#_migrating_from_chat_completions}

1. 设置 `spring.ai.openai.chat.api=responses`。
2. 将选项属性从 `spring.ai.openai.chat.**` 移至 `spring.ai.openai.responses.**`。
   大部分名称保持一致；`max-tokens` 变为 `max-output-tokens`，而从您的角度来看 `response-format`/`verbosity` 保持不变。
3. 移除所有 `n`、停止序列、惩罚、`seed` 或 `logit_bias` 设置——它们在此处会被忽略。
4. 将读取助手消息元数据中 `id`、`role`、`finishReason`、`refusal`、`annotations` 或 `reasoningContent` 的代码移至 `response.getResult().getMetadata()`。
   此模型不会在消息上发布任何内容；请参阅[元数据参考](#metadata-reference)。
5. 如果您依赖跨轮次的推理连续性，请使用 `InMemoryChatMemoryRepository` 或[会话记忆](../../../memory/session/index.md)。
   其他对话记忆仓库不会持久化消息的各个 part，因此会丢失连续性。
6. 移除所有 `store` 设置。
   此端点始终发送 `store=false`；如果您此前依赖 OpenAI 保留 Chat Completions 的输出，在此处将不再发生。
7. 将任何请求时的 `OpenAiChatOptions` 替换为 `OpenAiResponsesChatOptions`。
   `OpenAiChatOptions` 构建器合并到此模型的方式与任何其他提供程序的选项相同：`model`、`temperature`、`top-p`、`max-tokens` 和工具会继承，但特定于 OpenAI 的设置（如 `reasoningEffort`、`responseFormat` 和 `toolChoice`）不会继承。
8. `ChatClient` 代码、advisor、`.tools()` 和 `.entity()` 无需更改。