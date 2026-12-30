# Mistral AI Chat

Spring AI 支援來自 Mistral AI 的多種 AI 語言模型。
您可以與 Mistral AI 語言模型進行互動，並建構基於 Mistral 模型的對話式多語言助理。

::: tip
Mistral AI 也提供了與 OpenAI API 相容的端點。
請參閱 [OpenAI API 相容性](#_openai_api_compatibility) 章節，了解如何使用 [Spring AI OpenAI](../openai/chat.md) 整合與 Mistral 端點進行通訊。
:::

## 先決條件 {#_prerequisites}

您需要向 Mistral AI 建立 API 金鑰才能存取 Mistral AI 語言模型。

請在 [Mistral AI 註冊頁面](https://auth.mistral.ai/ui/registration) 建立帳號，並在 [API Keys 頁面](https://console.mistral.ai/api-keys/) 產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.mistralai.api-key` 的設定屬性，您應將其設定為從 console.mistral.ai 取得的 `API Key` 值。

您可以在 `application.properties` 檔案中設定此組態屬性：

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

為了在處理 API 金鑰等敏感資訊時增強安全性，您可以使用 Spring 表達式語言 (SpEL) 來參照自訂環境變數：

```yaml
# 於 application.yml 中
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# 於您的環境或 .env 檔案中
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

您也可以在應用程式程式碼中以程式化方式設定此組態：

```java
// 從安全來源或環境變數取得 API 金鑰
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件已發佈至 Maven Central 和 Spring Snapshot 儲存庫。
請參閱 [構件儲存庫](../../../get-started/project-setup.md#artifact-repositories) 章節以將這些儲存庫新增至您的建置系統中。

為了協助相依性管理，Spring AI 提供了 BOM（物料清單），以確保在整個專案中使用一致的 Spring AI 版本。
請參閱 [相依性管理](../../../get-started/project-setup.md#dependency-management) 章節以將 Spring AI BOM 新增至您的建置系統中。

## 自動設定 {#_auto_configuration}

Spring AI 為 Mistral AI Chat Client 提供 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
請參閱 [相依性管理](../../../get-started/project-setup.md#dependency-management) 章節以將 Spring AI BOM 新增至您的建置檔中。
:::

### Chat 屬性 {#_chat_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 用作屬性前綴，可讓您為 Mistral AI 聊天模型設定重試機制。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重試次數。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避策略的初始休眠時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避時間乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持續時間。 | 3 min. |
| spring.ai.retry.on-client-errors | 若為 false，拋出 NonTransientAiException，且不對 `4xx` 用戶端錯誤代碼進行重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如拋出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如拋出 TransientAiException）。 | 空 |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.mistralai` 用作屬性前綴，可讓您連線至 OpenAI。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 要連線的 URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API 金鑰 | - |

#### 設定屬性 {#_configuration_properties}

::: info
聊天自動設定的啟用與停用現在透過前綴為 `spring.ai.model.chat` 的頂層屬性進行設定。

若要啟用：spring.ai.model.chat=mistral（預設為啟用）

若要停用：spring.ai.model.chat=none（或任何不符合 mistral 的值）

此變更是為了允許設定多個模型。
:::

前綴 `spring.ai.mistralai.chat` 是可讓您設定 Mistral AI 聊天模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.chat | 啟用 Mistral AI 聊天模型。 | mistral |
| spring.ai.mistralai.chat.base-url | 可選的覆寫屬性，用於覆寫 `spring.ai.mistralai.base-url` 以提供聊天專用的 URL。 | - |
| spring.ai.mistralai.chat.api-key | 可選的覆寫屬性，用於覆寫 `spring.ai.mistralai.api-key` 以提供聊天專用的 API 金鑰。 | - |
| spring.ai.mistralai.chat.model | 要使用的 Mistral AI 聊天模型。 | `mistral-small-2603` |
| spring.ai.mistralai.chat.temperature | 取樣溫度，用於控制生成補全結果的顯著創造力。較高的值會使輸出更隨機，而較低的值會使結果更集中且確定。不建議在同一個補全請求中同時修改 `temperature` 和 `top_p`，因為這兩個設定的互動難以預測。 | 0.7 |
| spring.ai.mistralai.chat.max-tokens | 聊天補全中生成的最大權杖數量。輸入權杖與生成權杖的總長度受限於模型的上下文長度。 | - |
| spring.ai.mistralai.chat.safe-prompt | 指示是否在所有對話之前注入安全提示詞。 | false |
| spring.ai.mistralai.chat.random-seed | 此功能處於 Beta 階段。如果指定，我們的系統將盡最大努力進行確定性取樣，使得具有相同種子和參數的重複請求應傳回相同的結果。 | - |
| spring.ai.mistralai.chat.stop | 偵測到此權杖時停止生成。如果提供的是陣列，則在偵測到其中任一權杖時停止。 | - |
| spring.ai.mistralai.chat.top-p | 替代溫度取樣的方法，稱為核心取樣（nucleus sampling），模型會考慮具有 top_p 概率質量的權杖結果。因此 0.1 意味著僅考慮構成前 10% 概率質量的權杖。我們通常建議修改此參數或 `temperature`，但不要兩者都修改。 | - |
| spring.ai.mistralai.chat.response-format | 指定模型必須輸出格式的物件。設定為 `{ "type": "json_object" }` 可啟用 JSON 模式，保證模型生成的訊息是有效的 JSON。設定為帶有提供結構描述的 `{ "type": "json_schema" }` 可啟用原生結構化輸出，保證模型符合您提供的 JSON 結構描述。詳情請參閱 [結構化輸出](#structured-output) 章節。 | - |
| spring.ai.mistralai.chat.reasoning-effort | 控制可調節推理模型的推理精力等級。有效值包括 `high` 或 `none`。 | - |
| spring.ai.mistralai.chat.tools | 模型可呼叫的工具清單。目前僅支援將函式作為工具。使用此選項可提供模型可為其生成 JSON 輸入的函式清單。 | - |
| spring.ai.mistralai.chat.tool-choice | 控制模型呼叫哪個函式（如果有的話）。`none` 表示模型不會呼叫函式，而是生成訊息。`auto` 表示模型可以在生成訊息或呼叫函式之間進行選擇。透過 `{"type: "function", "function": {"name": "my_function"}}` 指定特定函式會強制模型呼叫該函式。當沒有函式存在時，預設值為 `none`。如果存在函式，預設值為 `auto`。 | - |

::: info
您可以為 `ChatModel` 和 `EmbeddingModel` 實作覆寫通用的 `spring.ai.mistralai.base-url` 與 `spring.ai.mistralai.api-key`。
如果設定了 `spring.ai.mistralai.chat.base-url` 與 `spring.ai.mistralai.chat.api-key` 屬性，其優先權高於通用屬性。
如果您想為不同模型和不同模型端點使用不同的 Mistral AI 帳號，這會非常有用。
:::

::: tip
所有以前綴 `spring.ai.mistralai.chat` 開頭的屬性，都可以在執行時期透過在 `Prompt` 呼叫中新增特定於請求的 [執行時期選項](#chat-options) 來進行覆寫。
:::

## 執行時期選項 {#chat-options}

[MistralAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) 提供了模型設定，例如要使用的模型、溫度、頻率懲罰等。

在啟動時，預設選項可使用 `MistralAiChatModel.builder().options(…)` 建置器方法或 `spring.ai.mistralai.chat.*` 屬性進行設定。

在執行時期，您可以透過向 `Prompt` 呼叫新增特定於請求的新選項來覆寫預設選項。
例如，覆寫特定請求的預設模型和溫度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        MistralAiChatOptions.builder()
            .model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue())
            .temperature(0.5)
        .build()
    ));
```

::: tip
除了特定於模型的 [MistralAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) 之外，您還可以使用通用的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體，它是透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的。
:::

## 工具呼叫 (Tool Calling) {#_tool_calling}

`MistralAiChatModel` 支援工具呼叫。
模型可以請求執行工具，但本身不執行工具——由 Spring AI 負責處理執行。

對於大多數應用程式，請使用帶有自動註冊 `ToolCallingAdvisor` 的 `ChatClient`——請參閱 [工具呼叫](../../../tools/index.md)。
若需要自行驅動迴圈的低階控制，請參閱 [ChatModel 工具呼叫](../../../tools/chatmodel.md)。

## 結構化輸出 {#structured-output}

Mistral AI 透過 JSON Schema 支援原生結構化輸出，確保模型生成的內容嚴格符合您指定的結構。
此功能適用於 Mistral Small 及更新的模型。

### 搭配原生結構化輸出使用 ChatClient {#_using_chatclient_with_native_structured_output}

使用結構化輸出最簡單的方法是使用 `ChatClient` 高階 API 與 `ENABLE_NATIVE_STRUCTURED_OUTPUT` Advisor：

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography of 5 movies for Tom Hanks.")
    .call()
    .entity(ActorsFilms.class);
```

這種方式會自動：
- 從您的 Java 類別生成 JSON 結構描述
- 設定模型以使用原生結構化輸出
- 將回應剖析為您指定的型別

### 直接使用 ResponseFormat {#_using_responseformat_directly}

若需更多控制權，您可以將 `ResponseFormat` 類別與 `MistralAiChatOptions` 結合使用：

```java
record MovieRecommendation(String title, String director, int year, String plotSummary) {}

var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue())
    .responseFormat(ResponseFormat.jsonSchema(MovieRecommendation.class))
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Recommend a classic science fiction movie.", options));
```

`ResponseFormat` 類別提供了數個工廠方法：

- `ResponseFormat.text()` - 傳回純文字輸出（預設）
- `ResponseFormat.jsonObject()` - 傳回有效 JSON（無結構描述強制約束）
- `ResponseFormat.jsonSchema(Class<?>)` - 從 Java 類別生成結構描述
- `ResponseFormat.jsonSchema(String)` - 使用 JSON 結構描述字串
- `ResponseFormat.jsonSchema(Map)` - 使用 JSON 結構描述 Map

### JSON 模式 vs 結構化輸出 {#_json_mode_vs_structured_output}

Mistral AI 支援兩種與 JSON 相關的模式：

- ***JSON 模式*** (`json_object`)：保證輸出有效 JSON，但不強制特定結構
- ***結構化輸出*** (`json_schema`)：保證輸出符合您的 JSON 結構描述

```java
// JSON 模式 - 任何有效 JSON
var jsonMode = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonObject())
    .build();

// 結構化輸出 - 強制特定結構描述
var structuredOutput = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonSchema(MyClass.class))
    .build();
```

有關結構化輸出的詳細資訊，請參閱 [結構化輸出](../../../structured-output/index.md) 文件。

## 推理模型 {#_reasoning_models}

Mistral 提供兩種推理方式：

- 可調節：在 Mistral Small 4 和 Mistral Medium 3.5 上透過 `reasoning_effort` 參數提供。
  允許模型進行不同程度的思考。
- 原生：適用於 Magistral 模型家族。
  這些模型始終生成推理軌跡，且專為深度推理任務而建置。

### 推理精力 (Reasoning Effort) {#_reasoning_effort}

您可以使用 `MistralAiChatOptions` 中的 `reasoningEffort` 屬性來設定推理精力。
這允許您調整模型在生成回應之前花費在推理上的運算量。

```java
var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue()) // 或任何可調節推理模型
    .reasoningEffort(MistralAiApi.ChatCompletionRequest.ReasoningEffort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Solve this complex math problem...", options));
```

### 推理內容 {#_reasoning_content}

Mistral 將答案的內容作為區塊 (chunk) 的有序清單傳回：推理模型的思考、文字以及引用的參照。
Spring AI 將每個區塊按順序對應到 `AssistantMessage` 的一個 `MessagePart`：

- 思考區塊轉換為 `ReasoningPart`，可透過 `getReasoning()` 讀取。
  其 `provider` 屬性 (`MessagePart.PROVIDER_ATTRIBUTE`) 設定為 `mistral_ai`，且 Mistral 附加到思考上的簽章會保留在其負載中。
- 文字區塊轉換為 `TextPart`，由 `getText()` 進行串接。
- 引用參照或圖片區塊轉換為 `UnknownPart`，將區塊保留為 JSON，以便在原處重播。
  思考過程中的參照不會保留在 `ReasoningPart` 中；請從 `reference_thinking_content` 元資料中讀取它們。
- Mistral 在獨立欄位中傳回的工具呼叫，會成為緊隨內容之後的 `ToolCallPart`。

在串流處理時，思考和文字的增量 (deltas) 會由 `MessageAggregator` 彙總為每次增量執行的一個部分。

```java
ChatResponse response = chatModel.call(new Prompt("Solve this complex math problem..."));

AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's thinking process:");
    System.out.println(reasoning.text());
}
```

Mistral 建議將推理模型的思考與對話的其餘部分一起送回。
因此，助理訊息會按部分順序作為內容區塊重播，其推理作為思考區塊重播，以便推理在工具呼叫迴圈的各輪之間得以保留。
只有 Mistral 產生的推理才會被重播（由其 `provider` 屬性判斷）：當對話歷程記錄在儲存或重建時沒有包含訊息部分時，它將會遺失；由其他提供者產生的推理則不會被傳送。
沒有推理部分的助理訊息（例如由較早版本建立的訊息）會退回採用 `thinking_content` 元資料鍵下的思考內容，該內容會在文字之前作為思考區塊重播。
沒有推理或其他 Mistral 區塊的助理訊息將像以前一樣作為純文字傳送。

`AssistantMessage` 上還提供以下元資料鍵：

- `reference_content`：將模型回應連結到其來源文件以實現可追溯性和引用的唯一金鑰。
- `reference_thinking_content`：將模型的推理步驟連結到其來源文件以實現可追溯性和引用的唯一金鑰（可能僅適用於推理模型）。
- `thinking_content`：思考文字，已被棄用，建議改用 `getReasoning()`。

## 多模態 (Multimodal) {#_multimodal}

多模態是指模型同時理解和處理來自各種來源資訊的能力，包括文字、影像、音訊和其他資料格式。
Mistral AI 支援文字和視覺模態。

### 視覺 (Vision) {#_vision}

Mistral AI 模型提供視覺多模態支援。
如需更多資訊，請參閱 [視覺 (Vision)](https://docs.mistral.ai/capabilities/vision/) 指南。

Mistral AI [使用者訊息 API](https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post) 可以在訊息中包含 base64 編碼的圖片或圖片 URL 清單。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 介面透過引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型別來促進多模態 AI 模型。
該型別包含有關訊息中媒體附件的資料和詳細資訊，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 來處理原始媒體資料。

以下是摘自 `MistralAiChatModelIT.java` 的程式碼範例，展示了使用者文字與圖片的融合。

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

:::

或是使用圖片 URL 的對應方式：

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png"))))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

:::

::: tip
您也可以傳入多張圖片。
:::

此範例顯示模型接收 `multimodal.test.png` 圖片作為輸入：

![Multimodal Test Image](/spring-ai/multimodal.test.png)

連同文字訊息「Explain what do you see on this picture?」，並生成如下回應：

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

## OpenAI API 相容性 {#_openai_api_compatibility}

Mistral 與 OpenAI API 相容，您可以使用 [Spring AI OpenAI](../openai/chat.md) 用戶端與 Mistral 通訊。
為此，您需要將 OpenAI 的基本 URL 設定為 Mistral AI 平台：`spring.ai.openai.chat.base-url=https://api.mistral.ai/v1`，選擇 Mistral 模型：`spring.ai.openai.chat.model=mistral-small-latest`，並設定 Mistral AI API 金鑰：`spring.ai.openai.chat.api-key=<YOUR MISTRAL API KEY>`。

請查看 [MistralWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/MistralWithOpenAiChatModelIT.java) 測試，以取得透過 Spring AI OpenAI 使用 Mistral 的範例。

## 範例控制器（自動設定） {#_sample_controller_auto_configuration}

[建立](https://start.spring.io/) 一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-mistral-ai` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並設定 Mistral AI 聊天模型：

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.chat.model=mistral-small-latest
spring.ai.mistralai.chat.temperature=0.7
```

::: tip
將 `api-key` 替換為您的 Mistral AI 憑證。
:::

這將建立一個可注入至您的類別中的 `MistralAiChatModel` 實作。
以下是一個簡單的 `@RestController` 類別範例，它使用聊天模型進行文字生成。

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

[MistralAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatModel.java) 實作了 `ChatModel` 和 `StreamingChatModel`，並使用 [低階 MistralAiApi 用戶端](#low-level-api) 連線至 Mistral AI 服務。

將 `spring-ai-mistral-ai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
請參閱 [相依性管理](../../../get-started/project-setup.md#dependency-management) 章節以將 Spring AI BOM 新增至您的建置檔中。
:::

接下來，建立 `MistralAiChatModel` 並將其用於文字生成：

```java
var mistralAiApi = MistralAiApi.builder()
    .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
    .build();

var chatModel = MistralAiChatModel.builder()
    .mistralAiApi(mistralAiApi)
    .options(MistralAiChatOptions.builder()
        .model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue())
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或是使用串流回應
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`MistralAiChatOptions` 提供聊天請求的設定資訊。
`MistralAiChatOptions.Builder` 是一個流暢的選項建置器。

### 低階 MistralAiApi 用戶端 {#low-level-api}

[MistralAiApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) 為 [Mistral AI API](https://docs.mistral.ai/api/) 提供了輕量級的 Java 用戶端。

以下是一個簡單的程式碼片段，展示如何以程式化方式使用 API：

```java
MistralAiApi mistralAiApi = MistralAiApi.builder()
    .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
    .build();

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 同步請求
ResponseEntity<ChatCompletion> response = this.mistralAiApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue(), 0.8, false));

// 串流請求
Flux<ChatCompletionChunk> streamResponse = this.mistralAiApi.chatCompletionStream(
        new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue(), 0.8, true));
```

如需進一步資訊，請參閱 [MistralAiApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) 的 JavaDoc。

#### MistralAiApi 範例 {#_mistralaiapi_samples}

- [MistralAiApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralAiApiIT.java) 測試提供了一些如何使用該輕量級程式庫的常規範例。
- [PaymentStatusFunctionCallingIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/tool/PaymentStatusFunctionCallingIT.java) 測試展示如何使用低階 API 來呼叫工具函式。
  基於 [Mistral AI 函式呼叫](https://docs.mistral.ai/guides/function-calling/) 教學。

## Mistral AI OCR {#_mistral_ai_ocr}

Spring AI 支援 Mistral AI 的光學字元辨識 (OCR)。
這可讓您從文件中擷取文字和影像資料。

## 先決條件 {#_prerequisites_2}

您需要向 Mistral AI 建立 API 金鑰才能存取 Mistral AI 語言模型。
請在 [Mistral AI 註冊頁面](https://auth.mistral.ai/ui/registration) 建立帳號，並在 [API Keys 頁面](https://console.mistral.ai/api-keys/) 產生權杖。

### 新增相依性 {#_add_dependencies}

若要使用 Mistral AI OCR API，您需要將 `spring-ai-mistral-ai` 相依性新增至您的專案中。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

### 自動設定 {#_auto_configuration_2}

`spring-ai-starter-model-mistral-ai` starter 也會自動設定 `MistralOcrApi` Bean (`MistralAiOcrAutoConfiguration`)。
與其他 Mistral AI 模型一樣，它預設為啟用。
Spring AI 沒有通用的 OCR 模型：請注入 `MistralOcrApi` 並如下所示呼叫它。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.ocr | 啟用 Mistral AI OCR 用戶端；設為 `none` 可將其停用。 | mistral |
| spring.ai.mistralai.ocr.api-key | OCR 專用的 `spring.ai.mistralai.api-key` 選用覆寫。 | - |
| spring.ai.mistralai.ocr.base-url | OCR API 的基本 URL。 | [api.mistral.ai](https://api.mistral.ai) |

### 低階 MistralOcrApi 用戶端 {#_low_level_mistralocrapi_client}

[MistralOcrApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/ocr/MistralOcrApi.java) 為 [Mistral AI OCR API](https://docs.mistral.ai/api/#tag/OCR) 提供了輕量級的 Java 用戶端。

以下是一個簡單的程式碼片段，展示如何以程式化方式使用 API：

```java
MistralOcrApi mistralAiApi = new MistralOcrApi(System.getenv("MISTRAL_AI_API_KEY"));

String documentUrl = "https://arxiv.org/pdf/2201.04234";
MistralOcrApi.OCRRequest request = new MistralOcrApi.OCRRequest(
        MistralOcrApi.OCRModel.MISTRAL_OCR_LATEST.getValue(), "test_id",
        new MistralOcrApi.OCRRequest.DocumentURLChunk(documentUrl), List.of(0, 1, 2), true, 5, 50);

ResponseEntity<MistralOcrApi.OCRResponse> response = mistralAiApi.ocr(request);
```

如需進一步資訊，請參閱 [MistralOcrApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/ocr/MistralOcrApi.java) 的 JavaDoc。

#### MistralOcrApi 範例 {#_mistralocrapi_sample}

- [MistralOcrApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/ocr/MistralOcrApiIT.java) 測試提供了一些如何使用該輕量級程式庫的常規範例。