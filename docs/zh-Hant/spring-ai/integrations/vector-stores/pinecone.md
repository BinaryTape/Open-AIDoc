# Pinecone

本節將引導你設定 Pinecone `VectorStore`，以儲存文件嵌入（embeddings）並執行相似度搜尋。

[Pinecone](https://www.pinecone.io/) 是一個熱門的雲端向量資料庫，可讓你高效地儲存並搜尋向量。

## 先決條件 {#_prerequisites}

1. Pinecone 帳戶：開始之前，請先註冊一個 [Pinecone 帳戶](https://app.pinecone.io/)。
2. Pinecone 專案：註冊完成後，產生一個 API 金鑰並建立索引。
   後續組態設定將需要這些詳細資訊。
3. 用於計算文件嵌入的 `EmbeddingModel` 執行個體。
   有多種選項可供選擇：

   - 如有需要，提供 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 金鑰，以產生由 `PineconeVectorStore` 儲存的嵌入。

若要設定 `PineconeVectorStore`，請從你的 Pinecone 帳戶中收集以下詳細資訊：

- Pinecone API 金鑰
- Pinecone 索引名稱
- Pinecone 命名空間

::: info
此資訊可在 Pinecone UI 入口網站中取得。
所有目前的 Pinecone 方案均支援命名空間，包括免費的 Starter 方案；每個無伺服器（serverless）索引的最大命名空間數量取決於你的方案。
:::

## 自動設定 {#_auto_configuration}

Spring AI 為 Pinecone Vector Store 提供了 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-pinecone</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pinecone'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)一節，將 Spring AI BOM 新增至你的建置檔案中。
:::

::: tip
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)一節，將 Maven Central 和/或 Snapshot Repositories 新增至你的建置檔案中。
:::

此外，你還需要一個已設定好的 `EmbeddingModel` bean。
請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 一節以取得更多資訊。

以下是所需 bean 的範例：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // Can be any other EmbeddingModel implementation.
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

若要連線至 Pinecone，你需要為你的執行個體提供存取詳細資訊。
你可以透過 Spring Boot 的 *application.properties* 提供簡單的組態設定：

```properties
spring.ai.vectorstore.pinecone.api-key=<your api key>
spring.ai.vectorstore.pinecone.index-name=<your index name>

# API key if needed, e.g. OpenAI
spring.ai.openai.api-key=<api-key>
```

請查看向量存放庫的[組態屬性](#_configuration_properties)清單，以了解預設值和組態選項。

現在你可以在應用程式中自動裝配（Auto-wire）Pinecone Vector Store 並使用它：

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 組態屬性 {#_configuration_properties}

你可以在 Spring Boot 組態中使用以下屬性來自訂 Pinecone 向量存放庫。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.pinecone.api-key` | Pinecone API 金鑰 | - |
| `spring.ai.vectorstore.pinecone.index-name` | Pinecone 索引名稱 | - |
| `spring.ai.vectorstore.pinecone.namespace` | Pinecone 命名空間 | - |
| `spring.ai.vectorstore.pinecone.content-field-name` | 用於儲存原始文字內容的 Pinecone 元資料欄位名稱。 | `document_content` |
| `spring.ai.vectorstore.pinecone.distance-metadata-field-name` | 用於儲存計算出的距離的 Pinecone 元資料欄位名稱。 | `distance` |
| `spring.ai.vectorstore.pinecone.server-side-timeout` |  | 20 sec. |

## 元資料篩選 {#_metadata_filtering}

你可以在 Pinecone 存放庫中使用通用且具可攜性的[元資料篩選器](../../rag/vector-store/filters.md)。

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
這些篩選運算式會轉換為對等的 Pinecone 篩選器。
:::

## 手動設定 {#_manual_configuration}

如果你偏好手動設定 `PineconeVectorStore`，可以使用 `PineconeVectorStore#Builder` 來完成。

將這些相依性新增至你的專案中：

- OpenAI：計算嵌入所需。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

- Pinecone

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-pinecone-store</artifactId>
</dependency>
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)一節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### 範例程式碼 {#_sample_code}

若要在應用程式中設定 Pinecone，可以使用以下設置：

```java
@Bean
public VectorStore pineconeVectorStore(EmbeddingModel embeddingModel) {
    return PineconeVectorStore.builder(embeddingModel)
            .apiKey(PINECONE_API_KEY)
            .indexName(PINECONE_INDEX_NAME)
            .namespace(PINECONE_NAMESPACE)
            .contentFieldName(CUSTOM_CONTENT_FIELD_NAME) // optional field to store the original content. Defaults to `document_content`
            .build();
}
```

在你的主要程式碼中，建立一些文件：

```java
List<Document> documents = List.of(
	new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
	new Document("The World is Big and Salvation Lurks Around the Corner"),
	new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));
```

將文件新增至 Pinecone：

```java
vectorStore.add(documents);
```

最後，檢索與查詢相似的文件：

```java
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

如果一切順利，你應該會檢索到包含文字「Spring AI rocks!!」的文件。

## 存取原生用戶端 {#_accessing_the_native_client}

Pinecone Vector Store 實作透過 `getNativeClient()` 方法提供了對底層原生 Pinecone 用戶端（`Pinecone`）的存取：

```java
PineconeVectorStore vectorStore = context.getBean(PineconeVectorStore.class);
Optional<Pinecone> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Pinecone client = nativeClient.get();
    // Use the native client for Pinecone-specific operations
}
```

原生用戶端可讓你有權存取可能未透過 `VectorStore` 介面公開的 Pinecone 專用功能與操作。