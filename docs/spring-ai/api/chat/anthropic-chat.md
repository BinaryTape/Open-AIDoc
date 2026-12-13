# Anthropic Chat

Spring AI 通过官方的 [Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java) 支持 Anthropic 的 Claude 模型，从而能够通过 Anthropic 的 API 访问 Claude。

## 前提条件 {#_prerequisites}

在 [Anthropic 控制台](https://console.anthropic.com/)创建帐户，并在 [API 密钥页面](https://console.anthropic.com/settings/keys)上生成 API 密钥。

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构建工件已发布到 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，将这些仓库添加到您的构建系统中。

为了帮助进行依赖项管理，Spring AI 提供了 BOM（物料清单，Bill of Materials），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

可以通过 `spring-ai-starter-model-anthropic` starter 使用 Spring Boot 自动配置。

**Maven**

将其添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

**Gradle**

或者添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-anthropic'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 配置属性 {#_configuration_properties}

使用 `spring.ai.anthropic.*` 属性配置 Anthropic 连接和聊天选项：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.anthropic.api-key` | Anthropic API 密钥 | - |
| `spring.ai.anthropic.base-url` | API 基础 URL | `https://api.anthropic.com` |
| `spring.ai.anthropic.timeout` | 在启动时固定到共享 HTTP 客户端中的构建期默认超时时间。可以通过在 `ChatClient` 上设置 `AnthropicChatOptions.timeout()` 或按请求的 prompt 选项在每次调用时进行重写。 | `60s` |
| `spring.ai.anthropic.max-retries` | 失败请求的最大重试次数 | `2` |
| `spring.ai.anthropic.custom-headers.*` | 添加到所有 Anthropic 客户端请求的自定义 HTTP 标头 | - |
| `spring.ai.anthropic.chat.model` | 模型名称 | `claude-haiku-4-5` |
| `spring.ai.anthropic.chat.max-tokens` | 最大 token 数 | `4096` |
| `spring.ai.anthropic.chat.temperature` | 已弃用并会被忽略，同时记录一条 `WARN` 日志；请移除该属性。 | - |
| `spring.ai.anthropic.chat.top-p` | 已弃用并会被忽略，同时记录一条 `WARN` 日志；请移除该属性。 | - |
| `spring.ai.anthropic.chat.top-k` | 已弃用并会被忽略，同时记录一条 `WARN` 日志；请移除该属性。 | - |
| `spring.ai.anthropic.chat.cache-options.strategy` | 要使用的缓存策略 | `NONE` |
| `spring.ai.anthropic.chat.cache-options.multi-block-system-caching` | 为每条系统消息使用单独的块 | `false` |
| `spring.ai.anthropic.chat.http-headers` | 传递给各个独立 API 调用的按请求 HTTP 标头。 | - |
| `spring.ai.anthropic.chat.inference-geo` | 处理请求的地理区域（`us` 或 `eu`） | - |
| `spring.ai.anthropic.chat.web-search-tool.max-uses` | 每个请求的最大网络搜索次数 | - |
| `spring.ai.anthropic.chat.web-search-tool.allowed-domains` | 用于限制搜索结果的域名列表（以逗号分隔） | - |
| `spring.ai.anthropic.chat.web-search-tool.blocked-domains` | 从搜索结果中排除的域名列表（以逗号分隔） | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.city` | 用于本地化搜索结果的城市 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.country` | ISO 3166-1 alpha-2 国家/地区代码 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.region` | 区域或州/省 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.timezone` | IANA 时区标识符 | - |
| `spring.ai.anthropic.chat.service-tier` | 容量路由：`auto`（可用时使用优先容量）或 `standard_only`（始终使用标准容量）。请参阅 [Service Tiers](https://docs.claude.com/en/api/service-tiers)。 | - |

## 手动配置 {#_manual_configuration}

[AnthropicChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatModel.java) 实现了 `ChatModel` 接口，并使用官方的 Anthropic Java SDK 连接到 Claude。

**Maven**

将 `spring-ai-anthropic` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-anthropic</artifactId>
</dependency>
```

**Gradle**

或者添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-anthropic'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 身份验证 {#_authentication}

通过编程方式或环境变量配置您的 API 密钥：

```java
var chatOptions = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(1024)
    .apiKey(System.getenv("ANTHROPIC_API_KEY"))
    .build();

var chatModel = AnthropicChatModel.builder()
    .options(chatOptions)
    .build();
```

或者设置环境变量并让 SDK 自动检测它：

```bash
export ANTHROPIC_API_KEY=<your-api-key>
```

```java
// API 密钥将从 ANTHROPIC_API_KEY 环境变量中自动检测
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .model("claude-sonnet-4-20250514")
        .maxTokens(1024)
        .build())
    .build();
```

### 基本用法 {#_basic_usage}

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或者使用流式响应
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

## 运行时选项 {#chat-options}

[AnthropicChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 类提供了模型配置，例如要使用的模型、最大 token 数以及停止序列。

在启动时，使用 `AnthropicChatModel.builder().defaultOptions(options).build()` 构造函数配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加新的、特定于请求的选项来重写默认选项。
例如，要为特定请求重写默认模型和最大 token 数：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(2048)
        .build()
    ));
```

### 聊天选项 {#_chat_options}

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| model | 要使用的 Claude 模型名称。模型包括：`claude-sonnet-4-20250514`、`claude-opus-4-20250514`、`claude-3-5-sonnet-20241022`、`claude-3-5-haiku-20241022` 等。请参阅 [Claude Models](https://docs.anthropic.com/en/docs/about-claude/models)。 | `claude-sonnet-4-20250514` |
| maxTokens | 响应中生成的最大 token 数。 | 4096 |
| temperature | 已弃用并会被忽略，同时记录一条 `WARN` 日志；请移除该选项。 | - |
| topP | 已弃用并会被忽略，同时记录一条 `WARN` 日志；请移除该选项。 | - |
| topK | 已弃用并会被忽略，同时记录一条 `WARN` 日志；请移除该选项。 | - |
| stopSequences | 会导致模型停止生成的自定义序列。 | - |
| apiKey | 用于身份验证的 API 密钥。如果未设置，则从 `ANTHROPIC_API_KEY` 环境变量中自动检测。 | - |
| baseUrl | Anthropic API 的基础 URL。 | [api.anthropic.com](https://api.anthropic.com) |
| timeout | 按调用重写的超时时间。当通过 `ChatClient.Builder.defaultOptions()` 或按请求的 `ChatClient.prompt().options(…)` 设置时，它仅限制该次调用，并重写 `spring.ai.anthropic.timeout` 构建期默认值。 | 60 秒 |
| maxRetries | 失败请求的最大重试次数。 | 2 |
| proxy | HTTP 客户端的代理设置。 | - |
| customHeaders | 所有请求中要包含的自定义 HTTP 标头（客户端级别）。 | - |
| httpHeaders | 按请求的 HTTP 标头。这些标头通过 `MessageCreateParams.putAdditionalHeader()` 添加到各个独立 API 调用中。适用于请求级跟踪、测试版 API 标头或路由。 | - |
| cacheOptions | 用于配置 prompt 缓存行为的选项。包括缓存策略、多块缓存、TTL 以及内容长度要求。 | - |
| thinking | 思考配置。使用便捷构建器 `thinkingEnabled(budgetTokens)`、`thinkingEnabled(budgetTokens, display)`、`thinkingAdaptive()`、`thinkingAdaptive(display)` 或 `thinkingDisabled()`，或者直接传递原始 `ThinkingConfigParam`。`display` 形参控制思考内容如何在响应中显示：`SUMMARIZED`（精简摘要）或 `OMITTED`（已脱敏，仅签名）。 | - |
| outputConfig | 用于结构化输出（JSON 架构）和努力程度控制的输出配置。使用 `outputConfig(OutputConfig)` 进行完整控制，或使用便捷方法 `outputSchema(String)` 和 `effort(OutputConfig.Effort)`。需要 `claude-sonnet-4-6` 或更高版本。 | - |
| inferenceGeo | 控制处理请求的地理区域。支持的值：`us`、`eu`。用于满足数据驻留合规性。可通过 `spring.ai.anthropic.chat.inference-geo` 配置。 | - |
| serviceTier | 控制请求的容量路由。使用 `MessageCreateParams.ServiceTier.AUTO` 适时使用优先容量，或使用 `STANDARD_ONLY` 始终使用标准容量。请参阅 [Service Tiers](https://docs.claude.com/en/api/service-tiers)。 | - |

### 工具调用选项 {#_tool_calling_options}

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| toolChoice | 控制模型调用哪个工具（如果有）。使用 `ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool` 或 `ToolChoiceNone`。 | AUTO |
| toolCallbacks | 要向模型注册的工具回调列表。 | - |
| disableParallelToolUse | 当为 true 时，模型在每次响应中最多使用一个工具。 | false |

::: tip
除了特定于模型的 [AnthropicChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 之外，您还可以使用通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建的可移植 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例。
:::

## 速率限制元数据 {#_rate_limit_metadata}

Anthropic API 在每个响应中都包含[速率限制标头](https://docs.anthropic.com/en/api/rate-limits#response-headers)，用于报告您当前的请求和 token 预算以及每个窗口的重置时间。
Spring AI 通过标准的 `ChatResponseMetadata#getRateLimit()` 访问器公开这些数据，该访问器返回从响应标头填充的 `AnthropicRateLimit`。

可移植的 `RateLimit` 接口公开了请求和 token 系列：

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 总体请求上限
rateLimit.getRequestsRemaining();  // 当前窗口中剩余的请求数
rateLimit.getRequestsReset();      // 距离请求窗口重置的时间

rateLimit.getTokensLimit();        // 总体 token 上限
rateLimit.getTokensRemaining();    // 当前窗口中剩余的 token 数
rateLimit.getTokensReset();        // 距离 token 窗口重置的时间
```

Anthropic 还会针对输入 token 和输出 token 报告单独的桶。
这些由 `AnthropicRateLimit` 具体类型公开：

```java
if (response.getMetadata().getRateLimit() instanceof AnthropicRateLimit anthropic) {
    anthropic.getInputTokensLimit();
    anthropic.getInputTokensRemaining();
    anthropic.getInputTokensReset();

    anthropic.getOutputTokensLimit();
    anthropic.getOutputTokensRemaining();
    anthropic.getOutputTokensReset();
}
```

如果 Anthropic 在给定响应中未返回任何速率限制标头，则 `getRateLimit()` 将返回一个 `EmptyRateLimit` 实例，这与其它 Spring AI 提供程序所使用的约定相一致。

同步 `call(Prompt)` 和流式 `stream(Prompt)` 路径均会填充速率限制元数据。
对于流式响应，标头在流开始时读取一次，并附加到携带最终用量的响应分块中，因此 `getRateLimit()` 在此处会解析为已填充数据的 `AnthropicRateLimit`。

::: info
为了读取响应标头，流式路径会在 `Schedulers.boundedElastic()` 工作线程上消费 Anthropic SDK 的阻塞流，因此流式调用在整个流持续期间都会持有一个工作线程。
:::

## 工具调用 {#_tool_calling}

`AnthropicChatModel` 支持工具调用。Claude 可以请求执行工具，但本身并不运行工具 —— Spring AI 负责处理执行。

对于大多数应用程序，请使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient` —— 请参阅[工具调用](../tools.md)。如需进行底层控制以自行驱动循环（例如将工具调用与 [prompt 缓存](#_prompt_caching)结合使用时），请参阅 [ChatModel 工具调用](../tools/chatmodel-tool-calling.md)。

### 工具选择选项 {#_tool_choice_options}

使用 `toolChoice` 选项控制 Claude 选择哪个工具：

```java
import com.anthropic.models.messages.ToolChoiceAny;
import com.anthropic.models.messages.ToolChoiceTool;
import com.anthropic.models.messages.ToolChoiceNone;

// 强制 Claude 使用任何可用工具
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceAny.builder().build())
    .toolCallbacks(...)
    .build();

// 强制 Claude 使用特定工具
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceTool.builder().name("getCurrentWeather").build())
    .toolCallbacks(...)
    .build();

// 完全禁止使用工具
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceNone.builder().build())
    .toolCallbacks(...)
    .build();
```

::: tip
Anthropic Java SDK 为常见的工具选择提供了便捷的静态工厂方法，这可以使您的代码更加简洁：

- 可以使用 `ToolChoice.auto()` 代替 `ToolChoice.ofAuto(…)`。
- 可以使用 `ToolChoice.any()` 代替 `ToolChoice.ofAny(…)`。
- 可以使用 `ToolChoice.none()` 代替 `ToolChoice.ofNone(…)`。
:::

## 流式处理 {#_streaming}

Anthropic SDK 模块同时支持同步和流式响应。流式处理允许 Claude 在生成响应时以增量方式返回。

```java
Flux<ChatResponse> stream = chatModel.stream(new Prompt("Tell me a story"));

stream.subscribe(response -> {
    String content = response.getResult().getOutput().getContent();
    if (content != null) {
        System.out.print(content);
    }
});
```

## 扩展思考 (Extended Thinking) {#_extended_thinking}

Anthropic Claude 模型支持“思考 (thinking)”功能，允许模型在提供最终答案之前展示其推理过程。这对于需要逐步推理的复杂问题（如数学、逻辑和分析任务）特别有用。

::: info
**支持的模型**

以下 Claude 模型支持思考功能：

- Claude 4 模型（`claude-opus-4-20250514`、`claude-sonnet-4-20250514`）
- Claude 3.7 Sonnet（`claude-3-7-sonnet-20250219`）

**模型能力：**

- **Claude 3.7 Sonnet**：返回完整的思考输出。
- **Claude 4 模型**：支持摘要思考和增强的工具集成。

所有受支持模型的 API 请求结构都是相同的，但输出行为有所不同。
:::

### 思考配置 {#_thinking_configuration}

要启用思考，请设置思考预算。
`budgetTokens` 必须 >= 1024 且小于 `maxTokens`。

### 便捷构建器方法 {#_convenience_builder_methods}

`AnthropicChatOptions.Builder` 提供了用于配置思考的便捷方法：

```java
// 启用具有特定 token 预算的思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)    // 预算必须 >= 1024 且 < maxTokens
    .build();

// 让 Claude 自适应决定是否进行思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .thinkingAdaptive()
    .build();

// 显式禁用思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .thinkingDisabled()
    .build();
```

您也可以直接使用原始 SDK 的 `ThinkingConfigParam`：

```java
import com.anthropic.models.messages.ThinkingConfigParam;
import com.anthropic.models.messages.ThinkingConfigEnabled;

var options = AnthropicChatOptions.builder()
    .thinking(ThinkingConfigParam.ofEnabled(
        ThinkingConfigEnabled.builder().budgetTokens(10000L).build()))
    .build();
```

### 思考显示设置 {#_thinking_display_setting}

默认情况下，响应中会返回完整的思考输出。您可以通过 `display` 形参对此进行控制，以减少 token 开销：

- ***`SUMMARIZED`*** — Claude 仍然进行完整的思考，但返回简要概述而非原始思维链。在减少输出 token 的同时，仍能提供推理洞察。
- ***`OMITTED`*** — 执行思考，但从响应中完全脱敏。仅返回加密签名（多轮对话的连续性所需）。输出 token 开销最低。

```java
import com.anthropic.models.messages.ThinkingConfigEnabled;
import com.anthropic.models.messages.ThinkingConfigAdaptive;

// 启用思考并使用摘要显示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.SUMMARIZED)
    .build();

// 启用思考并省略显示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.OMITTED)
    .build();

// 自适应思考并使用摘要显示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingAdaptive(ThinkingConfigAdaptive.Display.SUMMARIZED)
    .build();
```

::: info
显示设置不会影响最终答案的质量 —— 无论如何 Claude 执行的思考量都是相同的。它仅控制在响应中返回哪些思考内容。
:::

### 非流式示例 {#_non_streaming_example}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

// 响应为单个生成（generation），其消息按顺序保存内容块：
// ReasoningPart（思考或已脱敏思考）、TextPart、ToolCallPart 等
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ReasoningPart reasoning) {
        if (AnthropicChatModel.PAYLOAD_REDACTED_THINKING.equals(reasoning.payload().kind())) {
            // 因安全原因脱敏的推理：无文本，仅包含用于重放的不透明有效负载 (payload)
            System.out.println("Redacted thinking");
        }
        else {
            // Claude 的推理；签名位于 reasoning.payload().data() 中
            System.out.println("Thinking: " + reasoning.text());
        }
    }
    else if (part instanceof TextPart text) {
        System.out.println("Answer: " + text.text());
    }
}
// 便捷视图
System.out.println(message.getReasoning());  // ReasoningPart 集合
System.out.println(message.getText());       // 拼接后的 TextPart
```

### 流式示例 {#_streaming_example}

流式模式完全支持思考功能。
每个流式分块都携带一个标记了其所属内容块索引的 part（请参阅 `StreamingParts`）：思考增量作为部分的 `ReasoningPart` 到达，签名作为仅携带有效负载的部分 `ReasoningPart` 到达，文本增量作为部分的 `TextPart` 到达。
已脱敏的思考块以及 Spring AI 尚未建模的任何块（例如服务端工具使用或其结果），会在该块完成后作为一个完整的 part 到达。
当工具使用的块开始时会宣告工具使用，随后其各个输入增量会作为并非工具调用的部分 `ToolCallPart` 到达（请参阅[流式工具调用实参](../tools.md#streaming-tool-call-arguments)）。
完整的工具调用会在响应的最后一个分块中到达，与之前完全一致。
`MessageAggregator`（由 `ChatClient` 和 Advisor 使用）会从这些分块中重新构建有序的 part。

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

stream.subscribe(response -> {
    AssistantMessage message = response.getResult().getOutput();
    for (MessagePart part : message.getParts()) {
        if (part instanceof ReasoningPart reasoning && reasoning.text() != null) {
            // 思考增量；getText() 在这些分块上为空
            System.out.print(reasoning.text());
        }
        else if (part instanceof TextPart text) {
            // 答案增量
            System.out.print(text.text());
        }
    }
});
```

流结束时的聚合消息与上述非流式响应具有相同的结构：`getParts()` 按块顺序保存完整的 `ReasoningPart`（文本加签名）、`TextPart` 以及所有 `ToolCallPart`。

::: info
在某一个版本中，流式分块还携带来自早期版本的元数据键 `thinking`（`AnthropicChatModel.THINKING_METADATA_KEY`，在思考增量上为 `true`）、`thinkingText`（`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`，思考增量）、`signature` 和 `data`。
它们已被弃用；请改读各 part。
:::

### 响应结构 {#_response_structure}

启用思考后，响应消息将包含以下 part：

| Part | Payload | 描述 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("anthropic", "signature", …)` | `text()` 中 Claude 的推理。有效负载是加密签名，必须原样重放。 |
| ***`ReasoningPart` (已脱敏)*** | `OpaquePayload("anthropic", "redacted_thinking", …)` | 因安全原因脱敏的推理，由 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING` 有效负载类型标识。`text()` 为 `null`。 |
| ***`TextPart`*** | *(无)* | 答案文本，也可以通过 `getText()` 获取拼接后的内容。 |
| ***`ToolCallPart`*** | *(无)* | 工具调用，也可以通过 `getToolCalls()` 获取。 |
| ***`UnknownPart`*** | *(无)* | Spring AI 尚未建模的块（服务端工具使用、网络搜索和代码执行结果、容器上传），保留为原始 JSON。它会原样重放给 Anthropic，例如用于继续使用 `pause_turn` 暂停的轮次，或继续引用网络搜索结果。来自其他提供程序的 part 不会重放。 |

### 结合工具调用的思考 {#_thinking_with_tool_calls}

当启用思考且 Claude 决定调用工具时，来自该响应的思考块会自动保留，并在后续请求中与工具结果一起重放。
在重放中省略思考块不会导致请求失败，但 Anthropic 随后会在没有扩展思考的情况下静默回答；发生这种情况时，Spring AI 会记录一条警告日志。

无需特殊配置。
无论您是使用自动管理的工具循环（带有 `ToolCallingAdvisor` 的 `ChatClient`），还是通过 `ToolCallingManager` 手动驱动循环，Spring AI 都会以透明方式处理重放。

## 多模态支持 {#_multi_modal_support}

Anthropic SDK 模块支持多模态输入，允许您在 prompt 中与文本一起发送图像和 PDF 文档。

### 图像输入 {#_image_input}

使用 `Media` 类将图像发送给 Claude 进行分析：

```java
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .text("What do you see in this image?")
    .media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

支持的图像格式：PNG、JPEG、GIF、WebP。图像可以提供为：

- 字节数组（自动进行 Base64 编码）
- HTTPS URL（直接传递给 API）

### PDF 文档输入 {#_pdf_document_input}

发送 PDF 文档供 Claude 分析：

```java
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .text("Please summarize this document.")
    .media(List.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

### 多个媒体项 {#_multiple_media_items}

您可以在单个消息中包含多个图像或文档：

```java
var userMessage = UserMessage.builder()
    .text("Compare these two images.")
    .media(List.of(
        new Media(MimeTypeUtils.IMAGE_PNG, image1Resource),
        new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

文本会首先发送，后跟媒体，各自占据一个内容块。

### 文本与媒体交错排列 {#_interleaving_text_and_media}

要控制每张图像相对于文本的位置，请通过 part 构建消息。
每个 `MessagePart` 都会成为一个内容块，按照添加这些 part 的顺序排列：

```java
var userMessage = UserMessage.builder()
    .part(TextPart.of("The first chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(TextPart.of("The second chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .part(TextPart.of("Which one shows the larger growth?"))
    .build();
```

当 prompt 缓存应用于用户消息时，缓存断点会放置在最后一个文本块上。

## 引用 (Citations) {#_citations}

Anthropic 的 [Citations API](https://docs.anthropic.com/en/docs/build-with-claude/citations) 允许 Claude 在生成响应时引用所提供文档的特定部分。
当 prompt 中包含引用文档时，Claude 可以引用源材料，并且引用元数据（字符范围、页码或内容块）会在响应元数据中返回。

引用有助于提高：

- ***准确性验证***：用户可以对照源材料验证 Claude 的响应
- ***透明度***：确切查看文档的哪些部分为响应提供了信息
- ***合规性***：满足受监管行业中来源归属的要求
- ***信任度***：通过展示信息来源建立信心

::: info
**支持的模型**

Claude 3.7 Sonnet 和 Claude 4 模型（Opus 和 Sonnet）支持引用功能。

**文档类型**

支持三种类型的引用文档：

- ***纯文本 (Plain Text)***：具有字符级引用的文本内容
- ***PDF***：具有页面级引用的 PDF 文档
- ***自定义内容 (Custom Content)***：具有块级引用的用户定义内容块
:::

### 创建引用文档 {#_creating_citation_documents}

使用 `AnthropicCitationDocument` 构建器创建可引用的文档：

#### 纯文本文档 {#_plain_text_documents}

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889 in Paris, France. " +
               "It stands 330 meters tall and was designed by Gustave Eiffel.")
    .title("Eiffel Tower Facts")
    .citationsEnabled(true)
    .build();
```

#### PDF 文档 {#_pdf_documents}

```java
// 从文件路径
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdfFile("path/to/document.pdf")
    .title("Technical Specification")
    .citationsEnabled(true)
    .build();

// 从字节数组
byte[] pdfBytes = loadPdfBytes();
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Product Manual")
    .citationsEnabled(true)
    .build();
```

#### 自定义内容块 {#_custom_content_blocks}

要进行细粒度的引用控制，请使用自定义内容块：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .customContent(
        "The Great Wall of China is approximately 21,196 kilometers long.",
        "It was built over many centuries, starting in the 7th century BC.",
        "The wall was constructed to protect Chinese states from invasions."
    )
    .title("Great Wall Facts")
    .citationsEnabled(true)
    .build();
```

### 在请求中使用引用 {#_using_citations_in_requests}

在您的聊天选项中包含引用文档：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "When was the Eiffel Tower built and how tall is it?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);
```

#### 多个文档 {#_multiple_documents}

您可以提供多个文档供 Claude 参考：

```java
AnthropicCitationDocument parisDoc = AnthropicCitationDocument.builder()
    .plainText("Paris is the capital city of France with a population of 2.1 million.")
    .title("Paris Information")
    .citationsEnabled(true)
    .build();

AnthropicCitationDocument eiffelDoc = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was designed by Gustave Eiffel for the 1889 World's Fair.")
    .title("Eiffel Tower History")
    .citationsEnabled(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "What is the capital of France and who designed the Eiffel Tower?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .citationDocuments(parisDoc, eiffelDoc)
            .build()
    )
);
```

### 缓存引用文档 {#_caching_citation_documents}

引用文档作为第一条用户消息的一部分发送，通常体积较大且跨请求相同，这使得它们非常适合进行 [prompt 缓存](#_prompt_caching)。
当除 `NONE` 或 `TOOLS_ONLY` 之外的缓存策略处于活动状态时，缓存断点将放置在最后一个引用文档块上。
该断点涵盖请求中的所有文档，并且 Anthropic 会在后续发送相同文档的请求中从缓存中读取它们。

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Annual Report")
    .citationsEnabled(true)
    .build();

AnthropicChatOptions options = AnthropicChatOptions.builder()
    .citationDocuments(document)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();
```

文档断点使用 `MessageType.SYSTEM` 的 TTL，并占用每个请求允许的四个缓存断点之一。
`TOOLS_ONLY` 不会缓存文档，因为文档块上的断点也会缓存其前面的系统 prompt。

在多轮对话中，文档仅附加到第一条用户消息中，因此随着对话的增长，缓存的前缀保持稳定。

### 访问引用 {#_accessing_citations}

引用在响应元数据中返回：

```java
ChatResponse response = chatModel.call(prompt);

// 从元数据中获取引用
@SuppressWarnings("unchecked")
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

// 可选：直接从元数据获取引用计数
Integer citationCount = (Integer) response.getMetadata().get("citationCount");
System.out.println("Total citations: " + citationCount);

// 处理每个引用
for (Citation citation : citations) {
    System.out.println("Document: " + citation.getDocumentTitle());
    System.out.println("Location: " + citation.getLocationDescription());
    System.out.println("Cited text: " + citation.getCitedText());
    System.out.println("Document index: " + citation.getDocumentIndex());
    System.out.println();
}
```

### 引用类型 {#_citation_types}

根据文档类型，引用包含不同的位置信息：

#### 字符位置（纯文本） {#_character_location_plain_text}

对于纯文本文档，引用包含字符索引：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CHAR_LOCATION) {
    int start = citation.getStartCharIndex();
    int end = citation.getEndCharIndex();
    String text = citation.getCitedText();
    System.out.println("Characters " + start + "-" + end + ": " + text);
}
```

#### 页面位置 (PDF) {#_page_location_pdf}

对于 PDF 文档，引用包含页码：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.PAGE_LOCATION) {
    int startPage = citation.getStartPageNumber();
    int endPage = citation.getEndPageNumber();
    System.out.println("Pages " + startPage + "-" + endPage);
}
```

#### 内容块位置（自定义内容） {#_content_block_location_custom_content}

对于自定义内容，引用指向特定的内容块：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CONTENT_BLOCK_LOCATION) {
    int startBlock = citation.getStartBlockIndex();
    int endBlock = citation.getEndBlockIndex();
    System.out.println("Content blocks " + startBlock + "-" + endBlock);
}
```

### 完整示例 {#_complete_example}

以下是演示引用用法的完整示例：

```java
// 创建引用文档
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("Spring AI is an application framework for AI engineering. " +
               "It provides a Spring-friendly API for developing AI applications. " +
               "The framework includes abstractions for chat models, embedding models, " +
               "and vector databases.")
    .title("Spring AI Overview")
    .citationsEnabled(true)
    .build();

// 使用文档调用模型
ChatResponse response = chatModel.call(
    new Prompt(
        "What is Spring AI?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);

// 显示响应
System.out.println("Response: " + response.getResult().getOutput().getText());
System.out.println("\nCitations:");

// 处理引用
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

if (citations != null && !citations.isEmpty()) {
    for (int i = 0; i < citations.size(); i++) {
        Citation citation = citations.get(i);
        System.out.println("\n[" + (i + 1) + "] " + citation.getDocumentTitle());
        System.out.println("    Location: " + citation.getLocationDescription());
        System.out.println("    Text: " + citation.getCitedText());
    }
} else {
    System.out.println("No citations were provided in the response.");
}
```

### 最佳实践 {#_best_practices}

1. ***使用描述性标题***：为引用文档提供有意义的标题，以帮助用户在引用中识别来源。
2. ***检查空引用***：并非所有响应都会包含引用，因此在访问引用元数据之前务必验证其是否存在。
3. ***考虑文档大小***：较大的文档能提供更多上下文，但会消耗更多输入 token 并可能影响响应时间。
4. ***利用多个文档***：在回答跨越多个来源的问题时，在单个请求中提供所有相关文档，而不是进行多次调用。
5. ***使用适当的文档类型***：对于简单内容选择纯文本，对于现有文档选择 PDF，当您需要细粒度控制引用粒度时选择自定义内容块。

### 引用文档选项 {#_citation_document_options}

#### Context 字段 {#_context_field}

可选地提供有关文档的上下文信息，该信息不会被引用，但可以指导 Claude 的理解：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("...")
    .title("Legal Contract")
    .context("This is a merger agreement dated January 2024 between Company A and Company B")
    .build();
```

#### 控制引用 {#_controlling_citations}

默认情况下，所有文档均禁用引用（选择性开启行为）。
要启用引用，请显式设置 `citationsEnabled(true)`：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889...")
    .title("Historical Facts")
    .citationsEnabled(true)  // 显式为该文档启用引用
    .build();
```

您还可以提供不带引用的文档作为背景上下文：

```java
AnthropicCitationDocument backgroundDoc = AnthropicCitationDocument.builder()
    .plainText("Background information about the industry...")
    .title("Context Document")
    // citationsEnabled 默认为 false - Claude 会使用它但不会对其进行引用
    .build();
```

::: info
Anthropic 要求在一个请求中的所有文档具有一致的引用设置。
您不能在同一个请求中混用启用引用和禁用引用的文档。
:::

## Prompt 缓存 {#_prompt_caching}

Anthropic 的 [Prompt Caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching) 通过跨 API 调用缓存重复的上下文来降低成本并缩短延迟。Anthropic SDK 模块支持 prompt 缓存，并具有可配置的策略、TTL 以及按消息类型设置。

### 缓存策略 {#_caching_strategies}

通过 `AnthropicCacheStrategy` 提供了五种缓存策略：

| 策略 | 描述 |
| --- | --- |
| `NONE` | 不进行缓存（默认）。不添加缓存控制标头。 |
| `SYSTEM_ONLY` | 缓存系统消息内容和引用文档。最多使用 2 个缓存断点。 |
| `TOOLS_ONLY` | 仅缓存工具定义。使用 1 个缓存断点。 |
| `SYSTEM_AND_TOOLS` | 缓存系统消息、工具定义和引用文档。最多使用 3 个缓存断点。 |
| `CONVERSATION_HISTORY` | 缓存系统消息、工具定义、引用文档和对话消息。最多使用 4 个缓存断点。 |

::: info
Anthropic 允许每个请求最多有 4 个缓存断点。该实现会跟踪断点使用情况，并在达到限制后停止添加缓存控制。
:::

### 基本用法 {#_basic_usage_2}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(1024)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert assistant with deep domain knowledge..."),
        new UserMessage("What is the capital of France?")),
        options));
```

### 缓存配置选项 {#_cache_configuration_options}

`AnthropicCacheOptions` 提供了对缓存行为的细粒度控制：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_AND_TOOLS)
    .messageTypeTtl(MessageType.SYSTEM, AnthropicCacheTtl.ONE_HOUR)     // 1 小时 TTL
    .messageTypeMinContentLength(MessageType.SYSTEM, 100)                   // 最少 100 字符
    .multiBlockSystemCaching(true)                                          // 按块缓存
    .build();
```

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| `strategy` | 要使用的缓存策略。 | `NONE` |
| `messageTypeTtl` | 每种消息类型的 TTL。可用值：`FIVE_MINUTES`、`ONE_HOUR`。 | 所有类型默认为 `FIVE_MINUTES` |
| `messageTypeMinContentLength` | 在缓存消息类型之前所需的最小内容长度。 | `1` |
| `contentLengthFunction` | 用于计算内容长度的自定义函数（例如计算 token 数）。 | `String::length` |
| `multiBlockSystemCaching` | 当为 `true` 时，每条系统消息都会成为一个单独的可缓存块；缓存控制会应用于倒数第二个块（静态前缀模式）。当为 `false` 时，所有系统消息都会合并为一个块。 | `false` |
| `cacheToolResults` | 当为 `true` 时，缓存断点会放置在请求的最后一条工具结果消息上，以便跨工具调用轮次缓存工具输出。在 `CONVERSATION_HISTORY` 下生效。 | `false` |

### 缓存工具结果 {#_caching_tool_results}

当某一轮对话触发工具调用时，每个往返轮次都会追加一条 assistant `tool_use` 消息和一条 user `tool_result` 消息，并且不断增长的历史记录会在每轮中发送回 Anthropic。默认情况下，`CONVERSATION_HISTORY` 断点位于最后一条用户消息上，因此在其之后追加的工具结果会落在所有断点之外，并在每轮中按未缓存的输入计费。当工具输出较大时，这会造成浪费。

启用 `cacheToolResults` 可在请求的最后一个工具结果块上放置断点。在下一轮中，Anthropic 将从缓存中读取上一轮的工具结果，而不是重新处理它们：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

断点会在每轮中移动到最新的工具结果，因此上一轮的工具输出从缓存中读取，而最新的工具输出被写入缓存。这会额外占用一个缓存断点（Anthropic 允许每个请求最多四个），从而在 `CONVERSATION_HISTORY` 下为工具、系统和最后一条用户断点留出空间。
如果还存在引用文档，五个断点将争夺四个槽位，工具定义断点将被舍弃。
这不会影响缓存，因为工具定义在请求中位于系统 prompt 之前，并由系统断点覆盖。TTL 和最小内容长度可通过 `messageTypeTtl(MessageType.TOOL, …)` 和 `messageTypeMinContentLength(MessageType.TOOL, …)` 进行配置。

### 多块系统缓存 {#_multi_block_system_caching}

当您同时拥有静态系统 prompt 和动态指令时，请使用多块系统缓存来仅缓存静态部分：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert knowledge base assistant..."),  // 静态（缓存）
        new SystemMessage("Today's date is 2025-02-23. User timezone: PST"), // 动态
        new UserMessage("What are the latest updates?")),
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .cacheOptions(cacheOptions)
            .build()));
```

### Spring Boot 配置 {#_spring_boot_configuration}

通过 `application.properties` 或 `application.yml` 配置 prompt 缓存：

```properties
spring.ai.anthropic.chat.cache-options.strategy=SYSTEM_AND_TOOLS
spring.ai.anthropic.chat.cache-options.multi-block-system-caching=true
```

### 访问缓存 Token 用量 {#_accessing_cache_token_usage}

缓存 token 指标可通过原生 SDK 的 `Usage` 对象获取：

```java
ChatResponse response = chatModel.call(prompt);

com.anthropic.models.messages.Usage sdkUsage =
    (com.anthropic.models.messages.Usage) response.getMetadata().getUsage().getNativeUsage();
long cacheCreation = sdkUsage.cacheCreationInputTokens().orElse(0L);
long cacheRead = sdkUsage.cacheReadInputTokens().orElse(0L);

System.out.println("Cache creation tokens: " + cacheCreation);
System.out.println("Cache read tokens: " + cacheRead);
```

在首次请求时，`cacheCreationInputTokens` 将非零（写入缓存的 token 数）。在具有相同缓存前缀的后续请求中，`cacheReadInputTokens` 将非零（以更低成本从缓存中读取的 token 数）。

### 对话历史缓存 {#_conversation_history_caching}

`CONVERSATION_HISTORY` 策略会缓存整个对话上下文，包括系统消息、工具定义和最后一条用户消息。这对于多轮对话非常有用，否则不断增长的上下文在每次请求时都会被重新处理：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .cacheOptions(cacheOptions)
    .build();

// 第一轮
ChatResponse response1 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?")),
        options));

// 第二轮 - 先前的上下文已被缓存
ChatResponse response2 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?"),
        new AssistantMessage(response1.getResult().getOutput().getText()),
        new UserMessage("Can you give me an example?")),
        options));
```

## 结构化输出 {#_structured_output}

结构化输出限制 Claude 生成符合 JSON 架构 (JSON schema) 的响应。Anthropic SDK 模块还支持 Anthropic 的努力程度控制 (effort control)，用于权衡响应质量与速度。

::: info
**模型要求**

结构化输出和努力程度控制需要 `claude-sonnet-4-6` 或更高版本。较旧的模型（如 `claude-sonnet-4-20250514`）不支持这些功能。

**架构要求**

使用 JSON 架构输出时，Anthropic 要求架构中的所有对象类型都包含 `"additionalProperties": false`。
:::

### JSON 架构输出 {#_json_schema_output}

使用 `outputSchema` 便捷方法限制 Claude 的响应符合特定的 JSON 架构：

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputSchema("""
        {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "capital": {"type": "string"},
                "population": {"type": "integer"}
            },
            "required": ["name", "capital"],
            "additionalProperties": false
        }
        """)
    .build();

ChatResponse response = chatModel.call(new Prompt("Tell me about France.", options));
// 响应文本将是符合该架构的有效 JSON
```

### 努力程度控制 (Effort Control) {#_effort_control}

控制 Claude 在其响应上花费的计算资源。较低的 effort 意味着响应更快、更经济；较高的 effort 意味着更全面的推理。

| 努力程度级别 | 描述 |
| --- | --- |
| `LOW` | 快速简洁的响应，包含最少的推理 |
| `MEDIUM` | 速度与全面性之间的均衡权衡 |
| `HIGH` | 更全面的推理和更详细的响应 |
| `MAX` | 投入最大计算资源以获得尽可能最全面的响应 |

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .effort(OutputConfig.Effort.LOW)
    .build();

ChatResponse response = chatModel.call(new Prompt("What is the capital of France?", options));
```

### 结合架构与努力程度 {#_combined_schema_and_effort}

您可以将 JSON 架构输出与努力程度控制结合使用：

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputSchema("""
        {
            "type": "object",
            "properties": {
                "answer": {"type": "integer"},
                "explanation": {"type": "string"}
            },
            "required": ["answer", "explanation"],
            "additionalProperties": false
        }
        """)
    .effort(OutputConfig.Effort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("What is 15 * 23? Show your reasoning.", options));
```

### 直接使用 OutputConfig {#_direct_outputconfig}

如需完全控制，请直接使用 SDK 的 `OutputConfig`：

```java
import com.anthropic.models.messages.OutputConfig;
import com.anthropic.models.messages.JsonOutputFormat;
import com.anthropic.core.JsonValue;

var outputConfig = OutputConfig.builder()
    .effort(OutputConfig.Effort.HIGH)
    .format(JsonOutputFormat.builder()
        .schema(JsonOutputFormat.Schema.builder()
            .putAdditionalProperty("type", JsonValue.from("object"))
            .putAdditionalProperty("properties", JsonValue.from(Map.of(
                "name", Map.of("type", "string"))))
            .putAdditionalProperty("additionalProperties", JsonValue.from(false))
            .build())
        .build())
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputConfig(outputConfig)
    .build();

ChatResponse response = chatModel.call(new Prompt("Tell me about France.", options));
```

### StructuredOutputChatOptions 接口 {#_structuredoutputchatoptions_interface}

`AnthropicChatOptions` 实现了 `StructuredOutputChatOptions` 接口，该接口提供了可移植的 `getOutputSchema()` 方法。这允许结构化输出与 Spring AI 的通用结构化输出基础架构配合使用。

## 服务层级 (Service Tier) {#_service_tier}

Anthropic 提供了不同的[服务层级](https://docs.claude.com/en/api/service-tiers)，用于控制 API 请求的容量路由。您可以使用 `AnthropicServiceTier.AUTO` 在可用时适时使用优先容量（更低延迟），或使用 `STANDARD_ONLY` 始终使用标准容量。

通过 Spring Boot 属性配置：

```properties
spring.ai.anthropic.chat.service-tier=auto
```

或者通过编程方式按请求配置：

```java
var options = AnthropicChatOptions.builder()
    .serviceTier(AnthropicServiceTier.AUTO)
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

## 按请求的 HTTP 标头 {#_per_request_http_headers}

Anthropic SDK 模块支持按请求的 HTTP 标头，这些标头会注入到各个独立 API 调用中。这与 `customHeaders`（在客户端级别为所有请求设置）不同。

按请求的标头适用于：

- ***请求跟踪***：为每个请求添加关联 ID 或跟踪标头
- ***Beta API 访问***：为特定请求包含测试版功能标头
- ***路由***：为负载均衡添加路由或优先级标头

```java
var options = AnthropicChatOptions.builder()
    .httpHeaders(Map.of(
        "X-Request-Id", "req-12345",
        "X-Custom-Tracking", "my-tracking-value"))
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

::: info
`httpHeaders` 是按请求生效的，并通过 `MessageCreateParams.putAdditionalHeader()` 进行设置。它们不会影响其他请求。对于应应用于所有请求的标头，请改用 `customHeaders`。
:::

## 示例控制器 {#_sample_controller}

以下是一个使用聊天模型进行文本生成的简单 `@RestController` 类示例：

```java
@RestController
public class ChatController {

    private final AnthropicChatModel chatModel;

    public ChatController() {
        var options = AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .apiKey(System.getenv("ANTHROPIC_API_KEY"))
            .build();
        this.chatModel = AnthropicChatModel.builder()
            .options(options)
            .build();
    }

    @GetMapping("/ai/generate")
    public Map<String, String> generate(
            @RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
    public Flux<ChatResponse> generateStream(
            @RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return chatModel.stream(prompt);
    }
}
```

## 访问原始响应 {#_accessing_the_raw_response}

完整的 Anthropic SDK `Message` 对象可在响应元数据中的 `"anthropic-response"` 键下获取。这提供了对 Spring AI 抽象未显式映射的任何字段的访问：

```java
ChatResponse response = chatModel.call(new Prompt("Hello"));

com.anthropic.models.messages.Message rawMessage =
    (com.anthropic.models.messages.Message) response.getMetadata().get("anthropic-response");

// 访问原生 SDK 字段
rawMessage.stopReason();    // Optional<StopReason>
rawMessage.content();       // List<ContentBlock>
rawMessage.usage();         // 包含缓存 token 详细信息的 Usage
```

::: info
原始响应仅适用于同步调用。流式响应不包含它。
:::

## 技能 (Skills) {#_skills}

Anthropic 的 [Skills API](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) 通过用于文档生成的专用预封装功能扩展了 Claude 的能力。
Skills 使 Claude 能够创建实际可供下载的文件 —— Excel 电子表格、PowerPoint 演示文稿、Word 文档和 PDF —— 而不仅仅是描述这些文档可能包含的内容。

::: info
**支持的模型**

Claude Sonnet 4、Claude Sonnet 4.5、Claude Opus 4 及更高版本的模型支持技能。

**要求**

- Skills 需要代码执行功能（配置技能时 Spring AI 会自动启用）
- 每个请求最多 8 个技能
- 生成的文件可在 24 小时内通过 Files API 下载
:::

### 预构建的 Anthropic 技能 {#_pre_built_anthropic_skills}

Spring AI 通过 `AnthropicSkill` 枚举提供对 Anthropic 预构建技能的类型安全访问：

| 技能 | 描述 | 生成的文件类型 |
| --- | --- | --- |
| `XLSX` | Excel 电子表格生成与操作 | `.xlsx` (Microsoft Excel) |
| `PPTX` | PowerPoint 演示文稿创建 | `.pptx` (Microsoft PowerPoint) |
| `DOCX` | Word 文档生成 | `.docx` (Microsoft Word) |
| `PDF` | PDF 文档创建 | `.pdf` (Portable Document Format) |

### 基本用法 {#_basic_usage_3}

通过将技能添加到 `AnthropicChatOptions` 中来启用它们：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create an Excel spreadsheet with Q1 2025 sales data. " +
        "Include columns for Month, Revenue, and Expenses with 3 rows of sample data.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(4096)
            .skill(AnthropicSkill.XLSX)
            .build()
    )
);

// Claude 将生成一个实际的 Excel 文件
String responseText = response.getResult().getOutput().getText();
System.out.println(responseText);
// 输出："I've created an Excel spreadsheet with your Q1 2025 sales data..."
```

### 多个技能 {#_multiple_skills}

您可以在单个请求中启用多个技能（最多 8 个）：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create a sales report with both an Excel file containing the raw data " +
        "and a PowerPoint presentation summarizing the key findings.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(8192)
            .skill(AnthropicSkill.XLSX)
            .skill(AnthropicSkill.PPTX)
            .build()
    )
);
```

### 使用 AnthropicSkillContainer 进行高级配置 {#_using_anthropicskillcontainer_for_advanced_configuration}

要对技能类型和版本进行更多控制，请直接使用 `AnthropicSkillContainer`：

```java
AnthropicSkillContainer container = AnthropicSkillContainer.builder()
    .skill(AnthropicSkill.XLSX)
    .skill(AnthropicSkill.PPTX, "20251013") // 指定版本
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the quarterly report",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(4096)
            .skillContainer(container)
            .build()
    )
);
```

### 下载生成的文件 {#_downloading_generated_files}

当 Claude 使用 Skills 生成文件时，响应中会包含文件 ID，这些 ID 可用于通过 Files API 下载实际文件。
Spring AI 提供了 `AnthropicSkillsResponseHelper` 工具类，用于提取文件 ID 并下载文件。

#### 提取文件 ID {#_extracting_file_ids}

```java
import org.springframework.ai.anthropic.AnthropicSkillsResponseHelper;

ChatResponse response = chatModel.call(prompt);

// 从响应中提取所有文件 ID
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

for (String fileId : fileIds) {
    System.out.println("Generated file ID: " + fileId);
}
```

#### 下载所有文件 {#_downloading_all_files}

`AnthropicSkillsResponseHelper` 提供了一个便捷方法来一次性下载所有生成的文件。
这需要 `AnthropicClient` 实例（与用于创建聊天模型的实例相同）：

```java
import com.anthropic.client.AnthropicClient;

@Autowired
private AnthropicClient anthropicClient;

// 将所有文件下载到目标目录
Path targetDir = Path.of("generated-files");
Files.createDirectories(targetDir);

List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
        response, anthropicClient, targetDir);

for (Path file : savedFiles) {
    System.out.println("Downloaded: " + file.getFileName() +
                       " (" + Files.size(file) + " bytes)");
}
```

#### 提取容器 ID {#_extracting_container_id}

对于使用 Skills 的多轮对话，您可以提取容器 ID 以便重复使用：

```java
String containerId = AnthropicSkillsResponseHelper.extractContainerId(response);

if (containerId != null) {
    System.out.println("Container ID for reuse: " + containerId);
}
```

### 完整示例 {#_complete_example_2}

以下是展示 Skills 用法及文件下载的完整示例：

```java
@Service
public class DocumentGenerationService {

    private final AnthropicChatModel chatModel;
    private final AnthropicClient anthropicClient;

    public DocumentGenerationService(AnthropicChatModel chatModel,
                                     AnthropicClient anthropicClient) {
        this.chatModel = chatModel;
        this.anthropicClient = anthropicClient;
    }

    public Path generateSalesReport(String quarter, Path outputDir) throws IOException {
        // 使用 Skills 生成 Excel 报告
        ChatResponse response = chatModel.call(
            new Prompt(
                "Create an Excel spreadsheet with " + quarter + " sales data. " +
                "Include Month, Revenue, Expenses, and Profit columns.",
                AnthropicChatOptions.builder()
                    .model(Model.CLAUDE_SONNET_4_5)
                    .maxTokens(4096)
                    .skill(AnthropicSkill.XLSX)
                    .build()
            )
        );

        // 从响应中提取文件 ID
        List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

        if (fileIds.isEmpty()) {
            throw new RuntimeException("No file was generated");
        }

        // 下载所有生成的文件
        List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
                response, anthropicClient, outputDir);

        return savedFiles.get(0);
    }
}
```

### 最佳实践 {#_best_practices_2}

1. ***使用合适的模型***：Skills 在 Claude Sonnet 4 及更高版本模型上效果最佳。请确保您使用的是受支持的模型。
2. ***设置充足的最大 token 数***：生成文档可能需要大量 token。对于复杂文档，请使用 `maxTokens(4096)` 或更高。
3. ***在 prompt 中明确具体***：针对文档结构、内容和格式提供清晰、详细的说明。
4. ***及时处理文件下载***：生成的文件将在 24 小时后过期。请在生成后尽快下载文件。
5. ***检查文件 ID***：在尝试下载之前，务必验证是否返回了文件 ID。某些 prompt 可能会导致返回文本响应而没有生成文件。
6. ***采用防御性错误处理***：将文件操作包装在 try-catch 块中，以妥善处理网络问题或过期文件。

```java
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

if (fileIds.isEmpty()) {
    // Claude 可能会返回文本响应而不是生成文件
    String text = response.getResult().getOutput().getText();
    log.warn("No files generated. Response: {}", text);
    return;
}

try {
    List<Path> files = AnthropicSkillsResponseHelper.downloadAllFiles(
            response, anthropicClient, targetDir);
    // 处理文件...
} catch (IOException e) {
    log.error("Failed to download file: {}", e.getMessage());
}
```

## 网络搜索 (Web Search) {#_web_search}

Anthropic 的 [Web Search](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/web-search) 工具允许 Claude 在对话期间搜索网络，并使用搜索结果生成包含引用的响应。

::: info
- 网络搜索是一项内置的服务端工具 —— 无需外部工具回调
- 网络搜索结果会自动包含带有 URL 的引用
- 您可以在同一个请求中将网络搜索与其他工具（函数调用、代码执行、技能）结合使用
:::

### 基本用法 {#_basic_usage_4}

通过向聊天选项中添加 `AnthropicWebSearchTool` 来启用网络搜索：

```java
var webSearch = AnthropicWebSearchTool.builder().build();

ChatResponse response = chatModel.call(
    new Prompt("What is the latest released version of Spring AI?",
        AnthropicChatOptions.builder()
            .webSearchTool(webSearch)
            .build()));

String answer = response.getResult().getOutput().getText();
```

### 配置选项 {#_configuration_options}

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| maxUses | 每个请求 Claude 可以执行的最大网络搜索次数 | - |
| allowedDomains | 仅将搜索结果限制在这些域名内 | - |
| blockedDomains | 从搜索结果中排除这些域名 | - |
| userLocation | 用于本地化结果的近似用户位置（城市、国家/地区、区域、时区） | - |

### 域名过滤 {#_domain_filtering}

限制或排除搜索结果中的特定域名：

```java
var webSearch = AnthropicWebSearchTool.builder()
    .allowedDomains(List.of("docs.spring.io", "github.com"))
    .blockedDomains(List.of("example.com"))
    .maxUses(5)
    .build();
```

### 用户位置 {#_user_location}

提供近似位置以本地化搜索结果：

```java
var webSearch = AnthropicWebSearchTool.builder()
    .userLocation("San Francisco", "US", "California", "America/Los_Angeles")
    .build();
```

### 访问网络搜索结果 {#_accessing_web_search_results}

网络搜索结果和引用可在响应元数据中获取：

```java
ChatResponse response = chatModel.call(
    new Prompt("What happened in tech news today?",
        AnthropicChatOptions.builder()
            .webSearchTool(AnthropicWebSearchTool.builder().build())
            .build()));

// 获取网络搜索结果
@SuppressWarnings("unchecked")
List<AnthropicWebSearchResult> results =
    (List<AnthropicWebSearchResult>) response.getMetadata().get("web-search-results");

if (results != null) {
    for (AnthropicWebSearchResult result : results) {
        System.out.println("Title: " + result.title());
        System.out.println("URL: " + result.url());
        System.out.println("Page age: " + result.pageAge());
    }
}

// 获取网络搜索引用
@SuppressWarnings("unchecked")
List<Citation> citations =
    (List<Citation>) response.getMetadata().get("citations");

if (citations != null) {
    for (Citation citation : citations) {
        if (citation.getType() == Citation.LocationType.WEB_SEARCH_RESULT_LOCATION) {
            System.out.println("Source: " + citation.getUrl());
            System.out.println("Title: " + citation.getDocumentTitle());
            System.out.println("Cited text: " + citation.getCitedText());
        }
    }
}
```

### Spring Boot 配置 {#_spring_boot_configuration_2}

通过 `application.properties` 或 `application.yml` 配置网络搜索：

```properties
spring.ai.anthropic.chat.web-search-tool.max-uses=5
spring.ai.anthropic.chat.web-search-tool.allowed-domains=docs.spring.io,github.com
spring.ai.anthropic.chat.web-search-tool.user-location.city=San Francisco
spring.ai.anthropic.chat.web-search-tool.user-location.country=US
```

## 可观测性 {#_observability}

Spring AI 在每次 Anthropic 调用时都会在两个层级发出 Micrometer 观测（observation）：

- ***聊天模型层 (Chat-model layer)***：每次对 `AnthropicChatModel.call(…)` 或 `.stream(…)` 的调用都会包装在 `gen_ai.client.operation` 观测中，携带请求形参、响应元数据和 token 用量。有关标签和指标的完整集合，请参阅[可观测性参考](../../observability/index.md)。
- ***HTTP 层 (HTTP layer)***：对 Anthropic API 的每次 HTTP 尝试都会包装在 `okhttp.requests` 观测中，携带 HTTP 方法、URI、状态码和异常标签。每个请求还会在连线上将 `traceparent` 传播到任何下游服务（AI 网关、兼容 OpenAI 的推理服务器、代理）。

对于 `call(…)` 和 `stream(…)`，`okhttp.requests` 观测都嵌套在 `gen_ai.client.operation` 观测下，因此发送给 Anthropic 的 `traceparent` 会携带调用者的跟踪 (trace)。
唯一的例外是通过 `AnthropicChatModel.builder().anthropicClientAsync(…)` 设置了您自己的异步客户端进行流式处理：Spring AI 会继续使用该客户端，但其 HTTP 观测不会嵌套在聊天模型观测下。

Anthropic Java SDK 也可以发出自己的 OpenTelemetry Span。
Spring AI 会在其构建的客户端中将它们关闭，因为上述观测已经涵盖了每个请求。
您自行构建并传递给 `AnthropicChatModel.builder()` 的客户端会保留您为其配置的所有 SDK 跟踪设置。

在包含 `spring-boot-starter-actuator` 和跟踪桥接（`micrometer-tracing-bridge-otel` 或 `micrometer-tracing-bridge-brave`）的 Spring Boot 应用程序中，两个层级都会自动装配 —— 无需额外配置开启。
对于非 Boot 应用程序，请向 `AnthropicChatModel.builder()` 传递一个 `ObservationRegistry`：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### Anthropic 服务端 Span {#_anthropic_server_side_spans}

Claude API 还可以将每个请求的自身 Span（例如 `anthropic.messages.create`）导出到您的可观测性平台。
由于 Spring AI 在每个请求中都发送 `traceparent` 标头，因此这些 Span 会加入您应用程序的跟踪中，位于该请求的 `okhttp.requests` Span 之下。
这无需编写代码或进行 Spring AI 配置；您在 Anthropic 端进行设置即可。

1. 在 Claude 控制台中，组织管理员添加遥测目标：您的可观测性平台的 OTLP/HTTP 端点及其凭据。该目标必须覆盖您的应用程序所使用的 API 密钥所在的工作区。有关具体步骤，请参阅[将 OpenTelemetry 与 Claude API 结合使用](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api)。
2. 将您应用程序的跟踪导出到同一个可观测性平台，以便它可以将两端显示为一个跟踪。
3. 要查找 Anthropic Span，请在 `service.name` = `claude-platform` 上进行筛选。

请注意：

- Claude API 遵循 `traceparent` 中的采样标志：当您的应用程序不对某个请求进行采样时，该 API 也不会为其发出 Span。Spring Boot 默认对 10% 的请求进行采样，您可以通过 `management.tracing.sampling.probability` 进行修改。
- Claude API 仅读取 W3C `traceparent` 标头，这是 Spring Boot 的默认设置。如果您使用 B3 传播，请同时添加 W3C，例如使用 `management.tracing.propagation.type=w3c,b3`。
- AWS 上的 Claude Platform 尚不支持读取 `traceparent`，因此发送给它的请求的 Span 总是会启动它们自己的跟踪。

### 连接池指标（可选开启） {#_connection_pool_metrics_opt_in}

Spring AI 还可以将 OkHttp 连接池仪表（带有 `state=active|idle` 和 `client.kind=sync|async` 的 `okhttp.pool.connection.count`）绑定到应用程序的 `MeterRegistry`。
这些属于辅助遥测数据 —— 对容量调优很有用，但对于跟踪或按请求延迟不是必需的 —— 因此它们默认处于禁用状态。

要在 Spring Boot 应用程序中启用它们：

```properties
spring.ai.anthropic.chat.connection-pool-metrics-enabled=true
```

对于非 Boot 应用程序，请直接向构建器传递 `MeterRegistry`；只要提供了注册表，这些仪表就会进行绑定：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 调度器执行器（高级） {#_http_dispatcher_executor_advanced}

默认情况下，Spring AI 管理 OkHttp 调度器的执行器 —— 一个无界的平台线程池，复刻了 SDK 的自带行为。
对于具有高 HTTP 并发的工作负载，或者为了利用 Java 21+ 虚拟线程，您可以提供自己的 `ExecutorService`：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

同一个执行器同时支持同步和异步客户端。
当您提供自己的执行器时，由您掌管其生命周期 —— Spring AI 绝不会在其上调用 `shutdown()`。
省略时，内部执行器会自动创建和清理。

## 日志记录 {#_logging}

通过设置环境变量来启用 SDK 日志记录：

```bash
export ANTHROPIC_LOG=debug
```

## 限制 {#_limitations}

尚不支持以下功能：

- Amazon Bedrock 后端
- Google Vertex AI 后端

这些功能计划在未来版本中提供。

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 底层使用官方的 `anthropic-java` SDK，并使用由 `SpringAiAnthropicHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
您可以通过公开一个或多个 `AnthropicHttpClientBuilderCustomizer` bean，在创建底层 `OkHttpClient` 之前拦截该构建器。

```java
@FunctionalInterface
public interface AnthropicHttpClientBuilderCustomizer {
    void customize(SpringAiAnthropicHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播标头、自定义日志记录）；
- 替换调度器 `ExecutorService`（例如，将异步 I/O 路由通过虚拟线程）；
- 配置代理、SSL、主机名验证或构建器公开的连接池大小。

当应用程序上下文中有多个定制器 bean 时，它们会在 Spring AI 自身的默认设置之后按照 `@Order` / `@Priority` 顺序应用，因此用户代码优先生效。

::: info
每个 `AnthropicChatModel` 会调用每个定制器**两次** —— 一次用于支持模型的同步客户端，一次用于异步客户端。其实现应是幂等的（即多次调用是安全的）。
:::

通过 `AnthropicChatModel.Builder` 手动装配模型时也可以使用相同的钩子。
在这种情况下，定制器按注册顺序应用；`@Order` 注解在 Spring 的 bean 容器外部不起作用：

```java
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder().model("claude-sonnet-4-20250514").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 更多资源 {#_additional_resources}

- [官方 Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java)
- [Anthropic API 文档](https://docs.anthropic.com/)
- [Claude 模型](https://docs.anthropic.com/en/docs/about-claude/models)