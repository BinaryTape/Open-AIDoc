# MongoDB Atlas

本节将指导您完成 MongoDB Atlas 的设置，以便将其作为向量存储与 Spring AI 配合使用。

## 什么是 MongoDB Atlas？ {#_what_is_mongodb_atlas}

[MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database) 是 MongoDB 提供的完全托管云数据库，可在 AWS、Azure 和 GCP 上使用。
Atlas 支持对 MongoDB 文档数据进行原生 Vector Search（向量搜索）以及全文搜索。

[MongoDB Atlas Vector Search](https://www.mongodb.com/products/platform/atlas-vector-search) 允许您在 MongoDB 文档中存储 embedding，创建向量搜索索引，并使用近似最近邻算法（Hierarchical Navigable Small Worlds，分层可导航小世界）执行 KNN 搜索。
您可以在 MongoDB 聚合阶段中使用 `$vectorSearch` 聚合运算符对向量 embedding 执行搜索。

## 先决条件 {#_prerequisites}

- 运行 MongoDB 6.0.11、7.0.2 或更高版本的 Atlas 集群。
  若要开始使用 MongoDB Atlas，您可以按照[此处](https://www.mongodb.com/docs/atlas/getting-started/)的说明进行操作。请确保您的 IP 地址已包含在 Atlas 项目的[访问列表](https://www.mongodb.com/docs/atlas/security/ip-access-list/#std-label-access-list)中。
- 启用了 Vector Search 的正在运行的 MongoDB Atlas 实例
- 已配置向量搜索索引的集合 (Collection)
- 包含 id（字符串）、content（字符串）、metadata（文档）和 embedding（向量）字段的集合架构
- 针对索引和集合操作的相应访问权限

## 自动配置 {#_auto_configuration}

Spring AI 为 MongoDB Atlas Vector Store 提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mongodb-atlas</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mongodb-atlas'
}
```

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建文件中。
:::

::: tip
请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)小节，将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

向量存储实现可以为您初始化所需的架构，但您必须通过在 `application.properties` 文件中设置 `spring.ai.vectorstore.mongodb.initialize-schema=true` 来显式选择启用。
或者，您也可以选择停用初始化，并使用 MongoDB Atlas UI、Atlas Administration API 或 Atlas CLI 手动创建索引；如果索引需要高级映射或其他配置，这种方式会很有用。

::: info
架构初始化为可选启用项。
`initialize-schema` 属性与 `initializeSchema` builder 选项均默认为 `false`。
:::

请查看向量存储的[配置参数](#mongodbvector-properties)列表，以了解默认值和配置选项。

此外，您还需要一个配置好的 `EmbeddingModel` bean。
详情请参阅 [EmbeddingModel](../../models/embeddings.md#available-implementations) 小节。

现在，您可以在应用程序中自动装配 `MongoDBAtlasVectorStore` 作为向量存储：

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

要连接到 MongoDB Atlas 并使用 `MongoDBAtlasVectorStore`，您需要提供实例的访问详细信息。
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
| `spring.ai.vectorstore.mongodb.initialize-schema` | 是否初始化所需架构 | `false` |
| `spring.ai.vectorstore.mongodb.collection-name` | 存储向量的集合名称 | `vector_store` |
| `spring.ai.vectorstore.mongodb.index-name` | 向量搜索索引的名称 | `vector_index` |
| `spring.ai.vectorstore.mongodb.path-name` | 存储向量的路径 | `embedding` |
| `spring.ai.vectorstore.mongodb.metadata-fields-to-filter` | 可用于过滤的元数据字段的逗号分隔列表 | 空列表 |

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置，您还可以手动配置 MongoDB Atlas 向量存储。
为此，您需要将 `spring-ai-mongodb-atlas-store` 添加到项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mongodb-atlas-store</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中：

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

然后使用 builder 模式创建 `MongoDBAtlasVectorStore` bean：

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

`MongoDBAtlasVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此您可以将文档与在其他地方计算的 embedding 一起写入，而无需让存储对其进行嵌入。
再次写入相同的 id 将替换整个文档，因此 content、metadata 和 embedding 都会被替换，且省略的 metadata 键将被移除。
向量维度大小从搜索索引的向量字段中读取，因此不会调用嵌入模型。
Atlas 会直接存储错误大小的向量而不会报错，但搜索索引随后会跳过该向量，导致无法再搜索到该文档。
因此，存储在写入前会检查每个 embedding 的大小；如果因无法读取索引而不知道大小时，则会完全拒绝写入。
一旦获知该大小后就会予以保留，因此后续读取索引失败不会阻碍写入操作。
Atlas 会在写入后不久更新搜索索引，因此文档可能需要稍等片刻才会出现在搜索中。
有关详细信息，请参阅[写入用户提供的 Embedding](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

默认情况下，每个文档都是单独保存的。
为了减少大批量处理时的数据库请求次数，可以在 builder 上设置 `bulkUpsertBatchSize`，它最多会写入相应数量文档的有序批量替换操作。
文档仍按给定顺序写入，因此当 id 重复时以最后一条记录为准，而写入失败会保留较早的文档并跳过后续文档。
单个写入错误（例如重复键）将被报告为 `BulkOperationException`，而不是 `DuplicateKeyException`。
批量写入使用 `MongoTemplate` 的 write concern，但不会通过自定义的 `WriteConcernResolver`，因此如果您依赖该解析器，请保留此选项未设置。

## 元数据筛选 {#_metadata_filtering}

您还可以在 MongoDB Atlas 中利用通用且可移植的[元数据筛选器](../../rag/vector-store/filters.md)。

例如，您可以使用文本表达式语言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或以编程方式使用 `Filter.Expression` DSL：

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
这些（可移植的）筛选表达式会自动转换为 MongoDB Atlas 专有的筛选表达式。
:::

例如，以下可移植筛选表达式：

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

将转换为 MongoDB Atlas 专有的筛选格式：

```text
{$and:[{"metadata.author":{$in:["john","jill"]}},{"metadata.article_type":{$eq:"blog"}}]}
```

## 教程与代码示例 {#_tutorials_and_code_examples}

若要开始使用 Spring AI 和 MongoDB：

- 请参阅 [Spring AI 集成快速入门指南](https://www.mongodb.com/docs/atlas/atlas-vector-search/ai-integrations/spring-ai/#std-label-spring-ai)。
- 有关结合使用 Spring AI 与 MongoDB Vector Search 的教程，请参阅 MongoDB 文档中的[开始使用 Spring AI 集成](https://www.mongodb.com/docs/atlas/ai-integrations/spring-ai/)。

## 访问原生客户端 {#_accessing_the_native_client}

MongoDB Atlas Vector Store 实现通过 `getNativeClient()` 方法提供了对底层 `MongoTemplate` 的访问：

```java
MongoDBAtlasVectorStore vectorStore = context.getBean(MongoDBAtlasVectorStore.class);
Optional<MongoTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MongoTemplate mongoTemplate = nativeClient.get();
    // 使用原生客户端执行特定于 MongoDB 的操作
}
```

原生客户端让您能够访问可能未通过 `VectorStore` 接口公开的特定于 MongoDB 的功能与操作。