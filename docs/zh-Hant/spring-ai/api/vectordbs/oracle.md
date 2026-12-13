# Oracle Database 23ai - AI Vector Search

Oracle Database 23ai（23.4+）的 [AI Vector Search](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 功能可作為 Spring AI `VectorStore` 使用，協助您儲存文件嵌入向量並執行相似度搜尋。當然，所有其他功能也都可以使用。

::: tip
[在本機執行 Oracle Database 23ai](#_run_oracle_database_23ai_locally) 附錄展示了如何使用輕量級 Docker 容器啟動資料庫。
:::

## 自動配置 {#_auto_configuration}

::: info
Spring AI 自動配置與 starter 模組的構件名稱發生了重大變化。
請參閱 [升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 以取得更多資訊。
:::

首先將 Oracle Vector Store boot starter 相依性新增至您的專案中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-oracle</artifactId>
</dependency>
```

或是新增至您的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-oracle'
}
```

如果您需要此向量存放區為您初始化架構，則需要在相應的建構函式中為 `initializeSchema` 布林參數傳入 true，或是在 `application.properties` 檔案中設定 `…initialize-schema=true`。

::: info
這是一項重大變更（breaking change）！在 Spring AI 的早期版本中，此架構初始化是預設執行的。
:::

Vector Store 還需要一個 `EmbeddingModel` 執行個體來計算文件的嵌入向量。
您可以挑選可用的 [EmbeddingModel 實作](../embeddings.md#available-implementations) 之一。

例如，若要使用 [OpenAI EmbeddingModel](../embeddings/openai-embeddings.md)，請將以下相依性新增至專案中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或是新增至您的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱 [相依性管理](../../getting-started.md#dependency-management) 章節，將 Spring AI BOM 新增至您的建置檔案中。
請參閱 [構件倉庫](../../getting-started.md#artifact-repositories) 章節，將 Maven Central 及／或 Snapshot 存儲庫新增至您的建置檔案中。
:::

若要連線至 `OracleVectorStore` 並進行配置，您需要提供資料庫的存取詳細資訊。
簡單的配置可透過 Spring Boot 的 `application.yml` 提供：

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
請查看 [配置參數](#oracle-properties) 清單以了解預設值和配置選項。
:::

現在您可以在應用程式中自動裝配 (Auto-wire) `OracleVectorStore` 並使用它：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 Oracle Vector Store
vectorStore.add(documents);

// 擷取與查詢相似的文件
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#oracle-properties}

您可以在 Spring Boot 配置中使用以下屬性來自訂 `OracleVectorStore`。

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

最近鄰搜尋索引類型。選項包括 `NONE` - 精確最近鄰搜尋；`IVF` - 倒排平面檔案 (Inverted Flat File) 索引。相較於 HNSW，它的建置時間更快且使用的記憶體更少，但查詢效能較低（就速度與召回率的權衡而言）。`HNSW` - 建立多層圖形。相較於 IVF，它的建置時間較慢且使用的記憶體較多，但查詢效能較佳（就速度與召回率的權衡而言）。

</td>
<td>

NONE

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.distance-type`

</td>
<td>

搜尋距離類型，可選值包括 `COSINE`（預設）、`DOT`、`EUCLIDEAN`、`EUCLIDEAN_SQUARED` 與 `MANHATTAN`。

注意：如果向量已經過正規化，您可以使用 `DOT` 或 `COSINE` 以獲得最佳效能。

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

允許在插入前以及相似度搜尋時啟用向量正規化（若為 true）。

注意：若要使用 [搜尋請求相似度閾值](./vectordbs.md#api-overview)，必須將此設定設為 true。

注意：如果向量已經過正規化，您可以使用 `DOT` 或 `COSINE` 以獲得最佳效能。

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

嵌入向量維度。若未明確指定，`OracleVectorStore` 將允許最大值：65535。維度會在建立資料表時設定至嵌入欄位。如果您變更了維度，則必須重新建立資料表。

</td>
<td>

65535

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.remove-existing-vector-store-table`

</td>
<td>

啟動時捨棄現有資料表。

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

表示在存在索引時所請求的精確度目標。預設為停用。您需要提供一個介於 [1,100] 範圍內的整數，以覆寫預設的索引精確度 (95)。使用較低的精確度可提供近似相似度搜尋，在速度與精確度之間進行權衡。

</td>
<td>

-1 (`DEFAULT_SEARCH_ACCURACY`)

</td>
</tr>
</tbody>
</table>

## 元資料篩選 {#_metadata_filtering}

您可以將通用且具移植性的 [元資料篩選器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters) 與 `OracleVectorStore` 搭配使用。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或是透過程式設計方式使用 `Filter.Expression` DSL：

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
這些篩選運算式會轉換為等效的 `OracleVectorStore` 篩選條件。
:::

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，您還可以手動配置 `OracleVectorStore`。
為此，您需要將 Oracle JDBC 驅動程式與 `JdbcTemplate` 自動配置相依性新增至專案中：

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
請參閱 [相依性管理](../../getting-started.md#dependency-management) 章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

若要在應用程式中配置 `OracleVectorStore`，可以使用以下設定：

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

接著您可以使用以下指令連線至資料庫：

```text
sql mlops/mlops@localhost/freepdb1
```

## 存取原生用戶端 {#_accessing_the_native_client}

Oracle Vector Store 實作透過 `getNativeClient()` 方法提供了對底層原生 Oracle 用戶端（`OracleConnection`）的存取：

```java
OracleVectorStore vectorStore = context.getBean(OracleVectorStore.class);
Optional<OracleConnection> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OracleConnection connection = nativeClient.get();
    // 使用原生用戶端執行 Oracle 特定的操作
}
```

原生用戶端讓您能夠存取可能未透過 `VectorStore` 介面公開的 Oracle 專屬特性與操作。