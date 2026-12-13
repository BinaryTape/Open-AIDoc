# Typesense

本节将指导你设置 `TypesenseVectorStore`，以存储文档嵌入并执行相似度搜索。

[Typesense](https://typesense.org) 是一款开源且具备拼写容错能力的搜索引擎，专为 50 毫秒以内的即时搜索而优化，同时提供直观的开发者体验。它提供向量搜索功能，允许你在常规搜索数据旁存储和查询高维向量。

## 先决条件 {#_prerequisites}

- 运行中的 Typesense 实例。提供以下选项：

  - [Typesense Cloud](https://typesense.org/docs/guide/install-typesense.html)（推荐）
  - [Docker](https://hub.docker.com/r/typesense/typesense/) 镜像 *typesense/typesense:latest*

- （如有需要）用于 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 密钥，以便生成由 `TypesenseVectorStore` 存储的嵌入。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置及 starter 模块的构件名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解详情。
:::

Spring AI 为 Typesense Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-typesense</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-typesense'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

请查看向量存储的[配置形参](#_configuration_properties)列表，以了解默认值和配置选项。

::: tip
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，将 Maven Central 和/或快照仓库添加到你的构建文件中。
:::

向量存储实现可以为你初始化所需的架构，但你必须通过在 `application.properties` 文件中设置 `…initialize-schema=true` 来选择启用。

此外，你还需要配置一个 `EmbeddingModel` bean。详情请参阅 [EmbeddingModel](../embeddings.md#available-implementations) 部分。

现在你可以在应用程序中将 `TypesenseVectorStore` 作为向量存储自动装配：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 将文档添加到 Typesense
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#_configuration_properties}

要连接到 Typesense 并使用 `TypesenseVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

```yaml
spring:
  ai:
    vectorstore:
      typesense:
        initialize-schema: true
        collection-name: vector_store
        embedding-dimension: 1536
        client:
          protocol: http
          host: localhost
          port: 8108
          api-key: xyz
```

以 `spring.ai.vectorstore.typesense.*` 开头的属性用于配置 `TypesenseVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.typesense.initialize-schema` | 是否初始化所需的架构 | `false` |
| `spring.ai.vectorstore.typesense.collection-name` | 用于存储向量的集合名称 | `vector_store` |
| `spring.ai.vectorstore.typesense.embedding-dimension` | 向量中的维度数量。未设置时，将从集合架构中读取，或者对于新集合，从嵌入模型中读取。如果嵌入模型无法报告其大小，则新集合的大小设为 `1536`。 | - |
| `spring.ai.vectorstore.typesense.client.protocol` | HTTP 协议 | `http` |
| `spring.ai.vectorstore.typesense.client.host` | 主机名 | `localhost` |
| `spring.ai.vectorstore.typesense.client.port` | 端口 | `8108` |
| `spring.ai.vectorstore.typesense.client.api-key` | API 密钥 | `xyz` |

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置之外，你还可以手动配置 Typesense 向量存储。为此，你需要在项目中添加 `spring-ai-typesense-store`：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-typesense-store</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-typesense-store'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

创建一个 Typesense `Client` bean：

```java
@Bean
public Client typesenseClient() {
    List<Node> nodes = new ArrayList<>();
    nodes.add(new Node("http", "localhost", "8108"));
    Configuration configuration = new Configuration(nodes, Duration.ofSeconds(5), "xyz");
    return new Client(configuration);
}
```

然后使用构建器模式创建 `TypesenseVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(Client client, EmbeddingModel embeddingModel) {
    return TypesenseVectorStore.builder(client, embeddingModel)
        .collectionName("custom_vectors")     // 可选：默认为 "vector_store"
        .embeddingDimension(1536)            // 可选：默认为架构或模型大小
        .initializeSchema(true)              // 可选：默认为 false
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

`TypesenseVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他地方计算好的嵌入一起写入，而无需让存储对其进行嵌入。
再次写入相同的 ID 会替换整个文档，因此内容、元数据和嵌入都会被替换，而你遗漏的元数据键将被移除。
向量大小取自配置的 `embeddingDimension`，或从集合架构中嵌入字段的 `num_dim` 读取，因此不会调用嵌入模型。
Typesense 每次写入一个文档批次，因此其拒绝的文档不会阻止写入其他文档。
当存储获知向量大小时，它会在写入任何内容之前检查整个批次；否则，被拒绝的文档将在写入其他文档后导致 upsert 失败。
Typesense 客户端会忽略无法序列化为 JSON 的文档（例如包含 `java.time.Instant` 元数据值的文档），随后 upsert 将在写入其他文档后失败。
有关详细信息，请参阅[写入用户提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

## 元数据过滤 {#_metadata_filtering}

你也可以在 Typesense 存储中使用通用的可移植[元数据筛选器](./vectordbs.md#metadata-filters)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或通过编程方式使用 `Filter.Expression` DSL：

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
这些（可移植）筛选表达式会自动转换为 [Typesense 搜索筛选器](https://typesense.org/docs/0.24.0/api/search.html#filter-parameters)。
:::

例如，这个可移植筛选表达式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

会被转换为 Typesense 专有的筛选格式：

```text
country: ['UK', 'NL'] && year: >=2020
```

::: info
如果你检索到的文档未按预期顺序排列，或者搜索结果不符合预期，请检查你使用的嵌入模型。

嵌入模型会对搜索结果产生显著影响（例如，如果你的数据是西班牙语，请确保使用西班牙语或多语言嵌入模型）。
:::

## 访问原生客户端 {#_accessing_the_native_client}

Typesense 向量存储实现通过 `getNativeClient()` 方法提供对底层原生 Typesense 客户端（`Client`）的访问：

```java
TypesenseVectorStore vectorStore = context.getBean(TypesenseVectorStore.class);
Optional<Client> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Client client = nativeClient.get();
    // 使用原生客户端执行 Typesense 特定的操作
}
```

原生客户端使你可以访问可能未通过 `VectorStore` 接口公开的 Typesense 专属功能与操作。