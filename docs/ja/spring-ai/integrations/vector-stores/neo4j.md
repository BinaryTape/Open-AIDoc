# Neo4j

このセクションでは、ドキュメントの埋め込み（embedding）を保存し、類似度検索を実行するための `Neo4jVectorStore` のセットアップ手順を説明します。

[Neo4j](https://neo4j.com) は、オープンソースの NoSQL グラフデータベースです。
完全なトランザクション対応（ACID）データベースであり、リレーションシップで接続されたノードで構成されるグラフとして構造化されたデータを保存します。
現実世界の構造から着想を得ており、開発者にとって直感的かつシンプルでありながら、複雑なデータに対する高いクエリパフォーマンスを実現します。

[Neo4j の Vector Search](https://neo4j.com/docs/cypher-manual/current/indexes-for-vector-search/) を使用すると、大規模なデータセットからベクトル埋め込みをクエリできます。
埋め込みとは、テキスト、画像、音声、ドキュメントなどのデータオブジェクトの数値表現です。
埋め込みは*ノード*のプロパティに保存でき、`db.index.vector.queryNodes()` 関数を使用してクエリを実行できます。
これらのインデックスは Lucene を基盤としており、Hierarchical Navigable Small World Graph（HNSW）を使用してベクトルフィールドに対して k 近傍法（k-ANN）クエリを実行します。

## 前提条件 {#_prerequisites}

- 稼働中の Neo4j（5.15+）インスタンス。
  以下のオプションが利用可能です:

  - [Docker](https://hub.docker.com/_/neo4j) イメージ
  - [Neo4j Desktop](https://neo4j.com/download/)
  - [Neo4j Aura](https://neo4j.com/cloud/aura-free/)
  - [Neo4j Server](https://neo4j.com/deployment-center/) インスタンス

- 必要に応じて、`Neo4jVectorStore` によって保存される埋め込みを生成するための [EmbeddingModel](../../models/embeddings.md#available-implementations) の API キー。

## 自動設定 {#_auto_configuration}

Spring AI は、Neo4j Vector Store 向けの Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します:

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

デフォルト値や設定オプションの詳細については、ベクターストアの[設定プロパティ](#neo4jvector-properties)リストをご確認ください。

::: tip
Maven Central や Snapshot リポジトリをビルドファイルに追加するには、[アーティファクトリポジトリ](../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。
:::

ベクターストアの実装は必要なスキーマを自動で初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定して明示的にオプトインする必要があります。

::: info
スキーマの初期化はオプトイン方式です。
`initialize-schema` プロパティおよび `initializeSchema` ビルダーオプションのデフォルト値はいずれも `false` です。
:::

さらに、設定済みの `EmbeddingModel` Bean が必要になります。
詳細については、[EmbeddingModel](../../models/embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `Neo4jVectorStore` をベクターストアとして自動注入（auto-wire）できるようになります。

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

Neo4j に接続して `Neo4jVectorStore` を使用するには、インスタンスのアクセス詳細を指定する必要があります。
Spring Boot の `application.yml` 経由でシンプルな設定を行えます:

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

`spring.neo4j.*` で始まる Spring Boot プロパティは、Neo4j クライアントの設定に使用されます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.neo4j.uri` | Neo4j インスタンスに接続するための URI | `neo4j://localhost:7687` |
| `spring.neo4j.authentication.username` | Neo4j の認証用ユーザー名 | `neo4j` |
| `spring.neo4j.authentication.password` | Neo4j の認証用パスワード | - |

`spring.ai.vectorstore.neo4j.*` で始まるプロパティは、`Neo4jVectorStore` の設定に使用されます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.neo4j.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.neo4j.database-name` | 使用する Neo4j データベース名 | `neo4j` |
| `spring.ai.vectorstore.neo4j.index-name` | ベクトルを保存するインデックスの名前 | `spring-ai-document-index` |
| `spring.ai.vectorstore.neo4j.embedding-dimension` | ベクトルの次元数。未設定の場合はベクトルインデックスから、新しいインデックスの場合は埋め込みモデルから読み取られます。 | - |
| `spring.ai.vectorstore.neo4j.distance-type` | 使用する距離関数 | `cosine` |
| `spring.ai.vectorstore.neo4j.label` | ドキュメントノードに使用されるラベル | `Document` |
| `spring.ai.vectorstore.neo4j.embedding-property` | 埋め込みの保存に使用されるプロパティ名 | `embedding` |

以下の距離関数が利用可能です:

- `cosine` - デフォルト。ほとんどのユースケースに適しています。
  ベクトル間のコサイン類似度を測定します。
- `euclidean` - ベクトル間のユークリッド距離。
  値が小さいほど類似度が高いことを示します。

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、Neo4j ベクターストアを手動で設定することもできます。
そのためには、プロジェクトに `spring-ai-neo4j-store` を追加する必要があります:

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

Neo4j の `Driver` Bean を作成します。
カスタムドライバーの設定に関する詳細情報については、[Neo4j ドキュメント](https://neo4j.com/docs/java-manual/current/client-applications/)をお読みください。

```java
@Bean
public Driver driver() {
    return GraphDatabase.driver("neo4j://<host>:<bolt-port>",
            AuthTokens.basic("<username>", "<password>"));
}
```

次に、ビルダーパターンを使用して `Neo4jVectorStore` Bean を作成します:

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

// 任意の EmbeddingModel 実装を使用可能
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## アップサートのサポート {#_upsert_support}

`Neo4jVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストア側で埋め込みを計算させる代わりに、他で事前計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むと、テキスト、埋め込み、メタデータが置き換えられ、省略されたメタデータキーは削除されます。
ノードの他のプロパティ、ラベル、リレーションシップは維持されます。
ベクトルのサイズは設定された `embeddingDimension` から取得されるか、ベクトルインデックスの `vector.dimensions` オプションから読み取られるため、埋め込みモデルは呼び出されません。
Neo4j は誤ったサイズのベクトルでもエラーを出さずに保存し、そのノードをインデックスから除外してしまうため、ストアは書き込みを行う前にバッチ全体をチェックし、インデックスを読み取れない場合はアップサートを拒否します。
バッチは単一のトランザクションで書き込まれます。
詳細については、[ユーザー提供の埋め込みの書き込み](../../rag/vector-store/index.md#writing-precomputed-embeddings)を参照してください。

## メタデータフィルタリング {#_metadata_filtering}

Neo4j ストアでも、汎用的でポータブルな[メタデータフィルター](../../rag/vector-store/filters.md)を活用できます。

たとえば、テキスト表現言語を使用できます:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

または、`Filter.Expression` DSL を使用してプログラムで構築することもできます:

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
これらの（ポータブルな）フィルター式は、Neo4j 独自の `WHERE` [フィルター式](https://neo4j.com/developer/cypher/filtering-query-results/)へと自動的に変換されます。
:::

たとえば、以下のポータブルなフィルター式は:

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

Neo4j 独自のフィルター形式に変換されます:

```text
node.`metadata.author` IN ["john","jill"] AND node.`metadata.'article_type'` = "blog"
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Neo4j Vector Store 実装では、`getNativeClient()` メソッドを介して基盤となるネイティブ Neo4j クライアント（`Driver`）へアクセスできます:

```java
Neo4jVectorStore vectorStore = context.getBean(Neo4jVectorStore.class);
Optional<Driver> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Driver driver = nativeClient.get();
    // ネイティブクライアントを使用して Neo4j 固有の操作を実行
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェース経由では公開されていない Neo4j 固有の機能や操作にアクセスできます。