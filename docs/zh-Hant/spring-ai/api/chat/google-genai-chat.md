# Google GenAI Chat

[Google GenAI API](https://ai.google.dev/gemini-api/docs) 允許開發人員透過 Gemini Developer API 或 Vertex AI，使用 Google 的 Gemini 模型建置生成式 AI 應用程式。
Google GenAI API 支援多模態提示詞作為輸入，並輸出文字或程式碼。
多模態模型能夠處理來自多種模態的資訊，包括影像、影片和文字。例如，您可以向模型傳送一張餅乾盤的照片，並要求它為您提供這些餅乾的食譜。

Gemini 是由 Google DeepMind 開發的生成式 AI 模型家族，專為多模態使用案例而設計。Gemini API 讓您能夠存取[各種模型](https://ai.google.dev/gemini-api/docs/models)，例如 Gemini Flash-Lite、Gemini Flash 或 Gemini Pro。

此實作提供兩種驗證模式：

- ***Gemini Developer API***：使用 API 金鑰進行快速原型設計與開發
- ***Vertex AI***：使用 Google Cloud 憑據進行具備企業級特性的生產部署

[Gemini API 參考指南](https://ai.google.dev/api)

## 先決條件 {#_prerequisites}

選擇以下其中一種驗證方式：

### 選項 1：Gemini Developer API（API 金鑰） {#_option_1_gemini_developer_api_api_key}

- 從 [Google AI Studio](https://aistudio.google.com/app/apikey) 取得 API 金鑰
- 將 API 金鑰設定為環境變數或設定在應用程式屬性中

### 選項 2：Vertex AI（Google Cloud） {#_option_2_vertex_ai_google_cloud}

- 安裝適合您作業系統的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 執行以下指令進行驗證。
  請將 `PROJECT_ID` 替換為您的 Google Cloud 專案 ID，並將 `ACCOUNT` 替換為您的 Google Cloud 使用者名稱。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置以及 starter 模組的構件名稱發生了重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Google GenAI Chat Client 提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai'
}
```

:::

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 聊天屬性 {#_chat_properties}

::: info
啟用與停用聊天自動配置現在透過前綴為 `spring.ai.model.chat` 的頂層屬性進行設定。

若要啟用：`spring.ai.model.chat=google-genai`（預設已啟用）

若要停用：`spring.ai.model.chat=none`（或任何不符合 google-genai 的值）

進行此變更是為了允許配置多個模型。
:::

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.google.genai` 用作連線至 Google GenAI 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.chat | 啟用 Chat Model 用戶端 | google-genai |
| spring.ai.google.genai.api-key | Gemini Developer API 的 API 金鑰。提供時，用戶端將使用 Gemini Developer API 而非 Vertex AI。 | - |
| spring.ai.google.genai.project-id | Google Cloud Platform 專案 ID（Vertex AI 模式必填） | - |
| spring.ai.google.genai.location | Google Cloud 區域（Vertex AI 模式必填） | - |
| spring.ai.google.genai.credentials-uri | Google Cloud 憑據的 URI。提供時將用於建立 `GoogleCredentials` 執行個體以進行驗證。 | - |

#### 聊天模型屬性 {#_chat_model_properties}

前綴 `spring.ai.google.genai.chat` 是讓您配置 Google GenAI Chat 的聊天模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.google.genai.chat.model | 要使用的受支援 [Google GenAI Chat 模型](https://ai.google.dev/gemini-api/docs/models)，包含 `gemini-2.5-flash`、`gemini-2.5-flash-lite`、`gemini-2.5-pro`、`gemini-3.1-pro-preview`、`gemini-3.1-flash-lite` 和 `gemini-3.5-flash`。 | gemini-2.5-flash |
| spring.ai.google.genai.chat.response-mime-type | 產生的候選文字的輸出回應 MIME 類型。 | `text/plain`：（預設）文字輸出或 `application/json`：JSON 回應。 |
| spring.ai.google.genai.chat.google-search-retrieval | 使用 Google 搜尋 Grounding 功能 | `true` 或 `false`，預設為 `false`。 |
| spring.ai.google.genai.chat.include-server-side-tool-invocations | 當設為 true 時，API 回應會在回應元資料中包含伺服器端工具呼叫與回應（例如 Google 搜尋調用），允許觀察伺服器的工具使用情況。僅支援 Gemini Developer API (MLDev)，不支援 Vertex AI。請參閱[伺服器端工具調用](#server-side-tool-invocations)。 | `false` |
| spring.ai.google.genai.chat.temperature | 控制輸出的隨機性。取值範圍為 [0.0, 1.0]（包含兩端）。越接近 1.0 的值會產生更多樣化的回應，而越接近 0.0 的值通常會使生成模型的輸出較不易產生意外結果。 | - |
| spring.ai.google.genai.chat.top-k | 取樣時考慮的最大 Token 數量。生成模型採用 Top-k 與 nucleus 取樣結合的方式。Top-k 取樣會考慮最可能出現的 topK 個 Token 集合。 | - |
| spring.ai.google.genai.chat.top-p | 取樣時考慮的最大累積 Token 機率。生成模型採用 Top-k 與 nucleus 取樣結合的方式。Nucleus 取樣會考慮機率總和至少達到 topP 的最小 Token 集合。 | - |
| spring.ai.google.genai.chat.candidate-count | 要傳回的生成回應訊息數量。此值必須介於 [1, 8] 之間（包含兩端）。預設為 1。 | 1 |
| spring.ai.google.genai.chat.max-output-tokens | 要產生的最大 Token 數量。 | - |
| spring.ai.google.genai.chat.frequency-penalty | 用於減少重複的頻率懲罰（Frequency penalties）。 | - |
| spring.ai.google.genai.chat.presence-penalty | 用於減少重複的現身懲罰（Presence penalties）。 | - |
| spring.ai.google.genai.chat.thinking-budget | 思考過程的思考預算（Thinking budget）。請參閱[思考配置](#thinking-config)。 | - |
| spring.ai.google.genai.chat.thinking-level | 模型應產生的思考 Token 層級。有效值：`LOW`、`HIGH`、`THINKING_LEVEL_UNSPECIFIED`。請參閱[思考配置](#thinking-config)。 | - |
| spring.ai.google.genai.chat.include-thoughts | 為函式呼叫啟用思考簽章（thought signatures）。Gemini 3 Pro ***必填***此選項，以避免在工具呼叫循環中出現驗證錯誤。請參閱[思考簽章](#thought-signatures)。 | false |
| spring.ai.google.genai.chat.tool-callbacks | 向 ChatModel 註冊的工具回呼（Tool Callbacks）。 | - |
| spring.ai.google.genai.chat.safety-settings | 控制安全篩選器的安全設定清單，定義於 [Google GenAI Safety Settings](https://ai.google.dev/gemini-api/docs/safety-settings)。每個安全設定可包含方法、閾值與類別。 | - |
| spring.ai.google.genai.chat.cached-content-name | 此請求要使用的快取內容名稱。當與 `use-cached-content=true` 一起設定時，快取的內容將用作上下文。請參閱[快取內容](#cached-content)。 | - |
| spring.ai.google.genai.chat.use-cached-content | 若有可用快取內容，是否使用它。當為 true 且設定了 `cached-content-name` 時，系統將使用該快取內容。 | false |
| spring.ai.google.genai.chat.auto-cache-threshold | 自動快取超過此 Token 閾值的提示詞。設定後，大於此值的提示詞將被自動快取以供重複使用。設為 null 可停用自動快取。 | - |
| spring.ai.google.genai.chat.auto-cache-ttl | 自動快取內容的存活時間（Duration），採 ISO-8601 格式（例如 `PT1H` 代表 1 小時）。在啟用自動快取時使用。 | PT1H |
| spring.ai.google.genai.chat.enable-cached-content | 啟用用於管理快取內容的 `GoogleGenAiCachedContentService` Bean。 | true |
| spring.ai.google.genai.chat.service-tier | 請求使用的服務層級。有效值：`STANDARD`、`PRIORITY`、`FLEX`。 | - |
| spring.ai.google.genai.chat.tool-choice.mode | 控制在提供工具時模型如何選擇函式。有效值：`AUTO`（模型決定）、`ANY`（一律呼叫函式）、`VALIDATED`（函式呼叫或自然語言）、`NONE`（不呼叫函式）。請參閱[工具選擇](#tool-choice)。 | - |
| spring.ai.google.genai.chat.tool-choice.allowed-function-names | 模型可呼叫的函式名稱逗號分隔清單。僅在 `tool-choice.mode` 為 `ANY` 或 `VALIDATED` 時套用；其他模式下會被忽略。 | - |

::: tip
所有以 `spring.ai.google.genai.chat` 為前綴的屬性，都可以在執行階段透過向 `Prompt` 呼叫新增特定請求的[執行階段選項](#chat-options)來予以覆寫。
:::

## 執行階段選項 {#chat-options}

[GoogleGenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/main/java/org/springframework/ai/google/genai/GoogleGenAiChatOptions.java) 提供模型配置，例如 temperature、topK 等。

在啟動時，可以使用 `GoogleGenAiChatModel(client, options)` 建構函式或 `spring.ai.google.genai.chat.*` 屬性來配置預設選項。

在執行階段，您可以透過向 `Prompt` 呼叫新增特定於請求的新選項來覆寫預設選項。
例如，覆寫特定請求的預設 temperature：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        GoogleGenAiChatOptions.builder()
            .temperature(0.4)
        .build()
    ));
```

::: tip
除了特定於模型的 `GoogleGenAiChatOptions` 之外，您還可以使用可攜式的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體，該執行個體可透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立。
:::

## 工具呼叫 {#_tool_calling}

`GoogleGenAiChatModel` 支援工具呼叫（Tool Calling）。模型可以請求執行工具，但本身不執行工具 — Spring AI 會處理執行過程。

對於大多數應用程式，請使用帶有自動註冊之 `ToolCallingAdvisor` 的 `ChatClient` — 請參閱[工具呼叫](../tools.md)。若需要由您自行驅動迴圈的低階控制，請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

有關 Google 內建工具（搜尋、地圖、URL 上下文）以及如何將它們與用戶端函式呼叫結合使用，請參閱下方的[伺服器端工具調用](#server-side-tool-invocations)。

### 工具選擇 {#tool-choice}

`GoogleGenAiChatOptions.ToolChoice` 配置在提供工具時模型如何選擇函式。
它對應到 Google GenAI 的 [FunctionCallingConfig](https://ai.google.dev/api/generate-content#v1beta.FunctionCallingConfig)。

| 模式 | 行為 |
| --- | --- |
| `AUTO` | 模型自行決定是呼叫函式還是傳回自然語言回應（預設行為）。 |
| `ANY` | 模型一律預測函式呼叫。當設定了 `allowedFunctionNames` 時，呼叫將僅限於這些函式。 |
| `VALIDATED` | 模型可以呼叫函式或傳回自然語言回應。當設定了 `allowedFunctionNames` 時，呼叫將僅限於這些函式。 |
| `NONE` | 模型不呼叫任何函式並傳回自然語言回應。 |

::: info
`allowedFunctionNames` 僅在模式為 `ANY` 或 `VALIDATED` 時生效，在 `AUTO` 與 `NONE` 模式下會被自動忽略。
:::

#### 程式化配置 {#_programmatic_configuration}

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What is the weather in Paris?",
        GoogleGenAiChatOptions.builder()
            .toolChoice(new GoogleGenAiChatOptions.ToolChoice(
                GoogleGenAiChatOptions.ToolChoice.Mode.ANY,
                List.of("get_weather")))
            .build()
    ));
```

若要套用模式而不限制為特定函式：

```java
GoogleGenAiChatOptions.builder()
    .toolChoice(new GoogleGenAiChatOptions.ToolChoice(
        GoogleGenAiChatOptions.ToolChoice.Mode.NONE, null))
    .build();
```

#### 基於屬性的配置 {#_property_based_configuration}

```application.properties
# 強制模型一律呼叫函式
spring.ai.google.genai.chat.tool-choice.mode=ANY

# 選擇性限制為特定函式（僅在模式為 ANY 或 VALIDATED 時生效）
spring.ai.google.genai.chat.tool-choice.allowed-function-names=get_weather,get_forecast
```

或使用 YAML：

```yaml
spring:
  ai:
    google:
      genai:
        chat:
          tool-choice:
            mode: ANY
            allowed-function-names:
              - get_weather
              - get_forecast
```

## 伺服器端工具調用 {#server-side-tool-invocations}

當透過 `googleSearchRetrieval(true)` 啟用 Google 搜尋或其他伺服器端工具時，模型會在伺服器上執行這些工具。預設情況下，這些調用對用戶端是不可見的 — 您只能看到最終的文字回應。設定 `includeServerSideToolInvocations(true)` 可使 API 在回應內容中包含伺服器的工具呼叫與回應，讓您能夠觀察模型搜尋了什麼內容以及收到了哪些結果。

::: warning
此功能僅在 ***Gemini Developer API***（MLDev / API 金鑰驗證）中受支援。在 Vertex AI 上***不受支援***。
:::

### 配置 {#_configuration}

透過應用程式屬性啟用：

```application.properties
spring.ai.google.genai.chat.google-search-retrieval=true
spring.ai.google.genai.chat.include-server-side-tool-invocations=true
```

或在執行階段透過程式碼配置：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What are the latest developments in quantum computing?",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.0-flash")
            .googleSearchRetrieval(true)
            .includeServerSideToolInvocations(true)
            .build()
    ));
```

### 存取伺服器端工具調用元資料 {#_accessing_server_side_tool_invocation_metadata}

啟用後，伺服器端工具調用可在回應訊息元資料中的 `serverSideToolInvocations` 鍵下取得：

```java
ChatResponse response = chatModel.call(prompt);

Map<String, Object> metadata = response.getResult().getOutput().getMetadata();

@SuppressWarnings("unchecked")
List<Map<String, Object>> invocations =
    (List<Map<String, Object>>) metadata.get("serverSideToolInvocations");

if (invocations != null) {
    for (Map<String, Object> invocation : invocations) {
        String type = (String) invocation.get("type");       // "toolCall" 或 "toolResponse"
        String id = (String) invocation.get("id");            // 唯一調用 ID
        String toolType = (String) invocation.get("toolType"); // 例如 "GOOGLE_SEARCH_WEB"

        if ("toolCall".equals(type)) {
            Map<String, Object> args = (Map<String, Object>) invocation.get("args");
            // 檢查模型搜尋的內容
        } else if ("toolResponse".equals(type)) {
            Map<String, Object> responseData = (Map<String, Object>) invocation.get("response");
            // 檢查模型收到的搜尋結果
        }
    }
}
```

清單中的每個項目包含：

| 欄位 | 說明 |
| --- | --- |
| `type` | `"toolCall"`（模型的調用請求）或 `"toolResponse"`（伺服器的結果） |
| `id` | 將 `toolCall` 與其對應的 `toolResponse` 關聯起來的唯一識別碼 |
| `toolType` | 伺服器端工具的類型（例如 `GOOGLE_SEARCH_WEB`、`GOOGLE_SEARCH_IMAGE`、`URL_CONTEXT`、`GOOGLE_MAPS`） |
| `args` | （僅限 toolCall）傳遞給工具的引數 |
| `response` | （僅限 toolResponse）工具傳回的結果 |

### 與用戶端工具呼叫結合 {#_combined_with_client_side_tool_calling}

伺服器端工具調用可與用戶端工具呼叫並行運作。您可以在同一個請求中同時啟用 Google 搜尋（伺服器端）和自訂工具（用戶端）：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What's the weather in San Francisco? Also search for the latest news about the city.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.0-flash")
            .googleSearchRetrieval(true)
            .includeServerSideToolInvocations(true)
            .toolCallbacks(List.of(
                FunctionToolCallback.builder("get_current_weather", new WeatherService())
                    .description("Get the current weather in a given location")
                    .inputType(WeatherRequest.class)
                    .build()))
            .build()
    ));

// 回應包含：
// - 來自用戶端函式呼叫的天氣資料（本機執行）
// - 在元資料中可見的 Google 搜尋調用（伺服器端執行）
```

::: info
伺服器端工具調用僅供觀察 — 用戶端不會執行它們。它們在元資料中與用戶端函式呼叫分開呈現，以避免干擾工具執行迴圈。
:::

伺服器端工具呼叫和回應部分也會按順序保留在訊息部件中，作為提供者為 `google` 且種類為 `toolCall` 或 `toolResponse` 的 `UnknownPart`，將 Gemini 部件儲存為原始 JSON。
它們絕不是工具呼叫，因此 `ToolCallingAdvisor` 不會嘗試執行它們。
當助理訊息被傳回給 Gemini 時（例如在工具呼叫迴圈的下一輪中），它們會連同其思考簽章逐字重播。

## 思考配置 {#thinking-config}

Gemini 模型支援「思考（Thinking）」功能，允許模型在產生回應之前進行更深入的推理。這透過 `ThinkingConfig` 控制，其中包含三個相關選項：`thinkingBudget`、`thinkingLevel` 和 `includeThoughts`。

### 思考層級 {#_thinking_level}

`thinkingLevel` 選項控制模型產生的推理 Token 深度。這適用於支援思考的模型（例如 Gemini 3 Pro Preview）。

| 值 | 說明 |
| --- | --- |
| `THINKING_LEVEL_UNSPECIFIED` | 模型使用其預設行為。 |
| `MINIMAL` | 符合多數查詢的「不思考」設定。將延遲降至最低。 |
| `LOW` | 低度思考。產生極少的推理 Token。 |
| `MEDIUM` | 適合大多數任務的平衡思考。 |
| `HIGH` | 廣泛思考。用於需要深度分析和逐步推理的複雜問題。 |

#### 透過屬性配置 {#_configuration_via_properties}

```application.properties
spring.ai.google.genai.chat.model=gemini-3.1-pro-preview
spring.ai.google.genai.chat.thinking-level=HIGH
```

#### 程式化配置 {#_programmatic_configuration_2}

```java
import org.springframework.ai.google.genai.common.GoogleGenAiThinkingLevel;

ChatResponse response = chatModel.call(
    new Prompt(
        "Explain the theory of relativity in simple terms.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .thinkingLevel(GoogleGenAiThinkingLevel.HIGH)
            .build()
    ));
```

### 思考預算 {#_thinking_budget}

`thinkingBudget` 選項設定思考過程的 Token 預算：

- ***正數值***：思考的最大 Token 數量（例如 `8192`）
- ***零（`0`）***：完全停用思考
- ***未設定***：模型根據查詢複雜度自動決定

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.5-pro")
            .thinkingBudget(8192)
            .build()
    ));
```

### 選項相容性 {#_option_compatibility}

::: warning
***`thinkingLevel` 與 `thinkingBudget` 互斥。*** 您不能在同一個請求中同時使用兩者 — 否則會導致 API 錯誤。

- 針對 ***Gemini 3.x*** 模型使用 `thinkingLevel`。Gemini 3 Pro 僅支援 `LOW` 與 `HIGH`；Gemini 3 Flash 模型支援所有層級（`MINIMAL`、`LOW`、`MEDIUM`、`HIGH`）。
- 針對 ***Gemini 2.5*** 系列模型使用 `thinkingBudget`（Token 數量）。
:::

您可以將 `includeThoughts` 與 `thinkingLevel` 或 `thinkingBudget` 結合使用（但不能同時結合兩者）：

```java
// 針對 Gemini 3.x（例如 Pro）：使用 thinkingLevel + includeThoughts
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this complex scenario.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .thinkingLevel(GoogleGenAiThinkingLevel.HIGH)
            .includeThoughts(true)
            .build()
    ));

// 針對 Gemini 2.5：使用 thinkingBudget + includeThoughts
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this complex scenario.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.5-pro")
            .thinkingBudget(8192)
            .includeThoughts(true)
            .build()
    ));
```

### 模型支援情況 {#_model_support}

思考配置選項因模型而異：

| 模型 | 模型 ID | thinkingLevel | thinkingBudget | 備註 |
| --- | --- | --- | --- | --- |
| Gemini 3 Pro Preview | `gemini-3.1-pro-preview` | ✅ 僅限 `LOW` 和 `HIGH` | ⚠️ 僅供回溯相容 | 使用 `thinkingLevel`。無法停用思考。需要 ***global*** 端點。 |
| Gemini 3.5 Flash | `gemini-3.5-flash` | ✅ 所有層級 | ❌ 不支援 | 使用 `thinkingLevel`，支援包含 `MINIMAL` 與 `MEDIUM` 在內的任何層級。 |
| Gemini 3.1 Flash-Lite | `gemini-3.1-flash-lite` | ✅ 所有層級 | ❌ 不支援 | 使用 `thinkingLevel`，支援包含 `MINIMAL` 與 `MEDIUM` 在內的任何層級。 |
| Gemini 2.5 Pro | `gemini-2.5-pro` | ❌ 不支援 | ✅ 支援 | 使用 `thinkingBudget`。設為 0 表示停用，-1 表示動態決定。 |
| Gemini 2.5 Flash | `gemini-2.5-flash` | ❌ 不支援 | ✅ 支援 | 使用 `thinkingBudget`。設為 0 表示停用，-1 表示動態決定。 |
| Gemini 2.5 Flash-Lite | `gemini-2.5-flash-lite` | ❌ 不支援 | ✅ 支援 | 思考預設停用。設定 `thinkingBudget` 可啟用。 |
| Gemini 2.0 Flash | `gemini-2.0-flash-001` | ❌ 不支援 | ❌ 不支援 | 不支援思考功能。 |

::: warning
- 在不支援的模型（例如 Gemini 2.5 或更早版本）上使用 `thinkingLevel` 將導致 API 錯誤。
- 在 Gemini 3 Pro 模型上使用 `MINIMAL` 或 `MEDIUM` 將導致 `IllegalArgumentException`。
- Gemini 3 Pro Preview 僅在 ***global*** 端點上可用。請設定 `spring.ai.google.genai.location=global` 或 `GOOGLE_CLOUD_LOCATION=global`。
- 請查閱 [Google GenAI 思考文件](https://ai.google.dev/gemini-api/docs/thinking)以取得最新模型功能資訊。
:::

::: info
啟用思考功能會增加 Token 使用量和 API 成本。請根據查詢的複雜度適當使用。
:::

## 思考簽章 {#thought-signatures}

Gemini 3 Pro 引入了思考簽章（Thought Signatures），這是不透明的位元組陣列，可在函式呼叫期間保留模型的推理上下文。啟用 `includeThoughts` 時，模型會傳回思考簽章，這些簽章必須在工具呼叫迴圈期間的***同一輪次（same turn）***中傳回。

### 何時需要思考簽章 {#_when_thought_signatures_matter}

***重要提示***：思考簽章驗證僅適用於***當前輪次*** — 特別是在模型發起函式呼叫（無論是平行呼叫還是循序呼叫）時的工具呼叫迴圈期間。API ***不會***驗證對話歷程記錄中先前輪次的思考簽章。

根據 [Google 官方文件](https://ai.google.dev/gemini-api/docs/thought-signatures)：

- 僅對當前輪次內的函式呼叫強制執行驗證
- 先前輪次的簽章不需要保留
- 當前輪次的函式呼叫若缺少簽章，Gemini 3 Pro 將傳回 HTTP 400 錯誤
- 對於平行函式呼叫，僅第一個 `functionCall` 部件帶有簽章

對於 Gemini 2.5 Pro 及更早期的模型，思考簽章是選用的，API 的處理也較為寬鬆。

### 配置 {#_configuration_2}

使用配置屬性啟用思考簽章：

```application.properties
spring.ai.google.genai.chat.model=gemini-3.1-pro-preview
spring.ai.google.genai.chat.include-thoughts=true
```

或在執行階段透過程式碼配置：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Your question here",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .includeThoughts(true)
            .toolCallbacks(callbacks)
            .build()
    ));
```

### 透過 ChatClient 自動處理（推薦） {#_automatic_handling_via_chatclient_recommended}

當使用帶有 `ToolCallingAdvisor` 的 `ChatClient` 時（推薦做法），Spring AI 會自動處理思考簽章：

1. 從模型回應中***擷取***思考簽章
2. 在傳回函式回應時，將它們***附加***到正確的 `functionCall` 部件上
3. 在單一輪次中的函式呼叫（平行與循序皆適用）期間正確***傳遞***它們

```java
@Bean
ToolCallback weatherFunction() {
    return FunctionToolCallback.builder("weatherFunction", new WeatherService())
        .description("Get the weather in a location")
        .inputType(WeatherRequest.class)
        .build();
}

// 為 Gemini 3 Pro 啟用包含函式呼叫的 includeThoughts
String response = ChatClient.create(this.chatModel)
        .prompt("What's the weather like in Boston?")
        .options(GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .includeThoughts(true)
            .build())
        .tools(weatherFunction)
        .call()
        .content();
```

### 使用者控制帶有思考簽章的工具執行 {#_user_controlled_tool_execution_with_thought_signatures}

使用手動工具執行迴圈時，您必須透過在對話歷程記錄中保留原始 `AssistantMessage` 來維持思考簽章。
每個思考簽章都作為攜帶它的訊息部件的 `OpaquePayload` 傳遞（請參閱[訊息部件](#message-parts)），Spring AI 在轉換訊息時會將其精確還原到該 Gemini 部件上。

***手動工具執行處理思考簽章的要求：***

1. 如果需要檢查簽章，請從部件中讀取它們：

   ```java
   AssistantMessage assistantMessage = response.getResult().getOutput();
   for (MessagePart part : assistantMessage.getParts()) {
       OpaquePayload payload = part.payload();
       if (payload != null && GoogleGenAiChatModel.GOOGLE_PROVIDER.equals(payload.provider())) {
           // kind 為 GoogleGenAiChatModel.PAYLOAD_THOUGHT_SIGNATURE，
           // data 為經過 Base64 編碼的簽章
       }
   }
   ```

2. 傳回函式回應時，請在訊息歷程記錄中包含原始 `AssistantMessage` 且保持其部件完整。
   Spring AI 將自動把思考簽章附加到正確的部件上。
3. 對於 Gemini 3 Pro，若未能在當前輪次中保留思考簽章，將導致 API 傳回 HTTP 400 錯誤。

::: info
對於保留訊息元資料但不保留訊息部件的聊天記憶體，訊息元資料仍會以位元組陣列清單 `thoughtSignatures` 的形式攜帶回應的所有簽章。
當助理訊息的任何部件都不帶有 Google 負載時，該清單中的簽章將按順序附加到其函式呼叫中，早期版本寫入的訊息就是透過這種方式保持重播的。
:::

::: warning
僅當前輪次的函式呼叫需要思考簽章。當開始新的對話輪次時（在完成一輪函式呼叫後），您不需要保留上一輪次的簽章。
:::

::: info
啟用 `includeThoughts` 會增加 Token 使用量，因為思考過程會包含在回應中。這會影響 API 成本，但能提供更佳的推理透明度。
:::

## 訊息部件 {#message-parts}

回應候選是一個單一的 `Generation`，其 `AssistantMessage` 會依序包含 Gemini 部件，作為[訊息部件](../chatmodel.md#message-parts)：

| Gemini 部件 | 訊息部件 |
| --- | --- |
| 思考文字（`thought: true`） | `ReasoningPart` |
| 文字 | `TextPart` |
| `functionCall` | `ToolCallPart`，以函式呼叫 id 作為 `ToolCall` id |
| `inlineData` | `MediaPart` |
| 其他任何內容：伺服器端 `toolCall` 與 `toolResponse`、`executableCode`、`codeExecutionResult`、`fileData` | 提供者為 `google` 的 `UnknownPart`，將 Gemini 部件儲存為原始 JSON |

思考簽章是攜帶它的部件的 `OpaquePayload`。
`getText()` 僅傳回答案文字，而思考摘要可透過 `getReasoning()` 取得：

```java
AssistantMessage message = chatModel.call(prompt).getResult().getOutput();

String answer = message.getText();
List<String> thoughts = message.getReasoning().stream().map(ReasoningPart::text).toList();
```

當訊息被傳回給 Gemini 時，每個部件都會按接收時的狀態重播：思考作為思考部件、每個簽章附加在其專屬部件上、未知部件逐字保留。
由其他提供者產生的推理與未知部件將被略過。

串流傳輸時，每個區塊都攜帶回應 id，並且其部件標有合成的內容區塊索引，以便 `MessageAggregator` 連接連續的文字或思考增量，並保留 Gemini 在部件的最後一個增量上傳送的簽章。

## 多模態 {#_multimodal}

多模態（Multimodality）是指模型同時理解並處理來自多種（輸入）來源資訊的能力，包括 `text`、`pdf`、`images`、`audio` 和其他資料格式。

### 影像、音訊、影片 {#_image_audio_video}

Google 的 Gemini AI 模型透過理解並整合文字、程式碼、音訊、影像和影片來支援此功能。
如需更多詳細資料，請參閱部落格文章 [Introducing Gemini](https://blog.google/technology/ai/google-gemini-ai/#introducing-gemini)。

Spring AI 的 `Message` 介面透過引入 Media 型別來支援多模態 AI 模型。
該型別包含有關訊息中媒體附件的資料和資訊，使用 Spring 的 `org.springframework.util.MimeType` 和用於原始媒體資料的 `java.lang.Object`。

以下是擷取自 [GoogleGenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/test/java/org/springframework/ai/google/genai/GoogleGenAiChatModelIT.java) 的簡單程式碼範例，示範了將使用者文字與影像結合使用。

```java
byte[] data = new ClassPathResource("/vertex-test.png").getContentAsByteArray();

var userMessage = UserMessage.builder()
			.text("Explain what do you see o this picture?")
			.media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, data)))
			.build();

ChatResponse response = chatModel.call(new Prompt(List.of(this.userMessage)));
```

`UserMessage` 的各部件會按其順序傳送給 Gemini，因此當訊息由部件建置時，文字和媒體可以交錯排列，例如 `UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this.")).build()`。
使用 `text(…)` 和 `media(…)` 建置的訊息則保持先文字後媒體的順序。

### PDF {#_pdf}

Google GenAI 提供對 PDF 輸入類型的支援。
使用 `application/pdf` 媒體類型將 PDF 檔案附加到訊息中：

```java
var pdfData = new ClassPathResource("/spring-ai-reference-overview.pdf");

var userMessage = UserMessage.builder()
			.text("You are a very professional document summarization specialist. Please summarize the given document.")
			.media(List.of(new Media(new MimeType("application", "pdf"), pdfData)))
			.build();

var response = this.chatModel.call(new Prompt(List.of(userMessage)));
```

## 快取內容 {#cached-content}

Google GenAI 的[上下文快取（Context Caching）](https://ai.google.dev/gemini-api/docs/caching)可讓您快取大量內容（例如長文件、程式碼庫或媒體），並在多個請求中重複使用。這能顯著降低 API 成本，並提升針對相同內容重複查詢的回應延遲。

### 優勢 {#_benefits}

- ***降低成本***：快取 Token 的計費費率遠低於一般輸入 Token（通常便宜 75-90%）
- ***提升效能***：重複使用快取內容可減少大型上下文的處理時間
- ***一致性***：相同的快取上下文可確保跨多個請求的一致回應

### 快取需求 {#_cache_requirements}

- 最小快取大小：32,768 個 Token（約 25,000 字）
- 最大快取時間：預設 1 小時（可透過 TTL 配置）
- 快取內容必須包含系統指示（system instructions）或對話歷程記錄

### 使用快取內容服務 {#_using_cached_content_service}

Spring AI 提供 `GoogleGenAiCachedContentService` 用於程式化快取管理。使用 Spring Boot 自動配置時，該服務會自動配置。

#### 建立快取內容 {#_creating_cached_content}

```java
@Autowired
private GoogleGenAiCachedContentService cachedContentService;

// 使用大型文件建立快取內容
String largeDocument = "... your large context here (>32k tokens) ...";

CachedContentRequest request = CachedContentRequest.builder()
    .model("gemini-2.5-flash")
    .contents(List.of(
        Content.builder()
            .role("user")
            .parts(List.of(Part.fromText(largeDocument)))
            .build()
    ))
    .displayName("My Large Document Cache")
    .ttl(Duration.ofHours(1))
    .build();

GoogleGenAiCachedContent cachedContent = cachedContentService.create(request);
String cacheName = cachedContent.getName(); // 儲存此名稱以供重複使用
```

#### 在聊天請求中使用快取內容 {#_using_cached_content_in_chat_requests}

建立快取內容後，請在聊天請求中參照它：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Summarize the key points from the document",
        GoogleGenAiChatOptions.builder()
            .useCachedContent(true)
            .cachedContentName(cacheName) // 使用快取內容名稱
            .build()
    ));
```

或透過配置屬性：

```application.properties
spring.ai.google.genai.chat.use-cached-content=true
spring.ai.google.genai.chat.cached-content-name=cachedContent/your-cache-name
```

#### 管理快取內容 {#_managing_cached_content}

`GoogleGenAiCachedContentService` 提供完整的快取管理功能：

```java
// 擷取快取內容
GoogleGenAiCachedContent content = cachedContentService.get(cacheName);

// 更新快取 TTL
CachedContentUpdateRequest updateRequest = CachedContentUpdateRequest.builder()
    .ttl(Duration.ofHours(2))
    .build();
GoogleGenAiCachedContent updated = cachedContentService.update(cacheName, updateRequest);

// 列出所有快取內容
List<GoogleGenAiCachedContent> allCaches = cachedContentService.listAll();

// 刪除快取內容
boolean deleted = cachedContentService.delete(cacheName);

// 延長快取 TTL
GoogleGenAiCachedContent extended = cachedContentService.extendTtl(cacheName, Duration.ofMinutes(30));

// 清理過期的快取
int removedCount = cachedContentService.cleanupExpired();
```

#### 非同步操作 {#_asynchronous_operations}

所有操作皆有對應的非同步版本：

```java
CompletableFuture<GoogleGenAiCachedContent> futureCache =
    cachedContentService.createAsync(request);

CompletableFuture<GoogleGenAiCachedContent> futureGet =
    cachedContentService.getAsync(cacheName);

CompletableFuture<Boolean> futureDelete =
    cachedContentService.deleteAsync(cacheName);
```

### 自動快取 {#_auto_caching}

當提示詞超過指定的 Token 閾值時，Spring AI 可以自動快取大型提示詞：

```application.properties
# 自動快取大於 100,000 個 Token 的提示詞
spring.ai.google.genai.chat.auto-cache-threshold=100000
# 將自動快取 TTL 設定為 1 小時
spring.ai.google.genai.chat.auto-cache-ttl=PT1H
```

或透過程式碼配置：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        largePrompt,
        GoogleGenAiChatOptions.builder()
            .autoCacheThreshold(100000)
            .autoCacheTtl(Duration.ofHours(1))
            .build()
    ));
```

::: info
自動快取適用於一次性大型上下文。對於重複使用相同上下文的情況，手動建立並參照快取內容更有效率。
:::

### 監控快取使用情況 {#_monitoring_cache_usage}

快取內容包含可透過服務存取的使用元資料：

```java
GoogleGenAiCachedContent content = cachedContentService.get(cacheName);

// 檢查快取是否過期
boolean expired = content.isExpired();

// 取得剩餘 TTL
Duration remaining = content.getRemainingTtl();

// 取得使用元資料
CachedContentUsageMetadata metadata = content.getUsageMetadata();
if (metadata != null) {
    System.out.println("Total tokens: " + metadata.totalTokenCount().orElse(0));
}
```

### 最佳實務 {#_best_practices}

1. ***快取生命週期***：根據您的使用案例設定適當的 TTL。頻繁變更的內容設定較短的 TTL，靜態內容設定較長的時間。
2. ***快取命名***：使用具描述性的顯示名稱，以便輕鬆識別快取內容。
3. ***清理作業***：定期清理過期的快取以維持良好組織。
4. ***Token 閾值***：僅快取超過最小閾值（32,768 個 Token）的內容。
5. ***成本最佳化***：跨多個請求重複使用快取內容，以實現最大程度的成本節省。

### 配置範例 {#_configuration_example}

完整配置範例：

```application.properties
# 啟用快取內容服務（預設已啟用）
spring.ai.google.genai.chat.enable-cached-content=true

# 使用特定快取內容
spring.ai.google.genai.chat.use-cached-content=true
spring.ai.google.genai.chat.cached-content-name=cachedContent/my-cache-123

# 自動快取配置
spring.ai.google.genai.chat.auto-cache-threshold=50000
spring.ai.google.genai.chat.auto-cache-ttl=PT30M
```

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-google-genai` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並配置 Google GenAI 聊天模型：

### 使用 Gemini Developer API（API 金鑰） {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.api-key=YOUR_API_KEY
spring.ai.google.genai.chat.model=gemini-2.5-flash
spring.ai.google.genai.chat.temperature=0.5
```

### 使用 Vertex AI {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.project-id=PROJECT_ID
spring.ai.google.genai.location=LOCATION
spring.ai.google.genai.chat.model=gemini-2.5-flash
spring.ai.google.genai.chat.temperature=0.5
```

::: tip
將 `project-id` 替換為您的 Google Cloud 專案 ID，`location` 則是 Google Cloud 區域，
例如 `us-central1`、`europe-west1` 等&#8230;&#8203;
:::

::: info
每個模型都有各自支援的區域集合，您可以在模型頁面中找到受支援區域的清單。
:::

這將建立一個可注入至您的類別中的 `GoogleGenAiChatModel` 實作。
以下是一個使用聊天模型進行文字生成的簡單 `@Controller` 類別範例。

```java
@RestController
public class ChatController {

    private final GoogleGenAiChatModel chatModel;

    @Autowired
    public ChatController(GoogleGenAiChatModel chatModel) {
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

[GoogleGenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/main/java/org/springframework/ai/google/genai/GoogleGenAiChatModel.java) 實作了 `ChatModel`，並使用 `com.google.genai.Client` 連線至 Google GenAI 服務。

將 `spring-ai-google-genai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接下來，建立 `GoogleGenAiChatModel` 並將其用於文字生成：

### 使用 API 金鑰 {#_using_api_key}

```java
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var chatModel = new GoogleGenAiChatModel(genAiClient,
    GoogleGenAiChatOptions.builder()
        .model(ChatModel.GEMINI_2_0_FLASH)
        .temperature(0.4)
    .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));
```

### 使用 Vertex AI {#_using_vertex_ai_2}

```java
Client genAiClient = Client.builder()
    .project(System.getenv("GOOGLE_CLOUD_PROJECT"))
    .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
    .vertexAI(true)
    .build();

var chatModel = new GoogleGenAiChatModel(genAiClient,
    GoogleGenAiChatOptions.builder()
        .model(ChatModel.GEMINI_2_0_FLASH)
        .temperature(0.4)
    .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));
```

`GoogleGenAiChatOptions` 提供聊天請求的配置資訊。
`GoogleGenAiChatOptions.Builder` 是一個流暢的選項建構器。

## 從 Vertex AI Gemini 遷移 {#_migration_from_vertex_ai_gemini}

如果您之前使用的是已被移除的 Vertex AI Gemini 實作（`spring-ai-vertex-ai-gemini`），請遷移至 Google GenAI：

主要差異：

1. ***SDK***：Google GenAI 使用新的 `com.google.genai.Client` 取代 `com.google.cloud.vertexai.VertexAI`
2. ***驗證***：同時支援 API 金鑰和 Google Cloud 憑據（Vertex AI 模式）
3. ***套件名稱***：類別位於 `org.springframework.ai.google.genai` 而非 `org.springframework.ai.vertexai.gemini`
4. ***屬性前綴***：使用 `spring.ai.google.genai` 而非 `spring.ai.vertex.ai.gemini`

Google GenAI 既支援使用 API 金鑰進行快速原型設計，也支援透過 Google Cloud 憑據使用 Vertex AI 進行生產部署。

## 低階 Java 用戶端 {#low-level-api}

Google GenAI 實作建置於全新的 Google GenAI Java SDK 之上，該 SDK 提供了用於存取 Gemini 模型的現代化、流暢的 API。