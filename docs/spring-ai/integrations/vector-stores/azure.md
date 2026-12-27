# Azure AI Search

本节将引导你设置 `AzureVectorStore`，以存储文档嵌入 (embeddings) 并使用 Azure AI Search 服务执行相似度搜索。

[Azure AI Search](https://azure.microsoft.com/en-us/products/ai-services/ai-search/) 是一个通用的云托管信息检索系统，隶属于微软更大的 AI 平台。
在众多功能中，它允许用户利用基于向量的存储与检索来查询信息。

## 先决条件 {#_prerequisites}

1. Azure 订阅：使用任何 Azure 服务都需要一个 [Azure 订阅](https://azure.microsoft.com/en-us/free/)。
2. Azure AI Search 服务：创建 [AI Search 服务](https://portal.azure.com/#create/Microsoft.Search)。
   服务创建完成后，从 `Settings` 下的 `Keys` 部分获取管理 apiKey，并从 `Overview` 下的 `Url` 字段检索端点。
3. （可选）Azure OpenAI 服务：创建 Azure [OpenAI 服务](https://portal.azure.com/#create/Microsoft.AIServicesOpenAI)。
   ***注意：*** 你可能需要填写单独的表单才能获得 Azure OpenAI 服务的访问权限。
   服务创建完成后，从 `Resource Management` 下的 `Keys and Endpoint` 部分获取端点和 apiKey。

## 配置 {#_configuration}

在启动时，如果你在构造函数中将相关的 `initialize-schema` `boolean` 属性设置为 `true`，或者在使用 Spring Boot 时在 `application.properties` 文件中设置了 `…initialize-schema=true` 选择启用该功能，`AzureVectorStore` 可以尝试在你的 AI Search 服务实例中创建一个新索引。

::: info
架构初始化是可选启用的。
`initialize-schema` 属性和 `initializeSchema` 构建器选项均默认为 `false`。
:::

或者，你也可以手动创建索引。

要设置 AzureVectorStore，你将需要从上述先决条件中获取的设置以及你的索引名称：

- Azure AI Search 端点
- Azure AI Search 密钥
- （可选）Azure OpenAI API 端点
- （可选）Azure OpenAI API 密钥

你可以将这些值作为操作系统环境变量提供。

```bash
export AZURE_AI_SEARCH_API_KEY=<My AI Search API Key>
export AZURE_AI_SEARCH_ENDPOINT=<My AI Search Index>
export OPENAI_API_KEY=<My Azure AI API Key> (Optional)
```

::: info
嵌入模型可以是任意 `EmbeddingModel` 实现。
例如，你可以使用由 OpenAI 或 Azure OpenAI 提供的 OpenAI 嵌入，也可以使用本地的 `TransformersEmbeddingModel`。
:::

## 依赖项 {#_dependencies}

将这些依赖项添加到你的项目中：

### 1. 选择一个 Embeddings 接口实现。你可以在以下选项中进行选择：{#_1_select_an_embeddings_interface_implementation_you_can_choose_between}

**OpenAI 嵌入**

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

**Azure OpenAI 嵌入**

Azure OpenAI 由 OpenAI 模块提供支持，因此其依赖项与 OpenAI 相同。
请按照 [Azure 和 Microsoft Foundry](../models/openai/azure.md) 中的说明针对你的 Azure 部署进行配置。

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

**本地 Sentence Transformers 嵌入**

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-transformers</artifactId>
</dependency>
```

### 2. Azure (AI Search) 向量存储 {#_2_azure_ai_search_vector_store}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-azure-store</artifactId>
</dependency>
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

## 配置属性 {#_configuration_properties}

你可以在 Spring Boot 配置中使用以下属性来自定义 Azure 向量存储。

| 属性 | 默认值 |
| --- | --- |
| `spring.ai.vectorstore.azure.url` |  |
| `spring.ai.vectorstore.azure.api-key` |  |
| `spring.ai.vectorstore.azure.use-keyless-auth` | false |
| `spring.ai.vectorstore.azure.initialize-schema` | false |
| `spring.ai.vectorstore.azure.index-name` | spring_ai_azure_vector_store |
| `spring.ai.vectorstore.azure.default-top-k` | 4 |
| `spring.ai.vectorstore.azure.default-similarity-threshold` | 0.0 |
| `spring.ai.vectorstore.azure.content-field-name` | content |
| `spring.ai.vectorstore.azure.embedding-field-name` | embedding |
| `spring.ai.vectorstore.azure.metadata-field-name` | metadata |

## 示例代码 {#_sample_code}

要在应用程序中配置 Azure `SearchIndexClient`，可以使用以下代码：

```java
@Bean
public SearchIndexClient searchIndexClient() {
  return new SearchIndexClientBuilder().endpoint(System.getenv("AZURE_AI_SEARCH_ENDPOINT"))
    .credential(new AzureKeyCredential(System.getenv("AZURE_AI_SEARCH_API_KEY")))
    .buildClient();
}
```

要创建向量存储，可以使用以下代码，注入上述示例中创建的 `SearchIndexClient` Bean 以及 Spring AI 库提供的实现所需 Embeddings 接口的 `EmbeddingModel`。

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient, EmbeddingModel embeddingModel) {

  return AzureVectorStore.builder(searchIndexClient, embeddingModel)
    .initializeSchema(true)
    // 定义在相似度搜索筛选器中
    // 使用的元数据字段。
    .filterMetadataFields(List.of(MetadataField.text("country"), MetadataField.int64("year"),
            MetadataField.date("activationDate")))
    .defaultTopK(5)
    .defaultSimilarityThreshold(0.7)
    .indexName("spring-ai-document-index")
    .build();
}
```

::: info
对于筛选表达式中使用的任何元数据键，必须显式列出所有元数据字段名称和类型。
上面的列表注册了可筛选的元数据字段：`TEXT` 类型的 `country`、`INT64` 类型的 `year` 以及 `DATE` 类型的 `activationDate`。

如果可筛选的元数据字段扩展了新条目，则必须使用此元数据（重新）上传/更新文档。
:::

在你的主代码中，创建一些文档：

```java
List<Document> documents = List.of(
	new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("country", "BG", "year", 2020)),
	new Document("The World is Big and Salvation Lurks Around the Corner"),
	new Document("You walk forward facing the past and you turn back toward the future.", Map.of("country", "NL", "year", 2023)));
```

将文档添加到你的向量存储中：

```java
vectorStore.add(documents);
```

最后，检索与查询相似的文档：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
      .query("Spring")
      .topK(5).build());
```

如果一切顺利，你应该会检索到包含文本 "Spring AI rocks!!" 的文档。

### 元数据筛选 {#_metadata_filtering}

你也可以在 AzureVectorStore 中使用通用的可移植[元数据筛选器](../../rag/vector-store/filters.md)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
   SearchRequest.builder()
      .query("The World")
      .topK(TOP_K)
      .similarityThreshold(SIMILARITY_THRESHOLD)
      .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或者以编程方式使用表达式 DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(
    SearchRequest.builder()
      .query("The World")
      .topK(TOP_K)
      .similarityThreshold(SIMILARITY_THRESHOLD)
      .filterExpression(b.and(
         b.in("country", "UK", "NL"),
         b.gte("year", 2020)).build()).build());
```

可移植筛选表达式会自动转换为专有的 Azure Search [OData 筛选器](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter)。
例如，以下可移植筛选表达式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

将被转换为以下 Azure OData [筛选表达式](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter)：

```graphql
$filter search.in(meta_country, 'UK,NL', ',') and meta_year ge 2020
```

## 自定义字段名称 {#_custom_field_names}

默认情况下，Azure Vector Store 在 Azure AI Search 索引中使用以下字段名称：

- `content` - 用于文档文本
- `embedding` - 用于向量嵌入
- `metadata` - 用于文档元数据

然而，当使用采用不同字段名称的现有 Azure AI Search 索引时，你可以配置自定义字段名称以匹配你的索引架构。
这允许你将 Spring AI 与预先存在的索引进行集成，而无需对它们进行修改。

### 用例 {#_use_cases}

自定义字段名称在以下情况下特别有用：

- ***与现有索引集成***：你的组织已经拥有符合既定字段命名约定的 Azure AI Search 索引（例如 `chunk_text`、`vector`、`meta_data`）。
- ***遵循命名标准***：你的团队遵循与默认约定不同的特定命名约定。
- ***从其他系统迁移***：你正在从其他向量数据库或搜索系统迁移，并希望保持一致的字段名称。

### 通过属性进行配置 {#_configuration_via_properties}

你可以使用 Spring Boot 应用程序属性来配置自定义字段名称：

```properties
spring.ai.vectorstore.azure.url=${AZURE_AI_SEARCH_ENDPOINT}
spring.ai.vectorstore.azure.api-key=${AZURE_AI_SEARCH_API_KEY}
spring.ai.vectorstore.azure.index-name=my-existing-index
spring.ai.vectorstore.azure.initialize-schema=false

# 自定义字段名称以匹配现有索引架构
spring.ai.vectorstore.azure.content-field-name=chunk_text
spring.ai.vectorstore.azure.embedding-field-name=vector
spring.ai.vectorstore.azure.metadata-field-name=meta_data
```

::: warning
当使用带有自定义字段名称的现有索引时，请设置 `initialize-schema=false`，以防止 Spring AI 尝试使用默认架构创建新索引。
:::

### 通过 Builder API 进行配置 {#_configuration_via_builder_api}

或者，你可以使用 Builder API 以编程方式配置自定义字段名称：

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient, EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("my-existing-index")
		.initializeSchema(false) // 不创建架构 - 使用现有索引
		// 配置自定义字段名称以匹配现有索引
		.contentFieldName("chunk_text")
		.embeddingFieldName("vector")
		.metadataFieldName("meta_data")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("source")))
		.build();
}
```

### 完整示例：使用现有索引 {#_complete_example_working_with_existing_index}

以下是一个完整示例，展示了如何将 Spring AI 与具有自定义字段名称的现有 Azure AI Search 索引结合使用：

```java
@Configuration
public class VectorStoreConfig {

	@Bean
	public SearchIndexClient searchIndexClient() {
		return new SearchIndexClientBuilder()
			.endpoint(System.getenv("AZURE_AI_SEARCH_ENDPOINT"))
			.credential(new AzureKeyCredential(System.getenv("AZURE_AI_SEARCH_API_KEY")))
			.buildClient();
	}

	@Bean
	public VectorStore vectorStore(SearchIndexClient searchIndexClient,
			EmbeddingModel embeddingModel) {

		return AzureVectorStore.builder(searchIndexClient, embeddingModel)
			.indexName("production-documents-index")
			.initializeSchema(false) // 使用现有索引
			// 映射到现有索引字段名称
			.contentFieldName("document_text")
			.embeddingFieldName("text_vector")
			.metadataFieldName("document_metadata")
			// 根据现有架构定义可筛选的元数据字段
			.filterMetadataFields(List.of(
				MetadataField.text("department"),
				MetadataField.int64("year"),
				MetadataField.date("created_date")))
			.defaultTopK(10)
			.defaultSimilarityThreshold(0.75)
			.build();
	}
}
```

然后你可以像往常一样使用向量存储：

```java
// 使用具有自定义字段名称的现有索引进行搜索
List<Document> results = vectorStore.similaritySearch(
	SearchRequest.builder()
		.query("artificial intelligence")
		.topK(5)
		.filterExpression("department == 'Engineering' && year >= 2023")
		.build());

// 结果包含从 'document_text' 字段获取文本的文档
results.forEach(doc -> System.out.println(doc.getText()));
```

### 使用自定义字段名称创建新索引 {#_creating_new_index_with_custom_field_names}

你还可以通过设置 `initializeSchema=true`，使用自定义字段名称创建新索引：

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient,
		EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("new-custom-index")
		.initializeSchema(true) // 使用自定义字段名称创建新索引
		.contentFieldName("text_content")
		.embeddingFieldName("content_vector")
		.metadataFieldName("doc_metadata")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("author")))
		.build();
}
```

这将使用你的自定义字段名称创建一个新的 Azure AI Search 索引，允许你从一开始就建立自己的命名约定。

## 访问原生客户端 {#_accessing_the_native_client}

Azure Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 Azure Search 客户端 (`SearchClient`) 的访问：

```java
AzureVectorStore vectorStore = context.getBean(AzureVectorStore.class);
Optional<SearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    SearchClient client = nativeClient.get();
    // 将原生客户端用于特定于 Azure Search 的操作
}
```

原生客户端使你能够访问可能未通过 `VectorStore` 接口公开的特定于 Azure Search 的功能和操作。