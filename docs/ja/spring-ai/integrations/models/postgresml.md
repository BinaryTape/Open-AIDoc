# PostgresML Embeddings

Spring AI は PostgresML のテキスト埋め込み（text embeddings）モデルをサポートしています。

埋め込み（Embeddings）はテキストの数値表現です。
単語や文を、数値の配列であるベクトルとして表現するために使用されます。
埋め込みを使用すると、距離尺度（distance measure）を用いて数値ベクトルの類似度を比較することで類似したテキストを見つけたり、ほとんどのアルゴリズムがテキストを直接扱えないため他の機械学習モデルの入力特徴量として使用したりできます。

PostgresML 内でテキストから埋め込みを生成するために、多くの事前学習済み LLM を使用できます。
Hugging Face 上で利用可能なすべての[モデル](https://huggingface.co/models?library=sentence-transformers)を参照して、最適なソリューションを見つけることができます。

## リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
これらのリポジトリをビルドシステムに追加するには、[アーティファクトリポジトリ](../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするために、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるように BOM（bill of materials）を提供しています。
Spring AI BOM をビルドシステムに追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。

## 自動設定 {#_auto_configuration}

Spring AI は PostgresML 埋め込みモデル向けの Spring Boot 自動設定（auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-postgresml-embedding</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-postgresml-embedding'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

`spring.ai.postgresml.embedding.*` プロパティを使用して、`PostgresMlEmbeddingModel` を設定します。

### 埋め込みプロパティ {#_embedding_properties}

::: info
埋め込みの自動設定の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルプロパティを介して設定するようになりました。

有効にする場合: `spring.ai.model.embedding=postgresml`（デフォルトで有効）

無効にする場合: `spring.ai.model.embedding=none`（または `postgresml` に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.postgresml.embedding` は、PostgresML 埋め込み用の `EmbeddingModel` 実装を設定するプロパティプレフィックスです。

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

spring.ai.model.embedding

</td>
<td>

PostgresML 埋め込みモデルを有効にします。

</td>
<td>

postgresml

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.create-extension

</td>
<td>

エクステンションを有効にするために SQL 'CREATE EXTENSION IF NOT EXISTS pgml' を実行します。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.transformer

</td>
<td>

埋め込みに使用する Hugging Face トランスフォーマーモデル。

</td>
<td>

distilbert-base-uncased

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.kwargs

</td>
<td>

トランスフォーマー固有の追加オプション。

</td>
<td>

空のマップ

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.vector-type

</td>
<td>

埋め込みに使用する PostgresML ベクトル型。`PG_ARRAY` と `PG_VECTOR` の2つのオプションがサポートされています。

</td>
<td>

PG_ARRAY

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.metadata-mode

</td>
<td>

ドキュメントメタデータの集約モード。

</td>
<td>

EMBED

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.postgresml.embedding` で始まるすべてのプロパティは、`EmbeddingRequest` の呼び出しにリクエスト固有の[ランタイムオプション](#embedding-options)を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#embedding-options}

使用するモデルなどのオプションで `PostgresMlEmbeddingModel` を設定するには、[PostgresMlEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-postgresml/src/main/java/org/springframework/ai/postgresml/PostgresMlEmbeddingOptions.java) を使用します。

起動時に、すべての埋め込みリクエストで使用されるデフォルトのオプションを設定するために、`PostgresMlEmbeddingModel` コンストラクターに `PostgresMlEmbeddingOptions` を渡すことができます。

実行時には、`EmbeddingRequest` 内で `PostgresMlEmbeddingOptions` を使用して、デフォルトのオプションをオーバーライドできます。

例えば、特定のリクエストに対してデフォルトのモデル名をオーバーライドするには、次のようにします。

```java

EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
            PostgresMlEmbeddingOptions.builder()
                .transformer("intfloat/e5-small")
                .vectorType(VectorType.PG_ARRAY)
                .kwargs(Map.of("device", "gpu"))
                .build()));
```

## サンプルコントローラー {#_sample_controller}

これにより、クラスにインジェクトできる `EmbeddingModel` 実装が作成されます。
以下は、`EmbeddingModel` 実装を使用するシンプルな `@Controller` クラスの例です。

```application.properties
spring.ai.postgresml.embedding.transformer=distilbert-base-uncased
spring.ai.postgresml.embedding.vector-type=PG_ARRAY
spring.ai.postgresml.embedding.metadata-mode=EMBED
spring.ai.postgresml.embedding.kwargs.device=cpu
```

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

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、手動で `PostgresMlEmbeddingModel` を作成することもできます。
これを行うには、プロジェクトの Maven `pom.xml` ファイルに `spring-ai-postgresml` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-postgresml</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-postgresml'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

次に、`PostgresMlEmbeddingModel` インスタンスを作成し、それを使用して2つの入力テキスト間の類似度を計算します。

```java
var jdbcTemplate = new JdbcTemplate(dataSource); // PostgresML データソース

PostgresMlEmbeddingModel embeddingModel = new PostgresMlEmbeddingModel(this.jdbcTemplate,
        PostgresMlEmbeddingOptions.builder()
            .transformer("distilbert-base-uncased") // Hugging Face トランスフォーマーモデル名。
            .vectorType(VectorType.PG_VECTOR) // PostgreSQL のベクトル型。
            .kwargs(Map.of("device", "cpu")) // オプション引数。
            .metadataMode(MetadataMode.EMBED) // ドキュメントメタデータモード。
            .build());

embeddingModel.afterPropertiesSet(); // JdbcTemplate とデータベースを初期化。

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

::: info
手動で作成する場合、プロパティを設定した後、クライアントを使用する前に `afterPropertiesSet()` を呼び出す必要があります。
`PostgresMlEmbeddingModel` を `@Bean` として作成する方が便利であり、推奨されます。
その場合、手動で `afterPropertiesSet()` を呼び出す必要はありません。
:::

```java
@Bean
public EmbeddingModel embeddingModel(JdbcTemplate jdbcTemplate) {
    return new PostgresMlEmbeddingModel(jdbcTemplate,
        PostgresMlEmbeddingOptions.builder()
             ....
            .build());
}
```