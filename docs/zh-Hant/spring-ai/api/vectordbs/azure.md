# Azure AI 服務

本節將逐步引導你設定 `AzureVectorStore`，以儲存文件向量 (document embeddings)，並使用 Azure AI Search 服務執行相似度搜尋。

[Azure AI Search](https://azure.microsoft.com/en-us/products/ai-services/ai-search/) 是一個多功能的雲端託管資訊檢索系統，屬於 Microsoft 更廣泛的 AI 平台的一部分。除其他功能外，它還允許使用者使用基於向量的儲存與檢索來查詢資訊。

## 先決條件 {#_prerequisites}

1. Azure 訂閱：你需要擁有一個 [Azure 訂閱](https://azure.microsoft.com/en-us/free/) 才能使用任何 Azure 服務。
2. Azure AI Search 服務：建立一個 [AI Search 服務](https://portal.azure.com/#create/Microsoft.Search)。服務建立完成後，從 `Settings` 下的 `Keys` 區段取得管理員 apiKey，並從 `Overview` 區段下的 `Url` 欄位取得端點。
3. (選用) Azure OpenAI 服務：建立一個 Azure [OpenAI 服務](https://portal.azure.com/#create/Microsoft.AIServicesOpenAI)。***注意：*** 你可能需要填寫個別的表單以取得 Azure Open AI 服務的存取權限。服務建立完成後，從 `Resource Management` 下的 `Keys and Endpoint` 區段取得端點與 apiKey。

## 配置 {#_configuration}

啟動時，若你在建構函式中將相關的 `initialize-schema` `boolean` 屬性設定為 `true`，或者若使用 Spring Boot，在 `application.properties` 檔案中設定 `…initialize-schema=true`，則 `AzureVectorStore` 可以嘗試在你的 AI Search 服務執行個體中建立新索引。

::: info
這是一項重大變更 (breaking change)！在 Spring AI 的早期版本中，此架構初始化預設會執行。
:::

或者，你也可以手動建立索引。

若要設定 AzureVectorStore，你將需要從上述先決條件中取得的設定以及你的索引名稱：

- Azure AI Search 端點
- Azure AI Search 金鑰
- (選用) Azure OpenAI API 端點
- (選用) Azure OpenAI API 金鑰

你可以將這些值作為作業系統環境變數提供。

```bash
export AZURE_AI_SEARCH_API_KEY=<My AI Search API Key>
export AZURE_AI_SEARCH_ENDPOINT=<My AI Search Index>
export OPENAI_API_KEY=<My Azure AI API Key> (Optional)
```

::: info
你可以使用任何支援 Embeddings 介面的有效 OpenAI 實作來取代 Azure Open AI 實作。例如，你可以使用 Spring AI 的 Open AI 或 `TransformersEmbedding` 實作來處理向量，而不是使用 Azure 實作。
:::

## 相依性 {#_dependencies}

::: info
Spring AI 的自動設定、Starter 模組的構件名稱已發生重大變更。
如需詳細資訊，請參閱 [升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

將這些相依性新增至你的專案：

### 1. 選取一個 Embeddings 介面實作。你可以在以下選項中進行選擇： {#_1_select_an_embeddings_interface_implementation_you_can_choose_between}

::: code-group

```xml [OpenAI Embedding]
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```xml [Azure AI Embedding]
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-azure-openai</artifactId>
</dependency>
```

```xml [Local Sentence Transformers Embedding]
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-transformers</artifactId>
</dependency>
```

:::

### 2. Azure (AI Search) 向量儲存庫 {#_2_azure_ai_search_vector_store}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-azure-store</artifactId>
</dependency>
```

::: tip
請參閱 [相依性管理](../../getting-started.md#dependency-management) 區段，將 Spring AI BOM 新增至你的建置檔案中。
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

要在你的應用程式中配置 Azure `SearchIndexClient`，你可以使用以下程式碼：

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
    // 定義要在相似度搜尋篩選器中使用的元資料欄位。
    .filterMetadataFields(List.of(MetadataField.text("country"), MetadataField.int64("year"),
            MetadataField.date("activationDate")))
    .defaultTopK(5)
    .defaultSimilarityThreshold(0.7)
    .indexName("spring-ai-document-index")
    .build();
}
```

::: info
對於篩選運算式中使用的任何元資料鍵，你必須明確列出所有元資料欄位名稱和型別。上面的清單註冊了可篩選的元資料欄位：型別為 `TEXT` 的 `country`、型別為 `INT64` 的 `year` 以及型別為 `BOOLEAN` 的 `active`。

如果可篩選的元資料欄位擴充了新項目，你必須使用此元資料 (重新) 上傳/更新文件。
:::

在你的主要程式碼中，建立一些文件：

```java
List<Document> documents = List.of(
	new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("country", "BG", "year", 2020)),
	new Document("The World is Big and Salvation Lurks Around the Corner"),
	new Document("You walk forward facing the past and you turn back toward the future.", Map.of("country", "NL", "year", 2023)));
```

將文件新增至你的向量儲存庫：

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

如果一切順利，你應該會檢索到包含文字「Spring AI rocks!!」的文件。

### 元資料篩選 {#_metadata_filtering}

你也可以在 AzureVectorStore 中運用通用、可攜的 [元資料篩選器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
   SearchRequest.builder()
      .query("The World")
      .topK(TOP_K)
      .similarityThreshold(SIMILARITY_THRESHOLD)
      .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或者透過程式設計方式使用運算式 DSL：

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

這些可攜的篩選運算式會自動轉換為 Azure Search 專有的 [OData 篩選器](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter)。例如，以下可攜的篩選運算式：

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
- `embedding` - 用於向量嵌入 (vector embeddings)
- `metadata` - 用於文件元資料

然而，當使用具有不同欄位名稱的現有 Azure AI Search 索引時，你可以配置自訂欄位名稱以符合你的索引架構。這可讓你將 Spring AI 與預先存在的索引整合，而無需修改它們。

### 使用案例 {#_use_cases}

自訂欄位名稱在以下情況特別有用：

- ***與現有索引整合***：你的組織已經有具備既定欄位命名慣例的 Azure AI Search 索引（例如：`chunk_text`、`vector`、`meta_data`）。
- ***遵循命名標準***：你的團隊遵循不同於預設值的特定命名慣例。
- ***從其他系統遷移***：你正從另一個向量資料庫或搜尋系統遷移，並希望保持一致的欄位名稱。

### 透過屬性進行配置 {#_configuration_via_properties}

你可以使用 Spring Boot 應用程式屬性配置自訂欄位名稱：

```properties
spring.ai.vectorstore.azure.url=${AZURE_AI_SEARCH_ENDPOINT}
spring.ai.vectorstore.azure.api-key=${AZURE_AI_SEARCH_API_KEY}
spring.ai.vectorstore.azure.index-name=my-existing-index
spring.ai.vectorstore.azure.initialize-schema=false

# 符合現有索引結構描述的自訂欄位名稱
spring.ai.vectorstore.azure.content-field-name=chunk_text
spring.ai.vectorstore.azure.embedding-field-name=vector
spring.ai.vectorstore.azure.metadata-field-name=meta_data
```

::: warning
當使用具有自訂欄位名稱的現有索引時，請將 `initialize-schema=false` 設為 false，以防止 Spring AI 嘗試使用預設架構建立新索引。
:::

### 透過 Builder API 進行配置 {#_configuration_via_builder_api}

或者，你可以使用 Builder API 透過程式設計方式配置自訂欄位名稱：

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

以下是一個完整範例，展示如何搭配具有自訂欄位名稱的現有 Azure AI Search 索引來使用 Spring AI：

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
			// 從現有架構中定義可篩選的元資料欄位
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

接著你可以如常使用該向量儲存庫：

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

### 建立具有自訂欄位名稱的新索引 {#_creating_new_index_with_custom_field_names}

你也可以透過設定 `initializeSchema=true` 來建立具有自訂欄位名稱的新索引：

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient,
		EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("new-custom-index")
		.initializeSchema(true) // 建立具有自訂欄位名稱的新索引
		.contentFieldName("text_content")
		.embeddingFieldName("content_vector")
		.metadataFieldName("doc_metadata")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("author")))
		.build();
}
```

這將建立一個具有你自訂欄位名稱的新 Azure AI Search 索引，讓你可以從一開始就建立自己的命名慣例。

## 存取原生用戶端 {#_accessing_the_native_client}

Azure 向量儲存庫實作透過 `getNativeClient()` 方法提供了對底層原生 Azure Search 用戶端 (`SearchClient`) 的存取：

```java
AzureVectorStore vectorStore = context.getBean(AzureVectorStore.class);
Optional<SearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    SearchClient client = nativeClient.get();
    // 將原生用戶端用於 Azure Search 特定的操作
}
```

原生用戶端可讓你存取可能未透過 `VectorStore` 介面公開的 Azure Search 特定功能與操作。