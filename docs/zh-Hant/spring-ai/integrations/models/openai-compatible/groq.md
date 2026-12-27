# Groq Chat

[Groq](https://groq.com/) 在其自有的推論硬體上執行開源模型，並透過與 OpenAI 相容的 API 提供這些模型。
Spring AI 透過 [OpenAI 聊天模型](../openai/chat.md)使用 Groq：你只需將 OpenAI 模組指向 Groq 的端點，並選擇 Groq 模型即可。

## 配置 {#_configuration}

新增 OpenAI starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

在 [Groq 主控台](https://console.groq.com/keys)中建立 API 金鑰，然後設定基礎 URL、金鑰以及來自 [Groq 模型清單](https://console.groq.com/docs/models)中的模型：

```properties
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.api-key=${GROQ_API_KEY}
spring.ai.openai.chat.model=llama-3.1-8b-instant
```

OpenAI 模組會原樣將基礎 URL 傳遞給 OpenAI SDK，因此必須包含 `/v1` 路徑。

所有其他屬性與選項均與 OpenAI 聊天模型相同，請參閱 [OpenAI Chat](../openai/chat.md)。

## 與 OpenAI 的差異 {#_differences_from_openai}

Groq 透過此 API 支援對話、串流和工具呼叫，但並非支援所有 OpenAI 功能。
有關其不支援的參數，請參閱 Groq 的 [OpenAI 相容性說明](https://console.groq.com/docs/openai)。

若要傳送 `OpenAiChatOptions` 中沒有的參數，請使用 `extraBody`，請參閱 [與 OpenAI 相容的端點](./index.md)。

## 範例 {#_example}

[GroqWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/GroqWithOpenAiChatModelIT.java) 測試展示了如何搭配 Groq 使用對話、串流、工具呼叫以及結構化輸出。