# NVIDIA Chat

[NVIDIA LLM API](https://docs.api.nvidia.com/nim/reference/llm-apis) 透過與 OpenAI 相容的 API 提供來自許多供應商的模型。
Spring AI 透過 [OpenAI 聊天模型](../openai/chat.md)來使用它：你只需將 OpenAI 模組指向 NVIDIA 的端點並選擇模型即可。

## 配置 {#_configuration}

新增 OpenAI starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

在 [build.nvidia.com](https://build.nvidia.com/explore/discover) 上建立帳戶，選擇一個模型並從其頁面取得 API 金鑰。
然後設定基礎 URL、金鑰、模型以及最大 token 數：

```properties
spring.ai.openai.base-url=https://integrate.api.nvidia.com/v1
spring.ai.openai.api-key=${NVIDIA_API_KEY}
spring.ai.openai.chat.model=meta/llama-3.1-70b-instruct
spring.ai.openai.chat.max-tokens=2048
```

::: warning
NVIDIA LLM API 要求必須設定最大 token 數，若未設定則會執行失敗。
:::

OpenAI 模組會依原樣將基礎 URL 傳遞給 OpenAI SDK，因此該 URL 必須包含 `/v1` 路徑。

所有其他屬性與選項均與 OpenAI 聊天模型相同，請參閱 [OpenAI Chat](../openai/chat.md)。

## 與 OpenAI 的差異 {#_differences_from_openai}

當所選模型支援時，即可使用工具呼叫（Tool calling）。
至於還支援哪些其他 OpenAI 功能，則取決於該模型而定。

## 範例 {#_example}

[NvidiaWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/NvidiaWithOpenAiChatModelIT.java) 測試示範了透過 NVIDIA LLM API 進行聊天、串流傳輸以及工具呼叫的功能。