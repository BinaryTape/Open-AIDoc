# 將 Anthropic 模組遷移至官方 Java SDK

在 `2.0.0-M3` 中，`spring-ai-anthropic` 基於官方的 `com.anthropic:anthropic-java` SDK 進行了重寫，取代了手寫的 `RestClient` / `WebClient` 實作。先前的 `AnthropicApi` 類別是一個擁有 2,300 行程式碼並包含 47 個巢狀 DTO record 的檔案。

新模組是 SDK 之上的輕量配接器（thin adapter），而非平行 API。Spring AI 的價值在於其自身的抽象——`ChatModel`、`ChatClient`、advisors、可觀測性、自動設定（auto-config）——以及跨提供者的功能。當 SDK 已經涵蓋某個關注點（快取控制建模、串流、速率限制處理）時，先前模組的包裝器已被捨棄而非繼續沿用，因此應用程式可以直接使用 SDK 的型別。這保持了較小的接觸面（surface area），並避免隨著 Anthropic 發布新的 SDK 版本而產生偏離。

Maven 座標、`spring-ai-starter-model-anthropic` Boot starter 以及 `spring.ai.anthropic.*` 設定屬性均維持不變。
`ChatClient` API 維持不變。
`ChatModel.call(Prompt)` 與 `ChatModel.stream(Prompt)` 保留其簽章。
`AnthropicChatOptions` 保留所有現有欄位，並為 skills（技能）、web search（網路搜尋）、service tier（服務層級）、inference geo（推論地理位置）和 structured output（結構化輸出）新增了新欄位。

## Anthropic Java SDK 3.x {#anthropic-sdk-3}

Spring AI 現在使用 API 版本為 `2026-10-21` 的 Anthropic Java SDK `3.4.0`。
此升級不需要額外的相依性版本變更。

請從 Java 設定和提示選項（prompt options）中移除 `temperature`、`topP` 和 `topK`，包括明確指定的預設值。
移除對應的 `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p` 和 `spring.ai.anthropic.chat.top-k` 屬性，包括其舊版的 `.options` 別名。
為了保持相容性，Java 方法和 Boot 屬性予以保留但已棄用。
非 null 的取樣值（無論是設定為模型預設值還是請求覆寫值）都會被捨棄，且絕不會傳送至 API。
在建構模型時，以及每個帶有這些值的請求中，都會記錄一條列出被捨棄值的 `WARN` 訊息。
延伸思考（Extended thinking）不再需要設定 `temperature(1.0)`。

API 金鑰現在使用 `Authorization: Bearer` 標頭取代 `X-Api-Key`。
請更新相依於先前標頭的代理伺服器、請求攔截器和標頭允許清單。
覆寫驗證的自訂攔截器現在必須替換 `Authorization`。

直接呼叫 SDK 者必須使用 `addUserMessageOfContentBlockParams` 和 `addAssistantMessageOfContentBlockParams` 來取代其對應的 `OfBlockParams`。
`MessageParam` 現在是特定角色訊息型別的聯合（union），其內容存取子使用 `contentBlockParams`、`asContentBlockParams` 和 `isContentBlockParams`。
`HttpRequest.body()` 以及重新命名的 `RequestOptions.timeout()` 與 `RequestOptions.followRedirects()` 存取子會回傳 `Optional`。
`HttpRequest` builder 需要基礎 URL（base URL）。

有關上游變更，請參閱 [Anthropic API 遷移指南](https://platform.claude.com/docs/en/api/migration-2026-10-21#java)。

## 變更內容 {#_what_changed}

| 領域 | 變更 |
| --- | --- |
| `AnthropicChatModel` 建構 | 移除公用建構函式。請使用 `AnthropicChatModel.builder()`。 |
| `org.springframework.ai.anthropic.api.AnthropicApi` 及其巢狀 DTO | 已移除。若要直接存取 API，請使用 SDK 的 `com.anthropic.client.AnthropicClient`。 |
| `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker`、`CacheEligibilityResolver` | 已從 `org.springframework.ai.anthropic.api`（及 `api.utils`）移至根 `org.springframework.ai.anthropic` 套件。列舉值維持不變。 |
| `CitationDocument` | 重新命名為 `AnthropicCitationDocument`。 |
| `AnthropicCacheType`、`StreamHelper`、`metadata.AnthropicRateLimit` | 已移除且無直接替代品。 |
| 預設 `maxTokens` | 從 `500` 變更為 `4096`。 |
| 傳遞相依性 `com.squareup.okhttp3:okhttp` | 新增，由 `com.anthropic:anthropic-java` 引入。 |

## 若你僅使用 `ChatClient` 或 `ChatModel` {#_if_you_use_only_chatclient_or_chatmodel}

若你的程式碼如下所示，則無需遷移：

```java
@Autowired ChatClient.Builder builder;

String response = builder.build()
    .prompt("Tell me a joke")
    .call()
    .content();
```

自動設定會產生一個連接至新 SDK 實作的 `AnthropicChatModel` Bean。呼叫端程式碼不受影響。

唯一需要注意的行為變更是新的預設 `maxTokens` 值（請參閱[預設 `maxTokens` 現為 4096](#default-max-tokens)）。

## 若你透過程式碼建構 `AnthropicChatModel` {#programmatic-construction}

請將直接使用建構函式的方式替換為 builder：

```java
// 變更前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi,
    AnthropicChatOptions.builder().model("claude-haiku-4-5").maxTokens(2048).build(),
    retryTemplate,
    toolCallingManager);

// 變更後
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(AnthropicChatOptions.builder()
        .model("claude-haiku-4-5")
        .maxTokens(2048)
        .build())
    .toolCallingManager(toolCallingManager)
    .build();
```

此 builder 還接受 `baseUrl`、`timeout`、`maxRetries`、`proxy`、`customHeaders`、`observationRegistry` 和 `observationConvention`。
不再提供 `retryTemplate` builder 方法；重試現在由 SDK 處理（請參閱[重試使用 SDK 的 `maxRetries`，而非 `RetryTemplate`](#retry-behavior)）。

## 若你匯入了快取或引用型別 {#_if_you_imported_cache_or_citation_types}

快取與引用（citation）幫助程式類別已從 `api`（及 `api.utils`）子套件移至根 `org.springframework.ai.anthropic` 套件。
請依下列方式更新匯入：

| 舊匯入 | 新匯入 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy`（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）和 `AnthropicCacheTtl`（`FIVE_MINUTES`、`ONE_HOUR`）的列舉值維持不變。
重新命名後的 `AnthropicCitationDocument` 上仍存在 `plainText(…)`、`pdf(…)` 和 `customContent(…)` 工廠方法。

## 若你直接使用 `AnthropicApi` {#_if_you_used_anthropicapi_directly}

`AnthropicApi`、其巢狀 DTO record 以及 `AnthropicCacheType` 已不復存在。在考慮使用 SDK 用戶端之前，請先評估 `AnthropicChatModel` 是否已涵蓋你的需求。通常它都能滿足，而且你能保留框架的整合功能。

`AnthropicChatModel` 在原生 `AnthropicClient` 之上增加了以下功能：

- 與提供者無關的請求與回應型別（`Prompt`、`ChatResponse`、`Generation`、`Usage`），因此應用程式程式碼無需相依於 `com.anthropic.*`。
- 與 `ToolCallback` 及 `ToolCallingManager` 迴圈整合的工具呼叫（Tool calling），包括自動的多輪執行。
- 將串流實作為 Reactor `Flux<ChatResponse>`，而非 SDK 基於回呼的 `AsyncStreamResponse`。
- 具備策略建模、TTL 控制和 4 中斷點強制執行的 Prompt 快取（`AnthropicCacheOptions`）。
- 在 `ChatResponseMetadata` 下提供四種位置變體的 `Citation`。
- 將 Skills、內建 web search、service tier、inference geo 和 structured output 作為 `AnthropicChatOptions` 欄位，均可透過 `spring.ai.anthropic.chat.*` 進行繫結。
- Spring Boot 自動設定與 Micrometer 觀測（observation）。
- 模型之上的 `ChatClient` 管線（advisors、訊息範本、RAG、對話記憶、結構化輸出轉換器）。
- 提供者可攜性：相同的 `ChatClient` 程式碼可在 OpenAI、Bedrock、Google GenAI 等之間執行。

對於典型的對話用途，請切換至 `AnthropicChatModel.builder()`（請參閱[若你透過程式碼建構 `AnthropicChatModel`](#programmatic-construction)）：

```java
// 變更前
AnthropicApi api = new AnthropicApi(apiKey);
AnthropicApi.ChatCompletionRequest req = new AnthropicApi.ChatCompletionRequest(
    AnthropicApi.ChatModel.CLAUDE_HAIKU_4_5.getValue(),
    List.of(new AnthropicApi.AnthropicMessage(List.of(new AnthropicApi.ContentBlock("hello")), AnthropicApi.Role.USER)),
    null, 1024, null, 0.7, null, null, null, null, false);
ResponseEntity<AnthropicApi.ChatCompletionResponse> resp = api.chatCompletionEntity(req);

// 變更後
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(AnthropicChatOptions.builder()
        .model("claude-haiku-4-5")
        .maxTokens(1024)
        .build())
    .build();
ChatResponse response = chatModel.call(new Prompt("hello"));
```

若你確實需要 `AnthropicChatModel` 未公開的 Anthropic API 接觸面（例如 Beta 端點、Files API、自訂 skills CRUD），請改用 SDK 用戶端。此時你將脫離框架——無法享有可觀測性、提供者中立性以及 `ChatClient` 管線：

```java
import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.Model;

AnthropicClient client = AnthropicOkHttpClient.builder().apiKey(apiKey).build();
MessageCreateParams params = MessageCreateParams.builder()
    .model(Model.CLAUDE_HAIKU_4_5)
    .maxTokens(1024)
    .addUserMessage("hello")
    .build();
com.anthropic.models.messages.Message message = client.messages().create(params);
```

手寫的 record 型別在 SDK 的 `com.anthropic.models.messages.*` 下有直接對應的項目：

| 移除的型別（舊版 `AnthropicApi.*`） | SDK 替代項目（`com.anthropic.models.messages.*`） |
| --- | --- |
| `ChatCompletionRequest` | `MessageCreateParams` |
| `ChatCompletionResponse` | `Message` |
| `AnthropicMessage` | `MessageParam` |
| `ContentBlock` | `ContentBlock`（密封聯合：`TextBlock`、`ToolUseBlock`、`ThinkingBlock`、`RedactedThinkingBlock`、`ServerToolUseBlock`、`WebSearchToolResultBlock`、`ContainerUploadBlock`……） |
| `Tool` | `Tool` |
| `ToolChoiceAuto` / `ToolChoiceAny` / `ToolChoiceTool` / `ToolChoiceNone` | `ToolChoice`（具有 `ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool`、`ToolChoiceNone` 變體的密封聯合） |
| `Source` (image / PDF media) | `Base64ImageSource`、`UrlImageSource`、`Base64PdfSource`、`UrlPdfSource` |
| `MessageStartEvent`、`ContentBlockStartEvent`、`ContentBlockDeltaEvent`、`MessageDeltaEvent`…… | `RawMessageStreamEvent`（密封聯合） |

::: info
`ToolUseBlock.input()` 回傳的是 SDK 的 `JsonValue`，而非 JSON 字串。在 `JsonValue` 上呼叫 `.toString()` 會產生看似 JSON 但實際上不是的 Java Map 語法（`{key=value}`）。請使用 `JsonValue.Visitor<T>` 遍歷它，或透過 Jackson 序列化以取得真正的 JSON 字串。
:::

## 移除以改用 SDK 等效項目 {#_removed_in_favor_of_sdk_equivalents}

這些型別被捨棄是因為 SDK 已經公開了相同的概念。請直接使用 SDK 型別。

| 移除的項目 | 改為使用 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheType` | `com.anthropic.models.messages.CacheControlEphemeral`。舊列舉僅包含常值 `ephemeral`，這也是 API 支援的唯一快取控制型別。 |
| `org.springframework.ai.anthropic.api.StreamHelper` | `com.anthropic.core.http.AsyncStreamResponse<RawMessageStreamEvent>`。`StreamHelper` 是舊版 `WebClient` 串流路徑中用於合併 SSE 的內部幫助程式；SDK 現在原生提供串流事件，而 Spring AI 在內部將它們橋接至 Reactor `Flux`。呼叫 `ChatModel.stream(Prompt)` 的程式碼不受影響。 |
| `org.springframework.ai.anthropic.metadata.AnthropicRateLimit` | `com.anthropic.errors.RateLimitException`（在重試耗盡後由 SDK 擲出），以及 SDK 回應物件上的標頭。請將從 `ChatResponseMetadata` 讀取速率限制元資料的程式碼替換為例外處理。 |

## 行為變更 {#_behavior_changes}

### Prompt 層級選項不再與模型預設值合併 {#prompt-option-merging}

先前的模組透過 `ModelOptionsUtils.copyToTarget(…)` 和 `ModelOptionsUtils.merge(…)` 將 Prompt 層級的 `AnthropicChatOptions` 合併至模型層級的預設值中，因此 `model`、`stopSequences` 和任何其他未設定的欄位都會從模型的預設值填入：

```java
// 變更前：僅設定 maxTokens；model + stopSequences 繼承自預設值。
Prompt prompt = new Prompt(
    "Tell me a joke",
    AnthropicChatOptions.builder().maxTokens(2048).build());
chatModel.call(prompt);
```

新模組不再進行合併。
Prompt 層級的選項執行個體會依原樣使用；若該 Prompt 沒有選項，則使用模型預設值。

```java
// 變更後：Prompt 層級的選項必須是「完整」的，或為 null。
Prompt prompt = new Prompt(
    "Tell me a joke",
    chatModel.getOptions().mutate().maxTokens(2048).build());
chatModel.call(prompt);
```

這是 [升級至 2.0.0-M5 — ChatOptions 處理](../../upgrade-notes.md#upgrading-to-2-0-0-M5) 中更廣泛變更的向前移植（forward port），已提早套用於 Anthropic。
`ChatClient` 在傳送至模型之前會執行自己的合併，因此使用 `ChatClient` 的呼叫者不受影響。

### 預設 `maxTokens` 現為 4096 {#default-max-tokens}

`AnthropicChatOptions` 將 `maxTokens` 的預設值設為 `4096`，而非 `500`。
先前的預設值經常截斷回應；新值與其他 Spring AI chat 模組一致。

若你依賴 `500` 來限制成本，請明確設定：

```properties
spring.ai.anthropic.chat.max-tokens=500
```

### 重試使用 SDK 的 `maxRetries`，而非 `RetryTemplate` {#retry-behavior}

先前的模組在其建構函式中接受 Spring Retry 的 `RetryTemplate`。
重試現在由 SDK 處理，並透過 `maxRetries`（預設為 `2`）進行設定：

```properties
spring.ai.anthropic.max-retries=5
```

任何專門為 Anthropic 模組裝配的 `RetryTemplate` Bean 都可以移除。
若需更細緻的控制，請透過自訂的 `AnthropicSetup` 來設定 SDK 用戶端。

### 串流思考事件 {#_streaming_thinking_events}

有兩項變更會影響訂閱原始 `Flux<ChatResponse>` 串流的使用者（而非讓 `ChatClient` 或 `MessageAggregator` 將其折疊）：

每個串流區塊現在攜帶一個 `MessagePart`，並標記了其所屬內容區塊的索引（`StreamingParts.partIndex`），對於增量，還標記了 `StreamingParts.isPartial`。
SDK 將思考文字及其簽章作為分開的事件提供，而模組也以這種方式轉發：包含思考文字的部分 `ReasoningPart`，接著是僅包含簽章負載的部分 `ReasoningPart`，然後是作為部分 `TextPart` 的文字增量。
`MessageAggregator` 和 `ChatClient` 內建的聚合會合併每個區塊的各個部分，並依區塊順序重建訊息。

串流區塊結構的完整組合：

| 區塊 | 區塊訊息攜帶 |
| --- | --- |
| 思考文字增量 | 在區塊索引處的部分 `ReasoningPart(text)`；`getText()` 為空 |
| 思考簽章增量 | 包含空文字與 `OpaquePayload("anthropic", "signature", …)` 的部分 `ReasoningPart` |
| 遮蔽思考區塊（Redacted thinking block） | 不含文字且包含 `OpaquePayload("anthropic", "redacted_thinking", …)` 的完整 `ReasoningPart` |
| 伺服器工具使用或結果、容器上傳 | 包含區塊 JSON 的完整 `UnknownPart`，在區塊停止時發出 |
| 文字增量 | 在區塊索引處的部分 `TextPart`；`getText()` 回傳增量 |
| 最終區塊（`message_delta`） | 在各自區塊索引處的完整 `ToolCallPart`、完成原因（finish reason）與使用量（usage）；`getText()` 為空 |
| 同步思考區塊（非串流） | 一個 `Generation`，其訊息依區塊順序包含 `ReasoningPart`、`TextPart` 和 `ToolCallPart` |

在一個版本過渡期內，思考、簽章和遮蔽區塊也會攜帶先前的元資料鍵值：`properties.thinking = true`、`properties.thinkingText`、`properties.signature` 和 `properties.data`。
它們已被棄用且將被移除；請改為讀取 parts。
非串流回應不再為每個思考區塊發出一個 `Generation`，也不再發出 `signature` 和 `data` 元資料鍵值。

### Prompt 快取變更 {#_prompt_caching_changes}

若你設定了 `AnthropicCacheOptions`，需要了解以下三種行為：

- **4 中斷點限制是在 Spring AI 中強制執行的，而非在 API 端。** Anthropic 允許每次請求最多 4 個快取中斷點。先前模組直接傳遞標記，讓 API 拒絕超額部分。`CacheBreakpointTracker` 現在會持續計數，並靜默略過超過 4 個的增加項，同時記錄一次 `WARN`。最容易達到上限的情況是 `SYSTEM_AND_TOOLS` 與多區塊系統快取及引用文件相結合。先前因 API 錯誤而失敗的請求現在可能會以減少快取的方式成功，因此升級後請檢查你的快取命中率。
- **`AnthropicCacheStrategy.NONE` 表示「未設定」，而非「已停用」。** 在 Prompt 層級設定 `NONE` 會回退至模型預設值。若要在模型預設開啟快取時將其關閉，請建構第二個以 `AnthropicCacheOptions.disabled()` 作為其預設值的 `AnthropicChatModel`。
- **工具快取 TTL 取自 `MessageType.SYSTEM`。** 無論何種策略，`resolveToolCacheControl` 都會查詢 `messageTypeTtl(MessageType.SYSTEM)`。設定 `messageTypeTtl(MessageType.USER, ONE_HOUR)` 對工具快取沒有任何影響。

### 引用文件一致性在用戶端進行驗證 {#_citation_document_consistency_is_validated_client_side}

Anthropic API 要求在單一請求中，每個包含引用設定的 `DocumentBlockParam` 都必須共用相同的 `citations.enabled` 值。
`AnthropicChatOptions.validateCitationConsistency()` 現在會強制執行此規則，並在傳送請求前擲出 `IllegalArgumentException`。先前的模組則是讓 API 回傳 HTTP 400。
混合使用啟用和停用引用文件的測試或呼叫點，現在將在建置期（build time）失敗，而非在網路呼叫時失敗。

## 新增 OkHttp 傳遞相依性 {#_new_okhttp_transitive_dependency}

`com.anthropic:anthropic-java` 引入了 `com.squareup.okhttp3:okhttp`。
大多數應用程式不會注意到這點；若你有嚴格的相依性聚合（dependency-convergence）規則或既有的 OkHttp 版本鎖定（pin），可能需要新增 `<dependencyManagement>` 項目。

## 新功能 {#_new_capabilities}

此次遷移還啟用了數個 Anthropic 功能。完整參考請參閱 [Anthropic Chat](./anthropic-chat.md)。

- 原生 skills（`AnthropicSkill`、`AnthropicSkillContainer`）。
- 內建網路搜尋工具（`AnthropicWebSearchTool`）。
- 服務層級選擇（`AnthropicServiceTier`）。
- 用於資料落地（data residency）的推論地理位置（`us`、`eu`）。
- 透過 `JsonOutputFormat` 與 `Effort` 實現的原生結構化輸出（需要 `claude-sonnet-4-6` 或更新版本）。
- 延伸思考顯示模式（摘要 / 略過）。
- 具有四種位置變體的 `Citation` 型別（`CHAR_LOCATION`、`PAGE_LOCATION`、`CONTENT_BLOCK_LOCATION`、`WEB_SEARCH_RESULT_LOCATION`）。
- `AnthropicChatOptions#httpHeaders` 上的各請求專屬 HTTP 標頭，與 `AbstractAnthropicOptions` 上用戶端層級的 `customHeaders` 不同。`customHeaders` 在用戶端上設定一次並套用至每個請求；`httpHeaders` 針對每個 `Prompt` 設定，並在請求組建階段合併。適用於請求追蹤、Beta API 切換與路由。

## 靜默失敗的情況 {#_things_that_fail_silently}

編譯錯誤很容易發現。但以下情況不會擲出例外，而是會產生不同的輸出。

- **部分 Prompt 層級選項。** `new Prompt(text, AnthropicChatOptions.builder().maxTokens(2048).build())` 不再從模型預設值繼承 `model`、`stopSequences` 等（請參閱 [Prompt 層級選項不再與模型預設值合併](#prompt-option-merging)）。沒有編譯錯誤，也沒有例外；請求會以不同的值執行。若升級後輸出產生偏離且你直接呼叫 `ChatModel`，請先檢查此處。
- 若升級後成本攀升，請檢查你是否先前依賴舊的 `500` token `maxTokens` 預設值來限制回應長度。
- **超過四個的快取中斷點會被捨棄。** 將多區塊系統快取與工具及引用文件疊加使用時，可能會超過 Anthropic 的 4 個中斷點上限。`CacheBreakpointTracker` 會略過多餘的部分並記錄一次 `WARN`。快取命中率會下降，但不會產生錯誤。
- 升級後大部分的編譯錯誤都源自於陳舊的 `org.springframework.ai.anthropic.api.AnthropicCache*` 匯入。在整個專案中執行尋找並取代即可解決。