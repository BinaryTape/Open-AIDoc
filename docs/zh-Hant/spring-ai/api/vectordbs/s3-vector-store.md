# S3 Vector Store

本節將引導你設定 `S3VectorStore` 以儲存文件嵌入向量 (document embeddings) 並執行相似度搜尋。

[AWS S3 Vector Store](https://aws.amazon.com/s3/features/vectors/) 是一種無伺服器物件儲存，支援大規模儲存與查詢向量。

[S3 Vector Store API](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html) 擴充了 AWS S3 儲存貯體 (Bucket) 的核心功能，並允許你將 S3 作為向量資料庫使用：

- 在雜湊或 JSON 文件中儲存向量及相關的元資料
- 擷取向量
- 執行向量搜尋

## 先決條件 {#_prerequisites}

1. 一個 S3 Vector Store 儲存貯體 (Bucket)

   - [如何建立 S3 向量儲存貯體](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors-buckets-create.html)

2. 用於計算文件嵌入向量的 `EmbeddingModel` 執行個體。有多種選項可供選擇：

   - 若有需要，需提供用於 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `S3VectorStore` 儲存的嵌入向量。

## 自動配置 {#_auto_configuration}

Spring AI 為 S3 Vector Store 提供 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-s3</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-s3'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

::: tip
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)章節，將 Maven Central 及／或 Snapshot 存儲庫新增至你的建置檔案中。
:::

請查看向量存放庫的[配置參數](#s3-properties)清單，以了解預設值和配置選項。

此外，你還需要一個已配置好的 `EmbeddingModel` bean。如需更多資訊，請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 章節。

現在你可以在應用程式中將 `S3VectorStore` 作為向量存放庫進行自動裝配 (auto-wire)。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 S3 Vector Store 儲存貯體
vectorStore.add(documents);

// 擷取與查詢相似的文件
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#s3-properties}

若要連線至 AWS S3 Vector Store 並使用 `S3VectorStore`，你需要建立一個 `S3VectorsClient` 的 `Bean`，且必須為其提供正確的憑據與區域 (Region)。

以 `spring.ai.vectorstore.s3.*` 開頭的屬性用於配置 `S3VectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.s3.index-name` | 用於儲存向量的索引名稱 | `spring-ai-index` |
| `spring.ai.vectorstore.s3.vector-bucket-name` | 向量所在的儲存貯體名稱 | `my-vector-bucket-on-aws` |

## 元資料篩選 {#_metadata_filtering}

你也可以在 S3 Vector Store 中使用通用且可移植的[元資料篩選器](./vectordbs.md#metadata-filters)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或是以程式化方式使用 `Filter.Expression` DSL：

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
這些（可移植的）篩選運算式會自動轉換為 [AWS SDK Java V2 Filter Document 物件](https://sdk.amazonaws.com/java/api/latest/software/amazon/awssdk/core/document/Document.html)。
:::

例如，這個可移植的篩選運算式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

會轉換為 S3 Vector Store 篩選格式：

```json
{"$and": [{"country": {"$in": ["UK", "NL"]}}, {"year": {"$gte": 2020}}]}
```

### 基於篩選條件的刪除 {#_filter_based_deletion}

你也可以透過篩選運算式刪除文件：

```java
vectorStore.delete("country in ['UK', 'NL'] && year >= 2020");
```

或以程式化方式刪除：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.delete(b.and(
        b.in("country", "UK", "NL"),
        b.gte("year", 2020)).build());
```

::: info
S3 Vectors 未提供伺服器端依篩選條件刪除的 API。
基於篩選條件的刪除會列出索引中的所有向量（分頁處理，每頁 500 筆），並於本機評估篩選運算式。
對於大型索引，此操作耗費的時間與儲存的向量總數成正比。
:::

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，你也可以手動配置 S3 Vector Store。為此，你需要將 `spring-ai-s3-vector-store` 新增至你的專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-s3-vector-store</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-s3-vector-store'
}
```

接著使用 Builder 模式建立 `S3VectorStore` bean：

```java
@Bean
VectorStore s3VectorStore(S3VectorsClient s3VectorsClient, EmbeddingModel embeddingModel) {
    S3VectorStore.Builder builder = new S3VectorStore.Builder(s3VectorsClient, embeddingModel); // 必要項
    builder.indexName(properties.getIndexName()) // 必要項，必須指定 indexName
            .vectorBucketName(properties.getVectorBucketName()) // 必要項，必須指定 vectorBucketName
            .filterExpressionConverter(yourConverter);  // 選用項，若你想覆寫預設的 filterConverter
    return builder.build();
	}

// 這可以是任何 EmbeddingModel 實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 存取原生用戶端 {#_accessing_the_native_client}

S3 Vector Store 實作提供了對底層原生 `S3VectorsClient` 用戶端的存取：

```java
S3VectorStore vectorStore = context.getBean(S3VectorStore.class);
Optional<S3VectorsClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    S3VectorsClient s3Client = nativeClient.get();
    // 使用原生用戶端執行 S3-Vector-Store 的專屬操作
}
```

原生用戶端可讓你存取未透過 `VectorStore` 介面公開的 S3-Vector-Store 專屬功能與操作。