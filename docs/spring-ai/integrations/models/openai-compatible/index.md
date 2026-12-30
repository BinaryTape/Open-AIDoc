# OpenAI 兼容端点

类似 vLLM、Ollama 等与 OpenAI 兼容的推理服务器通常会支持超出 OpenAI 标准 API 定义的附加形参。
例如，这些服务器可能会接受诸如 `top_k`、`repetition_penalty` 或其他官方 OpenAI API 无法识别的采样控制形参。

`extraBody` 选项允许你向这些服务器传递任意形参。
在 `extraBody` 中提供的任何键值对都会包含在 JSON 请求的顶层中，从而使你能够在配合 Spring AI 的 OpenAI 客户端使用时充分利用特定于服务器的功能。

::: warning
`extraBody` 形参旨在用于兼容 OpenAI 的服务器，而不是官方 OpenAI API。
官方 OpenAI API 采用严格的验证机制，如果遇到无法识别的字段，将返回 HTTP 400 错误（`"Unknown parameter: 'extra_body'"`）。

如果你正在与官方 OpenAI API 进行通信，则***绝不***应该填充 `extraBody` 形参。

另请注意，在序列化期间，`extraBody` Map 会被特意扁平化到 JSON 请求的顶层。
因此，设置 `extraBody(Map.of("custom_flag", true))` 会在 JSON 负载的根层级生成 `{"custom_flag": true}`，这与官方 SDK 的行为一致。
:::

## 通过属性进行配置 {#_configuration_with_properties}

你可以使用 Spring Boot 属性来配置额外形参。
`spring.ai.openai.chat.extra-body` 下的每个属性都会成为请求中的顶层形参：

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=meta-llama/Llama-3-8B-Instruct
spring.ai.openai.chat.temperature=0.7
spring.ai.openai.chat.extra-body.top_k=50
spring.ai.openai.chat.extra-body.repetition_penalty=1.1
```

此配置将生成如下所示的 JSON 请求：

```json
{
  "model": "meta-llama/Llama-3-8B-Instruct",
  "temperature": 0.7,
  "top_k": 50,
  "repetition_penalty": 1.1,
  "messages": [...]
}
```

## 通过 Builder 进行运行时配置 {#_runtime_configuration_with_builder}

你还可以在运行时使用 options builder 指定额外形参：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Tell me a creative story",
        OpenAiChatOptions.builder()
            .model("meta-llama/Llama-3-8B-Instruct")
            .temperature(0.7)
            .extraBody(Map.of(
                "top_k", 50,
                "repetition_penalty", 1.1,
                "frequency_penalty", 0.5
            ))
            .build()
    ));
```

## 示例：vLLM 服务器 {#_example_vllm_server}

当配合 Llama 模型运行 vLLM 时，你可能希望使用特定于 vLLM 的采样形参：

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=meta-llama/Llama-3-70B-Instruct
spring.ai.openai.chat.extra-body.top_k=40
spring.ai.openai.chat.extra-body.top_p=0.95
spring.ai.openai.chat.extra-body.repetition_penalty=1.05
spring.ai.openai.chat.extra-body.min_p=0.05
```

有关受支持的采样形参的完整列表，请参阅 [vLLM 文档](https://docs.vllm.ai/en/latest/)。

## 示例：Ollama 服务器 {#_example_ollama_server}

通过兼容 OpenAI 的端点使用 Ollama 时，可以传递特定于 Ollama 的形参：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .model("llama3.2")
    .extraBody(Map.of(
        "num_predict", 100,
        "top_k", 40,
        "repeat_penalty", 1.1
    ))
    .build();

ChatResponse response = chatModel.call(new Prompt("Generate text", options));
```

有关可用形参，请查阅 [Ollama API 文档](https://github.com/ollama/ollama/blob/main/docs/api.md)。

::: info
`extraBody` 形参接受任意 `Map<String, Object>`，允许你传递目标服务器支持的任何形参。
Spring AI 不会验证这些形参——它们会直接传递给服务器。
这种设计为使用各种兼容 OpenAI 的实现提供了最大的灵活性。
:::

## 来自推理模型的推理内容 {#_reasoning_content_from_reasoning_models}

某些支持推理模型（例如 DeepSeek R1、带推理解析器的 vLLM）且兼容 OpenAI 的服务器会在其 API 响应中通过 `reasoning_content` 字段公开模型的内部思维链。
该字段包含模型用于得出最终答案的逐步推理过程。

Spring AI 将此字段映射到 `AssistantMessage` 的 `ReasoningPart`，可通过 `getReasoning()` 获取。
相同的文本也会写入 `AssistantMessage` 元数据的 `reasoningContent` 键中。
该元数据键已被弃用，并将在未来的版本中移除；新编写的代码应当读取各部分。

::: warning
***关于 `reasoning_content` 可用性的重要区别：***

- ***OpenAI 兼容服务器***（DeepSeek、vLLM）：在 Chat Completions API 响应中公开 `reasoning_content` ✅
- ***官方 OpenAI 模型***（GPT-5 与 GPT-6 模型）：***不会***在 Chat Completions API 响应中公开推理文本 ❌

在使用 Chat Completions API 时，官方 OpenAI 推理模型会隐藏思维链内容。
它们仅在用量统计中公开 `reasoning_tokens` 计数。
要从官方 OpenAI 模型获取推理摘要，请通过 [`OpenAiResponsesChatModel`](../openai/responses.md) 使用 OpenAI 的 Responses API。
该端点也是 GPT-5.4 及更高版本上唯一支持将推理与工具调用结合使用的端点。

***回退行为：***当服务器未提供 `reasoning_content` 时（例如官方 OpenAI Chat Completions），`getReasoning()` 为空，且已弃用的 `reasoningContent` 元数据字段为空字符串。
:::

### 访问推理内容 {#_accessing_reasoning_content}

使用兼容的服务器时，可以从消息部分中访问推理内容。

***直接使用 ChatModel：***

```java
// 配置为使用 DeepSeek R1 或带有推理模型的 vLLM
ChatResponse response = chatModel.call(
    new Prompt("Which number is larger: 9.11 or 9.8?")
);

// 获取助手消息
AssistantMessage message = response.getResult().getOutput();

// 从各个 part 中访问推理内容
for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning.text());
}

// 最终答案包含在常规文本中
System.out.println("\nFinal answer:");
System.out.println(message.getText());
```

***使用 ChatClient：***

```java
ChatClient chatClient = ChatClient.create(chatModel);

String result = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse()
    .getResult()
    .getOutput()
    .getText();

// 要使用 ChatClient 访问推理内容，需检索完整响应
ChatResponse response = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse();

AssistantMessage message = response.getResult().getOutput();
List<ReasoningPart> reasoning = message.getReasoning();
```

当助手消息作为后续请求的历史记录的一部分时，其推理部分会作为 `reasoning_content` 回传，DeepSeek 在思考模式下的助手工具调用消息中需要此项。

### 流式传输推理内容 {#_streaming_reasoning_content}

进行流式传输时，每个分块（chunk）都将其推理增量作为分部 `ReasoningPart` 携带，并将其文本增量作为分部 `TextPart` 携带，因此你可以在它们到达时进行追加：

```java
Flux<ChatResponse> responseFlux = chatModel.stream(
    new Prompt("Solve this logic puzzle...")
);

StringBuilder reasoning = new StringBuilder();
StringBuilder answer = new StringBuilder();

responseFlux.subscribe(chunk -> {
    AssistantMessage message = chunk.getResult().getOutput();

    // 累加推理增量
    for (ReasoningPart part : message.getReasoning()) {
        reasoning.append(part.text());
    }

    // 累加最终答案
    answer.append(message.getText());
});
```

由 `ChatClient` 或 `MessageAggregator` 生成的聚合响应包含完整的 `ReasoningPart`，随后是完整的 `TextPart`。

::: info
流式分块中已弃用的 `reasoningContent` 元数据键保存的是迄今为止累积的推理内容，而不是增量，因此绝不能对其进行追加。
保留它一个版本是为了让“以最后一次为准”（last-wins）的元数据聚合仍能产出完整文本。
:::

### 示例：DeepSeek R1 {#_example_deepseek_r1}

DeepSeek R1 是一个公开其内部推理过程的推理模型：

```properties
spring.ai.openai.api-key=${DEEPSEEK_API_KEY}
spring.ai.openai.base-url=https://api.deepseek.com
spring.ai.openai.chat.model=deepseek-reasoner
```

当你向 DeepSeek R1 发起请求时，响应将同时包含推理内容（模型的思考过程）和最终答案。

有关推理模型的更多详细信息，请参阅 [DeepSeek API 文档](https://api-docs.deepseek.com/guides/reasoning_model)。

### 示例：带推理解析器的 vLLM {#_example_vllm_with_reasoning_parser}

当配置了推理解析器时，vLLM 支持推理模型：

```bash
vllm serve deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B \
    --enable-reasoning \
    --reasoning-parser deepseek_r1
```

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B
```

有关受支持的推理模型和解析器，请查阅 [vLLM 推理输出文档](https://docs.vllm.ai/en/latest/features/reasoning_outputs.html)。

::: info
`reasoning_content` 的可用性完全取决于你所使用的推理服务器。
并非所有兼容 OpenAI 的服务器都会公开推理内容，即使使用的是具备推理功能的模型也是如此。
请始终参考你的服务器 API 文档以了解响应中提供了哪些字段。
:::

### 在多轮对话中重放推理内容 {#replay-reasoning-content}

当携带推理的助手消息被包含在后续请求中时，Spring AI 会将该推理作为下一个请求的 `reasoning_content` 属性重放（关于哪些推理部分会被重放，请参阅 [Message Parts](../openai/chat.md#message-parts)）。
某些兼容 OpenAI 的推理端点（例如 DeepSeek 的思考模式）需要此属性，如果缺少该属性则会返回 HTTP 400。
而其他端点（例如 Groq）则会完全拒绝该属性。

你可以通过 `spring.ai.openai.chat.replay-reasoning-content`（或 `OpenAiChatOptions.replayReasoningContent`）来控制此行为。
未设置时（默认情况），只要存在该内容就会进行重放。
设置为 `false` 可禁止重放：

```properties
# 禁用推理内容重放（例如针对 Groq）
spring.ai.openai.chat.replay-reasoning-content=false
```

或通过 options 针对每个请求进行设置：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .replayReasoningContent(false)
    .build();

ChatResponse response = chatModel.call(new Prompt(messages, options));
```

## 针对兼容 OpenAI 提供商的工具调用附加属性 {#tool-call-additional-properties}

某些兼容 OpenAI 的提供商会在其响应中的工具调用对象上附带额外字段。
一个常见的示例是 Google Gemini 的 OpenAI 兼容端点，该端点会返回多轮工具调用所需的 `thought_signature` 字段：

```json
{
  "tool_calls": [
    {
      "id": "call_1",
      "type": "function",
      "function": { "name": "get_weather", "arguments": "{\"location\":\"Seoul\"}" },
      "extra_content": { "google": { "thought_signature": "..." } }
    }
  ]
}
```

如果后续请求中不存在这些特定于提供商的字段，某些模型会拒绝该工具调用历史记录。

Spring AI 会自动捕获提供商响应中工具调用对象上存在的任何额外字段，并在助手消息包含在后续请求中时逐字原样重放它们。
无需任何配置——该行为对阻塞流和流式传输流均完全透明。

这些额外字段作为 JSON 对象字符串存储在相应 `ToolCallPart` 的 `OpaquePayload` 中，提供商为 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`，类型为 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`，因此它们会随消息部分一同留存：

```java
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ToolCallPart toolCallPart && toolCallPart.payload() != null
            && OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER.equals(toolCallPart.payload().provider())) {
        String extraFields = toolCallPart.payload().data(); // {"extra_content":{"google":{...}}}
    }
}
```

在一个版本中，它们还会被写入 `openai.tool_calls.additional_properties` 消息元数据键（即从工具调用 id 映射到同一 JSON 字符串的映射表）。
该键已被弃用：在重放时会优先使用 part 的 payload，仅在工具调用 part 没有该 payload 时（例如从较早版本写入的聊天记忆恢复的 part）才会读取该元数据映射表。

::: info
这仅适用于工具调用对象本身的额外字段。
嵌套的 `function` 对象内部的额外字段不会被保留。
:::