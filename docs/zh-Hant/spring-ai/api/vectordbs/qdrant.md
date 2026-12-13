# Qdrant

本節將引導您設定 Qdrant `VectorStore`，以儲存文件嵌入向量 (embeddings) 並執行相似度搜尋。

[Qdrant](https://www.qdrant.tech/) 是一個開源、高效能的向量搜尋引擎／資料庫。它使用 HNSW（Hierarchical Navigable Small World）演算法進行高效率的 k-NN 搜尋操作，並為基於元資料的查詢提供進階的篩選功能。

## 必要條件 {#_prerequisites}

- Qdrant 執行個體：請依照 Qdrant 文件中的[安裝指示](https://qdrant.tech/documentation/guides/installation/)設定 Qdrant 執行個體。
- 若有需要，請準備 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `QdrantVectorStore` 儲存的嵌入向量。

::: info
建議提前[建立](https://qdrant.tech/documentation/concepts/collections/#create-a-collection)具有適當維度與配置的 Qdrant 集合 (collection)。
若未建立該集合，`QdrantVectorStore` 將嘗試使用 `Cosine` 相似度以及配置的 `dimensions` 來建立集合；若未設定維度，則使用配置的 `EmbeddingModel` 之維度。
:::

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置與 starter 模組的構件名稱發生了重大變更。
請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)以獲取更多資訊。
:::

Spring AI 為 Qdrant 向量存儲庫提供 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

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
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

請查看向量存儲庫的[配置參數](#qdrant-vectorstore-properties)清單，以了解預設值和配置選項。

::: tip
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)小節，將 Maven Central 和／或 Snapshot 存儲庫新增至您的建置檔案中。
:::

向量存儲庫實作可為您初始化必要的架構，但您必須主動啟用：在 builder 中指定 `initializeSchema` 布林值，或在 `application.properties` 檔案中設定 `…initialize-schema=true`。

::: info
這是一項破壞性變更！在舊版 Spring AI 中，此架構初始化是預設執行的。
:::

此外，您還需要一個已配置的 `EmbeddingModel` Bean。請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 小節以獲取更多資訊。

現在您可以在應用程式中自動裝配 (auto-wire) `QdrantVectorStore` 作為向量存儲庫。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 Qdrant
vectorStore.add(documents);

// 擷取與查詢相似的文件
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#qdrant-vectorstore-properties}

若要連線至 Qdrant 並使用 `QdrantVectorStore`，您需要提供執行個體的存取詳細資訊。
可透過 Spring Boot 的 `application.yml` 提供簡易配置：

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
| `spring.ai.vectorstore.qdrant.host` | Qdrant 伺服器的主機位址 | `localhost` |
| `spring.ai.vectorstore.qdrant.port` | Qdrant 伺服器的 gRPC 連接埠 | `6334` |
| `spring.ai.vectorstore.qdrant.api-key` | 用於驗證的 API 金鑰 | - |
| `spring.ai.vectorstore.qdrant.collection-name` | 要使用的集合名稱 | `vector_store` |
| `spring.ai.vectorstore.qdrant.content-field-name` | 在 Qdrant payload 中儲存文件內容的欄位名稱。在與使用不同欄位名稱（例如 "page_content"、"text"、"content"）的現有集合整合時非常有用。 | `doc_content` |
| `spring.ai.vectorstore.qdrant.use-tls` | 是否使用 TLS (HTTPS) | `false` |
| `spring.ai.vectorstore.qdrant.initialize-schema` | 是否初始化架構 | `false` |
| `spring.ai.vectorstore.qdrant.dimensions` | 集合的向量大小。設定由 `initialize-schema` 所建立的集合大小，同時也是 `upsert` 檢查向量時所依據的大小。若未設定，則會從現有集合讀取，或是取自 `EmbeddingModel`。 | - |

## Upsert 支援 {#_upsert_support}

`QdrantVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此您可以將文件與在其他地方計算好的嵌入向量一起寫入，而不需要由存儲庫來進行嵌入。
再次寫入相同的 ID 將會取代現有資料列，因此使用穩定 ID 重新執行不會產生重複項目。
詳細資訊請參閱[寫入使用者提供的嵌入向量](./vectordbs.md#writing-precomputed-embeddings)。

## 手動配置 {#_manual_configuration}

您可以手動配置 Qdrant 向量存儲庫，而不使用 Spring Boot 自動配置。為此，您需要將 `spring-ai-qdrant-store` 新增至專案中：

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
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

建立 Qdrant 用戶端 Bean：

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

接著使用建造者模式 (builder pattern) 建立 `QdrantVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("custom-collection")     // 選用：預設為 "vector_store"
        .contentFieldName("page_content")        // 選用：預設為 "doc_content"
        .initializeSchema(true)                  // 選用：預設為 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 選用：預設為 TokenCountBatchingStrategy
        .build();
}

// 這可以是任何 EmbeddingModel 實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 使用現有集合 {#_working_with_existing_collections}

將 Spring AI 與既有的 Qdrant 集合整合時，您可能需要配置內容欄位名稱以符合已在使用的架構。

預設情況下，`QdrantVectorStore` 會將文件內容儲存在名為 `doc_content` 的欄位中。然而，現有的集合可能使用不同的命名慣例，例如 `page_content`、`text`、`content` 或其他自訂名稱。

### 使用自訂內容欄位名稱 {#_using_custom_content_field_names}

您可配置內容欄位名稱以符合現有的集合架構：

***透過屬性：***

```yaml
spring:
  ai:
    vectorstore:
      qdrant:
        collection-name: my_existing_collection
        content-field-name: page_content  # 符合現有架構
```

***透過程式碼：***

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("my_existing_collection")
        .contentFieldName("text")  // 使用現有欄位名稱
        .initializeSchema(false)   // 不重新建立現有架構
        .build();
}
```

## 元資料篩選 {#_metadata_filtering}

您也可以在 Qdrant 存儲庫中使用通用且具可攜性的[元資料篩選器](./vectordbs.md#metadata-filters)。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或者透過程式碼使用 `Filter.Expression` DSL：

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
這些（具可攜性的）篩選運算式會自動轉換為 Qdrant 專屬的[篩選運算式](https://qdrant.tech/documentation/concepts/filtering/)。
:::

## 存取原生用戶端 {#_accessing_the_native_client}

Qdrant 向量存儲庫實作可透過 `getNativeClient()` 方法存取底層的原生 Qdrant 用戶端 (`QdrantClient`)：

```java
QdrantVectorStore vectorStore = context.getBean(QdrantVectorStore.class);
Optional<QdrantClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    QdrantClient client = nativeClient.get();
    // 使用原生用戶端執行 Qdrant 特定的操作
}
```

原生用戶端讓您可以存取可能未透過 `VectorStore` 介面公開的 Qdrant 特定功能與操作。