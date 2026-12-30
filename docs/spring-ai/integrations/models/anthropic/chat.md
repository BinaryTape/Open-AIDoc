# Anthropic Chat

Spring AI 通过官方 [Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java) 支持 Anthropic 的 Claude 模型，提供通过 Anthropic API 访问 Claude 的能力。

## 前提条件 {#_prerequisites}

在 [Anthropic Console](https://console.anthropic.com/) 创建帐户，并在 [API 密钥页面](https://console.anthropic.com/settings/keys)生成 API 密钥。

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构建工件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../../get-started/project-setup.md#artifact-repositories)部分，将这些仓库添加到您的构建系统中。

为了辅助依赖管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

Spring Boot 自动配置可通过 `spring-ai-starter-model-anthropic` starter 使用。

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
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 配置属性 {#_configuration_properties}

使用 `spring.ai.anthropic.*` 属性来配置 Anthropic 连接和聊天选项：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `spring.ai.anthropic.api-key` | Anthropic API 密钥 | - |
| `spring.ai.anthropic.base-url` | API 基础 URL | `https://api.anthropic.com` |
| `spring.ai.anthropic.timeout` | 启动时固化到共享 HTTP 客户端中的构建期默认超时时间。可以通过在 `ChatClient` 上设置 `AnthropicChatOptions.timeout()` 或通过每个请求的 prompt 选项按单次调用进行重写。 | `60s` |
| `spring.ai.anthropic.max-retries` | 失败请求的最大重试次数 | `2` |
| `spring.ai.anthropic.custom-headers.*` | 添加到所有 Anthropic 客户端请求的自定义 HTTP 标头 | - |
| `spring.ai.anthropic.chat.model` | 模型名称 | `claude-haiku-4-5` |
| `spring.ai.anthropic.chat.max-tokens` | 最大 token 数 | `4096` |
| `spring.ai.anthropic.chat.temperature` | 已弃用并通过 `WARN` 日志忽略；请移除此属性。 | - |
| `spring.ai.anthropic.chat.top-p` | 已弃用并通过 `WARN` 日志忽略；请移除此属性。 | - |
| `spring.ai.anthropic.chat.top-k` | 已弃用并通过 `WARN` 日志忽略；请移除此属性。 | - |
| `spring.ai.anthropic.chat.cache-options.strategy` | 要使用的缓存策略 | `NONE` |
| `spring.ai.anthropic.chat.cache-options.multi-block-system-caching` | 为每个系统消息使用独立的块 | `false` |
| `spring.ai.anthropic.chat.http-headers` | 传递给各个单独 API 调用的针对每个请求的 HTTP 标头。 | - |
| `spring.ai.anthropic.chat.inference-geo` | 处理请求的地理区域（`us` 或 `eu`） | - |
| `spring.ai.anthropic.chat.web-search-tool.max-uses` | 每个请求的最大网络搜索次数 | - |
| `spring.ai.anthropic.chat.web-search-tool.allowed-domains` | 限制搜索结果的域名列表（以逗号分隔） | - |
| `spring.ai.anthropic.chat.web-search-tool.blocked-domains` | 从搜索结果中排除的域名列表（以逗号分隔） | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.city` | 用于本地化搜索结果的城市 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.country` | ISO 3166-1 alpha-2 国家/地区代码 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.region` | 地区或州/省 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.timezone` | IANA 时区标识符 | - |
| `spring.ai.anthropic.chat.service-tier` | 容量路由：`auto`（如果可用则使用优先容量）或 `standard_only`（始终使用标准容量）。请参阅[服务层级](https://docs.claude.com/en/api/service-tiers)。 | - |

## 手动配置 {#_manual_configuration}

[AnthropicChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatModel.java) 实现了 `ChatModel` 接口，并使用官方 Anthropic Java SDK 连接到 Claude。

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
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 身份验证 {#_authentication}

通过编程方式或通过环境变量配置您的 API 密钥：

```java
var chatOptions = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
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
// API 密钥将从 ANTHROPIC_API_KEY 环境变量中检测
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .model("claude-sonnet-4-6")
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

[AnthropicChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 类提供了模型配置，例如要使用的模型、最大 token 数和停止序列。

在启动时，使用 `AnthropicChatModel.builder().options(options).build()` 配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加针对特定请求的新选项来重写默认选项。
例如，针对特定请求重写默认模型和最大 token 数量：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .maxTokens(2048)
        .build()
    ));
```

### 聊天选项 {#_chat_options}

| 选项 | 说明 | 默认值 |
| --- | --- | --- |
| model | 要使用的 Claude 模型名称。模型包括：`claude-opus-5-5`、`claude-sonnet-5-5`、`claude-haiku-5-5`、`claude-sonnet-4-6`、`claude-haiku-4-5` 等。请参阅 [Claude 模型](https://docs.anthropic.com/en/docs/about-claude/models)。 | `claude-haiku-4-5` |
| maxTokens | 响应中生成的最大 token 数量。 | 4096 |
| temperature | 已弃用并通过 `WARN` 日志忽略；请移除此选项。 | - |
| topP | 已弃用并通过 `WARN` 日志忽略；请移除此选项。 | - |
| topK | 已弃用并通过 `WARN` 日志忽略；请移除此选项。 | - |
| stopSequences | 会导致模型停止生成的自定义序列。 | - |
| apiKey | 用于身份验证的 API 密钥。如果未设置，会自动从 `ANTHROPIC_API_KEY` 环境变量中检测。 | - |
| baseUrl | Anthropic API 的基础 URL。 | [api.anthropic.com](https://api.anthropic.com) |
| timeout | 单次调用的超时重写。当通过 `ChatClient.Builder.defaultOptions()` 或针对每个请求的 `ChatClient.prompt().options(…)` 设置时，它仅限制该次调用，并重写 `spring.ai.anthropic.timeout` 构建期默认值。 | 60 秒 |
| maxRetries | 失败请求的最大重试次数。 | 2 |
| proxy | HTTP 客户端的代理设置。 | - |
| customHeaders | 包含在所有请求中的自定义 HTTP 标头（客户端级别）。 | - |
| httpHeaders | 针对每个请求的 HTTP 标头。这些标头通过 `MessageCreateParams.putAdditionalHeader()` 添加到单个 API 调用中。适用于请求级跟踪、测试版 API 标头或路由。 | - |
| cacheOptions | 用于配置 prompt 缓存行为的选项。包括缓存策略、多块缓存、TTL 和内容长度要求。 | - |
| thinking | 思考配置。使用便捷构建器 `thinkingEnabled(budgetTokens)`、`thinkingEnabled(budgetTokens, display)`、`thinkingAdaptive()`、`thinkingAdaptive(display)` 或 `thinkingDisabled()`，或者传入原始的 `ThinkingConfigParam`。`display` 形参控制思考内容在响应中的显示方式：`SUMMARIZED`（精简摘要）或 `OMITTED`（已编校，仅保留签名）。 | - |
| outputConfig | 针对结构化输出（JSON schema）和 effort 控制的输出配置。使用 `outputConfig(OutputConfig)` 进行完整控制，或使用便捷方法 `outputSchema(String)` 和 `effort(OutputConfig.Effort)`。需要 `claude-sonnet-4-6` 或更高版本。 | - |
| inferenceGeo | 控制处理请求的地理区域。支持的值：`us`、`eu`。用于数据驻留合规性。可通过 `spring.ai.anthropic.chat.inference-geo` 配置。 | - |
| serviceTier | 控制请求的容量路由。使用 `AnthropicServiceTier.AUTO` 择机使用优先容量，或使用 `STANDARD_ONLY` 始终使用标准容量。请参阅[服务层级](https://docs.claude.com/en/api/service-tiers)。 | - |

### 工具调用选项 {#_tool_calling_options}

| 选项 | 说明 | 默认值 |
| --- | --- | --- |
| toolChoice | 控制模型调用哪个工具（如果有）。使用 `ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool` 或 `ToolChoiceNone`。 | AUTO |
| toolCallbacks | 向模型注册的工具回调列表。 | - |
| disableParallelToolUse | 当为 true 时，模型每次响应最多使用一个工具。 | false |

::: tip
除了特定于模型的 [AnthropicChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 外，您还可以使用通用的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 速率限制元数据 {#_rate_limit_metadata}

Anthropic API 在每个响应上都包含[速率限制标头](https://docs.anthropic.com/en/api/rate-limits#response-headers)，用于报告您当前的请求和 token 预算以及每个窗口重置的时间。
Spring AI 通过标准的 `ChatResponseMetadata#getRateLimit()` 访问器公开这些数据，该访问器返回从响应标头中填充的 `AnthropicRateLimit`。

通用的 `RateLimit` 接口公开了请求和 token 族：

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

Anthropic 还会分别报告输入 token 和输出 token 的单独存储桶。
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

如果 Anthropic 在给定的响应上未返回任何速率限制标头，则 `getRateLimit()` 将返回一个 `EmptyRateLimit` 实例，这与其它 Spring AI 提供程序所使用的惯例一致。

速率限制元数据在同步 `call(Prompt)` 和流式 `stream(Prompt)` 路径上均会填充。
对于流式响应，标头在流启动时读取一次，并附加到携带最终使用情况的响应块中，因此 `getRateLimit()` 在此处解析为已填充的 `AnthropicRateLimit`。

::: info
为了读取响应标头，流式路径在 `Schedulers.boundedElastic()` 工作程序上使用 Anthropic SDK 的阻塞流，因此流式调用会在流的持续时间内占用一个工作线程。
:::

## 工具调用 {#_tool_calling}

`AnthropicChatModel` 支持工具调用。
Claude 可以请求执行工具，但本身不运行工具——由 Spring AI 处理执行。

对于大多数应用程序，请使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient`——请参阅[工具调用](../../../tools/index.md)。
对于由您自行驱动循环的低级控制（例如，将工具调用与 [prompt 缓存](./prompt-caching.md)结合使用时），请参阅 [ChatModel 工具调用](../../../tools/chatmodel.md)。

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

// 完全阻止使用工具
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceNone.builder().build())
    .toolCallbacks(...)
    .build();
```

::: tip
Anthropic Java SDK 为常见的工具选择提供了便捷的静态工厂方法，这可以使您的代码更加简洁：

- `ToolChoice.auto()` 可用于替代 `ToolChoice.ofAuto(…)`。
- `ToolChoice.any()` 可用于替代 `ToolChoice.ofAny(…)`。
- `ToolChoice.none()` 可用于替代 `ToolChoice.ofNone(…)`。
:::

## 流式传输 {#_streaming}

Anthropic SDK 模块支持同步和流式响应。
流式传输允许 Claude 在生成响应时以增量方式返回响应。

```java
Flux<ChatResponse> stream = chatModel.stream(new Prompt("Tell me a story"));

stream.subscribe(response -> {
    String content = response.getResult().getOutput().getText();
    if (content != null) {
        System.out.print(content);
    }
});
```

## 扩展思考 {#_extended_thinking}

Anthropic Claude 模型支持“思考”功能，允许模型在提供最终答案之前展示其推理过程。
这对于需要分步推理的复杂问题（例如数学、逻辑和分析任务）特别有用。

::: info
**支持的模型**

所有当前的 Claude 模型都支持思考，但模型接受的配置取决于具体模型：

- **Claude Sonnet 4.6 和 Claude Opus 4.6**：自适应思考（`thinkingAdaptive()`）。
  思考预算（`thinkingEnabled(budget)`）仍然有效，但已弃用。
- **Claude Opus 4.7 及更高版本，以及 Claude 5 系列模型**：仅支持自适应思考。
  设置思考预算将被拒绝并返回 400 错误。
- **Claude Haiku 4.5**（默认模型）：仅支持思考预算。
  自适应思考将被拒绝并返回 400 错误。

在 Claude 5 系列模型上，思考功能默认启用，其中某些模型会拒绝 `thinkingDisabled()`。
有关各模型的配置，请参阅 Anthropic 文档中的[思考](https://platform.claude.com/docs/en/build-with-claude/thinking)。
:::

### 思考配置 {#_thinking_configuration}

要启用思考，请根据模型使用自适应思考或设置思考预算。
思考预算的 `budgetTokens` 必须 &gt;= 1024 且小于 `maxTokens`。

### 便捷构建器方法 {#_convenience_builder_methods}

`AnthropicChatOptions.Builder` 为思考配置提供了便捷方法：

```java
// 使用特定的 token 预算启用思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L)    // 预算必须 >= 1024 且 < maxTokens
    .build();

// 让 Claude 自适应决定是否思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .thinkingAdaptive()
    .build();

// 显式禁用思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .thinkingDisabled()
    .build();
```

您也可以直接使用 SDK 原始的 `ThinkingConfigParam`：

```java
import com.anthropic.models.messages.ThinkingConfigParam;
import com.anthropic.models.messages.ThinkingConfigEnabled;

var options = AnthropicChatOptions.builder()
    .thinking(ThinkingConfigParam.ofEnabled(
        ThinkingConfigEnabled.builder().budgetTokens(10000L).build()))
    .build();
```

### 思考显示设置 {#_thinking_display_setting}

默认值取决于模型：Claude Sonnet 4.6、Claude Opus 4.6 及更早的模型返回摘要化的思考内容，而较新的模型则会省略它。
您可以使用 `display` 形参控制此设置以降低 token 成本：

- ***`SUMMARIZED`*** — Claude 仍会进行完整思考，但返回精简摘要而不是原始的思维链。
  减少输出 token，同时仍提供对推理过程的洞察。
- ***`OMITTED`*** — 执行思考但完全从响应中编校删除。
  仅返回加密签名（多轮对话连续性所需）。
  输出 token 成本最低。

```java
import com.anthropic.models.messages.ThinkingConfigEnabled;
import com.anthropic.models.messages.ThinkingConfigAdaptive;

// 启用思考并使用摘要显示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.SUMMARIZED)
    .build();

// 启用思考并使用省略显示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.OMITTED)
    .build();

// 自适应思考并使用摘要显示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingAdaptive(ThinkingConfigAdaptive.Display.SUMMARIZED)
    .build();
```

::: info
显示设置不影响最终答案的质量——无论如何设置，Claude 进行的思考量是相同的。
它仅控制响应中返回哪些思考内容。
:::

### 非流式示例 {#_non_streaming_example}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

// 响应是单次生成，其消息按顺序保存内容块：
// ReasoningPart（思考或已编校的思考）、TextPart、ToolCallPart, ...
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ReasoningPart reasoning) {
        if (AnthropicChatModel.PAYLOAD_REDACTED_THINKING.equals(reasoning.payload().kind())) {
            // 安全编校后的推理：无文本，仅有用于重放的不透明有效负载
            System.out.println("Redacted thinking");
        }
        else {
            // Claude 的推理；签名在 reasoning.payload().data() 中
            System.out.println("Thinking: " + reasoning.text());
        }
    }
    else if (part instanceof TextPart text) {
        System.out.println("Answer: " + text.text());
    }
}
// 便捷视图
System.out.println(message.getReasoning());  // ReasoningParts
System.out.println(message.getText());       // 拼接后的 TextParts
```

### 流式示例 {#_streaming_example}

流式模式完全支持思考功能。
每个流式传输的块携带一个部分，该部分带有其所属内容块索引的标记（请参阅 `StreamingParts`）：思考增量作为部分 `ReasoningPart` 到达，签名作为仅携带有效负载的部分 `ReasoningPart` 到达，文本增量作为部分 `TextPart` 到达。
已编校的思考块以及 Spring AI 尚无法建模的任何块（例如服务器工具使用或其结果），在块完成后作为一个完整部分到达。
工具使用在其块开始时被宣告，其每个输入增量紧随其后，表现为非工具调用的部分 `ToolCallPart`（请参阅[流式工具调用参数](../../../tools/loop.md#streaming-tool-call-arguments)）。
完整的工具调用将在响应的最后一个块中到达，与之前完全相同。
`MessageAggregator`（由 `ChatClient` 和顾问使用）从这些块中重新构建有序的部分。

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

stream.subscribe(response -> {
    AssistantMessage message = response.getResult().getOutput();
    for (MessagePart part : message.getParts()) {
        if (part instanceof ReasoningPart reasoning && reasoning.text() != null) {
            // 思考增量；在这些块上 getText() 为空
            System.out.print(reasoning.text());
        }
        else if (part instanceof TextPart text) {
            // 答案增量
            System.out.print(text.text());
        }
    }
});
```

流末尾聚合的消息与上述非流式响应的结构相同：`getParts()` 按块顺序保存完整的 `ReasoningPart`（文本加签名）、`TextPart` 以及任何 `ToolCallPart`。

::: info
在一个版本中，流式传输的块还携带了早期版本的元数据键：`thinking`（`AnthropicChatModel.THINKING_METADATA_KEY`，在思考增量上为 `true`）、`thinkingText`（`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`，思考增量）、`signature` 和 `data`。
它们已被弃用；请改为读取各部分内容。
:::

### 响应结构 {#_response_structure}

启用思考后，响应消息将包含以下部分：

| 部分 | 有效负载 | 说明 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("anthropic", "signature", …)` | `text()` 中的 Claude 推理。有效负载是必须原样重放的加密签名。 |
| ***`ReasoningPart` (redacted)*** | `OpaquePayload("anthropic", "redacted_thinking", …)` | 安全编校后的推理，由 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING` 有效负载类型标识。`text()` 为 `null`。 |
| ***`TextPart`*** | *（无）* | 答案文本，也可通过 `getText()` 拼接获取。 |
| ***`ToolCallPart`*** | *（无）* | 工具调用，也可通过 `getToolCalls()` 获取。 |
| ***`UnknownPart`*** | *（无）* | Spring AI 尚无法建模的块（服务器工具使用、网络搜索和代码执行结果、容器上传），保留为原始 JSON。它会原样重放到 Anthropic，例如用于继续通过 `pause_turn` 暂停的轮次，或继续引用网络搜索结果。来自其他提供程序的部分不会被重放。 |

### 带有工具调用的思考 {#_thinking_with_tool_calls}

当启用思考且 Claude 决定调用工具时，来自该响应的思考块会自动保留，并在后续请求中与工具结果一起重放。
在重放中省略思考块不会导致请求失败，但 Anthropic 会在没有扩展思考的情况下静默回答；发生这种情况时，Spring AI 会记录一条警告日志。

不需要特殊配置。
无论您使用的是自动管理的工具循环（带有 `ToolCallingAdvisor` 的 `ChatClient`），还是通过 `ToolCallingManager` 手动驱动循环，Spring AI 都会以透明方式处理重放。

## 多模态支持 {#_multi_modal_support}

Anthropic SDK 模块支持多模态输入，允许您在 prompt 中与文本一起发送图像和 PDF 文档。

### 图像输入 {#_image_input}

使用 `Media` 类向 Claude 发送图像以进行分析：

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("What do you see in this image?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

```java [media(…)]
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .text("What do you see in this image?")
    .media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

:::

支持的图像格式：PNG、JPEG、GIF、WebP。
图像可以通过以下方式提供：

- 字节数组（自动进行 base64 编码）
- HTTPS URL（直接传递给 API）

### PDF 文档输入 {#_pdf_document_input}

发送 PDF 文档供 Claude 分析：

::: code-group

```java [MediaPart]
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Please summarize this document."))
    .part(MediaPart.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

```java [media(…)]
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .text("Please summarize this document.")
    .media(List.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

:::

### 多个媒体项 {#_multiple_media_items}

您可以在单条消息中包含多个图像或文档：

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Compare these two images."))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Compare these two images.")
    .media(List.of(
        new Media(MimeTypeUtils.IMAGE_PNG, image1Resource),
        new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

:::

文本首先发送，随后是媒体，各自作为一个内容块。

### 交错放置文本和媒体 {#_interleaving_text_and_media}

要控制每个图像相对于文本的位置，请通过部件构建消息。
每个 `MessagePart` 都会根据部件添加的顺序成为一个内容块：

```java
var userMessage = UserMessage.builder()
    .part(TextPart.of("The first chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(TextPart.of("The second chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .part(TextPart.of("Which one shows the larger growth?"))
    .build();
```

当 prompt 缓存应用于用户消息时，缓存断点将放置在最后一个文本块上。

## 结构化输出 {#_structured_output}

结构化输出约束 Claude 生成符合 JSON schema 的响应。
Anthropic SDK 模块还支持 Anthropic 的 effort 控制，用于调整响应质量与速度。

::: info
**模型要求**

每个 Claude 模型均支持结构化输出。
Effort 控制需要支持它的模型，例如 `claude-sonnet-4-6`；默认模型 `claude-haiku-4-5` 不支持。
有关支持的模型，请参阅 Anthropic 文档中的 [Effort](https://platform.claude.com/docs/en/build-with-claude/effort)。

**Schema 要求**

使用 JSON schema 输出时，Anthropic 要求 schema 中的所有对象类型都包含 `"additionalProperties": false`。
:::

### JSON Schema 输出 {#_json_schema_output}

使用 `outputSchema` 便捷方法将 Claude 的响应约束为特定的 JSON schema：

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
// 响应文本将是符合 schema 的有效 JSON
```

### Effort 控制 {#_effort_control}

控制 Claude 在响应上花费的计算量。
较低的 effort 意味着响应更快、成本更低；较高的 effort 意味着更深入的推理。

| Effort 级别 | 说明 |
| --- | --- |
| `LOW` | 快速且简洁的响应，推理量最少 |
| `MEDIUM` | 在速度与详尽性之间取得平衡 |
| `HIGH` | 更透彻的推理和更详细的响应 |
| `MAX` | 投入最大计算量以实现最详尽的响应 |

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .effort(OutputConfig.Effort.LOW)
    .build();

ChatResponse response = chatModel.call(new Prompt("What is the capital of France?", options));
```

### 结合 Schema 和 Effort {#_combined_schema_and_effort}

您可以将 JSON schema 输出与 effort 控制结合使用：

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

如需完全控制，可直接使用 SDK 的 `OutputConfig`：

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

`AnthropicChatOptions` 实现了 `StructuredOutputChatOptions` 接口，该接口提供了通用的 `getOutputSchema()` 方法。
这使得结构化输出能够与 Spring AI 的通用结构化输出基础设施配合使用。

## 服务层级 {#_service_tier}

Anthropic 提供不同的[服务层级](https://docs.claude.com/en/api/service-tiers)来控制 API 请求的容量路由。
您可以使用 `AnthropicServiceTier.AUTO` 在可用时择机使用优先容量（更低延迟），或使用 `STANDARD_ONLY` 始终使用标准容量。

通过 Spring Boot 属性：

```properties
spring.ai.anthropic.chat.service-tier=auto
```

或以编程方式针对每个请求进行设置：

```java
var options = AnthropicChatOptions.builder()
    .serviceTier(AnthropicServiceTier.AUTO)
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

## 针对每个请求的 HTTP 标头 {#_per_request_http_headers}

Anthropic SDK 模块支持针对每个请求的 HTTP 标头，这些标头会注入到单个 API 调用中。
这与 `customHeaders`（在客户端级别为所有请求设置）不同。

针对每个请求的标头适用于：

- ***请求跟踪***：为每个请求添加关联 ID 或跟踪标头
- ***Beta API 访问***：针对特定请求包含测试版功能标头
- ***路由***：添加用于负载均衡的路由或优先级标头

```java
var options = AnthropicChatOptions.builder()
    .httpHeaders(Map.of(
        "X-Request-Id", "req-12345",
        "X-Custom-Tracking", "my-tracking-value"))
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

::: info
`httpHeaders` 是针对每个请求的，并通过 `MessageCreateParams.putAdditionalHeader()` 设置。
它们不会影响其他请求。
对于应应用于所有请求的标头，请改用 `customHeaders`。
:::

## 控制器示例 {#_sample_controller}

以下是一个简单的 `@RestController` 类示例，它使用聊天模型进行文本生成：

```java
@RestController
public class ChatController {

    private final AnthropicChatModel chatModel;

    public ChatController() {
        var options = AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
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

完整的 Anthropic SDK `Message` 对象可在响应元数据的 `"anthropic-response"` 键下获取。
这提供了对 Spring AI 抽象未显式映射的任何字段的访问：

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
原始响应仅适用于同步调用。
流式响应不包含该内容。
:::

## 可观测性 {#_observability}

Spring AI 在两个层级为每次 Anthropic 调用发出 Micrometer 观测值：

- ***聊天模型层。*** `gen_ai.client.operation` 观测包装了对 `AnthropicChatModel.call(…)` 或 `.stream(…)` 的每次调用，携带请求形参、响应元数据和 token 使用情况。
  有关完整的标签和指标集，请参阅[可观测性参考](../../../observability/index.md)。
- ***HTTP 层。*** `okhttp.requests` 观测包装了对 Anthropic API 的每次 HTTP 尝试，携带 HTTP 方法、URI、状态码和异常标签。
  每个请求还会在线路上将 `traceparent` 传播到任何下游服务（AI 网关、兼容 OpenAI 的推理服务器、代理）。

对于 `call(…)` 和 `stream(…)`，`okhttp.requests` 观测均嵌套在 `gen_ai.client.operation` 观测下，因此发送到 Anthropic 的 `traceparent` 携带着调用方的跟踪信息。
唯一的例外是通过 `AnthropicChatModel.builder().anthropicClientAsync(…)` 设置您自己的异步客户端进行流式传输：Spring AI 将继续使用该客户端，但其 HTTP 观测不会嵌套在聊天模型观测下。

Anthropic Java SDK 也可以发出自己的 OpenTelemetry span。
Spring AI 在其构建的客户端中关闭了它们，因为上述观测已经覆盖了每个请求。
您自己构建并传递给 `AnthropicChatModel.builder()` 的客户端会保留您为其指定的任何 SDK 跟踪设置。

在带有 `spring-boot-starter-actuator` 和跟踪桥接（`micrometer-tracing-bridge-otel` 或 `micrometer-tracing-bridge-brave`）的 Spring Boot 应用程序中，两层都是自动装配的——无需显式加入。
对于非 Boot 应用程序，将 `ObservationRegistry` 传递给 `AnthropicChatModel.builder()`：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### Anthropic 服务端 span {#_anthropic_server_side_spans}

Claude API 还可以将每个请求的自身 span（例如 `anthropic.messages.create`）导出到您的可观测性平台。
由于 Spring AI 在每个请求中都发送 `traceparent` 标头，因此这些 span 会加入应用程序的跟踪链路，位于该请求的 `okhttp.requests` span 下。
这不需要代码或 Spring AI 配置；您在 Anthropic 侧进行设置即可。

1. 在 Claude Console 中，组织管理员添加遥测目标：您的可观测性平台的 OTLP/HTTP 端点及其凭据。
   该目标必须覆盖应用程序使用的 API 密钥所在的工作区。
   有关步骤，请参阅[在 Claude API 中使用 OpenTelemetry](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api)。
2. 将应用程序的跟踪导出到同一可观测性平台，以便它可以将两端显示为一个跟踪链路。
3. 要查找 Anthropic span，请按 `service.name` = `claude-platform` 进行筛选。

请注意：

- Claude API 遵循 `traceparent` 中的采样标记：当您的应用程序不对某个请求进行采样时，API 也不会为其发出 span。
  Spring Boot 默认对 10% 的请求进行采样，您可以使用 `management.tracing.sampling.probability` 进行更改。
- Claude API 仅读取 W3C `traceparent` 标头，这是 Spring Boot 的默认设置。
  如果您使用 B3 传播，请同时添加 W3C，例如使用 `management.tracing.propagation.type=w3c,b3`。
- AWS 上的 Claude Platform 尚不支持读取 `traceparent`，因此发送给它的请求的 span 始终会启动自己的跟踪链路。

### 连接池指标（可选开启） {#_connection_pool_metrics_opt_in}

Spring AI 还可以将 OkHttp 连接池度量仪表（`okhttp.pool.connection.count`，附带 `state=active|idle` 和 `client.kind=sync|async`）绑定到应用程序的 `MeterRegistry`。
这些属于辅助遥测数据——适用于容量调优，但跟踪或单次请求延迟并不需要——因此它们默认处于禁用状态。

在 Spring Boot 应用程序中启用它们：

```properties
spring.ai.anthropic.chat.connection-pool-metrics-enabled=true
```

对于非 Boot 应用程序，直接将 `MeterRegistry` 传递给构建器；只要提供了注册表，度量仪表就会绑定：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 调度器执行器（高级） {#_http_dispatcher_executor_advanced}

默认情况下，Spring AI 管理 OkHttp 调度器的执行器——一个无界的平台线程池，复刻了 SDK 的标准行为。
对于具有高 HTTP 并发的工作负载，或者为了利用 Java 21+ 虚拟线程，您可以提供自己的 `ExecutorService`：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

同一个执行器支持同步和异步客户端。
当您提供自己的执行器时，由您掌管其生命周期——Spring AI 绝不会对其调用 `shutdown()`。
如果省略，则会自动创建并清理内部执行器。

## 日志记录 {#_logging}

通过设置环境变量启用 SDK 日志记录：

```bash
export ANTHROPIC_LOG=debug
```

## 限制 {#_limitations}

暂不支持以下功能：

- Amazon Bedrock 后端
- Google Vertex AI 后端

这些功能计划在未来版本中提供。

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 底层使用官方 `anthropic-java` SDK，并使用由 `SpringAiAnthropicHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
您可以通过公开一个或多个 `AnthropicHttpClientBuilderCustomizer` bean，在底层 `OkHttpClient` 创建之前对该构建器进行拦截。

```java
@FunctionalInterface
public interface AnthropicHttpClientBuilderCustomizer {
    void customize(SpringAiAnthropicHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播标头、自定义日志记录）；
- 替换调度器 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置代理、SSL、主机名验证或构建器公开的连接池大小。

当应用程序上下文中存在多个定制器 bean 时，它们会按照 `@Order` / `@Priority` 的顺序在 Spring AI 自身的默认配置之后应用，因此以用户代码为准。

::: info
每个 `AnthropicChatModel` 会针对每个定制器调用**两次**——一次针对同步客户端，一次针对支持该模型的异步客户端。
实现应该是幂等的（即多次调用是安全的）。
:::

通过 `AnthropicChatModel.Builder` 手动装配模型时也可以使用相同的钩子。
在这种情况下，定制器将按注册顺序应用；`@Order` 注解在 Spring 的 bean 容器外部无效：

```java
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder().model("claude-sonnet-4-20250514").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 其他资源 {#_additional_resources}

- [官方 Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java)
- [Anthropic API 文档](https://docs.anthropic.com/)
- [Claude 模型](https://docs.anthropic.com/en/docs/about-claude/models)