# MongoDB Atlas

本節將引導你設定 MongoDB Atlas 作為向量存儲庫（vector store），以與 Spring AI 搭配使用。

## 什麼是 MongoDB Atlas？ {#_what_is_mongodb_atlas}

[MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database) 是 MongoDB 提供的全代管雲端資料庫，支援 AWS、Azure 與 GCP。
Atlas 針對你的 MongoDB 文件資料原生支援向量搜尋（Vector Search）與全文檢索。

[MongoDB Atlas Vector Search](https://www.mongodb.com/products/platform/atlas-vector-search) 允許你將嵌入向量（embeddings）儲存在 MongoDB 文件中、建立向量搜尋索引，並使用近似最近鄰演算法（分層導航小世界，Hierarchical Navigable Small Worlds）執行 KNN 搜尋。
你可以在 MongoDB 聚合階段中使用 `$vectorSearch` 聚合運算子，對你的向量嵌入執行搜尋。

## 先決條件 {#_prerequisites}

- 執行 MongoDB 版本 6.0.11、7.0.2 或更高版本的 Atlas 叢集。若要開始使用 MongoDB Atlas，你可以遵循[此處](https://www.mongodb.com/docs/atlas/getting-started/)的說明。請確保你的 IP 位址已加入 Atlas 專案的[存取清單](https://www.mongodb.com/docs/atlas/security/ip-access-list/#std-label-access-list)。
- 正在執行且已啟用 Vector Search 的 MongoDB Atlas 執行個體
- 已設定向量搜尋索引的集合（Collection）
- 包含 id（字串）、content（字串）、metadata（文件）與 embedding（向量）欄位的集合架構
- 針對索引與集合操作具備適當的存取權限

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置、starter 模組的構件名稱發生了重大變更。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 MongoDB Atlas Vector Store 提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mongodb-atlas</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mongodb-atlas'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案中。
:::

::: tip
請參閱[構件儲存庫](../../getting-started.md#artifact-repositories)小節，將 Maven Central 和／或快照存儲庫新增至你的建置檔案中。
:::

向量存儲庫實作可以為你初始化必要的架構，但你必須透過在 `application.properties` 檔案中設定 `spring.ai.vectorstore.mongodb.initialize-schema=true` 來選擇啟用（opt-in）。
或者，你也可以選擇停用（opt-out）初始化，並使用 MongoDB Atlas UI、Atlas Administration API 或 Atlas CLI 手動建立索引；若索引需要進階對應或其他配置，這會非常有用。

::: info
這是一項重大變更（breaking change）！在早期版本的 Spring AI 中，此架構初始化是預設執行的。
:::

請查看向量存儲庫的[配置參數](#mongodbvector-properties)清單，以了解預設值與配置選項。

此外，你還需要一個配置好的 `EmbeddingModel` Bean。如需更多資訊，請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 小節。

現在你可以在應用程式中將 `MongoDBAtlasVectorStore` 作為向量存儲庫進行自動綁定（auto-wire）：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 MongoDB Atlas
vectorStore.add(documents);

// 檢索與查詢類似的文件
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#mongodbvector-properties}

若要連線至 MongoDB Atlas 並使用 `MongoDBAtlasVectorStore`，你需要提供執行個體的存取詳細資訊。
可透過 Spring Boot 的 `application.yml` 提供簡易的配置：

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
| `spring.ai.vectorstore.mongodb.initialize-schema` | 是否初始化所需的架構 | `false` |
| `spring.ai.vectorstore.mongodb.collection-name` | 用於儲存向量的集合名稱 | `vector_store` |
| `spring.ai.vectorstore.mongodb.index-name` | 向量搜尋索引的名稱 | `vector_index` |
| `spring.ai.vectorstore.mongodb.path-name` | 儲存向量的路徑 | `embedding` |
| `spring.ai.vectorstore.mongodb.metadata-fields-to-filter` | 可用於篩選的中繼資料欄位逗號分隔清單 | 空清單 |

## 手動配置 {#_manual_configuration}

你可以手動配置 MongoDB Atlas 向量存儲庫，而不使用 Spring Boot 自動配置。為此，你需要將 `spring-ai-mongodb-atlas-store` 新增至專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mongodb-atlas-store</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mongodb-atlas-store'
}
```

建立一個 `MongoTemplate` Bean：

```java
@Bean
public MongoTemplate mongoTemplate() {
    return new MongoTemplate(MongoClients.create("<mongodb atlas connection string>"), "<database name>");
}
```

接著使用 Builder 模式建立 `MongoDBAtlasVectorStore` Bean：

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

`MongoDBAtlasVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以一併寫入文件以及你在其他地方計算好的嵌入向量，而不需要讓存儲庫對它們進行嵌入處理。
再次寫入相同的 id 會取代整份文件，因此內容、中繼資料與嵌入向量都會被取代，而你遺漏的中繼資料鍵則會被移除。
向量大小是從搜尋索引的向量欄位讀取的，因此不會呼叫嵌入模型。
Atlas 會直接儲存大小錯誤的向量而不回報錯誤，但搜尋索引隨後會略過它，導致該文件無法再被搜尋到。
出於這個原因，存儲庫在寫入前會檢查每個嵌入向量的大小，且當因無法讀取索引而未知大小時，會完全拒絕寫入。
一旦得知大小後便會保留下來，因此後續若讀取索引失敗也不會阻止寫入。
Atlas 在寫入後不久便會更新搜尋索引，因此文件可能需要稍等片刻才會出現在搜尋結果中。
詳情請參閱[寫入使用者提供的嵌入向量](./vectordbs.md#writing-precomputed-embeddings)。

預設情況下，每份文件都是單獨儲存的。
若要減少較大批次的資料庫請求數量，可以在 Builder 上設定 `bulkUpsertBatchSize`，這將會依序批次取代最多該數量的文件。
文件仍會按照給定的順序寫入，因此當 id 重複時以最後一筆項目為準，且寫入失敗時會保留先前的變更並略過後續的文件。
個別的寫入錯誤（例如重複鍵）會被回報為 `BulkOperationException`，而不是 `DuplicateKeyException`。
批次寫入會使用 `MongoTemplate` 的寫入考量（write concern），但不會經過自訂的 `WriteConcernResolver`，因此如果你依賴自訂解析器，請不要設定此選項。

## 中繼資料篩選 {#_metadata_filtering}

你也可以在 MongoDB Atlas 中運用通用且可移植的[中繼資料篩選器](./vectordbs.md#metadata-filters)。

例如，你可以使用文字運算式語言：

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

例如，這個可移植的篩選運算式：

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

會轉換為專有的 MongoDB Atlas 篩選格式：

```json
{
  "$and": [
    {
      "$or": [
        { "metadata.author": "john" },
        { "metadata.author": "jill" }
      ]
    },
    {
      "metadata.article_type": "blog"
    }
  ]
}
```

## 教學與程式碼範例 {#_tutorials_and_code_examples}

開始使用 Spring AI 與 MongoDB：

- 請參閱 [Spring AI 整合快速入門指南](https://www.mongodb.com/docs/atlas/atlas-vector-search/ai-integrations/spring-ai/#std-label-spring-ai)。
- 如需示範使用 Spring AI 與 MongoDB 進行檢索增強生成（RAG）的完整程式碼範例，請參閱這篇[詳細教學](https://www.mongodb.com/developer/languages/java/retrieval-augmented-generation-spring-ai/)。

## 存取原生用戶端 {#_accessing_the_native_client}

MongoDB Atlas Vector Store 實作透過 `getNativeClient()` 方法提供了對底層原生 MongoDB 用戶端（`MongoClient`）的存取權限：

```java
MongoDBAtlasVectorStore vectorStore = context.getBean(MongoDBAtlasVectorStore.class);
Optional<MongoClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MongoClient client = nativeClient.get();
    // 使用原生用戶端進行 MongoDB 特定的操作
}
```

原生用戶端可讓你存取可能未透過 `VectorStore` 介面公開的 MongoDB 特定功能與操作。