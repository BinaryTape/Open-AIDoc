# Ollama Chat

透過 [Ollama](https://ollama.ai/)，你可以在本機執行各種大型語言模型 (LLM) 並從中產生文字。
Spring AI 透過 `OllamaChatModel` API 支援 Ollama 的聊天補全功能。

::: tip
Ollama 也提供了相容於 OpenAI API 的端點。
[OpenAI API 相容性](#_openai_api_compatibility)章節說明了如何使用 [Spring AI OpenAI](./openai-chat.md) 連線至 Ollama 伺服器。
:::

## 前置需求 {#_prerequisites}

你首先需要存取 Ollama 執行個體。有幾種方式，包括：

- 在你的本機電腦上[下載並安裝 Ollama](https://ollama.com/download)。
- 透過 Testcontainers 設定並[執行 Ollama](../testcontainers.md)。

你可以從 [Ollama 模型庫](https://ollama.com/library)拉取要在應用程式中使用的模型：

```shellscript
ollama pull <model-name>
```

你也可以拉取數千個免費的 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)：

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

或者，你可以啟用自動下載所需模型的選項：[自動拉取模型](#auto-pulling-models)。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置、starter 模組的構件名稱發生了重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Ollama 聊天整合提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 或 Gradle `build.gradle` 建構檔中：

::: code-group

```xml [Maven]
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```

:::

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建構檔中。
:::

### 基本屬性 {#_base_properties}

前綴 `spring.ai.ollama` 是用來設定與 Ollama 連線的屬性前綴。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.ollama.base-url

</td>
<td>

Ollama API 伺服器運行的基底 URL。

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

以下是用於初始化 Ollama 整合與[自動拉取模型](#auto-pulling-models)的屬性。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.pull-model-strategy

</td>
<td>

是否在啟動時拉取模型以及拉取方式。

</td>
<td>

`never`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.timeout

</td>
<td>

等待模型拉取的逾時時間。

</td>
<td>

`5m`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.max-retries

</td>
<td>

模型拉取操作的重試上限次數。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.chat.include

</td>
<td>

是否在初始化任務中包含此類型的模型。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.chat.additional-models

</td>
<td>

除透過預設屬性設定的模型外，其他要在初始化時額外載入的模型。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 聊天屬性 {#_chat_properties}

::: info
聊天自動配置的啟用與停用現在透過前綴為 `spring.ai.model.chat` 的頂層屬性來設定。

若要啟用：spring.ai.model.chat=ollama（預設為啟用）

若要停用：spring.ai.model.chat=none（或任何不符合 ollama 的值）

此變更是為了支援多模型設定。
:::

前綴 `spring.ai.ollama.chat` 是用於設定 Ollama 聊天模型的屬性前綴。
它包含 Ollama 請求的（進階）參數，例如 `model`、`keep-alive` 和 `format`，以及 Ollama 模型 `options` 屬性。

以下是 Ollama 聊天模型的進階請求參數：

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.enabled（已移除且不再有效）

</td>
<td>

啟用 Ollama 聊天模型。

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.model.chat

</td>
<td>

啟用 Ollama 聊天模型。

</td>
<td>

ollama

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.model

</td>
<td>

要使用的[支援模型](https://github.com/ollama/ollama?tab=readme-ov-file#model-library)名稱。

</td>
<td>

mistral

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.format

</td>
<td>

傳回回應的格式。接受 `"json"`（任意 JSON 結構）或 JSON Schema 物件（強制規範結構）。詳情請參閱[結構化輸出](#_structured_outputs)。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.keep_alive

</td>
<td>

控制請求完成後模型在記憶體中保留載入的時間。

</td>
<td>

5m

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.think

</td>
<td>

控制模型是否在給出最終答案前輸出其推理追蹤過程。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

其餘的 `options` 屬性基於 [Ollama 有效參數與值](https://github.com/ollama/ollama/blob/main/docs/modelfile.md#valid-parameters-and-values)與 [Ollama Types](https://github.com/ollama/ollama/blob/main/api/types.go)。預設值則基於 [Ollama Types 預設值](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364)。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.numa

</td>
<td>

是否使用 NUMA。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-ctx

</td>
<td>

設定用於產生下一個 Token 的上下文視窗大小。

</td>
<td>

2048

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-batch

</td>
<td>

Prompt 處理的最大批次大小。

</td>
<td>

512

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-gpu

</td>
<td>

傳送到 GPU 的層數。在 macOS 上預設為 1 以啟用 Metal 支援，0 為停用。此處的 1 表示動態設定 NumGPU。

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.main-gpu

</td>
<td>

使用多個 GPU 時，此選項控制哪個 GPU 用於處理小型張量（因跨所有 GPU 分割計算的開銷不划算）。該 GPU 將使用略多的 VRAM 來儲存暫存結果的臨時緩衝區。

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.low-vram

</td>
<td>

-

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.f16-kv

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.logits-all

</td>
<td>

傳回所有 Token 的 Logits，而不僅僅是最後一個。若要讓補全傳回 logprobs，必須設為 true。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.vocab-only

</td>
<td>

僅載入詞彙表，不載入權重。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.use-mmap

</td>
<td>

預設情況下，模型會對應到記憶體中，這允許系統僅在需要時載入模型的必要部分。然而，若模型大於你的 RAM 總量，或系統可用記憶體不足，使用 mmap 可能會增加換頁（pageout）的風險，進而對效能產生負面影響。停用 mmap 會導致載入時間變慢，但如果未使用 mlock，則可能減少換頁。請注意，如果模型大於 RAM 總量，關閉 mmap 將導致模型完全無法載入。

</td>
<td>

null

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.use-mlock

</td>
<td>

將模型鎖定在記憶體中，防止其在記憶體對應時被交換（swapped out）。這可以提升效能，但會犧牲記憶體對應的部分優勢，需要更多 RAM 才能執行，且隨著模型載入至 RAM，可能會拖慢載入時間。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-thread

</td>
<td>

設定計算期間使用的執行緒數。預設情況下，Ollama 會偵測此項以獲得最佳效能。建議將此值設定為系統擁有的實體 CPU 核心數（而非邏輯核心數）。0 = 讓執行階段決定。

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-keep

</td>
<td>

-

</td>
<td>

4

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.seed

</td>
<td>

設定用於產生的隨機種子。將此設定為特定數字將使模型針對相同的 Prompt 產生相同的文字。

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-predict

</td>
<td>

產生文字時預測的最大 Token 數。（-1 = 無限產生，-2 = 填滿上下文）

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.top-k

</td>
<td>

降低產生無意義內容的機率。較高的值（例如 100）會給出更多樣化的答案，而較低的值（例如 10）則較為保守。

</td>
<td>

40

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.top-p

</td>
<td>

與 top-k 搭配使用。較高的值（例如 0.95）會產生更多樣化的文字，而較低的值（例如 0.5）會產生更聚焦且保守的文字。

</td>
<td>

0.9

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.min-p

</td>
<td>

top_p 的替代方案，旨在確保品質與多樣性之間的平衡。參數 p 表示考慮某個 Token 的最低機率（相對於最可能 Token 的機率）。例如，當 p=0.05 且最可能 Token 的機率為 0.9 時，數值小於 0.045 的 Logits 將被篩選掉。

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.tfs-z

</td>
<td>

無尾取樣（Tail-free sampling）用於減少輸出中較不可能出現的 Token 的影響。較高的值（例如 2.0）會更大幅度地降低影響，而值為 1.0 則會停用此設定。

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.typical-p

</td>
<td>

-

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.repeat-last-n

</td>
<td>

設定模型向前回顧多遠以防止重複。（預設值：64，0 = 停用，-1 = num_ctx）

</td>
<td>

64

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.temperature

</td>
<td>

模型的溫度。提高溫度會使模型回答得更有創意。

</td>
<td>

0.8

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.repeat-penalty

</td>
<td>

設定對重複項懲罰的強度。較高的值（例如 1.5）會更強烈地懲罰重複，而較低的值（例如 0.9）則較為寬鬆。

</td>
<td>

1.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.presence-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.frequency-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat

</td>
<td>

啟用 Mirostat 取樣以控制困惑度（perplexity）。（預設值：0，0 = 停用，1 = Mirostat，2 = Mirostat 2.0）

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat-tau

</td>
<td>

控制輸出的連貫性與多樣性之間的平衡。較低的值會產生更聚焦且連貫的文字。

</td>
<td>

5.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat-eta

</td>
<td>

影響演算法對產生文字回饋的回應速度。較低的學習率會導致調整速度較慢，而較高的學習率會使演算法反應更靈敏。

</td>
<td>

0.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.penalize-newline

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.stop

</td>
<td>

設定要使用的停止序列。當遇到此模式時，LLM 將停止產生文字並傳回。可透過在 modelfile 中指定多個獨立的停止參數來設定多個停止模式。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.tool-callbacks

</td>
<td>

要向 ChatModel 註冊的 Tool Callbacks。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: tip
所有以 `spring.ai.ollama.chat` 為前綴的屬性，都可以在執行階段透過在 `Prompt` 呼叫中加入特定請求的[執行階段選項](#chat-options)來予以覆寫。
:::

## 執行階段選項 {#chat-options}

[OllamaChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) 類別提供了模型配置，例如要使用的模型、溫度、思考模式等。

::: warning
`OllamaOptions` 類別已被棄用。請改為在聊天模型中使用 `OllamaChatOptions`，在嵌入模型中使用 `OllamaEmbeddingOptions`。這些新類別提供了型別安全且專屬於特定模型的配置選項。
:::

在啟動時，可以使用 `OllamaChatModel(api, options)` 建構函式或 `spring.ai.ollama.chat.*` 屬性來設定預設選項。

在執行階段，你可以透過向 `Prompt` 呼叫新增特定請求的新選項來覆寫預設選項。
例如，為特定請求覆寫預設模型與溫度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_1)
            .temperature(0.4)
            .build()
    ));
```

::: tip
除了模型專屬的 [OllamaChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) 之外，你還可以使用透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的可攜式 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體。
:::

## 自動拉取模型 {#auto-pulling-models}

當模型在你的 Ollama 執行個體中不存在時，Spring AI Ollama 可以自動拉取模型。
此功能對於開發和測試，以及將應用程式部署到新環境特別有用。

::: tip
你也可以依名稱拉取數千個免費的 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
:::

拉取模型有三種策略：

- `always`（定義於 `PullModelStrategy.ALWAYS`）：一律拉取模型，即使模型已存在。適用於確保使用的是最新版本的模型。
- `when_missing`（定義於 `PullModelStrategy.WHEN_MISSING`）：僅在模型不存在時才拉取模型。這可能會導致使用較舊版本的模型。
- `never`（定義於 `PullModelStrategy.NEVER`）：絕不自動拉取模型。

::: danger
由於下載模型時可能產生延遲，不建議在實際環境中使用自動拉取。相反地，建議事先評估並預先下載所需的模型。
:::

所有透過配置屬性和預設選項定義的模型，都可以在啟動時自動拉取。
你可以使用配置屬性來設定拉取策略、逾時時間與最大重試次數：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        timeout: 60s
        max-retries: 1
```

::: danger
在所有指定的模型於 Ollama 中就緒之前，應用程式將不會完成初始化。根據模型大小與網路連線速度，這可能會大幅拖慢應用程式的啟動時間。
:::

你可以在啟動時初始化額外的模型，這對於在執行階段動態使用的模型非常有用：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          additional-models:
            - llama3.2
            - qwen2.5
```

若你只想對特定類型的模型套用拉取策略，可以從初始化任務中排除聊天模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          include: false
```

此設定會將拉取策略套用至除聊天模型以外的所有模型。

## 工具呼叫 (Tool Calling) {#_tool_calling}

`OllamaChatModel` 支援工具呼叫。模型可以請求執行工具，但不會自行執行工具 —— 而是由 Spring AI 負責處理執行。

::: tip
你需要 Ollama 0.2.8 或更新版本才能使用工具呼叫，且需要 Ollama 0.4.6 或更新版本才能在串流模式中使用。
:::

對於大多數應用程式，請使用帶有自動註冊 `ToolCallingAdvisor` 的 `ChatClient` —— 請參閱[工具呼叫](../tools.md)。若要自行控制循環的高級控制，請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

## 思考模式（推理） {#_thinking_mode_reasoning}

Ollama 支援推理模型的思考模式，這些模型可以在提供最終答案之前輸出其內部推理過程。此功能適用於 Qwen3、DeepSeek-v3.1、DeepSeek R1 和 GPT-OSS 等模型。

::: tip
思考模式有助於你理解模型的推理過程，並能提升複雜問題的回答品質。
:::

::: warning
**預設行為 (Ollama 0.12+)**：具備思考能力之模型（例如 `qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1`）在未明確設定 think 選項時，**預設會自動啟用思考**。標準模型（例如 `qwen2.5:*`、`llama3.2`）預設不會啟用思考。若要明確控制此行為，請使用 `.enableThinking()` 或 `.disableThinking()`。
:::

### 啟用思考模式 {#_enabling_thinking_mode}

大多數模型（Qwen3、DeepSeek-v3.1、DeepSeek R1）支援簡單的布林值啟用/停用：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "How many letter 'r' are in the word 'strawberry'?",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

// Access the thinking process
String thinking = response.getResult().getMetadata().get("thinking");
String answer = response.getResult().getOutput().getText();
```

你也可以明確停用思考：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What is 2+2?",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .disableThinking()
            .build()
    ));
```

### 思考層級（僅限 GPT-OSS） {#_thinking_levels_gpt_oss_only}

GPT-OSS 模型需要明確指定思考層級，而非布林值：

```java
// Low thinking level
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate a short headline",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkLow()
            .build()
    ));

// Medium thinking level
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this dataset",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkMedium()
            .build()
    ));

// High thinking level
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex problem",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkHigh()
            .build()
    ));
```

### 存取思考內容 {#_accessing_thinking_content}

思考內容可在回應元資料中取得：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Calculate 17 × 23",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .enableThinking()
            .build()
    ));

// Get the reasoning process
String thinking = response.getResult().getMetadata().get("thinking");
System.out.println("Reasoning: " + thinking);
// Output: "17 × 20 = 340, 17 × 3 = 51, 340 + 51 = 391"

// Get the final answer
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
// Output: "The answer is 391"
```

### 結合思考進行串流 {#_streaming_with_thinking}

思考模式同樣支援串流回應：

```java
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt(
        "Explain quantum entanglement",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

stream.subscribe(response -> {
    String thinking = response.getResult().getMetadata().get("thinking");
    String content = response.getResult().getOutput().getText();

    if (thinking != null && !thinking.isEmpty()) {
        System.out.println("[Thinking] " + thinking);
    }
    if (content != null && !content.isEmpty()) {
        System.out.println("[Response] " + content);
    }
});
```

::: info
當思考功能被停用或未設定時，`thinking` 元資料欄位將為 null 或空值。
:::

## 多模態 {#_multimodal}

多模態是指模型能夠同時理解和處理來自各種來源的資訊，包含文字、圖像、音訊和其他資料格式。

Ollama 中支援多模態的部分模型包含 [LLaVA](https://ollama.com/library/llava) 和 [BakLLaVA](https://ollama.com/library/bakllava)（請參閱[完整清單](https://ollama.com/search?c=vision)）。
如需更多詳細資訊，請參閱 [LLaVA: Large Language and Vision Assistant](https://llava-vl.github.io/)。

Ollama [Message API](https://github.com/ollama/ollama/blob/main/docs/api.md#parameters-1) 提供了一個 "images" 參數，可在訊息中納入 base64 編碼的圖像清單。

Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 介面透過引進 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型別來支援多模態 AI 模型。
該型別包含訊息中媒體附件的資料與詳細資訊，使用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 來處理原始媒體資料。

以下是節錄自 [OllamaChatModelMultimodalIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/test/java/org/springframework/ai/ollama/OllamaChatModelMultimodalIT.java) 的簡易程式碼範例，說明了使用者文字與圖像的結合。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OllamaChatOptions.builder().model(OllamaModel.LLAVA)).build());
```

此範例顯示模型以 `multimodal.test.png` 圖像作為輸入：

![Multimodal Test Image](/spring-ai/multimodal.test.png)

搭配文字訊息 "Explain what do you see on this picture?"，並產生如下的回應：

```text
The image shows a small metal basket filled with ripe bananas and red apples. The basket is placed on a surface,
which appears to be a table or countertop, as there's a hint of what seems like a kitchen cabinet or drawer in
the background. There's also a gold-colored ring visible behind the basket, which could indicate that this
photo was taken in an area with metallic decorations or fixtures. The overall setting suggests a home environment
where fruits are being displayed, possibly for convenience or aesthetic purposes.
```

## 結構化輸出 {#_structured_outputs}

Ollama 提供了自訂的[結構化輸出](https://ollama.com/blog/structured-outputs) API，確保你的模型產生的回應嚴格符合你提供的 `JSON Schema`。
除了 Spring AI 原有且與模型無關的[結構化輸出](../structured-output.md)之外，這些 API 還提供了更高的控制度和精確度。

### 結構化輸出的兩種模式 {#_two_modes_for_structured_output}

Ollama 透過 `format` 參數支援兩種不同的結構化輸出模式：

1. ***簡易 "json" 格式***：指示 Ollama 傳回任何有效的 JSON 結構（不可預測的結構定義）
2. ***JSON Schema 格式***：指示 Ollama 傳回符合特定結構定義的 JSON（可預測的結構）

#### 簡易 "json" 格式 {#_simple_json_format}

當你想要 JSON 輸出但不需要特定結構時使用：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .format("json")  // Any valid JSON
            .build()
    ));
```

模型可以傳回其選擇的任何 JSON 結構：

```json
["France", "Germany", "Italy"]
// or
{"countries": ["France", "Germany", "Italy"]}
// or
{"data": {"european_countries": ["France", "Germany", "Italy"]}}
```

#### JSON Schema 格式（建議於實際環境中使用） {#_json_schema_format_recommended_for_production}

當你需要保證且可預測的結構時使用：

```java
String jsonSchema = """
{
    "type": "object",
    "properties": {
        "countries": {
            "type": "array",
            "items": { "type": "string" }
        }
    },
    "required": ["countries"]
}
""";

ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .outputSchema(jsonSchema)  // Enforced schema
            .build()
    ));
```

模型***必須***傳回完全相符的結構：

```json
{"countries": ["France", "Germany", "Italy"]}
```

### 設定 {#_configuration}

Spring AI 允許你使用 `OllamaChatOptions` 建構器以程式化方式設定回應格式。

#### 透過 Chat Options Builder 使用 JSON Schema {#_using_the_chat_options_builder_with_json_schema}

你可以使用 `OllamaChatOptions` 建構器以程式化方式設定回應格式：

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "steps": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "explanation": { "type": "string" },
                            "output": { "type": "string" }
                        },
                        "required": ["explanation", "output"],
                        "additionalProperties": false
                    }
                },
                "final_answer": { "type": "string" }
            },
            "required": ["steps", "final_answer"],
            "additionalProperties": false
        }
        """;

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_2.getName())
            .outputSchema(jsonSchema)  // Pass JSON Schema as string
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
```

#### 與 BeanOutputConverter 工具整合 {#_integrating_with_beanoutputconverter_utilities}

你可以利用現有的 [BeanOutputConverter](../structured-output/converters.md#_bean_output_converter) 工具，自動從領域物件產生 JSON Schema，並在隨後將結構化回應轉換為特定領域的執行個體：

```java
record MathReasoning(
    @JsonProperty(required = true, value = "steps") Steps steps,
    @JsonProperty(required = true, value = "final_answer") String finalAnswer) {

    record Steps(
        @JsonProperty(required = true, value = "items") Items[] items) {

        record Items(
            @JsonProperty(required = true, value = "explanation") String explanation,
            @JsonProperty(required = true, value = "output") String output) {
        }
    }
}

var outputConverter = new BeanOutputConverter<>(MathReasoning.class);

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_2.getName())
            .outputSchema(outputConverter.getJsonSchema())  // Get JSON Schema as string
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
```

::: info
請確保使用 `@JsonProperty(required = true,&#8230;&#8203;)` 註解，以便產生的結構定義能準確地將欄位標記為 `required`。
雖然這對 JSON Schema 是選填的，但建議加入以確保結構化回應能正確運作。
:::

### API 方法：`.format()` 與 `.outputSchema()` {#_api_methods_format_vs_outputschema}

Spring AI 提供兩種設定結構化輸出的方法：

| 方法 | 使用案例 | 範例 |
| --- | --- | --- |
| `.format("json")` | 簡易 JSON 模式 - 任意結構 | `.format("json")` |
| `.outputSchema(jsonSchemaString)` | JSON Schema 模式 - 強制規範結構 | `.outputSchema("{\"type\":\"object\",…}")` |
| `.format(mapObject)` | JSON Schema 模式 - 替代 API | `.format(new JsonMapper().readValue(schema, Map.class))` |

::: tip
在大多數使用案例中，若需 JSON Schema 驗證請使用 `.outputSchema(jsonSchemaString)`，若需簡易 JSON 輸出請使用 `.format("json")`。
系統亦支援 `.format(Map)` 方式，但需要手動剖析 JSON。
:::

## OpenAI API 相容性 {#_openai_api_compatibility}

Ollama 相容於 OpenAI API，你可以使用 [Spring AI OpenAI](./openai-chat.md) 用戶端與 Ollama 通訊並使用工具。
為此，你需要將 OpenAI 基底 URL 設定為你的 Ollama 執行個體：`spring.ai.openai.chat.base-url=http://localhost:11434/v1` 並選取提供的 Ollama 模型之一：`spring.ai.openai.chat.model=mistral`。

::: tip
在搭配 Ollama 使用 OpenAI 用戶端時，你可以使用 [`extraBody` 選項](./openai-chat.md#openai-compatible-servers)傳遞 Ollama 特有的參數（例如 `top_k`、`repeat_penalty`、`num_predict`）。
這使你在使用 OpenAI 用戶端的同時，仍能充分發揮 Ollama 的所有功能。
:::

![Ollama OpenAI API compatibility](/spring-ai/spring-ai-ollama-over-openai.jpg)

### 透過 OpenAI 相容性存取推理內容 {#_reasoning_content_via_openai_compatibility}

Ollama 的 OpenAI 相容端點為具備思考能力之模型（例如 `qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1`）支援 `reasoning_content` 欄位。
當搭配 Ollama 使用 Spring AI OpenAI 用戶端時，模型的推理過程會被自動擷取，並可透過回應元資料取得。

::: info
這是使用 Ollama 原生思考模式 API（如上方[思考模式（推理）](#_thinking_mode_reasoning)中所述）的另一種選擇。
這兩種方法都適用於 Ollama 的思考模型，但 OpenAI 相容端點使用 `reasoning_content` 欄位名稱而非 `thinking`。
:::

以下是透過 OpenAI 用戶端從 Ollama 存取推理內容的範例：

```java
// Configure Spring AI OpenAI client to point to Ollama
@Configuration
class OllamaConfig {
    @Bean
    OpenAiChatModel ollamaChatModel() {
        return OpenAiChatModel.builder()
            .options(OpenAiChatOptions.builder()
                .baseUrl("http://localhost:11434/v1")
                .apiKey("ollama")
                .model("deepseek-r1")  // or qwen3, deepseek-v3.1, etc.
                .build())
            .build();
    }
}

// Use the model with thinking-capable models
ChatResponse response = chatModel.call(
    new Prompt("How many letter 'r' are in the word 'strawberry'?"));

// Access the reasoning process from metadata
String reasoning = response.getResult().getMetadata().get("reasoningContent");
if (reasoning != null && !reasoning.isEmpty()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning);
}

// Get the final answer
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
```

::: tip
Ollama (0.12+) 中的具思考能力模型在透過 OpenAI 相容端點存取時，會自動啟用思考模式。
推理內容會自動被擷取，無需額外配置。
:::

有關透過 Spring AI OpenAI 使用 Ollama 的範例，請查看 [OllamaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/OllamaWithOpenAiChatModelIT.java) 測試。

## HuggingFace 模型 {#_huggingface_models}

Ollama 開箱即可存取所有 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 聊天模型。
你可以依名稱拉取其中的任何模型：`ollama pull hf.co/<username>/<model-repository>` 或設定自動拉取策略：[自動拉取模型](#auto-pulling-models)：

```
spring.ai.ollama.chat.model=hf.co/bartowski/gemma-2-2b-it-GGUF
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.chat.model`：指定要使用的 [Hugging Face GGUF 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
- `spring.ai.ollama.init.pull-model-strategy=always`：（選填）在啟動時啟用自動模型拉取。
  在實際環境中，你應該預先下載模型以避免延遲：`ollama pull hf.co/bartowski/gemma-2-2b-it-GGUF`。

## 控制器範例 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-ollama` 加入你的 pom（或 gradle）相依項中。

在 `src/main/resources` 目錄下新增一個 `application.yaml` 檔案，以啟用並設定 Ollama 聊天模型：

```yaml
spring:
  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        options:
          model: mistral
          temperature: 0.7
```

::: tip
請將 `base-url` 替換為你的 Ollama 伺服器 URL。
:::

這將建立一個可注入至你的類別中的 `OllamaChatModel` 實作。
以下是一個使用聊天模型產生文字的簡易 `@RestController` 類別範例。

```java
@RestController
public class ChatController {

    private final OllamaChatModel chatModel;

    @Autowired
    public ChatController(OllamaChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }

}
```

## 手動設定 {#_manual_configuration}

如果你不想使用 Spring Boot 自動配置，可以在應用程式中手動配置 `OllamaChatModel`。
[OllamaChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/OllamaChatModel.java) 實作了 `ChatModel` 與 `StreamingChatModel`，並使用[低階 OllamaApi 用戶端](#low-level-api)連線至 Ollama 服務。

若要使用它，請將 `spring-ai-ollama` 相依性新增至專案的 Maven `pom.xml` 或 Gradle `build.gradle` 建構檔中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-ollama'
}
```

:::

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建構檔中。
:::

::: tip
`spring-ai-ollama` 相依性也提供了對 `OllamaEmbeddingModel` 的存取支援。
有關 `OllamaEmbeddingModel` 的更多資訊，請參閱 [Ollama 嵌入模型](../embeddings/ollama-embeddings.html)章節。
:::

接下來，建立一個 `OllamaChatModel` 執行個體，並使用它發送文字產生的請求：

```java
var ollamaApi = OllamaApi.builder().build();

var chatModel = OllamaChatModel.builder()
                    .ollamaApi(ollamaApi)
                    .options(
                        OllamaChatOptions.builder()
                            .model(OllamaModel.MISTRAL)
                            .temperature(0.9)
                            .build())
                    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// Or with streaming responses
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OllamaChatOptions` 為所有聊天請求提供配置資訊。

## 低階 OllamaApi 用戶端 {#low-level-api}

[OllamaApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaApi.java) 為 Ollama 聊天補全 API [Ollama Chat Completion API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-a-chat-completion) 提供了一個輕量級的 Java 用戶端。

下列類別圖說明了 `OllamaApi` 的聊天介面與構成元素：

![OllamaApi Chat Completion API Diagram](/spring-ai/ollama-chat-completion-api.jpg)

::: info
`OllamaApi` 屬於低階 API，不建議直接使用。請改為使用 `OllamaChatModel`。
:::

以下是示範如何以程式化方式使用該 API 的簡單程式碼片段：

```java
OllamaApi ollamaApi = new OllamaApi("YOUR_HOST:YOUR_PORT");

// Sync request
var request = ChatRequest.builder("orca-mini")
    .stream(false) // not streaming
    .messages(List.of(
            Message.builder(Role.SYSTEM)
                .content("You are a geography teacher. You are talking to a student.")
                .build(),
            Message.builder(Role.USER)
                .content("What is the capital of Bulgaria and what is the size? "
                        + "What is the national anthem?")
                .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build())
    .build();

ChatResponse response = this.ollamaApi.chat(this.request);

// Streaming request
var request2 = ChatRequest.builder("orca-mini")
    .ttream(true) // streaming
    .messages(List.of(Message.builder(Role.USER)
        .content("What is the capital of Bulgaria and what is the size? " + "What is the national anthem?")
        .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build().toMap())
    .build();

Flux<ChatResponse> streamingResponse = this.ollamaApi.streamingChat(this.request2);
```