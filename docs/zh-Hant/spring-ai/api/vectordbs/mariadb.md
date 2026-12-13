# MariaDB Vector Store

本節將引導你設定 `MariaDBVectorStore`，以儲存文件嵌入 (document embeddings) 並執行相似度搜尋。

[MariaDB Vector](https://mariadb.org/projects/mariadb-vector/) 是 MariaDB 11.7 的一部分，能夠儲存並搜尋機器學習產生的嵌入。
它使用向量索引提供高效的向量相似度搜尋功能，同時支援餘弦相似度與歐幾里得距離度量。

## 先決條件 {#_prerequisites}

- 正在執行的 MariaDB (11.7+) 執行個體。提供以下選項：

  - [Docker](https://hub.docker.com/_/mariadb) 映像
  - [MariaDB Server](https://mariadb.org/download/)
  - [MariaDB SkySQL](https://mariadb.com/products/skysql/)

- 如果需要，用於 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `MariaDBVectorStore` 儲存的嵌入。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置、starter 模組的構件名稱發生了重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 MariaDB Vector Store 提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mariadb</artifactId>
</dependency>
```

或新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mariadb'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案中。
:::

向量儲存庫實作可以為你初始化所需的架構，但你必須透過在適當的建構函式中指定 `initializeSchema` 布林值，或在 `application.properties` 檔案中設定 `…initialize-schema=true` 來主動啟用。

::: info
這是一項重大變更！在舊版 Spring AI 中，此架構初始化是預設進行的。
:::

此外，你還需要一個已配置好的 `EmbeddingModel` Bean。
更多資訊請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 小節。

例如，若要使用 [OpenAI EmbeddingModel](../embeddings/openai-embeddings.md)，請新增以下相依性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)小節，將 Maven Central 及／或 Snapshot 存儲庫新增至你的建置檔案中。
:::

現在你可以在應用程式中自動裝配 (auto-wire) `MariaDBVectorStore`：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 MariaDB
vectorStore.add(documents);

// 擷取與查詢相似的文件
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#mariadbvector-properties}

若要連線至 MariaDB 並使用 `MariaDBVectorStore`，你需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡單的配置：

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
如果你透過 [Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose)
或 [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers) 將 MariaDB Vector 作為 Spring Boot 開發服務執行，
則不需要配置 URL、使用者名稱和密碼，因為它們會由 Spring Boot 自動配置。
:::

以 `spring.ai.vectorstore.mariadb.*` 開頭的屬性用於配置 `MariaDBVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.mariadb.initialize-schema` | 是否初始化所需的架構 | `false` |
| `spring.ai.vectorstore.mariadb.distance-type` | 搜尋距離類型。使用 `COSINE`（預設）或 `EUCLIDEAN`。如果向量已正規化至長度 1，可以使用 `EUCLIDEAN` 以獲得最佳效能。 | `COSINE` |
| `spring.ai.vectorstore.mariadb.dimensions` | 嵌入維度。若未明確指定，將從提供的 `EmbeddingModel` 擷取維度。 | `1536` |
| `spring.ai.vectorstore.mariadb.remove-existing-vector-store-table` | 在啟動時刪除現有的向量儲存庫資料表。 | `false` |
| `spring.ai.vectorstore.mariadb.schema-name` | 向量儲存庫架構名稱 | `null` |
| `spring.ai.vectorstore.mariadb.table-name` | 向量儲存庫資料表名稱 | `vector_store` |
| `spring.ai.vectorstore.mariadb.schema-validation` | 啟用架構與資料表名稱驗證，確保它們是有效且存在的物件。 | `false` |

::: tip
如果你配置了自訂架構及／或資料表名稱，請考慮透過設定 `spring.ai.vectorstore.mariadb.schema-validation=true` 來啟用架構驗證。
這可確保名稱的正確性並降低 SQL 注入攻擊的風險。
:::

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，你也可以手動配置 MariaDB 向量儲存庫。
為此，你需要將以下相依性新增至專案中：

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
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案中。
:::

接著使用 builder 模式建立 `MariaDBVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return MariaDBVectorStore.builder(jdbcTemplate, embeddingModel)
        .dimensions(1536)                      // 選用：預設為 1536
        .distanceType(MariaDBDistanceType.COSINE) // 選用：預設為 COSINE
        .schemaName("mydb")                    // 選用：預設為 null
        .vectorTableName("custom_vectors")     // 選用：預設為 "vector_store"
        .contentFieldName("text")             // 選用：預設為 "content"
        .embeddingFieldName("embedding")      // 選用：預設為 "embedding"
        .idFieldName("doc_id")                // 選用：預設為 "id"
        .metadataFieldName("meta")           // 選用：預設為 "metadata"
        .initializeSchema(true)               // 選用：預設為 false
        .schemaValidation(true)              // 選用：預設為 false
        .removeExistingVectorStoreTable(false) // 選用：預設為 false
        .maxDocumentBatchSize(10000)         // 選用：預設為 10000
        .build();
}

// 這可以是任何 EmbeddingModel 實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 支援 {#_upsert_support}

`MariaDBVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以將文件與在其他地方計算出的嵌入一起寫入，而不需要由儲存庫來為它們產生嵌入。
再次寫入相同的 id 會取代現有資料列的內容、元資料和嵌入，因此使用穩定的 id 重新執行不會產生重複項目。
id 欄位為 `UUID`，因此 id 必須是 UUID。
向量大小取自已配置的 `dimensions` 或從現有嵌入欄位的 `VECTOR(n)` 型別讀取，因此不會呼叫嵌入模型。
對具有向量索引的資料表進行並行寫入可能會因 MariaDB 死結錯誤而失敗，即使是不同的 id 也可能發生，因此請重試以此方式失敗的寫入操作。
詳情請參閱[寫入使用者提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

## 元資料篩選 {#_metadata_filtering}

你可以在 MariaDB Vector 儲存庫中使用通用且可攜的[元資料篩選器](./vectordbs.md#metadata-filters)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或以程式設計方式使用 `Filter.Expression` DSL：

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
這些篩選運算式會自動轉換為等效的 MariaDB JSON path 運算式。
:::

## 相似度分數 {#_similarity_scores}

MariaDB Vector Store 會自動為相似度搜尋傳回的文件計算相似度分數。
這些分數提供了一個正規化的度量標準，用以衡量每份文件與搜尋查詢的相符程度。

### 分數計算 {#_score_calculation}

相似度分數使用公式 `score = 1.0 - distance` 計算，其中：

- 分數 (Score)：介於 `0.0` 到 `1.0` 之間的值，其中 `1.0` 表示完全相似，`0.0` 表示完全不相似
- 距離 (Distance)：使用配置的距離類型（`COSINE` 或 `EUCLIDEAN`）計算出的原始距離值

這表示距離較小（較相似）的文件將具有較高的分數，使結果更易於直觀解讀。

### 存取分數 {#_accessing_scores}

你可以透過 `getScore()` 方法存取每份文件的相似度分數：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(5)
        .build());

for (Document doc : results) {
    double score = doc.getScore();  // 介於 0.0 到 1.0 之間的值
    System.out.println("Document: " + doc.getText());
    System.out.println("Similarity Score: " + score);
}
```

### 搜尋結果排序 {#_search_results_ordering}

搜尋結果會自動按相似度分數降冪排序（最高分在前）。
這確保了最相關的文件會顯示在結果的最頂部。

### 距離元資料 {#_distance_metadata}

除了相似度分數之外，原始距離值仍保留在文件的元資料中：

```java
for (Document doc : results) {
    double score = doc.getScore();
    float distance = (Float) doc.getMetadata().get("distance");

    System.out.println("Score: " + score + ", Distance: " + distance);
}
```

### 相似度門檻 {#_similarity_threshold}

在搜尋請求中使用相似度門檻時，請將門檻指定為分數值（`0.0` 到 `1.0`），而非距離：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(10)
        .similarityThreshold(0.8)  // 僅傳回分數 >= 0.8 的文件
        .build());
```

這使得門檻值一致且直觀——數值越高代表搜尋限制越嚴格，僅傳回高度相似的文件。

## 存取原生用戶端 {#_accessing_the_native_client}

MariaDB Vector Store 實作透過 `getNativeClient()` 方法提供了對底層原生 JDBC 用戶端 (`JdbcTemplate`) 的存取：

```java
MariaDBVectorStore vectorStore = context.getBean(MariaDBVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // 使用原生用戶端執行 MariaDB 特有的操作
}
```

原生用戶端讓你可以存取可能未透過 `VectorStore` 介面公開的 MariaDB 特有功能與操作。