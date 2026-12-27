# Neo4j

本节将引导你设置 `Neo4jVectorStore` 以存储文档嵌入并执行相似度搜索。

[Neo4j](https://neo4j.com) 是一个开源的 NoSQL 图数据库。
它是一个完全事务型数据库（ACID），将数据以图的形式进行结构化存储，由通过关系相互连接的节点组成。
受到现实世界结构的启发，它在对复杂数据保持高查询性能的同时，对开发者而言依然直观且简便。

[Neo4j 的向量搜索](https://neo4j.com/docs/cypher-manual/current/indexes-for-vector-search/)允许用户从大型数据集中查询向量嵌入。
嵌入是数据对象（如文本、图像、音频或文档）的数值表示。
嵌入可以存储在 *Node* 属性上，并可以使用 `db.index.vector.queryNodes()` 函数进行查询。
这些索引由 Lucene 提供支持，使用分层可导航小世界图（Hierarchical Navigable Small World Graph，HNSW）在向量字段上执行 k 近似最近邻（k-ANN）查询。

## 先决条件 {#_prerequisites}

- 一个正在运行的 Neo4j (5.15+) 实例。
  可选择以下方式：

  - [Docker](https://hub.docker.com/_/neo4j) 镜像
  - [Neo4j Desktop](https://neo4j.com/download/)
  - [Neo4j Aura](https://neo4j.com/cloud/aura-free/)
  - [Neo4j Server](https://neo4j.com/deployment-center/) 实例

- 如果需要，提供用于 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 密钥，以生成由 `Neo4jVectorStore` 存储的嵌入。

## 自动配置 {#_auto_configuration}

Spring AI 为 Neo4j 向量存储提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-neo4j</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-neo4j'
}
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

请查看向量存储的[配置属性](#neo4jvector-properties)列表，以了解默认值和配置选项。

::: tip
请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)部分，将 Maven Central 和/或 Snapshot 仓库添加到你的构建文件中。
:::

向量存储实现可以为你初始化所需的架构，但你必须主动选择启用：在相应的构造函数中指定 `initializeSchema` 布尔值，或者在 `application.properties` 文件中设置 `…initialize-schema=true`。

::: info
架构初始化为自主选择启用。
`initialize-schema` 属性和 `initializeSchema` 构建器选项的默认值均为 `false`。
:::

此外，你还需要一个配置好的 `EmbeddingModel` bean。
有关更多信息，请参阅 [EmbeddingModel](../../models/embeddings.md#available-implementations) 部分。

现在你可以在应用程序中将 `Neo4jVectorStore` 作为向量存储自动装配。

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
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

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

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.neo4j.uri` | 用于连接 Neo4j 实例的 URI | `neo4j://localhost:7687` |
| `spring.neo4j.authentication.username` | 用于 Neo4j 身份验证的用户名 | `neo4j` |
| `spring.neo4j.authentication.password` | 用于 Neo4j 身份验证的密码 | - |

以 `spring.ai.vectorstore.neo4j.*` 开头的属性用于配置 `Neo4jVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.neo4j.initialize-schema` | 是否初始化所需的架构 | `false` |
| `spring.ai.vectorstore.neo4j.database-name` | 要使用的 Neo4j 数据库名称 | `neo4j` |
| `spring.ai.vectorstore.neo4j.index-name` | 用于存储向量的索引名称 | `spring-ai-document-index` |
| `spring.ai.vectorstore.neo4j.embedding-dimension` | 向量的维度大小。未设置时，将从向量索引中读取，对于新索引则从嵌入模型中读取。 | - |
| `spring.ai.vectorstore.neo4j.distance-type` | 要使用的距离函数 | `cosine` |
| `spring.ai.vectorstore.neo4j.label` | 用于文档节点的标签 | `Document` |
| `spring.ai.vectorstore.neo4j.embedding-property` | 用于存储嵌入的属性名称 | `embedding` |

提供以下距离函数：

- `cosine` - 默认值，适用于大多数用例。测量向量之间的余弦相似度。
- `euclidean` - 向量之间的欧几里得距离。数值越小表示相似度越高。

## 手动配置 {#_manual_configuration}

你可以手动配置 Neo4j 向量存储，而不是使用 Spring Boot 自动配置。
为此，你需要将 `spring-ai-neo4j-store` 添加到你的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-neo4j-store</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-neo4j-store'
}
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

创建一个 Neo4j `Driver` bean。
有关自定义驱动程序配置的更深入信息，请阅读 [Neo4j 文档](https://neo4j.com/docs/java-manual/current/client-applications/)。

```java
@Bean
public Driver driver() {
    return GraphDatabase.driver("neo4j://<host>:<bolt-port>",
            AuthTokens.basic("<username>", "<password>"));
}
```

然后使用构建器模式创建 `Neo4jVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(Driver driver, EmbeddingModel embeddingModel) {
    return Neo4jVectorStore.builder(driver, embeddingModel)
        .databaseName("neo4j")                // 可选：默认为 "neo4j"
        .distanceType(Neo4jDistanceType.COSINE) // 可选：默认为 COSINE
        .embeddingDimension(1536)              // 可选：从索引或嵌入模型中读取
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

`Neo4jVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以写入文档以及在其他地方计算好的嵌入，而无需让存储库去计算嵌入。
再次写入相同的 id 会替换文本、嵌入和元数据，并且未包含的元数据键将被移除。
节点的其他属性、标签和关系将予以保留。
向量大小取自配置的 `embeddingDimension` 或从向量索引的 `vector.dimensions` 选项中读取，因此不会调用嵌入模型。
Neo4j 会毫无提示地存储大小错误的向量并将其排除在索引之外，因此存储库会在写入任何内容之前检查整个批次，并在无法读取索引时拒绝 upsert。
一个批次将在一个事务中写入。
有关详细信息，请参阅[写入用户提供的嵌入](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

## 元数据过滤 {#_metadata_filtering}

你也可以在 Neo4j 存储库中使用通用且可移植的[元数据筛选器](../../rag/vector-store/filters.md)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

或者通过编程方式使用 `Filter.Expression` DSL：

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
这些（可移植的）筛选表达式会自动转换为专有的 Neo4j `WHERE` [过滤表达式](https://neo4j.com/developer/cypher/filtering-query-results/)。
:::

例如，这个可移植筛选表达式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

会被转换为专有的 Neo4j 筛选格式：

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
    // 使用原生客户端进行特定于 Neo4j 的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的特定于 Neo4j 的功能与操作。