# Oracle Database 23ai - AI Vector Search

Oracle Database 23ai (23.4+) 的 [AI Vector Search](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 功能可作為 Spring AI 的 `VectorStore` 使用，以協助你儲存文件嵌入向量 (embeddings) 並執行相似度搜尋。
當然，所有其他功能也同樣可供使用。

::: tip
[在本機執行 Oracle Database 23ai](#_run_oracle_database_23ai_locally) 附錄展示了如何使用輕量級的 Docker 容器啟動資料庫。
:::

## 自動設定 (Auto-Configuration) {#_auto_configuration}

首先，將 Oracle Vector Store boot starter 相依性新增至你的專案中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-oracle</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-oracle'
}
```

如果你需要此向量存放庫為你初始化架構 (schema)，則需要在對應的建構函式中為 `initializeSchema` 布林參數傳入 true，或是在 `application.properties` 檔案中設定 `…initialize-schema=true`。

::: info
架構初始化屬於選擇性加入 (opt-in)。
`initialize-schema` 屬性與 `initializeSchema` builder 選項預設皆為 `false`。
:::

此 Vector Store 還需要一個 `EmbeddingModel` 執行個體來計算文件的嵌入向量。
你可以從現有的 [EmbeddingModel 實作](../../models/embeddings.md#available-implementations) 中選擇一個。

例如，若要使用 [OpenAI EmbeddingModel](../models/openai/embeddings.md)，請將以下相依性新增至你的專案：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案。
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)章節，將 Maven Central 和/或 Snapshot 儲存庫新增至你的建置檔案。
:::

若要連線並設定 `OracleVectorStore`，你需要提供資料庫的存取詳細資料。
可以透過 Spring Boot 的 `application.yml` 提供簡易設定：

```text
spring:
  datasource:
    url: jdbc:oracle:thin:@//localhost:1521/freepdb1
    username: mlops
    password: mlops
  ai:
	vectorstore:
	  oracle:
		index-type: IVF
		distance-type: COSINE
		dimensions: 1536
```

::: tip
請查看[組態參數](#oracle-properties)清單，以了解預設值與組態選項。
:::

現在你可以在應用程式中自動裝配 (Auto-wire) `OracleVectorStore` 並開始使用它：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Oracle Vector Store
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 組態屬性 {#oracle-properties}

你可以在 Spring Boot 設定中使用以下屬性來自訂 `OracleVectorStore`。

<table>
<thead>
<tr>
<th>

屬性

</th>
<th>

說明

</th>
<th>

預設值

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`spring.ai.vectorstore.oracle.index-type`

</td>
<td>

最近鄰搜尋索引類型。選項包含 `NONE` - 精確最近鄰搜尋；`IVF` - 倒排平面檔案 (Inverted Flat File) 索引，其建置時間比 HNSW 更快且佔用更少記憶體，但查詢效能較低（就速度與召回率的權衡而言）；`HNSW` - 建立多層圖 (multilayer graph)，其建置時間比 IVF 更慢且佔用更多記憶體，但具有更好的查詢效能（就速度與召回率的權衡而言）。

</td>
<td>

IVF

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.distance-type`

</td>
<td>

搜尋距離類型，可選值包括 `COSINE`（預設）、`DOT`、`EUCLIDEAN`、`EUCLIDEAN_SQUARED` 以及 `MANHATTAN`。

注意：如果向量已經過正規化，你可以使用 `DOT` 或 `COSINE` 以獲得最佳效能。

</td>
<td>

COSINE

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.forced-normalization`

</td>
<td>

允許在插入前以及進行相似度搜尋時啟用向量正規化（若設為 true）。

警告：將此項設為 true 是啟用[搜尋請求相似度門檻值](../../rag/vector-store/index.md#api-overview)的必要條件。

注意：如果向量已經過正規化，你可以使用 `DOT` 或 `COSINE` 以獲得最佳效能。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.dimensions`

</td>
<td>

嵌入向量維度。
預設值 `-1` 會建立沒有固定大小的嵌入欄位 (`VECTOR(*, FLOAT64)`)，最多可接受 65535 個維度。
維度會在建立資料表時設定至嵌入欄位。
如果變更維度，則必須重新建立資料表。

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.remove-existing-vector-store-table`

</td>
<td>

啟動時刪除 (drop) 現有的資料表。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.initialize-schema`

</td>
<td>

是否初始化所需的架構。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.search-accuracy`

</td>
<td>

表示在存在索引時所要求的目標精準度。預設為停用。你需要提供一個介於 [1,100] 範圍內的整數，以覆寫預設的索引精準度 (95)。使用較低的精準度可提供近似相似度搜尋，在速度與精準度之間進行權衡。

</td>
<td>

-1 (`DEFAULT_SEARCH_ACCURACY`)

</td>
</tr>
</tbody>
</table>

## 元資料篩選 {#_metadata_filtering}

你可以搭配 `OracleVectorStore` 使用通用且具可攜性的[元資料篩選器](../../rag/vector-store/filters.md)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或是以程式設計方式使用 `Filter.Expression` DSL：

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
這些篩選運算式會轉換為同等的 `OracleVectorStore` 篩選器。
:::

## 手動設定 {#_manual_configuration}

除了使用 Spring Boot 自動設定之外，你也可以手動設定 `OracleVectorStore`。
為此，你需要在專案中新增 Oracle JDBC 驅動程式與 `JdbcTemplate` 自動設定相依性：

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
	<groupId>com.oracle.database.jdbc</groupId>
	<artifactId>ojdbc11</artifactId>
	<scope>runtime</scope>
</dependency>

<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-oracle-store</artifactId>
</dependency>
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案。
:::

要在應用程式中設定 `OracleVectorStore`，你可以使用以下設定：

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return OracleVectorStore.builder(jdbcTemplate, embeddingModel)
        .tableName("my_vectors")
        .indexType(OracleVectorStoreIndexType.IVF)
        .distanceType(OracleVectorStoreDistanceType.COSINE)
        .dimensions(1536)
        .searchAccuracy(95)
        .initializeSchema(true)
        .build();
}
```

## 在本機執行 Oracle Database 23ai {#_run_oracle_database_23ai_locally}

```text
docker run --rm --name oracle23ai -p 1521:1521 -e APP_USER=mlops -e APP_USER_PASSWORD=mlops -e ORACLE_PASSWORD=mlops gvenzl/oracle-free:23-slim
```

接著你可以使用以下指令連線至資料庫：

```text
sql mlops/mlops@localhost/freepdb1
```

## 存取原生用戶端 {#_accessing_the_native_client}

Oracle Vector Store 實作透過 `getNativeClient()` 方法提供了對底層 `JdbcTemplate` 的存取管道：

```java
OracleVectorStore vectorStore = context.getBean(OracleVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbcTemplate = nativeClient.get();
    // Use the native client for Oracle-specific operations
}
```

原生用戶端讓你可以存取 Oracle 專屬的功能與操作，這些可能未透過 `VectorStore` 介面公開。