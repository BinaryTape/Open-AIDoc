# Redis

本节将指导你设置 `RedisVectorStore`，以存储文档嵌入并执行相似度搜索。

[Redis](https://redis.io) 是一个开源的（基于 BSD 许可）、内存中的数据结构存储，用作数据库、缓存、消息代理和流引擎。
Redis 提供了诸如字符串（strings）、哈希（hashes）、列表（lists）、集合（sets）、带有范围查询的有序集合（sorted sets）、位图（bitmaps）、hyperloglogs、地理空间索引（geospatial indexes）和流（streams）等数据结构。

[Redis Search and Query](https://redis.io/docs/interact/search-and-query/) 扩展了 Redis 开源版（OSS）的核心功能，允许你将 Redis 用作向量数据库：

- 在哈希或 JSON 文档中存储向量及关联的元数据
- 检索向量
- 执行向量相似度搜索 (KNN)
- 通过半径阈值执行基于范围的向量搜索
- 在 TEXT 字段上执行全文搜索
- 支持多种距离度量指标（COSINE、L2、IP）和向量算法（HNSW、FLAT）

## 前提条件 {#_prerequisites}

1. 一个 Redis Stack 实例

   - [Redis Cloud](https://app.redislabs.com/#/)（推荐）
   - [Docker](https://hub.docker.com/r/redis/redis-stack) 镜像 *redis/redis-stack:latest*

2. 用于计算文档嵌入的 `EmbeddingModel` 实例。
   有几种可用的选项：

   - 如果需要，准备用于 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 密钥，以生成由 `RedisVectorStore` 存储的嵌入。

## 自动配置 {#_auto_configuration}

Spring AI 为 Redis Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis</artifactId>
</dependency>
```

或者添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
}
```

::: warning
自动配置的 `RedisVectorStore` 会从 `JedisConnectionFactory` 读取其连接。
该 starter 同时引入了 Jedis 和 Lettuce，而当两者同时存在时，Spring Boot 会创建 Lettuce 连接工厂。
请设置 `spring.data.redis.client-type=jedis`，否则无法创建 `RedisVectorStore` bean。
:::

::: tip
有关将 Spring AI BOM 添加到构建文件的信息，请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)部分。
:::

::: tip
有关将 Maven Central 和/或快照仓库添加到构建文件的信息，请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)部分。
:::

向量存储实现可以为你初始化所需的架构，但你必须通过在相应的构造函数中指定 `initializeSchema` 布尔值，或者在 `application.properties` 文件中设置 `…initialize-schema=true` 来选择启用。

::: info
架构初始化是选择性启用的。
`initialize-schema` 属性和 `initializeSchema` 构建器选项均默认为 `false`。
:::

请查看向量存储的[配置参数](#redisvector-properties)列表，以了解默认值和配置选项。

此外，你还需要一个配置好的 `EmbeddingModel` bean。
更多信息请参阅 [EmbeddingModel](../../models/embeddings.md#available-implementations) 部分。

现在你可以在应用程序中自动装配 `RedisVectorStore` 作为向量存储。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 将文档添加到 Redis
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

要在自动配置的 Redis 架构中包含自定义元数据字段，请定义一个 `List<RedisVectorStore.MetadataField>` bean：

```java
@Bean
List<RedisVectorStore.MetadataField> redisMetadataFields() {
    return List.of(RedisVectorStore.MetadataField.tag("conversationId"));
}
```

### 配置属性 {#redisvector-properties}

要连接到 Redis 并使用 `RedisVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供简单的配置：

```yaml
spring:
  data:
    redis:
      client-type: jedis
      url: <redis instance url>
  ai:
    vectorstore:
      redis:
        initialize-schema: true
        index-name: custom-index
        prefix: custom-prefix
```

对于 Redis 连接配置，或者也可以通过 Spring Boot 的 *application.properties* 提供简单的配置。

```properties
spring.data.redis.client-type=jedis
spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.data.redis.username=default
spring.data.redis.password=

```

以 `spring.ai.vectorstore.redis.*` 开头的属性用于配置 `RedisVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.initialize-schema` | 是否初始化所需的架构 | `false` |
| `spring.ai.vectorstore.redis.index-name` | 用于存储向量的索引名称 | `default-index` |
| `spring.ai.vectorstore.redis.prefix` | Redis 键的前缀 | `default:` |
| `spring.ai.vectorstore.redis.dimensions` | 索引的向量大小。用于指定由 `initialize-schema` 创建的索引的大小，也是 `upsert` 校验向量时对照的大小。如果未设置，则从现有索引读取，或从 `EmbeddingModel` 获取。 | - |
| `spring.ai.vectorstore.redis.hnsw.m` | HNSW：最大出向连接数 | `16` |
| `spring.ai.vectorstore.redis.hnsw.ef-construction` | HNSW：构建索引期间的最大连接数 | `200` |
| `spring.ai.vectorstore.redis.hnsw.ef-runtime` | HNSW：搜索期间考虑的连接数 | `10` |

距离度量、向量算法、文本评分器以及默认范围阈值没有对应的配置属性。
若要更改它们，请定义你自己的 `RedisVectorStore` bean 并在 `RedisVectorStore.builder()` 上进行设置，如手动配置部分所述。

## 元数据过滤 {#_metadata_filtering}

你也可以在 Redis 中使用通用的、可移植的[元数据过滤器](../../rag/vector-store/filters.md)。

例如，你可以使用文本表达式语言：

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
这些（可移植的）过滤表达式会自动转换为 [Redis 搜索查询](https://redis.io/docs/interact/search-and-query/query/)。
:::

例如，这个可移植的过滤表达式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

会被转换为 Redis 专有的过滤格式：

```text
@country:{UK | NL} @year:[2020 inf]
```

## Upsert 支持 {#_upsert_support}

`RedisVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他地方计算好的嵌入一起写入，而无需由存储本身来进行嵌入计算。
再次写入相同的 id 会替换现有行，因此使用稳定 id 重新运行不会产生重复项。
详细信息请参阅[写入用户提供的嵌入](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

Redis 会存储你写入的每个元数据键，但搜索只会返回通过 `metadataFields` 声明的字段，因此其他任何内容都会缺失。
不仅要声明用于过滤的键，还要声明需要返回的键：

```java
RedisVectorStore.builder(jedisClient, embeddingModel)
    .metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))
    .initializeSchema(true)
    .build();
```

首次写入包含未声明字段的文档时，存储会记录一条警告日志。

::: danger
维度（width）与索引不匹配的向量虽然可以成功写入，但永远不会被索引，因此该行存在，但任何搜索都不会返回它。
唯一的痕迹是 `FT.INFO` 中的 `hash_indexing_failures` 计数器。
向已存在索引的存储中添加字段意味着需要重新创建索引。
:::

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置之外，你还可以手动配置 Redis 向量存储。
为此，你需要将 `spring-ai-redis-store` 添加到项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-redis-store</artifactId>
</dependency>
```

或者添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-redis-store'
}
```

创建一个 `RedisClient` bean：

```java
@Bean
public RedisClient jedisClient() {
    return RedisClient.builder().hostAndPort("<host>", 6379).build();
}
```

然后使用构建器模式创建 `RedisVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(RedisClient jedisClient, EmbeddingModel embeddingModel) {
    return RedisVectorStore.builder(jedisClient, embeddingModel)
        .indexName("custom-index")                // 可选：默认为 "spring-ai-index"
        .prefix("custom-prefix")                  // 可选：默认为 "embedding:"
        .contentFieldName("content")              // 可选：用于文档内容的字段
        .embeddingFieldName("embedding")          // 可选：用于向量嵌入的字段
        .vectorAlgorithm(Algorithm.HNSW)          // 可选：HNSW 或 FLAT（默认为 HNSW）
        .distanceMetric(DistanceMetric.COSINE)    // 可选：COSINE、L2 或 IP（默认为 COSINE）
        .hnswM(16)                                // 可选：HNSW 连接数（默认为 16）
        .hnswEfConstruction(200)                  // 可选：HNSW 构建参数（默认为 200）
        .hnswEfRuntime(10)                        // 可选：HNSW 搜索参数（默认为 10）
        .defaultRangeThreshold(0.8)               // 可选：范围搜索的默认半径
        .textScorer(TextScorer.BM25)              // 可选：文本评分算法（默认为 BM25）
        .metadataFields(                          // 可选：定义用于过滤的元数据字段
            MetadataField.tag("country"),
            MetadataField.numeric("year"),
            MetadataField.text("description"))
        .initializeSchema(true)                   // 可选：默认为 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 可选：默认为 TokenCountBatchingStrategy
        .build();
}

// 这里可以是任意 EmbeddingModel 实现
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

::: info
对于过滤表达式中使用的任何元数据字段，必须显式列出所有元数据字段名称和类型（`TAG`、`TEXT` 或 `NUMERIC`）。
上面的 `metadataFields` 注册了可过滤的元数据字段：`TAG` 类型的 `country`、`NUMERIC` 类型的 `year`。
:::

## 访问原生客户端 {#_accessing_the_native_client}

Redis 向量存储实现通过 `getNativeClient()` 方法提供了对底层原生 Redis 客户端（`RedisClient`）的访问：

```java
RedisVectorStore vectorStore = context.getBean(RedisVectorStore.class);
Optional<RedisClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    RedisClient jedisClient = nativeClient.get();
    // 使用原生客户端执行特定于 Redis 的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的特定于 Redis 的功能和操作。

## 距离度量 {#_distance_metrics}

Redis 向量存储支持三种用于向量相似度的距离度量：

- ***COSINE***：余弦相似度（默认）- 测量向量之间夹角的余弦值
- ***L2***：欧氏距离 - 测量向量之间的直线距离
- ***IP***：内积 - 测量向量之间的点积

每个度量指标都会自动归一化为 0 到 1 的相似度分数，其中 1 表示最相似。

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .distanceMetric(DistanceMetric.COSINE)  // 或 L2、IP
    .build();
```

## HNSW 算法配置 {#_hnsw_algorithm_configuration}

Redis 向量存储默认使用 HNSW（Hierarchical Navigable Small World）算法来进行高效的近似最近邻搜索。
你可以针对具体的用例调整 HNSW 参数：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.HNSW)
    .hnswM(32)                    // 每个节点的最大出向连接数（默认：16）
    .hnswEfConstruction(100)      // 构建索引期间的连接数（默认：200）
    .hnswEfRuntime(50)            // 搜索期间的连接数（默认：10）
    .build();
```

参数指南：

- ***M***：更高的值可提高召回率，但会增加内存使用情况和索引构建时间。
  常见取值范围：12-48。
- ***EF_CONSTRUCTION***：更高的值可提高索引质量，但会增加构建时间。
  常见取值范围：100-500。
- ***EF_RUNTIME***：更高的值可提高搜索准确率，但会增加延迟。
  常见取值范围：10-100。

对于较小的数据集或需要精确结果的场景，请改用 FLAT 算法：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.FLAT)
    .build();
```

## 文本搜索 {#_text_search}

Redis 向量存储利用 Redis 查询引擎的全文搜索功能提供文本搜索能力。
这允许你根据 TEXT 字段中的关键字和短语查找文档：

```java
// 搜索包含特定文本的文档
List<Document> textResults = vectorStore.searchByText(
    "machine learning",   // 搜索查询
    "content",            // 要搜索的字段（必须为 TEXT 类型）
    10,                   // 限制条数
    "category == 'AI'"    // 可选的过滤表达式
);
```

文本搜索支持：

- 单词搜索
- 当 `inOrder` 为 true 时进行精确匹配的短语搜索
- 当 `inOrder` 为 false 时采用 OR 语义的基于词项的搜索
- 忽略常见词的停用词过滤
- 多种文本评分算法

在构造时配置文本搜索行为：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .textScorer(TextScorer.TFIDF)                    // 文本评分算法
    .inOrder(true)                                   // 按顺序匹配词项
    .stopwords(Set.of("is", "a", "the", "and"))      // 忽略常见词
    .metadataFields(MetadataField.text("description")) // 定义 TEXT 字段
    .build();
```

### 文本评分算法 {#_text_scoring_algorithms}

有几种可用的文本评分算法：

- ***BM25***：具有词项饱和度的现代版本 TF-IDF（默认）
- ***TFIDF***：经典的词频-逆文档频率（TF-IDF）
- ***BM25STD***：标准化 BM25
- ***DISMAX***：析取最大化（Disjunction max）
- ***DOCSCORE***：文档得分（Document score）

分数值被归一化到 0 到 1 之间，以与向量相似度分数保持一致。

## 范围搜索 {#_range_search}

范围搜索返回指定半径阈值内的所有文档，而不是固定数量的最近邻：

```java
// 使用显式半径进行搜索
List<Document> rangeResults = vectorStore.searchByRange(
    "AI and machine learning",  // 查询
    0.8,                        // 半径（相似度阈值）
    "category == 'AI'"          // 可选的过滤表达式
);
```

你也可以在构造时设置默认范围阈值：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .defaultRangeThreshold(0.8)  // 设置默认阈值
    .build();

// 使用默认阈值
List<Document> results = vectorStore.searchByRange("query");
```

当你希望检索高于某一相似度阈值的所有相关文档，而不是限制在特定数量时，范围搜索非常有用。