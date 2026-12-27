# MariaDB Vector Store

本節將逐步引導您設定 `MariaDBVectorStore`，以儲存文件嵌入向量 (embeddings) 並執行相似度搜尋。

[MariaDB Vector](https://mariadb.org/projects/mariadb-vector/) 是 MariaDB 11.7 的一部分，能夠儲存與搜尋由機器學習產生的嵌入向量。
它利用向量索引提供高效的向量相似度搜尋功能，同時支援餘弦相似度 (cosine similarity) 與歐氏距離 (Euclidean distance) 度量。

## 先決條件 {#_prerequisites}

- 正在執行的 MariaDB (11.7+) 執行個體。
  可使用以下選項：

  - [Docker](https://hub.docker.com/_/mariadb) 映像
  - [MariaDB Server](https://mariadb.org/download/)
  - [MariaDB SkySQL](https://mariadb.com/products/skysql/)

- 如有需要，請準備用於 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 金鑰，以產生儲存在 `MariaDBVectorStore` 中的嵌入向量。

## 自動配置 {#_auto_configuration}

Spring AI 為 MariaDB Vector Store 提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mariadb</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 組建檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mariadb'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，以將 Spring AI BOM 新增至您的組建檔案中。
:::

向量存放庫實作可以為您初始化所需的架構，但您必須明確選擇加入 (opt-in)，方法是在相應的建構函式中指定 `initializeSchema` 布林值，或是在 `application.properties` 檔案中設定 `…initialize-schema=true`。

::: info
架構初始化為可選加入 (opt-in)。
`initialize-schema` 屬性與 `initializeSchema` 建構器選項預設皆為 `false`。
:::

此外，您還需要一個已配置的 `EmbeddingModel` Bean。
若要了解更多資訊，請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 小節。

例如，若要使用 [OpenAI EmbeddingModel](../models/openai/embeddings.md)，請新增以下相依性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)小節，以將 Maven Central 和/或 Snapshot 存放庫新增至您的組建檔案中。
:::

現在您可以在應用程式中自動裝配 (auto-wire) `MariaDBVectorStore`：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 MariaDB
vectorStore.add(documents);

// 檢索與查詢相似的文件
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#mariadbvector-properties}

若要連線至 MariaDB 並使用 `MariaDBVectorStore`，您需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡易的配置：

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
如果您透過 [Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose) 或 [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers) 將 MariaDB Vector 作為 Spring Boot 開發服務 (dev service) 執行，則不需要配置 URL、使用者名稱及密碼，因為 Spring Boot 會自動為其配置。
:::

以 `spring.ai.vectorstore.mariadb.*` 開頭的屬性用於配置 `MariaDBVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.mariadb.initialize-schema` | 是否初始化所需的架構 | `false` |
| `spring.ai.vectorstore.mariadb.distance-type` | 搜尋距離類型。可使用 `COSINE`（預設）或 `EUCLIDEAN`。若向量已正規化為長度 1，可以使用 `EUCLIDEAN` 以獲得最佳效能。 | `COSINE` |
| `spring.ai.vectorstore.mariadb.dimensions` | 嵌入向量維度。若未明確指定，將從提供的 `EmbeddingModel` 取得維度。 | `1536` |
| `spring.ai.vectorstore.mariadb.remove-existing-vector-store-table` | 啟動時刪除現有的向量存放庫資料表。 | `false` |
| `spring.ai.vectorstore.mariadb.schema-name` | 向量存放庫架構名稱 | `null` |
| `spring.ai.vectorstore.mariadb.table-name` | 向量存放庫資料表名稱 | `vector_store` |
| `spring.ai.vectorstore.mariadb.schema-validation` | 啟用架構與資料表名稱驗證，確保它們是有效且存在的物件。 | `false` |

::: tip
如果您配置了自訂架構和/或資料表名稱，請考慮透過設定 `spring.ai.vectorstore.mariadb.schema-validation=true` 來啟用架構驗證。
這可確保名稱的正確性並降低 SQL 注入攻擊的風險。
:::

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，您也可以手動配置 MariaDB 向量存放庫。
為此，您需要將以下相依性新增至專案中：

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
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，以將 Spring AI BOM 新增至您的組建檔案中。
:::

接著使用建構器模式建立 `MariaDBVectorStore` Bean：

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

`MariaDBVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此您可以將文件連同在其他地方計算好的嵌入向量一起寫入，而不需要由存放庫對它們進行嵌入處理。
重複寫入相同的 ID 將會取代現有資料列的內容、元資料及嵌入向量，因此使用固定 ID 重新執行不會產生重複資料。
ID 欄位為 `UUID`，因此 ID 必須為 UUID。
向量大小取自配置的 `dimensions` 或從現有嵌入向量欄位的 `VECTOR(n)` 型別讀取，因此不會呼叫嵌入模型。
對包含向量索引的資料表進行並行寫入時，即使 ID 不同，也可能會因為 MariaDB 死結錯誤而失敗，因此遇到此類失敗時請重試寫入。
詳細資訊請參閱[寫入使用者提供的嵌入向量](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

## 元資料篩選 {#_metadata_filtering}

您可以在 MariaDB Vector 存放庫中使用通用且具可攜性的[元資料篩選器](../../rag/vector-store/filters.md)。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或是以程式化方式使用 `Filter.Expression` DSL：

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
這些篩選運算式會自動轉換為等效的 MariaDB JSON 路徑運算式。
:::

## 相似度分數 {#_similarity_scores}

MariaDB Vector Store 會自動為相似度搜尋傳回的文件計算相似度分數。
這些分數提供了一個正規化的度量標準，用以表示各文件與您的搜尋查詢相符的程度。

### 分數計算 {#_score_calculation}

相似度分數是使用公式 `score = 1.0 - distance` 計算得出，其中：

- 分數 (Score)：介於 `0.0` 與 `1.0` 之間的值，其中 `1.0` 表示完全相似，`0.0` 表示完全不相似
- 距離 (Distance)：使用配置的距離類型（`COSINE` 或 `EUCLIDEAN`）計算出的原始距離值

這表示距離較小（較為相似）的文件將具有較高的分數，讓結果的解讀更加直觀。

### 存取分數 {#_accessing_scores}

您可以透過 `getScore()` 方法存取每份文件的相似度分數：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(5)
        .build());

for (Document doc : results) {
    double score = doc.getScore();  // 介於 0.0 與 1.0 之間的值
    System.out.println("Document: " + doc.getText());
    System.out.println("Similarity Score: " + score);
}
```

### 搜尋結果排序 {#_search_results_ordering}

搜尋結果會自動按相似度分數降冪排序（最高分排在最前）。
這確保了最相關的文件會顯示在搜尋結果的最頂端。

### 距離元資料 {#_distance_metadata}

除了相似度分數之外，文件的元資料中仍然提供原始距離值：

```java
for (Document doc : results) {
    double score = doc.getScore();
    float distance = (Float) doc.getMetadata().get("distance");

    System.out.println("Score: " + score + ", Distance: " + distance);
}
```

### 相似度閾值 {#_similarity_threshold}

在搜尋請求中使用相似度閾值時，請將閾值指定為分數值（`0.0` 至 `1.0`），而非距離值：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(10)
        .similarityThreshold(0.8)  // 僅傳回分數 >= 0.8 的文件
        .build());
```

這使得閾值保持一致且直觀——較高的數值代表更嚴格的搜尋條件，只會傳回高度相似的文件。

## 存取原生用戶端 {#_accessing_the_native_client}

MariaDB Vector Store 實作透過 `getNativeClient()` 方法提供了對底層原生 JDBC 用戶端 (`JdbcTemplate`) 的存取：

```java
MariaDBVectorStore vectorStore = context.getBean(MariaDBVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // 使用原生用戶端進行 MariaDB 特定作業
}
```

原生用戶端可讓您存取可能未透過 `VectorStore` 介面公開的 MariaDB 特定功能與操作。