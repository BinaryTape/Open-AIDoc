# Anthropic Chat

Spring AI 透過官方的 [Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java) 支援 Anthropic 的 Claude 模型，讓你能透過 Anthropic 的 API 存取 Claude。

## 先決條件 {#_prerequisites}

在 [Anthropic Console](https://console.anthropic.com/) 建立帳戶，並在 [API Keys 頁面](https://console.anthropic.com/settings/keys) 產生 API 金鑰。

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈於 Maven Central 和 Spring Snapshot 儲存庫。
請參閱[構件儲存庫](../../getting-started.md#artifact-repositories)章節，將這些儲存庫新增至你的建置系統中。

為了協助相依性管理，Spring AI 提供了一個 BOM（物料清單），以確保在整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置系統中。

## 自動組態 {#_auto_configuration}

Spring Boot 自動組態可透過 `spring-ai-starter-model-anthropic` starter 取得。

**Maven**

將其新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

**Gradle**

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-anthropic'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### 組態屬性 {#_configuration_properties}

使用 `spring.ai.anthropic.*` 屬性來設定 Anthropic 連線與聊天選項：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.anthropic.api-key` | Anthropic API 金鑰 | - |
| `spring.ai.anthropic.base-url` | API 基礎 URL | `https://api.anthropic.com` |
| `spring.ai.anthropic.timeout` | 啟動時寫入共用 HTTP 用戶端的建構期預設逾時時間。可透過在 `ChatClient` 或個別請求的提示詞選項上設定 `AnthropicChatOptions.timeout()` 來覆寫每次呼叫的逾時設定。 | `60s` |
| `spring.ai.anthropic.max-retries` | 失敗請求的最大重試次數 | `2` |
| `spring.ai.anthropic.custom-headers.*` | 要新增至所有 Anthropic 用戶端請求的自訂 HTTP 標頭 | - |
| `spring.ai.anthropic.chat.model` | 模型名稱 | `claude-haiku-4-5` |
| `spring.ai.anthropic.chat.max-tokens` | 最大 token 數 | `4096` |
| `spring.ai.anthropic.chat.temperature` | 已棄用並會伴隨 `WARN` 記錄被忽略；請移除此屬性。 | - |
| `spring.ai.anthropic.chat.top-p` | 已棄用並會伴隨 `WARN` 記錄被忽略；請移除此屬性。 | - |
| `spring.ai.anthropic.chat.top-k` | 已棄用並會伴隨 `WARN` 記錄被忽略；請移除此屬性。 | - |
| `spring.ai.anthropic.chat.cache-options.strategy` | 要使用的快取策略 | `NONE` |
| `spring.ai.anthropic.chat.cache-options.multi-block-system-caching` | 為每個系統訊息使用獨立的區塊 | `false` |
| `spring.ai.anthropic.chat.http-headers` | 傳遞給個別 API 呼叫的個別請求 HTTP 標頭。 | - |
| `spring.ai.anthropic.chat.inference-geo` | 處理請求的地理區域（`us` 或 `eu`） | - |
| `spring.ai.anthropic.chat.web-search-tool.max-uses` | 每次請求的最大 Web 搜尋次數 | - |
| `spring.ai.anthropic.chat.web-search-tool.allowed-domains` | 限制搜尋結果的網域名稱清單（以逗號分隔） | - |
| `spring.ai.anthropic.chat.web-search-tool.blocked-domains` | 從搜尋結果中排除的網域名稱清單（以逗號分隔） | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.city` | 用於在地化搜尋結果的城市 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.country` | ISO 3166-1 alpha-2 國家代碼 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.region` | 地區或州/省 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.timezone` | IANA 時區識別碼 | - |
| `spring.ai.anthropic.chat.service-tier` | 容量路由：`auto`（可用時使用優先容量）或 `standard_only`（一律使用標準容量）。請參閱 [Service Tiers](https://docs.claude.com/en/api/service-tiers)。 | - |

## 手動組態 {#_manual_configuration}

[AnthropicChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatModel.java) 實作了 `ChatModel` 介面，並使用官方的 Anthropic Java SDK 連線至 Claude。

**Maven**

將 `spring-ai-anthropic` 相依項新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-anthropic</artifactId>
</dependency>
```

**Gradle**

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-anthropic'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### 身分驗證 {#_authentication}

透過程式碼或環境變數來設定你的 API 金鑰：

```java
var chatOptions = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(1024)
    .apiKey(System.getenv("ANTHROPIC_API_KEY"))
    .build();

var chatModel = AnthropicChatModel.builder()
    .options(chatOptions)
    .build();
```

或者設定環境變數，讓 SDK 自動偵測：

```bash
export ANTHROPIC_API_KEY=<your-api-key>
```

```java
// API 金鑰將從 ANTHROPIC_API_KEY 環境變數中偵測
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .model("claude-sonnet-4-20250514")
        .maxTokens(1024)
        .build())
    .build();
```

### 基本用法 {#_basic_usage}

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或使用串流回應
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

## 執行期選項 {#chat-options}

[AnthropicChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 類別提供了模型組態，例如要使用的模型、最大 token 數和停止序列（stop sequences）。

在啟動時，使用 `AnthropicChatModel.builder().defaultOptions(options).build()` 建構函式來設定預設選項。

在執行期，你可以透過在 `Prompt` 呼叫中新增特定請求的選項來覆寫預設選項。
例如，覆寫特定請求的預設模型和最大 token 數：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(2048)
        .build()
    ));
```

### 聊天選項 {#_chat_options}

| 選項 | 說明 | 預設值 |
| --- | --- | --- |
| model | 要使用的 Claude 模型名稱。模型包括：`claude-sonnet-4-20250514`、`claude-opus-4-20250514`、`claude-3-5-sonnet-20241022`、`claude-3-5-haiku-20241022` 等。請參閱 [Claude Models](https://docs.anthropic.com/en/docs/about-claude/models)。 | `claude-sonnet-4-20250514` |
| maxTokens | 回應中產生的最大 token 數。 | 4096 |
| temperature | 已棄用並會伴隨 `WARN` 記錄被忽略；請移除此選項。 | - |
| topP | 已棄用並會伴隨 `WARN` 記錄被忽略；請移除此選項。 | - |
| topK | 已棄用並會伴隨 `WARN` 記錄被忽略；請移除此選項。 | - |
| stopSequences | 會導致模型停止產生的自訂序列。 | - |
| apiKey | 用於身分驗證的 API 金鑰。若未設定，則會自動從 `ANTHROPIC_API_KEY` 環境變數中偵測。 | - |
| baseUrl | Anthropic API 的基礎 URL。 | [api.anthropic.com](https://api.anthropic.com) |
| timeout | 個別呼叫的逾時覆寫。當透過 `ChatClient.Builder.defaultOptions()` 或單次請求的 `ChatClient.prompt().options(…)` 設定時，它僅限制該呼叫，並會覆寫 `spring.ai.anthropic.timeout` 的建構期預設值。 | 60 秒 |
| maxRetries | 失敗請求的最大重試次數。 | 2 |
| proxy | HTTP 用戶端的 Proxy 設定。 | - |
| customHeaders | 包含在所有請求中的自訂 HTTP 標頭（用戶端層級）。 | - |
| httpHeaders | 個別請求的 HTTP 標頭。這些標頭會透過 `MessageCreateParams.putAdditionalHeader()` 新增至個別 API 呼叫。適用於請求層級的追蹤、Beta API 標頭或路由。 | - |
| cacheOptions | 用於設定提示詞快取行為的選項。包含快取策略、多區塊快取、TTL 和內容長度需求。 | - |
| thinking | 思考（Thinking）組態。可使用便利的建構器方法：`thinkingEnabled(budgetTokens)`、`thinkingEnabled(budgetTokens, display)`、`thinkingAdaptive()`、`thinkingAdaptive(display)` 或 `thinkingDisabled()`，亦可直接傳入原始的 `ThinkingConfigParam`。`display` 參數控制思考內容在回應中的呈現方式：`SUMMARIZED`（精簡摘要）或 `OMITTED`（已隱藏，僅保留簽章）。 | - |
| outputConfig | 結構化輸出（JSON schema）與運算投入程度（effort）控制的輸出組態。使用 `outputConfig(OutputConfig)` 取得完整控制權，或使用便利方法 `outputSchema(String)` 與 `effort(OutputConfig.Effort)`。需要 `claude-sonnet-4-6` 或更新版本。 | - |
| inferenceGeo | 控制處理請求的地理區域。支援的值：`us`、`eu`。用於符合資料落地合規性。可透過 `spring.ai.anthropic.chat.inference-geo` 設定。 | - |
| serviceTier | 控制請求的容量路由。使用 `MessageCreateParams.ServiceTier.AUTO` 在有餘額時彈性使用優先容量，或使用 `STANDARD_ONLY` 一律使用標準容量。請參閱 [Service Tiers](https://docs.claude.com/en/api/service-tiers)。 | - |

### 工具呼叫選項 {#_tool_calling_options}

| 選項 | 說明 | 預設值 |
| --- | --- | --- |
| toolChoice | 控制模型呼叫哪個工具（如果有的話）。使用 `ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool` 或 `ToolChoiceNone`。 | AUTO |
| toolCallbacks | 要向模型註冊的工具回呼清單。 | - |
| disableParallelToolUse | 當為 true 時，模型在每次回應中最多只會使用一個工具。 | false |

::: tip
除了特定於模型的 [AnthropicChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 之外，你也可以使用可攜式的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 實例，該實例可透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立。
:::

## 速率限制元資料 {#_rate_limit_metadata}

Anthropic API 在每個回應中都包含[速率限制標頭](https://docs.anthropic.com/en/api/rate-limits#response-headers)，用以回報你目前的請求與 token 配額，以及每個時間範圍何時重設。
Spring AI 透過標準的 `ChatResponseMetadata#getRateLimit()` 存取子公開這些資料，該存取子會傳回從回應標頭填入的 `AnthropicRateLimit`。

可攜式的 `RateLimit` 介面公開了請求與 token 兩大類指標：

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

Anthropic 也針對輸入 token 與輸出 token 分別回報獨立的儲存桶。
這些資訊由 `AnthropicRateLimit` 具體型別公開：

```java
if (response.getMetadata().getRateLimit() instanceof AnthropicRateLimit anthropic) {
    anthropic.getInputTokensLimit();
    anthropic.getInputTokensRemaining();
    anthropic.getInputTokensReset();

    anthropic.getOutputTokensLimit();
    anthropic.getOutputTokensRemaining();
    anthropic.getOutputTokensReset();
}
```

如果 Anthropic 在給定的回應中未傳回任何速率限制標頭，則 `getRateLimit()` 會傳回 `EmptyRateLimit` 實例，符合其他 Spring AI 提供者的慣例。

速率限制元資料在同步的 `call(Prompt)` 與串流的 `stream(Prompt)` 路徑中都會被填入。
對於串流回應，標頭會在串流開始時讀取一次，並附加到攜帶最終用量的回應區塊上，因此 `getRateLimit()` 在該處會解析為已填入資料的 `AnthropicRateLimit`。

::: info
為了讀取回應標頭，串流路徑會在 `Schedulers.boundedElastic()` 背景工作執行緒上取用 Anthropic SDK 的阻塞串流，因此串流呼叫在串流持續期間會佔用一個背景工作執行緒。
:::

## 工具呼叫 {#_tool_calling}

`AnthropicChatModel` 支援工具呼叫。Claude 可以請求執行工具，但不會自行執行工具——由 Spring AI 負責處理執行。

對於大多數應用程式，請使用帶有自動註冊 `ToolCallingAdvisor` 的 `ChatClient`——請參閱[工具呼叫](../tools.md)。若需要自行驅動迴圈的低階控制（例如，將工具呼叫與[提示詞快取](#_prompt_caching)結合時），請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

### 工具選擇選項 {#_tool_choice_options}

使用 `toolChoice` 選項控制 Claude 選擇哪個工具：

```java
import com.anthropic.models.messages.ToolChoiceAny;
import com.anthropic.models.messages.ToolChoiceTool;
import com.anthropic.models.messages.ToolChoiceNone;

// 強制 Claude 使用任何可用的工具
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceAny.builder().build())
    .toolCallbacks(...)
    .build();

// 強制 Claude 使用特定工具
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceTool.builder().name("getCurrentWeather").build())
    .toolCallbacks(...)
    .build();

// 完全禁止使用工具
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceNone.builder().build())
    .toolCallbacks(...)
    .build();
```

::: tip
Anthropic Java SDK 為常用的工具選擇提供了便利的靜態工廠方法，可使你的程式碼更加簡潔：

- 可以使用 `ToolChoice.auto()` 取代 `ToolChoice.ofAuto(…)`。
- 可以使用 `ToolChoice.any()` 取代 `ToolChoice.ofAny(…)`。
- 可以使用 `ToolChoice.none()` 取代 `ToolChoice.ofNone(…)`。
:::

## 串流 {#_streaming}

Anthropic SDK 模組同時支援同步和串流回應。串流允許 Claude 在產生回應時以增量方式傳回。

```java
Flux<ChatResponse> stream = chatModel.stream(new Prompt("Tell me a story"));

stream.subscribe(response -> {
    String content = response.getResult().getOutput().getContent();
    if (content != null) {
        System.out.print(content);
    }
});
```

## 延伸思考 {#_extended_thinking}

Anthropic Claude 模型支援「思考（thinking）」功能，允許模型在提供最終答案之前展示其推理過程。這對於需要逐步推理的複雜問題特別有用，例如數學、邏輯和分析任務。

::: info
**支援的模型**

以下 Claude 模型支援思考功能：

- Claude 4 模型（`claude-opus-4-20250514`、`claude-sonnet-4-20250514`）
- Claude 3.7 Sonnet（`claude-3-7-sonnet-20250219`）

**模型功能：**

- **Claude 3.7 Sonnet**：傳回完整的思考輸出。
- **Claude 4 模型**：支援精簡摘要思考與增強型工具整合。

所有支援模型的 API 請求結構均相同，但輸出行為會有所差異。
:::

### 思考組態 {#_thinking_configuration}

若要啟用思考功能，請設定思考預算（thinking budget）。
`budgetTokens` 必須 &gt;= 1024 且小於 `maxTokens`。

### 便利的 Builder 方法 {#_convenience_builder_methods}

`AnthropicChatOptions.Builder` 提供了用於思考組態的便利方法：

```java
// 啟用具有特定 token 預算的思考功能
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)    // 預算必須 >= 1024 且 < maxTokens
    .build();

// 讓 Claude 自適應決定是否進行思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .thinkingAdaptive()
    .build();

// 明確停用思考功能
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .thinkingDisabled()
    .build();
```

你也可以直接使用原始的 SDK `ThinkingConfigParam`：

```java
import com.anthropic.models.messages.ThinkingConfigParam;
import com.anthropic.models.messages.ThinkingConfigEnabled;

var options = AnthropicChatOptions.builder()
    .thinking(ThinkingConfigParam.ofEnabled(
        ThinkingConfigEnabled.builder().budgetTokens(10000L).build()))
    .build();
```

### 思考顯示設定 {#_thinking_display_setting}

預設情況下，回應中會傳回完整的思考輸出。你可以透過 `display` 參數控制此行為以降低 token 成本：

- ***`SUMMARIZED`*** — Claude 仍然進行完整思考，但傳回精簡摘要而非原始的思維鏈。在降低輸出 token 的同時，仍能提供推理過程的深入見解。
- ***`OMITTED`*** — 執行思考，但完全從回應中隱藏（redacted）。僅傳回密碼編譯簽章（多輪對話連續性所需）。輸出 token 成本最低。

```java
import com.anthropic.models.messages.ThinkingConfigEnabled;
import com.anthropic.models.messages.ThinkingConfigAdaptive;

// 啟用思考並使用摘要顯示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.SUMMARIZED)
    .build();

// 啟用思考並省略顯示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.OMITTED)
    .build();

// 自適應思考並使用摘要顯示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingAdaptive(ThinkingConfigAdaptive.Display.SUMMARIZED)
    .build();
```

::: info
顯示設定不會影響最終答案的品質——無論如何，Claude 執行的思考量都是相同的。它僅控制回應中傳回哪些思考內容。
:::

### 非串流範例 {#_non_streaming_example}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

// 回應為單個代（generation），其訊息按順序保存內容區塊：
// ReasoningPart（思考或隱藏的思考）、TextPart、ToolCallPart 等...
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ReasoningPart reasoning) {
        if (AnthropicChatModel.PAYLOAD_REDACTED_THINKING.equals(reasoning.payload().kind())) {
            // 安全隱藏的推理：無文字，僅有要重新傳送（replay）的不透明負載
            System.out.println("Redacted thinking");
        }
        else {
            // Claude 的推理；簽章位於 reasoning.payload().data() 中
            System.out.println("Thinking: " + reasoning.text());
        }
    }
    else if (part instanceof TextPart text) {
        System.out.println("Answer: " + text.text());
    }
}
// 便利檢視方式
System.out.println(message.getReasoning());  // 取得 ReasoningParts
System.out.println(message.getText());       // 取得合併後的 TextParts
```

### 串流範例 {#_streaming_example}

串流模式完全支援思考功能。
每個串流區塊都攜帶一個標有其所屬內容區塊索引的部件（參閱 `StreamingParts`）：思考增量作為部分的 `ReasoningPart` 到達，簽章作為僅攜帶負載的部分 `ReasoningPart` 到達，文字增量作為部分的 `TextPart` 到達。
隱藏的思考區塊以及 Spring AI 尚未建立模型的任何區塊（例如伺服器端工具使用或其結果），在該區塊完成後作為一個完整部件到達。
工具使用在其區塊開始時宣布，其每個輸入增量隨後作為非工具呼叫的部分 `ToolCallPart` 到達（請參閱[串流工具呼叫引數](../tools.md#streaming-tool-call-arguments)）。
完整的工具呼叫會在回應的最後一個區塊中到達，與之前完全相同。
`MessageAggregator`（由 `ChatClient` 和 advisor 使用）會從這些區塊中重建有序的部件。

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

stream.subscribe(response -> {
    AssistantMessage message = response.getResult().getOutput();
    for (MessagePart part : message.getParts()) {
        if (part instanceof ReasoningPart reasoning && reasoning.text() != null) {
            // 思考增量；在這些區塊上 getText() 為空
            System.out.print(reasoning.text());
        }
        else if (part instanceof TextPart text) {
            // 答案增量
            System.out.print(text.text());
        }
    }
});
```

串流結束時聚合的訊息與上述非串流回應具有相同的形狀：`getParts()` 依區塊順序保存完整的 `ReasoningPart`（文字加上簽章）、`TextPart` 以及任何 `ToolCallPart`。

::: info
在一個版本中，串流區塊還攜帶來自早期版本的元資料金鑰 `thinking`（`AnthropicChatModel.THINKING_METADATA_KEY`，在思考增量上為 `true`）、`thinkingText`（`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`，即思考增量）、`signature` 和 `data`。
這些已被棄用；請改為讀取部件。
:::

### 回應結構 {#_response_structure}

啟用思考功能後，回應訊息將包含以下部件：

| 部件 | 負載 | 說明 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("anthropic", "signature", …)` | `text()` 中的 Claude 推理內容。負載為密碼編譯簽章，必須原封不動地重新傳送。 |
| ***`ReasoningPart` (redacted)*** | `OpaquePayload("anthropic", "redacted_thinking", …)` | 基於安全隱藏的推理，由 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING` 負載種類識別。`text()` 為 `null`。 |
| ***`TextPart`*** | *(無)* | 答案文字，亦可透過 `getText()` 取得合併文字。 |
| ***`ToolCallPart`*** | *(無)* | 工具呼叫，亦可透過 `getToolCalls()` 取得。 |
| ***`UnknownPart`*** | *(無)* | Spring AI 尚未建立模型的區塊（伺服器端工具使用、Web 搜尋與程式碼執行結果、容器上傳），保留為原始 JSON。它會按原樣重新傳送給 Anthropic，例如繼續使用 `pause_turn` 暫停的輪次，或繼續引用 Web 搜尋結果。來自其他提供者的部件不會被重新傳送。 |

### 包含工具呼叫的思考 {#_thinking_with_tool_calls}

啟用思考功能且 Claude 決定呼叫工具時，該回應中的思考區塊會自動保留，並在後續請求中連同工具結果一起重新傳送。
在重新傳送時省略思考區塊不會導致請求失敗，但 Anthropic 隨後會在沒有延伸思考的情況下默默回答；發生這種情況時，Spring AI 會記錄一條警告。

不需要特殊組態。
無論你是使用自動管理的工具迴圈（搭配 `ToolCallingAdvisor` 的 `ChatClient`），還是透過 `ToolCallingManager` 手動驅動迴圈，Spring AI 都會以透明方式處理重新傳送。

## 多模態支援 {#_multi_modal_support}

Anthropic SDK 模組支援多模態輸入，允許你在提示詞中同時發送圖片、PDF 文件與文字。

### 圖片輸入 {#_image_input}

使用 `Media` 類別將圖片傳送給 Claude 進行分析：

```java
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .text("What do you see in this image?")
    .media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

支援的圖片格式：PNG、JPEG、GIF、WebP。圖片可以提供為：

- 位元組陣列（自動進行 Base64 編碼）
- HTTPS URL（直接傳遞給 API）

### PDF 文件輸入 {#_pdf_document_input}

傳送 PDF 文件供 Claude 分析：

```java
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .text("Please summarize this document.")
    .media(List.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

### 多個媒體項目 {#_multiple_media_items}

你可以在單一訊息中包含多張圖片或多份文件：

```java
var userMessage = UserMessage.builder()
    .text("Compare these two images.")
    .media(List.of(
        new Media(MimeTypeUtils.IMAGE_PNG, image1Resource),
        new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

文字會先被發送，接著是媒體，每個各自為一個內容區塊。

### 交錯文字與媒體 {#_interleaving_text_and_media}

若要控制每張圖片相對於文字的位置，請使用部件建構訊息。
每個 `MessagePart` 都會按照部件新增的順序轉換為一個內容區塊：

```java
var userMessage = UserMessage.builder()
    .part(TextPart.of("The first chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(TextPart.of("The second chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .part(TextPart.of("Which one shows the larger growth?"))
    .build();
```

當提示詞快取套用於使用者訊息時，快取中斷點會放置在最後一個文字區塊上。

## 引文 {#_citations}

Anthropic 的 [Citations API](https://docs.anthropic.com/en/docs/build-with-claude/citations) 允許 Claude 在產生回應時引用所提供文件的特定部分。
當提示詞中包含引文文件時，Claude 可以引用來源資料，並且引文元資料（字元範圍、頁碼或內容區塊）將包含在回應元資料中傳回。

引文有助於提升：

- ***準確性驗證***：使用者可以根據來源資料驗證 Claude 的回應
- ***透明度***：清楚了解文件的哪些部分為回應提供了依據
- ***法規遵循***：滿足受監管行業對來源標註的要求
- ***信任度***：透過展示資訊來源建立信心

::: info
**支援的模型**

Claude 3.7 Sonnet 和 Claude 4 模型（Opus 與 Sonnet）支援引文功能。

**文件類型**

支援三種類型的引文文件：

- ***純文字 (Plain Text)***：具有字元層級引文的文字內容
- ***PDF***：具有頁面層級引文的 PDF 文件
- ***自訂內容 (Custom Content)***：具有區塊層級引文的使用者定義內容區塊
:::

### 建立引文文件 {#_creating_citation_documents}

使用 `AnthropicCitationDocument` 建構器建立可被引用的文件：

#### 純文字文件 {#_plain_text_documents}

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889 in Paris, France. " +
               "It stands 330 meters tall and was designed by Gustave Eiffel.")
    .title("Eiffel Tower Facts")
    .citationsEnabled(true)
    .build();
```

#### PDF 文件 {#_pdf_documents}

```java
// 從檔案路徑
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdfFile("path/to/document.pdf")
    .title("Technical Specification")
    .citationsEnabled(true)
    .build();

// 從位元組陣列
byte[] pdfBytes = loadPdfBytes();
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Product Manual")
    .citationsEnabled(true)
    .build();
```

#### 自訂內容區塊 {#_custom_content_blocks}

對於精細的引文控制，請使用自訂內容區塊：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .customContent(
        "The Great Wall of China is approximately 21,196 kilometers long.",
        "It was built over many centuries, starting in the 7th century BC.",
        "The wall was constructed to protect Chinese states from invasions."
    )
    .title("Great Wall Facts")
    .citationsEnabled(true)
    .build();
```

### 在請求中使用引文 {#_using_citations_in_requests}

在你的聊天選項中包含引文文件：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "When was the Eiffel Tower built and how tall is it?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);
```

#### 多份文件 {#_multiple_documents}

你可以提供多份文件供 Claude 參考：

```java
AnthropicCitationDocument parisDoc = AnthropicCitationDocument.builder()
    .plainText("Paris is the capital city of France with a population of 2.1 million.")
    .title("Paris Information")
    .citationsEnabled(true)
    .build();

AnthropicCitationDocument eiffelDoc = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was designed by Gustave Eiffel for the 1889 World's Fair.")
    .title("Eiffel Tower History")
    .citationsEnabled(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "What is the capital of France and who designed the Eiffel Tower?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .citationDocuments(parisDoc, eiffelDoc)
            .build()
    )
);
```

### 快取引文文件 {#_caching_citation_documents}

引文文件作為第一條使用者訊息的一部分發送，通常體積較大且在多個請求之間保持相同，這使得它們非常適合進行[提示詞快取](#_prompt_caching)。
當啟用非 `NONE` 或 `TOOLS_ONLY` 的快取策略時，快取中斷點會放置在最後一個引文文件區塊上。
該中斷點涵蓋請求中的所有文件，Anthropic 在後續發送相同文件的請求中將直接從快取讀取它們。

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Annual Report")
    .citationsEnabled(true)
    .build();

AnthropicChatOptions options = AnthropicChatOptions.builder()
    .citationDocuments(document)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();
```

文件中斷點使用 `MessageType.SYSTEM` 的 TTL，並佔用每個請求允許的四個快取中斷點之一。
`TOOLS_ONLY` 不會快取文件，因為文件區塊上的中斷點也會一併快取位於其前面的系統提示詞。

在多輪對話中，文件僅附加至第一條使用者訊息，因此隨著對話增長，快取前綴能保持穩定。

### 存取引文 {#_accessing_citations}

引文會在回應元資料中傳回：

```java
ChatResponse response = chatModel.call(prompt);

// 從元資料中取得引文
@SuppressWarnings("unchecked")
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

// 選填：直接從元資料取得引文數量
Integer citationCount = (Integer) response.getMetadata().get("citationCount");
System.out.println("Total citations: " + citationCount);

// 處理每條引文
for (Citation citation : citations) {
    System.out.println("Document: " + citation.getDocumentTitle());
    System.out.println("Location: " + citation.getLocationDescription());
    System.out.println("Cited text: " + citation.getCitedText());
    System.out.println("Document index: " + citation.getDocumentIndex());
    System.out.println();
}
```

### 引文類型 {#_citation_types}

根據文件類型，引文包含不同的位置資訊：

#### 字元位置（純文字） {#_character_location_plain_text}

對於純文字文件，引文包含字元索引：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CHAR_LOCATION) {
    int start = citation.getStartCharIndex();
    int end = citation.getEndCharIndex();
    String text = citation.getCitedText();
    System.out.println("Characters " + start + "-" + end + ": " + text);
}
```

#### 頁面位置（PDF） {#_page_location_pdf}

對於 PDF 文件，引文包含頁碼：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.PAGE_LOCATION) {
    int startPage = citation.getStartPageNumber();
    int endPage = citation.getEndPageNumber();
    System.out.println("Pages " + startPage + "-" + endPage);
}
```

#### 內容區塊位置（自訂內容） {#_content_block_location_custom_content}

對於自訂內容，引文參照特定的內容區塊：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CONTENT_BLOCK_LOCATION) {
    int startBlock = citation.getStartBlockIndex();
    int endBlock = citation.getEndBlockIndex();
    System.out.println("Content blocks " + startBlock + "-" + endBlock);
}
```

### 完整範例 {#_complete_example}

以下是示範引文用法的完整範例：

```java
// 建立引文文件
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("Spring AI is an application framework for AI engineering. " +
               "It provides a Spring-friendly API for developing AI applications. " +
               "The framework includes abstractions for chat models, embedding models, " +
               "and vector databases.")
    .title("Spring AI Overview")
    .citationsEnabled(true)
    .build();

// 攜帶文件呼叫模型
ChatResponse response = chatModel.call(
    new Prompt(
        "What is Spring AI?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);

// 顯示回應
System.out.println("Response: " + response.getResult().getOutput().getText());
System.out.println("\nCitations:");

// 處理引文
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

if (citations != null && !citations.isEmpty()) {
    for (int i = 0; i < citations.size(); i++) {
        Citation citation = citations.get(i);
        System.out.println("\n[" + (i + 1) + "] " + citation.getDocumentTitle());
        System.out.println("    Location: " + citation.getLocationDescription());
        System.out.println("    Text: " + citation.getCitedText());
    }
} else {
    System.out.println("No citations were provided in the response.");
}
```

### 最佳實務 {#_best_practices}

1. ***使用具描述性的標題***：為引文文件提供有意義的標題，以協助使用者在引文中識別來源。
2. ***檢查 null 引文***：並非所有回應都會包含引文，因此在存取引文元資料之前，請務必先驗證其是否存在。
3. ***考量文件大小***：較大的文件能提供更多上下文，但會消耗更多輸入 token 並可能影響回應時間。
4. ***充分利用多份文件***：在回答跨越多個來源的問題時，請在單一請求中提供所有相關文件，而不是發起多次呼叫。
5. ***使用適當的文件類型***：簡單內容選擇純文字，既有文件選擇 PDF，而在需要對引文精細度進行細微控制時選擇自訂內容區塊。

### 引文文件選項 {#_citation_document_options}

#### 上下文欄位 {#_context_field}

可選填提供關於文件的上下文，該內容不會被引用，但可引導 Claude 的理解：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("...")
    .title("Legal Contract")
    .context("This is a merger agreement dated January 2024 between Company A and Company B")
    .build();
```

#### 控制引文 {#_controlling_citations}

預設情況下，所有文件均停用引文（需明確啟用）。
若要啟用引文，請明確設定 `citationsEnabled(true)`：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889...")
    .title("Historical Facts")
    .citationsEnabled(true)  // 為此文件明確啟用引文
    .build();
```

你也可以提供不帶引文的文件作為背景上下文：

```java
AnthropicCitationDocument backgroundDoc = AnthropicCitationDocument.builder()
    .plainText("Background information about the industry...")
    .title("Context Document")
    // citationsEnabled 預設為 false - Claude 會使用此內容但不會引用它
    .build();
```

::: info
Anthropic 要求請求中的所有文件必須具有一致的引文設定。
你不能在同一個請求中混合使用啟用引文和停用引文的文件。
:::

## 提示詞快取 {#_prompt_caching}

Anthropic 的[提示詞快取 (Prompt Caching)](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching) 透過在各 API 呼叫之間快取重複的上下文來降低成本與延遲。Anthropic SDK 模組支援具備可設定策略、TTL 和每種訊息類型設定的提示詞快取。

### 快取策略 {#_caching_strategies}

可透過 `AnthropicCacheStrategy` 使用五種快取策略：

| 策略 | 說明 |
| --- | --- |
| `NONE` | 不進行快取（預設）。不新增任何快取控制標頭。 |
| `SYSTEM_ONLY` | 快取系統訊息內容與引文文件。最多使用 2 個快取中斷點。 |
| `TOOLS_ONLY` | 僅快取工具定義。使用 1 個快取中斷點。 |
| `SYSTEM_AND_TOOLS` | 快取系統訊息、工具定義與引文文件。最多使用 3 個快取中斷點。 |
| `CONVERSATION_HISTORY` | 快取系統訊息、工具定義、引文文件與對話訊息。最多使用 4 個快取中斷點。 |

::: info
Anthropic 限制每個請求最多允許 4 個快取中斷點。實作會追蹤中斷點的使用情況，一旦達到限制就會停止新增快取控制。
:::

### 基本用法 {#_basic_usage_2}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(1024)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert assistant with deep domain knowledge..."),
        new UserMessage("What is the capital of France?")),
        options));
```

### 快取組態選項 {#_cache_configuration_options}

`AnthropicCacheOptions` 提供了對快取行為的精細控制：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_AND_TOOLS)
    .messageTypeTtl(MessageType.SYSTEM, AnthropicCacheTtl.ONE_HOUR)     // 1 小時 TTL
    .messageTypeMinContentLength(MessageType.SYSTEM, 100)                   // 最小 100 個字元
    .multiBlockSystemCaching(true)                                          // 逐區塊快取
    .build();
```

| 選項 | 說明 | 預設值 |
| --- | --- | --- |
| `strategy` | 要使用的快取策略。 | `NONE` |
| `messageTypeTtl` | 每種訊息類型的 TTL。可用值：`FIVE_MINUTES`、`ONE_HOUR`。 | 所有類型皆為 `FIVE_MINUTES` |
| `messageTypeMinContentLength` | 快取訊息類型前所需之最小內容長度。 | `1` |
| `contentLengthFunction` | 用於計算內容長度的自訂函式（例如 token 計算）。 | `String::length` |
| `multiBlockSystemCaching` | 當為 `true` 時，每個系統訊息都會轉換為獨立的可快取區塊；快取控制將套用於倒數第二個區塊（靜態前綴模式）。當為 `false` 時，所有系統訊息會合併為一個區塊。 | `false` |
| `cacheToolResults` | 當為 `true` 時，快取中斷點會放置在請求的最後一個工具結果訊息上，以便在工具呼叫輪次之間快取工具輸出。於 `CONVERSATION_HISTORY` 策略下生效。 | `false` |

### 快取工具結果 {#_caching_tool_results}

當一個輪次觸發工具呼叫時，每輪都會附加一條助理的 `tool_use` 訊息與一條使用者的 `tool_result` 訊息，且不斷增長的歷史記錄會在每輪發送回 Anthropic。預設情況下，`CONVERSATION_HISTORY` 中斷點會落在最後一條使用者訊息上，因此工具結果（附加在該訊息之後）落在所有中斷點之外，並會在每輪中作為未快取的輸入計費。當工具輸出很大時，這會造成浪費。

啟用 `cacheToolResults` 可將中斷點放置在請求的最後一個工具結果區塊上。在下一輪中，Anthropic 會從快取讀取上一輪的工具結果，而無需重新處理：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

中斷點會在每輪移動到最新的工具結果，因此先前各輪的工具輸出會從快取中讀取，同時寫入最新的工具輸出。這會額外消耗一個快取中斷點（Anthropic 每個請求最多允許四個），在 `CONVERSATION_HISTORY` 下為工具、系統和最後一個使用者中斷點保留空間。
若同時存在引文文件，五個中斷點將競爭四個插槽，此時工具定義中斷點會被捨棄。
這不會影響快取，因為工具定義在請求中位於系統提示詞之前，並且被系統中斷點所涵蓋。TTL 和最小內容長度可透過 `messageTypeTtl(MessageType.TOOL, …)` 和 `messageTypeMinContentLength(MessageType.TOOL, …)` 進行設定。

### 多區塊系統快取 {#_multi_block_system_caching}

當你同時擁有靜態系統提示詞和動態指令時，使用多區塊系統快取可以僅快取靜態部分：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert knowledge base assistant..."),  // 靜態（快取）
        new SystemMessage("Today's date is 2025-02-23. User timezone: PST"), // 動態
        new UserMessage("What are the latest updates?")),
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .cacheOptions(cacheOptions)
            .build()));
```

### Spring Boot 組態 {#_spring_boot_configuration}

透過 `application.properties` 或 `application.yml` 設定提示詞快取：

```properties
spring.ai.anthropic.chat.cache-options.strategy=SYSTEM_AND_TOOLS
spring.ai.anthropic.chat.cache-options.multi-block-system-caching=true
```

### 存取快取 Token 用量 {#_accessing_cache_token_usage}

快取 token 指標可透過原生 SDK 的 `Usage` 物件取得：

```java
ChatResponse response = chatModel.call(prompt);

com.anthropic.models.messages.Usage sdkUsage =
    (com.anthropic.models.messages.Usage) response.getMetadata().getUsage().getNativeUsage();
long cacheCreation = sdkUsage.cacheCreationInputTokens().orElse(0L);
long cacheRead = sdkUsage.cacheReadInputTokens().orElse(0L);

System.out.println("Cache creation tokens: " + cacheCreation);
System.out.println("Cache read tokens: " + cacheRead);
```

在第一次請求時，`cacheCreationInputTokens` 將為非零值（寫入快取的 token）。在具有相同快取前綴的後續請求中，`cacheReadInputTokens` 將為非零值（以較低成本從快取讀取的 token）。

### 對話歷程快取 {#_conversation_history_caching}

`CONVERSATION_HISTORY` 策略會快取整個對話上下文，包含系統訊息、工具定義與最後一條使用者訊息。這對於多輪對話非常有用，否則不斷增長的上下文將在每次請求時被重新處理：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .cacheOptions(cacheOptions)
    .build();

// 第一輪
ChatResponse response1 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?")),
        options));

// 第二輪 - 先前的上下文已被快取
ChatResponse response2 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?"),
        new AssistantMessage(response1.getResult().getOutput().getText()),
        new UserMessage("Can you give me an example?")),
        options));
```

## 結構化輸出 {#_structured_output}

結構化輸出可約束 Claude 產生符合 JSON schema 的回應。Anthropic SDK 模組亦支援 Anthropic 的 effort 控制，用以微調回應品質與速度之間的取捨。

::: info
**模型需求**

結構化輸出與 effort 控制需要 `claude-sonnet-4-6` 或更新版本。較舊的模型（如 `claude-sonnet-4-20250514`）不支援這些功能。

**Schema 需求**

使用 JSON schema 輸出時，Anthropic 要求 schema 中的所有物件型別必須包含 `"additionalProperties": false`。
:::

### JSON Schema 輸出 {#_json_schema_output}

使用 `outputSchema` 便利方法將 Claude 的回應限制為特定的 JSON schema：

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputSchema("""
        {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "capital": {"type": "string"},
                "population": {"type": "integer"}
            },
            "required": ["name", "capital"],
            "additionalProperties": false
        }
        """)
    .build();

ChatResponse response = chatModel.call(new Prompt("Tell me about France.", options));
// 回應文字將是符合該 schema 的有效 JSON
```

### Effort 控制 {#_effort_control}

控制 Claude 在回應中投入的計算資源量。較低的 effort 意味著更快速、更便宜的回應；較高的 effort 意味著更深入徹底的推理。

| Effort 等級 | 說明 |
| --- | --- |
| `LOW` | 快速且簡潔的回應，包含最少量的推理 |
| `MEDIUM` | 在速度與周延性之間取得平衡 |
| `HIGH` | 更深入徹底的推理與詳細的回應 |
| `MAX` | 投入最大計算資源，以產生盡可能最周延的回應 |

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .effort(OutputConfig.Effort.LOW)
    .build();

ChatResponse response = chatModel.call(new Prompt("What is the capital of France?", options));
```

### 結合 Schema 與 Effort {#_combined_schema_and_effort}

你可以將 JSON schema 輸出與 effort 控制結合使用：

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputSchema("""
        {
            "type": "object",
            "properties": {
                "answer": {"type": "integer"},
                "explanation": {"type": "string"}
            },
            "required": ["answer", "explanation"],
            "additionalProperties": false
        }
        """)
    .effort(OutputConfig.Effort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("What is 15 * 23? Show your reasoning.", options));
```

### 直接使用 OutputConfig {#_direct_outputconfig}

若需完整控制，可直接使用 SDK 的 `OutputConfig`：

```java
import com.anthropic.models.messages.OutputConfig;
import com.anthropic.models.messages.JsonOutputFormat;
import com.anthropic.core.JsonValue;

var outputConfig = OutputConfig.builder()
    .effort(OutputConfig.Effort.HIGH)
    .format(JsonOutputFormat.builder()
        .schema(JsonOutputFormat.Schema.builder()
            .putAdditionalProperty("type", JsonValue.from("object"))
            .putAdditionalProperty("properties", JsonValue.from(Map.of(
                "name", Map.of("type", "string"))))
            .putAdditionalProperty("additionalProperties", JsonValue.from(false))
            .build())
        .build())
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputConfig(outputConfig)
    .build();

ChatResponse response = chatModel.call(new Prompt("Tell me about France.", options));
```

### StructuredOutputChatOptions 介面 {#_structuredoutputchatoptions_interface}

`AnthropicChatOptions` 實作了 `StructuredOutputChatOptions` 介面，該介面提供了可攜式的 `getOutputSchema()` 方法。這使得結構化輸出能夠與 Spring AI 通用的結構化輸出基礎結構協同運作。

## 服務層級 (Service Tier) {#_service_tier}

Anthropic 提供不同的[服務層級 (Service Tiers)](https://docs.claude.com/en/api/service-tiers) 以控制 API 請求的容量路由。你可以使用 `AnthropicServiceTier.AUTO` 在可用時彈性使用優先容量（較低延遲），或使用 `STANDARD_ONLY` 一律使用標準容量。

透過 Spring Boot 屬性設定：

```properties
spring.ai.anthropic.chat.service-tier=auto
```

或以程式碼依個別請求設定：

```java
var options = AnthropicChatOptions.builder()
    .serviceTier(AnthropicServiceTier.AUTO)
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

## 個別請求 HTTP 標頭 {#_per_request_http_headers}

Anthropic SDK 模組支援個別請求 HTTP 標頭，這些標頭會注入至個別的 API 呼叫中。這與 `customHeaders`（在用戶端層級針對所有請求設定）不同。

個別請求標頭適用於：

- ***請求追蹤***：為每個請求新增關聯 ID 或追蹤標頭
- ***Beta API 存取***：為特定請求包含 Beta 功能標頭
- ***路由***：新增負載平衡所需的路由或優先級標頭

```java
var options = AnthropicChatOptions.builder()
    .httpHeaders(Map.of(
        "X-Request-Id", "req-12345",
        "X-Custom-Tracking", "my-tracking-value"))
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

::: info
`httpHeaders` 是個別請求專用的，透過 `MessageCreateParams.putAdditionalHeader()` 設定。它們不會影響其他請求。若要設定應套用至所有請求的標頭，請改用 `customHeaders`。
:::

## 範例控制器 {#_sample_controller}

以下是一個簡單 `@RestController` 類別的範例，它使用聊天模型來產生文字：

```java
@RestController
public class ChatController {

    private final AnthropicChatModel chatModel;

    public ChatController() {
        var options = AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .apiKey(System.getenv("ANTHROPIC_API_KEY"))
            .build();
        this.chatModel = AnthropicChatModel.builder()
            .options(options)
            .build();
    }

    @GetMapping("/ai/generate")
    public Map<String, String> generate(
            @RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
    public Flux<ChatResponse> generateStream(
            @RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return chatModel.stream(prompt);
    }
}
```

## 存取原始回應 {#_accessing_the_raw_response}

完整的 Anthropic SDK `Message` 物件可在回應元資料的 `"anthropic-response"` 金鑰下取得。這讓你可以存取未被 Spring AI 抽象明確對應的任何欄位：

```java
ChatResponse response = chatModel.call(new Prompt("Hello"));

com.anthropic.models.messages.Message rawMessage =
    (com.anthropic.models.messages.Message) response.getMetadata().get("anthropic-response");

// 存取原生 SDK 欄位
rawMessage.stopReason();    // Optional<StopReason>
rawMessage.content();       // List<ContentBlock>
rawMessage.usage();         // 包含快取 token 詳細資料的 Usage
```

::: info
原始回應僅適用於同步呼叫。串流回應不包含此內容。
:::

## 技能 (Skills) {#_skills}

Anthropic 的 [Skills API](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) 透過用於文件產生的專用預封裝功能擴展了 Claude 的能力。
技能使 Claude 能夠建立實際可下載的檔案——Excel 試算表、PowerPoint 簡報、Word 文件和 PDF——而不僅僅是描述這些文件可能包含的內容。

::: info
**支援的模型**

Claude Sonnet 4、Claude Sonnet 4.5、Claude Opus 4 及更新版本模型支援技能功能。

**需求**

- 技能需要程式碼執行能力（在設定技能時由 Spring AI 自動啟用）
- 每次請求最多 8 個技能
- 產生的檔案可透過 Files API 在 24 小時內下載
:::

### 預建的 Anthropic 技能 {#_pre_built_anthropic_skills}

Spring AI 透過 `AnthropicSkill` 列舉提供對 Anthropic 預建技能的型別安全存取：

| 技能 | 說明 | 產生的檔案類型 |
| --- | --- | --- |
| `XLSX` | Excel 試算表產生與操作 | `.xlsx` (Microsoft Excel) |
| `PPTX` | PowerPoint 簡報建立 | `.pptx` (Microsoft PowerPoint) |
| `DOCX` | Word 文件產生 | `.docx` (Microsoft Word) |
| `PDF` | PDF 文件建立 | `.pdf` (Portable Document Format) |

### 基本用法 {#_basic_usage_3}

將技能新增至你的 `AnthropicChatOptions` 以啟用它們：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create an Excel spreadsheet with Q1 2025 sales data. " +
        "Include columns for Month, Revenue, and Expenses with 3 rows of sample data.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(4096)
            .skill(AnthropicSkill.XLSX)
            .build()
    )
);

// Claude 將產生實際的 Excel 檔案
String responseText = response.getResult().getOutput().getText();
System.out.println(responseText);
// 輸出："I've created an Excel spreadsheet with your Q1 2025 sales data..."
```

### 多個技能 {#_multiple_skills}

你可以在單一請求中啟用多個技能（最多 8 個）：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create a sales report with both an Excel file containing the raw data " +
        "and a PowerPoint presentation summarizing the key findings.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(8192)
            .skill(AnthropicSkill.XLSX)
            .skill(AnthropicSkill.PPTX)
            .build()
    )
);
```

### 使用 AnthropicSkillContainer 進行進階設定 {#_using_anthropicskillcontainer_for_advanced_configuration}

若要更好地控制技能類型與版本，請直接使用 `AnthropicSkillContainer`：

```java
AnthropicSkillContainer container = AnthropicSkillContainer.builder()
    .skill(AnthropicSkill.XLSX)
    .skill(AnthropicSkill.PPTX, "20251013") // 特定版本
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the quarterly report",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(4096)
            .skillContainer(container)
            .build()
    )
);
```

### 下載產生的檔案 {#_downloading_generated_files}

當 Claude 使用技能產生檔案時，回應中包含可用於透過 Files API 下載實際檔案的檔案 ID。
Spring AI 提供 `AnthropicSkillsResponseHelper` 工具類別，用於擷取檔案 ID 及下載檔案。

#### 擷取檔案 ID {#_extracting_file_ids}

```java
import org.springframework.ai.anthropic.AnthropicSkillsResponseHelper;

ChatResponse response = chatModel.call(prompt);

// 從回應中擷取所有檔案 ID
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

for (String fileId : fileIds) {
    System.out.println("Generated file ID: " + fileId);
}
```

#### 下載所有檔案 {#_downloading_all_files}

`AnthropicSkillsResponseHelper` 提供了一次下載所有產生檔案的便利方法。
這需要 `AnthropicClient` 實例（與用於建立聊天模型的實例相同）：

```java
import com.anthropic.client.AnthropicClient;

@Autowired
private AnthropicClient anthropicClient;

// 下載所有檔案至目標目錄
Path targetDir = Path.of("generated-files");
Files.createDirectories(targetDir);

List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
        response, anthropicClient, targetDir);

for (Path file : savedFiles) {
    System.out.println("Downloaded: " + file.getFileName() +
                       " (" + Files.size(file) + " bytes)");
}
```

#### 擷取容器 ID {#_extracting_container_id}

對於具有技能的多輪對話，你可以擷取容器 ID 以重複使用：

```java
String containerId = AnthropicSkillsResponseHelper.extractContainerId(response);

if (containerId != null) {
    System.out.println("Container ID for reuse: " + containerId);
}
```

### 完整範例 {#_complete_example_2}

以下是示範技能用法與檔案下載的完整範例：

```java
@Service
public class DocumentGenerationService {

    private final AnthropicChatModel chatModel;
    private final AnthropicClient anthropicClient;

    public DocumentGenerationService(AnthropicChatModel chatModel,
                                     AnthropicClient anthropicClient) {
        this.chatModel = chatModel;
        this.anthropicClient = anthropicClient;
    }

    public Path generateSalesReport(String quarter, Path outputDir) throws IOException {
        // 使用技能產生 Excel 報告
        ChatResponse response = chatModel.call(
            new Prompt(
                "Create an Excel spreadsheet with " + quarter + " sales data. " +
                "Include Month, Revenue, Expenses, and Profit columns.",
                AnthropicChatOptions.builder()
                    .model(Model.CLAUDE_SONNET_4_5)
                    .maxTokens(4096)
                    .skill(AnthropicSkill.XLSX)
                    .build()
            )
        );

        // 從回應中擷取檔案 ID
        List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

        if (fileIds.isEmpty()) {
            throw new RuntimeException("No file was generated");
        }

        // 下載所有產生的檔案
        List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
                response, anthropicClient, outputDir);

        return savedFiles.get(0);
    }
}
```

### 最佳實務 {#_best_practices_2}

1. ***使用合適的模型***：技能在 Claude Sonnet 4 及更新版本模型上表現最佳。請確保你使用的是受支援的模型。
2. ***設定足夠的最大 token 數***：文件產生可能需要大量的 token。對於複雜文件，請使用 `maxTokens(4096)` 或更高值。
3. ***在提示詞中明確具體***：提供關於文件結構、內容和格式的清楚、詳細指令。
4. ***及時處理檔案下載***：產生的檔案會在 24 小時後過期。請在產生後盡快下載檔案。
5. ***檢查檔案 ID***：在嘗試下載之前，務必確認已傳回檔案 ID。某些提示詞可能會導致文字回應而未產生檔案。
6. ***使用防禦性錯誤處理***：將檔案操作包裝在 try-catch 區塊中，以適當處理網路問題或過期檔案。

```java
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

if (fileIds.isEmpty()) {
    // Claude 可能傳回了文字而非產生檔案
    String text = response.getResult().getOutput().getText();
    log.warn("No files generated. Response: {}", text);
    return;
}

try {
    List<Path> files = AnthropicSkillsResponseHelper.downloadAllFiles(
            response, anthropicClient, targetDir);
    // 處理檔案...
} catch (IOException e) {
    log.error("Failed to download file: {}", e.getMessage());
}
```

## Web 搜尋 {#_web_search}

Anthropic 的 [Web 搜尋](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/web-search)工具允許 Claude 在對話期間搜尋網路，並利用搜尋結果產生附帶引文的回應。

::: info
- Web 搜尋是內建的伺服器端工具——不需要外部工具回呼
- Web 搜尋結果會自動包含帶有 URL 的引文
- 你可以在同一個請求中將 Web 搜尋與其他工具（函式呼叫、程式碼執行、技能）結合使用
:::

### 基本用法 {#_basic_usage_4}

透過在聊天選項中新增 `AnthropicWebSearchTool` 來啟用 Web 搜尋：

```java
var webSearch = AnthropicWebSearchTool.builder().build();

ChatResponse response = chatModel.call(
    new Prompt("What is the latest released version of Spring AI?",
        AnthropicChatOptions.builder()
            .webSearchTool(webSearch)
            .build()));

String answer = response.getResult().getOutput().getText();
```

### 組態選項 {#_configuration_options}

| 選項 | 說明 | 預設值 |
| --- | --- | --- |
| maxUses | Claude 每次請求可執行的最大 Web 搜尋次數 | - |
| allowedDomains | 僅限在這些網域名稱中取得搜尋結果 | - |
| blockedDomains | 從搜尋結果中排除這些網域名稱 | - |
| userLocation | 用於在地化搜尋結果的大約使用者位置（城市、國家、地區、時區） | - |

### 網域篩選 {#_domain_filtering}

限制或排除搜尋結果中的特定網域：

```java
var webSearch = AnthropicWebSearchTool.builder()
    .allowedDomains(List.of("docs.spring.io", "github.com"))
    .blockedDomains(List.of("example.com"))
    .maxUses(5)
    .build();
```

### 使用者位置 {#_user_location}

提供大約位置以在地化搜尋結果：

```java
var webSearch = AnthropicWebSearchTool.builder()
    .userLocation("San Francisco", "US", "California", "America/Los_Angeles")
    .build();
```

### 存取 Web 搜尋結果 {#_accessing_web_search_results}

Web 搜尋結果與引文可在回應元資料中取得：

```java
ChatResponse response = chatModel.call(
    new Prompt("What happened in tech news today?",
        AnthropicChatOptions.builder()
            .webSearchTool(AnthropicWebSearchTool.builder().build())
            .build()));

// 取得 Web 搜尋結果
@SuppressWarnings("unchecked")
List<AnthropicWebSearchResult> results =
    (List<AnthropicWebSearchResult>) response.getMetadata().get("web-search-results");

if (results != null) {
    for (AnthropicWebSearchResult result : results) {
        System.out.println("Title: " + result.title());
        System.out.println("URL: " + result.url());
        System.out.println("Page age: " + result.pageAge());
    }
}

// 取得 Web 搜尋引文
@SuppressWarnings("unchecked")
List<Citation> citations =
    (List<Citation>) response.getMetadata().get("citations");

if (citations != null) {
    for (Citation citation : citations) {
        if (citation.getType() == Citation.LocationType.WEB_SEARCH_RESULT_LOCATION) {
            System.out.println("Source: " + citation.getUrl());
            System.out.println("Title: " + citation.getDocumentTitle());
            System.out.println("Cited text: " + citation.getCitedText());
        }
    }
}
```

### Spring Boot 組態 {#_spring_boot_configuration_2}

透過 `application.properties` 或 `application.yml` 設定 Web 搜尋：

```properties
spring.ai.anthropic.chat.web-search-tool.max-uses=5
spring.ai.anthropic.chat.web-search-tool.allowed-domains=docs.spring.io,github.com
spring.ai.anthropic.chat.web-search-tool.user-location.city=San Francisco
spring.ai.anthropic.chat.web-search-tool.user-location.country=US
```

## 可觀測性 {#_observability}

Spring AI 在每次 Anthropic 呼叫時會在兩個層級發送 Micrometer observation：

- ***Chat-model 層級。*** `gen_ai.client.operation` observation 會包裝對 `AnthropicChatModel.call(…)` 或 `.stream(…)` 的每次呼叫，攜帶請求參數、回應元資料和 token 用量。有關標籤與指標的完整組合，請參閱[可觀測性參考指南](../../observability/index.md)。
- ***HTTP 層級。*** `okhttp.requests` observation 會包裝對 Anthropic API 的每次 HTTP 嘗試，攜帶 HTTP 方法、URI、狀態碼和例外標籤。每個請求也會在線路上將 `traceparent` 傳播到任何下游服務（AI 閘道、OpenAI 相容的推論伺服器、Proxy）。

對於 `call(…)` 和 `stream(…)`，`okhttp.requests` observation 都巢狀於 `gen_ai.client.operation` observation 之下，因此發送給 Anthropic 的 `traceparent` 攜帶著呼叫者的追蹤。
唯一的例外是使用透過 `AnthropicChatModel.builder().anthropicClientAsync(…)` 設定的自訂非同步用戶端進行串流：Spring AI 會繼續使用該用戶端，但其 HTTP observation 不會巢狀於 chat-model observation 之下。

Anthropic Java SDK 也可以發送自己的 OpenTelemetry span。
Spring AI 在其建構的用戶端中將其關閉，因為上述 observation 已經涵蓋了每個請求。
你自行建構並傳遞給 `AnthropicChatModel.builder()` 的用戶端將保留你賦予它的任何 SDK 追蹤設定。

在具有 `spring-boot-starter-actuator` 和追蹤橋接器（`micrometer-tracing-bridge-otel` 或 `micrometer-tracing-bridge-brave`）的 Spring Boot 應用程式中，這兩個層級會自動綁定——不需要額外宣告啟用。
對於非 Boot 應用程式，請傳入 `ObservationRegistry` 給 `AnthropicChatModel.builder()`：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### Anthropic 伺服器端 span {#_anthropic_server_side_spans}

Claude API 也可以將每個請求自己的 span（例如 `anthropic.messages.create`）匯出到你的可觀測性平台。
因為 Spring AI 會在每個請求中發送 `traceparent` 標頭，所以這些 span 會加入你應用程式的追蹤中，位於該請求的 `okhttp.requests` span 之下。
這不需要程式碼或 Spring AI 組態；你可以在 Anthropic 端進行設定。

1. 在 Claude Console 中，組織管理員新增遙測目的地：你的可觀測性平台的 OTLP/HTTP 端點及其憑據。
   該目的地必須涵蓋你的應用程式所使用的 API 金鑰工作區。
   有關步驟，請參閱 [Use OpenTelemetry with the Claude API](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api)。
2. 將你應用程式的追蹤匯出到同一個可觀測性平台，以便將雙方顯示為單一追蹤。
3. 若要尋找 Anthropic span，請以 `service.name` = `claude-platform` 進行篩選。

請記住：

- Claude API 遵循 `traceparent` 中的採樣標記：當你的應用程式不對請求進行採樣時，該 API 也不會為其發送 span。
  Spring Boot 預設採樣 10% 的請求，你可以透過 `management.tracing.sampling.probability` 進行修改。
- Claude API 僅讀取 W3C `traceparent` 標頭，這是 Spring Boot 的預設值。
  如果你使用 B3 傳播，請一併新增 W3C，例如設定 `management.tracing.propagation.type=w3c,b3`。
- AWS 上的 Claude Platform 尚無法讀取 `traceparent`，因此發送給它的請求 span 一律會啟動各自獨立的追蹤。

### 連線池指標（選擇性啟用） {#_connection_pool_metrics_opt_in}

Spring AI 還可以將 OkHttp 連線池量表（包含 `state=active|idle` 和 `client.kind=sync|async` 的 `okhttp.pool.connection.count`）繫結到應用程式的 `MeterRegistry`。
這些屬於次要遙測資料——對於容量微調很有用，但追蹤或單次請求延遲並不需要——因此預設為停用。

要在 Spring Boot 應用程式中啟用它們：

```properties
spring.ai.anthropic.chat.connection-pool-metrics-enabled=true
```

對於非 Boot 應用程式，直接將 `MeterRegistry` 傳遞給建構器；只要提供了 registry，量表就會自動繫結：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 調度器執行器（進階） {#_http_dispatcher_executor_advanced}

預設情況下，Spring AI 管理 OkHttp 調度器的執行器——這是一個無界限的平台執行緒池，複製了 SDK 的標準行為。
對於具有高 HTTP 並行量的工作負載，或者要利用 Java 21+ 虛擬執行緒，你可以提供自己的 `ExecutorService`：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

同一個執行器為同步和非同步用戶端提供支援。
當你提供自己的執行器時，你需要管理它的生命週期——Spring AI 永遠不會在其上呼叫 `shutdown()`。
若省略，內部執行器將自動建立並清理。

## 記錄 {#_logging}

透過設定環境變數來啟用 SDK 記錄：

```bash
export ANTHROPIC_LOG=debug
```

## 限制 {#_limitations}

目前尚不支援以下功能：

- Amazon Bedrock 後端
- Google Vertex AI 後端

這些功能計畫在未來的版本中推出。

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 底層使用官方的 `anthropic-java` SDK，並透過 `SpringAiAnthropicHttpClient.Builder` 建構的自訂 OkHttp 用戶端來設定其 HTTP 傳輸。
你可以透過公開一個或多個 `AnthropicHttpClientBuilderCustomizer` bean，在建立底層 `OkHttpClient` 之前攔截該建構器。

```java
@FunctionalInterface
public interface AnthropicHttpClientBuilderCustomizer {
    void customize(SpringAiAnthropicHttpClient.Builder builder);
}
```

典型使用案例包括：

- 註冊 OkHttp `Interceptor` 實例（身分驗證、傳播標頭、自訂記錄）；
- 替換調度器的 `ExecutorService`（例如，將非同步 I/O 路由至虛擬執行緒）；
- 設定建構器所公開的 Proxy、SSL、主機名稱驗證或連線池大小。

當應用程式上下文中存在多個 customizer bean 時，它們會按照 `@Order` / `@Priority` 順序在 Spring AI 自身的預設值之後套用，因此使用者程式碼優先。

::: info
每個 `AnthropicChatModel` 都會**兩次**呼叫每個 customizer——一次針對同步用戶端，一次針對支援該模型的非同步用戶端。
實作應具備等冪性（即多次呼叫是安全的）。
:::

透過 `AnthropicChatModel.Builder` 手動組裝模型時，也可以使用相同的掛鉤。
在這種情況下，自訂程式會依照註冊順序套用；`@Order` 註解在 Spring 的 bean 容器外部無效：

```java
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder().model("claude-sonnet-4-20250514").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 其他資源 {#_additional_resources}

- [官方 Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java)
- [Anthropic API 文件](https://docs.anthropic.com/)
- [Claude 模型清單](https://docs.anthropic.com/en/docs/about-claude/models)