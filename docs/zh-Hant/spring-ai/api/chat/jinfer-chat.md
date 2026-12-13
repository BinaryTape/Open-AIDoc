# Qxotic jinfer 聊天 (Chat)

[jinfer](https://qxotic.ai/jinfer)（「JVM inference」）是來自 [Qxotic AI](https://qxotic.ai) 專案的純 JVM 推論引擎。
它會在應用程式的 JVM 內部執行 GGUF 模型。
它不需要獨立的推論伺服器、Docker 容器、Python 執行時期、ONNX 執行時期或 HTTP 呼叫。
模型在首次使用時會從 Hugging Face 下載並快取到本機。
之後，推論完全在你的電腦上執行。

Spring AI 應用程式透過 `JinferChatModel` 使用 jinfer，該類別實作了 Spring AI 的 `ChatModel` 與 `StreamingChatModel` 介面。

::: info
jinfer Spring AI 整合是由 Qxotic AI 專案維護的外部模組，並非 Spring AI 存儲庫的一部分。
其構件以 `com.qxotic` 群組發佈至 Maven Central。
最新詳細資訊請參閱 [jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)。
:::

## 先決條件 {#_prerequisites}

- **Java 25 或更新版本。** jinfer 使用了 Foreign Function &amp; Memory API 以及處於孵化階段的 Vector API。
- **JVM 旗標。** 每個執行 jinfer 的 JVM 都需要以下選項：

  ```text
  --add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED
  ```

- **Spring Boot 4.1 與 Spring AI 2.0。** jinfer `0.3.1` 是針對 Spring Boot `4.1.1` 與 Spring AI `2.0.1` 進行組建與測試。

不需要 API 金鑰或外部服務。

### 支援的模型家族 {#_supported_model_families}

jinfer 載入 GGUF 檢查點 (checkpoints)。每種模型架構都是獨立的構件，而 `jinfer-models-all` 則綑綁了所有架構。
這些構件僅包含架構程式碼，不包含模型權重。

<table>
<tbody>
<tr>
<td>

家族

</td>
<td>

功能

</td>
<td>

構件

</td>
</tr>
<tr>
<td>

Google Gemma 4

</td>
<td>

聊天、視覺（影像與影片）、音訊、推測解碼 (MTP)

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

聊天、視覺、嵌入 (embeddings)、重排序 (reranking)

</td>
<td>

`jinfer-lfm2`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3.5+

</td>
<td>

聊天、視覺、推測解碼 (MTP)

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

嵌入、重排序

</td>
<td>

`jinfer-qwen3`

</td>
</tr>
<tr>
<td>

OpenAI gpt-oss

</td>
<td>

聊天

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

聊天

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

聊天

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

聊天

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

聊天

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

聊天

</td>
<td>

`jinfer-bailingmoe3`

</td>
</tr>
</tbody>
</table>

支援的量化格式包括 `Q4_0`、`Q4_1`、`Q5_0`、`Q5_1`、`Q4_K`、`Q5_K`、`Q6_K`、`Q8_0`、`MXFP4`、`NVFP4`、`Q1_0`、`TQ1_0` 與 `TQ2_0`，以及稠密的 `F32`、`F16` 和 `BF16` 格式。
jinfer 建議使用 `Q8_0`，以在品質與速度之間取得平衡。

### 模型參照 {#_model_references}

模型可設定為本機 `.gguf` 路徑或模型參照：

```text
[provider.com/]owner/repository[@revision][/path][:quant]
```

例如：

- `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0` 從 Hugging Face 存儲庫中選取 `Q8_0` 檔案。
- `unsloth/gemma-4-E2B-it-GGUF/mmproj-F32.gguf` 選取存儲庫中的特定檔案。
- `modelscope.cn/Qwen/Qwen3-0.6B-GGUF:Q8_0` 從其他提供者選取檔案。

當應用程式上下文啟動時，會解析遠端參照，若尚未快取則會進行下載。
因此，模型名稱中的拼寫錯誤會在啟動時失敗，而不是在第一次請求時才出錯。
下載的模型會快取在 `~/Library/Caches/jinfer` (macOS)、`~/.cache/jinfer` (Linux) 或 `%LOCALAPPDATA%\jinfer` (Windows)。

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

覆寫模型快取目錄。

</td>
</tr>
<tr>
<td>

`JINFER_OFFLINE=1`

</td>
<td>

僅使用已快取的模型，永不下載。

</td>
</tr>
</tbody>
</table>

## 自動配置 {#_auto_configuration}

jinfer Spring Boot starter 提供聊天、嵌入、重排序、文字轉語音及轉錄模型的自動設定。
匯入 Spring AI 與 jinfer BOM，然後新增 starter 以及至少一個模型家族：

::: code-group

```xml [Maven]
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.0.1</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
        <dependency>
            <groupId>com.qxotic</groupId>
            <artifactId>jinfer-bom</artifactId>
            <version>0.3.1</version>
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
    <!-- 或單一家族，例如 jinfer-lfm2、jinfer-qwen35、jinfer-gemma4 -->
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-models-all</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.0.1')
    implementation platform('com.qxotic:jinfer-bom:0.3.1')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-models-all'
}
```

:::

此 starter 還會引入 `spring-ai-client-chat`、`spring-ai-rag`，以及 `ChatClient.Builder`、工具呼叫和 `ChatMemory` 的自動配置。

::: tip
對於從 [start.spring.io](https://start.spring.io) 產生的 Spring Boot 專案，請選取 Java 25，且不要新增 Spring AI 模型 starter。jinfer 並未列在該處，因此你需要手動新增上述相依性。
:::

### 選用的矩陣乘法後端 {#_optional_matrix_multiplication_backends}

兩個選用的執行階段構件可加速推論：

- `jam-native` 提供手工微調的原生 SIMD 核心。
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

當兩者都存在時，jinfer 會使用原生後端，並將 Vector API 後端作為備援。
若兩者皆無，則會使用其內建核心。

### JVM 選項 {#_jvm_options}

將 jinfer JVM 旗標傳遞給 `spring-boot:run`。
同時停用最佳化啟動 (optimized launch)，因為它會限制 JIT 編譯器並顯著減慢推論速度：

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

將相同的旗標傳遞給 `java -jar`、用於測試的 `maven-surefire-plugin` `<argLine>`，以及你的 IDE 執行配置。

### 聊天屬性 {#_chat_properties}

::: info
聊天自動配置會在以下兩種情況之一啟用：

- 設定了 `spring.ai.model.chat=jinfer`。若缺少 `spring.ai.jinfer.chat.model`，將回報為啟動錯誤。
- 完全未設定 `spring.ai.model.chat`，且設定了 `spring.ai.jinfer.chat.model`。

若要停用它，請將 `spring.ai.model.chat` 設定為任何其他值，例如 `none`。
:::

前綴 `spring.ai.jinfer.chat` 是 jinfer 聊天模型的屬性前綴。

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

選取聊天提供者。將其設定為 `jinfer`。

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

**必要。** 本機 GGUF 路徑或模型參照，例如 `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`。不接受 URL：請先下載檔案並設定其本機路徑。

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

某個功能的輔助檔案，指定為路徑或模型參照。多模態投影器 (`mmproj`) 請使用 `media`，草稿頭 (draft head) 請使用 `speculation`。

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

對話上下文的上限（以 Token 為單位）。`0` 表示使用模型的最大上下文長度。若值高於模型的最大值，將在啟動時失敗。

</td>
<td>

`4096`（若模型最大值較小，則為模型最大值）

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.retained-sessions

</td>
<td>

記憶體中保留的已完成對話狀態數量。延續其中一個狀態的後續請求會重用其狀態，而無需重新處理整個歷程記錄。`0` 表示不保留任何狀態。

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

快取提示詞檔案 (`.jkv`) 的路徑，在啟動時以唯讀方式載入。請參閱[提示詞快取](#prompt-caching)。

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

取樣溫度。`0` 表示貪婪解碼。

</td>
<td>

模型的建議值

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-p

</td>
<td>

核取樣機率質量，範圍在 `(0, 1]` 內。

</td>
<td>

模型的建議值

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-k

</td>
<td>

Top-k 截斷值。`0` 表示停用。

</td>
<td>

模型的建議值

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.min-p

</td>
<td>

相對於最可能 Token 的最小 Token 機率，範圍在 `[0, 1]` 內。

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

補全 Token 的最大數量。未設定時，僅受限於上下文。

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

取樣種子。設定它以使取樣可重現。

</td>
<td>

每個請求產生一個新的隨機種子

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.thinking

</td>
<td>

開啟或關閉模型的推理功能。不含推理的範本會忽略此項。一律進行推理的模型會拒絕 `false`。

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

用於推理的最大 Token 數。`-1` 表示解除限制。

</td>
<td>

模型家族的策略

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.reasoning-cutoff-message

</td>
<td>

達到推理限制時插入的文字，以模型自己的話語表達。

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

單次產生的實際執行時間限制，例如 `30s`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.speculation-depth

</td>
<td>

推測解碼中每個驗證步驟的草稿 Token 數量。`0` 表示停用。僅在設定了 `speculation` 伴隨應用 (companion) 時有效。

</td>
<td>

引擎預設值

</td>
</tr>
</tbody>
</table>

::: tip
所有前綴為 `spring.ai.jinfer.chat` 的取樣屬性，都可以在執行階段透過向 `Prompt` 呼叫新增特定請求的[執行階段選項](#chat-options)來覆寫。
:::

最小配置如下所示：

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

Spring 會建立 `JinferChatModel` Bean，並在應用程式關閉時將其關閉，以釋放模型權重。

## 執行階段選項 {#chat-options}

`JinferChatOptions` 類別保存請求的產生選項。
啟動時，由 `spring.ai.jinfer.chat` 屬性建置的選項將成為預設值。
隨請求傳遞的選項會覆寫它們。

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

標準的 Spring AI `ChatOptions`。

</td>
</tr>
<tr>
<td>

`toolCallbacks`, `toolContext`

</td>
<td>

標準的 Spring AI 工具呼叫選項。

</td>
</tr>
<tr>
<td>

`seed`

</td>
<td>

取樣種子。

</td>
</tr>
<tr>
<td>

`minP`

</td>
<td>

Min-p 截斷值。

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

最大推理 Token 數。`-1` 表示解除限制。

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

產生時間限制。

</td>
</tr>
<tr>
<td>

`outputSchema`

</td>
<td>

回覆必須符合的 JSON 結構描述 (schema)。jinfer 在取樣 Token 時會強制套用此結構。請參閱[結構化輸出](#structured-output)。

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

某些選項會被拒絕而不是被靜默忽略：

- 不支援 `frequencyPenalty` 與 `presencePenalty`。
- 若每個請求中指定的 `model` 與載入的模型不同，將會失敗。每個 `JinferChatModel` 執行個體都繫結至單一 GGUF 檔案。
- 超出範圍的取樣值會失敗，並顯示指出該選項名稱的訊息。

## 工具呼叫 {#_tool_calling}

`JinferChatModel` 支援工具呼叫，包括阻塞式和串流式。
模型發出工具呼叫請求，Spring AI 的 `ToolCallingAdvisor` 執行呼叫並將結果傳回。
jinfer 已通過 Spring AI 可重用工具呼叫 Advisor 測試套件的驗證。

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

jinfer 也支援 [Tool Search Tool](../tools/tool-search-tool.md) advisor。
為此，請在基於 `VectorStore` 的工具索引後方配置 jinfer 嵌入模型。

::: tip
小型模型在工具呼叫的可靠性上差異很大。
在多步驟工具循環中，`LiquidAI/LFM2.5-8B-A1B-GGUF:Q8_0`（具有約 1B 作用中參數的混合專家模型）表現良好。
將溫度設為 `0.0` 可以使循環更具可重複性。
:::

對於大多數應用程式，建議搭配使用 `ChatClient` 與自動註冊的 `ToolCallingAdvisor`，如[工具呼叫](../tools.md)中所述。
若要自行控制循環，請參閱 [ChatModel 工具呼叫](../tools/chatmodel-tool-calling.md)。

## 結構化輸出 {#structured-output}

`JinferChatOptions` 實作了 `StructuredOutputChatOptions`，因此 jinfer 支援[原生結構化輸出](../structured-output/native.md)。
jinfer 將 JSON 結構描述編譯為文法，並在取樣期間遮罩所有會破壞該結構的 Token。
因此，輸出一定能成功剖析且一律符合該結構描述，除非 Token 限制或取消操作提前截斷了回覆。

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
jinfer 不會在提示詞中重複結構描述。
使用 `useProviderStructuredOutput` 時，你需要自行描述任務和預期的欄位。
若不使用 `useProviderStructuredOutput`，Spring AI 預設的 `BeanOutputConverter` 會改為將格式指示新增至提示詞中，且輸出不受文法約束。
:::

若要將回覆約束為任意形狀而非 JSON 結構描述，請傳遞 GBNF 文法：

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

## 推理 (Thinking) {#_reasoning_thinking}

對於在回答前進行推理的模型（例如 Qwen 3.5、gpt-oss 和 Nemotron-H），jinfer 會將推理內容與答案分開：

- 在阻塞呼叫中，推理文字儲存在 `AssistantMessage` 元資料的 `thinking` 鍵下。當該訊息作為對話歷程記錄送回時，會再次包含推理內容。
- 在串流中，推理區塊會以 `isThought` 元資料旗標標記，因此你可以單獨顯示它們或直接丟棄。
- 原生使用量會回報有多少補全 Token 用於推理。請參閱[使用量與回應元資料](#usage-metadata)。

```java
ChatResponse response = chatModel.call(new Prompt("How many r's are in strawberry?",
    JinferChatOptions.builder().maxReasoningTokens(512).build()));

AssistantMessage message = response.getResult().getOutput();
String reasoning = (String) message.getMetadata().get("thinking");
String answer = message.getText();
```

對於支援的範本，使用 `thinking(false)` 可以關閉推理；對於一律推理的模型，可以使用 `maxReasoningTokens` 來加以限制。

::: warning
`ChatClient.stream().content()` 會傳回每個區塊的文字，包括推理區塊。
搭配推理模型使用時，請改為串流 `chatResponse()` 並略過標記為 `isThought` 的區塊，或者關閉推理功能。
:::

```java
Flux<String> answerOnly = chatClient.prompt("How many r's are in strawberry?")
    .stream()
    .chatResponse()
    .filter(r -> r.getResult() != null
            && !Boolean.TRUE.equals(r.getResult().getOutput().getMetadata().get("isThought")))
    .map(r -> r.getResult().getOutput().getText())
    .filter(StringUtils::hasLength);
```

## 多模態 {#_multimodal}

當載入的模型支援該輸入類型時，jinfer 支援透過 Spring AI 的 `Media` 型別接收影像、音訊與影片。
遵循 llama.cpp `mmproj` 慣例，多模態模型需要將其投影器配置為 `media` 伴隨應用：

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-VL-3B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM2.5-VL-3B-GGUF/mmproj-LFM2.5-VL-3B-Q8_0.gguf
```

```java
String description = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Describe this image in one sentence.")
                .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
    .call()
    .content();
```

媒體會在本機解碼並轉換為模型嵌入。
jinfer 在推論期間絕不會從網路擷取媒體。
影像使用平台影像 API 進行解碼。
音訊透過 `javax.sound` 解碼為 16 kHz 單聲道 PCM，對於無法讀取的格式（例如 MP3），則備援至 `ffmpeg`（位於 `PATH` 上）。
影片影格透過 `ffmpeg` 取樣。若要變更影格選取方式，請宣告 `VideoSampler` Bean；預設會均勻取樣影格。

Gemma 4 支援影像、音訊和影片輸入。LFM 2.5-VL 和 Qwen 3.5 支援影像輸入。

## 提示詞快取 {#prompt-caching}

jinfer 透過三種方式重用先前計算的模型狀態（KV 快取）：

- **共享前綴。** `withCachedPrompt(messages, tools)` 會傳回帶有固定前綴的模型檢視，例如長系統提示詞、工具定義或 Few-shot 範例。前綴僅處理一次，透過該檢視發出的每個請求都從該儲存狀態開始。
- **對話重用。** `spring.ai.jinfer.chat.retained-sessions` 將已完成的對話保留在記憶體中，因此後續對話輪次只需處理新訊息。
- **持久快取。** `saveCachedPrompts(path)` 將定義的前綴寫入 `.jkv` 檔案。另一個行程可以使用 `spring.ai.jinfer.chat.prompt-cache`（或 Builder 上的 `promptCache(path)`）載入該檔案，完全略過前綴的處理。

```java
List<Message> instructions = List.of(new SystemMessage(
    "You are a support assistant for AcmeCloud. Answer in one sentence."));

JinferChatModel support = jinferChatModel.withCachedPrompt(instructions, List.of());
support.call("How do I reset my password?"); // 指示已在快取中

jinferChatModel.saveCachedPrompts(Path.of("personas.jkv"));
```

快取絕不會改變輸出結果：快取的請求產生的 Token 與未快取的請求完全相同。
檢視會與其基底模型共享生命週期，因此請關閉基底模型，而非檢視。
使用快取時，重用的 Token 數量會回報在 `Usage.getCacheReadInputTokens()` 中。

## 推測解碼 {#_speculative_decoding}

附帶草稿頭的模型（例如 Gemma 4 和 Qwen 3.5）可以將其用於推測解碼。
將草稿頭設定為 `speculation` 伴隨應用：

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: unsloth/gemma-4-E2B-it-GGUF:Q8_0
        companions:
          speculation: unsloth/gemma-4-E2B-it-GGUF/MTP/mtp-gemma-4-E2B-it-Q8_0.gguf
```

加速程度取決於草稿頭預測文字的效果，而不是取決於模型本身。
jinfer 在 16 核心 CPU 上針對 Gemma 4 E2B 測得的加速比約為：清單 2.0 倍、程式碼 1.7 倍、散文 0.9 倍。
請在你自己的工作負載上檢查提升效果。原生使用量會回報草稿和接受的 Token 數量。

## 使用量與回應元資料 {#usage-metadata}

`ChatResponse` 元資料包含：

- `Usage.getPromptTokens()` 和 `getCompletionTokens()`，由模型的實際分詞器計算，非預估值。
- `Usage.getCacheReadInputTokens()`，從快取還原的提示詞 Token 數量。對於未使用快取的請求，此值為 `null`。
- `Usage.getNativeUsage()`，一個 `JinferChatModel.JinferUsage` 記錄，包含提示詞與解碼耗時、推理 Token 數量、提供該提示詞的快取層級以及推測解碼計數器。
- `prompt-eval-duration` 和 `eval-duration` 元資料項目。
- 完成原因，可為 `stop`、`length`、`tool_calls` 或 `other`。

## 可觀測性 {#_observability}

`JinferChatModel` 使用 `jinfer` 提供者名稱記錄 Spring AI 的標準聊天模型觀測資料。
自動配置使用應用程式的 `ObservationRegistry` 和選用的 `ChatModelObservationConvention` Bean。
請參閱[可觀測性](../../observability/index.md)。

## 並行與資源 {#_concurrency_and_resources}

`JinferChatModel` 執行個體一次只處理一個請求：並行請求會在公平佇列中排隊等待。
若要進行平行處理，請自行將權重載入至由你的程式碼管理的 Arena 中 (`Models.load(path, arena)`)，並使用 `model(loaded)` 建置模型。
然後使用 `fork()` 建立額外的管線。
每次 fork 僅耗費一個額外的上下文開銷，而不會複製另一份權重。
自行載入權重的模型（包含自動配置的 Bean）無法進行 fork。

模型會在記憶體中保留其權重、最多達 `retained-sessions` 個對話狀態，以及最多 2 GiB 的 KV 區塊快取。
請相應調整 JVM 主機的規格。
`close()` 會阻塞直到處理中的請求完成，然後釋放原生記憶體。

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個使用 Java 25 的新 Spring Boot 專案，新增[自動配置](#_auto_configuration)中所述的相依性，並按照[聊天屬性](#_chat_properties)在 `application.yaml` 中配置模型。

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

## 手動配置 {#_manual_configuration}

若要在不使用 Spring Boot 自動配置的情況下使用 jinfer，請將 starter 替換為核心整合模組與 `ChatClient` API：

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

保留[自動配置](#_auto_configuration)中所述的 BOM 與模型家族相依性。

```java
try (var chatModel = JinferChatModel.builder()
        .model("LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0")   // 或 .modelPath(Path.of("model.gguf"))
        .contextCapacity(8192)
        .options(JinferChatOptions.builder().maxTokens(512).build())
        .build()) {

    ChatResponse response = chatModel.call(new Prompt("What is the capital of France?"));

    // 或是使用串流回應
    Flux<ChatResponse> stream = chatModel.stream(new Prompt("Write a haiku about rivers."));
}
```

當你自行建置模型時，你的應用程式即擁有該模型：請使用 try-with-resources 或在關閉應用程式時將其關閉。
使用 `companion(capability, ref)` 或 `companionPath(capability, path)` 設定伴隨應用。

## 相關頁面 {#_related_pages}

- [Qxotic jinfer 嵌入與重排序](../embeddings/jinfer-embeddings.md)
- [Qxotic jinfer 文字轉語音](../audio/speech/jinfer-speech.md)
- [Qxotic jinfer 轉錄](../audio/transcriptions/jinfer-transcriptions.md)
- [範例：單一 JVM 中的本機 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)
- [範例：self-refine advisor 中受本機文法約束的評判器](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-judge-advisor)