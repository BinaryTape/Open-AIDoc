# PGvector

このセクションでは、ドキュメントの埋め込み（embedding）を保存し、類似度検索を実行するための PGvector `VectorStore` のセットアップ手順を説明します。

[PGvector](https://github.com/pgvector/pgvector) は、機械学習によって生成された埋め込みの保存と検索を可能にする PostgreSQL のオープンソース拡張機能です。
完全な最近傍探索および近似最近傍探索の両方を実行できるさまざまな機能を提供します。
インデックス作成やクエリを含む、他の PostgreSQL 機能とシームレスに連携するように設計されています。

## 前提条件 {#_prerequisites}

まず、`vector`、`hstore`、および `uuid-ossp` 拡張機能が有効になっている PostgreSQL インスタンスへのアクセスが必要です。

::: tip
[Docker Compose](../../evaluation/docker-compose.md) または [Testcontainers](../../evaluation/testcontainers.md) を使用して、PGvector データベースを Spring Boot 開発サービスとして実行できます。
あるいは、[Postgres &amp; PGVector DB をローカルで実行する](#_run_postgres_pgvector_db_locally) の付録で、Docker コンテナを使用してローカルに DB をセットアップする方法を説明しています。
:::

スキーマ初期化機能が明示的に有効になっている状態で起動すると、`PgVectorStore` は必要なデータベース拡張機能のインストールを試み、存在しない場合はインデックスを含む必要な `vector_store` テーブルを作成します。

必要に応じて、次のように手動で行うこともできます。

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
別の次元数を使用している場合は、`1536` を実際の埋め込み次元数に置き換えてください。
PGvector は HNSW インデックスで最大 2000 次元までサポートしています。
:::

次に、必要に応じて、`PgVectorStore` に保存される埋め込みを生成するための [EmbeddingModel](../../models/embeddings.md#available-implementations) の API キーが必要です。

## 自動構成 {#_auto_configuration}

次に、プロジェクトに PgVectorStore の Boot Starter 依存関係を追加します。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-pgvector</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pgvector'
}
```

ベクターストアの実装は必要なスキーマを自動的に初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定してオプトインする必要があります。

::: info
スキーマの初期化はオプトインです。
`initialize-schema` プロパティと `initializeSchema` ビルダーオプションのデフォルト値は、いずれも `false` です。
:::

また、ベクターストアにはドキュメントの埋め込みを計算するための `EmbeddingModel` インスタンスが必要です。
利用可能な [EmbeddingModel の実装](../../models/embeddings.md#available-implementations) からいずれかを選択できます。

たとえば、[OpenAI EmbeddingModel](../models/openai/embeddings.md) を使用するには、次の依存関係をプロジェクトに追加します。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係管理](../../get-started/project-setup.md#dependency-management) セクションを参照してください。
ビルドファイルに Maven Central や Snapshot リポジトリを追加するには、[アーティファクトリポジトリ](../../get-started/project-setup.md#artifact-repositories) セクションを参照してください。
:::

`PgVectorStore` に接続して設定するには、インスタンスへのアクセス詳細情報を提供する必要があります。
Spring Boot の `application.yml` を使用して簡単な設定を行うことができます。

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
[Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose) または [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers) を介して PGvector を Spring Boot 開発サービスとして実行する場合、URL、ユーザー名、パスワードは Spring Boot によって自動構成されるため、設定する必要はありません。
:::

::: tip
デフォルト値と設定オプションについては、[構成プロパティ](#pgvector-properties) のリストを確認してください。
:::

これで、アプリケーション内で `VectorStore` をインジェクション（auto-wire）して使用できるようになります。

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

### 構成プロパティ {#pgvector-properties}

Spring Boot の構成で次のプロパティを使用して、PGVector ベクターストアをカスタマイズできます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.pgvector.index-type` | 最近傍探索のインデックスタイプ。選択肢は `NONE` - 完全な最近傍探索、`IVFFlat` - ベクトルをリストに分割し、クエリベクトルに最も近いリストのサブセットを検索するインデックス。HNSW よりも構築時間が短くメモリ消費量も少ないですが、クエリパフォーマンス（速度と再現率のトレードオフの観点）は低くなります。`HNSW` - 多層グラフを作成します。IVFFlat よりも構築時間が長くメモリを多く消費しますが、クエリパフォーマンス（速度と再現率のトレードオフの観点）が優れています。IVFFlat のようなトレーニングステップがないため、テーブルにデータがない状態でもインデックスを作成できます。 | HNSW |
| `spring.ai.vectorstore.pgvector.distance-type` | 探索距離のタイプ。デフォルトは `COSINE_DISTANCE` です。ただし、ベクトルが長さ 1 に正規化されている場合は、最高のパフォーマンスを得るために `EUCLIDEAN_DISTANCE` または `NEGATIVE_INNER_PRODUCT` を使用できます。 | COSINE_DISTANCE |
| `spring.ai.vectorstore.pgvector.dimensions` | 埋め込みの次元数。明示的に指定されていない場合、PgVectorStore は提供された `EmbeddingModel` から次元数を取得します。次元数はテーブル作成時に embedding カラムに設定されます。次元数を変更する場合は、vector_store テーブルも再作成する必要があります。 | - |
| `spring.ai.vectorstore.pgvector.remove-existing-vector-store-table` | 起動時に既存の `vector_store` テーブルを削除するかどうか。 | false |
| `spring.ai.vectorstore.pgvector.initialize-schema` | 必要なスキーマを初期化するかどうか。 | false |
| `spring.ai.vectorstore.pgvector.schema-name` | ベクターストアのスキーマ名。 | `public` |
| `spring.ai.vectorstore.pgvector.table-name` | ベクターストアのテーブル名。 | `vector_store` |
| `spring.ai.vectorstore.pgvector.schema-validation` | スキーマ名およびテーブル名の検証を有効にし、それらが有効かつ既存のオブジェクトであることを確認するかどうか。 | false |
| `spring.ai.vectorstore.pgvector.max-document-batch-size` | 1 つのバッチで処理するドキュメントの最大数。 | 10000 |
| `spring.ai.vectorstore.pgvector.content-field-name` | ドキュメントのテキストを格納するカラムの名前。 | `content` |
| `spring.ai.vectorstore.pgvector.metadata-field-name` | ドキュメントのメタデータを格納するカラムの名前。 | `metadata` |
| `spring.ai.vectorstore.pgvector.embedding-field-name` | 埋め込みベクトルを格納するカラムの名前。 | `embedding` |

::: tip
カスタムのスキーマ名やテーブル名を設定する場合は、`spring.ai.vectorstore.pgvector.schema-validation=true` を設定してスキーマ検証を有効にすることを検討してください。
これにより名前の正確性が保証され、SQL インジェクション攻撃のリスクが低減されます。
:::

::: tip
カラム名が異なる既存のテーブルを使用するには、`content-field-name`、`metadata-field-name`、および `embedding-field-name` を設定します。
`id` カラム名は変更できません。
カラム名はクォートされないため、PostgreSQL では小文字として扱われます。引用符で囲んで大文字小文字混在で作成されたカラム名はサポートされていません。
:::

## メタデータフィルタリング {#_metadata_filtering}

PgVector ストアでは、汎用的で移植性のある [メタデータフィルター](../../rag/vector-store/filters.md) を活用できます。

たとえば、テキスト式言語を使用できます。

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

または、`Filter.Expression` DSL を使用してプログラムで記述できます。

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

## Upsert のサポート {#_upsert_support}

`PgVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストアに埋め込みを計算させる代わりに、別の場所で計算した埋め込みと一緒にドキュメントを書き込むことができます。
同じ id で再度書き込むと既存の行が置き換えられるため、不変の id で再実行しても重複が作成されることはありません。
詳細については、[事前計算された埋め込みの書き込み](../../rag/vector-store/index.md#writing-precomputed-embeddings) を参照してください。

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用する代わりに、手動で `PgVectorStore` を構成することもできます。
これを行うには、PostgreSQL 接続と `JdbcTemplate` 自動構成の依存関係をプロジェクトに追加する必要があります。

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係管理](../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

アプリケーションで PgVector を構成するには、次のセットアップを使用できます。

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

## Postgres &amp; PGVector DB をローカルで実行する {#_run_postgres_pgvector_db_locally}

```text
docker run -it --rm --name postgres -p 5432:5432 -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres pgvector/pgvector
```

このサーバーには次のように接続できます。

```text
psql -U postgres -h localhost -p 5432
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

PGVector Store の実装は、`getNativeClient()` メソッドを通じて基盤のネイティブ JDBC クライアント（`JdbcTemplate`）へのアクセスを提供します。

```java
PgVectorStore vectorStore = context.getBean(PgVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // Use the native client for PostgreSQL-specific operations
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェースでは公開されていない PostgreSQL 固有の機能や操作にアクセスできます。