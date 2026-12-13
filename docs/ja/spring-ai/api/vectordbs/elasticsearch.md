# Elasticsearch

このセクションでは、ドキュメントの埋め込み（embeddings）を保存し、類似度検索を実行するための Elasticsearch `VectorStore` のセットアップ手順を説明します。

[Elasticsearch](https://www.elastic.co/elasticsearch) は、Apache Lucene ライブラリをベースにしたオープンソースの検索・分析エンジンです。

## 前提条件 {#_prerequisites}

稼働中の Elasticsearch インスタンスが必要です。以下のオプションが利用可能です:

- [Docker](https://hub.docker.com/_/elasticsearch/)
- [セルフマネージド Elasticsearch](https://www.elastic.co/guide/en/elasticsearch/reference/current/install-elasticsearch.html#elasticsearch-install-packages)
- [Elastic Cloud](https://www.elastic.co/cloud/elasticsearch-service/signup?page=docs&amp;placement=docs-body)

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は Elasticsearch Vector Store 向けの Spring Boot 自動構成（Auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` または Gradle `build.gradle` ビルドファイルに以下の依存関係を追加します:

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-elasticsearch</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-elasticsearch'
}
```

:::

:::: info
3.3.0 より前の Spring Boot バージョンの場合、バージョン 8.13.3 より新しい `elasticsearch-java` 依存関係を明示的に追加する必要があります。そうしないと、使用される古いバージョンが実行されるクエリと互換性がなくなります:

::: code-group

```xml [Maven]
<dependency>
    <groupId>co.elastic.clients</groupId>
    <artifactId>elasticsearch-java</artifactId>
    <version>8.13.3</version>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'co.elastic.clients:elasticsearch-java:8.13.3'
}
```

:::
::::

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

::: tip
ビルドファイルに Maven Central リポジトリやスナップショットリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories) セクションを参照してください。
:::

ベクターストアの実装は必要なスキーマを自動で初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定してオプトイン（明示的に有効化）する必要があります。
あるいは、初期化をオプトアウトして Elasticsearch クライアントを使用して手動でインデックスを作成することもできます。これは、インデックスに高度なマッピングや追加の設定が必要な場合に役立ちます。

::: info
これは破壊的変更（breaking change）です！以前のバージョンの Spring AI では、このスキーマ初期化はデフォルトで実行されていました。
:::

デフォルト値および設定オプションについては、ベクターストアの [設定プロパティ](#elasticsearchvector-properties) のリストをご確認ください。
これらのプロパティは、`ElasticsearchVectorStoreOptions` Bean を構成することでも設定できます。

さらに、構成済みの `EmbeddingModel` Bean が必要です。詳細については、[EmbeddingModel](../embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `ElasticsearchVectorStore` をベクターストアとして自動ワイヤリング（Auto-wire）できます。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// ドキュメントを Elasticsearch に追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 設定プロパティ {#elasticsearchvector-properties}

Elasticsearch に接続して `ElasticsearchVectorStore` を使用するには、インスタンスのアクセス詳細を提供する必要があります。
シンプルな構成は、Spring Boot の `application.yml` 経由で提供できます:

```yaml
spring:
  elasticsearch:
    uris: <elasticsearch instance URIs>
    username: <elasticsearch username>
    password: <elasticsearch password>
  ai:
    vectorstore:
      elasticsearch:
        initialize-schema: true
        index-name: custom-index
        dimensions: 1536
        similarity: cosine
```

`spring.elasticsearch.*` で始まる Spring Boot プロパティは、Elasticsearch クライアントの構成に使用されます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.elasticsearch.connection-timeout` | Elasticsearch との通信時に使用される接続タイムアウト。 | `1s` |
| `spring.elasticsearch.password` | Elasticsearch との認証用パスワード。 | - |
| `spring.elasticsearch.username` | Elasticsearch との認証用ユーザー名。 | - |
| `spring.elasticsearch.uris` | 使用する Elasticsearch インスタンスのカンマ区切りリスト。 | `http://localhost:9200` |
| `spring.elasticsearch.path-prefix` | Elasticsearch に送信されるすべてのリクエストのパスに追加されるプレフィックス。 | - |
| `spring.elasticsearch.restclient.sniffer.delay-after-failure` | 失敗後にスケジュールされたスニフ（sniff）実行の遅延時間。 | `1m` |
| `spring.elasticsearch.restclient.sniffer.interval` | 連続する通常のスニフ実行の間隔。 | `5m` |
| `spring.elasticsearch.restclient.ssl.bundle` | SSL バンドル名。 | - |
| `spring.elasticsearch.socket-keep-alive` | クライアントと Elasticsearch 間のソケットキープアライブを有効にするかどうか。 | `false` |
| `spring.elasticsearch.socket-timeout` | Elasticsearch との通信時に使用されるソケットタイムアウト。 | `30s` |

`spring.ai.vectorstore.elasticsearch.*` で始まるプロパティは、`ElasticsearchVectorStore` の構成に使用されます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.elasticsearch.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.elasticsearch.index-name` | ベクトルを保存するインデックスの名前 | `spring-ai-document-index` |
| `spring.ai.vectorstore.elasticsearch.dimensions` | ベクトルの次元数 | `1536` |
| `spring.ai.vectorstore.elasticsearch.similarity` | 使用する類似度関数 | `cosine` |
| `spring.ai.vectorstore.elasticsearch.embedding-field-name` | 検索対象となるベクトルフィールドの名前 | `embedding` |

以下の類似度関数が利用可能です:

- `cosine` - デフォルト。ほとんどのユースケースに適しています。ベクトル間のコサイン類似度を測定します。
- `l2_norm` - ベクトル間のユークリッド距離。値が小さいほど類似度が高いことを示します。
- `dot_product` - 正規化されたベクトル（OpenAI の埋め込みなど）に対して最高のパフォーマンスを発揮します。

それぞれの詳細については、高密度ベクトル（dense vectors）に関する [Elasticsearch ドキュメント](https://www.elastic.co/guide/en/elasticsearch/reference/master/dense-vector.html#dense-vector-params) を参照してください。

## メタデータフィルタリング {#_metadata_filtering}

Elasticsearch でも、汎用的でポータブルな [メタデータフィルタ](./vectordbs.md#metadata-filters) を活用できます。

例えば、テキスト式言語を使用することができます:

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

または、`Filter.Expression` DSL を使用してプログラムで構築することも可能です:

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression(b.and(
                b.in("author", "john", "jill"),
                b.eq("article_type", "blog")).build()).build());
```

::: info
これら（ポータブルな）フィルター式は、Elasticsearch 独自の [Query string query](https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-query-string-query.html) に自動的に変換されます。
:::

例えば、次のポータブルなフィルター式は:

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

Elasticsearch 独自のフィルター形式に変換されます:

```text
(metadata.author:john OR jill) AND metadata.article_type:blog
```

## Upsert のサポート {#_upsert_support}

`ElasticsearchVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストア側で埋め込みを計算させる代わりに、別の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むと既存の行が置き換えられるため、安定した ID を使用して再実行しても重複は作成されません。
詳細については、[ユーザー提供の埋め込みの書き込み](./vectordbs.md#writing-precomputed-embeddings) を参照してください。

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用する代わりに、Elasticsearch ベクターストアを手動で構成することもできます。そのためには、プロジェクトに `spring-ai-elasticsearch-store` を追加する必要があります:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elasticsearch-store</artifactId>
</dependency>
```

Gradle `build.gradle` ビルドファイルの場合は以下のように記述します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elasticsearch-store'
}
```

Elasticsearch の `Rest5Client` Bean を作成します。
カスタム Rest5Client の構成に関する詳細情報については、[Elasticsearch ドキュメント](https://www.elastic.co/guide/en/elasticsearch/client/java-api-client/current/java-rest-low-usage-initialization.html) を参照してください。

```java
@Bean
public Rest5Client restClient() {
    return Rest5Client.builder(new HttpHost("<host>", 9200, "http"))
        .setDefaultHeaders(new Header[]{
            new BasicHeader("Authorization", "Basic <encoded username and password>")
        })
        .build();
}
```

次に、Builder パターンを使用して `ElasticsearchVectorStore` Bean を作成します:

```java
@Bean
public VectorStore vectorStore(Rest5Client restClient, EmbeddingModel embeddingModel) {
    ElasticsearchVectorStoreOptions options = new ElasticsearchVectorStoreOptions();
    options.setIndexName("custom-index");    // オプション: デフォルトは "spring-ai-document-index"
    options.setSimilarity(COSINE);           // オプション: デフォルトは COSINE
    options.setDimensions(1536);             // オプション: デフォルトはモデルの次元数または 1536

    return ElasticsearchVectorStore.builder(restClient, embeddingModel)
        .options(options)                     // オプション: カスタムオプションを使用
        .initializeSchema(true)               // オプション: デフォルトは false
        .batchingStrategy(new TokenCountBatchingStrategy()) // オプション: デフォルトは TokenCountBatchingStrategy
        .build();
}

// これは任意の EmbeddingModel 実装にできます
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Elasticsearch Vector Store の実装は、`getNativeClient()` メソッドを通じて、基盤となるネイティブの Elasticsearch クライアント（`ElasticsearchClient`）へのアクセスを提供します:

```java
ElasticsearchVectorStore vectorStore = context.getBean(ElasticsearchVectorStore.class);
Optional<ElasticsearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    ElasticsearchClient client = nativeClient.get();
    // Elasticsearch 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェース経由では公開されていない可能性のある、Elasticsearch 固有の機能や操作にアクセスできます。