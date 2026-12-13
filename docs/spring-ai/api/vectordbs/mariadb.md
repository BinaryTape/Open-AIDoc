# MariaDB 向量存储

本节将指导你设置 `MariaDBVectorStore`，以存储文档嵌入并执行相似度搜索。

[MariaDB Vector](https://mariadb.org/projects/mariadb-vector/) 是 MariaDB 11.7 的一部分，支持存储和搜索由机器学习生成的嵌入。
它利用向量索引提供高效的向量相似度搜索功能，同时支持余弦相似度（cosine similarity）和欧氏距离（Euclidean distance）度量指标。

## 前提条件 {#_prerequisites}

- 运行中的 MariaDB (11.7+) 实例。可选用以下选项：

  - [Docker](https://hub.docker.com/_/mariadb) 镜像
  - [MariaDB Server](https://mariadb.org/download/)
  - [MariaDB SkySQL](https://mariadb.com/products/skysql/)

- （如果需要）用于 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 密钥，以便生成由 `MariaDBVectorStore` 存储的嵌入。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置、Starter 模块的构件名称发生了重大变更。
详情请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 MariaDB 向量存储提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mariadb</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mariadb'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

向量存储实现可以为你初始化所需的架构，但你必须显式选择启用：可以在相应的构造函数中指定 `initializeSchema` 布尔值，或者在 `application.properties` 文件中设置 `…initialize-schema=true`。

::: info
这是一项重大变更！在 Spring AI 的早期版本中，此架构初始化默认进行。
:::

此外，你还需要一个配置好的 `EmbeddingModel` Bean。
更多信息请参阅 [EmbeddingModel](../embeddings.md#available-implementations) 部分。

例如，若要使用 [OpenAI EmbeddingModel](../embeddings/openai-embeddings.md)，请添加以下依赖项：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，将 Maven Central 和/或快照仓库添加到你的构建文件中。
:::

现在你可以在应用程序中自动装配 `MariaDBVectorStore`：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 将文档添加到 MariaDB
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#mariadbvector-properties}

要连接到 MariaDB 并使用 `MariaDBVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供一个简单的配置：

```yaml
spring:
  datasource:
    url: jdbc:mariadb://localhost/db
    username: myUser
    password: myPassword
  ai:
    vectorstore:
      mariadb:
        initialize-schema: true
        distance-type: COSINE
        dimensions: 1536
```

::: tip
如果你通过 [Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose)
或 [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers) 将 MariaDB Vector 作为 Spring Boot 开发者服务运行，
则无需配置 URL、用户名和密码，因为它们会由 Spring Boot 自动配置。
:::

以 `spring.ai.vectorstore.mariadb.*` 开头的属性用于配置 `MariaDBVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.mariadb.initialize-schema` | 是否初始化所需的架构 | `false` |
| `spring.ai.vectorstore.mariadb.distance-type` | 搜索距离类型。使用 `COSINE`（默认）或 `EUCLIDEAN`。如果向量已归一化为长度 1，可使用 `EUCLIDEAN` 以获得最佳性能。 | `COSINE` |
| `spring.ai.vectorstore.mariadb.dimensions` | 嵌入维度。如果未显式指定，将从提供的 `EmbeddingModel` 中获取维度。 | `1536` |
| `spring.ai.vectorstore.mariadb.remove-existing-vector-store-table` | 启动时删除现有的向量存储表。 | `false` |
| `spring.ai.vectorstore.mariadb.schema-name` | 向量存储架构名称 | `null` |
| `spring.ai.vectorstore.mariadb.table-name` | 向量存储表名 | `vector_store` |
| `spring.ai.vectorstore.mariadb.schema-validation` | 启用架构和表名验证，以确保它们是有效且存在的对象。 | `false` |

::: tip
如果你配置了自定义架构和/或表名，请考虑通过设置 `spring.ai.vectorstore.mariadb.schema-validation=true` 来启用架构验证。
这可以确保名称的正确性并降低 SQL 注入攻击的风险。
:::

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置外，你还可以手动配置 MariaDB 向量存储。
为此，你需要向项目中添加以下依赖项：

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
    <groupId>org.mariadb.jdbc</groupId>
    <artifactId>mariadb-java-client</artifactId>
    <scope>runtime</scope>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mariadb-store</artifactId>
</dependency>
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

然后使用构建器模式创建 `MariaDBVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return MariaDBVectorStore.builder(jdbcTemplate, embeddingModel)
        .dimensions(1536)                      // 可选：默认为 1536
        .distanceType(MariaDBDistanceType.COSINE) // 可选：默认为 COSINE
        .schemaName("mydb")                    // 可选：默认为 null
        .vectorTableName("custom_vectors")     // 可选：默认为 "vector_store"
        .contentFieldName("text")             // 可选：默认为 "content"
        .embeddingFieldName("embedding")      // 可选：默认为 "embedding"
        .idFieldName("doc_id")                // 可选：默认为 "id"
        .metadataFieldName("meta")           // 可选：默认为 "metadata"
        .initializeSchema(true)               // 可选：默认为 false
        .schemaValidation(true)              // 可选：默认为 false
        .removeExistingVectorStoreTable(false) // 可选：默认为 false
        .maxDocumentBatchSize(10000)         // 可选：默认为 10000
        .build();
}

// 可以是任何 EmbeddingModel 实现
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 支持 {#_upsert_support}

`MariaDBVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他地方计算出的嵌入一起写入，而无需让向量存储对其进行嵌入。
再次写入相同的 ID 会替换现有行的内容、元数据和嵌入，因此使用稳定的 ID 重新运行不会产生重复项。
ID 列是一个 `UUID`，因此 ID 必须是 UUID。
向量大小取自配置的 `dimensions` 或从现有嵌入列的 `VECTOR(n)` 类型中读取，因此不会调用嵌入模型。
对包含向量索引的表进行并发写入可能会因 MariaDB 死锁错误而失败（即使 ID 不同也是如此），因此请重试以这种方式失败的写入。
详情请参阅[写入用户提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

## 元数据过滤 {#_metadata_filtering}

你可以将通用且可移植的[元数据筛选器](./vectordbs.md#metadata-filters)与 MariaDB 向量存储结合使用。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或者以编程方式使用 `Filter.Expression` DSL：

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
这些筛选表达式会自动转换为等效的 MariaDB JSON 路径表达式。
:::

## 相似度分数 {#_similarity_scores}

MariaDB 向量存储会自动计算相似度搜索返回文档的相似度分数。
这些分数提供了每个文档与你的搜索查询匹配程度的归一化度量。

### 分数计算 {#_score_calculation}

相似度分数通过公式 `score = 1.0 - distance` 计算，其中：

- 分数：介于 `0.0` 和 `1.0` 之间的值，其中 `1.0` 表示完全相似，`0.0` 表示完全不相似
- 距离：使用配置的距离类型（`COSINE` 或 `EUCLIDEAN`）计算出的原始距离值

这意味着距离更小（更相似）的文档将具有更高的分数，使结果更易于直观理解。

### 访问分数 {#_accessing_scores}

你可以通过 `getScore()` 方法访问每个文档的相似度分数：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(5)
        .build());

for (Document doc : results) {
    double score = doc.getScore();  // 介于 0.0 和 1.0 之间的值
    System.out.println("Document: " + doc.getText());
    System.out.println("Similarity Score: " + score);
}
```

### 搜索结果排序 {#_search_results_ordering}

搜索结果会自动按相似度分数降序排列（最高分排在最前）。
这确保了最相关的文档显示在搜索结果的顶部。

### 距离元数据 {#_distance_metadata}

除了相似度分数外，原始距离值在文档元数据中仍然可用：

```java
for (Document doc : results) {
    double score = doc.getScore();
    float distance = (Float) doc.getMetadata().get("distance");

    System.out.println("Score: " + score + ", Distance: " + distance);
}
```

### 相似度阈值 {#_similarity_threshold}

在搜索请求中使用相似度阈值时，请将阈值指定为分数值（`0.0` 到 `1.0`），而不是距离值：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(10)
        .similarityThreshold(0.8)  // 仅返回分数 >= 0.8 的文档
        .build());
```

这使得阈值更加一致且直观——值越高意味着搜索越严格，仅返回高度相似的文档。

## 访问原生客户端 {#_accessing_the_native_client}

MariaDB 向量存储实现通过 `getNativeClient()` 方法提供对底层原生 JDBC 客户端（`JdbcTemplate`）的访问：

```java
MariaDBVectorStore vectorStore = context.getBean(MariaDBVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // 使用原生客户端执行特定于 MariaDB 的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的特定于 MariaDB 的功能和操作。