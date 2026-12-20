# DeepSeek Chat

Spring AI 支援來自 DeepSeek 的多種 AI 語言模型。你可以與 DeepSeek 語言模型進行互動，並建置基於 DeepSeek 模型的多元語言對話助理。

## 先決條件 {#_prerequisites}

你需要建立 DeepSeek API 金鑰才能存取 DeepSeek 語言模型。

請在 [DeepSeek 註冊頁面](https://platform.deepseek.com/sign_up) 建立帳戶，並在 [API Keys 頁面](https://platform.deepseek.com/api_keys) 產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.deepseek.api-key` 的配置屬性，你應該將其設定為從 API Keys 頁面取得的 `API Key` 值。

你可以在 `application.properties` 檔案中設定此配置屬性：

```properties
spring.ai.deepseek.api-key=<your-deepseek-api-key>
```

為了在處理 API 金鑰等敏感資訊時提高安全性，你可以使用 Spring Expression Language (SpEL) 來參照自訂環境變數：

```yaml
# 於 application.yml 中
spring:
  ai:
    deepseek:
      api-key: ${DEEPSEEK_API_KEY}
```

```bash
# 於你的環境變數或 .env 檔案中
export DEEPSEEK_API_KEY=<your-deepseek-api-key>
```

你也可以在應用程式程式碼中透過程式化方式設定此配置：

```java
// 從安全來源或環境變數取得 API 金鑰
String apiKey = System.getenv("DEEPSEEK_API_KEY");
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈在 Spring Milestone 和 Snapshot 存儲庫中。
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)章節，將這些儲存庫新增至你的建構系統中。

為了協助相依性管理，Spring AI 提供了 BOM（物料清單，bill of materials），以確保整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建構系統中。

## 自動配置 {#_auto_configuration}

Spring AI 為 DeepSeek Chat Model 提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-deepseek</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-deepseek'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### Chat 屬性 {#_chat_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 用作屬性前綴，可讓你設定 DeepSeek Chat 模型的重試機制。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 重試嘗試次數上限。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避策略的初始休眠時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持續時間。 | 3 min. |
| spring.ai.retry.on-client-errors | 若為 false，則拋出 NonTransientAiException，且不針對 `4xx` 用戶端錯誤代碼嘗試重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如：拋出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如：拋出 TransientAiException）。 | 空 |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.deepseek` 用作讓你連線至 DeepSeek 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.deepseek.base-url | 要連線的 URL | `https://api.deepseek.com` |
| spring.ai.deepseek.api-key | API 金鑰 | - |

#### 配置屬性 {#_configuration_properties}

::: info
聊天自動配置的啟用與停用現在透過前綴為 `spring.ai.model.chat` 的頂層屬性進行配置。

若要啟用：spring.ai.model.chat=deepseek（預設已啟用）

若要停用：spring.ai.model.chat=none（或任何不符合 deepseek 的值）

此變更是為了允許配置多個模型。
:::

前綴 `spring.ai.deepseek.chat` 是可讓你配置 DeepSeek 聊天模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.deepseek.chat.enabled (已移除且不再有效) | 啟用 DeepSeek 聊天模型。 | true |
| spring.ai.model.chat | 啟用 DeepSeek 聊天模型。 | deepseek |
| spring.ai.deepseek.chat.base-url | 可選，覆寫 spring.ai.deepseek.base-url 以提供專門用於聊天的 URL | `https://api.deepseek.com/` |
| spring.ai.deepseek.chat.api-key | 可選，覆寫 spring.ai.deepseek.api-key 以提供專門用於聊天的 API 金鑰 | - |
| spring.ai.deepseek.chat.completions-path | 聊天補全端點的路徑 | `/chat/completions` |
| spring.ai.deepseek.chat.beta-prefix-path | 測試功能（beta feature）端點的前綴路徑 | `/beta` |
| spring.ai.deepseek.chat.model | 要使用的模型 ID。你可以使用 deepseek-v4-flash、deepseek-v4-pro、deepseek-chat 或 deepseek-reasoner。 | deepseek-v4-flash |
| spring.ai.deepseek.chat.frequency-penalty | 介於 -2.0 與 2.0 之間的數值。正值會依據新 Token 在迄今文本中的現有頻率進行懲罰，降低模型逐字重複相同語句的可能性。 | 0.0f |
| spring.ai.deepseek.chat.max-tokens | 聊天補全中要產生的 Token 數量上限。輸入 Token 與產生 Token 的總長度受到模型上下文長度的限制。 | - |
| spring.ai.deepseek.chat.presence-penalty | 介於 -2.0 與 2.0 之間的數值。正值會依據新 Token 是否出現在迄今文本中進行懲罰，增加模型談論新主題的可能性。 | 0.0f |
| spring.ai.deepseek.chat.stop | API 將停止產生後續 Token 的序列（最多 4 個）。 | - |
| spring.ai.deepseek.chat.temperature | 要使用的取樣溫度，介於 0 到 2 之間。較高的值（例如 0.8）將使輸出更加隨機，而較低的值（例如 0.2）將使其更加聚焦且具確定性。我們通常建議調整此參數或 top_p，但不要同時調整兩者。 | 1.0F |
| spring.ai.deepseek.chat.top-p | 溫度取樣的替代方案，稱為核取樣 (nucleus sampling)，模型會考慮具有 top_p 機率質量的 Token 結果。因此 0.1 意味著僅考慮構成前 10% 機率質量的 Token。我們通常建議調整此參數或溫度，但不要同時調整兩者。 | 1.0F |
| spring.ai.deepseek.chat.logprobs | 是否傳回輸出 Token 的對數機率。若為 true，則傳回訊息內容中每個輸出 Token 的對數機率。 | - |
| spring.ai.deepseek.chat.top-logprobs | 介於 0 到 20 之間的整數，指定在每個 Token 位置傳回可能性最高的 Token 數量，每個 Token 均帶有關聯的對數機率。如果使用此參數，logprobs 必須設定為 true。 | - |
| spring.ai.deepseek.chat.thinking.type | 控制思考模式與非思考模式之間的切換。設定為 `enabled` 時使用思考模式；設定為 `disabled` 時使用非思考模式。 | - |
| spring.ai.deepseek.chat.reasoning-effort | 控制 DeepSeek 模型的推理力度層級。對於一般請求，預設為 `high`；對於複雜的 Agent 風格請求（例如 Claude Code、OpenCode），則會自動使用 `max`。 | - |
| spring.ai.deepseek.chat.tool-callbacks | 向 ChatModel 註冊的工具回呼 (Tool Callbacks)。 | - |

::: info
你可以針對 `ChatModel` 實作覆寫通用的 `spring.ai.deepseek.base-url` 與 `spring.ai.deepseek.api-key`。
若有設定 `spring.ai.deepseek.chat.base-url` 與 `spring.ai.deepseek.chat.api-key` 屬性，其優先順序高於通用屬性。
如果你想針對不同模型與不同模型端點使用不同的 DeepSeek 帳戶，這將會非常實用。
:::

::: tip
所有以 `spring.ai.deepseek.chat` 為前綴的屬性，都可以在執行時期透過在 `Prompt` 呼叫中新增特定於請求的[執行時期選項](#chat-options)來覆寫。
:::

## 執行時期選項 {#chat-options}

[DeepSeekChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 提供了模型配置，例如要使用的模型、溫度、頻率懲罰等。

在啟動時，可以使用 `DeepSeekChatModel(api, options)` 建構函式或 `spring.ai.deepseek.chat.*` 屬性來配置預設選項。

在執行時期，你可以透過在 `Prompt` 呼叫中加入特定於請求的新選項來覆寫預設選項。
例如，覆寫特定請求的預設模型與溫度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates. Please provide the JSON response without any code block markers such as ```json```.",
        DeepSeekChatOptions.builder()
            .withModel(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
            .withTemperature(0.8f)
        .build()
    ));
```

::: tip
除了特定於模型的 [DeepSeekChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 之外，你還可以使用透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的可攜式 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體。
:::

## Controller 範例（自動配置） {#_sample_controller_auto_configuration}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-deepseek` 新增至你的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並配置 DeepSeek Chat 模型：

```application.properties
spring.ai.deepseek.api-key=YOUR_API_KEY
spring.ai.deepseek.chat.model=deepseek-v4-pro
spring.ai.deepseek.chat.temperature=0.8
```

::: tip
請將 `api-key` 替換為你的 DeepSeek 憑據。
:::

這將建立一個可注入至你的類別中的 `DeepSeekChatModel` 實作。
以下是一個使用聊天模型進行文本產生的簡單 `@Controller` 類別範例。

```java
@RestController
public class ChatController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public ChatController(DeepSeekChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        var prompt = new Prompt(new UserMessage(message));
        return chatModel.stream(prompt);
    }
}
```

## 工具呼叫 {#_tool_calling}

`DeepSeekChatModel` 支援工具呼叫 (tool calling)。模型可以請求執行工具，但本身不執行工具 — Spring AI 會處理執行。

對於大多數應用程式，請將 `ChatClient` 與自動註冊的 `ToolCallingAdvisor` 搭配使用 — 請參閱[工具呼叫](../tools.md)。若需要由你自行驅動迴圈的低階控制，請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

## 對話前綴補全 {#_chat_prefix_completion}

對話前綴補全遵循 Chat Completion API，使用者提供助理的前綴訊息，以供模型補全該訊息的其餘部分。

使用前綴補全時，使用者必須將 `DeepSeekChatModel.PREFIX_METADATA_KEY` (`deepseek.prefix`) 元資料項目設定為 `true`，以確保訊息清單中的最後一條訊息是標記為前綴的 `AssistantMessage`。

以下是對話前綴補全的完整 Java 程式碼範例。在此範例中，我們將助理的前綴訊息設定為 "```python\n" 以強制模型輸出 Python 程式碼，並將 stop 參數設定為 [‘`’] 以防止模型提供額外的解釋。

```java
@RestController
public class CodeGenerateController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public ChatController(DeepSeekChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generatePythonCode")
    public String generate(@RequestParam(value = "message", defaultValue = "Please write quick sort code") String message) {
		UserMessage userMessage = new UserMessage(message);
		Message assistantMessage = AssistantMessage.builder()
			.content("```python\\n")
			.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
			.build();
		Prompt prompt = new Prompt(List.of(userMessage, assistantMessage), ChatOptions.builder().stopSequences(List.of("```")).build());
		ChatResponse response = chatModel.call(prompt);
		return response.getResult().getOutput().getText();
    }
}
```

## 推理支援 {#_reasoning_support}

支援該功能的模型會將其思維鏈 (CoT) 內容作為 `AssistantMessage` 的 `ReasoningPart` 傳回，可透過 `getReasoning()` 存取（請參閱[訊息組件](#message-parts)）。

```java
public void deepSeekReasoningExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    // 取得模型產生的思維鏈 (CoT) 內容
    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

### 思考模式 {#_thinking_mode}

DeepSeek 模型支援在思考模式與非思考模式之間切換。
思考模式可以透過 `Thinking` 選項進行控制，該選項接受 `Thinking.ENABLED`（思考模式）或 `Thinking.DISABLED`（非思考模式）。
當停用思考時，模型不會產生任何推理內容。

```java
public void deepSeekThinkingExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .thinking(Thinking.DISABLED)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    // 停用思考時不產生推理部分
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

思考模式也可以透過 `enableThinking()` 和 `disableThinking()` 建構器便利方法進行切換，或者透過 `spring.ai.deepseek.chat.thinking.type` 屬性進行全域配置。

### 推理力度 {#_reasoning_effort}

DeepSeek 模型允許你透過 `ReasoningEffort` 選項控制推理力度層級。
`ReasoningEffort.HIGH` 為一般請求的預設值，而 `ReasoningEffort.MAX` 則會自動用於複雜的 Agent 風格請求（例如 Claude Code、OpenCode）。

```java
public void deepSeekReasoningEffortExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .reasoningEffort(ReasoningEffort.MAX)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

推理力度也可以透過 `reasoningEffortHigh()` 和 `reasoningEffortMax()` 建構器便利方法進行設定，或者透過 `spring.ai.deepseek.chat.reasoning-effort` 屬性進行全域配置。

## 推理模型多輪對話 {#_reasoning_model_multi_round_conversation}

在對話的每一輪中，模型都會輸出思維鏈 (`reasoning_content`) 和最終答案 (`content`)。在下一輪對話中，先前輪次的思維鏈不會串接至上下文中，如下圖所示：

![多模態測試圖片](/spring-ai/deepseek_r1_multiround_example.png)

Spring AI 會將先前助理訊息的推理以 `reasoning_content` 的形式送回，當請求不包含工具時，API 會忽略該內容。

包含工具的請求在思考模式下則有所不同：根據 DeepSeek 官方文件，對話中的每條助理訊息都必須帶有其 `reasoning_content`，否則 API 可能會拒絕該請求。
Spring AI 會將每個助理訊息的推理部分重播為其 `reasoning_content`（請參閱[訊息組件](#message-parts)），因此由 `ChatClient` 或 `ToolCallingManager` 驅動的工具呼叫迴圈無論是否採用串流方式都能持續正常運作。
包含由其他提供者簽章之推理（例如 Anthropic thinking）的對話無法以這種方式繼續進行，因為此類推理不會被重播。
注意：只有記憶體內的[對話記憶 (chat memory)](../chat-memory.md) 存儲庫會保留訊息組件。
從任何其他存儲庫還原的對話都會遺失其推理內容，因此在思考模式下包含工具的後續請求將無法滿足該需求。

## 訊息組件 {#message-parts}

回應的每個選項都是一個 `Generation`，其 `AssistantMessage` 將該選項保存為有序的[訊息組件](../chatmodel.md#message-parts)：

| DeepSeek 欄位 | 訊息組件 |
| --- | --- |
| `reasoning_content` | 包含推理文本且沒有負載的 `ReasoningPart` |
| `content` | `TextPart` |
| 工具呼叫 | `ToolCallPart` |

這些組件遵循以下順序：推理、文本、工具呼叫，這也是 DeepSeek 產生它們的唯一順序。
DeepSeek 訊息對每種內容類型都有一個對應欄位，而非內容區塊清單；而在思考模式下與工具呼叫交錯的推理會跨越多個助理訊息，每個工具呼叫輪次對應一個訊息。
內容為空的選項沒有 `TextPart`，除非它也沒有其他組件；在這兩種情況下，`getText()` 都會傳回空字串。

::: info
傳回的訊息是 `DeepSeekAssistantMessage`，該類別已棄用並將在未來移除。
其 `getReasoningContent()` 和 `getPrefix()` 存取子是建立在推理組件和 `DeepSeekChatModel.PREFIX_METADATA_KEY` 元資料項目之上的檢視；請改為讀取後者。
:::

當助理訊息被送回時，其組件會摺疊為單一 DeepSeek 訊息：

- 文本組件合併為 `content`；
- 推理組件合併為 `reasoning_content`，除非其中某些組件由其他提供者簽署（例如 Anthropic thinking），在這種情況下將不會傳送推理；
- ``ToolCallPart` 會轉換為 `tool_calls``；
- 任何其他組件均不會被傳送。

串流傳輸時，每個區塊的推理與文本差量 (deltas) 都是標有合成索引的部分組件，以便 `MessageAggregator` 重建一個 `ReasoningPart` 和一個 `TextPart`。
當工具呼叫處於串流傳輸時，其每個引數差量都會立即作為部分 `ToolCallPart` 到達，這僅適用於顯示目的，並非完整的工具呼叫（請參閱[串流工具呼叫引數](../tools.md#streaming-tool-call-arguments)）。
一旦模型完成其工具呼叫，就會有額外的一個區塊攜帶完整的 ``ToolCallPart`，其索引與其差量相同，且 `getToolCalls()` 僅會傳回這些完整的組件`。

## 手動配置 {#_manual_configuration}

[DeepSeekChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatModel.java) 實作了 `ChatModel` 與 `StreamingChatModel`，並使用[低階 DeepSeekApi 用戶端](#low-level-api)連線至 DeepSeek 服務。

將 `spring-ai-deepseek` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-deepseek</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-deepseek'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

接下來，建立 `DeepSeekChatModel` 並將其用於文本產生：

```java
DeepSeekApi deepSeekApi = DeepSeekApi.builder()
        .apiKey(System.getenv("DEEPSEEK_API_KEY"))
        .build();
DeepSeekChatOptions options = DeepSeekChatOptions.builder()
        .model(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
        .temperature(0.4)
        .maxTokens(200)
        .build();
DeepSeekChatModel chatModel = DeepSeekChatModel.builder()
        .deepSeekApi(deepSeekApi)
        .options(options)
        .build();
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或是使用串流回應
Flux<ChatResponse> streamResponse = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`DeepSeekChatOptions` 提供聊天請求的配置資訊。
`DeepSeekChatOptions.Builder` 是一個流暢的選項建構器 (fluent options builder)。

### 低階 DeepSeekApi 用戶端 {#low-level-api}

[DeepSeekApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 是一個輕量級的 [DeepSeek API](https://platform.deepseek.com/api-docs/) Java 用戶端。

以下是一個簡單的程式碼片段，展示如何透過程式化方式使用此 API：

```java
DeepSeekApi deepSeekApi =
    new DeepSeekApi(System.getenv("DEEPSEEK_API_KEY"));

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 同步請求
ResponseEntity<ChatCompletion> response = deepSeekApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, false));

// 串流請求
Flux<ChatCompletionChunk> streamResponse = deepSeekApi.chatCompletionStream(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, true));
```

`chatCompletionStream` 會將串流工具呼叫的多個區塊合併為單一區塊。
`chatCompletionStreamRaw` 則會按伺服器發送的原樣傳回區塊，包含每個工具呼叫的引數差量。

請遵循 [DeepSeekApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 的 JavaDoc 以取得進一步資訊。

#### DeepSeekApi 範例 {#_deepseekapi_samples}

- [DeepSeekApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/test/java/org/springframework/ai/deepseek/api/DeepSeekApiIT.java) 測試提供了一些關於如何使用此輕量級程式庫的通用範例。