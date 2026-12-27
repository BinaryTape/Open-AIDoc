# NVIDIA Chat

[NVIDIA LLM API](https://docs.api.nvidia.com/nim/reference/llm-apis) 通过兼容 OpenAI 的 API 提供来自众多供应商的模型。
Spring AI 通过 [OpenAI 聊天模型](../openai/chat.md)使用它：你只需将 OpenAI 模块指向 NVIDIA 的端点并选择模型即可。

## 配置 {#_configuration}

添加 OpenAI starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

在 [build.nvidia.com](https://build.nvidia.com/explore/discover) 上创建帐户，选择一个模型并从对应页面获取 API 密钥。
然后设置基础 URL、密钥、模型以及最大 token 数：

```properties
spring.ai.openai.base-url=https://integrate.api.nvidia.com/v1
spring.ai.openai.api-key=${NVIDIA_API_KEY}
spring.ai.openai.chat.model=meta/llama-3.1-70b-instruct
spring.ai.openai.chat.max-tokens=2048
```

::: warning
NVIDIA LLM API 要求必须设置最大 token 数，否则调用将会失败。
:::

OpenAI 模块会按原样将基础 URL 传递给 OpenAI SDK，因此该路径中必须包含 `/v1`。

所有其他属性和选项均与 OpenAI 聊天模型一致，详情请参阅 [OpenAI Chat](../openai/chat.md)。

## 与 OpenAI 的差异 {#_differences_from_openai}

当所选模型支持时，工具调用即可正常工作。
其他哪些 OpenAI 功能可用则取决于具体的模型。

## 示例 {#_example}

[NvidiaWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/NvidiaWithOpenAiChatModelIT.java) 测试展示了结合 NVIDIA LLM API 实现的聊天、流式传输以及工具调用功能。