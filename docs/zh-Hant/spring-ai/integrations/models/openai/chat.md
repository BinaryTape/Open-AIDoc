# OpenAI Chat

Spring AI 支援來自 OpenAI 的多種 AI 語言模型。OpenAI 是 ChatGPT 背後的開發公司，憑藉其領先業界的文字生成模型與嵌入（embeddings），在激發全球對 AI 驅動文字生成的關注上扮演了關鍵角色。

::: info
Spring AI 針對所有 OpenAI 模型皆使用官方的 `openai-java` SDK。
若你是從使用 Spring AI OpenAI 用戶端的舊版本進行升級，請參閱 [OpenAI Java SDK Transition](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)。
若遇到任何問題，請至 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 回報。
:::

## 必要條件 {#_prerequisites}

你必須在 OpenAI 建立 API 金鑰才能存取 ChatGPT 模型。

請在 [OpenAI 註冊頁面](https://platform.openai.com/signup) 建立帳戶，並在 [API Keys 頁面](https://platform.openai.com/account/api-keys) 產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.openai.api-key` 的設定屬性，你應將其值設定為從 openai.com 取得的 `API Key`。

你可以在 `application.properties` 檔案中設定此組態屬性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

為了在處理 API 金鑰等敏感資訊時提升安全性，你可以使用 Spring Expression Language (SpEL) 來參照自訂環境變數：

```yaml
# 位於 application.yml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 位於你的環境中或 .env 檔案中
export OPENAI_API_KEY=<your-openai-api-key>
```

你也可以在應用程式程式碼中以程式化方式進行設定：

```java
// 從安全來源或環境變數擷取 API 金鑰
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 連線詳細資料 {#_connection_details}

基礎 URL 與 API 金鑰會透過型別為 `OpenAiConnectionDetails` 的 Spring Boot `ConnectionDetails` Bean 進行解析。
預設情況下，該 Bean 由 `spring.ai.openai.base-url` 與 `spring.ai.openai.api-key` 屬性提供支援。
若要在容器中執行相容於 OpenAI 的模型伺服器（例如透過 Testcontainers 或 Docker Compose）進行開發或測試，請宣告指向該容器的自訂 `OpenAiConnectionDetails` Bean。
它會取代這兩個屬性，但模型層級的覆寫（如 `spring.ai.openai.chat.base-url` 與 `spring.ai.openai.chat.api-key`）仍具有較高優先順序。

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

空的 API 金鑰會停用驗證，這也是多數本機相容於 OpenAI 的伺服器所預期的行為。

### 新增存儲庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈於 Maven Central 和 Spring Snapshot 存儲庫。
請參閱[構件倉庫](../../../get-started/project-setup.md#artifact-repositories)章節，將這些存儲庫新增至你的建置系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單），以確保在整個專案中使用一致的 Spring AI 版本。
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置系統中。

## 自動組態 {#_auto_configuration}

Spring AI 為 OpenAI Chat Client 提供了 Spring Boot 自動組態。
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
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### 聊天屬性 {#_chat_properties}

#### 重試屬性 {#_retry_properties}

OpenAI 模組不使用 `spring.ai.retry` 屬性。
OpenAI Java SDK 本身會重試失敗的請求：可為所有 OpenAI 模型設定 `spring.ai.openai.max-retries`（預設為 `3`），或僅針對此模型設定 `spring.ai.openai.chat.max-retries`。
請參閱[重試](../../../resilience/retry.md)以了解哪些提供者會使用 Spring AI 重試機制。

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用於連線至 OpenAI 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要連線的 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.api-key | API 金鑰 | - |
| spring.ai.openai.organization-id | （選用）指定 API 請求所使用的組織。 | - |
| spring.ai.openai.timeout | OpenAI 用戶端的請求逾時時間。 | 60 秒 |
| spring.ai.openai.max-retries | OpenAI 用戶端的重試次數上限。 | 3 |
| spring.ai.openai.proxy | OpenAI 用戶端的 Proxy 設定。 | - |
| spring.ai.openai.custom-headers | 新增至 OpenAI 用戶端請求的自訂 HTTP 標頭。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否為底層 OkHttp 用戶端啟用連線池指標。 | false |

::: tip
對於屬於多個組織的使用者（或透過舊版使用者 API 金鑰存取其專案），你可以選擇性地指定 API 請求所使用的組織與專案。
來自這些 API 請求的使用量將計入指定組織與專案的使用額度中。
:::

#### User-Agent 標頭 {#_user_agent_header}

Spring AI 會自動在所有傳送至 OpenAI 的請求中附帶 `User-Agent: spring-ai` 標頭。
這有助於 OpenAI 識別來自 Spring AI 的請求，以進行分析並提供支援。
此標頭會自動傳送，Spring AI 使用者無需進行任何設定。

若你是建構 OpenAI 相容服務的 API 提供者，可以透過讀取伺服器連入請求中的 `User-Agent` HTTP 標頭來追蹤 Spring AI 的使用情況。

#### 組態屬性 {#_configuration_properties}

::: info
聊天自動組態的啟用與停用現在透過前綴為 `spring.ai.model.chat` 的頂層屬性進行設定。

若要啟用：`spring.ai.model.chat=openai`（預設為啟用）

若要停用：`spring.ai.model.chat=none`（或任何不符合 openai 的值）

進行此變更是為了允許設定多個模型。
:::

前綴 `spring.ai.openai.chat` 是用於設定 OpenAI 聊天模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.chat | 啟用 OpenAI 聊天模型。 | openai |
| spring.ai.openai.chat.api | `ChatModel` Bean 使用的 OpenAI 端點：`chat-completions` 會建立 `OpenAiChatModel`，`responses` 會建立 `OpenAiResponsesChatModel`（請參閱 [Responses API](./responses.md)）。 | `chat-completions` |
| spring.ai.openai.chat.base-url | （選用）覆寫 `spring.ai.openai.base-url` 屬性以提供聊天專用的 URL。 | - |
| spring.ai.openai.chat.api-key | （選用）覆寫 `spring.ai.openai.api-key` 以提供聊天專用的 API 金鑰。 | - |
| spring.ai.openai.chat.organization-id | （選用）指定 API 請求所使用的組織。 | - |
| spring.ai.openai.chat.model | 要使用的 OpenAI 聊天模型名稱。你可以選擇如 `gpt-5.4-mini`、`gpt-5.4`、`gpt-6-luna` 等模型。詳情請參閱[模型](https://platform.openai.com/docs/models)頁面。 | `gpt-5.4-mini` |
| spring.ai.openai.chat.temperature | 控制生成補全內容創意的取樣溫度。較高的數值會使輸出更隨機，較低的數值會使結果更集中且具確定性。不建議在同一個補全請求中同時修改 `temperature` 與 `top_p`，因為這兩項設定的相互影響難以預測。 | - |
| spring.ai.openai.chat.frequency-penalty | 介於 -2.0 到 2.0 之間的數值。正值會根據新 token 目前在文字中出現的頻率進行懲罰，從而降低模型逐字重複同一行文字的可能性。 | - |
| spring.ai.openai.chat.logit-bias | 修改指定 token 在補全中出現的可能性。 | - |
| spring.ai.openai.chat.logprobs | 是否傳回輸出 token 的對數機率（log probabilities）。 | - |
| spring.ai.openai.chat.top-logprobs | 介於 0 到 20 之間的數值，指定在每個 token 位置傳回最可能出現的 token 數量及其對數機率。需要設定 `logprobs=true`。 | - |
| spring.ai.openai.chat.max-tokens | 聊天補全中生成的最大 token 數量。輸入 token 與生成 token 的總長度受限於模型的上下文長度。OpenAI 已棄用此屬性並改用 `max-completion-tokens`。**無法用於推理模型**。**與 maxCompletionTokens 互斥**——同時設定兩者將導致 API 錯誤。 | - |
| spring.ai.openai.chat.max-completion-tokens | 單次補全可生成的 token 數量上限，包括可見輸出 token 與推理 token。**推理模型必須使用此屬性**，包括目前的 GPT-5 與 GPT-6 模型。**與 maxTokens 互斥**——同時設定兩者將導致 API 錯誤。 | - |
| spring.ai.openai.chat.n | 針對每個輸入訊息生成的聊天補全選項數量。請注意，計費將根據所有選項中生成的總 token 數量計算。請保持 `n` 為 1 以最小化費用。 | - |
| spring.ai.openai.chat.store | 是否儲存此聊天補全請求的輸出以用於我們的模型 | - |
| spring.ai.openai.chat.metadata | 開發者定義的標籤與值，用於在聊天補全儀表板中篩選補全結果 | empty map |
| spring.ai.openai.chat.output-modalities | 你希望模型在此請求中產生的輸出型態。多數模型能夠生成文字（預設）。`gpt-audio-1.5` 模型也可用於生成音訊。若要請求此模型同時生成文字與音訊回應，可以使用：`text`, `audio`。串流處理不支援此設定。 | - |
| spring.ai.openai.chat.output-audio | 音訊生成的音訊參數。當透過 `output-modalities`: `audio` 請求音訊輸出時為必填項目。需要 `gpt-audio-1.5` 模型，串流補全不支援。 | - |
| spring.ai.openai.chat.presence-penalty | 介於 -2.0 到 2.0 之間的數值。正值會根據新 token 目前是否已在文字中出現進行懲罰，從而增加模型談論新話題的可能性。 | - |
| spring.ai.openai.chat.response-format.type | `JSON_OBJECT` 型別會啟用 JSON 模式，保證模型生成的訊息是有效的 JSON。`JSON_SCHEMA` 型別會啟用[結構化輸出](https://platform.openai.com/docs/guides/structured-outputs)，保證模型符合你提供的 JSON schema。`JSON_SCHEMA` 型別還需要設定 `response-format.json-schema` 屬性。 | - |
| spring.ai.openai.chat.response-format.json-schema | 回應格式的 JSON schema。僅適用於 `response-format.type=JSON_SCHEMA` | - |
| spring.ai.openai.chat.response-format.strict | 回應格式遵循 JSON schema 的嚴格程度。僅適用於 `response-format.type=JSON_SCHEMA` | `true` |
| spring.ai.openai.chat.seed | 此功能處於 Beta 階段。若指定此值，系統將盡力進行確定性取樣，使具有相同種子碼與參數的重複請求傳回相同的結果。 | - |
| spring.ai.openai.chat.stop | 最多 4 個序列，API 將在遇到這些序列時停止生成後續 token。 | - |
| spring.ai.openai.chat.stream-options.include-usage | 串流回應是否回報 token 使用量。未設定 `stream-options` 屬性時，串流請求會包含使用量；一旦設定了該屬性，未設定的旗標將視為 `false`。 | - |
| spring.ai.openai.chat.stream-options.include-obfuscation | 串流回應是否攜帶 OpenAI 用於標準化負載大小的混淆欄位。 | - |
| spring.ai.openai.chat.top-p | 溫度取樣的替代方案，稱為核取樣（nucleus sampling），模型會考慮具有 `top_p` 機率質量的 token 結果。例如 0.1 表示僅考慮構成前 10% 機率質量的 token。一般建議修改此項或 `temperature`，但不要兩者皆改。 | - |
| spring.ai.openai.chat.tool-choice | 控制模型呼叫哪個函式（若有的話）。`none` 表示模型不會呼叫函式，而是生成訊息。`auto` 表示模型可以在生成訊息或呼叫函式之間進行選擇。透過 `{"type: "function", "function": {"name": "my_function"}}` 指定特定函式會強制模型呼叫該函式。未提供函式時預設為 `none`；若有函式存在則預設為 `auto`。 | - |
| spring.ai.openai.chat.user | 代表你終端使用者的唯一識別碼，有助於 OpenAI 監控與偵測濫用行為。 | - |
| spring.ai.openai.chat.parallel-tool-calls | 工具使用期間是否啟用[平行函式呼叫](https://developers.openai.com/api/docs/guides/function-calling#parallel-function-calling)。 | - |
| spring.ai.openai.chat.reasoning-effort | 控制支援此功能之模型的推理工作量。該值會轉發至 OpenAI Chat Completions API；請僅使用所選模型支援的數值。對於啟用推理時不支援函式工具的模型，請將其設為 `none` 或使用相容的 API/模型組合。 | - |
| spring.ai.openai.chat.verbosity | 針對支援此功能之模型（如 GPT-5）限制回應的詳細程度：`low`、`medium` 或 `high`。 | - |
| spring.ai.openai.chat.prompt-cache-key | OpenAI 用於最佳化類似請求快取命中率的快取金鑰。可改善延遲並降低成本。取代已棄用的 `user` 欄位以用於快取目的。[了解更多](https://platform.openai.com/docs/guides/prompt-caching)。 | - |
| spring.ai.openai.chat.custom-headers | （選用）新增至聊天補全請求的 HTTP 標頭。若要覆寫 `api-key`，需要使用 `Authorization` 標頭鍵，且鍵值必須以 `Bearer` 為前綴。 | - |
| spring.ai.openai.chat.service-tier | 指定用於處理該請求的[處理類型](https://platform.openai.com/docs/api-reference/responses/create#responses_create-service_tier)。 | - |
| spring.ai.openai.chat.extra-body | 要包含在請求中的額外參數。接受展開至 JSON 請求頂層的任何鍵值對。適用於支援標準 OpenAI API 以外參數的 OpenAI 相容伺服器（vLLM、Ollama 等）。官方 OpenAI API 會拒絕未知參數並傳回 400 錯誤。詳情請參閱[在 OpenAI 相容伺服器中使用額外參數](../openai-compatible/index.md)。 | - |
| spring.ai.openai.chat.replay-reasoning-content | 上一個助理訊息的推理內容是否作為下一個請求的 `reasoning_content` 屬性回傳。相容於 OpenAI 的推理端點（例如 DeepSeek 的思考模式）需要該屬性，若沒有則會拒絕請求；而 Groq 等其他端點則會拒絕該屬性本身。若是後者，請設為 `false`。預設為只要存在即回放重播。 | - |

::: info
當使用公開 OpenAI 相容 API 的本機 Docker Model Runner 時，若伺服器有要求，你可能需要在基礎 URL 後面加上 `/v1`。
例如：`spring.ai.openai.chat.base-url=http://localhost:12434/engines/v1` 而不是 `http://localhost:12434/engines`。
:::

::: info
GPT-5.2 與 GPT-5.4 模型（包含預設的 `gpt-5.4-mini`）僅在推理工作量為 `none`（其預設值）時接受 `temperature`、`top-p` 與 `logprobs`。
在任何其他推理工作量設定下，包含這些屬性的請求都會失敗。
GPT-6.2 模型不支援它們，`gpt-5`、`gpt-5-mini` 與 `gpt-5-nano` 亦不支援。
對於其他模型，請參閱 [OpenAI 模型](https://developers.openai.com/api/docs/models)清單中的模型頁面。
:::

::: info
你可以針對 `ChatModel` 與 `EmbeddingModel` 實作覆寫通用的 `spring.ai.openai.base-url` 與 `spring.ai.openai.api-key`。
若有設定 `spring.ai.openai.chat.base-url` 與 `spring.ai.openai.chat.api-key` 屬性，其優先權高於通用屬性。
若你想針對不同模型與不同模型端點使用不同的 OpenAI 帳戶，這將非常實用。
:::

::: tip
所有前綴為 `spring.ai.openai.chat` 的屬性都可以在執行階段透過在 `Prompt` 呼叫中新增特定請求的[執行階段選項](#chat-options)進行覆寫。
:::

### Token 限制參數：模型特定用法 {#_token_limit_parameters_model_specific_usage}

OpenAI 提供了兩個互斥的參數來控制 token 生成限制：

| 參數 | 使用案例 | 相容模型 |
| --- | --- | --- |
| `maxTokens` | 已被 OpenAI 棄用；不適用於推理模型 | 較舊的模型，以及不接受 `max_completion_tokens` 的 OpenAI 相容伺服器 |
| `maxCompletionTokens` | 推理模型 | 目前的模型，如 gpt-5.4-mini、gpt-5.4 與 gpt-6-luna |

::: warning
這些參數***彼此互斥***。
同時設定兩者將導致 OpenAI 傳回 API 錯誤。
:::

#### 使用範例 {#_usage_examples}

***針對目前的模型（皆為推理模型）：***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step: ...",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
            .maxCompletionTokens(1000)  // 推理模型請使用 maxCompletionTokens
        .build()
    ));
```

僅在模型或 OpenAI 相容伺服器不接受 `max_completion_tokens` 時使用 `maxTokens`。

***Builder 模式驗證：***
`OpenAiChatOptions` builder 絕不會同時保留兩者：無論哪一個先被設定，皆以 `maxCompletionTokens` 為準：

```java
// maxCompletionTokens 會清除 maxTokens 並記錄警告訊息
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .maxTokens(100)
    .maxCompletionTokens(200)
    .build();

// 一旦設定了 maxCompletionTokens，maxTokens 就會被忽略並發出警告
OpenAiChatOptions sameOptions = OpenAiChatOptions.builder()
    .maxCompletionTokens(200)
    .maxTokens(100)
    .build();

// 兩者結果皆為：maxTokens = null, maxCompletionTokens = 200
```

## 執行階段選項 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 類別提供了模型組態，例如要使用的模型、溫度、頻率懲罰等。

在啟動時，可以使用 `OpenAiChatModel.builder().options(…)` 或 `spring.ai.openai.chat.*` 屬性來設定預設選項。

在執行階段，你可以透過在 `Prompt` 呼叫中新增特定請求的新選項來覆寫預設選項。
例如，覆寫特定請求的預設模型與溫度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
        .build()
    ));
```

::: tip
除了模型專屬的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，你還可以使用透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的可攜式 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體。
:::

## 速率限制元資料 {#_rate_limit_metadata}

OpenAI 會在[速率限制回應標頭](https://developers.openai.com/api/docs/guides/rate-limits/#rate-limits-in-headers)中回報你目前的請求與 token 配額。
Spring AI 透過標準的 `ChatResponseMetadata#getRateLimit()` 存取器公開這些資訊，該存取器會傳回根據這些標頭填入資料的 `OpenAiRateLimit`。

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 總請求上限
rateLimit.getRequestsRemaining();  // 目前時間範圍內剩餘的請求數
rateLimit.getRequestsReset();      // 距離請求時間範圍重設的時間

rateLimit.getTokensLimit();        // 總 token 上限
rateLimit.getTokensRemaining();    // 目前時間範圍內剩餘的 token 數
rateLimit.getTokensReset();        // 距離 token 時間範圍重設的時間
```

若回應中未帶有速率限制標頭，`getRateLimit()` 將傳回 `EmptyRateLimit` 執行個體。

::: info
速率限制元資料僅在呼叫 `call(Prompt)` 時填入。
在 `stream(Prompt)` 上讀取它需要 SDK 的阻塞式串流回應，這會在整個串流期間佔用背景工作執行緒，因此 `stream(Prompt)` 會回報 `EmptyRateLimit`。
:::

## 工具呼叫 {#_tool_calling}

`OpenAiChatModel` 支援工具呼叫。
模型可以請求執行工具，但本身不會執行工具——由 Spring AI 負責處理執行作業。

對於大多數應用程式，請使用帶有自動註冊之 `ToolCallingAdvisor` 的 `ChatClient`——請參閱[工具呼叫](../../../tools/index.md)。
若需要自行驅動迴圈的低階控制，請參閱 [ChatModel 工具呼叫](../../../tools/chatmodel.md)。

## 多模態 {#_multimodal}

多模態是指模型同時理解與處理來自各種來源資訊的能力，包括文字、影像、音訊和其他資料格式。
OpenAI 支援文字、視覺和音訊輸入模態。

### 視覺 {#_vision}

目前的 OpenAI 聊天模型（例如 `gpt-5.4-mini`）支援影像輸入。
更多資訊請參閱[視覺](https://platform.openai.com/docs/guides/vision)指南。

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以將 Base64 編碼的影像清單或影像 URL 包含在訊息中。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 介面藉由引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型別來支援多模態 AI 模型。
該型別包含訊息中媒體附件的相關資料與詳細資訊，利用 Spring 的 `org.springframework.util.MimeType` 與 `org.springframework.core.io.Resource` 處理原始媒體資料。

以下是節錄自 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L293) 的程式碼範例，示範了如何使用 `gpt-4o` 模型將使用者文字與影像結合。

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

:::

使用者訊息的內容組件會按照其[訊息組件](../../../models/chat.md#message-parts)的順序傳送，因此文字和影像可以交錯排列。
使用 `UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this."))` 建構的訊息將以「文字、影像、文字」的形式傳達給模型。
使用建構函式或 `text(…)` 與 `media(…)` 設定方法建立的訊息則會維持先文字後媒體的順序。

或是使用對等的影像 URL：

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png"))))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

:::

::: tip
你也可以傳遞多張影像。
:::

範例展示了模型將 `multimodal.test.png` 影像作為輸入：

![多模態測試影像](/spring-ai/multimodal.test.png)

搭配文字訊息 "Explain what do you see on this picture?"，並產生如下的回應：

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

### 音訊 {#_audio}

提供輸入音訊多模態支援的 OpenAI 模型包括 `gpt-audio-1.5`。
詳情請參閱[音訊](https://platform.openai.com/docs/guides/audio)指南。

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以將 Base64 編碼的音訊檔案清單包含在訊息中。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 介面藉由引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型別來支援多模態 AI 模型。
該型別包含訊息中媒體附件的相關資料與詳細資訊，利用 Spring 的 `org.springframework.util.MimeType` 與 `org.springframework.core.io.Resource` 處理原始媒體資料。
目前 OpenAI 僅支援以下媒體型別：`audio/mp3` 與 `audio/wav`。

以下是節錄自 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L442) 的程式碼範例，示範了如何使用 `gpt-audio-1.5` 模型將使用者文字與音訊檔案結合。

::: code-group

```java [MediaPart]
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = UserMessage.builder()
    .part(TextPart.of("What is this recording about?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio-1.5").build()));
```

```java [media(…)]
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = UserMessage.builder()
    .text("What is this recording about?")
    .media(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio-1.5").build()));
```

:::

::: tip
你也可以傳遞多個音訊檔案。
:::

### 輸出音訊 {#_output_audio}

提供輸入音訊多模態支援的 OpenAI 模型包括 `gpt-audio-1.5`。
詳情請參閱[音訊](https://platform.openai.com/docs/guides/audio)指南。

OpenAI [Assistant Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以包含隨訊息附帶的 Base64 編碼音訊檔案清單。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 介面藉由引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型別來支援多模態 AI 模型。
該型別包含訊息中媒體附件的相關資料與詳細資訊，利用 Spring 的 `org.springframework.util.MimeType` 與 `org.springframework.core.io.Resource` 處理原始媒體資料。
目前 OpenAI 僅支援以下音訊型別：`audio/mp3` 與 `audio/wav`。

以下程式碼範例展示了使用 `gpt-audio-1.5` 模型回應使用者文字並同時回傳音訊位元組陣列：

```java
var userMessage = new UserMessage("Tell me joke about Spring Framework");

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder()
            .model("gpt-audio-1.5")
            .outputModalities(List.of("text", "audio"))
            .outputAudio(new AudioParameters(Voice.ALLOY, AudioResponseFormat.WAV))
            .build()));

String text = response.getResult().getOutput().getText(); // 音訊逐字稿

byte[] waveAudio = response.getResult().getOutput().getMedia().get(0).getDataAsByteArray(); // 音訊資料
```

你必須在 `OpenAiChatOptions` 中指定 `audio` 模態以產生音訊輸出。
`AudioParameters` 類別提供了音訊輸出所需的語音（voice）與音訊格式。

## 訊息組件 {#message-parts}

回應中的每個選項（choice）都是一個 `Generation`，其 `AssistantMessage` 將該選項保存為具順序的[訊息組件](../../../models/chat.md#message-parts)：

| Chat Completions 欄位 | 訊息組件 |
| --- | --- |
| `reasoning_content` 或 `reasoning`（僅限 OpenAI 相容伺服器） | 帶有推理文字且無負載的 `ReasoningPart` |
| `content` | `TextPart` |
| `function` 工具呼叫 | `ToolCallPart`；工具呼叫的額外欄位（若有）為其 `OpaquePayload`（請參閱 [OpenAI 相容提供者的工具呼叫其他屬性](../openai-compatible/index.md#tool-call-additional-properties)） |
| `audio` | `MediaPart` |

這些組件遵循以下順序：推理、文字、工具呼叫、音訊。
沒有內容的選項不會有 `TextPart`，但如同以往，`getText()` 仍會傳回空字串。

當助理訊息被送回時，由於 API 無法交錯處理各組件，其組件會被摺疊成單一的 Chat Completions 訊息：

- 文字組件會合併至 `content`；
- 推理組件會合併至 `reasoning_content`，除非其他提供者對其中某些組件進行了簽名（例如 Anthropic thinking），在此情況下不會傳送任何推理內容，或者除非關閉了重播（請參閱[在多輪對話中重播推理內容](../openai-compatible/index.md#replay-reasoning-content)）；
- `ToolCallPart` 會轉換為 `tool_calls`，並恢復其額外欄位；
- 媒體及任何其他組件不會被傳送。

::: info
沒有負載的推理組件可以重播給任何提供者，因此當歷程記錄重播至 `OpenAiChatModel` 時，其他聊天模型產生的未簽名推理內容會作為 `reasoning_content` 傳送。
例如 Responses 相容伺服器背後的開放權重模型（如 `gpt-oss`）所傳回的 `OpenAiResponsesChatModel` 對話回合推理文字，其推理項目不包含加密內容。
若你目標的伺服器拒絕該欄位，請將 `replayReasoningContent` 設定為 `false`（請參閱[在多輪對話中重播推理內容](../openai-compatible/index.md#replay-reasoning-content)）。
:::

在串流傳輸時，每個 chunk 的推理與文字增量（deltas）都是帶有合成索引的局部組件，使 `MessageAggregator` 能夠重新建構出一個 `ReasoningPart` 和一個 `TextPart`。
當工具呼叫處於串流狀態時，其每個引數增量都會立即作為局部 `ToolCallPart` 到達，這僅用於顯示目的而非實際的工具呼叫（請參閱[串流工具呼叫引數](../../../tools/loop.md#streaming-tool-call-arguments)）。
一旦模型完成其工具呼叫，會有額外一個 chunk 攜帶完整的 `ToolCallPart`（其索引與其增量相同），且只有這些組件才會由 `getToolCalls()` 傳回。

## 結構化輸出 {#_structured_outputs}

OpenAI 提供了自訂的[結構化輸出](https://platform.openai.com/docs/guides/structured-outputs) API，以確保你的模型產生的回應嚴格符合你提供的 `JSON Schema`。
除了現有 Spring AI 與模型無關的[結構化輸出](../../../structured-output/index.md)之外，這些 API 還提供了更高的控制度與精準度。

::: info
目前 OpenAI 支援 [JSON Schema 語言子集](https://developers.openai.com/api/docs/guides/structured-outputs#supported-schemas)格式。
:::

### 設定 {#_configuration}

Spring AI 允許你使用 `OpenAiChatOptions` builder 以程式化方式設定回應格式，或是透過應用程式屬性進行設定。

#### 使用 Chat Options Builder {#_using_the_chat_options_builder}

你可以使用 `OpenAiChatOptions` builder 以程式化方式設定回應格式，如下所示：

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
            .model("gpt-5.4-mini")
            .responseFormat(ResponseFormat.builder()
                .type(ResponseFormat.Type.JSON_SCHEMA)
                .jsonSchema(jsonSchema)
                .build())
            .build());

ChatResponse response = openAiChatModel.call(prompt);
```

::: info
請遵循 OpenAI [JSON Schema 語言子集](https://developers.openai.com/api/docs/guides/structured-outputs#supported-schemas)格式。
:::

#### 整合 BeanOutputConverter 工具 {#_integrating_with_beanoutputconverter_utilities}

你可以利用現有的 [BeanOutputConverter](../../../structured-output/converters.md#_bean_output_converter) 工具，自動從領域物件產生 JSON Schema，並在隨後將結構化回應轉換為特定領域的執行個體：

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

var jsonSchema = outputConverter.getJsonSchema();

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
            .responseFormat(ResponseFormat.builder()
                .type(ResponseFormat.Type.JSON_SCHEMA)
                .jsonSchema(jsonSchema)
                .build())
            .build());

ChatResponse response = openAiChatModel.call(prompt);
String content = response.getResult().getOutput().getText();

MathReasoning mathReasoning = outputConverter.convert(content);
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
		.model("gpt-5.4-mini")
		.responseFormat(ResponseFormat.builder()
			.type(ResponseFormat.Type.JSON_SCHEMA)
			.jsonSchema(jsonSchema)
			.build())
		.build())

val response = openAiChatModel.call(prompt)
val content = response.getResult().getOutput().getText()

val mathReasoning = outputConverter.convert(content)
```

:::

::: info
雖然這對 JSON Schema 是選填的，但 OpenAI [要求](https://developers.openai.com/api/docs/guides/structured-outputs#all-fields-must-be-required)所有欄位皆為必填，結構化回應才能正常運作。
系統使用 Kotlin 反射根據型別的可 null 性與參數的預設值來推論哪些屬性是必填的，因此在大多數使用案例中不需要 `@get:JsonProperty(required = true)`。
`@get:JsonProperty(value = "custom_name")` 可用於自訂屬性名稱。
請務必使用此 `@get:` 語法在相關 getter 上產生註解，請參閱[相關文件](https://kotlinlang.org/docs/annotations.html#annotation-use-site-targets)。
:::

#### 透過應用程式屬性進行設定 {#_configuring_via_application_properties}

或者，在使用 OpenAI 自動組態時，你可以透過以下應用程式屬性設定所需的回應格式：

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-5.4-mini

spring.ai.openai.chat.response-format.type=JSON_SCHEMA
spring.ai.openai.chat.response-format.json-schema={"type":"object","properties":{"steps":{"type":"array","items":{"type":"object","properties":{"explanation":{"type":"string"},"output":{"type":"string"}},"required":["explanation","output"],"additionalProperties":false}},"final_answer":{"type":"string"}},"required":["steps","final_answer"],"additionalProperties":false}
spring.ai.openai.chat.response-format.strict=true
```

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-openai` 新增至你的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並設定 OpenAI 聊天模型：

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-5.4-mini
```

::: tip
將 `api-key` 替換為你的 OpenAI 憑證。
:::

這將建立一個 `OpenAiChatModel` 實作，你可以將其插入（注入）至類別中。
以下是使用聊天模型進行文字生成的簡單 `@RestController` 類別範例。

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

## 手動組態 {#_manual_configuration}

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java) 實作了 `ChatModel` 與 `StreamingChatModel`，並使用官方的 OpenAI Java SDK 連線至 OpenAI 服務。

將 `spring-ai-openai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

接著，建立 `OpenAiChatModel` 並將其用於文字生成：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-5.4-mini")
        .maxCompletionTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或使用串流回應
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions` 提供聊天請求的組態資訊。
`OpenAiChatOptions.Builder` 則是用於聊天組態的流暢式選項建構器。

## API 金鑰管理 {#_api_key_management}

Spring AI 透過 `ApiKey` 介面及其實作提供了彈性的 API 金鑰管理機制。
預設實作 `SimpleApiKey` 適用於大多數使用案例，但你也可以針對更複雜的情境建立自訂實作。

### 預設組態 {#_default_configuration}

預設情況下，Spring Boot 自動組態會使用 `spring.ai.openai.api-key` 屬性建立 API 金鑰 Bean：

```properties
spring.ai.openai.api-key=your-api-key-here
```

### 自訂 API 金鑰組態 {#_custom_api_key_configuration}

你可以使用 builder 模式，搭配自訂的 `ApiKey` 實作來建立 `OpenAiChatModel` 的自訂執行個體：

```java
ApiKey customApiKey = new ApiKey() {
    @Override
    public String getValue() {
        // 擷取 API 金鑰的自訂邏輯
        return "your-api-key-here";
    }
};

// 使用自訂 API 金鑰建立聊天模型
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(customApiKey.getValue())
        .build())
    .build();
// 使用自訂聊天模型建構 ChatClient
ChatClient openAiChatClient = ChatClient.builder(chatModel).build();
```

這在以下情況中非常實用：

- 從安全的金鑰庫擷取 API 金鑰
- 動態輪換 API 金鑰
- 實作自訂的 API 金鑰選取邏輯

## 可觀測性 {#_observability}

Spring AI 會在兩個層級為每次 OpenAI 呼叫發出 Micrometer 觀測資料：

- ***聊天模型層。*** `gen_ai.client.operation` 觀測會包裝對 `OpenAiChatModel.call(…)` 或 `.stream(…)` 的每次呼叫，並攜帶請求參數、回應元資料及 token 使用量。
  有關完整的標籤與指標集合，請參閱[可觀測性參考](../../../observability/index.md)。
- ***HTTP 層。*** `okhttp.requests` 觀測會包裝對 OpenAI API 的每次 HTTP 嘗試，並攜帶 HTTP 方法、URI、狀態碼及例外狀況標籤。
  每個請求也會在線路上傳播 `traceparent` 至任何下游服務（AI 閘道器、OpenAI 相容推論伺服器、Proxy）。

在包含 `spring-boot-starter-actuator` 與追蹤橋接器（`micrometer-tracing-bridge-otel` 或 `micrometer-tracing-bridge-brave`）的 Spring Boot 應用程式中，這兩個層級會自動連接——無需額外啟用。
對於非 Boot 應用程式，請將 `ObservationRegistry` 傳遞給 `OpenAiChatModel.builder()`：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### 連線池計量指標（選擇性啟用） {#_connection_pool_metrics_opt_in}

Spring AI 還可以將 OkHttp 連線池量表（包含 `state=active|idle` 與 `client.kind=sync|async` 的 `okhttp.pool.connection.count`）繫結至應用程式的 `MeterRegistry`。
這些屬於輔助遙測資料——適用於容量調校，但追蹤或單次請求延遲並非必須——因此預設為停用。

要在 Spring Boot 應用程式中啟用它們：

```properties
spring.ai.openai.chat.connection-pool-metrics-enabled=true
```

對於非 Boot 應用程式，請直接將 `MeterRegistry` 傳遞給 builder；只要提供了登錄表，量表就會自動繫結：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 調度器執行器（進階） {#_http_dispatcher_executor_advanced}

預設情況下，Spring AI 管理 OkHttp 調度器的執行器——這是一個無界限的平台執行緒池，複製了 SDK 的預設行為。
對於具有高 HTTP 並行的工作負載，或想要利用 Java 21+ 虛擬執行緒優勢的場景，你可以提供自己的 `ExecutorService`：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .httpClientBuilderCustomizer(httpClient -> httpClient
        .dispatcherExecutorService(Executors.newVirtualThreadPerTaskExecutor()))
    .build();
```

同一個執行器同時支援同步與非同步（串流）用戶端。
當你提供自己的執行器時，你需要自行管理其生命週期——Spring AI 絕不會對其呼叫 `shutdown()`。
若省略未提供，則內部執行器會自動建立與清理。

::: warning
***串流 HTTP 觀測並未掛載於聊天模型觀測之下***

對於同步呼叫，`okhttp.requests` span 會正確巢狀於 `gen_ai.client.operation` span 之下——完整的追蹤樹會如預期形成。

對於串流呼叫，`okhttp.requests` span 會觸發並記錄於登錄表中，計時器會記錄於 `MeterRegistry` 中，且 `traceparent` 仍會在傳出請求中傳播——但此 span ***不會***巢狀於聊天模型 span 之下。
這是因為 OpenAI SDK 的非同步串流實作在呼叫 Spring AI 的 HTTP 用戶端之前跳轉到了 `ForkJoinPool.commonPool()`，從而在該邊界丟失了呼叫執行緒的觀測上下文。
Spring AI 無法從其 HTTP 用戶端包裝函式內部復原該上下文。

若需要在追蹤 UI 中將串流 HTTP span 與其父聊天模型 span 關聯起來，請依主機 `api.openai.com` 的 span 名稱 `okhttp.requests` 進行篩選，並透過追蹤 ID（trace ID）或時間戳記範圍連接至對應的 `gen_ai.client.operation` span。
串流呼叫的內建父子連結功能正在 OpenAI Java SDK 上游推動解決。
:::

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 底層使用官方的 `openai-java` SDK，並透過 `SpringAiOpenAiHttpClient.Builder` 建構的自訂 OkHttp 用戶端來設定其 HTTP 傳輸。
你可以在底層 `OkHttpClient` 建立之前，透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` Bean 來攔截該 builder。
每個自訂器都會接收所有 OpenAI 模型（聊天、嵌入、影像、音訊、審核）所使用的同一個 builder，因此自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常見的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（驗證、傳播標頭、自訂記錄）；
- 替換調度器 `ExecutorService`（例如透過虛擬執行緒路由非同步 I/O）；
- 設定 builder 公開的 Proxy、SSL、主機名稱驗證或連線池大小。

當存在多個自訂器時，它們會依照 `@Order` / `Ordered` 的順序套用，且執行於 Spring AI 自身的預設值之後，因此使用者程式碼具有優先權。

透過 `OpenAi*Model.Builder` 手動連接模型時，也可以使用相同的掛勾：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```