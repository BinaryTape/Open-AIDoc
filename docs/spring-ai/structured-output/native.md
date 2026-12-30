# 提供商原生结构化输出

默认情况下，[`.entity(…)`](./index.md) 会将 JSON Schema 作为文本指令附加到提示词中。
这是一种*响应端 (response-side)* 方式：要求模型遵循规范，并在生成后解析响应。

互补的方式则是*请求端 (request-side)* 约束：在 API 级别告知模型提供商，响应必须符合指定的 Schema。
大多数现代提供商都支持此功能（OpenAI 的 Structured Outputs、Anthropic 的结构化输出扩展、Gemini 的 `responseSchema`、Mistral 的 `response_format`）。

Spring AI 通过 `EntityParamSpec` consumer 上的一个开关提供了可移植的支持：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

在传输层发生的变化：

- 用户消息不再携带 JSON 格式指令（更简洁，消耗更少的 token）。
- Schema 作为 API 级别的字段发送给提供商。
- 提供商的运行时会强制约束一致性 —— 根本无法输出不符合规范的响应。

这带来了以下优势：

- **更高的可靠性**：模型保证输出符合 Schema。
- **更干净的提示词**：无需附加格式指令。
- **更佳的性能**：模型可以在内部针对结构化输出进行优化。

## Spring AI 如何检测支持情况 {#_how_spring_ai_detects_support}

Spring AI 通过检查模型的聊天选项（chat options）是否实现了 `StructuredOutputChatOptions` 接口来检测原生支持。
如果未实现，该标志将被静默忽略，调用将回退到基于提示词的默认方式。

## 支持的模型 {#_supported_models}

截至 Spring AI 2.1，以下提供商支持原生结构化输出。
无论装配的是哪一个，都可以使用相同的 `.useProviderStructuredOutput()` 调用：

- **OpenAI**：支持 JSON Schema 的 GPT-4o 及后续模型，同时支持 Chat Completions API 和 [Responses API](../integrations/models/openai/responses.md)。
- **Anthropic**：Claude 3.5 Sonnet 及后续模型。
- **Amazon Bedrock Converse**：通过 Converse API 支持结构化输出的模型（参见 [Bedrock Converse 结构化输出](../integrations/models/bedrock/converse.md#structured-output)）。
- **Google GenAI**：Gemini 1.5 Pro 及后续模型。
- **Mistral AI**：支持 JSON Schema 的 Mistral Small 及后续模型。
- **Ollama**：支持 JSON Schema 的模型（视具体模型而定；参见[已知限制](#_known_limitations)）。
- **Quixotic AI Jinfer**：所有聊天模型。Schema 会被编译为语法规则，并在 token 采样期间强制执行（参见 [jinfer 结构化输出](../integrations/models/jinfer/chat.md#structured-output)）。

## 为什么默认关闭 {#_why_its_off_by_default}

出于兼容性考虑。
较旧或不支持的模型会拒绝该请求，而基于提示词的默认方式在任何地方都有效。

::: warning
原生结构化输出**默认未启用**，因为不同模型和提供商之间的支持情况存在显著差异。
仅当需要其提供的更强 API 级别 Schema 强制约束时才启用它，并且务必使用具体的模型版本进行测试。
:::

## 已知限制 {#_known_limitations}

即使在宣称支持该功能的提供商上，原生结构化输出支持通常也是*部分*实现的 —— 支持的 JSON Schema 特性范围各不相同。
`$ref`、深度嵌套数组、`allOf`/`anyOf`/`oneOf`、正则表达式模式以及递归类型都是常见的限制。
这种情况可能导致的数据结构偏差（shape drift），正好是 [`validateSchema()`](./validation.md) 所擅长捕获的。

### Ollama：模型特定的不稳定性 {#_ollama_model_specific_instability}

并非所有 Ollama 模型都能可靠地遵循结构化输出的 Schema 约束。
特别是内置推理或“思考”模式的模型（例如 `qwen3:8b`、`qwen3.5:9b` 以及其他较新的 Qwen 变体），可能会以纯文本形式返回其内部推理过程，而不是结构化 JSON，从而导致 `BeanOutputConverter` 中发生反序列化错误，例如：

```text
StreamReadException: Unrecognized token 'The': was expecting (JSON String, Number, Array, Object or token 'null', 'true' or 'false')
```

如果在 Ollama 中遇到此问题，请尝试其他模型（例如 `llama3.1:latest`）或回退到默认的基于提示词的方式。
您还可以将 `useProviderStructuredOutput()` 与 `validateSchema()` 结合使用，以便自动重试格式错误的响应：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

### OpenAI：不支持顶层数组 {#_openai_no_top_level_array_support}

OpenAI Structured Outputs API 不接受顶层 JSON 数组作为响应 Schema（参见 [OpenAI 社区讨论](https://community.openai.com/t/support-top-level-array-in-json-schema/896048)）。
在启用原生结构化输出的情况下请求 `List<T>` 将导致 API 错误。

```java
// 在 OpenAI 原生结构化输出下无法正常工作：
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {},
            spec -> spec.useProviderStructuredOutput()); // 在 OpenAI 下会失败
```

请改用以下替代方案之一：

```java
// 方案 1：将列表包装在容器 record 中
record FilmographyList(List<ActorsFilms> films) {}

FilmographyList result = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(FilmographyList.class, spec -> spec.useProviderStructuredOutput());
List<ActorsFilms> films = result.films();

// 方案 2：使用默认的基于提示词的方式（不需要原生输出）
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

默认的基于提示词的流程没有此类限制 —— 在不使用 `useProviderStructuredOutput()` 的情况下，顶层数组可以正常工作。

## 全局启用 {#_enabling_globally}

`useProviderStructuredOutput()` 是针对单次调用的开关。
若要为 `ChatClient` 上的每次调用都启用原生结构化输出，请设置 `AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT` advisor 参数 —— 可以作为构建器上的默认设置，也可以针对每个请求分别设置：

```java
// 单个请求
ActorsFilms films = chatClient.prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);

// 全局在构建器上设置
@Bean
ChatClient chatClient(ChatClient.Builder builder) {
    return builder
        .defaultAdvisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
        .build();
}
```

## 提供商内置的 JSON 模式 {#_provider_built_in_json_mode}

独立于 `useProviderStructuredOutput()`，一些 AI 模型提供了专用的配置选项来直接生成结构化（通常是 JSON）输出：

- [OpenAI Structured Outputs](../integrations/models/openai/chat.md#_structured_outputs) 可以确保模型生成的响应严格符合您提供的 JSON Schema。可以在 `JSON_OBJECT`（有效 JSON）或带有提供 Schema 的 `JSON_SCHEMA` 之间进行选择（`spring.ai.openai.chat.response-format` 选项）。
- [Ollama](../integrations/models/ollama/chat.md) 提供了 `spring.ai.ollama.chat.format` 选项来指定响应格式：`json` 表示任意 JSON 结构，或指定响应必须遵循的 JSON Schema。
- [Quixotic AI Jinfer](../integrations/models/jinfer/chat.md#structured-output) 提供了 `JinferChatOptions.grammar(…)` 选项，可将回复约束为任意 [GBNF 语法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)。
- [Mistral AI](../integrations/models/mistral-ai/chat.md) 提供了 `spring.ai.mistralai.chat.response-format` 选项。将其设置为 `{ "type": "json_object" }` 可启用 JSON 模式；将其设置为 `{ "type": "json_schema" }` 并提供相应的 Schema 可启用与您的 Schema 相匹配的原生结构化输出。