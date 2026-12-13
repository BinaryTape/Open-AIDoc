# Perplexity 聊天

[Perplexity AI](https://perplexity.ai/) 提供了一项独特的 AI 服务，将其语言模型与实时搜索功能相结合。它提供了多种模型，并支持对话式 AI 的流式响应。

Spring AI 通过复用现有的 [OpenAI](./openai-chat.md) 客户端与 Perplexity AI 进行集成。要开始使用，您需要获取一个 [Perplexity API Key](https://docs.perplexity.ai/guides/getting-started)，配置基础 URL，并选择受支持的[模型](https://docs.perplexity.ai/guides/model-cards)之一。

![spring ai perplexity integration](/spring-ai/spring-ai-perplexity-integration.jpg)

::: info
Perplexity API 与 OpenAI API 并不完全兼容。
Perplexity 将实时 Web 搜索结果与其语言模型响应相结合。
与 OpenAI 不同，Perplexity 不提供 `toolCalls` —— `函数调用`机制。
此外，Perplexity 目前不支持多模态消息。
:::

查看 [PerplexityWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/PerplexityWithOpenAiChatModelIT.java) 测试，获取在 Spring AI 中使用 Perplexity 的示例。

## 前提条件 {#_prerequisites}

- ***创建 API Key***：
  访问[此处](https://docs.perplexity.ai/guides/getting-started)创建 API Key。
  在您的 Spring AI 项目中使用 `spring.ai.openai.api-key` 属性进行配置。
- ***设置 Perplexity 基础 URL***：
  将 `spring.ai.openai.base-url` 属性设置为 `https://api.perplexity.ai`。
- ***选择 Perplexity 模型***：
  使用 `spring.ai.openai.chat.model=<model name>` 属性指定模型。
  有关可用选项，请参阅[受支持的模型](https://docs.perplexity.ai/guides/model-cards)。

您可以在 `application.properties` 文件中设置这些配置属性：

```properties
spring.ai.openai.api-key=<your-perplexity-api-key>
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.chat.model=llama-3.1-sonar-small-128k-online
```

为了在处理 API Key 等敏感信息时增强安全性，您可以使用 Spring 表达式语言 (SpEL) 引用自定义环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    openai:
      api-key: ${PERPLEXITY_API_KEY}
      base-url: ${PERPLEXITY_BASE_URL}
      chat:
        model: ${PERPLEXITY_MODEL}
```

```bash
# 在您的环境或 .env 文件中
export PERPLEXITY_API_KEY=<your-perplexity-api-key>
export PERPLEXITY_BASE_URL=https://api.perplexity.ai
export PERPLEXITY_MODEL=llama-3.1-sonar-small-128k-online
```

您也可以在应用程序代码中以编程方式设置这些配置：

```java
// 从安全源或环境变量中检索配置
String apiKey = System.getenv("PERPLEXITY_API_KEY");
String baseUrl = System.getenv("PERPLEXITY_BASE_URL");
String model = System.getenv("PERPLEXITY_MODEL");
```

### 添加仓库与 BOM {#_add_repositories_and_bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)小节，将这些仓库添加到您的构建系统中。

为了协助依赖管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置及 Starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 OpenAI 聊天客户端提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建文件中。
:::

### 聊天属性 {#_chat_properties}

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作属性前缀，用于配置 OpenAI 聊天模型的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时长。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时长。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，且不对 `4xx` 客户端错误代码尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态代码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应该触发重试的 HTTP 状态代码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作属性前缀，用于连接到 OpenAI。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要连接的 URL。必须设置为 `https://api.perplexity.ai` | - |
| spring.ai.openai.chat.api-key | 您的 Perplexity API Key | - |

#### 配置属性 {#_configuration_properties}

::: info
聊天自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

要启用，请配置 spring.ai.model.chat=openai（默认启用）

要禁用，请配置 spring.ai.model.chat=none（或任何不匹配 openai 的值）

进行此更改是为了支持多模型的配置。
:::

前缀 `spring.ai.openai.chat` 是用于配置 OpenAI 聊天模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.chat | 启用 OpenAI 聊天模型。 | openai |
| spring.ai.openai.chat.model | 受支持的 [Perplexity 模型](https://docs.perplexity.ai/guides/model-cards)之一。示例：`llama-3.1-sonar-small-128k-online`。 | - |
| spring.ai.openai.chat.base-url | 可选覆盖 spring.ai.openai.base-url 以提供聊天专用的 URL。必须设置为 `https://api.perplexity.ai` | - |
| spring.ai.openai.chat.temperature | 响应中的随机程度，取值介于 0（包含）到 2（不包含）之间。较高的值更具随机性，而较低的值更具确定性。要求范围：`0 < x < 2`。 | 0.2 |
| spring.ai.openai.chat.frequency-penalty | 大于 0 的乘法惩罚。大于 1.0 的值会根据新 token 在迄今为止文本中的现有频率对其进行惩罚，从而降低模型逐字重复同一行内容的可能性。值为 1.0 表示无惩罚。与 presence_penalty 不兼容。要求范围：`x > 0`。 | 1 |
| spring.ai.openai.chat.max-tokens | API 返回的最大补全 token 数量。max_tokens 中请求的 token 总数加上在 messages 中发送的 prompt token 数量，不得超过所请求模型的上下文窗口 token 限制。如果未指定，模型将持续生成 token，直到达到其停止 token 或上下文窗口的末尾。 | - |
| spring.ai.openai.chat.presence-penalty | 介于 -2.0 和 2.0 之间的值。正值会根据新 token 是否已出现在迄今为止的文本中对其进行惩罚，从而增加模型讨论新主题的可能性。与 `frequency_penalty` 不兼容。要求范围：`-2 < x < 2` | 0 |
| spring.ai.openai.chat.top-p | 核采样（nucleus sampling）阈值，取值介于 0 到 1（均包含）之间。对于后续的每个 token，模型会考虑具有 top_p 概率质量的 token 的结果。我们建议仅更改 top_k 或 top_p 其中之一，不要同时更改。要求范围：`0 < x < 1` | 0.9 |
| spring.ai.openai.chat.stream-usage | （仅限流式传输）设置为针对整个请求添加一个包含 token 使用情况统计信息的额外块。该块的 `choices` 字段为一个空数组，并且所有其他块也将包含一个 usage 字段，但其值为 null。 | false |

::: tip
所有以 `spring.ai.openai.chat` 为前缀的属性均可在运行时通过向 `Prompt` 调用添加特定于请求的[运行时选项](#chat-options)来覆盖。
:::

## 运行时选项 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 提供了模型配置，例如要使用的模型、temperature、frequency penalty 等。

在启动时，可以使用 `OpenAiChatModel(api, options)` 构造函数或 `spring.ai.openai.chat.*` 属性来配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加新的特定于请求的选项来覆盖默认选项。
例如，覆盖特定请求的默认模型和 temperature：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("llama-3.1-sonar-large-128k-online")
            .temperature(0.4)
        .build()
    ));
```

::: tip
除了特定于模型的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，您还可以使用通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建的可移植 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例。
:::

## 工具调用 {#_tool_calling}

::: info
Perplexity 不支持显式工具调用。相反，它直接将搜索结果集成到响应中。有关 Spring AI 的通用工具调用架构，请参阅[工具调用](../tools.md)。
:::

## 多模态 {#_multimodal}

::: info
目前，Perplexity API 不支持媒体内容。
:::

## 控制器示例 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-openai` 添加到您的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用并配置 OpenAi 聊天模型：

```application.properties
spring.ai.openai.api-key=<PERPLEXITY_API_KEY>
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.chat.model=llama-3.1-sonar-small-128k-online
spring.ai.openai.chat.temperature=0.7

# Perplexity API 不支持嵌入（embeddings），因此我们需要将其禁用。
spring.ai.model.embedding=none
```

::: tip
请将 `api-key` 替换为您自己的 Perplexity API Key。
:::

这将创建一个 `OpenAiChatModel` 实现，您可以将其注入到您的类中。
以下是使用聊天模型进行文本生成的简单 `@Controller` 类示例。

```java
@RestController
public class ChatController {

    private final OpenAiChatModel chatModel;

    @Autowired
    public ChatController(OpenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 受支持的模型 {#_supported_models}

Perplexity 支持多种针对搜索增强型对话 AI 优化的模型。详情请参阅[受支持的模型](https://docs.perplexity.ai/guides/model-cards)。

## 参考资料 {#_references}

- [文档主页](https://docs.perplexity.ai/home)
- [API 参考](https://docs.perplexity.ai/api-reference/chat-completions)
- [入门指南](https://docs.perplexity.ai/guides/getting-started)
- [速率限制](https://docs.perplexity.ai/guides/rate-limits)