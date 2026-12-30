# Bedrock Converse API

[Amazon Bedrock Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html) 為對話式 AI 模型提供了統一介面，具備增強功能，包括函式／工具呼叫 (function/tool calling)、多模態輸入 (multimodal inputs) 以及串流回應 (streaming responses)。

Bedrock Converse API 具有以下高階特性：

- 工具／函式呼叫 (Tool/Function Calling)：支援在對話期間進行函式定義與工具使用
- 多模態輸入 (Multimodal Input)：具備在對話中同時處理文字與圖片輸入的能力
- 串流支援 (Streaming Support)：即時串流傳輸模型回應
- 系統訊息 (System Messages)：支援系統層級的指示與上下文設定

::: tip
Bedrock Converse API 跨多個模型提供者提供了統一介面，同時處理 AWS 特定的身分驗證與基礎架構問題。
目前，Converse API 的[支援模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)包括：
`Amazon Titan`、`Amazon Nova`、`AI21 Labs`、`Anthropic Claude`、`Cohere Command`、`Meta Llama`、`Mistral AI`。
:::

::: info
遵循 Bedrock 的建議，Spring AI 正在轉向將 Amazon Bedrock 的 Converse API 用於 Spring AI 中的所有對話實作。
雖然現有的 [InvokeModel API](./index.md) 支援對話應用程式，但我們強烈建議所有聊天對話模型均採用 Converse API。

Converse API 不支援嵌入 (embedding) 操作，因此這些操作將保留在目前的 API 中，且現有 `InvokeModel API` 中的嵌入模型功能將繼續獲得維護。
:::

## 先決條件 {#_prerequisites}

有關設定 API 存取的資訊，請參閱 [Amazon Bedrock 入門](https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html)

- 取得 AWS 憑據：如果你尚未擁有 AWS 帳戶並設定 AWS CLI，這部影片指南可以協助你進行設定：[不到 4 分鐘即可完成 AWS CLI 與 SDK 設定！](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。
  你應該要能取得存取金鑰 (access key) 與安全金鑰 (secret key)。
- 啟用要使用的模型：前往 [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)，並從左側的 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 選單中，設定你將使用的模型存取權限。

## 自動設定 {#_auto_configuration}

將 `spring-ai-starter-model-bedrock-converse` 相依性新增至專案的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-bedrock-converse</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock-converse'
}
```

:::

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### 聊天屬性 {#_chat_properties}

前綴 `spring.ai.bedrock.aws` 是用來設定與 AWS Bedrock 連線的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 要使用的 AWS 區域 (region) | us-east-1 |
| spring.ai.bedrock.aws.timeout | 整個 API 呼叫的 AWS 最長持續時間 | 5m |
| spring.ai.bedrock.aws.connection-timeout | 建立連線時等待的最長時間 | 5s |
| spring.ai.bedrock.aws.connection-acquisition-timeout | 從集區 (pool) 等待新連線的最長時間 | 30s |
| spring.ai.bedrock.aws.async-read-timeout | 讀取非同步回應所花費的最長時間 | 30s |
| spring.ai.bedrock.aws.socket-timeout | 等待回應資料的最長時間（同步呼叫） | 90s |
| spring.ai.bedrock.aws.access-key | AWS 存取金鑰 (access key) | - |
| spring.ai.bedrock.aws.secret-key | AWS 秘密金鑰 (secret key) | - |
| spring.ai.bedrock.aws.session-token | 用於臨時憑據的 AWS 工作階段權杖 (session token) | - |
| spring.ai.bedrock.aws.profile.name | AWS 設定檔名稱。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 憑據檔案路徑。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 設定檔路徑。 | - |

::: info
啟用與停用聊天自動設定現在透過前綴為 `spring.ai.model.chat` 的最頂層屬性進行設定。

若要啟用：`spring.ai.model.chat=bedrock-converse`（預設為啟用）

若要停用：`spring.ai.model.chat=none`（或任何不符合 `bedrock-converse` 的值）

此變更是為了支援多個模型的設定。
:::

前綴 `spring.ai.bedrock.converse.chat` 是為 Converse API 設定聊天模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.chat | 啟用 Bedrock Converse 聊天模型。 | bedrock-converse |
| spring.ai.bedrock.converse.chat.model | 要使用的模型 ID。你可以參考[支援的模型與模型特性](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html) | 無。從 AWS Bedrock 主控台選取你的 [modelId](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/models)。 |
| spring.ai.bedrock.converse.chat.temperature | 控制輸出的隨機性。數值範圍在 [0.0, 1.0] 之間 | - |
| spring.ai.bedrock.converse.chat.top-p | 取樣時考慮的 token 最大累計機率。 | AWS Bedrock 預設值 |
| spring.ai.bedrock.converse.chat.top-k | 不會傳送給 Bedrock，因為 Converse API 沒有此欄位；對於接受此欄位的模型，可使用 `request-parameters` 進行設定。 | - |
| spring.ai.bedrock.converse.chat.max-tokens | 產生的回應中的最大 token 數。 | - |
| spring.ai.bedrock.converse.chat.stop-sequences | 停止產生的序列。 | - |
| spring.ai.bedrock.converse.chat.frequency-penalty | 不會傳送給 Bedrock，因為 Converse API 沒有此欄位。 | - |
| spring.ai.bedrock.converse.chat.presence-penalty | 不會傳送給 Bedrock，因為 Converse API 沒有此欄位。 | - |
| spring.ai.bedrock.converse.chat.request-parameters.* | 模型特定的請求欄位，作為 Converse 的 `additionalModelRequestFields` 傳送。值可以巢狀表示，例如 `request-parameters.output_config.effort=low`。 | - |
| spring.ai.bedrock.converse.chat.cache-options.strategy | Prompt 快取策略，為 `BedrockCacheStrategy` 值，請參閱[快取策略](#_cache_strategies)。 | NONE |
| spring.ai.bedrock.converse.chat.cache-options.ttl | 快取的存活時間 (TTL)：`FIVE_MINUTES` 或 `ONE_HOUR`。 | - |
| spring.ai.bedrock.converse.chat.cache-options.cache-tool-results | 在使用 `CONVERSATION_HISTORY` 策略時，於最後一個工具結果訊息後新增快取點。 | false |
| spring.ai.bedrock.converse.chat.guardrail-id | 要套用的防護機制 (guardrail) 的 ID 或 ARN，請參閱[防護機制](#guardrails)。 | - |
| spring.ai.bedrock.converse.chat.guardrail-version | 防護機制的版本，例如 `1` 或 `DRAFT`。 | - |
| spring.ai.bedrock.converse.chat.guardrail-trace | Bedrock 是否傳回防護機制的追蹤資訊：`enabled`、`enabled_full` 或 `disabled`。 | disabled |
| spring.ai.bedrock.converse.chat.guardrail-stream-processing-mode | 防護機制是以同步 (`sync`) 還是非同步 (`async`) 方式檢查串流回應。 | sync |

## 執行時期選項 {#chat-options}

使用可攜式的 `ChatOptions` 或 `BedrockChatOptions` 建構器來建立模型設定，例如 temperature、maxToken、topP 等。

在啟動時，可以使用 `BedrockProxyChatModel.builder().options(…)` 建構器方法或 `spring.ai.bedrock.converse.chat.*` 屬性來設定預設選項。

在執行時期，你可以透過在 `Prompt` 呼叫中新增特定於請求的新選項來覆寫預設選項：

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .temperature(0.6)
        .maxTokens(300)
        .toolCallbacks(List.of(FunctionToolCallback.builder("getCurrentWeather", new WeatherService())
            .description("Get the weather in location. Return temperature in 36°F or 36°C format. Use multi-turn if needed.")
            .inputType(WeatherService.Request.class)
            .build()));

String response = ChatClient.create(this.chatModel)
    .prompt("What is current weather in Amsterdam?")
    .options(options)
    .call()
    .content();
```

## Prompt 快取 {#_prompt_caching}

AWS Bedrock 的 [Prompt 快取功能](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html)可讓你快取經常使用的 Prompt，以降低成本並改善重複互動時的回應時間。
快取 Prompt 後，後續相同的請求可以重複使用已快取的內容，大幅減少處理的輸入 token 數量。

::: info
**支援的模型**

透過 AWS Bedrock 提供的 Claude 3.x、Claude 4.x 以及 Amazon Nova 模型皆支援 Prompt 快取。

**Token 需求**

不同模型對於快取生效具有不同的最小 token 門檻：
- Claude Sonnet 4 與多數模型：1024+ 個 token
- 特定模型的需求可能有所不同——請查閱 AWS Bedrock 說明文件
:::

### 快取策略 {#_cache_strategies}

Spring AI 透過 `BedrockCacheStrategy` 列舉提供策略性的快取放置位置：

- `NONE`：完全停用 Prompt 快取（預設）
- `SYSTEM_ONLY`：僅快取系統訊息內容
- `TOOLS_ONLY`：僅快取工具定義（僅限 Claude 模型）
- `SYSTEM_AND_TOOLS`：同時快取系統訊息與工具定義（僅限 Claude 模型）
- `CONVERSATION_HISTORY`：在對話記憶場景中快取整個對話歷程記錄

這種策略性方法可確保快取中斷點的最佳放置，同時保持在 AWS Bedrock 的 4 個中斷點限制之內。

::: info
**Amazon Nova 的限制**

Amazon Nova 模型（Nova Micro、Lite、Pro、Premier）僅支援快取 `system` 和 `messages` 內容。
它們***不***支援快取 `tools`。

如果你嘗試對 Nova 模型使用 `TOOLS_ONLY` 或 `SYSTEM_AND_TOOLS` 策略，AWS 將傳回 `ValidationException`。
針對 Amazon Nova 模型請使用 `SYSTEM_ONLY` 策略。
:::

### 啟用 Prompt 快取 {#_enabling_prompt_caching}

透過在 `BedrockChatOptions` 上設定 `cacheOptions` 並選擇一個 `strategy` 來啟用 Prompt 快取。

#### 僅系統快取 {#_system_only_caching}

最常見的使用案例——跨多個請求快取系統指示：

```java
// 快取系統訊息內容
ChatResponse response = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage("You are a helpful AI assistant with extensive knowledge..."),
            new UserMessage("What is machine learning?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);
```

#### 僅工具快取 {#_tools_only_caching}

快取龐大的工具定義，同時保持系統提示為動態（僅限 Claude 模型）：

```java
// 僅快取工具定義
ChatResponse response = chatModel.call(
    new Prompt(
        "What's the weather in San Francisco?",
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                .build())
            .toolCallbacks(weatherToolCallbacks)  // 龐大的工具定義
            .maxTokens(500)
            .build()
    )
);
```

::: info
此策略僅在 Claude 模型上受支援。
Amazon Nova 模型將傳回 `ValidationException`。
:::

#### 系統與工具快取 {#_system_and_tools_caching}

同時快取系統指示與工具定義以實現最大程度的重用（僅限 Claude 模型）：

```java
// 快取系統訊息與工具定義
ChatResponse response = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage("You are a weather analysis assistant..."),
            new UserMessage("What's the weather like in Tokyo?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(weatherToolCallbacks)
            .maxTokens(500)
            .build()
    )
);
```

::: info
此策略使用 2 個快取中斷點（一個用於工具，一個用於系統）。
僅在 Claude 模型上受支援。
:::

#### 對話歷程快取 {#_conversation_history_caching}

為多輪聊天機器人與助手快取持續增長的對話歷程記錄：

::: info
`MessageChatMemoryAdvisor` 與 `ChatMemory` API 自 2.1.0 起已棄用，並預計於 3.0.0 移除，改用[工作階段記憶體 (session memory)](../../../memory/session/index.md)；請參閱[遷移至 Session Memory](../../../upgrading/session-memory.md)。
:::

```java
// 使用 ChatClient 與記憶體快取對話歷程記錄
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultSystem("You are a personalized career counselor...")
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

String response = chatClient.prompt()
    .user("What career advice would you give me?")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
            .build())
        .maxTokens(500))
    .call()
    .content();
```

#### 工具結果快取 {#_tool_result_caching}

多輪工具呼叫會在每一輪附加一個助理 `toolUse` 訊息與一個使用者 `toolResult` 訊息。
若僅使用對話歷程快取，這些附加的工具結果會保留在使用者訊息快取點之後，並在下一次請求時再次被處理。

啟用 `cacheToolResults` 可在請求中的最後一個工具結果訊息之後新增另一個快取點：

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

此選項預設為 `false`，且僅在使用 `CONVERSATION_HISTORY` 策略時生效。
當存在多個工具呼叫輪次時，只有最後一個工具結果訊息會接收額外的快取點，從而使所有先前的工具輸出成為快取前綴的一部分。
此額外點會計入 AWS Bedrock 的每請求快取檢查點限制。

相同的選項也可以透過 Spring Boot 屬性進行設定：

```yaml
spring:
  ai:
    bedrock:
      converse:
        chat:
          cache-options:
            strategy: CONVERSATION_HISTORY
            cache-tool-results: true
```

#### 多區塊系統訊息快取 {#_multi_block_system_message_caching}

使用 advisor 時（例如 RAG 上下文注入），你的系統提示可能由多個 `SystemMessage` 執行個體組成：靜態前綴（你的基礎指示）與動態後綴（由 advisor 注入、每個請求都會改變的上下文）。

預設情況下，當啟用 `SYSTEM_ONLY` 或 `SYSTEM_AND_TOOLS` 快取時，每個 `SystemMessage` 都會作為單獨的 `SystemContentBlock` 發出，且快取點會放置在**最後一個區塊之後**。
如果該內容的任何部分在請求之間發生變更，整個系統快取都會失效——導致每個請求都要承擔 1.25 倍的快取寫入成本，而不是便宜得多的快取讀取。

`multiBlockSystemCaching` 選項透過將快取點放置在**倒數第二個**系統區塊之後（即靜態前綴與動態後綴之間的邊界）來解決此問題，因此即使最後一個區塊隨意變更，靜態部分仍可保持快取狀態。

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .ttl(BedrockCacheTtl.ONE_HOUR)
    .build();

BedrockChatOptions chatOptions = BedrockChatOptions.builder()
    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
    .cacheOptions(cacheOptions)
    .build();

// 靜態系統提示（將被快取）
SystemMessage staticPrompt = new SystemMessage("You are an expert assistant...");
// 動態 RAG 上下文（由 advisor 注入，每個請求都會變更）
SystemMessage dynamicContext = new SystemMessage("Relevant context: " + ragResults);

Prompt prompt = new Prompt(List.of(staticPrompt, dynamicContext, new UserMessage("...")), chatOptions);
```

這會產生一個形式為 `[text(static), cachePoint, text(dynamic)]` 的 Bedrock `system` 陣列，因此只有靜態前綴會參與快取鍵的計算。

::: info
如果僅存在單一 `SystemMessage`，快取點會放置在該單一區塊之後（與預設行為相同）。
`multiBlockSystemCaching` 選項僅在有兩個或多個系統訊息時才會變更放置位置。
:::

::: warning
訊息順序至關重要。
快取點一律放置在倒數第二個系統區塊之後，因此在訊息清單中，靜態內容必須排在動態內容之前。
如果你將基礎指示註冊為第一個 `SystemMessage`，並讓 advisor 在其後附加動態上下文，則自然會滿足此順序要求。
:::

#### 使用 ChatClient Fluent API {#_using_chatclient_fluent_api}

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .system("You are an expert document analyst...")
    .user("Analyze this large document: " + document)
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
            .build()))
    .call()
    .content();
```

### 使用範例 {#_usage_example}

以下是展示具有成本追蹤的 Prompt 快取的完整範例：

```java
// 建立將會被多次重複使用的系統內容
String largeSystemPrompt = "You are an expert software architect specializing in distributed systems...";
// （確保此內容達到 1024+ 個 token 以保證快取生效）

// 第一次請求 - 建立快取
ChatResponse firstResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),
            new UserMessage("What is microservices architecture?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);

// 從元資料中存取與快取相關的 token 使用量
Integer cacheWrite1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite1);
System.out.println("Cache read tokens: " + cacheRead1);

// 使用相同系統提示的第二次請求 - 從快取讀取
ChatResponse secondResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),  // 相同的提示 - 快取命中 (cache hit)
            new UserMessage("What are the benefits of event sourcing?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);

Integer cacheWrite2 = (Integer) secondResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead2 = (Integer) secondResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite2); // 應為 0
System.out.println("Cache read tokens: " + cacheRead2);      // 應大於 0
```

### Token 使用量追蹤 {#_token_usage_tracking}

AWS Bedrock 透過回應提供特定於快取的指標。
快取指標可透過兩種方法存取：

#### 原生 Usage 物件（建議用於可觀測性） {#_native_usage_object_recommended_for_observability}

對於可觀測性處理常式與指標收集，建議透過原生的 `TokenUsage` 物件存取快取指標：

```java
import software.amazon.awssdk.services.bedrockruntime.model.TokenUsage;

ChatResponse response = chatModel.call(/* ... */);

// 從原生 TokenUsage 物件存取快取指標
TokenUsage tokenUsage = (TokenUsage) response.getMetadata()
    .getUsage()
    .getNativeUsage();

if (tokenUsage != null) {
    Integer cacheWrite = tokenUsage.cacheWriteInputTokens();
    Integer cacheRead = tokenUsage.cacheReadInputTokens();
    System.out.println("Cache write: " + cacheWrite + ", Cache read: " + cacheRead);
}
```

#### 元資料 Map（回溯相容） {#_metadata_map_backward_compatible}

為了回溯相容性，快取指標亦可透過元資料 Map 取得：

```java
ChatResponse response = chatModel.call(/* ... */);

// 從元資料 Map 存取快取指標
Integer cacheWrite = (Integer) response.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead = (Integer) response.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");
```

特定於快取的指標包括：

- `cacheWriteInputTokens`：傳回建立快取項目時所使用的 token 數量
- `cacheReadInputTokens`：傳回從現有快取項目中讀取的 token 數量

當你第一次傳送包含快取的 Prompt 時：
- `cacheWriteInputTokens` 將大於 0
- `cacheReadInputTokens` 將為 0

當你再次傳送相同的快取 Prompt 時（在 5 分鐘 TTL 內）：
- `cacheWriteInputTokens` 將為 0
- `cacheReadInputTokens` 將大於 0

### 真實世界使用案例 {#_real_world_use_cases}

#### 法律文件分析 {#_legal_document_analysis}

透過跨多個問題快取文件內容，高效分析龐大的法律合約或合規文件：

```java
// 載入法律合約（PDF 或文字）
String legalContract = loadDocument("merger-agreement.pdf"); // 約 3000 個 token

// 具有法律專業知識的系統提示
String legalSystemPrompt = "You are an expert legal analyst specializing in corporate law. " +
    "Analyze the following contract and provide precise answers about terms, obligations, and risks: " +
    legalContract;

// 第一次分析 - 建立快取
ChatResponse riskAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt),
            new UserMessage("What are the key termination clauses and associated penalties?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(1000)
            .build()
    )
);

// 後續問題重複使用快取的文件 - 節省 90% 成本
ChatResponse obligationAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt), // 相同的內容 - 快取命中
            new UserMessage("List all financial obligations and payment schedules.")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(1000)
            .build()
    )
);
```

#### 批次程式碼審查 {#_batch_code_review}

使用一致的審查標準處理多個程式碼檔案，同時快取審查準則：

```java
// 定義完整的程式碼審查準則
String reviewGuidelines = """
    You are a senior software engineer conducting code reviews. Apply these criteria:
    - Security vulnerabilities and best practices
    - Performance optimizations and memory usage
    - Code maintainability and readability
    - Testing coverage and edge cases
    - Design patterns and architecture compliance
    """;

List<String> codeFiles = Arrays.asList(
    "UserService.java", "PaymentController.java", "SecurityConfig.java"
);

List<String> reviews = new ArrayList<>();

for (String filename : codeFiles) {
    String sourceCode = loadSourceFile(filename);

    ChatResponse review = chatModel.call(
        new Prompt(
            List.of(
                new SystemMessage(reviewGuidelines), // 跨所有審查快取
                new UserMessage("Review this " + filename + " code:\n\n" + sourceCode)
            ),
            BedrockChatOptions.builder()
                .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                .cacheOptions(BedrockCacheOptions.builder()
                    .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                    .build())
                .maxTokens(800)
                .build()
        )
    );

    reviews.add(review.getResult().getOutput().getText());
}

// 準則在第一次請求後被快取，後續的審查會更快且更便宜
```

#### 結合知識庫的客戶支援 {#_customer_support_with_knowledge_base}

建立一個快取產品知識庫的客戶支援系統，以提供一致且準確的回應：

```java
// 載入完整的產品知識
String knowledgeBase = """
    PRODUCT DOCUMENTATION:
    - API endpoints and authentication methods
    - Common troubleshooting procedures
    - Billing and subscription details
    - Integration guides and examples
    - Known issues and workarounds
    """ + loadProductDocs(); // 約 2500 個 token

@Service
public class CustomerSupportService {

    public String handleCustomerQuery(String customerQuery, String customerId) {
        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage("You are a helpful customer support agent. " +
                        "Use this knowledge base to provide accurate solutions: " + knowledgeBase),
                    new UserMessage("Customer " + customerId + " asks: " + customerQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                        .build())
                    .maxTokens(600)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// 知識庫會在所有客戶查詢中被快取
// 多個支援專員可以受益於相同的快取內容
```

#### 多租戶 SaaS 應用程式 {#_multi_tenant_saas_application}

跨不同租戶快取共享的工具定義，同時為每個租戶自訂系統提示：

```java
// 共享的工具定義（快取一次，跨所有租戶使用）
List<FunctionToolCallback> sharedTools = createLargeToolRegistry(); // 約 2000 個 token

// 租戶專屬設定
@Service
public class MultiTenantAIService {

    public String processRequest(String tenantId, String userQuery) {
        // 載入租戶專屬的系統提示（每個租戶不同）
        String tenantPrompt = loadTenantSystemPrompt(tenantId);

        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage(tenantPrompt), // 租戶專屬，不快取
                    new UserMessage(userQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                        .build())
                    .toolCallbacks(sharedTools) // 共享工具 - 快取
                    .maxTokens(500)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// 工具僅快取一次，每個租戶取得自訂的系統提示
```

### 最佳實務 {#_best_practices}

1. ***選擇合適的策略***：

   - 使用 `SYSTEM_ONLY` 處理可重複使用的系統提示與指示（適用於所有模型）
   - 當擁有龐大穩定的工具但系統提示為動態時，使用 `TOOLS_ONLY`（僅限 Claude）
   - 當系統與工具皆龐大且穩定時，使用 `SYSTEM_AND_TOOLS`（僅限 Claude）
   - 在多輪對話中搭配 ChatClient 記憶體使用 `CONVERSATION_HISTORY`
   - 使用 `NONE` 明確停用快取

2. ***滿足 Token 需求***：專注於快取符合最小 token 需求的內容（多數模型為 1024+ 個 token）。
3. ***重複使用完全相同的內容***：快取在 Prompt 內容完全相符時效果最佳。
   即使是微小的變更也會需要建立新的快取項目。
4. ***監控 Token 使用量***：使用元資料指標追蹤快取效益：

   ```text
   Integer cacheWrite = (Integer) response.getMetadata().getMetadata().get("cacheWriteInputTokens");
   Integer cacheRead = (Integer) response.getMetadata().getMetadata().get("cacheReadInputTokens");
   if (cacheRead != null && cacheRead > 0) {
       System.out.println("Cache hit: " + cacheRead + " tokens saved");
   }
   ```

5. ***策略性快取放置***：實作會根據你選擇的策略自動將快取中斷點放置在最佳位置，確保符合 AWS Bedrock 的 4 個中斷點限制。
6. ***快取生命週期***：AWS Bedrock 快取具有預設 5 分鐘的 TTL（存活時間），但它們也支援 1 小時的 TTL 持續時間。
   每次快取存取都會重設計時器。
   這可以透過 `BedrockCacheOptions` 上的 `BedrockCacheTtl` 或透過 `spring.ai.bedrock.converse.chat.cache-options.ttl` 屬性進行設定。
7. ***模型相容性***：請注意特定模型的限制：

   - ***Claude 模型***：支援所有快取策略
   - ***Amazon Nova 模型***：僅支援 `SYSTEM_ONLY` 與 `CONVERSATION_HISTORY`（不支援工具快取）

8. ***工具穩定性***：當使用 `TOOLS_ONLY`、`SYSTEM_AND_TOOLS` 或 `CONVERSATION_HISTORY` 策略時，請確保工具維持穩定。
   由於連鎖失效機制，變更工具定義將導致所有下游快取中斷點失效。

### 快取失效與連鎖行為 {#_cache_invalidation_and_cascade_behavior}

AWS Bedrock 遵循具有連鎖失效機制的階層式快取模型：

***快取階層***：`Tools → System → Messages`

每一層級的變更都會使該層級以及所有後續層級失效：

| 變更項目 | 工具快取 | 系統快取 | 訊息快取 |
| --- | --- | --- | --- |
| 工具 | ❌ 無效 | ❌ 無效 | ❌ 無效 |
| 系統 | ✅ 有效 | ❌ 無效 | ❌ 無效 |
| 訊息 | ✅ 有效 | ✅ 有效 | ❌ 無效 |

***使用 `SYSTEM_AND_TOOLS` 策略的範例***：

```java
// 請求 1：同時快取工具與系統
ChatResponse r1 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("System prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools)
            .build()
    )
);
// 結果：兩個快取皆已建立

// 請求 2：僅變更系統提示（工具保持不變）
ChatResponse r2 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools) // 相同的工具
            .build()
    )
);
// 結果：工具快取 HIT（重用），系統快取 MISS（重新建立）

// 請求 3：變更工具（系統與請求 2 相同）
ChatResponse r3 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(newTools) // 不同的工具
            .build()
    )
);
// 結果：兩個快取皆 MISS（工具變更使所有下游內容失效）
```

### 實作細節 {#_implementation_details}

Spring AI 中的 Prompt 快取實作遵循以下關鍵設計原則：

1. ***策略性快取放置***：根據所選策略自動將快取中斷點放置在最佳位置，確保符合 AWS Bedrock 的 4 個中斷點限制。
2. ***提供者可攜性***：快取設定是透過 `BedrockChatOptions` 而非單個訊息進行，在不同 AI 提供者之間切換時保留了相容性。
3. ***執行緒安全性***：快取中斷點追蹤採用執行緒安全機制實作，以正確處理並行請求。
4. ***UNION 型別模式***：AWS SDK 使用 UNION 型別，其中快取點是作為獨立區塊而非屬性新增。
   這與直接呼叫 API 的方式不同，但確保了型別安全性與 API 合規性。
5. ***增量快取***：`CONVERSATION_HISTORY` 策略在最後一條使用者訊息上放置快取中斷點，實現增量快取，其中每個對話輪次都建立在先前快取的前綴之上。

### 成本考量 {#_cost_considerations}

AWS Bedrock 的 Prompt 快取定價（近似值，因模型而異）：

- ***快取寫入***：比基礎輸入 token 貴約 25%
- ***快取讀取***：便宜約 90%（僅為基礎輸入 token 價格的 10%）
- ***損益平衡點***：僅需 1 次快取讀取，你就已經節省了費用

***成本計算範例***：

```java
// 系統提示：2000 個 token
// 使用者問題：50 個 token

// 未使用快取（5 次請求）：
// 成本：5 × (2000 + 50) = 10,250 個 token（以基礎費率計）

// 使用快取（5 次請求）：
// 請求 1：2000 個 token × 1.25（快取寫入）+ 50 = 2,550 個 token
// 請求 2-5：4 × (2000 × 0.10（快取讀取）+ 50) = 4 × 250 = 1,000 個 token
// 總計：2,550 + 1,000 = 3,550 個等效 token

// 節省幅度：(10,250 - 3,550) / 10,250 = 成本降低 65%
```

## 防護機制 (Guardrails) {#guardrails}

[Amazon Bedrock 防護機制 (Guardrails)](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html) 會根據防護機制的政策（例如拒絕主題、內容篩選器和機敏資訊篩選器）檢查模型的輸入與輸出。
若要套用防護機制，請使用 `spring.ai.bedrock.converse.chat.guardrail-*` 屬性或透過 `BedrockChatOptions` 同時設定其 ID（或 ARN）及其版本：

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .guardrailId("gr-abc123")
        .guardrailVersion("1")
        .guardrailTrace(GuardrailTrace.ENABLED)
        .build();

ChatResponse response = chatModel.call(new Prompt("Which stocks should I buy?", options));
```

只有在 ID 與版本皆設定時，防護機制才會套用於一般呼叫以及串流回應。
`guardrailStreamProcessingMode` 僅適用於串流回應。
在 `Prompt` 中傳遞的選項會取代模型的預設選項，因此除非 Prompt 選項中也有進行設定，否則透過屬性設定的防護機制不會套用到此類呼叫。

當防護機制介入時，產生的結束原因 (finish reason) 為 `guardrail_intervened`（屬於 `FILTERED` 結束原因類別），而文字內容則是防護機制中設定的遭封鎖訊息。
此時 `ChatClient.entity(…)` 會擲出 `ContentFilteredException`，而不會因無法轉換被封鎖的訊息而失敗。

當啟用追蹤時，回應元資料會在 `bedrock.guardrailTrace` 鍵 (`ConverseApiUtils.GUARDRAIL_TRACE_METADATA_KEY`) 下保存防護機制的追蹤資訊（即 `GuardrailTraceAssessment`）。
對於串流回應，追蹤資訊會保存在最後一個回應的元資料中。

```java
GuardrailTraceAssessment trace = response.getMetadata().get(ConverseApiUtils.GUARDRAIL_TRACE_METADATA_KEY);
```

## 推理 (Reasoning) {#_reasoning}

啟用延伸思考 (extended thinking) 時，回應為單一 `Generation`，其訊息按 Bedrock 傳回的順序為每個 Converse 內容區塊保存一個 `MessagePart`：通常是 `ReasoningPart`，接著是 `TextPart` 和任何 `ToolCallPart`。
因此 `getResult()` 會同時傳回推理、文字與工具呼叫。

```java
var options = BedrockChatOptions.builder()
    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
    .maxTokens(4096)
    .requestParameters(Map.of("thinking", Map.of("type", "enabled", "budget_tokens", 1024)))
    .build();

ChatResponse response = chatModel.call(new Prompt("Which number is larger: 9.11 or 9.8?", options));
AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    if (reasoning.text() != null) {
        // 遮蔽的推理沒有文字，只有重播時所需的不透明負載 (opaque payload)
        System.out.println("Reasoning: " + reasoning.text());
    }
}
System.out.println("Answer: " + message.getText());
```

| 部分 (Part) | 負載 (Payload) | 說明 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("bedrock", "signature", …)` | 位於 `text()` 中的已簽章推理。負載為簽章，必須不加變更地進行重播。 |
| ***`ReasoningPart` (遮蔽)*** | `OpaquePayload("bedrock", "redacted_content", …)` | Bedrock 保留的推理內容，由 `ConverseApiUtils.PAYLOAD_REDACTED_CONTENT` 負載種類識別。`text()` 為 `null`，負載資料為經 Base64 編碼的遮蔽內容。 |
| ***`ReasoningPart` (未簽章)*** | *(無)* | 未包含簽章傳回的推理，例如 OpenAI gpt-oss 模型。重播至 Bedrock 時亦不帶簽章。 |
| ***`TextPart`*** | *(無)* | 回答文字，亦可透過 `getText()` 組合取得。 |
| ***`ToolCallPart`*** | *(無)* | 工具呼叫，亦可透過 `getToolCalls()` 取得。 |

提供者與負載種類可透過 `ConverseApiUtils` 的常數 `BEDROCK_PROVIDER`、`PAYLOAD_SIGNATURE` 與 `PAYLOAD_REDACTED_CONTENT` 取得。
Bedrock 傳回的每個推理部分也都帶有設定為 `bedrock` 的 `provider` 屬性 (`MessagePart.PROVIDER_ATTRIBUTE`)，這也是為什麼無負載的未簽章推理仍能被識別為 Bedrock 本身的原因。
其他內容區塊類型（例如引用 citations）目前尚未對應至 parts。

串流模式完全支援推理。
每個增量區塊 (delta chunk) 都攜帶一個 part，並標記有其所屬的內容區塊索引（請參閱 `StreamingParts`）：推理增量以部分 `ReasoningPart` 的形式到達，文字增量則以部分 `TextPart` 的形式到達。
簽章會在區塊完成後作為帶有空白文字和負載的部分 `ReasoningPart` 到達，而遮蔽的推理則作為一個完整的 `ReasoningPart` 到達。
工具使用會在該區塊開始時宣布，其後的各個輸入增量會作為非工具呼叫的部分 `ToolCallPart` 到達（請參閱[串流工具呼叫引數](../../../tools/loop.md#streaming-tool-call-arguments)）。
回應的最終區塊攜帶完整的工具呼叫，以及任何區塊未完成的推理。
`MessageAggregator`（由 `ChatClient` 和 advisor 使用）會從這些區塊中重新建構排序後的 parts，因此彙總後的訊息與非串流回應具有相同的結構。

## 工具呼叫 (Tool Calling) {#_tool_calling}

`BedrockProxyChatModel` 支援工具呼叫。
模型可以請求執行工具，但不會自行執行工具——Spring AI 負責處理執行作業。

對於大多數應用程式，請使用帶有自動註冊之 `ToolCallingAdvisor` 的 `ChatClient`——請參閱[工具呼叫](../../../tools/index.md)。
若需要低階控制由你自己驅動迴圈（例如將工具呼叫與 Prompt 快取結合使用時），請參閱 [ChatModel 工具呼叫](../../../tools/chatmodel.md)。

### 結合工具呼叫的推理 {#_reasoning_with_tool_calls}

當啟用延伸思考且模型決定呼叫工具時，該回應中已簽章的推理部分會被自動保留，並在後續請求中與工具結果一起重播。
Amazon Bedrock 要求在重播時必須存在這些推理區塊——省略它們會導致 API 錯誤。
助理訊息會依照 part 的順序進行重播，因此已簽章的推理會維持在所引導的工具呼叫之前。

不需要進行特殊設定。
無論你是使用自動管理的工具迴圈（搭配 `ToolCallingAdvisor` 的 `ChatClient`）還是在同步與串流模式下透過 `ToolCallingManager` 手動驅動迴圈，Spring AI 都會透明地處理重播。
任何包含 Bedrock 推理部分的 `AssistantMessage` 都能正確重播，包括從保留訊息部分的對話記憶體中還原的訊息。
由其他提供者產生的推理不會被重播，因為 Bedrock 會拒絕其無法驗證的推理。
未簽章的推理僅在其 `provider` 屬性表示由 Bedrock 產生時才會被重播，因此當對話歷程記錄在儲存或重建時未包含 part 屬性，它就會遺失。

## 結構化輸出 (Structured Output) {#structured-output}

AWS Bedrock 透過 JSON Schema 支援原生結構化輸出，確保模型產生的回應嚴格符合你指定的結構。
此功能適用於[支援的模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)，包括 Anthropic Claude 和 Amazon Nova。

### 搭配原生結構化輸出使用 ChatClient {#_using_chatclient_with_native_structured_output}

使用結構化輸出最簡單的方法是使用 `ChatClient` 高階 API 與 `ENABLE_NATIVE_STRUCTURED_OUTPUT` advisor：

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .options(ToolCallingChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0"))
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

此方法會自動：

- 從你的 Java 類別產生 JSON 結構描述 (JSON schema)
- 透過 AWS Bedrock `OutputConfig` API 在 `BedrockChatOptions` 上設定 `outputSchema`
- 將 JSON 回應剖析為你指定的型別

### 直接使用 outputSchema {#_using_outputschema_directly}

若要獲得更多控制權，你可以直接在 `BedrockChatOptions` 上設定 JSON 結構描述：

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "actor": { "type": "string" },
                "movies": {
                    "type": "array",
                    "items": { "type": "string" }
                }
            },
            "required": ["actor", "movies"],
            "additionalProperties": false
        }
        """;

ChatResponse response = chatModel.call(
    new Prompt("Generate the filmography for a random actor.",
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .outputSchema(jsonSchema)
            .build()));

String content = response.getResult().getOutput().getText();
```

::: info
AWS Bedrock 結構化輸出在建構 `OutputConfig` 時內部使用固定的結構描述名稱 `response_schema`。
該結構描述 JSON 會直接傳遞給 AWS SDK 的 `JsonSchemaDefinition`。
:::

有關更多資訊，請參閱[結構化輸出](../../../structured-output/index.md)說明文件。

## 多模態 (Multimodal) {#_multimodal}

多模態是指模型能夠同時理解和處理來自各種來源的資訊，包括文字、圖片、影片、pdf、doc、html、md 等更多資料格式。

Bedrock Converse API 支援多模態輸入，包括文字與圖片輸入，並能根據結合後的輸入產生文字回應。

你需要一個支援多模態輸入的模型，例如 Anthropic Claude 或 Amazon Nova 模型。

### 圖片 {#_images}

對於支援視覺多模態的[模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)（例如 Amazon Nova、Anthropic Claude、Llama 3.2），Bedrock Converse API 允許你在負載中包含多張圖片。
這些模型可以分析傳入的圖片並回答問題、分類圖片，以及根據提供的指示摘要圖片。

目前，Bedrock Converse 支援 MIME 類型為 `image/jpeg`、`image/png`、`image/gif` 和 `image/webp` 的 `base64` 編碼圖片。

Spring AI 的 `Message` 介面透過引入 `Media` 型別來支援多模態 AI 模型。
它包含有關訊息中媒體附件的資料與資訊，使用 Spring 的 `org.springframework.util.MimeType` 與 `java.lang.Object` 來儲存原始媒體資料。

`UserMessage` 的各個部分會按其順序傳送，每個內容區塊一個部分。
使用 `text(…)` 與 `media(…)` 建立的訊息會在傳送其媒體之前先傳送其文字。
若要將媒體放置在文字之前或文字之間（Amazon Nova 建議將媒體放置在指示之前），請使用 parts 來建構訊息：

```java
var userMessage = UserMessage.builder()
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .part(TextPart.of("Explain what do you see on this picture?"))
    .build();
```

空白文字部分不會被傳送，因為 Converse API 會拒絕空白文字區塊。

以下為一個簡單的程式碼範例，示範將使用者文字與圖片結合。

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see on this picture?")
        .media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png")))
    .call()
    .content();

logger.info(response);
```

:::

它將 `test.png` 圖片作為輸入：

![多模態測試圖片](/spring-ai/multimodal.test.png)

連同文字訊息 "Explain what do you see on this picture?"，並產生類似以下的回應：

```text
The image shows a close-up view of a wire fruit basket containing several pieces of fruit.
...
```

### 影片 {#_video}

[Amazon Nova 模型](https://docs.aws.amazon.com/nova/latest/userguide/modalities-video.html)允許你在負載中包含單一影片，該影片可以透過 base64 格式或透過 Amazon S3 URI 提供。

目前，Bedrock Nova 支援 MIME 類型為 `video/x-matroska`、`video/quicktime`、`video/mp4`、`video/webm`、`video/x-flv`、`video/mpeg`、`video/x-ms-wmv` 和 `video/3gpp` 的影片。

Spring AI 的 `Message` 介面透過引入 `Media` 型別來支援多模態 AI 模型。
它包含有關訊息中媒體附件的資料與資訊，使用 Spring 的 `org.springframework.util.MimeType` 與 `java.lang.Object` 來儲存原始媒體資料。

以下為一個簡單的程式碼範例，示範將使用者文字與影片結合。

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see in this video?"))
    .part(MediaPart.of(new Media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see in this video?")
        .media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4")))
    .call()
    .content();

logger.info(response);
```

:::

它將 `test.video.mp4` 圖片作為輸入：

![多模態測試影片](/spring-ai/test.video.jpeg)

連同文字訊息 "Explain what do you see in this video?"，並產生類似以下的回應：

```text
The video shows a group of baby chickens, also known as chicks, huddled together on a surface
...
```

### 文件 {#_documents}

對於某些模型，Bedrock 允許你透過 Converse API 文件支援在負載中包含文件，這些文件可以以位元組 (bytes) 形式提供。
文件支援有兩種不同形式，如下所述：

- ***文字文件類型***（txt、csv、html、md 等），重點在於文字理解。
  這些使用案例包括根據文件的文字元素進行回答。
- ***媒體文件類型***（pdf、docx、xlsx），重點在於基於視覺的理解來回答問題。
  這些使用案例包括根據圖表、圖形等回答問題。

目前 Anthropic [PDF 支援 (beta)](https://docs.anthropic.com/en/docs/build-with-claude/pdf-support) 與 Amazon Bedrock Nova 模型支援文件多模態。

以下為一個簡單的程式碼範例，示範將使用者文字與媒體文件結合。

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("You are a very professional document summarization specialist. Please summarize the given document."))
    .part(MediaPart.of(new Media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text(
            "You are a very professional document summarization specialist. Please summarize the given document.")
        .media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf")))
    .call()
    .content();

logger.info(response);
```

:::

它將 `spring-ai-reference-overview.pdf` 文件作為輸入：

![多模態測試 PNG](/spring-ai/test.pdf.png)

連同文字訊息 "You are a very professional document summarization specialist. Please summarize the given document."，並產生類似以下的回應：

```text
**Introduction:**
- Spring AI is designed to simplify the development of applications with artificial intelligence (AI) capabilities, aiming to avoid unnecessary complexity.
...
```

### 安全考量 {#_security_considerations}

當 `Media` 內容以指向 `http`/`https` 資源的 `String` 或 `java.net.URL` 提供時，`BedrockProxyChatModel` 會在將位元組轉發給 Amazon Bedrock 之前在伺服器端擷取它們。
擷取由不受信任的呼叫者提供的 URL（例如聊天使用者貼上的 URL）是一種典型的伺服器端請求偽造 (SSRF) 風險：如果沒有防護措施，應用程式伺服器可能會被利用去連線絕不該對外公開的內部服務。

預設情況下，`BedrockProxyChatModel` 透過 `MediaFetcher` 進行擷取，該元件會封鎖對非全域可存取位址的請求，包括回送 (loopback)、連結本機 (link-local) 和私有使用範圍，以及較不常見的範圍，例如 IPv6 唯一區域位址 (Unique Local Addresses) 和 IPv4 電信級 NAT (carrier-grade NAT) 空間。

::: warning
此封鎖清單屬於深度防禦措施，不能取代將擷取限制在已知良好主機的作法。
封鎖清單只能拒絕其已知的主機位址範圍，因此無法保證涵蓋每一個目前或未來的非公開位址範圍。
如果你的應用程式接受來自不受信任使用者的媒體 URL，請使用明確的主機允許清單設定 `MediaFetcher`，而不要僅依賴封鎖清單。
:::

```java
MediaFetcher mediaFetcher = new MediaFetcher(Set.of("*.trusted-cdn.com", "images.example.com"));

BedrockProxyChatModel chatModel = BedrockProxyChatModel.builder()
    .bedrockRuntimeClient(runtimeClient)
    .bedrockRuntimeAsyncClient(asyncClient)
    .mediaFetcher(mediaFetcher)
    .build();
```

只有允許清單中的主機（完全相符或 `*.suffix` 萬用字元）才會被擷取；所有其他主機都會在發出任何網路請求之前被拒絕，而不管封鎖清單原本是否允許。

## 範例控制器 {#_sample_controller}

建立一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-bedrock-converse` 新增至你的相依性中。

在 `src/main/resources` 下新增 `application.properties` 檔案：

```properties
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.timeout=10m
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}
# 僅臨時憑據需要 session token
spring.ai.bedrock.aws.session-token=${AWS_SESSION_TOKEN}

spring.ai.bedrock.converse.chat.temperature=0.8
spring.ai.bedrock.converse.chat.top-k=15
```

以下是使用聊天模型的範例控制器：

```java
@RestController
public class ChatController {

    private final ChatClient chatClient;

    @Autowired
    public ChatController(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatClient.prompt(message).call().content());
    }

    @GetMapping("/ai/generateStream")
    public Flux<String> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```