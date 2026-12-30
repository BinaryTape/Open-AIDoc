# Elasticsearch

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색(similarity search)을 수행하기 위해 Elasticsearch `VectorStore`를 설정하는 과정을 안내합니다.

[Elasticsearch](https://www.elastic.co/elasticsearch)는 Apache Lucene 라이브러리를 기반으로 하는 오픈 소스 검색 및 분석 엔진입니다.

## 사전 요구 사항 {#_prerequisites}

실행 중인 Elasticsearch 인스턴스가 필요합니다.
다음과 같은 옵션을 사용할 수 있습니다:

- [Docker](https://hub.docker.com/_/elasticsearch/)
- [자체 관리형 Elasticsearch (Self-Managed Elasticsearch)](https://www.elastic.co/guide/en/elasticsearch/reference/current/install-elasticsearch.html#elasticsearch-install-packages)
- [Elastic Cloud](https://www.elastic.co/cloud/elasticsearch-service/signup?page=docs&amp;placement=docs-body)

## 자동 구성 {#_auto_configuration}

Spring AI는 Elasticsearch Vector Store를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가하세요:

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-elasticsearch</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-elasticsearch'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

::: tip
빌드 파일에 Maven Central 및/또는 스냅샷 저장소를 추가하는 방법은 [아티팩트 저장소](../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.
:::

벡터 저장소 구현체는 필요한 스키마를 자동으로 초기화할 수 있지만, 적절한 생성자에서 `initializeSchema` 불리언 값을 지정하거나 `application.properties` 파일에서 `…initialize-schema=true`를 설정하여 직접 활성화(opt-in)해야 합니다.
또는 초기화를 비활성화(opt-out)하고 Elasticsearch 클라이언트를 사용하여 인덱스를 수동으로 생성할 수도 있습니다. 이는 인덱스에 고급 매핑이나 추가 구성이 필요한 경우 유용합니다.

::: info
스키마 초기화는 옵트인(opt-in) 방식입니다.
`initialize-schema` 프로퍼티와 `initializeSchema` 빌더 옵션의 기본값은 모두 `false`입니다.
:::

기본값 및 구성 옵션에 대해 알아보려면 벡터 저장소의 [구성 프로퍼티](#elasticsearchvector-properties) 목록을 확인하세요.
자동 구성은 이러한 프로퍼티를 기반으로 `ElasticsearchVectorStoreOptions`를 빌드하며, `ElasticsearchVectorStoreOptions` 빈을 사용하지 않습니다.
코드에서 옵션을 설정하려면 수동 구성 섹션에 설명된 대로 자체 `ElasticsearchVectorStore` 빈을 정의하세요.

또한 구성된 `EmbeddingModel` 빈이 필요합니다.
자세한 내용은 [EmbeddingModel](../../models/embeddings.md#available-implementations) 섹션을 참조하세요.

이제 애플리케이션에서 `ElasticsearchVectorStore`를 벡터 저장소로 자동 주입(auto-wire)하여 사용할 수 있습니다.

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Elasticsearch에 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 프로퍼티 {#elasticsearchvector-properties}

Elasticsearch에 연결하고 `ElasticsearchVectorStore`를 사용하려면 인스턴스의 접속 정보를 제공해야 합니다.
Spring Boot의 `application.yml`을 통해 간단한 구성을 제공할 수 있습니다.

```yaml
spring:
  elasticsearch:
    uris: <elasticsearch instance URIs>
    username: <elasticsearch username>
    password: <elasticsearch password>
  ai:
    vectorstore:
      elasticsearch:
        initialize-schema: true
        index-name: custom-index
        dimensions: 1536
        similarity: cosine
```

`spring.elasticsearch.*`로 시작하는 Spring Boot 프로퍼티는 Elasticsearch 클라이언트를 구성하는 데 사용됩니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.elasticsearch.connection-timeout` | Elasticsearch와 통신할 때 사용되는 연결 타임아웃입니다. | `1s` |
| `spring.elasticsearch.password` | Elasticsearch 인증용 비밀번호입니다. | - |
| `spring.elasticsearch.username` | Elasticsearch 인증용 사용자 이름입니다. | - |
| `spring.elasticsearch.uris` | 사용할 Elasticsearch 인스턴스의 쉼표로 구분된 목록입니다. | `http://localhost:9200` |
| `spring.elasticsearch.path-prefix` | Elasticsearch로 전송되는 모든 요청의 경로에 추가되는 접두사입니다. | - |
| `spring.elasticsearch.restclient.sniffer.delay-after-failure` | 실패 후 예약된 스니프(sniff) 실행의 지연 시간입니다. | `1m` |
| `spring.elasticsearch.restclient.sniffer.interval` | 연속적인 일반 스니프 실행 간의 간격입니다. | `5m` |
| `spring.elasticsearch.restclient.ssl.bundle` | SSL 번들 이름입니다. | - |
| `spring.elasticsearch.socket-keep-alive` | 클라이언트와 Elasticsearch 간의 소켓 연결 유지(keep alive) 활성화 여부입니다. | `false` |
| `spring.elasticsearch.socket-timeout` | Elasticsearch와 통신할 때 사용되는 소켓 타임아웃입니다. | `30s` |

`spring.ai.vectorstore.elasticsearch.*`로 시작하는 프로퍼티는 `ElasticsearchVectorStore`를 구성하는 데 사용됩니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.elasticsearch.initialize-schema` | 필요한 스키마를 초기화할지 여부입니다. | `false` |
| `spring.ai.vectorstore.elasticsearch.index-name` | 벡터를 저장할 인덱스의 이름입니다. | `spring-ai-document-index` |
| `spring.ai.vectorstore.elasticsearch.dimensions` | 벡터의 차원 수입니다. | `1536` |
| `spring.ai.vectorstore.elasticsearch.similarity` | 사용할 유사도 함수입니다. | `cosine` |
| `spring.ai.vectorstore.elasticsearch.embedding-field-name` | 검색 대상이 될 벡터 필드의 이름입니다. | `embedding` |

사용 가능한 유사도 함수는 다음과 같습니다:

- `cosine` - 기본값이며 대부분의 사용 사례에 적합합니다. 벡터 간의 코사인 유사도를 측정합니다.
- `l2_norm` - 벡터 간의 유클리드 거리입니다. 값이 작을수록 유사도가 높음을 나타냅니다.
- `dot_product` - 정규화된 벡터(예: OpenAI 임베딩)에 대해 최상의 성능을 제공합니다.

각 함수에 대한 자세한 내용은 dense vector에 관한 [Elasticsearch 공식 문서](https://www.elastic.co/guide/en/elasticsearch/reference/master/dense-vector.html#dense-vector-params)를 참조하세요.

## 메타데이터 필터링 {#_metadata_filtering}

Elasticsearch에서도 범용적이고 이식 가능한 [메타데이터 필터](../../rag/vector-store/filters.md)를 활용할 수 있습니다.

예를 들어 텍스트 표현식 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(SearchRequest.builder()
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
이러한 (이식 가능한) 필터 표현식은 Elasticsearch 전용 [Query string query](https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-query-string-query.html)로 자동 변환됩니다.
:::

예를 들어 다음과 같은 이식 가능한 필터 표현식은:

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

다음과 같은 Elasticsearch 전용 필터 형식으로 변환됩니다:

```text
metadata.author:("john" OR "jill") AND metadata.article_type:"blog"
```

## Upsert 지원 {#_upsert_support}

`ElasticsearchVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 저장소에서 직접 문서를 임베딩하도록 하는 대신 다른 곳에서 계산한 임베딩과 함께 문서를 기록할 수 있습니다.
동일한 ID를 다시 기록하면 기존 행이 대체되므로, 고정된 ID로 재실행해도 중복이 생성되지 않습니다.
자세한 내용은 [사용자 제공 임베딩 작성](../../rag/vector-store/index.md#writing-precomputed-embeddings)을 참조하세요.

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성을 사용하는 대신 Elasticsearch 벡터 저장소를 수동으로 구성할 수 있습니다.
이를 위해 프로젝트에 `spring-ai-elasticsearch-store`를 추가해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elasticsearch-store</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elasticsearch-store'
}
```

Elasticsearch `Rest5Client` 빈을 생성합니다.
사용자 정의 Rest5Client 구성에 대한 자세한 내용은 [Elasticsearch 공식 문서](https://www.elastic.co/guide/en/elasticsearch/client/java-api-client/current/java-rest-low-usage-initialization.html)를 참조하세요.

```java
// org.apache.hc.core5.http.HttpHost, org.apache.hc.core5.http.Header, org.apache.hc.core5.http.message.BasicHeader
@Bean
public Rest5Client restClient() {
    return Rest5Client.builder(new HttpHost("http", "<host>", 9200))
        .setDefaultHeaders(new Header[]{
            new BasicHeader("Authorization", "Basic <encoded username and password>")
        })
        .build();
}
```

그런 다음 빌더 패턴을 사용하여 `ElasticsearchVectorStore` 빈을 생성합니다:

```java
@Bean
public VectorStore vectorStore(Rest5Client restClient, EmbeddingModel embeddingModel) {
    ElasticsearchVectorStoreOptions options = new ElasticsearchVectorStoreOptions();
    options.setIndexName("custom-index");    // 선택 사항: 기본값은 "spring-ai-document-index"
    options.setSimilarity(SimilarityFunction.cosine); // 선택 사항: 기본값은 cosine
    options.setDimensions(1536);             // 선택 사항: 기본값은 모델 차원 수 또는 1536

    return ElasticsearchVectorStore.builder(restClient, embeddingModel)
        .options(options)                     // 선택 사항: 사용자 정의 옵션 사용
        .initializeSchema(true)               // 선택 사항: 기본값은 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 선택 사항: 기본값은 TokenCountBatchingStrategy
        .build();
}

// 모든 EmbeddingModel 구현체가 될 수 있습니다
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Elasticsearch Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Elasticsearch 클라이언트(`ElasticsearchClient`)에 접근할 수 있는 방법을 제공합니다:

```java
ElasticsearchVectorStore vectorStore = context.getBean(ElasticsearchVectorStore.class);
Optional<ElasticsearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    ElasticsearchClient client = nativeClient.get();
    // Elasticsearch 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않을 수 있는 Elasticsearch 전용 기능 및 작업에 접근할 수 있습니다.