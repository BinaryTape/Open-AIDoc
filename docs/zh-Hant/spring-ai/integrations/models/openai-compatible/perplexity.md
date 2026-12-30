# Perplexity Chat

[Perplexity](https://perplexity.ai/) 將其語言模型與即時網路搜尋結合，並透過與 OpenAI 相容的 API 提供服務。
Spring AI 透過 [OpenAI 聊天模型](../openai/chat.md)使用 Perplexity：你只需將 OpenAI 模組指向 Perplexity 的端點，並選擇 Perplexity 模型即可。

## 配置 {#_configuration}

新增 OpenAI starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

依照 [Getting Started with Perplexity](https://docs.perplexity.ai/guides/getting-started) 中的說明建立 API 金鑰，然後設定基礎 URL、金鑰以及來自 [Perplexity 模型](https://docs.perplexity.ai/guides/model-cards)的模型：

```properties
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.api-key=${PERPLEXITY_API_KEY}
spring.ai.openai.chat.model=sonar
```

與其他服務不同，Perplexity 的 API 沒有版本路徑，因此基礎 URL 以主機名稱結尾。

所有其他屬性與選項皆與 OpenAI 聊天模型相同，請參閱 [OpenAI Chat](../openai/chat.md)。

## 與 OpenAI 的差異 {#_differences_from_openai}

- Perplexity 不支援工具呼叫。
- Perplexity 不接受圖片或其他媒體。
- 回答基於 Perplexity 為每個請求所執行的網路搜尋。

## 範例 {#_example}

[PerplexityWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/PerplexityWithOpenAiChatModelIT.java) 測試展示了與 Perplexity 進行聊天與串流的用法。