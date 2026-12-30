# 升级至 2.1

## 升级至 2.1.1 {#upgrading-to-2-1-1}

### Google GenAI Java SDK 2.x {#_google_genai_java_sdk_2_x}

Google GenAI 模块现已从 1.x 升级至使用 2.x 版本的 [Google GenAI Java SDK](https://github.com/googleapis/java-genai)。
它们需要该 SDK 的 2.7.0 或更高版本。

#### 影响 {#_impact}

- SDK 现在将 Gemini Developer API 客户端（使用 API 密钥进行身份验证的客户端）的请求发送到 API 的 `v1` 版本，而不是 `v1beta`。
  `v1` 版本是稳定版，提供的功能较少。
  在撰写本文时，它拒绝函数调用和 JSON 输出，并且上下文缓存、预览模型和 `-latest` 模型别名仅由 `v1beta` 提供支持。
- Spring AI 为 Gemini Developer API 构建的客户端将继续使用 `v1beta`：自动配置的聊天客户端，以及 embedding、图像、文本转语音和转录连接详情的客户端。
  对于它们没有任何改变，对于 Vertex AI 也没有任何改变，Vertex AI 保留其自己的版本。
  如果设置了 SDK 的 `GOOGLE_GENAI_API_VERSION` 环境变量，这些客户端将改用该变量指定的版本。
  SDK 会将该变量应用于每个客户端（包括 Vertex AI 的客户端），并原样使用它指定的版本。
  建议使用值 `beta`，它会为 Gemini Developer API 选择 `v1beta`，为 Vertex AI 选择 `v1beta1`。
- 您自己构建的 `Client` 将获得 `v1` 默认值。
  如果不进行下述更改，带有工具的聊天调用将失败并显示 `Function calling is not enabled for api version v1`，对预览模型的调用将失败并显示 `404`。

#### 迁移 {#_migration}

在为您为 Gemini Developer API 构建的客户端上设置 API 版本：

```java
// 修改前
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

// 修改后
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .httpOptions(HttpOptions.builder().apiVersion("v1beta").build())
    .build();
```

SDK 的 `GOOGLE_GENAI_API_VERSION=beta` 环境变量对这些客户端具有相同的效果。

### Markdown 文档读取器 {#_markdown_document_reader}

#### 变更：`String` 构造函数读取单个资源 {#_changed_the_string_constructors_read_a_single_resource}

`MarkdownDocumentReader` 的 `String` 构造函数现在与其他文档读取器一样，使用 `DefaultResourceLoader` 解析其位置，而不是 `PathMatchingResourcePatternResolver`。

##### 影响 {#_impact_2}

- 不带模式的位置（例如 `classpath:docs/guide.md`）会像以前一样被读取。
- 位置模式（例如 `classpath:docs/**.md` 或以 `classpath**:` 开头的位置）将被拒绝并抛出 `IllegalArgumentException`。

##### 迁移 {#_migration_2}

若要读取与模式匹配的所有资源，请使用 `ResourcePatternResolver` 解析它们，并将它们传递给接受 `List<Resource>` 的构造函数：

```java
// 修改前
MarkdownDocumentReader reader = new MarkdownDocumentReader("classpath:docs/*.md", config);

// 修改后
Resource[] resources = new PathMatchingResourcePatternResolver().getResources("classpath:docs/*.md");
MarkdownDocumentReader reader = new MarkdownDocumentReader(List.of(resources), config);
```

### Redis 向量存储 `searchByText` 筛选器值转义 {#_redis_vector_store_searchbytext_filter_values_escaped}

当传递给 `RedisVectorStore.searchByText` 的筛选表达式形式为 `field == 'value'` 时，该值在放入 RediSearch TAG 子句之前现在会被转义，以便始终按字面值进行匹配。

#### 影响 {#_impact_3}

此前，包含 `-`、`.`、`@` 或 `:` 等字符的值会导致 RediSearch 语法错误，除非进行手动转义。
手动转义的值现在会被二次转义，并不再匹配任何文档。
例如，`tenant == 'tenant\-a'` 现在匹配字面标签值 `tenant\-a`，而不是 `tenant-a`。

值中的 RediSearch 查询语法（例如 `|` 或 `*`）也不再会被解析。

#### 迁移 {#_migration_3}

从 `field == 'value'` 筛选表达式的值中移除任何手动转义：

```java
// 修改前
vectorStore.searchByText("query", "content", 10, "tenant == 'tenant\\-a'");

// 修改后
vectorStore.searchByText("query", "content", 10, "tenant == 'tenant-a'");
```

若要使用 RediSearch 查询语法，请改用不带 `==` 简写形式的原始查询子句，例如 `@tenant:{tenant\-a | tenant\-b}`。
原始查询子句将原样附加到查询中，并且绝不能包含不可信的输入。

## 升级至 2.1.0 {#upgrading-to-2-1-0}

### Spring Boot 4.2 {#_spring_boot_4_2}

Spring AI 2.1 基于 Spring Boot 4.2 构建，而 Spring AI 2.0 基于 Spring Boot 4.1。
请将您的应用程序与 Spring AI 2.1 一同升级至 Spring Boot 4.2。

### 2.1 中的新特性 {#_new_in_2_1}

这些功能是新增的，无需迁移：

- `VectorStore.upsert(…)` 将文档与您自己计算的 embedding 一起写入，并替换具有相同 ID 的文档。
  参见[写入用户提供的 Embeddings](../rag/vector-store/index.md#writing-precomputed-embeddings)。
- `VectorStoreRetriever.similaritySearch(float[], SearchRequest)` 使用您自己计算的查询 embedding 进行搜索，无需使用存储的 embedding 模型。
  参见[使用用户提供的查询 Embedding 进行搜索](../rag/vector-store/index.md#searching-with-precomputed-embeddings)。
- 会话内存将对话（包括工具调用）保留为事件日志，并在其增长时进行压缩。
  它取代了已弃用的 `ChatMemory` API，参见[聊天内存](#_chat_memory)和[会话内存](../memory/session/index.md)。
- 工具调用确认会暂停工具调用循环，以便人工在工具调用运行前对其进行批准。
  参见[工具调用确认](../tools/confirmation.md)。
- `OpenAiResponsesChatModel` 支持 OpenAI Responses API，与 `OpenAiChatModel` 的 Chat Completions API 并列。
  参见 [OpenAI Responses API](../integrations/models/openai/responses.md)。
- `DecisionModel` 是一个新的模型 API，将在下一节中介绍。

### 决策模型 {#_decision_models}

#### 新增：`DecisionModel` API {#_new_decisionmodel_api}

位于 `org.springframework.ai.decision` 中的全新 `DecisionModel` API 可从一组已知的结果（如“是”或“否”、多个类别之一或等级量度上的某一级别）中进行选择，并报告每个结果的可能性。
它遵循其他模型 API 的形式：传入 `DecisionPrompt`，输出 `DecisionResponse`，并由 `DecisionOptions` 调优调用。
提供了三种实现：

- `OpenAiDecisionModel`，由 OpenAI Decisions API 支持，并通过 OpenAI starter 在 `spring.ai.openai.decision` 下自动配置。
  参见 [OpenAI 决策模型](../integrations/models/openai/decision.md)；
- `OllamaDecisionModel`，通过 `spring-ai-systemone` 的 `SystemOneClient` 由 Ollama `/v1/systemone` 端点支持，并通过 Ollama starter 在 `spring.ai.ollama.decision` 下自动配置，默认模型为 `d1-omni:600m`，并使用 `spring.ai.ollama.init.decision` 在启动时拉取决策模型。
  参见 [Ollama 决策模型](../integrations/models/ollama/decision.md)；
- `SystemOneDecisionModel`，专为 `/v1/systemone` 端点设计，其协议的 `SystemOneClient` 位于 `spring-ai-systemone` 模块中，可与 TypeSafe、Laya、llmman、Ollama 和其他兼容的推理服务一起使用，通过 `spring-ai-starter-model-systemone` starter 在 `spring.ai.systemone` 下自动配置。
  参见 [System One 决策模型](../integrations/models/systemone.md)。

决策模型使用 `decision` 操作名称进行观测，新的 `spring-ai-autoconfigure-model-decision-observation` 模块添加了 Token 使用量指标。
参见[决策模型](../models/decision.md)。

### 消息部分 {#_message_parts}

#### 新增：`AssistantMessage` 和 `UserMessage` 上的有序 `MessagePart` 内容 {#_new_ordered_messagepart_content_on_assistantmessage_and_usermessage}

`AssistantMessage` 和 `UserMessage` 现在将其内容保存为 `MessagePart` 条目（`TextPart`、`ReasoningPart`、`ToolCallPart`、`ToolResultPart`、`MediaPart`、`UnknownPart`）的有序列表，可通过 `getParts()` 获取。
`getText()`、`getMedia()`、`getToolCalls()` 和新的 `getReasoning()` 是这些部分的视图。
参见[消息部分](../models/chat.md#message-parts)。

##### 影响 {#_impact_4}

构造函数和现有的 builder 方法继续有效，并按文本、工具调用、媒体的顺序生成各个部分，因此无需修改代码。

- `getMedia()` 和 `getToolCalls()` 返回不可修改的列表；请通过 builder 添加媒体和工具调用，而不是修改返回的列表。
- 两种消息类型的 `equals()` 和 `hashCode()` 都会比较各个部分，因此媒体现在参与相等性比较；`Media` 获得了基于 ID、MIME 类型和数据的值相等性（名称被排除，因为它默认是一个随机值）。
- 包含部分内容但没有文本部分的消息具有空文本；仅当消息不包含任何部分时，`getText()` 才为 `null`。
- 在同样包含部分的 builder 上（例如由 `mutate()` 返回的 builder），旧版 setter 方法会就地替换其类型的部分，而不是追加它们：`content(…)` 替换文本部分，`toolCalls(…)` 替换工具调用部分，`media(…)` 替换媒体部分，而在 `ToolResponseMessage` 上，`responses(…)` 替换工具结果部分。
  若要保留现有文本部分并在末尾追加新部分，请改用 `part(TextPart.of(…))`。

##### 弃用声明 {#_deprecated}

以下内容在一个版本中仍会写入或接受，之后将被移除。

- `AbstractMessage` 所有子类的受保护 `textContent` 字段仍保留，但应通过 `getText()` 访问。
- `AssistantMessage` 和 `UserMessage` 的受保护 `media` 字段，为读取它的子类而保留。
- `ToolResponseMessage` 的受保护 `responses` 字段，为读取它的子类而保留。

#### 新增：部分（Parts）的流式契约 {#_new_streaming_contract_for_parts}

流式块携带带索引的部分分块（`StreamingParts`）和响应 ID，`MessageAggregator` 据此重建完整的部分。
仅读取 `getText()` 的原始 `ChatModel.stream()` 订阅者将完全像以前一样看到文本增量。
推理增量现在将其文本携带在 `ReasoningPart` 中。

##### 影响 {#_impact_5}

流式块的文本永远不会为 `null`，因此 `map(AssistantMessage::getText).collect(Collectors.joining())` 继续有效。
API 流式传输工具调用实参的聊天模型（Anthropic、OpenAI Chat Completions 和 Responses、Bedrock Converse、DeepSeek）在完整调用像以前一样一次性到达之前，会将每个实参增量作为包含分块 `ToolCallPart` 的块发出。
分块的 `ToolCallPart` 并不是完整的工具调用：`getToolCalls()` 和 `hasToolCalls()` 会跳过它，因此不会对其执行任何操作，且 `MessageAggregator` 也会跳过它，因此聊天内存绝不会持久化它。
`ChatClient` 会透传这些块，以便 UI 可以显示正在进行的调用；`.stream().content()` 不受影响，因为它们不携带文本。
参见[流式传输工具调用实参](../tools/loop.md#streaming-tool-call-arguments)。

在 2.1.0-M1 和 2.1.0-RC1 中，`MessageAggregator` 将分块 `ToolCallPart` 的实参附加到其调用中。
现在它会跳过它们，因此仅将工具调用作为分块 `ToolCallPart` 流式传输的自定义聊天模型聚合出的消息将不包含该工具调用。
此类聊天模型还必须像内置聊天模型一样，在其增量相同的索引处发出完整的 `ToolCallPart`。

### Anthropic {#_anthropic}

#### 变更：Anthropic Java SDK 3.x {#_changed_anthropic_java_sdk_3_x}

Anthropic 模块现在使用 Java SDK `3.8.0` 和 API 版本 `2026-10-21`。
请从模型默认值和请求选项中移除 `temperature`、`topP` 和 `topK`，包括显式默认值。
移除 `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p` 和 `spring.ai.anthropic.chat.top-k`，包括其旧版的 `.options` 别名。
保留的 Java 方法和 Boot 属性自 `2.1.0` 起弃用；旧版别名自 `2.0.0` 起仍然废弃。
模型默认值和请求选项中的采样值将被丢弃，并记录一条 `WARN` 消息。

API 密钥现在使用 `Authorization: Bearer` 代替 `X-Api-Key`。
请更新依赖于先前请求头的代理、拦截器和请求头允许列表。
详情请参阅 [Anthropic Java SDK 3.x 迁移](./anthropic-sdk.md#anthropic-sdk-3)。

#### 变更：Thinking 作为单个 Generation 的 `ReasoningPart` 返回 {#_changed_thinking_is_returned_as_reasoningparts_of_a_single_generation}

`AnthropicChatModel` 按块顺序将响应的每个内容块映射到一个 `MessagePart`：thinking 和遮蔽思考（redacted thinking）成为 `ReasoningPart`，其负载携带签名或遮蔽的块数据；Spring AI 尚未建模的块（服务器工具使用、服务器工具结果、容器上传）成为 `UnknownPart` 而不是被丢弃。
助手消息按部分顺序重放给 Anthropic，因此带签名的 thinking 块保留在其证明合理的工具调用之前，服务器工具块作为其到达时的 JSON 发回；由其他提供商生成的推理和 `UnknownPart` 不会被重放。
参见[响应结构](../integrations/models/anthropic/chat.md#_response_structure)。

##### 影响 {#_impact_6}

- 非流式响应具有单个 `Generation`；独立的 thinking 和 redacted thinking 生成已不复存在。
  从 `getResult().getOutput().getReasoning()` 中读取推理。
- 包私有的 `AnthropicChatModel.AnthropicAssistantMessage` 已被移除，连同 `anthropicThinkingContents` 元数据条目一起。
  从由早期版本写入的聊天内存中恢复的消息在重放时会丢失其 thinking 块。
- 非流式响应上不再设置 `signature` 和 `data` 元数据键。
- 遮蔽思考的 `ReasoningPart` 没有文本；其负载类型为 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING`。

##### 弃用声明 {#_deprecated_2}

流式块在这一版本中仍携带 `thinking`（`AnthropicChatModel.THINKING_METADATA_KEY`）、`thinkingText`（`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`）、`signature` 和 `data` 元数据键；请改读块的各个部分。

### Google GenAI {#_google_genai}

#### 变更：每个候选响应一个 `Generation`，具有有序的消息部分 {#_changed_one_generation_per_candidate_with_ordered_message_parts}

`GoogleGenAiChatModel` 现在为每个响应候选返回一个 `Generation`，其消息按顺序保存 Gemini 部分：思考作为 `ReasoningPart`，文本作为 `TextPart`，函数调用作为 `ToolCallPart`，内联数据作为 `MediaPart`，服务端工具调用和响应、可执行代码、代码执行结果和文件数据作为 `UnknownPart`。
每个思考签名都是携带它的部分的 `OpaquePayload`，并在该同一部分上重放。
参见[消息部分](../integrations/models/google-genai/chat.md#message-parts)。

##### 影响 {#_impact_7}

- 启用 `includeThoughts` 时，思考不再是标记有 `isThought` 元数据键的独立生成，且函数调用候选响应也不再拆分为思考、工具调用和回答三个生成。
  `getResult()` 是整个候选响应，因此 `ChatClient…content()` 返回回答而不是第一个思考。
  使用 `AssistantMessage.getReasoning()` 读取思考。
- 在同一候选响应中位于函数调用之前的文本是消息文本的一部分。
- 在重放消息时，服务端工具部分、可执行代码和代码执行结果将被发回给 Gemini，而不是被丢弃。
- 流式块携带响应 ID 和带索引的分块部分，如上述流式契约中所述。

##### 迁移 {#_migration_4}

替换遍历 `getResults()` 并根据 `isThought` 元数据键进行筛选的代码：

```java
// 修改前
List<String> thoughts = response.getResults().stream()
    .filter(g -> Boolean.TRUE.equals(g.getOutput().getMetadata().get("isThought")))
    .map(g -> g.getOutput().getText())
    .toList();

// 修改后
List<String> thoughts = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .toList();
```

##### 移除声明 {#_removed}

- 在 2.0.x 系列中添加的 `GoogleGenAiChatModel.THOUGHT_METADATA_KEY` 及其指定的 `isThought` 元数据键已被移除。
  仍带有该键的助手消息（例如从 2.0.x 写入的聊天内存中恢复的消息）不再作为思考重放给 Gemini：其文本将作为纯文本发送，Gemini 会接受这种形式。

##### 弃用声明 {#_deprecated_3}

- `thoughtSignatures` 消息元数据列表仍然会写入，并用于重放各部分不携带签名的消息的签名，但各部分的负载才是真实来源。

### OpenAI Chat Completions {#_openai_chat_completions}

#### 变更：`OpenAiChatModel` 基于消息部分构建其消息 {#_changed_openaichatmodel_builds_its_messages_from_message_parts}

`OpenAiChatModel` 将 Chat Completions 响应的每个 choice 映射到有序的消息部分：兼容 OpenAI 的服务器的 `reasoning_content`（或 `reasoning`）字段转换为 `ReasoningPart`，content 转换为 `TextPart`，每个函数工具调用转换为 `ToolCallPart`，音频输出转换为 `MediaPart`。
服务器在工具调用上返回的额外字段（例如 `extra_content` 中的 Gemini 思考签名）是该 `ToolCallPart` 的 `OpaquePayload`（提供商为 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`，种类为 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`）。
助手消息从其各部分进行重放，用户消息的各部分按其顺序发送，因此文本和媒体可以交错出现。
参见[消息部分](../integrations/models/openai/chat.md#message-parts)。

##### 影响 {#_impact_8}

- 仅包含工具调用的 choice 不再持有空的 `TextPart`；`getText()` 仍返回空字符串。
- 不带负载的推理部分作为 `reasoning_content` 重放，包括由其他聊天模型生成的推理部分，例如 `OpenAiResponsesChatModel` 为不带加密内容的推理项返回的推理文本（例如来自 Responses 兼容服务器后面的 `gpt-oss`）。
  由其他提供商签名的推理不会被重放，包含此类签名的消息中的任何推理也不会被重放。
  对于拒绝 `reasoning_content` 的服务器，请将 `replayReasoningContent` 设置为 `false`。
- 流式块携带带索引的分块推理和文本部分，如上述流式契约中所述。
- 服务器在一轮交互的工具调用增量旁边或之后流式传输的文本不再被截断至其第一个片段。

##### 弃用声明 {#_deprecated_4}

以下消息元数据键在一个版本中仍然会写入，并在重放时如果各部分不携带该值时被读取；请改读各个部分。

- `reasoningContent`：使用 `AssistantMessage.getReasoning()`。
  在流式块上，它保存到目前为止累积的推理，而不是增量。
- `openai.tool_calls.additional_properties`：使用 `ToolCallPart` 的负载。

#### 变更：保留 API 未定义的 Finish Reason {#_changed_a_finish_reason_that_the_api_does_not_define_is_kept}

OpenAI 兼容的提供商可能会发送 OpenAI API 未定义的 finish reason，例如 `eos`。
`OpenAiChatModel` 过去会为此报告 `null`。
`ChatGenerationMetadata.getFinishReason()` 现在原样返回发送的值。
API 定义的 finish reason 像以前一样通过其名称报告，例如 `STOP`。

### DeepSeek {#_deepseek}

#### 变更：`DeepSeekChatModel` 基于消息部分构建其消息 {#_changed_deepseekchatmodel_builds_its_messages_from_message_parts}

`DeepSeekChatModel` 将每个 choice 映射到有序的消息部分：`reasoning_content` 转换为 `ReasoningPart`，content 转换为 `TextPart`，每个工具调用转换为 `ToolCallPart`。
助手消息从其各部分重放，聊天前缀补全标志为新的 `DeepSeekChatModel.PREFIX_METADATA_KEY`（`deepseek.prefix`）元数据条目，因此普通的 `AssistantMessage` 可以同时携带两者。
参见[消息部分](../integrations/models/deepseek.md#message-parts)。

##### 影响 {#_impact_9}

- 仅包含工具调用的 choice 不再持有空的 `TextPart`；`getText()` 返回空字符串。
- 不带任何内容的 choice 具有空文本而不是 `null`。
- 流式响应现在保留推理：聚合后的消息持有 `ReasoningPart`，并且它作为 `reasoning_content` 重放，DeepSeek 文档在思考模式下要求对携带工具的请求中的每个助手消息都这样做。
- 早期助手消息（包括流式传输的消息）的推理也会在没有工具的请求中作为 `reasoning_content` 发送，API 会忽略它。
- 在与工具调用相同的流式块中发送的推理（DeepSeek 通常在工具调用之前流式传输）不再被截断至其最后一个片段。
- 前缀标志仅在 prompt 的最后一条消息上生效。

##### 弃用声明 {#_deprecated_5}

`DeepSeekAssistantMessage` 已废弃并将被移除。
`DeepSeekChatModel` 仍然返回它，因此现有的类型转换继续有效，并且其访问器是普通 `AssistantMessage` 状态的视图：

- `getReasoningContent()` 连接各 `ReasoningPart` 的文本，builder 的 `reasoningContent(…)` 替换它们；请改用 `AssistantMessage.getReasoning()`。
  `setReasoningContent(…)` 无法更改不可变的部分：它会重写 `getReasoningContent()` 返回的内容以及重放的内容，并且 `copy()` 或 `mutate()` 会将该重写转换为新消息的推理部分。
- `getPrefix()`、`setPrefix(…)` 和 builder 的 `prefix(…)` 读写 `DeepSeekChatModel.PREFIX_METADATA_KEY` 元数据条目；请改为设置该条目。

##### 移除声明 {#_removed_2}

自 2.0.0 起弃用的 `DeepSeekAssistantMessage.prefixAssistantMessage(…)` 工厂方法已被移除。

##### 迁移 {#_migration_5}

```java
// 修改前
String reasoning = ((DeepSeekAssistantMessage) response.getResult().getOutput()).getReasoningContent();
Message prefix = DeepSeekAssistantMessage.builder().content("```python\n").prefix(true).build();

// 修改后
List<ReasoningPart> reasoning = response.getResult().getOutput().getReasoning();
Message prefix = AssistantMessage.builder()
	.content("```python\n")
	.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
	.build();
```

将前缀消息的推理内容作为 `ReasoningPart` 添加，例如使用 `AssistantMessage.builder().part(ReasoningPart.of(…))`。

#### 变更：`DeepSeekChatModel` 通过 `DeepSeekApi.chatCompletionStreamRaw` 进行流式传输 {#_changed_deepseekchatmodel_streams_through_deepseekapi_chatcompletionstreamraw}

`DeepSeekChatModel` 通过新的 `DeepSeekApi.chatCompletionStreamRaw` 进行流式传输，该方法按服务器发送的原样返回块，以便它可以流式传输工具调用实参增量。
`DeepSeekApi.chatCompletionStream` 仍会合并工具调用的块，不再被 `DeepSeekChatModel` 使用。

##### 影响 {#_impact_10}

重写 `chatCompletionStream` 的 `DeepSeekApi` 子类将不再被 `DeepSeekChatModel` 调用。
仅存根 `chatCompletionStream` 的测试 mock 将从 `chatCompletionStreamRaw` 返回 `null`，导致流式传输因 `NullPointerException` 而失败。

##### 迁移 {#_migration_6}

重写或存根 `chatCompletionStreamRaw` 而不是 `chatCompletionStream`。

### OpenAI 服务连接 {#_openai_service_connections}

#### 新增：`OpenAiConnectionDetails` {#_new_openaiconnectiondetails}

OpenAI 自动配置现在通过 Spring Boot `ConnectionDetails` bean（即 `OpenAiConnectionDetails`）来解析基 URL 和 API 密钥。
默认情况下，该 bean 由 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key` 属性提供支持，因此现有配置继续有效。
声明您自己的 `OpenAiConnectionDetails` bean 将取代这两个属性，而模型级别的重写（如 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key`）仍具有优先权。
这是将 OpenAI 模型指向运行在容器中的 OpenAI 兼容服务器的钩子，例如通过 Testcontainers 或 Docker Compose。
参见[连接详情](../integrations/models/openai/chat.md#_connection_details)。

### Bedrock Converse {#_bedrock_converse}

#### 变更：响应是由有序 `MessagePart` 组成的单个 Generation {#_changed_a_response_is_a_single_generation_of_ordered_messageparts}

`BedrockProxyChatModel` 按块顺序将响应的每个内容块映射到一个 `MessagePart`：文本转换为 `TextPart`，工具使用转换为 `ToolCallPart`，带签名或遮蔽的推理转换为 `ReasoningPart`，其负载携带签名或 Base64 编码的遮蔽内容。
助手消息按部分顺序重放给 Bedrock，并且 `UserMessage` 的各部分按其顺序发送，因此文本和媒体可以交错出现。
流式响应现在携带它们先前丢弃的推理，因此具有扩展思考的流式工具循环也会重放其推理。
参见[推理](../integrations/models/bedrock/converse.md#_reasoning)。

##### 影响 {#_impact_11}

- 非流式响应具有单个 `Generation`。
  具有多个文本块或同时具有文本和工具使用的响应过去会为每个文本块生成一个 generation，并为工具调用额外生成一个；从 `getResult().getOutput().getText()` 读取连接后的文本，从 `getResult().getOutput().getToolCalls()` 读取工具调用。
- 包私有的 `BedrockAssistantMessage` 和 `BedrockReasoningContent` 已被移除。
  从 `getResult().getOutput().getReasoning()` 中读取推理。
- 返回时不带签名的推理（例如由 OpenAI gpt-oss 模型返回的推理）仅在其 `ReasoningPart` 携带设置为 `bedrock` 的 `provider` 特性（`MessagePart.PROVIDER_ATTRIBUTE`）时才会重放，因此当对话历史记录在存储或重建时没有部分特性时它会丢失；由另一个提供商生成的无签名推理不会被重放。
- 流式文本增量现在将其文本携带在带索引的分块 `TextPart` 中；每个块上的 `getText()` 返回与以前相同的增量。
- 流现在为推理增量、推理签名和遮蔽推理发出额外的块。
  它们的 `getText()` 为空且不携带工具调用，因此统计块数量或将每个块都视为回答文本的代码会看到它们。

#### `BedrockChatOptions.requestParameters` 拓宽为 `Map<String, Object>` {#_bedrockchatoptions_requestparameters_widened_to_map}

`BedrockChatOptions.requestParameters`（及其 Spring Boot 镜像属性 `BedrockConverseProxyChatProperties.requestParameters`）已从 `Map<String, String>` 拓宽为 `Map<String, Object>`。
这允许将嵌套映射和列表作为值，这对于通过 Bedrock Converse 的 `additionalModelRequestFields` 传递的结构化提供商专用字段（例如 Anthropic 的 `output_config`）是必需的。

##### 影响 {#_impact_12}

对于持有分配给或读取自该 API 的显式类型 `Map<String, String>` 变量的调用方而言，这是源码级的破坏性变更。
内联映射字面量以及已经使用 `Map<String, Object>`（或 `var`）的调用方不受影响。

##### 迁移 {#_migration_7}

将任何显式类型的 `Map<String, String>` 变量更改为 `Map<String, Object>`：

```java
// 修改前
Map<String, String> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();

// 修改后
Map<String, Object> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();
```

现已支持嵌套值：

```java
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(Map.of("output_config", Map.of("effort", "low")))
    .build();
```

```yaml
spring:
  ai:
    bedrock:
      converse:
        chat:
          request-parameters:
            output_config:
              effort: low
            anthropic_version: bedrock-2023-05-31
```

::: info
映射键按字面绑定 — 请使用确切的提供商字段名称（例如 `output_config`，而不是 `output-config`）。
:::

### Mistral AI {#_mistral_ai}

#### 变更：`MistralAiChatModel` 基于消息部分构建其消息 {#_changed_mistralaichatmodel_builds_its_messages_from_message_parts}

`MistralAiChatModel` 按分块顺序将响应的每个内容分块映射到一个 `MessagePart`：thinking 转换为 `ReasoningPart`，文本转换为 `TextPart`，引用参考或图像分块转换为 `UnknownPart`；工具调用紧随其后作为 `ToolCallPart`。
携带 Mistral 推理或其他 Mistral 分块的助手消息按部分顺序作为内容分块进行重放，因此推理模型能够如 Mistral 建议的那样取回其思考过程。
带媒体的 `UserMessage` 的各部分按其顺序发送，因此文本和图像可以交错出现。
参见[推理内容](../integrations/models/mistral-ai/chat.md#_reasoning_content)。

##### 影响 {#_impact_13}

- `getText()` 连接响应的文本分块且不使用分隔符；此前它使用平台行分隔符连接它们，这会在引用周围拆分文本。
- 流式块现在始终在其 `ChatResponseMetadata` 中携带响应 ID 和模型；没有用量的块报告空用量。
- 推理仅在其 `ReasoningPart` 携带设置为 `mistral_ai` 的 `provider` 特性（`MessagePart.PROVIDER_ATTRIBUTE`）时才会重放，因此当对话历史记录在存储或重建时没有部分特性时它会丢失。
- 不带推理部分的助手消息（例如由早期版本构建的消息）会将其位于 `thinking_content` 元数据键下的思考作为 thinking 分块进行重放；早期版本从未发回思考。
- 带有媒体的 `UserMessage` 在没有文本时不再发送空文本分块。
- `MistralAiApi.ChatCompletionMessage.ThinkChunk` 增加了 `signature` 组件；使用记录模式对其进行析构的代码必须添加该组件。

##### 弃用声明 {#_deprecated_6}

- `MistralAiChatModel.THINKING_CONTENT_METADATA`：从 `getResult().getOutput().getReasoning()` 读取推理。
  该元数据条目仍然会写入，且仅在重放不带推理部分的助手消息时被读取。

### Ollama {#_ollama}

#### 变更：`OllamaChatModel` 基于消息部分构建其消息 {#_changed_ollamachatmodel_builds_its_messages_from_message_parts}

`OllamaChatModel` 将响应消息映射为有序的消息部分：thinking 转换为 `ReasoningPart`，内容转换为 `TextPart`，每个工具调用转换为 `ToolCallPart`，按此顺序排列。
带有推理部分的助手消息会连同其思考一起发回给 Ollama，以便思考模型可以看到其先前的推理，例如在工具调用循环的各轮次之间。
早期版本不会发回思考。
参见[思考模式（推理）](../integrations/models/ollama/chat.md#_thinking_mode_reasoning)。

##### 影响 {#_impact_14}

- 使用 `getResult().getOutput().getReasoning()` 读取思考。
- 空的思考或内容不会生成任何部分，因此包含工具调用的响应在它们前面不会有空的文本部分。
  不包含任何部分的消息（例如流的最后一个块）仍然具有空文本。
- 在流中，思考和内容增量是具有流索引的分块部分，`MessageAggregator` 将它们合并为完整的部分。
  Ollama 完整流式传输的工具调用是完整的部分。
- Ollama 只有一个 thinking 字段，因此多个推理部分会使用换行符连接后发回。
  带有负载的推理部分（例如由其他提供商签名或加密的推理）不会发送给 Ollama。

##### 弃用声明 {#_deprecated_7}

- 消息元数据和生成元数据中的 `thinking` 条目：从 `getResult().getOutput().getReasoning()` 读取推理。
  该条目仍然会写入，且仅在重放不带推理部分的助手消息（例如早期版本存储的消息）时被读取。

### 向量存储 {#_vector_stores}

#### 变更：向量大小来自存储，而非 Embedding 模型 {#_changed_the_vector_size_comes_from_the_store_not_from_the_embedding_model}

支持 `upsert` 和通过查询 embedding 搜索的向量存储在发送每个向量之前，会根据索引的宽度对其进行检查。
它们从配置的 `dimensions` 中获取该宽度，否则从现有的索引、表或集合中获取。
仅在由它们自己创建索引时，才会询问 embedding 模型。
`QdrantVectorStore` 和 `RedisVectorStore` 获得了 `dimensions` builder 选项以及 `spring.ai.vectorstore.qdrant.dimensions` 和 `spring.ai.vectorstore.redis.dimensions` 属性。
参见[写入用户提供的 Embeddings](../rag/vector-store/index.md#writing-precomputed-embeddings)。

##### 影响 {#_impact_15}

- 使用 `upsert` 写入现有索引或配置了 `dimensions` 的应用程序不会调用 embedding 模型来获取宽度。
- `PgVectorStore` 在启动时询问 embedding 模型之前会查找现有表，且不检查声明为普通 `vector` 的列。
- `ElasticsearchVectorStore` 在无法读取索引的映射时使用配置的 `dimensions`。
- 当无法读取宽度时，它保持未知并在下一次调用时再次读取，数据库会拒绝大小错误的向量。
  `RedisVectorStore` 则会拒绝写入，因为 Redis 存储大小错误的向量时不会报错，但也永远无法找到它。
- 当宽度未知时，观测会省略 dimension 标签。

#### 变更：空的 `upsert` 不执行任何操作 {#_changed_an_empty_upsert_does_nothing}

`upsert` 是 2.1 中的新功能。
在 2.1.0-M1 中，传入空列表的 `upsert` 会到达存储。
继承自 `AbstractObservationVectorStore` 的存储（如内置存储）现在遇到空列表时会立即返回，而无需调用数据库且不会产生观测。
这对于不支持 `upsert` 的存储同样有效：它仅在列表非空时才抛出 `UnsupportedOperationException`。

### ETL 流水线 {#_etl_pipeline}

#### 新增：`TokenTextSplitter` 中的选择性分块重叠（Chunk Overlap） {#_new_opt_in_chunk_overlap_in_tokentextsplitter}

`TokenTextSplitter.builder().withChunkOverlap(int)` 使每个分块以前一个分块的最后几个 Token 开始，以便分块边界附近的文本至少在一个分块中完整显示。
参见[分块重叠](../rag/etl/transformers.md#_chunk_overlap)。

##### 影响 {#_impact_16}

- 重叠默认值为 `0`，因此没有重叠的分块器生成与以前相同的分块。
- 重叠必须大于等于零且小于分块大小。
- 重写 `doSplit(String, int)` 的子类会替换整个算法，因此除非调用新的 `doSplit(String, int, int)`，否则重叠对其不适用。

### PgVector 存储 {#_pgvector_store}

#### `distance` 是 `PgVectorStore` 中的保留元数据键 {#_distance_is_a_reserved_metadata_key_in_pgvectorstore}

`PgVectorStore` 将计算得出的相似度距离以键 `distance` 写入每个返回文档的元数据中（通过 `DocumentMetadata.DISTANCE`）。
此前，如果存储的文档在其自身的元数据中已经包含 `distance` 键，该键将被计算出的值悄然覆盖。
这已被修复：存储的值现在得以保留，并在检测到冲突时记录警告。

##### 影响 {#_impact_17}

如果您的文档为领域专用数据（例如地理距离）存储了名为 `distance` 的字段，该值现在可以在相似度搜索中得以保留。
对于每个受影响的文档，将发出一则 `WARN` 级别的日志条目：

```text
Skipping computed similarity distance for document <id> because its metadata already contains a 'distance' key
```

无论是否写入了元数据键，计算出的相似度得分仍可通过 `Document.getScore()` 获得。

##### 迁移 {#_migration_8}

如果您依赖于从 `document.getMetadata().get("distance")` 读取计算出的相似度距离，请改为使用 `document.getScore()`，该方法始终会填充并返回 `1.0 - distance`（越高表示越相似）。
如果您的文档将 `distance` 用于领域专用数据，请考虑重命名该字段以避免冲突和警告。

### 聊天客户端 {#_chat_client}

#### 新增：Finish Reason 类别 {#_new_finish_reason_categories}

`ChatGenerationMetadata.getFinishReasonCategory()` 将提供商的 finish reason 映射到 `FinishReasonCategory`（`COMPLETED`、`TRUNCATED`、`TOOL_CALL`、`FILTERED`、`OTHER`、`UNSPECIFIED`），而 `ChatResponse.hasFinishReasonCategory(…)` 检查响应的所有 generation。
`getFinishReason()` 仍然返回提供商使用的名称。
Spring AI 的聊天模型对它们自己的 finish reason 进行分类。
自定义 `ChatModel` 可以通过 `ChatGenerationMetadata.builder().finishReasonCategory(…)` 执行相同的操作。
若不进行设置，则类别将从原始 finish reason 推导得出。
参见 [Finish Reason 类别](../chatclient/responses.md#finish-reason-categories)。

#### 变更：`entity(…)` 对其无法转换的被过滤响应抛出 `ContentFilteredException` {#_changed_entity_throws_a_contentfilteredexception_for_a_filtered_response_it_cannot_convert}

当 `entity(…)` 转换的 generation 以 `FILTERED` 类别结束（例如包含 `content_filter`、`refusal`、`guardrail_intervened` 或 `SAFETY`），且其文本为空或无法转换时，`entity(…)` 将抛出 `ContentFilteredException`。
在相同情况下，`responseEntity(…)` 返回带有 `null` 实体的响应。

##### 影响 {#_impact_18}

- 能够转换的被过滤响应会像以前一样返回。
- 此前，`entity(…)` 会因转换器的解析错误而失败，或者在响应没有文本时返回 `null`。
  针对被过滤响应捕获解析错误或处理 `null` 的代码现在会收到 `ContentFilteredException`。
  解析错误是其原因。
- 此前，`responseEntity(…)` 会因解析错误而失败。
  它现在返回一个 `null` 实体。
- `content()`、`chatResponse()` 和流式传输保持不变。

##### 迁移 {#_migration_9}

在需要处理被过滤响应的地方捕获 `ContentFilteredException`。
它携带 finish reason、提供商返回的文本以及响应。

#### 变更：`StructuredOutputValidationAdvisor` 不会重试被过滤的响应 {#_changed_structuredoutputvalidationadvisor_does_not_repeat_a_filtered_response}

当响应验证失败且以 `FILTERED` 类别结束时，advisor 将原样返回它，而不会再次向模型发出请求。
此前，它会携带验证错误重复请求最多 `maxRepeatAttempts` 次，而每次尝试都会以同样的方式被中止。

### 聊天内存 {#_chat_memory}

#### 弃用声明：弃用 `ChatMemory`，推荐使用会话内存 {#_deprecated_chatmemory_in_favor_of_session_memory}

`ChatMemory` API（`ChatMemory`、`MessageWindowChatMemory`、`ChatMemoryRepository`、`InMemoryChatMemoryRepository`）、`MessageChatMemoryAdvisor`、JDBC、Cassandra、Neo4j、MongoDB 和 Redis 聊天内存仓库及其自动配置均已被弃用，并将在 3.0.0 中移除。
[会话内存](../memory/session/index.md)取代了它们；[迁移至会话内存](./session-memory.md)提供了两者之间的映射关系。
针对 Cassandra、Neo4j、MongoDB 和 Redis 的会话存储，以及针对 HSQLDB、Oracle、SQL Server 和 SQLite 的会话方言，计划在 3.0.0 移除废弃模块之前推出。

##### 影响 {#_impact_19}

运行时没有任何改变：弃用的类型将继续工作直至 3.0.0。

- 对话键移动到 `MemoryAdvisor.CONVERSATION_ID`，其值与 `ChatMemory.CONVERSATION_ID` 相同，因此请求会同时到达聊天内存和会话 advisor。
- `getConversationId(context)` 从 `BaseChatMemoryAdvisor` 上移到 `MemoryAdvisor`；`BaseChatMemoryAdvisor` 继承了它，因此其实现无需更改。
- `VectorStoreChatMemoryAdvisor` 未被弃用。

### Advisors {#_advisors}

#### 变更：护栏拒绝已被标记 {#_changed_guardrail_refusals_are_marked}

`SafeGuardAdvisor` 的失败响应现在被标记为护栏的拒绝（refusal），带有 `GuardrailRefusal.FINISH_REASON` finish reason（`guardrailRefusal`）。
`GuardrailRefusal.isRefusal(chatResponse)` 可将此类回复与模型的回答区分开来，`GuardrailRefusal.generation(text)` 可在您自己的护栏 advisor 中构建一个。
参见 [Advisors](../advisors/index.md)。

##### 影响 {#_impact_20}

失败响应的文本以及 `content()`、`chatResponse()` 和 `stream()` 的结果与以前相同。

- `ChatClient.entity(…)` 抛出 `GuardrailRefusalException`（携带拒绝信息），而此前它会将失败响应传递给输出转换器。
  它是一个 `ContentFilteredException`。
  使用默认的 JSON 转换器时该转换会失败，因此异常的类型发生了改变。
  对于接受纯文本的转换器（例如 `ListOutputConverter`），调用此前会返回转换后的失败响应，而现在会抛出异常。
- `ChatClient.responseEntity(…)` 返回带有 `null` 实体的响应，代替转换结果。
- `StructuredOutputValidationAdvisor` 原样返回拒绝，而不对其进行验证或再次请求模型。
- `SemanticCacheAdvisor` 不缓存拒绝。
- 失败响应此前没有 finish reason。
  在流中，基于 `BaseAdvisor` 构建的 advisor 会在带有 finish reason 的响应上运行其 `after` 步骤，因此链中位于 `SafeGuardAdvisor` 前面的 advisor 现在会在拒绝上运行它，正如它们此前对普通调用所做的那样。

##### 迁移 {#_migration_10}

在链中存在 `SafeGuardAdvisor` 的 `entity(…)` 周围捕获 `GuardrailRefusalException`，并使用 `getRefusal()` 读取拒绝信息。
使用 `responseEntity(…)` 可在不抛出异常的情况下获取拒绝信息。

### 现代 MCP 服务器 {#_modern_mcp_server}

#### 变更：补全归属于其 Prompt 或模板 {#upgrading-modern-mcp-completions}

在 Spring AI 2.1.0-RC2 中，现代 MCP 服务器（`spring.ai.mcp.server.protocol=MODERN`）通过独立的 `List<SyncCompletionRegistration>` bean 和 `McpSyncCompletionRepository` 提供补全服务。
这两者现在都已移除：补全现在归属于其 prompt 或资源模板。
参见[补全](../mcp/server/modern.md#_completions)。

##### 迁移 {#_migration_11}

- 将以编程方式声明的补全移动到其 prompt 或模板上的 `withCompletionHandler`。
- `SyncResourceTemplateRegistration` 现在持有 SDK 的 `McpSyncResourceTemplate`。
  其 `of(…)` 工厂方法保持不变，但访问器为 `template()`，其 `definition()` 是 `resourceTemplate()` 先前返回的 `ResourceTemplate`，并且规范构造函数接受 SDK 模板。