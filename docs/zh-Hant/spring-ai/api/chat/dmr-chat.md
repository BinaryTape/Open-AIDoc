# Docker Model Runner 對話

[Docker Model Runner](https://docs.docker.com/desktop/features/model-runner/) 是一款 AI 推論引擎 (AI Inference Engine)，提供來自[各家供應商](https://hub.docker.com/u/ai)的豐富模型選擇。

Spring AI 透過重複使用現有以 [OpenAI](./openai-chat.md) 為後端的 `ChatClient`，來與 Docker Model Runner 進行整合。
為此，請將基礎 URL (base URL) 設定為 `http://localhost:12434/engines/v1`，並選取所提供的其中一個 [LLM 模型](https://hub.docker.com/u/ai)。

請查看 [DockerModelRunnerWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/DockerModelRunnerWithOpenAiChatModelIT.java) 測試，
以取得如何搭配 Spring AI 使用 Docker Model Runner 的範例。

## 先決條件 {#_prerequisite}

- 下載 Docker Desktop for Mac 4.40.0。

選擇下列其中一個選項以啟用 Model Runner：

選項 1：

- 啟用 Model Runner `docker desktop enable model-runner --tcp 12434`。
- 將 base-url 設定為 `http://localhost:12434/engines/v1`

選項 2：

- 啟用 Model Runner `docker desktop enable model-runner`。
- 使用 Testcontainers 並依下列方式設定 base-url：

```java
@Container
private static final DockerModelRunnerContainer DMR = new DockerModelRunnerContainer("alpine/socat:1.7.4.3-r0");

@Bean
public OpenAiChatModel chatModel() {
	var baseUrl = DMR.getOpenAIEndpoint();
	return OpenAiChatModel.builder()
		.options(OpenAiChatOptions.builder().baseUrl(baseUrl).apiKey("test").build())
		.build();
}
```

你可以透過閱讀 [Run LLMs Locally with Docker](https://www.docker.com/blog/run-llms-locally/) 部落格文章，進一步了解 Docker Model Runner。

## 自動配置 {#_auto_configuration}

::: info
自版本 1.0.0.M7 起，Spring AI starter 模組的構件 ID (artifact ID) 已重新命名。相依性名稱現在應遵循模型、向量存放區 (vector stores) 與 MCP starter 的更新命名模式。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 OpenAI Chat Client 提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或將以下內容新增至你的 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
若要將 Spring AI BOM 新增至建置檔案中，請參閱[相依性管理](../../getting-started.md#dependency-management)章節。
:::

### 對話屬性 {#_chat_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 用作屬性前綴，可讓你設定 OpenAI 對話模型的重試機制。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重試次數。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避策略的初始休眠持續時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持續時間。 | 3 min. |
| spring.ai.retry.on-client-errors | 若為 false，則擲出 NonTransientAiException，且不針對 `4xx` 用戶端錯誤代碼嘗試重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如擲出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如擲出 TransientAiException）。 | 空 |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用作屬性前綴，可讓你連線至 OpenAI。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要連線的 URL。必須設定為 `http://localhost:12434/engines/v1` | - |
| spring.ai.openai.api-key | 任意字串 | - |

#### 配置屬性 {#_configuration_properties}

::: info
啟用與停用對話自動配置現在是透過帶有前綴 `spring.ai.model.chat` 的頂層屬性完成。

若要啟用：`spring.ai.model.chat=openai`（預設為啟用）

若要停用：`spring.ai.model.chat=none`（或任何不符合 openai 的值）

此變更允許在應用程式中配置多個模型。
:::

前綴 `spring.ai.openai.chat` 是可讓你配置 OpenAI 對話模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled (Removed and no longer valid) | 啟用 OpenAI 對話模型。（已移除且不再有效） | true |
| spring.ai.model.chat | 啟用 OpenAI 對話模型。 | openai |
| spring.ai.openai.chat.base-url | 選用，覆寫 `spring.ai.openai.base-url` 以提供對話專屬的 url。必須設定為 `http://localhost:12434/engines/v1` | - |
| spring.ai.openai.chat.api-key | 選用，覆寫 spring.ai.openai.api-key 以提供對話專屬的 api-key | - |
| spring.ai.openai.chat.model | 要使用的 [LLM 模型](https://hub.docker.com/u/ai) | - |
| spring.ai.openai.chat.temperature | 取樣溫度，控制生成補全內容的明顯創造力。較高的數值會使輸出更隨機，而較低的數值會使結果更集中且具確定性。不建議在同一個補全請求中同時修改 temperature 和 top_p，因為這兩種設定的相互影響難以預測。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | 介於 -2.0 與 2.0 之間的數值。正值會根據新 token 迄今在文字中出現的頻率對其進行懲罰，從而降低模型逐字重複同一行文字的可能性。 | 0.0f |
| spring.ai.openai.chat.max-tokens | 在對話補全中生成的最大 token 數量。輸入 token 與生成 token 的總長度受模型上下文長度限制。 | - |
| spring.ai.openai.chat.n | 針對每個輸入訊息所生成的對話補全選項數量。請注意，你將根據所有選項中生成的 token 總數計費。請將 n 保持為 1 以將成本降至最低。 | 1 |
| spring.ai.openai.chat.presence-penalty | 介於 -2.0 與 2.0 之間的數值。正值會根據新 token 迄今是否出現在文字中對其進行懲罰，從而增加模型談論新主題的可能性。 | - |
| spring.ai.openai.chat.response-format | 指定模型必須輸出之格式的物件。設定為 `{ "type": "json_object" }` 可啟用 JSON 模式，確保模型生成的訊息為有效的 JSON。 | - |
| spring.ai.openai.chat.seed | 此功能處於 Beta 階段。如果指定，系統將盡最大努力進行確定性取樣，使得具有相同 seed 和參數的重複請求應傳回相同的結果。 | - |
| spring.ai.openai.chat.stop | 最多 4 個序列，API 在遇到這些序列時將停止生成後續 token。 | - |
| spring.ai.openai.chat.top-p | 搭配溫度的替代取樣方式，稱為核取樣 (nucleus sampling)，模型會考慮具有 top_p 機率質量的 token 結果。因此 0.1 意味著僅考慮構成前 10% 機率質量的 token。通常建議修改此參數或 temperature，但不要兩者皆改。 | - |
| spring.ai.openai.chat.tools | 模型可呼叫的工具清單。目前僅支援將函式作為工具。使用此選項提供模型可為其生成 JSON 輸入的函式清單。 | - |
| spring.ai.openai.chat.tool-choice | 控制模型呼叫哪個函式（若有）。none 表示模型不會呼叫函式，而是生成訊息。auto 表示模型可以在生成訊息或呼叫函式之間進行選擇。透過 {"type": "function", "function": {"name": "my_function"}} 指定特定函式將強制模型呼叫該函式。當沒有函式存在時，預設為 none。若有函式存在，預設為 auto。 | - |
| spring.ai.openai.chat.user | 代表終端使用者的唯一識別符號，有助於 OpenAI 監控和偵測濫用行為。 | - |
| spring.ai.openai.chat.stream-usage | （僅限串流）設定為針對整個請求新增一個包含 token 使用統計資料的額外區塊 (chunk)。此區塊的 `choices` 欄位為空陣列，所有其他區塊也將包含一個 usage 欄位，但值為 null。 | false |
| spring.ai.openai.chat.tool-callbacks | 要向 ChatModel 註冊的工具回呼 (Tool Callbacks)。 | - |

::: tip
所有前綴為 `spring.ai.openai.chat` 的屬性，都可以在執行階段透過向 `Prompt` 呼叫新增特定於請求的[執行階段選項](#chat-options)來予以覆寫。
:::

## 執行階段選項 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 提供模型配置，例如要使用的模型、temperature、frequency penalty 等。

啟動時，可以使用 `OpenAiChatModel(api, options)` 建構函式或 `spring.ai.openai.chat.*` 屬性來配置預設選項。

在執行階段，你可以透過向 `Prompt` 呼叫新增特定於請求的新選項來覆寫預設選項。
例如，覆寫特定請求的預設模型和 temperature：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("ai/gemma3:4B-F16")
        .build()
    ));
```

::: tip
除了模型專屬的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，你還可以使用透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的可攜式 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體。
:::

## 工具呼叫 {#_tool_calling}

當所選模型支援時，Docker Model Runner 亦支援工具呼叫。Spring AI 負責處理工具執行迴圈。

對於大多數應用程式，請使用帶有自動註冊之 `ToolCallingAdvisor` 的 `ChatClient` — 請參閱[工具呼叫](../tools.md)。如需自行驅動迴圈的底層控制，請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-openai` 新增至你的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並配置 OpenAi 對話模型：

```application.properties
spring.ai.openai.api-key=test
spring.ai.openai.base-url=http://localhost:12434/engines/v1
spring.ai.openai.chat.model=ai/gemma3:4B-F16

# Docker Model Runner doesn't support embeddings, so we need to disable them.
spring.ai.model.embedding=none
```

以下是使用對話模型進行文字產生的簡單 `@Controller` 類別範例。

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