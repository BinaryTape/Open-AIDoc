# OpenTelemetry サポート

このページでは、AI エージェントのトレースおよびモニタリングを行うための、Koog エージェントフレームワークにおける OpenTelemetry サポートの詳細について説明します。

## 概要 {id="overview"}

OpenTelemetry は、アプリケーションからテレメトリデータ（トレース）を生成、収集、エクスポートするためのツールを提供するオブザーバビリティ（可観測性）フレームワークです。Koog の OpenTelemetry 機能を使用すると、AI エージェントをインストルメント（計測）してテレメトリデータを収集できます。これにより、以下が可能になります。

- エージェントのパフォーマンスと動作の監視
- 複雑なエージェントワークフローにおける問題のデバッグ
- エージェントの実行フローの可視化
- LLM 呼び出しとツールの使用状況の追跡
- エージェントの行動パターンの分析

## OpenTelemetry の主要な概念 {id="key-opentelemetry-concepts"}

- **Span（スパン）**: スパンは、分散トレース内の個々の作業単位または操作を表します。エージェントの実行、関数呼び出し、LLM 呼び出し、ツール呼び出しなど、アプリケーション内の特定のアクティビティの開始と終了を示します。
- **Attribute（属性）**: 属性は、スパンなどのテレメトリ関連アイテムに関するメタデータを提供します。属性はキーと値のペアとして表されます。
- **Event（イベント）**: イベントは、スパンの有効期間内の特定の時点（スパン関連イベント）であり、発生した注目すべき出来事を表します。
- **Exporter（エクスポーター）**: エクスポーターは、収集されたテレメトリデータをさまざまなバックエンドや宛先に送信する役割を持つコンポーネントです。
- **Collector（コレクター）**: コレクターは、テレメトリデータを受信、処理、エクスポートします。アプリケーションとオブザーバビリティバックエンドの間の仲介役として機能します。
- **Sampler（サンプラー）**: サンプラーは、サンプリング戦略に基づいてトレースを記録するかどうかを決定します。テレメトリデータの量を管理するために使用されます。
- **Resource（リソース）**: リソースは、テレメトリデータを生成するエンティティを表します。リソースに関する情報を提供するキーと値のペアであるリソース属性によって識別されます。

Koog の OpenTelemetry 機能は、以下を含むさまざまなエージェントイベントに対してスパンを自動的に作成します。

- エージェント実行の開始と終了
- ノードの実行
- LLM 呼び出し
- ツール呼び出し

## インストール {id="installation"}

Koog で OpenTelemetry を使用するには、エージェントに OpenTelemetry 機能を追加します。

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
                // ここに設定オプションを記述します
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
            // ここに設定オプションを記述します
        })
        .build();
    ```
    <!--- KNIT exampleOpentelemetrySupportJava01.java -->

## 設定 {id="configuration"}

### 基本設定 {id="basic-configuration"}

以下は、エージェントで OpenTelemetry 機能を設定する際に指定可能なプロパティの完全なリストです。

| 名前             | データ型  | デフォルト値                  | 説明                                                                         |
|------------------|-----------|-------------------------------|------------------------------------------------------------------------------|
| `serviceName`    | `String`  | `ai.koog`                     | 計測対象のサービス名。                                                       |
| `serviceVersion` | `String`  | 現在の Koog ライブラリのバージョン | 計測対象のサービスのバージョン。                                             |
| `isVerbose`      | `Boolean` | `false`                       | OpenTelemetry 設定のデバッグ用に詳細ログを有効にするかどうか。               |
| `tracer`         | `Tracer`  |                               | スパンの作成に使用される OpenTelemetry tracer インスタンス。                  |

!!! note
`tracer` プロパティはアクセス可能なパブリックプロパティですが、指定されたエクスポーターおよびリソース属性に基づいて自動的に設定されます。

`OpenTelemetryConfig` クラスには、さまざまな設定項目に関連するアクションを表すメソッドも含まれています。以下は、基本的な設定項目のセットで OpenTelemetry 機能をインストールする例です。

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
        // サービス設定を指定
        setServiceInfo("my-agent-service", "1.0.0")
        
        // Logging エクスポーターを追加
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
        // サービス設定を指定
        config.setServiceInfo("my-agent-service", "1.0.0");

        // Logging エクスポーターを追加
        config.addSpanExporter(LoggingSpanExporter.create());
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava02.java -->

利用可能なメソッドのリファレンスについては、以下のセクションを参照してください。

#### setServiceInfo {id="setserviceinfo"}

名前とバージョンを含むサービス情報を設定します。以下の引数を取ります。

| 名前               | データ型 | 必須 | デフォルト値 | 説明                                            |
|--------------------|----------|------|--------------|-------------------------------------------------|
| `serviceName`      | String   | はい |              | 計測対象のサービス名。                           |
| `serviceVersion`   | String   | はい |              | 計測対象のサービスのバージョン。                 |

#### addSpanExporter {id="addspanexporter"}

テレメトリデータを外部システムに送信するためのスパンエクスポーターを追加します。以下の引数を取ります。

| 名前       | データ型       | 必須 | デフォルト値 | 説明                                                                          |
|------------|----------------|------|--------------|-------------------------------------------------------------------------------|
| `exporter` | `SpanExporter` | はい |              | カスタムスパンエクスポーターのリストに追加する `SpanExporter` インスタンス。 |

Kotlin SDK（`io.opentelemetry.kotlin.tracing.export.SpanExporter`）と Java SDK（`io.opentelemetry.sdk.trace.export.SpanExporter`）の両方のエクスポーターが受け入れられます。Java SDK のエクスポーターは、互換ブリッジを介して自動的に変換されます。

エクスポーターは `batchSpanProcessor` の背後に登録されます。これは本番環境向けに OpenTelemetry が推奨するデフォルトです。スパンはバッファリングされ、ワーカー上でフラッシュされるため、スパン終了時にエージェントがネットワーク I/O でブロックされることはありません。プロセッサーを完全に制御する必要がある場合（カスタムバッチパラメータ、テスト用のシンプルなプロセッサー、複合プロセッサーなど）は、代わりに [`addSpanProcessor`](#addspanprocessor) を使用してください。

#### addSpanProcessor {id="addspanprocessor"}

[`addSpanExporter`](#addspanexporter) による `batchSpanProcessor` のラッピングをバイパスして、`SpanProcessor` を直接登録します。ファクトリは SDK の `TraceExportConfigDsl` スコープ内で実行され、`batchSpanProcessor`、`simpleSpanProcessor`、`compositeSpanProcessor` を公開します。以下の引数を取ります。

| 名前      | データ型                                 | 必須 | デフォルト値 | 説明                                                         |
|-----------|------------------------------------------|------|--------------|--------------------------------------------------------------|
| `factory` | `TraceExportConfigDsl.() -> SpanProcessor` | はい |              | 登録する `SpanProcessor` を返すラムダ。                      |

これを使用するケース：

- カスタムバッチパラメータを使用したい場合：`addSpanProcessor { batchSpanProcessor(exporter, scheduleDelayMs = 500) }`。
- スパンを同期的にフラッシュしたい場合（テストで有用）：`addSpanProcessor { simpleSpanProcessor(exporter) }`。
- 複数のプロセッサーに一度にファンアウトしたい場合：`addSpanProcessor { compositeSpanProcessor(p1, p2) }`。

Java SDK エクスポーターの場合は、最初に compat パッケージの `toOtelKotlinSpanExporter()` でラップしてください。

#### addResourceAttributes {id="addresourceattributes"}

サービスに関する追加のコンテキストを提供するためのリソース属性を追加します。以下の引数を取ります。

| 名前         | データ型           | 必須 | デフォルト値 | 説明                                                                                                   |
|--------------|--------------------|------|--------------|--------------------------------------------------------------------------------------------------------|
| `attributes` | `Map<String, Any>` | はい |              | サービスに関する追加の詳細を提供するキーと値のペア。サポートされている値の型: `String`、`Long`、`Double`、`Boolean`。 |

#### setVerbose {id="setverbose"}

詳細ログを有効または無効にします。以下の引数を取ります。

| 名前      | データ型  | 必須 | デフォルト値 | 説明                                                             |
|-----------|-----------|------|--------------|------------------------------------------------------------------|
| `verbose` | `Boolean` | はい | `false`      | true の場合、アプリケーションはより詳細なテレメトリデータを収集します。 |

!!! note

    セキュリティ上の理由から、OpenTelemetry スパンの一部のコンテンツはデフォルトでマスクされています。例えば、LLM メッセージは実際のメッセージ内容ではなく `HIDDEN:non-empty` としてマスクされます。コンテンツを取得するには、`verbose` 引数の値を `true` に設定してください。

#### addMetricExporter {id="addmetricexporter"}

メトリクスデータを外部システムに送信するためのメトリクスエクスポーターを追加します。以下の引数を取ります。

| 名前            | データ型         | 必須 | デフォルト値 | 説明                                                                         |
|-----------------|------------------|------|--------------|------------------------------------------------------------------------------|
| `exporter`      | `MetricExporter` | はい |              | 定期的なメトリクスリーダーに登録する `MetricExporter` インスタンス。         |
| `meterInterval` | `Duration`       | いいえ | `1s`         | メトリクス読み取りの間隔。`java.time.Duration` としても利用可能です。        |

メトリクスエクスポーターが登録されていない場合、メトリクスは無効になります。メトリクスは Java OpenTelemetry SDK によってサポートされる JVM 専用の機能です。Kotlin Multiplatform SDK 0.2.0 では、まだメトリクス API が公開されていません。

#### addMetricFilter {id="addmetricfilter"}

特定のメトリクスインストゥルメントに対してレポートされる属性キーを制限します。これにより、リストにない属性をドロップする OpenTelemetry の `View` がインストールされます。以下の引数を取ります。

| 名前            | データ型      | 必須 | デフォルト値 | 説明                                                         |
|-----------------|---------------|------|--------------|--------------------------------------------------------------|
| `metricName`    | `String`      | はい |              | フィルターを適用するメトリクスインストゥルメントの名前。     |
| `keysToRetain`  | `Set<String>` | はい |              | このメトリクスで保持する必要がある属性キー。                 |

メトリクス自体をエクスポートしつつ、高カーディナリティの属性（例えばリクエスト識別子など）によってメトリクスバックエンドが圧迫されるのを防ぐためにこれを使用します。

### 高度な設定 {id="advanced-configuration"}

より高度な設定として、テレメトリデータを生成しているプロセスに関する情報を追加するために、リソース属性をカスタマイズすることもできます。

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
        // サービス設定を指定
        setServiceInfo("my-agent-service", "1.0.0")
        
        // Logging エクスポーターを追加
        addSpanExporter(LoggingSpanExporter.create())
    
        // リソース属性を追加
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
        // サービス設定を指定
        config.setServiceInfo("my-agent-service", "1.0.0");

        // Logging エクスポーターを追加
        config.addSpanExporter(LoggingSpanExporter.create());

        // リソース属性を追加
        config.addResourceAttributes(Map.of(
            "custom.attribute", "custom-value"
        ));
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava03.java -->

#### リソース属性 {id="resource-attributes"}

リソース属性は、テレメトリデータを生成するプロセスに関する追加情報を表します。Koog には、デフォルトで設定される一連のリソース属性が含まれています。

- `service.name`
- `service.version`
- `service.instance.time`
- `os.type`
- `os.version`
- `os.arch`

`service.name` 属性のデフォルト値は `ai.koog` で、`service.version` のデフォルト値は現在使用されている Koog ライブラリのバージョンです。

デフォルトのリソース属性に加えて、カスタム属性を追加することもできます。Koog の OpenTelemetry 設定にカスタム属性を追加するには、キーと値を引数に取る `addResourceAttributes()` メソッドを使用します。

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

## トレースされる内容 {id="what-gets-traced"}

OpenTelemetry 機能は、以下のエージェントアクティビティをキャプチャします。

- **エージェントのライフサイクルイベント**: エージェントの開始、停止、エラー
- **LLM とのやり取り**: プロンプト、レスポンス、トークン使用量、レイテンシ、および失敗（LLM 呼び出しが例外をスローした場合、スパンはスパンステータス `ERROR` および `error.type` でマークされます）
- **ツール呼び出し**: ツール呼び出しの実行トレース
- **システムコンテキスト**: モデル名、環境、Koog バージョンなどのメタデータ

デフォルトでは、機密データの漏洩を防ぐため、エクスポートされるスパン内の LLM プロンプトとレスポンスの内容はマスクされます。完全なコンテンツを含めるには、[`setVerbose(true)`](#setverbose) を呼び出します。

個々のスパンタイプと属性の詳細な内訳については、[スパンのタイプと属性](#span-types-and-attributes)を参照してください。

## スパンのタイプと属性 {id="span-types-and-attributes"}

OpenTelemetry 機能は、エージェント内のさまざまな操作を追跡するために、異なるタイプのスパンを自動的に作成します。

- **CreateAgentSpan**: エージェントを実行したときに作成され、エージェントが閉じられるかプロセスが終了したときにクローズされます。
- **InvokeAgentSpan**: エージェントの呼び出し。
- **StrategySpan**: エージェントの戦略（最上位の実行フロー）の実行。
- **NodeExecuteSpan**: エージェントの戦略内のノードの実行。これは Koog 固有のカスタムスパンです。
- **SubgraphExecuteSpan**: エージェント戦略内のサブグラフの実行。これは Koog 固有のカスタムスパンです。
- **InferenceSpan**: LLM 呼び出し。
- **ExecuteToolSpan**: ツール呼び出し。
- **McpClientSpan**: MCP（Model Context Protocol）クライアント操作。このスパンは MCP 用の OpenTelemetry セマンティック規約に準拠しています。

スパンはネストされた階層構造で構成されます。以下はスパン構造の例です。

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

### スパン属性 {id="span-attributes"}

スパン属性は、スパンに関連するメタデータを提供します。各スパンには独自の属性のセットがあり、一部のスパンでは属性が重複して含まれることもあります。

Koog は、OpenTelemetry の [Semantic conventions for generative AI spans（生成 AI スパンのセマンティック規約）](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/) に準拠した事前定義属性のリストをサポートしています。例えば、この規約では `gen_ai.conversation.id` という名前の属性が定義されており、通常スパンに必須の属性です。Koog では、この属性の値はエージェント実行の一意の識別子であり、`agent.run()` メソッドを呼び出したときに自動的に設定されます。

さらに、Koog には Koog 固有のカスタム属性も含まれています。これらの属性のほとんどは、`koog.` プレフィックスで識別できます。利用可能なカスタム属性は以下のとおりです。

- `koog.strategy.name`: エージェント戦略の名前。戦略（Strategy）は、エージェントの目的を記述する Koog 関連のエンティティです。`StrategySpan` スパンで使用されます。
- `koog.node.id`: 実行中のノードの識別子（名前）。`NodeExecuteSpan` スパンで使用されます。
- `koog.node.input`: 実行開始時にノードに渡された入力。ノード開始時に `NodeExecuteSpan` に存在します。
- `koog.node.output`: 完了時にノードによって生成された出力。ノードが正常に完了したときに `NodeExecuteSpan` に存在します。
- `koog.subgraph.id`: 実行中のサブグラフの識別子（名前）。`SubgraphExecuteSpan` スパンで使用されます。
- `koog.subgraph.input`: 実行開始時にサブグラフに渡された入力。サブグラフ開始時に `SubgraphExecuteSpan` に存在します。
- `koog.subgraph.output`: 完了時にサブグラフによって生成された出力。サブグラフが正常に完了したときに `SubgraphExecuteSpan` に存在します。
- `koog.moderation.result`: 利用可能な場合における、LLM 呼び出しに対する JSON エンコードされたモデレーション結果。呼び出しに対してモデレーションが実行された場合にのみ `InferenceSpan` に存在します。OpenTelemetry GenAI セマンティック規約ではモデレーション属性が定義されていないため、Koog はこれを `koog.` 名前空間配下で公開します。

### メッセージコンテンツ {id="message-content"}

OpenTelemetry GenAI セマンティック規約に基づき、メッセージコンテンツはメッセージごとのイベントではなく、2 つのスパン属性を介して `InferenceSpan` に保持されます。

- `gen_ai.input.messages`: モデルに送信されたメッセージの JSON 配列（system / user / assistant / tool ロール）。
- `gen_ai.output.messages`: モデルから返されたメッセージの JSON 配列。

`InvokeAgentSpan` は、実行全体に対して同じ 2 つの属性を保持します。`gen_ai.input.messages` には実行開始時の設定済みプロンプトが保持され、`gen_ai.output.messages` には実行によって生成されたアシスタントのレスポンスが保持されます。その `gen_ai.usage.input_tokens` および `gen_ai.usage.output_tokens` 属性には、それらのレスポンスの使用量の合計が設定されます。

以前のバージョンの Koog では、メッセージコンテンツをキャプチャするためにメッセージごとの OpenTelemetry イベント（`gen_ai.system.message`、`gen_ai.user.message`、`gen_ai.assistant.message`、`gen_ai.tool.message`、`gen_ai.choice`）を出力していました。これらのイベントは OpenTelemetry GenAI 仕様から削除されたため、Koog からも出力されなくなりました。インデックス付きの `gen_ai.prompt.{i}.*` / `gen_ai.completion.{i}.*` 形式を現在も期待するバックエンド（Langfuse、Weave）は、対応するスパンアダプターを介して引き続きその形式を受信します。

## メトリクス {id="metrics"}

スパンに加えて、OpenTelemetry 機能は OpenTelemetry の [Semantic conventions for GenAI metrics（GenAI メトリクスのセマンティック規約）](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-metrics/) に準拠したメトリクスを出力します。メトリクスは [addMetricExporter](#addmetricexporter) を介して設定されたメータープロバイダーを通じてエクスポートされます。エクスポーターが登録されていない場合は、デフォルトでコンソールの `LoggingMetricExporter` が使用されます。

以下のインストゥルメントが登録されます。

| 名前                                | インストゥルメント | 単位      | 説明                                                                                                        |
|-------------------------------------|--------------------|-----------|-------------------------------------------------------------------------------------------------------------|
| `gen_ai.client.token.usage`         | Histogram          | `{token}` | 各 LLM 呼び出しについてレポートされるトークン使用量。`gen_ai.token.type`（`input`/`output`）で分割されます。 |
| `gen_ai.client.operation.duration`  | Histogram          | `s`       | GenAI 操作の所要時間 — `text_completion`（LLM 呼び出し）と `execute_tool`（ツール呼び出し）の両方。          |
| `koog.gen_ai.client.tool.call.count`| Counter            | `{call}`  | エージェントによって実行されたツール呼び出しの Koog 固有のカウンター。ツール名と呼び出しステータスでラベル付けされます。 |

セマンティック規約に従い、明示的なヒストグラムのバケット境界が推奨（advice）として提供されます。

- `gen_ai.client.token.usage`: `[1, 4, 16, 64, 256, 1024, 4096, 16384, 65536, 262144, 1048576, 4194304, 16777216, 67108864]`
- `gen_ai.client.operation.duration`: `[0.01, 0.02, 0.04, 0.08, 0.16, 0.32, 0.64, 1.28, 2.56, 5.12, 10.24, 20.48, 40.96, 81.92]`

### gen_ai.provider.name {id="gen_aiprovidername"}

すべてのデータポイントには `gen_ai.provider.name` 属性が付加されます。

- `text_completion` 操作の場合、値は LLM プロバイダー ID（例: `openai`、`anthropic`）です。
- `execute_tool` 操作の場合、ツールの実行はサードパーティプロバイダーに対してではなくインプロセスで行われるため、値は `koog` になります。MCP ツールの実行でもこの値が維持され、対応するスパン上の個別の `mcp.*` 属性を通じて MCP 固有の詳細が提示されるため、ツールメトリクスは低カーディナリティに保たれます。

### error.type {id="errortype"}

GenAI セマンティック規約の要件に従い、`error.type` は失敗した `gen_ai.client.operation.duration` データポイントにのみ設定されます。値は失敗の原因となったエラーの正規 Java クラス名であるため、例外階層によって範囲が制限され、メトリクスのディメンションとして安全に使用できます。

- `AIAgentError` のサブクラス — `execute_tool` の失敗およびツール検証の失敗の場合。
- LLM クライアントまたはエージェントランタイムによってスローされた任意の `Throwable` — エージェントレベルの失敗フックを通じて表面化する `text_completion` の失敗の場合。
- `_OTHER` — 関連するエラーなしにエージェントのクローズ時に処理中の操作がフラッシュされた場合のフォールバック。

この属性は、成功した操作には設定されません。

### restrictToolNameCardinality {id="restricttoolnamecardinality"}

ツールメトリクスには `gen_ai.tool.name` のラベルが付けられます。動的またはユーザー生成の名前を持つツールを公開している場合、ツール名のカーディナリティが無制限に増加する可能性があります。ホワイトリストに含まれない名前を単一のフォールバック値にマッピングするには、`restrictToolNameCardinality` を使用します。

任意のインストゥルメントおよび任意の属性キーに適用されるメトリクス固有の属性フィルタリングについては、[addMetricFilter](#addmetricfilter) を使用してください。

## エクスポーター {id="exporters"}

エクスポーターは、収集されたテレメトリデータを OpenTelemetry Collector やその他の宛先、またはバックエンド実装に送信します。エクスポーターを追加するには、OpenTelemetry 機能をインストールする際に `addSpanExporter()` メソッドを使用します。このメソッドは以下の引数を取ります。

| 名前       | データ型       | 必須 | デフォルト | 説明                                                                          |
|------------|----------------|------|------------|-------------------------------------------------------------------------------|
| `exporter` | `SpanExporter` | はい |            | カスタムスパンエクスポーターのリストに追加する `SpanExporter` インスタンス。 |

以下のセクションでは、最も一般的に使用されるエクスポーターに関する情報を提供します。Koog は Kotlin SDK と Java SDK の両方のエクスポーターを受け入れます。Java SDK のエクスポーターは、互換ブリッジを介して自動的に変換されます。

!!! note
カスタムエクスポーターを設定しない場合、Koog はデフォルトでコンソール標準出力エクスポーターを使用します。これはローカルでの開発やデバッグ時に役立ちます。

### Logging エクスポーター {id="logging-exporter"}

トレース情報をコンソールに出力するロギングエクスポーターです。`LoggingSpanExporter`（`io.opentelemetry.exporter.logging.LoggingSpanExporter`）は、`opentelemetry-java` SDK の一部です。

このタイプのエクスポートは、開発およびデバッグの目的に役立ちます。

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
        // Logging エクスポーターを追加
        addSpanExporter(LoggingSpanExporter.create())
        // 必要に応じて他のエクスポーターを追加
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
        // Logging エクスポーターを追加
        config.addSpanExporter(LoggingSpanExporter.create());
        // 必要に応じて他のエクスポーターを追加
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava05.java -->

### OpenTelemetry HTTP エクスポーター {id="opentelemetry-http-exporter"}

OpenTelemetry HTTP エクスポーター（`OtlpHttpSpanExporter`）は `opentelemetry-java` SDK（`io.opentelemetry.exporter.otlp.http.trace.OtlpHttpSpanExporter`）の一部であり、HTTP 経由でスパンデータをバックエンドに送信します。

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
        // OpenTelemetry HTTP エクスポーターを追加 
        addSpanExporter(
            OtlpHttpSpanExporter.builder()
                // エクスポートされたスパンのバッチをコレクターが処理するのを待機する最大時間を設定 
                .setTimeout(30, TimeUnit.SECONDS)
                // 接続する OpenTelemetry エンドポイントを設定
                .setEndpoint("http://localhost:3000/api/public/otel/v1/traces")
                // 認可ヘッダーを追加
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
        // OpenTelemetry HTTP エクスポーターを追加
        config.addSpanExporter(
            OtlpHttpSpanExporter.builder()
                // エクスポートされたスパンのバッチをコレクターが処理するのを待機する最大時間を設定
                .setTimeout(30, TimeUnit.SECONDS)
                // 接続する OpenTelemetry エンドポイントを設定
                .setEndpoint("http://localhost:3000/api/public/otel/v1/traces")
                // 認可ヘッダーを追加
                .addHeader("Authorization", "Basic " + AUTH_STRING)
                .build()
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava06.java -->

### OpenTelemetry gRPC エクスポーター {id="opentelemetry-grpc-exporter"}

OpenTelemetry gRPC エクスポーター（`OtlpGrpcSpanExporter`）は、`opentelemetry-java` SDK（`io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter`）の一部です。gRPC 経由でテレメトリデータをバックエンドにエクスポートし、データを受信するバックエンド、コレクター、またはエンドポイントのホストとポートを定義できます。デフォルトのポートは `4317` です。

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
        // OpenTelemetry gRPC エクスポーターを追加 
        addSpanExporter(
            OtlpGrpcSpanExporter.builder()
                // ホストとポートを設定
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
        // OpenTelemetry gRPC エクスポーターを追加
        config.addSpanExporter(
            OtlpGrpcSpanExporter.builder()
                // ホストとポートを設定
                .setEndpoint("http://localhost:4317")
                .build()
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava07.java -->

## Langfuse との連携 {id="integration-with-langfuse"}

Langfuse は、LLM／エージェントワークロード向けのトレースの可視化と分析を提供します。

ヘルパー関数を使用して、OpenTelemetry トレースを Langfuse に直接エクスポートするように Koog を設定できます。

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

Langfuse との連携に関する[完全なドキュメント](opentelemetry-langfuse-exporter.md)を参照してください。

## W&B Weave との連携 {id="integration-with-wb-weave"}

W&B Weave は、LLM／エージェントワークロード向けのトレースの可視化と分析を提供します。W&B Weave との連携は、事前定義されたエクスポーターを介して設定できます。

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

W&B Weave との連携に関する[完全なドキュメント](opentelemetry-weave-exporter.md)を参照してください。

## Datadog との連携 {id="integration-with-datadog"}

Datadog は、クラウド規模のアプリケーション向けのモニタリング、オブザーバビリティ、および分析を提供します。Datadog との連携は、事前定義されたエクスポーターを介して設定できます。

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

Datadog との連携に関する[完全なドキュメント](opentelemetry-datadog-exporter.md)を参照してください。

## Jaeger との連携 {id="integration-with-jaeger"}

Jaeger は、OpenTelemetry と連携できる一般的な分散トレースシステムです。Koog リポジトリの `examples` 内の `opentelemetry` ディレクトリには、Koog エージェントと Jaeger で OpenTelemetry を使用する例が含まれています。

### 前提条件 {id="prerequisites"}

Koog および Jaeger で OpenTelemetry をテストするには、提供されている `docker-compose.yaml` ファイルを使用し、次のコマンドを実行して Jaeger OpenTelemetry all-in-one プロセスを起動します。

```bash
docker compose up -d
```
<!--- KNIT example-opentelemetry-support-02.txt -->

提供されている Docker Compose YAML ファイルの内容は以下のとおりです。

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

Jaeger UI にアクセスしてトレースを表示するには、`http://localhost:16686` を開きます。

### 例 {id="example"}

Jaeger で使用するためのテレメトリデータをエクスポートするために、この例では `opentelemetry-java` SDK の `LoggingSpanExporter`（`io.opentelemetry.exporter.logging.LoggingSpanExporter`）と `OtlpGrpcSpanExporter`（`io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter`）を使用しています。

完全なコードサンプルは以下のとおりです。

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
                // ローカルデバッグ用のコンソールロガーを追加
                addSpanExporter(LoggingSpanExporter.create())

                // OpenTelemetry コレクターにトレースを送信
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
                // ローカルデバッグ用のコンソールロガーを追加
                config.addSpanExporter(LoggingSpanExporter.create());

                // OpenTelemetry コレクターにトレースを送信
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

## トラブルシューティング {id="troubleshooting"}

### よくある問題 {id="common-issues"}

1. **バックエンドにトレースが表示されない**
    - 必要なすべての環境変数が設定され、シェルでエクスポートされていることを確認します。
    - API キーまたはシークレットが有効で、失効しておらず、書き込み／トレース権限を持っていることを確認します。
    - サービスが実行されており、OpenTelemetry のポート（4317）にアクセスできることを確認します。
    - エクスポーターに正しいエンドポイントが設定されていることを確認します。
    - エージェントの実行後、数秒待ちます。トレースがすぐに表示されない場合があります。

2. **接続の問題**
    - お使いの環境からエクスポーターのインテーク（取り込み）エンドポイントに到達できることを確認します。
    - 送信 HTTPS トラフィックをブロックするファイアウォールまたはプロキシ設定がないか確認します。

3. **スパンの欠落または不完全なトレース**
    - エージェントの実行が正常に完了したことを確認します。
    - エージェント実行後、アプリケーションがすぐに終了していないことを確認します。`addSpanExporter()` で登録されたエクスポーターは、約 1 秒に 1 回エクスポートするバッチスパンプロセッサーの背後で実行されるため、`agent.run()` の直後に終了するプロセスでは最後のスパン（通常はトレースの最上位全体）が失われます。
    - 短命なプロセス（スクリプト、CLI ツール、テスト）では、機能設定で `setShutdownOnAgentClose(true)` を呼び出し、エージェントを閉じます（例えば `agent.use { ... }` を使用）。これにより、エージェントが閉じたときに機能がフラッシュを行い、SDK をシャットダウンします。または、実行後数秒間プロセスを実行したまま維持します。

4. **スパン数が多すぎる**
    - `sampler` プロパティを設定して、別のサンプリング戦略を使用することを検討してください。
    - 例えば、`Sampler.traceIdRatioBased(0.1)` を使用すると、トレースの 10% のみをサンプリングします。

5. **スパンアダプターが互いに上書きし合う**
    - 現在、OpenTelemetry エージェント機能は複数のスパンアダプターの適用をサポートしていません [KG-265](https://youtrack.jetbrains.com/issue/KG-265/Adding-Weave-exporter-breaks-Langfuse-exporter)。

## MCP（Model Context Protocol）テレメトリのサポート {id="mcp-model-context-protocol-telemetry-support"}

Koog は、[MCP 向けの公式 OpenTelemetry セマンティック規約](https://github.com/open-telemetry/semantic-conventions/pull/2083) に準拠した、MCP 操作向けの包括的な OpenTelemetry インストルメンテーションを提供します。

### 概要 {id="overview_1"}

MCP テレメトリサポートには以下が含まれます。

- ツール実行スパンに対する MCP 固有の属性の**自動付加（エンリッチメント）**
- MCP クライアント操作（tools/call）に対する**クライアントサイドのインストルメンテーション**
- 必須、条件付き必須、および推奨されるすべての属性に対する**セマンティック規約の完全な準拠**

### MCP 属性 {id="mcp-attributes"}

MCP テレメトリは OpenTelemetry セマンティック規約に従い、以下の属性グループを含みます。

**必須属性:**
- `mcp.method.name`: MCP メソッド名（例: "tools/call"）

**条件付き必須属性:**
- `gen_ai.tool.name`: 操作にツールが関与する場合
- `gen_ai.prompt.name`: 操作にプロンプトが関与する場合
- `jsonrpc.request.id`: リクエスト（通知ではない）を実行する場合
- `error.type`: 操作が失敗した場合

**推奨属性:**
- `mcp.session.id`: セッション識別子
- `mcp.protocol.version`: MCP プロトコルバージョン（例: "2025-06-18"）
- `network.transport`: トランスポートタイプ（stdio の場合は "pipe"、HTTP の場合は "tcp"）
- `server.address` および `server.port`: クライアント操作の場合

### スパンの命名規則 {id="span-naming-convention"}

MCP スパンは次の命名規則に従います: `{mcp.method.name} {target}`

ここで、`{target}` は該当する場合のツール名またはプロンプト名です。例:
- `"tools/call search"` - "search" という名前のツールの呼び出し

### ベストプラクティス {id="best-practices"}

- 永続的な MCP セッションを扱う場合は、セッショントラッキングを可能にするために**常にセッション ID を設定する**
- 完全なリクエストトレースを行うために、JSON-RPC リクエストからの**リクエスト ID を伝播させる**
- MCP 操作におけるパフォーマンスのボトルネックを特定するために**メトリクスを監視する**

### 例: テレメトリを備えた完全な MCP クライアント {id="example-full-mcp-client-with-telemetry"}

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
    // MCP ツールレジストリを作成
    val toolRegistry = McpToolRegistryProvider.fromSseUrl("http://localhost:3000")
    
    // OpenTelemetry を有効にしてエージェントを作成し、ツールレジストリを渡す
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
    
    // エージェントを実行 - MCP ツール呼び出しは自動的にインストルメントされます
    agent.use {
        it.run("Use the search tool to find information")
    }
    ```
    <!--- KNIT example-opentelemetry-support-12.kt -->

このセットアップにより、OpenTelemetry のベストプラクティスとセマンティック規約に従い、最小限のコード変更で MCP 操作の完全な可観測性（オブザーバビリティ）が提供されます。