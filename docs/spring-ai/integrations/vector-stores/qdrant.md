# Qdrant

本节将指导你设置 Qdrant `VectorStore`，以存储文档嵌入并执行相似度搜索。

[Qdrant](https://www.qdrant.tech/) 是一个开源、高性能的向量搜索引擎/数据库。
它使用 HNSW（分层可导航小世界，Hierarchical Navigable Small World）算法进行高效的 k-NN 搜索操作，并为基于元数据的查询提供高级过滤功能。

## 先决条件 {#_prerequisites}

- Qdrant 实例：按照 Qdrant 文档中的[安装说明](https://qdrant.tech/documentation/guides/installation/)设置 Qdrant 实例。
- （如果需要）用于生成由 `QdrantVectorStore` 存储的嵌入的 [EmbeddingModel](../../models/embeddings.md#available-implementations) API 密钥。

::: info
建议预先使用适当的维度和配置[创建](https://qdrant.tech/documentation/concepts/collections/#create-a-collection) Qdrant 集合。
如果集合不存在且 `initialize-schema` 为 `true`，`QdrantVectorStore` 将使用 `Cosine` 相似度和配置的 `dimensions` 创建一个集合；若未设置维度，则使用所配置的 `EmbeddingModel` 的维度。
如果 `initialize-schema` 保持为 `false`，存储库将不会创建该集合。
:::

## 自动配置 {#_auto_configuration}

Spring AI 为 Qdrant 向量存储提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-qdrant</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-qdrant'
}
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

请查看向量存储的[配置参数](#qdrant-vectorstore-properties)列表，以了解默认值和配置选项。

::: tip
请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)部分，将 Maven Central 和/或 Snapshot 仓库添加到你的构建文件中。
:::

向量存储实现可以为你初始化所需的架构（schema），但你必须通过在构建器中指定 `initializeSchema` 布尔值或在 `application.properties` 文件中设置 `…initialize-schema=true` 来选择启用。

::: info
架构初始化是选择性启用的。
`initialize-schema` 属性和 `initializeSchema` 构建器选项均默认为 `false`。
:::

此外，你还需要一个已配置的 `EmbeddingModel` bean。
有关更多信息，请参阅 [EmbeddingModel](../../models/embeddings.md#available-implementations) 部分。

现在，你可以在应用程序中自动装配 `QdrantVectorStore` 作为向量存储。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 将文档添加到 Qdrant
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#qdrant-vectorstore-properties}

要连接到 Qdrant 并使用 `QdrantVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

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

以 `spring.ai.vectorstore.qdrant.*` 开头的属性用于配置 `QdrantVectorStore`：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.qdrant.host` | Qdrant 服务器的主机名 | `localhost` |
| `spring.ai.vectorstore.qdrant.port` | Qdrant 服务器的 gRPC 端口 | `6334` |
| `spring.ai.vectorstore.qdrant.api-key` | 用于身份验证的 API 密钥 | - |
| `spring.ai.vectorstore.qdrant.collection-name` | 要使用的集合名称 | `vector_store` |
| `spring.ai.vectorstore.qdrant.content-field-name` | 在 Qdrant payload 中存储文档内容的字段名称。在与使用不同字段名称（例如 "page_content"、"text"、"content"）的现有集合集成时非常有用。 | `doc_content` |
| `spring.ai.vectorstore.qdrant.use-tls` | 是否使用 TLS (HTTPS) | `false` |
| `spring.ai.vectorstore.qdrant.initialize-schema` | 是否初始化架构 | `false` |
| `spring.ai.vectorstore.qdrant.dimensions` | 集合的向量大小。用于确定由 `initialize-schema` 创建的集合的大小，也是 `upsert` 用于检查向量的大小。如果未设置，则从现有集合读取，或从 `EmbeddingModel` 中获取。 | - |

## Upsert 支持 {#_upsert_support}

`QdrantVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他地方计算好的嵌入一起写入，而不是让存储库对其进行嵌入计算。
再次写入相同的 ID 会替换现有行，因此使用稳定 ID 重新运行时不会创建重复项。
详情请参阅[写入用户提供的嵌入](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置之外，你还可以手动配置 Qdrant 向量存储。
为此，你需要将 `spring-ai-qdrant-store` 添加到项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-qdrant-store</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-qdrant-store'
}
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

创建 Qdrant 客户端 bean：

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

然后使用构建器模式创建 `QdrantVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("custom-collection")     // 可选：默认为 "vector_store"
        .contentFieldName("page_content")        // 可选：默认为 "doc_content"
        .initializeSchema(true)                  // 可选：默认为 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 可选：默认为 TokenCountBatchingStrategy
        .build();
}

// 这可以是任何 EmbeddingModel 实现
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 使用现有集合 {#_working_with_existing_collections}

将 Spring AI 与预先存在的 Qdrant 集合集成时，你可能需要配置内容字段名称以匹配已在使用的架构。

默认情况下，`QdrantVectorStore` 将文档内容存储在名为 `doc_content` 的字段中。
但是，现有集合可能会使用不同的命名约定，例如 `page_content`、`text`、`content` 或其他自定义名称。

### 使用自定义内容字段名称 {#_using_custom_content_field_names}

你可以配置内容字段名称以匹配现有的集合架构：

***通过属性：***

```yaml
spring:
  ai:
    vectorstore:
      qdrant:
        collection-name: my_existing_collection
        content-field-name: page_content  # 匹配现有架构
```

***以编程方式：***

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("my_existing_collection")
        .contentFieldName("text")  // 使用现有字段名称
        .initializeSchema(false)   // 不要重新创建现有架构
        .build();
}
```

## 元数据过滤 {#_metadata_filtering}

你也可以在 Qdrant 存储中使用通用且可移植的[元数据过滤器](../../rag/vector-store/filters.md)。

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
这些（可移植的）过滤表达式会自动转换为 Qdrant 专有的[过滤表达式](https://qdrant.tech/documentation/concepts/filtering/)。
:::

## 访问原生客户端 {#_accessing_the_native_client}

Qdrant 向量存储实现通过 `getNativeClient()` 方法提供了对底层原生 Qdrant 客户端（`QdrantClient`）的访问：

```java
QdrantVectorStore vectorStore = context.getBean(QdrantVectorStore.class);
Optional<QdrantClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    QdrantClient client = nativeClient.get();
    // 使用原生客户端执行 Qdrant 特定的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的 Qdrant 特定功能与操作。