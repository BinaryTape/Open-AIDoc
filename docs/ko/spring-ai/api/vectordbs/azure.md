# Azure AI Service

이 섹션에서는 문서 임베딩(embedding)을 저장하고 Azure AI Search Service를 사용하여 유사도 검색을 수행하도록 `AzureVectorStore`를 설정하는 방법을 안내합니다.

[Azure AI Search](https://azure.microsoft.com/en-us/products/ai-services/ai-search/)는 Microsoft의 대규모 AI 플랫폼에 속한 다재다능한 클라우드 호스팅 기반 정보 검색 시스템입니다. 다른 여러 기능 외에도 벡터 기반 저장 및 검색을 사용하여 정보를 쿼리할 수 있습니다.

## 사전 요구 사항 {#_prerequisites}

1. Azure 구독: 모든 Azure 서비스를 이용하려면 [Azure 구독](https://azure.microsoft.com/en-us/free/)이 필요합니다.
2. Azure AI Search Service: [AI Search 서비스](https://portal.azure.com/#create/Microsoft.Search)를 생성합니다. 서비스가 생성되면 `Settings` 하위의 `Keys` 섹션에서 관리자 apiKey를 가져오고, `Overview` 섹션 하위의 `Url` 필드에서 엔드포인트를 가져옵니다.
3. (선택 사항) Azure OpenAI Service: Azure [OpenAI 서비스](https://portal.azure.com/#create/Microsoft.AIServicesOpenAI)를 생성합니다. ***참고:*** Azure OpenAI 서비스에 액세스하려면 별도의 신청서를 작성해야 할 수도 있습니다. 서비스가 생성되면 `Resource Management` 하위의 `Keys and Endpoint` 섹션에서 엔드포인트와 apiKey를 가져옵니다.

## 설정 {#_configuration}

생성자에서 관련 `initialize-schema` `boolean` 속성을 `true`로 설정하거나 Spring Boot를 사용하는 경우 `application.properties` 파일에 `…initialize-schema=true`를 설정하여 활성화하면, 시작 시 `AzureVectorStore`가 AI Search 서비스 인스턴스 내에 새 인덱스 생성을 시도할 수 있습니다.

::: info
이는 브레이킹 체인지(breaking change)입니다! 이전 버전의 Spring AI에서는 이 스키마 초기화가 기본적으로 수행되었습니다.
:::

또는 인덱스를 수동으로 직접 생성할 수도 있습니다.

AzureVectorStore를 설정하려면 인덱스 이름과 함께 위의 사전 요구 사항에서 확인한 설정값들이 필요합니다.

- Azure AI Search 엔드포인트
- Azure AI Search 키
- (선택 사항) Azure OpenAI API 엔드포인트
- (선택 사항) Azure OpenAI API 키

이 값들을 OS 환경 변수로 제공할 수 있습니다.

```bash
export AZURE_AI_SEARCH_API_KEY=<My AI Search API Key>
export AZURE_AI_SEARCH_ENDPOINT=<My AI Search Index>
export OPENAI_API_KEY=<My Azure AI API Key> (Optional)
```

::: info
Azure OpenAI 구현체는 Embeddings 인터페이스를 지원하는 유효한 모든 OpenAI 구현체로 대체할 수 있습니다. 예를 들어, Azure 구현체 대신 Spring AI의 OpenAI 또는 `TransformersEmbedding` 구현체를 임베딩에 사용할 수 있습니다.
:::

## 의존성 {#_dependencies}

::: info
Spring AI 자동 구성(auto-configuration) 및 스타터 모듈의 아티팩트 이름에 중대한 변경이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

프로젝트에 다음 의존성을 추가합니다.

### 1. Embeddings 인터페이스 구현체 선택. 다음 중 하나를 선택할 수 있습니다: {#_1_select_an_embeddings_interface_implementation_you_can_choose_between}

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

### 2. Azure (AI Search) Vector Store {#_2_azure_ai_search_vector_store}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-azure-store</artifactId>
</dependency>
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

## 구성 속성 {#_configuration_properties}

Spring Boot 구성에서 다음 속성들을 사용하여 Azure 벡터 저장소를 커스터마이즈할 수 있습니다.

| 속성 | 기본값 |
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

## 샘플 코드 {#_sample_code}

애플리케이션에서 Azure `SearchIndexClient`를 구성하려면 다음 코드를 사용할 수 있습니다.

```java
@Bean
public SearchIndexClient searchIndexClient() {
  return new SearchIndexClientBuilder().endpoint(System.getenv("AZURE_AI_SEARCH_ENDPOINT"))
    .credential(new AzureKeyCredential(System.getenv("AZURE_AI_SEARCH_API_KEY")))
    .buildClient();
}
```

벡터 저장소를 생성하려면, 위 샘플에서 생성된 `SearchIndexClient` 빈과 함께 원하는 Embeddings 인터페이스를 구현한 Spring AI 라이브러리 제공 `EmbeddingModel`을 주입하여 다음 코드를 사용할 수 있습니다.

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient, EmbeddingModel embeddingModel) {

  return AzureVectorStore.builder(searchIndexClient, embeddingModel)
    .initializeSchema(true)
    // 유사도 검색 필터에 사용될
    // 메타데이터 필드를 정의합니다.
    .filterMetadataFields(List.of(MetadataField.text("country"), MetadataField.int64("year"),
            MetadataField.date("activationDate")))
    .defaultTopK(5)
    .defaultSimilarityThreshold(0.7)
    .indexName("spring-ai-document-index")
    .build();
}
```

::: info
필터 표현식에 사용되는 모든 메타데이터 키에 대해 메타데이터 필드 이름과 타입을 명시적으로 나열해야 합니다. 위 목록은 필터링 가능한 메타데이터 필드로 `TEXT` 타입의 `country`, `INT64` 타입의 `year`, `BOOLEAN` 타입의 `active`를 등록합니다.

필터링 가능한 메타데이터 필드에 새 항목이 추가되면, 해당 메타데이터를 포함하여 문서를 (재)업로드/업데이트해야 합니다.
:::

메인 코드에서 문서를 생성합니다.

```java
List<Document> documents = List.of(
	new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("country", "BG", "year", 2020)),
	new Document("The World is Big and Salvation Lurks Around the Corner"),
	new Document("You walk forward facing the past and you turn back toward the future.", Map.of("country", "NL", "year", 2023)));
```

벡터 저장소에 문서를 추가합니다.

```java
vectorStore.add(documents);
```

그리고 마지막으로 쿼리와 유사한 문서를 검색합니다.

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
      .query("Spring")
      .topK(5).build());
```

모든 것이 제대로 작동하면 "Spring AI rocks!!"라는 텍스트가 포함된 문서를 가져올 수 있습니다.

### 메타데이터 필터링 {#_metadata_filtering}

AzureVectorStore에서도 범용적이고 이식 가능한 [메타데이터 필터](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)를 활용할 수 있습니다.

예를 들어 다음과 같이 텍스트 표현식 언어를 사용할 수 있습니다.

```java
vectorStore.similaritySearch(
   SearchRequest.builder()
      .query("The World")
      .topK(TOP_K)
      .similarityThreshold(SIMILARITY_THRESHOLD)
      .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

또는 표현식 DSL을 사용하여 프로그래밍 방식으로 작성할 수도 있습니다.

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

이러한 이식 가능한 필터 표현식은 Azure Search 전용 [OData 필터](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter)로 자동 변환됩니다. 예를 들어 다음과 같은 이식 가능한 필터 표현식은:

```sql
country in ['UK', 'NL'] && year >= 2020
```

다음과 같은 Azure OData [필터 표현식](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter)으로 변환됩니다:

```graphql
$filter search.in(meta_country, 'UK,NL', ',') and meta_year ge 2020
```

## 커스텀 필드 이름 {#_custom_field_names}

기본적으로 Azure Vector Store는 Azure AI Search 인덱스에서 다음 필드 이름을 사용합니다.

- `content` - 문서 텍스트용
- `embedding` - 벡터 임베딩용
- `metadata` - 문서 메타데이터용

하지만 다른 필드 이름을 사용하는 기존 Azure AI Search 인덱스로 작업할 때는 인덱스 스키마에 맞게 커스텀 필드 이름을 구성할 수 있습니다. 이를 통해 기존 인덱스를 수정하지 않고도 Spring AI와 통합할 수 있습니다.

### 사용 사례 {#_use_cases}

커스텀 필드 이름은 특히 다음과 같은 경우에 유용합니다.

- ***기존 인덱스와 통합***: 조직에 이미 정해진 필드 명명 규칙(예: `chunk_text`, `vector`, `meta_data`)을 따르는 Azure AI Search 인덱스가 있는 경우.
- ***명명 표준 준수***: 팀이 기본값과 다른 고유한 명명 규칙을 따르는 경우.
- ***다른 시스템에서의 마이그레이션***: 다른 벡터 데이터베이스나 검색 시스템에서 마이그레이션 중이며 일관된 필드 이름을 유지하고자 하는 경우.

### 속성을 통한 구성 {#_configuration_via_properties}

Spring Boot 애플리케이션 속성을 사용하여 커스텀 필드 이름을 구성할 수 있습니다.

```properties
spring.ai.vectorstore.azure.url=${AZURE_AI_SEARCH_ENDPOINT}
spring.ai.vectorstore.azure.api-key=${AZURE_AI_SEARCH_API_KEY}
spring.ai.vectorstore.azure.index-name=my-existing-index
spring.ai.vectorstore.azure.initialize-schema=false

# 기존 인덱스 스키마와 일치시키기 위한 커스텀 필드 이름
spring.ai.vectorstore.azure.content-field-name=chunk_text
spring.ai.vectorstore.azure.embedding-field-name=vector
spring.ai.vectorstore.azure.metadata-field-name=meta_data
```

::: warning
커스텀 필드 이름을 가진 기존 인덱스를 사용할 때는 Spring AI가 기본 스키마를 사용하여 새 인덱스를 생성하려고 시도하지 않도록 `initialize-schema=false`로 설정하세요.
:::

### Builder API를 통한 구성 {#_configuration_via_builder_api}

또는 builder API를 사용하여 프로그래밍 방식으로 커스텀 필드 이름을 구성할 수도 있습니다.

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient, EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("my-existing-index")
		.initializeSchema(false) // 스키마를 생성하지 않고 기존 인덱스를 사용
		// 기존 인덱스와 일치하도록 커스텀 필드 이름 구성
		.contentFieldName("chunk_text")
		.embeddingFieldName("vector")
		.metadataFieldName("meta_data")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("source")))
		.build();
}
```

### 전체 예제: 기존 인덱스 활용하기 {#_complete_example_working_with_existing_index}

다음은 커스텀 필드 이름을 가진 기존 Azure AI Search 인덱스에서 Spring AI를 사용하는 방법을 보여주는 전체 예제입니다.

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
			.initializeSchema(false) // 기존 인덱스 사용
			// 기존 인덱스 필드 이름에 매핑
			.contentFieldName("document_text")
			.embeddingFieldName("text_vector")
			.metadataFieldName("document_metadata")
			// 기존 스키마에서 필터링 가능한 메타데이터 필드 정의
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

그런 다음 평소와 같이 벡터 저장소를 사용할 수 있습니다.

```java
// 커스텀 필드 이름을 가진 기존 인덱스를 사용하여 검색
List<Document> results = vectorStore.similaritySearch(
	SearchRequest.builder()
		.query("artificial intelligence")
		.topK(5)
		.filterExpression("department == 'Engineering' && year >= 2023")
		.build());

// 결과에는 'document_text' 필드의 텍스트를 포함하는 문서가 들어 있습니다
results.forEach(doc -> System.out.println(doc.getText()));
```

### 커스텀 필드 이름을 사용한 새 인덱스 생성 {#_creating_new_index_with_custom_field_names}

`initializeSchema=true`를 설정하여 커스텀 필드 이름을 가진 새 인덱스를 생성할 수도 있습니다.

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient,
		EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("new-custom-index")
		.initializeSchema(true) // 커스텀 필드 이름으로 새 인덱스 생성
		.contentFieldName("text_content")
		.embeddingFieldName("content_vector")
		.metadataFieldName("doc_metadata")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("author")))
		.build();
}
```

이렇게 하면 커스텀 필드 이름을 가진 새 Azure AI Search 인덱스가 생성되므로 처음부터 고유한 명명 규칙을 적용할 수 있습니다.

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Azure Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Azure Search 클라이언트(`SearchClient`)에 대한 액세스를 제공합니다.

```java
AzureVectorStore vectorStore = context.getBean(AzureVectorStore.class);
Optional<SearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    SearchClient client = nativeClient.get();
    // Azure Search 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Azure Search 전용 기능 및 작업에 접근할 수 있습니다.