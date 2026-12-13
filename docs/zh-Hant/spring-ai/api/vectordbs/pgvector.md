# PGvector

本節將引導你設定 PGvector `VectorStore`，以儲存文件嵌入向量 (embeddings) 並執行相似度搜尋。

[PGvector](https://github.com/pgvector/pgvector) 是 PostgreSQL 的開源擴充套件，支援儲存並搜尋機器學習產生的嵌入向量。它提供多種功能，讓使用者能夠識別精確與近似最近鄰 (nearest neighbors)。其設計旨在與其他 PostgreSQL 功能（包含索引與查詢）無縫協作。

## 先決條件 {#_prerequisites}

首先，你需要能夠存取已啟用 `vector`、`hstore` 和 `uuid-ossp` 擴充套件的 PostgreSQL 執行個體。

::: tip
你可以透過 [Docker Compose](../docker-compose.md) 或 [Testcontainers](../testcontainers.md) 將 PGvector 資料庫作為 Spring Boot 開發服務執行。或者，[在本機設定 Postgres/PGVector](#_run_postgres_pgvector_db_locally) 附錄展示了如何使用 Docker 容器在本機設定資料庫。
:::

在啟動時，若明確啟用了架構初始化功能，`PgVectorStore` 將嘗試安裝所需的資料庫擴充套件，並建立所需的 `vector_store` 資料表及其索引（如果尚不存在）。

或者，你也可以手動執行此操作，如下所示：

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
如果你使用的是不同的維度，請將 `1536` 替換為實際的嵌入維度。PGvector 的 HNSW 索引最多支援 2000 個維度。
:::

接下來（如有需要），需要提供 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `PgVectorStore` 儲存的嵌入向量。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置與 Starter 模組的構件名稱發生了重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

接著將 PgVectorStore Boot Starter 相依性新增至你的專案：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-pgvector</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pgvector'
}
```

向量儲存庫實作可以為你初始化所需的架構，但你必須主動選擇啟用：可以在適當的建構函式中指定 `initializeSchema` 布林值，或是在 `application.properties` 檔案中設定 `…initialize-schema=true`。

::: info
這是一項破壞性變更 (breaking change)！在早期版本的 Spring AI 中，此架構初始化預設會執行。
:::

向量儲存庫還需要一個 `EmbeddingModel` 執行個體來計算文件的嵌入向量。
你可以選取可用的 [EmbeddingModel 實作](../embeddings.md#available-implementations)之一。

例如，若要使用 [OpenAI EmbeddingModel](../embeddings/openai-embeddings.md)，請將以下相依性新增至專案：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建置檔案：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案。
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)小節，將 Maven Central 及/或 Snapshot 儲存庫新增至你的建置檔案。
:::

若要連線並配置 `PgVectorStore`，你需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡單的配置。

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
如果你透過 [Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose) 或 [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers) 將 PGvector 作為 Spring Boot 開發服務執行，則不需要配置 URL、使用者名稱和密碼，因為 Spring Boot 會自動配置它們。
:::

::: tip
請查看[配置屬性](#pgvector-properties)清單，以了解預設值和配置選項。
:::

現在你可以在應用程式中自動裝配 (auto-wire) `VectorStore` 並開始使用它：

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

### 配置屬性 {#pgvector-properties}

你可以在 Spring Boot 配置中使用下列屬性來自訂 PGVector 向量儲存庫。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.pgvector.index-type` | 最近鄰搜尋索引類型。選項包括 `NONE` - 精確最近鄰搜尋；`IVFFlat` - 索引將向量分成多個清單，然後搜尋與查詢向量最接近的清單子集。與 HNSW 相比，其建置時間更快且使用的記憶體更少，但查詢效能較低（就速度與召回率的權衡而言）。`HNSW` - 建立多層圖。與 IVFFlat 相比，其建置時間較慢且使用的記憶體較多，但查詢效能更佳（就速度與召回率的權衡而言）。它沒有像 IVFFlat 那樣的定型步驟，因此可以在資料表中沒有任何資料的情況下建立索引。 | HNSW |
| `spring.ai.vectorstore.pgvector.distance-type` | 搜尋距離類型。預設為 `COSINE_DISTANCE`。但若向量已正規化為長度 1，可以使用 `EUCLIDEAN_DISTANCE` 或 `NEGATIVE_INNER_PRODUCT` 以獲得最佳效能。 | COSINE_DISTANCE |
| `spring.ai.vectorstore.pgvector.dimensions` | 嵌入向量維度。若未明確指定，PgVectorStore 將從提供的 `EmbeddingModel` 獲取維度。維度會在建立資料表時設定至嵌入欄位。如果你變更了維度，也必須重新建立 vector_store 資料表。 | - |
| `spring.ai.vectorstore.pgvector.remove-existing-vector-store-table` | 啟動時刪除現有的 `vector_store` 資料表。 | false |
| `spring.ai.vectorstore.pgvector.initialize-schema` | 是否初始化所需的架構 | false |
| `spring.ai.vectorstore.pgvector.schema-name` | 向量儲存庫架構名稱 | `public` |
| `spring.ai.vectorstore.pgvector.table-name` | 向量儲存庫資料表名稱 | `vector_store` |
| `spring.ai.vectorstore.pgvector.schema-validation` | 啟用架構與資料表名稱驗證，確保它們是有效且存在的物件。 | false |
| `spring.ai.vectorstore.pgvector.max-document-batch-size` | 單一批次處理的最大文件數量。 | 10000 |
| `spring.ai.vectorstore.pgvector.content-field-name` | 儲存文件文字的欄位名稱。 | `content` |
| `spring.ai.vectorstore.pgvector.metadata-field-name` | 儲存文件元資料的欄位名稱。 | `metadata` |
| `spring.ai.vectorstore.pgvector.embedding-field-name` | 儲存嵌入向量的欄位名稱。 | `embedding` |

::: tip
如果你配置了自訂架構及/或資料表名稱，建議透過設定 `spring.ai.vectorstore.pgvector.schema-validation=true` 來啟用架構驗證。
這可確保名稱的正確性，並降低 SQL 注入攻擊的風險。
:::

::: tip
若要使用欄位名稱不同的現有資料表，請設定 `content-field-name`、`metadata-field-name` 和 `embedding-field-name`。
`id` 欄位名稱無法變更。
欄位名稱不會加上引號，因此 PostgreSQL 會將其視為小寫，且不支援以加引號的大小寫混合名稱建立的欄位。
:::

## 元資料篩選 {#_metadata_filtering}

你可以在 PgVector 儲存庫中使用通用且具可攜性的[元資料篩選器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或是透過程式碼使用 `Filter.Expression` DSL：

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
這些篩選運算式會轉換為 PostgreSQL JSON 路徑運算式，以實現高效率的元資料篩選。
:::

## Upsert 支援 {#_upsert_support}

`PgVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以將文件與在別處計算好的嵌入向量一起寫入，而不需要由儲存庫來為它們計算嵌入。
再次寫入相同的 ID 將會取代現有資料列，因此使用固定 ID 重新執行不會產生重複資料。
詳情請參閱[寫入使用者提供的嵌入向量](./vectordbs.md#writing-precomputed-embeddings)。

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，你也可以手動配置 `PgVectorStore`。
為此，你需要在專案中新增 PostgreSQL 連線和 `JdbcTemplate` 自動配置相依性：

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
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案。
:::

若要在應用程式中配置 PgVector，你可以使用下列設定：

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

## 在本機執行 Postgres &amp; PGVector 資料庫 {#_run_postgres_pgvector_db_locally}

```text
docker run -it --rm --name postgres -p 5432:5432 -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres pgvector/pgvector
```

你可以像這樣連線到此伺服器：

```text
psql -U postgres -h localhost -p 5432
```

## 存取原生用戶端 {#_accessing_the_native_client}

PGVector Store 實作透過 `getNativeClient()` 方法提供了對底層原生 JDBC 用戶端 (`JdbcTemplate`) 的存取：

```java
PgVectorStore vectorStore = context.getBean(PgVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // Use the native client for PostgreSQL-specific operations
}
```

原生用戶端可讓您存取 PostgreSQL 特有的功能與操作，這些功能可能未透過 `VectorStore` 介面公開。