# Ollama Embeddings

[Ollama](https://ollama.ai/) を使用すると、さまざまな [AI モデル](https://ollama.com/search?c=embedding) をローカルで実行し、そこからエンベディング（embeddings）を生成できます。
エンベディングとは、浮動小数点数のベクトル（リスト）です。
2つのベクトル間の距離は、それらの関連性を測定します。
距離が小さいほど関連性が高く、距離が大きいほど関連性が低いことを示します。

`OllamaEmbeddingModel` の実装は、Ollama の [Embeddings API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-embeddings) エンドポイントを利用します。

## 前提条件 {#_prerequisites}

まず、Ollama インスタンスへのアクセスが必要です。
以下を含むいくつかのオプションがあります。

- ローカルマシンに [Ollama をダウンロードしてインストールする](https://ollama.com/download)。
- [Testcontainers 経由で Ollama を構成して実行する](../../../evaluation/testcontainers.md)。

アプリケーションで使用するモデルは、[Ollama モデルライブラリ](https://ollama.com/search?c=embedding) からプルできます。

```shellscript
ollama pull <model-name>
```

また、何千もの無料の [GGUF Hugging Face モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) のいずれかをプルすることもできます。

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

あるいは、必要なモデルを自動的にダウンロードするオプションを有効にすることもできます: [モデルの自動プル](#auto-pulling-models)。

## 自動構成 {#_auto_configuration}

Spring AI は、Ollama Embedding Model 向けの Spring Boot 自動構成（auto-configuration）を提供します。
これを有効にするには、Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに以下の依存関係を追加します。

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、リポジトリセクションを参照してください。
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

デフォルト

</td>
</tr>
<tr>
<td>

spring.ai.ollama.base-url

</td>
<td>

Ollama API サーバーが稼働しているベース URL。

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

デフォルト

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

モデルのプルが完了するまでの待機時間。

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

モデルのプル操作における最大リトライ回数。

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

デフォルトプロパティで構成されたモデル以外に、初期化する追加のモデル。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### エンベディングプロパティ {#_embedding_properties}

::: info
エンベディング自動構成の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルのプロパティを介して構成されるようになりました。

有効にする場合: spring.ai.model.embedding=ollama（デフォルトで有効）

無効にする場合: spring.ai.model.embedding=none（または ollama と一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.ollama.embedding` は、Ollama エンベディングモデルを構成するプロパティプレフィックスです。
これには、Ollama モデルプロパティだけでなく、`model`、`keep-alive`、`truncate` などの Ollama リクエスト（詳細）パラメーターも含まれます。

以下は、Ollama エンベディングモデルの詳細リクエストパラメーターです。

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

デフォルト

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

Ollama エンベディングモデルの自動構成を有効にします。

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

spring.ai.ollama.embedding.keep-alive

</td>
<td>

リクエスト後、モデルがメモリにロードされたまま維持される時間を制御します。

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

コンテキスト長内に収まるように各入力の末尾を切り詰めます。false の場合にコンテキスト長を超えるとエラーを返します。

</td>
<td>

true

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.ollama.embedding` というプレフィックスが付いたすべてのプロパティは、`EmbeddingRequest` の呼び出しにリクエスト固有の [ランタイムオプション](#embedding-options) を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#embedding-options}

[OllamaEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaEmbeddingOptions.java) は、使用するモデルや低レベルの GPU/CPU チューニングなどの Ollama 構成を提供します。

::: warning
`OllamaOptions` クラスは削除されました。
チャットモデルには `OllamaChatOptions` を、エンベディングモデルには `OllamaEmbeddingOptions` を使用してください。
:::

デフォルトのオプションは、`spring.ai.ollama.embedding` プロパティを使用して構成することもできます。

起動時には、`OllamaEmbeddingModel.builder().options(…)` を使用して、すべてのエンベディングリクエストで使用されるデフォルトオプションを構成します。
実行時には、`EmbeddingRequest` の一部として `OllamaEmbeddingOptions` インスタンスを使用することで、デフォルトオプションをオーバーライドできます。

例えば、特定のリクエストに対してデフォルトのモデル名をオーバーライドするには、以下のようにします。

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name")
            .truncate(false)
            .build()));
```

## モデルの自動プル {#auto-pulling-models}

Spring AI Ollama は、Ollama インスタンスでモデルが利用できない場合に、モデルを自動的にプルできます。
この機能は、開発やテストだけでなく、新しい環境にアプリケーションをデプロイする場合にも特に役立ちます。

::: tip
名前を指定することで、何千もの無料の [GGUF Hugging Face モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) をプルすることもできます。
:::

モデルをプルするための戦略（Strategy）には以下の3つがあります。

- `always`（`PullModelStrategy.ALWAYS` で定義）: モデルがすでに利用可能な場合でも、常にプルします。
  モデルの最新バージョンを使用していることを確認するのに役立ちます。
- `when_missing`（`PullModelStrategy.WHEN_MISSING` で定義）: モデルがまだ利用可能でない場合にのみプルします。
  これにより、古いバージョンのモデルが使用される可能性があります。
- `never`（`PullModelStrategy.NEVER` で定義）: モデルを自動的にプルしません。

::: danger
モデルのダウンロード中に遅延が発生する可能性があるため、本番環境での自動プルは推奨されません。
代わりに、必要なモデルを事前に評価し、ダウンロードしておくことを検討してください。
:::

構成プロパティおよびデフォルトオプションを介して定義されたすべてのモデルは、起動時に自動的にプルできます。
構成プロパティを使用して、プルの戦略、タイムアウト、および最大リトライ回数を構成できます。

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
アプリケーションは、指定されたすべてのモデルが Ollama で利用可能になるまで初期化を完了しません。
モデルのサイズやインターネット接続速度によっては、アプリケーションの起動時間が大幅に遅くなる可能性があります。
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

プルの戦略を特定のタイプのモデルにのみ適用したい場合は、初期化タスクからエンベディングモデルを除外できます。

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          include: false
```

この構成により、エンベディングモデルを除くすべてのモデルにプル戦略が適用されます。

## Hugging Face モデル {#_huggingface_models}

Ollama は、すべての [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) エンベディングモデルに標準でアクセスできます。
これらのモデルは、名前（`ollama pull hf.co/<username>/<model-repository>`）でプルするか、自動プル戦略を設定できます: [モデルの自動プル](#auto-pulling-models)。

```
spring.ai.ollama.embedding.model=hf.co/mixedbread-ai/mxbai-embed-large-v1
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.embedding.model`: 使用する [Hugging Face GGUF モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) を指定します。
- `spring.ai.ollama.init.pull-model-strategy=always`: （オプション）起動時のモデル自動プルを有効にします。
  本番環境では、遅延を避けるためにモデルを事前にダウンロードしておく必要があります: `ollama pull hf.co/mixedbread-ai/mxbai-embed-large-v1`。

## サンプルコントローラー {#_sample_controller}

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
これを行うには、プロジェクトの Maven の pom.xml または Gradle の `build.gradle` ビルドファイルに spring-ai-ollama の依存関係を追加します。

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

::: info
`spring-ai-ollama` 依存関係は、`OllamaChatModel` へのアクセスも提供します。
`OllamaChatModel` の詳細については、[Ollama チャットクライアント](./chat.md) セクションを参照してください。
:::

次に、`OllamaEmbeddingModel` インスタンスを作成し、それを使用して専用の `chroma/all-minilm-l6-v2-f32` エンベディングモデルで2つの入力テキストのエンベディングを計算します。

```java
var ollamaApi = OllamaApi.builder().build();

var embeddingModel = OllamaEmbeddingModel.builder()
    .ollamaApi(ollamaApi)
    .options(OllamaEmbeddingOptions.builder()
        .model("chroma/all-minilm-l6-v2-f32")
        .build())
    .build();

EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("chroma/all-minilm-l6-v2-f32")
            .truncate(false)
            .build()));
```

`OllamaEmbeddingOptions` は、すべてのエンベディングリクエストの構成情報を提供します。