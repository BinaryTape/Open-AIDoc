# Pinecone

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색을 수행하도록 Pinecone `VectorStore`를 설정하는 방법을 안내합니다.

[Pinecone](https://www.pinecone.io/)은 벡터를 효율적으로 저장하고 검색할 수 있게 해주는 널리 사용되는 클라우드 기반 벡터 데이터베이스입니다.

## 사전 요구 사항 {#_prerequisites}

1. Pinecone 계정: 시작하기 전에 [Pinecone 계정](https://app.pinecone.io/)에 가입하세요.
2. Pinecone 프로젝트: 가입 후 API 키를 생성하고 인덱스를 만드세요. 구성 시 이 세부 정보가 필요합니다.
3. 문서 임베딩을 계산할 `EmbeddingModel` 인스턴스. 다음과 같은 옵션을 사용할 수 있습니다:

   - 필요한 경우, `PineconeVectorStore`에 저장될 임베딩을 생성하기 위한 [EmbeddingModel](../embeddings.md#available-implementations)의 API 키.

`PineconeVectorStore`를 설정하려면 Pinecone 계정에서 다음 세부 정보를 확인해야 합니다:

- Pinecone API 키 (API Key)
- Pinecone 인덱스 이름 (Index Name)
- Pinecone 네임스페이스 (Namespace)

::: info
이 정보는 Pinecone UI 포털에서 확인할 수 있습니다.
네임스페이스는 무료 Starter 플랜을 포함한 모든 최신 Pinecone 플랜에서 지원됩니다. 서버리스 인덱스당 최대 네임스페이스 수는 플랜에 따라 다릅니다.
:::

## 자동 구성 {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 Pinecone Vector Store에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-pinecone</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pinecone'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

::: tip
빌드 파일에 Maven Central 및/또는 스냅샷 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.
:::

추가로 구성된 `EmbeddingModel` 빈(bean)이 필요합니다. 자세한 내용은 [EmbeddingModel](../embeddings.md#available-implementations) 섹션을 참조하세요.

다음은 필요한 빈의 예시입니다:

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 다른 EmbeddingModel 구현체를 사용할 수도 있습니다.
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

Pinecone에 연결하려면 인스턴스에 대한 액세스 세부 정보를 제공해야 합니다.
간단한 설정은 Spring Boot의 *application.properties*를 통해 지정할 수 있습니다.

```properties
spring.ai.vectorstore.pinecone.api-key=<your api key>
spring.ai.vectorstore.pinecone.index-name=<your index name>

# 필요한 경우 API 키 (예: OpenAI)
spring.ai.openai.api.key=<api-key>
```

기본값 및 구성 옵션에 대해 자세히 알아보려면 벡터 스토어의 [구성 속성(Configuration properties)](#_configuration_properties) 목록을 확인하세요.

이제 애플리케이션에서 Pinecone Vector Store를 자동 주입(Auto-wire)하여 사용할 수 있습니다.

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 속성 {#_configuration_properties}

Pinecone 벡터 스토어를 사용자 정의하기 위해 Spring Boot 구성에서 다음 속성을 사용할 수 있습니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.pinecone.api-key` | Pinecone API 키 | - |
| `spring.ai.vectorstore.pinecone.index-name` | Pinecone 인덱스 이름 | - |
| `spring.ai.vectorstore.pinecone.namespace` | Pinecone 네임스페이스 | - |
| `spring.ai.vectorstore.pinecone.content-field-name` | 원본 텍스트 콘텐츠를 저장하는 데 사용되는 Pinecone 메타데이터 필드 이름. | `document_content` |
| `spring.ai.vectorstore.pinecone.distance-metadata-field-name` | 계산된 거리를 저장하는 데 사용되는 Pinecone 메타데이터 필드 이름. | `distance` |
| `spring.ai.vectorstore.pinecone.server-side-timeout` | 서버 측 타임아웃 | 20 sec. |

## 메타데이터 필터링 {#_metadata_filtering}

Pinecone 스토어에서는 범용적이며 이식 가능한 [메타데이터 필터(Metadata filters)](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)를 활용할 수 있습니다.

예를 들어 텍스트 표현식 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

또는 `Filter.Expression` DSL을 사용하여 프로그래밍 방식으로 작성할 수도 있습니다:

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
이러한 필터 표현식은 그에 상응하는 Pinecone 필터로 변환됩니다.
:::

## 수동 구성 {#_manual_configuration}

`PineconeVectorStore`를 수동으로 구성하려는 경우 `PineconeVectorStore#Builder`를 사용할 수 있습니다.

프로젝트에 다음 의존성을 추가하세요:

- OpenAI: 임베딩 계산에 필요합니다.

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### 샘플 코드 {#_sample_code}

애플리케이션에서 Pinecone을 구성하려면 다음과 같은 설정을 사용할 수 있습니다:

```java
@Bean
public VectorStore pineconeVectorStore(EmbeddingModel embeddingModel) {
    return PineconeVectorStore.builder(embeddingModel)
            .apiKey(PINECONE_API_KEY)
            .indexName(PINECONE_INDEX_NAME)
            .namespace(PINECONE_NAMESPACE)
            .contentFieldName(CUSTOM_CONTENT_FIELD_NAME) // 원본 콘텐츠를 저장하기 위한 선택적 필드입니다. 기본값은 `document_content`입니다.
            .build();
}
```

메인 코드에서 몇 가지 문서를 생성합니다:

```java
List<Document> documents = List.of(
	new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
	new Document("The World is Big and Salvation Lurks Around the Corner"),
	new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));
```

문서를 Pinecone에 추가합니다:

```java
vectorStore.add(documents);
```

마지막으로 쿼리와 유사한 문서를 검색합니다:

```java
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

모든 설정이 올바르게 완료되었다면 "Spring AI rocks!!" 텍스트가 포함된 문서를 검색할 수 있습니다.

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Pinecone Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Pinecone 클라이언트(`Pinecone`)에 대한 접근을 제공합니다:

```java
PineconeVectorStore vectorStore = context.getBean(PineconeVectorStore.class);
Optional<Pinecone> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Pinecone client = nativeClient.get();
    // Pinecone 전용 작업에 네이티브 클라이언트를 사용합니다.
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Pinecone 전용 기능 및 작업에 접근할 수 있습니다.