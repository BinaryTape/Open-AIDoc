# OpenSearch

このセクションでは、ドキュメントの埋め込み（embedding）を保存し、類似度検索を実行するための `OpenSearchVectorStore` のセットアップ手順について説明します。

[OpenSearch](https://opensearch.org) は、Elasticsearch からフォークされたオープンソースの検索・分析エンジンであり、Apache License 2.0 の下で配布されています。AI によって生成されたアセットの統合と管理を簡素化することで、AI アプリケーションの開発を強化します。OpenSearch は、[ベクターデータベースのページ](https://opensearch.org/platform/search/vector-database.html)で詳述されているように、高度なベクターデータベース機能を活用して低レイテンシーなクエリや類似度検索を促進し、ベクター検索、語彙検索、ハイブリッド検索機能をサポートしています。

[OpenSearch k-NN](https://opensearch.org/docs/latest/search-plugins/knn/index/) 機能を使用すると、ユーザーは大規模なデータセットからベクター埋め込みをクエリできます。埋め込みとは、テキスト、画像、音声、ドキュメントなどのデータオブジェクトの数値表現です。埋め込みはインデックスに保存でき、さまざまな類似度関数を使用してクエリを実行できます。

## 前提条件 {#_prerequisites}

- 実行中の OpenSearch インスタンス。以下のオプションが利用可能です:

  - [自己管理型 OpenSearch](https://opensearch.org/docs/latest/opensearch/install/index/)
  - [Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/)

- 必要に応じて、`OpenSearchVectorStore` によって保存される埋め込みを生成するための [EmbeddingModel](../embeddings.md#available-implementations) の API キー。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、OpenSearch ベクターストア向けの Spring Boot 自動設定を提供します。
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
セルフホスト型と Amazon OpenSearch Service の両方で同じ依存関係を使用します。
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

デフォルト値や設定オプションについては、ベクターストアの[設定プロパティ](#_configuration_properties)一覧をご確認ください。

さらに、設定済みの `EmbeddingModel` Bean が必要になります。詳細については、[EmbeddingModel](../embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `OpenSearchVectorStore` をベクターストアとして自動注入（auto-wire）できるようになります:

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

OpenSearch に接続して `OpenSearchVectorStore` を使用するには、インスタンスのアクセス詳細を提供する必要があります。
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
        similarity-function: cosinesimil
        read-timeout: <time to wait for response>
        connect-timeout: <time to wait until connection established>
        path-prefix: <custom path prefix>
        ssl-bundle: <name of SSL bundle>
        aws:  # Amazon OpenSearch Service 専用
          host: <aws opensearch host>
          service-name: <aws service name>
          access-key: <aws access key>
          secret-key: <aws secret key>
          region: <aws region>
```

`spring.ai.vectorstore.opensearch.*` で始まるプロパティは、`OpenSearchVectorStore` の設定に使用されます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.opensearch.uris` | OpenSearch クラスタのエンドポイント URI | - |
| `spring.ai.vectorstore.opensearch.username` | OpenSearch クラスタにアクセスするためのユーザー名 | - |
| `spring.ai.vectorstore.opensearch.password` | 指定したユーザー名のパスワード | - |
| `spring.ai.vectorstore.opensearch.index-name` | ベクターを保存するインデックス名 | `spring-ai-document-index` |
| `spring.ai.vectorstore.opensearch.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.opensearch.similarity-function` | 使用する類似度関数（cosinesimil、l1、l2、linf、innerproduct） | `cosinesimil` |
| `spring.ai.vectorstore.opensearch.use-approximate-knn` | より高速な検索のために近似 k-NN を使用するかどうか。true の場合、HNSW ベースの近似検索を使用します。false の場合、厳密な全探索 k-NN を使用します。[近似 k-NN](https://opensearch.org/docs/latest/search-plugins/knn/approximate-knn/) および [厳密 k-NN](https://opensearch.org/docs/latest/search-plugins/knn/knn-score-script/) を参照してください | `false` |
| `spring.ai.vectorstore.opensearch.dimensions` | 検証、組み込みインデックスマッピング、およびカスタムマッピング内の次元プレースホルダーに使用されるベクターサイズ。未設定の場合、新規の組み込み近似マッピングには 1536 が使用され、厳密マッピングとカスタムマッピングのプレースホルダーには埋め込みモデルのサイズが使用されます。カスタムマッピング内のハードコードされた次元は保持されます。既存のインデックスの場合、未設定のサイズはそのマッピングから読み取られます。 | - |
| `spring.ai.vectorstore.opensearch.mapping-json` | インデックス用のカスタム JSON マッピング。デフォルトのマッピング生成をオーバーライドします。 | - |
| `spring.ai.vectorstore.opensearch.read-timeout` | 対向エンドポイントからの応答を待機する時間。0 は無制限。 | - |
| `spring.ai.vectorstore.opensearch.connect-timeout` | 接続が確立されるまで待機する時間。0 は無制限。 | - |
| `spring.ai.vectorstore.opensearch.path-prefix` | OpenSearch API エンドポイントのパスプレフィックス。OpenSearch がルート以外のパスを持つリバースプロキシの背後にある場合に便利です。 | - |
| `spring.ai.vectorstore.opensearch.ssl-bundle` | SSL 接続の場合に使用する SSL バンドルの名前 | - |
| `spring.ai.vectorstore.opensearch.aws.host` | OpenSearch インスタンスのホスト名 | - |
| `spring.ai.vectorstore.opensearch.aws.service-name` | AWS サービス名 | - |
| `spring.ai.vectorstore.opensearch.aws.access-key` | AWS アクセスキー | - |
| `spring.ai.vectorstore.opensearch.aws.secret-key` | AWS シークレットキー | - |
| `spring.ai.vectorstore.opensearch.aws.region` | AWS リージョン | - |

::: info
`spring.ai.vectorstore.opensearch.aws.enabled` プロパティを使用して、AWS 固有の OpenSearch 自動設定を有効にするかどうかを制御できます。

- このプロパティが `false` に設定されている場合、クラスパス上に AWS SDK クラスが存在していても、非 AWS OpenSearch 設定が有効化されます。これにより、他のサービス用に AWS SDK が存在する環境でも、自己管理型またはサードパーティの OpenSearch クラスタを使用できます。
- AWS SDK クラスが存在しない場合は、常に非 AWS 設定が使用されます。
- AWS SDK クラスが存在し、このプロパティが未設定または `true` に設定されている場合は、デフォルトで AWS 固有の設定が使用されます。

このフォールバックロジックにより、ユーザーは OpenSearch 統合のタイプを明示的に制御でき、意図しない AWS 固有ロジックのアクティベーションを防ぐことができます。
:::

::: info
`path-prefix` プロパティを使用すると、OpenSearch がルート以外のパスを使用するリバースプロキシの背後で実行されている場合に、カスタムパスプレフィックスを指定できます。
例えば、OpenSearch インスタンスが `https://example.com/` ではなく `https://example.com/opensearch/` でアクセス可能な場合は、`path-prefix: /opensearch` と設定します。
:::

以下の類似度関数が利用可能です:

- `cosinesimil` - デフォルト。ほとんどのユースケースに適しています。ベクター間のコサイン類似度を測定します。
- `l1` - ベクター間のマンハッタン距離。
- `l2` - ベクター間のユークリッド距離。
- `linf` - ベクター間のチェビシェフ距離。

## Upsert のサポート {#_upsert_support}

`OpenSearchVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストアにドキュメントを埋め込ませる代わりに、別の場所で計算した埋め込みと一緒にドキュメントを書き込むことができます。
同じ ID を再度書き込むと既存のドキュメントが置き換えられるため、安定した ID を使用して再実行しても重複は作成されません。
Upsert を機能させるには、`manageDocumentIds` が `true`（デフォルト）である必要があります。これが無効になっていると、OpenSearch が独自の ID を生成するため、ID によるドキュメントの置換ができなくなります。
詳細については、[ユーザー提供の埋め込みの書き込み](./vectordbs.md#writing-precomputed-embeddings)を参照してください。

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、OpenSearch ベクターストアを手動で設定することもできます。そのためには、プロジェクトに `spring-ai-opensearch-store` を追加する必要があります:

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

OpenSearch クライアントの Bean を作成します:

```java
@Bean
public OpenSearchClient openSearchClient() {
    RestClient restClient = RestClient.builder(
        HttpHost.create("http://localhost:9200"))
        .build();

    return new OpenSearchClient(new RestClientTransport(
        restClient, new JacksonJsonpMapper()));
}
```

次に、Builder パターンを使用して `OpenSearchVectorStore` Bean を作成します:

```java
@Bean
public VectorStore vectorStore(OpenSearchClient openSearchClient, EmbeddingModel embeddingModel) {
    return OpenSearchVectorStore.builder(openSearchClient, embeddingModel)
        .index("custom-index")                // オプション: デフォルトは "spring-ai-document-index"
        .similarityFunction("l2")             // オプション: デフォルトは "cosinesimil"
        .useApproximateKnn(true)              // オプション: デフォルトは false (厳密 k-NN)
        .dimensions(1536)                     // オプション: 明示的なベクターサイズ、上記のデフォルトを参照
        .initializeSchema(true)               // オプション: デフォルトは false
        .batchingStrategy(new TokenCountBatchingStrategy()) // オプション: デフォルトは TokenCountBatchingStrategy
        .build();
}

// これは任意の EmbeddingModel 実装にすることができます
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

### カスタムマッピング {#_custom_mappings}

`mappingJson` または `spring.ai.vectorstore.opensearch.mapping-json` で設定されたカスタムマッピングは、ストアがインデックスを作成する場合にのみ使用され、既存のインデックスは変更されません。
マッピング内の固定サイズ（`"dimension": 4` など）は、4 次元のベクターを受け入れるフィールドを作成します。
`dimensions` も設定する場合は、同じ値に設定してください。これは検証を制御しますが、マッピング内の固定サイズを書き換えることはありません。
ストアにサイズを自動入力させたい場合は `"dimension": %s` と記述します。これは設定された `dimensions`、または設定がない場合は埋め込みモデルのサイズになります。
埋め込みモデルを呼び出さずにインデックスを作成するには、`dimensions` を明示的に設定してください。

## メタデータフィルタリング {#_metadata_filtering}

OpenSearch でも、汎用的でポータブルな[メタデータフィルター](./vectordbs.md#metadata-filters)を活用できます。

例えば、テキスト式言語を使用できます:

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
これらの（ポータブルな）フィルター式は、OpenSearch 独自の [Query string クエリ](https://opensearch.org/docs/latest/query-dsl/full-text/query-string/) に自動的に変換されます。
:::

例えば、以下のポータブルフィルター式は:

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

OpenSearch 固有のフィルター形式に変換されます:

```text
(metadata.author:john OR jill) AND metadata.article_type:blog
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

OpenSearch ベクターストアの実装では、`getNativeClient()` メソッドを通じて基盤となるネイティブの OpenSearch クライアント（`OpenSearchClient`）へのアクセスが提供されます:

```java
OpenSearchVectorStore vectorStore = context.getBean(OpenSearchVectorStore.class);
Optional<OpenSearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OpenSearchClient client = nativeClient.get();
    // OpenSearch 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェース経由では公開されていない可能性のある OpenSearch 固有の機能や操作にアクセスできます。