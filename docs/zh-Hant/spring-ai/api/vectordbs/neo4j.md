# Neo4j

本節將逐步引導你設定 `Neo4jVectorStore`，以儲存文件嵌入（document embeddings）並執行相似度搜尋。

[Neo4j](https://neo4j.com) 是一套開源的 NoSQL 圖形資料庫。
它是一個完全支援交易（ACID）的資料庫，將資料結構化儲存為由節點組成並透過關聯連接的圖形。
其靈感來自真實世界的結構，在為開發人員保持直覺且簡單的同時，能針對複雜資料提供高效能的查詢。

[Neo4j 的向量搜尋](https://neo4j.com/docs/cypher-manual/current/indexes-for-vector-search/) 允許使用者從大型資料集中查詢向量嵌入。
嵌入（embedding）是資料物件（例如文字、圖片、音訊或文件）的數值化表示。
嵌入可以儲存在 *Node* 屬性上，並可透過 `db.index.vector.queryNodes()` 函式進行查詢。
這些索引由 Lucene 提供支援，使用階層可導航小世界圖（Hierarchical Navigable Small World Graph, HNSW）在向量欄位上執行 k 近似最近鄰（k-ANN）查詢。

## 先決條件 {#_prerequisites}

- 一個正在執行的 Neo4j（5.15+）執行個體。可使用以下選項：

  - [Docker](https://hub.docker.com/_/neo4j) 映像
  - [Neo4j Desktop](https://neo4j.com/download/)
  - [Neo4j Aura](https://neo4j.com/cloud/aura-free/)
  - [Neo4j Server](https://neo4j.com/deployment-center/) 執行個體

- 若有需要，準備用於 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `Neo4jVectorStore` 儲存的嵌入。

## 自動設定 {#_auto_configuration}

::: info
Spring AI 自動設定與 Starter 模組的構件名稱有重大變更。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Neo4j 向量存放庫提供 Spring Boot 自動設定。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-neo4j</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-neo4j'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至建置檔案中。
:::

請查看向量存放庫的[配置屬性](#neo4jvector-properties)清單，以了解預設值和配置選項。

::: tip
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)小節，將 Maven Central 和／或 Snapshot 存儲庫新增至建置檔案中。
:::

向量存放庫實作可以為你初始化必要的架構，但你必須明確宣告啟用，方式是在相應的建構函式中指定 `initializeSchema` 布林值，或是在 `application.properties` 檔案中設定 `…initialize-schema=true`。

::: info
這是一項中斷性變更（breaking change）！在較早版本的 Spring AI 中，此架構初始化在預設情況下會執行。
:::

此外，你還需要一個已配置的 `EmbeddingModel` bean。請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 小節以獲取更多資訊。

現在，你可以在應用程式中將 `Neo4jVectorStore` 自動注入為向量存放庫。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 Neo4j
vectorStore.add(documents);

// 檢索與查詢相似的文件
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#neo4jvector-properties}

若要連線至 Neo4j 並使用 `Neo4jVectorStore`，你需要為你的執行個體提供存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡單的配置：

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

以 `spring.neo4j.*` 開頭的 Spring Boot 屬性用於配置 Neo4j 用戶端：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.neo4j.uri` | 連線至 Neo4j 執行個體的 URI | `neo4j://localhost:7687` |
| `spring.neo4j.authentication.username` | 與 Neo4j 進行驗證的使用者名稱 | `neo4j` |
| `spring.neo4j.authentication.password` | 與 Neo4j 進行驗證的密碼 | - |

以 `spring.ai.vectorstore.neo4j.*` 開頭的屬性用於配置 `Neo4jVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.neo4j.initialize-schema` | 是否初始化必要的架構 | `false` |
| `spring.ai.vectorstore.neo4j.database-name` | 要使用的 Neo4j 資料庫名稱 | `neo4j` |
| `spring.ai.vectorstore.neo4j.index-name` | 儲存向量的索引名稱 | `spring-ai-document-index` |
| `spring.ai.vectorstore.neo4j.embedding-dimension` | 向量中的維度數量。未設定時，會從向量索引讀取；若是新索引，則從嵌入模型讀取。 | - |
| `spring.ai.vectorstore.neo4j.distance-type` | 要使用的距離函式 | `cosine` |
| `spring.ai.vectorstore.neo4j.label` | 用於文件節點的標籤 | `Document` |
| `spring.ai.vectorstore.neo4j.embedding-property` | 用於儲存嵌入的屬性名稱 | `embedding` |

可用的距離函式如下：

- `cosine` - 預設值，適用於大多數使用案例。測量向量之間的餘弦相似度。
- `euclidean` - 向量之間的歐幾里得距離。數值越低表示相似度越高。

## 手動設定 {#_manual_configuration}

除了使用 Spring Boot 自動設定之外，你也可以手動配置 Neo4j 向量存放庫。為此，你需要將 `spring-ai-neo4j-store` 新增至專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-neo4j-store</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-neo4j-store'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至建置檔案中。
:::

建立一個 Neo4j `Driver` bean。
閱讀 [Neo4j 文件](https://neo4j.com/docs/java-manual/current/client-applications/)以獲取有關配置自訂驅動程式的更深入資訊。

```java
@Bean
public Driver driver() {
    return GraphDatabase.driver("neo4j://<host>:<bolt-port>",
            AuthTokens.basic("<username>", "<password>"));
}
```

接著使用建造者模式（builder pattern）建立 `Neo4jVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(Driver driver, EmbeddingModel embeddingModel) {
    return Neo4jVectorStore.builder(driver, embeddingModel)
        .databaseName("neo4j")                // 選用：預設為 "neo4j"
        .distanceType(Neo4jDistanceType.COSINE) // 選用：預設為 COSINE
        .embeddingDimension(1536)              // 選用：從索引或嵌入模型讀取
        .label("Document")                     // 選用：預設為 "Document"
        .embeddingProperty("embedding")        // 選用：預設為 "embedding"
        .indexName("custom-index")             // 選用：預設為 "spring-ai-document-index"
        .initializeSchema(true)                // 選用：預設為 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 選用：預設為 TokenCountBatchingStrategy
        .build();
}

// 這可以是任何 EmbeddingModel 實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 支援 {#_upsert_support}

`Neo4jVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以將文件與你在其他地方計算好的嵌入一起寫入，而不需要讓存放庫對它們進行嵌入處理。
再次寫入相同的 id 會取代文字、嵌入和元資料，而你遺漏的元資料鍵將會被移除。
節點的其他屬性、標籤和關聯將會保留。
向量大小取自已配置的 `embeddingDimension`，或從向量索引的 `vector.dimensions` 選項中讀取，因此不會呼叫嵌入模型。
Neo4j 在儲存錯誤大小的向量時不會發出警告，但會將該節點排除在索引之外；因此，存放庫會在寫入任何內容之前檢查整個批次，並在無法讀取索引時拒絕 upsert 操作。
一個批次會在單一交易中寫入。
詳情請參閱[寫入使用者提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

## 元資料篩選 {#_metadata_filtering}

你也可以在 Neo4j 存放庫中使用通用且具可攜性的[元資料篩選器](./vectordbs.md#metadata-filters)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

或者以程式化方式使用 `Filter.Expression` DSL：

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
這些（可攜式）篩選運算式會自動轉換為專有的 Neo4j `WHERE` [篩選運算式](https://neo4j.com/developer/cypher/filtering-query-results/)。
:::

例如，這個可攜式篩選運算式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

會轉換為專有的 Neo4j 篩選格式：

```text
node.`metadata.author` IN ["john","jill"] AND node.`metadata.'article_type'` = "blog"
```

## 存取原生用戶端 {#_accessing_the_native_client}

Neo4j 向量存放庫實作透過 `getNativeClient()` 方法提供對底層原生 Neo4j 用戶端（`Driver`）的存取：

```java
Neo4jVectorStore vectorStore = context.getBean(Neo4jVectorStore.class);
Optional<Driver> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Driver driver = nativeClient.get();
    // 使用原生用戶端執行 Neo4j 專屬操作
}
```

原生用戶端讓你可以存取可能未透過 `VectorStore` 介面公開的 Neo4j 專屬功能和操作。