# Bedrock Converse API

[Amazon Bedrock Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html) 提供了面向对话式 AI 模型的统一接口，具备增强功能，包括函数/工具调用、多模态输入以及流式响应。

Bedrock Converse API 具备以下高级功能：

- 工具/函数调用：支持在对话期间进行函数定义和工具使用
- 多模态输入：能够处理对话中的文本和图像输入
- 流式支持：实时流式传输模型响应
- 系统消息：支持系统级指令和上下文设置

::: tip
Bedrock Converse API 跨多个模型提供商提供了统一接口，同时处理 AWS 特有的身份验证和基础架构问题。
目前，Converse API [受支持的模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)包括：
`Amazon Titan`、`Amazon Nova`、`AI21 Labs`、`Anthropic Claude`、`Cohere Command`、`Meta Llama`、`Mistral AI`。
:::

::: info
遵循 Bedrock 的建议，Spring AI 正在将 Spring AI 中的所有聊天对话实现过渡为使用 Amazon Bedrock 的 Converse API。
虽然现有的 [InvokeModel API](./index.md) 支持对话应用程序，但我们强烈建议针对所有聊天对话模型采用 Converse API。

Converse API 不支持嵌入操作，因此这些操作将保留在当前 API 中，现有 `InvokeModel API` 中的嵌入模型功能将继续得到维护。
:::

## 前提条件 {#_prerequisites}

请参阅 [Amazon Bedrock 入门指南](https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html)以设置 API 访问权限

- 获取 AWS 凭据：如果您尚未配置 AWS 账户和 AWS CLI，本视频指南可帮助您完成配置：[在不到 4 分钟内完成 AWS CLI 和 SDK 的设置！](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。
  您应当能够获取您的访问密钥和安全密钥。
- 启用要使用的模型：前往 [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)，并在左侧的 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 菜单中配置要使用的模型的访问权限。

## 自动配置 {#_auto_configuration}

将 `spring-ai-starter-model-bedrock-converse` 依赖项添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-bedrock-converse</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock-converse'
}
```

:::

::: tip
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建文件中。
:::

### 聊天属性 {#_chat_properties}

前缀 `spring.ai.bedrock.aws` 是用于配置与 AWS Bedrock 连接的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 要使用的 AWS 区域 | us-east-1 |
| spring.ai.bedrock.aws.timeout | 整个 API 调用的 AWS 最大持续时间 | 5m |
| spring.ai.bedrock.aws.connection-timeout | 建立连接时等待的最大持续时间 | 5s |
| spring.ai.bedrock.aws.connection-acquisition-timeout | 从连接池等待新连接的最大持续时间 | 30s |
| spring.ai.bedrock.aws.async-read-timeout | 读取异步响应所花费的最大持续时间 | 30s |
| spring.ai.bedrock.aws.socket-timeout | 等待响应数据的最大持续时间（同步调用） | 90s |
| spring.ai.bedrock.aws.access-key | AWS 访问密钥 | - |
| spring.ai.bedrock.aws.secret-key | AWS 私有密钥 | - |
| spring.ai.bedrock.aws.session-token | 用于临时凭据的 AWS 会话令牌 | - |
| spring.ai.bedrock.aws.profile.name | AWS 配置文件名称。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 凭据文件路径。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 配置文件路径。 | - |

::: info
现在通过前缀为 `spring.ai.model.chat` 的顶层属性来配置聊天自动配置的启用与禁用。

若要启用，设置 spring.ai.model.chat=bedrock-converse（默认已启用）

若要禁用，设置 spring.ai.model.chat=none（或任何不匹配 bedrock-converse 的值）

进行此项更改是为了支持配置多个模型。
:::

前缀 `spring.ai.bedrock.converse.chat` 是为 Converse API 配置聊天模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.chat | 启用 Bedrock Converse 聊天模型。 | bedrock-converse |
| spring.ai.bedrock.converse.chat.model | 要使用的模型 ID。您可以参考[受支持的模型与模型功能](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html) | 无。在 AWS Bedrock 控制台中选择您的 [modelId](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/models)。 |
| spring.ai.bedrock.converse.chat.temperature | 控制输出的随机性。取值范围在 [0.0,1.0] 之间 | - |
| spring.ai.bedrock.converse.chat.top-p | 采样时要考虑的 token 最大累计概率。 | AWS Bedrock 默认值 |
| spring.ai.bedrock.converse.chat.top-k | 不发送到 Bedrock，因为 Converse API 没有该字段；对于接受它的模型，请通过 `request-parameters` 进行设置。 | - |
| spring.ai.bedrock.converse.chat.max-tokens | 生成的响应中的最大 token 数量。 | - |
| spring.ai.bedrock.converse.chat.stop-sequences | 停止生成的序列。 | - |
| spring.ai.bedrock.converse.chat.frequency-penalty | 不发送到 Bedrock，因为 Converse API 没有该字段。 | - |
| spring.ai.bedrock.converse.chat.presence-penalty | 不发送到 Bedrock，因为 Converse API 没有该字段。 | - |
| spring.ai.bedrock.converse.chat.request-parameters.* | 模型特定的请求字段，作为 Converse 的 `additionalModelRequestFields` 发送。值可以嵌套，例如 `request-parameters.output_config.effort=low`。 | - |
| spring.ai.bedrock.converse.chat.cache-options.strategy | 提示词缓存策略，取值为 `BedrockCacheStrategy`，请参阅[缓存策略](#_cache_strategies)。 | NONE |
| spring.ai.bedrock.converse.chat.cache-options.ttl | 缓存生存时间：`FIVE_MINUTES` 或 `ONE_HOUR`。 | - |
| spring.ai.bedrock.converse.chat.cache-options.cache-tool-results | 在使用 `CONVERSATION_HISTORY` 策略时，在最后一条工具结果消息后添加缓存点。 | false |
| spring.ai.bedrock.converse.chat.guardrail-id | 要应用的护栏 ID 或 ARN，请参阅[护栏](#guardrails)。 | - |
| spring.ai.bedrock.converse.chat.guardrail-version | 护栏的版本，如 `1` 或 `DRAFT`。 | - |
| spring.ai.bedrock.converse.chat.guardrail-trace | Bedrock 是否返回护栏的跟踪：`enabled`、`enabled_full` 或 `disabled`。 | disabled |
| spring.ai.bedrock.converse.chat.guardrail-stream-processing-mode | 护栏是同步（`sync`）还是异步（`async`）检查流式响应。 | sync |

## 运行时选项 {#chat-options}

使用通用的 `ChatOptions` 或 `BedrockChatOptions` 通用构建器来创建模型配置，例如 temperature、maxToken、topP 等。

在启动时，可以使用 `BedrockProxyChatModel.builder().options(…)` 构建器方法或 `spring.ai.bedrock.converse.chat.*` 属性来配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加特定于请求的新选项来重写默认选项：

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .temperature(0.6)
        .maxTokens(300)
        .toolCallbacks(List.of(FunctionToolCallback.builder("getCurrentWeather", new WeatherService())
            .description("Get the weather in location. Return temperature in 36°F or 36°C format. Use multi-turn if needed.")
            .inputType(WeatherService.Request.class)
            .build()));

String response = ChatClient.create(this.chatModel)
    .prompt("What is current weather in Amsterdam?")
    .options(options)
    .call()
    .content();
```

## 提示词缓存 {#_prompt_caching}

AWS Bedrock 的[提示词缓存功能](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html)允许您缓存常用提示词，以降低成本并改善重复交互时的响应时间。
当您缓存提示词时，后续相同的请求可以复用缓存的内容，显著减少处理的输入 token 数量。

::: info
**受支持的模型**

AWS Bedrock 提供的 Claude 3.x、Claude 4.x 以及 Amazon Nova 模型均支持提示词缓存。

**Token 要求**

不同模型对于缓存生效具有不同的最低 token 阈值：
- Claude Sonnet 4 及大多数模型：1024+ token
- 模型特定的要求可能有所不同 - 请查阅 AWS Bedrock 文档
:::

### 缓存策略 {#_cache_strategies}

Spring AI 通过 `BedrockCacheStrategy` 枚举提供了战略性的缓存放置方案：

- `NONE`：完全禁用提示词缓存（默认）
- `SYSTEM_ONLY`：仅缓存系统消息内容
- `TOOLS_ONLY`：仅缓存工具定义（仅限 Claude 模型）
- `SYSTEM_AND_TOOLS`：同时缓存系统消息和工具定义（仅限 Claude 模型）
- `CONVERSATION_HISTORY`：在聊天记忆场景中缓存整个对话历史记录

这种战略性方法确保了最佳的缓存断点放置，同时遵循 AWS Bedrock 的 4 个断点限制。

::: info
**Amazon Nova 的限制**

Amazon Nova 模型（Nova Micro、Lite、Pro、Premier）仅支持对 `system` 和 `messages` 内容进行缓存。
它们***不支持***针对 `tools` 的缓存。

如果您尝试在 Nova 模型中使用 `TOOLS_ONLY` 或 `SYSTEM_AND_TOOLS` 策略，AWS 将返回 `ValidationException`。
对于 Amazon Nova 模型，请使用 `SYSTEM_ONLY` 策略。
:::

### 启用提示词缓存 {#_enabling_prompt_caching}

通过在 `BedrockChatOptions` 上设置 `cacheOptions` 并选择一种 `strategy` 来启用提示词缓存。

#### 仅系统缓存 {#_system_only_caching}

最常见的用例 - 在多个请求之间缓存系统指令：

```java
// 缓存系统消息内容
ChatResponse response = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage("You are a helpful AI assistant with extensive knowledge..."),
            new UserMessage("What is machine learning?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);
```

#### 仅工具缓存 {#_tools_only_caching}

在保持系统提示词动态的同时缓存大型工具定义（仅限 Claude 模型）：

```java
// 仅缓存工具定义
ChatResponse response = chatModel.call(
    new Prompt(
        "What's the weather in San Francisco?",
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                .build())
            .toolCallbacks(weatherToolCallbacks)  // 大型工具定义
            .maxTokens(500)
            .build()
    )
);
```

::: info
此策略仅受 Claude 模型支持。
Amazon Nova 模型将返回 `ValidationException`。
:::

#### 系统和工具缓存 {#_system_and_tools_caching}

同时缓存系统指令和工具定义以实现最大程度的复用（仅限 Claude 模型）：

```java
// 缓存系统消息和工具定义
ChatResponse response = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage("You are a weather analysis assistant..."),
            new UserMessage("What's the weather like in Tokyo?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(weatherToolCallbacks)
            .maxTokens(500)
            .build()
    )
);
```

::: info
此策略使用 2 个缓存断点（一个用于工具，一个用于系统）。
仅受 Claude 模型支持。
:::

#### 对话历史记录缓存 {#_conversation_history_caching}

为多轮聊天机器人和助手缓存不断增长的对话历史记录：

::: info
自 2.1.0 起已弃用 `MessageChatMemoryAdvisor` 和 `ChatMemory` API，并计划在 3.0.0 中移除，推荐使用[会话记忆](../../../memory/session/index.md)；请参阅[迁移到会话记忆](../../../upgrading/session-memory.md)。
:::

```java
// 结合 ChatClient 和记忆缓存对话历史记录
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultSystem("You are a personalized career counselor...")
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

String response = chatClient.prompt()
    .user("What career advice would you give me?")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
            .build())
        .maxTokens(500))
    .call()
    .content();
```

#### 工具结果缓存 {#_tool_result_caching}

多轮工具调用会在每一轮追加一条助手 `toolUse` 消息和一条用户 `toolResult` 消息。
仅使用对话历史记录缓存时，这些追加的工具结果会保留在用户消息缓存点之后，并在下一次请求时再次被处理。

启用 `cacheToolResults` 可以在请求中的最后一条工具结果消息后添加另一个缓存点：

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

该选项默认为 `false`，且仅在采用 `CONVERSATION_HISTORY` 策略时生效。
当存在多轮工具调用时，只有最后一条工具结果消息会获得该附加缓存点，从而允许前面的所有工具输出都包含在已缓存的前缀中。
该附加点会计入 AWS Bedrock 每个请求的缓存检查点限制中。

同样的选项可以通过 Spring Boot 属性进行配置：

```yaml
spring:
  ai:
    bedrock:
      converse:
        chat:
          cache-options:
            strategy: CONVERSATION_HISTORY
            cache-tool-results: true
```

#### 多块系统消息缓存 {#_multi_block_system_message_caching}

在使用 Advisor（例如 RAG 上下文注入）时，您的系统提示词可能由多个 `SystemMessage` 实例组成：静态前缀（您的基础指令）和动态后缀（Advisor 注入的上下文，每次请求都会改变）。

默认情况下，当启用 `SYSTEM_ONLY` 或 `SYSTEM_AND_TOOLS` 缓存时，每个 `SystemMessage` 都会作为单独的 `SystemContentBlock` 发出，并且缓存点会放置在**最后一个块之后**。
如果该内容的任何部分在请求之间发生更改，则整个系统缓存都会失效——导致每次请求都要承担 1.25 倍的缓存写入成本，而不是便宜得多的缓存读取。

`multiBlockSystemCaching` 选项通过将缓存点放置在**倒数第二个**系统块之后（即静态前缀和动态后缀之间的边界处）解决了此问题，因此即使最后一个块任意更改，静态部分也仍能保持缓存。

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .ttl(BedrockCacheTtl.ONE_HOUR)
    .build();

BedrockChatOptions chatOptions = BedrockChatOptions.builder()
    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
    .cacheOptions(cacheOptions)
    .build();

// 静态系统提示词（将被缓存）
SystemMessage staticPrompt = new SystemMessage("You are an expert assistant...");
// 动态 RAG 上下文（由 advisor 注入，每次请求都会更改）
SystemMessage dynamicContext = new SystemMessage("Relevant context: " + ragResults);

Prompt prompt = new Prompt(List.of(staticPrompt, dynamicContext, new UserMessage("...")), chatOptions);
```

这将生成形式为 `[text(static), cachePoint, text(dynamic)]` 的 Bedrock `system` 数组，因此只有静态前缀参与缓存键。

::: info
如果仅存在单个 `SystemMessage`，则缓存点将放置在该单个块之后（与默认行为相同）。
`multiBlockSystemCaching` 选项仅在存在两个或更多系统消息时才会更改放置位置。
:::

::: warning
消息顺序至关重要。
缓存点始终放置在倒数第二个系统块之后，因此在消息列表中，静态内容必须排在动态内容之前。
如果您将基础指令注册为第一个 `SystemMessage`，并让 Advisor 在其后追加动态上下文，则自然能满足此顺序。
:::

#### 使用 ChatClient Fluent API {#_using_chatclient_fluent_api}

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .system("You are an expert document analyst...")
    .user("Analyze this large document: " + document)
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
            .build()))
    .call()
    .content();
```

### 使用示例 {#_usage_example}

下面是一个演示提示词缓存及成本跟踪的完整示例：

```java
// 创建将多次复用的系统内容
String largeSystemPrompt = "You are an expert software architect specializing in distributed systems...";
// (确保内容超过 1024 个 token 以保证缓存有效性)

// 第一次请求 - 创建缓存
ChatResponse firstResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),
            new UserMessage("What is microservices architecture?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);

// 从元数据中访问与缓存相关的 token 使用情况
Integer cacheWrite1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite1);
System.out.println("Cache read tokens: " + cacheRead1);

// 使用相同系统提示词的第二次请求 - 从缓存中读取
ChatResponse secondResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),  // 相同提示词 - 缓存命中
            new UserMessage("What are the benefits of event sourcing?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);

Integer cacheWrite2 = (Integer) secondResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead2 = (Integer) secondResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite2); // 应该为 0
System.out.println("Cache read tokens: " + cacheRead2);      // 应该大于 0
```

### Token 使用情况跟踪 {#_token_usage_tracking}

AWS Bedrock 通过响应提供特定于缓存的指标。
可以通过两种方式访问缓存指标：

#### 原生 Usage 对象（推荐用于可观测性） {#_native_usage_object_recommended_for_observability}

对于可观测性处理程序和指标收集，可通过原生 `TokenUsage` 对象访问缓存指标：

```java
import software.amazon.awssdk.services.bedrockruntime.model.TokenUsage;

ChatResponse response = chatModel.call(/* ... */);

// 从原生 TokenUsage 对象中访问缓存指标
TokenUsage tokenUsage = (TokenUsage) response.getMetadata()
    .getUsage()
    .getNativeUsage();

if (tokenUsage != null) {
    Integer cacheWrite = tokenUsage.cacheWriteInputTokens();
    Integer cacheRead = tokenUsage.cacheReadInputTokens();
    System.out.println("Cache write: " + cacheWrite + ", Cache read: " + cacheRead);
}
```

#### 元数据 Map（向后兼容） {#_metadata_map_backward_compatible}

出于向后兼容性考虑，缓存指标也可通过元数据 Map 获取：

```java
ChatResponse response = chatModel.call(/* ... */);

// 从元数据 Map 中访问缓存指标
Integer cacheWrite = (Integer) response.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead = (Integer) response.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");
```

特定于缓存的指标包括：

- `cacheWriteInputTokens`：返回创建缓存条目时使用的 token 数量
- `cacheReadInputTokens`：返回从现有缓存条目中读取的 token 数量

当您首次发送缓存的提示词时：
- `cacheWriteInputTokens` 将大于 0
- `cacheReadInputTokens` 将为 0

当您再次发送相同的缓存提示词时（在 5 分钟 TTL 内）：
- `cacheWriteInputTokens` 将为 0
- `cacheReadInputTokens` 将大于 0

### 实际应用场景 {#_real_world_use_cases}

#### 法律文档分析 {#_legal_document_analysis}

通过在多个问题之间缓存文档内容，高效分析大型法律合同或合规文档：

```java
// 加载法律合同（PDF 或文本）
String legalContract = loadDocument("merger-agreement.pdf"); // 约 3000 个 token

// 具备法律专业知识的系统提示词
String legalSystemPrompt = "You are an expert legal analyst specializing in corporate law. " +
    "Analyze the following contract and provide precise answers about terms, obligations, and risks: " +
    legalContract;

// 第一次分析 - 创建缓存
ChatResponse riskAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt),
            new UserMessage("What are the key termination clauses and associated penalties?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(1000)
            .build()
    )
);

// 后续问题复用缓存的文档 - 节省 90% 成本
ChatResponse obligationAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt), // 相同内容 - 缓存命中
            new UserMessage("List all financial obligations and payment schedules.")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(1000)
            .build()
    )
);
```

#### 批量代码审查 {#_batch_code_review}

在缓存审查准则的同时，使用一致的审查标准处理多个代码文件：

```java
// 定义全面的代码审查准则
String reviewGuidelines = """
    You are a senior software engineer conducting code reviews. Apply these criteria:
    - Security vulnerabilities and best practices
    - Performance optimizations and memory usage
    - Code maintainability and readability
    - Testing coverage and edge cases
    - Design patterns and architecture compliance
    """;

List<String> codeFiles = Arrays.asList(
    "UserService.java", "PaymentController.java", "SecurityConfig.java"
);

List<String> reviews = new ArrayList<>();

for (String filename : codeFiles) {
    String sourceCode = loadSourceFile(filename);

    ChatResponse review = chatModel.call(
        new Prompt(
            List.of(
                new SystemMessage(reviewGuidelines), // 在所有审查中被缓存
                new UserMessage("Review this " + filename + " code:\n\n" + sourceCode)
            ),
            BedrockChatOptions.builder()
                .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                .cacheOptions(BedrockCacheOptions.builder()
                    .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                    .build())
                .maxTokens(800)
                .build()
        )
    );

    reviews.add(review.getResult().getOutput().getText());
}

// 准则在第一次请求后被缓存，后续审查更快且更便宜
```

#### 带知识库的客户支持 {#_customer_support_with_knowledge_base}

创建一个缓存产品知识库的客户支持系统，以获得一致、准确的响应：

```java
// 加载全面的产品知识
String knowledgeBase = """
    PRODUCT DOCUMENTATION:
    - API endpoints and authentication methods
    - Common troubleshooting procedures
    - Billing and subscription details
    - Integration guides and examples
    - Known issues and workarounds
    """ + loadProductDocs(); // 约 2500 个 token

@Service
public class CustomerSupportService {

    public String handleCustomerQuery(String customerQuery, String customerId) {
        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage("You are a helpful customer support agent. " +
                        "Use this knowledge base to provide accurate solutions: " + knowledgeBase),
                    new UserMessage("Customer " + customerId + " asks: " + customerQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                        .build())
                    .maxTokens(600)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// 知识库在所有客户查询中被缓存
// 多个支持客服代表可以受益于相同的缓存内容
```

#### 多租户 SaaS 应用程序 {#_multi_tenant_saas_application}

在跨不同租户缓存共享工具定义的同时，按租户自定义系统提示词：

```java
// 共享工具定义（缓存一次，跨所有租户使用）
List<FunctionToolCallback> sharedTools = createLargeToolRegistry(); // 约 2000 个 token

// 租户特定的配置
@Service
public class MultiTenantAIService {

    public String processRequest(String tenantId, String userQuery) {
        // 加载租户特定的系统提示词（按租户变化）
        String tenantPrompt = loadTenantSystemPrompt(tenantId);

        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage(tenantPrompt), // 租户特定，不缓存
                    new UserMessage(userQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                        .build())
                    .toolCallbacks(sharedTools) // 共享工具 - 缓存
                    .maxTokens(500)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// 工具缓存一次，每个租户获取自定义的系统提示词
```

### 最佳做法 {#_best_practices}

1. ***选择合适的策略***：

   - 将 `SYSTEM_ONLY` 用于可复用的系统提示词和指令（适用于所有模型）
   - 当您具有大型稳定的工具但系统提示词是动态的时，使用 `TOOLS_ONLY`（仅限 Claude）
   - 当系统和工具都很庞大且稳定时，使用 `SYSTEM_AND_TOOLS`（仅限 Claude）
   - 对于多轮对话，结合 ChatClient 记忆使用 `CONVERSATION_HISTORY`
   - 使用 `NONE` 显式禁用缓存

2. ***满足 Token 要求***：重点缓存满足最低 token 要求的内容（对于大多数模型为 1024+ token）。
3. ***复用完全相同的内容***：缓存对于提示词内容的精确匹配效果最好。即使是微小的修改也需要新的缓存条目。
4. ***监控 Token 使用情况***：使用元数据指标跟踪缓存效果：

   ```text
   Integer cacheWrite = (Integer) response.getMetadata().getMetadata().get("cacheWriteInputTokens");
   Integer cacheRead = (Integer) response.getMetadata().getMetadata().get("cacheReadInputTokens");
   if (cacheRead != null && cacheRead > 0) {
       System.out.println("Cache hit: " + cacheRead + " tokens saved");
   }
   ```

5. ***战略性缓存放置***：该实现会根据您选择的策略自动在最佳位置放置缓存断点，确保符合 AWS Bedrock 的 4 个断点限制。
6. ***缓存生命周期***：AWS Bedrock 缓存默认具有 5 分钟的 TTL（生存时间），但也支持 1 小时的 TTL 时长。每次缓存访问都会重置计时器。这可以在 `BedrockCacheOptions` 上使用 `BedrockCacheTtl` 进行配置，也可以通过 `spring.ai.bedrock.converse.chat.cache-options.ttl` 属性进行配置。
7. ***模型兼容性***：注意特定于模型的限制：

   - ***Claude 模型***：支持所有缓存策略
   - ***Amazon Nova 模型***：仅支持 `SYSTEM_ONLY` 和 `CONVERSATION_HISTORY`（不支持工具缓存）

8. ***工具稳定性***：当使用 `TOOLS_ONLY`、`SYSTEM_AND_TOOLS` 或 `CONVERSATION_HISTORY` 策略时，请确保工具保持稳定。由于级联失效，修改工具定义将导致下游所有缓存断点失效。

### 缓存失效与级联行为 {#_cache_invalidation_and_cascade_behavior}

AWS Bedrock 遵循带有级联失效的层次化缓存模型：

***缓存层次结构***：`Tools → System → Messages`

每个层级的更改都会使该层级及其后续所有层级失效：

| 变更项 | Tools 缓存 | System 缓存 | Messages 缓存 |
| --- | --- | --- | --- |
| Tools | ❌ 失效 | ❌ 失效 | ❌ 失效 |
| System | ✅ 有效 | ❌ 失效 | ❌ 失效 |
| Messages | ✅ 有效 | ✅ 有效 | ❌ 失效 |

***使用 `SYSTEM_AND_TOOLS` 策略的示例***：

```java
// 请求 1：同时缓存工具和系统
ChatResponse r1 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("System prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools)
            .build()
    )
);
// 结果：两个缓存均已创建

// 请求 2：仅修改系统提示词（工具相同）
ChatResponse r2 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools) // 工具相同
            .build()
    )
);
// 结果：Tools 缓存命中（复用），System 缓存未命中（重新创建）

// 请求 3：修改工具（系统与请求 2 相同）
ChatResponse r3 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(newTools) // 工具不同
            .build()
    )
);
// 结果：两个缓存均未命中（工具更改会使下游的所有内容失效）
```

### 实现细节 {#_implementation_details}

Spring AI 中的提示词缓存实现遵循以下关键设计原则：

1. ***战略性缓存放置***：根据所选策略自动将缓存断点放置在最佳位置，确保符合 AWS Bedrock 的 4 个断点限制。
2. ***提供商可移植性***：通过 `BedrockChatOptions` 而非各个消息进行缓存配置，从而在切换不同 AI 提供商时保留兼容性。
3. ***线程安全***：缓存断点跟踪采用线程安全机制实现，以正确处理并发请求。
4. ***UNION 类型模式***：AWS SDK 使用 UNION 类型，其中缓存点作为独立的块而不是属性添加。这与直接使用 API 的方式不同，但确保了类型安全和 API 合规性。
5. ***增量缓存***：`CONVERSATION_HISTORY` 策略在最后一条用户消息上放置缓存断点，从而实现增量缓存，使每个对话轮次都建立在先前缓存的前缀基础之上。

### 成本考量 {#_cost_considerations}

AWS Bedrock 针对提示词缓存的定价（近似值，因模型而异）：

- ***缓存写入***：比基础输入 token 贵约 25%
- ***缓存读取***：便宜约 90%（仅为基础输入 token 价格的 10%）
- ***盈亏平衡点***：仅需 1 次缓存读取，即可节省成本

***成本计算示例***：

```java
// 系统提示词：2000 个 token
// 用户问题：50 个 token

// 未使用缓存（5 次请求）：
// 成本：5 × (2000 + 50) = 10,250 个 token（按基础费率）

// 使用缓存（5 次请求）：
// 请求 1：2000 个 token × 1.25（缓存写入）+ 50 = 2,550 个 token
// 请求 2-5：4 × (2000 × 0.10（缓存读取）+ 50) = 4 × 250 = 1,000 个 token
// 总计：2,550 + 1,000 = 3,550 个等效 token

// 节省：(10,250 - 3,550) / 10,250 = 成本降低 65%
```

## 护栏 {#guardrails}

[Amazon Bedrock Guardrails](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html) 根据护栏的策略（例如拒绝的主题、内容筛选器和敏感信息筛选器）检查模型的输入和输出。
若要应用护栏，请通过 `spring.ai.bedrock.converse.chat.guardrail-*` 属性或通过 `BedrockChatOptions` 同时设置其 ID（或 ARN）和版本：

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .guardrailId("gr-abc123")
        .guardrailVersion("1")
        .guardrailTrace(GuardrailTrace.ENABLED)
        .build();

ChatResponse response = chatModel.call(new Prompt("Which stocks should I buy?", options));
```

仅当同时设置了 ID 和版本时，护栏才会应用于调用以及流式响应。
`guardrailStreamProcessingMode` 仅适用于流式响应。
在 `Prompt` 中传递的选项会替换模型的默认选项，因此通过属性配置的护栏不会应用于此类调用，除非 prompt 选项中也对其进行了设置。

当护栏介入时，生成的完成原因（finish reason）为 `guardrail_intervened`，属于 `FILTERED` 完成原因类别，文本为护栏中配置的受阻消息。
此时 `ChatClient.entity(…)` 将抛出 `ContentFilteredException`，而不会因转换受阻消息失败而报错。

当启用跟踪时，响应元数据会在 `bedrock.guardrailTrace` 键（`ConverseApiUtils.GUARDRAIL_TRACE_METADATA_KEY`）下保存护栏的跟踪信息（一个 `GuardrailTraceAssessment` 对象）。
对于流式响应，跟踪信息位于最后一次响应的元数据中。

```java
GuardrailTraceAssessment trace = response.getMetadata().get(ConverseApiUtils.GUARDRAIL_TRACE_METADATA_KEY);
```

## 推理 {#_reasoning}

当启用扩展思考（extended thinking）时，响应是单个 `Generation`，其消息按照 Bedrock 返回的顺序为每个 Converse 内容块持有一个 `MessagePart`：通常是 `ReasoningPart`，然后是 `TextPart` 和所有 `ToolCallPart`。
因此，`getResult()` 会一并返回推理、文本和工具调用。

```java
var options = BedrockChatOptions.builder()
    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
    .maxTokens(4096)
    .requestParameters(Map.of("thinking", Map.of("type", "enabled", "budget_tokens", 1024)))
    .build();

ChatResponse response = chatModel.call(new Prompt("Which number is larger: 9.11 or 9.8?", options));
AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    if (reasoning.text() != null) {
        // 隐匿推理没有文本，只有要重放的不透明载荷
        System.out.println("Reasoning: " + reasoning.text());
    }
}
System.out.println("Answer: " + message.getText());
```

| 部分 | 载荷 | 描述 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("bedrock", "signature", …)` | `text()` 中的已签名推理。载荷为签名，必须原样重放。 |
| ***`ReasoningPart` (redacted)*** | `OpaquePayload("bedrock", "redacted_content", …)` | Bedrock 隐匿的推理，由 `ConverseApiUtils.PAYLOAD_REDACTED_CONTENT` 载荷类别标识。`text()` 为 `null`，载荷数据为 Base64 编码的隐匿内容。 |
| ***`ReasoningPart` (unsigned)*** | *(无)* | 返回时没有签名的推理，例如 OpenAI gpt-oss 模型。它在无签名的情况下被重放到 Bedrock。 |
| ***`TextPart`*** | *(无)* | 回答文本，也可以通过 `getText()` 拼接获取。 |
| ***`ToolCallPart`*** | *(无)* | 工具调用，也可以通过 `getToolCalls()` 获取。 |

提供商和载荷类型可通过 `ConverseApiUtils` 的 `BEDROCK_PROVIDER`、`PAYLOAD_SIGNATURE` 和 `PAYLOAD_REDACTED_CONTENT` 常量获取。
Bedrock 返回的每个推理部分也都带有设置为 `bedrock` 的 `provider` 特性（`MessagePart.PROVIDER_ATTRIBUTE`），这也是无签名推理（没有载荷）被识别为 Bedrock 自身产生的方式。
其他内容块类型（如引用）目前尚未映射到部分中。

流式模式完全支持推理。
每个增量块携带一个标记了其所属内容块索引的部分（参见 `StreamingParts`）：推理增量作为部分 `ReasoningPart` 到达，文本增量作为部分 `TextPart` 到达。
一旦块完成，签名作为具有空文本和载荷的部分 `ReasoningPart` 到达，而隐匿推理作为单个完整的 `ReasoningPart` 到达。
工具使用在其块开始时被宣告，其每个输入增量随后到达，表现为不是工具调用的部分 `ToolCallPart`（参见[流式工具调用实参](../../../tools/loop.md#streaming-tool-call-arguments)）。
响应的最终块携带完整的工具调用，以及块从未完成的所有推理。
`MessageAggregator`（由 `ChatClient` 和 Advisor 使用）从这些块重建有序的部分，因此聚合后的消息与非流式响应具有相同的结构。

## 工具调用 {#_tool_calling}

`BedrockProxyChatModel` 支持工具调用。
模型可以请求执行工具，但本身不运行工具——由 Spring AI 处理执行。

对于大多数应用程序，请结合自动注册的 `ToolCallingAdvisor` 使用 `ChatClient`——参见[工具调用](../../../tools/index.md)。
对于由您自行驱动循环的低级控制（例如，将工具调用与提示词缓存结合使用时），参见 [ChatModel 工具调用](../../../tools/chatmodel.md)。

### 包含工具调用的推理 {#_reasoning_with_tool_calls}

当启用扩展思考且模型决定调用工具时，来自该响应的已签名推理部分将自动保留，并在后续请求中与工具结果一起重放。
Amazon Bedrock 要求这些推理块必须存在于重放中——省略它们将导致 API 错误。
助手消息按部分顺序重放，因此已签名的推理会保持在它所导致引发的工具调用之前。

无需特殊配置。
无论您使用自动托管的工具循环（带有 `ToolCallingAdvisor` 的 `ChatClient`）还是通过 `ToolCallingManager` 手动驱动循环，在同步和流式模式下，Spring AI 都会透明地处理重放。
任何包含 Bedrock 推理部分的 `AssistantMessage` 都可以正确重放，包括从保留消息部分的聊天记忆中恢复的消息。
另一个提供商生成的推理不会被重放，因为 Bedrock 会拒绝它无法验证的推理。
无签名的推理仅在其 `provider` 特性表明由 Bedrock 生成时才会重放，因此如果存储或重建对话历史记录时没有保留部分特性，它将会丢失。

## 结构化输出 {#structured-output}

AWS Bedrock 通过 JSON Schema 支持原生结构化输出，确保模型生成的响应严格符合您指定的结构。
该功能适用于[受支持的模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)，包括 Anthropic Claude 和 Amazon Nova。

### 结合原生结构化输出使用 ChatClient {#_using_chatclient_with_native_structured_output}

使用结构化输出最简单的方法是使用 `ChatClient` 高级 API 和 `ENABLE_NATIVE_STRUCTURED_OUTPUT` advisor：

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .options(ToolCallingChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0"))
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

此方法会自动：

- 从您的 Java 类生成 JSON schema
- 通过 AWS Bedrock `OutputConfig` API 在 `BedrockChatOptions` 上设置 `outputSchema`
- 将 JSON 响应解析为指定的类型

### 直接使用 outputSchema {#_using_outputschema_directly}

为了获得更多控制权，您可以直接在 `BedrockChatOptions` 上设置 JSON schema：

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "actor": { "type": "string" },
                "movies": {
                    "type": "array",
                    "items": { "type": "string" }
                }
            },
            "required": ["actor", "movies"],
            "additionalProperties": false
        }
        """;

ChatResponse response = chatModel.call(
    new Prompt("Generate the filmography for a random actor.",
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .outputSchema(jsonSchema)
            .build()));

String content = response.getResult().getOutput().getText();
```

::: info
AWS Bedrock 结构化输出在构建 `OutputConfig` 时，在内部使用固定的 schema 名称 `response_schema`。
Schema JSON 直接传递给 AWS SDK 的 `JsonSchemaDefinition`。
:::

有关详细信息，请参阅[结构化输出](../../../structured-output/index.md)文档。

## 多模态 {#_multimodal}

多模态是指模型同时理解和处理来自各种来源的信息的能力，包括文本、图像、视频、pdf、doc、html、md 以及更多数据格式。

Bedrock Converse API 支持多模态输入，包括文本和图像输入，并且可以基于组合输入生成文本响应。

您需要一个支持多模态输入的模型，例如 Anthropic Claude 或 Amazon Nova 模型。

### 图像 {#_images}

对于支持视觉多模态的[模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)（例如 Amazon Nova、Anthropic Claude、Llama 3.2），Bedrock Converse API 允许您在载荷中包含多个图像。
这些模型可以分析传入的图像并回答问题、对图像进行分类，以及根据提供的指令汇总图像。

目前，Bedrock Converse 支持 `image/jpeg`、`image/png`、`image/gif` 和 `image/webp` MIME 类型的 `base64` 编码图像。

Spring AI 的 `Message` 接口通过引入 `Media` 类型来支持多模态 AI 模型。
它包含有关消息中媒体附件的数据和信息，使用 Spring 的 `org.springframework.util.MimeType` 和一个用于原始媒体数据的 `java.lang.Object`。

`UserMessage` 的各部分按其顺序发送，每个内容块一个。
使用 `text(…)` 和 `media(…)` 构建的消息会先发送文本，然后再发送媒体。
若要将媒体放置在文本之前或文本之间（Amazon Nova 建议将媒体放置在指令之前），请基于各个部分构建消息：

```java
var userMessage = UserMessage.builder()
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .part(TextPart.of("Explain what do you see on this picture?"))
    .build();
```

空白文本部分不会被发送，因为 Converse API 拒绝空文本块。

以下是一个简单的代码示例，演示了用户文本与图像的组合。

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see on this picture?")
        .media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png")))
    .call()
    .content();

logger.info(response);
```

:::

它将 `test.png` 图像作为输入：

![Multimodal Test Image](/spring-ai/multimodal.test.png)

连同文本消息 "Explain what do you see on this picture?"，并生成类似于以下的响应：

```text
The image shows a close-up view of a wire fruit basket containing several pieces of fruit.
...
```

### 视频 {#_video}

[Amazon Nova 模型](https://docs.aws.amazon.com/nova/latest/userguide/modalities-video.html)允许您在载荷中包含单个视频，该视频可以以 base64 格式提供，也可以通过 Amazon S3 URI 提供。

目前，Bedrock Nova 支持 `video/x-matroska`、`video/quicktime`、`video/mp4`、`video/webm`、`video/x-flv`、`video/mpeg`、`video/x-ms-wmv` 和 `video/3gpp` MIME 类型的视频。

Spring AI 的 `Message` 接口通过引入 `Media` 类型来支持多模态 AI 模型。
它包含有关消息中媒体附件的数据和信息，使用 Spring 的 `org.springframework.util.MimeType` 和一个用于原始媒体数据的 `java.lang.Object`。

以下是一个简单的代码示例，演示了用户文本与视频的组合。

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see in this video?"))
    .part(MediaPart.of(new Media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see in this video?")
        .media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4")))
    .call()
    .content();

logger.info(response);
```

:::

它将 `test.video.mp4` 图像作为输入：

![Multimodal Test Video](/spring-ai/test.video.jpeg)

连同文本消息 "Explain what do you see in this video?"，并生成类似于以下的响应：

```text
The video shows a group of baby chickens, also known as chicks, huddled together on a surface
...
```

### 文档 {#_documents}

对于某些模型，Bedrock 允许您通过 Converse API 文档支持在载荷中包含文档，这些文档可以以字节形式提供。
文档支持有两种不同的变体，如下所述：

- ***文本类文档类型***（txt、csv、html、md 等），重点在于文本理解。这些用例包括基于文档的文本元素进行回答。
- ***媒体类文档类型***（pdf、docx、xlsx），重点在于基于视觉的理解来回答问题。这些用例包括基于图表、图形等进行回答。

目前 Anthropic [PDF 支持（Beta）](https://docs.anthropic.com/en/docs/build-with-claude/pdf-support)和 Amazon Bedrock Nova 模型支持文档多模态。

以下是一个简单的代码示例，演示了用户文本与媒体文档的组合。

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("You are a very professional document summarization specialist. Please summarize the given document."))
    .part(MediaPart.of(new Media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text(
            "You are a very professional document summarization specialist. Please summarize the given document.")
        .media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf")))
    .call()
    .content();

logger.info(response);
```

:::

它将 `spring-ai-reference-overview.pdf` 文档作为输入：

![Multimodal Test PNG](/spring-ai/test.pdf.png)

连同文本消息 "You are a very professional document summarization specialist. Please summarize the given document."，并生成类似于以下的响应：

```text
**Introduction:**
- Spring AI is designed to simplify the development of applications with artificial intelligence (AI) capabilities, aiming to avoid unnecessary complexity.
...
```

### 安全注意事项 {#_security_considerations}

当 `Media` 内容作为指向 `http`/`https` 资源的 `String` 或 `java.net.URL` 提供时，`BedrockProxyChatModel` 会在将字节转发到 Amazon Bedrock 之前在服务器端获取这些字节。
获取由不受信任的调用方提供的 URL（例如聊天用户粘贴的 URL）是一种典型的服务器端请求伪造 (SSRF) 风险：如果没有防护措施，应用程序服务器可能会被迫访问从未打算公开的内部服务。

默认情况下，`BedrockProxyChatModel` 通过 `MediaFetcher` 进行获取，该获取器会阻止对非全局可访问地址的请求，包括环回（loopback）、链路本地（link-local）和私有使用范围，以及较不常见的范围，例如 IPv6 唯一本地地址（Unique Local Addresses）和 IPv4 运营商级 NAT 空间。

::: warning
此阻止列表是纵深防御措施，不能替代将抓取限制为已知良好主机的做法。
阻止列表只能拒绝它已知存在的地址范围，因此无法保证涵盖当前或未来的每个非公共地址范围。
如果您的应用程序接受来自不受信任用户的媒体 URL，请使用显式的主机允许列表配置 `MediaFetcher`，而不是仅仅依赖阻止列表。
:::

```java
MediaFetcher mediaFetcher = new MediaFetcher(Set.of("*.trusted-cdn.com", "images.example.com"));

BedrockProxyChatModel chatModel = BedrockProxyChatModel.builder()
    .bedrockRuntimeClient(runtimeClient)
    .bedrockRuntimeAsyncClient(asyncClient)
    .mediaFetcher(mediaFetcher)
    .build();
```

只有允许列表中的主机（精确匹配或 `*.suffix` 通配符）才会被获取；在发出任何网络请求之前，所有其他主机都将被拒绝，无论阻止列表在其他情况下是否允许。

## 控制器示例 {#_sample_controller}

创建一个新的 Spring Boot 项目并将 `spring-ai-starter-model-bedrock-converse` 添加到依赖项中。

在 `src/main/resources` 下添加一个 `application.properties` 文件：

```properties
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.timeout=10m
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}
# session token is only required for temporary credentials
spring.ai.bedrock.aws.session-token=${AWS_SESSION_TOKEN}

spring.ai.bedrock.converse.chat.temperature=0.8
spring.ai.bedrock.converse.chat.top-k=15
```

以下是一个使用聊天模型的控制器示例：

```java
@RestController
public class ChatController {

    private final ChatClient chatClient;

    @Autowired
    public ChatController(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatClient.prompt(message).call().content());
    }

    @GetMapping("/ai/generateStream")
    public Flux<String> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```