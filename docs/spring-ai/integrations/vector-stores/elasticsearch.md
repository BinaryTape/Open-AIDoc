# Elasticsearch

本节将指导你设置 Elasticsearch `VectorStore`，以存储文档嵌入（embeddings）并执行相似度搜索。

[Elasticsearch](https://www.elastic.co/elasticsearch) 是一款基于 Apache Lucene 库的开源搜索和分析引擎。

## 前提条件 {#_prerequisites}

一个正在运行的 Elasticsearch 实例。
可使用以下选项：

- [Docker](https://hub.docker.com/_/elasticsearch/)
- [自行托管的 Elasticsearch](https://www.elastic.co/guide/en/elasticsearch/reference/current/install-elasticsearch.html#elasticsearch-install-packages)
- [Elastic Cloud](https://www.elastic.co/cloud/elasticsearch-service/signup?page=docs&amp;placement=docs-body)

## 自动配置 {#_auto_configuration}

Spring AI 为 Elasticsearch Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-elasticsearch</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-elasticsearch'
}
```

:::

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)章节，以将 Spring AI BOM 添加到你的构建文件中。
:::

::: tip
请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)章节，以将 Maven Central 和/或 Snapshot 仓库添加到你的构建文件中。
:::

向量存储实现可以为你初始化所需的架构（schema），但你必须通过在相应的构造函数中指定 `initializeSchema` 布尔值，或者在 `application.properties` 文件中设置 `…initialize-schema=true` 来显式启用。
或者，你也可以选择不进行初始化，并通过 Elasticsearch 客户端手动创建索引；当索引需要高级映射或附加配置时，这种方式非常有用。

::: info
架构初始化需要显式启用。
`initialize-schema` 属性和 `initializeSchema` 构建器选项的默认值均为 `false`。
:::

请查看向量存储的[配置参数](#elasticsearchvector-properties)列表，以了解默认值和配置选项。
自动配置会根据这些属性构建 `ElasticsearchVectorStoreOptions`，而不会使用 `ElasticsearchVectorStoreOptions` bean。
要在代码中设置这些选项，请按照“手动配置”章节中的说明定义你自己的 `ElasticsearchVectorStore` bean。

此外，你还需要一个已配置的 `EmbeddingModel` bean。
更多信息请参阅 [EmbeddingModel](../../models/embeddings.md#available-implementations) 章节。

现在，你可以在应用程序中自动装配 `ElasticsearchVectorStore` 作为向量存储使用。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 将文档添加到 Elasticsearch
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#elasticsearchvector-properties}

要连接到 Elasticsearch 并使用 `ElasticsearchVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供简单的配置：

```yaml
spring:
  elasticsearch:
    uris: <elasticsearch instance URIs>
    username: <elasticsearch username>
    password: <elasticsearch password>
  ai:
    vectorstore:
      elasticsearch:
        initialize-schema: true
        index-name: custom-index
        dimensions: 1536
        similarity: cosine
```

以 `spring.elasticsearch.*` 开头的 Spring Boot 属性用于配置 Elasticsearch 客户端：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.elasticsearch.connection-timeout` | 与 Elasticsearch 通信时使用的连接超时时间。 | `1s` |
| `spring.elasticsearch.password` | 用于 Elasticsearch 身份验证的密码。 | - |
| `spring.elasticsearch.username` | 用于 Elasticsearch 身份验证的用户名。 | - |
| `spring.elasticsearch.uris` | 要使用的 Elasticsearch 实例列表（以逗号分隔）。 | `http://localhost:9200` |
| `spring.elasticsearch.path-prefix` | 添加到发送至 Elasticsearch 的每个请求路径的前缀。 | - |
| `spring.elasticsearch.restclient.sniffer.delay-after-failure` | 失败后计划执行嗅探（sniff）的延迟时间。 | `1m` |
| `spring.elasticsearch.restclient.sniffer.interval` | 连续常规嗅探执行之间的间隔时间。 | `5m` |
| `spring.elasticsearch.restclient.ssl.bundle` | SSL bundle 名称。 | - |
| `spring.elasticsearch.socket-keep-alive` | 是否在客户端和 Elasticsearch 之间启用 socket keep alive。 | `false` |
| `spring.elasticsearch.socket-timeout` | 与 Elasticsearch 通信时使用的套接字超时时间。 | `30s` |

以 `spring.ai.vectorstore.elasticsearch.*` 开头的属性用于配置 `ElasticsearchVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.elasticsearch.initialize-schema` | 是否初始化所需的架构 | `false` |
| `spring.ai.vectorstore.elasticsearch.index-name` | 用于存储向量的索引名称 | `spring-ai-document-index` |
| `spring.ai.vectorstore.elasticsearch.dimensions` | 向量的维度数量 | `1536` |
| `spring.ai.vectorstore.elasticsearch.similarity` | 要使用的相似度函数 | `cosine` |
| `spring.ai.vectorstore.elasticsearch.embedding-field-name` | 用于搜索的向量字段名称 | `embedding` |

可使用以下相似度函数：

- `cosine` - 默认值，适用于大多数用例。用于衡量向量之间的余弦相似度。
- `l2_norm` - 向量之间的欧几里得距离。数值越小表示相似度越高。
- `dot_product` - 适用于已归一化（normalized）的向量（例如 OpenAI embeddings），具有最佳性能。

有关各函数的更多详细信息，请参阅关于稠密向量（dense vectors）的 [Elasticsearch 文档](https://www.elastic.co/guide/en/elasticsearch/reference/master/dense-vector.html#dense-vector-params)。

## 元数据过滤 {#_metadata_filtering}

你也可以在 Elasticsearch 中利用通用且可移植的[元数据过滤器](../../rag/vector-store/filters.md)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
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
这些（可移植的）过滤表达式会自动转换为 Elasticsearch 专有的 [Query string query](https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-query-string-query.html)。
:::

例如，以下可移植过滤表达式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

会被转换为 Elasticsearch 专有的过滤格式：

```text
metadata.author:("john" OR "jill") AND metadata.article_type:"blog"
```

## Upsert 支持 {#_upsert_support}

`ElasticsearchVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他地方计算的嵌入向量一起写入，而无需由存储库自行进行嵌入处理。
再次写入相同的 ID 会替换现有记录，因此使用固定 ID 重新运行时不会产生重复项。
详情请参阅[写入用户提供的嵌入向量](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置外，你还可以手动配置 Elasticsearch 向量存储。
为此，你需要将 `spring-ai-elasticsearch-store` 添加到项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elasticsearch-store</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elasticsearch-store'
}
```

创建一个 Elasticsearch `Rest5Client` bean。
有关配置自定义 `Rest5Client` 的更多深入信息，请阅读 [Elasticsearch 文档](https://www.elastic.co/guide/en/elasticsearch/client/java-api-client/current/java-rest-low-usage-initialization.html)。

```java
// org.apache.hc.core5.http.HttpHost, org.apache.hc.core5.http.Header, org.apache.hc.core5.http.message.BasicHeader
@Bean
public Rest5Client restClient() {
    return Rest5Client.builder(new HttpHost("http", "<host>", 9200))
        .setDefaultHeaders(new Header[]{
            new BasicHeader("Authorization", "Basic <encoded username and password>")
        })
        .build();
}
```

然后使用构建器模式创建 `ElasticsearchVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(Rest5Client restClient, EmbeddingModel embeddingModel) {
    ElasticsearchVectorStoreOptions options = new ElasticsearchVectorStoreOptions();
    options.setIndexName("custom-index");    // 可选：默认为 "spring-ai-document-index"
    options.setSimilarity(SimilarityFunction.cosine); // 可选：默认为 cosine
    options.setDimensions(1536);             // 可选：默认为模型维度或 1536

    return ElasticsearchVectorStore.builder(restClient, embeddingModel)
        .options(options)                     // 可选：使用自定义选项
        .initializeSchema(true)               // 可选：默认为 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 可选：默认为 TokenCountBatchingStrategy
        .build();
}

// 可以是任何 EmbeddingModel 实现
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 访问原生客户端 {#_accessing_the_native_client}

Elasticsearch Vector Store 实现通过 `getNativeClient()` 方法提供了对底层原生 Elasticsearch 客户端（`ElasticsearchClient`）的访问：

```java
ElasticsearchVectorStore vectorStore = context.getBean(ElasticsearchVectorStore.class);
Optional<ElasticsearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    ElasticsearchClient client = nativeClient.get();
    // 使用原生客户端执行 Elasticsearch 特有的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的 Elasticsearch 专有功能和操作。