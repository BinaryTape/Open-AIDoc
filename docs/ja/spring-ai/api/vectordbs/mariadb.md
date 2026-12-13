# MariaDB Vector Store

このセクションでは、ドキュメントの埋め込み（Embedding）を保存し、類似度検索を実行するための `MariaDBVectorStore` のセットアップ手順について説明します。

[MariaDB Vector](https://mariadb.org/projects/mariadb-vector/) は MariaDB 11.7 の一部であり、機械学習によって生成された埋め込みの保存と検索を可能にします。
ベクトルインデックスを使用して効率的なベクトル類似度検索機能を提供し、コサイン類似度とユークリッド距離の両方のメトリクスをサポートしています。

## 前提条件 {#_prerequisites}

- 稼働中の MariaDB（11.7+）インスタンス。以下のオプションが利用可能です:

  - [Docker](https://hub.docker.com/_/mariadb) イメージ
  - [MariaDB Server](https://mariadb.org/download/)
  - [MariaDB SkySQL](https://mariadb.com/products/skysql/)

- 必要に応じて、`MariaDBVectorStore` で保存される埋め込みを生成するための [EmbeddingModel](../embeddings.md#available-implementations) の API キー。

## 自動設定（Auto-Configuration） {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、MariaDB Vector Store 向けの Spring Boot 自動設定を提供しています。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mariadb</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mariadb'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理（Dependency Management）](../../getting-started.md#dependency-management)セクションを参照してください。
:::

ベクトルストアの実装は、必要なスキーマを自動的に初期化できますが、適切なコンストラクタで `initializeSchema` のブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定してオプトイン（明示的な有効化）する必要があります。

::: info
これは破壊的変更（breaking change）です！Spring AI の以前のバージョンでは、このスキーマの初期化はデフォルトで実行されていました。
:::

さらに、設定済みの `EmbeddingModel` Bean が必要になります。
詳細については、[EmbeddingModel](../embeddings.md#available-implementations) セクションを参照してください。

たとえば、[OpenAI EmbeddingModel](../embeddings/openai-embeddings.md) を使用するには、以下の依存関係を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
ビルドファイルに Maven Central やスナップショットリポジトリを追加するには、[アーティファクトリポジトリ（Artifact Repositories）](../../getting-started.md#artifact-repositories)セクションを参照してください。
:::

これで、アプリケーション内で `MariaDBVectorStore` を自動配線（auto-wire）できるようになります:

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// ドキュメントを MariaDB に追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 設定プロパティ {#mariadbvector-properties}

MariaDB に接続して `MariaDBVectorStore` を使用するには、インスタンスのアクセス詳細を提供する必要があります。
Spring Boot の `application.yml` を使用して、シンプルな設定を提供できます:

```yaml
spring:
  datasource:
    url: jdbc:mariadb://localhost/db
    username: myUser
    password: myPassword
  ai:
    vectorstore:
      mariadb:
        initialize-schema: true
        distance-type: COSINE
        dimensions: 1536
```

::: tip
[Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose)
または [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers) を介して MariaDB Vector を Spring Boot の開発サービス（dev service）として実行する場合、
URL、ユーザー名、パスワードは Spring Boot によって自動設定されるため、これらを構成する必要はありません。
:::

`spring.ai.vectorstore.mariadb.*` で始まるプロパティは、`MariaDBVectorStore` の構成に使用されます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.mariadb.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.mariadb.distance-type` | 検索距離のタイプ。`COSINE`（デフォルト）または `EUCLIDEAN` を使用します。ベクトルが長さ1に正規化されている場合、パフォーマンスを最大化するために `EUCLIDEAN` を使用できます。 | `COSINE` |
| `spring.ai.vectorstore.mariadb.dimensions` | 埋め込みの次元数。明示的に指定されていない場合、提供された `EmbeddingModel` から次元数を取得します。 | `1536` |
| `spring.ai.vectorstore.mariadb.remove-existing-vector-store-table` | 起動時に既存のベクトルストアテーブルを削除します。 | `false` |
| `spring.ai.vectorstore.mariadb.schema-name` | ベクトルストアのスキーマ名 | `null` |
| `spring.ai.vectorstore.mariadb.table-name` | ベクトルストアのテーブル名 | `vector_store` |
| `spring.ai.vectorstore.mariadb.schema-validation` | スキーマ名とテーブル名が有効で既存のオブジェクトであることを確認するための検証を有効にします。 | `false` |

::: tip
カスタムスキーマやテーブル名を設定する場合は、`spring.ai.vectorstore.mariadb.schema-validation=true` を設定してスキーマ検証を有効にすることを検討してください。
これにより、名前の正確性が保証され、SQLインジェクション攻撃のリスクが低減します。
:::

## 手動設定（Manual Configuration） {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、MariaDB ベクトルストアを手動で構成することもできます。
そのためには、プロジェクトに以下の依存関係を追加する必要があります:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
    <groupId>org.mariadb.jdbc</groupId>
    <artifactId>mariadb-java-client</artifactId>
    <scope>runtime</scope>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mariadb-store</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理（Dependency Management）](../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、ビルダーパターンを使用して `MariaDBVectorStore` Bean を作成します:

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return MariaDBVectorStore.builder(jdbcTemplate, embeddingModel)
        .dimensions(1536)                      // オプション: デフォルトは 1536
        .distanceType(MariaDBDistanceType.COSINE) // オプション: デフォルトは COSINE
        .schemaName("mydb")                    // オプション: デフォルトは null
        .vectorTableName("custom_vectors")     // オプション: デフォルトは "vector_store"
        .contentFieldName("text")             // オプション: デフォルトは "content"
        .embeddingFieldName("embedding")      // オプション: デフォルトは "embedding"
        .idFieldName("doc_id")                // オプション: デフォルトは "id"
        .metadataFieldName("meta")           // オプション: デフォルトは "metadata"
        .initializeSchema(true)               // オプション: デフォルトは false
        .schemaValidation(true)              // オプション: デフォルトは false
        .removeExistingVectorStoreTable(false) // オプション: デフォルトは false
        .maxDocumentBatchSize(10000)         // オプション: デフォルトは 10000
        .build();
}

// これは任意の EmbeddingModel 実装でかまいません
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## アップサート（Upsert）のサポート {#_upsert_support}

`MariaDBVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストアにドキュメントを埋め込ませる代わりに、別の場所で計算した埋め込みと一緒にドキュメントを書き込むことができます。
同じ ID を再度書き込むと、既存の行のコンテンツ、メタデータ、および埋め込みが置き換えられるため、不変の（安定した）ID を使用して再実行しても重複は作成されません。
ID カラムは `UUID` であるため、ID は UUID である必要があります。
ベクトルサイズは設定された `dimensions` から取得されるか、既存の埋め込みカラムの `VECTOR(n)` 型から読み取られるため、埋め込みモデルは呼び出されません。
ベクトルインデックスを持つテーブルへの同時書き込みは、異なる ID であっても MariaDB のデッドロックエラーで失敗することがあるため、このように失敗した書き込みは再試行してください。
詳細については、[ユーザー提供の埋め込みの書き込み（Writing User-Supplied Embeddings）](./vectordbs.md#writing-precomputed-embeddings)を参照してください。

## メタデータフィルタリング {#_metadata_filtering}

MariaDB Vector ストアでは、汎用的でポータブルな[メタデータフィルター](./vectordbs.md#metadata-filters)を活用できます。

たとえば、テキスト式言語を使用できます:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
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
これらのフィルター式は、同等の MariaDB JSON パス式に自動的に変換されます。
:::

## 類似度スコア {#_similarity_scores}

MariaDB Vector Store は、類似度検索から返されたドキュメントの類似度スコアを自動的に計算します。
これらのスコアは、各ドキュメントが検索クエリとどの程度一致しているかを正規化して測定した値を提供します。

### スコアの計算 {#_score_calculation}

類似度スコアは、式 `score = 1.0 - distance` を使用して計算されます。ここで:

- Score: `0.0` から `1.0` までの値で、`1.0` は完全な類似性を示し、`0.0` は類似性がないことを示します
- Distance: 設定された距離タイプ（`COSINE` または `EUCLIDEAN`）を使用して計算された生の距離値

これは、距離が小さい（より類似している）ドキュメントほど高いスコアを持つことを意味し、結果の解釈をより直感的なものにします。

### スコアへのアクセス {#_accessing_scores}

`getScore()` メソッドを介して、各ドキュメントの類似度スコアにアクセスできます:

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(5)
        .build());

for (Document doc : results) {
    double score = doc.getScore();  // 0.0 から 1.0 の値
    System.out.println("Document: " + doc.getText());
    System.out.println("Similarity Score: " + score);
}
```

### 検索結果の順序 {#_search_results_ordering}

検索結果は、類似度スコアの降順（最も高いスコアが先頭）で自動的に並べ替えられます。
これにより、最も関連性の高いドキュメントが結果の先頭に表示されます。

### 距離メタデータ {#_distance_metadata}

類似度スコアに加えて、生の距離値もドキュメントのメタデータで引き続き利用可能です:

```java
for (Document doc : results) {
    double score = doc.getScore();
    float distance = (Float) doc.getMetadata().get("distance");

    System.out.println("Score: " + score + ", Distance: " + distance);
}
```

### 類似度しきい値 {#_similarity_threshold}

検索リクエストで類似度しきい値を使用する場合は、距離ではなくスコア値（`0.0` から `1.0`）としてしきい値を指定します:

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(10)
        .similarityThreshold(0.8)  // スコアが 0.8 以上のドキュメントのみを返す
        .build());
```

これにより、しきい値の一貫性と直感性が維持されます。値が大きいほど検索が厳格になり、類似度の高いドキュメントのみが返されるようになります。

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

MariaDB Vector Store の実装では、`getNativeClient()` メソッドを介して基盤となるネイティブの JDBC クライアント（`JdbcTemplate`）へのアクセスを提供します:

```java
MariaDBVectorStore vectorStore = context.getBean(MariaDBVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // MariaDB 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェースを介して公開されていない可能性がある、MariaDB 固有の機能や操作にアクセスできます。