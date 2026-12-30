# Ollama 聊天

透過 [Ollama](https://ollama.ai/)，你可以在本機執行各種大型語言模型 (LLM) 並從中產生文字。
Spring AI 透過 `OllamaChatModel` API 支援 Ollama 的聊天補全功能。

::: tip
Ollama 也提供了與 OpenAI API 相容的端點。
[OpenAI API 相容性](#_openai_api_compatibility)章節說明了如何使用 [Spring AI OpenAI](../openai/chat.md) 連線至 Ollama 伺服器。
:::

## 前置需求 {#_prerequisites}

你首先需要存取一個 Ollama 執行個體。
有幾種選項，包含以下方式：

- 在你的本機電腦上[下載並安裝 Ollama](https://ollama.com/download)。
- 透過 Testcontainers [設定並執行 Ollama](../../../evaluation/testcontainers.md)。

你可以從 [Ollama 模型庫](https://ollama.com/library)拉取想要在應用程式中使用的模型：

```shellscript
ollama pull <model-name>
```

你也可以拉取數千個免費的 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)：

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

或者，你可以啟用自動下載所需模型的選項：[自動拉取模型](#auto-pulling-models)。

## 自動設定 {#_auto_configuration}

Spring AI 為 Ollama 聊天整合提供了 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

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
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至建置檔案中。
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

Ollama API 伺服器執行的基底 URL。

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

以下是用於初始化 Ollama 整合以及[自動拉取模型](#auto-pulling-models)的屬性。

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

模型拉取操作的最大重試次數。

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

除了透過預設屬性配置的模型之外，額外要初始化的模型。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 聊天屬性 {#_chat_properties}

::: info
聊天自動設定的啟用與停用現在透過前綴為 `spring.ai.model.chat` 的頂層屬性進行配置。

若要啟用：spring.ai.model.chat=ollama（預設為啟用）

若要停用：spring.ai.model.chat=none（或任何不符合 ollama 的值）

進行此變更是為了支援多模型的配置。
:::

前綴 `spring.ai.ollama.chat` 是配置 Ollama 聊天模型的屬性前綴。
它包含 Ollama 請求（進階）參數，例如 `model`、`keep-alive` 和 `format`，以及 Ollama 模型 `options` 屬性。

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

要使用的[受支援模型](https://github.com/ollama/ollama?tab=readme-ov-file#model-library)名稱。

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

控制請求完成後模型保留在記憶體中的時間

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

控制模型是否在輸出最終答案之前產生其推理追蹤。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

其餘的 `options` 屬性基於 [Ollama 有效參數與值](https://docs.ollama.com/modelfile#valid-parameters-and-values)以及 [Ollama 型別](https://github.com/ollama/ollama/blob/main/api/types.go)。
預設值基於 [Ollama 型別預設值](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364)。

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

spring.ai.ollama.chat.use-numa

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

設定用於產生下一個 token 的上下文視窗大小。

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

提示詞處理的最大批次大小。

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

要傳送到 GPU 的層數。在 macOS 上預設為 1 以啟用 Metal 支援，0 表示停用。在此處設為 1 表示 NumGPU 應動態設定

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

使用多個 GPU 時，此選項控制哪個 GPU 用於處理小型張量（跨所有 GPU 分割運算的開銷不划算時）。該 GPU 將使用稍微多一些的 VRAM 來儲存暫存結果的暫存緩衝區。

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

傳回所有 token 的 logits，而不僅僅是最後一個。若要讓補全傳回 logprobs，必須設為 true。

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

預設情況下，模型會對應到記憶體中，這讓系統可以視需要只載入模型的必要部分。但是，如果模型大於你的 RAM 總量，或者系統的可用記憶體不足，使用 mmap 可能會增加換頁（pageout）的風險，對效能產生負面影響。停用 mmap 會導致載入時間變慢，但如果你未使用 mlock，則可以減少換頁。請注意，如果模型大於 RAM 總量，關閉 mmap 將完全無法載入模型。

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

將模型鎖定在記憶體中，防止其在記憶體對應時被置換出去。這可以提升效能，但會失去記憶體對應的一些優勢，因為執行時需要更多 RAM，且在模型載入至 RAM 時可能會減慢載入時間。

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

設定運算期間使用的執行緒數。預設情況下，Ollama 會偵測此項以獲得最佳效能。建議將此值設定為系統擁有的實體 CPU 核心數（而非邏輯核心數）。0 = 由執行時期決定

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

設定用於產生的隨機數種子。將此設定為特定數字將使模型對相同的提示詞產生相同的文字。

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

產生文字時要預測的最大 token 數。（-1 = 無限產生，-2 = 填滿上下文）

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

降低產生胡言亂語的機率。較高的值（例如 100）會給出更多樣化的答案，而較低的值（例如 10）會更加保守。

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

與 top-k 搭配使用。較高的值（例如 0.95）將導致更多樣化的文字，而較低的值（例如 0.5）將產生更聚焦且保守的文字。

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

top_p 的替代方案，旨在確保品質與多樣性之間的平衡。參數 p 代表 token 被考慮的最小機率（相對於最可能 token 的機率）。例如，若 p=0.05 且最可能 token 的機率為 0.9，則值小於 0.045 的 logits 都會被篩選掉。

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

Tail-free sampling 用於減少輸出中較不可能出現的 token 的影響。較高的值（例如 2.0）會進一步減少影響，而 1.0 的值會停用此設定。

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

設定模型往前查看多遠以防止重複。（預設：64，0 = 停用，-1 = num_ctx）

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

模型的溫度。增加溫度會使模型回答得更有創意。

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

設定懲罰重複的強度。較高的值（例如 1.5）會更強烈地懲罰重複，而較低的值（例如 0.9）會更寬鬆。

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

啟用 Mirostat 取樣以控制困惑度（perplexity）。（預設：0，0 = 停用，1 = Mirostat，2 = Mirostat 2.0）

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

控制輸出的連貫性與多樣性之間的平衡。較低的值將產生更聚焦且連貫的文字。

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

影響演算法對產生文字的回饋做出反應的速度。較低的學習率將導致調整變慢，而較高的學習率將使演算法反應更靈敏。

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

設定要使用的停止序列。遇到此模式時，LLM 將停止產生文字並返回。可以透過在 modelfile 中指定多個獨立的 stop 參數來設定多個停止模式。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: tip
所有前綴為 `spring.ai.ollama.chat` 的屬性，都可以在執行階段透過在 `Prompt` 呼叫中新增特定於請求的[執行階段選項](#chat-options)來覆寫。
:::

## 執行階段選項 {#chat-options}

[OllamaChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) 類別提供了模型配置，例如要使用的模型、溫度、思考模式等。

::: warning
`OllamaOptions` 類別已被移除。
聊天模型請使用 `OllamaChatOptions`，嵌入模型請使用 `OllamaEmbeddingOptions`。
:::

在啟動時，可以使用 `OllamaChatModel.builder().options(…)` 建構器方法或 `spring.ai.ollama.chat.*` 屬性來配置預設選項。

在執行階段，你可以透過在 `Prompt` 呼叫中新增特定於請求的新選項來覆寫預設選項。
例如，若要針對特定請求覆寫預設模型與溫度：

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
除了特定於模型的 [OllamaChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) 之外，你還可以使用透過 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 建立的可攜式 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 執行個體。
:::

## 自動拉取模型 {#auto-pulling-models}

當模型在你的 Ollama 執行個體中不可用時，Spring AI Ollama 可以自動拉取模型。
這項功能在開發和測試以及將應用程式部署到新環境時特別有用。

::: tip
你也可以依名稱拉取數千個免費的 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
:::

拉取模型有三種策略：

- `always`（定義於 `PullModelStrategy.ALWAYS`）：一律拉取模型，即使該模型已存在。
  有助於確保你使用的是最新版本的模型。
- `when_missing`（定義於 `PullModelStrategy.WHEN_MISSING`）：僅在模型不存在時才拉取模型。
  這可能會導致使用較舊版本的模型。
- `never`（定義於 `PullModelStrategy.NEVER`）：絕不自動拉取模型。

::: danger
由於下載模型可能會產生延遲，因此不建議在生產環境中使用自動拉取。
建議改為評估並提前預先下載必要的模型。
:::

透過設定屬性和預設選項定義的所有模型都可以在啟動時自動拉取。
你可以使用設定屬性來配置拉取策略、逾時時間以及最大重試次數：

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
在所有指定的模型於 Ollama 中可用之前，應用程式將不會完成其初始化。
根據模型大小和網際網路連線速度，這可能會顯著減慢應用程式的啟動時間。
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

如果你只想將拉取策略套用至特定類型的模型，可以從初始化任務中排除聊天模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          include: false
```

此設定會將拉取策略套用至除了聊天模型之外的所有模型。

## 工具呼叫 {#_tool_calling}

`OllamaChatModel` 支援工具呼叫。
模型可以請求執行工具，但本身不執行工具 — Spring AI 負責處理執行。

::: tip
你需要 Ollama 0.2.8 或更新版本才能使用工具呼叫，且需要 Ollama 0.4.6 或更新版本才能在串流模式中使用。
:::

對於大多數應用程式，請使用帶有自動註冊的 `ToolCallingAdvisor` 的 `ChatClient` — 請參閱[工具呼叫](../../../tools/index.md)。
對於由你自行驅動迴圈的低階控制，請參閱 [ChatModel 工具呼叫](../../../tools/chatmodel.md)。

## 思考模式（推理） {#_thinking_mode_reasoning}

Ollama 支援具備推理能力模型的思考模式，這些模型可以在提供最終答案之前輸出其內部推理過程。
此功能適用於 Qwen3、DeepSeek-v3.1、DeepSeek R1 和 GPT-OSS 等模型。

::: tip
思考模式有助於你理解模型的推理過程，並能提升針對複雜問題的回應品質。
:::

::: warning
**預設行為（Ollama 0.12+）**：當未明確設定 think 選項時，具備思考能力之模型（例如 `qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1`）**預設會自動啟用思考**。
標準模型（例如 `qwen2.5:*`、`llama3.2`）預設不會啟用思考。
若要明確控制此行為，請使用 `.enableThinking()` 或 `.disableThinking()`。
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

// 存取思考過程
String thinking = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .filter(Objects::nonNull)
    .collect(Collectors.joining());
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

GPT-OSS 模型需要明確的思考層級，而不是布林值：

```java
// 低思考層級
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate a short headline",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkLow()
            .build()
    ));

// 中思考層級
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this dataset",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkMedium()
            .build()
    ));

// 高思考層級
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

思考內容可透過助理訊息的 `ReasoningPart` 取得，即 `getOutput().getReasoning()`。
早期版本中的 `thinking` 中繼資料項目自 2.1.0 起已被棄用。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Calculate 17 × 23",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .enableThinking()
            .build()
    ));

// 取得推理過程
String thinking = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .filter(Objects::nonNull)
    .collect(Collectors.joining());
System.out.println("Reasoning: " + thinking);
// 輸出："17 × 20 = 340, 17 × 3 = 51, 340 + 51 = 391"

// 取得最終答案
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
// 輸出："The answer is 391"
```

### 結合思考的串流處理 {#_streaming_with_thinking}

思考模式也適用於串流回應：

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
    String thinking = response.getResult().getOutput().getReasoning().stream()
        .map(ReasoningPart::text)
        .filter(Objects::nonNull)
        .collect(Collectors.joining());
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
當思考模式被停用或未設定時，`getOutput().getReasoning()` 會傳回空清單。
:::

## 多模態 {#_multimodal}

多模態是指模型同時理解和處理來自不同來源資訊的能力，包括文字、影像、音訊和其他資料格式。

Ollama 中支援多模態的一些模型包括 [LLaVA](https://ollama.com/library/llava) 和 [BakLLaVA](https://ollama.com/library/bakllava)（請參閱[完整清單](https://ollama.com/search?c=vision)）。
如需更多詳細資訊，請參閱 [LLaVA: Large Language and Vision Assistant](https://llava-vl.github.io/)。

Ollama [Message API](https://github.com/ollama/ollama/blob/main/docs/api.md#parameters-1) 提供了一個 "images" 參數，用於將 Base64 編碼的圖片清單與訊息結合。

Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 介面透過引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型別來支援多模態 AI 模型。
該型別包含訊息中媒體附件的資料與詳細資訊，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 來處理原始媒體資料。

以下是節錄自 [OllamaChatModelMultimodalIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/test/java/org/springframework/ai/ollama/OllamaChatModelMultimodalIT.java) 的簡易程式碼範例，展示了使用者文字與影像的結合。

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OllamaChatOptions.builder().model(OllamaModel.LLAVA).build()));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OllamaChatOptions.builder().model(OllamaModel.LLAVA).build()));
```

:::

該範例展示了模型將 `multimodal.test.png` 圖片作為輸入：

![多模態測試圖片](/spring-ai/multimodal.test.png)

連同文字訊息 "Explain what do you see on this picture?"，並產生如下的回應：

```text
The image shows a small metal basket filled with ripe bananas and red apples. The basket is placed on a surface,
which appears to be a table or countertop, as there's a hint of what seems like a kitchen cabinet or drawer in
the background. There's also a gold-colored ring visible behind the basket, which could indicate that this
photo was taken in an area with metallic decorations or fixtures. The overall setting suggests a home environment
where fruits are being displayed, possibly for convenience or aesthetic purposes.
```

## 結構化輸出 {#_structured_outputs}

Ollama 提供了自訂的[結構化輸出](https://ollama.com/blog/structured-outputs) API，確保你的模型產生的回應嚴格符合你提供的 `JSON Schema`。
除了現有的 Spring AI 模型無關的[結構化輸出](../../../structured-output/index.md)之外，這些 API 還提供了更強大的控制與精準度。

### 結構化輸出的兩種模式 {#_two_modes_for_structured_output}

Ollama 透過 `format` 參數支援兩種不同的結構化輸出模式：

1. ***簡易 "json" 格式***：指示 Ollama 傳回任何有效的 JSON 結構（綱要不可預測）
2. ***JSON Schema 格式***：指示 Ollama 傳回符合特定綱要的 JSON（結構可預測）

#### 簡易 "json" 格式 {#_simple_json_format}

當你需要 JSON 輸出但不需要特定結構時使用此模式：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .format("json")  // 任何有效的 JSON
            .build()
    ));
```

模型可以傳回其選擇的任何 JSON 結構：

```json
["France", "Germany", "Italy"]
// 或
{"countries": ["France", "Germany", "Italy"]}
// 或
{"data": {"european_countries": ["France", "Germany", "Italy"]}}
```

#### JSON Schema 格式（生產環境建議） {#_json_schema_format_recommended_for_production}

當你需要保證且可預測的結構時使用此模式：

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
            .outputSchema(jsonSchema)  // 強制遵循的綱要
            .build()
    ));
```

模型***必須***傳回完全相符的結構：

```json
{"countries": ["France", "Germany", "Italy"]}
```

### 設定 {#_configuration}

Spring AI 允許你使用 `OllamaChatOptions` 建構器以程式化方式設定回應格式。

#### 結合 JSON Schema 使用 Chat Options Builder {#_using_the_chat_options_builder_with_json_schema}

你可以透過 `OllamaChatOptions` 建構器以程式化方式設定回應格式：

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
            .outputSchema(jsonSchema)  // 以字串形式傳遞 JSON Schema
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
```

#### 與 BeanOutputConverter 工具整合 {#_integrating_with_beanoutputconverter_utilities}

你可以利用現有的 [BeanOutputConverter](../../../structured-output/converters.md#_bean_output_converter) 工具從你的領域物件自動產生 JSON Schema，隨後將結構化回應轉換為特定領域的執行個體：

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
            .outputSchema(outputConverter.getJsonSchema())  // 以字串形式取得 JSON Schema
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
```

::: info
請確保使用 `@JsonProperty(required = true,&#8230;&#8203;)` 註解來產生準確將欄位標記為 `required` 的綱要。
儘管這在 JSON Schema 中是可選的，但建議加上以使結構化回應正常運作。
:::

### API 方法：`.format()` 與 `.outputSchema()` {#_api_methods_format_vs_outputschema}

Spring AI 提供了兩種設定結構化輸出的方法：

| 方法 | 使用案例 | 範例 |
| --- | --- | --- |
| `.format("json")` | 簡易 JSON 模式 - 任意結構 | `.format("json")` |
| `.outputSchema(jsonSchemaString)` | JSON Schema 模式 - 強制結構 | `.outputSchema("{\"type\":\"object\",…}")` |
| `.format(mapObject)` | JSON Schema 模式 - 替代 API | `.format(new JsonMapper().readValue(schema, Map.class))` |

::: tip
在大多數使用案例中，對於 JSON Schema 驗證請使用 `.outputSchema(jsonSchemaString)`，對於簡易 JSON 輸出請使用 `.format("json")`。
同時也支援 `.format(Map)` 方法，但需要手動進行 JSON 剖析。
:::

## OpenAI API 相容性 {#_openai_api_compatibility}

Ollama 與 OpenAI API 相容，你可以使用 [Spring AI OpenAI](../openai/chat.md) 用戶端與 Ollama 通訊並使用工具。
為此，你需要將 OpenAI 基底 URL 設定為你的 Ollama 執行個體：`spring.ai.openai.chat.base-url=http://localhost:11434/v1`，並選取提供的 Ollama 模型之一：`spring.ai.openai.chat.model=mistral`。

::: tip
搭配 Ollama 使用 OpenAI 用戶端時，你可以使用 [`extraBody` 選項](../openai-compatible/index.md)傳遞 Ollama 特定的參數（例如 `top_k`、`repeat_penalty`、`num_predict`）。
這使你能夠在使用 OpenAI 用戶端的同時，充分發揮 Ollama 的所有功能。
:::

![Ollama OpenAI API 相容性](/spring-ai/spring-ai-ollama-over-openai.jpg)

### 透過 OpenAI 相容性取得推理內容 {#_reasoning_content_via_openai_compatibility}

Ollama 的 OpenAI 相容端點支援具備思考能力之模型（例如 `qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1`）的 `reasoning_content` 欄位。
搭配 Ollama 使用 Spring AI OpenAI 用戶端時，模型的推理過程會自動擷取為助理訊息的 `ReasoningPart`，即 `getOutput().getReasoning()`。

::: info
這是使用 Ollama 原生思考模式 API（記錄於上方的[思考模式（推理）](#_thinking_mode_reasoning)）的替代方案。
這兩種方法都適用於 Ollama 的思考模型，但 OpenAI 相容端點使用的是 `reasoning_content` 欄位名稱而不是 `thinking`。
:::

以下是透過 OpenAI 用戶端存取 Ollama 推理內容的範例：

```java
// 設定 Spring AI OpenAI 用戶端指向 Ollama
@Configuration
class OllamaConfig {
    @Bean
    OpenAiChatModel ollamaChatModel() {
        return OpenAiChatModel.builder()
            .options(OpenAiChatOptions.builder()
                .baseUrl("http://localhost:11434/v1")
                .apiKey("ollama")
                .model("deepseek-r1")  // 或 qwen3、deepseek-v3.1 等
                .build())
            .build();
    }
}

// 搭配具思考能力之模型使用該模型
ChatResponse response = chatModel.call(
    new Prompt("How many letter 'r' are in the word 'strawberry'?"));

// 存取推理過程
String reasoning = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .filter(Objects::nonNull)
    .collect(Collectors.joining());
if (!reasoning.isEmpty()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning);
}

// 取得最終答案
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
```

::: tip
Ollama (0.12+) 中具備思考能力之模型在透過 OpenAI 相容端點存取時會自動啟用思考模式。
推理內容會自動擷取，無需額外設定。
:::

有關透過 Spring AI OpenAI 使用 Ollama 的範例，請查看 [OllamaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/OllamaWithOpenAiChatModelIT.java) 測試。

## HuggingFace 模型 {#_huggingface_models}

Ollama 可以開箱即用存取所有 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 聊天模型。
你可以依名稱拉取其中任何模型：`ollama pull hf.co/<username>/<model-repository>` 或設定自動拉取策略：[自動拉取模型](#auto-pulling-models)：

```
spring.ai.ollama.chat.model=hf.co/bartowski/gemma-2-2b-it-GGUF
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.chat.model`：指定要使用的 [Hugging Face GGUF 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
- `spring.ai.ollama.init.pull-model-strategy=always`：（可選）在啟動時啟用自動模型拉取。
  對於生產環境，應預先下載模型以避免延遲：`ollama pull hf.co/bartowski/gemma-2-2b-it-GGUF`。

## 範例 Controller {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-ollama` 新增至你的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.yaml` 檔案，以啟用並配置 Ollama 聊天模型：

```yaml
spring:
  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        model: mistral
        temperature: 0.7
```

::: tip
將 `base-url` 替換為你的 Ollama 伺服器 URL。
:::

這將建立一個 `OllamaChatModel` 實作，你可以將其注入到你的類別中。
以下是一個使用聊天模型產生文字的簡單 `@RestController` 類別範例。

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

## 手動配置 {#_manual_configuration}

如果你不想使用 Spring Boot 自動設定，可以在應用程式中手動配置 `OllamaChatModel`。
[OllamaChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/OllamaChatModel.java) 實作了 `ChatModel` 與 `StreamingChatModel`，並使用[低階 OllamaApi 用戶端](#low-level-api)連線至 Ollama 服務。

若要使用它，請將 `spring-ai-ollama` 相依性新增至專案的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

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
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至建置檔案中。
:::

::: tip
`spring-ai-ollama` 相依性也提供了對 `OllamaEmbeddingModel` 的存取。
有關 `OllamaEmbeddingModel` 的更多資訊，請參閱 [Ollama Embedding Model](./embeddings.md) 章節。
:::

接下來，建立一個 `OllamaChatModel` 執行個體並使用它來傳送文字產生請求：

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

// 或使用串流回應
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OllamaChatOptions` 為所有聊天請求提供配置資訊。

## 低階 OllamaApi 用戶端 {#low-level-api}

[OllamaApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaApi.java) 為 Ollama 聊天補全 API [Ollama Chat Completion API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-a-chat-completion) 提供了輕量級的 Java 用戶端。

下方的類別圖說明了 `OllamaApi` 聊天介面與建構要素：

![OllamaApi 聊天補全 API 圖表](/spring-ai/ollama-chat-completion-api.jpg)

::: info
`OllamaApi` 屬於低階 API，不建議直接使用。
請改為使用 `OllamaChatModel`。
:::

以下是展示如何以程式化方式使用該 API 的簡單程式碼片段：

```java
OllamaApi ollamaApi = OllamaApi.builder()
    .baseUrl("YOUR_HOST:YOUR_PORT")
    .build();

// 同步請求
var request = ChatRequest.builder("orca-mini")
    .stream(false) // 非串流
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

// 串流請求
var request2 = ChatRequest.builder("orca-mini")
    .stream(true) // 串流
    .messages(List.of(Message.builder(Role.USER)
        .content("What is the capital of Bulgaria and what is the size? " + "What is the national anthem?")
        .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build().toMap())
    .build();

Flux<ChatResponse> streamingResponse = this.ollamaApi.streamingChat(this.request2);
```