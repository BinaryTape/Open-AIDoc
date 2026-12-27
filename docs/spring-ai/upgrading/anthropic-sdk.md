# 将 Anthropic 模块迁移到官方 Java SDK

在 `2.0.0-M3` 中，`spring-ai-anthropic` 基于官方的 `com.anthropic:anthropic-java` SDK 进行了重写，替换了手写的 `RestClient` / `WebClient` 实现。
先前的 `AnthropicApi` 类是一个包含 2,300 行代码和 47 个嵌套 DTO record 的文件。

新模块是构建在 SDK 之上的轻量适配器，而非并行的 API。
Spring AI 的价值在于其自身的抽象——`ChatModel`、`ChatClient`、advisors、可观测性、自动配置——以及跨提供商通用的功能。
对于 SDK 已经覆盖的关注点（缓存控制建模、流式处理、速率限制处理），先前模块中的包装器已被废弃而不是继续沿用，因此应用程序可以直接使用 SDK 的类型。
这既保持了较小的暴露面，又避免了随着 Anthropic 发布新 SDK 版本而产生偏差。

Maven 坐标、`spring-ai-starter-model-anthropic` Boot starter 以及 `spring.ai.anthropic.*` 配置属性均保持不变。
`ChatClient` API 保持不变。
`ChatModel.call(Prompt)` 和 `ChatModel.stream(Prompt)` 保留了它们的方法签名。
`AnthropicChatOptions` 保留了所有现有字段，并新增了针对 skills、Web 搜索、服务层级（service tier）、推理地理位置（inference geo）以及结构化输出的字段。

## Anthropic Java SDK 3.x {#anthropic-sdk-3}

Spring AI 目前使用 API 版本为 `2026-10-21` 的 Anthropic Java SDK `3.8.0`。
本次升级不需要更改其他依赖项版本。

从 Java 配置和 Prompt 选项中移除 `temperature`、`topP` 和 `topK`，包括显式设置的默认值。
移除对应的 `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p` 和 `spring.ai.anthropic.chat.top-k` 属性，包括它们旧版的 `.options` 别名。
为了保持兼容性，Java 方法和 Boot 属性予以保留但已废弃。
非 null 的采样值，无论设置为模型默认值还是请求级覆盖值，都会被丢弃且绝不会发送到 API。
在构建模型时以及每次收到携带这些值的请求时，都会记录一条列出被丢弃值的 `WARN` 日志消息。
Extended thinking（扩展思考）不再需要设置 `temperature(1.0)`。

API 密钥现在使用 `Authorization: Bearer` 请求头，而不是 `X-Api-Key`。
请更新依赖于先前请求头的代理、请求拦截器和请求头允许列表。
重写身份验证的自定义拦截器现在必须替换 `Authorization`。

直接调用 SDK 的调用方必须使用 `addUserMessageOfContentBlockParams` 和 `addAssistantMessageOfContentBlockParams`，而不是它们对应的 `OfBlockParams` 方法。
`MessageParam` 现在是特定角色消息类型的联合类型，其内容访问器使用 `contentBlockParams`、`asContentBlockParams` 和 `isContentBlockParams`。
`HttpRequest.body()` 以及重命名后的 `RequestOptions.timeout()` 和 `RequestOptions.followRedirects()` 访问器返回 `Optional`。
`HttpRequest` 构建器需要基本 URL（base URL）。

有关上游的变更，请参阅 [Anthropic API 迁移指南](https://platform.claude.com/docs/en/api/migration-2026-10-21#java)。

## 变更内容 {#_what_changed}

| 领域 | 变更 |
| --- | --- |
| `AnthropicChatModel` 构建 | 移除了公共构造函数。请使用 `AnthropicChatModel.builder()`。 |
| `org.springframework.ai.anthropic.api.AnthropicApi` 及其嵌套 DTO | 已移除。若需直接访问 API，请使用 SDK 的 `com.anthropic.client.AnthropicClient`。 |
| `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker`、`CacheEligibilityResolver` | 已从 `org.springframework.ai.anthropic.api`（以及 `api.utils`）移动到根包 `org.springframework.ai.anthropic` 下。枚举值保持不变。 |
| `CitationDocument` | 重命名为 `AnthropicCitationDocument`。 |
| `AnthropicCacheType`、`StreamHelper`、`metadata.AnthropicRateLimit` | 已移除，无直接替代项。 |
| 默认 `maxTokens` | 从 `500` 更改为 `4096`。 |
| 传递依赖 `com.squareup.okhttp3:okhttp` | 新增，由 `com.anthropic:anthropic-java` 引入。 |

## 如果仅使用 `ChatClient` 或 `ChatModel` {#_if_you_use_only_chatclient_or_chatmodel}

如果你的代码如下所示，则无需进行迁移：

```java
@Autowired ChatClient.Builder builder;

String response = builder.build()
    .prompt("Tell me a joke")
    .call()
    .content();
```

自动配置会生成一个装配到基于新 SDK 实现的 `AnthropicChatModel` Bean。
调用方代码不受影响。

唯一需要注意的行为变更是新的默认 `maxTokens` 值（请参阅[默认 `maxTokens` 现为 4096](#default-max-tokens)）。

## 如果以编程方式构建 `AnthropicChatModel` {#programmatic-construction}

将直接使用构造函数替换为使用构建器（builder）：

```java
// 变更前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi,
    AnthropicChatOptions.builder().model("claude-haiku-4-5").maxTokens(2048).build(),
    retryTemplate,
    toolCallingManager);

// 变更后
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .apiKey(apiKey)
        .model("claude-haiku-4-5")
        .maxTokens(2048)
        .build())
    .toolCallingManager(toolCallingManager)
    .build();
```

选项构建器还支持 `baseUrl`、`timeout`、`maxRetries`、`proxy` 和 `customHeaders`。
模型构建器支持 `observationRegistry`，并且可以在模型上通过 `setObservationConvention(…)` 设置自定义观测约定。
构建器中没有 `retryTemplate` 方法；重试现在由 SDK 处理（请参阅[重试使用 SDK 的 `maxRetries`，而非 `RetryTemplate`](#retry-behavior)）。

## 如果导入了缓存或引用类型 {#_if_you_imported_cache_or_citation_types}

缓存和引用帮助程序类已从 `api`（以及 `api.utils`）子包移至根包 `org.springframework.ai.anthropic` 下。
按如下方式更新导入：

| 旧导入 | 新导入 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy`（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）和 `AnthropicCacheTtl`（`FIVE_MINUTES`、`ONE_HOUR`）的枚举值保持不变。
在重命名后的 `AnthropicCitationDocument` 上，`plainText(…)`、`pdf(…)` 和 `customContent(…)` 工厂方法依然存在。

## 如果直接使用了 `AnthropicApi` {#_if_you_used_anthropicapi_directly}

`AnthropicApi`、其嵌套的 DTO record 以及 `AnthropicCacheType` 已被移除。
在求助于 SDK 客户端之前，请考虑 `AnthropicChatModel` 是否能满足你的需求。
通常它是可以满足的，并且你还能保留框架集成能力。

`AnthropicChatModel` 在原生 `AnthropicClient` 之上增加了以下能力：

- 独立于提供商的请求和响应类型（`Prompt`、`ChatResponse`、`Generation`、`Usage`），使应用程序代码无需依赖 `com.anthropic.*`。
- 与 `ToolCallback` 和 `ToolCallingManager` 循环集成的工具调用，包括自动多轮执行。
- 作为 Reactor `Flux<ChatResponse>` 的流式处理，而不是 SDK 基于回调的 `AsyncStreamResponse`。
- 具有策略建模、TTL 控制和 4 断点强制限制的 Prompt 缓存（`AnthropicCacheOptions`）。
- 在 `ChatResponseMetadata` 下公开的具有四种位置变体的 `Citation`。
- Skills、内置 Web 搜索、服务层级、推理地理位置和结构化输出作为 `AnthropicChatOptions` 字段，均可从 `spring.ai.anthropic.chat.*` 进行绑定。
- Spring Boot 自动配置和 Micrometer 可观测性。
- 模型之上的 `ChatClient` 流水线（advisors、消息模板、RAG、对话记忆、结构化输出转换器）。
- 提供商可移植性：相同的 `ChatClient` 代码可以针对 OpenAI、Bedrock、Google GenAI 等运行。

对于典型的聊天用法，请切换到 `AnthropicChatModel.builder()`（请参阅[如果以编程方式构建 `AnthropicChatModel`](#programmatic-construction)）：

```java
// 变更前
AnthropicApi api = new AnthropicApi(apiKey);
AnthropicApi.ChatCompletionRequest req = new AnthropicApi.ChatCompletionRequest(
    AnthropicApi.ChatModel.CLAUDE_HAIKU_4_5.getValue(),
    List.of(new AnthropicApi.AnthropicMessage(List.of(new AnthropicApi.ContentBlock("hello")), AnthropicApi.Role.USER)),
    null, 1024, null, 0.7, null, null, null, null, false);
ResponseEntity<AnthropicApi.ChatCompletionResponse> resp = api.chatCompletionEntity(req);

// 变更后
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .apiKey(apiKey)
        .model("claude-haiku-4-5")
        .maxTokens(1024)
        .build())
    .build();
ChatResponse response = chatModel.call(new Prompt("hello"));
```

如果你确实需要 `AnthropicChatModel` 未暴露的 Anthropic API 层面（例如 Beta 端点、Files API、自定义 skills CRUD），请降级到 SDK 客户端。
此时你脱离了框架层面——无法享受可观测性、提供商无关性以及 `ChatClient` 流水线：

```java
import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.Model;

AnthropicClient client = AnthropicOkHttpClient.builder().apiKey(apiKey).build();
MessageCreateParams params = MessageCreateParams.builder()
    .model(Model.CLAUDE_HAIKU_4_5)
    .maxTokens(1024)
    .addUserMessage("hello")
    .build();
com.anthropic.models.messages.Message message = client.messages().create(params);
```

手写的 record 类型在 SDK 的 `com.anthropic.models.messages.*` 下有直接对应项：

| 已移除类型（旧版 `AnthropicApi.*`） | SDK 替代项（`com.anthropic.models.messages.*`） |
| --- | --- |
| `ChatCompletionRequest` | `MessageCreateParams` |
| `ChatCompletionResponse` | `Message` |
| `AnthropicMessage` | `MessageParam` |
| `ContentBlock` | `ContentBlock`（sealed union：`TextBlock`、`ToolUseBlock`、`ThinkingBlock`、`RedactedThinkingBlock`、`ServerToolUseBlock`、`WebSearchToolResultBlock`、`ContainerUploadBlock`……） |
| `Tool` | `Tool` |
| `ToolChoiceAuto` / `ToolChoiceAny` / `ToolChoiceTool` / `ToolChoiceNone` | `ToolChoice`（包含 `ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool`、`ToolChoiceNone` 变体的 sealed union） |
| `Source`（图像 / PDF 媒体） | `Base64ImageSource`、`UrlImageSource`、`Base64PdfSource`、`UrlPdfSource` |
| `MessageStartEvent`、`ContentBlockStartEvent`、`ContentBlockDeltaEvent`、`MessageDeltaEvent`…… | `RawMessageStreamEvent`（sealed union） |

::: info
`ToolUseBlock.input()` 返回的是 SDK 的 `JsonValue`，而不是 JSON 字符串。
在 `JsonValue` 上调用 `.toString()` 会生成类似于 JSON 但实际上并非 JSON 的 Java map 语法（`{key=value}`）。
请使用 `JsonValue.Visitor<T>` 遍历它或通过 Jackson 将其序列化，以获取真实的 JSON 字符串。
:::

## 移除并由 SDK 等价项替代 {#_removed_in_favor_of_sdk_equivalents}

这些类型已被移除，因为 SDK 已经提供了相同的概念。
请直接使用 SDK 类型。

| 已移除 | 替代使用 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheType` | `com.anthropic.models.messages.CacheControlEphemeral`。旧枚举仅携带文字值 `ephemeral`，这也是该 API 支持的唯一缓存控制类型。 |
| `org.springframework.ai.anthropic.api.StreamHelper` | `com.anthropic.core.http.AsyncStreamResponse<RawMessageStreamEvent>`。`StreamHelper` 曾是旧版 `WebClient` 流式路径的内部 SSE 合并帮助程序；SDK 现在原生分发流事件，Spring AI 在内部将其桥接到 Reactor `Flux`。调用 `ChatModel.stream(Prompt)` 的代码不受影响。 |
| `org.springframework.ai.anthropic.metadata.AnthropicRateLimit` | `com.anthropic.errors.RateLimitException`（在重试耗尽后由 SDK 抛出），以及 SDK 响应对象上的请求头。将从 `ChatResponseMetadata` 读取速率限制元数据的代码替换为异常处理。 |

## 行为变更 {#_behavior_changes}

### Prompt 级别的选项不再与模型默认值合并 {#prompt-option-merging}

先前的模块通过 `ModelOptionsUtils.copyToTarget(…)` 和 `ModelOptionsUtils.merge(…)` 将 Prompt 级别的 `AnthropicChatOptions` 合并到模型级别的默认值中，因此 `model`、`stopSequences` 和任何其他未设置的字段都会从模型的默认值中填充：

```java
// 变更前：仅设置了 maxTokens；model + stopSequences 从默认值继承。
Prompt prompt = new Prompt(
    "Tell me a joke",
    AnthropicChatOptions.builder().maxTokens(2048).build());
chatModel.call(prompt);
```

新模块不会进行合并。
Prompt 级别的选项实例将按原样使用；如果 Prompt 没有选项，则使用模型默认值。

```java
// 变更后：Prompt 级别的选项必须是“完整的”，或者为 null。
Prompt prompt = new Prompt(
    "Tell me a joke",
    chatModel.getOptions().mutate().maxTokens(2048).build());
chatModel.call(prompt);
```

这是 [升级到 2.0.0-M5 — ChatOptions 处理](./spring-ai-2-0.md) 中更广泛变更的前向移植，提前在 Anthropic 模块中落地。
`ChatClient` 在到达模型之前会执行自己的合并，因此使用 `ChatClient` 的调用方不受影响。

### 默认 `maxTokens` 现为 4096 {#default-max-tokens}

`AnthropicChatOptions` 的 `maxTokens` 默认值从 `500` 更改为 `4096`。
先前的默认值经常导致响应被截断；新值与其他 Spring AI 聊天模块保持一致。

如果你依赖 `500` 来限制开销，请显式设置它：

```properties
spring.ai.anthropic.chat.max-tokens=500
```

### 重试使用 SDK 的 `maxRetries`，而非 `RetryTemplate` {#retry-behavior}

先前的模块在其构造函数中接收一个 Spring Retry 的 `RetryTemplate`。
重试现在由 SDK 处理，并通过 `maxRetries`（默认值为 `2`）进行配置：

```properties
spring.ai.anthropic.max-retries=5
```

任何专门为 Anthropic 模块装配的 `RetryTemplate` Bean 都可以被移除。
如需更精细的控制，可以通过自定义 `AnthropicSetup` 来配置 SDK 客户端。

### 流式思考事件 {#_streaming_thinking_events}

订阅原始 `Flux<ChatResponse>` 流（而非让 `ChatClient` 或 `MessageAggregator` 折叠它）的用户会受到两处变更的影响。

每个流式数据块（chunk）现在都携带一个 `MessagePart`，其上标记了它所属内容块的索引（`StreamingParts.partIndex`），对于增量（delta），还带有 `StreamingParts.isPartial` 标记。
SDK 将思考文本及其签名作为单独的事件发送，模块也按此方式转发：包含思考文本的 partial ``ReasoningPart`，然后是仅携带签名载荷的 partial `ReasoningPart``，随后是作为 partial ``TextPart` 的文本增量。
`MessageAggregator`` 和 `ChatClient` 的内置聚合机制会合并每个块的部件（part），并按块顺序重建消息。

流式数据块形式的完整列表：

| 块 | 数据块消息携带的内容 |
| --- | --- |
| 思考文本增量 | 位于块索引处的 partial `ReasoningPart(text)`；`getText()` 为空 |
| 思考签名增量 | 带有空文本和 `OpaquePayload("anthropic", "signature", …)` 的 partial `ReasoningPart` |
| 删节思考块 | 没有文本且带有 `OpaquePayload("anthropic", "redacted_thinking", …)` 的完整 `ReasoningPart` |
| 服务端工具使用或结果，容器上传 | 包含块 JSON 的完整 `UnknownPart`，在块结束时发出 |
| 文本增量 | 位于块索引处的 partial `TextPart`；`getText()` 返回增量 |
| 最终数据块 (`message_delta`) | 位于各块索引处的完整 ``ToolCallPart`、完成原因（finish reason）和使用量（usage）；`getText()`` 为空 |
| 同步思考块（非流式） | 一个 `Generation`，其消息按块顺序包含 `ReasoningPart`、`TextPart` 和 `ToolCallPart` |

在单个版本中，思考、签名和已删节数据块仍会携带先前的元数据键 `properties.thinking = true`、`properties.thinkingText`、`properties.signature` 和 `properties.data`。
它们已被废弃并将在未来移除；请改读部件（parts）。
非流式响应不再为每个思考块发出一个 `Generation`，也不再发出 `signature` 和 `data` 元数据键。

### Prompt 缓存变更 {#_prompt_caching_changes}

如果你配置了 `AnthropicCacheOptions`，需要了解以下三种行为：

- **4 个断点的限制在 Spring AI 内部强制执行，而非在 API 端。** Anthropic 允许每个请求最多有 4 个缓存断点。
  先前的模块直接传递标记，让 API 拒绝多余的断点。
  `CacheBreakpointTracker` 现在会进行计数，并静默跳过超过 4 个之后的添加项，同时记录一次 `WARN` 日志。
  最容易触及此上限的情况是 `SYSTEM_AND_TOOLS` 与多块系统缓存及引用文档结合使用。
  以前因 API 错误而失败的请求现在可以通过减少缓存来成功执行，因此升级后请检查你的缓存命中率。
- **`AnthropicCacheStrategy.NONE` 表示“未设置”，而非“已禁用”。** 在 Prompt 级别设置 `NONE` 将回退到模型默认值。
  若要在模型默认启用的情况下关闭缓存，请构建第二个将 `AnthropicCacheOptions.disabled()` 作为其默认值的 `AnthropicChatModel`。
- **工具缓存 TTL 取自 `MessageType.SYSTEM`。** 无论采用何种策略，`resolveToolCacheControl` 都会查找 `messageTypeTtl(MessageType.SYSTEM)`。
  设置 `messageTypeTtl(MessageType.USER, ONE_HOUR)` 对工具缓存没有影响。

### 引用文档一致性在客户端进行验证 {#_citation_document_consistency_is_validated_client_side}

Anthropic API 要求单个请求中每个配置了引用的 `DocumentBlockParam` 必须共享相同的 `citations.enabled` 值。
`AnthropicChatOptions.validateCitationConsistency()` 现在对此进行强制检查，并在发送请求之前抛出 `IllegalArgumentException`。
先前的模块则由 API 返回 HTTP 400。
混用启用和禁用引用文档的测试或调用点现在将在构建时失败，而不是在网络调用时失败。

## OkHttp 新传递依赖 {#_new_okhttp_transitive_dependency}

`com.anthropic:anthropic-java` 引入了 `com.squareup.okhttp3:okhttp`。
大多数应用程序不会注意到这一点；如果你的项目有严格的依赖收敛（dependency-convergence）规则或现有的 OkHttp 版本锁定，可能需要添加 `<dependencyManagement>` 条目。

## 新功能特性 {#_new_capabilities}

本次迁移还启用了若干 Anthropic 功能。
有关完整参考，请参阅 [Anthropic 聊天](../integrations/models/anthropic/chat.md)。

- 原生 skills（`AnthropicSkill`、`AnthropicSkillContainer`）。
- 内置 Web 搜索工具（`AnthropicWebSearchTool`）。
- 服务层级选择（`AnthropicServiceTier`）。
- 用于数据驻留的推理地理位置（`us`、`eu`）。
- 通过 `JsonOutputFormat` 和 `Effort` 实现的原生结构化输出（需要 `claude-sonnet-4-6` 或更高版本）。
- 扩展思考（Extended-thinking）显示模式（概括 / 省略）。
- 具有四种位置变体的 `Citation` 类型（`CHAR_LOCATION`、`PAGE_LOCATION`、`CONTENT_BLOCK_LOCATION`、`WEB_SEARCH_RESULT_LOCATION`）。
- `AnthropicChatOptions#httpHeaders` 上的单请求 HTTP 请求头，与 `AbstractAnthropicOptions` 上的客户端级 `customHeaders` 分离。
  `customHeaders` 在客户端上设置一次并应用于每个请求；`httpHeaders` 按 `Prompt` 设置并在请求构建时合并。
  适用于请求跟踪、Beta API 开关和路由。

## 静默失败的情况 {#_things_that_fail_silently}

编译错误很容易处理。
但以下情况不会抛出异常，而是会产生不同的输出。

- **不完整的 Prompt 级别选项。** `new Prompt(text, AnthropicChatOptions.builder().maxTokens(2048).build())` 不再从模型的默认值继承 `model`、`stopSequences` 等（请参阅 [Prompt 级别的选项不再与模型默认值合并](#prompt-option-merging)）。
  没有编译错误，没有异常；请求会使用不同的值运行。
  如果升级后输出发生漂移并且你直接调用了 `ChatModel`，请首先检查此处。
- 如果升级后开销上升，请检查是否曾依赖旧的 `500` token 的 `maxTokens` 默认值来限制响应长度。
- **超过四个的缓存断点会被丢弃。** 将多块系统缓存与工具及引用文档堆叠可能会超出 Anthropic 的 4 断点上限。
  `CacheBreakpointTracker` 会跳过超出部分并记录一次 `WARN`。
  缓存命中率会下降，但不会报错。
- 过期的 `org.springframework.ai.anthropic.api.AnthropicCache*` 导入是升级后大多数编译错误的根源。
  在全项目范围内进行查找和替换即可修复它们。