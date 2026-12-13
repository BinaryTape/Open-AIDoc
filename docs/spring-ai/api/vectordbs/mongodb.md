# MongoDB Atlas

本节将指导你设置 MongoDB Atlas 作为向量存储以与 Spring AI 配合使用。

## 什么是 MongoDB Atlas？ {#_what_is_mongodb_atlas}

[MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database) 是 MongoDB 提供的全托管云数据库，支持在 AWS、Azure 和 GCP 上运行。
Atlas 支持对 MongoDB 文档数据进行原生 Vector Search（向量搜索）和全文搜索。

[MongoDB Atlas Vector Search](https://www.mongodb.com/products/platform/atlas-vector-search) 允许你将嵌入存储在 MongoDB 文档中，创建向量搜索索引，并使用近似最近邻算法（分层可导航小世界，Hierarchical Navigable Small Worlds）执行 KNN 搜索。
你可以在 MongoDB 聚合阶段中使用 `$vectorSearch` 聚合运算符对向量嵌入执行搜索。

## 先决条件 {#_prerequisites}

- 运行 MongoDB 6.0.11、7.0.2 或更高版本的 Atlas 集群。如需开始使用 MongoDB Atlas，可以按照[此处](https://www.mongodb.com/docs/atlas/getting-started/)的说明进行操作。请确保你的 IP 地址已包含在 Atlas 项目的[访问列表](https://www.mongodb.com/docs/atlas/security/ip-access-list/#std-label-access-list)中。
- 启用了 Vector Search 的正在运行的 MongoDB Atlas 实例
- 已配置向量搜索索引的集合
- 包含 id（字符串）、content（字符串）、metadata（文档）和 embedding（向量）字段的集合架构
- 针对索引和集合操作的相应访问权限

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置及 starter 模块的构件名称发生了重大变更。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 MongoDB Atlas 向量存储提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mongodb-atlas</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mongodb-atlas'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建文件中。
:::

::: tip
请参阅[构件仓库](../../getting-started.md#artifact-repositories)小节，将 Maven Central 和/或 Snapshot 仓库添加到你的构建文件中。
:::

向量存储实现可以为你初始化所需的架构，但你必须在 `application.properties` 文件中设置 `spring.ai.vectorstore.mongodb.initialize-schema=true` 来选择启用。
或者，你可以选择不进行初始化，并通过 MongoDB Atlas UI、Atlas Administration API 或 Atlas CLI 手动创建索引；如果索引需要高级映射或其他配置，这种方式会很有用。

::: info
这是一项重大变更！在 Spring AI 的早期版本中，此架构初始化默认执行。
:::

请查看向量存储的[配置参数](#mongodbvector-properties)列表，以了解默认值和配置选项。

此外，你还需要一个配置好的 `EmbeddingModel` bean。有关更多信息，请参阅 [EmbeddingModel](../embeddings.md#available-implementations) 小节。

现在你可以在应用程序中自动装配 `MongoDBAtlasVectorStore` 作为向量存储：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 将文档添加到 MongoDB Atlas
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#mongodbvector-properties}

要连接到 MongoDB Atlas 并使用 `MongoDBAtlasVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

```yaml
spring:
  data:
    mongodb:
      uri: <mongodb atlas connection string>
      database: <database name>
  ai:
    vectorstore:
      mongodb:
        initialize-schema: true
        collection-name: custom_vector_store
        index-name: custom_vector_index
        path-name: custom_embedding
        metadata-fields-to-filter: author,year
```

以 `spring.ai.vectorstore.mongodb.*` 开头的属性用于配置 `MongoDBAtlasVectorStore`：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.mongodb.initialize-schema` | 是否初始化所需的架构 | `false` |
| `spring.ai.vectorstore.mongodb.collection-name` | 用于存储向量的集合名称 | `vector_store` |
| `spring.ai.vectorstore.mongodb.index-name` | 向量搜索索引的名称 | `vector_index` |
| `spring.ai.vectorstore.mongodb.path-name` | 存储向量的路径 | `embedding` |
| `spring.ai.vectorstore.mongodb.metadata-fields-to-filter` | 可用于过滤的逗号分隔元数据字段列表 | 空列表 |

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置之外，你还可以手动配置 MongoDB Atlas 向量存储。为此，你需要将 `spring-ai-mongodb-atlas-store` 添加到项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mongodb-atlas-store</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mongodb-atlas-store'
}
```

创建一个 `MongoTemplate` bean：

```java
@Bean
public MongoTemplate mongoTemplate() {
    return new MongoTemplate(MongoClients.create("<mongodb atlas connection string>"), "<database name>");
}
```

然后使用构建器模式创建 `MongoDBAtlasVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(MongoTemplate mongoTemplate, EmbeddingModel embeddingModel) {
    return MongoDBAtlasVectorStore.builder(mongoTemplate, embeddingModel)
        .collectionName("custom_vector_store")           // 可选：默认为 "vector_store"
        .vectorIndexName("custom_vector_index")          // 可选：默认为 "vector_index"
        .pathName("custom_embedding")                    // 可选：默认为 "embedding"
        .numCandidates(500)                             // 可选：默认为 200
        .metadataFieldsToFilter(List.of("author", "year")) // 可选：默认为空列表
        .initializeSchema(true)                         // 可选：默认为 false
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

`MongoDBAtlasVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他地方计算好的嵌入一同写入，而无需由该存储来进行嵌入计算。
再次写入相同的 id 会替换整个文档，因此内容、元数据和嵌入都会被替换，并且省略的元数据键将被移除。
向量大小是从搜索索引的向量字段中读取的，因此不会调用嵌入模型。
Atlas 会在不报错的情况下存储大小错误的向量，但搜索索引随后会跳过该向量，导致无法再检索到该文档。
因此，存储在写入前会检查每个嵌入的大小，并在因无法读取索引而未知大小时直接拒绝写入。
一旦确定了大小，该大小就会被保留，因此后续读取索引失败不会阻碍写入操作。
Atlas 会在写入后不久更新搜索索引，因此文档可能需要稍等片刻才会出现在搜索结果中。
详情请参阅[写入用户提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

默认情况下，每个文档是单独保存的。
为了减少大批次时的数据库请求次数，可以在构建器上设置 `bulkUpsertBatchSize`，它最多会执行该数量的有序批量替换。
文档仍按给定顺序写入，因此当 id 重复时以最后一条为准，并且写入失败会保留前面的文档，并跳过后面的文档。
单独的写入错误（如键重复）将报告为 `BulkOperationException` 而非 `DuplicateKeyException`。
批量写入使用 `MongoTemplate` 的写入关注（write concern），但不会通过自定义的 `WriteConcernResolver`，因此如果你依赖该解析器，请不要设置此选项。

## 元数据过滤 {#_metadata_filtering}

你也可以在 MongoDB Atlas 中利用通用、可移植的[元数据过滤器](./vectordbs.md#metadata-filters)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或通过编程方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression(b.and(
                b.in("author", "john", "jill"),
                b.eq("article_type", "blog")).build()).build());
```

::: info
这些（可移植的）过滤表达式会自动转换为 MongoDB Atlas 专有的过滤表达式。
:::

例如，这个可移植过滤表达式：

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

会转换为 MongoDB Atlas 专有的过滤格式：

```json
{
  "$and": [
    {
      "$or": [
        { "metadata.author": "john" },
        { "metadata.author": "jill" }
      ]
    },
    {
      "metadata.article_type": "blog"
    }
  ]
}
```

## 教程与代码示例 {#_tutorials_and_code_examples}

要开始使用 Spring AI 和 MongoDB：

- 请参阅 [Spring AI 集成入门指南](https://www.mongodb.com/docs/atlas/atlas-vector-search/ai-integrations/spring-ai/#std-label-spring-ai)。
- 有关演示使用 Spring AI 和 MongoDB 实现检索增强生成（RAG）的完整代码示例，请参阅此[详细教程](https://www.mongodb.com/developer/languages/java/retrieval-augmented-generation-spring-ai/)。

## 访问原生客户端 {#_accessing_the_native_client}

MongoDB Atlas 向量存储实现通过 `getNativeClient()` 方法提供了对底层原生 MongoDB 客户端（`MongoClient`）的访问：

```java
MongoDBAtlasVectorStore vectorStore = context.getBean(MongoDBAtlasVectorStore.class);
Optional<MongoClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MongoClient client = nativeClient.get();
    // 使用原生客户端执行特定于 MongoDB 的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的特定于 MongoDB 的功能与操作。