# Qdrant

本節將引導你設定 Qdrant `VectorStore`，以儲存文件嵌入向量 (document embeddings) 並執行相似度搜尋。

[Qdrant](https://www.qdrant.tech/) 是一款開源、高效能的向量搜尋引擎／資料庫。
它使用 HNSW（Hierarchical Navigable Small World，階層導航小世界）演算法來實現高效的 k-NN 搜尋操作，並為基於元資料的查詢提供進階的篩選功能。

## 先決條件 {#_prerequisites}

- Qdrant 執行個體：請遵循 Qdrant 文件中的[安裝指南](https://qdrant.tech/documentation/guides/installation/)設定 Qdrant 執行個體。
- 若有需要，請取得用於 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 金鑰，以產生由 `QdrantVectorStore` 儲存的嵌入向量。

::: info
建議預先以適當的維度與配置[建立](https://qdrant.tech/documentation/concepts/collections/#create-a-collection) Qdrant collection。
如果該 collection 不存在且 `initialize-schema` 為 `true`，`QdrantVectorStore` 會使用 `Cosine` 相似度以及配置的 `dimensions` 建立一個 collection；若未設定維度，則採用所配置 `EmbeddingModel` 的維度。
若 `initialize-schema` 保持為 `false`，則存放庫不會建立該 collection。
:::

## 自動配置 {#_auto_configuration}

Spring AI 為 Qdrant Vector Store 提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-qdrant</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-qdrant'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

請檢閱向量存放庫的[設定參數](#qdrant-vectorstore-properties)清單，以了解預設值和配置選項。

::: tip
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)章節，將 Maven Central 和／或 Snapshot 存儲庫新增至你的建置檔案中。
:::

向量存放庫的實作可以為你初始化所需的架構 (schema)，但你必須主動加入 (opt-in)：可以在 builder 中指定 `initializeSchema` 布林值，或是在 `application.properties` 檔案中設定 `…initialize-schema=true`。

::: info
架構初始化屬於主動加入機制。
`initialize-schema` 屬性與 `initializeSchema` builder 選項預設皆為 `false`。
:::

此外，你還需要一個已配置好的 `EmbeddingModel` bean。
詳情請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 章節。

現在，你可以在應用程式中將 `QdrantVectorStore` 自動裝配 (auto-wire) 為向量存放庫。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 Qdrant
vectorStore.add(documents);

// 檢索與查詢相似的文件
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 設定屬性 {#qdrant-vectorstore-properties}

若要連線至 Qdrant 並使用 `QdrantVectorStore`，你需要提供執行個體的存取詳細資訊。
可透過 Spring Boot 的 `application.yml` 提供簡易設定：

```yaml
spring:
  ai:
    vectorstore:
      qdrant:
        host: <qdrant host>
        port: <qdrant grpc port>
        api-key: <qdrant api key>
        collection-name: <collection name>
        content-field-name: <content field name>
        use-tls: false
        initialize-schema: true
```

以 `spring.ai.vectorstore.qdrant.*` 開頭的屬性用於配置 `QdrantVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.qdrant.host` | Qdrant 伺服器的主機名稱 | `localhost` |
| `spring.ai.vectorstore.qdrant.port` | Qdrant 伺服器的 gRPC 連接埠 | `6334` |
| `spring.ai.vectorstore.qdrant.api-key` | 用於驗證的 API 金鑰 | - |
| `spring.ai.vectorstore.qdrant.collection-name` | 要使用的 collection 名稱 | `vector_store` |
| `spring.ai.vectorstore.qdrant.content-field-name` | 在 Qdrant payload 中儲存文件內容的欄位名稱。在與使用不同欄位名稱（例如 "page_content"、"text"、"content"）的現有 collection 進行整合時非常有用。 | `doc_content` |
| `spring.ai.vectorstore.qdrant.use-tls` | 是否使用 TLS (HTTPS) | `false` |
| `spring.ai.vectorstore.qdrant.initialize-schema` | 是否初始化架構 | `false` |
| `spring.ai.vectorstore.qdrant.dimensions` | Collection 的向量大小。設定由 `initialize-schema` 建立的 collection 大小，也是 `upsert` 用來檢查向量大小的依據。若未設定，則會從現有 collection 讀取，或取自 `EmbeddingModel`。 | - |

## Upsert 支援 {#_upsert_support}

`QdrantVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以將文件與在其他位置計算好的嵌入向量一起寫入，而無需由存放庫來進行嵌入計算。
重複寫入相同的 ID 會取代既有的資料列，因此使用固定 ID 重新執行不會產生重複資料。
詳情請參閱[寫入使用者提供的嵌入向量](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，你也可以手動配置 Qdrant 向量存放庫。
為此，你需要將 `spring-ai-qdrant-store` 新增至你的專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-qdrant-store</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-qdrant-store'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

建立 Qdrant 用戶端 bean：

```java
@Bean
public QdrantClient qdrantClient() {
    QdrantGrpcClient.Builder grpcClientBuilder =
        QdrantGrpcClient.newBuilder(
            "<QDRANT_HOSTNAME>",
            <QDRANT_GRPC_PORT>,
            <IS_TLS>);
    grpcClientBuilder.withApiKey("<QDRANT_API_KEY>");

    return new QdrantClient(grpcClientBuilder.build());
}
```

接著使用 Builder 模式建立 `QdrantVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("custom-collection")     // 選填：預設為 "vector_store"
        .contentFieldName("page_content")        // 選填：預設為 "doc_content"
        .initializeSchema(true)                  // 選填：預設為 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 選填：預設為 TokenCountBatchingStrategy
        .build();
}

// 這裡可以是任何 EmbeddingModel 的實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 處理現有的 Collection {#_working_with_existing_collections}

將 Spring AI 與既有的 Qdrant collection 整合時，你可能需要設定內容欄位名稱以符合現有使用的架構。

預設情況下，`QdrantVectorStore` 會將文件內容儲存在名為 `doc_content` 的欄位中。
然而，現有的 collection 可能使用不同的命名慣例，例如 `page_content`、`text`、`content` 或其他自訂名稱。

### 使用自訂內容欄位名稱 {#_using_custom_content_field_names}

你可以設定內容欄位名稱以符合既有的 collection 架構：

***透過屬性設定：***

```yaml
spring:
  ai:
    vectorstore:
      qdrant:
        collection-name: my_existing_collection
        content-field-name: page_content  # 符合現有架構
```

***透過程式碼設定：***

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("my_existing_collection")
        .contentFieldName("text")  // 使用現有的欄位名稱
        .initializeSchema(false)   // 不要重新建立現有架構
        .build();
}
```

## 元資料篩選 {#_metadata_filtering}

你也可以在 Qdrant 存放庫中使用通用且具可攜性的[元資料篩選器](../../rag/vector-store/filters.md)。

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
        b.in("author", "john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
這些（具可攜性的）篩選運算式會自動轉換為專有的 Qdrant [篩選運算式](https://qdrant.tech/documentation/concepts/filtering/)。
:::

## 存取原生用戶端 {#_accessing_the_native_client}

Qdrant Vector Store 實作透過 `getNativeClient()` 方法提供了存取底層原生 Qdrant 用戶端 (`QdrantClient`) 的途徑：

```java
QdrantVectorStore vectorStore = context.getBean(QdrantVectorStore.class);
Optional<QdrantClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    QdrantClient client = nativeClient.get();
    // 使用原生用戶端執行 Qdrant 專屬的操作
}
```

原生用戶端可讓你存取可能未透過 `VectorStore` 介面公開的 Qdrant 專屬功能與操作。