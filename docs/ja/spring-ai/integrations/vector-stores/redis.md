# Redis

このセクションでは、ドキュメントの埋め込み（embedding）を保存し、類似度検索を実行するための `RedisVectorStore` のセットアップ手順を説明します。

[Redis](https://redis.io) は、データベース、キャッシュ、メッセージブローカー、ストリーミングエンジンとして使用されるオープンソース（BSDライセンス）のインメモリデータ構造ストアです。
Redisは、文字列、ハッシュ、リスト、セット、範囲クエリ付きソート済みセット、ビットマップ、HyperLogLog、地理空間インデックス、ストリームなどのデータ構造を提供します。

[Redis Search and Query](https://redis.io/docs/interact/search-and-query/) は、Redis OSSのコア機能を拡張し、Redisをベクトルデータベースとして使用できるようにします。

- ハッシュまたはJSONドキュメント内へのベクトルおよび関連メタデータの保存
- ベクトルの取得
- ベクトル類似度検索（KNN）の実行
- 半径のしきい値に基づいた範囲ベクトル検索の実行
- TEXTフィールドに対する全文検索の実行
- 複数の距離メトリック（COSINE、L2、IP）およびベクトルアルゴリズム（HNSW、FLAT）のサポート

## 前提条件 {#_prerequisites}

1. Redis Stackインスタンス

   - [Redis Cloud](https://app.redislabs.com/#/)（推奨）
   - [Docker](https://hub.docker.com/r/redis/redis-stack) イメージ *redis/redis-stack:latest*

2. ドキュメントの埋め込みを計算するための `EmbeddingModel` インスタンス。
   いくつかのオプションが利用可能です：

   - 必要に応じて、`RedisVectorStore` によって保存される埋め込みを生成するための [EmbeddingModel](../../models/embeddings.md#available-implementations) 用のAPIキー。

## 自動構成 {#_auto_configuration}

Spring AIは、Redis Vector Store向けのSpring Boot自動構成（Auto-configuration）を提供します。
これを有効にするには、プロジェクトのMaven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis</artifactId>
</dependency>
```

または、Gradleの `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
}
```

::: warning
自動構成された `RedisVectorStore` は、その接続を `JedisConnectionFactory` から読み取ります。
スターターにはJedisとLettuceの両方が含まれており、両方が存在する場合、Spring BootはLettuce接続ファクトリを作成します。
`spring.data.redis.client-type=jedis` を設定してください。設定しない場合、`RedisVectorStore` Beanを作成できません。
:::

::: tip
ビルドファイルにSpring AI BOMを追加する方法については、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

::: tip
ビルドファイルにMaven Centralおよび/またはSnapshotリポジトリを追加する方法については、[アーティファクトリポジトリ](../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。
:::

ベクトルストアの実装は必要なスキーマを自動で初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定して明示的にオプトインする必要があります。

::: info
スキーマの初期化はオプトインです。
`initialize-schema` プロパティと `initializeSchema` ビルダーオプションは両方ともデフォルトで `false` になっています。
:::

デフォルト値と構成オプションの詳細については、ベクトルストアの[構成プロパティ](#redisvector-properties)一覧を確認してください。

さらに、構成済みの `EmbeddingModel` Beanが必要になります。
詳細については、[EmbeddingModel](../../models/embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `RedisVectorStore` をベクトルストアとして自動ワイヤリング（auto-wire）できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// ドキュメントをRedisに追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

自動構成されたRedisスキーマにカスタムメタデータフィールドを含めるには、`List<RedisVectorStore.MetadataField>` Beanを定義します。

```java
@Bean
List<RedisVectorStore.MetadataField> redisMetadataFields() {
    return List.of(RedisVectorStore.MetadataField.tag("conversationId"));
}
```

### 構成プロパティ {#redisvector-properties}

Redisに接続して `RedisVectorStore` を使用するには、インスタンスのアクセス詳細を提供する必要があります。
Spring Bootの `application.yml` を介してシンプルな構成を提供できます。

```yaml
spring:
  data:
    redis:
      client-type: jedis
      url: <redis instance url>
  ai:
    vectorstore:
      redis:
        initialize-schema: true
        index-name: custom-index
        prefix: custom-prefix
```

Redis接続構成の代替として、Spring Bootの *application.properties* を介してシンプルな構成を提供することもできます。

```properties
spring.data.redis.client-type=jedis
spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.data.redis.username=default
spring.data.redis.password=

```

`spring.ai.vectorstore.redis.*` で始まるプロパティは、`RedisVectorStore` の構成に使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.redis.index-name` | ベクトルを保存するインデックスの名前 | `default-index` |
| `spring.ai.vectorstore.redis.prefix` | Redisキーのプレフィックス | `default:` |
| `spring.ai.vectorstore.redis.dimensions` | インデックスのベクトルサイズ。`initialize-schema` によって作成されるインデックスのサイズを設定し、`upsert` がベクトルを検証する基準となるサイズ。設定されていない場合は、既存のインデックスから読み取られるか、`EmbeddingModel` から取得されます。 | - |
| `spring.ai.vectorstore.redis.hnsw.m` | HNSW: ノードごとの最大出力接続数 | `16` |
| `spring.ai.vectorstore.redis.hnsw.ef-construction` | HNSW: インデックス構築時の最大接続数 | `200` |
| `spring.ai.vectorstore.redis.hnsw.ef-runtime` | HNSW: 検索時に考慮する接続数 | `10` |

距離メトリック、ベクトルアルゴリズム、テキストスコアラー、デフォルトの範囲しきい値にはプロパティがありません。
これらを変更するには、「手動構成」セクションで説明されているように、独自の `RedisVectorStore` Beanを定義し、`RedisVectorStore.builder()` で設定します。

## メタデータフィルタリング {#_metadata_filtering}

Redisでも、汎用的でポータブルな[メタデータフィルター](../../rag/vector-store/filters.md)を活用できます。

例えば、テキスト式言語を使用できます。

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

または、`Filter.Expression` DSLを使用してプログラム的に指定することもできます。

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression(b.and(
                b.in("country", "UK", "NL"),
                b.gte("year", 2020)).build()).build());
```

::: info
これらの（ポータブルな）フィルター式は、自動的に [Redis検索クエリ](https://redis.io/docs/interact/search-and-query/query/) に変換されます。
:::

例えば、次のポータブルなフィルター式は、

```sql
country in ['UK', 'NL'] && year >= 2020
```

Redis独自のフィルター形式へと変換されます。

```text
@country:{UK | NL} @year:[2020 inf]
```

## アップサートのサポート {#_upsert_support}

`RedisVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストア側でドキュメントを埋め込ませる代わりに、別の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じIDを再書き込みすると既存の行が置き換えられるため、安定したIDで再実行しても重複は発生しません。
詳細については、[ユーザー提供の埋め込みの書き込み](../../rag/vector-store/index.md#writing-precomputed-embeddings)を参照してください。

Redisは書き込まれたすべてのメタデータキーを保存しますが、検索では `metadataFields` で宣言されたフィールドのみが返されるため、それ以外のフィールドは欠落した状態で返されます。
フィルター処理を行うフィールドだけでなく、返却が必要なキーも宣言してください。

```java
RedisVectorStore.builder(jedisClient, embeddingModel)
    .metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))
    .initializeSchema(true)
    .build();
```

ストアは、宣言されていないフィールドを持つドキュメントを初めて書き込む際に警告ログを出力します。

::: danger
インデックスと次元数（幅）が一致しないベクトルは、正常に書き込まれた後もインデックスが作成されないため、行自体は存在しますが検索では一切返されなくなります。
唯一の手がかりは、`FT.INFO` 内の `hash_indexing_failures` カウンターです。
すでにインデックスが存在するストアにフィールドを追加する場合は、インデックスを再作成する必要があります。
:::

## 手動構成 {#_manual_configuration}

Spring Bootの自動構成を使用する代わりに、Redisベクトルストアを手動で構成することもできます。
その場合は、プロジェクトに `spring-ai-redis-store` を追加する必要があります。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-redis-store</artifactId>
</dependency>
```

または、Gradleの `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-redis-store'
}
```

`RedisClient` Beanを作成します。

```java
@Bean
public RedisClient jedisClient() {
    return RedisClient.builder().hostAndPort("<host>", 6379).build();
}
```

次に、ビルダーパターンを使用して `RedisVectorStore` Beanを作成します。

```java
@Bean
public VectorStore vectorStore(RedisClient jedisClient, EmbeddingModel embeddingModel) {
    return RedisVectorStore.builder(jedisClient, embeddingModel)
        .indexName("custom-index")                // オプション: デフォルトは "spring-ai-index"
        .prefix("custom-prefix")                  // オプション: デフォルトは "embedding:"
        .contentFieldName("content")              // オプション: ドキュメントコンテンツ用フィールド
        .embeddingFieldName("embedding")          // オプション: ベクトル埋め込み用フィールド
        .vectorAlgorithm(Algorithm.HNSW)          // オプション: HNSW または FLAT（デフォルトは HNSW）
        .distanceMetric(DistanceMetric.COSINE)    // オプション: COSINE、L2、または IP（デフォルトは COSINE）
        .hnswM(16)                                // オプション: HNSW接続数（デフォルトは 16）
        .hnswEfConstruction(200)                  // オプション: HNSW構築パラメータ（デフォルトは 200）
        .hnswEfRuntime(10)                        // オプション: HNSW検索パラメータ（デフォルトは 10）
        .defaultRangeThreshold(0.8)               // オプション: 範囲検索のデフォルト半径
        .textScorer(TextScorer.BM25)              // オプション: テキストスコアリングアルゴリズム（デフォルトは BM25）
        .metadataFields(                          // オプション: フィルタリング用のメタデータフィールドを定義
            MetadataField.tag("country"),
            MetadataField.numeric("year"),
            MetadataField.text("description"))
        .initializeSchema(true)                   // オプション: デフォルトは false
        .batchingStrategy(new TokenCountBatchingStrategy()) // オプション: デフォルトは TokenCountBatchingStrategy
        .build();
}

// これは任意のEmbeddingModel実装にすることができます
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

::: info
フィルター式で使用されるメタデータフィールドについては、すべてのメタデータフィールド名とタイプ（`TAG`、`TEXT`、または `NUMERIC`）を明示的にリストする必要があります。
上記の `metadataFields` は、フィルタリング可能なメタデータフィールドとして、タイプが `TAG` の `country` と、タイプが `NUMERIC` の `year` を登録しています。
:::

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Redis Vector Storeの実装では、`getNativeClient()` メソッドを通じて基盤底にあるネイティブRedisクライアント（`RedisClient`）へのアクセスが提供されます。

```java
RedisVectorStore vectorStore = context.getBean(RedisVectorStore.class);
Optional<RedisClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    RedisClient jedisClient = nativeClient.get();
    // Redis固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェース経由では公開されていない可能性のあるRedis固有の機能や操作にアクセスできます。

## 距離メトリック {#_distance_metrics}

Redis Vector Storeは、ベクトル類似度のための3つの距離メトリックをサポートしています。

- ***COSINE***: コサイン類似度（デフォルト） - ベクトル間の角度のコサインを測定
- ***L2***: ユークリッド距離 - ベクトル間の直線距離を測定
- ***IP***: 内積（Inner Product） - ベクトル間のドット積を測定

各メトリックは自動的に0〜1の類似度スコアに正規化され、1が最も類似していることを示します。

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .distanceMetric(DistanceMetric.COSINE)  // または L2, IP
    .build();
```

## HNSWアルゴリズムの構成 {#_hnsw_algorithm_configuration}

Redis Vector Storeは、効率的な近似最近傍探索（Approximate Nearest Neighbor search）のために、デフォルトでHNSW（Hierarchical Navigable Small World）アルゴリズムを使用します。
特定のユースケースに合わせてHNSWパラメータを調整できます。

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.HNSW)
    .hnswM(32)                    // ノードごとの最大出力接続数（デフォルト: 16）
    .hnswEfConstruction(100)      // インデックス構築時の接続数（デフォルト: 200）
    .hnswEfRuntime(50)            // 検索時に考慮する接続数（デフォルト: 10）
    .build();
```

パラメータのガイドライン：

- ***M***: 値を大きくすると再現率（recall）は向上しますが、メモリ使用量とインデックス作成時間が増加します。
  一般的な値: 12〜48。
- ***EF_CONSTRUCTION***: 値を大きくするとインデックスの品質は向上しますが、構築時間が増加します。
  一般的な値: 100〜500。
- ***EF_RUNTIME***: 値を大きくすると検索精度は向上しますが、レイテンシが増加します。
  一般的な値: 10〜100。

データセットが小さい場合や、厳密な結果が必要な場合は、代わりにFLATアルゴリズムを使用します。

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.FLAT)
    .build();
```

## テキスト検索 {#_text_search}

Redis Vector Storeは、Redis Query Engineの全文検索機能を使用したテキスト検索機能を提供します。
これにより、TEXTフィールド内のキーワードやフレーズに基づいてドキュメントを検索できます。

```java
// 特定のテキストを含むドキュメントを検索
List<Document> textResults = vectorStore.searchByText(
    "machine learning",   // 検索クエリ
    "content",            // 検索対象フィールド（TEXTタイプである必要があります）
    10,                   // 取得上限件数
    "category == 'AI'"    // オプションのフィルター式
);
```

テキスト検索は以下をサポートしています：

- 単一単語の検索
- `inOrder` が true の場合の完全一致フレーズ検索
- `inOrder` が false の場合のORセマンティクスによる用語ベースの検索
- 一般的な単語を無視するストップワードフィルタリング
- 複数のテキストスコアリングアルゴリズム

構築時にテキスト検索の動作を構成します。

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .textScorer(TextScorer.TFIDF)                    // テキストスコアリングアルゴリズム
    .inOrder(true)                                   // 語順通りに一致
    .stopwords(Set.of("is", "a", "the", "and"))      // 一般的な単語を無視
    .metadataFields(MetadataField.text("description")) // TEXTフィールドを定義
    .build();
```

### テキストスコアリングアルゴリズム {#_text_scoring_algorithms}

いくつかのテキストスコアリングアルゴリズムが利用可能です：

- ***BM25***: 単語飽和を考慮したTF-IDFの最新バージョン（デフォルト）
- ***TFIDF***: 古典的な単語出現頻度-逆文書頻度（Term Frequency-Inverse Document Frequency）
- ***BM25STD***: 標準化されたBM25
- ***DISMAX***: Disjunction Max
- ***DOCSCORE***: ドキュメントスコア

スコアは、ベクトル類似度スコアとの一貫性を保つため、0〜1の範囲に正規化されます。

## 範囲検索 {#_range_search}

範囲検索は、固定された数の最近傍ではなく、指定された半径のしきい値内にあるすべてのドキュメントを返します。

```java
// 明示的な半径を指定して検索
List<Document> rangeResults = vectorStore.searchByRange(
    "AI and machine learning",  // クエリ
    0.8,                        // 半径（類似度のしきい値）
    "category == 'AI'"          // オプションのフィルター式
);
```

構築時にデフォルトの範囲しきい値を設定することもできます。

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .defaultRangeThreshold(0.8)  // デフォルトのしきい値を設定
    .build();

// デフォルトのしきい値を使用
List<Document> results = vectorStore.searchByRange("query");
```

範囲検索は、特定の件数に制限するのではなく、類似度のしきい値を超える関連ドキュメントをすべて取得したい場合に役立ちます。