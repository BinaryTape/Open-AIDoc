# Perplexity Chat

[Perplexity AI](https://perplexity.ai/) 提供了一項獨特的 AI 服務，將其語言模型與即時搜尋功能相結合。它提供多種模型，並支援對話式 AI 的串流回應。

Spring AI 透過重複使用現有的 [OpenAI](./openai-chat.md) 用戶端來與 Perplexity AI 整合。若要開始使用，您需要取得一個 [Perplexity API 金鑰](https://docs.perplexity.ai/guides/getting-started)、設定基礎 URL，並選取支援的[模型](https://docs.perplexity.ai/guides/model-cards)之一。

![spring ai perplexity integration](/spring-ai/spring-ai-perplexity-integration.jpg)

::: info
Perplexity API 並未完全與 OpenAI API 相容。
Perplexity 將即時網路搜尋結果與其語言模型回應結合。
與 OpenAI 不同，Perplexity 不公開 `toolCalls` - `function call` 機制。
此外，Perplexity 目前不支援多模態訊息。
:::

請查看 [PerplexityWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/PerplexityWithOpenAiChatModelIT.java) 測試，以取得在 Spring AI 中使用 Perplexity 的範例。

## 先決條件 {#_prerequisites}

- ***建立 API 金鑰***：
  造訪[此處](https://docs.perplexity.ai/guides/getting-started)以建立 API 金鑰。
  在您的 Spring AI 專案中使用 `spring.ai.openai.api-key` 屬性進行設定。
- ***設定 Perplexity 基礎 URL***：
  將 `spring.ai.openai.base-url` 屬性設定為 `https://api.perplexity.ai`。
- ***選取 Perplexity 模型***：
  使用 `spring.ai.openai.chat.model=<model name>` 屬性指定模型。
  請參閱[支援的模型](https://docs.perplexity.ai/guides/model-cards)以取得可用的選項。

您可以在 `application.properties` 檔案中設定這些組態屬性：

```properties
spring.ai.openai.api-key=<your-perplexity-api-key>
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.chat.model=llama-3.1-sonar-small-128k-online
```

為了在處理像 API 金鑰這類敏感資訊時增強安全性，您可以使用 Spring 運算式語言（SpEL）來參照自訂環境變數：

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
# 在您的環境或 .env 檔案中
export PERPLEXITY_API_KEY=<your-perplexity-api-key>
export PERPLEXITY_BASE_URL=https://api.perplexity.ai
export PERPLEXITY_MODEL=llama-3.1-sonar-small-128k-online
```

您也可以在應用程式程式碼中透過程式化方式設定這些組態：

```java
// 從安全來源或環境變數檢索設定
String apiKey = System.getenv("PERPLEXITY_API_KEY");
String baseUrl = System.getenv("PERPLEXITY_BASE_URL");
String model = System.getenv("PERPLEXITY_MODEL");
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 建置產物發布在 Maven Central 和 Spring Snapshot 儲存庫中。
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)章節，將這些儲存庫新增至您的建置系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單），以確保在整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置系統中。

## 自動設定 {#_auto_configuration}

::: info
Spring AI 自動設定和 starter 模組的構件名稱發生了重大變化。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 OpenAI Chat Client 提供了 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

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
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### Chat 屬性 {#_chat_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 用作屬性前綴，可讓您設定 OpenAI 聊天模型的重試機制。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 重試嘗試次數上限。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避策略的初始休眠持續時間。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 退避持續時間上限。 | 3 分鐘 |
| spring.ai.retry.on-client-errors | 如果為 false，則擲回 NonTransientAiException，且不針對 `4xx` 用戶端錯誤代碼嘗試重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如擲回 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如擲回 TransientAiException）。 | 空 |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用作可讓您連線至 OpenAI 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要連線的 URL。必須設定為 `https://api.perplexity.ai` | - |
| spring.ai.openai.chat.api-key | 您的 Perplexity API 金鑰 | - |

#### 組態屬性 {#_configuration_properties}

::: info
聊天自動設定的啟用與停用現在透過前綴為 `spring.ai.model.chat` 的頂層屬性進行設定。

若要啟用：spring.ai.model.chat=openai（預設為啟用）

若要停用：spring.ai.model.chat=none（或任何與 openai 不符的值）

此變更是為了允許設定多個模型。
:::

前綴 `spring.ai.openai.chat` 是可讓您為 OpenAI 設定聊天模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.chat | 啟用 OpenAI 聊天模型。 | openai |
| spring.ai.openai.chat.model | 支援的 [Perplexity 模型](https://docs.perplexity.ai/guides/model-cards)之一。範例：`llama-3.1-sonar-small-128k-online`。 | - |
| spring.ai.openai.chat.base-url | 選用，覆寫 spring.ai.openai.base-url 以提供聊天專用的 URL。必須設定為 `https://api.perplexity.ai` | - |
| spring.ai.openai.chat.temperature | 回應中的隨機程度，值介於 0（含）與 2（不含）之間。較高的值較隨機，較低的值較具確定性。必填範圍：`0 < x < 2`。 | 0.2 |
| spring.ai.openai.chat.frequency-penalty | 大於 0 的乘法懲罰。大於 1.0 的值會根據新 token 到目前為止在文字中出現的頻率對其進行懲罰，從而降低模型逐字重複相同語句的可能性。值為 1.0 表示不施加懲罰。與 presence_penalty 不相容。必填範圍：`x > 0`。 | 1 |
| spring.ai.openai.chat.max-tokens | API 回傳的補全 token 數量上限。max_tokens 中請求的 token 總數加上訊息中傳送的 prompt token 數量不得超過所請求模型的上下文視窗 token 限制。若未指定，模型將會持續產生 token，直到達到其停止 token 或其上下文視窗的末端為止。 | - |
| spring.ai.openai.chat.presence-penalty | 介於 -2.0 與 2.0 之間的值。正值會根據新 token 到目前為止是否出現在文字中對其進行懲罰，從而增加模型談論新主題的可能性。與 `frequency_penalty` 不相容。必填範圍：`-2 < x < 2` | 0 |
| spring.ai.openai.chat.top-p | 核採樣閾值，值介於 0 與 1（含）之間。對於每個後續 token，模型都會考慮具有 top_p 機率質量的 token 結果。我們建議修改 top_k 或 top_p 其中之一，但不要兩者都修改。必填範圍：`0 < x < 1` | 0.9 |
| spring.ai.openai.chat.stream-usage | （僅適用於串流）設定為整個請求新增一個包含 token 使用統計資訊的額外區塊。此區塊的 `choices` 欄位為空陣列，所有其他區塊也將包含 usage 欄位，但值為 null。 | false |

::: tip
所有以 `spring.ai.openai.chat` 為前綴的屬性，都可以在執行期透過向 `Prompt` 呼叫中新增請求專屬的[執行期選項](#chat-options)來覆寫。
:::

## 執行期選項 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 提供模型設定，例如要使用的模型、temperature、frequency penalty 等。

啟動時，可以使用 `OpenAiChatModel(api, options)` 建構函式或 `spring.ai.openai.chat.*` 屬性來設定預設選項。

在執行期，您可以透過在 `Prompt` 呼叫中新增特定於請求的新選項來覆寫預設選項。
例如，覆寫特定請求的預設模型與 temperature：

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
除了模型專屬的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，您還可以使用透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的可攜式 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體。
:::

## 工具呼叫 {#_tool_calling}

::: info
Perplexity 不支援明確的工具呼叫。相反地，它會將搜尋結果直接整合到回應中。請參閱[工具呼叫](../tools.md)以了解 Spring AI 的通用工具呼叫架構。
:::

## 多模態 {#_multimodal}

::: info
目前，Perplexity API 不支援媒體內容。
:::

## 範例 Controller {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-openai` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增一個 `application.properties` 檔案，以啟用並設定 OpenAi 聊天模型：

```application.properties
spring.ai.openai.api-key=<PERPLEXITY_API_KEY>
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.chat.model=llama-3.1-sonar-small-128k-online
spring.ai.openai.chat.temperature=0.7

# Perplexity API 不支援嵌入，因此我們需要將其停用。
spring.ai.model.embedding=none
```

::: tip
請將 `api-key` 替換為您的 Perplexity API 金鑰。
:::

這將建立一個您可以注入至類別中的 `OpenAiChatModel` 實作。
以下是一個簡單的 `@Controller` 類別範例，它使用聊天模型來產生文字。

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

## 支援的模型 {#_supported_models}

Perplexity 支援多種專為搜尋增強型對話式 AI 最佳化的模型。詳情請參閱[支援的模型](https://docs.perplexity.ai/guides/model-cards)。

## 參考資料 {#_references}

- [文件首頁](https://docs.perplexity.ai/home)
- [API 參考](https://docs.perplexity.ai/api-reference/chat-completions)
- [快速入門](https://docs.perplexity.ai/guides/getting-started)
- [速率限制](https://docs.perplexity.ai/guides/rate-limits)