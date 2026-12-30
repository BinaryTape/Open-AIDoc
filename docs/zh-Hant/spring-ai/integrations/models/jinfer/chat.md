# Quixotic AI Chat

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)（「JVM inference」）是來自 [Quixotic AI](https://qxotic.ai) 專案的純 JVM 推論引擎。
它會在應用程式的 JVM 內部執行 GGUF 模型。
它不需要使用獨立的推論伺服器、Docker 容器、Python 執行階段、ONNX 執行階段或 HTTP 呼叫。
模型只會從 Hugging Face 或其他主機下載一次，並快取在本地端。
之後，推論完全在您的本機電腦上執行。

Spring AI 應用程式透過實作了 Spring AI 的 `ChatModel` 和 `StreamingChatModel` 介面的 `JinferChatModel` 來使用 jinfer。

::: info
jinfer 的 Spring AI 整合是由 Quixotic AI 專案維護的外部模組，並非 Spring AI 存放庫的一部分。
其產物以 `com.qxotic` 群組發佈至 Maven Central。
請參閱 [jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai) 以取得最新詳細資訊。
:::

## 先決條件 {#_prerequisites}

- **Java 25 或更高版本。** jinfer 使用了 Foreign Function &amp; Memory API 以及處於孵化階段的 Vector API。
- **JVM 旗標。** 每個執行 jinfer 的 JVM 都需要以下選項：

  ```text
  --add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED
  ```

- **Spring Boot 4.2 與 Spring AI 2.1。** jinfer `0.4.0` 是針對 Spring Boot `4.2.0` 和 Spring AI `2.1.0` 建置與測試的。

不需要 API 金鑰或外部服務。

### 支援的模型系列 {#_supported_model_families}

jinfer 可載入 GGUF 檢查點（checkpoints）。
每個模型架構都是一個獨立的產物，而 `jinfer-models-all` 則綑綁了所有架構。
這些產物僅包含架構程式碼，不包含模型權重。

<table>
<tbody>
<tr>
<td>

系列

</td>
<td>

功能

</td>
<td>

產物

</td>
</tr>
<tr>
<td>

Google Gemma 4

</td>
<td>

對話、視覺（圖片與影片）、音訊、推測解碼 (MTP)

</td>
<td>

`jinfer-gemma4`

</td>
</tr>
<tr>
<td>

Liquid AI LFM 2.5

</td>
<td>

對話、視覺、向量嵌入、重新排序

</td>
<td>

`jinfer-lfm2`

</td>
</tr>
<tr>
<td>

Liquid AI LFM3

</td>
<td>

對話 (LFM3)；視覺 (LFM3-VL)；視覺、音訊輸入與語音回覆 (LFM3-Omni)

</td>
<td>

`jinfer-lfm3`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3.5+

</td>
<td>

對話、視覺、推測解碼 (MTP)

</td>
<td>

`jinfer-qwen35`

</td>
</tr>
<tr>
<td>

PrismML Ternary Bonsai 2

</td>
<td>

對話、視覺，支援 2 位元與三進制權重 (`Q2_0`, `PQ2_0`, `PTQ1_0`)

</td>
<td>

`jinfer-qwen35`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3

</td>
<td>

向量嵌入、重新排序

</td>
<td>

`jinfer-qwen3`

</td>
</tr>
<tr>
<td>

Google EmbeddingGemma 2

</td>
<td>

文字、圖片、音訊與影片的向量嵌入

</td>
<td>

`jinfer-gemma-embedding2`

</td>
</tr>
<tr>
<td>

Liquid AI d1, vLLM Semantic Router d3

</td>
<td>

決策

</td>
<td>

`jinfer-lfm3` (d1), `jinfer-qwen35` (d3)

</td>
</tr>
<tr>
<td>

OpenAI gpt-oss

</td>
<td>

對話

</td>
<td>

`jinfer-gptoss`

</td>
</tr>
<tr>
<td>

Meta Llama 3+, IBM Granite 4.1+, Mistral Ministral 3, Hugging Face SmolLM3, OpenBMB MiniCPM5

</td>
<td>

對話

</td>
<td>

`jinfer-llama`

</td>
</tr>
<tr>
<td>

NVIDIA Nemotron-H

</td>
<td>

對話

</td>
<td>

`jinfer-nemotronh`

</td>
</tr>
<tr>
<td>

Poolside Laguna XS 2.1

</td>
<td>

對話

</td>
<td>

`jinfer-laguna`

</td>
</tr>
<tr>
<td>

JetBrains Mellum 2

</td>
<td>

對話

</td>
<td>

`jinfer-mellum`

</td>
</tr>
<tr>
<td>

inclusionAI Ling 3

</td>
<td>

對話

</td>
<td>

`jinfer-bailingmoe3`

</td>
</tr>
</tbody>
</table>

支援的量化格式包含 `Q4_0`、`Q4_1`、`Q5_0`、`Q5_1`、`Q4_K`、`Q5_K`、`Q6_K`、`Q8_0`、`MXFP4`、`NVFP4`、`Q1_0`、`Q2_0`、`PQ2_0`、`PTQ1_0`、`TQ1_0` 與 `TQ2_0`，外加稠密的 `F32`、`F16` 和 `BF16` 格式。
jinfer 建議使用 `Q8_0`，以在品質與速度之間取得平衡。

### 模型參照 {#_model_references}

模型的設定方式可以是本地的 `.gguf` 路徑，或是模型參照：

```text
[host/]owner/repository[@revision][/path][:quant]
```

例如：

- `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0` 從 Hugging Face 存放庫選取 `Q8_0` 檔案。
- `unsloth/gemma-4-E2B-it-GGUF/mmproj-F32.gguf` 選取存放庫中的特定檔案。
- `modelscope.cn/Qwen/Qwen3-0.6B-GGUF:Q8_0` 從其他主機選取檔案。

當應用程式上下文啟動時，會解析遠端參照，若尚未快取則會進行下載。
因此，模型名稱拼寫錯誤會在啟動時因 `ModelNotFoundException`（一種 `IllegalArgumentException`）而失敗，而不是在第一次請求時才發生。
來自 Hugging Face 的模型會儲存在共用的 Hugging Face 快取（`$HF_HUB_CACHE`、`$HF_HOME/hub`、`$XDG_CACHE_HOME/huggingface/hub` 或 `~/.cache/huggingface/hub`）中，因此 llama.cpp 與 `hf` CLI 能共用相同的檔案。
其他模型則快取於 `~/Library/Caches/jinfer` (macOS)、`$XDG_CACHE_HOME/jinfer` 或 `~/.cache/jinfer` (Linux)，或是 `%LOCALAPPDATA%\jinfer` (Windows)。

<table>
<tbody>
<tr>
<td>

環境變數

</td>
<td>

說明

</td>
</tr>
<tr>
<td>

`JINFER_MODELS`

</td>
<td>

覆寫模型快取目錄。所有下載（包含來自 Hugging Face 的下載）將會存放在該處。

</td>
</tr>
<tr>
<td>

`JINFER_OFFLINE=1`

</td>
<td>

僅使用已快取的模型，絕不執行下載。

</td>
</tr>
<tr>
<td>

`HF_TOKEN`

</td>
<td>

用於存取受限（gated）或私有 Hugging Face 存放庫的權杖。

</td>
</tr>
</tbody>
</table>

## 自動設定 {#_auto_configuration}

jinfer Spring Boot starter 為對話、向量嵌入、重新排序、決策、文字轉語音及轉錄模型提供自動設定。
匯入 Spring AI 和 jinfer 的 BOM，然後新增 starter 以及至少一個模型系列：

::: code-group

```xml [Maven]
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.1.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
        <dependency>
            <groupId>com.qxotic</groupId>
            <artifactId>jinfer-bom</artifactId>
            <version>0.4.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
    </dependency>
    <!-- 或單個系列，例如 jinfer-lfm2, jinfer-qwen35, jinfer-gemma4 -->
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-models-all</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.1.0')
    implementation platform('com.qxotic:jinfer-bom:0.4.0')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-models-all'
}
```

:::

此 starter 還會引入 `spring-ai-client-chat`、`spring-ai-rag`，以及用於 `ChatClient.Builder`、工具呼叫和[工作階段記憶體](../../../memory/session/index.md)的自動設定。
除非應用程式定義了其他實作（例如 JDBC 存放庫），否則 `SessionService` 會使用記憶體內的 `SessionRepository`。

::: tip
對於從 [start.spring.io](https://start.spring.io) 產生的 Spring Boot 專案，請選取 Java 25 和 Spring Boot 4.2，且不要新增 Spring AI 模型 starter。
jinfer 未列在該網站上，因此您需要手動新增上述相依性。
:::

### 選用的矩陣乘法後端 {#_optional_matrix_multiplication_backends}

兩個選用的執行時期產物可加快推論速度：

- `jam-native` 提供經過手動調整的原生 SIMD 核心。
- `jam-vector` 提供基於 Vector API 的純 Java 實作。

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jam-native</artifactId>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jam-vector</artifactId>
    <scope>runtime</scope>
</dependency>
```

當兩者皆存在時，jinfer 會優先使用原生後端，並回退至 Vector API 後端。
若兩者皆未引入，則會使用其內建的核心。

### JVM 選項 {#_jvm_options}

將 jinfer JVM 旗標傳遞給 `spring-boot:run`。
此外，請停用最佳化啟動（optimized launch），因為它會限制 JIT 編譯器並明顯拖慢推論速度：

```xml
<plugin>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-maven-plugin</artifactId>
    <configuration>
        <optimizedLaunch>false</optimizedLaunch>
        <jvmArguments>--add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED</jvmArguments>
    </configuration>
</plugin>
```

請將相同的旗標傳遞給 `java -jar`、用於測試的 `maven-surefire-plugin` `<argLine>`，以及您的 IDE 執行設定。

### 對話屬性 {#_chat_properties}

::: info
對話自動設定會在以下兩種情況之一啟用：

- 設定了 `spring.ai.model.chat=jinfer`。
  若缺少 `spring.ai.jinfer.chat.model`，將回報為啟動錯誤。
- 完全未設定 `spring.ai.model.chat`，且設定了 `spring.ai.jinfer.chat.model`。

若要停用，請將 `spring.ai.model.chat` 設為任何其他值，例如 `none`。
:::

前綴 `spring.ai.jinfer.chat` 是 jinfer 對話模型的屬性前綴。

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

選取對話提供者。設定為 `jinfer`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.model

</td>
<td>

**必要。** 本地 GGUF 路徑或模型參照，例如 `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`。不支援 URL：請先下載檔案並設定其本地路徑。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.companions.&lt;capability&gt;

</td>
<td>

某項功能的輔助檔案，指定為路徑或模型參照。多模態投影器 (`mmproj`) 請使用 `media`，草稿頭（draft head）請使用 `speculation`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.context-capacity

</td>
<td>

對話上下文的上限（以 token 為單位）。`0` 選取預設值，`-1` 選取模型的最大上下文長度。設定高於模型最大值的值將在啟動時失敗。

</td>
<td>

`0`（4096，或小於此值時的模型最大值）

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.retained-sessions

</td>
<td>

保留在記憶體中的已完成對話狀態數量。延續其中任一狀態的後續請求將重用其狀態，而無需重新處理整個歷史記錄。`0` 表示不保留。

</td>
<td>

`1`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.prompt-cache

</td>
<td>

在啟動時以唯讀方式載入的快取提示檔案 (`.jkv`) 路徑。請參閱[提示快取](#prompt-caching)。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.temperature

</td>
<td>

取樣溫度。`0` 為貪婪解碼。

</td>
<td>

模型的建議值，否則為 `0.8`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-p

</td>
<td>

核取樣（nucleus sampling）機率質量，範圍為 `(0, 1]`。

</td>
<td>

模型的建議值，否則為 `0.95`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-k

</td>
<td>

top-k 截斷值。`0` 表示停用。

</td>
<td>

模型的建議值，否則為 `40`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.min-p

</td>
<td>

相對於最可能 token 的最小 token 機率，範圍為 `[0, 1]`。

</td>
<td>

模型的建議值，否則為 `0.05`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.max-tokens

</td>
<td>

生成 token 的最大數量。未設定時，僅受限於上下文長度。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.seed

</td>
<td>

取樣隨機種子。設定此值可讓取樣結果具備可重現性。

</td>
<td>

每個請求產生新的隨機種子

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.thinking

</td>
<td>

開啟或關閉模型的推理功能。不具備推理範本的模型會忽略此設定。始終進行推理的模型會拒絕 `false`。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.max-reasoning-tokens

</td>
<td>

用於推理的最大 token 數量。`-1` 表示解除限制。

</td>
<td>

模型系列的策略

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.reasoning-cutoff-message

</td>
<td>

達到推理限制時插入的文字，口吻如同模型自身的話語。

</td>
<td>

分段換行

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.timeout

</td>
<td>

單次生成的實際經過時間（wall-clock time）限制，例如 `30s`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.output-modalities

</td>
<td>

回覆的組成形式。`text,audio` 會使具備語音功能的模型以語音及其逐字稿進行回答，`audio` 則僅以語音回答而不附帶逐字稿。允許 `audio` 會關閉推理。請參閱[語音回覆](#spoken-replies)。

</td>
<td>

僅文字

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.speculation-depth

</td>
<td>

推測解碼中每個驗證步驟的草稿 token 數量，範圍從 `0` 到 `8`。`0` 表示停用。僅對具有草稿頭的模型有效：例如配備 `speculation` companion 的 Gemma 4，或內嵌 MTP 頭的 Qwen 3.5 GGUF。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

::: tip
所有前綴為 `spring.ai.jinfer.chat` 的生成屬性（例如取樣屬性、`max-tokens`、`thinking`、`timeout` 和 `output-modalities`），均可在執行時期透過在 `Prompt` 呼叫中新增特定請求的[執行時期選項](#chat-options)進行覆寫。
:::

最小設定範例如下：

```yaml
spring:
  ai:
    model:
      chat: jinfer
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0
        context-capacity: 8192
        max-tokens: 512
```

Spring 會建立 `JinferChatModel` bean 並在應用程式關閉時將其關閉，從而釋放模型權重。

## 執行時期選項 {#chat-options}

`JinferChatOptions` 類別保存了單次請求的生成選項。
在啟動時，從 `spring.ai.jinfer.chat` 屬性建置的選項將成為預設值。
隨請求傳遞的選項會覆寫這些預設值。

<table>
<tbody>
<tr>
<td>

選項

</td>
<td>

說明

</td>
</tr>
<tr>
<td>

`temperature`, `topP`, `topK`, `maxTokens`, `stopSequences`

</td>
<td>

標準 Spring AI `ChatOptions`。

</td>
</tr>
<tr>
<td>

`toolCallbacks`, `toolContext`

</td>
<td>

標準 Spring AI 工具呼叫選項。

</td>
</tr>
<tr>
<td>

`seed`

</td>
<td>

取樣隨機種子。

</td>
</tr>
<tr>
<td>

`minP`

</td>
<td>

min-p 截斷值。

</td>
</tr>
<tr>
<td>

`thinking`

</td>
<td>

開啟或關閉推理。

</td>
</tr>
<tr>
<td>

`maxReasoningTokens`

</td>
<td>

推理 token 的最大數量。`-1` 表示解除限制。

</td>
</tr>
<tr>
<td>

`reasoningCutoffMessage`

</td>
<td>

達到推理限制時插入的文字。

</td>
</tr>
<tr>
<td>

`timeout`

</td>
<td>

生成時間限制。

</td>
</tr>
<tr>
<td>

`outputSchema`

</td>
<td>

回覆必須符合的 JSON 綱要（schema）。jinfer 在取樣 token 時會強制套用此綱要。請參閱[結構化輸出](#structured-output)。

</td>
</tr>
<tr>
<td>

`grammar`

</td>
<td>

回覆必須符合的原始 [GBNF 文法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)。不能與 `outputSchema` 同時使用。

</td>
</tr>
<tr>
<td>

`outputModalities`

</td>
<td>

回覆可採用的形式，以 `Modality.TEXT` 和 `Modality.AUDIO` 表示。請參閱[語音回覆](#spoken-replies)。

</td>
</tr>
</tbody>
</table>

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates.",
        JinferChatOptions.builder()
            .temperature(0.4)
            .maxTokens(256)
            .seed(42L)
            .build()));
```

部分選項會被拒絕而不是靜默忽略：

- 不支援 `frequencyPenalty` 和 `presencePenalty`。
- 針對個別請求指定與已載入模型不同的 `model` 將會失敗。每個 `JinferChatModel` 執行個體僅繫結至單一 GGUF 檔案。
- 超出範圍的取樣值將失敗，並顯示指出該選項名稱的錯誤訊息。

## 工具呼叫 {#_tool_calling}

`JinferChatModel` 支援工具呼叫，涵蓋阻塞式與串流式。
模型發出工具呼叫請求，Spring AI 的 `ToolCallingAdvisor` 負責執行工具並將結果傳回。
jinfer 已通過 Spring AI 可重用的工具呼叫 advisor 測試套件驗證。

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a city")
    String weather(@ToolParam(description = "City name, for example Paris") String city) {
        return "18C, sunny in " + city;
    }
}

String answer = ChatClient.create(chatModel)
    .prompt("What's the weather in Paris?")
    .tools(new WeatherTools())
    .call()
    .content();
```

請求中的每個工具都必須有唯一的名稱，且每個工具結果必須恰好回應對話中先前的一次工具呼叫。
當您修剪對話歷史時，請務必將工具呼叫與其對應的結果保留在一起。

::: tip
小型模型在呼叫工具的可靠性方面差異極大。
在多步驟工具循環中，`LiquidAI/LFM2.5-8B-A1B-GGUF:Q8_0`（具有約 10 億活躍參數的混合專家模型）表現良好。
將溫度設為 `0.0` 可以使循環更具可重複性。
:::

對於大多數應用程式，請使用帶有自動註冊 `ToolCallingAdvisor` 的 `ChatClient`，如[工具呼叫](../../../tools/index.md)中所述。
若要自行驅動循環，請參閱 [ChatModel 工具呼叫](../../../tools/chatmodel.md)。

## 結構化輸出 {#structured-output}

`JinferChatOptions` 實作了 `StructuredOutputChatOptions`，因此 jinfer 支援[原生結構化輸出](../../../structured-output/native.md)。
jinfer 會將 JSON 綱要編譯為文法，並在取樣期間遮罩所有會破壞該文法的 token。
因此，除非因 token 限制、逾時或取消而導致回覆提前中斷，否則輸出一定能成功剖析且一律符合綱要。
若綱要使用了文法無法強制執行的條件約束，例如 `number` 的範圍（支援 `integer` 的範圍）、`pattern`、`allOf`、`uniqueItems` 或除 `false` 以外的 `additionalProperties`，將會遭到拒絕，並顯示指出該關鍵字的訊息。

```java
record Incident(String severity, String summary, boolean pageOnCall) {}

Incident incident = ChatClient.create(chatModel)
    .prompt("""
        Extract this incident as a JSON object with severity (low, medium or high),
        summary (one short sentence) and pageOnCall (a boolean).
        Checkout has returned HTTP 503 for ten minutes. Page the on-call engineer.
        """)
    .call()
    .entity(Incident.class, ChatClient.EntityParamSpec::useProviderStructuredOutput);
```

::: info
jinfer 不會在提示中重複綱要。
使用 `useProviderStructuredOutput` 時，請自行描述任務與預期欄位。
如果不使用 `useProviderStructuredOutput`，Spring AI 預設的 `BeanOutputConverter` 則會在提示中新增格式指示，此時輸出將不受文法約束。
:::

若要將回覆約束為任意格式而非 JSON 綱要，請傳入 GBNF 文法：

```java
String grammar = """
    root ::= "yes" | "no"
    """;

String answer = ChatClient.create(chatModel)
    .prompt("Is Paris the capital of France? Answer yes or no.")
    .options(JinferChatOptions.builder().grammar(grammar))
    .call()
    .content();
```

## 推理（思考） {#_reasoning_thinking}

對於在回答前進行推理的模型（例如 Qwen 3.5、gpt-oss 和 Nemotron-H），jinfer 會將推理內容與答案分開：

- 推理內容是 `AssistantMessage` 的 `ReasoningPart`，位於文字和工具呼叫之前，可透過 `getReasoning()` 取得。
  `getText()` 僅傳回答案。
  當訊息作為對話歷史傳回時，推理內容會再次被包含在內。
- 在串流中，推理內容會作為 `ReasoningPart` 區塊送達，與文字區塊分開，因此 `ChatClient` 和 `MessageAggregator` 不會將其混入內容中。
- 原生用量會回報有多少生成 token 被用於推理。
  請參閱[用量與回應元資料](#usage-metadata)。

```java
ChatResponse response = chatModel.call(new Prompt("How many r's are in strawberry?",
    JinferChatOptions.builder().maxReasoningTokens(512).build()));

AssistantMessage message = response.getResult().getOutput();
String reasoning = message.getReasoning().stream()
    .map(ReasoningPart::text)
    .collect(Collectors.joining());
String answer = message.getText();
```

對於支援推理範本的模型，使用 `thinking(false)` 可以關閉推理；對於始終進行推理的模型，使用 `maxReasoningTokens` 可以限制推理長度。

`ChatClient.stream().content()` 僅傳回答案文字。
若要在串流時顯示推理內容，請從每個區塊中讀取 `getReasoning()`：

```java
Flux<String> reasoning = chatClient.prompt("How many r's are in strawberry?")
    .stream()
    .chatResponse()
    .filter(r -> r.getResult() != null)
    .flatMapIterable(r -> r.getResult().getOutput().getReasoning())
    .map(ReasoningPart::text);
```

## 對話記憶體 {#_conversation_memory}

該 starter 設定了 Spring AI 的[工作階段記憶體](../../../memory/session/index.md)。
使用自動設定的 `SessionService` bean 註冊一次 session advisors，並在每次呼叫時指定工作階段名稱：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt("My name is Ada.")
    .advisors(SessionAdvisors.session("s1"))
    .call()
    .content();

String name = chatClient.prompt("What is my name?")
    .advisors(SessionAdvisors.session("s1"))
    .call()
    .content();
```

回覆會按原本收到的樣式儲存在工作階段中，包含推理與工具呼叫。
因此，後續的回合會延續保留的對話狀態，且只需處理新訊息，前提是該狀態仍屬於保留在記憶體中的 `spring.ai.jinfer.chat.retained-sessions` 狀態之一。
[壓縮](../../../memory/session/compaction.md)會重寫對話的開頭，因此壓縮後的下次回合將不會重用保留的狀態。

## 多模態 {#_multimodal}

當載入的模型支援該輸入型別時，jinfer 支援透過 Spring AI 的 `Media` 型別接收圖片、音訊和影片。
遵循 llama.cpp 的 `mmproj` 慣例，多模態模型需要將其投影器設定為 `media` companion：

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-VL-3B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM2.5-VL-3B-GGUF/mmproj-LFM2.5-VL-3B-Q8_0.gguf
```

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Describe this image in one sentence."))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png"))))
    .build();

String description = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();
```

```java [media(…)]
String description = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Describe this image in one sentence.")
                .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
    .call()
    .content();
```

:::

媒體檔案在本地解碼並轉換為模型向量嵌入。
jinfer 在推論期間絕不會從網路擷取媒體。
當 `PATH` 中有 `ffmpeg` 時，圖片和音訊會使用 `ffmpeg` 解碼；否則使用 JDK 的 ImageIO 和 `javax.sound` 解碼，但後者支援的格式較少（例如 MP3 需要 `ffmpeg`）。
音訊一律解碼為 16 kHz 單聲道 PCM。
影片必須以帶有 `file:` URI 的 `new Media(mimeType, uri)` 傳遞：內嵌影片位元組和遠端 URL 都會被拒絕。
影片畫格透過 `ffmpeg` 取樣。
預設會在整個影片中均勻取樣 32 個畫格。
若要變更畫格的選取方式，請宣告一個 `VideoSampler` bean。

Gemma 4 支援圖片、音訊和影片輸入。
LFM3-Omni 支援圖片和音訊輸入。
LFM2.5-VL、LFM3-VL、Qwen 3.5 和 Ternary Bonsai 2 支援圖片輸入。

## 語音回覆 {#spoken-replies}

LFM3-Omni 將其投影器設定為 `media` companion 後，能夠以語音回答。
`outputModalities` 選項控制此行為：未設定則僅傳回文字，`TEXT` 和 `AUDIO` 會傳回語音回覆及其逐字稿，僅設為 `AUDIO` 則僅傳回語音而不附帶逐字稿。
決定此行為的是該選項，絕非提示文字。
語音是逐字稿旁邊型別為 `audio/wav` 的 `MediaPart`，在 `call` 中會完整傳回，在 `stream` 中則針對每段語音傳回一個 part。

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM3-Omni-2B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM3-Omni-2B-GGUF/mmproj-LFM3-Omni-2B-F16.gguf
        output-modalities: text,audio
```

```java
ChatResponse response = chatModel.call(new Prompt(List.of(
    new SystemMessage("Respond with interleaved text and audio."),
    new UserMessage("What is the capital of France?"))));

AssistantMessage reply = response.getResult().getOutput();
String transcript = reply.getText();
for (MessagePart part : reply.getParts()) {
    if (part instanceof MediaPart speech) {
        Files.write(Path.of("reply.wav"), speech.media().getDataAsByteArray());
    }
}
```

系統訊息是 LiquidAI 的語音對話提示，用於形塑簡短的口語回答。
它不會主動開啟語音功能，且在該提示下僅文字的回覆可能會在中途斷句，因此請僅在有語音需求的請求中發送此訊息。

`Modality` 為 `com.qxotic.jinfer.chat.Modality`。
請求的 `JinferChatOptions` 上的相同選項僅針對該請求開啟或關閉語音。
語音回覆不會進行推理，因此允許音訊會關閉 `thinking`。
語音回覆無法使用工具或文法，此類請求將失敗並拋出 `IllegalArgumentException`。
不具備語音功能的模型對 `TEXT` 和 `AUDIO` 會以文字回答，若僅指定 `AUDIO` 則會拒絕。
在串流中，音訊區塊不會被聚合：`ChatClient.stream().content()` 傳回逐字稿，而 `ChatModel.stream` 的訂閱者可以收集各個音訊部分，每一段都是獨立的 WAV 片段。

## 提示快取 {#prompt-caching}

jinfer 透過以下三種方式重複使用先前計算的模型狀態（KV 快取）：

- **共用前綴。** `withCachedPrompt(messages, tools)` 會傳回帶有固定前綴（例如冗長的系統提示、工具定義或少樣本範例）的模型檢視。該前綴只會被處理一次，透過該檢視發出的每個請求都將從該已儲存狀態開始。
- **對話重用。** `spring.ai.jinfer.chat.retained-sessions` 將已完成的對話保留在記憶體中，因此後續回合只需處理新訊息。
- **持久化快取。** `saveCachedPrompts(path)` 將定義好的前綴寫入 `.jkv` 檔案。另一個程序可以使用 `spring.ai.jinfer.chat.prompt-cache`（或 builder 上的 `promptCache(path)`）載入該檔案，並完全略過前綴的處理。

```java
List<Message> instructions = List.of(new SystemMessage(
    "You are a support assistant for AcmeCloud. Answer in one sentence."));

JinferChatModel support = jinferChatModel.withCachedPrompt(instructions, List.of());
support.call("How do I reset my password?"); // 指示已在快取中

jinferChatModel.saveCachedPrompts(Path.of("personas.jkv"));
```

快取絕不會改變輸出結果：快取的請求所產生的 token 與未快取的請求完全相同。
檢視與其基礎模型共用生命週期，因此請關閉基礎模型，而非關閉檢視。
當使用快取時，重複使用的 token 數量會記錄在 `Usage.getCacheReadInputTokens()` 中。

## 推測解碼 {#_speculative_decoding}

隨附草稿頭的模型（例如 Gemma 4 和 Qwen 3.5）可以使用它來進行推測解碼。
推測解碼預設為關閉：設定 `spring.ai.jinfer.chat.speculation-depth` 即可啟用。
對於 Gemma 4，還需要將草稿頭設定為 `speculation` companion：

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: unsloth/gemma-4-E2B-it-GGUF:Q8_0
        companions:
          speculation: unsloth/gemma-4-E2B-it-GGUF/MTP/mtp-gemma-4-E2B-it-Q8_0.gguf
        speculation-depth: 4
```

加速幅度取決於草稿頭預測文字的效果。
jinfer 在 16 核心 CPU 上對 Gemma 4 E2B 進行測試，發現清單類的加速比約為 2.0 倍，程式碼約為 1.7 倍，而在一般散文上則降速至約 0.9 倍。
請根據您自己的工作負載檢查效能提升。
原生用量會回報草稿 token 與被接受 token 的計數。

## 用量與回應元資料 {#usage-metadata}

`ChatResponse` 元資料包含：

- `Usage.getPromptTokens()` 和 `getCompletionTokens()`：由模型真實的 tokenizer 計算，而非預估值。
- `Usage.getCacheReadInputTokens()`：從快取中還原的提示 token 數量。未使用快取的請求此值為 `null`。
- `Usage.getNativeUsage()`：一個 `JinferChatModel.JinferUsage` record，包含提示與解碼耗時（`promptNanos`、`predictedNanos`）、推理 token 數（`reasoningTokens`）、提供提示服務的快取層級（`servedFrom`），以及推測解碼計數器（`speculatedDrafted`、`speculatedAccepted`、`speculatedForwards`）。
- `prompt-eval-duration` 和 `eval-duration` 元資料項目。
- 結束原因：`stop`、`length`、`tool_calls` 或 `other`。

## 可觀測性 {#_observability}

`JinferChatModel` 會使用 `jinfer` 提供者名稱記錄 Spring AI 標準的對話模型觀測資料。
自動設定會使用應用程式的 `ObservationRegistry` 以及選用的 `ChatModelObservationConvention` bean。
請參閱[對話模型可觀測性](../../../observability/index.md#_chat_model)。

## 並行與資源 {#_concurrency_and_resources}

一個 `JinferChatModel` 執行個體一次只處理一個請求：並行請求會在公平佇列中等待。
若要進行平行處理，請使用 `com.qxotic.jinfer.chat.Models.load(path, arena)` 將權重載入到由您的程式碼管理的 arena 中一次，然後使用 `model(loaded)` 為每個管線建構一個 `JinferChatModel`。
這些模型共用權重且不共用其他資源，每個模型僅消耗一個額外的上下文開銷。
請在關閉 arena 之前關閉所有模型。

模型會將其權重、最多 `retained-sessions` 個對話狀態，以及最多 2 GiB 的 KV 區塊快取保存在記憶體中。
請據此評估 JVM 主機的大小規格。
`close()` 會阻塞直到執行中的請求完成，然後釋放原生記憶體。

## 控制器範例 {#_sample_controller}

使用 Java 25 和 Spring Boot 4.2 [建立](https://start.spring.io/)一個新的 Spring Boot 專案，新增[自動設定](#_auto_configuration)中所述的相依性，傳入 [JVM 選項](#_jvm_options)中所述的旗標，並如[對話屬性](#_chat_properties)所示在 `application.yaml` 中設定模型。

```java
@RestController
class ChatController {

    private final ChatClient chatClient;

    ChatController(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @GetMapping("/ai/generate")
    String generate(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).call().content();
    }

    @GetMapping(value = "/ai/generateStream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    Flux<String> generateStream(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```

## 手動設定 {#_manual_configuration}

若要在不使用 Spring Boot 自動設定的情況下使用 jinfer，請將 starter 替換為核心整合模組與 `ChatClient` API：

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-client-chat</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai'
    implementation 'org.springframework.ai:spring-ai-client-chat'
}
```

:::

請保留[自動設定](#_auto_configuration)中所述的 BOM 和模型系列相依性。

```java
try (var chatModel = JinferChatModel.builder()
        .model("LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0")   // 或 .modelPath(Path.of("model.gguf"))
        .contextCapacity(8192)
        .options(JinferChatOptions.builder().maxTokens(512).build())
        .build()) {

    ChatResponse response = chatModel.call(new Prompt("What is the capital of France?"));

    // 或使用串流回應
    chatModel.stream(new Prompt("Write a haiku about rivers."))
        .doOnNext(r -> System.out.print(r.getResult().getOutput().getText()))
        .blockLast();
}
```

當您自行建構模型時，您的應用程式擁有其生命週期：請使用 try-with-resources 或在關閉時將其關閉。
使用 `companion(capability, ref)` 或 `companionPath(capability, path)` 設定 companions。

## 相關頁面 {#_related_pages}

- [Quixotic AI 向量嵌入與重新排序](./embeddings.md)
- [Quixotic AI 決策模型](./decision.md)
- [Quixotic AI 文字轉語音](./speech.md)
- [Quixotic AI 轉錄](./transcription.md)
- [Chat Model API](../../../models/chat.md)
- [範例：單一 JVM 中的本地 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)
- [範例：self-refine advisor 中受文法約束的本地評判器](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-judge-advisor)