# OpenTelemetry 支持

本页面详细介绍了 Koog Agent 框架对 OpenTelemetry 的支持，用于跟踪和监控您的 AI Agent。

## 概述 {id="overview"}

OpenTelemetry 是一个可观测性框架，提供了用于从应用程序生成、收集和导出遥测数据（跟踪）的工具。Koog 的 OpenTelemetry 功能允许您对 AI Agent 进行插桩以收集遥测数据，这有助于您：

- 监控 Agent 性能与行为
- 调试复杂 Agent 工作流中的问题
- 将 Agent 的执行流程可视化
- 跟踪 LLM 调用和工具使用情况
- 分析 Agent 行为模式

## OpenTelemetry 核心概念 {id="key-opentelemetry-concepts"}

- **Span**：Span 代表分布式跟踪中单独的工作单元或操作。它们表示应用程序中特定活动的开始和结束，例如 Agent 执行、函数调用、LLM 调用或工具调用。
- **特性 (Attribute)**：特性提供有关遥测相关项（例如 Span）的元数据。特性以键值对的形式表示。
- **事件 (Event)**：事件是 Span 生命周期内的特定时间点（Span 相关事件），代表发生的可能值得注意的事件。
- **导出器 (Exporter)**：导出器是负责将收集到的遥测数据发送到各种后端或目标的组件。
- **收集器 (Collector)**：收集器接收、处理并导出遥测数据。它们充当应用程序与可观测性后端之间的中介。
- **采样器 (Sampler)**：采样器根据采样策略决定是否应记录跟踪。它们用于管理遥测数据的体量。
- **资源 (Resource)**：资源代表产生遥测数据的实体。它们由资源特性标识，资源特性是提供关于资源信息的键值对。

Koog 中的 OpenTelemetry 功能会自动为各种 Agent 事件创建 Span，包括：

- Agent 执行开始与结束
- 节点执行
- LLM 调用
- 工具调用

## 安装 {id="installation"}

要在 Koog 中使用 OpenTelemetry，请将 OpenTelemetry 功能添加到您的 Agent 中：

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
                // 此处添加配置选项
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
            // 此处添加配置选项
        })
        .build();
    ```
    <!--- KNIT exampleOpentelemetrySupportJava01.java -->

## 配置 {id="configuration"}

### 基本配置 {id="basic-configuration"}

以下是在 Agent 中配置 OpenTelemetry 功能时可设置的可用属性完整列表：

| 名称             | 数据类型  | 默认值                       | 描述                                                                         |
|------------------|-----------|------------------------------|------------------------------------------------------------------------------|
| `serviceName`    | `String`  | `ai.koog`                    | 被插桩服务的名称。                                                           |
| `serviceVersion` | `String`  | 当前 Koog 库版本             | 被插桩服务的版本。                                                           |
| `isVerbose`      | `Boolean` | `false`                      | 是否启用详细日志记录，用于调试 OpenTelemetry 配置。                          |
| `tracer`         | `Tracer`  |                              | 用于创建 Span 的 OpenTelemetry Tracer 实例。                                 |

!!! note
`tracer` 属性是一个可访问的公共属性，但它是根据您提供的导出器和资源特性自动配置的。

`OpenTelemetryConfig` 类还包含代表与不同配置项相关操作的方法。以下是使用基本配置项集安装 OpenTelemetry 功能的示例：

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
        // 设置您的服务配置
        setServiceInfo("my-agent-service", "1.0.0")
        
        // 添加 Logging 导出器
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
        // 设置您的服务配置
        config.setServiceInfo("my-agent-service", "1.0.0");

        // 添加 Logging 导出器
        config.addSpanExporter(LoggingSpanExporter.create());
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava02.java -->

有关可用方法的参考，请参见以下各节。

#### setServiceInfo {id="setserviceinfo"}

设置服务信息，包括名称和版本。接受以下实参：

| 名称               | 数据类型 | 必需 | 默认值 | 描述                                                        |
|--------------------|----------|------|--------|-------------------------------------------------------------|
| `serviceName`      | String   | 是   |        | 被插桩服务的名称。                                          |
| `serviceVersion`   | String   | 是   |        | 被插桩服务的版本。                                          |

#### addSpanExporter {id="addspanexporter"}

添加用于将遥测数据发送到外部系统的 Span 导出器。接受以下实参：

| 名称       | 数据类型       | 必需 | 默认值 | 描述                                                                          |
|------------|----------------|------|--------|-------------------------------------------------------------------------------|
| `exporter` | `SpanExporter` | 是   |        | 要添加到自定义 Span 导出器列表中的 `SpanExporter` 实例。                     |

支持 Kotlin SDK（`io.opentelemetry.kotlin.tracing.export.SpanExporter`）和 Java SDK（`io.opentelemetry.sdk.trace.export.SpanExporter`）两种导出器。Java SDK 导出器会通过兼容桥梁自动转换。

导出器注册在 `batchSpanProcessor` 之后——这是 OpenTelemetry 推荐的生产环境默认设置：Span 会被缓冲并在工作线程上刷新，因此当 Span 结束时，Agent 绝不会阻塞在网络 I/O 上。如果您需要完全控制处理器（自定义批处理参数、用于测试的简单处理器或复合处理器），请改用 [`addSpanProcessor`](#addspanprocessor)。

#### addSpanProcessor {id="addspanprocessor"}

直接注册一个 `SpanProcessor`，绕过 [`addSpanExporter`](#addspanexporter) 所做的 `batchSpanProcessor` 包装。该工厂在 SDK 的 `TraceExportConfigDsl` 作用域内运行，该作用域公开了 `batchSpanProcessor`、`simpleSpanProcessor` 和 `compositeSpanProcessor`。接受以下实参：

| 名称      | 数据类型                                 | 必需 | 默认值 | 描述                                                                     |
|-----------|------------------------------------------|------|--------|--------------------------------------------------------------------------|
| `factory` | `TraceExportConfigDsl.() -> SpanProcessor` | 是   |        | 返回要注册的 `SpanProcessor` 的 Lambda 表达式。                          |

在以下情况下请使用此方法：

- 需要自定义批处理参数：`addSpanProcessor { batchSpanProcessor(exporter, scheduleDelayMs = 500) }`。
- 需要同步刷新 Span（在测试中很有用）：`addSpanProcessor { simpleSpanProcessor(exporter) }`。
- 需要同时扇出到多个处理器：`addSpanProcessor { compositeSpanProcessor(p1, p2) }`。

对于 Java SDK 导出器，请先使用来自兼容包的 `toOtelKotlinSpanExporter()` 进行包装。

#### addResourceAttributes {id="addresourceattributes"}

添加资源特性以提供有关服务的附加上下文。接受以下实参：

| 名称         | 数据类型           | 必需 | 默认值 | 描述                                                                                   |
|--------------|--------------------|------|--------|----------------------------------------------------------------------------------------|
| `attributes` | `Map<String, Any>` | 是   |        | 提供有关服务附加详细信息的键值对。支持的值类型：`String`、`Long`、`Double`、`Boolean`。|

#### setVerbose {id="setverbose"}

启用或禁用详细日志记录。接受以下实参：

| 名称      | 数据类型  | 必需 | 默认值  | 描述                                                            |
|-----------|-----------|------|---------|-----------------------------------------------------------------|
| `verbose` | `Boolean` | 是   | `false` | 如果为 true，应用程序将收集更详细的遥测数据。                   |

!!! note

    出于安全考虑，默认情况下 OpenTelemetry Span 的某些内容会被脱敏。例如，LLM 消息会被脱敏为 `HIDDEN:non-empty`，而不是实际的消息内容。要获取实际内容，请将 `verbose` 实参的值设置为 `true`。

#### addMetricExporter {id="addmetricexporter"}

添加指标导出器以将指标数据发送到外部系统。接受以下实参：

| 名称            | 数据类型         | 必需 | 默认值 | 描述                                                                         |
|-----------------|------------------|------|--------|------------------------------------------------------------------------------|
| `exporter`      | `MetricExporter` | 是   |        | 要注册到定期指标读取器的 `MetricExporter` 实例。                             |
| `meterInterval` | `Duration`       | 否   | `1s`   | 指标读取之间的间隔。也可作为 `java.time.Duration` 提供。                    |

如果没有注册指标导出器，则指标会被禁用。指标是仅限 JVM 的功能，由 Java OpenTelemetry SDK 支持；Kotlin Multiplatform SDK 0.2.0 尚未公开指标 API。

#### addMetricFilter {id="addmetricfilter"}

限制特定指标仪表所报告的特性键。这会安装一个 OpenTelemetry `View`，以丢弃未列出的所有特性。接受以下实参：

| 名称            | 数据类型      | 必需 | 默认值 | 描述                                                        |
|-----------------|---------------|------|--------|-------------------------------------------------------------|
| `metricName`    | `String`      | 是   |        | 要应用筛选器的指标仪表名称。                                |
| `keysToRetain`  | `Set<String>` | 是   |        | 该指标应保留的特性键。                                      |

使用此方法可以防止高基数特性（例如请求标识符）塞爆指标后端，同时仍能导出指标本身。

### 高级配置 {id="advanced-configuration"}

对于更高级的配置，您还可以自定义资源特性，以添加有关生成遥测数据的进程的更多信息。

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
        // 设置您的服务配置
        setServiceInfo("my-agent-service", "1.0.0")
        
        // 添加 Logging 导出器
        addSpanExporter(LoggingSpanExporter.create())
    
        // 添加资源特性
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
        // 设置您的服务配置
        config.setServiceInfo("my-agent-service", "1.0.0");

        // 添加 Logging 导出器
        config.addSpanExporter(LoggingSpanExporter.create());

        // 添加资源特性
        config.addResourceAttributes(Map.of(
            "custom.attribute", "custom-value"
        ));
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava03.java -->

#### 资源特性 {id="resource-attributes"}

资源特性表示关于生成遥测数据的进程的附加信息。Koog 包含一组默认设置的资源特性：

- `service.name`
- `service.version`
- `service.instance.time`
- `os.type`
- `os.version`
- `os.arch`

`service.name` 特性的默认值为 `ai.koog`，而默认的 `service.version` 值为当前使用的 Koog 库版本。

除了默认的资源特性外，您还可以添加自定义特性。要在 Koog 的 OpenTelemetry 配置中添加自定义特性，请在 OpenTelemetry 配置中使用接收键和值作为实参的 `addResourceAttributes()` 方法。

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

## 跟踪的内容 {id="what-gets-traced"}

OpenTelemetry 功能可捕获以下 Agent 活动：

- **Agent 生命周期事件**：Agent 的启动、停止、错误
- **LLM 交互**：提示词、响应、Token 使用量、延迟和失败（当 LLM 调用抛出异常时，Span 会被标记为 Span 状态 `ERROR` 和 `error.type`）
- **工具调用**：工具调用的执行跟踪
- **系统上下文**：模型名称、环境、Koog 版本等元数据

默认情况下，导出的 Span 中 LLM 提示词和响应的内容均会被脱敏，以避免暴露敏感数据。要包含完整内容，请调用 [`setVerbose(true)`](#setverbose)。

有关各个 Span 类型和特性的详细分解，请参阅 [Span 类型与特性](#span-types-and-attributes)。

## Span 类型与特性 {id="span-types-and-attributes"}

OpenTelemetry 功能会自动创建不同类型的 Span，以跟踪 Agent 中的各种操作：

- **CreateAgentSpan**：在运行 Agent 时创建，在 Agent 关闭或进程终止时结束。
- **InvokeAgentSpan**：Agent 的调用。
- **StrategySpan**：Agent 策略的执行（顶层执行流）。
- **NodeExecuteSpan**：Agent 策略中节点的执行。这是特定于 Koog 的自定义 Span。
- **SubgraphExecuteSpan**：Agent 策略中子图的执行。这是特定于 Koog 的自定义 Span。
- **InferenceSpan**：LLM 调用。
- **ExecuteToolSpan**：工具调用。
- **McpClientSpan**：MCP（模型上下文协议，Model Context Protocol）客户端操作。此 Span 遵循 MCP 的 OpenTelemetry 语义约定。

Span 以嵌套的层次结构进行组织。以下是 Span 结构的一个示例：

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

### Span 特性 {id="span-attributes"}

Span 特性提供与 Span 相关的元数据。每个 Span 都有其特性集，而某些 Span 也可以重复使用这些特性。

Koog 支持一系列遵循 OpenTelemetry [生成式 AI Span 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/) 的预定义特性。例如，这些约定定义了一个名为 `gen_ai.conversation.id` 的特性，它通常是 Span 的必需特性。在 Koog 中，该特性的值是 Agent 运行的唯一标识符，在您调用 `agent.run()` 方法时会自动设置。

此外，Koog 还包含特定于 Koog 的自定义特性。您可以通过 `koog.` 前缀来识别其中的大部分特性。以下是可用的自定义特性：

- `koog.strategy.name`：Agent 策略的名称。策略是与 Koog 相关的实体，用于描述 Agent 的目标。在 `StrategySpan` 中使用。
- `koog.node.id`：正在执行的节点的标识符（名称）。在 `NodeExecuteSpan` 中使用。
- `koog.node.input`：在执行开始时传递给节点的输入。在节点启动时存在于 `NodeExecuteSpan` 上。
- `koog.node.output`：完成时由节点生成的输出。在节点成功完成时存在于 `NodeExecuteSpan` 上。
- `koog.subgraph.id`：正在执行的子图的标识符（名称）。在 `SubgraphExecuteSpan` 中使用。
- `koog.subgraph.input`：在执行开始时传递给子图的输入。在子图启动时存在于 `SubgraphExecuteSpan` 上。
- `koog.subgraph.output`：完成时由子图生成的输出。在子图成功完成时存在于 `SubgraphExecuteSpan` 上。
- `koog.moderation.result`：LLM 调用的 JSON 编码审核结果（若可用）。仅当该调用执行了审核时才存在于 `InferenceSpan` 上。由于 OpenTelemetry GenAI 语义约定未定义审核特性，因此 Koog 在 `koog.` 命名空间下发布此特性。

### 消息内容 {id="message-content"}

根据 OpenTelemetry GenAI 语义约定，消息内容是通过两个 Span 特性而非逐条消息的事件携带在 `InferenceSpan` 上的：

- `gen_ai.input.messages`：发送给模型的消息 JSON 数组（system / user / assistant / tool 角色）。
- `gen_ai.output.messages`：模型返回的消息 JSON 数组。

`InvokeAgentSpan` 会为整个运行携带相同的两个特性：`gen_ai.input.messages` 保存运行启动时配置的提示词，而 `gen_ai.output.messages` 保存该次运行生成的助手响应。其 `gen_ai.usage.input_tokens` 和 `gen_ai.usage.output_tokens` 特性汇总了这些响应的使用量。

早期版本的 Koog 会发出逐条消息的 OpenTelemetry 事件（`gen_ai.system.message`、`gen_ai.user.message`、`gen_ai.assistant.message`、`gen_ai.tool.message`、`gen_ai.choice`）来捕获消息内容。这些事件已从 OpenTelemetry GenAI 规范中移除，Koog 不再发出这些事件。仍需要带索引的 `gen_ai.prompt.{i}.*` / `gen_ai.completion.{i}.*` 形式的后端（Langfuse、Weave）可继续通过相应的 Span 适配器接收。

## 指标 {id="metrics"}

除 Span 外，OpenTelemetry 功能还会发出遵循 OpenTelemetry [GenAI 指标语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-metrics/) 的指标。指标通过经由 [addMetricExporter](#addmetricexporter) 配置的 Meter 提供程序导出；如果没有注册导出器，则默认使用控制台 `LoggingMetricExporter`。

注册了以下仪表：

| 名称                                | 仪表      | 单位      | 描述                                                                                                        |
|-------------------------------------|-----------|-----------|-------------------------------------------------------------------------------------------------------------|
| `gen_ai.client.token.usage`         | Histogram | `{token}` | 针对每次 LLM 调用报告的 Token 使用量，按 `gen_ai.token.type`（`input`/`output`）划分。                       |
| `gen_ai.client.operation.duration`  | Histogram | `s`       | GenAI 操作的持续时间——包括 `text_completion`（LLM 调用）和 `execute_tool`（工具调用）。                      |
| `koog.gen_ai.client.tool.call.count`| Counter   | `{call}`  | Agent 执行工具调用的 Koog 专用计数器，按工具名称和调用状态进行标记。                                        |

根据语义约定的建议，提供了显式 Histogram 桶边界：

- `gen_ai.client.token.usage`：`[1, 4, 16, 64, 256, 1024, 4096, 16384, 65536, 262144, 1048576, 4194304, 16777216, 67108864]`
- `gen_ai.client.operation.duration`：`[0.01, 0.02, 0.04, 0.08, 0.16, 0.32, 0.64, 1.28, 2.56, 5.12, 10.24, 20.48, 40.96, 81.92]`

### gen_ai.provider.name {id="gen_aiprovidername"}

每个数据点都带有 `gen_ai.provider.name` 特性：

- 对于 `text_completion` 操作，该值为 LLM 提供商 ID（例如 `openai`、`anthropic`）。
- 对于 `execute_tool` 操作，该值为 `koog`，因为工具执行是在进程内发生的，而不是针对第三方提供商。MCP 工具执行会保留此值，并通过相应 Span 上单独的 `mcp.*` 特性呈现特定于 MCP 的详细信息，从而使工具指标保持低基数。

### error.type {id="errortype"}

根据 GenAI 语义约定要求，`error.type` 仅在失败的 `gen_ai.client.operation.duration` 数据点上设置。该值为导致失败的错误的规范 Java 类名，因此它受异常层次结构的限制，可以安全地用作指标维度：

- `AIAgentError` 的子类——用于 `execute_tool` 失败和工具验证失败。
- LLM 客户端或 Agent 运行时引发的任何 `Throwable`——用于通过 Agent 级别失败钩子呈现的 `text_completion` 失败。
- `_OTHER`——当进行中的操作在 Agent 关闭时被刷新且没有关联错误时的回退项。

该特性在成功的操作上不设置。

### restrictToolNameCardinality {id="restricttoolnamecardinality"}

工具指标带有 `gen_ai.tool.name` 标签。如果您公开的工具名称是动态的或由用户生成的，则工具名称的基数可能会无限制增长。请使用 `restrictToolNameCardinality` 将白名单之外的任何名称映射为单个回退值。

对于适用于任何仪表和任何特性键的指标专用特性过滤，请使用 [addMetricFilter](#addmetricfilter)。

## 导出器 {id="exporters"}

导出器将收集到的遥测数据发送到 OpenTelemetry Collector 或其他类型的目标或后端实现。要添加导出器，请在安装 OpenTelemetry 功能时使用 `addSpanExporter()` 方法。该方法接受以下实参：

| 名称       | 数据类型     | 必需 | 默认值 | 描述                                                                          |
|------------|--------------|------|--------|-------------------------------------------------------------------------------|
| `exporter` | SpanExporter | 是   |        | 要添加到自定义 Span 导出器列表中的 SpanExporter 实例。                        |

以下各节提供了有关一些最常用导出器的信息。Koog 同时接受 Kotlin SDK 和 Java SDK 导出器——Java SDK 导出器会通过兼容桥梁自动转换。

!!! note
如果您未配置任何自定义导出器，Koog 默认将使用控制台 stdout 导出器。这有助于本地开发和调试。

### 日志记录导出器 (Logging exporter) {id="logging-exporter"}

将跟踪信息输出到控制台的日志记录导出器。`LoggingSpanExporter`（`io.opentelemetry.exporter.logging.LoggingSpanExporter`）是 `opentelemetry-java` SDK 的一部分。

这种类型的导出对于开发和调试目的非常有用。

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
        // 添加日志记录导出器
        addSpanExporter(LoggingSpanExporter.create())
        // 根据需要添加更多导出器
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
        // 添加日志记录导出器
        config.addSpanExporter(LoggingSpanExporter.create());
        // 根据需要添加更多导出器
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava05.java -->

### OpenTelemetry HTTP 导出器 {id="opentelemetry-http-exporter"}

OpenTelemetry HTTP 导出器（`OtlpHttpSpanExporter`）是 `opentelemetry-java` SDK（`io.opentelemetry.exporter.otlp.http.trace.OtlpHttpSpanExporter`）的一部分，通过 HTTP 向后端发送 Span 数据。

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
        // 添加 OpenTelemetry HTTP 导出器 
        addSpanExporter(
            OtlpHttpSpanExporter.builder()
                // 设置等待收集器处理导出的 Span 批次的最长时间 
                .setTimeout(30, TimeUnit.SECONDS)
                // 设置要连接的 OpenTelemetry 端点
                .setEndpoint("http://localhost:3000/api/public/otel/v1/traces")
                // 添加授权标头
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
        // 添加 OpenTelemetry HTTP 导出器
        config.addSpanExporter(
            OtlpHttpSpanExporter.builder()
                // 设置等待收集器处理导出的 Span 批次的最长时间
                .setTimeout(30, TimeUnit.SECONDS)
                // 设置要连接的 OpenTelemetry 端点
                .setEndpoint("http://localhost:3000/api/public/otel/v1/traces")
                // 添加授权标头
                .addHeader("Authorization", "Basic " + AUTH_STRING)
                .build()
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava06.java -->

### OpenTelemetry gRPC 导出器 {id="opentelemetry-grpc-exporter"}

OpenTelemetry gRPC 导出器（`OtlpGrpcSpanExporter`）是 `opentelemetry-java` SDK（`io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter`）的一部分。它通过 gRPC 将遥测数据导出到后端，并允许您定义接收数据的主机和端口、收集器或端点。默认端口为 `4317`。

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
        // 添加 OpenTelemetry gRPC 导出器 
        addSpanExporter(
            OtlpGrpcSpanExporter.builder()
                // 设置主机和端口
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
        // 添加 OpenTelemetry gRPC 导出器
        config.addSpanExporter(
            OtlpGrpcSpanExporter.builder()
                // 设置主机和端口
                .setEndpoint("http://localhost:4317")
                .build()
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava07.java -->

## 与 Langfuse 集成 {id="integration-with-langfuse"}

Langfuse 为 LLM/Agent 工作负载提供跟踪可视化和分析。

您可以使用帮助程序函数将 Koog 配置为直接将 OpenTelemetry 跟踪导出到 Langfuse：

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
    import ai.koog.agents.features.opentelemetry.integration.langfuse.LangfuseKt;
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

请阅读有关与 Langfuse 集成的[完整文档](opentelemetry-langfuse-exporter.md)。

## 与 W&B Weave 集成 {id="integration-with-wb-weave"}

W&B Weave 为 LLM/Agent 工作负载提供跟踪可视化和分析。可以通过预定义的导出器配置与 W&B Weave 的集成：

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

请阅读有关与 W&B Weave 集成的[完整文档](opentelemetry-weave-exporter.md)。

## 与 Datadog 集成 {id="integration-with-datadog"}

Datadog 为云级应用程序提供监控、可观测性和分析。可以通过预定义的导出器配置与 Datadog 的集成：

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.agents.features.opentelemetry.integration.datadog.addDatadogExporter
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
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import ai.koog.agents.features.opentelemetry.integration.datadog.DatadogKt;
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

请阅读有关与 Datadog 集成的[完整文档](opentelemetry-datadog-exporter.md)。

## 与 Jaeger 集成 {id="integration-with-jaeger"}

Jaeger 是一种流行的分布式跟踪系统，可与 OpenTelemetry 配合使用。Koog 仓库中 `examples` 内的 `opentelemetry` 目录包含将 OpenTelemetry 与 Jaeger 和 Koog Agent 结合使用的示例。

### 前提条件 {id="prerequisites"}

要通过 Koog 和 Jaeger 测试 OpenTelemetry，请使用提供的 `docker-compose.yaml` 文件，通过运行以下命令启动 Jaeger OpenTelemetry all-in-one 进程：

```bash
docker compose up -d
```
<!--- KNIT example-opentelemetry-support-02.txt -->

提供的 Docker Compose YAML 文件包含以下内容：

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

要访问 Jaeger UI 并查看您的跟踪，请打开 `http://localhost:16686`。

### 示例 {id="example"}

为了导出用于 Jaeger 的遥测数据，该示例使用了 `opentelemetry-java` SDK 中的 `LoggingSpanExporter`（`io.opentelemetry.exporter.logging.LoggingSpanExporter`）和 `OtlpGrpcSpanExporter`（`io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter`）。

以下是完整的代码示例：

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
                // 添加用于本地调试的控制台记录器
                addSpanExporter(LoggingSpanExporter.create())

                // 向 OpenTelemetry 收集器发送跟踪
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
                // 添加用于本地调试的控制台记录器
                config.addSpanExporter(LoggingSpanExporter.create());

                // 向 OpenTelemetry 收集器发送跟踪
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

## 故障排除 {id="troubleshooting"}

### 常见问题 {id="common-issues"}

1. **后端未显示跟踪**
    - 确认已在 shell 中设置并导出了所有必需的环境变量。
    - 验证您的 API 密钥或机密是否有效、未被撤销且具有写入/跟踪权限。
    - 确保服务正在运行且 OpenTelemetry 端口（4317）可访问。
    - 检查导出器配置的端点是否正确。
    - 在 Agent 执行后等待几秒钟——跟踪可能不会立即出现。

2. **连接问题**
    - 确认您的环境可以访问导出器的接收端点。
    - 检查是否存在阻止出站 HTTPS 流量的防火墙或代理设置。

3. **Span 丢失或跟踪不完整**
    - 验证 Agent 执行是否已成功完成。
    - 确保在 Agent 执行后没有过快关闭应用程序。通过 `addSpanExporter()` 注册的导出器运行在批量 Span 处理器之后，该处理器大约每秒导出一次，因此在 `agent.run()` 之后立即退出的进程会丢失最后的 Span，通常是整个跟踪的最顶层部分。
    - 在生命周期较短的进程（脚本、命令行工具、测试）中，在功能配置中调用 `setShutdownOnAgentClose(true)` 并关闭 Agent（例如使用 `agent.use { ... }`）。然后，该功能会在 Agent 关闭时刷新并关闭 SDK。或者，在运行后让进程保持活动几秒钟。

4. **Span 数量过多**
    - 考虑通过配置 `sampler` 属性使用不同的采样策略。
    - 例如，使用 `Sampler.traceIdRatioBased(0.1)` 仅对 10% 的跟踪进行采样。

5. **Span 适配器互相覆盖**
    - 目前，OpenTelemetry Agent 功能不支持应用多个 Span 适配器 [KG-265](https://youtrack.jetbrains.com/issue/KG-265/Adding-Weave-exporter-breaks-Langfuse-exporter)。

## MCP（模型上下文协议）遥测支持 {id="mcp-model-context-protocol-telemetry-support"}

Koog 遵循[官方 MCP OpenTelemetry 语义约定](https://github.com/open-telemetry/semantic-conventions/pull/2083)，为 MCP 操作提供全面的 OpenTelemetry 插桩支持。

### 概述 {id="overview_1"}

MCP 遥测支持包括：

- 使用特定于 MCP 的特性**自动丰富**工具执行 Span
- 针对 MCP 客户端操作（tools/call）的**客户端插桩**
- **完全符合语义约定**，包含所有必需、条件必需以及推荐的特性

### MCP 特性 {id="mcp-attributes"}

MCP 遥测遵循 OpenTelemetry 语义约定，包含以下特性组：

**必需特性：**
- `mcp.method.name`：MCP 方法名称（例如 "tools/call"）

**条件必需特性：**
- `gen_ai.tool.name`：当操作涉及工具时
- `gen_ai.prompt.name`：当操作涉及提示词时
- `jsonrpc.request.id`：当执行请求时（非通知）
- `error.type`：当操作失败时

**推荐特性：**
- `mcp.session.id`：会话标识符
- `mcp.protocol.version`：MCP 协议版本（例如 "2025-06-18"）
- `network.transport`：传输类型（stdio 为 "pipe"，HTTP 为 "tcp"）
- `server.address` 和 `server.port`：用于客户端操作

### Span 命名约定 {id="span-naming-convention"}

MCP Span 遵循以下命名约定：`{mcp.method.name} {target}`

其中 `{target}` 在适用时为工具名称或提示词名称。例如：
- `"tools/call search"` - 调用名为 "search" 的工具

### 最佳做法 {id="best-practices"}

- 在处理持久 MCP 会话时**始终设置会话 ID**，以启用会话跟踪
- 从 JSON-RPC 请求中**传播请求 ID**，以实现完整的请求跟踪
- **监控指标**以识别 MCP 操作中的性能瓶颈

### 示例：带有遥测的完整 MCP 客户端 {id="example-full-mcp-client-with-telemetry"}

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
    // 创建 MCP 工具注册表
    val toolRegistry = McpToolRegistryProvider.fromSseUrl("http://localhost:3000")
    
    // 创建启用了 OpenTelemetry 的 Agent 并传递工具注册表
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
    
    // 运行 Agent - MCP 工具调用将被自动插桩
    agent.use {
        it.run("Use the search tool to find information")
    }
    ```
    <!--- KNIT example-opentelemetry-support-12.kt -->

此设置遵循 OpenTelemetry 最佳做法和语义约定，只需极少的代码更改即可为 MCP 操作提供完整的可观测性。