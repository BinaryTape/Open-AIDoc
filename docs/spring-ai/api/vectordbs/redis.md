# Redis

本节将引导你设置 `RedisVectorStore` 以存储文档嵌入并执行相似度搜索。

[Redis](https://redis.io) 是一个开源（BSD 许可）的内存数据结构存储，用作数据库、缓存、消息代理和流引擎。Redis 提供了诸如字符串、哈希、列表、集合、带范围查询的有序集合、位图、hyperloglog、地理空间索引以及流等数据结构。

[Redis Search and Query](https://redis.io/docs/interact/search-and-query/) 扩展了 Redis OSS 的核心功能，并允许你将 Redis 用作向量数据库：

- 在哈希或 JSON 文档中存储向量及关联的元数据
- 检索向量
- 执行向量相似度搜索（KNN）
- 执行带半径阈值的基于范围的向量搜索
- 对 TEXT 字段执行全文搜索
- 支持多种距离度量（COSINE、L2、IP）和向量算法（HNSW、FLAT）

## 先决条件 {#_prerequisites}

1. 一个 Redis Stack 实例

   - [Redis Cloud](https://app.redislabs.com/#/)（推荐）
   - [Docker](https://hub.docker.com/r/redis/redis-stack) 镜像 *redis/redis-stack:latest*

2. 用于计算文档嵌入的 `EmbeddingModel` 实例。有几种可选方案：

   - 如果需要，提供用于 [EmbeddingModel](../embeddings.md#available-implementations) 生成由 `RedisVectorStore` 存储的嵌入的 API 密钥。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置以及 starter 模块的构件名称发生了重大变化。
详情请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 Redis 向量存储提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis</artifactId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
}
```

::: tip
有关将 Spring AI BOM 添加到构建文件中的信息，请参阅[依赖管理](../../getting-started.md#dependency-management)部分。
:::

::: tip
有关将 Maven Central 和/或快照仓库添加到构建文件中的信息，请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分。
:::

向量存储实现可以为你初始化所需的架构，但你必须通过在相应的构造函数中指定 `initializeSchema` 布尔值，或者在 `application.properties` 文件中设置 `…initialize-schema=true` 来显式启用。

::: info
这是一个破坏性变更！在早期版本的 Spring AI 中，此架构初始化默认进行。
:::

请查看向量存储的[配置形参](#redisvector-properties)列表，以了解默认值和配置选项。

此外，你还需要一个配置好的 `EmbeddingModel` bean。更多信息请参阅 [EmbeddingModel](../embeddings.md#available-implementations) 部分。

现在你可以将 `RedisVectorStore` 自动装配为你应用程序中的向量存储。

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

若要在自动配置的 Redis 架构中包含自定义元数据字段，请定义一个 `List<RedisVectorStore.MetadataField>` bean：

```java
@Bean
List<RedisVectorStore.MetadataField> redisMetadataFields() {
    return List.of(RedisVectorStore.MetadataField.tag("conversationId"));
}
```

### 配置属性 {#redisvector-properties}

要连接到 Redis 并使用 `RedisVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

```yaml
spring:
  data:
    redis:
      url: <redis instance url>
  ai:
    vectorstore:
      redis:
        initialize-schema: true
        index-name: custom-index
        prefix: custom-prefix
```

对于 Redis 连接配置，或者也可以通过 Spring Boot 的 *application.properties* 提供简单配置。

```properties
spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.data.redis.username=default
spring.data.redis.password=

```

以 `spring.ai.vectorstore.redis.*` 开头的属性用于配置 `RedisVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.initialize-schema` | 是否初始化所需的架构 | `false` |
| `spring.ai.vectorstore.redis.index-name` | 用于存储向量的索引名称 | `spring-ai-index` |
| `spring.ai.vectorstore.redis.prefix` | Redis 键的前缀 | `embedding:` |
| `spring.ai.vectorstore.redis.dimensions` | 索引的向量维度大小。用于确定由 `initialize-schema` 创建的索引大小，也是 `upsert` 检查向量时依据的大小。若未设置，则从现有索引读取，或从 `EmbeddingModel` 获取。 | - |
| `spring.ai.vectorstore.redis.distance-metric` | 向量相似度的距离度量（COSINE、L2、IP） | `COSINE` |
| `spring.ai.vectorstore.redis.vector-algorithm` | 向量索引算法（HNSW、FLAT） | `HNSW` |
| `spring.ai.vectorstore.redis.hnsw-m` | HNSW：最大出向连接数 | `16` |
| `spring.ai.vectorstore.redis.hnsw-ef-construction` | HNSW：构建索引期间的最大连接数 | `200` |
| `spring.ai.vectorstore.redis.hnsw-ef-runtime` | HNSW：搜索期间考虑的连接数 | `10` |
| `spring.ai.vectorstore.redis.default-range-threshold` | 范围搜索的默认半径阈值 | `0.8` |
| `spring.ai.vectorstore.redis.text-scorer` | 文本评分算法（BM25、TFIDF、BM25STD、DISMAX、DOCSCORE） | `BM25` |

## 元数据过滤 {#_metadata_filtering}

你也可以在 Redis 中利用通用且可移植的[元数据筛选器](./vectordbs.md#metadata-filters)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或者通过程序方式使用 `Filter.Expression` DSL：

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
这些（可移植的）筛选表达式会自动转换为 [Redis 搜索查询](https://redis.io/docs/interact/search-and-query/query/)。
:::

例如，此可移植的筛选表达式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

会被转换为专有的 Redis 筛选格式：

```text
@country:{UK | NL} @year:[2020 inf]
```

## Upsert 支持 {#_upsert_support}

`RedisVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他地方计算好的嵌入一起写入，而无需由存储来进行嵌入。
再次写入相同的 id 会替换现有行，因此使用稳定 id 重新运行时不会产生重复项。
详情请参阅[写入用户提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

Redis 会存储你写入的每个元数据键，但搜索仅返回通过 `metadataFields` 声明的字段，因此其他任何字段都会缺失。
声明你需要返回的键，而不仅仅是用于筛选的键：

```java
RedisVectorStore.builder(jedisClient, embeddingModel)
    .metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))
    .initializeSchema(true)
    .build();
```

当存储首次写入带有未声明字段的文档时，会记录一条警告日志。

::: danger
如果向量的维度与索引不匹配，虽然可以成功写入但永远不会被索引，因此该行存在却不会被任何搜索返回。
唯一的痕迹是 `FT.INFO` 中的 `hash_indexing_failures` 计数器。
向已有索引的存储中添加字段意味着需要重新创建索引。
:::

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置之外，你还可以手动配置 Redis 向量存储。为此，你需要在项目中添加 `spring-ai-redis-store`：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-redis-store</artifactId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中。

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

然后使用构建器（builder）模式创建 `RedisVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(RedisClient jedisClient, EmbeddingModel embeddingModel) {
    return RedisVectorStore.builder(jedisClient, embeddingModel)
        .indexName("custom-index")                // 可选：默认为 "spring-ai-index"
        .prefix("custom-prefix")                  // 可选：默认为 "embedding:"
        .contentFieldName("content")              // 可选：文档内容的字段
        .embeddingFieldName("embedding")          // 可选：向量嵌入的字段
        .vectorAlgorithm(Algorithm.HNSW)          // 可选：HNSW 或 FLAT（默认为 HNSW）
        .distanceMetric(DistanceMetric.COSINE)    // 可选：COSINE、L2 或 IP（默认为 COSINE）
        .hnswM(16)                                // 可选：HNSW 连接数（默认为 16）
        .hnswEfConstruction(200)                  // 可选：HNSW 构建形参（默认为 200）
        .hnswEfRuntime(10)                        // 可选：HNSW 搜索形参（默认为 10）
        .defaultRangeThreshold(0.8)               // 可选：范围搜索的默认半径
        .textScorer(TextScorer.BM25)              // 可选：文本评分算法（默认为 BM25）
        .metadataFields(                          // 可选：定义用于筛选的元数据字段
            MetadataField.tag("country"),
            MetadataField.numeric("year"),
            MetadataField.text("description"))
        .initializeSchema(true)                   // 可选：默认为 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 可选：默认为 TokenCountBatchingStrategy
        .build();
}

// 这可以是任何 EmbeddingModel 实现
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

::: info
对于在筛选表达式中使用的任何元数据字段，必须显式列出所有元数据字段名称和类型（`TAG`、`TEXT` 或 `NUMERIC`）。
上面的 `metadataFields` 注册了可筛选的元数据字段：`TAG` 类型的 `country`，`NUMERIC` 类型的 `year`。
:::

## 访问原生客户端 {#_accessing_the_native_client}

Redis 向量存储实现通过 `getNativeClient()` 方法提供对底层原生 Redis 客户端（`RedisClient`）的访问：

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
- ***L2***：欧几里得距离 - 测量向量之间的直线距离
- ***IP***：内积 - 测量向量之间的点积

每种度量都会自动归一化为 0 到 1 之间的相似度得分，其中 1 表示最相似。

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .distanceMetric(DistanceMetric.COSINE)  // 或 L2、IP
    .build();
```

## HNSW 算法配置 {#_hnsw_algorithm_configuration}

Redis 向量存储默认使用 HNSW（分层可导航小世界，Hierarchical Navigable Small World）算法进行高效的近似最近邻搜索。你可以根据具体用例微调 HNSW 形参：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.HNSW)
    .hnswM(32)                    // 每个节点的最大出向连接数（默认值：16）
    .hnswEfConstruction(100)      // 构建索引期间的连接数（默认值：200）
    .hnswEfRuntime(50)            // 搜索期间的连接数（默认值：10）
    .build();
```

形参准则：

- ***M***：较高的值可提高查全率（recall），但会增加内存使用量和索引时间。典型值：12-48。
- ***EF_CONSTRUCTION***：较高的值可提高索引质量，但会增加构建时间。典型值：100-500。
- ***EF_RUNTIME***：较高的值可提高搜索准确率，但会增加延迟。典型值：10-100。

对于较小的数据集或需要精确结果的情况，请改用 FLAT 算法：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.FLAT)
    .build();
```

## 文本搜索 {#_text_search}

Redis 向量存储利用 Redis 查询引擎的全文搜索功能提供文本搜索功能。这使你能够根据 TEXT 字段中的关键字和词组查找文档：

```java
// 搜索包含特定文本的文档
List<Document> textResults = vectorStore.searchByText(
    "machine learning",   // 搜索查询
    "content",            // 要搜索的字段（必须为 TEXT 类型）
    10,                   // 限制数量
    "category == 'AI'"    // 可选的筛选表达式
);
```

文本搜索支持：

- 单词搜索
- 当 `inOrder` 为 true 时进行精确匹配的短语搜索
- 当 `inOrder` 为 false 时具有 OR 语义的基于词项的搜索
- 停用词筛选，以忽略常用词
- 多种文本评分算法

在构造时配置文本搜索行为：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .textScorer(TextScorer.TFIDF)                    // 文本评分算法
    .inOrder(true)                                   // 按顺序匹配词项
    .stopwords(Set.of("is", "a", "the", "and"))      // 忽略常用词
    .metadataFields(MetadataField.text("description")) // 定义 TEXT 字段
    .build();
```

### 文本评分算法 {#_text_scoring_algorithms}

有几种可用的文本评分算法：

- ***BM25***：具有词项饱和度的 TF-IDF 现代版本（默认）
- ***TFIDF***：经典的词频-逆文档频率（term frequency-inverse document frequency）
- ***BM25STD***：标准化 BM25
- ***DISMAX***：析取最大（Disjunction max）
- ***DOCSCORE***：文档得分

分数归一化为 0 到 1 的范围，以便与向量相似度得分保持一致。

## 范围搜索 {#_range_search}

范围搜索返回指定半径阈值内的所有文档，而不是固定数量的最近邻：

```java
// 使用显式半径进行搜索
List<Document> rangeResults = vectorStore.searchByRange(
    "AI and machine learning",  // 查询
    0.8,                        // 半径（相似度阈值）
    "category == 'AI'"          // 可选的筛选表达式
);
```

你也可以在构造时设置默认半径阈值：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .defaultRangeThreshold(0.8)  // 设置默认阈值
    .build();

// 使用默认阈值
List<Document> results = vectorStore.searchByRange("query");
```

当你想检索高于相似度阈值的所有相关文档，而不是限制特定数量时，范围搜索非常有用。

## 语义缓存 {#_semantic_caching}

语义缓存是一种强大的优化技术，它利用 Redis 向量搜索功能，根据用户查询的**语义相似度**而不是精确的字符串匹配来缓存和检索 AI 聊天响应。
即使不同用户对相似问题的表述方式不同，这也能实现响应的智能重用。

### 为什么使用语义缓存？ {#_why_semantic_caching}

传统缓存依赖精确的键匹配，当用户使用不同措辞提出语义等价的问题时便会失效：

- "What is the capital of France?"（法国的首都是哪里？）
- "Tell me France’s capital city"（告诉我法国的首都城市）
- "Which city is the capital of France?"（哪个城市是法国的首都？）

所有三个查询都有相同的答案，但传统缓存会将它们视为不同的请求，从而导致冗余的 LLM API 调用。
语义缓存通过使用向量嵌入比较查询的**含义**来解决这一问题。

***优势：***

- ***降低 API 成本***：避免对昂贵的 LLM API 进行冗余调用
- ***更低延迟***：即时返回缓存的响应，而无需等待模型推理
- ***更高的可扩展性***：处理更高的查询量而无需成比例地增加 API 成本
- ***一致的响应***：为语义相似的问题返回相同的答案

### 自动配置 {#_auto_configuration_2}

Spring AI 为 Redis 语义缓存提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis-semantic-cache</artifactId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis-semantic-cache'
}
```

::: tip
自动配置提供了一个针对语义缓存进行了优化的默认嵌入模型（`redis/langcache-embed-v1`）。
你可以通过提供自己的 `EmbeddingModel` bean 来覆盖它。
:::

### 配置属性 {#semantic-cache-properties}

以 `spring.ai.vectorstore.redis.semantic-cache.*` 开头的属性用于配置语义缓存：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.semantic-cache.enabled` | 启用或禁用语义缓存 | `true` |
| `spring.ai.vectorstore.redis.semantic-cache.host` | Redis 服务器主机 | `localhost` |
| `spring.ai.vectorstore.redis.semantic-cache.port` | Redis 服务器端口 | `6379` |
| `spring.ai.vectorstore.redis.semantic-cache.similarity-threshold` | 缓存命中的相似度阈值（0.0-1.0）。较高的值需要更接近的语义匹配。 | `0.95` |
| `spring.ai.vectorstore.redis.semantic-cache.index-name` | 缓存条目的 Redis 搜索索引名称 | `semantic-cache-index` |
| `spring.ai.vectorstore.redis.semantic-cache.prefix` | Redis 中缓存条目的键前缀 | `semantic-cache:` |
| `spring.ai.vectorstore.redis.semantic-cache.ttl` | 自动配置的 `SemanticCacheAdvisor` 缓存的响应的存活时间（TTL），例如 `1h`。未设置时，缓存的响应永不过期。 | - |

`application.yml` 中的配置示例：

```yaml
spring:
  ai:
    vectorstore:
      redis:
        semantic-cache:
          enabled: true
          host: localhost
          port: 6379
          similarity-threshold: 0.85
          index-name: my-app-cache
          prefix: "my-app:semantic-cache:"
```

### 使用 SemanticCacheAdvisor {#_using_the_semanticcacheadvisor}

`SemanticCacheAdvisor` 与 Spring AI 的 `ChatClient` advisor 模式无缝集成。
它会自动缓存响应，并为相似的查询返回缓存的结果。
该 advisor 需要一个 `SemanticCacheScopeResolver` 来决定哪些请求可以共享缓存的响应，参见[缓存作用域](#semantic-cache-scope)：

```java
@Autowired
private SemanticCache semanticCache;

@Autowired
private ChatModel chatModel;

public void example() {
    // 创建缓存 advisor，在所有用户之间共享缓存的响应
    SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
        .cache(semanticCache)
        .scopeResolver(request -> "shared")
        .build();

    // 首次查询 - 调用 LLM 并缓存响应
    ChatResponse response1 = ChatClient.builder(chatModel)
        .build()
        .prompt("What is the capital of France?")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // 相似查询 - 返回缓存的响应（无需调用 LLM）
    ChatResponse response2 = ChatClient.builder(chatModel)
        .build()
        .prompt("Tell me the capital city of France")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // response1 和 response2 包含相同的缓存答案
}
```

Advisor 会自动执行以下操作：

1. 在调用 LLM 之前检查缓存中是否存在语义相似的查询
2. 当找到高于相似度阈值的匹配项时返回缓存的响应
3. 在成功调用 LLM 后缓存新响应
4. 同时支持同步和流式聊天操作

::: info
仅当应用程序定义了 `SemanticCacheScopeResolver` bean 时，自动配置才会注册 `SemanticCacheAdvisor` bean。
:::

### 缓存作用域 {#semantic-cache-scope}

语义缓存会将为一个请求生成的响应返回给任何其他语义相似的请求。
在多用户应用程序中，当一个用户向另一个用户提出类似问题时，可能会访问到对方的数据。

为了防止这种情况，`SemanticCacheAdvisor` 需要一个 `SemanticCacheScopeResolver`。
解析器可以访问 `ChatClientRequest` 并返回请求的作用域，例如租户或用户标识符。
缓存的响应仅在解析为相同作用域的请求之间共享。
当解析器返回 `null` 或空字符串时，请求将绕过缓存：既不会从缓存中读取，也不会写入缓存。

一种方法是将作用域作为 advisor 形参传递，该形参最终会进入请求上下文中：

```java
@Bean
public SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}

// 对于每个请求
ChatResponse response = chatClient.prompt()
    .user("What is my account balance?")
    .advisors(a -> a.param("tenantId", tenantId))
    .call()
    .chatResponse();
```

::: warning
作用域必须来自可信来源（例如已通过身份验证的主体），而不是来自最终用户可以选择的值。
对于流式请求，解析器可能在与发起请求的线程不同的线程上调用，因此相对于与线程绑定的状态（例如 SpringSecurity 的 `SecurityContextHolder`），更推荐使用请求上下文。
:::

仅当所有用户都需要共享相同的缓存响应时，才返回一个常量。

### 直接使用缓存 {#_direct_cache_usage}

你也可以直接与 `SemanticCache` 交互以进行细粒度控制：

```java
@Autowired
private SemanticCache semanticCache;

// 将响应与查询一起存储
semanticCache.set("What is the capital of France?", chatResponse);

// 带 TTL（存活时间）存储以实现自动过期
semanticCache.set("What's the weather today?", weatherResponse, Duration.ofHours(1));

// 检索语义相似的响应
Optional<ChatResponse> cached = semanticCache.get("Tell me France's capital");

if (cached.isPresent()) {
    // 使用缓存的响应
    String answer = cached.get().getResult().getOutput().getText();
}

// 清除所有缓存条目
semanticCache.clear();
```

### 手动配置 {#_manual_configuration_2}

为了获得更多控制，你可以手动配置语义缓存组件：

```java
@Configuration
public class SemanticCacheConfig {

    @Bean
    public RedisClient jedisClient() {
        return RedisClient.builder().hostAndPort("localhost", 6379).build();
    }

    @Bean
    public SemanticCache semanticCache(RedisClient jedisClient, EmbeddingModel embeddingModel) {
        return DefaultSemanticCache.builder()
            .jedisClient(jedisClient)
            .embeddingModel(embeddingModel)
            .distanceThreshold(0.3)           // 越低 = 匹配越严格
            .indexName("my-semantic-cache")
            .prefix("cache:")
            .build();
    }

    @Bean
    public SemanticCacheAdvisor semanticCacheAdvisor(SemanticCache cache) {
        return SemanticCacheAdvisor.builder()
            .cache(cache)
            .scopeResolver(request -> (String) request.context().get("tenantId"))
            .build();
    }
}
```

### 使用命名空间进行缓存隔离 {#_cache_isolation_with_namespaces}

对于多租户应用程序或需要独立缓存空间的情况，可以使用不同的索引名称来隔离缓存条目：

```java
// 为不同用户或上下文创建隔离的缓存
SemanticCache user1Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-1-cache")
    .build();

SemanticCache user2Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-2-cache")
    .build();

// 每个用户获得自己隔离的缓存空间
SemanticCacheAdvisor user1Advisor = SemanticCacheAdvisor.builder()
    .cache(user1Cache)
    .scopeResolver(request -> "user-1")
    .build();
```

### 系统提示词隔离 {#_system_prompt_isolation}

作用域是 `SemanticCacheAdvisor` 的唯一隔离边界：具有不同系统提示词（system prompt）的请求在同一作用域内会共享缓存的响应。
具有多种 AI 角色（persona）或上下文相关行为的应用程序可以通过将系统提示词包含在作用域中来进行隔离，从而使具有不同系统提示词的相同用户查询返回不同的缓存响应。

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> {
        String tenantId = (String) request.context().get("tenantId");
        // 没有租户就没有作用域：绕过缓存，而不是共享一个 "null" 作用域
        return (tenantId != null) ? tenantId + "|" + request.prompt().getSystemMessage().getText() : null;
    })
    .build();

// 使用技术支持角色进行查询
ChatResponse technicalResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 使用客户服务角色进行相同查询 - 缓存未命中（上下文不同）
ChatResponse serviceResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a friendly customer service agent. Keep responses brief and helpful.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 再次使用技术支持角色进行相同查询 - 缓存命中
ChatResponse technicalAgain = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();
// 返回缓存的技术支持响应
```

***工作原理：***

Advisor 计算作用域的确定性哈希，并在存储和检索缓存响应时将其用作元数据筛选器：

- 相同作用域 + 语义相似的用户问题 → 缓存命中
- 不同作用域 → 缓存未命中，无论用户问题如何
- 使用上述作用域解析器时，不同的系统提示词会导致不同的作用域，从而产生缓存未命中

### 上下文感知缓存 API {#_context_aware_cache_api}

对于高级用例，你可以直接使用上下文感知缓存方法：

```java
// 使用显式上下文哈希进行存储
String contextHash = "technical-support-context";
semanticCache.set("How do I reset my password?", response, contextHash);

// 通过上下文筛选进行检索
Optional<ChatResponse> cached = semanticCache.get("How do I reset my password?", contextHash);

// 不同的上下文哈希返回空（无匹配项）
Optional<ChatResponse> otherContext = semanticCache.get("How do I reset my password?", "billing-context");
```

### 微调相似度阈值 {#_tuning_the_similarity_threshold}

相似度阈值决定了查询与缓存条目的匹配程度需要达到多少才被视为命中。
该阈值表示为 0.0 到 1.0 之间的值：

- ***较高阈值（例如 0.95）***：需要非常接近的语义匹配。
  可减少误报，但可能会错过有效的缓存命中。
- ***较低阈值（例如 0.70）***：允许更宽泛的语义匹配。
  可提高缓存命中率，但可能会返回相关度较低的缓存响应。

```java
// 严格匹配 - 仅非常相似的查询才会命中缓存
SemanticCache strictCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.2)  // 严格（基于距离，越低 = 越严格）
    .build();

// 宽松匹配 - 接受更宽泛的语义相似度
SemanticCache lenientCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.5)  // 宽松
    .build();
```

::: tip
建议先从较高的阈值（更严格的匹配）开始，并根据应用程序对语义变化的容忍度逐渐降低。
:::

### TTL 与缓存过期 {#_ttl_and_cache_expiration}

可以为缓存的响应配置存活时间（TTL）以实现自动过期。
这对于有时效性的数据至关重要：

```java
// 将天气数据缓存 1 小时
semanticCache.set("What's the weather in New York?", weatherResponse, Duration.ofHours(1));

// 无限期缓存通用知识（无 TTL）
semanticCache.set("What is photosynthesis?", scienceResponse);

// Redis 会自动移除过期条目
```

`SemanticCacheAdvisor` 默认存储没有 TTL 的缓存响应，因此它们永不过期。
可以在 advisor 上配置 TTL，或者使用自动配置 advisor 的 `spring.ai.vectorstore.redis.semantic-cache.ttl` 属性来使其过期。
这还限制了为一个请求生成的响应在多长时间内可用于相同作用域的其他请求：

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .ttl(Duration.ofHours(1))
    .build();
```

::: info
TTL 要求 `DefaultSemanticCache` 底层由 `RedisVectorStore` 支持，否则存储响应将失败并抛出 `UnsupportedOperationException`，而不是存储一个永不过期的条目。
:::

### 工作原理 {#_how_it_works}

语义缓存按以下流程运行：

1. ***查询嵌入***：当查询到达时，会使用配置的 `EmbeddingModel` 将其转换为向量嵌入
2. ***向量搜索***：Redis 执行基于范围的向量搜索（`VECTOR_RANGE`）以查找相似度阈值内的缓存条目
3. ***缓存命中***：如果找到语义相似的查询，则立即返回缓存的 `ChatResponse`
4. ***缓存未命中***：如果未找到匹配项，查询将继续发送给 LLM，并且响应将被缓存以备将来使用

该实现利用 Redis 高效的向量索引（HNSW 算法），即使在缓存规模很大的情况下也能进行快速相似度搜索。