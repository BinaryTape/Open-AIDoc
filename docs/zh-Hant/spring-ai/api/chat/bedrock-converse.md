# Bedrock Converse API

[Amazon Bedrock Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html) 為對話式 AI 模型提供了統一的介面，並具備增強功能，包含函式／工具呼叫（function/tool calling）、多模態輸入以及串流回應。

Bedrock Converse API 具備以下高階功能特性：

- 工具／函式呼叫：支援對話過程中的函式定義與工具使用
- 多模態輸入：能夠在對話中同時處理文字與圖片輸入
- 串流支援：即時串流傳輸模型回應
- 系統訊息：支援系統層級的指令與上下文設定

::: tip
Bedrock Converse API 跨多個模型提供者提供了統一的介面，同時處理 AWS 特定的身分驗證與基礎結構問題。
目前，Converse API 的[支援模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)包括：
`Amazon Titan`、`Amazon Nova`、`AI21 Labs`、`Anthropic Claude`、`Cohere Command`、`Meta Llama`、`Mistral AI`。
:::

::: info
遵循 Bedrock 的建議，Spring AI 正逐步將 Spring AI 中的所有聊天對話實作轉換為使用 Amazon Bedrock 的 Converse API。
雖然現有的 [InvokeModel API](../bedrock-chat.md) 也支援對話應用程式，但我們強烈建議所有聊天對話模型採用 Converse API。

Converse API 不支援嵌入（embedding）操作，因此這些操作仍將保留在目前的 API 中，且現有 `InvokeModel API` 中的嵌入模型功能將繼續獲得維護。
:::

## 先決條件 {#_prerequisites}

有關設定 API 存取的資訊，請參閱 [Amazon Bedrock 入門指南](https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html)。

- 取得 AWS 憑據：如果您尚未設定 AWS 帳戶與 AWS CLI，此教學影片可以協助您完成設定：[AWS CLI & SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。您應該能夠藉此取得存取金鑰與安全金鑰。
- 啟用要使用的模型：前往 [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)，並從左側的 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 功能表中，設定您將要使用的模型存取權限。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置、starter 模組的構件名稱發生了重大變化。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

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
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 聊天屬性 {#_chat_properties}

前綴 `spring.ai.bedrock.aws` 是用來配置連線至 AWS Bedrock 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 要使用的 AWS 區域 | us-east-1 |
| spring.ai.bedrock.aws.timeout | 整個 API 呼叫的最大 AWS 持續時間 | 5m |
| spring.ai.bedrock.aws.connection-timeout | 建立連線時的最大等待時間 | 5s |
| spring.ai.bedrock.aws.connection-acquisition-timeout | 從連線池取得新連線的最大等待時間 | 30s |
| spring.ai.bedrock.aws.async-read-timeout | 讀取非同步回應的最大花費時間 | 30s |
| spring.ai.bedrock.aws.access-key | AWS 存取金鑰 | - |
| spring.ai.bedrock.aws.secret-key | AWS 秘密金鑰 | - |
| spring.ai.bedrock.aws.session-token | 用於臨時憑據的 AWS 工作階段權杖 | - |
| spring.ai.bedrock.aws.profile.name | AWS 設定檔名稱。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 憑據檔案路徑。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 設定檔路徑。 | - |

::: info
聊天自動配置的啟用與停用現在透過前綴為 `spring.ai.model.chat` 的頂層屬性進行配置。

若要啟用：spring.ai.model.chat=bedrock-converse（預設為啟用）

若要停用：spring.ai.model.chat=none（或任何不符合 bedrock-converse 的值）

此變更旨在允許配置多個模型。
:::

前綴 `spring.ai.bedrock.converse.chat` 是為 Converse API 配置聊天模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.bedrock.converse.chat.enabled（已移除且不再有效） | 啟用 Bedrock Converse 聊天模型。 | true |
| spring.ai.model.chat | 啟用 Bedrock Converse 聊天模型。 | bedrock-converse |
| spring.ai.bedrock.converse.chat.model | 要使用的模型 ID。您可以使用[支援的模型與模型功能](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html) | 無。請從 AWS Bedrock 主控台選擇您的 [modelId](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/models)。 |
| spring.ai.bedrock.converse.chat.temperature | 控制輸出的隨機性。數值範圍為 [0.0, 1.0] | 0.8 |
| spring.ai.bedrock.converse.chat.top-p | 取樣時考慮的權杖最大累積機率。 | AWS Bedrock 預設值 |
| spring.ai.bedrock.converse.chat.top-k | 產生下一個權杖時的權杖候選數量。 | AWS Bedrock 預設值 |
| spring.ai.bedrock.converse.chat.max-tokens | 產生的回應中的最大權杖數量。 | 500 |

## 執行時期選項 {#chat-options}

使用可攜式的 `ChatOptions` 或 `BedrockChatOptions` 建構器來建立模型配置，例如 temperature、maxToken、topP 等。

在啟動時，可以使用 `BedrockConverseProxyChatModel(api, options)` 建構函式或 `spring.ai.bedrock.converse.chat.*` 屬性來配置預設選項。

在執行時期，您可以透過向 `Prompt` 呼叫新增特定於請求的新選項來覆寫預設選項：

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .temperature(0.6)
        .maxTokens(300)
        .toolCallbacks(List.of(FunctionToolCallback.builder("getCurrentWeather", new WeatherService())
            .description("Get the weather in location. Return temperature in 36°F or 36°C format. Use multi-turn if needed.")
            .inputType(WeatherService.Request.class)
            .build()))
        .build();

String response = ChatClient.create(this.chatModel)
    .prompt("What is current weather in Amsterdam?")
    .options(options)
    .call()
    .content();
```

## 提示詞快取 {#_prompt_caching}

AWS Bedrock 的[提示詞快取功能](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html)允許您快取常用的提示詞，以降低成本並提升重複互動的回應速度。
當您快取提示詞時，後續相同的請求可以重複使用快取內容，大幅減少處理的輸入權杖數量。

::: info
**支援的模型**

透過 AWS Bedrock 提供的 Claude 3.x、Claude 4.x 以及 Amazon Nova 模型支援提示詞快取。

**權杖需求**

不同模型對於快取生效具有不同的最小權杖臨界值：
- Claude Sonnet 4 及多數模型：1024+ 個權杖
- 各模型的具體需求可能有所不同，請參閱 AWS Bedrock 文件
:::

### 快取策略 {#_cache_strategies}

Spring AI 透過 `BedrockCacheStrategy` 列舉提供策略性的快取配置：

- `NONE`：完全停用提示詞快取（預設）
- `SYSTEM_ONLY`：僅快取系統訊息內容
- `TOOLS_ONLY`：僅快取工具定義（僅限 Claude 模型）
- `SYSTEM_AND_TOOLS`：同時快取系統訊息與工具定義（僅限 Claude 模型）
- `CONVERSATION_HISTORY`：在聊天記憶場景中快取整個對話歷程記錄

這種策略性方法可確保快取中斷點的最佳放置，同時保持在 AWS Bedrock 的 4 個中斷點限制之內。

::: info
**Amazon Nova 的限制**

Amazon Nova 模型（Nova Micro、Lite、Pro、Premier）僅支援快取 `system` 和 `messages` 內容。
它們***不支援***快取 `tools`。

如果您嘗試在 Nova 模型中使用 `TOOLS_ONLY` 或 `SYSTEM_AND_TOOLS` 策略，AWS 將傳回 `ValidationException`。
針對 Amazon Nova 模型，請使用 `SYSTEM_ONLY` 策略。
:::

### 啟用提示詞快取 {#_enabling_prompt_caching}

透過在 `BedrockChatOptions` 上設定 `cacheOptions` 並選擇一個 `strategy` 來啟用提示詞快取。

#### 僅快取系統訊息 {#_system_only_caching}

最常見的使用案例——在多個請求之間快取系統指令：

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

#### 僅快取工具 {#_tools_only_caching}

快取龐大的工具定義，同時保持系統提示詞動態變化（僅限 Claude 模型）：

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

#### 快取系統與工具 {#_system_and_tools_caching}

同時快取系統指令與工具定義以實現最大程度的複用（僅限 Claude 模型）：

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

#### 快取對話歷程記錄 {#_conversation_history_caching}

為多輪對話聊天機器人和助理快取不斷增長的對話歷程記錄：

::: info
`MessageChatMemoryAdvisor` 與 `ChatMemory` API 自 2.1.0 起已棄用，並預計在 3.0.0 中移除，改用[工作階段記憶體](../session.md)；請參閱[遷移至工作階段記憶體](../chat-memory.md#chat-memory-migration)。
:::

```java
// 使用 ChatClient 和記憶體快取對話歷程記錄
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
        .maxTokens(500)
        .build())
    .call()
    .content();
```

#### 工具結果快取 {#_tool_result_caching}

多輪工具呼叫會在每一輪附加一則助理 `toolUse` 訊息與一則使用者 `toolResult` 訊息。
若僅使用對話歷程記錄快取，這些附加的工具結果會保留在使用者訊息快取點之後，並在下一次請求時重新處理。

啟用 `cacheToolResults` 可在請求中的最後一則工具結果訊息之後新增另一個快取點：

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

該選項預設為 `false`，且僅在 `CONVERSATION_HISTORY` 策略下生效。
當存在多個工具呼叫輪次時，只有最後一則工具結果訊息會獲得額外的快取點，從而允許所有前面的工具輸出成為已快取前綴的一部分。
此額外點會計入 AWS Bedrock 的每個請求快取檢查點限制。

相同的選項可以透過 Spring Boot 屬性進行配置：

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

當使用 Advisor（例如 RAG 上下文注入）時，您的系統提示詞可能由多個 `SystemMessage` 執行個體組成：靜態前綴（您的基礎指令）與動態後綴（由 Advisor 注入且每個請求都會變化的上下文）。

預設情況下，啟用 `SYSTEM_ONLY` 或 `SYSTEM_AND_TOOLS` 快取時，每個 `SystemMessage` 都會作為單獨的 `SystemContentBlock` 發出，且快取點會放置在**最後一個區塊之後**。
如果該內容的任何部分在請求之間發生變更，整個系統快取都會失效——導致每次請求都要付出 1.25 倍的快取寫入成本，而不是成本更低的快取讀取。

`multiBlockSystemCaching` 選項透過將快取點放置在**倒數第二個**系統區塊之後（即靜態前綴與動態後綴之間的邊界）來解決此問題，因此即使最後一個區塊隨意變更，靜態部分仍保持快取。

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

// 靜態系統提示詞（將被快取）
SystemMessage staticPrompt = new SystemMessage("You are an expert assistant...");
// 動態 RAG 上下文（由 Advisor 注入，每個請求都會變化）
SystemMessage dynamicContext = new SystemMessage("Relevant context: " + ragResults);

Prompt prompt = new Prompt(List.of(staticPrompt, dynamicContext, new UserMessage("...")), chatOptions);
```

這會產生形式為 `[text(static), cachePoint, text(dynamic)]` 的 Bedrock `system` 陣列，因此只有靜態前綴參與快取索引鍵的計算。

::: info
如果僅存在單個 `SystemMessage`，快取點會放置在該單個區塊之後（與預設行為相同）。
`multiBlockSystemCaching` 選項僅在有兩個或更多系統訊息時才會變更放置位置。
:::

::: warning
訊息順序至關重要。快取點一律放置在倒數第二個系統區塊之後，因此在訊息清單中，靜態內容必須位於動態內容之前。如果您將基礎指令註冊為第一個 `SystemMessage`，並讓 Advisor 在其後附加動態上下文，這種順序會自然得到滿足。
:::

#### 使用 ChatClient 流暢 API {#_using_chatclient_fluent_api}

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .system("You are an expert document analyst...")
    .user("Analyze this large document: " + document)
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
            .build())
        .build())
    .call()
    .content();
```

### 使用範例 {#_usage_example}

以下是展示提示詞快取及成本追蹤的完整範例：

```java
// 建立將被多次重複使用的系統內容
String largeSystemPrompt = "You are an expert software architect specializing in distributed systems...";
// （請確保其達到 1024+ 個權杖以使快取生效）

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

// 從元資料中存取與快取相關的權杖使用量
Integer cacheWrite1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite1);
System.out.println("Cache read tokens: " + cacheRead1);

// 使用相同系統提示詞的第二次請求 - 從快取中讀取
ChatResponse secondResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),  // 相同提示詞 - 快取命中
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

### 權杖使用量追蹤 {#_token_usage_tracking}

AWS Bedrock 透過回應提供特定於快取的指標。
快取指標可透過兩種方法存取：

#### 原生 Usage 物件（建議用於可觀察性） {#_native_usage_object_recommended_for_observability}

對於可觀察性處理常式與指標收集，請透過原生 `TokenUsage` 物件存取快取指標：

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

#### 元資料 Map（向後相容） {#_metadata_map_backward_compatible}

為了向後相容，快取指標亦可透過元資料 Map 取得：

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

- `cacheWriteInputTokens`：傳回建立快取項目時所使用的權杖數量
- `cacheReadInputTokens`：傳回從現有快取項目讀取的權杖數量

當您第一次傳送快取的提示詞時：
- `cacheWriteInputTokens` 將大於 0
- `cacheReadInputTokens` 將為 0

當您再次傳送相同的快取提示詞時（在 5 分鐘 TTL 內）：
- `cacheWriteInputTokens` 將為 0
- `cacheReadInputTokens` 將大於 0

### 實際應用案例 {#_real_world_use_cases}

#### 法律文件分析 {#_legal_document_analysis}

透過在多個問題之間快取文件內容，高效分析大型法律合約或合規文件：

```java
// 載入法律合約（PDF 或文字檔）
String legalContract = loadDocument("merger-agreement.pdf"); // 約 3000 個權杖

// 具備法律專業知識的系統提示詞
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
            new SystemMessage(legalSystemPrompt), // 相同內容 - 快取命中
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

在快取審查準則的同時，以一致的審查標準處理多個程式碼檔案：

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
                new SystemMessage(reviewGuidelines), // 在所有審查中快取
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

// 準則在第一次請求後被快取，後續審查速度更快且成本更低
```

#### 搭配知識庫的客戶支援 {#_customer_support_with_knowledge_base}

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
    """ + loadProductDocs(); // 約 2500 個權杖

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

// 知識庫在所有客戶查詢中被快取
// 多位支援服務人員可以從相同的快取內容中受益
```

#### 多租戶 SaaS 應用程式 {#_multi_tenant_saas_application}

在跨不同租戶快取共用工具定義的同時，依每個租戶自訂系統提示詞：

```java
// 共用工具定義（快取一次，供所有租戶使用）
List<FunctionToolCallback> sharedTools = createLargeToolRegistry(); // 約 2000 個權杖

// 租戶特定配置
@Service
public class MultiTenantAIService {

    public String processRequest(String tenantId, String userQuery) {
        // 載入租戶專屬的系統提示詞（依租戶而異）
        String tenantPrompt = loadTenantSystemPrompt(tenantId);

        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage(tenantPrompt), // 租戶專屬，不予快取
                    new UserMessage(userQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                        .build())
                    .toolCallbacks(sharedTools) // 共用工具 - 進行快取
                    .maxTokens(500)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// 工具僅快取一次，每個租戶取得自訂的系統提示詞
```

### 最佳實務 {#_best_practices}

1. ***選擇適當的策略***：

   - 使用 `SYSTEM_ONLY` 快取可重複使用的系統提示詞與指令（適用於所有模型）
   - 當您擁有大型且穩定的工具，但系統提示詞為動態時，使用 `TOOLS_ONLY`（僅限 Claude）
   - 當系統與工具皆龐大且穩定時，使用 `SYSTEM_AND_TOOLS`（僅限 Claude）
   - 針對多輪對話，將 `CONVERSATION_HISTORY` 與 ChatClient 記憶體搭配使用
   - 使用 `NONE` 明確停用快取

2. ***滿足權杖需求***：專注於快取滿足最小權杖需求的內容（大多數模型為 1024+ 個權杖）。
3. ***重複使用完全相同的內容***：提示詞內容完全相符時，快取效果最佳。
   即使是微小的變更也需要建立新的快取項目。
4. ***監控權杖使用量***：使用元資料指標追蹤快取效益：

   ```text
   Integer cacheWrite = (Integer) response.getMetadata().getMetadata().get("cacheWriteInputTokens");
   Integer cacheRead = (Integer) response.getMetadata().getMetadata().get("cacheReadInputTokens");
   if (cacheRead != null && cacheRead > 0) {
       System.out.println("Cache hit: " + cacheRead + " tokens saved");
   }
   ```

5. ***策略性快取配置***：實作會根據您選擇的策略自動在最佳位置放置快取中斷點，確保符合 AWS Bedrock 的 4 個中斷點限制。
6. ***快取生命週期***：AWS Bedrock 快取具有預設的 5 分鐘 TTL（存活時間），但也支援 1 小時的 TTL 時長。
   每次快取存取都會重設計時器。
   這可以使用 `BedrockCacheOptions` 上的 `BedrockCacheTtl` 進行配置，或是透過 `spring.ai.bedrock.converse.chat.cache-options.ttl` 屬性設定。
7. ***模型相容性***：請注意特定於模型的限制：

   - ***Claude 模型***：支援所有快取策略
   - ***Amazon Nova 模型***：僅支援 `SYSTEM_ONLY` 和 `CONVERSATION_HISTORY`（不支援工具快取）

8. ***工具穩定性***：使用 `TOOLS_ONLY`、`SYSTEM_AND_TOOLS` 或 `CONVERSATION_HISTORY` 策略時，請確保工具維持穩定。
   變更工具定義會因為級聯失效而使所有下游快取中斷點失效。

### 快取失效與級聯行為 {#_cache_invalidation_and_cascade_behavior}

AWS Bedrock 遵循具有級聯失效特性的階層式快取模型：

***快取階層***：`Tools → System → Messages`

每個層級的變更會使該層級以及所有後續層級失效：

| 變更內容 | 工具快取 | 系統快取 | 訊息快取 |
| --- | --- | --- | --- |
| 工具 (Tools) | ❌ 失效 | ❌ 失效 | ❌ 失效 |
| 系統 (System) | ✅ 有效 | ❌ 失效 | ❌ 失效 |
| 訊息 (Messages) | ✅ 有效 | ✅ 有效 | ❌ 失效 |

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

// 請求 2：僅變更系統提示詞（工具相同）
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
// 結果：工具快取命中（重複使用），系統快取未命中（重新建立）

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
// 結果：兩個快取皆未命中（工具變更會使下游的所有項目失效）
```

### 實作細節 {#_implementation_details}

Spring AI 中的提示詞快取實作遵循以下重要設計原則：

1. ***策略性快取配置***：快取中斷點會根據所選策略自動放置在最佳位置，確保符合 AWS Bedrock 的 4 個中斷點限制。
2. ***提供者可移植性***：快取配置是透過 `BedrockChatOptions` 而非單獨的訊息進行，在不同 AI 提供者之間切換時保持相容性。
3. ***執行緒安全***：快取中斷點追蹤採用執行緒安全機制實作，以正確處理並行請求。
4. ***UNION 型別模式***：AWS SDK 使用 UNION 型別，其中快取點是作為獨立區塊而非屬性新增。
   這與直接的 API 做法不同，但能確保型別安全與 API 合規性。
5. ***增量快取***：`CONVERSATION_HISTORY` 策略在最後一則使用者訊息上放置快取中斷點，從而實現增量快取，讓每個對話輪次都建立在先前快取的前綴之上。

### 成本考量 {#_cost_considerations}

AWS Bedrock 提示詞快取的定價（估算值，依模型而異）：

- ***快取寫入***：比基礎輸入權杖貴約 25%
- ***快取讀取***：便宜約 90%（僅為基礎輸入權杖價格的 10%）
- ***損益平衡點***：僅需 1 次快取讀取即可節省成本

***成本計算範例***：

```java
// 系統提示詞：2000 個權杖
// 使用者問題：50 個權杖

// 未使用快取（5 次請求）：
// 成本：5 × (2000 + 50) = 10,250 個權杖（以基本費率計）

// 使用快取（5 次請求）：
// 請求 1：2000 個權杖 × 1.25 (快取寫入) + 50 = 2,550 個權杖
// 請求 2-5：4 × (2000 × 0.10 (快取讀取) + 50) = 4 × 250 = 1,000 個權杖
// 總計：2,550 + 1,000 = 等同於 3,550 個權杖

// 節省幅度：(10,250 - 3,550) / 10,250 = 節省 65% 成本
```

## 推理 {#_reasoning}

啟用延伸思考（extended thinking）時，回應是一個單一的 `Generation`，其訊息依 Bedrock 傳回的順序為每個 Converse 內容區塊包含一個 `MessagePart`：通常是 `ReasoningPart`，接著是 `TextPart` 以及任何 `ToolCallPart`。
因此，`getResult()` 會同時傳回推理、文字與工具呼叫。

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
        // 修訂（遮蔽）的推理沒有文字，只有重播時需傳遞的不透明有效負載
        System.out.println("Reasoning: " + reasoning.text());
    }
}
System.out.println("Answer: " + message.getText());
```

| 部分 | 有效負載 | 說明 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("bedrock", "signature", …)` | 位於 `text()` 中的帶簽名推理。有效負載是簽名，必須原封不動地重新重播。 |
| ***`ReasoningPart`（已遮蔽）*** | `OpaquePayload("bedrock", "redacted_content", …)` | Bedrock 保留未公開的推理，透過 `ConverseApiUtils.PAYLOAD_REDACTED_CONTENT` 有效負載種類識別。`text()` 為 `null`，有效負載資料為 Base64 編碼的遮蔽內容。 |
| ***`ReasoningPart`（未簽名）*** | *(無)* | 未附帶簽名傳回的推理，例如 OpenAI gpt-oss 模型。它會在不附帶簽名的情況下重新重播至 Bedrock。 |
| ***`TextPart`*** | *(無)* | 回答文字，亦可透過 `getText()` 組合取得。 |
| ***`ToolCallPart`*** | *(無)* | 工具呼叫，亦可透過 `getToolCalls()` 取得。 |

提供者與有效負載種類可作為 `ConverseApiUtils` 的 `BEDROCK_PROVIDER`、`PAYLOAD_SIGNATURE` 與 `PAYLOAD_REDACTED_CONTENT` 常數使用。
Bedrock 傳回的每個推理部分也都帶有設為 `bedrock` 的 `provider` 屬性（`MessagePart.PROVIDER_ATTRIBUTE`），這也是沒有有效負載的未簽名推理被辨識為 Bedrock 自有推理的方式。
其他內容區塊類型（例如引用）目前尚未對應至 part。

串流模式完整支援推理功能。
每個增量區塊（delta chunk）都帶有一個標記其所屬內容區塊索引的 part（請參閱 `StreamingParts`）：推理增量作為部分 `ReasoningPart` 到達，文字增量作為部分 `TextPart` 到達。
當區塊完成時，簽名將作為文字為空且帶有有效負載的部分 `ReasoningPart` 到達，而遮蔽的推理則作為一個完整的 `ReasoningPart` 到達。
工具使用在其區塊開始時宣布，其後續的每個輸入增量則作為非工具呼叫的部分 `ToolCallPart` 到達（請參閱[串流工具呼叫引數](../tools.md#streaming-tool-call-arguments)）。
回應的最後一個區塊攜帶完整的工具呼叫，以及任何區塊未完成的推理。
`MessageAggregator`（由 `ChatClient` 和 Advisor 使用）會從這些區塊中重建有序的 part，因此聚合後的訊息與非串流回應具有相同的形狀。

## 工具呼叫 {#_tool_calling}

`BedrockProxyChatModel` 支援工具呼叫。模型可以請求執行工具，但本身不會執行工具——由 Spring AI 負責處理執行。

對於大多數應用程式，請使用帶有自動註冊之 `ToolCallingAdvisor` 的 `ChatClient`——請參閱[工具呼叫](../tools.md)。對於您自行驅動迴圈的低階控制（例如將工具呼叫與提示詞快取結合時），請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

### 結合工具呼叫的推理 {#_reasoning_with_tool_calls}

當啟用延伸思考且模型決定呼叫工具時，該回應中帶有簽名的推理部分會自動保存，並在後續請求中與工具結果一起重播。
Amazon Bedrock 要求這些推理區塊必須出現在重播中——遺漏它們將導致 API 錯誤。
助理訊息會依照 part 的順序重播，因此帶簽名的推理會保留在引導出的工具呼叫之前。

不需要特殊配置。
無論您使用自動管理的工具迴圈（帶有 `ToolCallingAdvisor` 的 `ChatClient`），還是透過 `ToolCallingManager` 手動驅動迴圈，Spring AI 在同步與串流模式下皆能透明地處理重播。
任何持有 Bedrock 推理部分的 `AssistantMessage` 都能正確重播，包含從保留訊息部分的聊天記憶體中還原的訊息。
由其他提供者產生的推理不會被重播，因為 Bedrock 會拒絕其無法驗證的推理。
未簽名的推理只有在其 `provider` 屬性表明由 Bedrock 產生時才會被重播，因此當對話歷程記錄在未保存 part 屬性的情況下被儲存或重建時，它將會遺失。

## 結構化輸出 {#structured-output}

AWS Bedrock 透過 JSON Schema 支援原生結構化輸出，確保模型產生的回應嚴格符合您指定的結構。
此功能適用於[支援的模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)，包括 Anthropic Claude 與 Amazon Nova。

### 搭配原生結構化輸出使用 ChatClient {#_using_chatclient_with_native_structured_output}

使用結構化輸出最簡單的方法是使用 `ChatClient` 高階 API 以及 `ENABLE_NATIVE_STRUCTURED_OUTPUT` advisor：

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .options(ToolCallingChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .build())
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

此方法會自動：

- 從您的 Java 類別產生 JSON 綱要（schema）
- 透過 AWS Bedrock 的 `OutputConfig` API 在 `BedrockChatOptions` 上設定 `outputSchema`
- 將 JSON 回應剖析為您指定的型別

### 直接使用 outputSchema {#_using_outputschema_directly}

若要進行更多控制，您可以直接在 `BedrockChatOptions` 上設定 JSON 綱要：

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
建構 `OutputConfig` 時，AWS Bedrock 結構化輸出在內部使用固定的綱要名稱 `response_schema`。
該綱要 JSON 會直接傳遞給 AWS SDK 的 `JsonSchemaDefinition`。
:::

如需更多資訊，請參閱[結構化輸出](../structured-output.md)文件。

## 多模態 {#_multimodal}

多模態（Multimodality）是指模型同時理解並處理來自各種來源資訊的能力，包括文字、圖片、影片、pdf、doc、html、md 以及更多資料格式。

Bedrock Converse API 支援多模態輸入，包含文字與圖片輸入，並能根據結合後的輸入產生文字回應。

您需要一個支援多模態輸入的模型，例如 Anthropic Claude 或 Amazon Nova 模型。

### 圖片 {#_images}

對於支援視覺多模態的[模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)（例如 Amazon Nova、Anthropic Claude、Llama 3.2），Bedrock Converse API 允許您在有效負載中包含多張圖片。這些模型可以分析傳入的圖片並回答問題、對圖片進行分類，以及根據提供的指令摘要圖片內容。

目前，Bedrock Converse 支援 MIME 類型為 `image/jpeg`、`image/png`、`image/gif` 與 `image/webp` 的 `base64` 編碼圖片。

Spring AI 的 `Message` 介面透過導入 `Media` 型別來支援多模態 AI 模型。
它包含訊息中媒體附件的資料與資訊，使用 Spring 的 `org.springframework.util.MimeType` 以及用於原始媒體資料的 `java.lang.Object`。

`UserMessage` 的各個部分依序傳送，每個部分各佔一個內容區塊。
使用 `text(…)` 和 `media(…)` 建構的訊息會在發送媒體之前先發送文字。
若要將媒體放置在文字之前或文字之間（Amazon Nova 建議將媒體放置在指令之前），請使用 parts 建構訊息：

```java
var userMessage = UserMessage.builder()
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .part(TextPart.of("Explain what do you see on this picture?"))
    .build();
```

空白文字部分不會被發送，因為 Converse API 會拒絕空的文字區塊。

以下為展示使用者文字與圖片結合的簡易程式碼範例：

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see on this picture?")
        .media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png")))
    .call()
    .content();

logger.info(response);
```

它將 `test.png` 圖片作為輸入：

![多模態測試圖片](/spring-ai/multimodal.test.png)

連同文字訊息 "Explain what do you see on this picture?"，並產生類似如下的回應：

```text
The image shows a close-up view of a wire fruit basket containing several pieces of fruit.
...
```

### 影片 {#_video}

[Amazon Nova 模型](https://docs.aws.amazon.com/nova/latest/userguide/modalities-video.html)允許您在有效負載中包含單一影片，影片可以採用 Base64 格式提供，也可以透過 Amazon S3 URI 提供。

目前，Bedrock Nova 支援 MIME 類型為 `video/x-matroska`、`video/quicktime`、`video/mp4`、`video/webm`、`video/x-flv`、`video/mpeg`、`video/x-ms-wmv` 與 `video/3gpp` 的影片。

Spring AI 的 `Message` 介面透過導入 `Media` 型別來支援多模態 AI 模型。
它包含訊息中媒體附件的資料與資訊，使用 Spring 的 `org.springframework.util.MimeType` 以及用於原始媒體資料的 `java.lang.Object`。

以下為展示使用者文字與影片結合的簡易程式碼範例：

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see in this video?")
        .media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4")))
    .call()
    .content();

logger.info(response);
```

它將 `test.video.mp4` 作為輸入：

![多模態測試影片](/spring-ai/test.video.jpeg)

連同文字訊息 "Explain what do you see in this video?"，並產生類似如下的回應：

```text
The video shows a group of baby chickens, also known as chicks, huddled together on a surface
...
```

### 文件 {#_documents}

對於某些模型，Bedrock 允許透過 Converse API 文件支援在有效負載中包含文件，文件可以位元組（bytes）的形式提供。
文件支援具有兩種不同的形式，如下所述：

- ***文字文件類型***（txt、csv、html、md 等），重點在於文字理解。這些使用案例包括根據文件的文字元素進行回答。
- ***媒體文件類型***（pdf、docx、xlsx），重點在於基於視覺的理解以回答問題。這些使用案例包括根據圖表、圖形等回答問題。

目前，Anthropic [PDF 支援 (Beta)](https://docs.anthropic.com/en/docs/build-with-claude/pdf-support) 與 Amazon Bedrock Nova 模型支援文件多模態。

以下為展示使用者文字與媒體文件結合的簡易程式碼範例：

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text(
            "You are a very professional document summarization specialist. Please summarize the given document.")
        .media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf")))
    .call()
    .content();

logger.info(response);
```

它將 `spring-ai-reference-overview.pdf` 文件作為輸入：

![多模態測試 PNG](/spring-ai/test.pdf.png)

連同文字訊息 "You are a very professional document summarization specialist. Please summarize the given document."，並產生類似如下的回應：

```text
**Introduction:**
- Spring AI is designed to simplify the development of applications with artificial intelligence (AI) capabilities, aiming to avoid unnecessary complexity.
...
```

### 安全考量 {#_security_considerations}

當 `Media` 內容以指向 `http`/`https` 資源的 `String` 或 `java.net.URL` 提供時，`BedrockProxyChatModel` 會在轉發給 Amazon Bedrock 之前在伺服器端擷取位元組資料。
擷取由不受信任的呼叫者提供的 URL（例如，聊天使用者貼上的 URL）是典型的伺服器端請求偽造（SSRF）風險：在缺乏保護的情況下，應用程式伺服器可能會被迫連線至從未打算對外暴露的內部服務。

預設情況下，`BedrockProxyChatModel` 透過 `MediaFetcher` 進行擷取，該元件會封鎖對非全域可達位址的請求，包括回送（loopback）、連結本地（link-local）與私有使用範圍，以及較不常見的 IPv6 唯一本地位址（ULA）和 IPv4 電信級 NAT 空間。

::: warning
此封鎖清單屬於深度防禦措施，不能取代將擷取操作限制在已知良好主機的做法。
封鎖清單只能拒絕其已知的位址範圍，因此無法保證涵蓋所有目前或未來的非公開位址範圍。
如果您的應用程式接受來自不受信任使用者的媒體 URL，請為 `MediaFetcher` 配置明確的主機允許清單，而不是僅依賴封鎖清單。
:::

```java
MediaFetcher mediaFetcher = new MediaFetcher(Set.of("*.trusted-cdn.com", "images.example.com"));

BedrockProxyChatModel chatModel = BedrockProxyChatModel.builder()
    .bedrockRuntimeClient(runtimeClient)
    .bedrockRuntimeAsyncClient(asyncClient)
    .mediaFetcher(mediaFetcher)
    .build();
```

只有允許清單中的主機（完全相符或 `*.suffix` 萬用字元）才會被擷取；所有其他主機在發出任何網路請求之前都會被拒絕，無論封鎖清單原先是否允許。

## 範例控制器 {#_sample_controller}

建立一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-bedrock-converse` 新增至您的相依性中。

在 `src/main/resources` 下新增 `application.properties` 檔案：

```properties
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.timeout=10m
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}
# session token 僅在需要臨時憑據時使用
spring.ai.bedrock.aws.session-token=${AWS_SESSION_TOKEN}

spring.ai.bedrock.converse.chat.temperature=0.8
spring.ai.bedrock.converse.chat.top-k=15
```

以下是使用聊天模型的控制器範例：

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
    public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```