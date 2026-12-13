---
title: "升级说明"
---

# 升级说明 {#_title}

## 升级至 2.1.0 {#upgrading-to-2-1-0}

### 决策模型 (Decision Models) {#_decision_models}

#### 新增：`DecisionModel` API {#_new_decisionmodel_api}

在 `org.springframework.ai.decision` 中新增了 `DecisionModel` API，用于在已知的输出结果集（如是或否、多个类别之一，或量表上的等级）中进行选择，并报告各个结果的可能性。
它遵循其他模型 API 的设计形态：传入 `DecisionPrompt`，输出 `DecisionResponse`，并由 `DecisionOptions` 调控调用参数。
提供了三种实现：

- `OpenAiDecisionModel`：由 OpenAI Decisions API 支持，并通过 OpenAI starter 在 `spring.ai.openai.decision` 下自动配置。
  参见 [OpenAI 决策模型](./api/decision/openai-decision.md)；
- `OllamaDecisionModel`：通过 `spring-ai-systemone` 的 `SystemOneClient` 由 Ollama `/v1/systemone` 端点支持，并通过 Ollama starter 在 `spring.ai.ollama.decision` 下自动配置，默认模型为 `d1-omni:600m`，并使用 `spring.ai.ollama.init.decision` 在启动时拉取决策模型。
  参见 [Ollama 决策模型](./api/decision/ollama-decision.md)；
- `SystemOneDecisionModel`：专为 `/v1/systemone` 端点设计，协议的 `SystemOneClient` 位于 `spring-ai-systemone` 模块中，可与 TypeSafe、Laya、llmman、Ollama 及其他兼容的推理服务配合使用，通过 `spring-ai-starter-model-systemone` starter 在 `spring.ai.systemone` 下自动配置。
  参见 [System One 决策模型](./api/decision/systemone-decision.md)。

决策模型使用 `decision` 操作名称进行观测，新增的 `spring-ai-autoconfigure-model-decision-observation` 模块添加了 Token 使用量指标。
参见[决策模型](./api/decision.md)。

### 消息片段 (Message Parts) {#_message_parts}

#### 新增：`AssistantMessage` 和 `UserMessage` 上有序的 `MessagePart` 内容 {#_new_ordered_messagepart_content_on_assistantmessage_and_usermessage}

`AssistantMessage` 和 `UserMessage` 现在将其内容保存为有序的 `MessagePart` 条目列表（`TextPart`、`ReasoningPart`、`ToolCallPart`、`ToolResultPart`、`MediaPart`、`UnknownPart`），可通过 `getParts()` 获取。
`getText()`、`getMedia()`、`getToolCalls()` 以及新增的 `getReasoning()` 都是这些片段的视图。
参见[消息片段](./api/chatmodel.md#message-parts)。

##### 影响 {#_impact}

构造函数和现有的构建器方法仍可正常工作，并按文本、工具调用、媒体的顺序生成片段，因此无需更改代码。

- `getMedia()` 和 `getToolCalls()` 返回不可修改的列表；请通过构建器添加媒体和工具调用，而不是直接修改返回的列表。
- 两种消息类型的 `equals()` 和 `hashCode()` 均会比较片段，因此媒体现在参与相等性判断；`Media` 获得了基于 id、MIME 类型和数据的基于值的相等性比较（排除了 name，因为其默认值为随机值）。
- 包含片段但没有文本片段的消息具有空文本；仅当消息不包含任何片段时，`getText()` 才为 `null`。
- 在同时包含片段的构建器上（例如通过 `mutate()` 返回的构建器），旧版 setter 会就地替换其类型的片段，而不是向其追加：`content(…)` 替换文本片段，`toolCalls(…)` 替换工具调用片段，`media(…)` 替换媒体片段，在 `ToolResponseMessage` 上 `responses(…)` 替换工具结果片段。
  若要保留现有的文本片段并在片段末尾追加新片段，请改用 `part(TextPart.of(…))`。

##### 已弃用 {#_deprecated}

以下内容在一个版本内仍可写入或接收，之后将被移除。

- `AbstractMessage` 的所有子类中的受保护字段 `textContent` 予以保留，但应通过 `getText()` 访问。
- `AssistantMessage` 和 `UserMessage` 的受保护字段 `media` 予以保留，供读取该字段的子类使用。
- `ToolResponseMessage` 的受保护字段 `responses` 予以保留，供读取该字段的子类使用。

#### 新增：针对片段的流式契约 {#_new_streaming_contract_for_parts}

流式数据块携带带索引的部分片段（`StreamingParts`）和响应 ID，`MessageAggregator` 据此重建完整的片段。
仅读取 `getText()` 的原生 `ChatModel.stream()` 订阅者将如先前一样看到文本增量。
思考增量现在将其文本携带在 `ReasoningPart` 中。

##### 影响 {#_impact_2}

流式数据块的文本永远不会为 `null`，因此 `map(AssistantMessage::getText).collect(Collectors.joining())` 仍可正常工作。
其 API 支持流式传输工具调用实参的聊天模型（Anthropic、OpenAI Chat Completions 和 Responses、Bedrock Converse、DeepSeek）会在完整的调用到达一次之前，将每个实参增量作为包含部分 `ToolCallPart` 的块发出，一如既往。
部分 `ToolCallPart` 不是工具调用：`getToolCalls()` 和 `hasToolCalls()` 会跳过它，因此不会在其上执行任何操作，`MessageAggregator` 也会跳过它，因此对话记忆永远不会持久化它。
`ChatClient` 会透传这些数据块，以便 UI 能够显示正在进行的调用；`.stream().content()` 不受影响，因为它们不携带文本。
参见[流式工具调用实参](./api/tools.md#streaming-tool-call-arguments)。

在 2.1.0-M1 和 2.1.0-RC1 中，`MessageAggregator` 将部分 `ToolCallPart` 的实参追加到了其调用中。
现在它会跳过这些实参，因此仅将工具调用作为部分 `ToolCallPart` 流式传输的自定义聊天模型聚合后会生成不包含该工具调用的消息。
此类聊天模型必须像内置聊天模型一样，在与其增量相同的索引处发出完整的 `ToolCallPart`。

### Anthropic {#_anthropic}

#### 变更：Anthropic Java SDK 3.x {#_changed_anthropic_java_sdk_3_x}

Anthropic 模块现在使用 Java SDK `3.4.0` 和 API 版本 `2026-10-21`。
请从模型默认值和请求选项中移除 `temperature`、`topP` 和 `topK`，包括显式默认值。
移除 `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p` 和 `spring.ai.anthropic.chat.top-k`，包括其旧版的 `.options` 别名。
保留的 Java 方法和 Boot 属性自 `2.1.0` 起弃用；旧版别名自 `2.0.0` 起保持弃用状态。
模型默认值和请求选项中的采样值将被丢弃，并记录一条 `WARN` 日志消息。

API 密钥现在使用 `Authorization: Bearer` 代替 `X-Api-Key`。
请更新依赖于先前请求头的代理、拦截器和请求头允许列表。
详见 [Anthropic Java SDK 3.x 迁移](./api/chat/anthropic-migration.md#anthropic-sdk-3)。

#### 变更：思考内容作为单个 Generation 的 `ReasoningPart` 返回 {#_changed_thinking_is_returned_as_reasoningparts_of_a_single_generation}

`AnthropicChatModel` 按照块的顺序将响应中的每个内容块映射到一个 `MessagePart`：思考内容和修订思考内容（redacted thinking）将成为一个 `ReasoningPart`，其有效负载包含签名或修订块数据，而 Spring AI 尚未建模的块（服务器工具使用、服务器工具结果、容器上传）将成为 `UnknownPart`，而不是被丢弃。
助手消息按片段顺序重放给 Anthropic，因此带签名的思考块保留在其辩护的工具调用前面，服务器工具块以其到达时的 JSON 格式返回；由其他提供商生成的思考和 `UnknownPart` 不会重放。
参见[响应结构](./api/chat/anthropic-chat.md#_response_structure)。

##### 影响 {#_impact_3}

- 非流式响应具有单个 `Generation`；独立的思考和修订思考 generation 已不复存在。
  请从 `getResult().getOutput().getReasoning()` 读取思考内容。
- 包私有的 `AnthropicChatModel.AnthropicAssistantMessage` 已被移除，连同 `anthropicThinkingContents` 元数据条目一起删除。
  从早期版本写入的对话记忆中恢复的消息在重放时会丢失其思考块。
- 非流式响应上不再设置 `signature` 和 `data` 元数据键。
- 修订思考的 `ReasoningPart` 没有文本；其负载类型为 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING`。

##### 已弃用 {#_deprecated_2}

流式数据块在一个版本内仍携带 `thinking`（`AnthropicChatModel.THINKING_METADATA_KEY`）、`thinkingText`（`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`）、`signature` 和 `data` 元数据键；请改为读取数据块的片段。

### Google GenAI {#_google_genai}

#### 变更：每个候选响应一个 `Generation`，且带有序的消息片段 {#_changed_one_generation_per_candidate_with_ordered_message_parts}

`GoogleGenAiChatModel` 现在为每个响应候选返回一个 `Generation`，其消息按顺序保存 Gemini 片段：思考作为 `ReasoningPart`，文本作为 `TextPart`，函数调用作为 `ToolCallPart`，内联数据作为 `MediaPart`，以及服务器端工具调用和响应、可执行代码、代码执行结果和文件数据作为 `UnknownPart`。
每个思考签名是携带它的片段的 `OpaquePayload`，并在该同一片段上重放。
参见[消息片段](./api/chat/google-genai-chat.md#message-parts)。

##### 影响 {#_impact_4}

- 启用 `includeThoughts` 后，思考不再是标记有 `isThought` 元数据键的独立 generation，函数调用候选也不会再拆分为思考、工具调用和回答 generation。
  `getResult()` 即为整个候选，因此 `ChatClient…content()` 返回的是回答而非第一个思考。
  请通过 `AssistantMessage.getReasoning()` 读取思考内容。
- 在同一候选中位于函数调用之前的文本属于消息文本的一部分。
- 服务器端工具片段、可执行代码和代码执行结果在重放消息时会发送回 Gemini，而不是被丢弃。
- 如上述流式契约所述，流式数据块携带响应 ID 和带索引的部分片段。

##### 迁移 {#_migration}

替换遍历 `getResults()` 并根据 `isThought` 元数据键进行筛选的代码：

```java
// 之前
List<String> thoughts = response.getResults().stream()
    .filter(g -> Boolean.TRUE.equals(g.getOutput().getMetadata().get("isThought")))
    .map(g -> g.getOutput().getText())
    .toList();

// 之后
List<String> thoughts = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .toList();
```

##### 已移除 {#_removed}

- 在 2.0.x 系列中添加的 `GoogleGenAiChatModel.THOUGHT_METADATA_KEY` 及其指定的 `isThought` 元数据键已移除。
  仍带有该键的助手消息（例如从 2.0.x 写入的对话记忆中恢复的消息）不再作为思考重放给 Gemini：其文本将作为纯文本发送，Gemini 支持接受该格式。

##### 已弃用 {#_deprecated_3}

- `thoughtSignatures` 消息元数据列表仍会写入，并用于重放那些片段中未携带签名的消息的签名，但片段有效负载才是唯一事实源。

### OpenAI Chat Completions {#_openai_chat_completions}

#### 变更：`OpenAiChatModel` 从消息片段构建其消息 {#_changed_openaichatmodel_builds_its_messages_from_message_parts}

`OpenAiChatModel` 将 Chat Completions 响应的每个 choice 映射为有序的消息片段：OpenAI 兼容服务器的 `reasoning_content`（或 `reasoning`）字段转换为 `ReasoningPart`，内容转换为 `TextPart`，每个函数工具调用转换为 `ToolCallPart`，音频输出转换为 `MediaPart`。
服务器在工具调用中返回的额外字段（例如 `extra_content` 中的 Gemini 思考签名）是该 `ToolCallPart` 的 `OpaquePayload`（提供商为 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`，类型为 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`）。
助手消息从其片段进行重放，用户消息片段按其顺序发送，因此文本和媒体可以交错排列。
参见[消息片段](./api/chat/openai-chat.md#message-parts)。

##### 影响 {#_impact_5}

- 仅包含工具调用的 choice 不再持有空的 `TextPart`；`getText()` 仍返回空字符串。
- 没有有效负载的思考片段将作为 `reasoning_content` 重放，包括由其他聊天模型生成的思考片段，例如 `OpenAiResponsesChatModel` 为不包含加密内容的思考条目返回的思考文本（例如来自 Responses 兼容服务器后端的 `gpt-oss`）。
  由其他提供商签名的思考不会被重放，包含此类签名的消息的任何思考也不会被重放。
  对于拒绝 `reasoning_content` 的服务器，请将 `replayReasoningContent` 设置为 `false`。
- 如上述流式契约所述，流式数据块携带带索引的部分思考和文本片段。
- 服务器在同一轮对话中与工具调用增量一起或之后流式传输的文本不再被截断为其第一个片段。

##### 已弃用 {#_deprecated_4}

以下消息元数据键在一个版本内仍会写入，并在片段未携带该值时于重放期间读取；请改为直接读取片段。

- `reasoningContent`：使用 `AssistantMessage.getReasoning()`。
  在流式数据块上，它保存迄今为止累积的思考内容，而不是增量。
- `openai.tool_calls.additional_properties`：使用 `ToolCallPart` 的有效负载。

#### 变更：保留 API 未定义的 Finish Reason {#_changed_a_finish_reason_that_the_api_does_not_define_is_kept}

OpenAI 兼容的提供商可能会发送 OpenAI API 未定义的 finish reason，例如 `eos`。
`OpenAiChatModel` 过去会为此报告 `null`。
`ChatGenerationMetadata.getFinishReason()` 现在将按原样返回所发送的值。
API 定义的 finish reason 仍会按其名称（例如 `STOP`）报告，一如既往。

### DeepSeek {#_deepseek}

#### 变更：`DeepSeekChatModel` 从消息片段构建其消息 {#_changed_deepseekchatmodel_builds_its_messages_from_message_parts}

`DeepSeekChatModel` 将每个 choice 映射为有序的消息片段：`reasoning_content` 转换为 `ReasoningPart`，内容转换为 `TextPart`，每个工具调用转换为 `ToolCallPart`。
助手消息从其片段重放，对话前缀补全标志是新增的 `DeepSeekChatModel.PREFIX_METADATA_KEY`（`deepseek.prefix`）元数据条目，因此普通的 `AssistantMessage` 可以同时携带两者。
参见[消息片段](./api/chat/deepseek-chat.md#message-parts)。

##### 影响 {#_impact_6}

- 仅包含工具调用的 choice 不再持有空的 `TextPart`；`getText()` 返回空字符串。
- 不包含任何内容的 choice 拥有空文本，而不是 `null` 文本。
- 流式响应现在会保留思考内容：聚合后的消息持有 `ReasoningPart`，并且它将作为 `reasoning_content` 重放，DeepSeek 文档在思考模式下要求针对携带工具的请求中的每个助手消息都必须包含该内容。
- 早期助手消息（包括流式消息）的思考内容也会在不带工具的请求中作为 `reasoning_content` 发送，在此类请求中 API 会忽略它。
- 与工具调用在同一流式数据块中发送的思考内容（DeepSeek 通常在工具调用之前流式传输）不再被截断为其最后一个片段。
- 前缀标志仅在提示词的最后一条消息上生效。

##### 已弃用 {#_deprecated_5}

`DeepSeekAssistantMessage` 已弃用并将被移除。
`DeepSeekChatModel` 仍然会返回它，因此现有的类型转换仍可正常工作，其访问器是普通 `AssistantMessage` 状态之上的视图：

- `getReasoningContent()` 拼接各 `ReasoningPart` 的文本，构建器的 `reasoningContent(…)` 会替换它们；请改用 `AssistantMessage.getReasoning()`。
  `setReasoningContent(…)` 无法更改不可变片段：它会覆盖 `getReasoningContent()` 返回的内容以及重放的内容，而 `copy()` 或 `mutate()` 会将此覆盖转变为新消息的思考片段。
- `getPrefix()`、`setPrefix(…)` 和构建器的 `prefix(…)` 读写 `DeepSeekChatModel.PREFIX_METADATA_KEY` 元数据条目；请改为设置该条目。

##### 已移除 {#_removed_2}

自 2.0.0 起弃用的 `DeepSeekAssistantMessage.prefixAssistantMessage(…)` 工厂方法已被移除。

##### 迁移 {#_migration_2}

```java
// 之前
String reasoning = ((DeepSeekAssistantMessage) response.getResult().getOutput()).getReasoningContent();
Message prefix = DeepSeekAssistantMessage.builder().content("```python\n").prefix(true).build();

// 之后
List<ReasoningPart> reasoning = response.getResult().getOutput().getReasoning();
Message prefix = AssistantMessage.builder()
	.content("```python\n")
	.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
	.build();
```

将前缀消息的思考内容作为 `ReasoningPart` 添加，例如使用 `AssistantMessage.builder().part(ReasoningPart.of(…))`。

#### 变更：`DeepSeekChatModel` 通过 `DeepSeekApi.chatCompletionStreamRaw` 进行流式传输 {#_changed_deepseekchatmodel_streams_through_deepseekapi_chatcompletionstreamraw}

`DeepSeekChatModel` 通过新增的 `DeepSeekApi.chatCompletionStreamRaw` 进行流式传输，该方法按服务器发送的原样返回数据块，以便能够流式传输工具调用实参增量。
`DeepSeekApi.chatCompletionStream` 仍会合并工具调用的数据块，`DeepSeekChatModel` 不再使用它。

##### 影响 {#_impact_7}

重写了 `chatCompletionStream` 的 `DeepSeekApi` 子类将不再被 `DeepSeekChatModel` 调用。
仅存根（stub）了 `chatCompletionStream` 的测试 mock 会从 `chatCompletionStreamRaw` 返回 `null`，随后流式处理将因 `NullPointerException` 失败。

##### 迁移 {#_migration_3}

请重写或存根 `chatCompletionStreamRaw`，而不是 `chatCompletionStream`。

### OpenAI 服务连接 (Service Connections) {#_openai_service_connections}

#### 新增：`OpenAiConnectionDetails` {#_new_openaiconnectiondetails}

OpenAI 自动配置现在通过 Spring Boot 的 `ConnectionDetails` Bean（即 `OpenAiConnectionDetails`）解析基础 URL 和 API 密钥。
默认情况下，该 Bean 由 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key` 属性提供支持，因此现有配置仍可正常工作。
声明您自己的 `OpenAiConnectionDetails` Bean 将覆盖这两个属性，而模型级别的覆盖（如 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key`）仍具有更高优先级。
这是将 OpenAI 模型指向容器中运行的 OpenAI 兼容服务器的扩展点，例如通过 Testcontainers 或 Docker Compose。
参见[连接详情](./api/chat/openai-chat.md#_connection_details)。

### Bedrock Converse {#_bedrock_converse}

#### 变更：响应为包含有序 `MessagePart` 的单个 Generation {#_changed_a_response_is_a_single_generation_of_ordered_messageparts}

`BedrockProxyChatModel` 按块顺序将响应的每个内容块映射到一个 `MessagePart`：文本转换为 `TextPart`，工具使用转换为 `ToolCallPart`，带签名或修订的思考转换为 `ReasoningPart`，其有效负载包含签名或 Base64 编码的修订内容。
助手消息按片段顺序重放给 Bedrock，`UserMessage` 的片段按其顺序发送，因此文本和媒体可以交错排列。
流式响应现在会携带先前丢弃的思考内容，因此具有扩展思考的流式工具循环也会重放其思考内容。
参见[思考推理](./api/chat/bedrock-converse.md#_reasoning)。

##### 影响 {#_impact_8}

- 非流式响应具有单个 `Generation`。
  包含多个文本块或同时包含文本和工具使用的响应，过去会为每个文本块生成一个 generation，并为工具调用生成一个额外的 generation；现在请通过 `getResult().getOutput().getText()` 读取拼接后的文本，通过 `getResult().getOutput().getToolCalls()` 读取工具调用。
- 包私有的 `BedrockAssistantMessage` 和 `BedrockReasoningContent` 已被移除。
  请从 `getResult().getOutput().getReasoning()` 读取思考内容。
- 未带签名返回的思考（例如 OpenAI gpt-oss 模型返回的思考），仅在其 `ReasoningPart` 携带设置为 `bedrock` 的 `provider` 特性（`MessagePart.PROVIDER_ATTRIBUTE`）时才会重放，因此如果在存储或重建会话历史时缺少片段特性，该思考内容将会丢失；由其他提供商生成的未签名思考不会被重放。
- 流式文本增量现在将其文本携带在带索引的部分 `TextPart` 中；每个数据块上的 `getText()` 返回与以前相同的增量。
- 流现在会针对思考增量、思考签名和修订思考发出额外的数据块。
  它们的 `getText()` 为空且不携带工具调用，因此统计数据块数量或将每个数据块视为回答文本的代码将会感知到它们。

#### `BedrockChatOptions.requestParameters` 放宽为 `Map<String, Object>` {#_bedrockchatoptions_requestparameters_widened_to_map}

`BedrockChatOptions.requestParameters`（及其 Spring Boot 属性镜像 `BedrockConverseProxyChatProperties.requestParameters`）已从 `Map<String, String>` 放宽为 `Map<String, Object>`。
这允许使用嵌套的 Map 和列表作为值，这对于通过 Bedrock Converse 的 `additionalModelRequestFields` 传递结构化的提供商专用字段（例如 Anthropic 的 `output_config`）是必需的。

##### 影响 {#_impact_9}

对于持有显式类型的 `Map<String, String>` 变量并赋值给此 API 或从中读取的调用方，这是一项源码级别的破坏性变更。
内联 Map 字面量以及已经使用 `Map<String, Object>`（或 `var`）的调用方不受影响。

##### 迁移 {#_migration_4}

将所有显式类型的 `Map<String, String>` 变量更改为 `Map<String, Object>`：

```java
// 之前
Map<String, String> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();

// 之后
Map<String, Object> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();
```

现在支持嵌套值：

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
Map 键采用原义绑定 — 请使用确切的提供商字段名称（例如使用 `output_config`，而不是 `output-config`）。
:::

### Mistral AI {#_mistral_ai}

#### 变更：`MistralAiChatModel` 从消息片段构建其消息 {#_changed_mistralaichatmodel_builds_its_messages_from_message_parts}

`MistralAiChatModel` 按数据块顺序将响应的每个内容块映射到一个 `MessagePart`：思考转换为 `ReasoningPart`，文本转换为 `TextPart`，引文参考或图像块转换为 `UnknownPart`；工具调用紧随其后作为 `ToolCallPart`。
携带 Mistral 思考或其他 Mistral 数据块的助手消息按片段顺序重放为内容块，因此思考模型可以如 Mistral 建议的那样取回其思考内容。
带有媒体的 `UserMessage` 的片段按其顺序发送，因此文本和图像可以交错排列。
参见[思考内容](./api/chat/mistralai-chat.md#_reasoning_content)。

##### 影响 {#_impact_10}

- `getText()` 拼接响应的文本块时不带分隔符；过去它使用平台行分隔符拼接它们，这会在引文周围拆分文本。
- 流式数据块现在始终在其 `ChatResponseMetadata` 中携带响应 ID 和模型；没有用量信息的数据块将报告空的用量。
- 思考内容仅在其 `ReasoningPart` 携带设置为 `mistral_ai` 的 `provider` 特性（`MessagePart.PROVIDER_ATTRIBUTE`）时才会重放，因此如果在存储或重建会话历史时缺少片段特性，该思考内容将会丢失。
- 不带思考片段的助手消息（例如由早期版本构建的消息），位于 `thinking_content` 元数据键下的思考内容会作为思考块重放；早期版本从未将思考内容发送回去。
- 带有媒体的 `UserMessage` 在没有文本时不再发送空的文本块。
- `MistralAiApi.ChatCompletionMessage.ThinkChunk` 新增了 `signature` 组件；使用记录模式对其进行析构的代码必须添加该组件。

##### 已弃用 {#_deprecated_6}

- `MistralAiChatModel.THINKING_CONTENT_METADATA`：请从 `getResult().getOutput().getReasoning()` 读取思考内容。
  该元数据条目仍会写入，且仅在重放不带思考片段的助手消息时读取。

### PgVector Store {#_pgvector_store}

#### `distance` 是 `PgVectorStore` 中的保留元数据键 {#_distance_is_a_reserved_metadata_key_in_pgvectorstore}

`PgVectorStore` 将计算得出的相似度距离写入每个返回文档的元数据中，键名为 `distance`（通过 `DocumentMetadata.DISTANCE`）。
此前，如果存储的文档在其自身的元数据中已包含 `distance` 键，该键会被计算值静默覆盖。
现已修复：存储的值现在得以保留，并在检测到冲突时记录警告日志。

##### 影响 {#_impact_11}

如果您的文档中保存了一个名为 `distance` 的特定领域数据字段（例如地理距离），该值现在可以在相似度搜索中保留下来。
每个受影响的文档都会输出一条 `WARN` 级别的日志条目：

```text
Skipping computed similarity distance for document <id> because its metadata already contains a 'distance' key
```

无论是否写入该元数据键，计算得出的相似度分数仍可通过 `Document.getScore()` 获取。

##### 迁移 {#_migration_5}

如果您依赖于从 `document.getMetadata().get("distance")` 读取计算出的相似度距离，请改为使用 `document.getScore()`，它始终会被填充且返回 `1.0 - distance`（值越大表示越相似）。
如果您的文档将 `distance` 用于特定领域数据，建议重命名该字段以避免冲突和警告。

### Chat Client {#_chat_client}

#### 新增：Finish Reason 类别 {#_new_finish_reason_categories}

`ChatGenerationMetadata.getFinishReasonCategory()` 将提供商的 finish reason 映射到 `FinishReasonCategory`（`COMPLETED`、`TRUNCATED`、`TOOL_CALL`、`FILTERED`、`OTHER`、`UNSPECIFIED`），而 `ChatResponse.hasFinishReasonCategory(…)` 检查响应的所有 generation。
`getFinishReason()` 仍然返回提供商使用的名称。
Spring AI 的聊天模型会对自身的 finish reason 进行分类。
自定义 `ChatModel` 可以通过 `ChatGenerationMetadata.builder().finishReasonCategory(…)` 执行相同的操作。
若未设置，则类别将从原始 finish reason 推导得出。
参见 [Finish Reason 类别](./api/chatclient.md#finish-reason-categories)。

#### 变更：`entity(…)` 遇到无法转换的被过滤响应时抛出 `ContentFilteredException` {#_changed_entity_throws_a_contentfilteredexception_for_a_filtered_response_it_cannot_convert}

当 `entity(…)` 要转换的 generation 以 `FILTERED` 类别结束（例如由于 `content_filter`、`refusal`、`guardrail_intervened` 或 `SAFETY`），且其文本为空或无法转换时，`entity(…)` 会抛出 `ContentFilteredException`。
在相同情况下，`responseEntity(…)` 返回带有 `null` 实体的响应。

##### 影响 {#_impact_12}

- 能够成功转换的被过滤响应将照常返回。
- 此前，对于被过滤的响应，`entity(…)` 会因转换器的解析错误而失败，或者在响应没有文本时返回 `null`。
  捕获解析错误或处理 `null` 的代码现在将接收到 `ContentFilteredException`。
  解析错误作为其 cause。
- 此前，`responseEntity(…)` 会因解析错误而失败。
  现在它返回一个 `null` 实体。
- `content()`、`chatResponse()` 和流式调用保持不变。

##### 迁移 {#_migration_6}

在需要处理被过滤响应的地方捕获 `ContentFilteredException`。
它携带 finish reason、提供商返回的文本以及响应对象。

#### 变更：`StructuredOutputValidationAdvisor` 不会重试被过滤的响应 {#_changed_structuredoutputvalidationadvisor_does_not_repeat_a_filtered_response}

当响应未通过验证且以 `FILTERED` 类别结束时，Advisor 会直接返回该响应，而不会再次请求模型。
此前，它会携带验证错误重复请求最多 `maxRepeatAttempts` 次，并且每次尝试都会以相同的方式被拦截。

### 对话记忆 (Chat Memory) {#_chat_memory}

#### 已弃用：废弃 `ChatMemory`，推荐使用 Session Memory {#_deprecated_chatmemory_in_favor_of_session_memory}

`ChatMemory` API（`ChatMemory`、`MessageWindowChatMemory`、`ChatMemoryRepository`、`InMemoryChatMemoryRepository`）、`MessageChatMemoryAdvisor`、JDBC、Cassandra、Neo4j、MongoDB 和 Redis 对话记忆仓库及其自动配置已被弃用，并计划在 3.0.0 中移除。
[Session memory](./api/session.md) 将替代它们；[迁移至 Session Memory](./api/chat-memory.md#chat-memory-migration) 介绍了两者之间的映射对应关系。
针对 Cassandra、Neo4j、MongoDB 和 Redis 的 Session store，以及针对 HSQLDB、Oracle、SQL Server 和 SQLite 的 Session 方言，计划在 3.0.0 移除废弃模块之前推出。

##### 影响 {#_impact_13}

运行时没有任何改变：废弃的类型在 3.0.0 之前仍可继续工作。

- 对话键移至 `MemoryAdvisor.CONVERSATION_ID`，其值与 `ChatMemory.CONVERSATION_ID` 相同，因此请求会同时传递给对话记忆和 Session Advisor。
- `getConversationId(context)` 从 `BaseChatMemoryAdvisor` 上移至 `MemoryAdvisor`；`BaseChatMemoryAdvisor` 继承了该方法，因此其实现无需更改。
- `VectorStoreChatMemoryAdvisor` 未被弃用。

### Advisors {#_advisors}

#### 变更：护栏拒绝 (Guardrail Refusals) 已被标记 {#_changed_guardrail_refusals_are_marked}

`SafeGuardAdvisor` 的失败响应现在被标记为护栏拒绝，并带有 `GuardrailRefusal.FINISH_REASON` finish reason（`guardrailRefusal`）。
`GuardrailRefusal.isRefusal(chatResponse)` 可以将此类回复与模型的正常回答区分开来，`GuardrailRefusal.generation(text)` 可用于在您自己的护栏 Advisor 中构建此类回复。
参见 [Advisors](./api/advisors.md)。

##### 影响 {#_impact_14}

失败响应的文本以及 `content()`、`chatResponse()` 和 `stream()` 的结果与以前相同。

- `ChatClient.entity(…)` 会抛出 `GuardrailRefusalException`（包含拒绝详情），而在过去它会将失败响应传递给输出转换器。
  它属于 `ContentFilteredException`。
  使用默认的 JSON 转换器时该转换会失败，因此异常的类型发生了改变。
  对于接受纯文本的转换器（例如 `ListOutputConverter`），调用先前会返回转换后的失败响应，而现在会抛出异常。
- `ChatClient.responseEntity(…)` 返回带有 `null` 实体以替代转换结果的响应。
- `StructuredOutputValidationAdvisor` 会按原样返回拒绝，而不对其进行验证或再次询问模型。
- `SemanticCacheAdvisor` 不会缓存拒绝响应。
- 失败响应此前没有 finish reason。
  在流中，基于 `BaseAdvisor` 构建的 Advisor 会在带有 finish reason 的响应上运行其 `after` 步骤，因此调用链中位于 `SafeGuardAdvisor` 之前的 Advisor 现在会在拒绝响应上运行该步骤，就像它们已经对常规调用所做的那样。

##### 迁移 {#_migration_7}

在链中包含 `SafeGuardAdvisor` 的 `entity(…)` 调用周围捕获 `GuardrailRefusalException`，并使用 `getRefusal()` 读取拒绝信息。
使用 `responseEntity(…)` 可以在不抛出异常的情况下获取拒绝详情。

### 现代化 MCP 服务器 (Modern MCP Server) {#_modern_mcp_server}

#### 变更：补全归属于其对应的 Prompt 或模板 {#upgrading-modern-mcp-completions}

在 Spring AI 2.1.0-RC2 中，现代化 MCP 服务器（`spring.ai.mcp.server.protocol=MODERN`）通过独立的 `List<SyncCompletionRegistration>` Bean 和 `McpSyncCompletionRepository` 提供补全功能。
两者均已被移除：补全现在归属于其对应的 Prompt 或资源模板。
参见[补全](./api/mcp/mcp-modern-server-boot-starter-docs.md#_completions)。

##### 迁移 {#_migration_8}

- 将以编程方式注册的补全移至其 Prompt 或模板上的 `withCompletionHandler`。
- `SyncResourceTemplateRegistration` 现在持有 SDK 的 `McpSyncResourceTemplate`。
  其 `of(…)` 工厂方法保持不变，但访问器为 `template()`（其 `definition()` 即为 `resourceTemplate()` 先前返回的 `ResourceTemplate`），并且规范构造函数接受 SDK 模板。

## 升级至 2.0.3 {#upgrading-to-2-0-3}

### 带有缓存的 Prompt Token 使用量 {#_prompt_token_usage_with_caching}

对于同步和流式响应，Anthropic 和 Bedrock Converse 现在都在 `Usage.getPromptTokens()` 和 `gen_ai.usage.input_tokens` 观测属性中包含了缓存读取和缓存写入 Token。
此前，这些值仅计算未缓存的输入 Token。
Anthropic 的 `Usage.getTotalTokens()` 也包含了缓存的输入 Token；Bedrock 提供商报告的总量中已经包含了这些 Token。
独立的缓存读取和缓存写入用量字段仍然可用。
如果您的应用程序先前为了弥补旧版行为而手动将缓存 Token 添加到 Prompt Token 计数中，请移除该调整以避免重复计算。

### TikaDocumentReader 文本提取上限 {#_tikadocumentreader_text_extraction_limit}

`TikaDocumentReader` 现在从文档中最多提取 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）个字符。
此前整个文档都会被提取到内存中，因此读取操作消耗的内存仅受文档大小的限制。

#### 影响 {#_impact_15}

读取文本超过 10,000,000 个字符的文档现在会抛出 `IllegalStateException`，而不是返回 `Document`。
这大约相当于几千页文本，因此普通文档不受影响。

接受 `ContentHandler` 的构造函数不受影响，因为 Handler 会继续控制其自身的写入限制。

#### 迁移 {#_migration_9}

如需读取更大的文档，请传递显式限制，或传入 `-1` 以恢复之前的行为。
由于提取的文本保存在内存中，仅针对来自受信任来源的文档禁用此限制才是安全的。

```java
// 之前
new TikaDocumentReader(resource, ExtractedTextFormatter.defaults());

// 之后，读取最多 50,000,000 个字符的文档
new TikaDocumentReader(resource, 50_000_000, ExtractedTextFormatter.defaults());

// 之后，不设任何限制
new TikaDocumentReader(resource, -1, ExtractedTextFormatter.defaults());
```

### Typesense 向量存储过滤器值转义强化 {#_typesense_vector_store_filter_value_escaping_hardened}

`TypesenseFilterExpressionConverter` 不再将过滤器值序列化为 JSON。
`filter_by` 语法不是 JSON：仅使用反引号分隔字符串文字，并且双引号会被匹配为值的一部分而不是分隔符。
值现在以反引号文字形式发出，包含反引号的值将被拒绝，`java.util.Date` 值以纪元毫秒数形式发出。

#### 影响 {#_impact_16}

- 针对字符串值过滤器生成的 `filter_by` 字符串更改了格式，使用反引号代替双引号来分隔值：

```
# 之前
metadata.country: "BG"

# 之后
metadata.country: `BG`
```

对于不包含反引号、双引号、圆括号、方括号、逗号、`&&` 或 `||` 的值，Typesense 对这两种形式的求值完全相同，因此大多数应用程序除了传输网络格式外不会看到行为变化。
在此更改之前，包含任何上述字符的值都无法正确匹配。
* 包含字面量反引号字符的过滤器值现在会在转换时被拒绝并抛出 `IllegalArgumentException`。
Typesense 的 `filter_by` 解析器没有针对嵌入反引号的转义机制，因此无法安全地表示此类值，在此更改之前这些值本就不可靠。
* 既不是 `Number`、`Boolean` 也不是 `Date` 的值将使用 `String#valueOf` 进行转换，并作为反引号字面量发出。
此前此类值被序列化为 JSON，这会用双引号将其括起来。
例如，枚举过滤器值现在会生成 `` `metadata.day: `MONDAY `` `` ` 而不是 `metadata.day: "MONDAY" ``。
* `java.util.Date` 过滤器值现在作为纪元毫秒数发出，与 Typesense 客户端存储它们时使用的表示形式相匹配：

```
# 之前
metadata.activationDate: "1970-01-01T00:00:02.000Z"

# 之后
metadata.activationDate: 2000
```

在此更改之前，日期过滤器无法匹配任何文档，因为存储的值是一个数字，而过滤器却与带引号的字符串进行比较。

#### 迁移 {#_migration_10}

除非您的应用程序符合以下情况，否则无需更改代码：

- 断言 `TypesenseFilterExpressionConverter#convertExpression()` 生成的确切字符串（例如在测试中）。
  请将预期更新为反引号分隔的格式。
- 向基于 Typesense 的向量存储的 `SearchRequest.filterExpression()` 传递包含反引号字符的元数据值。
  请移除或替换反引号，因为不再接受此类值。
- 针对之前有缺陷的日期过滤进行了临时变通处理（例如传递纪元毫秒数作为数字而不是 `Date`）。
  此类过滤器仍可正常工作，并且现在可以直接传递 `Date` 值。

## 升级至 2.0.2 {#upgrading-to-2-0-2}

### 文本转语音和转录模型的观测指标 {#_observations_for_text_to_speech_and_transcription_models}

当 `ObservationRegistry` 可用时，OpenAI 文本转语音和转录模型、ElevenLabs 文本转语音模型以及 Stability AI 图像模型现在会报告观测指标（`gen_ai.client.operation`，其中 `gen_ai.operation.name` 设置为 `text_to_speech`、`transcription` 或 `image`）。
配置了注册表的应用程序将看到这些调用的新指标序列和 Span。
内容日志处理程序默认关闭；参见[可观测性](./observability/index.md)。

### Neo4j 对话记忆仓库 {#_neo4j_chat_memory_repository}

#### 陈旧索引已替换为正确的属性索引 {#_stale_indexes_replaced_with_correct_property_indexes}

由 `Neo4jChatMemoryRepositoryConfig` 创建的索引之前引用了错误的节点属性，
因此始终为空，导致每次会话查询都会回退到全标签扫描。

##### 影响 {#_impact_17}

现有的部署具有两个陈旧的索引，它们索引了任何节点都不携带的属性：

- `Session.conversationId` 上的 `session_conversation_id_index`（仓库实际查询的是 `Session.id`）
- `Message.index` 上的 `message_index_index`（仓库实际按 `Message.idx` 排序）

启动时会创建两个包含正确属性的新索引：

- `Session.id` 上的 `session_id_index`
- `Message.idx` 上的 `message_idx_index`

##### 迁移 {#_migration_11}

陈旧的索引虽然无害但会浪费空间。
升级后手动将其移除：

```cypher
DROP INDEX session_conversation_id_index IF EXISTS;
DROP INDEX message_index_index IF EXISTS;
```

### `SemanticCacheAdvisor` 强制要求 Scope 解析器 {#_mandatory_scope_resolver_for_semanticcacheadvisor}

`SemanticCacheAdvisor` 现在需要一个 `SemanticCacheScopeResolver`，用于返回每个请求的作用域（例如租户或用户标识符）。
缓存的响应仅在解析为相同作用域的请求之间共享，因此为某个用户生成的响应不会再返回给提出类似问题的另一个用户。
参见[缓存作用域](./api/vectordbs/redis.md#semantic-cache-scope)。

#### 影响 {#_impact_18}

- `SemanticCacheAdvisor` 构造函数接受 `SemanticCacheScopeResolver` 作为第二个实参，如果没有设置 `scopeResolver`，`SemanticCacheAdvisor.Builder.build()` 将失败。
- 当解析器返回 `null` 或空白字符串时，请求将绕过缓存：既不会从中读取任何内容，也不会向其写入任何内容。
- 仅当应用程序定义了 `SemanticCacheScopeResolver` Bean 时，自动配置才会注册 `SemanticCacheAdvisor` Bean。
- 作用域取代了系统提示词作为隔离边界：具有不同系统提示词的请求在同一作用域内共享缓存响应，除非解析器将系统提示词包含在作用域中。
- 自定义 `SemanticCache` 实现必须实现上下文哈希方法，参见 [`SemanticCache` 接口变更](#semantic-cache-interface-changes)。
- `SemanticCacheAdvisor` 通过 `SemanticCacheAdvisor.Builder.ttl(Duration)` 接受缓存响应的可选生存时间 (TTL)，或针对自动配置的 Advisor 使用 `spring.ai.vectorstore.redis.semantic-cache.ttl` 属性。
  如果没有它，缓存的响应将像以前一样永不过期。
- 随每个缓存条目一起存储的上下文哈希现在是作用域的哈希，因此先前版本缓存的条目将不再返回；使用 `SemanticCache.clear()` 移除它们，或者如果它们带有 TTL 存储，则让其自然过期。

#### 迁移 {#_migration_12}

提供一个从受信任来源派生作用域的 Scope 解析器，例如由应用程序从经过身份验证的主体设置的 Advisor 形参：

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .build();

chatClient.prompt()
    .user(question)
    .advisors(a -> a.param("tenantId", tenantId))
    .call();
```

当依赖自动配置时，将解析器声明为一个 Bean：

```java
@Bean
SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}
```

若要保留先前由所有用户共享单个缓存并按系统提示词隔离的行为，请将系统提示词包含在常量作用域中，例如 `request -> "shared|" + request.prompt().getSystemMessage().getText()`。

### `SemanticCache` 接口变更 {#semantic-cache-interface-changes}

`SemanticCacheAdvisor` 通过将作用域的哈希作为上下文哈希传递给 `SemanticCache` 来隔离缓存响应。
`SemanticCache` 的上下文哈希方法过去是忽略上下文哈希的默认方法，因此未重写这些方法的自定义实现会在所有作用域之间共享缓存响应。

#### 影响 {#_impact_19}

- `set(String query, ChatResponse response, @Nullable String contextHash)` 和 `get(String query, @Nullable String contextHash)` 现在是抽象方法。
- 新的抽象方法 `set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl)` 用于存储在指定生存时间后过期的缓存响应。
  当配置了 TTL 时，它由 `SemanticCacheAdvisor` 使用。
- 自定义 `SemanticCache` 实现必须实现这些方法，否则将无法通过编译。
  `DefaultSemanticCache` 实现了这些方法；其 TTL 变体要求底层向量存储为 `RedisVectorStore`，否则会抛出 `UnsupportedOperationException`。

#### 迁移 {#_migration_13}

在自定义 `SemanticCache` 实现中实现这三个方法。
将上下文哈希与每个条目一起存储，并且仅返回使用相同上下文哈希存储的条目：

```java
@Override
public void set(String query, ChatResponse response, @Nullable String contextHash) {
    // 将条目与上下文哈希一起存储
}

@Override
public void set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl) {
    // 将条目与上下文哈希一起存储，并在 TTL 之后过期
}

@Override
public Optional<ChatResponse> get(String query, @Nullable String contextHash) {
    // 仅匹配使用相同上下文哈希存储的条目
}
```

不要在忽略上下文哈希的同时委托给 `set(String, ChatResponse)` 或 `get(String)`，因为这会跨作用域共享缓存响应。

## 升级至 2.0.1 {#upgrading-to-2-0-1}

### Redis 对话记忆仓库自动配置模块重命名 {#_redis_chat_memory_repository_auto_configuration_module_renaming}

Redis 对话记忆自动配置模块已重命名为 `spring-ai-autoconfigure-model-chat-memory-repository-redis`。

#### 影响 {#_impact_20}

Redis 对话记忆自动配置模块的构件 ID 和配置属性发生了更改：

- **构件：** `spring-ai-autoconfigure-model-chat-memory-redis` → `spring-ai-autoconfigure-model-chat-memory-repository-redis`
- **配置属性：** `spring.ai.chat.memory.redis.**` → `spring.ai.chat.memory.repository.redis.**`

#### 迁移 {#_migration_14}

- 更新 Maven/Gradle 依赖项以使用新的构件 ID：

```xml
<!-- 之前 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-redis</artifactId>
</dependency>

<!-- 之后 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-repository-redis</artifactId>
</dependency>
```

- 更新配置属性以使用新的前缀：

```properties
# 之前
spring.ai.chat.memory.redis.*=xxx

# 之后
spring.ai.chat.memory.repository.redis.*=xxx
```

#### 平滑过渡 {#_smooth_transition}

新模块提供了从弃用模块的平滑过渡：

- 废弃的 `spring-ai-autoconfigure-model-chat-memory-redis` 模块仍然存在，并通过传递依赖指向新模块，因此现有的依赖项无需更改即可继续工作。
- 废弃的 `RedisChatMemoryProperties`（`spring.ai.chat.memory.redis`）将每个属性委托给当前的 `RedisChatMemoryRepositoryProperties`（`spring.ai.chat.memory.repository.redis`），这与本页下方 `.options` 弃用所使用的委托机制相同，因此现有的属性配置可以继续工作。

::: info
废弃的模块和旧版配置前缀都将在未来的版本中移除。
:::

### Mistral AI 内容审查类别重构 {#_mistral_ai_moderation_categories_restructured}

Mistral AI 审查模型已从 `mistral-moderation-2411`（于 2026 年 6 月 30 日退役）迁移至 `mistral-moderation-2603`。
作为此迁移的一部分，单个 `dangerousAndCriminalContent` 类别已被拆分为两个独立的类别：`dangerous` 和 `criminal`。
还新增了 `jailbreaking` 类别。

#### 影响 {#_impact_21}

`Categories` 和 `CategoryScores` 上的以下方法已被弃用，并将在未来版本中移除：

- `Categories.isDangerousAndCriminalContent()`
- `Categories.Builder.dangerousAndCriminalContent(boolean)`
- `CategoryScores.getDangerousAndCriminalContent()`
- `CategoryScores.Builder.dangerousAndCriminalContent(double)`

#### 迁移 {#_migration_15}

将已弃用的 `dangerousAndCriminalContent` 方法的使用替换为新的 `criminal` 和 `dangerous` 等效方法：

```java
// 之前
boolean flagged = categories.isDangerousAndCriminalContent();
double score = categoryScores.getDangerousAndCriminalContent();

Categories categories = Categories.builder()
    .dangerousAndCriminalContent(true)
    .build();

// 之后
boolean flagged = categories.isCriminal() || categories.isDangerous();
double score = categoryScores.getCriminal() + categoryScores.getDangerous();

Categories categories = Categories.builder()
    .criminal(true)
    .dangerous(true)
    .build();
```

您还可以检查新的 `jailbreaking` 类别，该类别之前没有对应项：

```java
boolean jailbreakAttempt = categories.isJailbreaking();
double jailbreakScore = categoryScores.getJailbreaking();
```

### Mistral AI 聊天模型枚举已更新 {#_mistral_ai_chat_model_enumeration_updated}

`MistralAiApi.ChatModel` 已更新以匹配 Mistral AI 的[当前模型阵容](https://docs.mistral.ai/models/overview#legacy-models)。若干常量指向了 Mistral AI 现已退役的模型。

#### 影响 {#_impact_22}

- `ChatModel.MAGISTRAL_MEDIUM`、`ChatModel.MAGISTRAL_SMALL`、`ChatModel.DEVSTRAL` 和 `ChatModel.OPEN_MISTRAL_NEMO` 已被移除。它们所指向的模型（`magistral-medium-latest`、`magistral-small-latest`、`devstral-latest`、`open-mistral-nemo`）均已过退役日期，因此引用这些常量的代码将无法再编译。
- `ChatModel.MISTRAL_SMALL` 现在指向 `mistral-small-2603`（此前为 `mistral-small-latest`）。
- `ChatModel.MISTRAL_MEDIUM` 现在指向 `mistral-medium-3-5`（此前为 `mistral-medium-latest`）。
- `ChatModel.MISTRAL_LARGE` 现在也指向 `mistral-medium-3-5`。Mistral Large 已经退役，Mistral AI 建议使用 Mistral Medium 3.5 作为其替代品；保留 `MISTRAL_LARGE` 仅用于向后兼容的别名。

#### 迁移 {#_migration_16}

将对已移除常量的任何引用替换为受支持的模型：

```java
// 之前
String model = MistralAiApi.ChatModel.MAGISTRAL_MEDIUM.getValue();

// 之后
String model = MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue();
```

如果您依赖 Magistral 的推理（“思考”）输出，请改用 `MistralAiApi.ChatCompletionRequest.ReasoningEffort` 配合 `MISTRAL_SMALL` 或 `MISTRAL_MEDIUM`。

### MCP 工具异常处理 {#_mcp_tool_exception_handling}

#### 变更：`@McpTool` 异常处理现在与 `@Tool` 保持一致 {#_changed_mcptool_exception_handling_now_mirrors_tool}

`@McpTool` 注解的服务器方法的异常处理契约已与 `@Tool` 对齐。
此前，`@McpTool` 方法抛出的所有异常（包括声明的受检异常、`Error` 子类型以及协议级 `McpError`）都会被捕获并静默转换为错误的 `CallToolResult` 传递给模型。
从 2.0.1 开始，异常分发遵循 `@Tool` 使用的基于类型的相同规则：

| 异常类型 | 行为 |
| --- | --- |
| `RuntimeException`（非 `McpError`） | 转换为错误的 `CallToolResult` 并传递给模型 |
| 声明的受检异常 | 作为 `UndeclaredThrowableException` 向上冒泡 — 属于硬失败，绝不会到达模型 |
| `Error` 子类型 | 原样向上冒泡 — 属于硬失败 |
| `McpError` | 原样向上冒泡 — 属于硬失败（协议级信号，例如 URL 启发） |

##### 影响 {#_impact_23}

故意抛出受检异常或 `Error` 来指示问题、并期望该异常作为错误消息传达给模型的 `@McpTool` 方法，现在将直接传播该异常。

##### 迁移 {#_migration_17}

如果您的 `@McpTool` 方法抛出受检异常或 `Error`，并且您希望模型看到错误消息，请在抛出前在方法体中将其转换为 `RuntimeException`（或其子类）：

```java
// 之前 — 受检异常被静默转换为错误结果
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) throws NotFoundException {
    throw new NotFoundException("Order not found: " + orderId);
}

// 之后 — 包装在 RuntimeException 中以将错误传达给模型，
//         或移除受检异常声明并允许其传播
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) {
    throw new RuntimeException("Order not found: " + orderId); // 作为错误结果到达模型
}
```

如果您希望受检异常作为硬失败抛出，则无需任何更改 — 默认情况下它已经会作为 `UndeclaredThrowableException` 向上冒泡。

#### 已弃用：`toolCallExceptionClass` 构造函数形参 {#_deprecated_toolcallexceptionclass_constructor_parameter}

以下类上的 `toolCallExceptionClass` 形参已弃用，并将在 2.1.0 中移除。
它在运行时会被忽略 — 异常分发现在基于类型而非基于类。

- `SyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `SyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AbstractMcpToolProvider.doGetToolCallException()`

##### 迁移 {#_migration_18}

使用三参数构造函数。
`toolCallExceptionClass` 实参仍被接受，但不再产生任何效果：

```java
// 之前
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider, Exception.class);

// 之后
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider);
```

### 工具调用 (Tool Calling) {#_tool_calling}

#### 新增：工具调用限制 {#_new_tool_call_limits}

`DefaultToolCallingManager` 现在对每轮对话的工具调用设定了上限 — 每个工具最多 `DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL`（40）次，总体最多 `DEFAULT_MAX_TOTAL_TOOL_CALLS`（150）次 — 此前没有任何限制。

大多数应用程序不会注意到这一变化，因为这些默认值非常充裕。如果合理的业务负载超过了这些限制，可以通过 `ToolCallingManager.builder().maxCallsPerTool(…)` / `.unlimitedCallsPerTool()`（或 `spring.ai.tools.limits.*` 属性）调高或禁用限制。参见[工具调用限制](./api/tools.md#tool-call-limits)。

#### 变更：`ToolCallingAdvisor` 用量现在在循环中累积 {#_changed_toolcallingadvisor_usage_now_accumulated_across_the_loop}

`ToolCallingAdvisor` 现在会累加工具调用循环中每次内部模型调用的 Token 用量，而不是在最终的 `ChatClientResponse` 上仅暴露最后一次调用的 `Usage`。在工具调用交互后断言精确 `Usage`/Token 计数的代码或测试将观察到更高的、现已累积的数值。无需任何 API 更改。

### OpenAI {#_openai}

#### 变更：工具调用严格模式现在默认为 `false` {#_changed_tool_calling_strict_mode_now_defaults_to_false}

`OpenAiChatModel` 不再将工具架构默认为 `strict(true)`。`JsonSchemaGenerator` 会从 `required` 中省略可选形参，而不是使用 OpenAI 严格模式所需的可空类型模式，因此在旧默认设置下，任何带有可选形参的工具都会被 OpenAI 拒绝并返回 400 错误。

##### 影响 {#_impact_24}

依赖隐式 `strict(true)` 默认值的工具现在将作为非严格工具发送，除非显式指定。这仅影响 OpenAI 自身的架构符合性检查；工具执行和结果保持不变。

##### 迁移 {#_migration_19}

通过 `OpenAiChatOptions#strict(true)` 重新开启。启用后，可选形参会自动放宽为可空类型并回填到 `required` 中，以便架构仍然满足 OpenAI 的严格模式契约：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .strict(true)
    .build();
```

#### 变更：`OpenAiAudioSpeechModel` 流式传输现在发出真实的音频块 {#_changed_openaiaudiospeechmodel_streaming_now_emits_real_audio_chunks}

`OpenAiAudioSpeechModel.stream(TextToSpeechPrompt)` 此前会缓冲整个响应并将其作为单个 `Flux` 元素发出。它现在向 OpenAI 请求 `stream_format=audio` 并在数据块到达时立即发出。

##### 影响 {#_impact_25}

假设其包含完整音频而仅消费 `Flux` 第一个元素（例如通过 `blockFirst()`）的代码，现在将仅获取到第一个数据块。

##### 迁移 {#_migration_20}

请拼接每个发出的数据块，而不是仅获取第一个元素。有关完整示例，请参见[桥接流式响应](./api/audio/speech.md#streaming-consume-inputstream)。

### TranscriptionModel 现在扩展了 StreamingTranscriptionModel {#_transcriptionmodel_now_extends_streamingtranscriptionmodel}

`TranscriptionModel` 现在扩展了 `StreamingTranscriptionModel`，使流式转录成为每个转录模型的一等功能。

`StreamingTranscriptionModel` 提供了默认的 `stream(AudioTranscriptionPrompt)` 实现，返回 `Flux.error(new UnsupportedOperationException(…))`，因此 `TranscriptionModel` 的现有自定义实现可以继续编译而无需更改。

#### 影响 {#_impact_26}

在未重写该方法的自定义实现上调用 `stream()` 将返回一个发出 `UnsupportedOperationException` 的 `Flux`。

#### 迁移 {#_migration_21}

如果您的自定义 `TranscriptionModel` 需要支持流式转录，请重写 `stream(AudioTranscriptionPrompt)` 方法。
您可以提供原生流式实现，也可以将同步 `call()` 结果包装在单元素 `Flux` 中：

```java
public class CustomTranscriptionModel implements TranscriptionModel {

    @Override
    public AudioTranscriptionResponse call(AudioTranscriptionPrompt prompt) {
        // ...
    }

    @Override
    public Flux<AudioTranscriptionResponse> stream(AudioTranscriptionPrompt prompt) {
        // 将同步调用结果包装为单元素 Flux
        return Flux.just(call(prompt));
    }
}
```

如果不需要流式传输，则无需任何操作 — 默认实现会自动继承。

### Media 构建器：类型化的 `data()` 重载取代 `data(Object)` {#_media_builder_typed_data_overloads_replace_dataobject}

`Media.Builder.data(Object)` 已被类型化重载取代：`data(byte[])`、`data(String)`、`data(URI)`、`data(URL)` 和 `data(Resource)`。

#### 影响 {#_impact_27}

使用静态类型为 `Object` 的实参调用 `.data(…)` 的代码将无法再编译 — 没有匹配的重载。

#### 迁移 {#_migration_22}

在调用 `.data(…)` 之前先缩窄至具体类型：

```java
// 之前
Object data = getMediaData();
Media.builder().mimeType(mimeType).data(data).build();

// 之后
Object data = getMediaData();
if (data instanceof byte[] bytes) {
    Media.builder().mimeType(mimeType).data(bytes).build();
}
else if (data instanceof String s) {
    Media.builder().mimeType(mimeType).data(s).build();
}
```

### 工具解析回退默认已禁用 {#_tool_resolution_fallback_disabled_by_default}

解析并执行已注册为 Bean 但未附加到请求的工具的回退机制默认已禁用。
此前，当模型返回未附加到请求的工具调用时，`DefaultToolCallingManager` 会回退到应用级别的 `ToolCallbackResolver`（由应用上下文中的每个 `ToolCallback` Bean 提供支持）并执行解析出的工具。
从 2.0.1 开始，通过 `.tools(…)`、`.defaultTools(…)` 或 `ToolCallingChatOptions.toolCallbacks(…)` 附加到请求的工具是该请求唯一可以执行的工具。

若要恢复先前的行为，请重新启用解析回退：

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

当直接构建 `ToolCallingManager` 时，改用构建器开关：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallbackResolver(toolCallbackResolver)
    .resolutionFallbackEnabled(true) // 默认为 false
    .build();
```

详见[工具解析](./api/tools.md#tool-resolution)。

## 升级至 2.0.0 {#upgrading-to-2-0-0}

本节涵盖了从 Spring AI 1.1.x 升级到 2.0.0 时的所有破坏性变更和迁移步骤。

### Advisors {#_advisors_2}

#### `spring-ai-advisors-vector-store` 重命名为 `spring-ai-vector-store-advisor` {#_spring_ai_advisors_vector_store_renamed_to_spring_ai_vector_store_advisor}

`spring-ai-advisors-vector-store` 模块已重命名为 `spring-ai-vector-store-advisor`，以便更好地与其他 Spring AI 模块的命名约定保持一致。

#### 新增：`ToolSearchToolCallingAdvisor` 自动配置与 Starter {#_new_toolsearchtoolcallingadvisor_auto_configuration_and_starter}

现在提供了 Spring Boot 自动配置（`spring-ai-autoconfigure-tool-search-advisor`）和匹配的 starter（`spring-ai-starter-tool-search-advisor`）。
启用后，`ToolSearchToolCallingAdvisor` 会替换自动配置的 `ChatClient` 中的默认 `ToolCallingAdvisor`，将每次调用发送给大语言模型 (LLM) 的工具定义限制为仅最相关的工具（通过关键字或语义搜索）。

通过添加 starter 并设置属性来选择启用：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true

# 选择索引类型：regex（默认）、lucene 或 vector
spring.ai.chat.client.tool-search-advisor.tool-index-type=regex
```

`regex` 索引不需要额外的依赖。
`lucene` 索引需要在类路径中包含 `org.apache.lucene:lucene-core`。
`vector` 索引需要一个 `VectorStore` Bean（类路径中需包含 `spring-ai-vector-store`）。

#### 变更：`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` 默认值 {#_changed_advisor_default_chat_memory_precedence_order_default_value}

`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` 从 `Ordered.HIGHEST_PRECEDENCE + 1000` 变更为 `Ordered.HIGHEST_PRECEDENCE + 200`，将其默认顺序置于 `ToolCallingAdvisor`（`HIGHEST_PRECEDENCE + 300`）*之外*。

`ToolCallingAdvisor` 现在默认在工具调用迭代中在内部管理会话历史。记忆 Advisor 仅存储最终的用户/助手交互，从不将工具调用消息写入 `ChatMemoryRepository`。这是正确的默认行为，因为大多数仓库实现都不支持这些消息类型。

如果您需要在循环*内部*使用记忆（例如使用 `InMemoryChatMemoryRepository`），请将 Advisor 顺序显式设置为高于 `ToolCallingAdvisor.DEFAULT_ORDER` 并调用 `.disableInternalConversationHistory()`：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()
    .build();
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .advisorOrder(Ordered.HIGHEST_PRECEDENCE + 400)
    .build();
```

::: tip
自 2.1.0 起，[Session Memory](./api/session.md) 取代了 `ChatMemory`：它保留工具调用消息，默认在工具循环内部运行，并从具有轮次感知的会话视图构建每个提示词。参见[迁移至 Session Memory](./api/chat-memory.md#chat-memory-migration)。
:::

### 工具调用 (Tool Calling) {#tool-calling-1x-to-2x}

#### 移除：`ToolCallingChatOptions` 中的 `internalToolExecutionEnabled` {#_removed_internaltoolexecutionenabled_from_toolcallingchatoptions}

`internalToolExecutionEnabled` 选项已从 `ToolCallingChatOptions` 以及所有特定于提供商的 `ChatOptions` 类（例如 `OpenAiChatOptions`、`AnthropicChatOptions`）中移除。相应的 Spring Boot 配置属性 `spring.ai.<provider>.chat.internal-tool-execution-enabled` 也已被移除。

##### 影响 {#_impact_28}

通过设置 `.internalToolExecutionEnabled(false)` 以选择用户受控工具执行的代码将无法再编译。
通过设置 `.internalToolExecutionEnabled(true)`（显式启用内部循环）的代码也将无法再编译，且其暗含的行为已不复存在 — 所有 `ChatModel` 实现中针对每个模型的内部工具执行均已被移除。

##### 迁移 {#_migration_23}

移除对 `.internalToolExecutionEnabled(…)` 的所有调用。推荐的做法是：

- ***通过 `ChatClient` 使用 `ToolCallingAdvisor`***（推荐）— 当存在工具时自动注册；不需要额外标志。
- ***直接通过 `ChatModel` 使用用户受控循环*** — 只需在没有 `ToolCallingAdvisor` 的情况下调用 `ChatModel`。工具调用不会自动执行；自行检查 `chatResponse.hasToolCalls()` 并使用 `ToolCallingManager` 驱动循环。

```java
// 之前
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .internalToolExecutionEnabled(false)   // <-- 移除此行
    .build();

// 之后
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .build();
```

#### 移除：`ToolExecutionEligibilityPredicate` 和 `DefaultToolExecutionEligibilityPredicate` {#_removed_toolexecutioneligibilitypredicate_and_defaulttoolexecutioneligibilitypredicate}

`ToolExecutionEligibilityPredicate`（自 2.0.0 起已废弃）及其默认实现 `DefaultToolExecutionEligibilityPredicate` 已被移除。这些接口将基于选项的策略检查（`internalToolExecutionEnabled`）与响应检查（`hasToolCalls()`）结合在了一起。由于基于选项的标志已不复存在，在 `ChatModel` 级别没有对应的替代项。

##### 迁移 {#_migration_24}

如果您实现了 `ToolExecutionEligibilityPredicate` 来自定义工具执行触发时机，请迁移到 `ToolExecutionEligibilityChecker`（见下文）并将其提供给 `ToolCallingAdvisor`。

#### 新增：`ToolCallingAdvisor` 中的 `ToolExecutionEligibilityChecker` {#_new_toolexecutioneligibilitychecker_in_toolcallingadvisor}

现在可以在 `ToolCallingAdvisor.Builder` 上设置 `ToolExecutionEligibilityChecker`（`Function<ChatResponse, Boolean>`），以自定义工具调用循环何时迭代。默认值为 `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()`。

这是针对提供商特定停止原因逻辑的扩展点（例如，在检查是否存在工具调用之外还检查 finish reason）：

```java
ToolCallingAdvisor advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(response ->
        response != null && response.hasToolCalls()
            && !"stop".equals(response.getResult().getMetadata().getFinishReason()))
    .build();
```

Spring Boot 用户可以提供一个 `ToolExecutionEligibilityChecker` Bean；它将被自动配置的 `ToolCallingAdvisor.Builder` 自动拾取：

```java
@Bean
ToolExecutionEligibilityChecker myChecker() {
    return response -> response != null && response.hasToolCalls();
}
```

#### 新增：`spring.ai.chat.client.tool-calling.enabled` 属性 {#_new_spring_ai_chat_client_tool_calling_enabled_property}

新增的 `spring.ai.chat.client.tool-calling.enabled` 属性（默认为 `true`）控制自动配置的 `ChatClient` 是否自动注册 `ToolCallingAdvisor`。
将其设置为 `false` 可对所有调用禁用自动工具执行 — 工具仍作为定义发送给 AI 模型，但不会自动执行工具调用响应。

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

这是在每个单独调用上使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 的全局替代方案。

#### 移除：从 Advisor 构建器和自动配置中移除 `streamToolCallResponses` {#_removed_streamtoolcallresponses_from_advisor_builders_and_auto_configuration}

`streamToolCallResponses` 选项已从 `ToolCallingAdvisor.Builder`、`ToolCallAdvisor.Builder` 和 `ToolSearchToolCallingAdvisor.Builder` 中移除，并从其相应的 Spring Boot 自动配置属性中删除：

- `spring.ai.chat.client.tool-calling.stream-tool-call-responses`
- `spring.ai.chat.client.tool-search-advisor.stream-tool-call-responses`

##### 原因 {#_why}

当 `streamToolCallResponses=true` 时，中间工具调用请求块会向下游流式传输，但配对的 `ToolResponseMessage`（发送回大语言模型）却不会。
任何记录这些数据块的下游记忆 Advisor 都会收到没有对应工具响应的工具调用请求，从而产生损坏的会话历史。
如果不引入对 `ChatClientResponse` 的破坏性变更，就无法修复此设计缺陷，因此该选项已被完全移除。

##### 影响 {#_impact_29}

- 在 Advisor 构建器上调用 `.streamToolCallResponses(true)` 或 `.streamToolCallResponses(false)` 的任何代码都将无法编译。
- 针对已移除属性的任何 `application.properties` 或 `application.yml` 条目都将被静默忽略。

##### 迁移 {#_migration_25}

从构建器链中移除对 `.streamToolCallResponses(…)` 的所有调用：

```java
// 之前
var advisor = ToolCallingAdvisor.builder()
    .streamToolCallResponses(true)   // <-- 移除此行
    .build();

// 之后
var advisor = ToolCallingAdvisor.builder().build();
```

若要深入了解工具调用循环的每次迭代（即 `streamToolCallResponses=true` 原本旨在解决的用例），请选择停用自动注册的 Advisor，并使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 手动驱动循环：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();
ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

ChatClientResponse response = chatClient.prompt()
    .user(question)
    .options(chatOptions)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    // 在执行之前在此处检查或转发工具调用块
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
// 在此处转发或处理最终回答
```

有关包含流式路径的完整示例，请参见[用户受控工具执行 — 结合 ChatClient](./api/tools.md#user-controlled-tool-execution)。

#### 移除：`ChatModel` 中的内部工具执行循环 {#_removed_internal_tool_execution_loop_in_chatmodel}

在 Spring AI 1.x 中，每个 `ChatModel` 实现都包含自己的内部工具执行循环：在带有工具的情况下调用 `chatModel.call(prompt)` 会执行响应中的任何工具调用并自动重新调用模型，不断循环直到模型生成非工具调用响应为止。

在 2.0 中，已从每个 `ChatModel` 实现（OpenAI、Anthropic、Ollama、DeepSeek、Bedrock、MiniMax、Mistral、Google GenAI）中移除了该内部循环。`ChatModel.call(prompt)` 和 `ChatModel.stream(prompt)` 现在返回模型的原始响应 — 不会自动执行工具调用。

##### 影响 {#_impact_30}

直接使用工具调用 `ChatModel` 并依赖自动执行的代码，现在将在响应中接收到模型的工具调用请求，而不会自动执行它。

##### 迁移 {#_migration_26}

对于大多数应用程序，请切换到 `ChatClient`。自动注册的 `ToolCallingAdvisor` 会为您运行该循环：

```java
ChatClient.create(chatModel)
    .prompt(question)
    .tools(new MyTools())
    .call()
    .content();
```

当您确实需要直接使用 `ChatModel`（自定义编排器、基础架构代码）时，请使用 `ToolCallingManager` 手动驱动循环。参见 [ChatModel 工具调用：手动驱动循环](./api/tools/chatmodel-tool-calling.md#driving-the-loop-manually)。

#### 移除：`SpringBeanToolCallbackResolver` 和 `toolNames()` {#_removed_springbeantoolcallbackresolver_and_toolnames}

`SpringBeanToolCallbackResolver` 以及通过名称从裸 `Function`/`Supplier`/`Consumer` Bean 解析工具的 `toolNames()` API 已被移除。工具现在必须注册为显式的 `ToolCallback` 实例或带有 `@Tool` 注解的对象。

##### 影响 {#_impact_31}

声明 `Function` Bean 并通过 `toolNames(…)` 按名称引用它们的代码将无法再编译或解析。

##### 迁移 {#_migration_27}

直接声明一个 `ToolCallback` Bean（对于函数式风格的工具，使用 `FunctionToolCallback.builder()`）：

```java
// 之前 (1.x) — 按名称解析的裸 Function Bean
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}
chatClient.prompt().toolNames("currentWeather"); // 不再存在

// 之后 (2.0) — 显式的 ToolCallback Bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}

@Autowired ToolCallback currentWeather;

chatClient.prompt()
    .user("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

基于方法的工具也可以使用 `@Tool` 进行声明：

```java
class WeatherTools {
    @Tool(description = "Get the weather in location")
    WeatherResponse currentWeather(WeatherRequest request) {
        return weatherService.getWeather(request);
    }
}

chatClient.prompt().tools(new WeatherTools()).call().content();
```

#### 重命名：`ToolCallAdvisor` → `ToolCallingAdvisor` {#_renamed_toolcalladvisor_toolcallingadvisor}

递归工具调用 Advisor 类已为了命名精准性而重命名。如果您直接引用了 `ToolCallAdvisor`（例如通过注册自定义实例或对其进行扩展），请将引用更新为 `ToolCallingAdvisor`。

```java
// 之前 (1.x)
var advisor = ToolCallAdvisor.builder()...;

// 之后 (2.0)
var advisor = ToolCallingAdvisor.builder()...;
```

#### 重命名：`FunctionCallback` API → `ToolCallback` API {#_renamed_functioncallback_api_toolcallback_api}

Spring AI 1.0 引入了 `ToolCallback` 作为旧版 `FunctionCallback` API 的替代品；2.0 完全移除了废弃的 `FunctionCallback` 类型和方法。现在术语保持统一 — 处处使用“工具 (tool)”，不再使用“函数 (function)”。

如果您正在从仍在使用旧版 `FunctionCallback` API 的版本进行升级：

| 之前（旧版） | 之后 (2.0) |
| --- | --- |
| `FunctionCallback` | `ToolCallback` |
| `FunctionCallback.builder().function(name, fn)` | `FunctionToolCallback.builder(name, fn)` |
| `FunctionCallback.builder().method(…)` | 带有 `ToolDefinition` 的 `MethodToolCallback.builder()` |
| `FunctionCallingOptions` | `ToolCallingChatOptions` |
| `FunctionCallingOptions.builder().functionCallbacks(…)` | `ToolCallingChatOptions.builder().toolCallbacks(…)` |
| `ChatClient.Builder#defaultFunctions(…)` | `ChatClient.Builder#defaultTools(…)` |
| `ChatClient.prompt().functions(…)` | `ChatClient.prompt().tools(…)` |

示例：

```java
// 之前 — 函数式回调
FunctionCallback.builder()
    .function("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();

// 之后 — 通过 FunctionToolCallback 实现显式 ToolCallback
FunctionToolCallback.builder("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();
```

```java
// 之前 — 构建器中的 defaultFunctions
ChatClient.builder(chatModel)
    .defaultFunctions(
        FunctionCallback.builder()
            .function("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();

// 之后 — 构建器中的 defaultTools
ChatClient.builder(chatModel)
    .defaultTools(
        FunctionToolCallback.builder("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();
```

```java
// 之前 — 针对单次调用的 functions()
chatClient.prompt()
    .user("...")
    .functions(callback)
    .call();

// 之后 — 针对单次调用的 tools()
chatClient.prompt()
    .user("...")
    .tools(callback)
    .call();
```

对于新编写的代码，推荐使用声明式 `@Tool` 注解 — 参见[定义工具](./api/tools.md#defining-tools)。

### JDBC 对话记忆 `sequence_id` 列 {#_jdbc_chat_memory_sequence_id_column}

`JdbcChatMemoryRepository` 架构添加了一个 `sequence_id BIGINT` 列，用于确定对话中的消息顺序。此前，排序依赖于 `timestamp` 列，但各数据库之间的 `TIMESTAMP` 精度有所不同 — 在 MySQL 和 MariaDB 上，默认精度为一秒，因此在同一秒内保存的消息返回的顺序是不确定的。专用的整数序列在每个受支持的数据库中都具有相同的排序表现。

`timestamp` 列予以保留。它现在存储消息创建时间，并在消息元数据中通过 `JdbcChatMemoryRepository.CONVERSATION_TS` 键（一个 `java.time.Instant`）暴露，以便应用程序可以显示消息的创建时间。时间戳在保存操作之间得以保留：重新保存会话会保留每条现有消息的原始创建时间。

#### 影响 {#_impact_32}

- `SPRING_AI_CHAT_MEMORY` 表增加了 `sequence_id` 列（`BIGINT`，在 Oracle 上为 `NUMBER(19)`，在 SQLite 上为 `INTEGER`）和 `SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX` 索引。`timestamp` 列及其索引保持不变。
- 由 Spring AI 1.x 创建的现有表需要先添加新列才能正常工作，因为消息现在按 `sequence_id` 排序。
- 从仓库读取的消息现在会在元数据中携带其创建时间戳。由于元数据存在差异，检索出的消息不再等同于（`Message.equals`）代码中构造的原本完全相同的消息。按值比较消息、或在 Set 或 Map 中依赖消息标识的代码应考虑到这一点。

#### 迁移 {#_migration_28}

该变更是累加性的：添加新列并根据现有的每次会话顺序进行回填。不会丢失任何数据，且 `timestamp` 列保持原样。对于 PostgreSQL：

```sql
ALTER TABLE SPRING_AI_CHAT_MEMORY ADD COLUMN sequence_id BIGINT;

WITH ordered AS (
    SELECT ctid, ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY "timestamp") - 1 AS seq
    FROM SPRING_AI_CHAT_MEMORY
)
UPDATE SPRING_AI_CHAT_MEMORY t
SET sequence_id = o.seq
FROM ordered o
WHERE t.ctid = o.ctid;

ALTER TABLE SPRING_AI_CHAT_MEMORY ALTER COLUMN sequence_id SET NOT NULL;

CREATE INDEX SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX
ON SPRING_AI_CHAT_MEMORY(conversation_id, sequence_id);
```

请根据您的数据库调整标识符的引用方式和行标识表达式（上文中的 `ctid`）。`ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY <timestamp>)` 模式可在每个受支持的引擎上重现现有的每次会话顺序。或者，由于对话记忆保存的是近期的会话上下文而非永久历史，您可以删除并使用更新后的 `schema-<platform>.sql` 脚本重新建表。

### 选项不可变性与默认值 {#_options_immutability_and_default_values}

#### 选项的严格不可变性 {#_strict_immutability_for_options}

选项类（如 `ChatOptions`、`EmbeddingOptions` 等）现在具有严格不可变性。
选项中的集合（如 `toolCallbacks`、`stopSequences`、`customHeaders`）现在存储为不可修改的集合。
此外，现在使用可为 null 的集合而不是空集合，以更好地表示值的缺失。

##### 影响 {#_impact_33}

- `ChatOptions#copy()` 和 `*Options#fromOptions(*Options)` 方法已被移除，因为选项现在是严格不可变的。
- 修改选项 getter 返回的集合将抛出 `UnsupportedOperationException`。

##### 迁移 {#_migration_29}

若要创建选项实例的修改副本，请使用 `mutate()` 方法代替 `copy()` 或 `fromOptions()`：

```java
// 之前
OllamaChatOptions options = originalOptions.copy();
options.setFoo("...");

// 之后
OllamaChatOptions options = originalOptions.mutate()
        .foo("...")
        .build();
```

#### 默认值移至选项构造函数 {#_default_values_moved_to_options_constructors}

选项的默认值（如默认模型名称、温度等）已从 `Model` 实现和 `*Properties` 配置类移至选项构造函数本身。
`*Properties` 类中的默认配置属性已被移除，因为不再需要它们，并且它们应与选项级别的默认值保持一致。

##### 影响 {#_impact_34}

- `ChatModel#getDefaultOptions()` 已弃用，推荐使用 `ChatModel#getOptions()`。
- 默认值不再在 `*Properties` 类中重复。

##### 迁移 {#_migration_30}

检索模型的默认选项时，使用 `getOptions()` 代替 `getDefaultOptions()`：

```java
// 之前
ChatOptions options = chatModel.getDefaultOptions();

// 之后
ChatOptions options = chatModel.getOptions();
```

#### 配置属性扁平化 {#_configuration_properties_flattening}

基于上述聊天配置的更改，所有其他模型（Embedding、Image、Audio、Moderation、OCR 等）的配置属性不再使用 `.options` 前缀。
例如，原先的 `spring.ai.openai.embedding.options.model` 现在为 `spring.ai.openai.embedding.model`。
针对 `.options` 变体提供了已弃用的配置属性，以确保更平滑的迁移体验。

##### 影响 {#_impact_35}

- `*Properties` 类中的 `getOptions()` 方法已被弃用。
- `*Properties` 中的嵌套 `Options` 类已被弃用。
- `toOptions()` 方法已从嵌套的 `Options` 类移动到根 `*Properties` 类。

##### 迁移 {#_migration_31}

更新您的 `application.properties` 或 `application.yml`，从属性键中移除 `.options` 部分。

```properties
# 之前
spring.ai.openai.embedding.options.model=text-embedding-3-small

# 之后
spring.ai.openai.embedding.model=text-embedding-3-small
```

在 Java 代码中，直接使用根属性类来访问选项或调用 `toOptions()`：

```java
// 之前
String model = properties.getOptions().getModel();
OpenAiEmbeddingOptions options = properties.getOptions().toOptions();

// 之后
String model = properties.getModel();
OpenAiEmbeddingOptions options = properties.toOptions();
```

#### 选项构建器中的 `N()` 重命名为 `n()` {#_renamed_n_to_n_in_options_builders}

各个 `*Options` 和配置属性类中的 `N()` 构建器方法已重命名为 `n()`，以符合 Java 命名约定。

##### 影响 {#_impact_36}

- 在这些构建器上调用 `.N(value)` 的任何 Java 代码都将无法编译。

##### 迁移 {#_migration_32}

更新代码以调用 `.n(value)`。

```java
// 之前
OpenAiChatOptions.builder().N(1).build();

// 之后
OpenAiChatOptions.builder().n(1).build();
```

### Ollama {#_ollama}

#### 重命名：`spring.ai.ollama.chat.think-option` 改为 `spring.ai.ollama.chat.think` {#_renamed_spring_ai_ollama_chat_think_option_to_spring_ai_ollama_chat_think}

`spring.ai.ollama.chat.think-option` 配置属性已重命名为 `spring.ai.ollama.chat.think`。

相应地更新您的 `application.properties` 或 `application.yml`：

```properties
# 之前
spring.ai.ollama.chat.think-option=true

# 之后
spring.ai.ollama.chat.think=true
```

### Minimax 专属支持被 Anthropic 支持取代 {#_minimax_dedicated_support_superseded_by_anthropic_support}

依照 [Minimax 官方建议](https://platform.minimax.io/docs/api-reference/text-anthropic-api)，原有的 Minimax 专属支持已被移除，推荐使用 Anthropic 支持。
请改用 Spring AI Anthropic 支持，将其配置为使用 `\https://api.minimax.io/anthropic` 基础 URL 和 MiniMax 模型。
不再支持 Embeddings。

### JSON 工具类重构 {#_json_utilities_refactoring}

#### 新增：`JsonHelper` 与更新后的 `JacksonUtils` {#_new_jsonhelper_and_updated_jacksonutils}

在 `spring-ai-commons` 中引入了一个新的 `JsonHelper` 类，作为执行 JSON 序列化和反序列化的规范方式。
它是可实例化的，并接受自定义的 `JsonMapper`，使得根据具体用例自定义 JSON 行为变得非常直接。
`JacksonUtils` 获得了一个新的 `getDefaultJsonMapper()` 静态方法，该方法返回一个共享且预配置的 `JsonMapper` 实例。

`JsonHelper` 集中管理了以前分散在 `JsonParser`、`ModelOptionsUtils` 和 `McpJsonParser` 中的 JSON 操作。
默认构造函数使用来自 `JacksonUtils.getDefaultJsonMapper()` 的共享映射器。
如果需要不同的序列化设置，请注入自定义的 `JsonMapper`：

```java
// 默认 — 使用来自 JacksonUtils 的共享 JsonMapper
JsonHelper jsonHelper = new JsonHelper();

// 自定义 — 提供您自己的 JsonMapper
JsonMapper myMapper = JsonMapper.builder()
    .addModule(new JavaTimeModule())
    .build();
JsonHelper customHelper = new JsonHelper(myMapper);
```

#### 已弃用：`JsonParser` {#_deprecated_jsonparser}

`JsonParser`（位于 `org.springframework.ai.util.json` 中）已弃用并将被移除。所有方法现在都委托给 `JsonHelper`。

##### 影响 {#_impact_37}

调用 `JsonParser` 方法的代码将在编译时看到弃用警告。

##### 迁移 {#_migration_33}

| 之前 | 之后 |
| --- | --- |
| `JsonParser.getJsonMapper()` | `JacksonUtils.getDefaultJsonMapper()` |
| `JsonParser.fromJson(json, MyType.class)` | `jsonHelper.fromJson(json, MyType.class)` |
| `JsonParser.fromJson(json, type)` | `jsonHelper.fromJson(json, type)` |
| `JsonParser.toJson(object)` | `jsonHelper.toJson(object)` |
| `JsonParser.toTypedObject(value, type)` | `jsonHelper.convertToTypedObject(value, type)` |

#### 移除：`ModelOptionsUtils` 中的 JSON 方法 {#_removed_json_methods_from_modeloptionsutils}

由于模型选项不再直接依赖 Jackson，`ModelOptionsUtils` 的以下成员已被移除。

| 移除的成员 | 替代项 |
| --- | --- |
| `ModelOptionsUtils.JSON_MAPPER` | `JacksonUtils.getDefaultJsonMapper()` |
| `ModelOptionsUtils.jsonToMap(String)` | `jsonHelper.fromJsonToMap(json)` |
| `ModelOptionsUtils.jsonToObject(String, Class<T>)` | `jsonHelper.fromJson(json, type)` |
| `ModelOptionsUtils.toJsonString(Object)` | `jsonHelper.toJson(object)` |
| `ModelOptionsUtils.toJsonStringPrettyPrinter(Object)` | `JacksonUtils.getDefaultJsonMapper().writerWithDefaultPrettyPrinter().writeValueAsString(object)` |
| `ModelOptionsUtils.getJsonSchema(Type, boolean)` | `JsonSchemaUtils.getJsonSchema(type, toUpperCase)` |
| `ModelOptionsUtils.getJsonSchema(Type)` | `JsonSchemaUtils.getJsonSchema(type)` |
| `ModelOptionsUtils.toUpperCaseTypeValues(ObjectNode)` | `JsonSchemaUtils.toUpperCaseTypeValues(node)` |

##### 影响 {#_impact_38}

引用已移除字段或方法的代码将无法通过编译。

##### 迁移 {#_migration_34}

```java
// 之前
import org.springframework.ai.model.ModelOptionsUtils;

Map<String, Object> map = ModelOptionsUtils.jsonToMap(jsonString);
String json = ModelOptionsUtils.toJsonString(myObject);
JsonMapper mapper = ModelOptionsUtils.JSON_MAPPER;

// 之后
import org.springframework.ai.util.JsonHelper;
import org.springframework.ai.util.JacksonUtils;

private static final JsonHelper jsonHelper = new JsonHelper();

Map<String, Object> map = jsonHelper.fromJsonToMap(jsonString);
String json = jsonHelper.toJson(myObject);
JsonMapper mapper = JacksonUtils.getDefaultJsonMapper();
```

#### 移除：`McpJsonParser` {#_removed_mcpjsonparser}

`McpJsonParser`（位于 `org.springframework.ai.mcp.annotation.method.tool.utils` 中）已被删除。
其功能现已由 `JsonHelper` 涵盖。

##### 迁移 {#_migration_35}

| 之前 | 之后 |
| --- | --- |
| `McpJsonParser.toMap(object)` | `jsonHelper.convertToMap(object)` |
| `McpJsonParser.fromMap(map, MyType.class)` | `jsonHelper.convertFromMap(map, MyType.class)` |
| `McpJsonParser.fromMap(map, typeReference)` | `jsonHelper.convertFromMap(map, parameterizedTypeReference)` |

### MCP 启发 API：`TypeReference` 被 `ParameterizedTypeReference` 取代 {#_mcp_elicitation_api_typereference_replaced_by_parameterizedtypereference}

在 `McpAsyncRequestContext` 和 `McpSyncRequestContext` 中，先前接受 `tools.jackson.core.type.TypeReference<T>` 的 `elicit(…)` 重载现在接受 `org.springframework.core.ParameterizedTypeReference<T>`。

#### 影响 {#_impact_39}

使用 Jackson `TypeReference` 调用这些方法的任何代码都将无法编译。

受影响的方法签名：

- `McpAsyncRequestContext.elicit(TypeReference<T>)`
- `McpAsyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`
- `McpSyncRequestContext.elicit(TypeReference<T>)`
- `McpSyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`

#### 迁移 {#_migration_36}

将 Jackson 的 `TypeReference` 匿名类替换为 Spring 的 `ParameterizedTypeReference` 匿名类：

```java
// 之前
import tools.jackson.core.type.TypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new TypeReference<Map<String, Object>>() {});

// 之后
import org.springframework.core.ParameterizedTypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new ParameterizedTypeReference<Map<String, Object>>() {});
```

相同的更改适用于 `McpSyncRequestContext`：

```java
// 之前
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new TypeReference<Person>() {});

// 之后
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new ParameterizedTypeReference<Person>() {});
```

### Google GenAI Embedding：`GoogleGenAiEmbeddingConnectionDetails` 包变更 {#_google_genai_embedding_googlegenaiembeddingconnectiondetails_package_change}

`GoogleGenAiEmbeddingConnectionDetails` 已从 `org.springframework.ai.google.genai`
移动到 `org.springframework.ai.google.genai.embedding`。

#### 影响 {#_impact_40}

直接导入 `GoogleGenAiEmbeddingConnectionDetails` 的任何代码都将无法编译。

#### 迁移 {#_migration_37}

更新 import 语句：

```java
// 之前
import org.springframework.ai.google.genai.GoogleGenAiEmbeddingConnectionDetails;

// 之后
import org.springframework.ai.google.genai.embedding.GoogleGenAiEmbeddingConnectionDetails;
```

### ChatClient 工具调用 {#_chatclient_tool_calling}

#### 自动注册 `ToolCallingAdvisor` {#_automatic_toolcallingadvisor_registration}

`ChatClient` 现在始终在 Advisor 链中自动注册 `ToolCallingAdvisor`（除非显式禁用），因此无论工具是通过静态配置还是由另一个 Advisor 在运行时注入，模型请求的工具调用都会被自动处理。

##### 影响 {#_impact_41}

已经显式添加 `ToolCallingAdvisor` 的现有代码将使该 Advisor 在链中出现两次 — 一次来自显式添加，另一次来自自动注册。

##### 迁移 {#_migration_38}

从链中移除显式的 `ToolCallingAdvisor`，由自动注册接管。如果需要自定义配置，可以在构建 `ChatClient` 时提供一个预配置的 `ToolCallingAdvisor.Builder`（参见[自定义默认的 ToolCallingAdvisor](./api/chatclient.md#_customizing_the_default_toolcallingadvisor) 小节），或者禁用自动注册并手动注册 Advisor：

```java
// 之前 — 手动注册
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(ToolCallingAdvisor.builder().build())
    .call().content();

// 之后 — 自动注册自动处理；不需要显式 Advisor
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .call().content();

// 或者，为了保持完全控制，显式禁用自动注册
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(
        AdvisorParams.toolCallingAdvisorAutoRegister(false),
        ToolCallingAdvisor.builder().build()
    )
    .call().content();
```

#### 新增：`ToolAdvisor` 标记接口 {#_new_tooladvisor_marker_interface}

添加了 `ToolAdvisor` 标记接口。`ToolCallingAdvisor` 实现了它。`DefaultChatClient` 会检查该标记以决定是否自动注册 `ToolCallingAdvisor` — 如果链中的任何 Advisor 已经实现了 `ToolAdvisor`，则跳过自动注册。

掌握工具调用生命周期的自定义 Advisor 应实现 `ToolAdvisor`，以防止自动添加重复的 `ToolCallingAdvisor`。

#### 新增：`MemoryAdvisor` 标记接口 {#_new_memoryadvisor_marker_interface}

添加了 `MemoryAdvisor` 标记接口。`BaseChatMemoryAdvisor` 现在扩展了它。`DefaultChatClient` 使用此标记检测下游的记忆 Advisor，并在其存在时禁用 `ToolCallingAdvisor` 的内部会话历史记录。

未扩展 `BaseChatMemoryAdvisor` 但应与工具调用自动注册逻辑集成的自定义记忆 Advisor 应实现 `MemoryAdvisor`。

#### 新增：用于自定义 `ToolCallingAdvisor` 配置的 `ChatClient.builder()` 重载 {#_new_chatclient_builder_overload_for_custom_toolcallingadvisor_configuration}

新增了一个 5 参数的 `ChatClient.builder()` 静态方法和匹配的 `DefaultChatClientBuilder` 构造函数，接受 `ToolCallingAdvisor.Builder<?>` 以配置自动注册期间使用的 Advisor：

```java
ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(myToolCallingManager))
    .build();
```

Spring Boot 用户应优先考虑以下方式之一：

- 设置 `spring.ai.chat.client.tool-calling.advisor-order` 以控制 Advisor 在链中的位置。
- 声明一个 `ToolCallingAdvisor.Builder<?>` Bean 来完全替换自动配置的构建器（通过 `@ConditionalOnMissingBean` 抑制）。

#### 移除：`ChatClient` 上的 `ToolSpec` Consumer API {#_removed_toolspec_consumer_api_on_chatclient}

`tools(Consumer<ToolSpec>)` / `defaultTools(Consumer<ToolSpec>)` API 以及 `ChatClient.ToolSpec` 接口已被移除。`tools(Object…)` / `defaultTools(Object…)` 方法现在直接接受 `ToolCallback`、`ToolCallbackProvider`、带有 `@Tool` 注解的 POJO 实例，以及上述任何类型的集合或数组。上下文通过专用的 `toolContext()` / `defaultToolContext()` 方法单独设置。

##### 迁移 {#_migration_39}

```java
// 之前
chatClient.prompt()
    .tools(t -> t.callbacks(myCallback).context("tenantId", "acme"))
    .call().content();

// 之后
chatClient.prompt()
    .tools(myCallback)
    .toolContext(Map.of("tenantId", "acme"))
    .call().content();
```

`ChatClientRequestSpec` 上的各个 `toolCallbacks()` 方法以及 `ChatClient.Builder` 上的 `defaultToolCallbacks()` 已弃用，推荐使用 `tools(Object…)` / `defaultTools(Object…)`。

#### 变更：`MethodToolCallbackProvider` 抛出 `IllegalArgumentException` 代替 `IllegalStateException` {#_changed_methodtoolcallbackprovider_throws_illegalargumentexception_instead_of_illegalstateexception}

`MethodToolCallbackProvider` 现在在以下两种情况下抛出 `IllegalArgumentException`（而不是 `IllegalStateException`）：

- 工具对象没有带有 `@Tool` 注解的方法时。
- 多个工具对象生成具有重复名称的回调时。

##### 影响 {#_impact_42}

必须更新从 `MethodToolCallbackProvider` 捕获 `IllegalStateException`（直接或通过 `ToolCallbacks.from()`）的代码。

```java
// 之前
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalStateException e) { ... }

// 之后
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalArgumentException e) { ... }
```

#### 移除：Spring Bean 工具解析 (`SpringBeanToolCallbackResolver`) {#_removed_spring_bean_tool_resolution_springbeantoolcallbackresolver}

`SpringBeanToolCallbackResolver` 以及声明裸 `Function` / `Supplier` / `Consumer` Bean 并通过 `toolNames()` 按名称引用的模式已被移除。`toolNames()` 方法已从所有聊天选项类和 `ChatClient` 中移除。

##### 迁移 {#_migration_40}

直接声明 `ToolCallback` Bean，而不是原始的函数式 Bean：

```java
// 之前 — 运行时按名称解析的裸 Function Bean
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}

// 之后 — 显式的 ToolCallback Bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}
```

然后直接使用 `tools()` 注册该 Bean：

```java
chatClient.prompt("What's the weather like in Copenhagen?")
    .tools(currentWeather)
    .call().content();
```

或者，使用带有 `@Tool` 注解的方法实现声明式方案（参见[工具 API](./api/tools.md)）。

### Cloud Bindings {#_cloud_bindings}

为 [github.com/spring-cloud/spring-cloud-bindings](https://github.com/spring-cloud/spring-cloud-bindings) 提供集成的 `spring-ai-spring-cloud-bindings` 模块已被移除。

### BeanOutputConverter JSON Schema 生成 {#_beanoutputconverter_json_schema_generation}

`BeanOutputConverter` 现在将 JSON Schema 生成委托给 `JsonSchemaGenerator`，使结构化输出转换与工具调用使用的 JSON Schema 行为保持一致。

#### 影响 {#_impact_43}

- 在其主构造函数中属于可选的 Kotlin 属性（可空或声明了默认值）不再包含在 JSON Schema 的 `required` 数组中。
- 使用 `@JsonProperty(required = false)` 注解的属性，包括未指定 `required` 的 `@JsonProperty` 声明，不再被视为必需属性。
- 生成的架构现在包含针对基本类型的 OpenAPI 风格 `format` 提示（例如 `int` 对应 `int32`，`long` 对应 `int64`，`LocalDateTime` 对应 `date-time`），与工具调用使用的格式约定相匹配。
- `BeanOutputConverter.postProcessSchema(JsonNode)` 扩展点已被移除。重写此方法的自定义子类将无法编译。

#### 迁移 {#_migration_41}

若要自定义 JSON Schema 生成，请重写 `BeanOutputConverter.generateSchema()`。子类可以通过委托给 `super.generateSchema()` 来对默认架构进行后处理。

```java
// 之前
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected void postProcessSchema(JsonNode schema) {
        // 修改 schema
    }
}

// 之后
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected String generateSchema() {
        String schema = super.generateSchema();
        // 对 schema 进行后处理
        return schema;
    }
}
```

### Azure Cosmos DB 支持 {#_azure_cosmos_db_support}

Azure Cosmos DB 向量存储（`spring-ai-azure-cosmos-db-store`）和对话记忆仓库（`spring-ai-model-chat-memory-repository-cosmos-db`）模块，连同其对应的自动配置和 starters，已从 Spring AI 项目中移除。

Azure Cosmos DB 支持现在作为由 Azure Cosmos DB 团队维护的外部模块提供。
有关文档和依赖项坐标，请参见 [azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html)。

### MCP SDK 破坏性变更：必填字段 {#_mcp_sdk_breaking_changes_required_fields}

MCP SDK 在紧凑型记录构造函数中通过 `Assert.notNull()` 将以前的可选字段强制要求在构建时提供。

#### 破坏性变更：`CreateMessageResult` — `model` 现在为必填项 {#_breaking_createmessageresult_model_now_required}

```java
// 之前
CreateMessageResult.builder()
    .content(TextContent.builder(response).build())
    .build();

// 之后
CreateMessageResult.builder(Role.ASSISTANT, response, modelHint)
    .build();
```

#### 破坏性变更：`CreateMessageRequest` — `maxTokens` 现在为必填项 {#_breaking_createmessagerequest_maxtokens_now_required}

```java
// 之前
CreateMessageRequest.builder()
    .messages(messages)
    .build();

// 之后
CreateMessageRequest.builder(messages, 500)
    .build();
```

#### 已弃用的构建器 API {#_deprecated_builder_apis}

以下无参构造函数和 `builder()` 方法已弃用，推荐使用预先要求强制实参的工厂方法：

| 已弃用 | 替代项 |
| --- | --- |
| `new TextContent(text)` | `TextContent.builder(text).build()` |
| `new ReadResourceResult(contents)` | `ReadResourceResult.builder(contents).build()` |
| `new GetPromptResult(description, messages)` | `GetPromptResult.builder(messages).description(description).build()` |
| `new ProgressNotification(token, progress, total, message)` | `ProgressNotification.builder(token, progress).total(total).message(message).build()` |
| `LoggingMessageNotification.builder()` | `LoggingMessageNotification.builder(level, data)` |
| `ElicitRequest.builder()` | `ElicitRequest.builder(message, requestedSchema)` |
| `CallToolRequest.builder()` | `CallToolRequest.builder(name)` |

### 可观测性 (Observability) {#_observability}

#### 工具调用 (Tool Calling) {#_tool_calling_2}

为工具调用操作生成的观测指标发生了如下变化：

- Span 名称改为 `execute_tool <tool-name>`，代替了原先的 `tool_call <tool-name>`。
- 指标/Span 特性 `gen_ai.operation.name` 的值改为 `execute_tool`，代替了原先的 `framework`。
- 引入了新的 `spring.ai.tool.type` 指标/Span 特性来捕获工具类型（例如 `function`）。
- 引入了新的 `spring.ai.tool.call.id` Span 特性来捕获由聊天模型标识的工具调用 ID。

### 已移除的模块 {#_removed_modules}

#### `spring-ai-hanadb-store` 模块移除 {#_spring_ai_hanadb_store_module_removal}

`spring-ai-hanadb-store` 模块已从 Spring AI 中***移除***。

### 对话记忆 Advisors：会话 ID (Conversation ID) 现在为必填项 {#_chat_memory_advisors_conversation_id_is_now_required}

对于内置的记忆 Advisor（`MessageChatMemoryAdvisor` 和 `VectorStoreChatMemoryAdvisor`），会话 ID 不再是可选项。
通过这些 Advisor 进行的每次调用都必须通过 Advisor 上下文提供 `ChatMemory.CONVERSATION_ID`。
如果该值缺失或为 `null`，Advisor 将立即抛出 `IllegalArgumentException`。

#### 移除：`ChatMemory.DEFAULT_CONVERSATION_ID` {#_removed_chatmemory_default_conversation_id}

常量 `ChatMemory.DEFAULT_CONVERSATION_ID`（值为 `"default"`）已从 `ChatMemory` 接口中移除。

##### 影响 {#_impact_44}

引用此常量的代码将无法编译。

##### 迁移 {#_migration_42}

将对 `ChatMemory.DEFAULT_CONVERSATION_ID` 的任何引用替换为显式的会话 ID 字符串或从您的会话/用户上下文派生的值。

```java
// 之前
String conversationId = ChatMemory.DEFAULT_CONVERSATION_ID;

// 之后
String conversationId = "my-conversation-id";
```

#### 移除：记忆 Advisors 上的 `.conversationId()` 构建器方法 {#_removed_conversationid_builder_method_on_memory_advisors}

`.conversationId(String)` 构建器方法已从 `MessageChatMemoryAdvisor.Builder` 和 `VectorStoreChatMemoryAdvisor.Builder` 中移除。
不再支持在构建时设置默认会话 ID。

##### 影响 {#_impact_45}

在这些构建器上调用 `.conversationId()` 的代码将无法编译。

##### 迁移 {#_migration_43}

移除 `.conversationId()` 构建器调用，并在调用时始终通过 Advisor 上下文使用 `ChatMemory.CONVERSATION_ID` 提供会话 ID：

```java
// 之前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .conversationId("my-session")
        .build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .call()
    .content();

// 之后
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, "my-session"))
    .call()
    .content();
```

#### 变更：`BaseChatMemoryAdvisor.getConversationId()` 签名 {#_changed_basechatmemoryadvisor_getconversationid_signature}

默认方法 `BaseChatMemoryAdvisor.getConversationId(Map, String)` 已替换为 `getConversationId(Map)`。

##### 影响 {#_impact_46}

重写或调用双参数形式的自定义 Advisor 实现将无法编译。

##### 迁移 {#_migration_44}

将重写和调用点更新为单参数形式。在调用该方法之前，确保上下文中始终包含 `ChatMemory.CONVERSATION_ID`。

```java
// 之前
String conversationId = getConversationId(context, this.defaultConversationId);

// 之后
String conversationId = getConversationId(context); // 如果缺少 CONVERSATION_ID 则抛出异常
```

### 移除：`PromptChatMemoryAdvisor` {#_removed_promptchatmemoryadvisor}

`PromptChatMemoryAdvisor` 已被移除。请使用 `MessageChatMemoryAdvisor` 作为替代。

#### 影响 {#_impact_47}

导入或引用 `PromptChatMemoryAdvisor` 的代码将无法编译。

#### 迁移 {#_migration_45}

使用 `MessageChatMemoryAdvisor` 替换 `PromptChatMemoryAdvisor`。构建器 API 完全相同。
`MessageChatMemoryAdvisor` 不是将记忆作为纯文本注入到系统提示词中，而是将对话历史作为聊天消息直接包含在提示词中。

```java
// 之前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(PromptChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 之后
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

### ChatClient 选项现在需要构建器 {#_chatclient_options_now_require_a_builder}

使用 `ChatClient` 时，`.options()` / `.defaultOptions()` 方法现在接受 `ChatOptions.Builder`（或任何特定于提供商的构建器子类型），而不是完全构建好的 `ChatOptions` 实例。
此更改由方法的泛型类型约束 `<B extends ChatOptions.Builder<?>>` 在编译时强制执行。

在调用第一个 Advisor 之前，选项构建器会与模型的默认选项合并，因此仅您显式设置的字段会覆盖默认值。

```java
// 之前 — 传递已构建的 ChatOptions 实例（在 ChatClient 中无法再编译）
ChatOptions opts = AnthropicChatOptions.builder()
    .maxTokens(100)
    .temperature(0.7)
    .build();
String response = chatClient.prompt("Tell me a joke")
    .options(opts)
    .call().content();

// 之后 — 直接传递构建器
String response = chatClient.prompt("Tell me a joke")
    .options(AnthropicChatOptions.builder()
        .maxTokens(100)
        .temperature(0.7))
    .call().content();
```

::: info
此限制仅适用于 `ChatClient`。直接调用 `ChatModel.call(Prompt)` 时，Prompt 必须携带模型所期望的具体类型的完整构建的 `ChatOptions` 实例（*例如* `AnthropicChatModel` 对应 `AnthropicChatOptions`）。`ChatModel` ***不会***合并选项：如果 `Prompt.getOptions()` 非空，则按原样使用；如果为 `null`，则改用模型自身的默认选项。在 `ChatModel` 级别不会发生部分合并。
:::

#### 从公共 API 中移除 `buildRequestPrompt` {#_buildrequestprompt_removed_from_public_api}

`buildRequestPrompt` 方法不再是公共 API 的一部分。
它之前是因疏忽而暴露的，现已恢复为其私有或包私有可见性。

### OpenAI Java SDK 过渡 {#_openai_java_sdk_transition}

在 `spring-ai-openai` 模块中，Spring AI 底层针对所有 OpenAI 模型（Chat、Embeddings、Image、Audio Speech、Audio Transcription 和 Moderation）现在均使用官方的 `openai-java` SDK。

这种过渡应该是无缝的，对于 `spring-ai-openai` 模块的现有用户而言，***预计不会产生重大破坏性变更***。
所有属性（带有 `spring.ai.openai.*` 前缀）、构建器和选项均保持完好。现有的 `extraBody` 配置参数透明地映射到底层 `openai-java` SDK 中的 `additionalBodyProperties`。

#### `spring-ai-azure-openai` 模块移除 {#_spring_ai_azure_openai_module_removal}

`spring-ai-azure-openai` 模块（及其相关的 Spring Boot starter `spring-ai-starter-model-azure-openai` 和自动配置 `spring-ai-autoconfigure-model-azure-openai`）已从 Spring AI 中***移除***。

现有用户应改用 `spring-ai-openai` 模块（及相关的 starter 和自动配置），并相应地调整类名（例如移除 `Azure` 前缀）和配置属性。

#### `spring-ai-openai-sdk` 模块移除 {#_spring_ai_openai_sdk_module_removal}

`spring-ai-openai-sdk` 模块（及其相关的 Spring Boot starter `spring-ai-starter-model-openai-sdk` 和自动配置 `spring-ai-autoconfigure-model-openai-sdk`）已从 Spring AI 中***移除***。

现有用户应改用 `spring-ai-openai` 模块（及相关的 starter 和自动配置），并相应地调整类名（例如移除 `Sdk` 后缀）和配置属性。

#### `spring-ai-oci-genai` 模块移除 {#_spring_ai_oci_genai_module_removal}

相关模块现可在 [github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle](https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle) 找到。

### MCP Java SDK 升级至 2.0.0 {#_mcp_java_sdk_upgraded_to_2_0_0}

Spring AI 2.0.0 将 MCP Java SDK 从 `1.1.x` 升级至 `2.0.0`。此版本在 SDK 级别引入了若干破坏性变更，可能会影响直接与 MCP 类型交互的应用程序。

#### 服务端工具输入校验默认启用 {#_server_side_tool_input_validation_enabled_by_default}

MCP 服务器现在会在调用工具处理程序之前，根据工具的 JSON Schema 验证传入的工具实参。
验证失败会生成 `isError=true` 的 `CallToolResult` 以及描述性的错误信息。

##### 影响 {#_impact_48}

此前接受宽松类型或缺失工具实参的现有 MCP 服务器，现在可能会向发送不符合规范实参的客户端返回验证错误。

##### 迁移 {#_migration_46}

确保您的工具定义携带准确的 JSON Schema，并且所有客户端发送符合规范的实参。
若要禁用验证并恢复 2.0 之前的行为，请在服务器构建器上设置 `validateToolInputs(false)`：

```java
McpServer.sync(transportProvider)
    .validateToolInputs(false)
    .tool(myTool, handler)
    .build();
```

::: info
使用 `@McpTool` 注解时，Spring AI 会自动根据方法形参生成 JSON Schema。这些架构与内置验证器兼容，不需要额外的操作。
:::

#### `Tool.inputSchema` 从 `JsonSchema` 改为 `Map<String, Object>` {#_tool_inputschema_changed_from_jsonschema_to_map}

`McpSchema.Tool.inputSchema()`（以及 `outputSchema()`）现在返回 `Map<String, Object>`，而不是先前的 `JsonSchema` 记录。
这允许任意 JSON Schema 方言关键字（`$ref`、`unevaluatedProperties`、供应商扩展）完整往返而不会被裁剪。

##### 影响 {#_impact_49}

将 `tool.inputSchema()` 作为 `JsonSchema` 对象使用的代码将无法编译。

##### 迁移 {#_migration_47}

切换为 `Map<String, Object>`：

```java
// 之前
McpSchema.JsonSchema schema = tool.inputSchema();

// 之后
Map<String, Object> schema = tool.inputSchema();
```

通过 `McpSchema.Tool.Builder` 构建工具时，已弃用的 `inputSchema(JsonSchema)` 辅助方法仍可用于向后兼容，但推荐使用 `inputSchema(Map)` 或 `inputSchema(McpJsonMapper, String)`。

::: info
使用 `@McpTool` 注解或 Spring AI 的 `SyncMcpToolProvider` / `AsyncMcpToolProvider` 的应用程序不受影响 — Spring AI 在内部处理架构生成。
:::

#### 从 HTTP 客户端传输中移除 `Builder.customizeRequest()` {#_builder_customizerequest_removed_from_http_client_transports}

已弃用的 `Builder.customizeRequest()` 方法已从 `HttpClientSseClientTransport.Builder` 和 `HttpClientStreamableHttpTransport.Builder` 中移除。

##### 影响 {#_impact_50}

在这些构建器类型上直接调用 `.customizeRequest()` 的任何代码都将无法编译。

##### 迁移 {#_migration_48}

将 `customizeRequest()` 替换为 `httpRequestCustomizer()`（同步）或 `asyncHttpRequestCustomizer()`（异步）：

```java
// 之前
HttpClientSseClientTransport.builder(baseUrl)
    .customizeRequest(req -> req.header("Authorization", "Bearer token"))
    .build();

// 之后
HttpClientSseClientTransport.builder(baseUrl)
    .httpRequestCustomizer(req -> req.header("Authorization", "Bearer token"))
    .build();
```

::: info
如果您已经迁移到 `McpClientCustomizer<B>` API，则无需进一步操作。
:::

#### 密封的 MCP Schema 接口已被解除密封 {#_sealed_mcp_schema_interfaces_removed}

以下接口不再为 `sealed`：
`McpSchema.JSONRPCMessage`、`McpSchema.Request`、`McpSchema.Result`、`McpSchema.Notification`、
`McpSchema.ResourceContents`、`McpSchema.CompleteReference` 和 `McpSchema.Content`。

##### 影响 {#_impact_51}

依赖密封层次结构实现穷尽性的、针对这些类型的穷尽式 `switch` 表达式，在没有 `default` 分支的情况下将无法再编译。

##### 迁移 {#_migration_49}

对针对这些类型的任何穷尽式 `switch` 添加 `default` 分支：

```java
// 之前（当 McpSchema.Content 为 sealed 时不需要 default）
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
};

// 之后
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
    default -> throw new IllegalArgumentException("Unknown content type: " + content);
};
```

::: info
这一更改不太可能影响通过注解或 Spring AI 更高层抽象与 MCP 交互的大多数 Spring AI 用户。
:::

### `Usage` 上统一的缓存用量指标 {#_unified_cache_usage_metrics_on_usage}

`org.springframework.ai.chat.metadata.Usage` 接口获得了两个默认方法：`getCacheReadInputTokens()` 和 `getCacheWriteInputTokens()`。当提供商未报告对应值时，两者均返回 `null`。

Anthropic、Bedrock Converse、OpenAI 和 Google GenAI 会填充它们：Anthropic 和 Bedrock 同时填充读写用量，OpenAI 和 Google 仅填充缓存读取用量。

转换为原生类型或读取提供商特定元数据键来获取这些数值的代码，可以切换为调用接口方法。有关示例，请参见 [Prompt 缓存用量指标](./api/usage-handling.md#_prompt_cache_usage_metrics)。

### Anthropic 模块 {#_anthropic_module}

`spring-ai-anthropic` 现在基于 `com.anthropic:anthropic-java` 构建，而不是手动编写的 `RestClient` / `WebClient` 实现。

对于大多数应用程序，该更改是透明的。保留了 Maven 构件、`spring.ai.anthropic.*` 配置以及 `AnthropicChatModel` / `AnthropicChatOptions` / `ChatClient` API，通过 `ChatClient` 或 `ChatModel.call(Prompt)` 调用的代码不需要更新。

从 `org.springframework.ai.anthropic.api` 导入、使用 `AnthropicApi` 参数构造 `AnthropicChatModel` 或依赖旧的 `maxTokens` 默认值的代码确实需要特别注意。

#### 影响 {#_impact_52}

- `org.springframework.ai.anthropic.api.AnthropicApi` 及其所有嵌套记录类型（`ChatCompletionRequest`、`ContentBlock`、`Tool`、`ToolChoice*`、流式事件记录）已不复存在。引用这些内容的代码将无法编译。
- 公共构造函数 `AnthropicChatModel(AnthropicApi, AnthropicChatOptions, …)` 已不复存在。请使用 `AnthropicChatModel.builder()`。
- `AnthropicChatOptions#maxTokens` 默认值从 `500` 改为 `4096`。达到旧上限的响应现在将运行更长时间，Token 使用量也会相应增加。
- `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker` 和 `CacheEligibilityResolver` 已从 `api`（及 `api.utils`）移至根包 `org.springframework.ai.anthropic`。
- `AnthropicCacheType`、`StreamHelper` 和 `metadata.AnthropicRateLimit` 已被移除；直接使用等效的 SDK 类型（`CacheControlEphemeral`、`AsyncStreamResponse<RawMessageStreamEvent>`、`RateLimitException`）。
- `CitationDocument` 已重命名为 `AnthropicCitationDocument`。
- `com.anthropic:anthropic-java` 将 `com.squareup.okhttp3:okhttp` 传递性地引入类路径。

#### 迁移 {#_migration_50}

为移动后的缓存和引文类更新 import：

| 之前 | 之后 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy`（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）和 `AnthropicCacheTtl`（`FIVE_MINUTES`、`ONE_HOUR`）保留相同的枚举值。

将直接使用构造函数的做法替换为使用构建器：

```java
// 之前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi, options);

// 之后
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(options)
    .build();
```

如果您过去依赖 `500` 个 Token 的默认值来控制成本，请显式进行设置：

```java
AnthropicChatOptions.builder()
    .maxTokens(500)
    // ...
    .build();
```

[将 Anthropic 模块迁移至官方 Java SDK](./api/chat/anthropic-migration.md) 涵盖了其余内容：直接 SDK 访问、流式传输行为、Prompt 缓存、引文以及移除的类型。

#### 新增聊天选项 {#_new_chat_options}

`spring-ai-anthropic` 还增加了四个新的聊天选项。每个选项的完整参考位于 [Anthropic Chat](./api/chat/anthropic-chat.md)；主要亮点：

| 选项 | 新增内容 |
| --- | --- |
| 思考展示 | `thinkingEnabled` / `thinkingAdaptive` 构建器上的 `Display.SUMMARIZED` 和 `Display.OMITTED`，以便 Claude 可以在不暴露完整思考过程的情况下使用思考预算。 |
| 服务等级 | 适用于 Anthropic 优先容量等级的 `AnthropicServiceTier.AUTO` / `STANDARD_ONLY`。属性为 `spring.ai.anthropic.chat.service-tier`。 |
| 内置网页搜索 | `AnthropicWebSearchTool` 允许 Claude 在请求期间搜索 Web。属性位于 `spring.ai.anthropic.chat.web-search-tool.*` 下。 |
| 推理地理区域 | 用于数据驻留路由的 `inferenceGeo("us")` 或 `inferenceGeo("eu")`。属性为 `spring.ai.anthropic.chat.inference-geo`。 |

::: info
如果您是从 `1.1.x`（或 `1.0.x`）升级，请参阅[将 Anthropic 模块迁移至官方 Java SDK](./api/chat/anthropic-migration.md) 获取完整的 `RestClient` → SDK 过渡指南。
:::

### MCP 注解迁移至 Spring AI {#_mcp_annotations_migrated_into_spring_ai}

`org.springaicommunity:mcp-annotations` 外部库已作为 `mcp-annotations` 模块的依赖项被移除。
其类现在作为 Spring AI 本身的一部分存在于新的包结构下。

#### 影响 {#_impact_53}

- 所有 MCP 注解和提供者类都具有新的完全限定名称。
- Spring AI 不再传递性地提供 `org.springaicommunity:mcp-annotations` 构件。
- 从 `org.springaicommunity.mcp.*` 导入的任何代码都将无法编译。

#### 包重命名 {#_package_rename}

| 旧包名 | 新包名 |
| --- | --- |
| `org.springaicommunity.mcp.annotation.*` | `org.springframework.ai.mcp.annotation.*` |
| `org.springaicommunity.mcp.method.*` | `org.springframework.ai.mcp.annotation.method.*` |
| `org.springaicommunity.mcp.provider.*` | `org.springframework.ai.mcp.annotation.provider.*` |

#### 迁移 {#_migration_51}

更新应用程序代码中的所有 import：

```java
// 之前
import org.springaicommunity.mcp.annotation.McpTool;
import org.springaicommunity.mcp.annotation.McpPrompt;
import org.springaicommunity.mcp.annotation.McpResource;
import org.springaicommunity.mcp.annotation.McpSampling;
import org.springaicommunity.mcp.provider.tool.SyncMcpToolProvider;
import org.springaicommunity.mcp.provider.prompt.AsyncMcpPromptProvider;

// 之后
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpPrompt;
import org.springframework.ai.mcp.annotation.McpResource;
import org.springframework.ai.mcp.annotation.McpSampling;
import org.springframework.ai.mcp.annotation.provider.tool.SyncMcpToolProvider;
import org.springframework.ai.mcp.annotation.provider.prompt.AsyncMcpPromptProvider;
```

如果您将 `org.springaicommunity:mcp-annotations` 声明为直接 Maven 或 Gradle 依赖项，请将其移除 — 这些类现在由 Spring AI 的 `spring-ai-mcp-annotations` 模块提供。

#### 使用 OpenRewrite 进行自动化迁移 {#_automated_migration_with_openrewrite}

您可以使用提供的 OpenRewrite 方案自动执行所有 import 和依赖项更改。

从命令行应用 [`migrate-to-2-0-0-M3.yaml`](https://github.com/spring-projects/spring-ai/blob/main/src/rewrite/migrate-to-2-0-0-M3.yaml) 方案：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpAnnotations \
  -Dmaven.compiler.failOnError=false
```

该方案自动执行两项更改：

1. ***移除*** `org.springaicommunity:mcp-annotations` Maven 依赖项。
2. ***重写*** `.java` 文件中的所有 `import` 语句，使其指向新的 `org.springframework.ai.mcp.annotation.*` 包。

若要一次性运行所有 M3 迁移，请使用汇总方案 — 参见 [run-all-m3-migrations](#run-all-m3-migrations)。

### MCP Spring Transport 模块移至 Spring AI {#_mcp_spring_transport_modules_moved_to_spring_ai}

`mcp-spring-webflux` 和 `mcp-spring-webmvc` 传输模块不再由 MCP Java SDK 附带分发。从 Spring AI 2.0 开始，它们属于 Spring AI 项目本身的一部分。

#### 影响 {#_impact_54}

- 两个构件的 Maven Group ID 均已更改。
- 所有特定于 Spring 的传输类的 Java 包名均已更改。
- MCP Java SDK 版本要求从 `0.18.x` 提升至 `1.0.x`。

#### Maven 依赖 Group ID 变更 {#_maven_dependency_group_id_change}

**之前**

```xml
<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

**之后**

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

::: info
当使用 `spring-ai-bom` 或 Spring AI MCP starter（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）时，***无需指定显式版本*** — BOM 会自动管理它。
:::

#### Java 包重定向 {#_java_package_relocation}

所有特定于 Spring 的传输类均已移动到 `org.springframework.ai` 包下。

**服务端传输**

| 类 | 旧包名 | 新包名 |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**客户端传输**

| 类 | 旧包名 | 新包名 |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

#### 迁移 {#_migration_52}

更新您的 Java import：

```java
// 之前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 之后
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

::: info
如果您完全依赖通过 Spring AI starters 提供的 Spring Boot 自动配置，***则无需更改任何 Java 代码***。只需如上所述更新 `pom.xml`/`build.gradle` 依赖项坐标即可。
:::

有关完整的 MCP 传输迁移参考，请参见[升级至 Spring AI 2.0](./api/mcp/mcp-overview.md#_upgrading_to_spring_ai_2_0)。

#### 使用 OpenRewrite 进行自动化迁移 {#_automated_migration_with_openrewrite_2}

您可以使用提供的 OpenRewrite 方案自动执行所有 Maven 依赖项和 Java import 更改：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

::: warning
如果您的项目声明了 `io.modelcontextprotocol.sdk:mcp-spring-webflux` 或 `mcp-spring-webmvc` 且**未**指定显式 `<version>`（版本通过 BOM 管理），Maven 将拒绝解析 `pom.xml`，方案将无法运行。
请先手动预修补这些文件，然后再运行 OpenRewrite：
:::

```shell
# 第 1 步 – 直接修补 groupId，以便 Maven 能够加载模块
find . -name "pom.xml" -print0 \
  | xargs -0 perl -i -0pe \
    's{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webflux</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webflux</artifactId>}g;
     s{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webmvc</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webmvc</artifactId>}g'

# 第 2 步 – 运行 OpenRewrite 以迁移 Java import 和其余的 POM 更改
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

若要一次性运行所有 M3 迁移，请使用汇总方案 — 参见 [run-all-m3-migrations](#run-all-m3-migrations)。

### 整合 MCP Client Customizer API {#_mcp_client_customizer_api_consolidated}

`McpAsyncClientCustomizer` 和 `McpSyncClientCustomizer` 已被移除，并由单个泛型接口 `McpClientCustomizer<B>` 取代。

#### 影响 {#_impact_55}

- `McpAsyncClientCustomizer` 不再存在 — 实现该接口的任何 Bean 都会发生编译错误。
- `McpSyncClientCustomizer` 不再存在 — 实现该接口的任何 Bean 都会发生编译错误。
- `McpSyncClientConfigurer` 和 `McpAsyncClientConfigurer` 构造函数现在接受 `List<McpClientCustomizer<…>>` 代替旧的特定类型列表。
- 在基于 HttpClient 的传输自动配置（`SseHttpClientTransportAutoConfiguration`、`StreamableHttpHttpClientTransportAutoConfiguration`）中，SDK 级别的 `McpSyncHttpClientRequestCustomizer` 和 `McpAsyncHttpClientRequestCustomizer` Bean ***不再生效***。传输级别的自定义现在分别通过 `McpClientCustomizer<HttpClientSseClientTransport.Builder>` 和 `McpClientCustomizer<HttpClientStreamableHttpTransport.Builder>` 进行。

#### 迁移 {#_migration_53}

将您的 Customizer Bean 替换为新的泛型接口，由所需的 spec 或构建器类型进行参数化：

```java
// 之前
@Bean
public McpSyncClientCustomizer mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpAsyncClientCustomizer myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

// 之后
@Bean
public McpClientCustomizer<McpClient.SyncSpec> mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpClientCustomizer<McpClient.AsyncSpec> myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}
```

针对 HttpClient 传输自定义（此前通过 `McpSyncHttpClientRequestCustomizer` / `McpAsyncHttpClientRequestCustomizer` 完成）：

```java
// 之前
@Bean
public McpSyncHttpClientRequestCustomizer myRequestCustomizer() {
    return requestBuilder -> requestBuilder.header("Authorization", "Bearer token");
}

// 之后
@Bean
public McpClientCustomizer<HttpClientSseClientTransport.Builder> mySseTransportCustomizer() {
    return (name, builder) -> builder.httpRequestCustomizer(
        req -> req.header("Authorization", "Bearer token")
    );
}
```

#### 使用 OpenRewrite 进行自动化迁移 {#_automated_migration_with_openrewrite_3}

您可以使用提供的 OpenRewrite 方案自动执行 import 和类型更改：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpClientCustomizer \
  -Dmaven.compiler.failOnError=false
```

该方案自动执行以下更改：

1. ***替换*** `McpAsyncClientCustomizer` 和 `McpSyncClientCustomizer` import 为 `McpClientCustomizer`，并添加所需的 `import io.modelcontextprotocol.client.McpClient;`。
2. 将 `implements McpAsyncClientCustomizer` ***重写***为 `implements McpClientCustomizer<McpClient.AsyncSpec>`。
3. 将 `implements McpSyncClientCustomizer` ***重写***为 `implements McpClientCustomizer<McpClient.SyncSpec>`。
4. ***重写***所有其余的使用处（返回值类型、变量声明、形参类型）。

::: info
传输自动配置不再应用 `McpSyncHttpClientRequestCustomizer` 和 `McpAsyncHttpClientRequestCustomizer` Bean。将它们迁移到 `McpClientCustomizer<TransportBuilder>` 需要手动执行 — 目标构建器类型取决于您正在配置哪种传输（SSE 还是 Streamable HTTP）。
:::

若要一次性运行所有 M3 迁移，请使用汇总方案 — 参见 [run-all-m3-migrations](#run-all-m3-migrations)。

### MCP WebMvc 传输请求头规范化为小写 {#_mcp_webmvc_transport_headers_normalized_to_lowercase}

在 `WebMvcSseServerTransportProvider`、`WebMvcStatelessServerTransport` 和 `WebMvcStreamableServerTransportProvider` 中，传递给 `securityValidator.validateHeaders(headers)` 的 `Map<String, List<String>>` 现在已将所有请求头名称规范化为***小写***。

此前，请求头名称以原始 HTTP 大小写传递（例如 `"Authorization"`、`"Content-Type"`）。现在它们始终为小写（例如 `"authorization"`、`"content-type"`）。

#### 影响 {#_impact_56}

通过混合大小写名称查找请求头的自定义 `ServerTransportSecurityValidator` 实现将静默失败，无法找到对应的请求头。

#### 迁移 {#_migration_54}

更新 `ServerTransportSecurityValidator` 中的所有请求头名称查找以使用小写键：

```java
// 之前
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("Authorization");
    // ...
}

// 之后
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("authorization");
    // ...
}
```

### 从 ToolContext 中移除会话历史 {#_conversation_history_removed_from_toolcontext}

会话历史不再自动添加到 `ToolContext` 中。`ToolContext` 类中已移除了 `TOOL_CALL_HISTORY` 常量和 `getToolCallHistory()` 方法。

#### 影响 {#_impact_57}

- `ToolContext.TOOL_CALL_HISTORY` 常量已不复存在
- `ToolContext.getToolCallHistory()` 方法已不复存在
- 会话历史不再自动填充到 `ToolContext` 中

#### 为何做出此更改？ {#_why_this_change}

1. ***内存效率***：防止长对话中无限制的内存增长
2. ***关注点分离***：工具应该对其形参进行操作，而不是管理会话状态
3. ***架构对齐***：会话上下文属于 Advisor 级别，而不属于工具执行级别

#### 迁移 {#_migration_55}

如果您的应用程序需要会话历史管理，请使用 `ToolCallingAdvisor`：

**使用 ToolCallingAdvisor 管理会话历史**

```java
ChatClient chatClient = ChatClient.builder()
    .defaultAdvisors(
        ToolCallingAdvisor.builder()
            .conversationHistoryEnabled(true)  // 完整历史（默认）
            .build()
    )
    .build();
```

***ToolCallingAdvisor 的工作原理：***

`ToolCallingAdvisor` 在 Advisor 级别管理会话历史：

- ***conversationHistoryEnabled=true***（默认）：维护完整的会话历史，并在工具调用迭代之间发送给大语言模型 (LLM)，使 LLM 能够结合完整上下文综合得出结果
- ***conversationHistoryEnabled=false***：仅将最近的工具响应发送给 LLM（当 ChatMemory Advisor 单独管理历史记录时很有用）

***关键点：*** 会话历史由 **LLM** 用于理解上下文并制定回答，而不是由**工具**本身使用。工具仅接收其输入形参以及您显式提供的任何自定义上下文。

***工具中的自定义上下文：***

`ToolContext` 仍然可用于向工具传递自定义的、特定于应用程序的数据：

**向工具传递自定义上下文**

```java
ChatResponse response = chatClient.prompt()
    .user("What's the weather in SF?")
    .toolContext(Map.of("userId", "user123", "apiKey", "secret"))
    .call()
    .chatResponse();
```

***流程示例：***

1. 用户询问：“旧金山和洛杉矶的天气怎么样？”
2. LLM 请求工具调用：`getWeather(SF)` 和 `getWeather(LA)`
3. 工具仅携带自身形参执行（不含会话历史）
4. ToolCallingAdvisor 收集工具结果和会话历史
5. LLM 从 Advisor 接收会话上下文并进行综合：“旧金山的气温是 72°F，洛杉矶的气温是 85°F”

LLM 通过 Advisor 链感知完整会话，而不是通过 ToolContext。

#### 模型内部方法的访问级别更改为 private {#_the_access_level_of_model_internal_methods_changed_to_private}

- 模型类中的所有 `internalCall` 和 `internalStream` 方法均已更改为 `private`。

##### 影响 {#_impact_58}

- 直接调用 `xxxModel.internalCall` 或 `xxxModel.internalStream` 方法的代码将无法编译。

##### 迁移 {#_migration_56}

- 将对 `xxxModel.internalCall` 的所有调用替换为 `xxxModel.call`。
- 将对 `xxxModel.internalStream` 的所有调用替换为 `xxxModel.stream`。

  ```java
  // 之前
  ChatResponse response = model.internalCall(prompt, previousChatResponse);
  Flux<ChatResponse> responseFlux = model.internalStream(prompt, previousChatResponse);

  // 之后
  ChatResponse response = model.call(prompt);
  Flux<ChatResponse> responseFlux = model.stream(prompt);
  ```

### OpenSearch 依赖升级 {#_opensearch_dependencies_upgraded}

OpenSearch 向量存储依赖项已升级至更新版本：

- ***OpenSearch Java Client***：`2.23.0` → `3.6.0`
- ***OpenSearch Testcontainers***：`2.0.1` → `4.1.0`

#### 背景 {#_background}

为了兼容 Spring Boot 4.1.x，此次升级是必需的，Spring Boot 4.1.x 使用了 HttpClient5（`org.apache.httpcomponents.client5:httpclient5`）版本 5.6。此版本的 HttpClient 包含一项 gzip 内容格式化程序破坏性变更，需要升级 OpenSearch Java Client。有关详细信息，请参见 [OpenSearch Java PR #1851](https://github.com/opensearch-project/opensearch-java/pull/1851)。

#### 影响 {#_impact_59}

OpenSearch Java Client 3.x 引入了破坏性的 API 更改，会影响直接与原生 OpenSearch 客户端交互的自定义代码。

#### 迁移 {#_migration_57}

如果您通过 Spring AI 的 `VectorStore` 接口使用 OpenSearch 向量存储，则无需任何操作。此升级是透明的。

***Testcontainers 类重命名***：`OpensearchContainer` → `OpenSearchContainer`（遵循标准的骆驼拼写法）

Spring AI 的内部实现已更新以自动处理这些更改。

### AbstractFilterExpressionConverter：doSingleValue 现在为抽象方法 {#_abstractfilterexpressionconverter_dosinglevalue_is_now_abstract}

在 `AbstractFilterExpressionConverter`（由向量存储过滤表达式转换器使用）中，方法 `doSingleValue(Object value, StringBuilder context)` 已从具体方法更改为抽象方法。扩展 `AbstractFilterExpressionConverter` 的自定义向量存储实现现在必须显式实现此方法。

#### 影响 {#_impact_60}

- 任何扩展了 `AbstractFilterExpressionConverter` 且未重写 `doSingleValue()` 的自定义 `FilterExpressionConverter` 都将无法编译。
- 实现必须将单个过滤值（String、Number、Boolean、Date 等）转换为目标格式，并将其追加到提供的 `StringBuilder` 上下文中。

#### 迁移 {#_migration_58}

在自定义转换器中实现 `doSingleValue(Object value, StringBuilder context)`。您可以使用提供的静态辅助方法：

- ***基于 JSON 的过滤器***（例如 PostgreSQL JSONPath、Neo4j Cypher、Weaviate）：使用 `emitJsonValue(Object value, StringBuilder context)` 序列化带有适当引号和转义的值。
- ***基于 Lucene 的过滤器***（例如 Elasticsearch、OpenSearch、GemFire）：对字符串值使用 `emitLuceneString(String value, StringBuilder context)`，并根据存储的查询语法处理其他类型（数字、布尔值、日期）。
- ***其他格式***：实现您自己的逻辑并将结果追加到 `context`。

::: info
框架在调用 `doSingleValue` 之前会规范化值（例如将 ISO 日期字符串转换为 `Date`），因此您的实现接收到的是已经规范化的值。如果在标准流程之外构建表达式时需要相同的规范化，可以使用静态辅助方法 `normalizeDateString(Object)`。
:::

### MongoDB 对话记忆消息排序已修复 {#_mongodb_chat_memory_message_ordering_fixed}

`MongoChatMemoryRepository` 已修复为按消息发送顺序（从最旧到最新）返回消息，与其他所有对话记忆仓库实现保持一致。此前，它错误地以相反顺序（从最新到最旧）返回消息，这破坏了 LLM 的对话流程。

#### 影响 {#_impact_61}

如果您的应用程序正在使用 `MongoChatMemoryRepository` 并在代码中针对错误的顺序进行了临时处理（例如在检索后反转消息顺序），您需要移除该处理。

##### 迁移 {#_migration_59}

移除从 MongoDB 对话记忆检索后反转消息顺序的所有代码：

```java
// 之前（带有针对 bug 的临时处理）：
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
Collections.reverse(messages); // 移除此临时处理

// 之后（正确的排序）：
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
// 消息现在按时间先后顺序正确排列
```

所有对话记忆仓库现在均一致地按发送顺序（从最旧到最新）返回消息，这是 LLM 会话历史的预期格式。

### 开发期服务 (Development-time Services) {#_development_time_services}

- 对 MongoDB Atlas 的 Docker Compose 和 Testcontainers 支持现在由 Spring Boot MongoDB 模块原生提供。迁移应当是透明的，不需要任何代码更改。关于依赖项，您不再需要导入 `org.springframework.ai:spring-ai-spring-boot-testcontainers`。声明对 `org.springframework.boot:spring-boot-testcontainers` 的依赖就足够了。

### 移除了默认温度配置 {#_default_temperature_configuration_removed}

Spring AI 不再为聊天模型自动配置属性提供默认温度值。此前，Spring AI 为大多数聊天模型设置了默认温度 `0.7`。已移除此默认值，以便使用各个 AI 提供商的原生默认温度。

#### 影响 {#_impact_62}

如果您的应用程序未显式配置温度值并依赖于 Spring AI 的默认值 `0.7`，升级后可能会注意到不同的行为。实际的默认值现在将由各个 AI 提供商的 API 决定，具体情况可能有所不同：

- 某些提供商默认为 `1.0`
- 某些提供商默认为 `0.7`
- 某些提供商具有特定于模型的默认值

#### 迁移 {#_migration_60}

如果您想保持先前的行为，请在配置中显式设置温度：

```properties
# 针对 OpenAI 的示例
spring.ai.openai.chat.temperature=0.7

# 仅适用于 Spring AI 2.1.0 之前的 Anthropic；升级到 2.1.0 时请移除此属性。
spring.ai.anthropic.chat.temperature=0.7

# 针对 Azure OpenAI 的示例
spring.ai.azure.openai.chat.temperature=0.7
```

或者在构建请求时通过编程方式进行设置：

```java
ChatResponse response = chatModel.call(
    new Prompt("Your prompt here",
        OpenAiChatOptions.builder()
            .temperature(0.7)
            .build()));
```

## 升级至 1.1.0-RC1 {#upgrading-to-1-1-0-RC1}

### 破坏性变更 {#_breaking_changes}

#### 文本转语音 (TTS) API 迁移 {#_text_to_speech_tts_api_migration}

OpenAI 文本转语音实现已从特定于提供商的类迁移到共享接口。这使得编写可在多个 TTS 提供商（OpenAI、ElevenLabs 和未来的提供商）之间移植的代码成为可能。

##### 移除的类 {#_removed_classes}

以下已弃用的类已从 `org.springframework.ai.openai.audio.speech` 包中移除：

- `SpeechModel` → 使用 `TextToSpeechModel`（来自 `org.springframework.ai.audio.tts`）
- `StreamingSpeechModel` → 使用 `StreamingTextToSpeechModel`（来自 `org.springframework.ai.audio.tts`）
- `SpeechPrompt` → 使用 `TextToSpeechPrompt`（来自 `org.springframework.ai.audio.tts`）
- `SpeechResponse` → 使用 `TextToSpeechResponse`（来自 `org.springframework.ai.audio.tts`）
- `SpeechMessage` → 使用 `TextToSpeechMessage`（来自 `org.springframework.ai.audio.tts`）
- `Speech`（在 `org.springframework.ai.openai.audio.speech` 中）→ 使用 `Speech`（来自 `org.springframework.ai.audio.tts`）

此外，在所有 OpenAI TTS 组件中，`speed` 形参类型已从 `Float` 更改为 `Double`，以与其他 TTS 提供商保持一致。

##### 迁移步骤 {#_migration_steps}

1. ***更新 import***：将 `org.springframework.ai.openai.audio.speech.**` 的所有导入替换为 `org.springframework.ai.audio.tts.**`
2. ***更新类型引用***：将所有出现的旧类名替换为新类名：

   ```text
   查找：   SpeechModel
   替换为：TextToSpeechModel

   查找：   StreamingSpeechModel
   替换为：StreamingTextToSpeechModel

   查找：   SpeechPrompt
   替换为：TextToSpeechPrompt

   查找：   SpeechResponse
   替换为：TextToSpeechResponse

   查找：   SpeechMessage
   替换为：TextToSpeechMessage
   ```

3. ***更新 Speed 形参***：从 `Float` 更改为 `Double`：

   ```text
   查找：   .speed(1.0f)
   替换为：.speed(1.0)

   查找：   Float speed
   替换为：Double speed
   ```

4. ***更新依赖注入***：如果您注入了 `SpeechModel`，请更新为 `TextToSpeechModel`：

   ```java
   // 之前
   public MyService(SpeechModel speechModel) { ... }

   // 之后
   public MyService(TextToSpeechModel textToSpeechModel) { ... }
   ```

##### 优势 {#_benefits}

- ***可移植性***：编写一次代码，轻松在 OpenAI、ElevenLabs 或其他 TTS 提供商之间切换
- ***一致性***：与 ChatModel 和其他 Spring AI 抽象采用相同的模式
- ***类型安全***：通过规范的接口实现改进了类型层次结构
- ***面向未来***：新的 TTS 提供商将自动适配您现有的代码

##### 附加资源 {#_additional_resources}

有关包含详细代码示例的综合迁移指南，请参阅：

- [OpenAI TTS 迁移指南](./api/audio/speech/openai-speech.md#_migration_guide)
- [编写与提供商无关的 TTS 代码](./api/audio/speech.md#_writing_provider_agnostic_code)

## 升级至 1.0.0-SNAPSHOT {#upgrading-to-1-0-0-snapshot}

### 概述 {#_overview}

1.0.0-SNAPSHOT 版本对构件 ID、包名和模块结构进行了重大更改。本节提供针对使用 SNAPSHOT 版本的指引。

### 添加快照仓库 {#_add_snapshot_repositories}

若要使用 1.0.0-SNAPSHOT 版本，您需要在构建文件中添加快照仓库。
有关详细说明，请参阅入门指南中的[快照 - 添加快照仓库](./getting-started.md#_snapshots_add_snapshot_repositories)小节。

### 更新依赖管理 {#_update_dependency_management}

在构建配置中将 Spring AI BOM 版本更新为 `1.0.0-SNAPSHOT`。
有关配置依赖管理的详细说明，请参阅入门指南中的[依赖项管理](./getting-started.md#dependency-management)小节。

### 构件 ID、包和模块变更 {#_artifact_id_package_and_module_changes}

1.0.0-SNAPSHOT 包含对构件 ID、包名和模块结构的更改。

详情请参阅：
- [通用的构件 ID 变更](./upgrade-notes.md#common-artifact-id-changes)
- [通用的包变更](./upgrade-notes.md#common-package-changes)
- [通用的模块结构](./upgrade-notes.md#common-module-structure)

## 升级至 1.0.0-RC1 {#upgrading-to-1-0-0-RC1}

您可以使用 OpenRewrite 方案自动执行升级至 1.0.0-RC1 的过程。
该方案有助于为此版本应用许多必要的代码更改。
在 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md) 查找方案和使用说明。

### 破坏性变更 {#_breaking_changes_2}

#### Chat Client 和 Advisors {#_chat_client_and_advisors}

影响最终用户代码的主要更改包括：

- 在 `VectorStoreChatMemoryAdvisor` 中：

  - 常量 `CHAT_MEMORY_RETRIEVE_SIZE_KEY` 已重命名为 `TOP_K`。
  - 常量 `DEFAULT_CHAT_MEMORY_RESPONSE_SIZE`（值：100）已重命名为 `DEFAULT_TOP_K`，新默认值为 20。

- 常量 `CHAT_MEMORY_CONVERSATION_ID_KEY` 已重命名为 `CONVERSATION_ID`，并从 `AbstractChatMemoryAdvisor` 移动到了 `ChatMemory` 接口。更新您的 import 以使用 `org.springframework.ai.chat.memory.ChatMemory.CONVERSATION_ID`。

##### Advisors 中的自包含模板 {#_self_contained_templates_in_advisors}

执行 Prompt 增强的内置 Advisor 已更新为使用自包含模板。目标是使每个 Advisor 都能够执行模板操作，而不会影响其他 Advisor 中的模板和 Prompt 决策，也不受其影响。

**如果您为以下 Advisor 提供了自定义模板，您需要对其进行更新以确保包含所有预期的占位符。**

- `QuestionAnswerAdvisor` 期望包含以下占位符的模板（参见[更多详情](./api/retrieval-augmented-generation.md#_questionansweradvisor)）：

  - 用于接收用户问题的 `query` 占位符。
  - 用于接收检索到的上下文的 `question_answer_context` 占位符。

- `VectorStoreChatMemoryAdvisor` 期望包含以下占位符的模板（参见[更多详情](./api/chat-memory.md#_vectorstorechatmemoryadvisor)）：

  - 用于接收原始系统消息的 `instructions` 占位符。
  - 用于接收检索到的对话记忆的 `long_term_memory` 占位符。

#### 可观测性 (Observability) {#_observability_2}

- 重构了内容观测，使用日志代替跟踪 ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - 使用日志处理程序替换了内容观测过滤器
  - 重命名了配置属性以更好地反映其用途：

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 添加了用于感知跟踪的日志记录的 `TracingAwareLoggingObservationHandler`
  - 使用 `micrometer-tracing` 替换了 `micrometer-tracing-bridge-otel`
  - 移除了基于事件的跟踪，改用直接日志记录
  - 移除了对 OTel SDK 的直接依赖
  - 在观测属性中将 `includePrompt` 重命名为 `logPrompt`（位于 `ChatClientBuilderProperties`、`ChatObservationProperties` 和 `ImageObservationProperties` 中）

#### 对话记忆仓库模块及自动配置重命名 {#_chat_memory_repository_module_and_autoconfiguration_renaming}

我们通过在整个代码库中添加 repository 后缀，规范化了对话记忆组件的命名模式。此更改涉及 Cassandra、JDBC 和 Neo4j 实现，影响构件 ID、Java 包名和类名以提高清晰度。

#### 构件 ID {#_artifact_ids}

所有与记忆相关的构件现在遵循一致的模式：

- `spring-ai-model-chat-memory-**` → `spring-ai-model-chat-memory-repository-**`
- `spring-ai-autoconfigure-model-chat-memory-**` → `spring-ai-autoconfigure-model-chat-memory-repository-**`
- `spring-ai-starter-model-chat-memory-**` → `spring-ai-starter-model-chat-memory-repository-**`

#### Java 包名 {#_java_packages}

- 包路径现在包含 `.repository.` 部分
- 示例：`org.springframework.ai.chat.memory.jdbc` → `org.springframework.ai.chat.memory.repository.jdbc`

#### 配置类 {#_configuration_classes}

- 主自动配置类现在使用 `Repository` 后缀
- 示例：`JdbcChatMemoryAutoConfiguration` → `JdbcChatMemoryRepositoryAutoConfiguration`

#### 属性 {#_properties}

- 配置属性从 `spring.ai.chat.memory.<storage>…` 重命名为 `spring.ai.chat.memory.repository.<storage>…`

***需要进行的迁移：***
- 更新 Maven/Gradle 依赖项以使用新的构件 ID。
- 更新使用了旧包名或类名的所有 import、类引用或配置。

#### Message Aggregator 重构 {#_message_aggregator_refactoring}

##### 变更 {#_changes}

- `MessageAggregator` 类已从 `spring-ai-client-chat` 模块中的 `org.springframework.ai.chat.model` 包移动到 `spring-ai-model` 模块（包名相同）
- `aggregateChatClientResponse` 方法已从 `MessageAggregator` 中移除，并移动到 `org.springframework.ai.chat.client` 包中的新类 `ChatClientMessageAggregator`

##### 迁移指南 {#_migration_guide}

如果您直接使用了 `MessageAggregator` 中的 `aggregateChatClientResponse` 方法，则需要改用新的 `ChatClientMessageAggregator` 类：

```java
// 之前
new MessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);

// 之后
new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);
```

别忘了添加相应的 import：

```java
import org.springframework.ai.chat.client.ChatClientMessageAggregator;
```

#### Watson {#_watson}

Watson AI 模型已被移除，因为它基于较旧的文本生成，随着新的聊天生成模型的推出，该模型被视为已过时。
希望 Watson 能在 Spring AI 的未来版本中重新出现

#### MoonShot 和 QianFan {#_moonshot_and_qianfan}

Moonshot 和 Qianfan 已被移除，因为它们无法从中国境外访问。它们已被移至 Spring AI Community 仓库。

#### 移除的向量存储 {#_removed_vector_store}

- 移除了 HanaDB 向量存储自动配置 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))

#### 记忆管理 {#_memory_management}

- 移除了 CassandraChatMemory 实现 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- 简化了对话记忆 Advisor 层次结构并移除了已弃用的 API ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- 移除了 JdbcChatMemory 中的弃用项 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 重构了对话记忆仓库构件以提升清晰度 ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- 重构了对话记忆仓库自动配置和 Spring Boot starters 以提升清晰度 ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### 消息与模板 API {#_message_and_template_apis}

- 移除了已弃用的 UserMessage 构造函数 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 移除了已弃用的 PromptTemplate 构造函数 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- 移除了 Media 中已弃用的方法 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- 重构了 StTemplateRenderer：将 supportStFunctions 重命名为 validateStFunctions ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 移动 TemplateRender 接口后移除了遗留的旧接口 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### 其他客户端 API 变更 {#_additional_client_api_changes}

- 移除了 ChatClient 和 Advisors 中的弃用项 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- 移除了 OllamaApi 和 AnthropicApi 中的弃用项 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### 包结构变更 {#_package_structure_changes}

- 移除了 spring-ai-model 中的包间循环依赖 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- 将 MessageAggregator 移动到 spring-ai-model 模块 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 依赖项 {#_dependencies}

- 移除了 spring-ai-openai 中未使用的 json-path 依赖 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 行为变更 {#_behavior_changes}

#### Azure OpenAI {#_azure_openai}

- 为 Azure OpenAI 添加了带有整洁自动配置的 Entra ID 身份管理 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 常规清理 {#_general_cleanup}

- 移除了所有代码弃用项 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355)) 和 ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))

## 升级至 1.0.0-M8 {#upgrading-to-1-0-0-m8}

您可以使用 OpenRewrite 方案自动执行升级至 1.0.0-M8 的过程。
该方案有助于为此版本应用许多必要的代码更改。
在 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md) 查找方案和使用说明。

### 破坏性变更 {#_breaking_changes_3}

从 Spring AI 1.0 M7 升级到 1.0 M8 时，先前注册了工具回调的用户会遇到破坏性变更，导致工具调用功能静默失败。这尤其会影响使用了已弃用的 `tools()` 方法的代码。

#### 示例 {#_example}

以下是在 M7 中有效但在 M8 中不再按预期工作的代码示例：

```java
// 这在 M7 中有效，但在 M8 中静默失败
ChatClient chatClient = new OpenAiChatClient(api)
    .tools(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 天气检索逻辑
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

#### 解决方案 {#_solution}

解决方案是使用 `toolSpecifications()` 方法替代已弃用的 `tools()` 方法：

```java
// 这在 M8 中有效
ChatClient chatClient = new OpenAiChatClient(api)
    .toolSpecifications(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 天气检索逻辑
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

### 移除的实现和 API {#_removed_implementations_and_apis}

#### 记忆管理 {#_memory_management_2}

- 移除了 CassandraChatMemory 实现 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- 简化了对话记忆 Advisor 层次结构并移除了已弃用的 API ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- 移除了 JdbcChatMemory 中的弃用项 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 重构了对话记忆仓库构件以提升清晰度 ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- 重构了对话记忆仓库自动配置和 Spring Boot starters 以提升清晰度 ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### 客户端 API {#_client_apis}

- 移除了 ChatClient 和 Advisors 中的弃用项 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- 针对 ChatClient 工具调用的破坏性变更 ([5b7849d](https://github.com/spring-projects/spring-ai/commit/5b7849de088b3c93c7ec894fcaddc85a611a8572))
- 移除了 OllamaApi 和 AnthropicApi 中的弃用项 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### 消息与模板 API {#_message_and_template_apis_2}

- 移除了已弃用的 UserMessage 构造函数 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 移除了已弃用的 PromptTemplate 构造函数 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- 移除了 Media 中已弃用的方法 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- 重构了 StTemplateRenderer：将 supportStFunctions 重命名为 validateStFunctions ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 移动 TemplateRender 接口后移除了遗留的旧接口 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### 模型实现 {#_model_implementations}

- 移除了 Watson 文本生成模型 ([9e71b16](https://github.com/spring-projects/spring-ai/commit/9e71b163e315199fe7b46495d87a0828a807b88f))
- 移除了 Qianfan 代码 ([bfcaad7](https://github.com/spring-projects/spring-ai/commit/bfcaad7b5495c5927a62b44169e8713e044c2497))
- 移除了 HanaDB 向量存储自动配置 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))
- 移除了 OpenAiApi 中的 deepseek 选项 ([59b36d1](https://github.com/spring-projects/spring-ai/commit/59b36d14dab72d76f2f3d49ce9385a69faaabbba))

#### 包结构变更 {#_package_structure_changes_2}

- 移除了 spring-ai-model 中的包间循环依赖 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- 将 MessageAggregator 移动到 spring-ai-model 模块 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 依赖项 {#_dependencies_2}

- 移除了 spring-ai-openai 中未使用的 json-path 依赖 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 行为变更 {#_behavior_changes_2}

#### 可观测性 (Observability) {#_observability_3}

- 重构了内容观测，使用日志代替跟踪 ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - 使用日志处理程序替换了内容观测过滤器
  - 重命名了配置属性以更好地反映其用途：

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 添加了用于感知跟踪的日志记录的 `TracingAwareLoggingObservationHandler`
  - 使用 `micrometer-tracing` 替换了 `micrometer-tracing-bridge-otel`
  - 移除了基于事件的跟踪，改用直接日志记录
  - 移除了对 OTel SDK 的直接依赖
  - 在观测属性中将 `includePrompt` 重命名为 `logPrompt`（位于 `ChatClientBuilderProperties`、`ChatObservationProperties` 和 `ImageObservationProperties` 中）

#### Azure OpenAI {#_azure_openai_2}

- 为 Azure OpenAI 添加了带有整洁自动配置的 Entra ID 身份管理 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 常规清理 {#_general_cleanup_2}

- 移除了 1.0.0-M8 中的所有弃用项 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355))
- 常规弃用项清理 ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))

## 升级至 1.0.0-M7 {#upgrading-to-1-0-0-m7}

### 变更概述 {#_overview_of_changes}

Spring AI 1.0.0-M7 是 RC1 和 GA 版本之前的最后一个里程碑版本。它对构件 ID、包名和模块结构引入了若干重要更改，这些更改将在最终版本中保持不变。

### 构件 ID、包和模块变更 {#_artifact_id_package_and_module_changes_2}

1.0.0-M7 包含与 1.0.0-SNAPSHOT 相同的结构变更。

详情请参阅：
- [通用的构件 ID 变更](./upgrade-notes.md#common-artifact-id-changes)
- [通用的包变更](./upgrade-notes.md#common-package-changes)
- [通用的模块结构](./upgrade-notes.md#common-module-structure)

### MCP Java SDK 升级至 0.9.0 {#_mcp_java_sdk_upgrade_to_0_9_0}

Spring AI 1.0.0-M7 现在使用 MCP Java SDK 版本 0.9.0，其中包含相比先前版本的重大更改。如果您在应用程序中使用 MCP，则需要更新代码以适应这些更改。

主要变更包括：

#### 接口重命名 {#_interface_renaming}

- `ClientMcpTransport` → `McpClientTransport`
- `ServerMcpTransport` → `McpServerTransport`
- `DefaultMcpSession` → `McpClientSession` 或 `McpServerSession`
- 所有 `*Registration` 类 → `*Specification` 类

#### 服务器创建变更 {#_server_creation_changes}

- 使用 `McpServerTransportProvider` 替代 `ServerMcpTransport`

```java
// 之前
ServerMcpTransport transport = new WebFluxSseServerTransport(objectMapper, "/mcp/message");
var server = McpServer.sync(transport)
    .serverInfo("my-server", "1.0.0")
    .build();

// 之后
McpServerTransportProvider transportProvider = new WebFluxSseServerTransportProvider(objectMapper, "/mcp/message");
var server = McpServer.sync(transportProvider)
    .serverInfo("my-server", "1.0.0")
    .build();
```

#### Handler 签名变更 {#_handler_signature_changes}

所有 Handler 现在都接收一个 `exchange` 形参作为其第一个实参：

```java
// 之前
.tool(calculatorTool, args -> new CallToolResult("Result: " + calculate(args)))

// 之后
.tool(calculatorTool, (exchange, args) -> new CallToolResult("Result: " + calculate(args)))
```

#### 通过 Exchange 与客户端交互 {#_client_interaction_via_exchange}

以前在服务器上可用的方法现在通过 exchange 对象访问：

```java
// 之前
ClientCapabilities capabilities = server.getClientCapabilities();
CreateMessageResult result = server.createMessage(new CreateMessageRequest(...));

// 之后
ClientCapabilities capabilities = exchange.getClientCapabilities();
CreateMessageResult result = exchange.createMessage(new CreateMessageRequest(...));
```

#### Roots Change Handlers {#_roots_change_handlers}

```java
// 之前
.rootsChangeConsumers(List.of(
    roots -> System.out.println("Roots changed: " + roots)
))

// 之后
.rootsChangeHandlers(List.of(
    (exchange, roots) -> System.out.println("Roots changed: " + roots)
))
```

有关迁移 MCP 代码的完整指南，请参阅 [MCP 迁移指南](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-docs/src/main/antora/modules/ROOT/pages/mcp-migration.adoc)。

### 启用/禁用模型自动配置 {#_enablingdisabling_model_auto_configuration}

先前用于启用/禁用模型自动配置的配置属性已被移除：

- `spring.ai.<provider>.chat.enabled`
- `spring.ai.<provider>.embedding.enabled`
- `spring.ai.<provider>.image.enabled`
- `spring.ai.<provider>.moderation.enabled`

默认情况下，如果在类路径中找到某个模型提供商（例如 OpenAI、Ollama），则会启用其针对相关模型类型（chat、embedding 等）对应的自动配置。如果存在同一模型类型的多个提供商（例如同时存在 `spring-ai-openai-spring-boot-starter` 和 `spring-ai-ollama-spring-boot-starter`），您可以使用以下属性来选择**哪个**提供商的自动配置应当处于活动状态，从而有效地针对该特定模型类型禁用其他提供商。

若要完全禁用特定模型类型的自动配置（即使只存在一个提供商），请将相应属性设置为与类路径上的任何提供商都不匹配的值（例如 `none` 或 `disabled`）。

您可以参考 [`SpringAIModels`](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/model/SpringAIModels.java) 枚举以获取已知提供商值的列表。

- `spring.ai.model.audio.speech=<model-provider|none>`
- `spring.ai.model.audio.transcription=<model-provider|none>`
- `spring.ai.model.chat=<model-provider|none>`
- `spring.ai.model.embedding=<model-provider|none>`
- `spring.ai.model.embedding.multimodal=<model-provider|none>`
- `spring.ai.model.embedding.text=<model-provider|none>`
- `spring.ai.model.image=<model-provider|none>`
- `spring.ai.model.moderation=<model-provider|none>`

### 使用 AI 自动化升级 {#_automating_upgrading_using_ai}

您可以使用 Claude Code CLI 工具配合提供的 Prompt 自动化完成升级至 1.0.0-M7 的过程：

1. 下载 [Claude Code CLI 工具](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview)
2. 从 [update-to-m7.txt](https://github.com/spring-projects/spring-ai/blob/main/src/prompts/update-to-m7.txt) 文件中复制 Prompt
3. 将 Prompt 粘贴到 Claude Code CLI 中
4. AI 将分析您的项目并执行必要的更改

::: info
自动化升级 Prompt 目前处理构件 ID 更改、包重定向和模块结构更改，但尚未包含升级到 MCP 0.9.0 的自动更改。如果您正在使用 MCP，您需要按照 [MCP Java SDK 升级](./upgrade-notes.md#_mcp_java_sdk_upgrade_to_0_9_0)小节中的指引手动更新代码。
:::

## 跨版本的通用变更 {#common-sections}

### 构件 ID 变更 {#common-artifact-id-changes}

Spring AI starter 构件的命名模式已发生更改。
您需要根据以下模式更新依赖项：

- 模型 starters：`spring-ai-{model}-spring-boot-starter` → `spring-ai-starter-model-{model}`
- 向量存储 starters：`spring-ai-{store}-store-spring-boot-starter` → `spring-ai-starter-vector-store-{store}`
- MCP starters：`spring-ai-mcp-{type}-spring-boot-starter` → `spring-ai-starter-mcp-{type}`

#### 示例 {#_examples}

::: code-group

```xml [Maven]
<!-- 之前 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
</dependency>

<!-- 之后 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
// 之前
implementation 'org.springframework.ai:spring-ai-openai-spring-boot-starter'
implementation 'org.springframework.ai:spring-ai-redis-store-spring-boot-starter'

// 之后
implementation 'org.springframework.ai:spring-ai-starter-model-openai'
implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
```

:::

#### Spring AI 自动配置构件的变更 {#_changes_to_spring_ai_autoconfiguration_artifacts}

Spring AI 自动配置已从单一庞大的构件更改为针对每个模型、向量存储和其他组件的独立自动配置构件。
做出此项更改是为了最大限度地减少依赖库不同版本冲突的影响，例如 Google Protocol Buffers、Google RPC 等。
通过将自动配置划分为特定于组件的构件，您可以避免引入不必要的依赖项，并降低应用程序中版本冲突的风险。

原先的单体构件已不再提供：

```xml
<!-- 不再提供 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-spring-boot-autoconfigure</artifactId>
    <version>${project.version}</version>
</dependency>
```

相反，每个组件现在都拥有遵循以下模式的自身自动配置构件：

- 模型自动配置：`spring-ai-autoconfigure-model-{model}`
- 向量存储自动配置：`spring-ai-autoconfigure-vector-store-{store}`
- MCP 自动配置：`spring-ai-autoconfigure-mcp-{type}`

#### 新自动配置构件的示例 {#_examples_of_new_autoconfiguration_artifacts}

::: code-group

```xml [Models]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-openai</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-anthropic</artifactId>
</dependency>
```

```xml [Vector Stores]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-redis</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-pgvector</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-chroma</artifactId>
</dependency>
```

```xml [MCP]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-client</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-server</artifactId>
</dependency>
```

:::

::: info
在大多数情况下，您无需显式添加这些自动配置依赖项。
在使用相应的 starter 依赖项时，它们会被传递性地包含在内。
:::

### 包名变更 {#common-package-changes}

您的 IDE 应该能够协助重构到新的包位置。

- `KeywordMetadataEnricher` 和 `SummaryMetadataEnricher` 已从 `org.springframework.ai.transformer` 移动到 `org.springframework.ai.chat.transformer`。
- `Content`、`MediaContent` 和 `Media` 已从 `org.springframework.ai.model` 移动到 `org.springframework.ai.content`。

### 模块结构 {#common-module-structure}

该项目的模块和构件结构经历了重大调整。此前，`spring-ai-core` 包含了所有核心接口，但现在已被拆分为专门的领域模块，以减少应用程序中不必要的依赖。

![Spring AI 依赖关系](/spring-ai/spring-ai-dependencies.png)

#### spring-ai-commons {#_spring_ai_commons}

对其他 Spring AI 模块无依赖的基础模块。包含：
- 核心领域模型（`Document`、`TextSplitter`）
- JSON 工具类与资源处理
- 结构化日志记录和可观测性支持

#### spring-ai-model {#_spring_ai_model}

提供 AI 能力抽象：
- 诸如 `ChatModel`、`EmbeddingModel` 和 `ImageModel` 的接口
- 消息类型与 Prompt 模板
- 函数调用框架（`ToolDefinition`、`ToolCallback`）
- 内容过滤与观测支持

#### spring-ai-vector-store {#_spring_ai_vector_store}

统一的向量数据库抽象：
- 用于相似度搜索的 `VectorStore` 接口
- 支持类似 SQL 表达式的高级过滤
- 用于内存使用的 `SimpleVectorStore`
- 对 Embeddings 的批处理支持

#### spring-ai-client-chat {#_spring_ai_client_chat}

高阶对话式 AI API：
- `ChatClient` 接口
- 通过 `ChatMemory` 实现对话持久化
- 通过 `OutputConverter` 进行响应转换
- 基于 Advisor 的拦截机制
- 同步和响应式流式传输支持

#### spring-ai-vector-store-advisor {#_spring_ai_vector_store_advisor}

桥接聊天与向量存储以实现 RAG：
- `QuestionAnswerAdvisor`：将上下文注入到 Prompt 中
- `VectorStoreChatMemoryAdvisor`：存储/检索会话历史

#### spring-ai-model-chat-memory-cassandra {#_spring_ai_model_chat_memory_cassandra}

面向 `ChatMemory` 的 Apache Cassandra 持久化支持：
- `CassandraChatMemory` 实现
- 结合 Cassandra QueryBuilder 实现类型安全的 CQL
==== spring-ai-model-chat-memory-neo4j

面向聊天会话的 Neo4j 图数据库持久化支持。

#### spring-ai-rag {#_spring_ai_rag}

检索增强生成 (RAG) 的综合框架：
- RAG 流水线的模块化架构
- 以 `RetrievalAugmentationAdvisor` 作为主入口点
- 基于可组合组件的函数式编程原则

### 依赖结构 {#_dependency_structure}

依赖层次结构可概括为：

- `spring-ai-commons`（基石）
- `spring-ai-model`（依赖 commons）
- `spring-ai-vector-store` 和 `spring-ai-client-chat`（均依赖 model）
- `spring-ai-vector-store-advisor` 和 `spring-ai-rag`（同时依赖 client-chat 和 vector-store）
- `spring-ai-model-chat-memory-*` 模块（依赖 client-chat）

### ToolContext 变更 {#common-toolcontext-changes}

`ToolContext` 类已得到增强，支持显式和隐式工具解析。工具现在可以是：

1. ***显式包含***：在 Prompt 中显式请求并在对模型的调用中包含的工具。
2. ***隐式可用***：可供运行时动态解析使用，但除非显式请求，否则绝不会包含在对模型的任何调用中的工具。

从 1.0.0-M7 开始，仅当工具在 Prompt 中被显式请求或显式包含在调用中时，它们才会被包含在对模型的调用中。

此外，`ToolContext` 类现在已被标记为 final，不能再被扩展。它本来就不应该被子类化。在实例化 `ToolContext` 时，您可以以 `Map<String, Object>` 的形式添加所需的所有上下文数据。有关更多信息，请查阅[文档](https://docs.spring.io/spring-ai/reference/api/tools.html#_tool_context)。

## 升级至 1.0.0-M6 {#upgrading-to-1-0-0-m6}

### Usage 接口和 DefaultUsage 实现的变更 {#_changes_to_usage_interface_and_defaultusage_implementation}

`Usage` 接口及其默认实现 `DefaultUsage` 经历了以下变更：

1. 方法重命名：

   - `getGenerationTokens()` 现为 `getCompletionTokens()`

2. 类型变更：

   - `DefaultUsage` 中的所有 Token 计数字段均从 `Long` 更改为 `Integer`：

     - `promptTokens`
     - `completionTokens`（原为 `generationTokens`）
     - `totalTokens`

#### 必须采取的操作 {#_required_actions}

- 将对 `getGenerationTokens()` 的所有调用替换为 `getCompletionTokens()`
- 更新 `DefaultUsage` 构造函数调用：

```text
// 旧版 (M5)
new DefaultUsage(Long promptTokens, Long generationTokens, Long totalTokens)

// 新版 (M6)
new DefaultUsage(Integer promptTokens, Integer completionTokens, Integer totalTokens)
```

::: info
有关处理 Usage 的更多信息，请参阅[此处](./api/usage-handling.md)
:::

#### JSON 序列化/反序列化变更 {#_json_serdeser_changes}

尽管 M6 保持了对 `generationTokens` 字段 JSON 反序列化的向后兼容性，但该字段将在 M7 中被移除。使用旧字段名称的任何已持久化 JSON 文档都应更新为使用 `completionTokens`。

新 JSON 格式的示例：

```json
{
  "promptTokens": 100,
  "completionTokens": 50,
  "totalTokens": 150
}
```

### 将 FunctionCallingOptions 用于工具调用的变更 {#_changes_to_usage_of_functioncallingoptions_for_tool_calling}

每个 `ChatModel` 实例在构造时均接受可选的 `ChatOptions` 或 `FunctionCallingOptions` 实例，
可用于配置调用模型时使用的默认工具。

在 1.0.0-M6 之前：

- 通过默认 `FunctionCallingOptions` 实例的 `functions()` 方法传递的任何工具，都会包含在该 `ChatModel` 实例对模型的每次调用中，可能会被运行时选项覆盖。
- 通过默认 `FunctionCallingOptions` 实例的 `functionCallbacks()` 方法传递的任何工具，仅可用于运行时动态解析（参见[工具解析](./api/tools.md#tool-resolution)），但除非显式请求，否则绝不会包含在对模型的任何调用中。

从 1.0.0-M6 开始：

- 通过默认 `FunctionCallingOptions` 实例的 `functions()` 方法或 `functionCallbacks()` 传递的任何工具现在都以相同的方式处理：它会包含在该 `ChatModel` 实例对模型的每次调用中，可能会被运行时选项覆盖。由此，工具包含在对模型的调用中的方式保持了一致，并防止因 `functionCallbacks()` 与所有其他选项之间的行为差异而引起任何混淆。

如果您希望让工具可用于运行时动态解析，并且仅在显式请求时将其包含在对模型的聊天请求中，可以使用[工具解析](./api/tools.md#tool-resolution)中描述的策略之一。

::: info
1.0.0-M6 引入了用于处理工具调用的新 API。除了上述场景外，在所有场景中旧 API 均保持向后兼容。旧 API 仍然可用，但已被弃用并将于 1.0.0-M7 中移除。
:::

### 移除已弃用的 Amazon Bedrock 聊天模型 {#_removal_of_deprecated_amazon_bedrock_chat_models}

从 1.0.0-M6 开始，Spring AI 将 Spring AI 中的所有 Chat 对话实现过渡为使用 Amazon Bedrock 的 Converse API。
除了针对 Cohere 和 Titan 的 Embedding 模型之外，所有 Amazon Bedrock Chat 模型均已移除。

::: info
有关使用聊天模型的说明，请参阅 [Bedrock Converse](./api/chat/bedrock-converse.md) 文档。
:::

### 更改为使用 Spring Boot 3.4.2 进行依赖管理 {#_changes_to_use_spring_boot_3_4_2_for_dependency_management}

Spring AI 更新为使用 Spring Boot 3.4.2 进行依赖管理。您可以参考[此处](https://github.com/spring-projects/spring-boot/blob/v3.4.2/spring-boot-project/spring-boot-dependencies/build.gradle)了解 Spring Boot 3.4.2 管理的依赖项

#### 必须采取的操作 {#_required_actions_2}

- 如果您正在升级到 Spring Boot 3.4.2，请务必参考[此文档](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes#upgrading-from-spring-boot-33)了解配置 REST Client 所需的更改。值得注意的是，如果类路径中没有 HTTP 客户端库，这很可能会导致使用 `JdkClientHttpRequestFactory`，而以前使用的是 `SimpleClientHttpRequestFactory`。若要切换回使用 `SimpleClientHttpRequestFactory`，您需要设置 `spring.http.client.factory=simple`。
- 如果您使用的是不同版本的 Spring Boot（例如 Spring Boot 3.3.x）并且需要特定版本的依赖项，您可以在构建配置中进行重写覆盖。

### 向量存储 API 变更 {#_vector_store_api_changes}

在版本 1.0.0-M6 中，`VectorStore` 接口中的 `delete` 方法已修改为 void 操作，而不是返回 `Optional<Boolean>`。
如果您的代码先前检查了删除操作的返回值，则需要移除此检查。
如果删除失败，该操作现在会抛出异常，从而提供更直接的错误处理。

#### 1.0.0-M6 之前： {#_before_1_0_0_m6}

```java
Optional<Boolean> result = vectorStore.delete(ids);
if (result.isPresent() && result.get()) {
    // 处理成功删除
}
```

#### 1.0.0-M6 及之后： {#_in_1_0_0_m6_and_later}

```java
vectorStore.delete(ids);
// 如果未抛出异常则删除成功
```

## 升级至 1.0.0.M5 {#_upgrading_to_1_0_0_m5}

- 重构了 Vector Builders 以确保一致性。
- 当前 VectorStore 实现的构造函数已被弃用，请使用构建器模式。
- VectorStore 实现包已移至专属的包名下，避免了跨构件的冲突。例如从 `org.springframework.ai.vectorstore` 变更为 `org.springframework.ai.pgvector.vectorstore`。

## 升级至 1.0.0.RC3 {#_upgrading_to_1_0_0_rc3}

- 通用聊天选项（`frequencyPenalty`、`presencePenalty`、`temperature`、`topP`）的类型已从 `Float` 更改为 `Double`。

## 升级至 1.0.0.M2 {#_upgrading_to_1_0_0_m2}

- Chroma 向量存储的配置前缀已从 `spring.ai.vectorstore.chroma.store` 更改为 `spring.ai.vectorstore.chroma`，以便与其他向量存储的命名约定保持一致。
- 在能够初始化架构的向量存储上，`initialize-schema` 属性的默认值现在设置为 `false`。
  这意味着，如果期望在应用程序启动时创建架构，应用程序现在需要在受支持的向量存储上显式选择启用架构初始化。
  并非所有向量存储都支持此属性。
  有关更多详细信息，请参阅相应的向量存储文档。
  以下是当前不支持 `initialize-schema` 属性的向量存储：

  1. Pinecone
  2. Weaviate

- 在 Bedrock Jurassic 2 中，聊天选项 `countPenalty`、`frequencyPenalty` 和 `presencePenalty`
  已重命名为 `countPenaltyOptions`、`frequencyPenaltyOptions` 和 `presencePenaltyOptions`。
  此外，聊天选项 `stopSequences` 的类型已从 `String[]` 更改为 `List<String>`。
- 在 Azure OpenAI 中，聊天选项 `frequencyPenalty` 和 `presencePenalty` 的类型
  已从 `Double` 更改为 `Float`，与其他所有实现保持一致。

## 升级至 1.0.0.M1 {#_upgrading_to_1_0_0_m1}

在发布 1.0.0 M1 的进程中，我们做出了多项破坏性变更。深表歉意，但这是为了长远的设计优化！

### ChatClient 变更 {#_chatclient_changes}

进行了一项重大更改：将“旧版”`ChatClient` 的功能移入了 `ChatModel`。“新版”`ChatClient` 现在接受一个 `ChatModel` 实例。这样做的目的是支持一种流畅风格的 API（Fluent API）来创建和执行 Prompt，其风格与 Spring 生态系统中的其他客户端类类似，例如 `RestClient`、`WebClient` 和 `JdbcClient`。有关 Fluent API 的更多信息，请参考 [JavaDoc](https://docs.spring.io/spring-ai/docs/current/api/)，规范的参考文档即将推出。

我们将“旧版”`ModelClient` 重命名为 `Model` 并重命名了实现类，例如 `ImageClient` 重命名为 `ImageModel`。`Model` 实现代表了在 Spring AI API 与底层 AI 模型 API 之间进行转换的可移植层。

新增了 `model` 包，其中包含接口和基类，用于支持针对任何输入/输出数据类型组合创建 AI 模型客户端。目前，chat 和 image 模型包已实现了这一点。我们很快将把 embedding 包更新为此新模型。

一种新的“可移植选项”设计模式。我们希望在基于聊天的不同 AI 模型之间，为 `ModelCall` 提供尽可能多的可移植性。存在一组通用的生成选项，以及特定于模型提供商的选项。采用了一种类似于“鸭子类型 (duck typing)”的方法。model 包中的 `ModelOptions` 是一个标记接口，表明此类的实现将为模型提供选项。请参见 `ImageOptions`，这是一个子接口，定义了跨所有文本→图像 `ImageModel` 实现的可移植选项。然后由 `StabilityAiImageOptions` 和 `OpenAiImageOptions` 提供特定于每个模型提供商的选项。所有选项类都是通过 Fluent API 构建器创建的，都可以传递到可移植的 `ImageModel` API 中。这些选项数据类型用于 `ImageModel` 实现的自动配置/配置属性中。

### 构件名称变更 {#_artifact_name_changes}

重命名的 POM 构件名称：
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-cassandra → spring-ai-cassandra-store
- spring-ai-pinecone → spring-ai-pinecone-store
- spring-ai-redis → spring-ai-redis-store
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-gemfire → spring-ai-gemfire-store
- spring-ai-azure-vector-store-spring-boot-starter → spring-ai-azure-store-spring-boot-starter
- spring-ai-redis-spring-boot-starter → spring-ai-starter-vector-store-redis

## 升级至 0.8.1 {#_upgrading_to_0_8_1}

原先的 `spring-ai-vertex-ai` 已重命名为 `spring-ai-vertex-ai-palm2`，`spring-ai-vertex-ai-spring-boot-starter` 已重命名为 `spring-ai-vertex-ai-palm2-spring-boot-starter`。

因此，您需要将依赖项从

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai</artifactId>
</dependency>
```

更改为

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2</artifactId>
</dependency>
```

并且针对 Palm2 模型的关联 Boot starter 已从

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-spring-boot-starter</artifactId>
</dependency>
```

更改为

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2-spring-boot-starter</artifactId>
</dependency>
```

- 重命名的类 (2024-03-01)

  - VertexAiApi → VertexAiPalm2Api
  - VertexAiClientChat → VertexAiPalm2ChatClient
  - VertexAiEmbeddingClient → VertexAiPalm2EmbeddingClient
  - VertexAiChatOptions → VertexAiPalm2ChatOptions

## 升级至 0.8.0 {#_upgrading_to_0_8_0}

### 2024 年 1 月 24 日更新 {#_january_24_2024_update}

- 将 `prompt`、`messages` 和 `metadata` 包移至 `org.springframework.ai.chat` 的子包下
- 新功能为**文本生成图像**客户端。类为 `OpenAiImageModel` 和 `StabilityAiImageModel`。用法参见集成测试，文档即将推出。
- 新增了 `model` 包，其中包含接口和基类，用于支持针对任何输入/输出数据类型组合创建 AI 模型客户端。目前，chat 和 image 模型包已实现了这一点。我们很快将把 embedding 包更新为此新模型。
- 一种新的“可移植选项”设计模式。我们希望在基于聊天的不同 AI 模型之间，为 `ModelCall` 提供尽可能多的可移植性。存在一组通用的生成选项，以及特定于模型提供商的选项。采用了一种类似于“鸭子类型 (duck typing)”的方法。model 包中的 `ModelOptions` 是一个标记接口，表明此类的实现将为模型提供选项。请参见 `ImageOptions`，这是一个子接口，定义了跨所有文本→图像 `ImageModel` 实现的可移植选项。然后由 `StabilityAiImageOptions` 和 `OpenAiImageOptions` 提供特定于每个模型提供商的选项。所有选项类都是通过 Fluent API 构建器创建的，都可以传递到可移植的 `ImageModel` API 中。这些选项数据类型用于 `ImageModel` 实现的自动配置/配置属性中。

### 2024 年 1 月 13 日更新 {#_january_13_2024_update}

以下 OpenAi 自动配置聊天属性发生了更改

- 从 `spring.ai.openai.model` 改为 `spring.ai.openai.chat.model`。
- 从 `spring.ai.openai.temperature` 改为 `spring.ai.openai.chat.temperature`。

查找关于 OpenAi 属性的更新文档：[docs.spring.io/spring-ai/reference/api/chat/openai-chat.html](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html)

### 2023 年 12 月 27 日更新 {#_december_27_2023_update}

将 SimplePersistentVectorStore 和 InMemoryVectorStore 合并为 SimpleVectorStore
* 使用 SimpleVectorStore 替换 InMemoryVectorStore

### 2023 年 12 月 20 日更新 {#_december_20_2023_update}

重构了 Ollama 客户端及相关类和包名

- 使用 org.springframework.ai.ollama.OllamaModelCall 替换 org.springframework.ai.ollama.client.OllamaClient。
- OllamaChatClient 方法签名已更改。
- 将 org.springframework.ai.autoconfigure.ollama.OllamaProperties 重命名为 org.springframework.ai.model.ollama.autoconfigure.OllamaChatProperties，并将后缀更改为：`spring.ai.ollama.chat`。部分属性也发生了更改。

### 2023 年 12 月 19 日更新 {#_december_19_2023_update}

重命名了 AiClient 及相关类和包名

- 将 AiClient 重命名为 ChatClient
- 将 AiResponse 重命名为 ChatResponse
- 将 AiStreamClient 重命名为 StreamingChatClient
- 将包 org.sf.ai.client 重命名为 org.sf.ai.chat

重命名以下项的构件 ID：

- 将 `transformers-embedding` 改为 `spring-ai-transformers`

将 Maven 模块从顶级目录和 `embedding-clients` 子目录全部移动到单个 `models` 目录下。

### 2023 年 12 月 1 日 {#_december_1_2023}

我们正在过渡项目的 Group ID：

- **从**：`org.springframework.experimental.ai`
- **至**：`org.springframework.ai`

构件仍将托管在快照仓库中，如下所示。

主分支将迁移到版本 `0.8.0-SNAPSHOT`。
它将不稳定一到两周。
如果您不想处于最前沿尝鲜，请使用 0.7.1-SNAPSHOT。

您可以像以前一样访问 `0.7.1-SNAPSHOT` 构件，并仍然可以访问 [0.7.1-SNAPSHOT 文档](https://markpollack.github.io/spring-ai-0.7.1/)。

### 0.7.1-SNAPSHOT 依赖项 {#_0_7_1_snapshot_dependencies}

- Azure OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-azure-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```

- OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```