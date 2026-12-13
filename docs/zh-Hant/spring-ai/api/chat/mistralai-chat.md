# Mistral AI Chat

Spring AI 支援來自 Mistral AI 的多種 AI 語言模型。你可以與 Mistral AI 語言模型進行互動，並建立基於 Mistral 模型的多元語言對話助理。

::: tip
Mistral AI 同時也提供了與 OpenAI API 相容的端點。
請查看 [OpenAI API 相容性](#_openai_api_compatibility)章節，了解如何使用 [Spring AI OpenAI](./openai-chat.md) 整合來與 Mistral 端點進行通訊。
:::

## 先決條件 {#_prerequisites}

你需要在 Mistral AI 建立 API 金鑰才能存取 Mistral AI 語言模型。

請在 [Mistral AI 註冊頁面](https://auth.mistral.ai/ui/registration)建立帳號，並在 [API Keys 頁面](https://console.mistral.ai/api-keys/)產生權杖（Token）。

Spring AI 專案定義了一個名為 `spring.ai.mistralai.api-key` 的設定屬性，你應該將其設定為從 console.mistral.ai 取得的 `API Key` 值。

你可以在 `application.properties` 檔案中設定此配置屬性：

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

為了在處理 API 金鑰等敏感資訊時提高安全性，你可以使用 Spring Expression Language (SpEL) 來參照自訂環境變數：

```yaml
# 在 application.yml 中
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# 在你的環境變數或 .env 檔案中
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

你也可以在應用程式程式碼中透過程式化方式進行設定：

```java
// 從安全來源或環境變數檢索 API 金鑰
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 成品發佈在 Maven Central 與 Spring Snapshot 儲存庫中。
請參閱[構件儲存庫](../../getting-started.md#artifact-repositories)章節，將這些儲存庫新增至你的建置系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單），以確保在整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置系統中。

## 自動設定 {#_auto_configuration}

::: info
Spring AI 的自動設定以及 starter 模組的成品名稱發生了重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Mistral AI Chat Client 提供了 Spring Boot 自動設定。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

或新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### 對話屬性 {#_chat_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 用作屬性前綴，可讓你設定 Mistral AI 對話模型的重試機制。

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重試次數。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避策略的初始休眠時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持續時間。 | 3 min. |
| spring.ai.retry.on-client-errors | 若為 false，拋出 NonTransientAiException，且不針對 `4xx` 用戶端錯誤代碼嘗試重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如拋出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如拋出 TransientAiException）。 | 空 |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.mistralai` 用作屬性前綴，可讓你連線至 OpenAI。

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 要連線的 URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API 金鑰 | - |

#### 設定屬性 {#_configuration_properties}

::: info
對話自動設定的啟用與停用現在透過前綴為 `spring.ai.model.chat` 的頂層屬性進行設定。

若要啟用：spring.ai.model.chat=mistral（預設為啟用）

若要停用：spring.ai.model.chat=none（或任何不符合 mistral 的值）

進行此變更是為了允許設定多個模型。
:::

前綴 `spring.ai.mistralai.chat` 是屬性前綴，可讓你設定 Mistral AI 的對話模型實作。

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| spring.ai.mistralai.chat.enabled（已移除且不再有效） | 啟用 Mistral AI 對話模型。 | true |
| spring.ai.model.chat | 啟用 Mistral AI 對話模型。 | mistral |
| spring.ai.mistralai.chat.base-url | 選用覆寫 `spring.ai.mistralai.base-url` 屬性，以提供對話專屬的 URL。 | - |
| spring.ai.mistralai.chat.api-key | 選用覆寫 `spring.ai.mistralai.api-key`，以提供對話專屬的 API 金鑰。 | - |
| spring.ai.mistralai.chat.model | 要使用的 Mistral AI 對話模型 | `open-mistral-7b`, `open-mixtral-8x7b`, `open-mixtral-8x22b`, `mistral-small-latest`, `mistral-large-latest` |
| spring.ai.mistralai.chat.temperature | 控制生成補全內容表面創造力的取樣溫度。較高的數值會使輸出更具隨機性，而較低的數值會使結果更集中且具確定性。不建議在同一個補全請求中同時修改 `temperature` 和 `top_p`，因為這兩項設定的交互影響很難預測。 | 0.8 |
| spring.ai.mistralai.chat.max-tokens | 對話補全中生成的最大 Token 數量。輸入 Token 與生成 Token 的總長度受限於模型的上下文長度。 | - |
| spring.ai.mistralai.chat.safe-prompt | 指示是否在所有對話前注入安全提示詞。 | false |
| spring.ai.mistralai.chat.random-seed | 此功能為 Beta 測試版。若指定，我們的系統將盡最大努力進行確定性取樣，以便使用相同種子和參數的重複請求應傳回相同的結果。 | - |
| spring.ai.mistralai.chat.stop | 偵測到此 Token 時停止生成。如果提供陣列，則偵測到其中任一 Token 時停止生成。 | - |
| spring.ai.mistralai.chat.top-p | 溫度取樣的替代方案，稱為核取樣（Nucleus Sampling），模型在此考慮具有 top_p 概率質量的 Token 結果。因此 0.1 意味著僅考慮構成前 10% 概率質量的 Token。我們通常建議修改此參數或 `temperature`，但不要兩者同時修改。 | - |
| spring.ai.mistralai.chat.response-format | 指定模型必須輸出格式的物件。設定為 `{ "type": "json_object" }` 可啟用 JSON 模式，保證模型生成的訊息為有效的 JSON。若提供結構描述並設定為 `{ "type": "json_schema" }`，則會啟用原生結構化輸出，保證模型符合你提供的 JSON 結構描述。詳情請參閱[結構化輸出](#structured-output)章節。 | - |
| spring.ai.mistralai.chat.reasoning-effort | 控制可調節推理模型的推理工作量等級。有效值包含 `high` 或 `none`。 | - |
| spring.ai.mistralai.chat.tools | 模型可呼叫的工具清單。目前僅支援將函式作為工具。使用此屬性可提供模型可以為其生成 JSON 輸入的函式清單。 | - |
| spring.ai.mistralai.chat.tool-choice | 控制模型呼叫哪個函式（若有）。`none` 表示模型不會呼叫函式，而是生成訊息。`auto` 表示模型可以在生成訊息或呼叫函式之間進行選擇。透過 `{"type: "function", "function": {"name": "my_function"}}` 指定特定函式會強制模型呼叫該函式。未提供函式時預設為 `none`；若有提供函式則預設為 `auto`。 | - |
| spring.ai.mistralai.chat.tool-callbacks | 要向 ChatModel 註冊的工具回呼（Tool Callbacks）。 | - |

::: info
你可以為 `ChatModel` 和 `EmbeddingModel` 實作覆寫通用的 `spring.ai.mistralai.base-url` 與 `spring.ai.mistralai.api-key`。
若有設定，`spring.ai.mistralai.chat.base-url` 和 `spring.ai.mistralai.chat.api-key` 屬性的優先級高於通用屬性。
如果你希望針對不同的模型與模型端點使用不同的 Mistral AI 帳戶，這將非常有用。
:::

::: tip
所有前綴為 `spring.ai.mistralai.chat` 的屬性，都可以在執行階段透過在 `Prompt` 呼叫中新增特定請求的[執行時期選項](#chat-options)來覆寫。
:::

## 執行時期選項 {#chat-options}

[MistralAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) 提供模型設定，例如要使用的模型、溫度、頻率懲罰等。

在啟動時，可以使用 `MistralAiChatModel(api, options)` 建構函式或 `spring.ai.mistralai.chat.*` 屬性來設定預設選項。

在執行階段，你可以透過在 `Prompt` 呼叫中新增針對特定請求的新選項來覆寫預設選項。
例如，覆寫特定請求的預設模型與溫度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        MistralAiChatOptions.builder()
            .model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue())
            .temperature(0.5)
        .build()
    ));
```

::: tip
除了特定於模型的 [MistralAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) 之外，你還可以使用透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的可攜式 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體。
:::

## 工具呼叫 {#_tool_calling}

`MistralAiChatModel` 支援工具呼叫（Tool Calling）。模型可以請求執行工具，但本身不執行工具 — Spring AI 會處理執行作業。

對於大多數應用程式，請使用帶有自動註冊 `ToolCallingAdvisor` 的 `ChatClient` — 請參閱[工具呼叫](../tools.md)。若需要自行驅動迴圈的底層控制，請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

## 結構化輸出 {#structured-output}

Mistral AI 透過 JSON Schema 支援原生結構化輸出，確保模型生成的回答嚴格符合你指定的結構。
此功能適用於 Mistral Small 及更新的模型。

### 透過原生結構化輸出使用 ChatClient {#_using_chatclient_with_native_structured_output}

使用結構化輸出最簡單的方法是搭配 `ChatClient` 高階 API 與 `ENABLE_NATIVE_STRUCTURED_OUTPUT` Advisor：

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography of 5 movies for Tom Hanks.")
    .call()
    .entity(ActorsFilms.class);
```

此方法會自動：
- 從你的 Java 類別產生 JSON 結構描述（Schema）
- 設定模型以使用原生結構化輸出
- 將回應剖析為你指定的型別

### 直接使用 ResponseFormat {#_using_responseformat_directly}

若需要更多控制權，你可以將 `ResponseFormat` 類別與 `MistralAiChatOptions` 搭配使用：

```java
record MovieRecommendation(String title, String director, int year, String plotSummary) {}

var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue())
    .responseFormat(ResponseFormat.jsonSchema(MovieRecommendation.class))
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Recommend a classic science fiction movie.", options));
```

`ResponseFormat` 類別提供了多個工廠方法：

- `ResponseFormat.text()` - 傳回純文字輸出（預設）
- `ResponseFormat.jsonObject()` - 傳回有效的 JSON（不強制驗證結構描述）
- `ResponseFormat.jsonSchema(Class<?>)` - 從 Java 類別產生結構描述
- `ResponseFormat.jsonSchema(String)` - 使用 JSON 結構描述字串
- `ResponseFormat.jsonSchema(Map)` - 使用 JSON 結構描述 Map

### JSON 模式與結構化輸出比較 {#_json_mode_vs_structured_output}

Mistral AI 支援兩種 JSON 相關模式：

- ***JSON 模式*** (`json_object`)：保證輸出有效的 JSON，但不強制使用特定結構
- ***結構化輸出*** (`json_schema`)：保證輸出符合你的 JSON 結構描述

```java
// JSON 模式 - 任何有效的 JSON
var jsonMode = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonObject())
    .build();

// 結構化輸出 - 強制執行特定結構描述
var structuredOutput = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonSchema(MyClass.class))
    .build();
```

有關結構化輸出的更多資訊，請參閱[結構化輸出](../structured-output.md)文件。

## 推理模型 {#_reasoning_models}

Mistral 提供兩種推理方式：

- 可調節式：透過 `reasoning_effort` 參數適用於 Mistral Small 4 與 Mistral Medium 3.5。使模型能夠進行不同程度的思考。
- 原生式：適用於 Magistral 模型系列。這些模型始終會產生推理追蹤，專為深度推理任務而構建。

### 推理工作量 {#_reasoning_effort}

你可以在 `MistralAiChatOptions` 中使用 `reasoningEffort` 屬性來設定推理工作量。
這允許你調整模型在生成回應之前用於推理的運算工作量。

```java
var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue()) // 或任何可調節推理模型
    .reasoningEffort(MistralAiApi.ChatCompletionRequest.ReasoningEffort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Solve this complex math problem...", options));
```

### 推理內容 {#_reasoning_content}

Mistral 會將回答的內容作為排序後的區塊（chunks）清單傳回：包含推理模型的思考過程、文字以及引用的參照。
Spring AI 會依區塊順序將每個區塊對應至 `AssistantMessage` 的一個 `MessagePart`：

- 思考區塊會轉換為 `ReasoningPart`，可透過 `getReasoning()` 讀取。
  其 `provider` 屬性 (`MessagePart.PROVIDER_ATTRIBUTE`) 會設定為 `mistral_ai`，且 Mistral 附加到思考過程的簽名會保留在其負載中。
- 文字區塊會轉換為 `TextPart`，而 `getText()` 會將它們連接起來。
- 引用的參照或圖片區塊會轉換為將區塊保存為 JSON 的 `UnknownPart`，以便在原處重新播放。
  思考過程中的參照不會保留在 `ReasoningPart` 中；請從 `reference_thinking_content` 元資料中讀取它們。
- Mistral 在獨立欄位中傳回的工具呼叫，會成為緊隨內容之後的 `ToolCallPart`。

在串流處理時，思考與文字的增量差異（deltas）會由 `MessageAggregator` 彙總，每次執行增量聚合為一個部分。

```java
ChatResponse response = chatModel.call(new Prompt("Solve this complex math problem..."));

AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's thinking process:");
    System.out.println(reasoning.text());
}
```

Mistral 建議將推理模型的思考過程與對話的其餘部分一起傳回。
因此，助理訊息會按照部分順序作為內容區塊重播，其推理過程會作為思考區塊重播，以便推理在工具呼叫迴圈的各輪之間得以保留。
只有 Mistral 產生的推理才會被重播（由其 `provider` 屬性識別）：當對話歷程記錄在儲存或重建時未包含其訊息部分，該推理就會遺失，且其他提供者產生的推理不會被傳送。
沒有推理部分的助理訊息（例如由較早版本建構的訊息），會回退到 `thinking_content` 元資料鍵下的思考內容，該內容會在文字之前作為思考區塊重播。
沒有推理或其他 Mistral 區塊的助理訊息會像以前一樣作為其文字傳送。

`AssistantMessage` 上還提供了以下元資料鍵：

- `reference_content`：將模型回應連結至其來源文件的唯一金鑰，用於可追溯性與引用。
- `reference_thinking_content`：將模型的推理步驟連結至其來源文件的唯一金鑰，用於可追溯性與引用（可能僅適用於推理模型）。
- `thinking_content`：思考文字，已棄用，建議改用 `getReasoning()`。

## 多模態 {#_multimodal}

多模態（Multimodality）是指模型能夠同時理解並處理來自各種來源的資訊，包括文字、圖片、音訊和其他資料格式。
Mistral AI 支援文字與視覺模態。

### 視覺 {#_vision}

Mistral AI 模型提供視覺多模態支援。
詳情請參閱[視覺](https://docs.mistral.ai/capabilities/vision/)指南。

Mistral AI [使用者訊息 API](https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post) 可以在訊息中包含 base64 編碼的圖片或圖片 URL 清單。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-client-chat/src/main/java/org/springframework/ai/chat/messages/Message.java) 介面透過導入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型別，為多模態 AI 模型提供便利的支援。
該型別包含訊息中媒體附件的資料與詳細資訊，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 來處理原始媒體資料。

以下是節錄自 `MistralAiChatModelIT.java` 的程式碼範例，說明了使用者文字與圖片的融合。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue()).build()));
```

或者使用相等的圖片 URL：

```java
var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG,
                URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue()).build()));
```

::: tip
你也可以傳遞多張圖片。
:::

此範例展示了模型將 `multimodal.test.png` 圖片作為輸入：

![Multimodal Test Image](/spring-ai/multimodal.test.png)

伴隨文字訊息「Explain what do you see on this picture?」，並生成如下的回應：

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

## OpenAI API 相容性 {#_openai_api_compatibility}

Mistral 與 OpenAI API 相容，你可以使用 [Spring AI OpenAI](./openai-chat.md) 用戶端與 Mistral 進行通訊。
為此，你需要將 OpenAI 基礎 URL 設定為 Mistral AI 平台：`spring.ai.openai.chat.base-url=https://api.mistral.ai/v1`，選擇 Mistral 模型：`spring.ai.openai.chat.model=mistral-small-latest`，並設定 Mistral AI API 金鑰：`spring.ai.openai.chat.api-key=<YOUR MISTRAL API KEY`。

請查看 [MistralWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/MistralWithOpenAiChatModelIT.java) 測試，以取得透過 Spring AI OpenAI 使用 Mistral 的範例。

## 範例控制器（自動設定） {#_sample_controller_auto_configuration}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-mistral-ai` 新增至你的 POM（或 Gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並設定 Mistral AI 對話模型：

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.chat.model=mistral-small-latest
spring.ai.mistralai.chat.temperature=0.7
```

::: tip
請將 `api-key` 替換為你的 Mistral AI 憑證。
:::

這將建立一個可注入到類別中的 `MistralAiChatModel` 實作。
以下是一個簡單的 `@RestController` 類別範例，該類別使用對話模型進行文字生成。

```java
@RestController
public class ChatController {

    private final MistralAiChatModel chatModel;

    @Autowired
    public ChatController(MistralAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        var prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 手動設定 {#_manual_configuration}

[MistralAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatModel.java) 實作了 `ChatModel` 與 `StreamingChatModel`，並使用[底層 MistralAiApi 用戶端](#low-level-api)連線至 Mistral AI 服務。

將 `spring-ai-mistral-ai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

接下來，建立 `MistralAiChatModel` 並將其用於文字生成：

```java
var mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

var chatModel = new MistralAiChatModel(this.mistralAiApi, MistralAiChatOptions.builder()
                .model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue())
                .temperature(0.4)
                .maxTokens(200)
                .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或使用串流回應
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`MistralAiChatOptions` 提供對話請求的設定資訊。
`MistralAiChatOptions.Builder` 是一個流暢風格（fluent）的選項建構器。

### 底層 MistralAiApi 用戶端 {#low-level-api}

[MistralAiApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) 為 [Mistral AI API](https://docs.mistral.ai/api/) 提供了輕量級的 Java 用戶端。

以下是展示如何以程式化方式使用 API 的簡單程式碼片段：

```java
MistralAiApi mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 同步請求
ResponseEntity<ChatCompletion> response = this.mistralAiApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_LARGE.getValue(), 0.8, false));

// 串流請求
Flux<ChatCompletionChunk> streamResponse = this.mistralAiApi.chatCompletionStream(
        new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_LARGE.getValue(), 0.8, true));
```

請關注 [MistralAiApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) 的 JavaDoc 以取得進一步的資訊。

#### MistralAiApi 範例 {#_mistralaiapi_samples}

- [MistralAiApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralAiApiIT.java) 測試提供了一些如何使用該輕量級程式庫的一般範例。
- [PaymentStatusFunctionCallingIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/tool/PaymentStatusFunctionCallingIT.java) 測試展示如何使用底層 API 呼叫工具函式。
  基於 [Mistral AI 函式呼叫](https://docs.mistral.ai/guides/function-calling/)教學。

## Mistral AI OCR {#_mistral_ai_ocr}

Spring AI 支援 Mistral AI 的光學字元辨識（OCR）。這可讓你從文件中擷取文字和圖片資料。

## 先決條件 {#_prerequisites_2}

你需要在 Mistral AI 建立 API 才能存取 Mistral AI 語言模型。
請在 [Mistral AI 註冊頁面](https://auth.mistral.ai/ui/registration)建立帳號，並在 [API Keys 頁面](https://console.mistral.ai/api-keys/)產生權杖（Token）。

### 新增相依性 {#_add_dependencies}

若要使用 Mistral AI OCR API，你需要將 `spring-ai-mistral-ai` 相依性新增至專案中。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

### 底層 MistralOcrApi 用戶端 {#_low_level_mistralocrapi_client}

[MistralOcrApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralOcrApi.java) 為 [Mistral AI OCR API](https://docs.mistral.ai/api/#tag/OCR) 提供了輕量級的 Java 用戶端。

以下是展示如何以程式化方式使用 API 的簡單程式碼片段：

```java
MistralOcrApi mistralAiApi = new MistralOcrApi(System.getenv("MISTRAL_AI_API_KEY"));

String documentUrl = "https://arxiv.org/pdf/2201.04234";
MistralOcrApi.OCRRequest request = new MistralOcrApi.OCRRequest(
        MistralOcrApi.OCRModel.MISTRAL_OCR_LATEST.getValue(), "test_id",
        new MistralOcrApi.OCRRequest.DocumentURLChunk(documentUrl), List.of(0, 1, 2), true, 5, 50);

ResponseEntity<MistralOcrApi.OCRResponse> response = mistralAiApi.ocr(request);
```

請關注 [MistralOcrApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralOcrApi.java) 的 JavaDoc 以取得進一步的資訊。

#### MistralOcrApi 範例 {#_mistralocrapi_sample}

- [MistralOcrApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralOcrApiIT.java) 測試提供了一些如何使用該輕量級程式庫的一般範例。