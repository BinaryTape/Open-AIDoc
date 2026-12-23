Koogは、さまざまなLLMプロバイダーの大規模言語モデル（LLM）をプロバイダー非依存（provider-agnostic）な方法で扱うための一連の抽象化と実装を提供します。これには以下のクラスが含まれます。

- **LLMCapability**: LLMがサポートできるさまざまな機能（ケイパビリティ）を定義するクラス階層。主な機能は以下のとおりです。
    - 応答のランダム性を制御するTemperature（温度）の調整
    - 外部システムとやり取りするためのツール統合
    - 視覚データを処理するためのVision（ビジョン）処理
    - ベクトル表現のための埋め込み（Embedding）生成
    - テキスト生成タスクのための補完（Completion）
    - 構造化データのスキーマサポート（SimpleおよびFullバリアントを備えたJSON）
    - 探索的な応答を行うためのSpeculation（推測）

- **LLModel**: プロバイダー、一意の識別子、およびサポートされる機能を持つ特定のLLMを表すデータクラス。

これは、異なるLLMプロバイダーと統一された方法でやり取りするための基盤として機能し、プロバイダー固有の詳細を抽象化しながら、アプリケーションがさまざまなモデルを扱えるようにします。

## LLMの機能（LLM capabilities） {id="llm-capabilities"}

LLM機能（capabilities）は、大規模言語モデルがサポートできる特定の機能やケイパビリティを表します。Koogフレームワークでは、機能を使用して特定のモデルができることや、その構成方法を定義します。各機能は、`LLMCapability`クラスのサブクラスまたはデータオブジェクトとして表されます。

アプリケーションで使用するLLMを設定する際は、`LLModel`インスタンスを作成するときに`capabilities`リストに追加することで、サポートする機能を指定します。これにより、フレームワークはモデルと適切に対話し、その機能を正しく利用できるようになります。

### コア機能（Core capabilities） {id="core-capabilities"}

以下のリストには、Koogフレームワーク内のモデルで使用可能な、コアとなるLLM固有の機能が含まれています。

- **推測** (`LLMCapability.Speculation`): モデルがさまざまな確からしさを持つ推測的または探索的な応答を生成できるようにします。より広範な潜在的結果が求められる、創造的または仮説的なシナリオで有用です。

- **Temperature** (`LLMCapability.Temperature`): モデルの応答のランダム性や創造性のレベルを調整できます。Temperatureの値が高いほど多様な出力が生成され、低いほどより焦点を絞った決定論的な応答になります。

- **ツール** (`LLMCapability.Tools`): 外部ツールの使用または統合のサポートを示します。この機能により、モデルは特定のツールを実行したり、外部システムとやり取りしたりできます。

- **ツール選択** (`LLMCapability.ToolChoice`): LLMでのツール呼び出し（Tool Calling）の動作を設定します。モデルに応じて、以下のように構成できます。
    - テキスト生成とツール呼び出しのどちらかを自動的に選択
    - ツール呼び出しのみを生成し、テキストは生成しない
    - テキストのみを生成し、ツール呼び出しは行わない
    - 定義されたツールの中から特定のツールを強制的に呼び出す

- **複数の選択肢** (`LLMCapability.MultipleChoices`): 単一のプロンプトに対して、モデルが複数の独立した返答の選択肢を生成できるようにします。

### メディア処理機能（Media processing capabilities） {id="media-processing-capabilities"}

以下のリストは、画像や音声などのメディアコンテンツを処理するための一連の機能を表しています。

- **Vision** (`LLMCapability.Vision`): 視覚データを処理、分析し、インサイトを推論するビジョンベースの機能クラス。
  以下のタイプの視覚データをサポートします。
    - **画像** (`LLMCapability.Vision.Image`): 画像分析、認識、解釈などの画像関連のビジョンタスクを処理します。
    - **動画** (`LLMCapability.Vision.Video`): 動画コンテンツの分析や理解を含む動画データを処理します。

- **音声** (`LLMCapability.Audio`): 文字起こし、音声生成、音声ベースのインタラクションなど、音声関連の機能を提供します。

- **ドキュメント** (`LLMCapability.Document`): ドキュメントベースの入力および出力の処理を可能にします。

### テキスト処理機能（Text processing capabilities） {id="text-processing-capabilities"}

以下の機能リストは、テキスト生成および処理機能を表しています。

- **埋め込み** (`LLMCapability.Embed`): モデルが入力テキストからベクトル埋め込み（Vector Embedding）を生成できるようにし、類似度比較、クラスタリング、その他のベクトルベースの分析を可能にします。

- **補完** (`LLMCapability.Completion`): 文の補完、提案の生成、入力データに沿ったコンテンツの作成など、指定された入力コンテキストに基づくテキストやコンテンツの生成を含みます。

- **プロンプトキャッシュ** (`LLMCapability.PromptCaching`): プロンプトのキャッシュ機能をサポートし、繰り返されるクエリや類似したクエリのパフォーマンスを向上させる可能性があります。

- **モデレーション** (`LLMCapability.Moderation`): モデルがテキストに有害な可能性のあるコンテンツがないか分析し、ハラスメント、ヘイトスピーチ、自傷行為、性的コンテンツ、暴力などのさまざまなカテゴリに従って分類できるようにします。

### スキーマ機能（Schema capabilities） {id="schema-capabilities"}

以下のリストは、構造化データの処理に関連する機能を示しています。

- **スキーマ** (`LLMCapability.Schema`): 特定のフォーマットを使用したデータのやり取りとエンコーディングに関連する、構造化スキーマ機能のためのクラス。
  以下のフォーマットのサポートが含まれます。
    - **JSON** (`LLMCapability.Schema.JSON`): 異なるレベルのJSONスキーマサポート：
        - **Basic** (`LLMCapability.Schema.JSON.Basic`): 軽量または基本的なJSON処理機能を提供します。
        - **Standard** (`LLMCapability.Schema.JSON.Standard`): 複雑なデータ構造に対する包括的なJSONスキーマサポートを提供します。

## モデル（LLModel）構成の作成 {id="creating-a-model-llmodel-configuration"}

モデルを汎用的かつプロバイダー非依存な方法で定義するには、以下のパラメータを使用して`LLModel`クラスのインスタンスとしてモデル構成を作成します。

| 名前 | データ型 | 必須 | デフォルト | 説明 |
|---|---|---|---|---|
| `provider` | LLMProvider | はい | | GoogleやOpenAIなど、LLMのプロバイダー。モデルを作成またはホストしている企業や組織を識別します。 |
| `id` | String | はい | | LLMインスタンスの一意の識別子。通常は特定のモデルのバージョンまたは名前を表します（例: `gpt-4-turbo`、`claude-3-opus`、`llama-3-2`）。 |
| `capabilities` | List&lt;LLMCapability&gt; | はい | | Temperature調整、ツールの使用、スキーマベースのタスクなど、LLMによってサポートされる機能のリスト。これらの機能は、モデルができることとその構成方法を定義します。 |
| `contextLength` | Long | はい | | LLMのコンテキスト長。これはLLMが処理できるトークンの最大数です。 |
| `maxOutputTokens` | Long | いいえ | `null` | LLMに対してプロバイダーが生成できる最大トークン数。 |

### 例 {id="examples"}

このセクションでは、さまざまな機能を持つ`LLModel`インスタンスを作成する詳細な例を示します。

以下のコードは、コア機能を備えた基本的なLLM構成を表しています。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.prompt.llm.LLMCapability
    import ai.koog.prompt.llm.LLMProvider
    import ai.koog.prompt.llm.LLModel

    -->
    ```kotlin
    val basicModel = LLModel(
        provider = LLMProvider.OpenAI,
        id = "gpt-4-turbo",
        capabilities = listOf(
            LLMCapability.Temperature,
            LLMCapability.Tools,
            LLMCapability.Schema.JSON.Standard
        ),
        contextLength = 128_000
    )
    ```
    <!--- KNIT example-model-capabilities-01.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.prompt.llm.LLMCapability;
    import ai.koog.prompt.llm.LLMProvider;
    import ai.koog.prompt.llm.LLModel;
    import java.util.List;

    class ExampleModelCapabilities01 {
    -->
    ```java
    LLModel basicModel = new LLModel(
        LLMProvider.OpenAI,
        "gpt-4-turbo",
        List.of(
            LLMCapability.Temperature.INSTANCE,
            LLMCapability.Tools.INSTANCE,
            LLMCapability.Schema.JSON.Standard.INSTANCE
        ),
        128_000L
    );
    ```
    <!--- SUFFIX
    }
    -->
    <!--- KNIT example-model-capabilities-java-01.java -->

以下のモデル構成は、Vision機能を備えたマルチモーダルLLMです。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.prompt.llm.LLMCapability
    import ai.koog.prompt.llm.LLMProvider
    import ai.koog.prompt.llm.LLModel

    -->
    ```kotlin
    val visionModel = LLModel(
        provider = LLMProvider.OpenAI,
        id = "gpt-4-vision",
        capabilities = listOf(
            LLMCapability.Temperature,
            LLMCapability.Vision.Image,
            LLMCapability.MultipleChoices
        ),
        contextLength = 1_047_576,
        maxOutputTokens = 32_768
    )
    ```
    <!--- KNIT example-model-capabilities-02.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.prompt.llm.LLMCapability;
    import ai.koog.prompt.llm.LLMProvider;
    import ai.koog.prompt.llm.LLModel;
    import java.util.List;

    class ExampleModelCapabilities02 {
    -->
    ```java
    LLModel visionModel = new LLModel(
        LLMProvider.OpenAI,
        "gpt-4-vision",
        List.of(
            LLMCapability.Temperature.INSTANCE,
            LLMCapability.Vision.Image.INSTANCE,
            LLMCapability.MultipleChoices.INSTANCE
        ),
        1_047_576L,
        32_768L
    );
    ```
    <!--- SUFFIX
    }
    -->
    <!--- KNIT example-model-capabilities-java-02.java -->

音声処理機能を備えたLLM：

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.prompt.llm.LLMCapability
    import ai.koog.prompt.llm.LLMProvider
    import ai.koog.prompt.llm.LLModel

    -->
    ```kotlin
    val audioModel = LLModel(
        provider = LLMProvider.Anthropic,
        id = "claude-3-opus",
        capabilities = listOf(
            LLMCapability.Audio,
            LLMCapability.Temperature,
            LLMCapability.PromptCaching
        ),
        contextLength = 200_000
    )
    ```
    <!--- KNIT example-model-capabilities-03.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.prompt.llm.LLMCapability;
    import ai.koog.prompt.llm.LLMProvider;
    import ai.koog.prompt.llm.LLModel;
    import java.util.List;

    class ExampleModelCapabilities03 {
    -->
    ```java
    LLModel audioModel = new LLModel(
        LLMProvider.Anthropic,
        "claude-3-opus",
        List.of(
            LLMCapability.Audio.INSTANCE,
            LLMCapability.Temperature.INSTANCE,
            LLMCapability.PromptCaching.INSTANCE
        ),
        200_000L
    );
    ```
    <!--- SUFFIX
    }
    -->
    <!--- KNIT example-model-capabilities-java-03.java -->

`LLModel`インスタンスとしてモデルを作成し、関連するすべてのパラメータを指定するだけでなく、Koogには事前定義されたモデルと、サポートされる機能を含むその構成のコレクションが用意されています。
事前定義されたOllamaモデルを使用するには、次のように指定します。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.prompt.executor.ollama.client.OllamaModels

    -->
    ```kotlin
    val metaModel = OllamaModels.Meta.LLAMA_3_2
    ```
    <!--- KNIT example-model-capabilities-04.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.prompt.executor.ollama.client.OllamaModels;
    import ai.koog.prompt.llm.LLModel;

    class ExampleModelCapabilities04 {
    -->
    ```java
    LLModel metaModel = OllamaModels.Meta.LLAMA_3_2;
    ```
    <!--- SUFFIX
    }
    -->
    <!--- KNIT example-model-capabilities-java-04.java -->

モデルが特定の機能をサポートしているかどうかを確認するには、`contains`メソッドを使用して`capabilities`リスト内にその機能が存在するかどうかをチェックします。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.prompt.llm.LLMCapability
    import ai.koog.prompt.executor.ollama.client.OllamaModels

    val basicModel = OllamaModels.Meta.LLAMA_3_2
    val visionModel = OllamaModels.Meta.LLAMA_3_2

    -->
    ```kotlin
    // Check if models support specific capabilities
    val supportsTools = basicModel.supports(LLMCapability.Tools) // true
    val supportsVideo = visionModel.supports(LLMCapability.Vision.Video) // false

    // Check for schema capabilities
    val jsonCapability = basicModel.capabilities?.filterIsInstance<LLMCapability.Schema.JSON>()?.firstOrNull()
    val hasFullJsonSupport = jsonCapability is LLMCapability.Schema.JSON.Standard // true
    ```
    <!--- KNIT example-model-capabilities-05.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.prompt.llm.LLMCapability;
    import ai.koog.prompt.llm.LLModel;
    import ai.koog.prompt.executor.ollama.client.OllamaModels;
    import java.util.Objects;

    class ExampleModelCapabilities05 {

    LLModel basicModel = OllamaModels.Meta.LLAMA_3_2;
    LLModel visionModel = OllamaModels.Meta.LLAMA_3_2;
    -->
    ```java
    // Check if models support specific capabilities
    boolean supportsTools = basicModel.supports(LLMCapability.Tools.INSTANCE); // true
    boolean supportsVideo = visionModel.supports(LLMCapability.Vision.Video.INSTANCE); // false

    // Check for schema capabilities
    LLMCapability jsonCapability = basicModel.getCapabilities().stream()
        .filter(c -> c instanceof LLMCapability.Schema.JSON)
        .map(c -> (LLMCapability.Schema.JSON) c)
        .findFirst()
        .orElse(null);
    boolean hasFullJsonSupport = jsonCapability instanceof LLMCapability.Schema.JSON.Standard; // true
    ```
    <!--- SUFFIX
    }
    -->
    <!--- KNIT example-model-capabilities-java-05.java -->

### モデル別のLLM機能 {id="llm-capabilities-by-model"}

このリファレンスでは、さまざまなプロバイダーの各モデルでサポートされているLLM機能を示します。

以下の表において：

- `✓` はモデルがその機能をサポートしていることを示します
- `-` はモデルがその機能をサポートしていないことを示します
- JSON Schemaの場合、`Full` または `Simple` はモデルがサポートしているJSON Schema機能のバリアントを示します

??? "Google models"
    #### Google models {id="google-models"}

    | Model                  | Temperature | JSON Schema | Completion | Multiple Choices | Tools | Tool Choice | Vision (Image) | Vision (Video) | Audio |
    |------------------------|-------------|-------------|------------|------------------|-------|-------------|----------------|----------------|-------|
    | Gemini2_5Pro           | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | ✓              | ✓     |
    | Gemini2_5Flash         | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | ✓              | ✓     |
    | Gemini2_5FlashLite     | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | ✓              | ✓     |
    | Gemini2_0Flash         | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | ✓              | ✓     |
    | Gemini2_0Flash001      | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | ✓              | ✓     |
    | Gemini2_0FlashLite     | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | ✓              | ✓     |
    | Gemini2_0FlashLite001  | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | ✓              | ✓     |

??? "OpenAI models"
    #### OpenAI models {id="openai-models"}

    | Model                    | Temperature | JSON Schema | Completion | Multiple Choices | Tools | Tool Choice | Vision (Image) | Vision (Video) | Audio | Speculation | Moderation |
    |--------------------------|-------------|-------------|------------|------------------|-------|-------------|----------------|----------------|-------|-------------|------------|
    | Reasoning.O4Mini         | -           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | -              | -     | ✓           | -          |
    | Reasoning.O3Mini         | -           | Full        | ✓          | ✓                | ✓     | ✓           | -              | -              | -     | ✓           | -          |
    | Reasoning.O3             | -           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | -              | -     | ✓           | -          |
    | Reasoning.O1             | -           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | -              | -     | ✓           | -          |
    | Chat.GPT4o               | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | -              | -     | ✓           | -          |
    | Chat.GPT4_1              | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | -              | -     | ✓           | -          |
    | Chat.GPT5                | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | -              | -     | ✓           | -          |
    | Chat.GPT5Mini            | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | -              | -     | ✓           | -          |
    | Chat.GPT5Nano            | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | -              | -     | ✓           | -          |
    | Audio.GptAudio           | ✓           | -           | ✓          | -                | ✓     | ✓           | -              | -              | ✓     | -           | -          |
    | Audio.GPT4oMiniAudio     | ✓           | -           | ✓          | -                | ✓     | ✓           | -              | -              | ✓     | -           | -          |
    | Audio.GPT4oAudio         | ✓           | -           | ✓          | -                | ✓     | ✓           | -              | -              | ✓     | -           | -          |
    | CostOptimized.GPT4_1Nano | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | -              | -     | ✓           | -          |
    | CostOptimized.GPT4_1Mini | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | -              | -     | ✓           | -          |
    | CostOptimized.GPT4oMini  | ✓           | Full        | ✓          | ✓                | ✓     | ✓           | ✓              | -              | -     | ✓           | -          |
    | Moderation.Omni          | -           | -           | -          | -                | -     | -           | ✓              | -              | -     | -           | ✓          |

??? "Anthropic models"
    #### Anthropic models {id="anthropic-models"}

    | Model      | Temperature | JSON Schema | Completion | Tools | Tool Choice | Vision (Image) |
    |------------|-------------|-------------|------------|-------|-------------|----------------|
    | Fable_5    | ✓           | Full        | ✓          | ✓     | ✓           | ✓              |
    | Opus_4_6   | ✓           | Full        | ✓          | ✓     | ✓           | ✓              |
    | Opus_4_5   | ✓           | Full        | ✓          | ✓     | ✓           | ✓              |
    | Opus_4_1   | ✓           | -           | ✓          | ✓     | ✓           | ✓              |
    | Opus_4     | ✓           | -           | ✓          | ✓     | ✓           | ✓              |
    | Sonnet_4_6 | ✓           | Full        | ✓          | ✓     | ✓           | ✓              |
    | Sonnet_4_5 | ✓           | Full        | ✓          | ✓     | ✓           | ✓              |
    | Sonnet_4   | ✓           | -           | ✓          | ✓     | ✓           | ✓              |
    | Haiku_4_5  | ✓           | Full        | ✓          | ✓     | ✓           | ✓              |
    | Haiku_3    | ✓           | -           | ✓          | ✓     | ✓           | ✓              |

??? "Ollama models"
    #### Ollama models {id="ollama-models"}

    ##### Meta models {id="meta-models"}

    | Model         | Temperature | JSON Schema | Tools | Moderation |
    |---------------|-------------|-------------|-------|------------|
    | LLAMA_3_2_3B  | ✓           | Simple      | ✓     | -          |
    | LLAMA_3_2     | ✓           | Simple      | ✓     | -          |
    | LLAMA_4       | ✓           | Simple      | ✓     | -          |
    | LLAMA_GUARD_3 | -           | -           | -     | ✓          |

    ##### Alibaba models {id="alibaba-models"}

    | Model              | Temperature | JSON Schema | Tools |
    |--------------------|-------------|-------------|-------|
    | QWEN_2_5_05B       | ✓           | Simple      | ✓     |
    | QWEN_3_06B         | ✓           | Simple      | ✓     |
    | QWQ                | ✓           | Simple      | ✓     |
    | QWEN_CODER_2_5_32B | ✓           | Simple      | ✓     |

    ##### Groq models {id="groq-models"}

    | Model                     | Temperature | JSON Schema | Tools |
    |---------------------------|-------------|-------------|-------|
    | LLAMA_3_GROK_TOOL_USE_8B  | ✓           | Full        | ✓     |
    | LLAMA_3_GROK_TOOL_USE_70B | ✓           | Full        | ✓     |

    ##### Granite models {id="granite-models"}

    | Model              | Temperature | JSON Schema | Tools | Vision (Image) |
    |--------------------|-------------|-------------|-------|----------------|
    | GRANITE_3_2_VISION | ✓           | Simple      | ✓     | ✓              |

??? "DeepSeek models"
    #### DeepSeek models {id="deepseek-models"}

    | Model            | Temperature | JSON Schema | Completion | Speculation | Tools | Tool Choice | Vision (Image) |
    |------------------|-------------|-------------|------------|-------------|-------|-------------|----------------|
    | DeepSeekChat     | ✓           | Full        | ✓          | -           | ✓     | ✓           | -              |
    | DeepSeekReasoner | ✓           | Full        | ✓          | -           | ✓     | ✓           | -              |

??? "OpenRouter models"
    #### OpenRouter models {id="openrouter-models"}

    | Model               | Temperature | JSON Schema | Completion | Speculation | Tools | Tool Choice | Vision (Image) |
    |---------------------|-------------|-------------|------------|-------------|-------|-------------|----------------|
    | Phi4Reasoning       | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | Claude3Opus         | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | Claude3Sonnet       | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | Claude3Haiku        | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | Claude3_5Sonnet     | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | Claude3_7Sonnet     | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | Claude4Sonnet       | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | Claude4_1Opus       | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | GPT4oMini           | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | GPT5                | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | GPT5Mini            | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | GPT5Nano            | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | GPT_OSS_120b        | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | GPT4                | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | GPT4o               | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | GPT4Turbo           | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | GPT35Turbo          | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | Llama3              | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | Llama3Instruct      | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | Mistral7B           | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | Mixtral8x7B         | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | Claude3VisionSonnet | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | Claude3VisionOpus   | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | Claude3VisionHaiku  | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | DeepSeekV30324      | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | -              |
    | Gemini2_5FlashLite  | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | Gemini2_5Flash      | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |
    | Gemini2_5Pro        | ✓           | Full        | ✓          | ✓           | ✓     | ✓           | ✓              |

??? "Bedrock models"
    #### Bedrock models {id="bedrock-models"}

    BedrockモデルはAWS Bedrockを通じてアクセスされ、InvokeModelまたはConverse APIのいずれかを使用します。
    **(C)** が付いているモデルはConverse専用であり、`BedrockAPIMethod.Converse`が必要です。

    ##### Anthropic Claude (via Bedrock) {id="anthropic-claude-via-bedrock"}

    | Model                       | Temperature | JSON Schema | Completion | Tools | Tool Choice | Vision (Image) | Document |
    |-----------------------------|-------------|-------------|------------|-------|-------------|----------------|----------|
    | AnthropicClaudeFable5       | ✓           | Full        | ✓          | ✓     | ✓           | ✓              | ✓        |
    | AnthropicClaude47Opus       | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |
    | AnthropicClaude46Opus       | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |
    | AnthropicClaude45Opus       | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |
    | AnthropicClaude41Opus       | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |
    | AnthropicClaude4Opus        | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |
    | AnthropicClaude4_6Sonnet    | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |
    | AnthropicClaude4_5Sonnet    | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |
    | AnthropicClaude4Sonnet      | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |
    | AnthropicClaude4_5Haiku     | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |
    | AnthropicClaude3Haiku       | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |

    ##### Amazon Nova {id="amazon-nova"}

    | Model            | Temperature | JSON Schema | Completion | Tools | Tool Choice | Vision (Image) | Document |
    |------------------|-------------|-------------|------------|-------|-------------|----------------|----------|
    | AmazonNovaMicro  | ✓           | -           | ✓          | ✓     | -           | -              | -        |
    | AmazonNovaLite   | ✓           | -           | ✓          | ✓     | -           | -              | -        |
    | AmazonNovaPro    | ✓           | -           | ✓          | ✓     | -           | -              | -        |
    | AmazonNovaPremier| ✓           | -           | ✓          | ✓     | -           | -              | -        |

    ##### Meta Llama (via Bedrock) {id="meta-llama-via-bedrock"}

    | Model                    | Temperature | JSON Schema | Completion | Tools | Tool Choice | Vision (Image) | Document |
    |--------------------------|-------------|-------------|------------|-------|-------------|----------------|----------|
    | MetaLlama3_3_70BInstruct | ✓           | -           | ✓          | ✓     | ✓           | -              | -        |
    | MetaLlama3_2_90BInstruct | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |
    | MetaLlama3_2_11BInstruct | ✓           | -           | ✓          | ✓     | ✓           | ✓              | ✓        |
    | MetaLlama3_2_3BInstruct  | ✓           | -           | ✓          | -     | -           | -              | -        |
    | MetaLlama3_2_1BInstruct  | ✓           | -           | ✓          | -     | -           | -              | -        |
    | MetaLlama3_1_405BInstruct| ✓           | -           | ✓          | -     | -           | -              | -        |
    | MetaLlama3_1_70BInstruct | ✓           | -           | ✓          | -     | -           | -              | -        |
    | MetaLlama3_1_8BInstruct  | ✓           | -           | ✓          | -     | -           | -              | -        |
    | MetaLlama3_0_70BInstruct | ✓           | -           | ✓          | -     | -           | -              | -        |
    | MetaLlama3_0_8BInstruct  | ✓           | -           | ✓          | -     | -           | -              | -        |

    ##### Moonshot Kimi (Converse-only) {id="moonshot-kimi-converse-only"}

    | Model                          | Temperature | JSON Schema | Completion | Tools | Tool Choice | Vision (Image) | Document |
    |--------------------------------|-------------|-------------|------------|-------|-------------|----------------|----------|
    | MoonshotKimiK2_5 **(C)**       | ✓           | -           | ✓          | ✓     | ✓           | ✓              | -        |
    | MoonshotKimiK2Thinking **(C)** | ✓           | -           | ✓          | ✓     | ✓           | -              | -        |

    ##### MiniMax (Converse-only) {id="minimax-converse-only"}

    | Model               | Temperature | JSON Schema | Completion | Tools | Tool Choice | Vision (Image) | Document |
    |---------------------|-------------|-------------|------------|-------|-------------|----------------|----------|
    | MiniMaxM2_5 **(C)** | ✓           | -           | ✓          | ✓     | ✓           | -              | -        |

    ##### OpenAI GPT-OSS (Converse-only) {id="openai-gpt-oss-converse-only"}

    | Model                    | Temperature | JSON Schema | Completion | Tools | Tool Choice | Vision (Image) | Document |
    |--------------------------|-------------|-------------|------------|-------|-------------|----------------|----------|
    | OpenAIGptOss120B **(C)** | ✓           | Full        | ✓          | ✓     | ✓           | -              | -        |
    | OpenAIGptOss20B **(C)**  | ✓           | Full        | ✓          | ✓     | ✓           | -              | -        |

    ##### Google Gemma 3 (Converse-only) {id="google-gemma-3-converse-only"}

    | Model                      | Temperature | JSON Schema | Completion | Tools | Tool Choice | Vision (Image) | Document |
    |----------------------------|-------------|-------------|------------|-------|-------------|----------------|----------|
    | GoogleGemma3_27BIt **(C)** | ✓           | Full        | ✓          | ✓     | ✓           | ✓              | ✓        |
    | GoogleGemma3_12BIt **(C)** | ✓           | Full        | ✓          | ✓     | ✓           | ✓              | ✓        |
    | GoogleGemma3_4BIt **(C)**  | ✓           | -           | ✓          | ✓     | ✓           | ✓              | -        |

    ##### Embedding Models {id="embedding-models"}

    | Model                      | Embed |
    |----------------------------|-------|
    | CohereEmbedV4              | ✓     |
    | CohereEmbedEnglishV3       | ✓     |
    | CohereEmbedMultilingualV3  | ✓     |
    | AmazonTitanEmbedTextV2     | ✓     |
    | AmazonTitanEmbedText       | ✓     |