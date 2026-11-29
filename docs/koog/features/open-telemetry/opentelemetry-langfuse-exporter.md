# Langfuse exporter

Koog 使用可观测性数据的开放标准 [OpenTelemetry](https://opentelemetry.io/) 发送智能体跟踪。
为了将这些跟踪发送到 [Langfuse](https://langfuse.com/)，Koog 包含了一个内置的 OpenTelemetry 导出器 — 无需手动插桩。

连接完成后，Langfuse 的 [OpenTelemetry 支持](https://langfuse.com/integrations/native/opentelemetry)可让您可视化、分析和调试智能体与 LLM、工具及外部 API 的交互情况。

---

## 设置说明 {id="setup-instructions"}

1. 参考[设置指南](https://langfuse.com/docs/get-started#create-new-project-in-langfuse)创建一个 Langfuse 项目。
2. 从 [Organization Settings > API Keys](https://langfuse.com/faq/all/where-are-langfuse-api-keys) 获取您的 `public key` 与 `secret key`。
3. 提供 host、public key 和 secret key — 既可以作为形参传递给 [`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter)，也可以通过环境变量进行设置：

```bash
   export LANGFUSE_HOST="https://cloud.langfuse.com"
   export LANGFUSE_PUBLIC_KEY="<your-public-key>"
   export LANGFUSE_SECRET_KEY="<your-secret-key>"
```
<!--- KNIT example-langfuse-exporter-01.txt -->

## 配置 {id="configuration"}

安装 **OpenTelemetry 功能**并调用 [`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter) 以启用 Langfuse 导出。

### 基本示例 {id="basic-example"}

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import kotlinx.coroutines.runBlocking
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    -->
    ```kotlin
    fun main() = runBlocking {
        val agent = AIAgent(
            promptExecutor = promptExecutor,
            llmModel = OpenAIModels.Chat.GPT4oMini,
            systemPrompt = "You are a code assistant. Provide concise code examples."
        ) {
            install(OpenTelemetry) {
                addLangfuseExporter()
            }
        }
    
        println("Running agent with Langfuse tracing")
    
        val result = agent.run("Tell me a joke about programming")
        println("Result: $result\nSee traces on the Langfuse instance")
    }
    ```
    <!--- KNIT example-langfuse-exporter-01.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.agents.features.opentelemetry.integration.langfuse.LangfuseKt;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    public class exampleLangfuseExporterJava01 {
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
            .llmModel(OpenAIModels.Chat.GPT4oMini)
            .systemPrompt("You are a code assistant. Provide concise code examples.")
            .install(OpenTelemetry.Feature, config ->
                LangfuseKt.addLangfuseExporter(config)
            )
            .build();

        System.out.println("Running agent with Langfuse tracing");

        var result = agent.run("Tell me a joke about programming");
        System.out.println("Result: " + result + "\nSee traces on the Langfuse instance");
    }
    ```
    <!--- KNIT exampleLangfuseExporterJava01.java -->

## 跟踪属性 {id="trace-attributes"}

当 Koog 向 Langfuse 发送智能体活动时，它是以一系列 *span* 的形式发送的 — 每个 span 代表单项工作记录，例如一次 LLM 调用或工具执行。相关的 span 会组合成一个 *trace*（跟踪），表示从开始到结束的完整智能体运行过程。

[`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter) 接受一个 `traceAttributes` 形参 — 附加到每个跟踪根部的键值对列表。这些属性可启用 Langfuse 特定的功能，例如会话 (session)、环境 (environment) 和标签 (tag)，从而便于在 Langfuse UI 中筛选和分组跟踪。

有关受支持属性的完整列表，请参阅 [Langfuse OpenTelemetry 文档](https://langfuse.com/integrations/native/opentelemetry#trace-level-attributes)。

常包含的属性：

- **Session ID** (`langfuse.session.id`)：对相关跟踪进行分组，以便用于汇总指标、成本分析和评分
- **Environment** (`langfuse.environment`)：将生产环境的跟踪与开发和暂存环境隔离
- **Tags** (`langfuse.trace.tags`)：使用功能名称、实验 ID 或客户细分标记跟踪（字符串数组）

### 包含会话与标签的示例 {id="example-with-session-and-tags"}

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.attribute.CustomAttribute
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import kotlinx.coroutines.runBlocking
    import java.util.UUID
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    -->
    ```kotlin
    fun main() = runBlocking {
        val sessionId = UUID.randomUUID().toString()
    
        val agent = AIAgent(
            promptExecutor = promptExecutor,
            llmModel = OpenAIModels.Chat.GPT4oMini,
            systemPrompt = "You are a helpful assistant."
        ) {
            install(OpenTelemetry) {
                addLangfuseExporter(
                    traceAttributes = listOf(
                        CustomAttribute("langfuse.session.id", sessionId),
                        CustomAttribute("langfuse.trace.tags", listOf("chat", "kotlin", "production"))
                    )
                )
            }
        }
    
        println("Running agent with Langfuse tracing")

        // 具有相同会话 ID 的多次运行将在 Langfuse 中分组
        agent.run("What is Kotlin?")
        agent.run("Show me a coroutine example")
    }
    ```
    <!--- KNIT example-langfuse-exporter-02.kt -->

=== "Java"

    !!! note
        目前不支持在 Java 中设置 `traceAttributes`，因为底层 Kotlin 函数包含一个 [`kotlin.time.Duration`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/) 形参（值类），这会导致包括其后形参在内的所有重载发生 JVM 名称重整 (name mangling)。需要使用 `traceAttributes` 时，请参考上述 Kotlin 示例。

## 跟踪的内容 {id="what-gets-traced"}

Langfuse exporter 捕获与 Koog 通用 OpenTelemetry 集成相同的活动。
它还会捕获 Langfuse 展示 [Agent Graphs](https://langfuse.com/docs/observability/features/agent-graphs) 所需的 span 属性。

有关捕获的 span 的完整列表以及如何包含 LLM 提示词与响应内容，请参阅[跟踪的内容](index.md#what-gets-traced)。

在 Langfuse 中可视化时，跟踪展示如下：
![Langfuse traces](../../img/opentelemetry-langfuse-exporter-light.png#only-light)
![Langfuse traces](../../img/opentelemetry-langfuse-exporter-dark.png#only-dark)

有关 Langfuse OpenTelemetry 跟踪的更多详细信息，请参阅：  
[Langfuse OpenTelemetry 文档](https://langfuse.com/integrations/native/opentelemetry#opentelemetry-endpoint)。

### Langfuse v4 {id="langfuse-v4"}

Langfuse v4 以 observation 为先：筛选和评估按 observation 运行，并且运行的请求与响应均从跟踪的根 observation 中读取。该导出器无需额外配置即可支持这种数据模型：

- 每个请求都携带 `x-langfuse-ingestion-version: 4` 标头，以便 Langfuse 在其实时 v4 路径而非有延迟的旧版路径上处理 span。较旧的自托管 Langfuse 版本会忽略该标头。
- 每个跟踪的根 observation（`create_agent` span）将整个运行的输入和输出作为 `langfuse.observation.input` 和 `langfuse.observation.output` 携带，因此以根为目标的 observation 级评估器有数据可读取。这两个值使用与 `gen_ai.prompt` 和 `gen_ai.completion` 相同的消息格式。
- 每个节点和子图 observation 都会将其输入和输出作为 `langfuse.observation.input` 和 `langfuse.observation.output` 携带，这是从 Langfuse 本身无法直接读取的 Koog 专用 `koog.node.*` 和 `koog.subgraph.*` 属性中复制而来的。除非开启详细 (verbose) 模式，否则这些值会被脱敏掩码。
- 每个 observation 都会解析到其智能体运行的会话。Langfuse 会自行解析每个 observation 的会话，不会从父级继承。在 GenAI 语义约定定义该属性的位置，Koog span 会将 `gen_ai.conversation.id` 设置为运行 ID，但这不包括 `create_agent`，因此导出器会改为在该根 observation 上设置 `langfuse.session.id`。`langfuse.session.id` 跟踪属性将在每个 observation 上覆盖该运行 ID。

查看结果时，有两项 Langfuse 约定值得了解：

- Langfuse 会忽略每个 `invoke_agent` observation 上的模型、用量和成本，以确保智能体的汇总用量不会被重复计算。运行的 Token 计数和成本是从其 `chat` 生成中读取的。
- 跟踪名称会回退到根 observation 的名称，即 `create_agent <agent id>`。可以传入 `langfuse.trace.name` 跟踪属性来覆盖它。

---

## 故障排除 {id="troubleshooting"}

- **无跟踪记录**：确认已设置 `LANGFUSE_HOST`、`LANGFUSE_PUBLIC_KEY` 和 `LANGFUSE_SECRET_KEY`，且该密钥对属于正确的项目。
- **连接问题**：如果运行自托管的 Langfuse，请确认 `LANGFUSE_HOST` 可以从您的环境中访问。

有关常规故障排除，请参阅[故障排除](index.md#troubleshooting)。