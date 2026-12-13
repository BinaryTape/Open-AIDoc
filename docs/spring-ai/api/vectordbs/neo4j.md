# Neo4j

本节将指引你设置 `Neo4jVectorStore` 以存储文档嵌入（embeddings）并执行相似度搜索。

[Neo4j](https://neo4j.com) 是一个开源的 NoSQL 图数据库。
它是完全支持事务的数据库 (ACID)，将数据以由节点和连接它们的关系构成的图结构进行存储。
它受现实世界结构的启发，在保证复杂数据高查询性能的同时，对开发者而言依然直观且简单。

[Neo4j 的向量搜索](https://neo4j.com/docs/cypher-manual/current/indexes-for-vector-search/)允许用户从大型数据集中查询向量嵌入。
嵌入是数据对象（例如文本、图像、音频或文档）的数值表示。
嵌入可以存储在 *Node* 属性上，并可以使用 `db.index.vector.queryNodes()` 函数进行查询。
这些索引由 Lucene 提供支持，使用分层可导航小世界图（Hierarchical Navigable Small World Graph，HNSW）在向量字段上执行 k 近似最近邻 (k-ANN) 查询。

## 前提条件 {#_prerequisites}

- 一个正在运行的 Neo4j (5.15+) 实例。可使用以下选项：

  - [Docker](https://hub.docker.com/_/neo4j) 镜像
  - [Neo4j Desktop](https://neo4j.com/download/)
  - [Neo4j Aura](https://neo4j.com/cloud/aura-free/)
  - [Neo4j Server](https://neo4j.com/deployment-center/) 实例

- 如果需要，提供用于生成由 `Neo4jVectorStore` 存储的嵌入的 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 密钥。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置、Starter 模块的构件名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Neo4j 向量存储提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-neo4j</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-neo4j'
}
```

::: tip
参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到构建文件中。
:::

请查看向量存储的[配置属性](#neo4jvector-properties)列表，以了解默认值和配置选项。

::: tip
参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，将 Maven Central 和/或快照仓库添加到构建文件中。
:::

向量存储实现可以为你初始化所需的架构，但你必须主动选择加入：在相应的构造函数中指定 `initializeSchema` 布尔值，或者在 `application.properties` 文件中设置 `…initialize-schema=true`。

::: info
这是一项破坏性变更！在 Spring AI 的早期版本中，此架构初始化是默认执行的。
:::

此外，你还需要一个配置好的 `EmbeddingModel` Bean。详细了解请参阅 [EmbeddingModel](../embeddings.md#available-implementations) 部分。

现在你可以在应用程序中自动装配 `Neo4jVectorStore` 作为向量存储。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 将文档添加到 Neo4j
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#neo4jvector-properties}

要连接到 Neo4j 并使用 `Neo4jVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供简单的配置：

```yaml
spring:
  neo4j:
    uri: <neo4j instance URI>
    authentication:
      username: <neo4j username>
      password: <neo4j password>
  ai:
    vectorstore:
      neo4j:
        initialize-schema: true
        database-name: neo4j
        index-name: custom-index
        embedding-dimension: 1536
        distance-type: cosine
```

以 `spring.neo4j.*` 开头的 Spring Boot 属性用于配置 Neo4j 客户端：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `spring.neo4j.uri` | 连接到 Neo4j 实例的 URI | `neo4j://localhost:7687` |
| `spring.neo4j.authentication.username` | 用于 Neo4j 身份验证的用户名 | `neo4j` |
| `spring.neo4j.authentication.password` | 用于 Neo4j 身份验证的密码 | - |

以 `spring.ai.vectorstore.neo4j.*` 开头的属性用于配置 `Neo4jVectorStore`：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.neo4j.initialize-schema` | 是否初始化所需的架构 | `false` |
| `spring.ai.vectorstore.neo4j.database-name` | 要使用的 Neo4j 数据库名称 | `neo4j` |
| `spring.ai.vectorstore.neo4j.index-name` | 用于存储向量的索引名称 | `spring-ai-document-index` |
| `spring.ai.vectorstore.neo4j.embedding-dimension` | 向量的维数。未设置时，将从向量索引读取，或者对于新索引，从嵌入模型读取。 | - |
| `spring.ai.vectorstore.neo4j.distance-type` | 要使用的距离函数 | `cosine` |
| `spring.ai.vectorstore.neo4j.label` | 用于文档节点的标签 | `Document` |
| `spring.ai.vectorstore.neo4j.embedding-property` | 用于存储嵌入的属性名称 | `embedding` |

支持以下距离函数：

- `cosine` - 默认值，适用于大多数用例。度量向量之间的余弦相似度。
- `euclidean` - 向量之间的欧几里得距离。值越小表示相似度越高。

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置之外，你还可以手动配置 Neo4j 向量存储。为此，你需要将 `spring-ai-neo4j-store` 添加到项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-neo4j-store</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-neo4j-store'
}
```

::: tip
参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到构建文件中。
:::

创建一个 Neo4j `Driver` Bean。
阅读 [Neo4j 文档](https://neo4j.com/docs/java-manual/current/client-applications/)以深入了解有关自定义驱动程序配置的信息。

```java
@Bean
public Driver driver() {
    return GraphDatabase.driver("neo4j://<host>:<bolt-port>",
            AuthTokens.basic("<username>", "<password>"));
}
```

然后使用 Builder 模式创建 `Neo4jVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(Driver driver, EmbeddingModel embeddingModel) {
    return Neo4jVectorStore.builder(driver, embeddingModel)
        .databaseName("neo4j")                // 可选：默认为 "neo4j"
        .distanceType(Neo4jDistanceType.COSINE) // 可选：默认为 COSINE
        .embeddingDimension(1536)              // 可选：从索引或嵌入模型读取
        .label("Document")                     // 可选：默认为 "Document"
        .embeddingProperty("embedding")        // 可选：默认为 "embedding"
        .indexName("custom-index")             // 可选：默认为 "spring-ai-document-index"
        .initializeSchema(true)                // 可选：默认为 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 可选：默认为 TokenCountBatchingStrategy
        .build();
}

// 这可以是任何 EmbeddingModel 实现
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 支持 {#_upsert_support}

`Neo4jVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他地方计算好的嵌入一起写入，而不是由存储库来为它们生成嵌入。
再次写入相同的 ID 会替换文本、嵌入和元数据，且遗漏的元数据键会被移除。
节点的其他属性、标签和关系将予以保留。
向量大小取自配置的 `embeddingDimension` 或从向量索引的 `vector.dimensions` 选项中读取，因此不会调用嵌入模型。
Neo4j 存储错误大小的向量时不会报错，但会将该节点排除在索引之外，因此存储在写入任何内容之前会检查整个批次，并在无法读取索引时拒绝 upsert。
一个批次在单个事务中写入。
有关详细信息，请参阅[写入用户提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

## 元数据过滤 {#_metadata_filtering}

你也可以在 Neo4j 存储中使用通用、可移植的[元数据过滤器](./vectordbs.md#metadata-filters)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

或者使用 `Filter.Expression` DSL 以编程方式进行：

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
这些（可移植的）过滤表达式会自动转换为专有的 Neo4j `WHERE` [过滤表达式](https://neo4j.com/developer/cypher/filtering-query-results/)。
:::

例如，此可移植过滤表达式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

会被转换为专有的 Neo4j 过滤格式：

```text
node.`metadata.author` IN ["john","jill"] AND node.`metadata.'article_type'` = "blog"
```

## 访问原生客户端 {#_accessing_the_native_client}

Neo4j 向量存储实现通过 `getNativeClient()` 方法提供对底层原生 Neo4j 客户端 (`Driver`) 的访问：

```java
Neo4jVectorStore vectorStore = context.getBean(Neo4jVectorStore.class);
Optional<Driver> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Driver driver = nativeClient.get();
    // 使用原生客户端执行 Neo4j 特定的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的 Neo4j 特定功能和操作。