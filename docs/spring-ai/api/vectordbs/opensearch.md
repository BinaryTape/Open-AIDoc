# OpenSearch

本节将引导你设置 `OpenSearchVectorStore`，以存储文档嵌入并执行相似度搜索。

[OpenSearch](https://opensearch.org) 是一个开源的搜索和分析引擎，最初复刻自 Elasticsearch，基于 Apache License 2.0 分发。它通过简化对 AI 生成资产的集成和管理，增强了 AI 应用程序开发。OpenSearch 支持向量搜索、词法搜索和混合搜索功能，利用先进的向量数据库功能来促进低延迟查询和相似度搜索，详情参见[向量数据库页面](https://opensearch.org/platform/search/vector-database.html)。

[OpenSearch k-NN](https://opensearch.org/docs/latest/search-plugins/knn/index/) 功能允许用户从大型数据集中查询向量嵌入。嵌入是数据对象（例如文本、图像、音频或文档）的数值表示。嵌入可以存储在索引中，并使用各种相似度函数进行查询。

## 前提条件 {#_prerequisites}

- 一个正在运行的 OpenSearch 实例。可使用以下选项：

  - [自托管 OpenSearch](https://opensearch.org/docs/latest/opensearch/install/index/)
  - [Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/)

- 如果需要，提供用于 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 密钥，以生成由 `OpenSearchVectorStore` 存储的嵌入。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置及 starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 OpenSearch 向量存储提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-opensearch</artifactId>
</dependency>
```

或者添加到 Gradle 的 `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-opensearch'
}
```

::: tip
对于自托管和 Amazon OpenSearch Service，请使用相同的依赖项。
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

请查看向量存储的[配置属性](#_configuration_properties)列表，以了解默认值和配置选项。

此外，你还需要一个配置好的 `EmbeddingModel` bean。有关更多信息，请参阅 [EmbeddingModel](../embeddings.md#available-implementations) 部分。

现在你可以在应用程序中将 `OpenSearchVectorStore` 作为向量存储自动装配：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 将文档添加到 OpenSearch
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#_configuration_properties}

要连接到 OpenSearch 并使用 `OpenSearchVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供简单的配置：

```yaml
spring:
  ai:
    vectorstore:
      opensearch:
        uris: <opensearch instance URIs>
        username: <opensearch username>
        password: <opensearch password>
        index-name: spring-ai-document-index
        initialize-schema: true
        similarity-function: cosinesimil
        read-timeout: <time to wait for response>
        connect-timeout: <time to wait until connection established>
        path-prefix: <custom path prefix>
        ssl-bundle: <name of SSL bundle>
        aws:  # 仅适用于 Amazon OpenSearch Service
          host: <aws opensearch host>
          service-name: <aws service name>
          access-key: <aws access key>
          secret-key: <aws secret key>
          region: <aws region>
```

以 `spring.ai.vectorstore.opensearch.*` 开头的属性用于配置 `OpenSearchVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.opensearch.uris` | OpenSearch 集群端点的 URI | - |
| `spring.ai.vectorstore.opensearch.username` | 访问 OpenSearch 集群的用户名 | - |
| `spring.ai.vectorstore.opensearch.password` | 指定用户名的密码 | - |
| `spring.ai.vectorstore.opensearch.index-name` | 用于存储向量的索引名称 | `spring-ai-document-index` |
| `spring.ai.vectorstore.opensearch.initialize-schema` | 是否初始化所需的架构 | `false` |
| `spring.ai.vectorstore.opensearch.similarity-function` | 要使用的相似度函数（cosinesimil、l1、l2、linf、innerproduct） | `cosinesimil` |
| `spring.ai.vectorstore.opensearch.use-approximate-knn` | 是否使用近似 k-NN 进行更快的搜索。如果为 true，则使用基于 HNSW 的近似搜索。如果为 false，则使用精确暴力 k-NN。参见[近似 k-NN](https://opensearch.org/docs/latest/search-plugins/knn/approximate-knn/)与[精确 k-NN](https://opensearch.org/docs/latest/search-plugins/knn/knn-score-script/) | `false` |
| `spring.ai.vectorstore.opensearch.dimensions` | 用于验证、内置索引映射以及自定义映射中维度占位符的向量大小。未设置时，新的内置近似映射使用 1536；精确映射和自定义映射占位符使用嵌入模型的大小。自定义映射中的硬编码维度将被保留。对于现有索引，未设置的大小将从其映射中读取。 | - |
| `spring.ai.vectorstore.opensearch.mapping-json` | 索引的自定义 JSON 映射。覆盖默认映射生成。 | - |
| `spring.ai.vectorstore.opensearch.read-timeout` | 等待对端响应的时间。0 表示无限。 | - |
| `spring.ai.vectorstore.opensearch.connect-timeout` | 等待连接建立的时间。0 表示无限。 | - |
| `spring.ai.vectorstore.opensearch.path-prefix` | OpenSearch API 端点的路径前缀。当 OpenSearch 位于具有非根路径的反向代理后面时很有用。 | - |
| `spring.ai.vectorstore.opensearch.ssl-bundle` | 发生 SSL 连接时使用的 SSL Bundle 名称 | - |
| `spring.ai.vectorstore.opensearch.aws.host` | OpenSearch 实例的主机名 | - |
| `spring.ai.vectorstore.opensearch.aws.service-name` | AWS 服务名称 | - |
| `spring.ai.vectorstore.opensearch.aws.access-key` | AWS 访问密钥 | - |
| `spring.ai.vectorstore.opensearch.aws.secret-key` | AWS 私有密钥 | - |
| `spring.ai.vectorstore.opensearch.aws.region` | AWS 区域 | - |

::: info
你可以使用 `spring.ai.vectorstore.opensearch.aws.enabled` 属性控制是否启用特定于 AWS 的 OpenSearch 自动配置。

- 如果此属性设置为 `false`，即使类路径中存在 AWS SDK 类，也会激活非 AWS 的 OpenSearch 配置。这允许你在为其他服务引入了 AWS SDK 的环境中使用自托管或第三方的 OpenSearch 集群。
- 如果不存在 AWS SDK 类，则始终使用非 AWS 配置。
- 如果存在 AWS SDK 类且未设置该属性或将其设置为 `true`，则默认使用特定于 AWS 的配置。

这种回退逻辑确保用户可以显式控制 OpenSearch 集成的类型，防止在不需要时意外激活特定于 AWS 的逻辑。
:::

::: info
当 OpenSearch 运行在具有非根路径的反向代理后面时，`path-prefix` 属性允许你指定自定义路径前缀。
例如，如果你的 OpenSearch 实例可通过 `https://example.com/opensearch/` 而非 `https://example.com/` 访问，则应设置 `path-prefix: /opensearch`。
:::

提供以下相似度函数：

- `cosinesimil` - 默认值，适用于大多数用例。测量向量之间的余弦相似度。
- `l1` - 向量之间的曼哈顿距离。
- `l2` - 向量之间的欧几里得距离。
- `linf` - 向量之间的切比雪夫距离。

## Upsert 支持 {#_upsert_support}

`OpenSearchVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他地方计算好的嵌入一同写入，而不是由存储库对其进行嵌入。
再次写入相同的 ID 会替换现有文档，因此使用稳定 ID 重新运行不会产生重复项。
Upsert 要求 `manageDocumentIds` 为 `true`（默认值），因为在将其关闭时，OpenSearch 会自行生成 ID，从而无法通过 ID 替换文档。
详见[写入用户提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置，你还可以手动配置 OpenSearch 向量存储。为此，你需要将 `spring-ai-opensearch-store` 添加到项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-opensearch-store</artifactId>
</dependency>
```

或者添加到 Gradle 的 `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-opensearch-store'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

创建 OpenSearch 客户端 bean：

```java
@Bean
public OpenSearchClient openSearchClient() {
    RestClient restClient = RestClient.builder(
        HttpHost.create("http://localhost:9200"))
        .build();

    return new OpenSearchClient(new RestClientTransport(
        restClient, new JacksonJsonpMapper()));
}
```

然后使用 Builder 模式创建 `OpenSearchVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(OpenSearchClient openSearchClient, EmbeddingModel embeddingModel) {
    return OpenSearchVectorStore.builder(openSearchClient, embeddingModel)
        .index("custom-index")                // 可选：默认为 "spring-ai-document-index"
        .similarityFunction("l2")             // 可选：默认为 "cosinesimil"
        .useApproximateKnn(true)              // 可选：默认为 false（精确 k-NN）
        .dimensions(1536)                     // 可选：显式向量大小，参见上面的默认值
        .initializeSchema(true)               // 可选：默认为 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 可选：默认为 TokenCountBatchingStrategy
        .build();
}

// 这可以是任何 EmbeddingModel 实现
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

### 自定义映射 {#_custom_mappings}

通过 `mappingJson` 或 `spring.ai.vectorstore.opensearch.mapping-json` 设置的自定义映射仅在存储库创建索引时使用；它不会修改现有索引。
映射中的固定大小（例如 `"dimension": 4`）会创建一个接受四维向量的字段。
如果你还配置了 `dimensions`，请将其设置为相同的值：它控制验证，但不会重写映射中的固定大小。
若要让存储库自动填充大小，请写入 `"dimension": %s`，它将被替换为所配置的 `dimensions`，未配置时则替换为嵌入模型的大小。
若要在不调用嵌入模型的情况下创建索引，请显式配置 `dimensions`。

## 元数据过滤 {#_metadata_filtering}

你也可以在 OpenSearch 中使用通用的、可移植的[元数据过滤器](./vectordbs.md#metadata-filters)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

或者使用 `Filter.Expression` DSL 以编程方式构建：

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
这些（可移植的）过滤表达式会自动转换为 OpenSearch 专有的[查询字符串查询（Query string query）](https://opensearch.org/docs/latest/query-dsl/full-text/query-string/)。
:::

例如，这个可移植过滤表达式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

会被转换为 OpenSearch 专有的过滤格式：

```text
(metadata.author:john OR jill) AND metadata.article_type:blog
```

## 访问原生客户端 {#_accessing_the_native_client}

OpenSearch 向量存储实现通过 `getNativeClient()` 方法提供了对底层原生 OpenSearch 客户端（`OpenSearchClient`）的访问：

```java
OpenSearchVectorStore vectorStore = context.getBean(OpenSearchVectorStore.class);
Optional<OpenSearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OpenSearchClient client = nativeClient.get();
    // 将原生客户端用于特定于 OpenSearch 的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的特定于 OpenSearch 的功能和操作。