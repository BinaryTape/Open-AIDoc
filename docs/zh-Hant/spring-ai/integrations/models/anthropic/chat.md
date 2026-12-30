# Anthropic Chat

Spring AI 透過官方 [Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java) 支援 Anthropic 的 Claude 模型，提供透過 Anthropic API 存取 Claude 的途徑。

## 先決條件 {#_prerequisites}

在 [Anthropic Console](https://console.anthropic.com/) 建立帳戶，並在 [API Keys 頁面](https://console.anthropic.com/settings/keys) 產生 API 金鑰。

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 產物發佈於 Maven Central 和 Spring Snapshot 儲存庫。
請參閱[產物儲存庫 (Artifact Repositories)](../../../get-started/project-setup.md#artifact-repositories) 一節，將這些儲存庫新增至您的建構系統中。

為協助相依性管理，Spring AI 提供 BOM（物料清單，Bill of Materials），以確保整個專案中使用一致的 Spring AI 版本。
請參閱[相依性管理 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 一節，將 Spring AI BOM 新增至您的建構系統中。

## 自動設定 {#_auto_configuration}

可透過 `spring-ai-starter-model-anthropic` starter 取得 Spring Boot 自動設定。

**Maven**

將其新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

**Gradle**

或新增至 Gradle 的 `build.gradle` 建置檔案：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-anthropic'
}
```

::: tip
請參閱[相依性管理 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 一節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 組態屬性 {#_configuration_properties}

使用 `spring.ai.anthropic.*` 屬性設定 Anthropic 連線與聊天選項：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.anthropic.api-key` | Anthropic API 金鑰 | - |
| `spring.ai.anthropic.base-url` | API 基礎 URL | `https://api.anthropic.com` |
| `spring.ai.anthropic.timeout` | 啟動時寫入共用 HTTP 用戶端的建構期預設逾時時間。可透過在 `ChatClient` 上設定的 `AnthropicChatOptions.timeout()` 或每次請求的提示詞選項按呼叫覆寫。 | `60s` |
| `spring.ai.anthropic.max-retries` | 失敗請求的最大重試次數 | `2` |
| `spring.ai.anthropic.custom-headers.*` | 要新增至所有 Anthropic 用戶端請求的自訂 HTTP 標頭 | - |
| `spring.ai.anthropic.chat.model` | 模型名稱 | `claude-haiku-4-5` |
| `spring.ai.anthropic.chat.max-tokens` | 最大 Token 數 | `4096` |
| `spring.ai.anthropic.chat.temperature` | 已棄用並伴隨 `WARN` 記錄被忽略；請移除此屬性。 | - |
| `spring.ai.anthropic.chat.top-p` | 已棄用並伴隨 `WARN` 記錄被忽略；請移除此屬性。 | - |
| `spring.ai.anthropic.chat.top-k` | 已棄用並伴隨 `WARN` 記錄被忽略；請移除此屬性。 | - |
| `spring.ai.anthropic.chat.cache-options.strategy` | 要使用的快取策略 | `NONE` |
| `spring.ai.anthropic.chat.cache-options.multi-block-system-caching` | 為每個系統訊息使用個別區塊 | `false` |
| `spring.ai.anthropic.chat.http-headers` | 傳遞給個別 API 呼叫的每次請求 HTTP 標頭。 | - |
| `spring.ai.anthropic.chat.inference-geo` | 處理請求的地理區域（`us` 或 `eu`） | - |
| `spring.ai.anthropic.chat.web-search-tool.max-uses` | 每次請求的最大 Web 搜尋次數 | - |
| `spring.ai.anthropic.chat.web-search-tool.allowed-domains` | 限制搜尋結果的網域列表（以逗號分隔） | - |
| `spring.ai.anthropic.chat.web-search-tool.blocked-domains` | 從搜尋結果中排除的網域列表（以逗號分隔） | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.city` | 用於在地化搜尋結果的城市 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.country` | ISO 3166-1 alpha-2 國家代碼 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.region` | 地區或省/州 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.timezone` | IANA 時區識別碼 | - |
| `spring.ai.anthropic.chat.service-tier` | 容量路由：`auto`（若可用則優先使用優先容量）或 `standard_only`（一律使用標準容量）。請參閱[服務層級 (Service Tiers)](https://docs.claude.com/en/api/service-tiers)。 | - |

## 手動設定 {#_manual_configuration}

[AnthropicChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatModel.java) 實作了 `ChatModel` 介面，並使用官方的 Anthropic Java SDK 連線至 Claude。

**Maven**

將 `spring-ai-anthropic` 相依性新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-anthropic</artifactId>
</dependency>
```

**Gradle**

或新增至 Gradle 的 `build.gradle` 建置檔案：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-anthropic'
}
```

::: tip
請參閱[相依性管理 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 一節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 驗證 {#_authentication}

以程式碼方式或透過環境變數設定您的 API 金鑰：

```java
var chatOptions = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(1024)
    .apiKey(System.getenv("ANTHROPIC_API_KEY"))
    .build();

var chatModel = AnthropicChatModel.builder()
    .options(chatOptions)
    .build();
```

或設定環境變數並讓 SDK 自動偵測：

```bash
export ANTHROPIC_API_KEY=<your-api-key>
```

```java
// API 金鑰將從 ANTHROPIC_API_KEY 環境變數中偵測
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .model("claude-sonnet-4-6")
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

[AnthropicChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 類別提供了模型組態，例如使用的模型、最大 Token 數與停止序列。

在啟動時，使用 `AnthropicChatModel.builder().options(options).build()` 設定預設選項。

在執行期，您可以透過在 `Prompt` 呼叫中新增特定請求的新選項來覆寫預設選項。
例如，若要針對特定請求覆寫預設模型與最大 Token 數：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .maxTokens(2048)
        .build()
    ));
```

### 聊天選項 {#_chat_options}

| 選項 | 說明 | 預設值 |
| --- | --- | --- |
| model | 要使用的 Claude 模型名稱。模型包括：`claude-opus-5-5`、`claude-sonnet-5-5`、`claude-haiku-5-5`、`claude-sonnet-4-6`、`claude-haiku-4-5` 等。請參閱 [Claude 模型](https://docs.anthropic.com/en/docs/about-claude/models)。 | `claude-haiku-4-5` |
| maxTokens | 在回應中產生的最大 Token 數。 | 4096 |
| temperature | 已棄用並伴隨 `WARN` 記錄被忽略；請移除此選項。 | - |
| topP | 已棄用並伴隨 `WARN` 記錄被忽略；請移除此選項。 | - |
| topK | 已棄用並伴隨 `WARN` 記錄被忽略；請移除此選項。 | - |
| stopSequences | 會導致模型停止產生的自訂序列。 | - |
| apiKey | 驗證用的 API 金鑰。若未設定，會自動從 `ANTHROPIC_API_KEY` 環境變數中偵測。 | - |
| baseUrl | Anthropic API 的基礎 URL。 | [api.anthropic.com](https://api.anthropic.com) |
| timeout | 單次呼叫的逾時覆寫。當透過 `ChatClient.Builder.defaultOptions()` 或特定請求的 `ChatClient.prompt().options(…)` 設定時，它僅限制該次呼叫，並覆寫 `spring.ai.anthropic.timeout` 的建構期預設值。 | 60 秒 |
| maxRetries | 失敗請求的最大重試嘗試次數。 | 2 |
| proxy | HTTP 用戶端的 Proxy 設定。 | - |
| customHeaders | 包含在所有請求中的自訂 HTTP 標頭（用戶端層級）。 | - |
| httpHeaders | 特定請求的 HTTP 標頭。這些標頭會透過 `MessageCreateParams.putAdditionalHeader()` 新增至個別 API 呼叫中。適用於請求層級的追蹤、Beta API 標頭或路由。 | - |
| cacheOptions | 用於設定提示詞快取行為的選項。包含快取策略、多區塊快取、TTL 和內容長度需求。 | - |
| thinking | 思考組態。使用便捷建構方法 `thinkingEnabled(budgetTokens)`、`thinkingEnabled(budgetTokens, display)`、`thinkingAdaptive()`、`thinkingAdaptive(display)` 或 `thinkingDisabled()`，或者傳入原始的 `ThinkingConfigParam`。`display` 參數控制思考內容在回應中的呈現方式：`SUMMARIZED`（精簡摘要）或 `OMITTED`（已隱藏刪除，僅保留簽名）。 | - |
| outputConfig | 結構化輸出（JSON schema）與工作量控制的輸出組態。使用 `outputConfig(OutputConfig)` 進行完整控制，或使用便捷方法 `outputSchema(String)` 與 `effort(OutputConfig.Effort)`。需要 `claude-sonnet-4-6` 或更新版本。 | - |
| inferenceGeo | 控制處理請求的地理區域。支援的值：`us`、`eu`。用於資料落地 (data residency) 合規性。可透過 `spring.ai.anthropic.chat.inference-geo` 設定。 | - |
| serviceTier | 控制請求的容量路由。使用 `AnthropicServiceTier.AUTO` 適時利用優先容量，或使用 `STANDARD_ONLY` 始終使用標準容量。請參閱[服務層級 (Service Tiers)](https://docs.claude.com/en/api/service-tiers)。 | - |

### 工具呼叫選項 {#_tool_calling_options}

| 選項 | 說明 | 預設值 |
| --- | --- | --- |
| toolChoice | 控制模型呼叫哪個工具（若有的話）。使用 `ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool` 或 `ToolChoiceNone`。 | AUTO |
| toolCallbacks | 要註冊到模型的工具回呼清單。 | - |
| disableParallelToolUse | 為 true 時，模型在每次回應中最多只會使用一個工具。 | false |

::: tip
除了模型專屬的 [AnthropicChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 之外，您也可以使用通用的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體，透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立。
:::

## 速率限制元資料 {#_rate_limit_metadata}

Anthropic API 在每個回應中都包含[速率限制標頭](https://docs.anthropic.com/en/api/rate-limits#response-headers)，回報您目前的請求與 Token 配額，以及各個時間範圍重設的時間點。
Spring AI 透過標準的 `ChatResponseMetadata#getRateLimit()` 存取方法公開這些資料，該方法會傳回從回應標頭中填入資料的 `AnthropicRateLimit`。

通用的 `RateLimit` 介面公開了請求與 Token 相關方法：

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 總請求上限
rateLimit.getRequestsRemaining();  // 目前時間範圍內剩餘的請求數
rateLimit.getRequestsReset();      // 距離請求時間範圍重設的時間

rateLimit.getTokensLimit();        // 總 Token 上限
rateLimit.getTokensRemaining();    // 目前時間範圍內剩餘的 Token 數
rateLimit.getTokensReset();        // 距離 Token 時間範圍重設的時間
```

Anthropic 也會分別回報輸入 Token 與輸出 Token 的獨立存儲桶。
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

如果 Anthropic 在特定回應中未傳回任何速率限制標頭，`getRateLimit()` 會改為傳回 `EmptyRateLimit` 執行個體，以符合其他 Spring AI 提供者所使用的慣例。

同步 `call(Prompt)` 和串流 `stream(Prompt)` 路徑都會填入速率限制元資料。
對於串流回應，標頭會在串流開始時讀取一次，並附加到攜帶最終用量的回應區塊上，因此 `getRateLimit()` 在該處會解析為已填入資料的 `AnthropicRateLimit`。

::: info
為了讀取回應標頭，串流路徑會在 `Schedulers.boundedElastic()` 背景工作執行緒上取用 Anthropic SDK 的阻塞串流，因此在串流持續期間，串流呼叫會佔用一個背景工作執行緒。
:::

## 工具呼叫 {#_tool_calling}

`AnthropicChatModel` 支援工具呼叫。
Claude 可以請求執行工具，但本身並不直接執行工具——由 Spring AI 負責處理執行。

對於大多數應用程式，請使用帶有自動註冊之 `ToolCallingAdvisor` 的 `ChatClient`——請參閱[工具呼叫 (Tool Calling)](../../../tools/index.md)。
若需要由您自行驅動迴圈的底層控制（例如將工具呼叫與[提示詞快取](./prompt-caching.md)結合時），請參閱 [ChatModel 工具呼叫](../../../tools/chatmodel.md)。

### 工具選擇選項 {#_tool_choice_options}

使用 `toolChoice` 選項控制 Claude 選擇哪一個工具：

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

// 完全停用工具使用
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceNone.builder().build())
    .toolCallbacks(...)
    .build();
```

::: tip
Anthropic Java SDK 為常用的工具選擇提供了便利的靜態工廠方法，可使您的程式碼更為簡潔：

- `ToolChoice.auto()` 可用來替代 `ToolChoice.ofAuto(…)`。
- `ToolChoice.any()` 可用來替代 `ToolChoice.ofAny(…)`。
- `ToolChoice.none()` 可用來替代 `ToolChoice.ofNone(…)`。
:::

## 串流 {#_streaming}

Anthropic SDK 模組同時支援同步與串流回應。
串流允許 Claude 在產生回應時以增量方式傳回。

```java
Flux<ChatResponse> stream = chatModel.stream(new Prompt("Tell me a story"));

stream.subscribe(response -> {
    String content = response.getResult().getOutput().getText();
    if (content != null) {
        System.out.print(content);
    }
});
```

## 延伸思考 {#_extended_thinking}

Anthropic Claude 模型支援「思考 (thinking)」功能，允許模型在提供最終答案之前展示其推理過程。
這對於需要逐步推理的複雜問題特別有用，例如數學、邏輯和分析任務。

::: info
**支援的模型**

目前所有的 Claude 模型皆支援思考，但模型所接受的組態取決於具體模型：

- **Claude Sonnet 4.6 與 Claude Opus 4.6**：自適應思考 (`thinkingAdaptive()`)。思考預算 (`thinkingEnabled(budget)`) 仍然有效，但已被棄用。
- **Claude Opus 4.7 及更新版本，以及 Claude 5 系列模型**：僅支援自適應思考。思考預算會被拒絕並傳回 400 錯誤。
- **Claude Haiku 4.5**（預設模型）：僅支援思考預算。自適應思考會被拒絕並傳回 400 錯誤。

在 Claude 5 模型上，思考功能預設為開啟，且部分模型會拒絕 `thinkingDisabled()`。
請參閱 Anthropic 文件中的[思考 (Thinking)](https://platform.claude.com/docs/en/build-with-claude/thinking) 以了解各模型的組態。
:::

### 思考組態 {#_thinking_configuration}

若要啟用思考，請視模型而定使用自適應思考或設定思考預算。
思考預算的 `budgetTokens` 必須 &gt;= 1024 且小於 `maxTokens`。

### 便捷 Builder 方法 {#_convenience_builder_methods}

`AnthropicChatOptions.Builder` 提供思考組態的便捷方法：

```java
// 使用特定的 Token 預算啟用思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L)    // 預算必須 >= 1024 且 < maxTokens
    .build();

// 讓 Claude 自適應決定是否進行思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .thinkingAdaptive()
    .build();

// 明確停用思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .thinkingDisabled()
    .build();
```

您也可以直接使用原始 SDK 的 `ThinkingConfigParam`：

```java
import com.anthropic.models.messages.ThinkingConfigParam;
import com.anthropic.models.messages.ThinkingConfigEnabled;

var options = AnthropicChatOptions.builder()
    .thinking(ThinkingConfigParam.ofEnabled(
        ThinkingConfigEnabled.builder().budgetTokens(10000L).build()))
    .build();
```

### 思考呈現設定 {#_thinking_display_setting}

預設值取決於模型：Claude Sonnet 4.6、Claude Opus 4.6 及更早的模型會傳回摘要思考，而較新的模型則會予以省略。
您可以使用 `display` 參數來控制此行為以降低 Token 成本：

- ***`SUMMARIZED`*** — Claude 仍然會進行完整思考，但傳回的是精簡摘要而非原始的思考鏈 (chain-of-thought)。在減少輸出 Token 的同時，仍能提供推理過程的深入見解。
- ***`OMITTED`*** — 會執行思考，但從回應中完全隱藏刪除。僅傳回密碼編譯簽名（多輪對話連續性所需）。輸出 Token 成本最低。

```java
import com.anthropic.models.messages.ThinkingConfigEnabled;
import com.anthropic.models.messages.ThinkingConfigAdaptive;

// 啟用思考並使用摘要呈現
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.SUMMARIZED)
    .build();

// 啟用思考並使用省略呈現
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.OMITTED)
    .build();

// 自適應思考並使用摘要呈現
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingAdaptive(ThinkingConfigAdaptive.Display.SUMMARIZED)
    .build();
```

::: info
呈現設定不會影響最終答案的品質——無論如何，Claude 執行的思考量都是相同的。
它僅控制回應中傳回哪些思考內容。
:::

### 非串流範例 {#_non_streaming_example}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

// 回應為單次生成，其訊息依序包含各內容區塊：
// ReasoningPart（思考或隱藏思考）、TextPart、ToolCallPart...
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ReasoningPart reasoning) {
        if (AnthropicChatModel.PAYLOAD_REDACTED_THINKING.equals(reasoning.payload().kind())) {
            // 基於安全考量隱藏的推理：無文字，僅有待重播的不透明負載
            System.out.println("Redacted thinking");
        }
        else {
            // Claude 的推理；簽名位於 reasoning.payload().data()
            System.out.println("Thinking: " + reasoning.text());
        }
    }
    else if (part instanceof TextPart text) {
        System.out.println("Answer: " + text.text());
    }
}
// 便捷檢視方法
System.out.println(message.getReasoning());  // ReasoningParts 部分
System.out.println(message.getText());       // 合併後的 TextParts
```

### 串流範例 {#_streaming_example}

串流模式完全支援思考功能。
每個串流區塊都攜帶一個標記有所屬內容區塊索引的 part（請參閱 `StreamingParts`）：思考增量 (delta) 會以部分的 `ReasoningPart` 送達，簽名則作為僅攜帶負載的部分 `ReasoningPart`，文字增量則為部分的 `TextPart`。
隱藏的思考區塊以及 Spring AI 尚未建立模型的任何區塊（例如伺服器端工具使用或其結果），會在該區塊完成時以一個完整的 part 送達。
工具使用會在該區塊開始時宣布，其後的各個輸入增量會作為非工具呼叫的部分 `ToolCallPart` 送達（請參閱[串流工具呼叫引數](../../../tools/loop.md#streaming-tool-call-arguments)）。
完整的工具呼叫會在回應的最後一個區塊中送達，與以往完全相同。
`MessageAggregator`（由 `ChatClient` 和 advisors 使用）會從這些區塊中重建有序的 parts。

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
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
            // 回答增量
            System.out.print(text.text());
        }
    }
});
```

串流結束時聚合的訊息與上述非串流回應的結構相同：`getParts()` 依區塊順序保存完整的 `ReasoningPart`（文字加上簽名）、`TextPart` 以及任何 `ToolCallPart`。

::: info
在某個過渡版本中，串流區塊還攜帶來自早期版本的元資料金鑰：`thinking`（`AnthropicChatModel.THINKING_METADATA_KEY`，在思考增量時為 `true`）、`thinkingText`（`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`，即思考增量）、`signature` 和 `data`。
這些均已棄用；請改為讀取 parts。
:::

### 回應結構 {#_response_structure}

啟用思考後，回應訊息包含以下 parts：

| Part | 負載 | 說明 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("anthropic", "signature", …)` | `text()` 中的 Claude 推理。負載為必須原樣重播的密碼編譯簽名。 |
| ***`ReasoningPart` (redacted)*** | `OpaquePayload("anthropic", "redacted_thinking", …)` | 基於安全考量隱藏的推理，由 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING` 負載種類識別。`text()` 為 `null`。 |
| ***`TextPart`*** | *(無)* | 回答文字，亦可透過 `getText()` 取得合併文字。 |
| ***`ToolCallPart`*** | *(無)* | 工具呼叫，亦可透過 `getToolCalls()` 取得。 |
| ***`UnknownPart`*** | *(無)* | Spring AI 尚未建立模型的區塊（伺服器端工具使用、Web 搜尋和程式碼執行結果、容器上傳），保留為原始 JSON。它會原封不動地重播給 Anthropic，例如繼續以 `pause_turn` 暫停的對話輪次，或保留 Web 搜尋結果的引用。來自其他提供者的 part 不會被重播。 |

### 結合工具呼叫的思考 {#_thinking_with_tool_calls}

當啟用思考且 Claude 決定呼叫工具時，該回應中的思考區塊會自動保留，並與工具執行結果一起在後續請求中重播。
從重播中省略思考區塊不會導致請求失敗，但 Anthropic 隨後會以無延伸思考的方式默默回答；當發生這種情況時，Spring AI 會記錄警告記錄。

不需要特殊設定。
無論您使用自動管理的工具迴圈（帶有 `ToolCallingAdvisor` 的 `ChatClient`）還是透過 `ToolCallingManager` 手動驅動迴圈，Spring AI 都會透明地處理重播。

## 多模態支援 {#_multi_modal_support}

Anthropic SDK 模組支援多模態輸入，允許您在提示詞中隨文字一起傳送圖片和 PDF 文件。

### 圖片輸入 {#_image_input}

使用 `Media` 類別傳送圖片給 Claude 進行分析：

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("What do you see in this image?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

```java [media(…)]
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .text("What do you see in this image?")
    .media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

:::

支援的圖片格式：PNG、JPEG、GIF、WebP。
圖片可以透過以下方式提供：

- 位元組陣列（自動進行 Base64 編碼）
- HTTPS URL（直接傳遞至 API）

### PDF 文件輸入 {#_pdf_document_input}

傳送 PDF 文件供 Claude 分析：

::: code-group

```java [MediaPart]
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Please summarize this document."))
    .part(MediaPart.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

```java [media(…)]
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .text("Please summarize this document.")
    .media(List.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

:::

### 多個媒體項目 {#_multiple_media_items}

您可以在單一訊息中包含多張圖片或文件：

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Compare these two images."))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Compare these two images.")
    .media(List.of(
        new Media(MimeTypeUtils.IMAGE_PNG, image1Resource),
        new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

:::

文字會先傳送，接著是媒體，各自成為一個內容區塊。

### 文字與媒體交錯排列 {#_interleaving_text_and_media}

若要控制每張圖片相對於文字的位置，請從 parts 建立訊息。
每個 `MessagePart` 會按照新增 parts 的順序成為一個內容區塊：

```java
var userMessage = UserMessage.builder()
    .part(TextPart.of("The first chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(TextPart.of("The second chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .part(TextPart.of("Which one shows the larger growth?"))
    .build();
```

當提示詞快取套用至使用者訊息時，快取中斷點會放置在最後一個文字區塊上。

## 結構化輸出 {#_structured_output}

結構化輸出限制 Claude 產生符合 JSON schema 的回應。
Anthropic SDK 模組也支援 Anthropic 的 effort（工作量）控制，用於權衡回應品質與速度。

::: info
**模型需求**

每個 Claude 模型都提供結構化輸出。
Effort 控制需要支援它的模型，例如 `claude-sonnet-4-6`；預設模型 `claude-haiku-4-5` 則不支援。
支援的模型請參閱 Anthropic 文件中的 [Effort](https://platform.claude.com/docs/en/build-with-claude/effort)。

**結構描述需求 (Schema Requirements)**

使用 JSON schema 輸出時，Anthropic 要求結構描述中的所有物件類型都必須指定 `"additionalProperties": false`。
:::

### JSON Schema 輸出 {#_json_schema_output}

使用 `outputSchema` 便捷方法將 Claude 的回應限制為特定的 JSON schema：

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
// 回應文字將是符合結構描述的有效 JSON
```

### Effort（工作量）控制 {#_effort_control}

控制 Claude 在回應上花費多少計算資源。
較低的 effort 意味著更快、更便宜的回應；較高的 effort 意味著更透徹的推理。

| Effort 等級 | 說明 |
| --- | --- |
| `LOW` | 快速且精簡的回應，進行極少的推理 |
| `MEDIUM` | 速度與透徹度之間的平衡取捨 |
| `HIGH` | 更透徹的推理與更詳細的回應 |
| `MAX` | 最大計算量，獲得最透徹的回應 |

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .effort(OutputConfig.Effort.LOW)
    .build();

ChatResponse response = chatModel.call(new Prompt("What is the capital of France?", options));
```

### 結合 Schema 與 Effort {#_combined_schema_and_effort}

您可以將 JSON schema 輸出與 effort 控制相結合：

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

若要完全控制，可直接使用 SDK 的 `OutputConfig`：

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

`AnthropicChatOptions` 實作了 `StructuredOutputChatOptions` 介面，該介面提供了通用的 `getOutputSchema()` 方法。
這使得結構化輸出能夠與 Spring AI 的通用結構化輸出基礎結構協同運作。

## 服務層級 (Service Tier) {#_service_tier}

Anthropic 提供不同的[服務層級](https://docs.claude.com/en/api/service-tiers)來控制 API 請求的容量路由。
您可以使用 `AnthropicServiceTier.AUTO` 在可用時靈活利用優先容量（更低延遲），或使用 `STANDARD_ONLY` 始終使用標準容量。

透過 Spring Boot 屬性：

```properties
spring.ai.anthropic.chat.service-tier=auto
```

或以程式設計方式按請求設定：

```java
var options = AnthropicChatOptions.builder()
    .serviceTier(AnthropicServiceTier.AUTO)
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

## 每次請求的 HTTP 標頭 {#_per_request_http_headers}

Anthropic SDK 模組支援每次請求的 HTTP 標頭，這些標頭會注入到個別的 API 呼叫中。
這與 `customHeaders`（在用戶端層級針對所有請求設定）不同。

每次請求的標頭適用於：

- ***請求追蹤***：為每個請求新增關聯識別碼 (correlation ID) 或追蹤標頭
- ***存取 Beta API***：為特定請求加入 Beta 功能標頭
- ***路由***：為了負載平衡新增路由或優先順序標頭

```java
var options = AnthropicChatOptions.builder()
    .httpHeaders(Map.of(
        "X-Request-Id", "req-12345",
        "X-Custom-Tracking", "my-tracking-value"))
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

::: info
`httpHeaders` 屬於特定請求層級，並透過 `MessageCreateParams.putAdditionalHeader()` 設定。
它們不會影響其他請求。
對於應套用至所有請求的標頭，請改用 `customHeaders`。
:::

## 範例控制器 {#_sample_controller}

以下是一個簡單的 `@RestController` 類別範例，示範使用聊天模型進行文字生成：

```java
@RestController
public class ChatController {

    private final AnthropicChatModel chatModel;

    public ChatController() {
        var options = AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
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

完整的 Anthropic SDK `Message` 物件可在回應元資料的 `"anthropic-response"` 金鑰下取得。
這提供了對 Spring AI 抽象未明確對應之任何欄位的存取途徑：

```java
ChatResponse response = chatModel.call(new Prompt("Hello"));

com.anthropic.models.messages.Message rawMessage =
    (com.anthropic.models.messages.Message) response.getMetadata().get("anthropic-response");

// 存取原生 SDK 欄位
rawMessage.stopReason();    // Optional<StopReason>
rawMessage.content();       // List<ContentBlock>
rawMessage.usage();         // 包含快取 Token 詳細資訊的 Usage
```

::: info
原始回應僅適用於同步呼叫。
串流回應不包含原始回應。
:::

## 可觀測性 {#_observability}

Spring AI 會在每次 Anthropic 呼叫時於兩個層級發出 Micrometer 觀測資料：

- ***聊天模型層。*** `gen_ai.client.operation` 觀測包裝了對 `AnthropicChatModel.call(…)` 或 `.stream(…)` 的每次呼叫，攜帶請求參數、回應元資料與 Token 用量。完整標籤與指標集合請參閱[可觀測性參考指南](../../../observability/index.md)。
- ***HTTP 層。*** `okhttp.requests` 觀測包裝了對 Anthropic API 的每次 HTTP 嘗試，攜帶 HTTP 方法、URI、狀態碼與例外標籤。每個請求也會在線路上傳播 `traceparent` 至任何下游服務（AI 閘道、相容 OpenAI 的推論伺服器、Proxy）。

無論是 `call(…)` 還是 `stream(…)`，`okhttp.requests` 觀測都會巢狀於 `gen_ai.client.operation` 觀測之下，因此傳送至 Anthropic 的 `traceparent` 會攜帶呼叫者的追蹤資訊。
唯一的例外是使用您自己透過 `AnthropicChatModel.builder().anthropicClientAsync(…)` 設定的非同步用戶端進行串流：Spring AI 會繼續使用該用戶端，但其 HTTP 觀測不會巢狀於聊天模型觀測之下。

Anthropic Java SDK 也可以發出自己的 OpenTelemetry span。
Spring AI 在其建構的用戶端中會關閉這些 span，因為上述觀測已涵蓋所有請求。
由您自行建構並傳遞給 `AnthropicChatModel.builder()` 的用戶端則會保留您為其設定的任何 SDK 追蹤設定。

在具備 `spring-boot-starter-actuator` 與追蹤橋接器（`micrometer-tracing-bridge-otel` 或 `micrometer-tracing-bridge-brave`）的 Spring Boot 應用程式中，這兩個層級都會自動組裝——無需手動啟用。
對於非 Boot 應用程式，請將 `ObservationRegistry` 傳遞給 `AnthropicChatModel.builder()`：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### Anthropic 伺服器端 span {#_anthropic_server_side_spans}

Claude API 還可以將每個請求的專屬 span（例如 `anthropic.messages.create`）匯出至您的可觀測性平台。
由於 Spring AI 會在每個請求中傳送 `traceparent` 標頭，因此這些 span 會加入至您應用程式的追蹤中，位於該請求的 `okhttp.requests` span 之下。
這無需編寫程式碼或進行 Spring AI 設定；您只需在 Anthropic 端進行設定。

1. 在 Claude Console 中，組織管理員新增遙測目的地：可觀測性平台的 OTLP/HTTP 端點及其憑據。目的地必須涵蓋應用程式使用的 API 金鑰工作區。詳細步驟請參閱[在 Claude API 中使用 OpenTelemetry](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api)。
2. 將應用程式的追蹤匯出至同一個可觀測性平台，以便將雙方顯示為單一追蹤。
3. 若要尋找 Anthropic span，請以 `service.name` = `claude-platform` 進行篩選。

注意事項：

- Claude API 遵循 `traceparent` 中的採樣標記：當應用程式未採樣請求時，API 也不會為其發出 span。Spring Boot 預設採樣 10% 的請求，您可以透過 `management.tracing.sampling.probability` 進行變更。
- Claude API 僅讀取 W3C 的 `traceparent` 標頭，這也是 Spring Boot 的預設值。若使用 B3 傳播，請一併新增 W3C，例如設定 `management.tracing.propagation.type=w3c,b3`。
- AWS 上的 Claude Platform 尚不支援讀取 `traceparent`，因此傳送至該平台的請求 span 始終會啟動自己的獨立追蹤。

### 連線池計量指標（選用） {#_connection_pool_metrics_opt_in}

Spring AI 還可以將 OkHttp 連線池度量儀（`okhttp.pool.connection.count`，包含 `state=active|idle` 和 `client.kind=sync|async`）繫結至應用程式的 `MeterRegistry`。
這些屬於次要遙測資料——對於容量微調很有用，但並非追蹤或單次請求延遲所必需——因此預設為停用。

若要在 Spring Boot 應用程式中啟用它們：

```properties
spring.ai.anthropic.chat.connection-pool-metrics-enabled=true
```

對於非 Boot 應用程式，請將 `MeterRegistry` 直接傳遞給 builder；只要提供了 registry，計量度量儀就會進行繫結：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 排程器執行程式 (進階) {#_http_dispatcher_executor_advanced}

預設情況下，Spring AI 會管理 OkHttp dispatcher 的 executor——一個無界限的平台執行緒池，複製了 SDK 的原生行為。
對於具有高 HTTP 並行量的負載，或者要利用 Java 21+ 的虛擬執行緒，您可以提供自訂的 `ExecutorService`：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

同一個 executor 會同時支援同步與非同步用戶端。
當您提供自訂的 executor 時，其生命週期由您管理——Spring AI 永遠不會對其呼叫 `shutdown()`。
若省略，則會自動建立並清理內部 executor。

## 記錄 (Logging) {#_logging}

透過設定環境變數啟用 SDK 記錄：

```bash
export ANTHROPIC_LOG=debug
```

## 限制 {#_limitations}

目前尚未支援下列功能：

- Amazon Bedrock 後端
- Google Vertex AI 後端

這些功能已規劃於未來版本推出。

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 底層使用官方的 `anthropic-java` SDK，並使用由 `SpringAiAnthropicHttpClient.Builder` 建立的自訂 OkHttp 用戶端來設定其 HTTP 傳輸。
您可以透過公開一個或多個 `AnthropicHttpClientBuilderCustomizer` bean，在建立底層 `OkHttpClient` 之前攔截該 builder。

```java
@FunctionalInterface
public interface AnthropicHttpClientBuilderCustomizer {
    void customize(SpringAiAnthropicHttpClient.Builder builder);
}
```

常見使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（驗證、傳播標頭、自訂記錄）；
- 替換排程器 `ExecutorService`（例如，透過虛擬執行緒路由非同步 I/O）；
- 設定 Proxy、SSL、主機名稱驗證或 builder 公開的連線池大小。

當應用程式上下文中存在多個 customizer bean 時，它們會依 `@Order` / `@Priority` 順序套用在 Spring AI 自有預設值之後，因此使用者程式碼具有優先權。

::: info
每個 `AnthropicChatModel` 都會呼叫各個 customizer **兩次**——一次針對支援該模型的同步用戶端，一次針對非同步用戶端。
實作應具備等冪性（即多次呼叫是安全的）。
:::

透過 `AnthropicChatModel.Builder` 手動組裝模型時也可以使用相同的掛鉤。
在這種情況下，customizer 會按照註冊順序套用；在 Spring 的 bean 容器外部，`@Order` 註解不會生效：

```java
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder().model("claude-sonnet-4-20250514").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 其他資源 {#_additional_resources}

- [官方 Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java)
- [Anthropic API 文件](https://docs.anthropic.com/)
- [Claude 模型](https://docs.anthropic.com/en/docs/about-claude/models)