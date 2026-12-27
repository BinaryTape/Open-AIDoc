# Perplexity Chat

[Perplexity](https://perplexity.ai/) 将其语言模型与实时 Web 搜索相结合，并通过兼容 OpenAI 的 API 提供服务。
Spring AI 通过 [OpenAI 聊天模型](../openai/chat.md)来使用 Perplexity：只需将 OpenAI 模块指向 Perplexity 的端点并选择一个 Perplexity 模型即可。

## 配置 {#_configuration}

添加 OpenAI starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

按照 [Perplexity 快速入门指南](https://docs.perplexity.ai/guides/getting-started)中的说明创建 API 密钥，然后设置基础 URL、密钥以及来自 [Perplexity 模型列表](https://docs.perplexity.ai/guides/model-cards)的模型：

```properties
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.api-key=${PERPLEXITY_API_KEY}
spring.ai.openai.chat.model=sonar
```

与其他服务不同，Perplexity 的 API 没有版本路径，因此基础 URL 直接以主机名结尾。

所有其他属性和选项均与 OpenAI 聊天模型相同，请参阅 [OpenAI Chat](../openai/chat.md)。

## 与 OpenAI 的差异 {#_differences_from_openai}

- Perplexity 不支持工具调用。
- Perplexity 不接受图片或其他媒体。
- 回答基于 Web 搜索，Perplexity 会针对每个请求执行 Web 搜索。

## 示例 {#_example}

[PerplexityWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/PerplexityWithOpenAiChatModelIT.java) 测试演示了如何结合 Perplexity 进行聊天与流式处理。