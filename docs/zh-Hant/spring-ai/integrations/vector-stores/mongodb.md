# MongoDB Atlas

本節將引導您設定 MongoDB Atlas 作為向量存放庫，以與 Spring AI 搭配使用。

## 什麼是 MongoDB Atlas？ {#_what_is_mongodb_atlas}

[MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database) 是 MongoDB 提供的完全受管雲端資料庫，可在 AWS、Azure 和 GCP 上使用。
Atlas 支援對您的 MongoDB 文件資料進行原生向量搜尋（Vector Search）與全文檢索。

[MongoDB Atlas Vector Search](https://www.mongodb.com/products/platform/atlas-vector-search) 允許您將嵌入向量（embeddings）儲存在 MongoDB 文件中、建立向量搜尋索引，並使用近似最近鄰演算法（Hierarchical Navigable Small Worlds，分層可導航小世界）執行 KNN 搜尋。
您可以在 MongoDB 聚合階段中使用 `$vectorSearch` 聚合運算子，對您的向量嵌入執行搜尋。

## 先決條件 {#_prerequisites}

- 執行 MongoDB 版本 6.0.11、7.0.2 或更高版本的 Atlas 叢集。
  若要開始使用 MongoDB Atlas，您可以遵循[此處](https://www.mongodb.com/docs/atlas/getting-started/)的指示。請確保您的 IP 位址已包含在 Atlas 專案的[存取清單](https://www.mongodb.com/docs/atlas/security/ip-access-list/#std-label-access-list)中。
- 一個已啟用 Vector Search 的執行中 MongoDB Atlas 執行個體
- 已設定向量搜尋索引的集合（Collection）
- 包含 id（string）、content（string）、metadata（document）和 embedding（vector）欄位的集合結構綱要（schema）
- 針對索引和集合操作的適當存取權限

## 自動配置 {#_auto_configuration}

Spring AI 為 MongoDB Atlas 向量存放庫提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至您專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mongodb-atlas</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mongodb-atlas'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

::: tip
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)章節，將 Maven Central 和/或 Snapshot 儲存庫新增至您的建置檔案中。
:::

向量存放庫的實作可以為您初始化所需的結構綱要，但您必須在 `application.properties` 檔案中設定 `spring.ai.vectorstore.mongodb.initialize-schema=true` 來選擇主動啟用。
或者，您也可以選擇不進行初始化，並使用 MongoDB Atlas UI、Atlas Administration API 或 Atlas CLI 手動建立索引，這在索引需要進階對應或其他額外設定時非常有用。

::: info
結構綱要初始化需要主動啟用（opt-in）。
`initialize-schema` 屬性和 `initializeSchema` builder 選項預設皆為 `false`。
:::

請檢視向量存放庫的[配置參數](#mongodbvector-properties)清單，以了解預設值和配置選項。

此外，您還需要一個已配置的 `EmbeddingModel` bean。
請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 章節以取得更多資訊。

現在您可以在應用程式中將 `MongoDBAtlasVectorStore` 自動裝配（auto-wire）為向量存放庫：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to MongoDB Atlas
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#mongodbvector-properties}

若要連線至 MongoDB Atlas 並使用 `MongoDBAtlasVectorStore`，您需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡易的配置：

```yaml
spring:
  data:
    mongodb:
      uri: <mongodb atlas connection string>
      database: <database name>
  ai:
    vectorstore:
      mongodb:
        initialize-schema: true
        collection-name: custom_vector_store
        index-name: custom_vector_index
        path-name: custom_embedding
        metadata-fields-to-filter: author,year
```

以 `spring.ai.vectorstore.mongodb.*` 開頭的屬性用於配置 `MongoDBAtlasVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.mongodb.initialize-schema` | 是否初始化所需的結構綱要 | `false` |
| `spring.ai.vectorstore.mongodb.collection-name` | 用於儲存向量的集合名稱 | `vector_store` |
| `spring.ai.vectorstore.mongodb.index-name` | 向量搜尋索引的名稱 | `vector_index` |
| `spring.ai.vectorstore.mongodb.path-name` | 儲存向量的路徑 | `embedding` |
| `spring.ai.vectorstore.mongodb.metadata-fields-to-filter` | 可用於篩選的以逗號分隔之元資料欄位清單 | 空清單 |

## 手動配置 {#_manual_configuration}

您可以手動配置 MongoDB Atlas 向量存放庫，而不使用 Spring Boot 自動配置。
為此，您需要將 `spring-ai-mongodb-atlas-store` 新增至您的專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mongodb-atlas-store</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mongodb-atlas-store'
}
```

建立一個 `MongoTemplate` bean：

```java
@Bean
public MongoTemplate mongoTemplate() {
    return new MongoTemplate(MongoClients.create("<mongodb atlas connection string>"), "<database name>");
}
```

接著使用 Builder 模式建立 `MongoDBAtlasVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(MongoTemplate mongoTemplate, EmbeddingModel embeddingModel) {
    return MongoDBAtlasVectorStore.builder(mongoTemplate, embeddingModel)
        .collectionName("custom_vector_store")           // 選填：預設為 "vector_store"
        .vectorIndexName("custom_vector_index")          // 選填：預設為 "vector_index"
        .pathName("custom_embedding")                    // 選填：預設為 "embedding"
        .numCandidates(500)                             // 選填：預設為 200
        .metadataFieldsToFilter(List.of("author", "year")) // 選填：預設為空清單
        .initializeSchema(true)                         // 選填：預設為 false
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

`MongoDBAtlasVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此您可以連同在其他地方計算好的嵌入向量一起寫入文件，而無需讓存放庫自行進行嵌入運算。
再次寫入相同的 id 會取代整份文件，因此內容、元資料與嵌入向量都會被替換，且未提供的元資料鍵將被移除。
向量維度大小是從搜尋索引的向量欄位中讀取，因此不會呼叫嵌入模型。
Atlas 會直接儲存大小錯誤的向量而不報錯，但搜尋索引隨後會略過它，導致該文件無法再被搜尋到。
出於這個原因，存放庫在寫入前會檢查每個嵌入向量的大小；如果因無法讀取索引而無法得知大小，則會完全拒絕寫入。
一旦得知大小後便會快取保留，因此後續若讀取索引失敗也不會阻止寫入。
Atlas 在寫入後不久便會更新搜尋索引，因此文件可能需要短暫的時間才會出現在搜尋結果中。
詳情請參閱[寫入使用者提供的嵌入向量](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

預設情況下，每份文件都是單獨儲存的。
若要在較大批次處理時減少資料庫請求次數，可以在 builder 上設定 `bulkUpsertBatchSize`，這將以至多該數量的文件進行有序的批次替換寫入。
文件仍會按照給定的順序寫入，因此當 id 重複時以最後一筆項目為準；寫入失敗時會保留先前的整批文件，並略過後續的文件。
單一的寫入錯誤（例如重複鍵）將回報為 `BulkOperationException`，而不是 `DuplicateKeyException`。
批次寫入會使用 `MongoTemplate` 的寫入確認機制（Write Concern），但不會經過自訂的 `WriteConcernResolver`；如果您依賴自訂的解析器，請不要設定此選項。

## 元資料篩選 {#_metadata_filtering}

您也可以在 MongoDB Atlas 中運用通用且可移植的[元資料篩選器](../../rag/vector-store/filters.md)。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或者以程式化方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression(b.and(
                b.in("author", "john", "jill"),
                b.eq("article_type", "blog")).build()).build());
```

::: info
這些（可移植的）篩選運算式會自動轉換為專有的 MongoDB Atlas 篩選運算式。
:::

例如，以下可移植的篩選運算式：

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

會轉換為專有的 MongoDB Atlas 篩選格式：

```text
{$and:[{"metadata.author":{$in:["john","jill"]}},{"metadata.article_type":{$eq:"blog"}}]}
```

## 教學與程式碼範例 {#_tutorials_and_code_examples}

若要開始使用 Spring AI 與 MongoDB：

- 請參閱 [Spring AI 整合快速入門指南](https://www.mongodb.com/docs/atlas/atlas-vector-search/ai-integrations/spring-ai/#std-label-spring-ai)。
- 如需關於 Spring AI 與 MongoDB Vector Search 的教學，請參閱 MongoDB 文件中的 [Spring AI 整合入門](https://www.mongodb.com/docs/atlas/ai-integrations/spring-ai/)。

## 存取原生用戶端 {#_accessing_the_native_client}

MongoDB Atlas 向量存放庫實作透過 `getNativeClient()` 方法提供了存取底層 `MongoTemplate` 的途徑：

```java
MongoDBAtlasVectorStore vectorStore = context.getBean(MongoDBAtlasVectorStore.class);
Optional<MongoTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MongoTemplate mongoTemplate = nativeClient.get();
    // 使用原生用戶端進行 MongoDB 特定的操作
}
```

原生用戶端可讓您存取可能未透過 `VectorStore` 介面公開的 MongoDB 特定功能與操作。