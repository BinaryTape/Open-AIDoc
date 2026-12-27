# Elasticsearch

このセクションでは、ドキュメントの埋め込み（embedding）を保存し、類似度検索を実行するための Elasticsearch `VectorStore` のセットアップ手順を説明します。

[Elasticsearch](https://www.elastic.co/elasticsearch) は、Apache Lucene ライブラリをベースにしたオープンソースの検索・分析エンジンです。

## 前提条件 {#_prerequisites}

稼働中の Elasticsearch インスタンス。
以下のオプションを利用できます:

- [Docker](https://hub.docker.com/_/elasticsearch/)
- [セルフマネージド Elasticsearch](https://www.elastic.co/guide/en/elasticsearch/reference/current/install-elasticsearch.html#elasticsearch-install-packages)
- [Elastic Cloud](https://www.elastic.co/cloud/elasticsearch-service/signup?page=docs&amp;placement=docs-body)

## 自動設定 {#_auto_configuration}

Spring AI は、Elasticsearch Vector Store 向けの Spring Boot 自動設定（auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` または Gradle `build.gradle` ビルドファイルに以下の依存関係を追加します。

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

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

::: tip
ビルドファイルに Maven Central や Snapshot リポジトリを追加する方法については、[アーティファクトリポジトリ](../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。
:::

ベクターストアの実装は必要なスキーマを自動的に初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定してオプトインする必要があります。
あるいは、初期化をオプトアウトして Elasticsearch クライアントを使用してインデックスを手動で作成することもできます。これは、インデックスに高度なマッピングや追加の設定が必要な場合に便利です。

::: info
スキーマの初期化はオプトインです。
`initialize-schema` プロパティおよび `initializeSchema` ビルダーオプションは、どちらもデフォルトで `false` に設定されています。
:::

デフォルト値や設定オプションの詳細については、ベクターストアの[設定パラメータ](#elasticsearchvector-properties)一覧を参照してください。
自動設定はこれらのプロパティから `ElasticsearchVectorStoreOptions` を構築し、`ElasticsearchVectorStoreOptions` の Bean は使用しません。
コード内でオプションを設定するには、「手動設定」セクションで説明するように、独自の `ElasticsearchVectorStore` Bean を定義します。

また、設定済みの `EmbeddingModel` Bean も必要です。
詳細については、[EmbeddingModel](../../models/embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `ElasticsearchVectorStore` をベクターストアとして自動ワイヤリング（auto-wire）できるようになります。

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

Elasticsearch に接続して `ElasticsearchVectorStore` を使用するには、インスタンスの接続詳細を指定する必要があります。
シンプルな設定は、Spring Boot の `application.yml` 経由で提供できます。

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

`spring.elasticsearch.*` で始まる Spring Boot プロパティは、Elasticsearch クライアントの設定に使用されます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.elasticsearch.connection-timeout` | Elasticsearch との通信時に使用される接続タイムアウト。 | `1s` |
| `spring.elasticsearch.password` | Elasticsearch での認証用パスワード。 | - |
| `spring.elasticsearch.username` | Elasticsearch での認証用ユーザー名。 | - |
| `spring.elasticsearch.uris` | 使用する Elasticsearch インスタンスのカンマ区切りリスト。 | `http://localhost:9200` |
| `spring.elasticsearch.path-prefix` | Elasticsearch に送信されるすべてのリクエストのパスに追加されるプレフィックス。 | - |
| `spring.elasticsearch.restclient.sniffer.delay-after-failure` | 障害発生後にスケジュールされるスニフ（sniff）実行の遅延時間。 | `1m` |
| `spring.elasticsearch.restclient.sniffer.interval` | 通常のスニフ実行の間隔。 | `5m` |
| `spring.elasticsearch.restclient.ssl.bundle` | SSL バンドル名。 | - |
| `spring.elasticsearch.socket-keep-alive` | クライアントと Elasticsearch 間のソケットキープアライブを有効にするかどうか。 | `false` |
| `spring.elasticsearch.socket-timeout` | Elasticsearch との通信時に使用されるソケットタイムアウト。 | `30s` |

`spring.ai.vectorstore.elasticsearch.*` で始まるプロパティは、`ElasticsearchVectorStore` の設定に使用されます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.elasticsearch.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.elasticsearch.index-name` | ベクトルを保存するインデックス名 | `spring-ai-document-index` |
| `spring.ai.vectorstore.elasticsearch.dimensions` | ベクトルの次元数 | `1536` |
| `spring.ai.vectorstore.elasticsearch.similarity` | 使用する類似度関数 | `cosine` |
| `spring.ai.vectorstore.elasticsearch.embedding-field-name` | 検索対象となるベクトルフィールドの名前 | `embedding` |

以下の類似度関数が利用可能です:

- `cosine` - デフォルトで、ほとんどのユースケースに適しています。ベクトル間のコサイン類似度を測定します。
- `l2_norm` - ベクトル間のユークリッド距離です。値が小さいほど類似度が高いことを示します。
- `dot_product` - 正規化されたベクトル（OpenAI の埋め込みなど）に対して最高のパフォーマンスを発揮します。

それぞれの詳細については、Dense ベクトルに関する [Elasticsearch ドキュメント](https://www.elastic.co/guide/en/elasticsearch/reference/master/dense-vector.html#dense-vector-params)を参照してください。

## メタデータフィルタリング {#_metadata_filtering}

Elasticsearch でも、汎用的でポータブルな[メタデータフィルター](../../rag/vector-store/filters.md)を利用できます。

例えば、テキスト表現言語を使用できます:

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

または、`Filter.Expression` DSL を使用してプログラムで記述することもできます:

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
これらの（ポータブルな）フィルター式は、Elasticsearch 独自の [Query string クエリ](https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-query-string-query.html)に自動的に変換されます。
:::

例えば、以下のポータブルなフィルター式は:

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

Elasticsearch 独自のフィルター形式に変換されます:

```text
metadata.author:("john" OR "jill") AND metadata.article_type:"blog"
```

## アップサート（Upsert）サポート {#_upsert_support}

`ElasticsearchVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストア側で埋め込みを生成させる代わりに、別の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むと既存のレコードが置き換えられるため、固定の ID で再実行しても重複は作成されません。
詳細については、[ユーザー提供の埋め込みの書き込み](../../rag/vector-store/index.md#writing-precomputed-embeddings)を参照してください。

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、Elasticsearch ベクターストアを手動で設定できます。
そのためには、プロジェクトに `spring-ai-elasticsearch-store` を追加する必要があります:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elasticsearch-store</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elasticsearch-store'
}
```

Elasticsearch の `Rest5Client` Bean を作成します。
カスタム Rest5Client の設定に関する詳細については、[Elasticsearch ドキュメント](https://www.elastic.co/guide/en/elasticsearch/client/java-api-client/current/java-rest-low-usage-initialization.html)を参照してください。

```java
// org.apache.hc.core5.http.HttpHost, org.apache.hc.core5.http.Header, org.apache.hc.core5.http.message.BasicHeader
@Bean
public Rest5Client restClient() {
    return Rest5Client.builder(new HttpHost("http", "<host>", 9200))
        .setDefaultHeaders(new Header[]{
            new BasicHeader("Authorization", "Basic <encoded username and password>")
        })
        .build();
}
```

次に、ビルダーパターンを使用して `ElasticsearchVectorStore` Bean を作成します:

```java
@Bean
public VectorStore vectorStore(Rest5Client restClient, EmbeddingModel embeddingModel) {
    ElasticsearchVectorStoreOptions options = new ElasticsearchVectorStoreOptions();
    options.setIndexName("custom-index");    // オプション: デフォルトは "spring-ai-document-index"
    options.setSimilarity(SimilarityFunction.cosine); // オプション: デフォルトは cosine
    options.setDimensions(1536);             // オプション: デフォルトはモデルの次元数または 1536

    return ElasticsearchVectorStore.builder(restClient, embeddingModel)
        .options(options)                     // オプション: カスタムオプションを使用
        .initializeSchema(true)               // オプション: デフォルトは false
        .batchingStrategy(new TokenCountBatchingStrategy()) // オプション: デフォルトは TokenCountBatchingStrategy
        .build();
}

// これは任意の EmbeddingModel 実装で構いません
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Elasticsearch ベクターストアの実装では、`getNativeClient()` メソッドを介して基盤となるネイティブの Elasticsearch クライアント（`ElasticsearchClient`）へのアクセスを提供します:

```java
ElasticsearchVectorStore vectorStore = context.getBean(ElasticsearchVectorStore.class);
Optional<ElasticsearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    ElasticsearchClient client = nativeClient.get();
    // Elasticsearch 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェースでは公開されていない可能性のある Elasticsearch 固有の機能や操作にアクセスできます。