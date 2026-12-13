# OpenAI Chat

Spring AI 支援來自 OpenAI 的各種 AI 語言模型，OpenAI 是 ChatGPT 背後的公司，憑藉其打造的業界領先文字生成模型與嵌入向量（embeddings），在激發大眾對 AI 驅動文字生成的興趣方面發揮了關鍵作用。

::: info
從版本 `2.0.0-M5` 開始，Spring AI 在底層為所有 OpenAI 模型採用了官方的 `openai-java` SDK。這項過渡預期是無縫的，且對於現有使用 OpenAI API 屬性與 builder 的使用者來說沒有任何破壞性變更（breaking changes）。如果您發現任何問題，請在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 回報給我們。
:::

## 先決條件 {#_prerequisites}

您需要向 OpenAI 建立 API 以存取 ChatGPT 模型。

在 [OpenAI 註冊頁面](https://platform.openai.com/signup) 建立帳戶，並在 [API 金鑰頁面](https://platform.openai.com/account/api-keys) 產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.openai.api-key` 的設定屬性，您應將其設定為從 openai.com 取得的 `API Key` 值。

您可以在 `application.properties` 檔案中設定此設定屬性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

處理 API 金鑰等敏感資訊時，為了提高安全性，您可以使用 Spring 運算式語言（SpEL）來參照自訂環境變數：

```yaml
# 在 application.yml 中
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 在您的環境或 .env 檔案中
export OPENAI_API_KEY=<your-openai-api-key>
```

您也可以在應用程式程式碼中以程式化方式設定此配置：

```java
// 從安全來源或環境變數檢索 API 金鑰
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 連線詳細資料 {#_connection_details}

Base URL 與 API 金鑰是透過型別為 `OpenAiConnectionDetails` 的 Spring Boot `ConnectionDetails` bean 進行解析。
預設情況下，該 bean 由 `spring.ai.openai.base-url` 與 `spring.ai.openai.api-key` 屬性支援。
若要針對在容器中執行的 OpenAI 相容模型伺服器進行開發或測試（例如透過 Testcontainers 或 Docker Compose），請宣告指向該容器的自訂 `OpenAiConnectionDetails` bean。它會覆蓋這兩個屬性，但模型層級的覆寫（例如 `spring.ai.openai.chat.base-url` 與 `spring.ai.openai.chat.api-key`）仍然具有優先權。

```java
@TestConfiguration(proxyBeanMethods = false)
class OpenAiContainerConfiguration {

    @Bean
    OpenAiConnectionDetails openAiConnectionDetails(GenericContainer<?> modelServer) {
        return new OpenAiConnectionDetails() {

            @Override
            public String getBaseUrl() {
                return "http://" + modelServer.getHost() + ":" + modelServer.getFirstMappedPort() + "/v1";
            }

            @Override
            public String getApiKey() {
                return "";
            }

        };
    }

}
```

空的 API 金鑰會停用身分驗證，這正是大多數本機 OpenAI 相容伺服器所預期的。

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發布在 Maven Central 和 Spring Snapshot 儲存庫中。
請參閱[構件儲存庫](../../getting-started.md#artifact-repositories)章節，將這些儲存庫新增至您的建置系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單，bill of materials）以確保整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置系統中。

## 自動設定 {#_auto_configuration}

::: info
Spring AI 自動設定與 Starter 模組的構件名稱發生了重大變更。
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

前綴 `spring.ai.retry` 用作屬性前綴，讓您可以為 OpenAI chat 模型設定重試機制。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重試次數。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避策略的初始休眠持續時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持續時間。 | 3 min. |
| spring.ai.retry.on-client-errors | 若為 false，則拋出 NonTransientAiException，且不針對 `4xx` 用戶端錯誤代碼嘗試重試。 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態代碼清單（例如拋出 NonTransientAiException）。 | 空值 |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態代碼清單（例如拋出 TransientAiException）。 | 空值 |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用作讓您連線至 OpenAI 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要連線的 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.api-key | API 金鑰 | - |
| spring.ai.openai.organization-id | （選用）您可以指定 API 請求要使用的組織。 | - |
| spring.ai.openai.project-id | （選用）您可以指定 API 請求要使用的專案。 | - |
| spring.ai.openai.timeout | OpenAI 用戶端的請求逾時時間。 | 60 sec. |
| spring.ai.openai.max-retries | OpenAI 用戶端的最大重試次數。 | 3 |
| spring.ai.openai.proxy | OpenAI 用戶端的 Proxy 設定。 | - |
| spring.ai.openai.custom-headers | 新增至 OpenAI 用戶端請求的自訂 HTTP 標頭。 | 空值 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否為底層 OkHttp 用戶端啟用連線集區指標。 | false |

::: tip
對於屬於多個組織的使用者（或透過舊版使用者 API 金鑰存取其專案的使用者），您可以選擇指定用於 API 請求的組織與專案。
來自這些 API 請求的使用量將計入指定組織與專案的使用量中。
:::

#### User-Agent 標頭 {#_user_agent_header}

Spring AI 會自動向 OpenAI 發送帶有 `User-Agent: spring-ai` 標頭的所有請求。
這有助於 OpenAI 識別源自 Spring AI 的請求，以進行分析與提供支援。
該標頭會自動發送，不需要 Spring AI 使用者進行任何設定。

如果您是建置相容於 OpenAI 服務的 API 提供商，您可以透過讀取伺服器連入請求中的 `User-Agent` HTTP 標頭來追蹤 Spring AI 的使用情況。

#### 設定屬性 {#_configuration_properties}

::: info
chat 自動設定的啟用與停用現在透過帶有前綴 `spring.ai.model.chat` 的頂層屬性進行設定。

若要啟用：spring.ai.model.chat=openai（預設為啟用）

若要停用：spring.ai.model.chat=none（或任何與 openai 不符的值）

進行此變更是為了支援多個模型的設定。
:::

前綴 `spring.ai.openai.chat` 是讓您可以設定 OpenAI chat 模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（已移除且不再有效） | 啟用 OpenAI chat 模型。 | true |
| spring.ai.model.chat | 啟用 OpenAI chat 模型。 | openai |
| spring.ai.openai.chat.base-url | （選用）覆寫 `spring.ai.openai.base-url` 屬性以提供 chat 專屬的 URL。 | - |
| spring.ai.openai.chat.api-key | （選用）覆寫 `spring.ai.openai.api-key` 以提供 chat 專屬的 API 金鑰。 | - |
| spring.ai.openai.chat.organization-id | （選用）您可以指定 API 請求要使用的組織。 | - |
| spring.ai.openai.chat.project-id | （選用）您可以指定 API 請求要使用的專案。 | - |
| spring.ai.openai.chat.model | 要使用的 OpenAI chat 模型名稱。您可以選擇如下模型：`gpt-5-mini`、`gpt-4o`、`gpt-4o-mini`、`gpt-4-turbo` 等等。詳情請參閱 [models](https://platform.openai.com/docs/models) 頁面。 | `gpt-5-mini` |
| spring.ai.openai.chat.temperature | 控制所產生補全內容創意度的取樣溫度。較高的數值會使輸出更隨機，而較低的數值會使結果更聚焦且具確定性。不建議在同一個補全請求中同時修改 `temperature` 和 `top_p`，因為這兩個設定的交互影響很難預測。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | 介於 -2.0 與 2.0 之間的數值。正值會根據新 token 目前在文字中出現的頻率來進行懲罰，從而降低模型逐字重複同一行文字的可能性。 | 0.0f |
| spring.ai.openai.chat.logit-bias | 修改指定 token 出現在補全內容中的可能性。 | - |
| spring.ai.openai.chat.max-tokens | chat 補全中產生的最大 token 數。輸入 token 與產生 token 的總長度受限於模型的上下文長度。**用於非推理模型**（例如 gpt-4o、gpt-3.5-turbo）。**不能與推理模型一起使用**（例如 o1、o3、o4-mini 系列）。**與 maxCompletionTokens 互斥** — 同時設定兩者將導致 API 錯誤。 | - |
| spring.ai.openai.chat.max-completion-tokens | 補全可產生的 token 數量上限，包括可見的輸出 token 與推理 token。**推理模型必填**（例如 o1、o3、o4-mini 系列）。**不能與非推理模型一起使用**（例如 gpt-4o、gpt-3.5-turbo）。**與 maxTokens 互斥** — 同時設定兩者將導致 API 錯誤。 | - |
| spring.ai.openai.chat.n | 為每個輸入訊息產生的 chat 補全選項數量。請注意，您將依據所有選項中產生的 token 總數付費。將 `n` 保持為 1 以將成本降至最低。 | 1 |
| spring.ai.openai.chat.store | 是否儲存此 chat 補全請求的輸出以用於我們的模型。 | false |
| spring.ai.openai.chat.metadata | 開發人員定義的標籤與值，用於在 chat 補全儀表板中篩選補全結果。 | empty map |
| spring.ai.openai.chat.output-modalities | 您希望模型針對此請求產生的輸出類型。大多數模型都能夠產生文字，這是預設設定。`gpt-audio` 模型也可以用來產生音訊。若要請求此模型同時產生文字與音訊回應，您可以使用：`text`、`audio`。不支援串流。 | - |
| spring.ai.openai.chat.output-audio | 音訊產生的音訊參數。當透過 `output-modalities`: `audio` 請求音訊輸出時為必填。需要 `gpt-audio` 模型，且不支援串流補全。 | - |
| spring.ai.openai.chat.presence-penalty | 介於 -2.0 與 2.0 之間的數值。正值會根據新 token 目前是否已出現在文字中進行懲罰，從而增加模型討論新主題的可能性。 | - |
| spring.ai.openai.chat.response-format.type | 相容於 `GPT-4o`、`GPT-4o mini`、`GPT-4 Turbo` 以及所有比 `gpt-3.5-turbo-1106` 更新的 `GPT-3.5 Turbo` 模型。`JSON_OBJECT` 類型會啟用 JSON 模式，保證模型產生的訊息是合法的 JSON。`JSON_SCHEMA` 類型會啟用 [Structured Outputs](https://platform.openai.com/docs/guides/structured-outputs)，保證模型符合您提供的 JSON schema。JSON_SCHEMA 類型還需要設定 `responseFormat.schema` 屬性。 | - |
| spring.ai.openai.chat.response-format.name | 回應格式 schema 名稱。僅適用於 `responseFormat.type=JSON_SCHEMA`。 | custom_schema |
| spring.ai.openai.chat.response-format.schema | 回應格式 JSON schema。僅適用於 `responseFormat.type=JSON_SCHEMA`。 | - |
| spring.ai.openai.chat.response-format.strict | 回應格式 JSON schema 遵守嚴格度。僅適用於 `responseFormat.type=JSON_SCHEMA`。 | - |
| spring.ai.openai.chat.seed | 此功能處於 Beta 階段。如果指定，我們的系統將盡最大努力進行確定性取樣，使得具有相同 seed 和參數的重複請求應傳回相同的結果。 | - |
| spring.ai.openai.chat.stop | 最多 4 個序列，API 將在遇到這些序列時停止產生後續 token。 | - |
| spring.ai.openai.chat.top-p | 溫度取樣的替代方案，稱為核心取樣（nucleus sampling），其中模型會考慮包含 `top_p` 機率質量的 token 結果。因此 0.1 意味著僅考慮包含前 10% 機率質量的 token。我們通常建議修改此參數或 `temperature`，但不要兩者都修改。 | - |
| spring.ai.openai.chat.tools | 模型可呼叫的工具清單。目前僅支援將函式（functions）作為工具。使用此選項提供模型可為其產生 JSON 輸入的函式清單。 | - |
| spring.ai.openai.chat.tool-choice | 控制模型呼叫哪個函式（如果有的話）。`none` 表示模型不會呼叫函式，而是產生訊息。`auto` 表示模型可以在產生訊息或呼叫函式之間進行選擇。透過 `{"type: "function", "function": {"name": "my_function"}}` 指定特定函式會強制模型呼叫該函式。沒有函式時預設為 `none`。存在函式時預設為 `auto`。 | - |
| spring.ai.openai.chat.user | 代表您的終端使用者的唯一識別符號，可協助 OpenAI 監控並偵測濫用行為。 | - |
| spring.ai.openai.chat.stream-usage | （僅限串流）設定以新增一個額外的區塊（chunk），其中包含整個請求的 token 使用統計資料。此區塊的 `choices` 欄位為空陣列，所有其他區塊也將包含一個 usage 欄位，但值為 null。 | false |
| spring.ai.openai.chat.parallel-tool-calls | 是否在工具使用期間啟用[平行函式呼叫](https://platform.openai.com/docs/guides/function-calling/parallel-function-calling)。 | true |
| spring.ai.openai.chat.reasoning-effort | 控制支援此功能之模型的推理工作量。該值會轉發給 OpenAI Chat Completions API；請僅使用所選模型支援的值。對於啟用推理時不支援函式工具的模型，請將此設定為 `none` 或使用相容的 API/模型組合。 | - |
| spring.ai.openai.chat.prompt-cache-key | OpenAI 用於最佳化類似請求快取命中率的快取金鑰。改善延遲並降低成本。出於快取目的取代了已棄用的 `user` 欄位。[進一步了解](https://platform.openai.com/docs/guides/prompt-caching)。 | - |
| spring.ai.openai.chat.safety-identifier | 穩定的識別符號，可協助 OpenAI 偵測違反使用政策的使用者。應為雜湊值（例如雜湊後的使用者名稱或電子郵件地址）。出於安全追蹤目的取代了已棄用的 `user` 欄位。[進一步了解](https://platform.openai.com/docs/guides/safety-best-practices#safety-identifiers)。 | - |
| spring.ai.openai.chat.http-headers | 要新增至 chat 補全請求的選用 HTTP 標頭。若要覆寫 `api-key`，您需要使用 `Authorization` 標頭金鑰，並且必須在金鑰值前加上 `Bearer` 前綴。 | - |
| spring.ai.openai.chat.tool-callbacks | 要向 ChatModel 註冊的工具回呼（Tool Callbacks）。 | - |
| spring.ai.openai.chat.service-tier | 指定用於處理請求的[處理類型](https://platform.openai.com/docs/api-reference/responses/create#responses_create-service_tier)。 | - |
| spring.ai.openai.chat.extra-body | 請求中要包含的額外參數。接受扁平化至 JSON 請求最上層的任何鍵值組。適用於支援標準 OpenAI API 以外參數的 OpenAI 相容伺服器（vLLM、Ollama 等）。官方 OpenAI API 會以 400 錯誤拒絕未知參數。詳情請參閱[對相容於 OpenAI 的伺服器使用額外參數](#openai-compatible-servers)。 | - |
| spring.ai.openai.chat.replay-reasoning-content | 上一個 assistant 訊息的推理內容是否作為下一個請求的 `reasoning_content` 屬性回傳。像 DeepSeek 思考模式這樣的 OpenAI 相容推理端點需要該屬性，並會拒絕沒有該屬性的請求，而 Groq 等其他端點則會拒絕該屬性本身。若是後者，請設為 `false`。預設為只要存在即重播。 | - |

::: info
當使用公開 OpenAI 相容 API 的本機 Docker Model Runner 時，如果伺服器需要，您可能需要在 base URL 後附加 `/v1`。
例如：`spring.ai.openai.chat.base-url=http://localhost:12434/engines/v1` 而不是 `http://localhost:12434/engines`。
:::

::: info
使用 GPT-5 模型（例如 `gpt-5`、`gpt-5-mini` 與 `gpt-5-nano`）時，不支援 `temperature` 參數。
這些模型針對推理進行了最佳化，不使用 temperature。
指定 temperature 值將導致錯誤。
相反地，像 `gpt-5-chat` 這樣的對話模型確實支援 `temperature` 參數。
:::

::: info
您可以為 `ChatModel` 與 `EmbeddingModel` 實作覆寫通用的 `spring.ai.openai.base-url` 與 `spring.ai.openai.api-key`。
若設定了 `spring.ai.openai.chat.base-url` 與 `spring.ai.openai.chat.api-key` 屬性，它們將優先於通用屬性。
如果您想針對不同模型與不同模型端點使用不同的 OpenAI 帳戶，這會非常有用。
:::

::: tip
所有以 `spring.ai.openai.chat` 為前綴的屬性都可以在執行時期透過向 `Prompt` 呼叫新增特定於請求的[執行時期選項](#chat-options)來進行覆寫。
:::

### Token 限制參數：模型特定用法 {#_token_limit_parameters_model_specific_usage}

OpenAI 提供了兩個互斥的參數來控制 token 產生限制：

| 參數 | 使用案例 | 相容模型 |
| --- | --- | --- |
| `maxTokens` | 非推理模型 | gpt-4o, gpt-4o-mini, gpt-4-turbo, gpt-3.5-turbo |
| `maxCompletionTokens` | 推理模型 | o1, o1-mini, o1-preview, o3, o4-mini 系列 |

::: warning
這些參數是***互斥的***。同時設定兩者將導致 OpenAI 傳回 API 錯誤。
:::

#### 使用範例 {#_usage_examples}

***適用於非推理模型（gpt-4o、gpt-3.5-turbo）：***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Explain quantum computing in simple terms.",
        OpenAiChatOptions.builder()
            .model("gpt-4o")
            .maxTokens(150)  // 非推理模型請使用 maxTokens
        .build()
    ));
```

***適用於推理模型（o1、o3 系列）：***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step: ...",
        OpenAiChatOptions.builder()
            .model("o1-preview")
            .maxCompletionTokens(1000)  // 推理模型請使用 maxCompletionTokens
        .build()
    ));
```

***Builder 模式驗證：***
OpenAI ChatOptions builder 會自動透過「最後設定者生效（last-set-wins）」方式強制執行互斥性：

```java
// 這將自動清除 maxTokens 並使用 maxCompletionTokens
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .maxTokens(100)           // 先設定
    .maxCompletionTokens(200) // 這會清除 maxTokens 並記錄警告
    .build();

// 結果：maxTokens = null, maxCompletionTokens = 200
```

## 執行時期選項 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 類別提供了模型設定，例如要使用的模型、temperature、頻率懲罰（frequency penalty）等。

啟動時，可以使用 `OpenAiChatModel(api, options)` 建構函式或 `spring.ai.openai.chat.*` 屬性來設定預設選項。

在執行時期，您可以透過向 `Prompt` 呼叫新增特定於請求的新選項來覆寫預設選項。
例如，要針對特定請求覆寫預設模型與 temperature：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("gpt-4o")
            .temperature(0.4)
        .build()
    ));
```

::: tip
除了模型專屬的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，您還可以使用透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的可攜式 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體。
:::

## 速率限制元資料 {#_rate_limit_metadata}

OpenAI 在[速率限制回應標頭](https://developers.openai.com/api/docs/guides/rate-limits/#rate-limits-in-headers)中回報您目前的請求與 token 配額。
Spring AI 透過標準的 `ChatResponseMetadata#getRateLimit()` 存取子公開這些資訊，該方法傳回從這些標頭填入的 `OpenAiRateLimit`。

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 整體請求上限
rateLimit.getRequestsRemaining();  // 目前時間範圍內剩餘的請求數
rateLimit.getRequestsReset();      // 距離請求時間範圍重設的時間

rateLimit.getTokensLimit();        // 整體 token 上限
rateLimit.getTokensRemaining();    // 目前時間範圍內剩餘的 token 數
rateLimit.getTokensReset();        // 距離 token 時間範圍重設的時間
```

如果回應中未攜帶速率限制標頭，則 `getRateLimit()` 會改為傳回 `EmptyRateLimit` 執行個體。

::: info
速率限制元資料僅在 `call(Prompt)` 時填入。
在 `stream(Prompt)` 上讀取它將需要 SDK 的阻塞式串流回應，這會在整個串流期間佔用背景工作執行緒，因此 `stream(Prompt)` 會回報 `EmptyRateLimit`。
:::

## 工具呼叫 {#_tool_calling}

`OpenAiChatModel` 支援工具呼叫。模型可以請求執行工具，但本身不執行工具 — Spring AI 負責處理執行。

對於大多數應用程式，請使用帶有自動註冊之 `ToolCallingAdvisor` 的 `ChatClient` — 請參閱[工具呼叫](../tools.md)。若要自行驅動循環以進行低階控制，請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

## 多模態 {#_multimodal}

多模態是指模型能夠同時理解與處理來自各種來源的資訊，包括文字、影像、音訊與其他資料格式。
OpenAI 支援文字、視覺與音訊輸入模態。

### 視覺 {#_vision}

提供視覺多模態支援的 OpenAI 模型包括 `gpt-4`、`gpt-4o` 與 `gpt-4o-mini`。
如需更多資訊，請參閱[視覺](https://platform.openai.com/docs/guides/vision)指南。

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以在訊息中包含 base64 編碼的影像或影像 URL 清單。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 介面透過引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型別來促進多模態 AI 模型。
該型別包含訊息中媒體附件的相關資料與詳細資訊，利用 Spring 的 `org.springframework.util.MimeType` 與 `org.springframework.core.io.Resource` 來處理原始媒體資料。

以下是節錄自 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L293) 的程式碼範例，說明如何使用 `gpt-4o` 模型將使用者文字與影像結合。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OpenAiChatOptions.builder().model("gpt-4o").build()));
```

使用者訊息的內容組件會按照其[訊息組件](../chatmodel.md#message-parts)的順序發送，因此文字與影像可以交錯排列。
使用 `UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this."))` 建構的訊息會以文字、影像、文字的形式傳達給模型。
使用建構函式或 `text(…)` 和 `media(…)` setter 建構的訊息則會保持先文字後媒體的順序。

::: tip
自 2024 年 6 月 17 日起，GPT_4_VISION_PREVIEW 將繼續僅供該模型的現有使用者使用。如果您不是現有使用者，請使用 GPT_4_O 或 GPT_4_TURBO 模型。更多詳細資訊請參閱[此處](https://platform.openai.com/docs/deprecations/2024-06-06-gpt-4-32k-and-vision-preview-models)。
:::

或者使用 `gpt-4o` 模型的等效影像 URL：

```java
var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG,
                URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OpenAiChatOptions.builder().model("gpt-4o").build()));
```

::: tip
您也可以傳遞多張影像。
:::

此範例展示了一個模型將 `multimodal.test.png` 影像作為輸入：

![Multimodal Test Image](/spring-ai/multimodal.test.png)

連同文字訊息「Explain what do you see on this picture?」，並產生類似這樣的回應：

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

### 音訊 {#_audio}

提供音訊輸入多模態支援的 OpenAI 模型包括 `gpt-audio`。
如需更多資訊，請參閱[音訊](https://platform.openai.com/docs/guides/audio)指南。

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以在訊息中包含 base64 編碼的音訊檔案清單。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 介面透過引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型別來促進多模態 AI 模型。
該型別包含訊息中媒體附件的相關資料與詳細資訊，利用 Spring 的 `org.springframework.util.MimeType` 與 `org.springframework.core.io.Resource` 來處理原始媒體資料。
目前，OpenAI 僅支援以下媒體類型：`audio/mp3` 與 `audio/wav`。

以下是節錄自 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L442) 的程式碼範例，說明如何使用 `gpt-audio` 模型將使用者文字與音訊檔案結合。

```java
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = new UserMessage("What is this recording about?",
        List.of(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource)));

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio").build()));
```

::: tip
您也可以傳遞多個音訊檔案。
:::

### 輸出音訊 {#_output_audio}

提供音訊輸入多模態支援的 OpenAI 模型包括 `gpt-audio`。
如需更多資訊，請參閱[音訊](https://platform.openai.com/docs/guides/audio)指南。

OpenAI [Assistant Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以包含隨訊息一起提供的 base64 編碼音訊檔案清單。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 介面透過引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型別來促進多模態 AI 模型。
該型別包含訊息中媒體附件的相關資料與詳細資訊，利用 Spring 的 `org.springframework.util.MimeType` 與 `org.springframework.core.io.Resource` 來處理原始媒體資料。
目前，OpenAI 僅支援以下音訊類型：`audio/mp3` 與 `audio/wav`。

以下是一個程式碼範例，說明如何使用 `gpt-audio` 模型傳回使用者文字回應以及音訊位元組陣列：

```java
var userMessage = new UserMessage("Tell me joke about Spring Framework");

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder()
            .model("gpt-audio")
            .outputModalities(List.of("text", "audio"))
            .outputAudio(new AudioParameters(Voice.ALLOY, AudioResponseFormat.WAV))
            .build()));

String text = response.getResult().getOutput().getText(); // 音訊逐字稿

byte[] waveAudio = response.getResult().getOutput().getMedia().get(0).getDataAsByteArray(); // 音訊資料
```

您必須在 `OpenAiChatOptions` 中指定 `audio` 模態才能產生音訊輸出。
`AudioParameters` 類別提供了音訊輸出的語音與音訊格式。

## 訊息組件 {#message-parts}

回應的每個選項都是一個 `Generation`，其 `AssistantMessage` 將該選項保留為有序的[訊息組件](../chatmodel.md#message-parts)：

| Chat Completions 欄位 | 訊息組件 |
| --- | --- |
| `reasoning_content` 或 `reasoning`（僅限 OpenAI 相容伺服器） | 帶有推理文字且無負載的 `ReasoningPart` |
| `content` | `TextPart` |
| 一個 `function` 工具呼叫 | `ToolCallPart`；工具呼叫的額外欄位（若有）為其 `OpaquePayload`（請參閱 [OpenAI 相容提供者的工具呼叫額外屬性](#tool-call-additional-properties)） |
| `audio` | `MediaPart` |

這些組件遵循以下順序：推理、文字、工具呼叫、音訊。
沒有內容的選項不具有 `TextPart`，但 `getText()` 仍像往常一樣傳回空字串。

當 assistant 訊息回傳時，其各組件會折疊成單一 Chat Completions 訊息，因為 API 無法交錯處理它們：

- 文字組件會合併至 `content` 中；
- 推理組件會合併至 `reasoning_content` 中，除非另一個提供者對其中某些組件進行了簽名（例如 Anthropic 思考），在此情況下不會發送任何推理，或者關閉了重播（請參閱[在多輪對話中重播推理內容](#replay-reasoning-content)）；
- `ToolCallPart` 會變成 `tool_calls`，並還原其額外欄位；
- 媒體與任何其他組件均不會被發送。

::: info
沒有負載的推理組件可以重播給任何提供者，因此另一個 chat 模型在沒有簽名情況下產生的推理，在將歷程記錄重播至 `OpenAiChatModel` 時會作為 `reasoning_content` 發送。
例如，Responses 相容伺服器背後的開源權重模型（如 `gpt-oss`）所傳回的 `OpenAiResponsesChatModel` 回合中，其推理項目不包含加密內容的推理文字。
如果您目標的伺服器拒絕該欄位，請將 `replayReasoningContent` 設定為 `false`（請參閱[在多輪對話中重播推理內容](#replay-reasoning-content)）。
:::

進行串流處理時，每個區塊的推理與文字增量（deltas）都是帶有合成索引的部分組件，以便 `MessageAggregator` 重建一個 `ReasoningPart` 和一個 `TextPart`。
當工具呼叫處於串流狀態時，其每個引數增量都會立即作為部分 `ToolCallPart` 到達，這僅用於顯示而不是工具呼叫（請參閱[串流工具呼叫引數](../tools.md#streaming-tool-call-arguments)）。
一旦模型完成其工具呼叫，另一個區塊會將它們作為完整的 `ToolCallPart` 攜帶（與其增量具有相同的索引），且只有這些組件會由 `getToolCalls()` 傳回。

## 結構化輸出 {#_structured_outputs}

OpenAI 提供了自訂的 [Structured Outputs](https://platform.openai.com/docs/guides/structured-outputs) API，以確保您的模型產生的回應嚴格符合您提供的 `JSON Schema`。
除了現有的 Spring AI 與模型無關的[結構化輸出](../structured-output.md)之外，這些 API 還提供了增強的控制能力與精確度。

::: info
目前，OpenAI 支援 [JSON Schema 語言的子集](https://platform.openai.com/docs/guides/structured-outputs/supported-schemas)格式。
:::

### 設定 {#_configuration}

Spring AI 允許您使用 `OpenAiChatOptions` builder 以程式化方式設定回應格式，或透過應用程式屬性進行設定。

#### 使用 Chat Options Builder {#_using_the_chat_options_builder}

您可以使用 `OpenAiChatOptions` builder 以程式化方式設定回應格式，如下所示：

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "steps": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "explanation": { "type": "string" },
                            "output": { "type": "string" }
                        },
                        "required": ["explanation", "output"],
                        "additionalProperties": false
                    }
                },
                "final_answer": { "type": "string" }
            },
            "required": ["steps", "final_answer"],
            "additionalProperties": false
        }
        """;

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model(ChatModel.GPT_4_O_MINI)
            .responseFormat(new ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, this.jsonSchema))
            .build());

ChatResponse response = this.openAiChatModel.call(this.prompt);
```

::: info
請遵循 OpenAI [JSON Schema 語言的子集](https://platform.openai.com/docs/guides/structured-outputs/supported-schemas)格式。
:::

#### 與 BeanOutputConverter 公用程式整合 {#_integrating_with_beanoutputconverter_utilities}

您可以利用現有的 [BeanOutputConverter](../structured-output/converters.md#_bean_output_converter) 公用程式從領域物件自動產生 JSON Schema，並隨後將結構化回應轉換為特定於領域的執行個體：

::: code-group

```java [Java]
record MathReasoning(
    @JsonProperty(required = true, value = "steps") Steps steps,
    @JsonProperty(required = true, value = "final_answer") String finalAnswer) {

    record Steps(
        @JsonProperty(required = true, value = "items") Items[] items) {

        record Items(
            @JsonProperty(required = true, value = "explanation") String explanation,
            @JsonProperty(required = true, value = "output") String output) {
        }
    }
}

var outputConverter = new BeanOutputConverter<>(MathReasoning.class);

var jsonSchema = this.outputConverter.getJsonSchema();

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model(ChatModel.GPT_4_O_MINI)
            .responseFormat(new ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, this.jsonSchema))
            .build());

ChatResponse response = this.openAiChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
```

```kotlin [Kotlin]
data class MathReasoning(
	val steps: Steps,
	@get:JsonProperty(value = "final_answer") val finalAnswer: String) {

	data class Steps(val items: Array<Items>) {

		data class Items(
			val explanation: String,
			val output: String)
	}
}

val outputConverter = BeanOutputConverter(MathReasoning::class.java)

val jsonSchema = outputConverter.jsonSchema;

val prompt = Prompt("how can I solve 8x + 7 = -23",
	OpenAiChatOptions.builder()
		.model(ChatModel.GPT_4_O_MINI)
		.responseFormat(ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, jsonSchema))
		.build())

val response = openAiChatModel.call(prompt)
val content = response.getResult().getOutput().getText()

val mathReasoning = outputConverter.convert(content)
```

:::

::: info
雖然這對於 JSON Schema 是選用的，但 OpenAI [規定](https://platform.openai.com/docs/guides/structured-outputs/all-fields-must-be-required#all-fields-must-be-required)必須設定必填欄位，結構化回應才能正常運作。Kotlin 反射會根據型別的可 null 性與參數的預設值來推論哪些屬性是必要的，因此對於大多數使用案例，不需要 `@get:JsonProperty(required = true)`。`@get:JsonProperty(value = "custom_name")` 對於自訂屬性名稱非常有用。請務必使用此 `@get:` 語法在相關 getter 上產生註解，請參閱[相關文件](https://kotlinlang.org/docs/annotations.html#annotation-use-site-targets)。
:::

#### 透過應用程式屬性設定 {#_configuring_via_application_properties}

或者，使用 OpenAI 自動設定時，您可以透過以下應用程式屬性來設定所需的回應格式：

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-4o-mini

spring.ai.openai.chat.response-format.type=JSON_SCHEMA
spring.ai.openai.chat.response-format.name=MySchemaName
spring.ai.openai.chat.response-format.schema={"type":"object","properties":{"steps":{"type":"array","items":{"type":"object","properties":{"explanation":{"type":"string"},"output":{"type":"string"}},"required":["explanation","output"],"additionalProperties":false}},"final_answer":{"type":"string"}},"required":["steps","final_answer"],"additionalProperties":false}
spring.ai.openai.chat.response-format.strict=true
```

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-openai` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增一個 `application.properties` 檔案，以啟用並設定 OpenAi chat 模型：

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-4o
spring.ai.openai.chat.temperature=0.7
```

::: tip
請將 `api-key` 替換為您的 OpenAI 憑證。
:::

這將建立一個 `OpenAiChatModel` 實作，您可以將其注入到類別中。
以下是一個使用 chat 模型進行文字產生的簡單 `@RestController` 類別範例。

```java
@RestController
public class ChatController {

    private final OpenAiChatModel chatModel;

    @Autowired
    public ChatController(OpenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 手動設定 {#_manual_configuration}

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java) 實作了 `ChatModel` 與 `StreamingChatModel`，並使用 [low-level-api](#low-level-api) 連線至 OpenAI 服務。

將 `spring-ai-openai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接下來，建立 `OpenAiChatModel` 並將其用於文字產生：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-4o-mini")
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或使用串流回應
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions` 提供 chat 請求的設定資訊。
`OpenAiChatOptions.Builder` 是一個用於 chat 設定的流暢（fluent）選項建構器。

## API 金鑰管理 {#_api_key_management}

Spring AI 透過 `ApiKey` 介面及其實作提供彈性的 API 金鑰管理。預設實作 `SimpleApiKey` 適用於大多數使用案例，但您也可以針對更複雜的情境建立自訂實作。

### 預設設定 {#_default_configuration}

預設情況下，Spring Boot 自動設定將使用 `spring.ai.openai.api-key` 屬性建立 API 金鑰 bean：

```properties
spring.ai.openai.api-key=your-api-key-here
```

### 自訂 API 金鑰設定 {#_custom_api_key_configuration}

您可以使用 builder 模式搭配自訂的 `ApiKey` 實作建立 `OpenAiChatModel` 的自訂執行個體：

```java
ApiKey customApiKey = new ApiKey() {
    @Override
    public String getValue() {
        // 檢索 API 金鑰的自訂邏輯
        return "your-api-key-here";
    }
};

// 使用自訂 API 金鑰建立 chat 模型
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(customApiKey.getValue())
        .build())
    .build();
// 使用自訂 chat 模型建構 ChatClient
ChatClient openAiChatClient = ChatClient.builder(chatModel).build();
```

這在您需要執行以下操作時非常有用：

- 從安全金鑰庫檢索 API 金鑰
- 動態輪換 API 金鑰
- 實作自訂 API 金鑰選取邏輯

## 可觀測性 {#_observability}

Spring AI 在每次 OpenAI 呼叫中於兩個層級發出 Micrometer 觀測資料：

- ***Chat 模型層。*** `gen_ai.client.operation` 觀測封裝了對 `OpenAiChatModel.call(…)` 或 `.stream(…)` 的每次呼叫，攜帶請求參數、回應元資料與 token 使用量。有關標籤與指標的完整集合，請參閱[可觀測性參考](../../observability/index.md)。
- ***HTTP 層。*** `okhttp.requests` 觀測封裝了對 OpenAI API 的每次 HTTP 嘗試，攜帶 HTTP 方法、URI、狀態代碼與例外標籤。每個請求還會在連線上將 `traceparent` 傳播至任何下游服務（AI 閘道、OpenAI 相容推論伺服器、Proxy）。

在帶有 `spring-boot-starter-actuator` 與追蹤橋接器（`micrometer-tracing-bridge-otel` 或 `micrometer-tracing-bridge-brave`）的 Spring Boot 應用程式中，這兩個層級都會自動組裝 — 不需要手動啟用。
對於非 Boot 應用程式，請將 `ObservationRegistry` 傳遞給 `OpenAiChatModel.builder()`：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### 連線集區指標（選擇性啟用） {#_connection_pool_metrics_opt_in}

Spring AI 還可以將 OkHttp 連線集區量規（`okhttp.pool.connection.count` 帶有 `state=active|idle` 與 `client.kind=sync|async`）繫結至應用程式的 `MeterRegistry`。
這些是次要遙測資料 — 對於容量微調很有用，但追蹤或單次請求延遲並非必須 — 因此它們預設為停用。

要在 Spring Boot 應用程式中啟用它們：

```properties
spring.ai.openai.chat.connection-pool-metrics-enabled=true
```

對於非 Boot 應用程式，請將 `MeterRegistry` 直接傳遞給 builder；只要提供了 registry，量規就會進行繫結：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 調度器執行器（進階） {#_http_dispatcher_executor_advanced}

預設情況下，Spring AI 管理 OkHttp 調度器的執行器 — 一個無界的平台執行緒集區，重現了 SDK 的原生存放行為。
對於具有高 HTTP 並行的工作負載，或利用 Java 21+ 虛擬執行緒的優勢，您可以提供自己的 `ExecutorService`：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

同一個執行器支援同步與非同步（串流）用戶端。
當您提供自己的執行器時，您需負責管理其生命週期 — Spring AI 絕不會對其呼叫 `shutdown()`。
省略時，會自動建立並清理內部執行器。

::: warning
***串流 HTTP 觀測未以 chat 模型觀測為父層***

對於同步呼叫，`okhttp.requests` span 會正確巢狀置於 `gen_ai.client.operation` span 之下 — 完整的追蹤樹會如預期形成。

對於串流呼叫，`okhttp.requests` span 會觸發並記錄在 registry 中，計時器會記錄在 `MeterRegistry` 中，且 `traceparent` 仍會在出站請求上傳播 — 但該 span ***未***巢狀置於 chat 模型 span 之下。
這是因為 OpenAI SDK 的非同步串流實作在呼叫 Spring AI 的 HTTP 用戶端之前跳轉到了 `ForkJoinPool.commonPool()`，從而在該邊界丟失了呼叫端執行緒的觀測上下文。
Spring AI 無法從其 HTTP 用戶端包裝函式內部復原該上下文。

如果您需要在追蹤 UI 中將串流 HTTP span 與其父層 chat 模型 span 相互關聯，請依主機為 `api.openai.com` 的 span 名稱 `okhttp.requests` 進行篩選，並透過 trace ID 或時間戳記範圍連接到對應的 `gen_ai.client.operation` span。
串流的內建父層連結正在 OpenAI Java SDK 上游進行改進。
:::

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 在底層使用官方的 `openai-java` SDK，並使用由 `SpringAiOpenAiHttpClient.Builder` 建構的自訂 OkHttp 用戶端來設定其 HTTP 傳輸。
您可以透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` bean，在建立底層 `OkHttpClient` 之前攔截該 builder。
每個客製化工具都會收到每個 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的相同 builder，因此客製化是一致套用的。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常見的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（身分驗證、傳播標頭、自訂記錄）；
- 替換調度器 `ExecutorService`（例如透過虛擬執行緒路由非同步 I/O）；
- 設定 proxy、SSL、主機名稱驗證，或 builder 公開的連線集區大小。

當存在多個客製化工具時，它們會在 Spring AI 自己的預設值之後，按照 `@Order` / `Ordered` 的順序套用，因此使用者程式碼優先。

透過 `OpenAi*Model.Builder` 手動組裝模型時，也可以使用相同的掛鉤：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 對相容於 OpenAI 的伺服器使用額外參數 {#openai-compatible-servers}

vLLM、Ollama 等相容於 OpenAI 的推論伺服器通常支援超出 OpenAI 標準 API 定義的額外參數。
例如，這些伺服器可能接受官方 OpenAI API 無法識別的參數，例如 `top_k`、`repetition_penalty` 或其他取樣控制項。

`extraBody` 選項允許您將任意參數傳遞給這些伺服器。
在 `extraBody` 中提供的任何鍵值組都會包含在 JSON 請求的最上層，讓您在使用 Spring AI 的 OpenAI 用戶端時能夠運用伺服器專屬的功能。

::: warning
`extraBody` 參數旨在與相容於 OpenAI 的伺服器一起使用，而不是官方的 OpenAI API。
官方 OpenAI API 會套用嚴格的驗證，若遇到無法識別的欄位，將傳回 HTTP 400 錯誤（`"Unknown parameter: 'extra_body'"`）。

如果您正在與官方 OpenAI API 通訊，則***絕不***應該填入 `extraBody` 參數。

另請注意，`extraBody` Map 在序列化期間會刻意扁平化至 JSON 請求的最上層。因此設定 `extraBody(Map.of("custom_flag", true))` 會在 JSON 酬載的根目錄產生 `{"custom_flag": true}`，這與官方 SDK 的行為一致。
:::

### 透過屬性設定 {#_configuration_with_properties}

您可以使用 Spring Boot 屬性來設定額外參數。
`spring.ai.openai.chat.extra-body` 下的每個屬性都會成為請求中的最上層參數：

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=meta-llama/Llama-3-8B-Instruct
spring.ai.openai.chat.temperature=0.7
spring.ai.openai.chat.extra-body.top_k=50
spring.ai.openai.chat.extra-body.repetition_penalty=1.1
```

此設定將產生如下的 JSON 請求：

```json
{
  "model": "meta-llama/Llama-3-8B-Instruct",
  "temperature": 0.7,
  "top_k": 50,
  "repetition_penalty": 1.1,
  "messages": [...]
}
```

### 使用 Builder 進行執行時期設定 {#_runtime_configuration_with_builder}

您也可以在執行時期使用選項建構器指定額外參數：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Tell me a creative story",
        OpenAiChatOptions.builder()
            .model("meta-llama/Llama-3-8B-Instruct")
            .temperature(0.7)
            .extraBody(Map.of(
                "top_k", 50,
                "repetition_penalty", 1.1,
                "frequency_penalty", 0.5
            ))
            .build()
    ));
```

### 範例：vLLM 伺服器 {#_example_vllm_server}

搭配 Llama 模型執行 vLLM 時，您可能會想要使用特定於 vLLM 的取樣參數：

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=meta-llama/Llama-3-70B-Instruct
spring.ai.openai.chat.extra-body.top_k=40
spring.ai.openai.chat.extra-body.top_p=0.95
spring.ai.openai.chat.extra-body.repetition_penalty=1.05
spring.ai.openai.chat.extra-body.min_p=0.05
```

有關支援的取樣參數完整清單，請參閱 [vLLM 文件](https://docs.vllm.ai/en/latest/)。

### 範例：Ollama 伺服器 {#_example_ollama_server}

透過 OpenAI 相容端點使用 Ollama 時，您可以傳遞特定於 Ollama 的參數：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .model("llama3.2")
    .extraBody(Map.of(
        "num_predict", 100,
        "top_k", 40,
        "repeat_penalty", 1.1
    ))
    .build();

ChatResponse response = chatModel.call(new Prompt("Generate text", options));
```

有關可用參數，請參閱 [Ollama API 文件](https://github.com/ollama/ollama/blob/main/docs/api.md)。

::: info
`extraBody` 參數接受任何 `Map<String, Object>`，允許您傳遞目標伺服器支援的任何參數。
Spring AI 不會驗證這些參數 — 它們會直接傳遞給伺服器。
此設計為搭配各種 OpenAI 相容實作提供了最大的彈性。
:::

### 來自推理模型的推理內容 {#_reasoning_content_from_reasoning_models}

某些支援推理模型的 OpenAI 相容伺服器（例如 DeepSeek R1、帶有推理剖析器的 vLLM）會在其 API 回應中透過 `reasoning_content` 欄位公開模型的內部思維鏈（chain of thought）。
此欄位包含模型用於得出最終答案的逐步推理過程。

Spring AI 將此欄位對應至 `AssistantMessage` 的 `ReasoningPart`，可透過 `getReasoning()` 存取。
相同的文字也會寫入 `AssistantMessage` 元資料的 `reasoningContent` 金鑰中。
該元資料金鑰已棄用，並將在未來的版本中移除；新程式碼應讀取組件。

::: warning
***關於 `reasoning_content` 可用性的重要差異：***

- ***OpenAI 相容伺服器***（DeepSeek、vLLM）：在 Chat Completions API 回應中公開 `reasoning_content` ✅
- ***官方 OpenAI 模型***（GPT-5、o1、o3）：***不***在 Chat Completions API 回應中公開推理文字 ❌

使用 Chat Completions API 時，官方 OpenAI 推理模型會隱藏思維鏈內容。
它們僅在用量統計資料中公開 `reasoning_tokens` 計數。
若要從官方 OpenAI 模型取得推理摘要，請透過 [`OpenAiResponsesChatModel`](./openai-responses-chat.md) 使用 OpenAI 的 Responses API。
該端點也是唯一在 GPT-5.4 及更新版本上支援推理與工具呼叫同時使用的端點。

***備援行為：*** 當伺服器未提供 `reasoning_content` 時（例如官方 OpenAI Chat Completions），`getReasoning()` 為空，且已棄用的 `reasoningContent` 元資料欄位為空字串。
:::

#### 存取推理內容 {#_accessing_reasoning_content}

使用相容伺服器時，您可以從訊息組件存取推理內容。

***直接使用 ChatModel：***

```java
// 設定使用 DeepSeek R1 或帶有推理模型的 vLLM
ChatResponse response = chatModel.call(
    new Prompt("Which number is larger: 9.11 or 9.8?")
);

// 取得 assistant 訊息
AssistantMessage message = response.getResult().getOutput();

// 從組件中存取推理內容
for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning.text());
}

// 最終答案位於常規文字中
System.out.println("\nFinal answer:");
System.out.println(message.getText());
```

***使用 ChatClient：***

```java
ChatClient chatClient = ChatClient.create(chatModel);

String result = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse()
    .getResult()
    .getOutput()
    .getText();

// 若要透過 ChatClient 存取推理內容，請擷取完整回應
ChatResponse response = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse();

AssistantMessage message = response.getResult().getOutput();
List<ReasoningPart> reasoning = message.getReasoning();
```

當 assistant 訊息作為後續請求的歷程記錄的一部分時，其推理組件會作為 `reasoning_content` 發回，這是 DeepSeek 在思考模式下的 assistant 工具呼叫訊息所必需的。

#### 串流推理內容 {#_streaming_reasoning_content}

進行串流處理時，每個區塊將其推理增量作為部分 `ReasoningPart` 攜帶，並將其文字增量作為部分 `TextPart` 攜帶，因此您可以在它們到達時進行追加：

```java
Flux<ChatResponse> responseFlux = chatModel.stream(
    new Prompt("Solve this logic puzzle...")
);

StringBuilder reasoning = new StringBuilder();
StringBuilder answer = new StringBuilder();

responseFlux.subscribe(chunk -> {
    AssistantMessage message = chunk.getResult().getOutput();

    // 累積推理增量
    for (ReasoningPart part : message.getReasoning()) {
        reasoning.append(part.text());
    }

    // 累積最終答案
    answer.append(message.getText());
});
```

由 `ChatClient` 或 `MessageAggregator` 產生的彙總回應包含完整的 `ReasoningPart`，後接完整的 `TextPart`。

::: info
串流區塊中已棄用的 `reasoningContent` 元資料金鑰儲存的是迄今為止累積的推理內容，而不是增量，因此不得追加。
它保留一個版本，以便「最後寫入者獲勝」的元資料彙總仍能產生完整文字。
:::

#### 範例：DeepSeek R1 {#_example_deepseek_r1}

DeepSeek R1 是一個公開其內部推理過程的推理模型：

```properties
spring.ai.openai.api-key=${DEEPSEEK_API_KEY}
spring.ai.openai.base-url=https://api.deepseek.com
spring.ai.openai.chat.model=deepseek-reasoner
```

當您向 DeepSeek R1 發出請求時，回應將同時包含推理內容（模型的思維過程）與最終答案。

有關推理模型的更多詳細資訊，請參閱 [DeepSeek API 文件](https://api-docs.deepseek.com/guides/reasoning_model)。

#### 範例：搭配推理剖析器的 vLLM {#_example_vllm_with_reasoning_parser}

當配置了推理剖析器時，vLLM 支援推理模型：

```bash
vllm serve deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B \
    --enable-reasoning \
    --reasoning-parser deepseek_r1
```

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B
```

有關支援的推理模型與剖析器，請參閱 [vLLM 推理輸出文件](https://docs.vllm.ai/en/latest/features/reasoning_outputs.html)。

::: info
`reasoning_content` 的可用性完全取決於您使用的推論伺服器。
並非所有相容於 OpenAI 的伺服器都會公開推理內容，即使在使用具備推理能力之模型時也是如此。
請務必參閱伺服器的 API 文件以了解回應中提供哪些欄位。
:::

#### 在多輪對話中重播推理內容 {#replay-reasoning-content}

當後續請求中包含攜帶推理的 assistant 訊息時，Spring AI 會將該推理作為下一個請求的 `reasoning_content` 屬性進行重播（有關重播哪些推理組件，請參閱[訊息組件](#message-parts)）。
某些相容於 OpenAI 的推理端點（例如 DeepSeek 的思考模式）需要此屬性，如果缺少該屬性則傳回 HTTP 400。
其他端點（例如 Groq）則直接拒絕該屬性。

您可以使用 `spring.ai.openai.chat.replay-reasoning-content`（或 `OpenAiChatOptions.replayReasoningContent`）來控制此行為。
未設定時（預設值），只要存在內容就會重播。
設為 `false` 可隱藏重播：

```properties
# 停用推理內容重播（例如針對 Groq）
spring.ai.openai.chat.replay-reasoning-content=false
```

或透過選項在每個請求中設定：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .replayReasoningContent(false)
    .build();

ChatResponse response = chatModel.call(new Prompt(messages, options));
```

### OpenAI 相容提供者的工具呼叫額外屬性 {#tool-call-additional-properties}

某些相容於 OpenAI 的提供者會在回應中的工具呼叫物件附加額外欄位。
常見的例子是 Google Gemini 的 OpenAI 相容端點，它會傳回多輪工具呼叫所需的 `thought_signature` 欄位：

```json
{
  "tool_calls": [
    {
      "id": "call_1",
      "type": "function",
      "function": { "name": "get_weather", "arguments": "{\"location\":\"Seoul\"}" },
      "extra_content": { "google": { "thought_signature": "..." } }
    }
  ]
}
```

如果後續請求中沒有這些特定於提供者的欄位，某些模型會拒絕工具呼叫歷程記錄。

Spring AI 會自動擷取提供者回應中工具呼叫物件上存在的任何額外欄位，並在 assistant 訊息包含在後續請求中時逐字重播它們。
不需要任何設定 — 該行為對於阻塞式和串流式流程都是透明的。

這些額外欄位儲存為對應 `ToolCallPart` 的 `OpaquePayload` 中的 JSON 物件字串，其提供者為 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`，種類為 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`，因此它們能隨訊息組件一起留存：

```java
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ToolCallPart toolCallPart && toolCallPart.payload() != null
            && OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER.equals(toolCallPart.payload().provider())) {
        String extraFields = toolCallPart.payload().data(); // {"extra_content":{"google":{...}}}
    }
}
```

在一個版本期間，它們也會被寫入 `openai.tool_calls.additional_properties` 訊息元資料金鑰中，這是從工具呼叫 ID 到相同 JSON 字串的對應。
該金鑰已棄用：在重播時會優先使用組件負載，並且只有在工具呼叫組件沒有該負載時（例如從較早版本寫入的 chat 記憶體還原的組件）才會讀取元資料對應。

::: info
這僅適用於工具呼叫物件本身的額外欄位。
巢狀 `function` 物件內部的額外欄位不會被保留。
:::