# OpenSearch

このセクションでは、ドキュメントの埋め込み（embedding）を保存し、類似度検索を実行するための `OpenSearchVectorStore` のセットアップ手順を説明します。

[OpenSearch](https://opensearch.org) は、もともと Elasticsearch からフォークされたオープンソースの検索・分析エンジンであり、Apache License 2.0 の下で配布されています。
AI によって生成されたアセットの統合と管理を簡素化することで、AI アプリケーションの開発を強化します。
OpenSearch はベクトル検索、レキシカル検索、ハイブリッド検索の各機能をサポートしており、[ベクトルデータベースページ](https://opensearch.org/platform/search/vector-database.html)で詳しく説明されているように、高度なベクトルデータベース機能を活用して低レイテンシーのクエリや類似度検索を実現します。

[OpenSearch k-NN](https://opensearch.org/docs/latest/search-plugins/knn/index/) 機能により、ユーザーは大規模なデータセットからベクトル埋め込みをクエリできます。
埋め込みとは、テキスト、画像、音声、ドキュメントなどのデータオブジェクトを数値で表現したものです。
埋め込みはインデックスに保存でき、さまざまな類似度関数を使用してクエリを実行できます。

## 前提条件 {#_prerequisites}

- 稼働中の OpenSearch インスタンス。
  以下のオプションが利用可能です:

  - [セルフマネージド OpenSearch](https://opensearch.org/docs/latest/opensearch/install/index/)
  - [Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/)

- 必要に応じて、`OpenSearchVectorStore` に保存される埋め込みを生成するための [EmbeddingModel](../../models/embeddings.md#available-implementations) の API キー。

## 自動設定 {#_auto_configuration}

Spring AI は、OpenSearch Vector Store 向けの Spring Boot 自動設定（auto-configuration）を提供しています。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-opensearch</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-opensearch'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

このスターターには AWS SDK モジュールの `apache-client`、`auth`、`regions` が含まれているため、デフォルトでは Amazon OpenSearch Service の設定が有効になっています。
セルフマネージドの OpenSearch クラスターに接続するには、これを無効にしてクラスターの URI を設定します:

```properties
spring.ai.vectorstore.opensearch.aws.enabled=false
spring.ai.vectorstore.opensearch.uris=http://localhost:9200
```

`aws.enabled=false` を設定しない場合、自動設定は `aws.**` プロパティから AWS クライアントを構築し、`uris`、`username`、`password` を無視します。
`aws.**` プロパティが設定されていない場合、アプリケーションの起動に失敗します。

::: info
`spring-ai-starter-vector-store-aws-opensearch` スターターは、AWS SDK の `apache-client` モジュールのみを追加し、`auth` や `regions` は含みません。
そのため、単体では Amazon OpenSearch Service の設定はアクティブ化されず、ストアは `uris` を介して接続します。
Amazon OpenSearch Service を使用する場合は、`spring-ai-starter-vector-store-opensearch` を使用するか、AWS スターターに加えて `software.amazon.awssdk:auth` モジュール（`regions` も含まれます）を追加してください。
:::

デフォルト値や設定オプションの詳細については、ベクターストアの[設定プロパティ](#_configuration_properties)一覧をご確認ください。

さらに、設定済みの `EmbeddingModel` Bean が必要になります。
詳細については、[EmbeddingModel](../../models/embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `OpenSearchVectorStore` をベクターストアとして自動注入（auto-wire）できます:

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// ドキュメントを OpenSearch に追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 設定プロパティ {#_configuration_properties}

OpenSearch に接続して `OpenSearchVectorStore` を使用するには、インスタンスの接続詳細を指定する必要があります。
Spring Boot の `application.yml` を使用して簡単な設定を行うことができます:

```yaml
spring:
  ai:
    vectorstore:
      opensearch:
        uris: <opensearch instance URIs>
        username: <opensearch username>
        password: <opensearch password>
        index-name: spring-ai-document-index
        initialize-schema: true
        similarity: cosinesimil
        read-timeout: <time to wait for response>
        connection-timeout: <time to wait until connection established>
        path-prefix: <custom path prefix>
        ssl-bundle: <name of SSL bundle>
        aws:  # Amazon OpenSearch Service 専用。セルフマネージドクラスターの場合は enabled: false に設定
          enabled: true
          domain-name: <optional domain name, prepended to the host>
          host: <aws opensearch host>
          service-name: <aws service name>
          access-key: <aws access key>
          secret-key: <aws secret key>
          region: <aws region>
```

`spring.ai.vectorstore.opensearch.*` で始まるプロパティは、`OpenSearchVectorStore` の設定に使用されます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.opensearch.uris` | OpenSearch クラスターエンドポイントの URI | - |
| `spring.ai.vectorstore.opensearch.username` | OpenSearch クラスターにアクセスするためのユーザー名 | - |
| `spring.ai.vectorstore.opensearch.password` | 指定したユーザー名のパスワード | - |
| `spring.ai.vectorstore.opensearch.index-name` | ベクトルを保存するインデックスの名前 | `spring-ai-document-index` |
| `spring.ai.vectorstore.opensearch.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.opensearch.similarity` | 使用する類似度関数（k-NN 空間タイプ: cosinesimil、l1、l2、linf、innerproduct） | `cosinesimil` |
| `spring.ai.vectorstore.opensearch.use-approximate-knn` | 高速な検索のために近似 k-NN を使用するかどうか。true の場合、HNSW ベースの近似検索を使用します。false の場合、厳密なブルートフォース k-NN を使用します。[Approximate k-NN](https://opensearch.org/docs/latest/search-plugins/knn/approximate-knn/) および [Exact k-NN](https://opensearch.org/docs/latest/search-plugins/knn/knn-score-script/) を参照してください | `false` |
| `spring.ai.vectorstore.opensearch.dimensions` | 検証、組み込みのインデックスマッピング、およびカスタムマッピング内の次元プレースホルダーに使用されるベクトルのサイズ。未設定の場合、新規の組み込み近似マッピングでは 1536 が使用され、厳密マッピングおよびカスタムマッピングのプレースホルダーでは埋め込みモデルのサイズが使用されます。カスタムマッピング内のハードコードされた次元は保持されます。既存のインデックスの場合、未設定のサイズはそのマッピングから読み取られます。 | - |
| `spring.ai.vectorstore.opensearch.mapping-json` | インデックス用のカスタム JSON マッピング。デフォルトのマッピング生成をオーバーライドします。 | - |
| `spring.ai.vectorstore.opensearch.read-timeout` | 対向エンドポイントからの応答を待機する時間。0 は無制限。 | - |
| `spring.ai.vectorstore.opensearch.connection-timeout` | 接続が確立されるまで待機する時間。0 は無制限。 | - |
| `spring.ai.vectorstore.opensearch.path-prefix` | OpenSearch API エンドポイントのパスプレフィックス。OpenSearch がルート以外のパスを持つリバースプロキシの背後にある場合に便利です。 | - |
| `spring.ai.vectorstore.opensearch.ssl-bundle` | SSL 接続の場合に使用する SSL バンドルの名前 | - |
| `spring.ai.vectorstore.opensearch.aws.enabled` | AWS SDK がクラスパス上にある場合に Amazon OpenSearch Service クライアントを使用するかどうか。セルフマネージドクラスターの場合は `false` に設定します。 | `true` |
| `spring.ai.vectorstore.opensearch.aws.domain-name` | オプションのドメイン名。設定されている場合、クライアントは `<domain-name>.<host>` に接続します。 | - |
| `spring.ai.vectorstore.opensearch.aws.host` | Amazon OpenSearch Service エンドポイントのホスト名 | - |
| `spring.ai.vectorstore.opensearch.aws.service-name` | リクエストの署名に使用される AWS サービス名（例: マネージドドメインの場合は `es`、OpenSearch Serverless の場合は `aoss`） | - |
| `spring.ai.vectorstore.opensearch.aws.access-key` | AWS アクセスキー | - |
| `spring.ai.vectorstore.opensearch.aws.secret-key` | AWS シークレットキー | - |
| `spring.ai.vectorstore.opensearch.aws.region` | AWS リージョン | - |

::: info
自動設定では 1 つの `OpenSearchClient` が作成され、どちらを使用するかは `spring.ai.vectorstore.opensearch.aws.enabled` によって決定されます。
このプロパティは自動設定の条件によってのみ読み取られるため、設定メタデータが存在せず、IDE でコード補完されません。

- AWS SDK の `auth`、`regions`、`apache-client` モジュールがクラスパス上に存在し、`aws.enabled` が `false` ではない場合、クライアントは Amazon OpenSearch Service 用にリクエストを署名し、`aws.*` プロパティを使用します。
  `spring-ai-starter-vector-store-opensearch` スターターは、これらのモジュールをクラスパスに追加します。
- `aws.enabled` が `false` であるか、これらのモジュールのいずれかが欠落している場合、クライアントは `username`、`password`、`path-prefix` を使用して `uris` に接続します。

どちらの場合も、`connection-timeout`、`read-timeout`、`ssl-bundle` が適用されます。
したがって、`spring-ai-starter-vector-store-opensearch` スターターを使用する場合や、他のサービスのために AWS SDK がクラスパス上にある場合は、セルフマネージドクラスターで `aws.enabled=false` を設定する必要があります。
:::

::: info
`path-prefix` プロパティを使用すると、OpenSearch がルート以外のパスを使用するリバースプロキシの背後で動作している場合に、カスタムのパスプレフィックスを指定できます。
たとえば、OpenSearch インスタンスに `https://example.com/` ではなく `https://example.com/opensearch/` でアクセス可能な場合、`path-prefix: /opensearch` と設定します。
:::

以下の類似度関数が利用可能です:

- `cosinesimil` - デフォルト。ほとんどのユースケースに適しています。
  ベクトル間のコサイン類似度を測定します。
- `l1` - ベクトル間のマンハッタン距離。
- `l2` - ベクトル間のユークリッド距離。
- `linf` - ベクトル間のチェビシェフ距離。

## Upsert のサポート {#_upsert_support}

`OpenSearchVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストアに埋め込みを計算させる代わりに、他の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むと既存のドキュメントが置き換えられるため、不変の ID を使用して再実行しても重複は作成されません。
Upsert を機能させるには、`manageDocumentIds` が `true`（デフォルト）である必要があります。これが無効になっていると、OpenSearch が独自の ID を生成するため、ID によるドキュメントの置換ができなくなります。
詳細については、[ユーザー提供の埋め込みの書き込み](../../rag/vector-store/index.md#writing-precomputed-embeddings)を参照してください。

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、OpenSearch ベクターストアを手動で設定することもできます。
その場合は、プロジェクトに `spring-ai-opensearch-store` を追加する必要があります:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-opensearch-store</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-opensearch-store'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

OpenSearch クライアントの Bean を作成します:

```java
// org.apache.hc.core5.http.HttpHost
// org.opensearch.client.transport.httpclient5.ApacheHttpClient5TransportBuilder
@Bean
public OpenSearchClient openSearchClient() throws URISyntaxException {
    HttpHost host = HttpHost.create("http://localhost:9200");
    OpenSearchTransport transport = ApacheHttpClient5TransportBuilder.builder(host).build();
    return new OpenSearchClient(transport);
}
```

次に、Builder パターンを使用して `OpenSearchVectorStore` Bean を作成します:

```java
@Bean
public VectorStore vectorStore(OpenSearchClient openSearchClient, EmbeddingModel embeddingModel) {
    return OpenSearchVectorStore.builder(openSearchClient, embeddingModel)
        .index("custom-index")                // オプション: デフォルトは "spring-ai-document-index"
        .similarityFunction("l2")             // オプション: デフォルトは "cosinesimil"
        .useApproximateKnn(true)              // オプション: デフォルトは false (厳密な k-NN)
        .dimensions(1536)                     // オプション: 明示的なベクトルサイズ。上記のデフォルトを参照
        .initializeSchema(true)               // オプション: デフォルトは false
        .batchingStrategy(new TokenCountBatchingStrategy()) // オプション: デフォルトは TokenCountBatchingStrategy
        .build();
}

// 任意の EmbeddingModel 実装を使用可能
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

### カスタムマッピング {#_custom_mappings}

`mappingJson` または `spring.ai.vectorstore.opensearch.mapping-json` で設定されるカスタムマッピングは、ストアがインデックスを作成するときにのみ使用されます。既存のインデックスは変更されません。
マッピング内の固定サイズ（`"dimension": 4` など）は、4 次元のベクトルを受け入れるフィールドを作成します。
`dimensions` も設定する場合は、同じ値に設定してください。これは検証を制御しますが、マッピング内の固定サイズを書き換えることはありません。
ストアにサイズを自動補完させるには `"dimension": %s` と記述します。これは設定された `dimensions` の値になり、何も設定されていない場合は埋め込みモデルのサイズになります。
埋め込みモデルを呼び出さずにインデックスを作成するには、`dimensions` を明示的に設定してください。

## メタデータフィルタリング {#_metadata_filtering}

OpenSearch でも、汎用的でポータブルな[メタデータフィルター](../../rag/vector-store/filters.md)を活用できます。

たとえば、テキスト式言語を使用できます:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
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
これらの（ポータブルな）フィルター式は、OpenSearch 独自の [Query string query](https://opensearch.org/docs/latest/query-dsl/full-text/query-string/) に自動的に変換されます。
:::

たとえば、以下のポータブルなフィルター式は:

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

OpenSearch 独自のフィルター形式に変換されます:

```text
metadata.author:(john OR jill) AND metadata.article_type:blog
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

OpenSearch Vector Store の実装では、`getNativeClient()` メソッドを通じて基盤となるネイティブの OpenSearch クライアント（`OpenSearchClient`）へのアクセスが提供されています:

```java
OpenSearchVectorStore vectorStore = context.getBean(OpenSearchVectorStore.class);
Optional<OpenSearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OpenSearchClient client = nativeClient.get();
    // ネイティブクライアントを使用して OpenSearch 固有の操作を実行
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェースを介して公開されていない可能性がある OpenSearch 固有の機能や操作にアクセスできます。