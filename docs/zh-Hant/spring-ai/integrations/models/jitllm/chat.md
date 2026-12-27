# jitLLM Chat

[jitLLM](https://github.com/beehive-lab/jitllm) 可在應用程式的 JVM 內、CPU 上，或透過 [TornadoVM](https://github.com/beehive-lab/TornadoVM) 在 GPU（CUDA、OpenCL 或 Metal）上執行 GGUF 模型。
它不使用獨立的推論伺服器、Docker 容器或 Python 執行階段：模型從本機檔案載入，或只下載一次並快取，生成過程完全發生在應用程式的 JVM 中。

Spring AI 應用程式透過 `JitLlmChatModel` 使用 jitLLM，該類別實作了 Spring AI 的 `ChatModel` 與 `StreamingChatModel` 介面。

::: info
jitLLM Spring AI 整合是由 jitLLM 專案維護的外部模組，並非 Spring AI 存放庫的一部分。
其構件會隨著每次 jitLLM 發行版本，以 `io.github.beehive-lab` 群組發布至 Maven Central。
如需最新詳細資訊，請參閱 [jitLLM Spring AI README](https://github.com/beehive-lab/jitllm/tree/main/spring-ai)。
:::

## 先決條件 {#_prerequisites}

- **Java 21 或更新版本。** jitLLM 使用孵化中的 Vector API，因此執行它的每個 JVM 都需要 `--add-modules jdk.incubator.vector`，在 JDK 21 上還需要 `--enable-preview`。
- **Spring Boot 4.2 與 Spring AI 2.1。** jitLLM `3.1.1` 是首個包含此整合的發行版本，針對 Spring Boot `4.2.0` 與 Spring AI `2.1.0` 建置並進行測試。
- **GGUF 模型**（FP16、Q8_0 或 Q4_0），屬於 jitLLM 支援的系列，例如 Llama 3、Mistral、Qwen 2.5 與 3、Phi-3、IBM Granite、Gemma 4 或 DeepSeek-R1-Distill。
- **僅限 GPU：** 適用於您的 JDK 系列與 GPU 後端的 [TornadoVM SDK](https://www.tornadovm.org/downloads)，也可透過 SDKMAN! 取得（`sdk install tornadovm`）。

不需要 API 金鑰或外部服務。

每個 jitLLM 發行版本都提供兩種 JDK 系列：適用於 JDK 22 及更高版本的 `<version>-jdk22plus`，以及適用於 JDK 21 的 `<version>-jdk21`。
請為每個 jitLLM 構件使用相同的後綴：每個系列都相依於相同系列的 jitLLM。

## 自動配置 {#_auto_configuration}

jitLLM Spring Boot starter 為聊天模型提供自動配置。
匯入 Spring AI BOM，然後新增 starter：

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
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>io.github.beehive-lab</groupId>
        <artifactId>jitllm-spring-ai-spring-boot-starter</artifactId>
        <version>3.1.1-jdk22plus</version> <!-- 3.1.1-jdk21 on JDK 21 -->
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.1.0')
    implementation 'io.github.beehive-lab:jitllm-spring-ai-spring-boot-starter:3.1.1-jdk22plus'
}
```

:::

該 starter 還會引入 `spring-ai-client-chat`，以及 `ChatClient.Builder`、工具呼叫和聊天記憶（chat memory）的自動配置。

jitLLM 將 TornadoVM 交給 TornadoVM SDK 處理，`tornado` 啟動器會將其放入模組路徑中。
它的 CPU 路徑仍使用 TornadoVM 的陣列型別，因此在沒有 SDK 的情況下於 CPU 上執行的應用程式，還需要 jitLLM 所建置之 TornadoVM 發行版本的 `tornado-api`，且範圍（scope）為 `runtime`：

```xml
<dependency>
    <groupId>io.github.beehive-lab</groupId>
    <artifactId>tornado-api</artifactId>
    <version>8.2.0-jdk22plus</version> <!-- 8.2.0-jdk21 on JDK 21 -->
    <scope>runtime</scope>
</dependency>
```

當應用程式透過 TornadoVM 執行時請勿新增它：SDK 已經提供了該相依項。

::: tip
對於從 [start.spring.io](https://start.spring.io) 產生的 Spring Boot 專案，請選取 Java 21 或更新版本以及 Spring Boot 4.2，且不要新增 Spring AI 模型 starter。
jitLLM 未列於該處，因此您需要手動新增上述相依性。
:::

### 聊天屬性 {#_chat_properties}

::: info
當設定了 `spring.ai.jitllm.chat.model-path` 或 `spring.ai.jitllm.chat.model-url`，且 `spring.ai.model.chat` 為 `jitllm` 或未設定時，聊天自動配置便會啟用。

若要停用，請將 `spring.ai.model.chat` 設定為任何其他值，例如 `none`。
:::

前綴 `spring.ai.jitllm.chat` 是 jitLLM 聊天模型的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.chat | 選取聊天提供者。將其設定為 `jitllm`。 | - |
| spring.ai.jitllm.chat.model-path | 要載入的 GGUF 模型檔案。設定此項或 `model-url`。 | - |
| spring.ai.jitllm.chat.model-url | 下載一次至快取目錄的 GGUF 模型：`https` URL，或 Hugging Face 存放庫 `main` 分支上檔案的 `hf://<owner>/<repository>/<file>.gguf`。設定此項或 `model-path`。 | - |
| spring.ai.jitllm.chat.cache-directory | 存放已下載模型的目錄。 | `~/.cache/jitllm/models` |
| spring.ai.jitllm.chat.hugging-face-token | Hugging Face 存取權杖，用於受限（gated）或私人模型。僅針對 `hf://` 的 `model-url` 發送至 Hugging Face。 | - |
| spring.ai.jitllm.chat.thinking | 具有推理階段的模型（例如 Qwen 3）是否使用該階段：`default`（模型自身行為）、`enabled` 或 `disabled`。無法表示該控制項的模型會拒絕 `enabled` 和 `disabled`。 | `default` |
| spring.ai.jitllm.chat.model-name | 回應元資料中回報的模型名稱。 | 模型檔案名稱 |
| spring.ai.jitllm.chat.on-gpu | 透過 TornadoVM 在 GPU 上執行。JVM 必須透過 TornadoVM 啟動並帶有 `-Duse.tornadovm=true`。後端為 SDK 所提供的任一後端。 | `false` |
| spring.ai.jitllm.chat.context-length | 要分配的上下文長度（以 token 為單位）。`0` 表示使用模型自身的設定。 | `0` |
| spring.ai.jitllm.chat.max-tokens | 要生成的最大 token 數量。 | `512` |
| spring.ai.jitllm.chat.temperature | 取樣溫度。 | `0.1` |
| spring.ai.jitllm.chat.top-p | 核取樣（nucleus sampling）機率質量。 | `0.95` |
| spring.ai.jitllm.chat.seed | 取樣種子。 | - |
| spring.ai.jitllm.chat.stop-sequences | 當出現在輸出中時會停止生成的序列。 | - |

`ChatOptions` 中接受 `topK`、`frequencyPenalty` 和 `presencePenalty`，但會予以忽略：jitLLM 的取樣器不支援這些選項。

::: tip
取樣屬性（`max-tokens`、`temperature`、`top-p`、`seed`、`stop-sequences`）可以透過 `JitLlmChatOptions` 在每次請求時進行覆寫。
其餘屬性則在模型載入時固定。
:::

## 下載模型 {#_downloading_models}

除了本機檔案之外，也可以指定要下載的模型名稱：

```properties
spring.ai.jitllm.chat.model-url=hf://unsloth/Qwen3-0.6B-GGUF/Qwen3-0.6B-Q8_0.gguf
```

檔案會在啟動時下載至 `<cache-directory>/<owner>/<repository>/<file>`（若是 `https` URL 則為 `<cache-directory>/<host>/<path>`），後續啟動將直接使用快取的複本。
下載內容會先寫入 `.part` 檔案，僅在完全完成時才會移至目標位置。

## 執行階段選項 {#chat-options}

`JitLlmChatOptions` 提供了個別請求的選項：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        JitLlmChatOptions.builder()
            .temperature(0.4)
            .maxTokens(256)
        .build()
    ));
```

## 工具呼叫 {#_tool_calling}

jitLLM 使用模型自身的聊天範本來提供工具並剖析模型所發出的呼叫，接著由 Spring AI 負責執行；請參閱[工具呼叫](../../../tools/index.md)。
此整合執行了 Spring AI 的共用 `ToolCallingAdvisor` 測試套件，Qwen3.8-27B 透過 `call` 與 `stream` 完全通過了該測試。
較小的模型也可以呼叫工具，但在單次回合中處理多個工具，或是處理必須由模型自行填寫的工具結構結構定義（schema）時，可靠度較低。
工具呼叫需要支援該功能的聊天格式，例如 Llama 3、Qwen 3、Gemma 4、IBM Granite 及 LFM2。
Mistral 與 Phi-3 則不支援：向它們提供工具的請求將會失敗並拋出 `UnsupportedOperationException`，而 `JitLlmChatModel.supportsToolCalling()` 可指出模型是否支援。
目前不支援強制工具選取（forced tool choice）以及將工具與 JSON 回應格式合併使用。
當請求提供工具時，串流呼叫會在單一區塊中傳回回應，因為只有在生成結束後才能得知完整的呼叫。

## 推理（Thinking） {#_reasoning_thinking}

對於像 Qwen 3 這類的推理模型，`<think>` 區塊的內容會從回答中移除，並以助手訊息（assistant message）的 `ReasoningPart` 形式傳回：

- `getReasoning()` 會傳回推理過程，而 `getText()` 僅傳回最終回答。
- 在串流中，推理過程會以獨立的區塊傳送，包含 `ReasoningPart` 且不含文字，因此 `ChatClient.stream().content()` 僅會傳回回答，而 `MessageAggregator` 會將推理過程與其分開存放。

```java
AssistantMessage message = chatModel.call(new Prompt("How many r's are in strawberry?"))
    .getResult().getOutput();
String reasoning = message.getReasoning().stream()
    .map(ReasoningPart::text)
    .collect(Collectors.joining());
String answer = message.getText();
```

設定 `spring.ai.jitllm.chat.thinking=disabled` 可跳過推理階段，以節省所需的 token 和時間。
jitLLM 將推理模式視為模型配置，因此它是在載入模型時設定，而非按個別請求設定。

::: info
推理過程會計入 `max-tokens`。
在預設值為 512 的情況下，推理模型可能會耗盡所有配額在思考上，並傳回空的回復，且結束原因為 `LENGTH`，這尤其會破壞結構化輸出。
請調高 `max-tokens`（Qwen 3 適合設為 2048）或停用 thinking 功能。
:::

## 在 GPU 上執行 {#_running_on_a_gpu}

設定 `spring.ai.jitllm.chat.on-gpu=true` 並透過 TornadoVM 的啟動器啟動應用程式：

```bash
tornado --jvm="-Duse.tornadovm=true --add-modules jdk.incubator.vector -Dtornado.device.memory=8GB" \
  -cp "target/classes:$(cat cp.txt)" com.example.Application
```

回應元資料會回報 `on-gpu` 以及提示詞和生成的 token 速率。

在載入至 GPU 之前，系統會從模型的元資料預測其裝置記憶體需求並記錄至日誌中，同時與 TornadoVM 的預算 `-Dtornado.device.memory` 進行比較；若預測會超出記憶體，將記錄一則警告。
如果模型耗盡裝置記憶體，則會失敗並拋出 `IllegalStateException`，指出可以調整的項目（更大的記憶體預算、更短的上下文，或是更小或量化程度更高的模型）：這會發生在啟動時，或者對於在首次請求時才建立執行計畫的後端，則發生在首次請求時。

::: info
每個 JVM 請僅載入一個 GPU 模型。關閉某個 GPU 模型會重設 TornadoVM 的狀態，而同一個 JVM 中的另一個 GPU 模型可能仍在使用該狀態。
:::

## 手動配置 {#_manual_configuration}

若要在沒有 Spring Boot 自動配置的情況下使用 jitLLM，請將 starter 替換為核心整合模組與 `ChatClient` API：

::: code-group

```xml [Maven]
<dependency>
    <groupId>io.github.beehive-lab</groupId>
    <artifactId>jitllm-spring-ai</artifactId>
    <version>3.1.1-jdk22plus</version> <!-- 3.1.1-jdk21 on JDK 21 -->
</dependency>
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-client-chat</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'io.github.beehive-lab:jitllm-spring-ai:3.1.1-jdk22plus'
    implementation 'org.springframework.ai:spring-ai-client-chat'
}
```

:::

`JitLlmChatModel` 會在建置時載入模型。
當您自行建置模型時，應用程式擁有該模型的所有權：請使用 try-with-resources 或在關閉時將其關閉。

```java
try (JitLlmChatModel chatModel = JitLlmChatModel.builder()
        .modelPath(Path.of("/models/Qwen3-0.6B-F16.gguf"))
        .onGpu(true)
        .defaultOptions(JitLlmChatOptions.builder().temperature(0.2).build())
        .build()) {
    String answer = ChatClient.create(chatModel).prompt("Tell me a joke").call().content();
}
```

## 相關頁面 {#_related_pages}

- [Chat Model API](../../../models/chat.md)
- [Tool Calling](../../../tools/index.md)
- [jitLLM Spring AI README](https://github.com/beehive-lab/jitllm/tree/main/spring-ai)