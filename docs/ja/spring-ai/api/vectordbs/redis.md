# Redis

このセクションでは、ドキュメントの埋め込み（embedding）の保存と類似度検索を実行するための `RedisVectorStore` のセットアップ手順を説明します。

[Redis](https://redis.io) は、データベース、キャッシュ、メッセージブローカー、ストリーミングエンジンとして使用されるオープンソース（BSDライセンス）のインメモリデータ構造ストアです。Redis は文字列、ハッシュ、リスト、セット、範囲クエリ付きのソート済みセット、ビットマップ、HyperLogLog、地理空間インデックス、ストリームなどのデータ構造を提供します。

[Redis Search and Query](https://redis.io/docs/interact/search-and-query/) は Redis OSS のコア機能を拡張し、Redis をベクトルデータベースとして使用できるようにします：

- ベクトルおよび関連するメタデータをハッシュまたは JSON ドキュメント内に保存
- ベクトルの取得
- ベクトル類似度検索（KNN）の実行
- 半径のしきい値を使用した範囲ベースのベクトル検索の実行
- TEXT フィールドに対する全文検索の実行
- 複数の距離測定基準（COSINE、L2、IP）およびベクトルアルゴリズム（HNSW、FLAT）のサポート

## 前提条件 {#_prerequisites}

1. Redis Stack インスタンス

   - [Redis Cloud](https://app.redislabs.com/#/)（推奨）
   - [Docker](https://hub.docker.com/r/redis/redis-stack) イメージ *redis/redis-stack:latest*

2. ドキュメントの埋め込みを計算するための `EmbeddingModel` インスタンス。いくつかのオプションが利用可能です：

   - 必要に応じて、`RedisVectorStore` によって保存される埋め込みを生成するための [EmbeddingModel](../embeddings.md#available-implementations) の API キー。

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Redis Vector Store 向けの Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

::: tip
ビルドファイルに Maven Central リポジトリやスナップショットリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。
:::

ベクトルストアの実装は必要なスキーマを自動的に初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定してオプトインする必要があります。

::: info
これは破壊的変更（breaking change）です！Spring AI の以前のバージョンでは、このスキーマの初期化はデフォルトで行われていました。
:::

デフォルト値や構成オプションについては、ベクトルストアの[構成プロパティ](#redisvector-properties)の一覧をご確認ください。

さらに、構成済みの `EmbeddingModel` Bean が必要になります。詳細については、[EmbeddingModel](../embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `RedisVectorStore` をベクトルストアとして自動ワイヤリング（auto-wire）できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// ドキュメントを Redis に追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

自動構成される Redis スキーマにカスタムメタデータフィールドを含めるには、`List<RedisVectorStore.MetadataField>` Bean を定義します：

```java
@Bean
List<RedisVectorStore.MetadataField> redisMetadataFields() {
    return List.of(RedisVectorStore.MetadataField.tag("conversationId"));
}
```

### 構成プロパティ {#redisvector-properties}

Redis に接続して `RedisVectorStore` を使用するには、インスタンスのアクセス詳細を提供する必要があります。
Spring Boot の `application.yml` 経由でシンプルな構成を提供できます：

```yaml
spring:
  data:
    redis:
      url: <redis instance url>
  ai:
    vectorstore:
      redis:
        initialize-schema: true
        index-name: custom-index
        prefix: custom-prefix
```

Redis 接続構成の代替手段として、Spring Boot の *application.properties* 経由でシンプルな構成を提供することもできます。

```properties
spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.data.redis.username=default
spring.data.redis.password=

```

`spring.ai.vectorstore.redis.*` で始まるプロパティは、`RedisVectorStore` の構成に使用されます：

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.redis.index-name` | ベクトルを保存するインデックスの名前 | `spring-ai-index` |
| `spring.ai.vectorstore.redis.prefix` | Redis キーのプレフィックス | `embedding:` |
| `spring.ai.vectorstore.redis.dimensions` | インデックスのベクトルサイズ。`initialize-schema` で作成されるインデックスのサイズを設定し、`upsert` がベクトルを検証する基準サイズとなります。未設定の場合は既存のインデックスから読み取られるか、`EmbeddingModel` から取得されます。 | - |
| `spring.ai.vectorstore.redis.distance-metric` | ベクトル類似度の距離測定基準（COSINE、L2、IP） | `COSINE` |
| `spring.ai.vectorstore.redis.vector-algorithm` | ベクトルインデックス作成アルゴリズム（HNSW、FLAT） | `HNSW` |
| `spring.ai.vectorstore.redis.hnsw-m` | HNSW：最大発信接続数 | `16` |
| `spring.ai.vectorstore.redis.hnsw-ef-construction` | HNSW：インデックス構築時の最大接続数 | `200` |
| `spring.ai.vectorstore.redis.hnsw-ef-runtime` | HNSW：検索時に考慮する接続数 | `10` |
| `spring.ai.vectorstore.redis.default-range-threshold` | 範囲検索のデフォルト半径しきい値 | `0.8` |
| `spring.ai.vectorstore.redis.text-scorer` | テキストスコアリングアルゴリズム（BM25、TFIDF、BM25STD、DISMAX、DOCSCORE） | `BM25` |

## メタデータフィルタリング {#_metadata_filtering}

Redis でも汎用的でポータブルな[メタデータフィルター](./vectordbs.md#metadata-filters)を活用できます。

たとえば、テキスト表現言語を使用できます：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

または、`Filter.Expression` DSL を使用してプログラムで記述することもできます：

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
これらの（ポータブルな）フィルター式は、自動的に [Redis 検索クエリ](https://redis.io/docs/interact/search-and-query/query/)へと変換されます。
:::

たとえば、このポータブルなフィルター式は：

```sql
country in ['UK', 'NL'] && year >= 2020
```

独自の Redis フィルター形式に変換されます：

```text
@country:{UK | NL} @year:[2020 inf]
```

## Upsert サポート {#_upsert_support}

`RedisVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストア側で埋め込みを計算させる代わりに、別の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むと既存の行が置き換えられるため、不変の ID を使用して再実行しても重複は作成されません。
詳細については、[ユーザー提供の埋め込みの書き込み](./vectordbs.md#writing-precomputed-embeddings)を参照してください。

Redis は書き込まれたすべてのメタデータキーを保存しますが、検索では `metadataFields` を介して宣言されたフィールドのみが返されるため、それ以外のフィールドは欠落して返されます。
フィルタリング対象だけでなく、返却が必要なキーも宣言してください：

```java
RedisVectorStore.builder(jedisClient, embeddingModel)
    .metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))
    .initializeSchema(true)
    .build();
```

ストアは、未宣言のフィールドを持つドキュメントを初めて書き込む際に警告ログを出力します。

::: danger
インデックスと次元数（幅）が一致しないベクトルは正常に書き込まれますが、インデックスは作成されないため、行は存在するもののいかなる検索でも返されなくなります。
唯一の痕跡は、`FT.INFO` 内の `hash_indexing_failures` カウンターです。
すでにインデックスが存在するストアにフィールドを追加する場合は、インデックスを再作成する必要があります。
:::

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用する代わりに、Redis ベクトルストアを手動で構成することもできます。これを行うには、プロジェクトに `spring-ai-redis-store` を追加する必要があります：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-redis-store</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-redis-store'
}
```

`RedisClient` Bean を作成します：

```java
@Bean
public RedisClient jedisClient() {
    return RedisClient.builder().hostAndPort("<host>", 6379).build();
}
```

次に、ビルダーパターンを使用して `RedisVectorStore` Bean を作成します：

```java
@Bean
public VectorStore vectorStore(RedisClient jedisClient, EmbeddingModel embeddingModel) {
    return RedisVectorStore.builder(jedisClient, embeddingModel)
        .indexName("custom-index")                // オプション: デフォルトは "spring-ai-index"
        .prefix("custom-prefix")                  // オプション: デフォルトは "embedding:"
        .contentFieldName("content")              // オプション: ドキュメントコンテンツ用フィールド
        .embeddingFieldName("embedding")          // オプション: ベクトル埋め込み用フィールド
        .vectorAlgorithm(Algorithm.HNSW)          // オプション: HNSW または FLAT (デフォルトは HNSW)
        .distanceMetric(DistanceMetric.COSINE)    // オプション: COSINE、L2、または IP (デフォルトは COSINE)
        .hnswM(16)                                // オプション: HNSW 接続数 (デフォルトは 16)
        .hnswEfConstruction(200)                  // オプション: HNSW 構築パラメータ (デフォルトは 200)
        .hnswEfRuntime(10)                        // オプション: HNSW 検索パラメータ (デフォルトは 10)
        .defaultRangeThreshold(0.8)               // オプション: 範囲検索のデフォルト半径
        .textScorer(TextScorer.BM25)              // オプション: テキストスコアリングアルゴリズム (デフォルトは BM25)
        .metadataFields(                          // オプション: フィルタリング用メタデータフィールドの定義
            MetadataField.tag("country"),
            MetadataField.numeric("year"),
            MetadataField.text("description"))
        .initializeSchema(true)                   // オプション: デフォルトは false
        .batchingStrategy(new TokenCountBatchingStrategy()) // オプション: デフォルトは TokenCountBatchingStrategy
        .build();
}

// 任意の EmbeddingModel 実装を使用可能
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

::: info
フィルター式で使用されるメタデータフィールドについては、すべてのメタデータフィールド名とタイプ（`TAG`、`TEXT`、または `NUMERIC`）を明示的にリストする必要があります。
上記の `metadataFields` は、フィルター可能なメタデータフィールドとして `TAG` タイプの `country` と `NUMERIC` タイプの `year` を登録しています。
:::

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Redis Vector Store の実装では、`getNativeClient()` メソッドを通じて基盤となるネイティブ Redis クライアント（`RedisClient`）へのアクセスが提供されます：

```java
RedisVectorStore vectorStore = context.getBean(RedisVectorStore.class);
Optional<RedisClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    RedisClient jedisClient = nativeClient.get();
    // Redis 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェース経由では公開されていない可能性のある Redis 固有の機能や操作にアクセスできます。

## 距離測定基準 {#_distance_metrics}

Redis Vector Store は、ベクトル類似度のための3つの距離測定基準（distance metrics）をサポートしています：

- ***COSINE***: コサイン類似度（デフォルト） - ベクトル間の角度のコサインを測定
- ***L2***: ユークリッド距離 - ベクトル間の直線距離を測定
- ***IP***: 内積（Inner Product） - ベクトル間のドット積を測定

各メトリックは自動的に 0〜1 の類似度スコアに正規化され、1 が最も類似していることを示します。

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .distanceMetric(DistanceMetric.COSINE)  // または L2, IP
    .build();
```

## HNSW アルゴリズムの構成 {#_hnsw_algorithm_configuration}

Redis Vector Store は、効率的な近似最近傍探索（approximate nearest neighbor search）を行うために、デフォルトで HNSW（Hierarchical Navigable Small World）アルゴリズムを使用します。特定の使用例に合わせて HNSW パラメータを調整できます：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.HNSW)
    .hnswM(32)                    // ノードあたりの最大発信接続数 (デフォルト: 16)
    .hnswEfConstruction(100)      // インデックス構築時の接続数 (デフォルト: 200)
    .hnswEfRuntime(50)            // 検索時の接続数 (デフォルト: 10)
    .build();
```

パラメータのガイドライン：

- ***M***: 値を大きくすると再現率（recall）は向上しますが、メモリ使用量とインデックス作成時間が増加します。一般的な値：12〜48。
- ***EF_CONSTRUCTION***: 値を大きくするとインデックスの品質は向上しますが、構築時間が増加します。一般的な値：100〜500。
- ***EF_RUNTIME***: 値を大きくすると検索の精度は向上しますが、レイテンシが増加します。一般的な値：10〜100。

小規模なデータセットの場合や正確な結果が必要な場合は、代わりに FLAT アルゴリズムを使用します：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.FLAT)
    .build();
```

## テキスト検索 {#_text_search}

Redis Vector Store は、Redis Query Engine の全文検索機能を使用したテキスト検索機能を提供します。これにより、TEXT フィールド内のキーワードやフレーズに基づいてドキュメントを見つけることができます：

```java
// 特定のテキストを含むドキュメントを検索
List<Document> textResults = vectorStore.searchByText(
    "machine learning",   // 検索クエリ
    "content",            // 検索対象フィールド (TEXT タイプである必要があります)
    10,                   // 取得上限件数
    "category == 'AI'"    // オプションのフィルター式
);
```

テキスト検索は以下をサポートしています：

- 単一単語の検索
- `inOrder` が true の場合の一致フレーズ検索
- `inOrder` が false の場合の OR セマンティクスによる用語ベースの検索
- 一般的な単語を無視するためのストップワードフィルタリング
- 複数のテキストスコアリングアルゴリズム

構築時にテキスト検索の動作を構成します：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .textScorer(TextScorer.TFIDF)                    // テキストスコアリングアルゴリズム
    .inOrder(true)                                   // 語順を考慮して一致させる
    .stopwords(Set.of("is", "a", "the", "and"))      // 一般的な単語を無視
    .metadataFields(MetadataField.text("description")) // TEXT フィールドを定義
    .build();
```

### テキストスコアリングアルゴリズム {#_text_scoring_algorithms}

いくつかのテキストスコアリングアルゴリズムが利用可能です：

- ***BM25***: 単語の飽和度を考慮した TF-IDF の最新バージョン（デフォルト）
- ***TFIDF***: クラシックな Term Frequency-Inverse Document Frequency
- ***BM25STD***: 標準化された BM25
- ***DISMAX***: Disjunction max
- ***DOCSCORE***: ドキュメントスコア

スコアは、ベクトル類似度スコアとの一貫性を保つために 0〜1 の範囲に正規化されます。

## 範囲検索 {#_range_search}

範囲検索（range search）は、固定数の最近傍ではなく、指定された半径しきい値内にあるすべてのドキュメントを返します：

```java
// 明示的な半径を指定して検索
List<Document> rangeResults = vectorStore.searchByRange(
    "AI and machine learning",  // クエリ
    0.8,                        // 半径 (類似度のしきい値)
    "category == 'AI'"          // オプションのフィルター式
);
```

構築時にデフォルトの範囲しきい値を設定することもできます：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .defaultRangeThreshold(0.8)  // デフォルトのしきい値を設定
    .build();

// デフォルトのしきい値を使用
List<Document> results = vectorStore.searchByRange("query");
```

範囲検索は、特定の件数に制限するのではなく、類似度しきい値を超えるすべての関連ドキュメントを取得したい場合に役立ちます。

## セマンティックキャッシング {#_semantic_caching}

セマンティックキャッシング（Semantic Caching）は、Redis のベクトル検索機能を活用して、完全一致の文字列マッチングではなく、ユーザーのクエリの**セマンティック類似度（意味的類似度）**に基づいて AI チャットの応答をキャッシュおよび取得する強力な最適化手法です。
これにより、ユーザーが同様の質問を異なる言い回しで尋ねた場合でも、応答をインテリジェントに再利用できるようになります。

### なぜセマンティックキャッシングなのか？ {#_why_semantic_caching}

従来のキャッシングは完全なキー一致に依存しているため、ユーザーが異なる文言で意味的に同等な質問をした場合には機能しません：

- "What is the capital of France?"（フランスの首都は何ですか？）
- "Tell me France’s capital city"（フランスの首都を教えてください）
- "Which city is the capital of France?"（フランスの首都はどの都市ですか？）

3つのクエリはすべて同じ回答になりますが、従来のキャッシングでは異なるリクエストとして扱われ、結果として冗長な LLM API 呼び出しが発生します。
セマンティックキャッシングは、ベクトル埋め込みを使用してクエリの**意味**を比較することでこれを解決します。

***メリット:***

- ***API コストの削減***: 高価な LLM API への冗長な呼び出しを回避
- ***レイテンシの低減***: モデルの推論を待つ代わりに、キャッシュされた応答を即座に返却
- ***スケーラビリティの向上***: API コストを比例して増加させることなく、より多くのクエリ量を処理
- ***一貫した応答***: 意味的に類似した質問に対して同一の回答を返却

### 自動構成 {#_auto_configuration_2}

Spring AI は、Redis Semantic Cache 向けの Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis-semantic-cache</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis-semantic-cache'
}
```

::: tip
この自動構成では、セマンティックキャッシング用に最適化されたデフォルトの埋め込みモデル（`redis/langcache-embed-v1`）が提供されます。
独自の `EmbeddingModel` Bean を提供することで、これをオーバーライドできます。
:::

### 構成プロパティ {#semantic-cache-properties}

`spring.ai.vectorstore.redis.semantic-cache.*` で始まるプロパティは、セマンティックキャッシュを構成します：

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.semantic-cache.enabled` | セマンティックキャッシュを有効または無効にする | `true` |
| `spring.ai.vectorstore.redis.semantic-cache.host` | Redis サーバーのホスト | `localhost` |
| `spring.ai.vectorstore.redis.semantic-cache.port` | Redis サーバーのポート | `6379` |
| `spring.ai.vectorstore.redis.semantic-cache.similarity-threshold` | キャッシュヒットのための類似度しきい値（0.0〜1.0）。値が大きいほど、より厳密な意味的一致が必要になります。 | `0.95` |
| `spring.ai.vectorstore.redis.semantic-cache.index-name` | キャッシュエントリ用の Redis 検索インデックスの名前 | `semantic-cache-index` |
| `spring.ai.vectorstore.redis.semantic-cache.prefix` | Redis 内のキャッシュエントリのキープレフィックス | `semantic-cache:` |
| `spring.ai.vectorstore.redis.semantic-cache.ttl` | 自動構成された `SemanticCacheAdvisor` によってキャッシュされる応答の生存時間（TTL）。例: `1h`。未設定の場合、キャッシュされた応答の有効期限は無期限になります。 | - |

`application.yml` での構成例：

```yaml
spring:
  ai:
    vectorstore:
      redis:
        semantic-cache:
          enabled: true
          host: localhost
          port: 6379
          similarity-threshold: 0.85
          index-name: my-app-cache
          prefix: "my-app:semantic-cache:"
```

### SemanticCacheAdvisor の使用 {#_using_the_semanticcacheadvisor}

`SemanticCacheAdvisor` は、Spring AI の `ChatClient` アドバイザーパターンとシームレスに統合されます。
応答を自動的にキャッシュし、類似したクエリに対してキャッシュされた結果を返します。
アドバイザーには、どのリクエストがキャッシュされた応答を共有できるかを決定する `SemanticCacheScopeResolver` が必要です。[キャッシュスコープ](#semantic-cache-scope)を参照してください：

```java
@Autowired
private SemanticCache semanticCache;

@Autowired
private ChatModel chatModel;

public void example() {
    // キャッシュされた応答をすべてのユーザー間で共有するキャッシュアドバイザーを作成
    SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
        .cache(semanticCache)
        .scopeResolver(request -> "shared")
        .build();

    // 最初のリクエスト - LLM を呼び出して応答をキャッシュする
    ChatResponse response1 = ChatClient.builder(chatModel)
        .build()
        .prompt("What is the capital of France?")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // 類似したリクエスト - キャッシュされた応答を返す (LLM の呼び出しなし)
    ChatResponse response2 = ChatClient.builder(chatModel)
        .build()
        .prompt("Tell me the capital city of France")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // response1 と response2 には同一のキャッシュされた回答が含まれる
}
```

アドバイザーは自動的に次の処理を行います：

1. LLM を呼び出す前に、意味的に類似したクエリがないかキャッシュを確認する
2. 類似度しきい値を超える一致が見つかった場合、キャッシュされた応答を返す
3. LLM の呼び出しが成功した後、新しい応答をキャッシュする
4. 同期およびストリーミングの両方のチャット操作をサポートする

::: info
自動構成は、アプリケーションが `SemanticCacheScopeResolver` Bean を定義している場合にのみ `SemanticCacheAdvisor` Bean を登録します。
:::

### キャッシュスコープ {#semantic-cache-scope}

セマンティックキャッシュは、あるリクエストに対して生成された応答を、意味的に類似した他のすべてのリクエストに返します。
マルチユーザーアプリケーションでは、別のユーザーが似たような質問をした場合に、他のユーザーのデータにアクセスできてしまう可能性があります。

これを防ぐため、`SemanticCacheAdvisor` には `SemanticCacheScopeResolver` が必要です。
リゾルバーは `ChatClientRequest` にアクセスでき、テナント識別子やユーザー識別子など、リクエストのスコープを返します。
キャッシュされた応答は、同じスコープに解決されるリクエスト間でのみ共有されます。
リゾルバーが `null` または空白の文字列を返した場合、そのリクエストはキャッシュをバイパスし、キャッシュからの読み取りも書き込みも行われません。

アプローチの1つとして、スコープをアドバイザーパラメータとして渡し、リクエストコンテキストに格納する方法があります：

```java
@Bean
public SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}

// リクエストごと
ChatResponse response = chatClient.prompt()
    .user("What is my account balance?")
    .advisors(a -> a.param("tenantId", tenantId))
    .call()
    .chatResponse();
```

::: warning
スコープは、認証されたプリンシパルなど、信頼できるソースから取得する必要があり、エンドユーザーが選択できる値であってはなりません。
ストリーミングリクエストの場合、リゾルバーはリクエストを発行したスレッドとは異なるスレッドで呼び出される可能性があるため、Spring Security の `SecurityContextHolder` などのスレッドバインドされた状態よりもリクエストコンテキストを優先してください。
:::

すべてのユーザーが同じキャッシュされた応答を共有することが意図されている場合にのみ、定数を返してください。

### キャッシュの直接利用 {#_direct_cache_usage}

きめ細かい制御を行うために、`SemanticCache` を直接操作することもできます：

```java
@Autowired
private SemanticCache semanticCache;

// クエリとともに関連する応答を保存
semanticCache.set("What is the capital of France?", chatResponse);

// 自動失効のための TTL（生存時間）を指定して保存
semanticCache.set("What's the weather today?", weatherResponse, Duration.ofHours(1));

// 意味的に類似した応答を取得
Optional<ChatResponse> cached = semanticCache.get("Tell me France's capital");

if (cached.isPresent()) {
    // キャッシュされた応答を使用
    String answer = cached.get().getResult().getOutput().getText();
}

// すべてのキャッシュエントリをクリア
semanticCache.clear();
```

### 手動構成 {#_manual_configuration_2}

より詳細に制御するために、セマンティックキャッシュのコンポーネントを手動で構成できます：

```java
@Configuration
public class SemanticCacheConfig {

    @Bean
    public RedisClient jedisClient() {
        return RedisClient.builder().hostAndPort("localhost", 6379).build();
    }

    @Bean
    public SemanticCache semanticCache(RedisClient jedisClient, EmbeddingModel embeddingModel) {
        return DefaultSemanticCache.builder()
            .jedisClient(jedisClient)
            .embeddingModel(embeddingModel)
            .distanceThreshold(0.3)           // 小さい値 = より厳密な一致
            .indexName("my-semantic-cache")
            .prefix("cache:")
            .build();
    }

    @Bean
    public SemanticCacheAdvisor semanticCacheAdvisor(SemanticCache cache) {
        return SemanticCacheAdvisor.builder()
            .cache(cache)
            .scopeResolver(request -> (String) request.context().get("tenantId"))
            .build();
    }
}
```

### 名前空間によるキャッシュの分離 {#_cache_isolation_with_namespaces}

マルチテナントアプリケーションや、個別のキャッシュスペースが必要な場合は、異なるインデックス名を使用してキャッシュエントリを分離します：

```java
// 異なるユーザーまたはコンテキスト用に分離されたキャッシュを作成
SemanticCache user1Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-1-cache")
    .build();

SemanticCache user2Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-2-cache")
    .build();

// 各ユーザーは独自の分離されたキャッシュスペースを取得
SemanticCacheAdvisor user1Advisor = SemanticCacheAdvisor.builder()
    .cache(user1Cache)
    .scopeResolver(request -> "user-1")
    .build();
```

### システムプロンプトの分離 {#_system_prompt_isolation}

スコープは `SemanticCacheAdvisor` の唯一の分離境界です。異なるシステムプロンプトを持つリクエストであっても、同一スコープ内ではキャッシュされた応答が共有されます。
複数の AI ペルソナやコンテキスト依存の動作を持つアプリケーションでは、スコープにシステムプロンプトを含めることでそれらを分離し、同じユーザークエリであっても異なるシステムプロンプトに対しては異なるキャッシュ応答を返すようにできます。

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> {
        String tenantId = (String) request.context().get("tenantId");
        // テナントがない場合はスコープなし: "null" スコープを共有するのではなくキャッシュをバイパス
        return (tenantId != null) ? tenantId + "|" + request.prompt().getSystemMessage().getText() : null;
    })
    .build();

// テクニカルサポートペルソナでのクエリ
ChatResponse technicalResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// カスタマーサービスペルソナでの同一クエリ - キャッシュ MISS (コンテキストが異なるため)
ChatResponse serviceResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a friendly customer service agent. Keep responses brief and helpful.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 再度テクニカルサポートペルソナでの同一クエリ - キャッシュ HIT
ChatResponse technicalAgain = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();
// キャッシュされたテクニカルサポートの応答を返す
```

***動作の仕組み:***

アドバイザーはスコープの確定的なハッシュを計算し、キャッシュされた応答を保存および取得する際のメタデータフィルターとして使用します：

- 同じスコープ + 意味的に類似したユーザーの質問 → キャッシュヒット
- 異なるスコープ → ユーザーの質問に関係なくキャッシュミス
- 上記のスコープリゾルバーを使用すると、異なるシステムプロンプトは異なるスコープとなり、キャッシュミスになります

### コンテキストを考慮したキャッシュ API {#_context_aware_cache_api}

高度なユースケースでは、コンテキストを考慮したキャッシュメソッドを直接使用できます：

```java
// 明示的なコンテキストハッシュを指定して保存
String contextHash = "technical-support-context";
semanticCache.set("How do I reset my password?", response, contextHash);

// コンテキストフィルタリングを指定して取得
Optional<ChatResponse> cached = semanticCache.get("How do I reset my password?", contextHash);

// 異なるコンテキストハッシュの場合は空を返す (一致なし)
Optional<ChatResponse> otherContext = semanticCache.get("How do I reset my password?", "billing-context");
```

### 類似度しきい値の調整 {#_tuning_the_similarity_threshold}

類似度しきい値は、クエリがヒットと見なされるためにキャッシュエントリとどの程度一致しなければならないかを決定します。
このしきい値は 0.0〜1.0 の間の値として表現されます：

- ***高いしきい値（例: 0.95）***: 非常に近い意味的一致が必要になります。
  誤検出（false positive）は減少しますが、有効なキャッシュヒットを見逃す可能性があります。
- ***低いしきい値（例: 0.70）***: より広い意味的一致が許容されます。
  キャッシュヒット率は向上しますが、関連性の低いキャッシュ応答が返される可能性があります。

```java
// 厳密な一致 - 非常に類似したクエリのみがキャッシュにヒット
SemanticCache strictCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.2)  // 厳密 (距離ベース、小さいほど厳密)
    .build();

// 寛容な一致 - より広い意味的類似度を許容
SemanticCache lenientCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.5)  // 寛容
    .build();
```

::: tip
高いしきい値（より厳密な一致）から開始し、アプリケーションの意味的な変動に対する許容度に基づいて徐々に下げていくことをお勧めします。
:::

### TTL とキャッシュの失効 {#_ttl_and_cache_expiration}

キャッシュされた応答には、自動失効のための生存時間（TTL）を構成できます。
これは時間に依存するデータにとって不可欠です：

```java
// 天気データを1時間キャッシュ
semanticCache.set("What's the weather in New York?", weatherResponse, Duration.ofHours(1));

// 一般的な知識を無期限にキャッシュ (TTL なし)
semanticCache.set("What is photosynthesis?", scienceResponse);

// Redis は期限切れのエントリを自動的に削除
```

`SemanticCacheAdvisor` はデフォルトで TTL なしでキャッシュされた応答を保存するため、失効することはありません。
これらを失効させるには、アドバイザー上、または自動構成されたアドバイザーの場合は `spring.ai.vectorstore.redis.semantic-cache.ttl` プロパティを使用して TTL を構成します。
これにより、あるリクエストに対して生成された応答が、同じスコープの他のリクエストで利用可能な期間も制限されます：

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .ttl(Duration.ofHours(1))
    .build();
```

::: info
TTL を機能させるには、`DefaultSemanticCache` が `RedisVectorStore` によってバックされている必要があります。そうでない場合、失効しないエントリを保存する代わりに、応答の保存が `UnsupportedOperationException` で失敗します。
:::

### 動作の仕組み {#_how_it_works}

セマンティックキャッシュは次のフローで動作します：

1. ***クエリの埋め込み***: クエリが届くと、構成された `EmbeddingModel` を使用してベクトル埋め込みに変換されます
2. ***ベクトル検索***: Redis が範囲ベースのベクトル検索（`VECTOR_RANGE`）を実行し、類似度しきい値内にあるキャッシュエントリを検索します
3. ***キャッシュヒット***: 意味的に類似したクエリが見つかった場合、キャッシュされた `ChatResponse` が即座に返されます
4. ***キャッシュミス***: 一致するものが見つからない場合、クエリは LLM に送られ、その応答が将来の使用のためにキャッシュされます

この実装では、Redis の効率的なベクトルインデックス作成（HNSW アルゴリズム）を活用して、キャッシュサイズが大きい場合でも高速な類似度検索を実現します。