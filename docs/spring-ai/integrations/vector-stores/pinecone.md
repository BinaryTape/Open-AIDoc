# Pinecone

本节将指导你设置 Pinecone `VectorStore`，以存储文档嵌入并执行相似度搜索。

[Pinecone](https://www.pinecone.io/) 是一款流行的基于云的向量数据库，可让你高效地存储和搜索向量。

## 先决条件 {#_prerequisites}

1. Pinecone 帐户：在开始之前，请注册一个 [Pinecone 帐户](https://app.pinecone.io/)。
2. Pinecone 项目：注册完成后，生成一个 API 密钥并创建一个索引。
   配置时将需要这些详细信息。
3. 用于计算文档嵌入的 `EmbeddingModel` 实例。
   有多种选项可供选择：

   - 如果需要，提供用于 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 密钥，以生成由 `PineconeVectorStore` 存储的嵌入。

要设置 `PineconeVectorStore`，请从你的 Pinecone 帐户中获取以下详细信息：

- Pinecone API 密钥 (Pinecone API Key)
- Pinecone 索引名称 (Pinecone Index Name)
- Pinecone 命名空间 (Pinecone Namespace)

::: info
你可以在 Pinecone UI 控制台中获取此信息。
当前所有的 Pinecone 方案（包括免费的 Starter 方案）均支持命名空间；每个无服务器 (serverless) 索引的最大命名空间数量取决于你选择的方案。
:::

## 自动配置 {#_auto_configuration}

Spring AI 为 Pinecone 向量存储提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-pinecone</artifactId>
</dependency>
```

或添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pinecone'
}
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

::: tip
请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)部分，将 Maven Central 和/或 Snapshot 仓库添加到你的构建文件中。
:::

此外，你还需要一个配置好的 `EmbeddingModel` bean。
有关更多信息，请参阅 [EmbeddingModel](../../models/embeddings.md#available-implementations) 部分。

以下是所需 bean 的示例：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 可以是任何其他 EmbeddingModel 实现。
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

要连接到 Pinecone，你需要提供实例的访问详细信息。
你可以通过 Spring Boot 的 *application.properties* 提供简单的配置：

```properties
spring.ai.vectorstore.pinecone.api-key=<your api key>
spring.ai.vectorstore.pinecone.index-name=<your index name>

# API key if needed, e.g. OpenAI
spring.ai.openai.api-key=<api-key>
```

请查看向量存储的[配置属性](#_configuration_properties)列表，以了解默认值和配置选项。

现在，你可以在应用程序中自动装配 (Auto-wire) Pinecone 向量存储并使用它：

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

你可以在 Spring Boot 配置中使用以下属性来自定义 Pinecone 向量存储。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.pinecone.api-key` | Pinecone API 密钥 | - |
| `spring.ai.vectorstore.pinecone.index-name` | Pinecone 索引名称 | - |
| `spring.ai.vectorstore.pinecone.namespace` | Pinecone 命名空间 | - |
| `spring.ai.vectorstore.pinecone.content-field-name` | 用于存储原始文本内容的 Pinecone 元数据字段名称。 | `document_content` |
| `spring.ai.vectorstore.pinecone.distance-metadata-field-name` | 用于存储计算所得距离的 Pinecone 元数据字段名称。 | `distance` |
| `spring.ai.vectorstore.pinecone.server-side-timeout` |  | 20 sec. |

## 元数据筛选 {#_metadata_filtering}

你可以在 Pinecone 存储中使用通用且可移植的[元数据筛选器](../../rag/vector-store/filters.md)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或者通过编程式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression(b.and(
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
这些筛选表达式会被转换为等效的 Pinecone 筛选器。
:::

## 手动配置 {#_manual_configuration}

如果你倾向于手动配置 `PineconeVectorStore`，可以使用 `PineconeVectorStore#Builder` 来完成。

将以下依赖项添加到你的项目中：

- OpenAI：计算嵌入所需。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

- Pinecone

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-pinecone-store</artifactId>
</dependency>
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

### 示例代码 {#_sample_code}

要在应用程序中配置 Pinecone，可以使用以下设置：

```java
@Bean
public VectorStore pineconeVectorStore(EmbeddingModel embeddingModel) {
    return PineconeVectorStore.builder(embeddingModel)
            .apiKey(PINECONE_API_KEY)
            .indexName(PINECONE_INDEX_NAME)
            .namespace(PINECONE_NAMESPACE)
            .contentFieldName(CUSTOM_CONTENT_FIELD_NAME) // 用于存储原始内容的可选字段。默认为 `document_content`
            .build();
}
```

在你的主代码中，创建一些文档：

```java
List<Document> documents = List.of(
	new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
	new Document("The World is Big and Salvation Lurks Around the Corner"),
	new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));
```

将文档添加到 Pinecone：

```java
vectorStore.add(documents);
```

最后，检索与查询相似的文档：

```java
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

如果一切正常，你应该能检索到包含文本 "Spring AI rocks!!" 的文档。

## 访问原生客户端 {#_accessing_the_native_client}

Pinecone 向量存储实现通过 `getNativeClient()` 方法提供了对底层原生 Pinecone 客户端 (`Pinecone`) 的访问：

```java
PineconeVectorStore vectorStore = context.getBean(PineconeVectorStore.class);
Optional<Pinecone> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Pinecone client = nativeClient.get();
    // 使用原生客户端执行特定于 Pinecone 的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的特定于 Pinecone 的功能与操作。