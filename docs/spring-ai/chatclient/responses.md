# 响应与流式传输

## ChatClient 响应 {#_chatclient_responses}

`ChatClient` API 提供了多种使用流式 API 格式化来自 AI 模型响应的方法。

### 返回 ChatResponse {#_returning_a_chatresponse}

AI 模型的响应是一个由 `[ChatResponse](../models/chat.md#ChatResponse)` 类型定义的丰富结构。
它包含关于响应是如何生成的元数据，并且还可以包含多个响应（称为 [Generation](../models/chat.md#Generation)），每个响应都有自己的元数据。
元数据包括用于创建响应的 token 数量（每个 token 大约相当于 3/4 个单词）。
此信息非常重要，因为托管的 AI 模型是根据每次请求使用的 token 数量计费的。

下面展示了一个在调用 `call()` 方法之后调用 `chatResponse()` 以返回包含元数据的 `ChatResponse` 对象的示例：

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();
```

#### 完成原因类别 {#finish-reason-categories}

每个 `Generation` 都会报告模型停止的原因，使用其提供程序所采用的名称：`stop`、`end_turn`、`STOP`、`content_filter`、`refusal`、`SAFETY` 等。
`getFinishReason()` 返回该原始名称。
`getFinishReasonCategory()` 将其映射到对每个提供程序都通用的 `FinishReasonCategory`：

| 类别 | 含义 |
| --- | --- |
| `COMPLETED` | 模型完成了回答。 |
| `TRUNCATED` | 长度或 token 限制截断了回答。 |
| `TOOL_CALL` | 模型请求调用工具。 |
| `FILTERED` | 安全过滤器停止了回答，或者模型拒绝回答。 |
| `OTHER` | 提供程序之间没有通用含义的原因，或者 Spring AI 未知的原因。 |
| `UNSPECIFIED` | 提供程序未给出原因。 |

该类别可与原始完成原因一起读取：

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();

ChatGenerationMetadata metadata = chatResponse.getResult().getMetadata();
if (metadata.getFinishReasonCategory() == FinishReasonCategory.FILTERED) {
    // 安全过滤器停止了回答，或者模型拒绝回答。
    String reason = metadata.getFinishReason();
}
```

`ChatResponse.hasFinishReasonCategory(…)` 可以判断响应的任意生成是否以某个特定类别完成。

每个聊天模型都会对其自身的完成原因进行分类，因为它知道其提供程序的名称含义并能看到完整的提供程序响应。
这也涵盖了单凭完成原因无法反映的停止情况：

- OpenAI 会在其自身的字段中报告模型的拒绝，并带有普通的 `stop`。
  该生成属于 `FILTERED`，拒绝信息位于消息的 `refusal` 元数据中。
- 当模型请求工具时，Gemini 和 Ollama 会报告普通的停止。
  该生成属于 `TOOL_CALL`。

自定义的 `ChatModel` 可以通过 `ChatGenerationMetadata.builder().finishReasonCategory(…)` 设置类别。
对于未携带类别的生成，将根据其常见名称（例如 `stop`、`length` 和 `content_filter`）从原始完成原因推导而来。

在流中，每个分块（chunk）都会根据该分块所包含的内容进行分类。
如果提供程序将停止信息分散在多个分块中，例如 OpenAI 的拒绝，或者 Gemini 请求工具调用后紧跟包含完成原因的分块，则该原因既不会成为最后一个分块的类别，也不会成为聚合响应的类别。

### 返回实体 {#_returning_an_entity}

你通常希望返回从返回的 `String` 映射而来的实体类。
`entity()` 方法提供了此功能。

例如，给定 Java record：

```java
record ActorFilms(String actor, List<String> movies) {}
```

你可以使用 `entity()` 方法轻松地将 AI 模型的输出映射到此 record，如下所示：

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class);
```

还有一个签名为 `entity(ParameterizedTypeReference<T> type)` 的重载 `entity` 方法，允许你指定泛型 List 等类型：

```java
List<ActorFilms> actorFilms = chatClient.prompt()
    .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorFilms>>() {});
```

#### 可靠性开关：EntityParamSpec {#_reliability_switches_entityparamspec}

所有 `entity()` 重载都接受一个可选的 `Consumer<EntityParamSpec>`，用于启用两个独立的、可组合的行为：

- `validateSchema()` — 根据实体架构（schema）验证 JSON 响应，并在失败时自动使用错误反馈进行重试。
- `useProviderStructuredOutput()` — 将架构作为 API 级别的约束发送给提供程序，而不是作为提示文本。

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

有关这些开关、支持的提供程序、限制以及底层转换器 API 的完整详细信息，请参阅[结构化输出](../structured-output/index.md)参考文档。

#### 当安全过滤器停止响应时 {#_when_a_safety_filter_stops_the_response}

被安全过滤器停止或模型拒绝回答的响应通常是空的、被截断的，或者是纯文本的拒绝。
它不是所请求的实体，解析它会失败并产生一个无法说明原因的错误。
当 `entity()` 转换的生成以 `FILTERED` [类别](#finish-reason-categories)完成，且其文本为空或无法转换时，`entity()` 会抛出 `ContentFilteredException`：

```java
try {
    ActorFilms actorFilms = chatClient.prompt()
        .user("Generate the filmography for a random actor.")
        .call()
        .entity(ActorFilms.class);
}
catch (ContentFilteredException ex) {
    String reason = ex.getFinishReason(); // 按照提供程序的命名，例如 "content_filter"
    String text = ex.getText();           // 提供程序返回的内容，可能为空
}
```

解析错误（如果存在）将作为该异常的 cause。
如果过滤后的响应仍然能够转换，则会作为实体返回。

护栏 Advisor 的拒绝也会以同样的方式报告，抛出 `GuardrailRefusalException`，它是 `ContentFilteredException` 的子类（请参阅 [Advisors](../advisors/index.md)）。

`responseEntity()` 对于被过滤的响应不会抛出异常。
它返回实体为 `null` 的响应，完成原因从响应中读取。
`content()`、`chatResponse()` 和流式传输会按提供程序交付的原样返回响应。

### 流式响应 {#_streaming_responses}

`stream()` 方法允许你获取异步响应，如下所示：

```java

Flux<String> output = chatClient.prompt()
    .user("Tell me a joke")
    .stream()
    .content();
```

你还可以使用 `Flux<ChatResponse> chatResponse()` 方法对 `ChatResponse` 进行流式传输。

`stream()` 方法没有 `entity()` 方法。
若要从流中获取实体，请聚合响应并使用[结构化输出转换器](../structured-output/converters.md)进行转换，如下所示。
这也演示了在流式 API 中使用形参的方法，文档稍后的部分将对此进行更详细的讨论。

```java
var converter = new BeanOutputConverter<>(new ParameterizedTypeReference<List<ActorFilms>>() {});

Flux<String> flux = chatClient.prompt()
    .user(u -> u.text("""
                        Generate the filmography for a random actor.
                        {format}
                      """)
            .param("format", converter.getFormat()))
    .stream()
    .content();

String content = flux.collectList().block().stream().collect(Collectors.joining());

List<ActorFilms> actorFilms = converter.convert(content);
```

## call() 返回值 {#_call_return_values}

在 `ChatClient` 上指定 `call()` 方法之后，响应类型有几种不同的选项：

- `String content()`：返回响应的字符串内容
- `ChatResponse chatResponse()`：返回 `ChatResponse` 对象，其中包含多个生成以及有关响应的元数据，例如用于创建响应的 token 数量。
- `ChatClientResponse chatClientResponse()`：返回包含 `ChatResponse` 对象和 ChatClient 执行上下文的 `ChatClientResponse` 对象，使你能够访问在 Advisor 执行期间使用的额外数据（例如在 RAG 流程中检索到的相关文档）。
- `entity()` 用于返回 Java 类型

  - `entity(ParameterizedTypeReference<T> type)`：用于返回实体类型的 `Collection`。
  - `entity(Class<T> type)`：用于返回指定的实体类型。
  - `entity(StructuredOutputConverter<T> structuredOutputConverter)`：用于指定一个 `StructuredOutputConverter` 实例以将 `String` 转换为实体类型。
  - `entity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`：同上，带有可选的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。
  - `entity(Class<T> type, Consumer<EntityParamSpec> spec)`：同上，带有可选的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。
  - `entity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`：同上，带有可选的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。

- `responseEntity()` 用于同时返回 `ChatResponse` 和 Java 类型。
  当你需要在单次调用中同时访问完整的 AI 模型响应（包含元数据和生成）以及结构化输出实体时，这非常有用。

  - `responseEntity(Class<T> type)`：用于返回包含完整 `ChatResponse` 对象和特定实体类型的 `ResponseEntity`。
  - `responseEntity(Class<T> type, Consumer<EntityParamSpec> spec)`：同上，带有可选的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。
  - `responseEntity(ParameterizedTypeReference<T> type)`：用于返回包含完整 `ChatResponse` 对象和实体类型 `Collection` 的 `ResponseEntity`。
  - `responseEntity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`：同上，带有可选的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。
  - `responseEntity(StructuredOutputConverter<T> structuredOutputConverter)`：用于返回包含完整 `ChatResponse` 对象和使用指定 `StructuredOutputConverter` 转换后的实体的 `ResponseEntity`。
  - `responseEntity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`：同上，带有可选的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。

你也可以调用 `stream()` 方法来代替 `call()`。

::: info
调用 `call()` 方法实际上并不会触发 AI 模型的执行。
相反，它只是指示 Spring AI 是使用同步调用还是流式调用。
实际的 AI 模型调用发生在调用诸如 `content()`、`chatResponse()` 和 `responseEntity()` 等方法时。
:::

## stream() 返回值 {#_stream_return_values}

在 `ChatClient` 上指定 `stream()` 方法之后，响应类型有以下几种选项：

- `Flux<String> content()`：返回 AI 模型生成的字符串的 `Flux`。
- `Flux<ChatResponse> chatResponse()`：返回 `ChatResponse` 对象的 `Flux`，其中包含关于响应的额外元数据。
- `Flux<ChatClientResponse> chatClientResponse()`：返回包含 `ChatResponse` 对象和 ChatClient 执行上下文的 `ChatClientResponse` 对象的 `Flux`，使你能够访问在 Advisor 执行期间使用的额外数据（例如在 RAG 流程中检索到的相关文档）。