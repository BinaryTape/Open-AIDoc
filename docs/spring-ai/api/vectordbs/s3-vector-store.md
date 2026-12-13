# S3 向量存储

本节将向导您设置 `S3VectorStore` 以存储文档嵌入并执行相似度搜索。

[AWS S3 向量存储](https://aws.amazon.com/s3/features/vectors/) 是一种无服务器对象存储，支持大规模存储和查询向量。

[S3 Vector Store API](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html) 扩展了 AWS S3 存储桶的核心功能，允许您将 S3 用作向量数据库：

- 在哈希或 JSON 文档中存储向量及相关元数据
- 检索向量
- 执行向量搜索

## 先决条件 {#_prerequisites}

1. 一个 S3 Vector Store 存储桶

   - [如何创建 S3 Vector 存储桶](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors-buckets-create.html)

2. 用于计算文档嵌入的 `EmbeddingModel` 实例。有多种选项可用：

   - 如果需要，获取用于生成由 `S3VectorStore` 存储的嵌入的 [EmbeddingModel](../embeddings.md#available-implementations) API 密钥。

## 自动配置 {#_auto_configuration}

Spring AI 为 S3 向量存储提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-s3</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-s3'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，以将 Spring AI BOM 添加到您的构建文件中。
:::

::: tip
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，以将 Maven Central 和/或快照仓库添加到您的构建文件中。
:::

请查看向量存储的[配置参数](#s3-properties)列表，以了解默认值和配置选项。

此外，您需要一个已配置的 `EmbeddingModel` Bean。有关更多信息，请参阅 [EmbeddingModel](../embeddings.md#available-implementations) 部分。

现在，您可以将 `S3VectorStore` 作为向量存储自动装配到您的应用程序中。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 将文档添加到 S3 Vector Store 存储桶
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#s3-properties}

要连接到 AWS S3 Vector Store 并使用 `S3VectorStore`，您需要创建一个 `S3VectorsClient` 的 `Bean`，并为其提供正确的凭据和区域。

以 `spring.ai.vectorstore.s3.*` 开头的属性用于配置 `S3VectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.s3.index-name` | 用于存储向量的索引名称 | `spring-ai-index` |
| `spring.ai.vectorstore.s3.vector-bucket-name` | 向量所在的存储桶名称 | `my-vector-bucket-on-aws` |

## 元数据筛选 {#_metadata_filtering}

您也可以在 S3 Vector Store 中使用通用的可移植[元数据筛选器](./vectordbs.md#metadata-filters)。

例如，您可以使用文本表达式语言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或者以编程方式使用 `Filter.Expression` DSL：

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
这些（可移植）筛选表达式会自动转换为 [AWS SDK Java V2 Filter Document 对象](https://sdk.amazonaws.com/java/api/latest/software/amazon/awssdk/core/document/Document.html)。
:::

例如，这个可移植筛选表达式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

会被转换为 S3 Vector Store 筛选格式：

```json
{"$and": [{"country": {"$in": ["UK", "NL"]}}, {"year": {"$gte": 2020}}]}
```

### 基于筛选条件的删除 {#_filter_based_deletion}

您还可以通过筛选表达式删除文档：

```java
vectorStore.delete("country in ['UK', 'NL'] && year >= 2020");
```

或以编程方式：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.delete(b.and(
        b.in("country", "UK", "NL"),
        b.gte("year", 2020)).build());
```

::: info
S3 Vectors 不提供服务端按筛选条件删除的 API。
基于筛选条件的删除会列出索引中的所有向量（分页，每页 500 条），并在本地对筛选表达式求值。
对于大型索引，该操作的耗时与存储的向量总数成正比。
:::

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置，您还可以手动配置 S3 Vector Store。为此，您需要将 `spring-ai-s3-vector-store` 添加到项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-s3-vector-store</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-s3-vector-store'
}
```

然后使用构建器模式创建 `S3VectorStore` Bean：

```java
@Bean
VectorStore s3VectorStore(S3VectorsClient s3VectorsClient, EmbeddingModel embeddingModel) {
    S3VectorStore.Builder builder = new S3VectorStore.Builder(s3VectorsClient, embeddingModel); // 必需
    builder.indexName(properties.getIndexName()) // 必需，必须指定 indexName
            .vectorBucketName(properties.getVectorBucketName()) // 必需，必须指定 vectorBucketName
            .filterExpressionConverter(yourConverter);  // 可选，如果您想覆盖默认的 filterConverter
    return builder.build();
	}

// 这可以是任何 EmbeddingModel 实现
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 访问原生客户端 {#_accessing_the_native_client}

S3 Vector Store 实现提供了对底层原生 `S3VectorsClient` 客户端的访问：

```java
S3VectorStore vectorStore = context.getBean(S3VectorStore.class);
Optional<S3VectorsClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    S3VectorsClient s3Client = nativeClient.get();
    // 使用原生客户端执行特定于 S3 Vector Store 的操作
}
```

原生客户端允许您访问可能未通过 `VectorStore` 接口公开的特定于 S3 Vector Store 的功能和操作。