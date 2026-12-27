# Neo4j

本節將引導您設定 `Neo4jVectorStore` 以儲存文件嵌入 (embeddings) 並執行相似度搜尋。

[Neo4j](https://neo4j.com) 是一套開源的 NoSQL 圖形資料庫。
它是一個完全支援交易 (ACID) 的資料庫，將資料儲存為由節點組成並透過關聯相連的圖形結構。
它受到現實世界結構的啟發，在對複雜資料提供高查詢效能的同時，對開發人員而言依然直覺且簡單。

[Neo4j 向量搜尋](https://neo4j.com/docs/cypher-manual/current/indexes-for-vector-search/)允許使用者從大型資料集中查詢向量嵌入。
嵌入是資料物件（如文字、影像、音訊或文件）的數值表示。
嵌入可以儲存在 *Node*（節點）屬性上，並可透過 `db.index.vector.queryNodes()` 函式進行查詢。
這些索引由 Lucene 提供技術支援，使用分層可導航小世界圖 (Hierarchical Navigable Small World Graph, HNSW) 在向量欄位上執行 k 近似最近鄰 (k-ANN) 查詢。

## 先決條件 {#_prerequisites}

- 一個正在執行的 Neo4j (5.15+) 執行個體。
  提供以下選項：

  - [Docker 映像](https://hub.docker.com/_/neo4j)
  - [Neo4j Desktop](https://neo4j.com/download/)
  - [Neo4j Aura](https://neo4j.com/cloud/aura-free/)
  - [Neo4j Server](https://neo4j.com/deployment-center/) 執行個體

- （如有需要）用於 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 金鑰，以產生由 `Neo4jVectorStore` 儲存的嵌入。

## 自動配置 {#_auto_configuration}

Spring AI 為 Neo4j Vector Store 提供 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-neo4j</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-neo4j'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，以將 Spring AI BOM 新增至您的建置檔中。
:::

請查看向量儲存庫的[組態屬性](#neo4jvector-properties)清單，以了解預設值和設定選項。

::: tip
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)小節，以將 Maven Central 和/或 Snapshot 存放庫新增至您的建置檔中。
:::

向量儲存庫實作可以為您初始化所需的架構，但您必須在適當的建構函式中指定 `initializeSchema` 布林值，或在 `application.properties` 檔案中設定 `…initialize-schema=true` 來選擇啟用。

::: info
架構初始化為選擇性啟用 (opt-in)。
`initialize-schema` 屬性與 `initializeSchema` 建構器選項預設皆為 `false`。
:::

此外，您需要一個已配置好的 `EmbeddingModel` bean。
如需更多資訊，請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 小節。

現在您可以在應用程式中將 `Neo4jVectorStore` 自動裝配為向量儲存庫。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 Neo4j
vectorStore.add(documents);

// 擷取與查詢相似的文件
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 組態屬性 {#neo4jvector-properties}

若要連線至 Neo4j 並使用 `Neo4jVectorStore`，您需要提供執行個體的存取詳細資訊。
可透過 Spring Boot 的 `application.yml` 提供簡易設定：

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

以 `spring.neo4j.*` 開頭的 Spring Boot 屬性用於設定 Neo4j 用戶端：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.neo4j.uri` | 連線至 Neo4j 執行個體的 URI | `neo4j://localhost:7687` |
| `spring.neo4j.authentication.username` | 用於 Neo4j 驗證的使用者名稱 | `neo4j` |
| `spring.neo4j.authentication.password` | 用於 Neo4j 驗證的密碼 | - |

以 `spring.ai.vectorstore.neo4j.*` 開頭的屬性用於設定 `Neo4jVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.neo4j.initialize-schema` | 是否初始化所需的架構 | `false` |
| `spring.ai.vectorstore.neo4j.database-name` | 要使用的 Neo4j 資料庫名稱 | `neo4j` |
| `spring.ai.vectorstore.neo4j.index-name` | 儲存向量的索引名稱 | `spring-ai-document-index` |
| `spring.ai.vectorstore.neo4j.embedding-dimension` | 向量維度數量。未設定時，將從向量索引讀取；若為新索引，則從嵌入模型讀取。 | - |
| `spring.ai.vectorstore.neo4j.distance-type` | 要使用的距離函式 | `cosine` |
| `spring.ai.vectorstore.neo4j.label` | 用於文件節點的標籤 | `Document` |
| `spring.ai.vectorstore.neo4j.embedding-property` | 用於儲存嵌入的屬性名稱 | `embedding` |

支援以下距離函式：

- `cosine` - 預設值，適用於大多數使用案例。測量向量之間的餘弦相似度。
- `euclidean` - 向量之間的歐幾里得距離。數值越低代表相似度越高。

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，您也可以手動配置 Neo4j 向量儲存庫。
為此，您需要將 `spring-ai-neo4j-store` 新增至專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-neo4j-store</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-neo4j-store'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，以將 Spring AI BOM 新增至您的建置檔中。
:::

建立 Neo4j `Driver` bean。
閱讀 [Neo4j 文件](https://neo4j.com/docs/java-manual/current/client-applications/)以取得關於自訂驅動程式配置的深入資訊。

```java
@Bean
public Driver driver() {
    return GraphDatabase.driver("neo4j://<host>:<bolt-port>",
            AuthTokens.basic("<username>", "<password>"));
}
```

接著使用建構器模式建立 `Neo4jVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(Driver driver, EmbeddingModel embeddingModel) {
    return Neo4jVectorStore.builder(driver, embeddingModel)
        .databaseName("neo4j")                // 選填：預設為 "neo4j"
        .distanceType(Neo4jDistanceType.COSINE) // 選填：預設為 COSINE
        .embeddingDimension(1536)              // 選填：從索引或嵌入模型讀取
        .label("Document")                     // 選填：預設為 "Document"
        .embeddingProperty("embedding")        // 選填：預設為 "embedding"
        .indexName("custom-index")             // 選填：預設為 "spring-ai-document-index"
        .initializeSchema(true)                // 選填：預設為 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 選填：預設為 TokenCountBatchingStrategy
        .build();
}

// 這可以是任何 EmbeddingModel 實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 支援 {#_upsert_support}

`Neo4jVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此您可以寫入文件以及在其他地方計算好的嵌入，而不是交由儲存庫進行嵌入計算。
再次寫入相同的 id 會取代文字、嵌入與元資料，且您省略的元資料鍵將會被移除。
節點的其他屬性、標籤和關聯將予以保留。
向量大小取自所配置的 `embeddingDimension`，或從向量索引的 `vector.dimensions` 選項中讀取，因此不會呼叫嵌入模型。
Neo4j 會直接儲存大小不符的向量而不發出警告，並將該節點排除在索引之外；因此儲存庫會在寫入任何內容之前檢查整個批次，並在無法讀取索引時拒絕 upsert。
整個批次會在單一交易中完成寫入。
詳細資訊請參閱[寫入使用者提供的嵌入](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

## 元資料篩選 {#_metadata_filtering}

您也可以在 Neo4j 儲存庫中使用通用且具移植性的[元資料篩選器](../../rag/vector-store/filters.md)。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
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
這些（具移植性的）篩選運算式會自動轉換為專屬的 Neo4j `WHERE` [篩選運算式](https://neo4j.com/developer/cypher/filtering-query-results/)。
:::

例如，以下具移植性的篩選運算式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

會轉換為專屬的 Neo4j 篩選格式：

```text
node.`metadata.author` IN ["john","jill"] AND node.`metadata.'article_type'` = "blog"
```

## 存取原生用戶端 {#_accessing_the_native_client}

Neo4j 向量儲存庫實作透過 `getNativeClient()` 方法提供對底層原生 Neo4j 用戶端 (`Driver`) 的存取：

```java
Neo4jVectorStore vectorStore = context.getBean(Neo4jVectorStore.class);
Optional<Driver> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Driver driver = nativeClient.get();
    // 使用原生用戶端進行 Neo4j 特定的操作
}
```

原生用戶端可讓您存取可能未透過 `VectorStore` 介面公開的 Neo4j 專屬功能與操作。