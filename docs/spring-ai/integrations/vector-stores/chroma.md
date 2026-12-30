# Chroma

本节将指导你配置 Chroma VectorStore，以存储文档嵌入并执行相似度搜索。

[Chroma](https://docs.trychroma.com/) 是一个开源嵌入数据库。
它为你提供了存储文档嵌入、内容和元数据，并在这些嵌入中进行搜索（包括元数据过滤）的工具。

## 前提条件 {#_prerequisites}

1. 能够访问 ChromaDB。
   兼容 [Chroma Cloud](https://trychroma.com/signup)，或者附录中的[在本地设置 ChromaDB](#_run_chroma_locally)展示了如何使用 Docker 容器在本地设置数据库。

   - 对于 Chroma Cloud：你需要来自 Chroma Cloud 控制面板的 API 密钥、租户名和数据库名。
   - 对于本地 ChromaDB：除启动容器外，无需其他额外配置。

2. 用于计算文档嵌入的 `EmbeddingModel` 实例。
   有多种选项可用：

   - 如果需要，提供用于 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 密钥，以生成由 `ChromaVectorStore` 存储的嵌入。

在启动时，`ChromaVectorStore` 会查找其集合。
当 `initialize-schema` 设置为 `true` 时，若租户、数据库和集合缺失，它会自动创建它们。
否则，缺失集合将导致启动失败。

## 自动配置 {#_auto_configuration}

Spring AI 为 Chroma Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-chroma</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-chroma'
}
```

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

::: tip
请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)部分，将 Maven Central 和/或 Snapshot 仓库添加到你的构建文件中。
:::

向量存储实现可以为你初始化所需的架构，但你必须主动选择启用：在相应的构造函数中指定布尔值 `initializeSchema`，或在 `application.properties` 文件中设置 `…initialize-schema=true`。

::: info
架构初始化需要主动启用。
`initialize-schema` 属性和 `initializeSchema` 构建器选项的默认值均为 `false`。
:::

此外，你还需要一个配置好的 `EmbeddingModel` bean。
更多信息请参阅 [EmbeddingModel](../../models/embeddings.md#available-implementations) 部分。

以下是所需 bean 的示例：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 可以是任何其他 EmbeddingModel 实现。
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

要连接到 Chroma，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 *application.properties* 提供简单的配置：

```properties
# Chroma Vector Store 连接属性
spring.ai.vectorstore.chroma.client.host=<your Chroma instance host>  // 适用于 Chroma Cloud: api.trychroma.com
spring.ai.vectorstore.chroma.client.port=<your Chroma instance port> // 适用于 Chroma Cloud: 443
spring.ai.vectorstore.chroma.client.key-token=<your access token (if configure)> // 适用于 Chroma Cloud: 使用 API 密钥
spring.ai.vectorstore.chroma.client.username=<your username (if configure)>
spring.ai.vectorstore.chroma.client.password=<your password (if configure)>

# Chroma Vector Store 租户和数据库属性（Chroma Cloud 必需）
spring.ai.vectorstore.chroma.tenant-name=<your tenant name> // 默认: SpringAiTenant
spring.ai.vectorstore.chroma.database-name=<your database name> // 默认: SpringAiDatabase

# Chroma Vector Store 集合属性
spring.ai.vectorstore.chroma.initialize-schema=<true or false>
spring.ai.vectorstore.chroma.collection-name=<your collection name>

# Chroma Vector Store 配置属性

# 如果使用 OpenAI 自动配置，则需要配置 OpenAI API 密钥。
spring.ai.openai.api-key=<OpenAI Api-key>
```

请查看向量存储的[配置参数](#_configuration_properties)列表，以了解默认值和配置选项。

现在你可以在应用程序中自动装配 Chroma Vector Store 并使用它：

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 添加文档
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#_configuration_properties}

你可以在 Spring Boot 配置中使用以下属性来自定义向量存储。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.chroma.client.host` | 服务器连接主机 | [http://localhost](http://localhost) |
| `spring.ai.vectorstore.chroma.client.port` | 服务器连接端口 | `8000` |
| `spring.ai.vectorstore.chroma.client.key-token` | 访问令牌（如果已配置） | - |
| `spring.ai.vectorstore.chroma.client.username` | 访问用户名（如果已配置） | - |
| `spring.ai.vectorstore.chroma.client.password` | 访问密码（如果已配置） | - |
| `spring.ai.vectorstore.chroma.tenant-name` | 租户（Chroma Cloud 必需） | `SpringAiTenant` |
| `spring.ai.vectorstore.chroma.database-name` | 数据库名称（Chroma Cloud 必需） | `SpringAiDatabase` |
| `spring.ai.vectorstore.chroma.collection-name` | 集合名称 | `SpringAiCollection` |
| `spring.ai.vectorstore.chroma.initialize-schema` | 是否初始化所需的架构（若不存在则创建租户/数据库/集合） | `false` |

::: info
对于使用静态 API 令牌身份验证进行保护的 ChromaDB，请使用 `ChromaApi#withKeyToken(<Your Token Credentials>)` 方法设置你的凭据。
示例请查看 `TokenSecuredChromaWhereIT`。

对于使用基本身份验证（Basic Authentication）进行保护的 ChromaDB，请使用 `ChromaApi#withBasicAuthCredentials(<your user>, <your password>)` 方法设置你的凭据。
示例请查看 `BasicAuthChromaWhereIT`。
:::

### Chroma Cloud 配置 {#_chroma_cloud_configuration}

对于 Chroma Cloud，你需要提供来自 Chroma Cloud 实例的租户名和数据库名。
配置示例如下：

```properties
# Chroma Cloud 连接
spring.ai.vectorstore.chroma.client.host=api.trychroma.com
spring.ai.vectorstore.chroma.client.port=443
spring.ai.vectorstore.chroma.client.key-token=<your-chroma-cloud-api-key>

# Chroma Cloud 租户和数据库（必需）
spring.ai.vectorstore.chroma.tenant-name=<your-tenant-id>
spring.ai.vectorstore.chroma.database-name=<your-database-name>

# 集合配置
spring.ai.vectorstore.chroma.collection-name=my-collection
spring.ai.vectorstore.chroma.initialize-schema=true
```

::: info
对于 Chroma Cloud：
- 主机应为 `api.trychroma.com`
- 端口应为 `443` (HTTPS)
- 必须通过 `key-token` 提供你的 API 密钥
- 租户名称和数据库名称必须与你的 Chroma Cloud 配置匹配
- 设置 `initialize-schema=true` 以在集合不存在时自动创建它（不会重新创建已存在的租户/数据库）
:::

## 元数据过滤 {#_metadata_filtering}

你也可以在 ChromaVector 存储中使用通用且可移植的[元数据过滤器](../../rag/vector-store/filters.md)。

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
这些（可移植的）过滤表达式会自动转换为 Chroma 专有的 `where` [过滤表达式](https://docs.trychroma.com/docs/querying-collections/metadata-filtering)。
:::

例如，该可移植过滤表达式：

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

会被转换为 Chroma 专有格式：

```json
{"$and":[
	{"author": {"$in": ["john", "jill"]}},
	{"article_type":{"$eq":"blog"}}]
}
```

## Upsert 支持 {#_upsert_support}

`ChromaVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他地方计算好的嵌入一起写入，而无需让向量存储对其进行嵌入计算。
再次写入相同的 ID 会替换现有文档，因此使用稳定的 ID 重新运行不会产生重复项。
Chroma 会根据其看到的第一个嵌入（无论是写入的还是用作搜索查询的）来固定新集合的向量大小。
向量存储会从集合中读取该大小，因此只有在该首次写入或搜索之后才能检查向量大小。
请确保发送到空集合的第一个向量具有正确的大小，因为 Chroma 会保留该大小并在此后拒绝其他大小的向量。
详情请参阅[写入用户提供的嵌入](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

Chroma 无法在单次写入中替换文档的元数据。
向量存储会先读取每个 ID 已存储的键，然后在写入过程中移除新元数据中未包含的键。
如果两个写入方同时 upsert 相同的 ID，文本和嵌入以最后一次写入为准，但另一个写入方添加的元数据键可能会保留下来。
对不同 ID 的 upsert 操作不受影响。

## 手动配置 {#_manual_configuration}

如果你更倾向于手动配置 Chroma Vector Store，可以通过在 Spring Boot 应用程序中创建 `ChromaVectorStore` bean 来实现。

将以下依赖项添加到你的项目中：
* Chroma VectorStore。

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-chroma-store</artifactId>
</dependency>
```

- OpenAI：用于计算嵌入。你也可以使用任何其他嵌入模型实现。

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

### 示例代码 {#_sample_code}

创建一个带有正确 ChromaDB 授权配置的 `RestClient.Builder` 实例，并使用它创建 `ChromaApi` 实例：

```java
@Bean
public RestClient.Builder builder() {
    return RestClient.builder().requestFactory(new SimpleClientHttpRequestFactory());
}

@Bean
public ChromaApi chromaApi(RestClient.Builder restClientBuilder) {
   return ChromaApi.builder()
       .baseUrl("http://localhost:8000")
       .restClientBuilder(restClientBuilder)
       .build();
}
```

通过向项目添加 Spring Boot OpenAI starter 来集成 OpenAI 的嵌入。这将为你提供 Embeddings 客户端的实现：

```java
@Bean
public VectorStore chromaVectorStore(EmbeddingModel embeddingModel, ChromaApi chromaApi) {
 return ChromaVectorStore.builder(chromaApi, embeddingModel)
    .tenantName("your-tenant-name") // 默认: SpringAiTenant
    .databaseName("your-database-name") // 默认: SpringAiDatabase
    .collectionName("TestCollection")
    .initializeSchema(true)
    .build();
}
```

在主代码中创建一些文档：

```java
List<Document> documents = List.of(
 new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
 new Document("The World is Big and Salvation Lurks Around the Corner"),
 new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));
```

将文档添加到你的向量存储中：

```java
vectorStore.add(documents);
```

最后，检索与查询相似的文档：

```java
List<Document> results = vectorStore.similaritySearch("Spring");
```

如果一切顺利，你应该会检索到包含文本 "Spring AI rocks!!" 的文档。

### 在本地运行 Chroma {#_run_chroma_locally}

```shell
docker run -it --rm --name chroma -p 8000:8000 ghcr.io/chroma-core/chroma:1.0.0
```

这将在 [localhost:8000](http://localhost:8000) 启动一个 Chroma 服务器。
`ChromaApi` 会调用其 `/api/v2` 端点。