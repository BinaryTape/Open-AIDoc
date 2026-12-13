# 提供商原生结构化输出

默认情况下，[`.entity(…)`](./structured-output.md) 会将 JSON schema 作为文本指令追加到 prompt 中。
这是一种*响应端*（response-side）的方法：要求模型遵循该指令，并在随后解析响应。

另一种互补的方法是*请求端*（request-side）约束：在 API 级别告知模型的提供商，响应必须符合指定的 schema。
大多数现代提供商都支持此功能（OpenAI 的 Structured Outputs、Anthropic 的结构化输出扩展程序、Gemini 的 `responseSchema`、Mistral 的 `response_format`）。

Spring AI 在 `EntityParamSpec` consumer 上提供了一个开关，以具备可移植性的方式公开了该功能：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

传输层（wire level）发生的变化：

- 系统 prompt 不再携带 JSON 格式指令（更整洁，消耗更少的 token）。
- schema 作为 API 级别字段发送给提供商。
- 提供商的运行时强制执行一致性校验——根本无法生成无效的响应。

这带来了：

- **更高的可靠性**：模型保证输出符合 schema。
- **更整洁的 prompt**：无需追加格式指令。
- **更优的性能**：模型可以在内部针对结构化输出进行优化。

## Spring AI 如何检测支持情况 {#_how_spring_ai_detects_support}

Spring AI 通过检查模型的聊天选项是否实现了 `StructuredOutputChatOptions` 接口来检测原生支持。
如果未实现，该标志将被静默忽略，调用将回退到基于 prompt 的默认方式。

## 支持的模型 {#_supported_models}

截至 Spring AI 2.0，以下提供商支持原生结构化输出。无论接入哪一个，同一个 `.useProviderStructuredOutput()` 调用均可正常工作：

- **OpenAI**：GPT-4o 及更高版本且支持 JSON Schema 的模型。
- **Anthropic**：Claude 3.5 Sonnet 及更高版本模型。
- **Google GenAI**：Gemini 1.5 Pro 及更高版本模型。
- **Mistral AI**：Mistral Small 及更高版本且支持 JSON Schema 的模型。
- **Ollama**：支持 JSON Schema 的模型（视具体模型而定；请参阅[已知局限性](#_known_limitations)）。
- **Qxotic jinfer**：所有聊天模型。schema 会编译为语法规则并在 token 采样期间强制执行（请参阅 [jinfer 结构化输出](../chat/jinfer-chat.md#structured-output)）。

## 为什么默认处于关闭状态 {#_why_its_off_by_default}

兼容性。
较旧或不支持的模型会拒绝该请求，而基于 prompt 的默认方式在任何地方都适用。

::: warning
原生结构化输出**默认不启用**，因为不同模型和提供商之间的支持情况差异很大。
仅在需要其提供的更强 API 级别 schema 强制约束时才启用它，并且务必使用具体的模型版本进行测试。
:::

## 已知局限性 {#_known_limitations}

即使在宣称支持该功能的提供商上，原生结构化输出支持通常也是*部分的*——其所接受的 JSON Schema 范围各不相同。
`$ref`、深度嵌套数组、`allOf`/`anyOf`/`oneOf`、正则表达式模式以及递归类型都是常见的限制。
由此可能导致的形态偏差，正是 [`validateSchema()`](./validation.md) 所擅长捕获的。

### Ollama：特定模型的不稳定性 {#_ollama_model_specific_instability}

并非所有 Ollama 模型都能可靠地遵循结构化输出 schema 约束。
特别是具有内置推理或“思考”模式的模型（例如 `qwen3:8b`、`qwen3.5:9b` 和其他较新的 Qwen 变体），可能会将其内部推理跟踪作为纯文本返回，而不是结构化的 JSON，从而导致 `BeanOutputConverter` 发生反序列化错误，例如：

```text
StreamReadException: Unrecognized token 'The': was expecting (JSON String, Number, Array, Object or token 'null', 'true' or 'false')
```

如果在 Ollama 中遇到此问题，请尝试其他模型（例如 `llama3.1:latest`）或回退到默认的基于 prompt 的方法。
你还可以将 `useProviderStructuredOutput()` 与 `validateSchema()` 结合使用，以便自动重试格式错误的响应：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

### OpenAI：不支持顶层数组 {#_openai_no_top_level_array_support}

OpenAI Structured Outputs API 不接受顶层 JSON 数组作为响应 schema（请参阅 [OpenAI 社区讨论](https://community.openai.com/t/support-top-level-array-in-json-schema/896048)）。
在启用原生结构化输出的情况下请求 `List<T>` 将导致 API 错误。

```java
// 与 OpenAI 原生结构化输出不兼容：
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {},
            spec -> spec.useProviderStructuredOutput()); // 在 OpenAI 下会失败
```

改为使用以下替代方案之一：

```java
// 选项 1：将列表包装在容器 record 中
record FilmographyList(List<ActorsFilms> films) {}

FilmographyList result = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(FilmographyList.class, spec -> spec.useProviderStructuredOutput());
List<ActorsFilms> films = result.films();

// 选项 2：使用默认的基于 prompt 的方法（不需要原生输出）
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

默认的基于 prompt 的流程没有此限制——在没有 `useProviderStructuredOutput()` 的情况下，顶层数组可以正常工作。

## 全局启用 {#_enabling_globally}

`useProviderStructuredOutput()` 是按调用配置的开关。
要在 `ChatClient` 上为每次调用启用原生结构化输出，请设置 `AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT` advisor 形参——可以作为 builder 上的默认设置，也可以按请求配置：

```java
// 按请求
ActorsFilms films = chatClient.prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);

// 全局配置在 builder 上
@Bean
ChatClient chatClient(ChatClient.Builder builder) {
    return builder
        .defaultAdvisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
        .build();
}
```

## 提供商内置 JSON 模式 {#_provider_built_in_json_mode}

独立于 `useProviderStructuredOutput()`，某些 AI 模型公开了专门的配置选项来直接生成结构化（通常是 JSON）输出：

- [OpenAI Structured Outputs](../chat/openai-chat.md#_structured_outputs) 可以确保模型生成的响应严格符合你提供的 JSON Schema。可以在 `JSON_OBJECT`（有效 JSON）或附带提供 schema 的 `JSON_SCHEMA` 之间进行选择（`spring.ai.openai.chat.response-format` 选项）。
- [Ollama](../chat/ollama-chat.md) 提供了 `spring.ai.ollama.chat.format` 选项来指定响应格式。目前唯一接受的值为 `json`。
- [Qxotic jinfer](../chat/jinfer-chat.md#structured-output) 提供了 `JinferChatOptions.grammar(…)` 选项，可将回复约束为任意 [GBNF 语法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)。
- [Mistral AI](../chat/mistralai-chat.md) 提供了 `spring.ai.mistralai.chat.response-format` 选项。将其设置为 `{ "type": "json_object" }` 可启用 JSON 模式；将其设置为 `{ "type": "json_schema" }` 并提供 schema 可启用匹配你的 schema 的原生结构化输出。