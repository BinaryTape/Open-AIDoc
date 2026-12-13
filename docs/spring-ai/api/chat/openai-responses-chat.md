# OpenAI Responses API

Spring AI 通过 `OpenAiResponsesChatModel` 支持 OpenAI 的 Responses API (`/v1/responses`)，这是除 [OpenAI Chat](./openai-chat.md) 中介绍的 Chat Completions 之外的第二个 OpenAI `ChatModel`。

Responses API 是 OpenAI 推出新功能的端点。
选择它的两个原因：

- ***推理与工具调用结合。*** 从 GPT-5.4 开始，Chat Completions 不支持在推理力度 (reasoning effort) 非 `none` 的情况下进行工具调用，而 Responses 支持。如果你正在当前旗舰模型上构建智能体 (Agent)，这是一个直接影响正确性的差距，而非仅仅是缺少某项功能。
- ***推理摘要与服务器端执行的工具。*** Web 搜索、文件搜索、代码解释器、远程 MCP 以及图像生成都在 OpenAI 自身的请求内部运行，并且会返回推理摘要而不是将其隐藏。

::: warning
`OpenAiResponsesChatModel` 是***无状态***的。
每次调用都会发送整个 `Prompt`；绝不会要求 OpenAI 记住你的对话。
这里的“Responses API”并不意味着“OpenAI 为你存储对话线程”——参见[无状态性](#statelessness)。
:::

::: warning
目前还没有任何聊天记忆仓库持久化消息片段，因此只有 `InMemoryChatMemoryRepository` 能够保留完整对话（包括推理过程）。
记忆实现预计将在 2.1.0-M2 中推出。

在连贯性丢失的情况下，对话依然能够正常进行，答案也依然正确；只是模型会在每一轮从头开始推理。
在单个工具循环内，连贯性始终得以保留，因为聊天记忆位于该循环之外。
:::

## 先决条件 {#_prerequisites}

与 [OpenAI Chat](./openai-chat.md) 相同：通过 `spring.ai.openai.api-key` 设置 API 密钥，并将 `spring-ai-starter-model-openai` starter 添加到类路径中。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

## 选择端点 {#_selecting_the_endpoint}

OpenAI 是 Spring AI 的默认聊天提供商，且 `ChatClient` 自动配置要求必须且只能有一个 `ChatModel` bean，因此两个 OpenAI 端点是互斥的，而不是同时配置。
可以通过一个属性来选择使用哪一个：

```properties
# chat-completions (default) | responses
spring.ai.openai.chat.api=responses
```

配置为 `responses` 时，自动配置会创建一个 `OpenAiResponsesChatModel` bean，而不会创建 `OpenAiChatModel` bean。
连接设置保持原样，仍在 `spring.ai.openai` 下。

如果你确实需要两者兼备——例如使用 Chat Completions 进行低成本分类，使用 Responses 运行智能体——请将该属性保留为默认值，并自行声明第二个模型：

```java
@Bean
OpenAiResponsesChatModel agentChatModel() {
	return OpenAiResponsesChatModel.builder()
		.options(OpenAiResponsesChatOptions.builder()
			.model("gpt-5-mini")
			.reasoningEffort("medium")
			.build())
		.build();
}
```

请注意，声明第二个 `ChatModel` bean 会使 `ChatClient` 自动配置产生歧义，因此请将其中一个标记为 `@Primary`，或者显式构建你的 `ChatClient` 实例。

## 聊天属性 {#_chat_properties}

`spring.ai.openai.responses` 前缀用于配置该模型。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.responses.model | 要使用的模型。 | gpt-5-mini |
| spring.ai.openai.responses.max-output-tokens | 生成 token 数量的上限，包含推理 token。 | - |
| spring.ai.openai.responses.temperature | 采样温度。 | - |
| spring.ai.openai.responses.top-p | 核采样。 | - |
| spring.ai.openai.responses.reasoning-effort | `none`、`minimal`、`low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.reasoning-summary | `auto`、`concise` 或 `detailed`。 | - |
| spring.ai.openai.responses.verbosity | `low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.strict | 工具模式 (schema) 是否以 strict 模式发送。 | false |
| spring.ai.openai.responses.parallel-tool-calls | 模型是否可以同时请求多个工具。 | - |
| spring.ai.openai.responses.max-tool-calls | 单次响应中工具调用的上限。 | - |
| spring.ai.openai.responses.tool-choice | `auto`、`none`、`required`，或指定函数名称或托管工具类型的 JSON 对象。 | - |
| spring.ai.openai.responses.include | 额外的响应字段，例如 `web_search_call.results`。 | - |
| spring.ai.openai.responses.truncation | `auto` 表示在上下文溢出时丢弃条目，`disabled` 表示直接失败。 | - |
| spring.ai.openai.responses.service-tier | 处理层级。 | - |
| spring.ai.openai.responses.prompt-cache-key | 用于 Prompt 缓存的缓存键。 | - |
| spring.ai.openai.responses.safety-identifier | 稳定的、非身份识别的最终用户 ID。 | - |
| spring.ai.openai.responses.metadata | 附加到响应中的任意键值对。 | - |
| spring.ai.openai.responses.extra-body | 额外的请求体属性。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.enabled | 启用服务器端 Web 搜索。 | false |
| spring.ai.openai.responses.hosted-tools.web-search.search-context-size | `low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.allowed-domains | 将结果限制在这些域名内。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.vector-store-ids | 要搜索的向量存储；设置后即启用该工具。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.max-num-results | 最大结果数。 | - |
| spring.ai.openai.responses.hosted-tools.code-interpreter.enabled | 启用服务器端 Python 执行。 | false |
| spring.ai.openai.responses.hosted-tools.image-generation.enabled | 启用服务器端图像生成。 | false |

连接属性（`api-key`、`base-url`、`timeout`、`max-retries`、`proxy`、`custom-headers`、Microsoft Foundry 以及 GitHub Models 标志）在 `spring.ai.openai` 下与其它 OpenAI 模型共享，并且可以在 `spring.ai.openai.responses` 下按模型进行重写。

所有这些也都可以通过 `OpenAiResponsesChatOptions` 按请求进行设置：

```java
ChatResponse response = chatModel.call(new Prompt("Plan a two-day trip to Rome.",
		OpenAiResponsesChatOptions.builder()
			.model("gpt-5-mini")
			.reasoningEffort("medium")
			.reasoningSummary("auto")
			.maxOutputTokens(1024)
			.build()));
```

## 无状态性 {#statelessness}

Spring AI 目前仅实现了 Responses API 的无状态模式。

因此，每个请求都会发送 `store: false`，且不可配置。
原因有二，均关乎正确性而非偏好：

- OpenAI 无需保留任何内容。对话存留在 `Prompt` 中，且不支持 `previous_response_id` 和服务器端对话，因此存储的响应只会是一份无人读取的副本。
- 这是让推理回放能够工作的关键。在 `store: true` 时，OpenAI 会在服务器端保留推理内容以供 `previous_response_id` 寻址，且不会返回推理内容供传回，因此 `include: ["reasoning.encrypted_content"]` 不会产生任何结果，连贯性会无声无息地丢失。

因此，OpenAI 不会代表 Spring AI 保留响应；贵组织的请求数据保留设置仍然适用于请求本身。

## Assistant 轮次的无损回放 {#lossless-replay}

推理模型会将其思维链作为你无法读取的***不透明加密二进制大对象 (Blob)*** 返回。
为了在工具调用或后续轮次中保持模型的思路，必须在下一次请求中将完全相同的 Blob 传回。
丢弃它不会报错——只会导致答案变差、消耗更多 token 并重复工作。

因此，整个 assistant 轮次并不是一条消息，而是一份类型化条目的记录——先是一个推理条目，接着是它产生的函数调用，然后是一条文本消息。
该记录就是 assistant 消息有序的 `List<MessagePart>`，每个条目对应一个部分，这样交叉排列结构得以保留，且加密 Blob 与其所属的推理内容一起传递：

| 输出条目 | 消息片段 (Message part) |
| --- | --- |
| `reasoning` | `ReasoningPart`，其 `payload()` 为 `OpaquePayload("openai.responses", "encrypted_content", <blob>)` |
| `message` | `TextPart` |
| `function_call` | `ToolCallPart`，其 `ToolCall.id()` 即为 `call_id` |
| 带有结果的 `image_generation_call` | `MediaPart`，也可通过 `getMedia()` 访问 |
| 其他任何内容，包括 SDK 尚未建模的条目类型 | `UnknownPart`，逐字保留该条目 |

在下一次请求中，每个部分都会按照片段顺序重新转换回其来源的条目。
条目 ID、条目状态和 assistant 消息的 `phase` 会随片段的 `attributes()` 一同携带，因为缺少它们就无法重建条目。

有两样内容被有意设计为不回放：前一个 assistant 轮次中的引用 `annotations`（这些内容在生成元数据中仍可读取，但对模型毫无用处），以及生成的媒体（API 对此没有对应的输入条目）。

推理部分只有在其有效负载 (payload) 来自此提供商时才会被回放，这由 `ReasoningPart.replayableTo("openai.responses")` 报告。
Responses API 会拒绝缺少其自身加密内容的推理，因此由 Anthropic 或 Bedrock 生成的推理部分，或者有效负载在传递过程中丢失的推理部分，会被跳过并记录一条 `DEBUG` 日志，而不是发送后遭到拒绝。
该轮次仍会继续执行；模型只是会从头开始推理。

## 工具调用 {#_tool_calling}

应用程序端工具的工作方式与 `OpenAiChatModel` 完全相同，都是通过 `ToolCallingAdvisor` 实现。
模型不会自行运行任何工具循环。

```java
String answer = ChatClient.create(chatModel)
	.prompt()
	.advisors(ToolCallingAdvisor.builder().build())
	.tools(new WeatherTools())
	.user("What is the weather in Paris?")
	.call()
	.content();
```

有两个行为是该端点特有的：

- ***除非设置了 `strict`，否则工具模式会以非 strict 方式发送。*** 当省略该标志时，Responses API 会尝试 strict 模式，而 Spring AI 生成的模式通常无法满足该模式要求，因此显式发送非 strict 可以让工具在两个 OpenAI 模型之间保持相同的行为。
- ***服务器端执行的工具绝不会作为工具调用出现。***
  它们会被报告在生成元数据的 `openai.responses.hosted_tool_calls` 键下，因此 `ToolCallingAdvisor` 绝不会去寻找名为 `web_search` 的本地回调。

## 服务器端执行的工具 {#_server_executed_tools}

这些工具在 OpenAI 的请求内部运行；你的应用程序无需执行任何操作。

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5-mini")
	.hostedTools(
			new HostedTool.WebSearch("high", List.of("spring.io")),
			HostedTool.FileSearch.of("vs_abc123"),
			HostedTool.CodeInterpreter.of(),
			HostedTool.Mcp.of("my-server", "https://mcp.example.com"),
			HostedTool.ImageGeneration.of())
	.build();
```

`HostedTool.Raw` 是在 Spring AI 尚未为其定义类型之前使用 OpenAI 发布的工具的备用方案：

```java
new HostedTool.Raw(Map.of("type", "local_shell"))
```

来自 Web 和文件搜索的引用会放入生成元数据的 `annotations` 键下。
生成的图像会作为 assistant 消息上的 `Media` 返回，并带有该条目报告的 `output_format` 标签。

由于 MCP 审批往返未实现，因此 `HostedTool.Mcp` 在构造时会拒绝 `requireApproval = "always"`：因为 `mcp_approval_request` 会在工具未运行的情况下结束该轮次。请使用 `never`。

## 推理 {#_reasoning}

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5-mini")
	.reasoningEffort("medium")
	.reasoningSummary("auto")
	.build();

ChatResponse response = chatModel.call(new Prompt("...", options));
String summary = response.getResult().getMetadata().get(OpenAiResponsesMetadata.REASONING_CONTENT);
```

OpenAI 绝不会返回原始推理文本——仅返回摘要和加密 Blob。
推理 token 计数可通过原生用量对象 `response.getMetadata().getUsage().getNativeUsage()` 获取。

Spring AI 始终会在请求中添加 `include: ["reasoning.encrypted_content"]`。
这是此模型上仅有的两个框架级默认设置之一，其存在是为了保证正确性：如果没有返回 Blob，回放推理轮次将彻底无法工作，而不仅仅是降级。
另一个则是前面提到的非 strict 工具模式。

## 结构化输出 {#_structured_output}

`ChatClient.entity()` 的工作方式保持不变。
在底层，`response_format` 会转换为 `text.format`。

```java
ActorFilms films = ChatClient.create(chatModel)
	.prompt("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class);
```

## 多模态输入 {#_multimodal_input}

支持图像（通过 URL 或字节）和 PDF。

```java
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

该端点不支持音频输入和输出，并会通过明确的消息予以拒绝；如需使用音频，请使用 `OpenAiChatModel`。

## 类型化访问轮次记录 {#_typed_access_to_the_turn_transcript}

如果你需要获取轮次记录而非扁平化的消息，可以读取各个片段：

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

`getReasoning()`、`getToolCalls()`、`getMedia()` 和 `getText()` 是对同一列表的视图，因此熟悉的访问器依然可用。
不存在特定于 OpenAI 的 `AssistantMessage` 子类：各片段都是与提供商无关的，这使得在流式聚合或聊天记忆往返之后，回放仍能继续正常工作。

## 元数据参考 {#metadata-reference}

Assistant 消息不携带元数据。
某一轮中除消息片段之外所报告的所有内容，描述的都是单次响应而非该消息本身，因此存放在生成元数据和响应元数据中；某些聊天记忆仓库会持久化消息元数据，而另一些则会丢弃，这使得消息元数据不适合存放任何重要内容。
这与 `OpenAiChatModel` 不同，后者在消息上公开了 `id`、`role`、`finishReason`、`refusal`、`annotations` 以及 `reasoningContent`。
下方的键在适用的地方保留了这些名称，因此替换 bean 只会改变你读取它们的位置。

在生成元数据上，通过 `response.getResult().getMetadata()` 读取：

| 键 | 含义 |
| --- | --- |
| `getFinishReason()` | 通过类型化访问器而非键获取 `STOP`、`TOOL_CALLS`、`LENGTH` 或 `CONTENT_FILTER` |
| `openai.responses.status` | `completed`、`incomplete`、`failed` 等 |
| `openai.responses.incomplete_reason` | `max_output_tokens` 或 `content_filter` |
| `openai.responses.hosted_tool_calls` | 服务器端执行的工具调用，作为 `{type, id, status}` 条目 |
| `refusal` | 模型的拒绝文本，或空字符串 |
| `annotations` | 附加到生成文本的引用 |
| `reasoningContent` | 推理摘要，每个推理条目一行 |

`reasoningContent` 是一个扁平化视图，发布在 `OpenAiChatModel` 和 DeepSeek 所使用的键下。
权威形式是 `ReasoningPart` 列表，它保持各个推理条目彼此独立、位于其所佐证的工具调用之间，并携带回放所需的加密内容。

`openai.responses.hosted_tool_calls` 总结了单个请求内部的活动，因此在下一轮中无需回放；每个条目的权威副本是其映射到的 `UnknownPart`，其中逐字保存了该条目。

`annotations` 键仅在名称上与 `OpenAiChatModel` 保持一致。
此模型发布 `List<Map<String, Object>>`；而 `OpenAiChatModel` 发布 OpenAI SDK 自身的注解对象。
当在两个 bean 之间切换时，对条目进行类型转换的代码需要进行相应调整。

在响应元数据上，通过 `response.getMetadata()` 读取：

| 键 | 含义 |
| --- | --- |
| `getId()` | 通过类型化访问器获取响应的 `resp_…` ID |
| `openai.responses.created_at` | 响应创建时间，以自纪元 (epoch) 以来的秒数为单位 |
| `openai.responses.status` | `completed`、`incomplete`、`failed` 等 |
| `openai.responses.incomplete_reason` | `max_output_tokens` 或 `content_filter` |

请注意，在流式聚合期间，`response.getMetadata()` 是从一组固定字段重建的，因此 `openai.responses.*` 键存在于每个流式数据块上，但不会出现在聚合后的响应上。
`getId()`、`getModel()` 和 `getUsage()` 在聚合后仍得以保留。

完成原因：
`STOP`、`TOOL_CALLS`、`LENGTH`（因达到 `max_output_tokens` 而未完成）以及 `CONTENT_FILTER`。
状态为 `failed` 的响应会抛出 `OpenAiResponsesException`，而不是返回空答案。

## 限制 {#_limitations}

| 领域 | 行为 |
| --- | --- |
| `n`、停止序列、频率与在线惩罚、`seed`、`logit_bias`、`topK` | 没有对应的 Responses 等价项。每个选项只警告一次并予以忽略。 |
| 音频输入与输出 | 该端点不支持。通过明确的消息予以拒绝。 |
| 服务器端对话状态 | 未实现；参见[无状态性](#statelessness)。 |
| `store` | 始终以 `false` 发送且不可配置，因为存储的响应不会返回可供回放的推理内容。参见[无状态性](#statelessness)。 |
| 后台执行、上下文压缩、MCP 审批、WebSocket 模式 | 未实现。 |
| 带有存储支持的聊天记忆的推理连贯性 | 丢失，因为目前还没有任何仓库能持久化消息片段。使用 `InMemoryChatMemoryRepository` 以及在工具循环内均可保留。参见[无损回放](#lossless-replay)。 |
| 兼容 OpenAI 的后端 (vLLM, Ollama, LiteLLM, 网关) | 通常实现了 `/v1/chat/completions` 但未实现 `/v1/responses`。出于该原因，Chat Completions 仍是默认设置。 |
| GitHub Models | GitHub Models 不支持 Responses API。 |

## 从 Chat Completions 迁移 {#_migrating_from_chat_completions}

1. 设置 `spring.ai.openai.chat.api=responses`。
2. 将选项属性从 `spring.ai.openai.chat.**` 移至 `spring.ai.openai.responses.**`。大多数名称保持不变；`max-tokens` 变为 `max-output-tokens`，从你的角度来看 `response-format`/`verbosity` 保持不变。
3. 移除所有 `n`、停止序列、惩罚、`seed` 或 `logit_bias` 设置——它们在此处会被忽略。
4. 将对 assistant 消息元数据中 `id`、`role`、`finishReason`、`refusal`、`annotations` 或 `reasoningContent` 的所有读取操作移至 `response.getResult().getMetadata()`。该模型不会在消息上发布任何内容；参见[元数据参考](#metadata-reference)。
5. 如果你依赖跨轮次的推理连贯性，请根据[无损回放](#lossless-replay)中的表格检查你的聊天记忆仓库。目前只有 `InMemoryChatMemoryRepository` 能保留它。
6. 移除所有 `store` 设置。此端点始终发送 `store=false`；如果你以前依赖 OpenAI 保留 Chat Completions 的输出，这在这里将不再发生。
7. 将所有请求时的 `OpenAiChatOptions` 替换为 `OpenAiResponsesChatOptions`。`OpenAiChatOptions` 构建器合并到此模型中的方式与任何其他提供商的选项相同：`model`、`temperature`、`top-p`、`max-tokens` 和工具会延续，但 OpenAI 特定的设置（如 `reasoningEffort`、`responseFormat` 和 `toolChoice`）则不会。
8. `ChatClient` 代码、advisor、`.tools()` 和 `.entity()` 无需更改。