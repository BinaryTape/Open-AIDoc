# Groq Chat

[Groq](https://groq.com/) 在其自研的推理硬件上运行开源模型，并通过兼容 OpenAI 的 API 提供这些模型。
Spring AI 通过 [OpenAI 聊天模型](../openai/chat.md)使用 Groq：只需将 OpenAI 模块指向 Groq 的端点并选择一个 Groq 模型即可。

## 配置 {#_configuration}

添加 OpenAI starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

在 [Groq 控制台](https://console.groq.com/keys)中创建 API 密钥，然后设置基础 URL、密钥以及选自 [Groq 模型列表](https://console.groq.com/docs/models)的模型：

```properties
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.api-key=${GROQ_API_KEY}
spring.ai.openai.chat.model=llama-3.1-8b-instant
```

OpenAI 模块会将基础 URL 原样传递给 OpenAI SDK，因此其中必须包含 `/v1` 路径。

所有其他属性和选项均与 OpenAI 聊天模型一致，请参阅 [OpenAI Chat](../openai/chat.md)。

## 与 OpenAI 的差异 {#_differences_from_openai}

Groq 通过此 API 支持聊天、流式传输和工具调用，但并未支持 OpenAI 的所有功能。
有关其不支持的形参，请参阅 Groq 的 [OpenAI 兼容性说明](https://console.groq.com/docs/openai)。

若要发送 `OpenAiChatOptions` 中没有的形参，请使用 `extraBody`，详见[兼容 OpenAI 的端点](./index.md)。

## 示例 {#_example}

[GroqWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/GroqWithOpenAiChatModelIT.java) 测试展示了在 Groq 中使用聊天、流式传输、工具调用和结构化输出的方法。