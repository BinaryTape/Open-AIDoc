# S3 Vector Store

本節將逐步引導你設定 `S3VectorStore`，以儲存文件嵌入 (document embeddings) 並執行相似度搜尋。

[AWS S3 Vector Store](https://aws.amazon.com/s3/features/vectors/) 是一種無伺服器物件儲存服務，支援大規模儲存與查詢向量。

[S3 Vector Store API](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html) 擴充了 AWS S3 儲存貯體 (Bucket) 的核心功能，讓你可以將 S3 作為向量資料庫使用：

- 在向量儲存貯體內的向量索引中儲存向量及其元資料
- 透過金鑰檢索與刪除向量
- 透過元資料篩選器執行相似度搜尋

## 先決條件 {#_prerequisites}

1. 一個 S3 向量儲存貯體 (S3 Vector Store Bucket)

   - [如何建立 S3 向量儲存貯體](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors-buckets-create.html)

2. 用於計算文件嵌入的 `EmbeddingModel` 執行個體。
   有幾種可用的選項：

   - 若有需要，需提供 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 金鑰，以產生由 `S3VectorStore` 儲存的嵌入。

## 自動配置 {#_auto_configuration}

Spring AI 為 S3 Vector Store 提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-s3</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-s3'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔中。
:::

::: tip
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)小節，將 Maven Central 和/或快照存儲庫新增至你的建置檔中。
:::

請檢視向量存放區的[配置參數](#s3-properties)清單，以了解預設值與配置選項。

此外，你還需要一個已配置的 `EmbeddingModel` Bean。
更多資訊請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 小節。

現在，你可以在應用程式中將 `S3VectorStore` 作為向量存放區進行自動裝配 (auto-wire)。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 S3 向量儲存貯體
vectorStore.add(documents);

// 檢索與查詢相似的文件
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#s3-properties}

若要連接到 AWS S3 Vector Store 並使用 `S3VectorStore`，你需要建立一個 `S3VectorsClient` 的 `Bean`，並提供正確的憑據與區域。

以 `spring.ai.vectorstore.s3.*` 開頭的屬性用於配置 `S3VectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.s3.index-name` | 儲存向量的索引名稱（必填） | - |
| `spring.ai.vectorstore.s3.vector-bucket-name` | 索引所在的向量儲存貯體名稱（必填） | - |

## 元資料篩選 {#_metadata_filtering}

你也可以在 S3 Vector Store 中使用通用且具可移植性的[元資料篩選器](../../rag/vector-store/filters.md)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或是透過程式化方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression(b.and(
                b.in("country", "UK", "NL"),
                b.gte("year", 2020)).build()).build());
```

::: info
這些（具可移植性的）篩選運算式會自動轉換為 [AWS SDK Java V2 Filter Document 物件](https://sdk.amazonaws.com/java/api/latest/software/amazon/awssdk/core/document/Document.html)。
:::

例如，這個可移植的篩選運算式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

會轉換為 S3 Vector Store 的篩選格式：

```json
{"$and": [{"country": {"$in": ["UK", "NL"]}}, {"year": {"$gte": 2020}}]}
```

### 基於篩選器的刪除 {#_filter_based_deletion}

你也可以透過篩選運算式來刪除文件：

```java
vectorStore.delete("country in ['UK', 'NL'] && year >= 2020");
```

或是透過程式化方式：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.delete(b.and(
        b.in("country", "UK", "NL"),
        b.gte("year", 2020)).build());
```

::: info
S3 Vectors 未提供伺服器端的篩選刪除 API。
基於篩選器的刪除會列出索引中的所有向量（分頁處理，每頁 500 筆）並在本機求值篩選運算式。
對於大型索引，此操作的耗時與儲存的向量總數成正比。
:::

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，你也可以手動配置 S3 Vector Store。
為此，你需要將 `spring-ai-s3-vector-store` 新增至你的專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-s3-vector-store</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-s3-vector-store'
}
```

接著使用建造者模式 (Builder Pattern) 建立 `S3VectorStore` Bean：

```java
@Bean
VectorStore s3VectorStore(S3VectorsClient s3VectorsClient, EmbeddingModel embeddingModel) {
    S3VectorStore.Builder builder = new S3VectorStore.Builder(s3VectorsClient, embeddingModel); // 必要項目
    builder.indexName(properties.getIndexName()) // 必要項目，必須指定 indexName
            .vectorBucketName(properties.getVectorBucketName()) // 必要項目，必須指定 vectorBucketName
            .filterExpressionConverter(yourConverter);  // 選用項目，若你想覆寫預設的 filterConverter
    return builder.build();
	}

// 這可以是任何 EmbeddingModel 的實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 存取原生用戶端 {#_accessing_the_native_client}

S3 Vector Store 實作提供了存取底層原生 `S3VectorsClient` 用戶端的方式：

```java
S3VectorStore vectorStore = context.getBean(S3VectorStore.class);
Optional<S3VectorsClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    S3VectorsClient s3Client = nativeClient.get();
    // 使用原生用戶端執行 S3-Vector-Store 的專有操作
}
```

原生用戶端可讓你存取特定於 S3-Vector-Store 的功能與操作，這些功能可能並未透過 `VectorStore` 介面公開。