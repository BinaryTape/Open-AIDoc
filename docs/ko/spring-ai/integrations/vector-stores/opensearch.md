# OpenSearch

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색을 수행하기 위해 `OpenSearchVectorStore`를 설정하는 방법을 안내합니다.

[OpenSearch](https://opensearch.org)는 Apache License 2.0으로 배포되는 오픈 소스 검색 및 분석 엔진으로, 원래 Elasticsearch에서 포크(fork)되었습니다.
AI가 생성한 자산의 통합과 관리를 간소화하여 AI 애플리케이션 개발을 향상시킵니다.
OpenSearch는 [벡터 데이터베이스 페이지](https://opensearch.org/platform/search/vector-database.html)에 자세히 설명되어 있듯이 고급 벡터 데이터베이스 기능을 활용하여 지연 시간이 짧은 쿼리와 유사도 검색을 용이하게 해주는 벡터, 렉시컬(lexical), 하이브리드 검색 기능을 지원합니다.

[OpenSearch k-NN](https://opensearch.org/docs/latest/search-plugins/knn/index/) 기능을 사용하면 대규모 데이터 세트에서 벡터 임베딩을 쿼리할 수 있습니다.
임베딩은 텍스트, 이미지, 오디오 또는 문서와 같은 데이터 객체의 수치적 표현입니다.
임베딩은 인덱스에 저장될 수 있으며 다양한 유사도 함수를 사용하여 쿼리할 수 있습니다.

## 사전 요구 사항 {#_prerequisites}

- 실행 중인 OpenSearch 인스턴스.
  다음 옵션을 사용할 수 있습니다:

  - [자체 관리형(Self-Managed) OpenSearch](https://opensearch.org/docs/latest/opensearch/install/index/)
  - [Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/)

- 필요한 경우, `OpenSearchVectorStore`가 저장할 임베딩을 생성하기 위한 [EmbeddingModel](../../models/embeddings.md#available-implementations)의 API 키.

## 자동 구성(Auto-configuration) {#_auto_configuration}

Spring AI는 OpenSearch 벡터 스토어를 위한 Spring Boot 자동 구성을 제공합니다.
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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

이 스타터는 AWS SDK 모듈인 `apache-client`, `auth`, `regions`를 가져오므로 Amazon OpenSearch Service 구성이 기본적으로 활성화됩니다.
자체 관리형 OpenSearch 클러스터에 연결하려면 이를 끄고 클러스터 URI를 설정하세요:

```properties
spring.ai.vectorstore.opensearch.aws.enabled=false
spring.ai.vectorstore.opensearch.uris=http://localhost:9200
```

`aws.enabled=false`를 설정하지 않으면 자동 구성이 `aws.**` 속성으로 AWS 클라이언트를 빌드하고 `uris`, `username`, `password`를 무시합니다.
`aws.**` 속성이 설정되어 있지 않으면 애플리케이션 시작에 실패합니다.

::: info
`spring-ai-starter-vector-store-aws-opensearch` 스타터는 `auth` 및 `regions` 없이 AWS SDK의 `apache-client` 모듈만 추가합니다.
따라서 이 스타터 자체로는 Amazon OpenSearch Service 구성을 활성화하지 않으며, 스토어는 `uris`를 통해 연결됩니다.
Amazon OpenSearch Service를 사용하려면 `spring-ai-starter-vector-store-opensearch`를 사용하거나 AWS 스타터와 함께 `software.amazon.awssdk:auth` 모듈(`regions`를 함께 가져옴)을 추가하세요.
:::

기본값 및 구성 옵션에 대해 자세히 알아보려면 벡터 스토어의 [구성 속성(configuration parameters)](#_configuration_properties) 목록을 확인하세요.

또한 구성된 `EmbeddingModel` 빈이 필요합니다.
자세한 내용은 [EmbeddingModel](../../models/embeddings.md#available-implementations) 섹션을 참조하세요.

이제 애플리케이션에서 `OpenSearchVectorStore`를 벡터 스토어로 자동 주입(auto-wire)할 수 있습니다:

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

### 구성 속성 {#_configuration_properties}

OpenSearch에 연결하고 `OpenSearchVectorStore`를 사용하려면 인스턴스의 접근 세부 정보를 제공해야 합니다.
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
        similarity: cosinesimil
        read-timeout: <time to wait for response>
        connection-timeout: <time to wait until connection established>
        path-prefix: <custom path prefix>
        ssl-bundle: <name of SSL bundle>
        aws:  # Amazon OpenSearch Service 전용. 자체 관리형 클러스터의 경우 enabled: false로 설정
          enabled: true
          domain-name: <optional domain name, prepended to the host>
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
| `spring.ai.vectorstore.opensearch.username` | OpenSearch 클러스터에 접근하기 위한 사용자 이름 | - |
| `spring.ai.vectorstore.opensearch.password` | 지정된 사용자 이름의 비밀번호 | - |
| `spring.ai.vectorstore.opensearch.index-name` | 벡터를 저장할 인덱스 이름 | `spring-ai-document-index` |
| `spring.ai.vectorstore.opensearch.initialize-schema` | 필요한 스키마를 초기화할지 여부 | `false` |
| `spring.ai.vectorstore.opensearch.similarity` | 사용할 유사도 함수(k-NN space type) (cosinesimil, l1, l2, linf, innerproduct) | `cosinesimil` |
| `spring.ai.vectorstore.opensearch.use-approximate-knn` | 더 빠른 검색을 위해 근사(approximate) k-NN을 사용할지 여부. true인 경우 HNSW 기반 근사 검색을 사용합니다. false인 경우 정확한 무차별 대입(brute-force) k-NN을 사용합니다. [Approximate k-NN](https://opensearch.org/docs/latest/search-plugins/knn/approximate-knn/) 및 [Exact k-NN](https://opensearch.org/docs/latest/search-plugins/knn/knn-score-script/)을 참조하세요. | `false` |
| `spring.ai.vectorstore.opensearch.dimensions` | 유효성 검사, 기본 제공 인덱스 매핑, 커스텀 매핑의 차원 플레이스홀더에 사용되는 벡터 크기입니다. 설정하지 않으면 새로 생성되는 기본 제공 근사 매핑은 1536을 사용하며, 정확한 매핑 및 커스텀 매핑 플레이스홀더는 임베딩 모델의 크기를 사용합니다. 커스텀 매핑에 하드코딩된 차원은 그대로 유지됩니다. 기존 인덱스의 경우 설정되지 않은 크기는 해당 인덱스의 매핑에서 읽어옵니다. | - |
| `spring.ai.vectorstore.opensearch.mapping-json` | 인덱스에 대한 커스텀 JSON 매핑입니다. 기본 매핑 생성을 재정의합니다. | - |
| `spring.ai.vectorstore.opensearch.read-timeout` | 상대 엔드포인트로부터의 응답 대기 시간입니다. 0은 무한대입니다. | - |
| `spring.ai.vectorstore.opensearch.connection-timeout` | 연결이 설정될 때까지 대기하는 시간입니다. 0은 무한대입니다. | - |
| `spring.ai.vectorstore.opensearch.path-prefix` | OpenSearch API 엔드포인트의 경로 접두사입니다. OpenSearch가 루트가 아닌 경로를 사용하는 리버스 프록시 뒤에 있을 때 유용합니다. | - |
| `spring.ai.vectorstore.opensearch.ssl-bundle` | SSL 연결 시 사용할 SSL Bundle의 이름 | - |
| `spring.ai.vectorstore.opensearch.aws.enabled` | AWS SDK가 클래스패스에 있을 때 Amazon OpenSearch Service 클라이언트를 사용할지 여부입니다. 자체 관리형 클러스터의 경우 `false`로 설정하세요. | `true` |
| `spring.ai.vectorstore.opensearch.aws.domain-name` | 선택적 도메인 이름입니다. 설정하면 클라이언트가 `<domain-name>.<host>`에 연결됩니다. | - |
| `spring.ai.vectorstore.opensearch.aws.host` | Amazon OpenSearch Service 엔드포인트의 호스트 이름 | - |
| `spring.ai.vectorstore.opensearch.aws.service-name` | 요청 서명에 사용되는 AWS 서비스 이름(예: 관리형 도메인의 경우 `es`, OpenSearch Serverless의 경우 `aoss`) | - |
| `spring.ai.vectorstore.opensearch.aws.access-key` | AWS 액세스 키 | - |
| `spring.ai.vectorstore.opensearch.aws.secret-key` | AWS 시크릿 키 | - |
| `spring.ai.vectorstore.opensearch.aws.region` | AWS 리전 | - |

::: info
자동 구성은 하나의 `OpenSearchClient`를 생성하며, `spring.ai.vectorstore.opensearch.aws.enabled`가 생성할 클라이언트를 결정합니다.
이 속성은 자동 구성 조건에서만 읽히므로 구성 메타데이터가 없어 IDE에서 자동 완성이 지원되지 않습니다.

- AWS SDK `auth`, `regions`, `apache-client` 모듈이 클래스패스에 있고 `aws.enabled`가 `false`가 아니면 클라이언트는 Amazon OpenSearch Service에 대한 요청을 서명하고 `aws.*` 속성을 사용합니다.
  `spring-ai-starter-vector-store-opensearch` 스타터가 이 모듈들을 클래스패스에 배치합니다.
- `aws.enabled`가 `false`이거나 이러한 모듈 중 하나라도 누락된 경우, 클라이언트는 `username`, `password`, `path-prefix`를 사용하여 `uris`에 연결합니다.

두 경우 모두 `connection-timeout`, `read-timeout`, `ssl-bundle`이 적용됩니다.
따라서 `spring-ai-starter-vector-store-opensearch` 스타터를 사용하거나 다른 서비스로 인해 AWS SDK가 클래스패스에 있는 경우, 자체 관리형 클러스터는 `aws.enabled=false`를 설정해야 합니다.
:::

::: info
`path-prefix` 속성을 사용하면 OpenSearch가 루트가 아닌 경로를 사용하는 리버스 프록시 뒤에서 실행 중일 때 커스텀 경로 접두사를 지정할 수 있습니다.
예를 들어 OpenSearch 인스턴스가 `https://example.com/` 대신 `https://example.com/opensearch/`에서 접근 가능한 경우 `path-prefix: /opensearch`로 설정합니다.
:::

다음과 같은 유사도 함수를 사용할 수 있습니다:

- `cosinesimil` - 기본값이며 대부분의 사용 사례에 적합합니다.
  벡터 간의 코사인 유사도를 측정합니다.
- `l1` - 벡터 간의 맨해튼 거리(Manhattan distance)입니다.
- `l2` - 벡터 간의 유클리드 거리(Euclidean distance)입니다.
- `linf` - 벡터 간의 체비쇼프 거리(Chebyshev distance)입니다.

## Upsert 지원 {#_upsert_support}

`OpenSearchVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 스토어가 직접 문서를 임베딩하도록 하는 대신 다른 곳에서 계산한 임베딩과 함께 문서를 작성할 수 있습니다.
동일한 ID를 다시 작성하면 기존 문서를 대체하므로, 고정된 ID로 다시 실행해도 중복이 생성되지 않습니다.
Upsert를 사용하려면 `manageDocumentIds`가 기본값인 `true`로 설정되어 있어야 합니다. 이 옵션이 꺼져 있으면 OpenSearch가 자체 ID를 생성하므로 ID로 문서를 대체할 수 없기 때문입니다.
자세한 내용은 [사용자가 제공한 임베딩 작성(Writing User-Supplied Embeddings)](../../rag/vector-store/index.md#writing-precomputed-embeddings)을 참조하세요.

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성 대신 OpenSearch 벡터 스토어를 수동으로 구성할 수 있습니다.
이를 위해 프로젝트에 `spring-ai-opensearch-store`를 추가해야 합니다:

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

OpenSearch 클라이언트 빈을 생성합니다:

```java
// org.apache.hc.core5.http.HttpHost
// org.opensearch.client.transport.httpclient5.ApacheHttpClient5TransportBuilder
@Bean
public OpenSearchClient openSearchClient() throws URISyntaxException {
    HttpHost host = HttpHost.create("http://localhost:9200");
    OpenSearchTransport transport = ApacheHttpClient5TransportBuilder.builder(host).build();
    return new OpenSearchClient(transport);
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

// 모든 EmbeddingModel 구현체를 사용할 수 있습니다.
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

### 커스텀 매핑 {#_custom_mappings}

`mappingJson` 또는 `spring.ai.vectorstore.opensearch.mapping-json`으로 설정한 커스텀 매핑은 스토어가 인덱스를 생성할 때만 사용되며, 기존 인덱스는 변경하지 않습니다.
매핑에 `"dimension": 4`와 같이 크기가 고정되어 있으면 4차원 벡터를 허용하는 필드가 생성됩니다.
`dimensions`도 함께 구성하는 경우 동일한 값으로 설정하세요. 이 설정은 유효성 검사를 제어하지만 매핑의 고정 크기를 다시 쓰지는 않습니다.
스토어가 크기를 자동으로 채우도록 하려면 `"dimension": %s`로 작성하세요. 그러면 구성된 `dimensions` 값으로 대체되거나, 구성된 값이 없는 경우 임베딩 모델의 크기로 대체됩니다.
임베딩 모델을 호출하지 않고 인덱스를 생성하려면 `dimensions`를 명시적으로 구성하세요.

## 메타데이터 필터링 {#_metadata_filtering}

OpenSearch에서도 범용적이고 이식 가능한 [메타데이터 필터](../../rag/vector-store/filters.md)를 활용할 수 있습니다.

예를 들어 텍스트 표현식 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

또는 `Filter.Expression` DSL을 사용하여 프로그래밍 방식으로 작성할 수도 있습니다:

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
이러한 (이식 가능한) 필터 표현식은 OpenSearch 전용 [Query string query](https://opensearch.org/docs/latest/query-dsl/full-text/query-string/)로 자동 변환됩니다.
:::

예를 들어 다음과 같은 이식 가능한 필터 표현식은:

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

다음과 같이 OpenSearch 전용 필터 형식으로 변환됩니다:

```text
metadata.author:(john OR jill) AND metadata.article_type:blog
```

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

OpenSearch 벡터 스토어 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 OpenSearch 클라이언트(`OpenSearchClient`)에 대한 접근을 제공합니다:

```java
OpenSearchVectorStore vectorStore = context.getBean(OpenSearchVectorStore.class);
Optional<OpenSearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OpenSearchClient client = nativeClient.get();
    // OpenSearch 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 OpenSearch 전용 기능 및 작업에 접근할 수 있습니다.