# Azure AI Search

本節將逐步引導你設定 `AzureVectorStore`，以儲存文件嵌入向量（embeddings）並使用 Azure AI Search 服務執行相似度搜尋。

[Azure AI Search](https://azure.microsoft.com/en-us/products/ai-services/ai-search/) 是一個多功能的雲端託管資訊檢索系統，隸屬於微軟龐大的 AI 平台。
在眾多功能之中，它允許使用者透過基於向量的儲存與檢索來查詢資訊。

## 必要條件 {#_prerequisites}

1. Azure 訂閱：你需要擁有一個 [Azure 訂閱](https://azure.microsoft.com/en-us/free/) 才能使用任何 Azure 服務。
2. Azure AI Search 服務：建立一個 [AI Search 服務](https://portal.azure.com/#create/Microsoft.Search)。
   建立服務後，從 `Settings` 下的 `Keys` 區段取得管理員 apiKey，並從 `Overview` 區段下的 `Url` 欄位擷取端點。
3. （可選）Azure OpenAI 服務：建立一個 Azure [OpenAI 服務](https://portal.azure.com/#create/Microsoft.AIServicesOpenAI)。
   ***注意：*** 你可能需要填寫獨立的表單才能取得 Azure OpenAI 服務的存取權限。
   建立服務後，從 `Resource Management` 下的 `Keys and Endpoint` 區段取得端點與 apiKey。

## 配置 {#_configuration}

啟動時，若你在建構函式中將相關的 `initialize-schema` `boolean` 屬性設定為 `true`，或者若使用 Spring Boot，在 `application.properties` 檔案中設定了 `…initialize-schema=true`，則 `AzureVectorStore` 會嘗試在你的 AI Search 服務執行個體內建立一個新索引。

::: info
架構初始化為選擇加入（opt-in）。
`initialize-schema` 屬性與 `initializeSchema` 建立器（builder）選項預設皆為 `false`。
:::

或者，你也可以手動建立該索引。

若要設定 AzureVectorStore，你將需要上述必要條件中取得的設定以及你的索引名稱：

- Azure AI Search 端點
- Azure AI Search 金鑰
- （可選）Azure OpenAI API 端點
- （可選）Azure OpenAI API 金鑰

你可以將這些值作為作業系統環境變數提供。

```bash
export AZURE_AI_SEARCH_API_KEY=<My AI Search API Key>
export AZURE_AI_SEARCH_ENDPOINT=<My AI Search Index>
export OPENAI_API_KEY=<My Azure AI API Key> (Optional)
```

::: info
嵌入模型可以是任何 `EmbeddingModel` 實作。
例如，你可以使用由 OpenAI 或 Azure OpenAI 提供的 OpenAI 嵌入向量，或是本機的 `TransformersEmbeddingModel`。
:::

## 相依性 {#_dependencies}

將這些相依性新增至你的專案中：

### 1. 選擇 Embeddings 介面實作。你可以在以下選項中進行選擇： {#_1_select_an_embeddings_interface_implementation_you_can_choose_between}

**OpenAI 嵌入向量**

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

**Azure OpenAI 嵌入向量**

Azure OpenAI 是由 OpenAI 模組提供支援，因此其相依性與 OpenAI 相同。
請依照 [Azure 與 Microsoft Foundry](../models/openai/azure.md) 中所述，為你的 Azure 部署進行配置。

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

**本機 Sentence Transformers 嵌入向量**

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-transformers</artifactId>
</dependency>
```

### 2. Azure (AI Search) 向量儲存庫 {#_2_azure_ai_search_vector_store}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-azure-store</artifactId>
</dependency>
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案中。
:::

## 配置屬性 {#_configuration_properties}

你可以在 Spring Boot 配置中使用下列屬性來自訂 Azure 向量儲存庫。

| 屬性 | 預設值 |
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

## 範例程式碼 {#_sample_code}

若要在應用程式中配置 Azure `SearchIndexClient`，可以使用以下程式碼：

```java
@Bean
public SearchIndexClient searchIndexClient() {
  return new SearchIndexClientBuilder().endpoint(System.getenv("AZURE_AI_SEARCH_ENDPOINT"))
    .credential(new AzureKeyCredential(System.getenv("AZURE_AI_SEARCH_API_KEY")))
    .buildClient();
}
```

若要建立向量儲存庫，你可以使用以下程式碼，注入上述範例中建立的 `SearchIndexClient` Bean 以及由 Spring AI 程式庫提供、實作所需 Embeddings 介面的 `EmbeddingModel`。

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient, EmbeddingModel embeddingModel) {

  return AzureVectorStore.builder(searchIndexClient, embeddingModel)
    .initializeSchema(true)
    // 定義要在相似度搜尋篩選器中
    // 使用的元資料欄位。
    .filterMetadataFields(List.of(MetadataField.text("country"), MetadataField.int64("year"),
            MetadataField.date("activationDate")))
    .defaultTopK(5)
    .defaultSimilarityThreshold(0.7)
    .indexName("spring-ai-document-index")
    .build();
}
```

::: info
對於篩選運算式中使用的任何元資料索引鍵，你必須明確列出所有元資料欄位名稱與型別。
上面的清單註冊了可篩選的元資料欄位：`TEXT` 型別的 `country`、`INT64` 型別的 `year`，以及 `DATE` 型別的 `activationDate`。

若可篩選的元資料欄位擴充了新項目，你必須使用此元資料（重新）上傳/更新文件。
:::

在你的主程式碼中，建立一些文件：

```java
List<Document> documents = List.of(
	new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("country", "BG", "year", 2020)),
	new Document("The World is Big and Salvation Lurks Around the Corner"),
	new Document("You walk forward facing the past and you turn back toward the future.", Map.of("country", "NL", "year", 2023)));
```

將文件新增至你的向量儲存庫中：

```java
vectorStore.add(documents);
```

最後，檢索與查詢相似的文件：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
      .query("Spring")
      .topK(5).build());
```

若一切順利，你應該會檢索到包含文字 "Spring AI rocks!!" 的文件。

### 元資料篩選 {#_metadata_filtering}

你也可以在 AzureVectorStore 中運用通用且可移植的[元資料篩選器](../../rag/vector-store/filters.md)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
   SearchRequest.builder()
      .query("The World")
      .topK(TOP_K)
      .similarityThreshold(SIMILARITY_THRESHOLD)
      .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或是以程式設計方式使用運算式 DSL：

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

這些可移植的篩選運算式會自動轉換為專有的 Azure Search [OData 篩選器](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter)。
例如，以下可移植的篩選運算式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

會轉換為以下 Azure OData [篩選運算式](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter)：

```graphql
$filter search.in(meta_country, 'UK,NL', ',') and meta_year ge 2020
```

## 自訂欄位名稱 {#_custom_field_names}

預設情況下，Azure 向量儲存庫在 Azure AI Search 索引中使用以下欄位名稱：

- `content` - 用於文件文字
- `embedding` - 用於向量嵌入
- `metadata` - 用於文件元資料

然而，當與使用不同欄位名稱的現有 Azure AI Search 索引搭配使用時，你可以配置自訂欄位名稱以符合你的索引架構。
這允許你將 Spring AI 與既有索引進行整合，而無需對其進行修改。

### 使用案例 {#_use_cases}

自訂欄位名稱在以下情況特別有用：

- ***與現有索引整合***：你的組織已經擁有具備既定欄位命名慣例（例如 `chunk_text`、`vector`、`meta_data`）的 Azure AI Search 索引。
- ***遵循命名標準***：你的團隊遵循不同於預設值的特定命名慣例。
- ***從其他系統遷移***：你正從另一個向量資料庫或搜尋系統遷移，並希望維持一致的欄位名稱。

### 透過屬性進行配置 {#_configuration_via_properties}

你可以使用 Spring Boot 應用程式屬性來配置自訂欄位名稱：

```properties
spring.ai.vectorstore.azure.url=${AZURE_AI_SEARCH_ENDPOINT}
spring.ai.vectorstore.azure.api-key=${AZURE_AI_SEARCH_API_KEY}
spring.ai.vectorstore.azure.index-name=my-existing-index
spring.ai.vectorstore.azure.initialize-schema=false

# 自訂欄位名稱以符合現有索引架構
spring.ai.vectorstore.azure.content-field-name=chunk_text
spring.ai.vectorstore.azure.embedding-field-name=vector
spring.ai.vectorstore.azure.metadata-field-name=meta_data
```

::: warning
使用具有自訂欄位名稱的現有索引時，請將 `initialize-schema` 設定為 `false`，以防止 Spring AI 嘗試使用預設架構建立新索引。
:::

### 透過 Builder API 進行配置 {#_configuration_via_builder_api}

或者，你也可以使用 Builder API 以程式設計方式配置自訂欄位名稱：

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient, EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("my-existing-index")
		.initializeSchema(false) // 不建立架構 - 使用現有索引
		// 配置自訂欄位名稱以符合現有索引
		.contentFieldName("chunk_text")
		.embeddingFieldName("vector")
		.metadataFieldName("meta_data")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("source")))
		.build();
}
```

### 完整範例：使用現有索引 {#_complete_example_working_with_existing_index}

以下是一個完整範例，展示如何將 Spring AI 與具有自訂欄位名稱的現有 Azure AI Search 索引搭配使用：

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
			.initializeSchema(false) // 使用現有索引
			// 對應至現有索引欄位名稱
			.contentFieldName("document_text")
			.embeddingFieldName("text_vector")
			.metadataFieldName("document_metadata")
			// 從現有架構定義可篩選的元資料欄位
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

接著你可以如常使用向量儲存庫：

```java
// 使用具有自訂欄位名稱的現有索引進行搜尋
List<Document> results = vectorStore.similaritySearch(
	SearchRequest.builder()
		.query("artificial intelligence")
		.topK(5)
		.filterExpression("department == 'Engineering' && year >= 2023")
		.build());

// 結果包含帶有來自 'document_text' 欄位文字的文件
results.forEach(doc -> System.out.println(doc.getText()));
```

### 使用自訂欄位名稱建立新索引 {#_creating_new_index_with_custom_field_names}

你也可以透過設定 `initializeSchema=true`，使用自訂欄位名稱建立新索引：

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient,
		EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("new-custom-index")
		.initializeSchema(true) // 使用自訂欄位名稱建立新索引
		.contentFieldName("text_content")
		.embeddingFieldName("content_vector")
		.metadataFieldName("doc_metadata")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("author")))
		.build();
}
```

這將使用你的自訂欄位名稱建立一個新的 Azure AI Search 索引，讓你可以從一開始就建立自己的命名慣例。

## 存取原生用戶端 {#_accessing_the_native_client}

Azure 向量儲存庫實作透過 `getNativeClient()` 方法提供了對底層原生 Azure Search 用戶端（`SearchClient`）的存取：

```java
AzureVectorStore vectorStore = context.getBean(AzureVectorStore.class);
Optional<SearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    SearchClient client = nativeClient.get();
    // 使用原生用戶端執行 Azure Search 特定的操作
}
```

原生用戶端讓你可以存取可能未透過 `VectorStore` 介面公開的 Azure Search 專屬特性與操作。