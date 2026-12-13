# NVIDIA Chat

[NVIDIA LLM API](https://docs.api.nvidia.com/nim/reference/llm-apis) 是一個代理 AI 推論引擎，提供來自[各個提供者](https://docs.api.nvidia.com/nim/reference/llm-apis#models)的廣泛模型。

Spring AI 透過重用現有的 [OpenAI](./openai-chat.md) 用戶端來與 NVIDIA LLM API 整合。
為此，您需要將 base-url 設定為 `https://integrate.api.nvidia.com`，選取提供的 [LLM 模型](https://docs.api.nvidia.com/nim/reference/llm-apis#model)之一，並取得其 `api-key`。

![spring ai nvidia llm api 1](/spring-ai/spring-ai-nvidia-llm-api-1.jpg)

::: info
NVIDIA LLM API 要求明確設定 `max-tokens` 參數，否則將擲出伺服器錯誤。
:::

請查看 [NvidiaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/NvidiaWithOpenAiChatModelIT.java) 測試，以取得在 Spring AI 中使用 NVIDIA LLM API 的範例。

## 先決條件 {#_prerequisite}

- 建立具有足夠額度的 [NVIDIA](https://build.nvidia.com/explore/discover) 帳戶。
- 選取要使用的 LLM 模型。例如下圖螢幕截圖中的 `meta/llama-3.1-70b-instruct`。
- 從所選模型的頁面中，您可以取得用於存取該模型的 `api-key`。

![spring ai nvidia registration](/spring-ai/spring-ai-nvidia-registration.jpg)

## 自動設定 {#_auto_configuration}

::: info
Spring AI 的自動設定與 starter 模組的構件名稱發生了重大變更。
如需詳細資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 OpenAI Chat Client 提供了 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### Chat 屬性 {#_chat_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 用作屬性前綴，可讓您為 OpenAI 對話模型設定重試機制。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 重試嘗試的最大次數。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避策略的初始休眠持續時間。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持續時間。 | 3 分鐘 |
| spring.ai.retry.on-client-errors | 若為 false，則擲出 NonTransientAiException，且不針對 `4xx` 用戶端錯誤代碼嘗試重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如擲出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如擲出 TransientAiException）。 | 空 |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用作可讓您連線至 OpenAI 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要連線的 URL。必須設定為 `https://integrate.api.nvidia.com` | - |
| spring.ai.openai.api-key | NVIDIA API Key | - |

#### 設定屬性 {#_configuration_properties}

::: info
啟用與停用對話自動設定現在是透過帶有前綴 `spring.ai.model.chat` 的頂層屬性來配置。

若要啟用：spring.ai.model.chat=openai（預設為啟用）

若要停用：spring.ai.model.chat=none（或任何不符合 openai 的值）

進行此變更是為了允許設定多個模型。
:::

前綴 `spring.ai.openai.chat` 是讓您設定 OpenAI 對話模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（已移除且不再有效） | 啟用 OpenAI 對話模型。 | true |
| spring.ai.model.chat | 啟用 OpenAI 對話模型。 | openai |
| spring.ai.openai.chat.base-url | 選用，覆寫 spring.ai.openai.base-url 以提供對話專屬的 URL。必須設定為 `https://integrate.api.nvidia.com` | - |
| spring.ai.openai.chat.api-key | 選用，覆寫 spring.ai.openai.api-key 以提供對話專屬的 api-key | - |
| spring.ai.openai.chat.model | 要使用的 [NVIDIA LLM 模型](https://docs.api.nvidia.com/nim/reference/llm-apis#models) | - |
| spring.ai.openai.chat.temperature | 使用的取樣溫度，用於控制產生補全的表觀創造力。較高的值會使輸出更具隨機性，而較低的值會使結果更集中且具確定性。不建議在同一個補全請求中同時修改 temperature 和 top_p，因為這兩個設定的交互作用難以預測。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | 介於 -2.0 與 2.0 之間的數值。正值會根據新 token 目前在文字中出現的頻率對其進行懲罰，從而降低模型逐字重複相同語句的可能性。 | 0.0f |
| spring.ai.openai.chat.max-tokens | 對話補全中要產生的最大 token 數。輸入 token 與產生 token 的總長度受限於模型的上下文長度。 | 注意：NVIDIA LLM API 要求明確設定 `max-tokens` 參數，否則將擲出伺服器錯誤。 |
| spring.ai.openai.chat.n | 針對每個輸入訊息產生的對話補全選項數量。請注意，您將依據所有選項所產生的 token 總數計費。請將 n 保持為 1 以將成本降至最低。 | 1 |
| spring.ai.openai.chat.presence-penalty | 介於 -2.0 與 2.0 之間的數值。正值會根據新 token 是否已出現在文字中對其進行懲罰，從而增加模型談論新主題的可能性。 | - |
| spring.ai.openai.chat.response-format | 指定模型必須輸出之格式的物件。設定為 `{ "type": "json_object" }` 可啟用 JSON 模式，這能保證模型產生的訊息為有效的 JSON。 | - |
| spring.ai.openai.chat.seed | 此功能處於 Beta 階段。如果指定，我們的系統將盡最大努力進行確定性取樣，使得具有相同種子和參數的重複請求應傳回相同的結果。 | - |
| spring.ai.openai.chat.stop | 最多 4 個序列，API 將在遇到這些序列時停止產生後續 token。 | - |
| spring.ai.openai.chat.top-p | 溫度取樣的替代方案，稱為核取樣（nucleus sampling），其中模型會考慮包含 top_p 機率質量的 token 結果。因此 0.1 意味著僅考慮構成前 10% 機率質量的 token。我們通常建議修改此項或 temperature，但不要兩者皆改。 | - |
| spring.ai.openai.chat.tools | 模型可呼叫的工具清單。目前僅支援函式作為工具。使用此選項可提供模型可為其產生 JSON 輸入的函式清單。 | - |
| spring.ai.openai.chat.tool-choice | 控制模型呼叫哪個函式（如果有）。none 表示模型不會呼叫函式，而是產生訊息。auto 表示模型可以在產生訊息或呼叫函式之間進行選擇。透過 {"type: "function", "function": {"name": "my_function"}} 指定特定函式會強制模型呼叫該函式。當沒有函式存在時，none 為預設值。如果存在函式，auto 為預設值。 | - |
| spring.ai.openai.chat.user | 代表終端使用者的唯一識別碼，可協助 OpenAI 監控和偵測濫用行為。 | - |
| spring.ai.openai.chat.stream-usage | （僅限串流）設定以額外新增一個包含整個請求 token 使用量統計資料的區塊（chunk）。此區塊的 `choices` 欄位為空陣列，所有其他區塊也將包含一個 usage 欄位，但值為 null。 | false |
| spring.ai.openai.chat.tool-callbacks | 要向 ChatModel 註冊的工具回呼。 | - |

::: tip
所有以前綴 `spring.ai.openai.chat` 開頭的屬性，都可以在執行階段透過向 `Prompt` 呼叫新增特定於請求的[執行階段選項](#chat-options)來覆寫。
:::

## 執行階段選項 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 提供了模型設定，例如要使用的模型、temperature、頻率懲罰等。

在啟動時，可以使用 `OpenAiChatModel(api, options)` 建構函式或 `spring.ai.openai.chat.*` 屬性來設定預設選項。

在執行階段，您可以透過向 `Prompt` 呼叫新增特定於請求的新選項來覆寫預設選項。
例如覆寫特定請求的預設模型與 temperature：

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
除了特定於模型的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，您還可以使用可攜式的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體，該執行個體是透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的。
:::

## 工具呼叫 (Tool Calling) {#_tool_calling}

當所選模型支援時，NVIDIA LLM API 支援工具呼叫。Spring AI 會處理工具執行迴圈。

對於大多數應用程式，請使用帶有自動註冊之 `ToolCallingAdvisor` 的 `ChatClient` — 請參閱[工具呼叫](../tools.md)。若需要自行驅動迴圈的低階控制，請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

## 範例 Controller {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-openai` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並設定 OpenAi 對話模型：

```application.properties
spring.ai.openai.api-key=${NVIDIA_API_KEY}
spring.ai.openai.base-url=https://integrate.api.nvidia.com
spring.ai.openai.chat.model=meta/llama-3.1-70b-instruct

# The NVIDIA LLM API doesn't support embeddings, so we need to disable it.
spring.ai.model.embedding=none

# The NVIDIA LLM API requires this parameter to be set explicitly or server internal error will be thrown.
spring.ai.openai.chat.max-tokens=2048
```

::: tip
將 `api-key` 替換為您的 NVIDIA 憑據。
:::

::: info
NVIDIA LLM API 要求明確設定 `max-token` 參數，否則將擲出伺服器錯誤。
:::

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