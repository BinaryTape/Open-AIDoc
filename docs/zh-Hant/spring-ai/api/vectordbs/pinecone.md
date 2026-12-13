# Pinecone

本節將引導您設定 Pinecone `VectorStore`，以儲存文件嵌入 (document embeddings) 並執行相似度搜尋。

[Pinecone](https://www.pinecone.io/) 是一個熱門的雲端向量資料庫，可讓您有效率地儲存與搜尋向量。

## 先決條件 {#_prerequisites}

1. Pinecone 帳戶：開始之前，請先註冊一個 [Pinecone 帳戶](https://app.pinecone.io/)。
2. Pinecone 專案：註冊後，產生 API 金鑰並建立索引。配置時將需要這些詳細資訊。
3. 用於計算文件嵌入的 `EmbeddingModel` 執行個體。有數個選項可供選擇：

   - 若有需要，提供用於 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `PineconeVectorStore` 儲存的嵌入。

若要設定 `PineconeVectorStore`，請從您的 Pinecone 帳戶中收集以下詳細資訊：

- Pinecone API 金鑰
- Pinecone 索引名稱
- Pinecone 命名空間

::: info
此資訊可在 Pinecone UI 入口網站中取得。
所有目前的 Pinecone 方案（包含免費的 Starter 方案）皆支援命名空間；每個無伺服器索引的命名空間上限取決於您的方案。
:::

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置、starter 模組的構件名稱發生了重大變更。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Pinecone 向量存放庫提供 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-pinecone</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pinecone'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，以將 Spring AI BOM 新增至您的建置檔案。
:::

::: tip
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)小節，以將 Maven Central 和／或 Snapshot 儲存庫新增至您的建置檔案。
:::

此外，您還需要一個已配置好的 `EmbeddingModel` Bean。如需更多資訊，請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 小節。

以下是所需 Bean 的範例：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // Can be any other EmbeddingModel implementation.
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

若要連線至 Pinecone，您需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 *application.properties* 提供簡單的配置：

```properties
spring.ai.vectorstore.pinecone.api-key=<your api key>
spring.ai.vectorstore.pinecone.index-name=<your index name>

# API key if needed, e.g. OpenAI
spring.ai.openai.api.key=<api-key>
```

請查看向量存放庫的[配置屬性](#_configuration_properties)清單，以了解預設值與配置選項。

現在您可以在應用程式中自動裝配 (Auto-wire) Pinecone 向量存放庫並使用它：

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 新增文件
vectorStore.add(documents);

// 擷取與查詢相似的文件
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#_configuration_properties}

您可以在 Spring Boot 配置中使用下列屬性來自訂 Pinecone 向量存放庫。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.pinecone.api-key` | Pinecone API 金鑰 | - |
| `spring.ai.vectorstore.pinecone.index-name` | Pinecone 索引名稱 | - |
| `spring.ai.vectorstore.pinecone.namespace` | Pinecone 命名空間 | - |
| `spring.ai.vectorstore.pinecone.content-field-name` | 用於儲存原始文字內容的 Pinecone 元資料欄位名稱。 | `document_content` |
| `spring.ai.vectorstore.pinecone.distance-metadata-field-name` | 用於儲存計算出的距離的 Pinecone 元資料欄位名稱。 | `distance` |
| `spring.ai.vectorstore.pinecone.server-side-timeout` |  | 20 秒 |

## 元資料篩選 {#_metadata_filtering}

您可以搭配 Pinecone 存放庫使用通用且可移植的[元資料篩選器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或以程式設計方式使用 `Filter.Expression` DSL：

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

## 手動配置 {#_manual_configuration}

如果您偏好手動配置 `PineconeVectorStore`，可以使用 `PineconeVectorStore#Builder`。

將這些相依性新增至您的專案中：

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
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，以將 Spring AI BOM 新增至您的建置檔案。
:::

### 範例程式碼 {#_sample_code}

若要在應用程式中配置 Pinecone，您可以使用以下設定：

```java
@Bean
public VectorStore pineconeVectorStore(EmbeddingModel embeddingModel) {
    return PineconeVectorStore.builder(embeddingModel)
            .apiKey(PINECONE_API_KEY)
            .indexName(PINECONE_INDEX_NAME)
            .namespace(PINECONE_NAMESPACE)
            .contentFieldName(CUSTOM_CONTENT_FIELD_NAME) // 用於儲存原始內容的選填欄位。預設為 `document_content`
            .build();
}
```

在您的主程式碼中建立一些文件：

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

最後，擷取與查詢相似的文件：

```java
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

如果一切順利，您應該會擷取到包含文字 "Spring AI rocks!!" 的文件。

## 存取原生用戶端 {#_accessing_the_native_client}

Pinecone 向量存放庫實作透過 `getNativeClient()` 方法提供對底層原生 Pinecone 用戶端 (`Pinecone`) 的存取：

```java
PineconeVectorStore vectorStore = context.getBean(PineconeVectorStore.class);
Optional<Pinecone> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Pinecone client = nativeClient.get();
    // 使用原生用戶端執行 Pinecone 專屬的操作
}
```

原生用戶端可讓您存取可能未透過 `VectorStore` 介面公開的 Pinecone 專屬功能與操作。