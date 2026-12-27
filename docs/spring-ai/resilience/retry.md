---
title: "重试"
---

# 重试 {#_title}

对模型提供方的调用可能会因为一些会自行恢复的原因而失败，例如速率限制或临时服务中断。
Spring AI 会使用指数退避策略对这些调用进行重试。
调用的重试方式取决于具体的模型集成：某些集成使用 Spring AI 提供的重试支持，而另一些集成则使用其所基于的提供方 SDK 自带的重试支持。

## 哪些集成使用了该机制 {#_which_integrations_use_it}

Spring AI 的重试支持基于 Spring Framework 的 `RetryTemplate` (`org.springframework.core.retry.RetryTemplate`)，并结合了一个将 HTTP 错误响应转换为异常的 `ResponseErrorHandler`。
以下集成使用了该机制，并且 `spring.ai.retry` 属性对它们生效：

- [DeepSeek](../integrations/models/deepseek.md) 聊天。
- [ElevenLabs](../integrations/models/elevenlabs.md) 文本转语音。
- [Google GenAI](../integrations/models/google-genai/index.md) 聊天、嵌入、图像、语音以及转录模型。
- [Mistral AI](../integrations/models/mistral-ai/index.md) 聊天、嵌入和审核模型。
- [Ollama](../integrations/models/ollama/index.md) 聊天。
- [Google Vertex AI](../integrations/models/vertex-ai/text-embeddings.md) 文本嵌入。

Google GenAI 和 Google Vertex AI 集成通过 Google SDK 调用提供方，因此它们仅使用 `RetryTemplate`，而不使用 `ResponseErrorHandler`。
`RetryTemplate` 仅重试[异常](#_exceptions)中列出的异常，而这些集成并没有将 Google SDK 的错误转换为这些异常，因此 `RetryTemplate` 不会重试失败的 Google SDK 调用。
下方的 HTTP 状态码属性仅适用于通过 Spring 的 `RestClient` 或 `WebClient` 调用提供方的集成：DeepSeek、ElevenLabs、Mistral AI 和 Ollama。

其他集成不使用 `spring.ai.retry` 属性：

- [OpenAI](../integrations/models/openai/index.md) 使用 OpenAI Java SDK 的重试支持。
  可以通过 `spring.ai.openai.max-retries` 设置重试次数（默认为 `3`），或者针对具体模型进行单独设置，例如使用 `spring.ai.openai.chat.max-retries`。
- [Anthropic](../integrations/models/anthropic/index.md) 使用 Anthropic Java SDK 的重试支持。
  可以通过 `spring.ai.anthropic.max-retries` 设置重试次数。
  未设置时，应用 SDK 默认值 `2`。
- [Amazon Bedrock](../integrations/models/bedrock/index.md) 使用 AWS SDK 的重试策略。
- [System One](../integrations/models/systemone.md) 在 `spring.ai.systemone.retry` 下拥有专属的重试设置。

## 异常 {#_exceptions}

`ResponseErrorHandler` 会将失败的 HTTP 调用报告为以下两种异常之一：

- `TransientAiException`：表示值得重试的错误。
- `NonTransientAiException`：表示无法通过重试解决的错误，例如无效请求。

`RetryTemplate` 会重试抛出 `TransientAiException` 或 `ResourceAccessException` 失败的调用。
Spring 会针对 I/O 错误（例如连接被拒绝或读取超时）抛出 `ResourceAccessException`。
任何其他异常（包括 `NonTransientAiException`）都会立即终止调用。

## 配置属性 {#_configuration_properties}

`spring-ai-autoconfigure-retry` 模块会根据以 `spring.ai.retry` 为前缀的属性配置 `RetryTemplate` 和 `ResponseErrorHandler`。
使用该机制的模型集成也会在其自身文档页面中列出相同的属性。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.retry.max-attempts` | 首次调用后的最大重试次数。在默认设置下，一次调用最多执行 11 次。 | 10 |
| `spring.ai.retry.backoff.initial-interval` | 指数退避策略的初始等待时间。 | 2 秒 |
| `spring.ai.retry.backoff.multiplier` | 退避间隔乘数。 | 5 |
| `spring.ai.retry.backoff.max-interval` | 最大退避持续时间。 | 3 分钟 |
| `spring.ai.retry.on-client-errors` | 若为 `false`，针对 `4xx` 客户端错误码抛出 `NonTransientAiException` 且不进行重试。若为 `true`，抛出 `TransientAiException` 并进行重试。 | false |
| `spring.ai.retry.exclude-on-http-codes` | 不应触发重试的 HTTP 状态码列表。 | 空 |
| `spring.ai.retry.on-http-codes` | 应触发重试的 HTTP 状态码列表。即使该代码属于 `4xx`，只要在此列表中也会被重试。 | 空 |

## 示例 {#_example}

若要更快放弃并减少各次尝试之间的等待时间：

```properties
spring.ai.retry.max-attempts=3
spring.ai.retry.backoff.initial-interval=1s
spring.ai.retry.backoff.multiplier=2
spring.ai.retry.backoff.max-interval=10s
```

## 替换 Bean {#_replacing_the_beans}

当应用程序定义了自己的 Bean 时，自动配置的 `RetryTemplate` 和 `ResponseErrorHandler` Bean 将会自动退让。
定义任一类型的 Bean 即可替换默认实现，例如重试其他异常或对某些状态码进行不同处理：

```java
@Bean
RetryTemplate retryTemplate() {
    RetryPolicy retryPolicy = RetryPolicy.builder()
        .maxRetries(3)
        .includes(TransientAiException.class)
        .includes(ResourceAccessException.class)
        .delay(Duration.ofSeconds(1))
        .multiplier(2)
        .maxDelay(Duration.ofSeconds(10))
        .build();
    return new RetryTemplate(retryPolicy);
}
```

`spring.ai.retry` 属性对你自行定义的 Bean 不生效。
当你在未使用 Spring Boot 的情况下构建模型时，请将 `RetryTemplate` 传递给其 builder，例如通过 `OllamaChatModel.builder().retryTemplate(…)`。
如果未传入，模型将使用 `RetryUtils.DEFAULT_RETRY_TEMPLATE`，其默认值与配置属性相同。