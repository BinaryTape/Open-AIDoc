# Neo4j

このセクションでは、ドキュメントの埋め込み（Embedding）を保存し、類似度検索を実行するための `Neo4jVectorStore` のセットアップ手順を説明します。

[Neo4j](https://neo4j.com) は、オープンソースの NoSQL グラフデータベースです。
リレーションシップ（関係）によって接続されたノードで構成されるグラフとしてデータを構造化して保存する、完全なトランザクショナル（ACID）データベースです。
現実世界の構造から着想を得ており、開発者にとって直感的かつシンプルでありながら、複雑なデータに対して高いクエリパフォーマンスを発揮します。

[Neo4j の Vector Search](https://neo4j.com/docs/cypher-manual/current/indexes-for-vector-search/) を使用すると、大規模なデータセットからベクトル埋め込みをクエリできます。
埋め込みとは、テキスト、画像、音声、ドキュメントなどのデータオブジェクトの数値表現です。
埋め込みは *Node*（ノード）のプロパティに保存でき、`db.index.vector.queryNodes()` 関数を使用してクエリを実行できます。
これらのインデックスは Lucene をベースとしており、階層型ナビゲーブルスモールワールドグラフ（Hierarchical Navigable Small World Graph: HNSW）を使用して、ベクトルフィールドに対して k 近傍法近似（k approximate nearest neighbors: k-ANN）クエリを実行します。

## 前提条件 {#_prerequisites}

- 実行中の Neo4j（5.15+）インスタンス。以下のオプションが利用可能です:

  - [Docker](https://hub.docker.com/_/neo4j) イメージ
  - [Neo4j Desktop](https://neo4j.com/download/)
  - [Neo4j Aura](https://neo4j.com/cloud/aura-free/)
  - [Neo4j Server](https://neo4j.com/deployment-center/) インスタンス

- 必要に応じて、`Neo4jVectorStore` によって保存される埋め込みを生成するための [EmbeddingModel](../embeddings.md#available-implementations) の API キー。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Neo4j Vector Store 向けの Spring Boot 自動設定を提供しています。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-neo4j</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-neo4j'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

デフォルト値と設定オプションの詳細については、ベクターストアの[設定プロパティ](#neo4jvector-properties)一覧を参照してください。

::: tip
ビルドファイルに Maven Central や Snapshot リポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。
:::

ベクターストアの実装は必要なスキーマを自動的に初期化できますが、適切なコンストラクタで `initializeSchema` のブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定してオプトイン（明示的な有効化）する必要があります。

::: info
これは互換性を破る変更（breaking change）です。Spring AI の以前のバージョンでは、このスキーマの初期化がデフォルトで行われていました。
:::

さらに、設定済みの `EmbeddingModel` Bean が必要です。詳細については、[EmbeddingModel](../embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `Neo4jVectorStore` をベクターストアとして自動ワイヤリング（auto-wire）できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// ドキュメントを Neo4j に追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 設定プロパティ {#neo4jvector-properties}

Neo4j に接続して `Neo4jVectorStore` を使用するには、インスタンスのアクセス詳細を提供する必要があります。
Spring Boot の `application.yml` を介して簡単な設定を提供できます。

```yaml
spring:
  neo4j:
    uri: <neo4j instance URI>
    authentication:
      username: <neo4j username>
      password: <neo4j password>
  ai:
    vectorstore:
      neo4j:
        initialize-schema: true
        database-name: neo4j
        index-name: custom-index
        embedding-dimension: 1536
        distance-type: cosine
```

`spring.neo4j.*` で始まる Spring Boot プロパティは、Neo4j クライアントの設定に使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.neo4j.uri` | Neo4j インスタンスに接続するための URI | `neo4j://localhost:7687` |
| `spring.neo4j.authentication.username` | Neo4j の認証用ユーザー名 | `neo4j` |
| `spring.neo4j.authentication.password` | Neo4j の認証用パスワード | - |

`spring.ai.vectorstore.neo4j.*` で始まるプロパティは、`Neo4jVectorStore` の設定に使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.neo4j.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.neo4j.database-name` | 使用する Neo4j データベース名 | `neo4j` |
| `spring.ai.vectorstore.neo4j.index-name` | ベクトルを格納するインデックス名 | `spring-ai-document-index` |
| `spring.ai.vectorstore.neo4j.embedding-dimension` | ベクトルの次元数。未設定の場合は、ベクトルインデックスから、または新規インデックスの場合は埋め込みモデルから読み取られます。 | - |
| `spring.ai.vectorstore.neo4j.distance-type` | 使用する距離関数 | `cosine` |
| `spring.ai.vectorstore.neo4j.label` | ドキュメントノードに使用されるラベル | `Document` |
| `spring.ai.vectorstore.neo4j.embedding-property` | 埋め込みを保存するために使用されるプロパティ名 | `embedding` |

以下の距離関数が利用可能です。

- `cosine` - デフォルト。ほとんどのユースケースに適しています。ベクトル間のコサイン類似度を測定します。
- `euclidean` - ベクトル間のユークリッド距離。値が小さいほど類似度が高いことを示します。

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、Neo4j ベクターストアを手動で設定することもできます。そのためには、プロジェクトに `spring-ai-neo4j-store` を追加する必要があります。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-neo4j-store</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-neo4j-store'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

Neo4j の `Driver` Bean を作成します。
カスタムドライバーの設定に関する詳細情報については、[Neo4j ドキュメント](https://neo4j.com/docs/java-manual/current/client-applications/)を参照してください。

```java
@Bean
public Driver driver() {
    return GraphDatabase.driver("neo4j://<host>:<bolt-port>",
            AuthTokens.basic("<username>", "<password>"));
}
```

次に、ビルダーパターンを使用して `Neo4jVectorStore` Bean を作成します。

```java
@Bean
public VectorStore vectorStore(Driver driver, EmbeddingModel embeddingModel) {
    return Neo4jVectorStore.builder(driver, embeddingModel)
        .databaseName("neo4j")                // オプション: デフォルトは "neo4j"
        .distanceType(Neo4jDistanceType.COSINE) // オプション: デフォルトは COSINE
        .embeddingDimension(1536)              // オプション: インデックスまたは埋め込みモデルから読み取り
        .label("Document")                     // オプション: デフォルトは "Document"
        .embeddingProperty("embedding")        // オプション: デフォルトは "embedding"
        .indexName("custom-index")             // オプション: デフォルトは "spring-ai-document-index"
        .initializeSchema(true)                // オプション: デフォルトは false
        .batchingStrategy(new TokenCountBatchingStrategy()) // オプション: デフォルトは TokenCountBatchingStrategy
        .build();
}

// これは任意の EmbeddingModel 実装で構いません
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## アップサート（Upsert）のサポート {#_upsert_support}

`Neo4jVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストア側で埋め込みを計算させる代わりに、別の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むと、テキスト、埋め込み、メタデータが置換され、除外したメタデータキーは削除されます。
ノードの他のプロパティ、ラベル、リレーションシップは保持されます。
ベクトルのサイズは設定された `embeddingDimension` から取得されるか、ベクトルインデックスの `vector.dimensions` オプションから読み取られるため、埋め込みモデルは呼び出されません。
Neo4j は誤ったサイズのベクトルでもエラーを出さずに保存し、そのノードをインデックスから除外してしまうため、ストアは何かを書き込む前にバッチ全体をチェックし、インデックスを読み取れない場合はアップサートを拒否します。
バッチは単一のトランザクションで書き込まれます。
詳細については、[ユーザー提供の埋め込みの書き込み](./vectordbs.md#writing-precomputed-embeddings)を参照してください。

## メタデータフィルタリング {#_metadata_filtering}

Neo4j ストアでも、汎用的でポータブルな[メタデータフィルター](./vectordbs.md#metadata-filters)を活用できます。

例えば、テキストの式言語を使用できます。

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

または、`Filter.Expression` DSL を使用してプログラムで構築することもできます。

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
これら（ポータブル）のフィルター式は、独自の Neo4j `WHERE` [フィルター式](https://neo4j.com/developer/cypher/filtering-query-results/)に自動的に変換されます。
:::

例えば、このポータブルなフィルター式は:

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

独自の Neo4j フィルター形式に変換されます:

```text
node.`metadata.author` IN ["john","jill"] AND node.`metadata.'article_type'` = "blog"
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Neo4j Vector Store の実装では、`getNativeClient()` メソッドを通じて基盤となるネイティブ Neo4j クライアント（`Driver`）へのアクセスが提供されます。

```java
Neo4jVectorStore vectorStore = context.getBean(Neo4jVectorStore.class);
Optional<Driver> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Driver driver = nativeClient.get();
    // Neo4j 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェースを介して公開されていない可能性がある Neo4j 固有の機能や操作にアクセスできます。