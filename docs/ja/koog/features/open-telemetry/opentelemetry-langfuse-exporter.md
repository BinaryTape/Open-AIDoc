# Langfuse エクスポーター

Koog は、オブザーバビリティデータのオープン標準である [OpenTelemetry](https://opentelemetry.io/) を使用してエージェントのトレースを出力します。
これらのトレースを [Langfuse](https://langfuse.com/) に送信するために、Koog には組み込みの OpenTelemetry エクスポーターが含まれており、手動での計装（インストルメンテーション）は不要です。

接続すると、Langfuse の [OpenTelemetry サポート](https://langfuse.com/integrations/native/opentelemetry)により、エージェントが LLM、ツール、外部 API とどのようにやり取りしているかを可視化、分析、デバッグできるようになります。

---

## セットアップ手順 {id="setup-instructions"}

1. [セットアップガイド](https://langfuse.com/docs/get-started#create-new-project-in-langfuse)に従って Langfuse プロジェクトを作成します。
2. [Organization Settings > API Keys](https://langfuse.com/faq/all/where-are-langfuse-api-keys) から `public key` と `secret key` を取得します。
3. ホスト、パブリックキー、シークレットキーを、[`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter) のパラメーターとして渡すか、環境変数経由で設定します。

```bash
   export LANGFUSE_HOST="https://cloud.langfuse.com"
   export LANGFUSE_PUBLIC_KEY="<your-public-key>"
   export LANGFUSE_SECRET_KEY="<your-secret-key>"
```
<!--- KNIT example-langfuse-exporter-01.txt -->

## 設定 {id="configuration"}

**OpenTelemetry 機能**をインストールし、[`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter) を呼び出して Langfuse へのエクスポートを有効にします。

### 基本的な例 {id="basic-example"}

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

## トレース属性 {id="trace-attributes"}

Koog がエージェントのアクティビティを Langfuse に送信する際、LLM の呼び出しやツールの実行など、作業の個々の記録である一連の*スパン（span）*として送信します。関連するスパンは*トレース（trace）*にグループ化され、最初から最後までの完全なエージェント実行を表します。

[`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter) は `traceAttributes` パラメーターを受け入れます。これは各トレースのルートに付加されるキーと値のペアのリストです。これにより、セッション、環境、タグなどの Langfuse 固有の機能が有効になり、Langfuse UI でトレースを簡単にフィルタリングおよびグループ化できるようになります。

サポートされている属性の完全なリストについては、[Langfuse OpenTelemetry docs](https://langfuse.com/integrations/native/opentelemetry#trace-level-attributes) を参照してください。

含める一般的な属性:

- **Session ID** (`langfuse.session.id`): 関連するトレースをグループ化し、集約メトリクス、コスト分析、スコアリングを行います
- **Environment** (`langfuse.environment`): 本番環境のトレースを開発環境やステージング環境から分離します
- **Tags** (`langfuse.trace.tags`): 機能名、実験 ID、または顧客セグメントでトレースにラベルを付けます（文字列の配列）

### セッションとタグの例 {id="example-with-session-and-tags"}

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

        // 同じセッション ID を持つ複数の実行は Langfuse でグループ化されます
        agent.run("What is Kotlin?")
        agent.run("Show me a coroutine example")
    }
    ```
    <!--- KNIT example-langfuse-exporter-02.kt -->

=== "Java"

    !!! note
        Java からの `traceAttributes` の設定は現在サポートされていません。基盤となる Kotlin 関数に [`kotlin.time.Duration`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/) パラメーター（値クラス）が含まれており、それ以降のパラメーターを含むすべてのオーバーロードで JVM 名のマングリングが発生するためです。`traceAttributes` が必要な場合は、上記の Kotlin の例を使用してください。

## 何がトレースされるか {id="what-gets-traced"}

Langfuse エクスポーターは、Koog の一般的な OpenTelemetry 統合と同じアクティビティをキャプチャします。
また、Langfuse が [Agent Graphs](https://langfuse.com/docs/observability/features/agent-graphs) を表示するために必要なスパン属性もキャプチャします。

キャプチャされるスパンの完全なリストや、LLM のプロンプトおよびレスポンスの内容を含める方法については、[What gets traced](index.md#what-gets-traced) を参照してください。

Langfuse で可視化すると、トレースは次のように表示されます。
![Langfuse traces](../../img/opentelemetry-langfuse-exporter-light.png#only-light)
![Langfuse traces](../../img/opentelemetry-langfuse-exporter-dark.png#only-dark)

Langfuse の OpenTelemetry トレースの詳細については、以下を参照してください。  
[Langfuse OpenTelemetry Docs](https://langfuse.com/integrations/native/opentelemetry#opentelemetry-endpoint)

### Langfuse v4 {id="langfuse-v4"}

Langfuse v4 は observation ファーストです。フィルタリングと評価は observation ごとに実行され、実行のリクエストとレスポンスはトレースのルート observation から読み取られます。エクスポーターは追加の設定なしでこのデータモデルをサポートします。

- すべてのリクエストには `x-langfuse-ingestion-version: 4` ヘッダーが付加されるため、Langfuse は遅延のあるレガシーパスではなく、リアルタイムの v4 パスでスパンを処理します。古いセルフホスト版の Langfuse はこのヘッダーを無視します。
- 各トレースのルート observation（`create_agent` スパン）には、実行全体の入力と出力が `langfuse.observation.input` および `langfuse.observation.output` として含まれるため、ルートをターゲットとする observation レベルのエバリュエーターが読み取る対象が存在します。両方の値は、`gen_ai.prompt` および `gen_ai.completion` と同じメッセージ構造を使用します。
- すべてのノードおよびサブグラフの observation には、その入力と出力が `langfuse.observation.input` および `langfuse.observation.output` として保持されます。これらは、Langfuse が単体では読み取らない Koog 固有の `koog.node.*` および `koog.subgraph.*` 属性からコピーされます。詳細モード（verbose mode）が有効でない限り、これらの値はマスクされます。
- すべての observation は、そのエージェント実行のセッションに解決されます。Langfuse は親からの継承を行わず、各 observation のセッションを独自に解決します。Koog のスパンは、GenAI セマンティック規約で定義されている箇所に実行 ID が設定された `gen_ai.conversation.id` を含みますが、これには `create_agent` が含まれないため、エクスポーターは代わりにそのルート observation に `langfuse.session.id` を設定します。`langfuse.session.id` トレース属性を指定すると、すべての observation で実行 ID が上書きされます。

結果を確認する際に知っておくべき 2 つの Langfuse の規則があります。

- 集約されたエージェントの使用量が二重にカウントされないように、Langfuse はすべての `invoke_agent` observation でモデル、使用量、コストを無視します。実行のトークン数とコストは、その `chat` ジェネレーションから読み取られます。
- トレース名はフォールバックとしてルート observation の名前（`create_agent <agent id>`）が使用されます。これを上書きするには、`langfuse.trace.name` トレース属性を渡します。

---

## トラブルシューティング {id="troubleshooting"}

- **トレースが表示されない場合**: `LANGFUSE_HOST`、`LANGFUSE_PUBLIC_KEY`、`LANGFUSE_SECRET_KEY` が設定されていること、およびキーペアが正しいプロジェクトのものであることを確認してください。
- **接続の問題**: セルフホスト版の Langfuse を実行している場合は、現在の環境から `LANGFUSE_HOST` にアクセスできることを確認してください。

一般的なトラブルシューティングについては、[Troubleshooting](index.md#troubleshooting) を参照してください。