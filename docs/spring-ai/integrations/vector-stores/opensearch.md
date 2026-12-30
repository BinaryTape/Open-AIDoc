# OpenSearch

本节将指导你设置 `OpenSearchVectorStore` 以存储文档 embedding 并执行相似度搜索。

[OpenSearch](https://opensearch.org) 是一款开源搜索与分析引擎，最初复刻自 Elasticsearch，基于 Apache License 2.0 分发。
它通过简化 AI 生成资产的集成和管理，增强了 AI 应用程序的开发。
OpenSearch 支持向量搜索、词法搜索和混合搜索功能，利用先进的向量数据库功能来促进低延迟查询和相似度搜索，详情请参见[向量数据库页面](https://opensearch.org/platform/search/vector-database.html)。

[OpenSearch k-NN](https://opensearch.org/docs/latest/search-plugins/knn/index/) 功能允许用户从大型数据集中查询向量 embedding。
embedding 是数据对象（如文本、图像、音频或文档）的数值表示。
embedding 可以存储在索引中，并使用各种相似度函数进行查询。

## 前提条件 {#_prerequisites}

- 一个正在运行的 OpenSearch 实例。
  以下选项可用：

  - [自行托管的 OpenSearch](https://opensearch.org/docs/latest/opensearch/install/index/)
  - [Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/)

- 如果需要，用于 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 密钥，以生成由 `OpenSearchVectorStore` 存储的 embedding。

## 自动配置 {#_auto_configuration}

Spring AI 为 OpenSearch Vector Store 提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-opensearch</artifactId>
</dependency>
```

或添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-opensearch'
}
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)部分，以将 Spring AI BOM 添加到你的构建文件中。
:::

该 starter 引入了 AWS SDK 模块 `apache-client`、`auth` 和 `regions`，因此 Amazon OpenSearch Service 配置默认处于激活状态。
要连接到自行托管的 OpenSearch 集群，请将其关闭并设置集群 URI：

```properties
spring.ai.vectorstore.opensearch.aws.enabled=false
spring.ai.vectorstore.opensearch.uris=http://localhost:9200
```

如果未设置 `aws.enabled=false`，自动配置将根据 `aws.**` 属性构建 AWS 客户端，并忽略 `uris`、`username` 和 `password`。
如果未设置 `aws.**` 属性，应用程序将启动失败。

::: info
`spring-ai-starter-vector-store-aws-opensearch` starter 仅添加了 AWS SDK 的 `apache-client` 模块，不包含 `auth` 和 `regions`。
因此，它本身不会激活 Amazon OpenSearch Service 配置，存储库将通过 `uris` 进行连接。
对于 Amazon OpenSearch Service，请使用 `spring-ai-starter-vector-store-opensearch`，或者在 AWS starter 旁边添加 `software.amazon.awssdk:auth` 模块（它会引入 `regions`）。
:::

请查看向量存储的[配置参数](#_configuration_properties)列表，以了解默认值和配置选项。

此外，你还需要一个配置好的 `EmbeddingModel` Bean。
有关更多信息，请参阅 [EmbeddingModel](../../models/embeddings.md#available-implementations) 部分。

现在你可以将 `OpenSearchVectorStore` 自动装配为你应用程序中的向量存储：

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
可以通过 Spring Boot 的 `application.yml` 提供一个简单的配置：

```yaml
spring:
  ai:
    vectorstore:
      opensearch:
        uris: <opensearch 实例 URI>
        username: <opensearch 用户名>
        password: <opensearch 密码>
        index-name: spring-ai-document-index
        initialize-schema: true
        similarity: cosinesimil
        read-timeout: <等待响应的时间>
        connection-timeout: <等待连接建立的时间>
        path-prefix: <自定义路径前缀>
        ssl-bundle: <SSL bundle 的名称>
        aws:  # 仅适用于 Amazon OpenSearch Service；对于自行托管的集群，请设置 enabled: false
          enabled: true
          domain-name: <可选域名，预先附加到主机名>
          host: <aws opensearch 主机>
          service-name: <aws 服务名称>
          access-key: <aws 访问密钥>
          secret-key: <aws 秘密密钥>
          region: <aws 区域>
```

以 `spring.ai.vectorstore.opensearch.*` 开头的属性用于配置 `OpenSearchVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.opensearch.uris` | OpenSearch 集群端点的 URI | - |
| `spring.ai.vectorstore.opensearch.username` | 访问 OpenSearch 集群的用户名 | - |
| `spring.ai.vectorstore.opensearch.password` | 指定用户名的密码 | - |
| `spring.ai.vectorstore.opensearch.index-name` | 用于存储向量的索引名称 | `spring-ai-document-index` |
| `spring.ai.vectorstore.opensearch.initialize-schema` | 是否初始化所需的 schema | `false` |
| `spring.ai.vectorstore.opensearch.similarity` | 要使用的相似度函数（k-NN 空间类型）（cosinesimil、l1、l2、linf、innerproduct） | `cosinesimil` |
| `spring.ai.vectorstore.opensearch.use-approximate-knn` | 是否使用近似 k-NN 进行更快速的搜索。如果为 true，则使用基于 HNSW 的近似搜索。如果为 false，则使用精确的暴力 k-NN。参见[近似 k-NN](https://opensearch.org/docs/latest/search-plugins/knn/approximate-knn/)和[精确 k-NN](https://opensearch.org/docs/latest/search-plugins/knn/knn-score-script/) | `false` |
| `spring.ai.vectorstore.opensearch.dimensions` | 用于验证、内置索引映射以及自定义映射中维度占位符的向量大小。未设置时，新建的内置近似映射使用 1536；精确映射和自定义映射占位符使用 embedding 模型的大小。保留自定义映射中硬编码的维度。对于现有索引，未设置的大小会从其映射中读取。 | - |
| `spring.ai.vectorstore.opensearch.mapping-json` | 索引的自定义 JSON 映射。覆盖默认的映射生成。 | - |
| `spring.ai.vectorstore.opensearch.read-timeout` | 等待对端端点响应的时间。0 表示无限。 | - |
| `spring.ai.vectorstore.opensearch.connection-timeout` | 等待连接建立的时间。0 表示无限。 | - |
| `spring.ai.vectorstore.opensearch.path-prefix` | OpenSearch API 端点的路径前缀。当 OpenSearch 位于具有非根路径的反向代理之后时很有用。 | - |
| `spring.ai.vectorstore.opensearch.ssl-bundle` | SSL 连接情况下使用的 SSL Bundle 名称 | - |
| `spring.ai.vectorstore.opensearch.aws.enabled` | 当 AWS SDK 位于类路径上时，是否使用 Amazon OpenSearch Service 客户端。对于自行托管的集群，请将其设置为 `false`。 | `true` |
| `spring.ai.vectorstore.opensearch.aws.domain-name` | 可选的域名。设置后，客户端将连接到 `<domain-name>.<host>`。 | - |
| `spring.ai.vectorstore.opensearch.aws.host` | Amazon OpenSearch Service 端点的主机名 | - |
| `spring.ai.vectorstore.opensearch.aws.service-name` | 用于对请求签名的 AWS 服务名称，例如托管域为 `es`，OpenSearch Serverless 为 `aoss` | - |
| `spring.ai.vectorstore.opensearch.aws.access-key` | AWS 访问密钥 | - |
| `spring.ai.vectorstore.opensearch.aws.secret-key` | AWS 秘密密钥 | - |
| `spring.ai.vectorstore.opensearch.aws.region` | AWS 区域 | - |

::: info
自动配置会创建一个 `OpenSearchClient`，并由 `spring.ai.vectorstore.opensearch.aws.enabled` 决定使用哪一个。
该属性仅由自动配置条件读取，因此它没有配置元数据，你的 IDE 也不会补全它。

- 如果 AWS SDK 的 `auth`、`regions` 和 `apache-client` 模块位于类路径上，并且 `aws.enabled` 不为 `false`，则客户端将为 Amazon OpenSearch Service 对请求进行签名，并使用 `aws.*` 属性。
  `spring-ai-starter-vector-store-opensearch` starter 会将这些模块添加到类路径中。
- 如果 `aws.enabled` 为 `false`，或者缺少这些模块之一，则客户端会使用 `username`、`password` 和 `path-prefix` 连接到 `uris`。

在这两种情况下，`connection-timeout`、`read-timeout` 和 `ssl-bundle` 都适用。
因此，当你使用 `spring-ai-starter-vector-store-opensearch` starter，或者 AWS SDK 由于其他服务而存在于类路径中时，自行托管的集群需要设置 `aws.enabled=false`。
:::

::: info
`path-prefix` 属性允许你在 OpenSearch 运行在使用非根路径的反向代理后面时指定自定义路径前缀。
例如，如果可以通过 `https://example.com/opensearch/` 而不是 `https://example.com/` 访问你的 OpenSearch 实例，则应设置 `path-prefix: /opensearch`。
:::

以下相似度函数可用：

- `cosinesimil` - 默认值，适用于大多数用例。测量向量之间的余弦相似度。
- `l1` - 向量之间的曼哈顿距离。
- `l2` - 向量之间的欧氏距离。
- `linf` - 向量之间的切比雪夫距离。

## Upsert 支持 {#_upsert_support}

`OpenSearchVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他地方计算好的 embedding 一起写入，而无需让存储库对其进行 embedding 处理。
再次写入相同的 id 会替换现有文档，因此使用稳定 id 重新运行不会创建重复项。
Upsert 需要将 `manageDocumentIds` 设置为 `true`（默认值），因为如果将其关闭，OpenSearch 会自行生成 id，并且无法按 id 替换文档。
有关详细信息，请参阅[写入用户提供的 Embeddings](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置之外，你还可以手动配置 OpenSearch 向量存储。
为此，你需要将 `spring-ai-opensearch-store` 添加到你的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-opensearch-store</artifactId>
</dependency>
```

或添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-opensearch-store'
}
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)部分，以将 Spring AI BOM 添加到你的构建文件中。
:::

创建一个 OpenSearch 客户端 Bean：

```java
// org.apache.hc.core5.http.HttpHost
// org.opensearch.client.transport.httpclient5.ApacheHttpClient5TransportBuilder
@Bean
public OpenSearchClient openSearchClient() throws URISyntaxException {
    HttpHost host = HttpHost.create("http://localhost:9200");
    OpenSearchTransport transport = ApacheHttpClient5TransportBuilder.builder(host).build();
    return new OpenSearchClient(transport);
}
```

然后使用构建器（builder）模式创建 `OpenSearchVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(OpenSearchClient openSearchClient, EmbeddingModel embeddingModel) {
    return OpenSearchVectorStore.builder(openSearchClient, embeddingModel)
        .index("custom-index")                // 可选：默认为 "spring-ai-document-index"
        .similarityFunction("l2")             // 可选：默认为 "cosinesimil"
        .useApproximateKnn(true)              // 可选：默认为 false（精确 k-NN）
        .dimensions(1536)                     // 可选：显式向量大小，参见上述默认值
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

使用 `mappingJson` 或 `spring.ai.vectorstore.opensearch.mapping-json` 设置的自定义映射仅在存储库创建索引时使用；它不会更改现有索引。
映射中的固定大小（例如 `"dimension": 4`）会创建一个接受四维向量的字段。
如果你还配置了 `dimensions`，请将其设置为相同的值：它控制验证，但不会重写映射中的固定大小。
若要让存储库填充大小，请写入 `"dimension": %s`，它将变为所配置的 `dimensions`，或者在未配置时变为 embedding 模型的大小。
若要在不调用 embedding 模型的情况下创建索引，请显式配置 `dimensions`。

## 元数据过滤 {#_metadata_filtering}

你还可以在 OpenSearch 中利用通用的、可移植的[元数据过滤器](../../rag/vector-store/filters.md)。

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
这些（可移植的）过滤表达式会自动转换为专有的 OpenSearch [Query string query](https://opensearch.org/docs/latest/query-dsl/full-text/query-string/)。
:::

例如，这个可移植的过滤表达式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

会被转换为专有的 OpenSearch 过滤器格式：

```text
metadata.author:(john OR jill) AND metadata.article_type:blog
```

## 访问原生客户端 {#_accessing_the_native_client}

OpenSearch Vector Store 实现通过 `getNativeClient()` 方法提供了对底层原生 OpenSearch 客户端（`OpenSearchClient`）的访问：

```java
OpenSearchVectorStore vectorStore = context.getBean(OpenSearchVectorStore.class);
Optional<OpenSearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OpenSearchClient client = nativeClient.get();
    // 使用原生客户端执行特定于 OpenSearch 的操作
}
```

原生客户端使你能够访问可能未通过 `VectorStore` 接口公开的特定于 OpenSearch 的功能和操作。