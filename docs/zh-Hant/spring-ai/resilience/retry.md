---
title: "重試"
---

# 重試 {#_title}

對模型提供者的呼叫可能會因某些會自行消失的原因而失敗，例如速率限制或暫時性服務中斷。
Spring AI 會使用指數退避機制重試這類呼叫。
呼叫如何重試取決於模型整合：某些整合使用 Spring AI 的重試支援，而其他整合則使用其所建置之提供者 SDK 的重試支援。

## 哪些整合會使用它 {#_which_integrations_use_it}

Spring AI 的重試支援是結合了 Spring Framework 的 `RetryTemplate` (`org.springframework.core.retry.RetryTemplate`) 與將 HTTP 錯誤回應轉換為例外的 `ResponseErrorHandler`。
以下整合使用了此機制，且 `spring.ai.retry` 屬性適用於它們：

- [DeepSeek](../integrations/models/deepseek.md) 聊天。
- [ElevenLabs](../integrations/models/elevenlabs.md) 文字轉語音。
- [Google GenAI](../integrations/models/google-genai/index.md) 聊天、嵌入、影像、語音與轉錄模型。
- [Mistral AI](../integrations/models/mistral-ai/index.md) 聊天、嵌入與審核模型。
- [Ollama](../integrations/models/ollama/index.md) 聊天。
- [Google Vertex AI](../integrations/models/vertex-ai/text-embeddings.md) 文字嵌入。

Google GenAI 和 Google Vertex AI 整合是透過 Google SDK 呼叫提供者，因此它們僅使用 `RetryTemplate` 而不使用 `ResponseErrorHandler`。
`RetryTemplate` 僅會重試[例外](#_exceptions)下列出的例外，而這些整合不會將 Google SDK 的錯誤轉換為這些例外，因此 `RetryTemplate` 不會重試失敗的 Google SDK 呼叫。
下方的 HTTP 狀態碼屬性僅適用於透過 Spring 的 `RestClient` 或 `WebClient` 呼叫提供者的整合：DeepSeek、ElevenLabs、Mistral AI 和 Ollama。

其他整合不使用 `spring.ai.retry` 屬性：

- [OpenAI](../integrations/models/openai/index.md) 使用 OpenAI Java SDK 的重試支援。
  可透過 `spring.ai.openai.max-retries` 設定重試次數（預設為 `3`），或針對個別模型進行設定（例如使用 `spring.ai.openai.chat.max-retries`）。
- [Anthropic](../integrations/models/anthropic/index.md) 使用 Anthropic Java SDK 的重試支援。
  可透過 `spring.ai.anthropic.max-retries` 設定重試次數。
  未設定時，將採用 SDK 預設值 `2`。
- [Amazon Bedrock](../integrations/models/bedrock/index.md) 使用 AWS SDK 的重試策略。
- [System One](../integrations/models/systemone.md) 在 `spring.ai.systemone.retry` 下擁有自己的重試設定。

## 例外 {#_exceptions}

`ResponseErrorHandler` 會將失敗的 HTTP 呼叫回報為以下兩種例外之一：

- `TransientAiException`：代表值得重試的錯誤。
- `NonTransientAiException`：代表無法透過重試修復的錯誤，例如無效的請求。

`RetryTemplate` 會重試因 `TransientAiException` 或 `ResourceAccessException` 而失敗的呼叫。
Spring 會在發生 I/O 錯誤（例如連線被拒或讀取逾時）時拋出 `ResourceAccessException`。
任何其他例外（包括 `NonTransientAiException`）都會立即終止呼叫。

## 組態屬性 {#_configuration_properties}

`spring-ai-autoconfigure-retry` 模組會根據帶有 `spring.ai.retry` 前綴的屬性來設定 `RetryTemplate` 與 `ResponseErrorHandler`。
使用它的模型整合也會在各自的頁面上列出相同的屬性。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.retry.max-attempts` | 首次呼叫後的最大重試次數。使用預設值時，呼叫最多執行 11 次。 | 10 |
| `spring.ai.retry.backoff.initial-interval` | 指數退避策略的初始休眠時長。 | 2 秒 |
| `spring.ai.retry.backoff.multiplier` | 退避間隔乘數。 | 5 |
| `spring.ai.retry.backoff.max-interval` | 最大退避時長。 | 3 分鐘 |
| `spring.ai.retry.on-client-errors` | 若為 `false`，則拋出 `NonTransientAiException` 且不針對 `4xx` 用戶端錯誤代碼重試。若為 `true`，則拋出 `TransientAiException` 並重試。 | false |
| `spring.ai.retry.exclude-on-http-codes` | 不應觸發重試的 HTTP 狀態碼清單。 | 空 |
| `spring.ai.retry.on-http-codes` | 應觸發重試的 HTTP 狀態碼清單。即使是 `4xx` 代碼，在此清單中的代碼也會重試。 | 空 |

## 範例 {#_example}

若想提早放棄並縮短各次嘗試之間的等待時間：

```properties
spring.ai.retry.max-attempts=3
spring.ai.retry.backoff.initial-interval=1s
spring.ai.retry.backoff.multiplier=2
spring.ai.retry.backoff.max-interval=10s
```

## 替換 Bean {#_replacing_the_beans}

當應用程式自行定義 Bean 時，自動配置的 `RetryTemplate` 和 `ResponseErrorHandler` Bean 會主動退讓。
定義任一類型的 Bean 即可替換預設值，例如重試其他例外或對某些狀態碼採取不同的處理方式：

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

`spring.ai.retry` 屬性不適用於您自行定義的 Bean。
當您在不使用 Spring Boot 的情況下建置模型時，請將 `RetryTemplate` 傳遞給其 Builder，例如使用 `OllamaChatModel.builder().retryTemplate(…)`。
若未提供，模型將使用 `RetryUtils.DEFAULT_RETRY_TEMPLATE`，其具有與屬性相同的預設值。