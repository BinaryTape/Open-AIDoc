# Ollama Embeddings

[Ollama](https://ollama.ai/) を使用すると、さまざまな [AIモデル](https://ollama.com/search?c=embedding) をローカルで実行し、それらから埋め込み (Embeddings) を生成できます。
埋め込みとは、浮動小数点数のベクトル (リスト) です。
2つのベクトル間の距離によって、それらの関連性が測定されます。
距離が近いほど関連性が高く、距離が遠いほど関連性が低いことを示します。

`OllamaEmbeddingModel` の実装は、Ollama の [Embeddings API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-embeddings) エンドポイントを利用します。

## 前提条件 {#_prerequisites}

まず、Ollama インスタンスへのアクセスが必要です。以下を含むいくつかの選択肢があります。

- ローカルマシンに [Ollama をダウンロードしてインストール](https://ollama.com/download) する。
- [Testcontainers 経由で Ollama を実行](../testcontainers.md) するよう構成する。

アプリケーションで使用したいモデルは、[Ollama モデルライブラリ](https://ollama.com/search?c=embedding) からプルできます。

```shellscript
ollama pull <model-name>
```

また、何千もの無料の [GGUF Hugging Face モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) をプルすることもできます。

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

あるいは、必要なモデルを自動的にダウンロードするオプションを有効にすることもできます: [モデルの自動プル](#auto-pulling-models)。

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) を参照してください。
:::

Spring AI は、Ollama Embedding Model 用の Spring Boot 自動構成を提供します。
これを有効にするには、Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに次の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理 (Dependency Management)](../../getting-started.md#dependency-management) セクションを参照してください。
Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリに公開されています。
これらのリポジトリをビルドシステムに追加するには、リポジトリセクションを参照してください。
:::

### 基本プロパティ {#_base_properties}

プレフィックス `spring.ai.ollama` は、Ollama への接続を構成するためのプロパティプレフィックスです。

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.ollama.base-url

</td>
<td>

Ollama API サーバーが実行されているベース URL。

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

以下は、Ollama 統合の初期化および [モデルの自動プル](#auto-pulling-models) に関するプロパティです。

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.pull-model-strategy

</td>
<td>

起動時にモデルをプルするかどうか、およびその方法。

</td>
<td>

`never`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.timeout

</td>
<td>

モデルのプルを待機する時間。

</td>
<td>

`5m`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.max-retries

</td>
<td>

モデルプル操作の最大リトライ回数。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.embedding.include

</td>
<td>

初期化タスクにこのタイプのモデルを含めるかどうか。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.embedding.additional-models

</td>
<td>

デフォルトプロパティ経由で構成されたモデル以外に初期化する追加のモデル。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### Embedding プロパティ {#_embedding_properties}

::: info
埋め込みの自動構成の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルプロパティ経由で構成するようになりました。

有効にする場合: spring.ai.model.embedding=ollama (デフォルトで有効)

無効にする場合: spring.ai.model.embedding=none (または ollama に一致しない任意の値)

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.ollama.embedding` は、Ollama 埋め込みモデルを構成するプロパティプレフィックスです。
これには、Ollama モデルのプロパティだけでなく、`model`、`keep-alive`、`truncate` などの Ollama リクエスト（詳細）パラメータが含まれます。

以下は、Ollama 埋め込みモデルの詳細リクエストパラメータです。

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.enabled (削除され、無効になりました)

</td>
<td>

Ollama 埋め込みモデルの自動構成を有効にします。

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

Ollama 埋め込みモデルの自動構成を有効にします。

</td>
<td>

ollama

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.model

</td>
<td>

使用する [サポート対象モデル](https://github.com/ollama/ollama?tab=readme-ov-file#model-library) の名前。
専用の [Embedding Model](https://ollama.com/search?c=embedding) タイプを使用できます。

</td>
<td>

mxbai-embed-large

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.keep_alive

</td>
<td>

リクエスト完了後、モデルがメモリにロードされたまま維持される時間を制御します。

</td>
<td>

5m

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.truncate

</td>
<td>

コンテキスト長に収まるように各入力の末尾を切り詰めます。false の場合にコンテキスト長を超えるとエラーを返します。

</td>
<td>

true

</td>
</tr>
</tbody>
</table>

残りの `options` プロパティは、[Ollama Valid Parameters and Values](https://github.com/ollama/ollama/blob/main/docs/modelfile.md#valid-parameters-and-values) および [Ollama Types](https://github.com/ollama/ollama/blob/main/api/types.go) に基づいています。デフォルト値は [Ollama type defaults](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364) に基づいています。

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.numa

</td>
<td>

NUMA を使用するかどうか。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-ctx

</td>
<td>

次のトークンを生成するために使用されるコンテキストウィンドウのサイズを設定します。

</td>
<td>

2048

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-batch

</td>
<td>

プロンプト処理の最大バッチサイズ。

</td>
<td>

512

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-gpu

</td>
<td>

GPU に送信するレイヤーの数。macOS では Metal サポートを有効にするためにデフォルトで 1、無効にするには 0 です。ここでの -1 は、NumGPU を動的に設定する必要があることを示します。

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.main-gpu

</td>
<td>

複数の GPU を使用する場合に、すべての GPU に計算を分割するオーバーヘッドが見合わない小さなテンソルに対してどの GPU を使用するかを制御します。対象の GPU は、一時的な結果のためのスクラッチバッファを格納するためにわずかに多くの VRAM を使用します。

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.low-vram

</td>
<td>

-

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.f16-kv

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.logits-all

</td>
<td>

最後のトークンだけでなく、すべてのトークンのロジットを返します。補完で logprobs を返すようにするには、これを true に設定する必要があります。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.vocab-only

</td>
<td>

重みはロードせず、語彙のみをロードします。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.use-mmap

</td>
<td>

デフォルトでは、モデルはメモリにマップされるため、システムは必要に応じてモデルの必要な部分のみをロードできます。ただし、モデルが RAM の合計容量よりも大きい場合や、システムの空きメモリが少ない場合は、mmap を使用するとページアウトのリスクが高まり、パフォーマンスに悪影響を与える可能性があります。mmap を無効にするとロード時間が遅くなりますが、mlock を使用していない場合はページアウトを減らすことができます。なお、モデルが RAM の合計容量よりも大きい場合、mmap をオフにするとモデルがまったくロードできなくなることに注意してください。

</td>
<td>

null

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.use-mlock

</td>
<td>

モデルをメモリにロックし、メモリマップ時にスワップアウトされるのを防ぎます。これによりパフォーマンスは向上しますが、実行により多くの RAM が必要になり、モデルが RAM にロードされる際にロード時間が遅くなる可能性があるため、メモリマッピングの利点が一部失われます。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-thread

</td>
<td>

計算中に使用するスレッド数を設定します。デフォルトでは、最適なパフォーマンスを得るために Ollama がこれを自動検出します。この値には、システムが持つ物理 CPU コア数（論理コア数ではなく）を設定することをお勧めします。0 = ランタイムに決定させる。

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-keep

</td>
<td>

-

</td>
<td>

4

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.seed

</td>
<td>

生成に使用する乱数シードを設定します。これを特定の数値に設定すると、モデルは同じプロンプトに対して同じテキストを生成します。

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-predict

</td>
<td>

テキスト生成時に予測するトークンの最大数。(-1 = 無制限の生成, -2 = コンテキストを満たす)

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.top-k

</td>
<td>

無意味な内容が生成される確率を低減します。高い値 (例: 100) はより多様な回答をもたらし、低い値 (例: 10) はより保守的な回答になります。

</td>
<td>

40

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.top-p

</td>
<td>

top-k と連携して動作します。高い値 (例: 0.95) はより多様なテキストにつながり、低い値 (例: 0.5) はより焦点を絞った保守的なテキストを生成します。

</td>
<td>

0.9

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.min-p

</td>
<td>

top_p の代替であり、品質と多様性のバランスを確保することを目的とします。パラメータ p は、最も可能性の高いトークンの確率に対する、考慮されるトークンの最小確率を表します。たとえば、p=0.05 で最も可能性の高いトークンの確率が 0.9 の場合、0.045 未満の値を持つロジットは除外されます。

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.tfs-z

</td>
<td>

Tail-free sampling (TFS) は、出力から確率の低いトークンの影響を減らすために使用されます。高い値 (例: 2.0) は影響をより減らし、1.0 の値はこの設定を無効にします。

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.typical-p

</td>
<td>

-

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.repeat-last-n

</td>
<td>

繰り返しを防ぐためにモデルがどの程度遡って確認するかを設定します。(デフォルト: 64, 0 = 無効, -1 = num_ctx)

</td>
<td>

64

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.temperature

</td>
<td>

モデルの温度 (temperature)。温度を上げると、モデルの回答がより創造的になります。

</td>
<td>

0.8

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.repeat-penalty

</td>
<td>

繰り返しをどの程度強くペナルティ化するかを設定します。高い値 (例: 1.5) は繰り返しをより強くペナルティ化し、低い値 (例: 0.9) はより寛容になります。

</td>
<td>

1.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.presence-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.frequency-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.mirostat

</td>
<td>

パープレキシティを制御するための Mirostat サンプリングを有効にします。(デフォルト: 0, 0 = 無効, 1 = Mirostat, 2 = Mirostat 2.0)

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.mirostat-tau

</td>
<td>

出力の一貫性と多様性のバランスを制御します。値が小さいほど、より焦点が絞られた一貫性のあるテキストになります。

</td>
<td>

5.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.mirostat-eta

</td>
<td>

生成されたテキストからのフィードバックに対してアルゴリズムがどれだけ迅速に応答するかに影響します。学習率が低いと調整が遅くなり、学習率が高いとアルゴリズムの応答性が高くなります。

</td>
<td>

0.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.penalize-newline

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.stop

</td>
<td>

使用するストップシーケンスを設定します。このパターンが検出されると、LLM はテキストの生成を停止して処理を戻します。modelfile で複数の個別の stop パラメータを指定することで、複数のストップパターンを設定できます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.functions

</td>
<td>

単一のプロンプトリクエストで Function Calling 用に有効にする関数のリスト (名前で識別)。それらの名前を持つ関数が toolCallbacks レジストリに存在する必要があります。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.ollama.embedding` で始まるすべてのプロパティは、`EmbeddingRequest` の呼び出しにリクエスト固有の [ランタイムオプション](#embedding-options) を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#embedding-options}

[OllamaEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaEmbeddingOptions.java) は、使用するモデルや低レベルの GPU・CPU チューニングなどの Ollama 構成を提供します。

::: warning
`OllamaOptions` クラスは非推奨になりました。代わりに、チャットモデルには `OllamaChatOptions` を、埋め込みモデルには `OllamaEmbeddingOptions` を使用してください。新しいクラスは、タイプセーフでモデル固有の構成オプションを提供します。
:::

デフォルトのオプションは、`spring.ai.ollama.embedding` プロパティを使用して構成することもできます。

起動時には、`OllamaEmbeddingModel(OllamaApi ollamaApi, OllamaEmbeddingOptions options)` を使用して、すべての埋め込みリクエストで使用されるデフォルトのオプションを構成します。
実行時には、`EmbeddingRequest` の一部として `OllamaEmbeddingOptions` インスタンスを使用して、デフォルトのオプションをオーバーライドできます。

例えば、特定のリクエストでデフォルトのモデル名をオーバーライドするには、次のようにします。

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name"))
            .truncates(false)
            .build());
```

## モデルの自動プル {#auto-pulling-models}

Spring AI Ollama は、Ollama インスタンスでモデルが利用できない場合に、モデルを自動的にプルできます。
この機能は、開発やテスト、新しい環境へのアプリケーションのデプロイに特に役立ちます。

::: tip
何千もの無料の [GGUF Hugging Face モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) も名前を指定してプルできます。
:::

モデルをプルするための戦略には、以下の3つがあります。

- `always` (`PullModelStrategy.ALWAYS` で定義): すでに利用可能な場合でも、常にモデルをプルします。モデルの最新バージョンを使用していることを確認するのに役立ちます。
- `when_missing` (`PullModelStrategy.WHEN_MISSING` で定義): モデルがまだ利用可能でない場合にのみプルします。これにより、モデルの古いバージョンが使用される可能性があります。
- `never` (`PullModelStrategy.NEVER` で定義): モデルを自動的にプルしません。

::: danger
モデルのダウンロードに伴う潜在的な遅延があるため、本番環境での自動プルは推奨されません。代わりに、必要なモデルを事前に評価してダウンロードしておくことを検討してください。
:::

構成プロパティおよびデフォルトオプションで定義されたすべてのモデルは、起動時に自動的にプルできます。
プル戦略、タイムアウト、および最大リトライ回数は、構成プロパティを使用して設定できます。

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        timeout: 60s
        max-retries: 1
```

::: danger
指定されたすべてのモデルが Ollama で利用可能になるまで、アプリケーションの初期化は完了しません。モデルのサイズやインターネット接続速度によっては、アプリケーションの起動時間が大幅に遅くなる可能性があります。
:::

起動時に追加のモデルを初期化することもできます。これは、実行時に動的に使用されるモデルに役立ちます。

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          additional-models:
            - mxbai-embed-large
            - nomic-embed-text
```

特定のタイプのモデルにのみプル戦略を適用したい場合は、初期化タスクから埋め込みモデルを除外できます。

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          include: false
```

この構成により、埋め込みモデルを除くすべてのモデルにプル戦略が適用されます。

## HuggingFace モデル {#_huggingface_models}

Ollama は、すべての [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 埋め込みモデルにそのままアクセスできます。
これらのモデルは、`ollama pull hf.co/<username>/<model-repository>` のように名前を指定してプルするか、自動プル戦略を構成することができます: [モデルの自動プル](#auto-pulling-models)。

```
spring.ai.ollama.embedding.model=hf.co/mixedbread-ai/mxbai-embed-large-v1
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.embedding.model`: 使用する [Hugging Face GGUF モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) を指定します。
- `spring.ai.ollama.init.pull-model-strategy=always`: (オプション) 起動時のモデル自動プルを有効にします。
  本番環境では、遅延を避けるためにモデルを事前にダウンロードしておく必要があります: `ollama pull hf.co/mixedbread-ai/mxbai-embed-large-v1`。

## コントローラーのサンプル {#_sample_controller}

これにより、クラスにインジェクトできる `EmbeddingModel` 実装が作成されます。
以下は、`EmbeddingModel` 実装を使用するシンプルな `@Controller` クラスの例です。

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手動構成 {#_manual_configuration}

Spring Boot を使用していない場合は、`OllamaEmbeddingModel` を手動で構成できます。
そのためには、プロジェクトの Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに `spring-ai-ollama` の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-ollama'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理 (Dependency Management)](../../getting-started.md#dependency-management) セクションを参照してください。
:::

::: info
`spring-ai-ollama` 依存関係により、`OllamaChatModel` にもアクセスできるようになります。
`OllamaChatModel` の詳細については、[Ollama Chat Client](../chat/ollama-chat.html) セクションを参照してください。
:::

次に、`OllamaEmbeddingModel` インスタンスを作成し、専用の `chroma/all-minilm-l6-v2-f32` 埋め込みモデルを使用して、2つの入力テキストの埋め込みを計算します。

```java
var ollamaApi = OllamaApi.builder().build();

var embeddingModel = new OllamaEmbeddingModel(this.ollamaApi,
        OllamaEmbeddingOptions.builder()
			.model(OllamaModel.MISTRAL.id())
            .build());

EmbeddingResponse embeddingResponse = this.embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("chroma/all-minilm-l6-v2-f32"))
            .truncate(false)
            .build());
```

`OllamaEmbeddingOptions` は、すべての埋め込みリクエストに対する構成情報を提供します。