# OpenTelemetry 支援

此頁面詳細說明在 Koog 代理架構（agentic framework）中對 OpenTelemetry 的支援，用於追蹤（trace）與監控你的 AI 代理（agent）。

## 概述 {id="overview"}

OpenTelemetry 是一套可觀測性架構，提供用於從應用程式產生、收集與匯出遙測資料（追蹤）的工具。Koog OpenTelemetry 功能允許你檢測（instrument）你的 AI 代理以收集遙測資料，這可以幫助你：

- 監控代理的效能與行為
- 偵錯複雜代理工作流程中的問題
- 將代理的執行流程視覺化
- 追蹤 LLM 呼叫與工具使用情況
- 分析代理行為模式

## OpenTelemetry 核心概念 {id="key-opentelemetry-concepts"}

- **Spans**：span 代表分散式追蹤中的單一工作單元或操作。它們指出應用程式中特定活動的開始與結束，例如代理執行、函式呼叫、LLM 呼叫或工具呼叫。
- **Attributes**：attribute 提供有關遙測相關項目（例如 span）的元資料。Attribute 以鍵值組（key-value pairs）表示。
- **Events**：event 是 span 生命週期內的特定時間點（span 相關事件），代表發生的某些潛在值得注意的事件。
- **Exporters**：exporter 是負責將收集到的遙測資料傳送至各種後端或目的地的組件。
- **Collectors**：collector 接收、處理並匯出遙測資料。它們充當應用程式與可觀測性後端之間的中介。
- **Samplers**：sampler 根據取樣策略決定是否應記錄追蹤。它們用於管理遙測資料的量。
- **Resources**：resource 代表產生遙測資料的實體。它們由資源屬性識別，這些屬性是提供有關該資源資訊的鍵值組。

Koog 中的 OpenTelemetry 功能會自動為各種代理事件建立 span，包括：

- 代理執行開始與結束
- 節點執行
- LLM 呼叫
- 工具呼叫

## 安裝 {id="installation"}

若要在 Koog 中使用 OpenTelemetry，請將 OpenTelemetry 功能新增至你的代理：

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    -->
    ```kotlin
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant.",
        installFeatures = {
            install(OpenTelemetry) {
                // 配置選項放在這裡
            }
        }
    )
    ```
    <!--- KNIT example-opentelemetry-support-01.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    public class exampleOpentelemetrySupportJava01 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    var agent = AIAgent.builder()
        .promptExecutor(promptExecutor)
        .llmModel(OpenAIModels.Chat.GPT4o)
        .systemPrompt("You are a helpful assistant.")
        .install(OpenTelemetry.Feature, config -> {
            // 配置選項放在這裡
        })
        .build();
    ```
    <!--- KNIT exampleOpentelemetrySupportJava01.java -->

## 配置 {id="configuration"}

### 基本配置 {id="basic-configuration"}

以下是在代理中配置 OpenTelemetry 功能時可設定的完整可用屬性清單：

| 名稱             | 資料型別  | 預設值                       | 描述                                                                         |
|------------------|-----------|------------------------------|------------------------------------------------------------------------------|
| `serviceName`    | `String`  | `ai.koog`                    | 被檢測的服務名稱。                                                           |
| `serviceVersion` | `String`  | 目前的 Koog 程式庫版本       | 被檢測的服務版本。                                                           |
| `isVerbose`      | `Boolean` | `false`                      | 是否啟用詳細記錄以偵錯 OpenTelemetry 配置。                                  |
| `tracer`         | `Tracer`  |                              | 用於建立 span 的 OpenTelemetry tracer 執行個體。                              |

!!! note
`tracer` 屬性是一個你可以存取的公用屬性，但它是根據你提供的匯出器與資源屬性自動配置的。

`OpenTelemetryConfig` 類別還包含代表與不同配置項目相關操作的方法。以下是使用基本配置項目組安裝 OpenTelemetry 功能的範例：

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.logging.LoggingSpanExporter
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        // 設定你的服務配置
        setServiceInfo("my-agent-service", "1.0.0")
        
        // 新增 Logging 匯出器
        addSpanExporter(LoggingSpanExporter.create())
    }
    ```
    <!--- KNIT example-opentelemetry-support-02.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.logging.LoggingSpanExporter;
    public class exampleOpentelemetrySupportJava02 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        // 設定你的服務配置
        config.setServiceInfo("my-agent-service", "1.0.0");

        // 新增 Logging 匯出器
        config.addSpanExporter(LoggingSpanExporter.create());
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava02.java -->

有關可用方法的參考，請參閱以下章節。

#### setServiceInfo {id="setserviceinfo"}

設定服務資訊，包括名稱和版本。接受以下引數：

| 名稱               | 資料型別 | 必要 | 預設值 | 描述                                                        |
|--------------------|----------|------|--------|-------------------------------------------------------------|
| `serviceName`      | String   | 是   |        | 被檢測的服務名稱。                                          |
| `serviceVersion`   | String   | 是   |        | 被檢測的服務版本。                                          |

#### addSpanExporter {id="addspanexporter"}

新增 span 匯出器以將遙測資料傳送至外部系統。接受以下引數：

| 名稱       | 資料型別       | 必要 | 預設值 | 描述                                                                          |
|------------|----------------|------|--------|-------------------------------------------------------------------------------|
| `exporter` | `SpanExporter` | 是   |        | 要新增至自訂 span 匯出器清單中的 `SpanExporter` 執行個體。                    |

Kotlin SDK (`io.opentelemetry.kotlin.tracing.export.SpanExporter`) 與 Java SDK (`io.opentelemetry.sdk.trace.export.SpanExporter`) 匯出器均受支援。Java SDK 匯出器會透過相容橋接器（compat bridge）自動轉換。

匯出器會註冊在 `batchSpanProcessor` 之後——這是 OpenTelemetry 推薦用於生產環境的預設值：span 會在背景工作執行緒上進行緩衝並清理（flush），因此當 span 結束時，代理永遠不會阻塞在網路 I/O 上。如果你需要完全控制處理器（自訂批次參數、用於測試的簡單處理器或複合處理器），請改用 [`addSpanProcessor`](#addspanprocessor)。

#### addSpanProcessor {id="addspanprocessor"}

直接註冊 `SpanProcessor`，繞過 [`addSpanExporter`](#addspanexporter) 所進行的 `batchSpanProcessor` 包裝。工廠方法在 SDK 的 `TraceExportConfigDsl` 作用域內執行，該作用域公開了 `batchSpanProcessor`、`simpleSpanProcessor` 和 `compositeSpanProcessor`。接受以下引數：

| 名稱      | 資料型別                                 | 必要 | 預設值 | 描述                                                                     |
|-----------|------------------------------------------|------|--------|--------------------------------------------------------------------------|
| `factory` | `TraceExportConfigDsl.() -> SpanProcessor` | 是   |        | 回傳要註冊之 `SpanProcessor` 的 Lambda。                                 |

在以下情況使用此方法：

- 你需要自訂批次參數：`addSpanProcessor { batchSpanProcessor(exporter, scheduleDelayMs = 500) }`。
- 你希望同步清理 span（在測試中很有用）：`addSpanProcessor { simpleSpanProcessor(exporter) }`。
- 你想同時散發到多個處理器：`addSpanProcessor { compositeSpanProcessor(p1, p2) }`。

對於 Java SDK 匯出器，請先使用 compat 套件中的 `toOtelKotlinSpanExporter()` 進行包裝。

#### addResourceAttributes {id="addresourceattributes"}

新增資源屬性以提供有關服務的額外上下文。接受以下引數：

| 名稱         | 資料型別           | 必要 | 預設值 | 描述                                                                   |
|--------------|--------------------|------|--------|------------------------------------------------------------------------|
| `attributes` | `Map<String, Any>` | 是   |        | 提供有關服務的額外詳細資訊的鍵值組。支援的值型別：`String`、`Long`、`Double`、`Boolean`。 |

#### setVerbose {id="setverbose"}

啟用或停用詳細記錄。接受以下引數：

| 名稱      | 資料型別  | 必要 | 預設值  | 描述                                                            |
|-----------|-----------|------|---------|-----------------------------------------------------------------|
| `verbose` | `Boolean` | 是   | `false` | 若為 true，應用程式將收集更詳細的遙測資料。                     |

!!! note

    基於安全考量，OpenTelemetry span 的某些內容預設會被遮罩。例如，LLM 訊息會被遮罩為 `HIDDEN:non-empty`，而非實際的訊息內容。若要取得內容，請將 `verbose` 引數的值設為 `true`。

#### addMetricExporter {id="addmetricexporter"}

新增指標匯出器以將指標資料傳送至外部系統。接受以下引數：

| 名稱            | 資料型別         | 必要 | 預設值 | 描述                                                                         |
|-----------------|------------------|------|--------|------------------------------------------------------------------------------|
| `exporter`      | `MetricExporter` | 是   |        | 要向定期指標讀取器註冊的 `MetricExporter` 執行個體。                         |
| `meterInterval` | `Duration`       | 否   | `1s`   | 指標讀取之間的間隔。亦可作為 `java.time.Duration` 使用。                     |

如果未註冊任何指標匯出器，指標功能將被停用。指標是由 Java OpenTelemetry SDK 支援的僅限 JVM 功能；Kotlin Multiplatform SDK 0.2.0 尚未公開指標 API。

#### addMetricFilter {id="addmetricfilter"}

限制針對特定指標儀器所回報的屬性鍵。這會安裝一個 OpenTelemetry `View`，該視圖會捨棄任何未列出的屬性。接受以下引數：

| 名稱            | 資料型別      | 必要 | 預設值 | 描述                                                        |
|-----------------|---------------|------|--------|-------------------------------------------------------------|
| `metricName`    | `String`      | 是   |        | 要套用篩選器的指標儀器名稱。                                |
| `keysToRetain`  | `Set<String>` | 是   |        | 應為此指標保留的屬性鍵。                                    |

使用此方法可防止高基數（high-cardinality）屬性（例如請求識別碼）使你的指標後端不堪負荷，同時仍能匯出指標本身。

### 進階配置 {id="advanced-configuration"}

對於更進階的配置，你還可以自訂資源屬性，以新增有關產生遙測資料之處理程序的更多資訊。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.logging.LoggingSpanExporter
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        // 設定你的服務配置
        setServiceInfo("my-agent-service", "1.0.0")
        
        // 新增 Logging 匯出器
        addSpanExporter(LoggingSpanExporter.create())
    
        // 新增資源屬性
        addResourceAttributes(mapOf(
            "custom.attribute" to "custom-value")
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-03.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.logging.LoggingSpanExporter;
    import java.util.Map;
    public class exampleOpentelemetrySupportJava03 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        // 設定你的服務配置
        config.setServiceInfo("my-agent-service", "1.0.0");

        // 新增 Logging 匯出器
        config.addSpanExporter(LoggingSpanExporter.create());

        // 新增資源屬性
        config.addResourceAttributes(Map.of(
            "custom.attribute", "custom-value"
        ));
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava03.java -->

#### 資源屬性 {id="resource-attributes"}

資源屬性代表有關產生遙測資料之處理程序的額外資訊。Koog 包含一組預設設定的資源屬性：

- `service.name`
- `service.version`
- `service.instance.time`
- `os.type`
- `os.version`
- `os.arch`

`service.name` 屬性的預設值為 `ai.koog`，而預設的 `service.version` 值為目前使用的 Koog 程式庫版本。

除了預設資源屬性外，你還可以新增自訂屬性。要在 Koog 中的 OpenTelemetry 配置中新增自訂屬性，請在 OpenTelemetry 配置中使用 `addResourceAttributes()` 方法，該方法接受鍵和值作為其引數。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant.",
        installFeatures = {
            install(OpenTelemetry) {
    -->
    <!--- SUFFIX
            }
        }
    )
    -->
    ```kotlin
    addResourceAttributes(mapOf(
        "custom.attribute" to "custom-value")
    )
    ```
    <!--- KNIT example-opentelemetry-support-04.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import java.util.Map;
    public class exampleOpentelemetrySupportJava04 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .install(OpenTelemetry.Feature, config -> {
    -->
    <!--- SUFFIX
                })
                .build();
        }
    }
    -->
    ```java
    config.addResourceAttributes(Map.of(
        "custom.attribute", "custom-value"
    ));
    ```
    <!--- KNIT exampleOpentelemetrySupportJava04.java -->

## 會追蹤哪些內容 {id="what-gets-traced"}

OpenTelemetry 功能會擷取以下代理活動：

- **代理生命週期事件**：代理啟動、停止、錯誤
- **LLM 互動**：提示、回應、權杖使用量、延遲和失敗（當 LLM 呼叫擲出例外時，span 會被標記為 span 狀態 `ERROR` 和 `error.type`）
- **工具呼叫**：工具叫用的執行追蹤
- **系統上下文**：模型名稱、環境、Koog 版本等元資料

預設情況下，LLM 提示和回應的內容在匯出的 span 中會被遮罩，以避免暴露敏感資料。若要包含完整內容，請呼叫 [`setVerbose(true)`](#setverbose)。

有關個別 span 型別和屬性的詳細說明，請參閱 [Span 型別與屬性](#span-types-and-attributes)。

## Span 型別與屬性 {id="span-types-and-attributes"}

OpenTelemetry 功能會自動建立不同型別的 span，以追蹤代理中的各種操作：

- **CreateAgentSpan**：在你執行代理時建立，在代理關閉或處理程序終止時關閉。
- **InvokeAgentSpan**：代理的叫用。
- **StrategySpan**：代理策略（最上層執行流程）的執行。
- **NodeExecuteSpan**：代理策略中節點的執行。這是自訂的 Koog 專用 span。
- **SubgraphExecuteSpan**：代理策略內子圖的執行。這是自訂的 Koog 專用 span。
- **InferenceSpan**：LLM 呼叫。
- **ExecuteToolSpan**：工具呼叫。
- **McpClientSpan**：MCP (Model Context Protocol) 用戶端操作。此 span 遵循 OpenTelemetry 的 MCP 語意慣例。

Span 以巢狀階層結構組織。以下是 span 結構的範例：

```text
CreateAgentSpan
    InvokeAgentSpan
        StrategySpan
            NodeExecuteSpan
                InferenceSpan
            NodeExecuteSpan
                ExecuteToolSpan
            SubgraphExecuteSpan
                NodeExecuteSpan
                    InferenceSpan
```
<!--- KNIT example-opentelemetry-support-01.txt -->

### Span 屬性 {id="span-attributes"}

Span 屬性提供與 span 相關的元資料。每個 span 都有自己的一組屬性，而某些 span 也可以重複出現屬性。

Koog 支援一系列預先定義的屬性，這些屬性遵循 OpenTelemetry 的[生成式 AI span 語意慣例](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/)。例如，該慣例定義了一個名為 `gen_ai.conversation.id` 的屬性，該屬性通常是 span 的必要屬性。在 Koog 中，此屬性的值是代理執行的唯一識別碼，當你呼叫 `agent.run()` 方法時會自動設定。

此外，Koog 還包含自訂的 Koog 專用屬性。你可以透過 `koog.` 前綴辨識其中的大部分屬性。以下是可用的自訂屬性：

- `koog.strategy.name`：代理策略的名稱。策略是描述代理用途的 Koog 相關實體。用於 `StrategySpan` span。
- `koog.node.id`：正在執行的節點的識別碼（名稱）。用於 `NodeExecuteSpan` span。
- `koog.node.input`：在執行開始時傳遞給節點的輸入。當節點啟動時存在於 `NodeExecuteSpan` 上。
- `koog.node.output`：節點完成時產生的輸出。當節點成功完成時存在於 `NodeExecuteSpan` 上。
- `koog.subgraph.id`：正在執行的子圖的識別碼（名稱）。用於 `SubgraphExecuteSpan` span。
- `koog.subgraph.input`：在執行開始時傳遞給子圖的輸入。當子圖啟動時存在於 `SubgraphExecuteSpan` 上。
- `koog.subgraph.output`：子圖完成時產生的輸出。當子圖成功完成時存在於 `SubgraphExecuteSpan` 上。
- `koog.moderation.result`：當 LLM 呼叫有審核結果可用時，經過 JSON 編碼的審核結果。僅在對該呼叫執行了審核時存在於 `InferenceSpan` 上。OpenTelemetry GenAI 語意慣例並未定義審核屬性，因此 Koog 在 `koog.` 命名空間下發佈此屬性。

### 訊息內容 {id="message-content"}

根據 OpenTelemetry GenAI 語意慣例，訊息內容是透過兩個 span 屬性而非單一訊息事件攜帶在 `InferenceSpan` 上：

- `gen_ai.input.messages`：傳送給模型的訊息 JSON 陣列（system / user / assistant / tool 角色）。
- `gen_ai.output.messages`：模型傳回的訊息 JSON 陣列。

`InvokeAgentSpan` 在整個執行過程中攜帶相同的兩個屬性：`gen_ai.input.messages` 保存執行開始時所配置的提示，而 `gen_ai.output.messages` 保存該次執行產生的助理回應。其 `gen_ai.usage.input_tokens` 和 `gen_ai.usage.output_tokens` 屬性會加總這些回應的使用量。

早期版本的 Koog 發出針對個別訊息的 OpenTelemetry 事件（`gen_ai.system.message`、`gen_ai.user.message`、`gen_ai.assistant.message`、`gen_ai.tool.message`、`gen_ai.choice`）來擷取訊息內容。這些事件已從 OpenTelemetry GenAI 規範中移除，Koog 不再發出這些事件。仍期望使用索引形式 `gen_ai.prompt.{i}.*` / `gen_ai.completion.{i}.*` 的後端（Langfuse、Weave）會繼續透過相應的 span 配接器接收它。

## 指標 {id="metrics"}

除了 span 之外，OpenTelemetry 功能還會發出遵循 OpenTelemetry [GenAI 指標語意慣例](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-metrics/)的指標。指標會透過經由 [addMetricExporter](#addmetricexporter) 配置的 meter provider 匯出；如果未註冊任何匯出器，預設會使用主控台 `LoggingMetricExporter`。

已註冊以下儀器：

| 名稱                                | 儀器      | 單位     | 描述                                                                                                        |
|-------------------------------------|-----------|----------|-------------------------------------------------------------------------------------------------------------|
| `gen_ai.client.token.usage`         | Histogram | `{token}`| 針對每次 LLM 呼叫所回報的權杖使用量，依 `gen_ai.token.type`（`input`/`output`）劃分。                      |
| `gen_ai.client.operation.duration`  | Histogram | `s`      | GenAI 操作的持續時間——包括 `text_completion`（LLM 呼叫）和 `execute_tool`（工具叫用）。                     |
| `koog.gen_ai.client.tool.call.count`| Counter   | `{call}` | 由代理執行的工具呼叫的 Koog 專用計數器，以工具名稱和呼叫狀態為標籤。                                        |

根據語意慣例，提供明確的直方圖值區邊界（histogram bucket boundaries）作為建議：

- `gen_ai.client.token.usage`：`[1, 4, 16, 64, 256, 1024, 4096, 16384, 65536, 262144, 1048576, 4194304, 16777216, 67108864]`
- `gen_ai.client.operation.duration`：`[0.01, 0.02, 0.04, 0.08, 0.16, 0.32, 0.64, 1.28, 2.56, 5.12, 10.24, 20.48, 40.96, 81.92]`

### gen_ai.provider.name {id="gen_aiprovidername"}

每個資料點都攜帶一個 `gen_ai.provider.name` 屬性：

- 對於 `text_completion` 操作，其值為 LLM 提供者 ID（例如 `openai`、`anthropic`）。
- 對於 `execute_tool` 操作，其值為 `koog`，因為工具執行是在處理程序內部進行，而非針對第三方提供者。MCP 工具執行會保留此值，並透過相應 span 上的獨立 `mcp.*` 屬性呈現 MCP 專用詳細資訊，從而使工具指標保持低基數。

### error.type {id="errortype"}

根據 GenAI semconv 的要求，`error.type` 僅設定在失敗的 `gen_ai.client.operation.duration` 資料點上。該值是導致失敗的錯誤的標準 Java 類別名稱，因此它受限於例外階層結構，可以安全地用作指標維度：

- `AIAgentError` 的子類別——用於 `execute_tool` 失敗和工具驗證失敗。
- LLM 用戶端或代理執行階段引發的任何 `Throwable`——用於透過代理層級失敗掛鉤呈現的 `text_completion` 失敗。
- `_OTHER`——當執行中的操作在代理關閉時清理且沒有關聯錯誤時的備援。

成功操作不會設定此屬性。

### restrictToolNameCardinality {id="restricttoolnamecardinality"}

工具指標標有 `gen_ai.tool.name`。如果你公開的工具名稱是動態的或由使用者產生的，則工具名稱的基數可能會無限制地增長。使用 `restrictToolNameCardinality` 將允許清單之外的任何名稱對應到單一備援值。

若要進行適用於任何儀器和任何屬性鍵的指標專用屬性篩選，請使用 [addMetricFilter](#addmetricfilter)。

## 匯出器 {id="exporters"}

匯出器會將收集到的遙測資料傳送至 OpenTelemetry Collector 或其他類型的目的地或後端實作。若要新增匯出器，請在安裝 OpenTelemetry 功能時使用 `addSpanExporter()` 方法。該方法接受以下引數：

| 名稱       | 資料型別     | 必要 | 預設 | 描述                                                                          |
|------------|--------------|------|------|-------------------------------------------------------------------------------|
| `exporter` | SpanExporter | 是   |      | 要新增至自訂 span 匯出器清單中的 SpanExporter 執行個體。                      |

以下章節提供有關一些最常用匯出器的資訊。Koog 同時接受 Kotlin SDK 與 Java SDK 匯出器——Java SDK 匯出器會透過相容橋接器自動轉換。

!!! note
如果你未配置任何自訂匯出器，Koog 將預設使用主控台 stdout 匯出器。這有助於本機開發與偵錯。

### Logging 匯出器 {id="logging-exporter"}

將追蹤資訊輸出到主控台的記錄匯出器。`LoggingSpanExporter` (`io.opentelemetry.exporter.logging.LoggingSpanExporter`) 是 `opentelemetry-java` SDK 的一部分。

此類型的匯出對於開發與偵錯用途非常有用。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.logging.LoggingSpanExporter
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        // 新增 logging 匯出器
        addSpanExporter(LoggingSpanExporter.create())
        // 根據需要新增更多匯出器
    }
    ```
    <!--- KNIT example-opentelemetry-support-05.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.logging.LoggingSpanExporter;
    public class exampleOpentelemetrySupportJava05 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        // 新增 logging 匯出器
        config.addSpanExporter(LoggingSpanExporter.create());
        // 根據需要新增更多匯出器
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava05.java -->

### OpenTelemetry HTTP 匯出器 {id="opentelemetry-http-exporter"}

OpenTelemetry HTTP 匯出器 (`OtlpHttpSpanExporter`) 是 `opentelemetry-java` SDK (`io.opentelemetry.exporter.otlp.http.trace.OtlpHttpSpanExporter`) 的一部分，並透過 HTTP 將 span 資料傳送至後端。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.otlp.http.trace.OtlpHttpSpanExporter
    import java.util.concurrent.TimeUnit
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    const val AUTH_STRING = ""
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        // 新增 OpenTelemetry HTTP 匯出器 
        addSpanExporter(
            OtlpHttpSpanExporter.builder()
                // 設定等待 collector 處理匯出的一批 span 的最長時間 
                .setTimeout(30, TimeUnit.SECONDS)
                // 設定要連線的 OpenTelemetry 端點
                .setEndpoint("http://localhost:3000/api/public/otel/v1/traces")
                // 新增授權標頭
                .addHeader("Authorization", "Basic $AUTH_STRING")
                .build()
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-06.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.otlp.http.trace.OtlpHttpSpanExporter;
    import java.util.concurrent.TimeUnit;
    public class exampleOpentelemetrySupportJava06 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            String AUTH_STRING = "";
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        // 新增 OpenTelemetry HTTP 匯出器
        config.addSpanExporter(
            OtlpHttpSpanExporter.builder()
                // 設定等待 collector 處理匯出的一批 span 的最長時間
                .setTimeout(30, TimeUnit.SECONDS)
                // 設定要連線的 OpenTelemetry 端點
                .setEndpoint("http://localhost:3000/api/public/otel/v1/traces")
                // 新增授權標頭
                .addHeader("Authorization", "Basic " + AUTH_STRING)
                .build()
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava06.java -->

### OpenTelemetry gRPC 匯出器 {id="opentelemetry-grpc-exporter"}

OpenTelemetry gRPC 匯出器 (`OtlpGrpcSpanExporter`) 是 `opentelemetry-java` SDK (`io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter`) 的一部分。它透過 gRPC 將遙測資料匯出到後端，並允許你定義接收資料的後端、collector 或端點的主機與連接埠。預設連接埠為 `4317`。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        // 新增 OpenTelemetry gRPC 匯出器 
        addSpanExporter(
            OtlpGrpcSpanExporter.builder()
                // 設定主機與連接埠
                .setEndpoint("http://localhost:4317")
                .build()
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-07.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter;
    public class exampleOpentelemetrySupportJava07 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        // 新增 OpenTelemetry gRPC 匯出器
        config.addSpanExporter(
            OtlpGrpcSpanExporter.builder()
                // 設定主機與連接埠
                .setEndpoint("http://localhost:4317")
                .build()
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava07.java -->

## 與 Langfuse 整合 {id="integration-with-langfuse"}

Langfuse 為 LLM/代理工作負載提供追蹤視覺化與分析。

你可以使用協助程式函式將 Koog 配置為直接將 OpenTelemetry 追蹤匯出至 Langfuse：

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor 
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        addLangfuseExporter(
            langfuseUrl = "https://cloud.langfuse.com",
            langfusePublicKey = "...",
            langfuseSecretKey = "..."
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-08.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    public class exampleOpentelemetrySupportJava08 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        LangfuseKt.addLangfuseExporter(
            config,
            "https://cloud.langfuse.com",
            "...",
            "..."
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava08.java -->

請閱讀有關與 Langfuse 整合的[完整文件](opentelemetry-langfuse-exporter.md)。

## 與 W&B Weave 整合 {id="integration-with-wb-weave"}

W&B Weave 為 LLM/代理工作負載提供追蹤視覺化與分析。可透過預先定義的匯出器配置與 W&B Weave 的整合：

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.agents.features.opentelemetry.integration.weave.addWeaveExporter
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        addWeaveExporter(
            weaveOtelBaseUrl = "https://trace.wandb.ai",
            weaveEntity = "my-team",
            weaveProjectName = "my-project",
            weaveApiKey = "..."
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-09.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.agents.features.opentelemetry.integration.weave.WeaveKt;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    public class exampleOpentelemetrySupportJava09 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        WeaveKt.addWeaveExporter(
            config,
            "https://trace.wandb.ai",
            "my-team",
            "my-project",
            "..."
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava09.java -->

請閱讀有關與 W&B Weave 整合的[完整文件](opentelemetry-weave-exporter.md)。

## 與 Datadog 整合 {id="integration-with-datadog"}

Datadog 為雲端規模應用程式提供監控、可觀測性與分析。可透過預先定義的匯出器配置與 Datadog 的整合：

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        addDatadogExporter(
            datadogApiKey = "...",
            url = "datadoghq.com"
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-10.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.agents.features.opentelemetry.integration.datadog.DatadogKt;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    public class exampleOpentelemetrySupportJava10 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        DatadogKt.addDatadogExporter(
            config,
            "...",           // datadogApiKey
            "datadoghq.com"  // url
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava10.java -->

請閱讀有關與 Datadog 整合的[完整文件](opentelemetry-datadog-exporter.md)。

## 與 Jaeger 整合 {id="integration-with-jaeger"}

Jaeger 是一套常見的分散式追蹤系統，可與 OpenTelemetry 搭配運作。Koog 存儲庫中 `examples` 內的 `opentelemetry` 目錄包含將 OpenTelemetry 與 Jaeger 及 Koog 代理搭配使用的範例。

### 先決條件 {id="prerequisites"}

若要使用 Koog 和 Jaeger 測試 OpenTelemetry，請執行以下指令，使用提供的 `docker-compose.yaml` 檔案啟動 Jaeger OpenTelemetry all-in-one 處理程序：

```bash
docker compose up -d
```
<!--- KNIT example-opentelemetry-support-02.txt -->

提供的 Docker Compose YAML 檔案包含以下內容：

```yaml
# docker-compose.yaml
services:
  jaeger-all-in-one:
    image: jaegertracing/all-in-one:1.39
    container_name: jaeger-all-in-one
    environment:
      - COLLECTOR_OTLP_ENABLED=true
    ports:
      - "4317:4317"
      - "16686:16686"
```
<!--- KNIT example-opentelemetry-support-03.txt -->

若要存取 Jaeger UI 並檢視你的追蹤，請開啟 `http://localhost:16686`。

### 範例 {id="example"}

為了匯出用於 Jaeger 的遙測資料，此範例使用了來自 `opentelemetry-java` SDK 的 `LoggingSpanExporter` (`io.opentelemetry.exporter.logging.LoggingSpanExporter`) 和 `OtlpGrpcSpanExporter` (`io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter`)。

以下是完整的程式碼範例：

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.utils.io.use
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.logging.LoggingSpanExporter
    import io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter
    import kotlinx.coroutines.runBlocking
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    -->
    <!--- SUFFIX
    --> 
    ```kotlin
    fun main() = runBlocking {
        val agent = AIAgent(
            promptExecutor = promptExecutor,
            llmModel = OpenAIModels.Chat.O4Mini,
            systemPrompt = "You are a code assistant. Provide concise code examples."
        ) {
            install(OpenTelemetry) {
                // 新增主控台記錄器以進行本機偵錯
                addSpanExporter(LoggingSpanExporter.create())

                // 傳送追蹤至 OpenTelemetry collector
                addSpanExporter(
                    OtlpGrpcSpanExporter.builder()
                        .setEndpoint("http://localhost:4317")
                        .build()
                )
            }
        }

        agent.use { agent ->
            println("Running the agent with OpenTelemetry tracing...")

            val result = agent.run("Tell me a joke about programming")

            println("Agent run completed with result: '$result'." +
                    "\nCheck Jaeger UI at http://localhost:16686 to view traces")
        }
    }
    ```
    <!--- KNIT example-opentelemetry-support-11.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.logging.LoggingSpanExporter;
    import io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter;
    public class exampleOpentelemetrySupportJava11 {
        static PromptExecutor promptExecutor = PromptExecutor.builder()
            .openAI("openai-api-key")
            .build();
    -->
    <!--- SUFFIX
    }
    -->
    ```java
    public static void main(String[] args) {
        var agent = AIAgent.builder()
            .promptExecutor(promptExecutor)
            .llmModel(OpenAIModels.Chat.O4Mini)
            .systemPrompt("You are a code assistant. Provide concise code examples.")
            .install(OpenTelemetry.Feature, config -> {
                // 新增主控台記錄器以進行本機偵錯
                config.addSpanExporter(LoggingSpanExporter.create());

                // 傳送追蹤至 OpenTelemetry collector
                config.addSpanExporter(
                    OtlpGrpcSpanExporter.builder()
                        .setEndpoint("http://localhost:4317")
                        .build()
                );
            })
            .build();

        System.out.println("Running the agent with OpenTelemetry tracing...");

        var result = agent.run("Tell me a joke about programming");

        System.out.println(
            "Agent run completed with result: '" + result + "'." +
                "\nCheck Jaeger UI at http://localhost:16686 to view traces"
        );
    }
    ```
    <!--- KNIT exampleOpentelemetrySupportJava11.java -->

## 疑難排解 {id="troubleshooting"}

### 常見問題 {id="common-issues"}

1. **後端未顯示追蹤**
    - 確認所有必要的環境變數均已在你的 shell 中設定並匯出。
    - 驗證你的 API 金鑰或密碼是否有效、未被撤銷，且具有寫入/追蹤權限。
    - 確保服務正在執行且 OpenTelemetry 連接埠 (4317) 可供存取。
    - 檢查匯出器是否配置了正確的端點。
    - 在代理執行後等待幾秒鐘——追蹤可能不會立即出現。

2. **連線問題**
    - 確認你的環境可以連線到匯出器的接收端點（intake endpoint）。
    - 檢查是否有防火牆或 Proxy 設定阻止輸出 HTTPS 流量。

3. **遺失 span 或追蹤不完整**
    - 驗證代理執行是否成功完成。
    - 確保在代理執行後沒有過快關閉應用程式。使用 `addSpanExporter()` 註冊的匯出器在批次 span 處理器背後運作，該處理器大約每秒匯出一次，因此在 `agent.run()` 之後立即結束的處理程序會遺失最後的 span，通常是整個追蹤的最頂層。
    - 在短期的處理程序（指令碼、命令列工具、測試）中，在功能配置中呼叫 `setShutdownOnAgentClose(true)` 並關閉代理（例如使用 `agent.use { ... }`）。當代理關閉時，此功能將清理並關閉 SDK。或者，在執行完成後保持處理程序存活數秒。

4. **span 數量過多**
    - 考慮透過配置 `sampler` 屬性來使用不同的取樣策略。
    - 例如，使用 `Sampler.traceIdRatioBased(0.1)` 僅對 10% 的追蹤進行取樣。

5. **Span 配接器互相覆寫**
    - 目前，OpenTelemetry 代理功能不支援套用多個 span 配接器 [KG-265](https://youtrack.jetbrains.com/issue/KG-265/Adding-Weave-exporter-breaks-Langfuse-exporter)。

## MCP (Model Context Protocol) 遙測支援 {id="mcp-model-context-protocol-telemetry-support"}

Koog 遵循[官方 MCP 的 OpenTelemetry 語意慣例](https://github.com/open-telemetry/semantic-conventions/pull/2083)，為 MCP 操作提供全方位的 OpenTelemetry 檢測。

### 概述 {id="overview_1"}

MCP 遙測支援包括：

- **自動擴充**：使用 MCP 專用屬性自動擴充工具執行 span
- **用戶端檢測**：針對 MCP 用戶端操作 (tools/call) 的用戶端檢測
- **完全符合語意慣例**：符合所有必要、條件式必要以及建議的屬性

### MCP 屬性 {id="mcp-attributes"}

MCP 遙測遵循 OpenTelemetry 語意慣例，並包含以下屬性群組：

**必要屬性：**
- `mcp.method.name`：MCP 方法名稱（例如 "tools/call"）

**條件式必要屬性：**
- `gen_ai.tool.name`：當操作涉及工具時
- `gen_ai.prompt.name`：當操作涉及提示時
- `jsonrpc.request.id`：當執行請求（非通知）時
- `error.type`：當操作失敗時

**建議屬性：**
- `mcp.session.id`：工作階段識別碼
- `mcp.protocol.version`：MCP 協定版本（例如 "2025-06-18"）
- `network.transport`：傳輸類型（stdio 為 "pipe"，HTTP 為 "tcp"）
- `server.address` 與 `server.port`：用於用戶端操作

### Span 命名慣例 {id="span-naming-convention"}

MCP span 遵循命名慣例：`{mcp.method.name} {target}`

其中 `{target}` 是適用時的工具名稱或提示名稱。範例：
- `"tools/call search"` - 呼叫名為 "search" 的工具

### 最佳實務 {id="best-practices"}

- **一律設定工作階段 ID**：在處理持續性 MCP 工作階段時設定工作階段 ID，以啟用工作階段追蹤
- **傳遞請求 ID**：傳遞來自 JSON-RPC 請求的請求 ID 以實現完整的請求追蹤
- **監控指標**：藉由監控指標來找出 MCP 操作中的效能瓶頸

### 範例：具備遙測功能的完整 MCP 用戶端 {id="example-full-mcp-client-with-telemetry"}

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.agents.mcp.McpToolRegistryProvider
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import ai.koog.utils.io.use
    import io.opentelemetry.exporter.logging.LoggingSpanExporter
    import kotlinx.coroutines.runBlocking
    fun main() {
        runBlocking {
            val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```kotlin
    // 建立 MCP 工具註冊表
    val toolRegistry = McpToolRegistryProvider.fromSseUrl("http://localhost:3000")
    
    // 建立啟用 OpenTelemetry 的代理並傳遞工具註冊表
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant.",
        toolRegistry = toolRegistry
    ) {
        install(OpenTelemetry) {
            setServiceInfo("mcp-agent-service", "1.0.0")
            addSpanExporter(LoggingSpanExporter.create())
        }
    }
    
    // 執行代理 - MCP 工具呼叫將被自動檢測
    agent.use {
        it.run("Use the search tool to find information")
    }
    ```
    <!--- KNIT example-opentelemetry-support-12.kt -->

此設定遵循 OpenTelemetry 最佳實務與語意慣例，只需極少的程式碼變更即可為 MCP 操作提供完整的可觀測性。