# DeepSeek Chat

Spring AI 支援來自 DeepSeek 的多種 AI 語言模型。
你可以與 DeepSeek 語言模型進行互動，並建構基於 DeepSeek 模型的多元語言對話助理。

## 先決條件 {#_prerequisites}

你需要先向 DeepSeek 建立一組 API 金鑰才能存取 DeepSeek 語言模型。

請在 [DeepSeek 註冊頁面](https://platform.deepseek.com/sign_up) 建立帳戶，並在 [API Keys 頁面](https://platform.deepseek.com/api_keys) 產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.deepseek.api-key` 的設定屬性，你應該將其設定為從 API Keys 頁面取得的 `API Key` 值。

你可以在 `application.properties` 檔案中設定此組態屬性：

```properties
spring.ai.deepseek.api-key=<your-deepseek-api-key>
```

為了在處理像 API 金鑰這類敏感資訊時增強安全性，你可以使用 Spring Expression Language (SpEL) 來參照自訂環境變數：

```yaml
# 在 application.yml 中
spring:
  ai:
    deepseek:
      api-key: ${DEEPSEEK_API_KEY}
```

```bash
# 在您的環境或 .env 檔案中
export DEEPSEEK_API_KEY=<your-deepseek-api-key>
```

你也可以在應用程式程式碼中以程式設計方式設定此組態：

```java
// 從安全來源或環境變數中擷取 API 金鑰
String apiKey = System.getenv("DEEPSEEK_API_KEY");
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈在 Spring Milestone 與 Snapshot 儲存庫中。
請參閱[構件儲存庫](../../get-started/project-setup.md#artifact-repositories)章節，將這些儲存庫新增至你的建置系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單，Bill of Materials），以確保整個專案中使用一致的 Spring AI 版本。
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置系統中。

## 自動組態 {#_auto_configuration}

Spring AI 為 DeepSeek Chat Model 提供 Spring Boot 自動組態。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-deepseek</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-deepseek'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### Chat 屬性 {#_chat_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 用作屬性前綴，讓你能設定 DeepSeek Chat 模型的重試機制。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重試次數。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數型退避策略的初始休眠時間。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避時間間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持續時間。 | 3 分鐘 |
| spring.ai.retry.on-client-errors | 若為 false，針對 `4xx` 用戶端錯誤碼拋出 NonTransientAiException，且不嘗試重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如拋出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如拋出 TransientAiException）。 | 空 |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.deepseek` 用作讓你連線至 DeepSeek 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.deepseek.base-url | 要連線的 URL | `https://api.deepseek.com` |
| spring.ai.deepseek.api-key | API 金鑰 | - |

#### 組態屬性 {#_configuration_properties}

::: info
聊天自動組態的啟用與停用現在透過帶有前綴 `spring.ai.model.chat` 的頂層屬性進行設定。

若要啟用：spring.ai.model.chat=deepseek（預設為啟用）

若要停用：spring.ai.model.chat=none（或任何不符合 deepseek 的值）

此變更是為了允許設定多個模型。
:::

前綴 `spring.ai.deepseek.chat` 是讓你能設定 DeepSeek 聊天模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.chat | 啟用 DeepSeek 聊天模型。 | deepseek |
| spring.ai.deepseek.chat.base-url | 可選設定，覆寫 spring.ai.deepseek.base-url 以提供專用於聊天的 URL | `https://api.deepseek.com/` |
| spring.ai.deepseek.chat.api-key | 可選設定，覆寫 spring.ai.deepseek.api-key 以提供專用於聊天的 API 金鑰 | - |
| spring.ai.deepseek.chat.completions-path | 聊天補全端點的路徑 | `/chat/completions` |
| spring.ai.deepseek.chat.beta-prefix-path | Beta 功能端點的前綴路徑 | `/beta` |
| spring.ai.deepseek.chat.model | 要使用的模型 ID。你可以使用 deepseek-v4-flash、deepseek-v4-pro、deepseek-chat 或 deepseek-reasoner。 | deepseek-v4-flash |
| spring.ai.deepseek.chat.frequency-penalty | 介於 -2.0 和 2.0 之間的數值。正值會依據新權杖在迄今文字中出現的頻率進行懲罰，降低模型逐字重複相同語句的可能性。 | 0.0f |
| spring.ai.deepseek.chat.max-tokens | 聊天補全中要產生的最大權杖數。輸入權杖與產生權杖的總長度受限於模型的上下文長度。 | - |
| spring.ai.deepseek.chat.presence-penalty | 介於 -2.0 和 2.0 之間的數值。正值會依據新權杖是否已在迄今文字中出現進行懲罰，增加模型談論新主題的可能性。 | 0.0f |
| spring.ai.deepseek.chat.stop | 最多 4 個序列，當遇到這些序列時 API 將停止產生更多權杖。 | - |
| spring.ai.deepseek.chat.temperature | 要使用的取樣溫度，介於 0 和 2 之間。較高的值（如 0.8）會使輸出更加隨機，而較低的值（如 0.2）會使輸出更加集中且確定。我們通常建議調整此參數或 top_p，但不要同時調整兩者。 | 1.0F |
| spring.ai.deepseek.chat.top-p | 溫度取樣的替代方案，稱為核取樣（nucleus sampling），模型僅考慮累積機率達到 top_p 的權杖結果。因此 0.1 意味著僅考慮構成前 10% 機率質量的權杖。我們通常建議調整此參數或溫度，但不要同時調整兩者。 | 1.0F |
| spring.ai.deepseek.chat.logprobs | 是否傳回輸出權杖的對數機率。若為 true，則傳回訊息內容中每個輸出權杖的對數機率。 | - |
| spring.ai.deepseek.chat.top-logprobs | 介於 0 和 20 之間的整數，指定在每個權杖位置傳回的最可能權杖數量，每個權杖均帶有相關聯的對數機率。使用此參數時 logprobs 必須設為 true。 | - |
| spring.ai.deepseek.chat.thinking.type | 控制在思考模式與非思考模式之間切換。設為 `enabled` 時使用思考模式；設為 `disabled` 時使用非思考模式。 | - |
| spring.ai.deepseek.chat.reasoning-effort | 控制 DeepSeek 模型的推理努力程度（reasoning effort）。對於一般請求，預設為 `high`；對於複雜的 Agent 風格請求（例如 Claude Code、OpenCode），會自動使用 `max`。 | - |

::: info
你可以針對 `ChatModel` 實作覆寫通用的 `spring.ai.deepseek.base-url` 與 `spring.ai.deepseek.api-key`。
若有設定，`spring.ai.deepseek.chat.base-url` 與 `spring.ai.deepseek.chat.api-key` 屬性的優先級會高於通用屬性。
如果你想針對不同模型與不同模型端點使用不同的 DeepSeek 帳戶，這將會非常實用。
:::

::: tip
所有以 `spring.ai.deepseek.chat` 為前綴的屬性，皆可在執行階段透過在 `Prompt` 呼叫中新增特定於請求的[執行階段選項](#chat-options)來予以覆寫。
:::

## 執行階段選項 {#chat-options}

[DeepSeekChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 提供模型組態，例如要使用的模型、溫度、頻率懲罰等。

在啟動時，可以使用 `DeepSeekChatModel.builder().options(…)` 建構器方法或 `spring.ai.deepseek.chat.*` 屬性來設定預設選項。

在執行階段，你可以透過在 `Prompt` 呼叫中新增特定於請求的新選項來覆寫預設選項。
例如，要針對特定請求覆寫預設模型與溫度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates. Please provide the JSON response without any code block markers such as ```json```.",
        DeepSeekChatOptions.builder()
            .model(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
            .temperature(0.8)
        .build()
    ));
```

::: tip
除了特定於模型的 [DeepSeekChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 之外，你還可以使用可攜的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體，它是透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的。
:::

## 範例控制器（自動組態） {#_sample_controller_auto_configuration}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-deepseek` 新增至你的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並設定 DeepSeek Chat 模型：

```application.properties
spring.ai.deepseek.api-key=YOUR_API_KEY
spring.ai.deepseek.chat.model=deepseek-v4-pro
spring.ai.deepseek.chat.temperature=0.8
```

::: tip
請將 `api-key` 替換為你的 DeepSeek 憑據。
:::

這將會建立一個 `DeepSeekChatModel` 實作，你可以將其注入到你的類別中。
以下是一個簡單的 `@Controller` 類別範例，它使用聊天模型進行文字產生。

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

`DeepSeekChatModel` 支援工具呼叫（Tool Calling）。
模型可以請求執行工具，但本身不直接執行工具——由 Spring AI 負責處理執行。

對於大多數應用程式，請使用帶有自動註冊之 `ToolCallingAdvisor` 的 `ChatClient`——請參閱[工具呼叫](../../tools/index.md)。
若需自行驅動迴圈的低階控制，請參閱 [ChatModel 工具呼叫](../../tools/chatmodel.md)。

## 聊天前綴補全 {#_chat_prefix_completion}

聊天前綴補全遵循 Chat Completion API，使用者提供助理的前綴訊息，讓模型補全訊息的其餘部分。

使用前綴補全時，使用者必須將 `DeepSeekChatModel.PREFIX_METADATA_KEY` (`deepseek.prefix`) 中繼資料項目設定為 `true`，以確保訊息清單中的最後一條訊息是標記為前綴的 `AssistantMessage`。

以下是聊天前綴補全的完整 Java 程式碼範例。
在此範例中，我們將助理的前綴訊息設定為 "```python\n" 以強制模型輸出 Python 程式碼，並將 stop 參數設定為 [‘`’] 以防止模型提供額外的說明解釋。

```java
@RestController
public class CodeGenerateController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public CodeGenerateController(DeepSeekChatModel chatModel) {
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

支援該功能的模型會將其思維鏈 (CoT) 內容作為 `AssistantMessage` 的 `ReasoningPart` 傳回，可透過 `getReasoning()` 取得（請參閱[訊息組成部分](#message-parts)）。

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
思考模式可以透過 `Thinking` 選項進行控制，該選項接受 `Thinking.ENABLED`（思考模式）或 `Thinking.DISABLED`（非思考模式）。
當思考模式被停用時，模型不會產生任何推理內容。

```java
public void deepSeekThinkingExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .thinking(Thinking.DISABLED)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    // 停用思考模式時不會產生推理部分
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

思考模式也可以透過建構器的便利方法 `enableThinking()` 與 `disableThinking()` 來切換，或是透過 `spring.ai.deepseek.chat.thinking.type` 屬性進行全域設定。

### 推理努力程度 {#_reasoning_effort}

DeepSeek 模型讓你能夠透過 `ReasoningEffort` 選項控制推理努力程度等級。
對於一般請求，預設為 `ReasoningEffort.HIGH`；而對於複雜的 Agent 風格請求（例如 Claude Code、OpenCode），則會自動使用 `ReasoningEffort.MAX`。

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

推理努力程度也可以透過建構器的便利方法 `reasoningEffortHigh()` 與 `reasoningEffortMax()` 來設定，或是透過 `spring.ai.deepseek.chat.reasoning-effort` 屬性進行全域設定。

## 推理模型多輪對話 {#_reasoning_model_multi_round_conversation}

在對話的每一輪中，模型都會輸出 CoT (`reasoning_content`) 以及最終答案 (`content`)。
在對話的下一輪中，先前輪次的 CoT 不會串接到上下文當中，如下圖所示：

![Multimodal Test Image](/spring-ai/deepseek_r1_multiround_example.png)

Spring AI 會將先前助理訊息的推理內容作為 `reasoning_content` 回傳，當請求不攜帶任何工具時，API 會忽略此內容。

攜帶工具的請求在思考模式下的表現則有所不同：根據 DeepSeek 文件說明，對話中的每則助理訊息都必須帶有其 `reasoning_content`，否則 API 可能會拒絕該請求。
Spring AI 會將每則助理訊息的推理部分重播為其 `reasoning_content`（請參閱[訊息組成部分](#message-parts)），因此由 `ChatClient` 或 `ToolCallingManager` 驅動的工具呼叫迴圈無論是否串流都能持續正常運作。
若是包含由其他供應商簽章的推理內容（例如 Anthropic thinking）的對話，則無法透過此方式繼續，因為此類推理內容不會被重播。
注意：只有記憶體中的[聊天記憶](../../memory/chat-memory.md)儲存庫會保留這些訊息組成部分。
從任何其他儲存庫還原的對話都會遺失其推理內容，因此在思考模式下攜帶工具的後續請求將無法滿足該需求。

## 訊息組成部分 {#message-parts}

回應中的每個選擇項都是一個 `Generation`，其 `AssistantMessage` 以有序的[訊息組成部分](../../models/chat.md#message-parts)形式保存該選擇：

| DeepSeek 欄位 | 訊息組成部分 |
| --- | --- |
| `reasoning_content` | 包含推理文字且無負載的 `ReasoningPart` |
| `content` | `TextPart` |
| 工具呼叫 | `ToolCallPart` |

這些組成部分遵循以下順序：推理、文字、工具呼叫，這也是 DeepSeek 產生它們的唯一順序。
DeepSeek 訊息對應每種類型的內容都有一個專屬欄位，而不是一個內容區塊清單；而在思考模式下與工具呼叫交錯的推理內容會跨越多個助理訊息，每個工具呼叫輪次對應一個。
內容為空的選擇項不包含 `TextPart`（除非它也沒有其他部分），在這兩種情況下 `getText()` 都會傳回空字串。

::: info
傳回的訊息是 `DeepSeekAssistantMessage`，該類別已被棄用並將在未來移除。
其 `getReasoningContent()` 與 `getPrefix()` 存取子是推理部分與 `DeepSeekChatModel.PREFIX_METADATA_KEY` 中繼資料項目的檢視；請改為讀取後者。
:::

當助理訊息被回傳時，其組成部分會被摺疊進單一 DeepSeek 訊息中：

- 文字部分會合併為 `content`；
- 推理部分會合併為 `reasoning_content`，除非其中某些部分由其他供應商簽署（例如 Anthropic thinking），在這種情況下不會傳送任何推理內容；
- ``ToolCallPart` 會轉換為 `tool_calls``；
- 任何其他部分均不會被傳送。

串流時，每個區塊的推理與文字增量（deltas）都是帶有合成索引的部分組件，以便 `MessageAggregator` 重建一個 `ReasoningPart` 與一個 `TextPart`。
當工具呼叫進行串流時，其每個引數增量都會立即作為部分的 `ToolCallPart` 到達，這僅適用於顯示目的，並非完整的工具呼叫（請參閱[串流工具呼叫引數](../../tools/loop.md#streaming-tool-call-arguments)）。
一旦模型完成其工具呼叫，會有額外的一個區塊攜帶完整的 ``ToolCallPart``（索引與其增量相同），且只有這些會由 `getToolCalls()` 傳回。

## 手動設定 {#_manual_configuration}

[DeepSeekChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatModel.java) 實作了 `ChatModel` 與 `StreamingChatModel`，並使用[低階 DeepSeekApi 用戶端](#low-level-api)連線至 DeepSeek 服務。

將 `spring-ai-deepseek` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-deepseek</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-deepseek'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

接下來，建立一個 `DeepSeekChatModel` 並使用它來進行文字產生：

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

`DeepSeekChatOptions` 提供聊天請求的設定資訊。
`DeepSeekChatOptions.Builder` 是一個流暢風格（fluent）的選項建構器。

### 低階 DeepSeekApi 用戶端 {#low-level-api}

[DeepSeekApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 是一個輕量級的 [DeepSeek API](https://platform.deepseek.com/api-docs/) Java 用戶端。

以下是一個簡單的程式碼片段，展示如何以程式設計方式使用該 API：

```java
DeepSeekApi deepSeekApi = DeepSeekApi.builder()
    .apiKey(System.getenv("DEEPSEEK_API_KEY"))
    .build();

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 同步請求
ResponseEntity<ChatCompletion> response = deepSeekApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, false));

// 串流請求
Flux<ChatCompletionChunk> streamResponse = deepSeekApi.chatCompletionStream(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, true));
```

`chatCompletionStream` 會將串流工具呼叫的區塊合併為單一區塊。
`chatCompletionStreamRaw` 則會依照伺服器發送時的狀態傳回區塊，包含每個工具呼叫的引數增量。

若需更多資訊，請遵循 [DeepSeekApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 的 JavaDoc。

#### DeepSeekApi 範例 {#_deepseekapi_samples}

- [DeepSeekApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/test/java/org/springframework/ai/deepseek/api/DeepSeekApiIT.java) 測試提供了一些關於如何使用此輕量程式庫的常見範例。