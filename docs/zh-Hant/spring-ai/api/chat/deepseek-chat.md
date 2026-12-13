# DeepSeek Chat

Spring AI 支援來自 DeepSeek 的各種 AI 語言模型。你可以與 DeepSeek 語言模型互動，並建立基於 DeepSeek 模型的多元語言對話助手。

## 先決條件 {#_prerequisites}

你需要建立 DeepSeek 的 API 金鑰才能存取 DeepSeek 語言模型。

在 [DeepSeek 註冊頁面](https://platform.deepseek.com/sign_up)建立帳號，並在 [API Keys 頁面](https://platform.deepseek.com/api_keys)產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.deepseek.api-key` 的配置屬性，你應該將其設定為從 API Keys 頁面取得的 `API Key` 值。

你可以在 `application.properties` 檔案中設定此配置屬性：

```properties
spring.ai.deepseek.api-key=<your-deepseek-api-key>
```

為了在處理 API 金鑰等敏感資訊時提高安全性，你可以使用 Spring Expression Language (SpEL) 來參照自訂環境變數：

```yaml
# 在 application.yml 中
spring:
  ai:
    deepseek:
      api-key: ${DEEPSEEK_API_KEY}
```

```bash
# 在環境變數或 .env 檔案中
export DEEPSEEK_API_KEY=<your-deepseek-api-key>
```

你也可以在應用程式程式碼中以程式設計方式設定此配置：

```java
// 從安全來源或環境變數取得 API 金鑰
String apiKey = System.getenv("DEEPSEEK_API_KEY");
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件（artifacts）發布在 Spring Milestone 和 Snapshot 儲存庫中。
請參閱[構件儲存庫 (Artifact Repositories)](../../getting-started.md#artifact-repositories) 小節，將這些儲存庫新增至你的建構系統。

為了協助相依性管理，Spring AI 提供了 BOM（物料清單，Bill of Materials），以確保在整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理 (Dependency Management)](../../getting-started.md#dependency-management) 小節，將 Spring AI BOM 新增至你的建構系統。

## 自動配置 {#_auto_configuration}

Spring AI 為 DeepSeek Chat Model 提供 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-deepseek</artifactId>
</dependency>
```

或是 Gradle `build.gradle` 檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-deepseek'
}
```

::: tip
請參閱[相依性管理 (Dependency Management)](../../getting-started.md#dependency-management) 小節，將 Spring AI BOM 新增至你的建置檔案。
:::

### Chat 屬性 {#_chat_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 作為屬性前綴，可用來配置 DeepSeek Chat 模型的重試機制。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 重試嘗試次數上限。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避（exponential backoff）策略的初始休眠時長。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避時長。 | 3 min. |
| spring.ai.retry.on-client-errors | 若為 false，則拋出 NonTransientAiException，且不對 `4xx` 用戶端錯誤代碼嘗試重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如拋出 NonTransientAiException）。 | empty |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如拋出 TransientAiException）。 | empty |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.deepseek` 作為屬性前綴，可用於連線至 DeepSeek。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.deepseek.base-url | 要連線的 URL | `https://api.deepseek.com` |
| spring.ai.deepseek.api-key | API 金鑰 | - |

#### 配置屬性 {#_configuration_properties}

::: info
現在透過前綴為 `spring.ai.model.chat` 的頂層屬性來配置 chat 自動配置的啟用與停用。

若要啟用：spring.ai.model.chat=deepseek（預設已啟用）

若要停用：spring.ai.model.chat=none（或任何不符合 deepseek 的值）

此變更旨在支援多個模型的配置。
:::

前綴 `spring.ai.deepseek.chat` 是用於配置 DeepSeek 的 chat 模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.deepseek.chat.enabled（已移除且不再有效） | 啟用 DeepSeek chat 模型。 | true |
| spring.ai.model.chat | 啟用 DeepSeek chat 模型。 | deepseek |
| spring.ai.deepseek.chat.base-url | 可選，覆寫 spring.ai.deepseek.base-url 以提供 chat 專用的 URL | `https://api.deepseek.com/` |
| spring.ai.deepseek.chat.api-key | 可選，覆寫 spring.ai.deepseek.api-key 以提供 chat 專用的 API 金鑰 | - |
| spring.ai.deepseek.chat.completions-path | chat completions 端點的路徑 | `/chat/completions` |
| spring.ai.deepseek.chat.beta-prefix-path | Beta 功能端點的前綴路徑 | `/beta` |
| spring.ai.deepseek.chat.model | 要使用的模型 ID。你可以使用 deepseek-v4-flash、deepseek-v4-pro、deepseek-chat 或 deepseek-reasoner。 | deepseek-v4-flash |
| spring.ai.deepseek.chat.frequency-penalty | 介於 -2.0 與 2.0 之間的數值。正值會依據新 token 在文字中累積出現的頻率進行懲罰，降低模型逐字重複相同語句的可能性。 | 0.0f |
| spring.ai.deepseek.chat.max-tokens | 在 chat completion 中產生的最大 token 數。輸入 token 與產生 token 的總長度受限於模型的上下文長度。 | - |
| spring.ai.deepseek.chat.presence-penalty | 介於 -2.0 與 2.0 之間的數值。正值會依據新 token 是否已在目前文字中出現進行懲罰，增加模型討論新主題的可能性。 | 0.0f |
| spring.ai.deepseek.chat.stop | 最多 4 個序列，API 在遇到這些序列時將停止產生更多 token。 | - |
| spring.ai.deepseek.chat.temperature | 要使用的取樣溫度，介於 0 與 2 之間。較高數值（如 0.8）會使輸出更加隨機，而較低數值（如 0.2）則會使輸出更加聚焦且具確定性。我們通常建議調整此參數或 top_p，而非兩者皆調。 | 1.0F |
| spring.ai.deepseek.chat.top-p | 溫度取樣的替代方案，稱為核取樣（nucleus sampling），模型在此模式下會考慮具備 top_p 機率質量的 token 結果。例如 0.1 表示僅考慮佔前 10% 機率質量的 token。我們通常建議調整此參數或 temperature，而非兩者皆調。 | 1.0F |
| spring.ai.deepseek.chat.logprobs | 是否傳回輸出 token 的對數機率（log probabilities）。若為 true，則傳回訊息內容中每個輸出 token 的對數機率。 | - |
| spring.ai.deepseek.chat.top-logprobs | 介於 0 到 20 之間的整數，指定在每個 token 位置要傳回最有可能的 token 數量，每個 token 都帶有相關的對數機率。使用此參數時，logprobs 必須設定為 true。 | - |
| spring.ai.deepseek.chat.thinking.type | 控制思考模式與非思考模式之間的切換。設定為 `enabled` 時使用思考模式；設定為 `disabled` 時使用非思考模式。 | - |
| spring.ai.deepseek.chat.reasoning-effort | 控制 DeepSeek 模型的推理精力（reasoning effort）層級。對於一般請求，預設為 `high`；對於複雜的 Agent 風格請求（如 Claude Code、OpenCode），會自動使用 `max`。 | - |
| spring.ai.deepseek.chat.tool-callbacks | 要向 ChatModel 註冊的工具回呼（Tool Callbacks）。 | - |

::: info
你可以為 `ChatModel` 實作覆寫通用的 `spring.ai.deepseek.base-url` 和 `spring.ai.deepseek.api-key`。
若有設定，`spring.ai.deepseek.chat.base-url` 和 `spring.ai.deepseek.chat.api-key` 屬性將優先於通用屬性。
如果你想針對不同模型與不同模型端點使用不同的 DeepSeek 帳號，這會非常有用。
:::

::: tip
所有以 `spring.ai.deepseek.chat` 為前綴的屬性，都可以在執行時期透過向 `Prompt` 呼叫新增特定於請求的[執行時期選項](#chat-options)來覆寫。
:::

## 執行時期選項 {#chat-options}

[DeepSeekChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 提供了模型配置，例如要使用的模型、溫度、頻率懲罰等。

在啟動時，可以使用 `DeepSeekChatModel(api, options)` 建構函式或 `spring.ai.deepseek.chat.*` 屬性來配置預設選項。

在執行時期，你可以透過向 `Prompt` 呼叫新增特定於請求的新選項來覆寫預設選項。
例如，為特定請求覆寫預設模型與溫度：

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
除了模型專屬的 [DeepSeekChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 外，你也可以使用透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的可攜式 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體。
:::

## 範例 Controller（自動配置）{#_sample_controller_auto_configuration}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-deepseek` 新增至你的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案以啟用並配置 DeepSeek Chat 模型：

```application.properties
spring.ai.deepseek.api-key=YOUR_API_KEY
spring.ai.deepseek.chat.model=deepseek-v4-pro
spring.ai.deepseek.chat.temperature=0.8
```

::: tip
將 `api-key` 替換為你的 DeepSeek 憑據。
:::

這將建立一個 `DeepSeekChatModel` 實作，你可以將其注入到你的類別中。
以下是一個使用 chat 模型進行文字產生的簡單 `@Controller` 類別範例：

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

`DeepSeekChatModel` 支援工具呼叫。模型可以請求執行工具，但不會自行執行工具——Spring AI 會處理執行。

對於多數應用程式，請使用帶有自動註冊 `ToolCallingAdvisor` 的 `ChatClient`——請參閱[工具呼叫](../tools.md)。若需要由你自行控制迴圈的低階控制，請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

## Chat 前綴補全 {#_chat_prefix_completion}

Chat 前綴補全遵循 Chat Completion API，使用者提供 Assistant 的前綴訊息，讓模型補全訊息的其餘部分。

使用前綴補全時，使用者必須將 `DeepSeekChatModel.PREFIX_METADATA_KEY` (`deepseek.prefix`) 元資料項目設定為 `true`，以確保訊息清單中的最後一條訊息是標記為前綴的 `AssistantMessage`。

以下是 chat 前綴補全的完整 Java 程式碼範例。在此範例中，我們將 assistant 的前綴訊息設定為 "```python\n" 以強制模型輸出 Python 程式碼，並將 stop 參數設定為 [‘`’] 以防止模型產生額外的解釋說明。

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

支援該功能的模型會將其思維鏈（CoT）內容作為 `AssistantMessage` 的 `ReasoningPart` 傳回，可透過 `getReasoning()` 取得（請參閱[訊息組件](#message-parts)）。

```java
public void deepSeekReasoningExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    // 取得模型產生的 CoT 內容
    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

### 思考模式 {#_thinking_mode}

DeepSeek 模型支援在思考模式與非思考模式之間切換。
思考模式可透過 `Thinking` 選項控制，該選項接受 `Thinking.ENABLED`（思考模式）或 `Thinking.DISABLED`（非思考模式）。
當停用思考時，模型不會產生任何推理內容。

```java
public void deepSeekThinkingExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .thinking(Thinking.DISABLED)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    // 停用思考時不會產生 reasoning 部分
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

思考模式也可以透過 `enableThinking()` 與 `disableThinking()` builder 便利方法進行切換，或透過 `spring.ai.deepseek.chat.thinking.type` 屬性進行全域配置。

### 推理精力 {#_reasoning_effort}

DeepSeek 模型允許你透過 `ReasoningEffort` 選項控制推理精力層級。
一般請求預設為 `ReasoningEffort.HIGH`，而複雜的 Agent 風格請求（例如 Claude Code、OpenCode）則會自動使用 `ReasoningEffort.MAX`。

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

推理精力也可以使用 `reasoningEffortHigh()` 和 `reasoningEffortMax()` builder 便利方法進行設定，或透過 `spring.ai.deepseek.chat.reasoning-effort` 屬性進行全域配置。

## 推理模型多輪對話 {#_reasoning_model_multi_round_conversation}

在對話的每一輪中，模型會輸出 CoT（`reasoning_content`）與最終回答（`content`）。在下一輪對話中，先前輪次的 CoT 不會串接到上下文中，如下圖所示：

![Multimodal Test Image](/spring-ai/deepseek_r1_multiround_example.png)

Spring AI 會將先前 assistant 訊息的推理內容作為 `reasoning_content` 送回，當請求未包含工具時，API 會忽略此內容。

在思考模式下，帶有工具的請求則有所不同：根據 DeepSeek 文件，對話中的每條 assistant 訊息都必須帶有其 `reasoning_content`，否則 API 可能會拒絕該請求。
Spring AI 會將每個 assistant 訊息的推理部分重放為其 `reasoning_content`（請參閱[訊息組件](#message-parts)），因此由 `ChatClient` 或 `ToolCallingManager` 驅動的工具呼叫迴圈無論是否串流都能持續正常運作。
若對話中包含由其他提供者簽名的推理（例如 Anthropic 思考），則無法以此方式繼續對話，因為此類推理不會被重放。
注意：只有記憶體內的[聊天記憶體（Chat Memory）](../chat-memory.md)儲存庫會保留訊息組件。
從任何其他儲存庫還原的對話都會遺失其推理內容，因此在思考模式下帶有工具的後續請求將無法滿足該需求。

## 訊息組件 {#message-parts}

回應中的每個選項（choice）都是一個 `Generation`，其 `AssistantMessage` 會將選項保存為有序的[訊息組件](../chatmodel.md#message-parts)：

| DeepSeek 欄位 | 訊息組件 |
| --- | --- |
| `reasoning_content` | 包含推理文字且無負載（payload）的 `ReasoningPart` |
| `content` | `TextPart` |
| 工具呼叫 | `ToolCallPart` |

組件遵循此順序：推理、文字、工具呼叫，這是 DeepSeek 產生它們的唯一順序。
DeepSeek 訊息對每種類型的內容都有一個欄位，而非內容區塊清單；在思考模式下與工具呼叫交錯的推理會跨越多條 assistant 訊息，每個工具呼叫輪次一條。
內容為空的 choice 沒有 `TextPart`（除非它也沒有任何其他組件），且在兩種情況下 `getText()` 都會傳回空字串。

::: info
傳回的訊息為 `DeepSeekAssistantMessage`，該類別已被棄用並將在未來移除。
其 `getReasoningContent()` 與 `getPrefix()` 存取子是針對推理組件及 `DeepSeekChatModel.PREFIX_METADATA_KEY` 元資料項目的視圖；請改為讀取後者。
:::

當 assistant 訊息被送回時，其組件會摺疊成單一 DeepSeek 訊息：

- 文字組件會合併至 `content`；
- 推理組件會合併至 `reasoning_content`，除非其中某些組件由其他提供者簽名（例如 Anthropic 思考），在此情況下不會發送任何推理內容；
- `ToolCallPart` 會轉換為 `tool_calls`；
- 任何其他組件均不會被發送。

在串流時，每個 chunk 的推理與文字增量（delta）都是帶有合成索引的局部組件，以便 `MessageAggregator` 重建出一個 `ReasoningPart` 和一個 `TextPart`。
當工具呼叫處於串流狀態時，其每個引數增量都會作為局部的 `ToolCallPart` 立即到達，這僅適用於顯示目的而非真正的工具呼叫（請參閱[串流工具呼叫引數](../tools.md#streaming-tool-call-arguments)）。
一旦模型完成工具呼叫，會有額外一個 chunk 攜帶完整的 `ToolCallPart`（位於與其增量相同的索引處），且只有這些組件會由 `getToolCalls()` 傳回。

## 手動配置 {#_manual_configuration}

`DeepSeekChatModel` 實作了 `ChatModel` 與 `StreamingChatModel`，並使用[低階 DeepSeekApi 用戶端](#low-level-api)連線至 DeepSeek 服務。

將 `spring-ai-deepseek` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-deepseek</artifactId>
</dependency>
```

或是 Gradle `build.gradle` 檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-deepseek'
}
```

::: tip
請參閱[相依性管理 (Dependency Management)](../../getting-started.md#dependency-management) 小節，將 Spring AI BOM 新增至你的建置檔案。
:::

接下來，建立 `DeepSeekChatModel` 並將其用於文字產生：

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

// 或使用串流回應
Flux<ChatResponse> streamResponse = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`DeepSeekChatOptions` 提供 chat 請求的配置資訊。
`DeepSeekChatOptions.Builder` 是一個流暢式（fluent）選項建構器。

### 低階 DeepSeekApi 用戶端 {#low-level-api}

[DeepSeekApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 是一個適用於 [DeepSeek API](https://platform.deepseek.com/api-docs/) 的輕量級 Java 用戶端。

以下是一個簡單的程式碼片段，展示如何以程式設計方式使用該 API：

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

`chatCompletionStream` 會將串流工具呼叫的 chunk 合併為一個 chunk。
`chatCompletionStreamRaw` 則依照伺服器發送的方式原樣傳回 chunk，包含每個工具呼叫的引數增量。

如需更多資訊，請參閱 [DeepSeekApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 的 JavaDoc。

#### DeepSeekApi 範例 {#_deepseekapi_samples}

- [DeepSeekApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/test/java/org/springframework/ai/deepseek/api/DeepSeekApiIT.java) 測試提供了一些關於如何使用此輕量級程式庫的通用範例。