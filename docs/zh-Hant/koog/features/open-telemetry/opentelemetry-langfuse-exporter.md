# Langfuse 匯出器

Koog 使用 [OpenTelemetry](https://opentelemetry.io/) 發送 Agent 追蹤（traces），這是一項用於可觀測性資料的開放標準。
為了將這些追蹤傳送到 [Langfuse](https://langfuse.com/)，Koog 內建了 OpenTelemetry 匯出器 —
無需手動檢測（instrumentation）。

連線完成後，Langfuse 的 [OpenTelemetry 支援](https://langfuse.com/integrations/native/opentelemetry) 讓您可以視覺化呈現、
分析並偵錯 Agent 與 LLM、工具及外部 API 之間的互動。

---

## 設定說明 {id="setup-instructions"}

1. 使用[設定指南](https://langfuse.com/docs/get-started#create-new-project-in-langfuse)建立 Langfuse 專案。
2. 從 [Organization Settings > API Keys](https://langfuse.com/faq/all/where-are-langfuse-api-keys) 取得您的 `public key` 與 `secret key`。
3. 提供主機、public key 與 secret key — 可作為 [`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter) 的參數傳入，或透過環境變數提供：

```bash
   export LANGFUSE_HOST="https://cloud.langfuse.com"
   export LANGFUSE_PUBLIC_KEY="<your-public-key>"
   export LANGFUSE_SECRET_KEY="<your-secret-key>"
```
<!--- KNIT example-langfuse-exporter-01.txt -->

## 設定 {id="configuration"}

安裝 **OpenTelemetry 功能**並呼叫 [`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter) 以啟用 Langfuse 匯出。

### 基本範例 {id="basic-example"}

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

## 追蹤屬性 {id="trace-attributes"}

當 Koog 將 Agent 活動傳送到 Langfuse 時，會以一系列的 *span* 形式傳送 — 也就是單項工作的記錄，例如
LLM 呼叫或工具執行。相關的 span 會分組為一個 *trace*（追蹤），代表從開始到結束的完整 Agent 執行過程。

[`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter) 接受一個 `traceAttributes` 參數 — 附加至每個追蹤根部的鍵值組清單。這些屬性啟用了 Langfuse 專屬的功能，例如工作階段（session）、環境（environment）與標籤（tag），讓您在 Langfuse UI 中輕鬆篩選並分組追蹤。

有關支援屬性的完整清單，請參閱 [Langfuse OpenTelemetry 文件](https://langfuse.com/integrations/native/opentelemetry#trace-level-attributes)。

常見包含的屬性：

- **Session ID** (`langfuse.session.id`)：將相關追蹤分組，以用於彙總指標、成本分析與評分
- **Environment** (`langfuse.environment`)：將正式環境追蹤與開發及預行（staging）環境隔離
- **Tags** (`langfuse.trace.tags`)：使用功能名稱、實驗 ID 或客群標記追蹤（字串陣列）

### 包含 Session 與標籤的範例 {id="example-with-session-and-tags"}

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

        // Multiple runs with the same session ID will be grouped in Langfuse
        agent.run("What is Kotlin?")
        agent.run("Show me a coroutine example")
    }
    ```
    <!--- KNIT example-langfuse-exporter-02.kt -->

=== "Java"

    !!! note
        目前不支援從 Java 設定 `traceAttributes`，因為底層的 Kotlin 函式帶有 [`kotlin.time.Duration`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/) 參數（一個 value class），這會導致包含其後參數的所有多載在 JVM 名稱上發生重整（mangling）。當您需要 `traceAttributes` 時，請使用上方的 Kotlin 範例。

## 追蹤內容涵蓋哪些項目 {id="what-gets-traced"}

Langfuse 匯出器擷取的活動與 Koog 一般的 OpenTelemetry 整合相同。
它還會擷取 Langfuse 顯示 [Agent Graphs](https://langfuse.com/docs/observability/features/agent-graphs) 所需的 span 屬性。

有關擷取的完整 span 清單，以及如何包含 LLM 提示詞和回應內容，請參閱[追蹤內容涵蓋哪些項目](index.md#what-gets-traced)。

在 Langfuse 中以視覺化呈現時，追蹤如下所示：
![Langfuse traces](../../img/opentelemetry-langfuse-exporter-light.png#only-light)
![Langfuse traces](../../img/opentelemetry-langfuse-exporter-dark.png#only-dark)

如需更多關於 Langfuse OpenTelemetry 追蹤的詳細資訊，請參閱：  
[Langfuse OpenTelemetry 文件](https://langfuse.com/integrations/native/opentelemetry#opentelemetry-endpoint)。

### Langfuse v4 {id="langfuse-v4"}

Langfuse v4 採用「觀測優先（observations-first）」架構：篩選與評估均針對每個觀測執行，且單次執行的請求與回應是從追蹤的根觀測讀取。匯出器無需額外設定即可支援此資料模型：

- 每個請求都帶有 `x-langfuse-ingestion-version: 4` 標頭，因此 Langfuse 會在其即時 v4 路徑上處理 span，而非延遲的舊版路徑。較舊的自行託管 Langfuse 版本會忽略此標頭。
- 每個追蹤的根觀測（`create_agent` span）都以 `langfuse.observation.input` 與 `langfuse.observation.output` 形式攜帶整個執行的輸入與輸出，以便針對根觀測的觀測層級評估器有資料可讀取。這兩個值使用的訊息結構與 `gen_ai.prompt` 和 `gen_ai.completion` 相同。
- 每個節點與子圖（subgraph）觀測都會攜帶其輸入與輸出作為 `langfuse.observation.input` 和 `langfuse.observation.output`，這些值是從 Langfuse 本身不會讀取的 Koog 專屬 `koog.node.*` 和 `koog.subgraph.*` 屬性複製而來。除非開啟詳細（verbose）模式，否則這些值會被遮罩處理。
- 每個觀測都會解析為其 Agent 執行的 session。Langfuse 會自行解析每個觀測的 session，不會從父層繼承。Koog span 在 GenAI 語意慣例定義的任何地方都會將 `gen_ai.conversation.id` 設定為 run ID（其中不包含 `create_agent`），因此匯出器改為在該根觀測上設定 `langfuse.session.id`。`langfuse.session.id` 追蹤屬性將會覆寫每個觀測上的 run ID。

判讀結果時，有兩項 Langfuse 慣例值得了解：

- Langfuse 會忽略每個 `invoke_agent` 觀測上的模型、使用量與成本，以確保彙總的 Agent 使用量不會重複計算。執行的 Token 計數與成本是從其 `chat` 生成（generation）中讀取。
- 追蹤名稱會備援回退為根觀測的名稱，即 `create_agent <agent id>`。傳入 `langfuse.trace.name` 追蹤屬性可覆寫此名稱。

---

## 疑難排解 {id="troubleshooting"}

- **無追蹤資料**：確認已設定 `LANGFUSE_HOST`、`LANGFUSE_PUBLIC_KEY` 與 `LANGFUSE_SECRET_KEY`，且金鑰配對屬於正確的專案。
- **連線問題**：如果執行自行託管的 Langfuse，請確認可從您的環境連線至 `LANGFUSE_HOST`。

有關一般疑難排解，請參閱[疑難排解](index.md#troubleshooting)。