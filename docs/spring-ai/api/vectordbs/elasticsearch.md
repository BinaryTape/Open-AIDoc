# Elasticsearch

本节将向你介绍如何设置 Elasticsearch `VectorStore` 来存储文档嵌入并执行相似度搜索。

[Elasticsearch](https://www.elastic.co/elasticsearch) 是一个基于 Apache Lucene 库的开源搜索与分析引擎。

## 前提条件 {#_prerequisites}

一个正在运行的 Elasticsearch 实例。可使用以下选项：

- [Docker](https://hub.docker.com/_/elasticsearch/)
- [自行托管的 Elasticsearch](https://www.elastic.co/guide/en/elasticsearch/reference/current/install-elasticsearch.html#elasticsearch-install-packages)
- [Elastic Cloud](https://www.elastic.co/cloud/elasticsearch-service/signup?page=docs&amp;placement=docs-body)

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置、starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 Elasticsearch 向量存储提供了 Spring Boot 自动配置。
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

:::: info
对于 3.3.0 之前的 Spring Boot 版本，必须显式添加版本大于 8.13.3 的 elasticsearch-java 依赖项，否则使用的旧版本将与执行的查询不兼容：

::: code-group

```xml [Maven]
<dependency>
    <groupId>co.elastic.clients</groupId>
    <artifactId>elasticsearch-java</artifactId>
    <version>8.13.3</version>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'co.elastic.clients:elasticsearch-java:8.13.3'
}
```

:::
::::

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，以将 Spring AI BOM 添加到你的构建文件中。
:::

::: tip
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，以将 Maven Central 和/或快照仓库添加到你的构建文件中。
:::

向量存储实现可以为你初始化所需的架构，但你必须通过在相应的构造函数中指定 `initializeSchema` 布尔值，或者在 `application.properties` 文件中设置 `…initialize-schema=true` 来显式开启。
或者，你也可以选择关闭该初始化，并使用 Elasticsearch 客户端手动创建索引；当索引需要高级映射或附加配置时，这种方式会很有用。

::: info
这是一项破坏性变更！在 Spring AI 的早期版本中，此架构初始化默认执行。
:::

请查看向量存储的[配置参数](#elasticsearchvector-properties)列表，以了解默认值和配置选项。
这些属性也可以通过配置 `ElasticsearchVectorStoreOptions` Bean 来设置。

此外，你还需要一个配置好的 `EmbeddingModel` Bean。有关更多信息，请参阅 [EmbeddingModel](../embeddings.md#available-implementations) 部分。

现在，你可以在应用程序中将 `ElasticsearchVectorStore` 作为向量存储进行自动装配。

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
简单的配置可以通过 Spring Boot 的 `application.yml` 提供，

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
| `spring.elasticsearch.uris` | 要使用的 Elasticsearch 实例的逗号分隔列表。 | `http://localhost:9200` |
| `spring.elasticsearch.path-prefix` | 添加到发送至 Elasticsearch 的每个请求路径的前缀。 | - |
| `spring.elasticsearch.restclient.sniffer.delay-after-failure` | 失败后调度的探测执行延迟时间。 | `1m` |
| `spring.elasticsearch.restclient.sniffer.interval` | 连续普通探测执行之间的时间间隔。 | `5m` |
| `spring.elasticsearch.restclient.ssl.bundle` | SSL bundle 名称。 | - |
| `spring.elasticsearch.socket-keep-alive` | 是否在客户端与 Elasticsearch 之间启用套接字保持活动（keep-alive）。 | `false` |
| `spring.elasticsearch.socket-timeout` | 与 Elasticsearch 通信时使用的套接字超时时间。 | `30s` |

以 `spring.ai.vectorstore.elasticsearch.*` 开头的属性用于配置 `ElasticsearchVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.elasticsearch.initialize-schema` | 是否初始化所需的架构 | `false` |
| `spring.ai.vectorstore.elasticsearch.index-name` | 用于存储向量的索引名称 | `spring-ai-document-index` |
| `spring.ai.vectorstore.elasticsearch.dimensions` | 向量的维度数 | `1536` |
| `spring.ai.vectorstore.elasticsearch.similarity` | 要使用的相似度函数 | `cosine` |
| `spring.ai.vectorstore.elasticsearch.embedding-field-name` | 要进行搜索的向量字段名称 | `embedding` |

以下相似度函数可用：

- `cosine` - 默认值，适用于大多数用例。度量向量之间的余弦相似度。
- `l2_norm` - 向量之间的欧几里得距离。值越小表示相似度越高。
- `dot_product` - 对于归一化向量（例如 OpenAI 嵌入）性能最佳。

有关每种函数的更多详细信息，请参阅密集向量相关的 [Elasticsearch 文档](https://www.elastic.co/guide/en/elasticsearch/reference/master/dense-vector.html#dense-vector-params)。

## 元数据过滤 {#_metadata_filtering}

你也可以在 Elasticsearch 中利用通用且可移植的[元数据筛选器](./vectordbs.md#metadata-filters)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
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
这些（可移植的）过滤表达式会自动转换为 Elasticsearch 专有的 [Query string query](https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-query-string-query.html)。
:::

例如，以下可移植过滤表达式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

会被转换为专有的 Elasticsearch 过滤格式：

```text
(metadata.author:john OR jill) AND metadata.article_type:blog
```

## Upsert 支持 {#_upsert_support}

`ElasticsearchVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档连同在其他地方计算出的嵌入一起写入，而无需让存储自行嵌入它们。
再次写入相同的 id 会替换现有行，因此使用稳定 id 重新运行不会产生重复项。
详细信息请参阅[写入用户提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

## 手动配置 {#_manual_configuration}

你可以手动配置 Elasticsearch 向量存储，而不是使用 Spring Boot 自动配置。为此，你需要将 `spring-ai-elasticsearch-store` 添加到项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elasticsearch-store</artifactId>
</dependency>
```

或添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elasticsearch-store'
}
```

创建一个 Elasticsearch `Rest5Client` Bean。
有关自定义 Rest5Client 配置的更深入信息，请阅读 [Elasticsearch 文档](https://www.elastic.co/guide/en/elasticsearch/client/java-api-client/current/java-rest-low-usage-initialization.html)。

```java
@Bean
public Rest5Client restClient() {
    return Rest5Client.builder(new HttpHost("<host>", 9200, "http"))
        .setDefaultHeaders(new Header[]{
            new BasicHeader("Authorization", "Basic <encoded username and password>")
        })
        .build();
}
```

然后使用构建器模式创建 `ElasticsearchVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(Rest5Client restClient, EmbeddingModel embeddingModel) {
    ElasticsearchVectorStoreOptions options = new ElasticsearchVectorStoreOptions();
    options.setIndexName("custom-index");    // 可选：默认为 "spring-ai-document-index"
    options.setSimilarity(COSINE);           // 可选：默认为 COSINE
    options.setDimensions(1536);             // 可选：默认为模型维度或 1536

    return ElasticsearchVectorStore.builder(restClient, embeddingModel)
        .options(options)                     // 可选：使用自定义选项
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

## 访问原生客户端 {#_accessing_the_native_client}

Elasticsearch 向量存储实现通过 `getNativeClient()` 方法提供了对底层原生 Elasticsearch 客户端（`ElasticsearchClient`）的访问支持：

```java
ElasticsearchVectorStore vectorStore = context.getBean(ElasticsearchVectorStore.class);
Optional<ElasticsearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    ElasticsearchClient client = nativeClient.get();
    // 使用原生客户端执行 Elasticsearch 特定的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的 Elasticsearch 专有功能和操作。