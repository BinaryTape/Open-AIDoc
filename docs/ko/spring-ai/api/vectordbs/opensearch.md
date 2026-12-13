# OpenSearch

이 섹션에서는 문서 임베딩(document embeddings)을 저장하고 유사도 검색(similarity search)을 수행하기 위해 `OpenSearchVectorStore`를 설정하는 방법을 안내합니다.

[OpenSearch](https://opensearch.org)는 원래 Elasticsearch에서 포크된 오픈 소스 검색 및 분석 엔진으로, Apache License 2.0 하에 배포됩니다. AI 생성 자산의 통합 및 관리를 단순화하여 AI 애플리케이션 개발을 향상시킵니다. OpenSearch는 [벡터 데이터베이스 페이지](https://opensearch.org/platform/search/vector-database.html)에 자세히 설명된 대로 고급 벡터 데이터베이스 기능을 활용하여 낮은 지연 시간의 쿼리와 유사도 검색을 용이하게 하는 벡터, 어휘(lexical), 하이브리드 검색 기능을 지원합니다.

[OpenSearch k-NN](https://opensearch.org/docs/latest/search-plugins/knn/index/) 기능을 통해 사용자는 대규모 데이터 세트에서 벡터 임베딩을 쿼리할 수 있습니다. 임베딩은 텍스트, 이미지, 오디오 또는 문서와 같은 데이터 객체의 수치적 표현입니다. 임베딩은 인덱스에 저장될 수 있으며 다양한 유사도 함수를 사용하여 쿼리할 수 있습니다.

## 사전 요구 사항 {#_prerequisites}

- 실행 중인 OpenSearch 인스턴스. 다음 옵션을 사용할 수 있습니다:

  - [자가 호스팅(Self-Managed) OpenSearch](https://opensearch.org/docs/latest/opensearch/install/index/)
  - [Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/)

- 필요한 경우, `OpenSearchVectorStore`에 저장될 임베딩을 생성하기 위한 [EmbeddingModel](../embeddings.md#available-implementations) API 키.

## 자동 구성(Auto-configuration) {#_auto_configuration}

::: info
Spring AI의 자동 구성(auto-configuration) 및 스타터 모듈의 아티팩트 이름에 중대한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트(upgrade notes)](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 OpenSearch Vector Store를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-opensearch</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-opensearch'
}
```

::: tip
자가 호스팅 및 Amazon OpenSearch Service 모두 동일한 의존성을 사용합니다.
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

기본값 및 구성 옵션에 대해 알아보려면 벡터 저장소의 [구성 속성(configuration properties)](#_configuration_properties) 목록을 확인하세요.

또한 구성된 `EmbeddingModel` 빈(bean)이 필요합니다. 자세한 내용은 [EmbeddingModel](../embeddings.md#available-implementations) 섹션을 참조하세요.

이제 애플리케이션에서 `OpenSearchVectorStore`를 벡터 저장소로 자동 주입(auto-wire)할 수 있습니다:

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// OpenSearch에 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 속성 (Configuration Properties) {#_configuration_properties}

OpenSearch에 연결하고 `OpenSearchVectorStore`를 사용하려면 인스턴스에 대한 액세스 세부 정보를 제공해야 합니다.
Spring Boot의 `application.yml`을 통해 간단한 구성을 제공할 수 있습니다:

```yaml
spring:
  ai:
    vectorstore:
      opensearch:
        uris: <opensearch instance URIs>
        username: <opensearch username>
        password: <opensearch password>
        index-name: spring-ai-document-index
        initialize-schema: true
        similarity-function: cosinesimil
        read-timeout: <time to wait for response>
        connect-timeout: <time to wait until connection established>
        path-prefix: <custom path prefix>
        ssl-bundle: <name of SSL bundle>
        aws:  # Amazon OpenSearch Service 전용
          host: <aws opensearch host>
          service-name: <aws service name>
          access-key: <aws access key>
          secret-key: <aws secret key>
          region: <aws region>
```

`spring.ai.vectorstore.opensearch.*`로 시작하는 속성은 `OpenSearchVectorStore`를 구성하는 데 사용됩니다:

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.opensearch.uris` | OpenSearch 클러스터 엔드포인트의 URI | - |
| `spring.ai.vectorstore.opensearch.username` | OpenSearch 클러스터에 액세스하기 위한 사용자 이름 | - |
| `spring.ai.vectorstore.opensearch.password` | 지정된 사용자 이름의 비밀번호 | - |
| `spring.ai.vectorstore.opensearch.index-name` | 벡터를 저장할 인덱스의 이름 | `spring-ai-document-index` |
| `spring.ai.vectorstore.opensearch.initialize-schema` | 필요한 스키마를 초기화할지 여부 | `false` |
| `spring.ai.vectorstore.opensearch.similarity-function` | 사용할 유사도 함수 (cosinesimil, l1, l2, linf, innerproduct) | `cosinesimil` |
| `spring.ai.vectorstore.opensearch.use-approximate-knn` | 더 빠른 검색을 위해 근사 k-NN을 사용할지 여부. true인 경우 HNSW 기반 근사 검색을 사용합니다. false인 경우 정확한 무차별 대입(brute-force) k-NN을 사용합니다. [Approximate k-NN](https://opensearch.org/docs/latest/search-plugins/knn/approximate-knn/) 및 [Exact k-NN](https://opensearch.org/docs/latest/search-plugins/knn/knn-score-script/)을 참조하세요. | `false` |
| `spring.ai.vectorstore.opensearch.dimensions` | 유효성 검사, 내장 인덱스 매핑, 커스텀 매핑의 차원 플레이스홀더에 사용되는 벡터 크기입니다. 설정하지 않으면 새로 생성되는 내장 근사 매핑은 1536을 사용하고, 정확한(exact) 매핑 및 커스텀 매핑 플레이스홀더는 임베딩 모델의 크기를 사용합니다. 커스텀 매핑의 하드코딩된 차원은 그대로 유지됩니다. 기존 인덱스의 경우 설정되지 않은 크기는 해당 매핑에서 읽어옵니다. | - |
| `spring.ai.vectorstore.opensearch.mapping-json` | 인덱스에 대한 커스텀 JSON 매핑입니다. 기본 매핑 생성을 재정의합니다. | - |
| `spring.ai.vectorstore.opensearch.read-timeout` | 상대 엔드포인트로부터의 응답을 기다리는 시간입니다. 0은 무한대입니다. | - |
| `spring.ai.vectorstore.opensearch.connect-timeout` | 연결이 설정될 때까지 대기하는 시간입니다. 0은 무한대입니다. | - |
| `spring.ai.vectorstore.opensearch.path-prefix` | OpenSearch API 엔드포인트의 경로 접두사입니다. OpenSearch가 루트가 아닌 경로를 사용하는 리버스 프록시 뒤에 있을 때 유용합니다. | - |
| `spring.ai.vectorstore.opensearch.ssl-bundle` | SSL 연결 시 사용할 SSL 번들의 이름 | - |
| `spring.ai.vectorstore.opensearch.aws.host` | OpenSearch 인스턴스의 호스트 이름 | - |
| `spring.ai.vectorstore.opensearch.aws.service-name` | AWS 서비스 이름 | - |
| `spring.ai.vectorstore.opensearch.aws.access-key` | AWS 액세스 키 | - |
| `spring.ai.vectorstore.opensearch.aws.secret-key` | AWS 시크릿 키 | - |
| `spring.ai.vectorstore.opensearch.aws.region` | AWS 리전 | - |

::: info
`spring.ai.vectorstore.opensearch.aws.enabled` 속성을 사용하여 AWS 전용 OpenSearch 자동 구성을 활성화할지 여부를 제어할 수 있습니다.

- 이 속성을 `false`로 설정하면 클래스패스에 AWS SDK 클래스가 있더라도 비-AWS(non-AWS) OpenSearch 구성이 활성화됩니다. 이를 통해 다른 서비스를 위해 AWS SDK가 존재하는 환경에서도 자체 관리형 또는 서드파티 OpenSearch 클러스터를 사용할 수 있습니다.
- AWS SDK 클래스가 없는 경우 항상 비-AWS 구성이 사용됩니다.
- AWS SDK 클래스가 존재하고 해당 속성이 설정되지 않았거나 `true`로 설정된 경우 기본적으로 AWS 전용 구성이 사용됩니다.

이 폴백(fallback) 로직은 사용자가 OpenSearch 연동 유형을 명시적으로 제어할 수 있도록 보장하여 의도치 않게 AWS 전용 로직이 활성화되는 것을 방지합니다.
:::

::: info
`path-prefix` 속성을 사용하면 OpenSearch가 루트가 아닌 경로를 사용하는 리버스 프록시 뒤에서 실행 중일 때 커스텀 경로 접두사를 지정할 수 있습니다.
예를 들어 OpenSearch 인스턴스에 `https://example.com/` 대신 `https://example.com/opensearch/`로 액세스할 수 있는 경우 `path-prefix: /opensearch`를 설정합니다.
:::

다음과 같은 유사도 함수를 사용할 수 있습니다:

- `cosinesimil` - 기본값이며 대부분의 사용 사례에 적합합니다. 벡터 간의 코사인 유사도를 측정합니다.
- `l1` - 벡터 간의 맨해튼 거리(Manhattan distance)입니다.
- `l2` - 벡터 간의 유클리드 거리(Euclidean distance)입니다.
- `linf` - 벡터 간의 체비쇼프 거리(Chebyshev distance)입니다.

## 업서트(Upsert) 지원 {#_upsert_support}

`OpenSearchVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 저장소가 문서를 임베딩하도록 하는 대신 다른 곳에서 계산한 임베딩과 함께 문서를 작성할 수 있습니다.
동일한 ID를 다시 작성하면 기존 문서를 대체하므로, 고유한 ID로 재실행해도 중복이 발생하지 않습니다.
업서트를 사용하려면 `manageDocumentIds`가 기본값인 `true`로 설정되어 있어야 합니다. 이 옵션이 꺼져 있으면 OpenSearch가 자체 ID를 생성하므로 ID로 문서를 대체할 수 없기 때문입니다.
자세한 내용은 [사용자 제공 임베딩 작성하기(Writing User-Supplied Embeddings)](./vectordbs.md#writing-precomputed-embeddings)를 참조하세요.

## 수동 구성 (Manual Configuration) {#_manual_configuration}

Spring Boot 자동 구성을 사용하는 대신 OpenSearch 벡터 저장소를 수동으로 구성할 수 있습니다. 이를 위해서는 프로젝트에 `spring-ai-opensearch-store`를 추가해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-opensearch-store</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-opensearch-store'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

OpenSearch 클라이언트 빈을 생성합니다:

```java
@Bean
public OpenSearchClient openSearchClient() {
    RestClient restClient = RestClient.builder(
        HttpHost.create("http://localhost:9200"))
        .build();

    return new OpenSearchClient(new RestClientTransport(
        restClient, new JacksonJsonpMapper()));
}
```

그런 다음 빌더 패턴을 사용하여 `OpenSearchVectorStore` 빈을 생성합니다:

```java
@Bean
public VectorStore vectorStore(OpenSearchClient openSearchClient, EmbeddingModel embeddingModel) {
    return OpenSearchVectorStore.builder(openSearchClient, embeddingModel)
        .index("custom-index")                // 선택 사항: 기본값은 "spring-ai-document-index"
        .similarityFunction("l2")             // 선택 사항: 기본값은 "cosinesimil"
        .useApproximateKnn(true)              // 선택 사항: 기본값은 false (정확한 k-NN)
        .dimensions(1536)                     // 선택 사항: 명시적 벡터 크기, 위의 기본값 참조
        .initializeSchema(true)               // 선택 사항: 기본값은 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 선택 사항: 기본값은 TokenCountBatchingStrategy
        .build();
}

// 이는 어떤 EmbeddingModel 구현체든 가능합니다
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

### 커스텀 매핑 (Custom Mappings) {#_custom_mappings}

`mappingJson` 또는 `spring.ai.vectorstore.opensearch.mapping-json`으로 설정된 커스텀 매핑은 저장소가 인덱스를 생성할 때만 사용되며, 기존 인덱스는 변경하지 않습니다.
`"dimension": 4`와 같이 매핑에 고정된 크기를 지정하면 4차원 벡터를 허용하는 필드가 생성됩니다.
`dimensions`도 함께 구성하는 경우 동일한 값으로 설정해야 합니다. 이는 유효성 검사를 제어하지만 매핑에 하드코딩된 고정 크기를 재작성하지는 않습니다.
저장소가 크기를 채우도록 하려면 `"dimension": %s`를 작성하세요. 이는 구성된 `dimensions` 값이 되거나, 아무것도 구성되지 않은 경우 임베딩 모델의 크기가 됩니다.
임베딩 모델을 호출하지 않고 인덱스를 생성하려면 `dimensions`를 명시적으로 구성하세요.

## 메타데이터 필터링 (Metadata Filtering) {#_metadata_filtering}

OpenSearch에서도 범용적이고 이식 가능한 [메타데이터 필터(metadata filters)](./vectordbs.md#metadata-filters)를 활용할 수 있습니다.

예를 들어 텍스트 표현식 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

또는 `Filter.Expression` DSL을 사용하여 프로그래밍 방식으로 구성할 수도 있습니다:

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
이러한 (이식 가능한) 필터 표현식은 독점적인 OpenSearch [Query string query](https://opensearch.org/docs/latest/query-dsl/full-text/query-string/)로 자동 변환됩니다.
:::

예를 들어, 다음과 같은 이식 가능한 필터 표현식은:

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

다음과 같이 고유한 OpenSearch 필터 형식으로 변환됩니다:

```text
(metadata.author:john OR jill) AND metadata.article_type:blog
```

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

OpenSearch Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 OpenSearch 클라이언트(`OpenSearchClient`)에 대한 접근을 제공합니다:

```java
OpenSearchVectorStore vectorStore = context.getBean(OpenSearchVectorStore.class);
Optional<OpenSearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OpenSearchClient client = nativeClient.get();
    // OpenSearch 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 OpenSearch 전용 기능 및 작업에 접근할 수 있습니다.