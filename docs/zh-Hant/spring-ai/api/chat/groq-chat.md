# Groq 聊天

[Groq](https://groq.com/) 是一款極其快速、基於 LPU™ 的 AI 推論引擎，支援多種 [AI 模型](https://console.groq.com/docs/models)、支援 `Tool/Function Calling`，並公開了與 `OpenAI API` 相容的端點。

Spring AI 透過重複使用現有的 [OpenAI](./openai-chat.md) 用戶端來與 [Groq](https://groq.com/) 進行整合。
為此，你需要取得一個 [Groq API 金鑰](https://console.groq.com/keys)，將 base-url 設定為 [api.groq.com/openai/v1](https://api.groq.com/openai/v1)，並選擇所提供的其中一個 [Groq 模型](https://console.groq.com/docs/models)。

![spring ai groq integration](/spring-ai/spring-ai-groq-integration.jpg)

::: info
Groq API 並非完全相容於 OpenAI API。
請注意以下[相容性限制](https://console.groq.com/docs/openai)。
此外，Groq 目前不支援多模態訊息。
:::

有關在 Spring AI 中使用 Groq 的範例，請參閱 [GroqWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/GroqWithOpenAiChatModelIT.java) 測試。

## 必要先決條件 {#_prerequisites}

- ***建立 API 金鑰***：
  造訪[此處](https://console.groq.com/keys)建立 API 金鑰。
  Spring AI 專案定義了一個名為 `spring.ai.openai.api-key` 的設定屬性，你應將其值設定為從 groq.com 取得的 `API Key`。
- ***設定 Groq URL***：
  你必須將 `spring.ai.openai.base-url` 屬性設定為 `https://api.groq.com/openai/v1`。
- ***選擇 Groq 模型***：
  使用 `spring.ai.openai.chat.model=<model name>` 屬性從可用的 [Groq 模型](https://console.groq.com/docs/models)中進行選擇。

你可以在 `application.properties` 檔案中設定這些配置屬性：

```properties
spring.ai.openai.api-key=<your-groq-api-key>
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.chat.model=llama3-70b-8192
```

為了在處理像 API 金鑰這類敏感資訊時增強安全性，你可以使用 Spring Expression Language (SpEL) 來參照自訂環境變數：

```yaml
# In application.yml
spring:
  ai:
    openai:
      api-key: ${GROQ_API_KEY}
      base-url: ${GROQ_BASE_URL}
      chat:
        model: ${GROQ_MODEL}
```

```bash
# In your environment or .env file
export GROQ_API_KEY=<your-groq-api-key>
export GROQ_BASE_URL=https://api.groq.com/openai/v1
export GROQ_MODEL=llama3-70b-8192
```

你也可以在應用程式程式碼中以程式設計方式設定這些配置：

```java
// Retrieve configuration from secure sources or environment variables
String apiKey = System.getenv("GROQ_API_KEY");
String baseUrl = System.getenv("GROQ_BASE_URL");
String model = System.getenv("GROQ_MODEL");
```

### 新增存儲庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈在 Maven Central 和 Spring Snapshot 存儲庫中。
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)章節，將這些存儲庫新增至你的建置系統中。

為了協助進行相依性管理，Spring AI 提供了一個 BOM（物料清單），以確保整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置系統中。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置、Starter 模組的構件名稱發生了重大變化。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 OpenAI Chat Client 提供了 Spring Boot 自動配置。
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
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### 聊天屬性 {#_chat_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 用作屬性前綴，可讓你配置 OpenAI 聊天模型的重試機制。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 重試嘗試的最大次數。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避策略的初始休眠持續時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持續時間。 | 3 min. |
| spring.ai.retry.on-client-errors | 若為 false，則擲出 NonTransientAiException，且不對 `4xx` 用戶端錯誤代碼嘗試重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如擲出 NonTransientAiException）。 | empty |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如擲出 TransientAiException）。 | empty |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用作可讓你連線至 OpenAI 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要連線的 URL。必須設定為 `https://api.groq.com/openai/v1` | - |
| spring.ai.openai.api-key | Groq API 金鑰 | - |

#### 配置屬性 {#_configuration_properties}

::: info
聊天自動配置的啟用與停用現在透過前綴為 `spring.ai.model.chat` 的頂層屬性進行配置。

若要啟用，設定 spring.ai.model.chat=openai（預設為啟用）

若要停用，設定 spring.ai.model.chat=none（或任何不符合 openai 的值）

進行此變更是為了允許配置多個模型。
:::

前綴 `spring.ai.openai.chat` 是可讓你配置 OpenAI 聊天模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（已移除且不再有效） | 啟用 OpenAI 聊天模型。 | true |
| spring.ai.openai.chat | 啟用 OpenAI 聊天模型。 | openai |
| spring.ai.openai.chat.base-url | 選用，覆寫 spring.ai.openai.base-url 以提供聊天專用的 URL。必須設定為 `https://api.groq.com/openai/v1` | - |
| spring.ai.openai.chat.api-key | 選用，覆寫 spring.ai.openai.api-key 以提供聊天專用的 API 金鑰 | - |
| spring.ai.openai.chat.model | [可用的模型](https://console.groq.com/docs/models)名稱有 `llama3-8b-8192`、`llama3-70b-8192`、`mixtral-8x7b-32768`、`gemma2-9b-it`。 | - |
| spring.ai.openai.chat.temperature | 使用的取樣溫度，用以控制產生的補全內容的顯著創造力。較高的值會使輸出更隨機，而較低的值會使結果更集中且具確定性。不建議在同一個補全請求中同時修改 temperature 和 top_p，因為這兩個設定的相互影響難以預測。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | 介於 -2.0 與 2.0 之間的數值。正值會根據新 token 在迄今文字中出現的頻率進行懲罰，從而降低模型逐字重複同一行文字的可能性。 | 0.0f |
| spring.ai.openai.chat.max-tokens | 在聊天補全中要產生的最大 token 數量。輸入 token 與產生 token 的總長度受到模型上下文長度的限制。 | - |
| spring.ai.openai.chat.n | 為每個輸入訊息產生多少個聊天補全選項。請注意，你將依據所有選項產生的 token 總數付費。保持 n 為 1 以最大程度降低成本。 | 1 |
| spring.ai.openai.chat.presence-penalty | 介於 -2.0 與 2.0 之間的數值。正值會根據新 token 是否已出現在迄今文字中進行懲罰，從而增加模型談論新主題的可能性。 | - |
| spring.ai.openai.chat.response-format | 指定模型必須輸出之格式的物件。設定為 `{ "type": "json_object" }` 可啟用 JSON 模式，這能保證模型產生的訊息是有效的 JSON。 | - |
| spring.ai.openai.chat.seed | 此功能處於 Beta 階段。如果指定，我們的系統將盡最大努力進行確定性取樣，以便具有相同 seed 和參數的重複請求應傳回相同的結果。 | - |
| spring.ai.openai.chat.stop | 最多 4 個序列，API 將在遇到這些序列時停止產生後續 token。 | - |
| spring.ai.openai.chat.top-p | 替代使用溫度進行取樣的方法，稱為核取樣（nucleus sampling），其中模型會考慮具有 top_p 機率質量的 token 結果。因此 0.1 表示僅考慮佔前 10% 機率質量的 token。我們通常建議更改此項或溫度，但不要兩者都改。 | - |
| spring.ai.openai.chat.tools | 模型可以呼叫的工具清單。目前僅支援將函式作為工具。使用此選項提供模型可以為其產生 JSON 輸入的函式清單。 | - |
| spring.ai.openai.chat.tool-choice | 控制模型呼叫哪一個函式（如果有的話）。none 表示模型不會呼叫函式，而是產生訊息。auto 表示模型可以在產生訊息或呼叫函式之間進行選擇。透過 {"type: "function", "function": {"name": "my_function"}} 指定特定函式會強制模型呼叫該函式。當沒有函式時，none 是預設值。如果存在函式，auto 是預設值。 | - |
| spring.ai.openai.chat.user | 代表你終端使用者的唯一識別碼，這有助於 OpenAI 監控和偵測濫用行為。 | - |
| spring.ai.openai.chat.stream-usage | （僅適用於串流）設定為針對整個請求新增一個包含 token 使用統計資料的額外區塊。此區塊的 `choices` 欄位為空陣列，所有其他區塊也將包含一個 usage 欄位，但其值為 null。 | false |
| spring.ai.openai.chat.tool-callbacks | 要向 ChatModel 註冊的工具回呼。 | - |

::: tip
所有以 `spring.ai.openai.chat` 為前綴的屬性，都可以在執行階段透過向 `Prompt` 呼叫新增特定於請求的[執行階段選項](#chat-options)來覆寫。
:::

## 執行階段選項 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 提供了模型配置，例如要使用的模型、溫度、頻率懲罰等。

在啟動時，可以使用 `OpenAiChatModel(api, options)` 建構函式或 `spring.ai.openai.chat.*` 屬性來配置預設選項。

在執行階段，你可以透過向 `Prompt` 呼叫新增特定於請求的新選項來覆寫預設選項。
例如，要為特定請求覆寫預設模型和溫度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("mixtral-8x7b-32768")
            .temperature(0.4)
        .build()
    ));
```

::: tip
除了特定於模型的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，你還可以使用可攜式的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體，該執行個體使用 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立。
:::

## 工具呼叫 {#_tool_calling}

當所選模型支援時，Groq 支援[工具呼叫](https://console.groq.com/docs/tool-use)。Spring AI 會處理工具執行迴圈。

::: tip
請查看[支援的模型](https://console.groq.com/docs/tool-use)。
:::

對於大多數應用程式，請搭配使用 `ChatClient` 與自動註冊的 `ToolCallingAdvisor` — 請參閱[工具呼叫](../tools.md)。如需自行驅動迴圈的低階控制，請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

## 多模態 {#_multimodal}

::: info
目前 Groq API 不支援媒體內容。
:::

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-openai` 新增至你的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增一個 `application.properties` 檔案，以啟用並配置 OpenAI 聊天模型：

```application.properties
spring.ai.openai.api-key=<GROQ_API_KEY>
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.chat.model=llama3-70b-8192
spring.ai.openai.chat.temperature=0.7
```

::: tip
請將 `api-key` 替換為你的 OpenAI 憑證。
:::

這將建立一個你可以注入到類別中的 `OpenAiChatModel` 實作。
以下是一個使用聊天模型進行文字產生的簡單 `@Controller` 類別範例。

```java
@RestController
public class ChatController {

    private final OpenAiChatModel chatModel;

    @Autowired
    public ChatController(OpenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 手動配置 {#_manual_configuration}

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java) 實作了 `ChatModel` 與 `StreamingChatModel`，並使用[低階 API](#low-level-api) 連線到 OpenAI 服務。

將 `spring-ai-openai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或新增至你的 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

接下來，建立一個 `OpenAiChatModel` 並將其用於文字產生：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .baseUrl("https://api.groq.com/openai/v1")
        .apiKey(System.getenv("GROQ_API_KEY"))
        .model("llama3-70b-8192")
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// Or with streaming responses
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions` 提供聊天請求的配置資訊。
`OpenAiChatOptions.Builder` 是一個流暢的選項建構器。