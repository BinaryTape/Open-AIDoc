# 將 Anthropic 模組遷移至官方 Java SDK

在 `2.0.0-M3` 中，`spring-ai-anthropic` 基於官方的 `com.anthropic:anthropic-java` SDK 進行了重寫，取代了手動編寫的 `RestClient` / `WebClient` 實作。
原先的 `AnthropicApi` 類別是一個擁有 2,300 行程式碼且包含 47 個巢狀 DTO record 的檔案。

新模組是建立在 SDK 之上的輕量配接器（thin adapter），而非並行的 API。
Spring AI 的價值在於其本身的抽象層——`ChatModel`、`ChatClient`、advisors、可觀察性（observability）、自動設定（auto-config）——以及跨提供者運作的功能。
在 SDK 已經涵蓋特定關注點（快取控制模型、串流、速率限制處理）之處，舊模組的包裝函式已被捨棄而非繼續沿用，因此應用程式會直接使用 SDK 的型別。
這縮小了外露的 API 範圍，並避免隨著 Anthropic 發佈新的 SDK 版本而產生偏差。

Maven 座標、`spring-ai-starter-model-anthropic` Boot starter 以及 `spring.ai.anthropic.*` 設定屬性皆維持不變。
`ChatClient` API 維持不變。
`ChatModel.call(Prompt)` 與 `ChatModel.stream(Prompt)` 保留原有的方法簽章。
`AnthropicChatOptions` 保留所有現有欄位，並新增了 skills、網路搜尋、服務層級（service tier）、推論地理位置（inference geo）以及結構化輸出等新欄位。

## Anthropic Java SDK 3.x {#anthropic-sdk-3}

Spring AI 目前使用 Anthropic Java SDK `3.8.0`，API 版本為 `2026-10-21`。
此次升級無需進行額外的相依性版本變更。

請從 Java 配置與 prompt 選項中移除 `temperature`、`topP` 和 `topK`，包含明確設定的預設值。
同時移除對應的 `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p` 與 `spring.ai.anthropic.chat.top-k` 屬性，包括其舊版的 `.options` 別名。
為了保持相容性，Java 方法和 Boot 屬性仍被保留但已標記為棄用。
無論是作為模型預設值還是請求覆寫值，非 null 的取樣值都會被丟棄，絕不會傳送至 API。
在建構模型以及處理每個帶有這些值的請求時，會記錄一條列出被丟棄值的 `WARN` 訊息。
擴展思考（Extended thinking）不再需要設定 `temperature(1.0)`。

API 金鑰現在使用 `Authorization: Bearer` 標頭，而非 `X-Api-Key`。
請更新依賴於舊標頭的代理伺服器、請求攔截器以及標頭允許清單（allowlist）。
覆寫驗證的自訂攔截器現在必須替換 `Authorization`。

直接呼叫 SDK 的呼叫端必須使用 `addUserMessageOfContentBlockParams` 與 `addAssistantMessageOfContentBlockParams`，而非其對應的 `OfBlockParams`。
`MessageParam` 現在是特定角色訊息型別的聯合（union），其內容存取子使用 `contentBlockParams`、`asContentBlockParams` 以及 `isContentBlockParams`。
`HttpRequest.body()` 以及更名後的 `RequestOptions.timeout()` 和 `RequestOptions.followRedirects()` 存取子會傳回 `Optional`。
`HttpRequest` 建構器需要一個基礎 URL（base URL）。

有關上游變更，請參閱 [Anthropic API 遷移指南](https://platform.claude.com/docs/en/api/migration-2026-10-21#java)。

## 變更內容 {#_what_changed}

| 領域 | 變更 |
| --- | --- |
| `AnthropicChatModel` 建構 | 移除了公開建構函式。請使用 `AnthropicChatModel.builder()`。 |
| `org.springframework.ai.anthropic.api.AnthropicApi` 及其巢狀 DTO | 已移除。若要直接存取 API，請使用 SDK 的 `com.anthropic.client.AnthropicClient`。 |
| `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker`、`CacheEligibilityResolver` | 從 `org.springframework.ai.anthropic.api`（及 `api.utils`）移至根套件 `org.springframework.ai.anthropic`。列舉值維持不變。 |
| `CitationDocument` | 更名為 `AnthropicCitationDocument`。 |
| `AnthropicCacheType`、`StreamHelper`、`metadata.AnthropicRateLimit` | 已移除，且無直接替代品。 |
| 預設 `maxTokens` | 由 `500` 改為 `4096`。 |
| 傳遞相依性 `com.squareup.okhttp3:okhttp` | 新增，由 `com.anthropic:anthropic-java` 引入。 |

## 若你僅使用 `ChatClient` 或 `ChatModel` {#_if_you_use_only_chatclient_or_chatmodel}

若你的程式碼如下所示，則無需進行遷移：

```java
@Autowired ChatClient.Builder builder;

String response = builder.build()
    .prompt("Tell me a joke")
    .call()
    .content();
```

自動設定會產生一個連接至新版 SDK 實作的 `AnthropicChatModel` bean。
呼叫端的程式碼不受影響。

唯一需要注意的行為變更是新的預設 `maxTokens` 值（請參閱[預設 `maxTokens` 現為 4096](#default-max-tokens)）。

## 若你以程式設計方式建構 `AnthropicChatModel` {#programmatic-construction}

請使用 builder 取代直接呼叫建構函式：

```java
// 之前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi,
    AnthropicChatOptions.builder().model("claude-haiku-4-5").maxTokens(2048).build(),
    retryTemplate,
    toolCallingManager);

// 之後
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .apiKey(apiKey)
        .model("claude-haiku-4-5")
        .maxTokens(2048)
        .build())
    .toolCallingManager(toolCallingManager)
    .build();
```

options builder 還接受 `baseUrl`、`timeout`、`maxRetries`、`proxy` 和 `customHeaders`。
model builder 接受 `observationRegistry`，且模型上的 `setObservationConvention(…)` 可設定自訂的觀察慣例（observation convention）。
目前已沒有 `retryTemplate` builder 方法；重試機制現在由 SDK 處理（請參閱[重試機制使用 SDK 的 `maxRetries`，而非 `RetryTemplate`](#retry-behavior)）。

## 若你匯入了快取或引用型別 {#_if_you_imported_cache_or_citation_types}

快取與引用（citation）幫助程式類別已從 `api`（及 `api.utils`）子套件移至根套件 `org.springframework.ai.anthropic`。
請依照以下方式更新匯入：

| 舊匯入 | 新匯入 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy`（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）與 `AnthropicCacheTtl`（`FIVE_MINUTES`、`ONE_HOUR`）的列舉值維持不變。
更名後的 `AnthropicCitationDocument` 上仍然存在 `plainText(…)`, `pdf(…)`, 與 `customContent(…)` 工廠方法。

## 若你直接使用 `AnthropicApi` {#_if_you_used_anthropicapi_directly}

`AnthropicApi`、其巢狀 DTO record 以及 `AnthropicCacheType` 已被移除。
在考慮使用 SDK 用戶端之前，請先確認 `AnthropicChatModel` 是否能滿足你的需求。
通常它是可以滿足的，並且能保留架構整合的優勢。

`AnthropicChatModel` 在原始 `AnthropicClient` 之上增加了以下功能：

- 提供者無關（provider-neutral）的請求與回應型別（`Prompt`、`ChatResponse`、`Generation`、`Usage`），讓應用程式程式碼不依賴於 `com.anthropic.*`。
- 與 `ToolCallback` 及 `ToolCallingManager` 迴圈整合的工具呼叫（Tool calling），包含自動多輪執行。
- 採用 Reactor `Flux<ChatResponse>` 進行串流，而非 SDK 基於回呼的 `AsyncStreamResponse`。
- 具備策略建模、TTL 控制以及 4 個中斷點限制強制執行的 Prompt 快取（`AnthropicCacheOptions`）。
- 於 `ChatResponseMetadata` 下提供四種位置變體呈現的 `Citation`。
- 將 skills、內建網路搜尋、服務層級、推論地理位置以及結構化輸出作為 `AnthropicChatOptions` 欄位，均可透過 `spring.ai.anthropic.chat.*` 進行繫結。
- Spring Boot 自動設定與 Micrometer 觀察功能。
- 模型之上的 `ChatClient` 管線（advisors、訊息範本、RAG、對話記憶、結構化輸出轉換器）。
- 提供者可攜性：相同的 `ChatClient` 程式碼可直接在 OpenAI、Bedrock、Google GenAI 等平台上執行。

對於一般的對話使用情境，請改用 `AnthropicChatModel.builder()`（請參閱[若你以程式設計方式建構 `AnthropicChatModel`](#programmatic-construction)）：

```java
// 之前
AnthropicApi api = new AnthropicApi(apiKey);
AnthropicApi.ChatCompletionRequest req = new AnthropicApi.ChatCompletionRequest(
    AnthropicApi.ChatModel.CLAUDE_HAIKU_4_5.getValue(),
    List.of(new AnthropicApi.AnthropicMessage(List.of(new AnthropicApi.ContentBlock("hello")), AnthropicApi.Role.USER)),
    null, 1024, null, 0.7, null, null, null, null, false);
ResponseEntity<AnthropicApi.ChatCompletionResponse> resp = api.chatCompletionEntity(req);

// 之後
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .apiKey(apiKey)
        .model("claude-haiku-4-5")
        .maxTokens(1024)
        .build())
    .build();
ChatResponse response = chatModel.call(new Prompt("hello"));
```

若你確實需要使用 `AnthropicChatModel` 未公開的 Anthropic API 功能（例如 Beta 端點、檔案 API、自訂 skills CRUD），請降級使用 SDK 用戶端。
但此時你將脫離架構的保護範圍——沒有可觀察性、缺乏提供者中立性，且無法使用 `ChatClient` 管線：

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

手動編寫的 record 型別在 SDK 中的 `com.anthropic.models.messages.*` 套件下都有直接對應項：

| 已移除型別（舊 `AnthropicApi.*`） | SDK 替代品（`com.anthropic.models.messages.*`） |
| --- | --- |
| `ChatCompletionRequest` | `MessageCreateParams` |
| `ChatCompletionResponse` | `Message` |
| `AnthropicMessage` | `MessageParam` |
| `ContentBlock` | `ContentBlock`（密封聯合：`TextBlock`、`ToolUseBlock`、`ThinkingBlock`、`RedactedThinkingBlock`、`ServerToolUseBlock`、`WebSearchToolResultBlock`、`ContainerUploadBlock`……） |
| `Tool` | `Tool` |
| `ToolChoiceAuto` / `ToolChoiceAny` / `ToolChoiceTool` / `ToolChoiceNone` | `ToolChoice`（具有 `ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool`、`ToolChoiceNone` 變體的密封聯合） |
| `Source`（圖片 / PDF 媒體） | `Base64ImageSource`、`UrlImageSource`、`Base64PdfSource`、`UrlPdfSource` |
| `MessageStartEvent`、`ContentBlockStartEvent`、`ContentBlockDeltaEvent`、`MessageDeltaEvent`…… | `RawMessageStreamEvent`（密封聯合） |

::: info
`ToolUseBlock.input()` 傳回的是 SDK 的 `JsonValue`，而非 JSON 字串。
在 `JsonValue` 上呼叫 `.toString()` 會產生看似 JSON 但實際上是 Java Map 語法（`{key=value}`）的字串。
請使用 `JsonValue.Visitor<T>` 進行遍歷，或透過 Jackson 進行序列化以取得真正的 JSON 字串。
:::

## 移除並改用 SDK 等效項目 {#_removed_in_favor_of_sdk_equivalents}

由於 SDK 已公開相同的概念，這些型別已被移除。
請直接使用 SDK 型別。

| 已移除項目 | 替代方案 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheType` | `com.anthropic.models.messages.CacheControlEphemeral`。舊的列舉只包含常值 `ephemeral`，這也是 API 目前唯一支援的快取控制型別。 |
| `org.springframework.ai.anthropic.api.StreamHelper` | `com.anthropic.core.http.AsyncStreamResponse<RawMessageStreamEvent>`。`StreamHelper` 是舊版 `WebClient` 串流路徑中用於合併內部 SSE 的幫助程式；SDK 現在原生提供串流事件，Spring AI 會在內部將其橋接至 Reactor `Flux`。呼叫 `ChatModel.stream(Prompt)` 的程式碼不受影響。 |
| `org.springframework.ai.anthropic.metadata.AnthropicRateLimit` | `com.anthropic.errors.RateLimitException`（在重試耗盡後由 SDK 擲出），加上 SDK 回應物件上的標頭。請將從 `ChatResponseMetadata` 讀取速率限制中繼資料的程式碼替換為例外處理。 |

## 行為變更 {#_behavior_changes}

### Prompt 層級選項不再與模型預設值合併 {#prompt-option-merging}

先前的模組會透過 `ModelOptionsUtils.copyToTarget(…)` 和 `ModelOptionsUtils.merge(…)`，將 Prompt 層級的 `AnthropicChatOptions` 合併到模型層級預設值中，因此 `model`、`stopSequences` 和任何其他未設定的欄位都會從模型的預設值填入：

```java
// 之前：僅設定 maxTokens；model 與 stopSequences 繼承自預設值。
Prompt prompt = new Prompt(
    "Tell me a joke",
    AnthropicChatOptions.builder().maxTokens(2048).build());
chatModel.call(prompt);
```

新模組不再執行合併。
Prompt 層級的選項實例會直接原樣使用；若 Prompt 沒有選項，則會使用模型預設值。

```java
// 之後：Prompt 層級的選項必須是「完整的」，或者為 null。
Prompt prompt = new Prompt(
    "Tell me a joke",
    chatModel.getOptions().mutate().maxTokens(2048).build());
chatModel.call(prompt);
```

這是 [升級至 2.0.0-M5 — ChatOptions 處理](./spring-ai-2-0.md) 中更廣泛變更的前向移植（forward port），已提早套用於 Anthropic。
`ChatClient` 在傳遞至模型之前會自行執行合併，因此使用 `ChatClient` 的呼叫端不受影響。

### 預設 `maxTokens` 現為 4096 {#default-max-tokens}

`AnthropicChatOptions` 將 `maxTokens` 的預設值從 `500` 改為 `4096`。
先前的預設值經常截斷回應；新值與其他 Spring AI 對話模組一致。

若你過去依賴 `500` 來限制成本，請明確設定該值：

```properties
spring.ai.anthropic.chat.max-tokens=500
```

### 重試機制使用 SDK 的 `maxRetries`，而非 `RetryTemplate` {#retry-behavior}

先前的模組在其建構函式中接受 Spring Retry 的 `RetryTemplate`。
重試現在由 SDK 處理，並透過 `maxRetries`（預設為 `2`）進行設定：

```properties
spring.ai.anthropic.max-retries=5
```

任何專為 Anthropic 模組裝配的 `RetryTemplate` bean 均可移除。
若需要更精細的控制，請透過自訂的 `AnthropicSetup` 來設定 SDK 用戶端。

### 串流思考事件 {#_streaming_thinking_events}

有兩項變更會影響訂閱原始 `Flux<ChatResponse>` 串流的使用者（而非讓 `ChatClient` 或 `MessageAggregator` 進行摺疊彙總的情況）。

現在每個串流區塊（chunk）都會攜帶一個 `MessagePart`，並標記其所屬內容區塊的索引（`StreamingParts.partIndex`），若是增量更新（delta），則會標記 `StreamingParts.isPartial`。
SDK 會將思考文字及其簽章作為獨立事件傳遞，且模組也會以這種方式轉發：首先是帶有思考文字的局部 `ReasoningPart`，接著是僅包含簽章負載的局部 `ReasoningPart`，最後是作為局部 `TextPart` 的文字 delta。
`MessageAggregator` 與 `ChatClient` 的內建彙總功能會合併每個區塊的各個部分，並按區塊順序重建訊息。

串流區塊結構的完整組合如下：

| 區塊 | 區塊訊息攜帶內容 |
| --- | --- |
| 思考文字 delta | 位於區塊索引處的局部 `ReasoningPart(text)`；`getText()` 為空 |
| 思考簽章 delta | 帶有空文字與 `OpaquePayload("anthropic", "signature", …)` 的局部 `ReasoningPart` |
| 遮蔽思考區塊（Redacted thinking block） | 不帶文字且帶有 `OpaquePayload("anthropic", "redacted_thinking", …)` 的完整 `ReasoningPart` |
| 伺服器工具使用或結果、容器上傳 | 包含區塊 JSON 的完整 `UnknownPart`，於區塊停止時發出 |
| 文字 delta | 位於區塊索引處的局部 `TextPart`；`getText()` 傳回 delta 內容 |
| 最終區塊（`message_delta`） | 位於其區塊索引處的完整 `ToolCallPart`、結束原因（finish reason）與用量；`getText()` 為空 |
| 同步思考區塊（非串流） | 單一 `Generation`，其訊息依區塊順序包含 `ReasoningPart`、`TextPart` 及 `ToolCallPart` |

在一個過渡版本中，思考、簽章與遮蔽區塊仍會攜帶先前的中繼資料索引鍵 `properties.thinking = true`、`properties.thinkingText`、`properties.signature` 與 `properties.data`。
這些已被標記為棄用並將在未來移除；請改為讀取 parts。
非串流回應不再為每個思考區塊發出一個 `Generation`，也不再發出 `signature` 與 `data` 中繼資料索引鍵。

### Prompt 快取變更 {#_prompt_caching_changes}

若你設定了 `AnthropicCacheOptions`，請注意以下三種行為：

- **4 個中斷點的限制是在 Spring AI 端強制執行，而非由 API 端處理。** Anthropic 每個請求最多允許 4 個快取中斷點。
  先前的模組會直接傳遞標記，並讓 API 拒絕超額的請求。
  `CacheBreakpointTracker` 現在會持續計數並靜默跳過超過 4 個的添加項目，同時記錄一次 `WARN`。
  最容易觸及上限的情況是將 `SYSTEM_AND_TOOLS` 與多區塊系統快取及引用文件合併使用。
  先前會因 API 錯誤而失敗的請求，現在可能會在快取減少的情況下成功執行，因此升級後請檢查你的快取命中率。
- **`AnthropicCacheStrategy.NONE` 代表「未設定」，而非「停用」。** 在 Prompt 層級設定 `NONE` 會回退至模型預設值。
  若要在模型預設開啟快取時將其關閉，請建構第二個以 `AnthropicCacheOptions.disabled()` 作為預設值的 `AnthropicChatModel`。
- **工具快取的 TTL 取自 `MessageType.SYSTEM`。** 無論採用何種策略，`resolveToolCacheControl` 都會查詢 `messageTypeTtl(MessageType.SYSTEM)`。
  設定 `messageTypeTtl(MessageType.USER, ONE_HOUR)` 對工具快取沒有任何效果。

### 引用文件的一致性改由用戶端驗證 {#_citation_document_consistency_is_validated_client_side}

Anthropic API 要求單一請求中所有帶有引用設定的 `DocumentBlockParam` 必須共享相同的 `citations.enabled` 值。
`AnthropicChatOptions.validateCitationConsistency()` 現在會強制執行這項規則，並在發送請求前擲出 `IllegalArgumentException`。
先前的模組則是直接讓 API 傳回 HTTP 400。
混用啟用與停用引用文件的測試或呼叫點，現在會在建置階段（build time）失敗，而非在網路呼叫時失敗。

## 新增 OkHttp 傳遞相依性 {#_new_okhttp_transitive_dependency}

`com.anthropic:anthropic-java` 引入了 `com.squareup.okhttp3:okhttp`。
大多數應用程式不會受到影響；若你有嚴格的相依性聚合（dependency-convergence）規則或已固定了 OkHttp 版本，可能需要新增 `<dependencyManagement>` 項目。

## 新功能 {#_new_capabilities}

此次遷移同時啟用了多項 Anthropic 功能。
完整參考文件請參閱 [Anthropic 對話](../integrations/models/anthropic/chat.md)。

- 原生 skills（`AnthropicSkill`、`AnthropicSkillContainer`）。
- 內建網路搜尋工具（`AnthropicWebSearchTool`）。
- 服務層級選擇（`AnthropicServiceTier`）。
- 資料落地（data residency）的推論地理位置（`us`、`eu`）。
- 透過 `JsonOutputFormat` 與 `Effort` 實現原生結構化輸出（需要 `claude-sonnet-4-6` 或更新版本）。
- 擴展思考顯示模式（摘要 / 略過）。
- 具備四種位置變體的 `Citation` 型別（`CHAR_LOCATION`、`PAGE_LOCATION`、`CONTENT_BLOCK_LOCATION`、`WEB_SEARCH_RESULT_LOCATION`）。
- `AnthropicChatOptions#httpHeaders` 支援單次請求層級的 HTTP 標頭，與 `AbstractAnthropicOptions` 上用戶端層級的 `customHeaders` 有所區別。
  `customHeaders` 在用戶端上設定一次並套用至每個請求；`httpHeaders` 則是針對每個 `Prompt` 個別設定，並在建構請求時合併。
  適用於請求追蹤、Beta API 切換開關以及路由設定。

## 靜默失敗的情況 {#_things_that_fail_silently}

編譯錯誤很容易發現與處理。
但以下情況不會擲出例外，而是會產生不同的輸出結果：

- **部分設定的 Prompt 層級選項。** `new Prompt(text, AnthropicChatOptions.builder().maxTokens(2048).build())` 不再從模型預設值繼承 `model`、`stopSequences` 等（請參閱 [Prompt 層級選項不再與模型預設值合併](#prompt-option-merging)）。
  這不會產生編譯錯誤，也不會擲出例外；請求將直接以不同的值執行。
  若升級後輸出產生偏差且你有直接呼叫 `ChatModel`，請優先檢查此處。
- 若升級後成本增加，請檢查是否過去依賴舊有的 `500` token `maxTokens` 預設值來限制回應長度。
- **快取中斷點超過四個時會被丟棄。** 將多區塊系統快取與工具及引用文件堆疊使用可能會超出 Anthropic 的 4 個中斷點上限。
  `CacheBreakpointTracker` 會略過多餘的中斷點並記錄一次 `WARN`。
  這會導致快取命中率下降而不會引發錯誤。
- 殘留的舊版 `org.springframework.ai.anthropic.api.AnthropicCache*` 匯入是升級後大多數編譯錯誤的來源。
  在專案範圍內進行搜尋與取代即可修正此問題。