# PGvector

このセクションでは、ドキュメントの埋め込み（embeddings）を保存し、類似度検索を実行するための PGvector `VectorStore` のセットアップ手順について説明します。

[PGvector](https://github.com/pgvector/pgvector) は、機械学習によって生成された埋め込みの保存と検索を可能にする PostgreSQL のオープンソース拡張機能です。完全な最近傍探索と近似最近傍探索の両方を実行できるさまざまな機能を提供します。インデックス作成やクエリ実行など、他の PostgreSQL 機能とシームレスに連携するように設計されています。

## 前提条件 {#_prerequisites}

まず、`vector`、`hstore`、および `uuid-ossp` 拡張機能が有効になっている PostgreSQL インスタンスへのアクセスが必要です。

::: tip
[Docker Compose](../docker-compose.md) または [Testcontainers](../testcontainers.md) を使用して、PGvector データベースを Spring Boot 開発サービスとして実行できます。あるいは、付録の [ローカルでの Postgres/PGVector のセットアップ](#_run_postgres_pgvector_db_locally) で Docker コンテナを使用してローカルに DB をセットアップする方法を説明しています。
:::

スキーマ初期化機能が明示的に有効になっている場合、起動時に `PgVectorStore` は必要なデータベース拡張機能のインストールを試み、存在しない場合はインデックスを含む必要な `vector_store` テーブルを作成します。

オプションとして、以下のように手動で実行することもできます。

```text
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS hstore;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS vector_store (
	id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
	content text,
	metadata json,
	embedding vector(1536) // 1536 is the default embedding dimension
);

CREATE INDEX ON vector_store USING HNSW (embedding vector_cosine_ops);
```

::: tip
異なる次元数を使用している場合は、`1536` を実際の埋め込み次元数に置き換えてください。PGvector は HNSW インデックスに対して最大 2000 次元までサポートしています。
:::

次に、必要に応じて、`PgVectorStore` で保存される埋め込みを生成するための [EmbeddingModel](../embeddings.md#available-implementations) の API キーが必要です。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定（auto-configuration）およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

次に、プロジェクトに PgVectorStore の Spring Boot Starter 依存関係を追加します。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-pgvector</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pgvector'
}
```

ベクターストアの実装は必要なスキーマを自動的に初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定して明示的にオプトインする必要があります。

::: info
これは破壊的変更（breaking change）です。以前のバージョンの Spring AI では、このスキーマ初期化がデフォルトで実行されていました。
:::

また、ベクターストアはドキュメントの埋め込みを計算するために `EmbeddingModel` インスタンスも必要とします。
利用可能な [EmbeddingModel 実装](../embeddings.md#available-implementations) からいずれかを選択できます。

たとえば、[OpenAI EmbeddingModel](../embeddings/openai-embeddings.md) を使用するには、プロジェクトに以下の依存関係を追加します。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
Maven Central やスナップショットリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories) セクションを参照してください。
:::

`PgVectorStore` に接続して設定を行うには、インスタンスへのアクセス詳細情報を提供する必要があります。
Spring Boot の `application.yml` を介してシンプルな設定を提供できます。

```text
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/postgres
    username: postgres
    password: postgres
  ai:
	vectorstore:
	  pgvector:
		index-type: HNSW
		distance-type: COSINE_DISTANCE
		dimensions: 1536
		max-document-batch-size: 10000 # Optional: Maximum number of documents per batch
```

::: tip
[Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose)
または [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers) を介して PGvector を Spring Boot 開発サービスとして実行する場合、URL、ユーザー名、パスワードは Spring Boot によって自動設定されるため、手動で設定する必要はありません。
:::

::: tip
デフォルト値や設定オプションについては、[設定プロパティ](#pgvector-properties) のリストを確認してください。
:::

これで、アプリケーション内で `VectorStore` をオートワイヤして使用できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to PGVector
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 設定プロパティ {#pgvector-properties}

Spring Boot の設定で以下のプロパティを使用して、PGVector ベクターストアをカスタマイズできます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.pgvector.index-type` | 最近傍探索のインデックスタイプ。選択肢は `NONE`（完全最近傍探索）、`IVFFlat`（インデックスがベクトルをリストに分割し、クエリベクトルに最も近いそれらのリストのサブセットを検索。HNSW よりもビルド時間が短くメモリ使用量も少ないが、クエリパフォーマンス（速度と再現率のトレードオフ）は劣る）、`HNSW`（多層グラフを作成。IVFFlat よりもビルド時間が長くメモリ使用量も多いが、クエリパフォーマンス（速度と再現率のトレードオフ）は優れる。IVFFlat のようなトレーニングステップがないため、テーブル内にデータがなくてもインデックスを作成可能）。 | HNSW |
| `spring.ai.vectorstore.pgvector.distance-type` | 探索の距離タイプ。デフォルトは `COSINE_DISTANCE`。ただし、ベクトルが長さ 1 に正規化されている場合は、最高のパフォーマンスを得るために `EUCLIDEAN_DISTANCE` または `NEGATIVE_INNER_PRODUCT` を使用できます。 | COSINE_DISTANCE |
| `spring.ai.vectorstore.pgvector.dimensions` | 埋め込みの次元数。明示的に指定されていない場合、PgVectorStore は提供された `EmbeddingModel` から次元数を取得します。次元数はテーブル作成時に埋め込みカラムに設定されます。次元数を変更する場合は、vector_store テーブルも再作成する必要があります。 | - |
| `spring.ai.vectorstore.pgvector.remove-existing-vector-store-table` | 起動時に既存の `vector_store` テーブルを削除するかどうか。 | false |
| `spring.ai.vectorstore.pgvector.initialize-schema` | 必要なスキーマを初期化するかどうか。 | false |
| `spring.ai.vectorstore.pgvector.schema-name` | ベクターストアのスキーマ名。 | `public` |
| `spring.ai.vectorstore.pgvector.table-name` | ベクターストアのテーブル名。 | `vector_store` |
| `spring.ai.vectorstore.pgvector.schema-validation` | スキーマ名とテーブル名が有効かつ実在するオブジェクトであることを検証する機能を有効にするかどうか。 | false |
| `spring.ai.vectorstore.pgvector.max-document-batch-size` | 単一のバッチで処理するドキュメントの最大数。 | 10000 |
| `spring.ai.vectorstore.pgvector.content-field-name` | ドキュメントのテキストを保存するカラムの名前。 | `content` |
| `spring.ai.vectorstore.pgvector.metadata-field-name` | ドキュメントのメタデータを保存するカラムの名前。 | `metadata` |
| `spring.ai.vectorstore.pgvector.embedding-field-name` | 埋め込みベクトルを保存するカラムの名前。 | `embedding` |

::: tip
カスタムのスキーマ名やテーブル名を設定する場合は、`spring.ai.vectorstore.pgvector.schema-validation=true` を設定してスキーマ検証を有効にすることを検討してください。
これにより名前の正確性が保証され、SQL インジェクション攻撃のリスクが軽減されます。
:::

::: tip
異なるカラム名を持つ既存のテーブルを使用するには、`content-field-name`、`metadata-field-name`、および `embedding-field-name` を設定します。
`id` カラム名は変更できません。
カラム名はクォートされないため PostgreSQL は小文字として扱います。クォートされた大文字小文字混在（mixed-case）の名前で作成されたカラムはサポートされていません。
:::

## メタデータフィルタリング {#_metadata_filtering}

PgVector ストアでは、汎用的でポータブルな [メタデータフィルター](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters) を利用できます。

たとえば、テキスト表現言語を使用できます。

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

または、`Filter.Expression` DSL を使用してプログラムで構築することもできます。

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression(b.and(
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
これらのフィルター式は、効率的なメタデータフィルタリングのために PostgreSQL の JSON パス式に変換されます。
:::

## アップサート（Upsert）のサポート {#_upsert_support}

`PgVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストア側にドキュメントを埋め込み化させる代わりに、別の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むと既存の行が置き換えられるため、不変の ID で再実行しても重複は作成されません。
詳細については、[ユーザー指定の埋め込みの書き込み](./vectordbs.md#writing-precomputed-embeddings) を参照してください。

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、手動で `PgVectorStore` を設定することもできます。
そのためには、プロジェクトに PostgreSQL 接続と `JdbcTemplate` の自動設定の依存関係を追加する必要があります。

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
	<groupId>org.postgresql</groupId>
	<artifactId>postgresql</artifactId>
	<scope>runtime</scope>
</dependency>

<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-pgvector-store</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

アプリケーションで PgVector を設定するには、以下のセットアップを使用できます。

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return PgVectorStore.builder(jdbcTemplate, embeddingModel)
        .dimensions(1536)                    // Optional: defaults to model dimensions or 1536
        .distanceType(COSINE_DISTANCE)       // Optional: defaults to COSINE_DISTANCE
        .indexType(HNSW)                     // Optional: defaults to HNSW
        .initializeSchema(true)              // Optional: defaults to false
        .schemaName("public")                // Optional: defaults to "public"
        .vectorTableName("vector_store")     // Optional: defaults to "vector_store"
        .maxDocumentBatchSize(10000)         // Optional: defaults to 10000
        .contentFieldName("content")       // Optional: defaults to "content"
        .metadataFieldName("metadata")     // Optional: defaults to "metadata"
        .embeddingFieldName("embedding")   // Optional: defaults to "embedding"
        .build();
}
```

## ローカルでの Postgres &amp; PGVector DB の実行 {#_run_postgres_pgvector_db_locally}

```text
docker run -it --rm --name postgres -p 5432:5432 -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres pgvector/pgvector
```

以下のようにしてこのサーバーに接続できます。

```text
psql -U postgres -h localhost -p 5432
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

PGVector Store の実装では、`getNativeClient()` メソッドを介して基盤となるネイティブ JDBC クライアント（`JdbcTemplate`）へのアクセスを提供します。

```java
PgVectorStore vectorStore = context.getBean(PgVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // Use the native client for PostgreSQL-specific operations
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェース経由では公開されていない PostgreSQL 固有の機能や操作にアクセスできます。