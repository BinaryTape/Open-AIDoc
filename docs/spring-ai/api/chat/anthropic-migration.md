# 将 Anthropic 模块迁移到官方 Java SDK

在 `2.0.0-M3` 中，`spring-ai-anthropic` 基于官方的 `com.anthropic:anthropic-java` SDK 进行了重写，替换了之前自研的 `RestClient` / `WebClient` 实现。原先的 `AnthropicApi` 类是一个拥有 2,300 行代码、包含 47 个嵌套 DTO record 的文件。

新模块是该 SDK 的轻量适配器，而非并行的 API。Spring AI 的价值在于其自身的抽象——`ChatModel`、`ChatClient`、顾问（advisors）、可观测性、自动配置——以及跨提供商通用的功能。在 SDK 已经覆盖相关关注点的地方（缓存控制建模、流式处理、速率限制处理），原模块的包装层已被移除而非继续沿用，因此应用程序可以直接使用 SDK 的类型。这既保持了较小的 API 表面积，又避免了随着 Anthropic 发布新 SDK 版本而产生偏离。

Maven 坐标、`spring-ai-starter-model-anthropic` Boot starter 以及 `spring.ai.anthropic.*` 配置属性均保持不变。
`ChatClient` API 保持不变。
`ChatModel.call(Prompt)` 和 `ChatModel.stream(Prompt)` 保持其原有签名。
`AnthropicChatOptions` 保留了所有现有字段，并新增了技能（skills）、网络搜索、服务层级（service tier）、推理地理位置（inference geo）以及结构化输出相关字段。

## Anthropic Java SDK 3.x {#anthropic-sdk-3}

Spring AI 现在使用 Anthropic Java SDK `3.4.0`，对应 API 版本为 `2026-10-21`。
该升级不需要对其他依赖项版本进行更改。

请从 Java 配置和提示词选项中移除 `temperature`、`topP` 和 `topK`，包括显式指定的默认值。
移除对应的 `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p` 和 `spring.ai.anthropic.chat.top-k` 属性，包括它们旧版的 `.options` 别名。
为了保持兼容性，这些 Java 方法和 Boot 属性被保留但已标记为弃用。
非 null 的采样值，无论是设置为模型默认值还是请求级覆盖值，都会被丢弃且绝不会发送到 API。
在构建模型时以及针对每个携带这些值的请求，都会记录一条列出被丢弃值的 `WARN` 日志消息。
扩展思考（Extended thinking）不再需要设置 `temperature(1.0)`。

API 密钥现在使用 `Authorization: Bearer` 标头，而不是 `X-Api-Key`。
请更新依赖于旧标头的代理、请求拦截器和标头允许列表。
覆盖身份验证的自定义拦截器现在必须替换 `Authorization`。

直接调用 SDK 的调用方必须使用 `addUserMessageOfContentBlockParams` 和 `addAssistantMessageOfContentBlockParams`，而不是它们对应的 `OfBlockParams` 方法。
`MessageParam` 现在是特定角色消息类型的联合类型，其内容访问器使用 `contentBlockParams`、`asContentBlockParams` 和 `isContentBlockParams`。
`HttpRequest.body()` 以及重命名后的 `RequestOptions.timeout()` 和 `RequestOptions.followRedirects()` 访问器返回 `Optional`。
`HttpRequest` 构建器需要一个基础 URL（base URL）。

有关上游变更，请参阅 [Anthropic API 迁移指南](https://platform.claude.com/docs/en/api/migration-2026-10-21#java)。

## 变更内容 {#_what_changed}

| 方面 | 变更 |
| --- | --- |
| `AnthropicChatModel` 构建 | 公共构造函数已移除。请使用 `AnthropicChatModel.builder()`。 |
| `org.springframework.ai.anthropic.api.AnthropicApi` 及其嵌套 DTO | 已移除。如需直接访问 API，请使用 SDK 的 `com.anthropic.client.AnthropicClient`。 |
| `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker`、`CacheEligibilityResolver` | 已从 `org.springframework.ai.anthropic.api`（及 `api.utils`）移至根包 `org.springframework.ai.anthropic`。枚举值未改变。 |
| `CitationDocument` | 重命名为 `AnthropicCitationDocument`。 |
| `AnthropicCacheType`、`StreamHelper`、`metadata.AnthropicRateLimit` | 已移除，无直接替代项。 |
| 默认 `maxTokens` | 从 `500` 改为 `4096`。 |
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

自动配置会生成一个装配了基于新 SDK 实现的 `AnthropicChatModel` bean。调用端代码不受影响。

唯一需要留意的行为变更是新的默认 `maxTokens` 值（参见[默认 `maxTokens` 现为 4096](#default-max-tokens)）。

## 如果以编程方式构建 `AnthropicChatModel` {#programmatic-construction}

请将直接使用构造函数的做法替换为构建器：

```java
// 变更前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi,
    AnthropicChatOptions.builder().model("claude-haiku-4-5").maxTokens(2048).build(),
    retryTemplate,
    toolCallingManager);

// 变更后
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(AnthropicChatOptions.builder()
        .model("claude-haiku-4-5")
        .maxTokens(2048)
        .build())
    .toolCallingManager(toolCallingManager)
    .build();
```

构建器还支持 `baseUrl`、`timeout`、`maxRetries`、`proxy`、`customHeaders`、`observationRegistry` 和 `observationConvention`。
不再提供 `retryTemplate` 构建器方法；重试现在由 SDK 处理（参见[重试使用 SDK 的 `maxRetries`，而非 `RetryTemplate`](#retry-behavior)）。

## 如果导入了缓存或引用类型 {#_if_you_imported_cache_or_citation_types}

缓存和引用帮助程序类已从 `api`（及 `api.utils`）子包移至根包 `org.springframework.ai.anthropic`。
请按如下方式更新导入：

| 旧导入 | 新导入 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy` 的枚举值（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）和 `AnthropicCacheTtl` 的枚举值（`FIVE_MINUTES`、`ONE_HOUR`）保持不变。
在重命名后的 `AnthropicCitationDocument` 上，工厂方法 `plainText(…)`、`pdf(…)` 和 `customContent(…)` 仍然存在。

## 如果直接使用了 `AnthropicApi` {#_if_you_used_anthropicapi_directly}

`AnthropicApi` 及其嵌套的 DTO record 和 `AnthropicCacheType` 均已被移除。在考虑使用 SDK 客户端之前，请先评估 `AnthropicChatModel` 是否能满足你的需求。通常情况下它是可以满足的，并且你还能保留框架集成能力。

`AnthropicChatModel` 在原生 `AnthropicClient` 之上增加了以下能力：

- 与提供商无关的请求和响应类型（`Prompt`、`ChatResponse`、`Generation`、`Usage`），因此应用程序代码无需依赖 `com.anthropic.*`。
- 与 `ToolCallback` 和 `ToolCallingManager` 循环集成的工具调用，包括自动多轮执行。
- 作为 Reactor `Flux<ChatResponse>` 的流式处理，而非 SDK 基于回调的 `AsyncStreamResponse`。
- 具备策略建模、TTL 控制和 4 断点强制限制的提示词缓存（`AnthropicCacheOptions`）。
- 在 `ChatResponseMetadata` 下公开了具有四种位置变体的 `Citation`。
- 将技能、内置网络搜索、服务层级、推理地理位置和结构化输出作为 `AnthropicChatOptions` 字段提供，均可通过 `spring.ai.anthropic.chat.*` 进行绑定。
- Spring Boot 自动配置与 Micrometer 观测（observation）。
- 模型之上的 `ChatClient` 流水线（顾问、消息模板、RAG、会话记忆、结构化输出转换器）。
- 提供商可移植性：相同的 `ChatClient` 代码可在 OpenAI、Bedrock、Google GenAI 等平台运行。

对于典型的对话用法，请切换为 `AnthropicChatModel.builder()`（参见[如果以编程方式构建 `AnthropicChatModel`](#programmatic-construction)）：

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
    .apiKey(apiKey)
    .defaultOptions(AnthropicChatOptions.builder()
        .model("claude-haiku-4-5")
        .maxTokens(1024)
        .build())
    .build();
ChatResponse response = chatModel.call(new Prompt("hello"));
```

如果你确实需要 `AnthropicChatModel` 未暴露的 Anthropic API 层面功能（例如 Beta 端点、Files API、自定义技能的 CRUD），可以直接降级使用 SDK 客户端。此时你脱离了框架体系——没有可观测性、没有提供商中立性，也没有 `ChatClient` 流水线：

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

以前自研的 record 类型在 SDK 的 `com.anthropic.models.messages.*` 包下都有直接对应的类型：

| 已移除的类型（旧 `AnthropicApi.*`） | SDK 替代项（`com.anthropic.models.messages.*`） |
| --- | --- |
| `ChatCompletionRequest` | `MessageCreateParams` |
| `ChatCompletionResponse` | `Message` |
| `AnthropicMessage` | `MessageParam` |
| `ContentBlock` | `ContentBlock`（密封联合类型：`TextBlock`、`ToolUseBlock`、`ThinkingBlock`、`RedactedThinkingBlock`、`ServerToolUseBlock`、`WebSearchToolResultBlock`、`ContainerUploadBlock` 等） |
| `Tool` | `Tool` |
| `ToolChoiceAuto` / `ToolChoiceAny` / `ToolChoiceTool` / `ToolChoiceNone` | `ToolChoice`（包含 `ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool`、`ToolChoiceNone` 变体的密封联合类型） |
| `Source`（图像 / PDF 媒体） | `Base64ImageSource`、`UrlImageSource`、`Base64PdfSource`、`UrlPdfSource` |
| `MessageStartEvent`、`ContentBlockStartEvent`、`ContentBlockDeltaEvent`、`MessageDeltaEvent` 等 | `RawMessageStreamEvent`（密封联合类型） |

::: info
`ToolUseBlock.input()` 返回的是 SDK 的 `JsonValue`，而不是 JSON 字符串。在 `JsonValue` 上调用 `.toString()` 会生成类似于 JSON 但并非真正 JSON 的 Java Map 语法（`{key=value}`）。请使用 `JsonValue.Visitor<T>` 进行遍历或通过 Jackson 序列化以获取真正的 JSON 字符串。
:::

## 移除并替换为 SDK 对应项 {#_removed_in_favor_of_sdk_equivalents}

这些类型被废弃是因为 SDK 已经提供了相同的概念。请直接使用 SDK 类型。

| 已移除 | 替换为 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheType` | `com.anthropic.models.messages.CacheControlEphemeral`。旧枚举仅包含字面值 `ephemeral`，这也是 API 支持的唯一缓存控制类型。 |
| `org.springframework.ai.anthropic.api.StreamHelper` | `com.anthropic.core.http.AsyncStreamResponse<RawMessageStreamEvent>`。`StreamHelper` 是旧版 `WebClient` 流式处理链路中用于合并 SSE 的内部帮助程序；现在 SDK 原生分发流事件，Spring AI 在内部将其桥接到 Reactor `Flux`。调用 `ChatModel.stream(Prompt)` 的代码不受影响。 |
| `org.springframework.ai.anthropic.metadata.AnthropicRateLimit` | `com.anthropic.errors.RateLimitException`（重试耗尽后由 SDK 抛出），以及 SDK 响应对象上的标头。请将从 `ChatResponseMetadata` 读取速率限制元数据的代码替换为异常处理。 |

## 行为变更 {#_behavior_changes}

### 提示词级别的选项不再与模型默认值合并 {#prompt-option-merging}

在先前的模块中，提示词级别的 `AnthropicChatOptions` 会通过 `ModelOptionsUtils.copyToTarget(…)` 和 `ModelOptionsUtils.merge(…)` 合并到模型级别的默认值中，因此 `model`、`stopSequences` 及其他任何未设置的字段都会从模型的默认值中填入：

```java
// 变更前：仅设置了 maxTokens；model + stopSequences 从默认值继承。
Prompt prompt = new Prompt(
    "Tell me a joke",
    AnthropicChatOptions.builder().maxTokens(2048).build());
chatModel.call(prompt);
```

新模块不会执行合并。
提示词级别的选项实例将按原样使用；如果提示词没有提供选项，则使用模型默认值。

```java
// 变更后：提示词级别的选项必须是“完整的”，或者为 null。
Prompt prompt = new Prompt(
    "Tell me a joke",
    chatModel.getOptions().mutate().maxTokens(2048).build());
chatModel.call(prompt);
```

这是 [升级至 2.0.0-M5 — ChatOptions 处理](../../upgrade-notes.md#upgrading-to-2-0-0-M5) 中更广泛变更的前向移植，并在 Anthropic 中提前落地。
`ChatClient` 在传递给模型前会自行进行合并，因此使用 `ChatClient` 的调用方不受影响。

### 默认 `maxTokens` 现为 4096 {#default-max-tokens}

`AnthropicChatOptions` 的默认 `maxTokens` 从 `500` 改为 `4096`。
之前的默认值经常导致响应被截断；新值与其他 Spring AI 对话模块保持一致。

如果你此前依赖 `500` 来限制成本，请显式进行设置：

```properties
spring.ai.anthropic.chat.max-tokens=500
```

### 重试使用 SDK 的 `maxRetries`，而非 `RetryTemplate` {#retry-behavior}

之前的模块在构造函数中接收 Spring Retry 的 `RetryTemplate`。
重试现在由 SDK 处理，并通过 `maxRetries` 进行配置（默认值为 `2`）：

```properties
spring.ai.anthropic.max-retries=5
```

任何专门为 Anthropic 模块配置的 `RetryTemplate` bean 都可以移除。
如需更精细的控制，可以通过自定义 `AnthropicSetup` 来配置 SDK 客户端。

### 流式思考事件 {#_streaming_thinking_events}

有两处变更会影响直接订阅原始 `Flux<ChatResponse>` 流的调用者（而非让 `ChatClient` 或 `MessageAggregator` 进行合并）。

每个流式数据块（chunk）现在都携带一个 `MessagePart`，该部分带有其所属内容块的索引（`StreamingParts.partIndex`），对于增量（deltas）还包含 `StreamingParts.isPartial`。
SDK 将思考文本及其签名作为独立事件分发，该模块也以同样的方式转发：带有思考文本的部分 `ReasoningPart`，接着是仅携带签名有效负载的部分 `ReasoningPart`，然后是作为部分 `TextPart` 的文本增量。
`MessageAggregator` 以及 `ChatClient` 内置的聚合功能会合并每个块的部分内容，并按块顺序重建消息。

流式数据块格式的完整集合：

| 块 | 数据块消息携带的内容 |
| --- | --- |
| 思考文本增量 | 对应块索引处的部分 `ReasoningPart(text)`；`getText()` 为空 |
| 思考签名增量 | 带有空文本和 `OpaquePayload("anthropic", "signature", …)` 的部分 `ReasoningPart` |
| 脱敏思考块（Redacted thinking block） | 不含文本且带有 `OpaquePayload("anthropic", "redacted_thinking", …)` 的完整 `ReasoningPart` |
| 服务端工具使用或结果、容器上传 | 持有该块 JSON 的完整 `UnknownPart`，在块结束时发出 |
| 文本增量 | 对应块索引处的部分 `TextPart`；`getText()` 返回增量内容 |
| 最终数据块（`message_delta`） | 对应块索引处的完整 `ToolCallPart`、完成原因（finish reason）及用量（usage）；`getText()` 为空 |
| 同步思考块（非流式） | 一个 `Generation`，其消息按块顺序持有 `ReasoningPart`、`TextPart` 和 `ToolCallPart` |

在一个版本周期内，思考、签名和脱敏数据块还会携带原有的元数据键 `properties.thinking = true`、`properties.thinkingText`、`properties.signature` 和 `properties.data`。
它们已被弃用并将在后续版本中移除；请改为读取各 Part。
非流式响应不再为每个思考块发出一个 `Generation`，也不再发出 `signature` 和 `data` 元数据键。

### 提示词缓存变更 {#_prompt_caching_changes}

如果你配置了 `AnthropicCacheOptions`，需要了解以下三种行为：

- **4 断点限制在 Spring AI 内部强制执行，而非在 API 端。** Anthropic 允许单次请求最多设置 4 个缓存断点。先前的模块会直接传递标记并由 API 拒绝超出的部分。`CacheBreakpointTracker` 现在会进行计数，并静默跳过超过 4 个之后的添加项，同时记录一次 `WARN` 日志。达到该上限的最常见情况是将 `SYSTEM_AND_TOOLS` 与多块系统缓存及引用文档结合使用。此前会因 API 错误而失败的请求现在可以在减少缓存的情况下执行成功，因此升级后请检查你的缓存命中率。
- **`AnthropicCacheStrategy.NONE` 表示“未设置”，而非“禁用”。** 在提示词级别设置 `NONE` 会回退到模型默认值。若要在模型默认开启缓存时将其关闭，请构建第二个将 `AnthropicCacheOptions.disabled()` 作为默认值的 `AnthropicChatModel`。
- **工具缓存的 TTL 取自 `MessageType.SYSTEM`。** 无论采用何种策略，`resolveToolCacheControl` 都会查找 `messageTypeTtl(MessageType.SYSTEM)`。设置 `messageTypeTtl(MessageType.USER, ONE_HOUR)` 对工具缓存没有影响。

### 客户端验证引用文档的一致性 {#_citation_document_consistency_is_validated_client_side}

Anthropic API 要求单个请求中配置了引用的所有 `DocumentBlockParam` 必须共享相同的 `citations.enabled` 值。
`AnthropicChatOptions.validateCitationConsistency()` 现在对此进行强制校验，并在请求发送前抛出 `IllegalArgumentException`。先前的模块则由 API 返回 HTTP 400。
混用了启用和禁用引用文档的测试或调用站点，现在将在构建期失败，而不会等到发起网络调用时才失败。

## 新增 OkHttp 传递依赖 {#_new_okhttp_transitive_dependency}

`com.anthropic:anthropic-java` 引入了 `com.squareup.okhttp3:okhttp`。
大多数应用程序不会感知到该变更；如果你有严格的依赖收敛规则或现有的 OkHttp 版本固定（pin），可能需要添加 `<dependencyManagement>` 条目。

## 新增功能特性 {#_new_capabilities}

此次迁移还启用了多项 Anthropic 功能特性。有关完整参考，请参阅 [Anthropic 对话](./anthropic-chat.md)。

- 原生技能（`AnthropicSkill`、`AnthropicSkillContainer`）。
- 内置网络搜索工具（`AnthropicWebSearchTool`）。
- 服务层级选择（`AnthropicServiceTier`）。
- 用于数据驻留的推理地理位置（`us`、`eu`）。
- 通过 `JsonOutputFormat` 和 `Effort` 支持的原生结构化输出（需要 `claude-sonnet-4-6` 或更高版本）。
- 扩展思考的显示模式（汇总 / 省略）。
- 具有四种位置变体（`CHAR_LOCATION`、`PAGE_LOCATION`、`CONTENT_BLOCK_LOCATION`、`WEB_SEARCH_RESULT_LOCATION`）的 `Citation` 类型。
- `AnthropicChatOptions#httpHeaders` 上的单请求 HTTP 标头，不同于 `AbstractAnthropicOptions` 上客户端级别的 `customHeaders`。`customHeaders` 在客户端设置一次并应用于所有请求；`httpHeaders` 按 `Prompt` 单独设置，并在构建请求时合并。这对于请求跟踪、Beta API 开关以及路由非常有用。

## 静默失败的情况 {#_things_that_fail_silently}

编译错误很容易排查。但以下情况不会抛出异常，而是会产生不同的输出结果。

- **部分设置的提示词级别选项。** `new Prompt(text, AnthropicChatOptions.builder().maxTokens(2048).build())` 不再从模型默认值中继承 `model`、`stopSequences` 等（参见[提示词级别的选项不再与模型默认值合并](#prompt-option-merging)）。不会出现编译错误，也不会抛出异常；请求将使用不同的值运行。如果升级后输出产生偏差且你直接调用了 `ChatModel`，请优先检查此处。
- 如果升级后费用上涨，请检查你是否曾依赖旧的 `500` token 的 `maxTokens` 默认值来限制响应长度。
- **超过 4 个的缓存断点会被丢弃。** 将多块系统缓存与工具及引用文档叠加使用可能会超出 Anthropic 的 4 断点上限。`CacheBreakpointTracker` 会跳过多出的断点并记录一次 `WARN`。此时缓存命中率会下降，但不会报错。
- 升级后大部分编译错误均源自陈旧的 `org.springframework.ai.anthropic.api.AnthropicCache*` 导入。在全项目范围内进行查找替换即可解决。