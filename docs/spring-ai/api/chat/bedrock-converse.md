# Bedrock Converse API

[Amazon Bedrock Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html) 为对话式 AI 模型提供了统一的接口，并具备增强功能，包括函数/工具调用、多模态输入以及流式响应。

Bedrock Converse API 具有以下高级特性：

- 工具/函数调用：支持对话过程中的函数定义和工具使用
- 多模态输入：能够在对话中同时处理文本和图像输入
- 流式传输支持：模型响应的实时流式传输
- 系统消息：支持系统级指令和上下文设置

::: tip
Bedrock Converse API 跨多个模型提供商提供了统一接口，同时处理 AWS 特有的身份验证和基础架构相关事务。
目前，Converse API [支持的模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)包括：
`Amazon Titan`、`Amazon Nova`、`AI21 Labs`、`Anthropic Claude`、`Cohere Command`、`Meta Llama`、`Mistral AI`。
:::

::: info
根据 Bedrock 的建议，Spring AI 正在将 Spring AI 中的所有聊天对话实现过渡为使用 Amazon Bedrock 的 Converse API。
虽然现有的 [InvokeModel API](../bedrock-chat.md) 支持对话应用程序，但我们强烈建议对所有聊天对话模型采用 Converse API。

Converse API 不支持嵌入（embedding）操作，因此这些操作仍将保留在当前 API 中，现有 `InvokeModel API` 中的嵌入模型功能也将继续维护。
:::

## 前提条件 {#_prerequisites}

有关设置 API 访问权限的信息，请参阅 [Amazon Bedrock 快速入门指南](https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html)。

- 获取 AWS 凭据：如果您尚未配置 AWS 账户和 AWS CLI，本视频指南可帮助您进行配置：[4 分钟内完成 AWS CLI & SDK 设置！](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。您应当能够获取您的访问密钥和安全密钥。
- 启用要使用的模型：转到 [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)，并从左侧的 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess)（模型访问）菜单配置对您将要使用的模型的访问权限。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置、Starter 模块的构件名称发生重大变更。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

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
有关将 Spring AI BOM 添加到构建文件的方法，请参阅[依赖项管理](../../getting-started.md#dependency-management)部分。
:::

### 聊天属性 {#_chat_properties}

前缀 `spring.ai.bedrock.aws` 是用于配置与 AWS Bedrock 连接的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 要使用的 AWS 区域 | us-east-1 |
| spring.ai.bedrock.aws.timeout | 整个 API 调用的 AWS 最大持续时间 | 5m |
| spring.ai.bedrock.aws.connection-timeout | 建立连接时的最大等待时间 | 5s |
| spring.ai.bedrock.aws.connection-acquisition-timeout | 从连接池获取新连接的最大等待时间 | 30s |
| spring.ai.bedrock.aws.async-read-timeout | 读取异步响应所花费的最大持续时间 | 30s |
| spring.ai.bedrock.aws.access-key | AWS 访问密钥 | - |
| spring.ai.bedrock.aws.secret-key | AWS 秘密密钥 | - |
| spring.ai.bedrock.aws.session-token | 用于临时凭据的 AWS 会话令牌 | - |
| spring.ai.bedrock.aws.profile.name | AWS 配置文件名称。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 凭据文件路径。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 配置文件路径。 | - |

::: info
聊天自动配置的启用和禁用现在通过带有前缀 `spring.ai.model.chat` 的顶层属性进行配置。

若要启用：`spring.ai.model.chat=bedrock-converse`（默认已启用）

若要禁用：`spring.ai.model.chat=none`（或任何不匹配 `bedrock-converse` 的值）

进行此项更改是为了支持配置多个模型。
:::

前缀 `spring.ai.bedrock.converse.chat` 是用于配置 Converse API 聊天模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.bedrock.converse.chat.enabled (已移除且不再有效) | 启用 Bedrock Converse 聊天模型。 | true |
| spring.ai.model.chat | 启用 Bedrock Converse 聊天模型。 | bedrock-converse |
| spring.ai.bedrock.converse.chat.model | 要使用的模型 ID。您可以查阅[支持的模型和模型功能](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html) | 无。请在 AWS Bedrock 控制台中选择您的 [modelId](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/models)。 |
| spring.ai.bedrock.converse.chat.temperature | 控制输出的随机性。取值范围为 [0.0,1.0] | 0.8 |
| spring.ai.bedrock.converse.chat.top-p | 采样时要考虑的 token 最大累积概率。 | AWS Bedrock 默认值 |
| spring.ai.bedrock.converse.chat.top-k | 生成下一个 token 的候选 token 数量。 | AWS Bedrock 默认值 |
| spring.ai.bedrock.converse.chat.max-tokens | 生成响应中的最大 token 数量。 | 500 |

## 运行时选项 {#chat-options}

使用可移植的 `ChatOptions` 或 `BedrockChatOptions` 构建器来创建模型配置，例如 temperature、maxToken、topP 等。

在启动时，可以使用 `BedrockConverseProxyChatModel(api, options)` 构造函数或 `spring.ai.bedrock.converse.chat.*` 属性来配置默认选项。

在运行时，可以通过在 `Prompt` 调用中添加特定于请求的新选项来重写默认选项：

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .temperature(0.6)
        .maxTokens(300)
        .toolCallbacks(List.of(FunctionToolCallback.builder("getCurrentWeather", new WeatherService())
            .description("Get the weather in location. Return temperature in 36°F or 36°C format. Use multi-turn if needed.")
            .inputType(WeatherService.Request.class)
            .build()))
        .build();

String response = ChatClient.create(this.chatModel)
    .prompt("What is current weather in Amsterdam?")
    .options(options)
    .call()
    .content();
```

## 提示词缓存 (Prompt Caching) {#_prompt_caching}

AWS Bedrock 的[提示词缓存功能](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html)允许您缓存常用提示词，以降低成本并缩短重复交互的响应时间。
当您缓存提示词时，后续相同的请求可以重用已缓存的内容，从而显著减少处理的输入 token 数量。

::: info
**支持的模型**

通过 AWS Bedrock 提供的 Claude 3.x、Claude 4.x 以及 Amazon Nova 模型均支持提示词缓存。

**Token 要求**

不同模型在缓存有效性方面具有不同的最小 token 阈值：
- Claude Sonnet 4 及大多数模型：1024+ token
- 具体模型要求可能有所不同 — 请查阅 AWS Bedrock 文档
:::

### 缓存策略 {#_cache_strategies}

Spring AI 通过 `BedrockCacheStrategy` 枚举提供策略性的缓存位置控制：

- `NONE`：完全禁用提示词缓存（默认）
- `SYSTEM_ONLY`：仅缓存系统消息内容
- `TOOLS_ONLY`：仅缓存工具定义（仅限 Claude 模型）
- `SYSTEM_AND_TOOLS`：同时缓存系统消息和工具定义（仅限 Claude 模型）
- `CONVERSATION_HISTORY`：在聊天记忆场景中缓存整个对话历史

这种策略性方法确保了最佳的缓存断点放置，同时严格控制在 AWS Bedrock 的 4 个断点限制之内。

::: info
**Amazon Nova 限制**

Amazon Nova 模型（Nova Micro、Lite、Pro、Premier）仅支持对 `system` 和 `messages` 内容进行缓存。
它们***不***支持对 `tools` 进行缓存。

如果尝试对 Nova 模型使用 `TOOLS_ONLY` 或 `SYSTEM_AND_TOOLS` 策略，AWS 将返回 `ValidationException`。
对于 Amazon Nova 模型，请使用 `SYSTEM_ONLY` 策略。
:::

### 启用提示词缓存 {#_enabling_prompt_caching}

通过在 `BedrockChatOptions` 上设置 `cacheOptions` 并选择一种 `strategy` 来启用提示词缓存。

#### 仅系统消息缓存 (System-Only Caching) {#_system_only_caching}

最常见的用例 — 跨多个请求缓存系统指令：

```java
// Cache system message content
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

#### 仅工具缓存 (Tools-Only Caching) {#_tools_only_caching}

缓存大型工具定义，同时保持系统提示词动态变化（仅限 Claude 模型）：

```java
// Cache tool definitions only
ChatResponse response = chatModel.call(
    new Prompt(
        "What's the weather in San Francisco?",
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                .build())
            .toolCallbacks(weatherToolCallbacks)  // Large tool definitions
            .maxTokens(500)
            .build()
    )
);
```

::: info
此策略仅在 Claude 模型上受支持。
Amazon Nova 模型将返回 `ValidationException`。
:::

#### 系统消息与工具缓存 (System and Tools Caching) {#_system_and_tools_caching}

同时缓存系统指令和工具定义以实现最大化重用（仅限 Claude 模型）：

```java
// Cache system message and tool definitions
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
仅在 Claude 模型上受支持。
:::

#### 对话历史缓存 (Conversation History Caching) {#_conversation_history_caching}

为多轮聊天机器人和助手缓存不断增长的对话历史：

::: info
自 2.1.0 起已弃用 `MessageChatMemoryAdvisor` 和 `ChatMemory` API，并将在 3.0.0 中移除，推荐使用[会话记忆](../session.md)；请参阅[迁移到会话记忆](../chat-memory.md#chat-memory-migration)。
:::

```java
// Cache conversation history with ChatClient and memory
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
        .maxTokens(500)
        .build())
    .call()
    .content();
```

#### 工具结果缓存 (Tool Result Caching) {#_tool_result_caching}

多轮工具调用会在每一轮追加一条助手的 `toolUse` 消息和一条用户的 `toolResult` 消息。
如果仅使用对话历史缓存，这些追加的工具结果会保留在用户消息缓存点之后，并在下一次请求时被再次处理。

启用 `cacheToolResults` 可在请求中的最后一条工具结果消息之后添加另一个缓存点：

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

该选项默认为 `false`，且仅在采用 `CONVERSATION_HISTORY` 策略时生效。
当存在多个工具调用轮次时，只有最后一条工具结果消息会获得额外的缓存点，从而允许之前的所有工具输出都成为已缓存前缀的一部分。
该额外断点计入 AWS Bedrock 每个请求的缓存检查点限制。

也可以通过 Spring Boot 属性配置相同的选项：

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

#### 多块系统消息缓存 (Multi-Block System Message Caching) {#_multi_block_system_message_caching}

当使用 Advisor（例如 RAG 上下文注入）时，您的系统提示词可能由多个 `SystemMessage` 实例组成：静态前缀（基础指令）和动态后缀（Advisor 注入的上下文，每个请求都会改变）。

默认情况下，当启用 `SYSTEM_ONLY` 或 `SYSTEM_AND_TOOLS` 缓存时，每个 `SystemMessage` 都会作为单独的 `SystemContentBlock` 发出，且缓存点会放置在**最后一个块之后**。
如果该内容的任何部分在请求之间发生更改，整个系统缓存都将失效 — 导致每次请求都要付出 1.25 倍的缓存写入成本，而不是便宜得多的缓存读取成本。

`multiBlockSystemCaching` 选项通过将缓存点放置在**倒数第二个**系统块之后（即静态前缀和动态后缀之间的边界处）解决了此问题，因此即使最后一个块自由更改，静态部分也始终保持缓存状态。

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

// Static system prompt (will be cached)
SystemMessage staticPrompt = new SystemMessage("You are an expert assistant...");
// Dynamic RAG context (injected by advisor, changes each request)
SystemMessage dynamicContext = new SystemMessage("Relevant context: " + ragResults);

Prompt prompt = new Prompt(List.of(staticPrompt, dynamicContext, new UserMessage("...")), chatOptions);
```

这会生成形式为 `[text(static), cachePoint, text(dynamic)]` 的 Bedrock `system` 数组，因此只有静态前缀参与缓存键的生成。

::: info
如果只存在单个 `SystemMessage`，缓存点将放置在该单个块之后（与默认行为相同）。
`multiBlockSystemCaching` 选项仅在存在两个或更多系统消息时才会更改放置位置。
:::

::: warning
消息顺序至关重要。缓存点始终放置在倒数第二个系统块之后，因此在消息列表中静态内容必须先于动态内容。如果您将基础指令注册为第一个 `SystemMessage`，并让 Advisor 随后追加动态上下文，则自然满足该顺序要求。
:::

#### 使用 ChatClient 流畅 API {#_using_chatclient_fluent_api}

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .system("You are an expert document analyst...")
    .user("Analyze this large document: " + document)
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
            .build())
        .build())
    .call()
    .content();
```

### 使用示例 {#_usage_example}

下面是一个演示带有成本跟踪的提示词缓存的完整示例：

```java
// Create system content that will be reused multiple times
String largeSystemPrompt = "You are an expert software architect specializing in distributed systems...";
// (Ensure this is 1024+ tokens for cache effectiveness)

// First request - creates cache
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

// Access cache-related token usage from metadata
Integer cacheWrite1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite1);
System.out.println("Cache read tokens: " + cacheRead1);

// Second request with same system prompt - reads from cache
ChatResponse secondResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),  // Same prompt - cache hit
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

System.out.println("Cache creation tokens: " + cacheWrite2); // Should be 0
System.out.println("Cache read tokens: " + cacheRead2);      // Should be > 0
```

### Token 用量跟踪 {#_token_usage_tracking}

AWS Bedrock 通过响应提供特定于缓存的指标。
可以通过两种方法访问缓存指标：

#### 原生用量对象（推荐用于可观测性） {#_native_usage_object_recommended_for_observability}

对于可观测性处理程序和指标收集，可通过原生 `TokenUsage` 对象访问缓存指标：

```java
import software.amazon.awssdk.services.bedrockruntime.model.TokenUsage;

ChatResponse response = chatModel.call(/* ... */);

// Access cache metrics from native TokenUsage object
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

为了保持向后兼容性，也可以通过元数据 Map 获取缓存指标：

```java
ChatResponse response = chatModel.call(/* ... */);

// Access cache metrics from metadata Map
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

当您首次发送带缓存的提示词时：
- `cacheWriteInputTokens` 将大于 0
- `cacheReadInputTokens` 将为 0

当您再次发送相同的缓存提示词时（在 5 分钟 TTL 内）：
- `cacheWriteInputTokens` 将为 0
- `cacheReadInputTokens` 将大于 0

### 实际应用场景 {#_real_world_use_cases}

#### 法律文档分析 {#_legal_document_analysis}

通过在多个问题之间缓存文档内容，高效分析大型法律合同或合规文档：

```java
// Load a legal contract (PDF or text)
String legalContract = loadDocument("merger-agreement.pdf"); // ~3000 tokens

// System prompt with legal expertise
String legalSystemPrompt = "You are an expert legal analyst specializing in corporate law. " +
    "Analyze the following contract and provide precise answers about terms, obligations, and risks: " +
    legalContract;

// First analysis - creates cache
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

// Subsequent questions reuse cached document - 90% cost savings
ChatResponse obligationAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt), // Same content - cache hit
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

使用一致的审查标准处理多个代码文件，同时缓存审查准则：

```java
// Define comprehensive code review guidelines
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
                new SystemMessage(reviewGuidelines), // Cached across all reviews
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

// Guidelines cached after first request, subsequent reviews are faster and cheaper
```

#### 带知识库的客户支持 {#_customer_support_with_knowledge_base}

创建一个客户支持系统，缓存您的产品知识库以提供一致且准确的答复：

```java
// Load comprehensive product knowledge
String knowledgeBase = """
    PRODUCT DOCUMENTATION:
    - API endpoints and authentication methods
    - Common troubleshooting procedures
    - Billing and subscription details
    - Integration guides and examples
    - Known issues and workarounds
    """ + loadProductDocs(); // ~2500 tokens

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

// Knowledge base is cached across all customer queries
// Multiple support agents can benefit from the same cached content
```

#### 多租户 SaaS 应用程序 {#_multi_tenant_saas_application}

在跨不同租户缓存共享工具定义的同时，为每个租户自定义系统提示词：

```java
// Shared tool definitions (cached once, used across all tenants)
List<FunctionToolCallback> sharedTools = createLargeToolRegistry(); // ~2000 tokens

// Tenant-specific configuration
@Service
public class MultiTenantAIService {

    public String processRequest(String tenantId, String userQuery) {
        // Load tenant-specific system prompt (changes per tenant)
        String tenantPrompt = loadTenantSystemPrompt(tenantId);

        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage(tenantPrompt), // Tenant-specific, not cached
                    new UserMessage(userQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                        .build())
                    .toolCallbacks(sharedTools) // Shared tools - cached
                    .maxTokens(500)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// Tools cached once, each tenant gets customized system prompt
```

### 最佳实践 {#_best_practices}

1. ***选择合适的策略***：

   - 将 `SYSTEM_ONLY` 用于可重用的系统提示词和指令（适用于所有模型）
   - 当您拥有庞大稳定的工具但系统提示词是动态的时，使用 `TOOLS_ONLY`（仅限 Claude）
   - 当系统和工具都很庞大且稳定时，使用 `SYSTEM_AND_TOOLS`（仅限 Claude）
   - 针对多轮对话，结合 ChatClient 记忆使用 `CONVERSATION_HISTORY`
   - 使用 `NONE` 显式禁用缓存

2. ***满足 Token 要求***：专注于缓存满足最小 token 数量要求的内容（大多数模型为 1024+ token）。
3. ***重用完全相同的内容***：提示词内容完全匹配时，缓存效果最好。
   即使是微小的更改也会需要创建新的缓存条目。
4. ***监控 Token 用量***：使用元数据指标跟踪缓存有效性：

   ```text
   Integer cacheWrite = (Integer) response.getMetadata().getMetadata().get("cacheWriteInputTokens");
   Integer cacheRead = (Integer) response.getMetadata().getMetadata().get("cacheReadInputTokens");
   if (cacheRead != null && cacheRead > 0) {
       System.out.println("Cache hit: " + cacheRead + " tokens saved");
   }
   ```

5. ***策略性缓存放置***：该实现会根据您选择的策略自动将缓存断点放置在最佳位置，确保符合 AWS Bedrock 的 4 个断点限制。
6. ***缓存生命周期***：AWS Bedrock 缓存默认具有 5 分钟的 TTL（生存时间），但也支持 1 小时的 TTL 持续时长。
   每次缓存访问都会重置计时器。
   可以在 `BedrockCacheOptions` 上使用 `BedrockCacheTtl` 或通过 `spring.ai.bedrock.converse.chat.cache-options.ttl` 属性进行配置。
7. ***模型兼容性***：注意特定于模型的限制：

   - ***Claude 模型***：支持所有缓存策略
   - ***Amazon Nova 模型***：仅支持 `SYSTEM_ONLY` 和 `CONVERSATION_HISTORY`（不支持工具缓存）

8. ***工具稳定性***：当使用 `TOOLS_ONLY`、`SYSTEM_AND_TOOLS` 或 `CONVERSATION_HISTORY` 策略时，请确保工具保持稳定。
   由于级联失效机制，更改工具定义将导致下游所有缓存断点失效。

### 缓存失效与级联行为 {#_cache_invalidation_and_cascade_behavior}

AWS Bedrock 采用带有级联失效的层次化缓存模型：

***缓存层次结构***：`Tools → System → Messages`

每个级别的更改都会使该级别及所有后续级别失效：

| 发生更改项 | 工具缓存 | 系统缓存 | 消息缓存 |
| --- | --- | --- | --- |
| 工具 | ❌ 无效 | ❌ 无效 | ❌ 无效 |
| 系统 | ✅ 有效 | ❌ 无效 | ❌ 无效 |
| 消息 | ✅ 有效 | ✅ 有效 | ❌ 无效 |

***`SYSTEM_AND_TOOLS` 策略示例***：

```java
// Request 1: Cache both tools and system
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
// Result: Both caches created

// Request 2: Change only system prompt (tools same)
ChatResponse r2 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools) // SAME tools
            .build()
    )
);
// Result: Tools cache HIT (reused), system cache MISS (recreated)

// Request 3: Change tools (system same as Request 2)
ChatResponse r3 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(newTools) // DIFFERENT tools
            .build()
    )
);
// Result: BOTH caches MISS (tools change invalidates everything downstream)
```

### 实现细节 {#_implementation_details}

Spring AI 中的提示词缓存实现遵循以下核心设计原则：

1. ***策略性缓存放置***：根据所选策略自动将缓存断点放置在最佳位置，确保符合 AWS Bedrock 的 4 个断点限制。
2. ***提供商可移植性***：通过 `BedrockChatOptions` 而非单个消息进行缓存配置，在不同 AI 提供商之间切换时保持兼容性。
3. ***线程安全***：缓存断点跟踪采用线程安全机制实现，以正确处理并发请求。
4. ***UNION 类型模式***：AWS SDK 使用 UNION 类型，其中缓存点作为单独的块添加，而不是作为属性添加。
   这与直接 API 的方式不同，但确保了类型安全和 API 合规性。
5. ***增量缓存***：`CONVERSATION_HISTORY` 策略将缓存断点放置在最后一条用户消息上，从而实现增量缓存，使每个对话轮次都基于先前缓存的前缀构建。

### 成本考量 {#_cost_considerations}

AWS Bedrock 提示词缓存定价（近似值，因模型而异）：

- ***缓存写入***：比基础输入 token 贵约 25%
- ***缓存读取***：便宜约 90%（仅为基础输入 token 价格的 10%）
- ***收支平衡点***：仅需 1 次缓存读取，即可开始节省费用

***成本计算示例***：

```java
// System prompt: 2000 tokens
// User question: 50 tokens

// Without caching (5 requests):
// Cost: 5 × (2000 + 50) = 10,250 tokens at base rate

// With caching (5 requests):
// Request 1: 2000 tokens × 1.25 (cache write) + 50 = 2,550 tokens
// Requests 2-5: 4 × (2000 × 0.10 (cache read) + 50) = 4 × 250 = 1,000 tokens
// Total: 2,550 + 1,000 = 3,550 tokens equivalent

// Savings: (10,250 - 3,550) / 10,250 = 65% cost reduction
```

## 推理 (Reasoning) {#_reasoning}

当启用扩展思考（extended thinking）时，响应是一个单一的 `Generation`，其消息在每个 Converse 内容块中包含一个 `MessagePart`，顺序与 Bedrock 返回的顺序一致：通常是一个 `ReasoningPart`，然后是 `TextPart` 以及任何 `ToolCallPart`。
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
        // Redacted reasoning has no text, only the opaque payload to replay
        System.out.println("Reasoning: " + reasoning.text());
    }
}
System.out.println("Answer: " + message.getText());
```

| 部件 | 有效负载 | 描述 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("bedrock", "signature", …)` | `text()` 中的已签名推理。有效负载即为签名，重放时必须保持不变。 |
| ***`ReasoningPart` (已隐匿)*** | `OpaquePayload("bedrock", "redacted_content", …)` | Bedrock 隐匿的推理，由 `ConverseApiUtils.PAYLOAD_REDACTED_CONTENT` 有效负载类型标识。`text()` 为 `null`，有效负载数据为 Base64 编码的已隐匿内容。 |
| ***`ReasoningPart` (未签名)*** | *(无)* | 未带签名返回的推理，例如由 OpenAI gpt-oss 模型返回的。它会在不带签名的情况下重放到 Bedrock。 |
| ***`TextPart`*** | *(无)* | 回答文本，也可通过 `getText()` 聚合获取。 |
| ***`ToolCallPart`*** | *(无)* | 工具调用，也可通过 `getToolCalls()` 获取。 |

提供商和有效负载类型作为 `ConverseApiUtils` 的 `BEDROCK_PROVIDER`、`PAYLOAD_SIGNATURE` 和 `PAYLOAD_REDACTED_CONTENT` 常量提供。
Bedrock 返回的每个推理部件还带有设置为 `bedrock` 的 `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`），这也是无有效负载的未签名推理如何被识别为 Bedrock 自身产生的方式。
其他内容块类型（如引用）尚未映射到部件。

流式传输模式下完全支持推理。
每个增量块（delta chunk）携带一个打上了所属内容块索引印记的部件（参见 `StreamingParts`）：推理增量作为部分 `ReasoningPart` 到达，文本增量作为部分 `TextPart` 到达。
一旦块完成，签名将作为带有空文本和有效负载的部分 `ReasoningPart` 到达，而隐匿的推理则作为单个完整的 `ReasoningPart` 到达。
当工具使用的块开始时会宣告工具使用，随后其每个输入增量作为非工具调用的部分 `ToolCallPart` 紧随其后到达（请参阅[流式工具调用实参](../tools.md#streaming-tool-call-arguments)）。
响应的最终数据块携带完整的工具调用，以及其内容块从未完成的任何推理。
`MessageAggregator`（由 `ChatClient` 和 Advisor 使用）会根据这些数据块重建有序部件，因此聚合后的消息与非流式响应具有相同的结构。

## 工具调用 {#_tool_calling}

`BedrockProxyChatModel` 支持工具调用。模型可以请求执行工具，但本身不运行工具 — 由 Spring AI 处理执行。

对于大多数应用程序，请结合自动注册的 `ToolCallingAdvisor` 使用 `ChatClient` — 请参阅[工具调用](../tools.md)。对于需要自行驱动循环的低级控制（例如将工具调用与提示词缓存相结合时），请参阅 [ChatModel 工具调用](../tools/chatmodel-tool-calling.md)。

### 带工具调用的推理 {#_reasoning_with_tool_calls}

当启用扩展思考且模型决定调用工具时，来自该响应的已签名推理部件会自动保留，并在后续请求中与工具结果一起重放。
Amazon Bedrock 要求在重放中包含这些推理块 — 省略它们会导致 API 错误。
助手消息按部件顺序重放，因此已签名推理会保持在其所引发的工具调用之前。

无需特殊配置。
无论您使用的是自动管理的工具循环（带有 `ToolCallingAdvisor` 的 `ChatClient`），还是通过 `ToolCallingManager` 手动驱动循环，在同步和流式模式下，Spring AI 都会以透明方式处理重放。
任何包含 Bedrock 推理部件的 `AssistantMessage` 都能正确重放，包括从保留消息部件的聊天记忆中恢复的消息。
不会重放由其他提供商生成的推理，因为 Bedrock 会拒绝它无法验证的推理。
仅当未签名推理的 `provider` 属性表明是由 Bedrock 生成时才会重放，因此如果在存储或重建对话历史时未保留部件属性，该未签名推理将会丢失。

## 结构化输出 {#structured-output}

AWS Bedrock 通过 JSON Schema 原生支持结构化输出，确保模型生成的响应严格符合您指定的结构。
此功能适用于包括 Anthropic Claude 和 Amazon Nova 在内的[受支持模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)。

### 结合原生结构化输出使用 ChatClient {#_using_chatclient_with_native_structured_output}

使用结构化输出最简单的方法是使用 `ChatClient` 高级 API 和 `ENABLE_NATIVE_STRUCTURED_OUTPUT` advisor：

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .options(ToolCallingChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .build())
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

该方法会自动：

- 从您的 Java 类生成 JSON schema
- 通过 AWS Bedrock `OutputConfig` API 在 `BedrockChatOptions` 上设置 `outputSchema`
- 将 JSON 响应解析为指定的类型

### 直接使用 outputSchema {#_using_outputschema_directly}

为了实现更多控制，您可以直接在 `BedrockChatOptions` 上设置 JSON schema：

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
AWS Bedrock 结构化输出在内部构建 `OutputConfig` 时使用固定的模式名称 `response_schema`。
该模式 JSON 会直接传递给 AWS SDK 的 `JsonSchemaDefinition`。
:::

有关更多信息，请参阅[结构化输出](../structured-output.md)文档。

## 多模态 {#_multimodal}

多模态是指模型同时理解和处理来自各种来源的信息的能力，包括文本、图像、视频、pdf、doc、html、md 以及更多数据格式。

Bedrock Converse API 支持多模态输入，包括文本和图像输入，并能根据组合输入生成文本响应。

您需要一个支持多模态输入的模型，例如 Anthropic Claude 或 Amazon Nova 模型。

### 图像 {#_images}

对于支持视觉多模态的[模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)（如 Amazon Nova、Anthropic Claude、Llama 3.2），Bedrock Converse API 允许您在有效负载中包含多个图像。这些模型可以分析传入的图像并回答问题、对图像进行分类，以及根据提供的指令总结图像。

目前，Bedrock Converse 支持 `image/jpeg`、`image/png`、`image/gif` 和 `image/webp` MIME 类型的 `base64` 编码图像。

Spring AI 的 `Message` 接口通过引入 `Media` 类型来支持多模态 AI 模型。
它包含有关消息中媒体附件的数据和信息，使用 Spring 的 `org.springframework.util.MimeType` 以及用于原始媒体数据的 `java.lang.Object`。

`UserMessage` 的部件按其顺序发送，每个部件对应一个内容块。
使用 `text(…)` 和 `media(…)` 构建的消息会先发送文本再发送媒体。
若要将媒体放置在文本之前或文本之间（Amazon Nova 建议将媒体置于指令之前），请基于部件构建消息：

```java
var userMessage = UserMessage.builder()
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .part(TextPart.of("Explain what do you see on this picture?"))
    .build();
```

空白文本部件不会被发送，因为 Converse API 拒绝空文本块。

以下是一个简单的代码示例，演示了用户文本与图像的结合：

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see on this picture?")
        .media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png")))
    .call()
    .content();

logger.info(response);
```

它接收 `test.png` 图像作为输入：

![多模态测试图像](/spring-ai/multimodal.test.png)

连同文本消息 "Explain what do you see on this picture?"，并生成类似如下的响应：

```text
The image shows a close-up view of a wire fruit basket containing several pieces of fruit.
...
```

### 视频 {#_video}

[Amazon Nova 模型](https://docs.aws.amazon.com/nova/latest/userguide/modalities-video.html)允许您在有效负载中包含单个视频，可以采用 base64 格式或通过 Amazon S3 URI 提供。

目前，Bedrock Nova 支持 `video/x-matroska`、`video/quicktime`、`video/mp4`、`video/webm`、`video/x-flv`、`video/mpeg`、`video/x-ms-wmv` 和 `video/3gpp` MIME 类型的视频。

Spring AI 的 `Message` 接口通过引入 `Media` 类型来支持多模态 AI 模型。
它包含有关消息中媒体附件的数据和信息，使用 Spring 的 `org.springframework.util.MimeType` 以及用于原始媒体数据的 `java.lang.Object`。

以下是一个简单的代码示例，演示了用户文本与视频的结合：

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see in this video?")
        .media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4")))
    .call()
    .content();

logger.info(response);
```

它接收 `test.video.mp4` 图像作为输入：

![多模态测试视频](/spring-ai/test.video.jpeg)

连同文本消息 "Explain what do you see in this video?"，并生成类似如下的响应：

```text
The video shows a group of baby chickens, also known as chicks, huddled together on a surface
...
```

### 文档 {#_documents}

对于某些模型，Bedrock 允许您通过 Converse API 文档支持在有效负载中包含文档，这些文档可以以字节形式提供。
文档支持有两种不同形式，如下所述：

- ***文本文档类型***（txt、csv、html、md 等），重点在于文本理解。这些用例包括根据文档的文本元素进行回答。
- ***媒体文档类型***（pdf、docx、xlsx），重点在于基于视觉的理解来回答问题。这些用例包括根据图表、图形等回答问题。

目前 Anthropic [PDF 支持 (Beta)](https://docs.anthropic.com/en/docs/build-with-claude/pdf-support) 和 Amazon Bedrock Nova 模型支持文档多模态。

以下是一个简单的代码示例，演示了用户文本与媒体文档的结合：

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text(
            "You are a very professional document summarization specialist. Please summarize the given document.")
        .media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf")))
    .call()
    .content();

logger.info(response);
```

它接收 `spring-ai-reference-overview.pdf` 文档作为输入：

![多模态测试 PNG](/spring-ai/test.pdf.png)

连同文本消息 "You are a very professional document summarization specialist. Please summarize the given document."，并生成类似如下的响应：

```text
**Introduction:**
- Spring AI is designed to simplify the development of applications with artificial intelligence (AI) capabilities, aiming to avoid unnecessary complexity.
...
```

### 安全注意事项 {#_security_considerations}

当 `Media` 内容作为指向 `http`/`https` 资源的 `String` 或 `java.net.URL` 提供时，`BedrockProxyChatModel` 会在服务器端获取字节，然后再转发给 Amazon Bedrock。
获取由不受信任的调用方提供的 URL（例如聊天用户粘贴的 URL）是典型的服务器端请求伪造 (SSRF) 风险：如果不进行保护，可能会迫使应用程序服务器访问从未打算公开的内部服务。

默认情况下，`BedrockProxyChatModel` 通过 `MediaFetcher` 进行获取，该获取器会阻止对非全局可访问地址的请求，包括环回（loopback）、链路本地（link-local）和专用范围，以及不太常见的地址（如 IPv6 唯一本地地址和 IPv4 运营商级 NAT 空间）。

::: warning
此阻止列表属于纵深防御措施，不能替代将获取限制为已知良好的主机。
阻止列表只能拒绝其已知的地址范围，因此无法保证覆盖每个当前或将来的非公共地址范围。
如果您的应用程序接受来自不受信任用户的媒体 URL，请为 `MediaFetcher` 配置显式主机允许列表，而不是仅仅依赖阻止列表。
:::

```java
MediaFetcher mediaFetcher = new MediaFetcher(Set.of("*.trusted-cdn.com", "images.example.com"));

BedrockProxyChatModel chatModel = BedrockProxyChatModel.builder()
    .bedrockRuntimeClient(runtimeClient)
    .bedrockRuntimeAsyncClient(asyncClient)
    .mediaFetcher(mediaFetcher)
    .build();
```

仅获取允许列表中的主机（完全匹配或 `*.suffix` 通配符）；所有其他主机在发出任何网络请求之前都将被拒绝，无论阻止列表原本允许什么。

## 控制器示例 {#_sample_controller}

创建一个新的 Spring Boot 项目并将 `spring-ai-starter-model-bedrock-converse` 添加到您的依赖项中。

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

以下是使用聊天模型的控制器示例：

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
    public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```