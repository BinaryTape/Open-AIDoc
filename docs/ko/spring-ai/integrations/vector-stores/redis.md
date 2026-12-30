# Redis

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색을 수행하기 위해 `RedisVectorStore`를 설정하는 방법을 안내합니다.

[Redis](https://redis.io)는 데이터베이스, 캐시, 메시지 브로커, 스트리밍 엔진으로 사용되는 오픈 소스(BSD 라이선스) 인메모리 데이터 구조 저장소입니다.
Redis는 문자열(string), 해시(hash), 리스트(list), 세트(set), 범위 쿼리가 가능한 정렬된 세트(sorted set), 비트맵(bitmap), 하이퍼로그로그(hyperloglog), 지리공간 인덱스(geospatial index), 스트림(stream) 등의 데이터 구조를 제공합니다.

[Redis Search and Query](https://redis.io/docs/interact/search-and-query/)는 Redis OSS의 핵심 기능을 확장하여 Redis를 벡터 데이터베이스로 사용할 수 있게 해줍니다:

- 해시 또는 JSON 문서 내에 벡터와 관련 메타데이터 저장
- 벡터 검색(조회)
- 벡터 유사도 검색(KNN) 수행
- 반경 임계값을 사용한 범위 기반 벡터 검색 수행
- TEXT 필드에 대한 전문 검색(Full-text search) 수행
- 다양한 거리 메트릭(COSINE, L2, IP) 및 벡터 알고리즘(HNSW, FLAT) 지원

## 사전 요구 사항 {#_prerequisites}

1. Redis Stack 인스턴스

   - [Redis Cloud](https://app.redislabs.com/#/) (권장)
   - [Docker](https://hub.docker.com/r/redis/redis-stack) 이미지 *redis/redis-stack:latest*

2. 문서 임베딩을 계산할 `EmbeddingModel` 인스턴스.
   여러 옵션을 사용할 수 있습니다:

   - 필요한 경우, `RedisVectorStore`가 저장할 임베딩을 생성하기 위한 [EmbeddingModel](../../models/embeddings.md#available-implementations)의 API 키.

## 자동 구성(Auto-configuration) {#_auto_configuration}

Spring AI는 Redis Vector Store에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
}
```

::: warning
자동 구성된 `RedisVectorStore`는 `JedisConnectionFactory`로부터 연결을 읽어옵니다.
이 스타터는 Jedis와 Lettuce를 둘 다 가져오며, Spring Boot는 둘 다 존재할 때 Lettuce 연결 팩토리를 생성합니다.
`spring.data.redis.client-type=jedis`로 설정하지 않으면 `RedisVectorStore` 빈을 생성할 수 없습니다.
:::

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

::: tip
빌드 파일에 Maven Central 및/또는 스냅샷 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.
:::

벡터 저장소 구현체는 필요한 스키마를 대신 초기화할 수 있지만, 해당 생성자에서 `initializeSchema` 불리언을 지정하거나 `application.properties` 파일에 `…initialize-schema=true`를 설정하여 직접 선택(opt-in)해야 합니다.

::: info
스키마 초기화는 옵트인 방식입니다.
`initialize-schema` 프로퍼티와 `initializeSchema` 빌더 옵션의 기본값은 모두 `false`입니다.
:::

기본값과 구성 옵션에 대해 알아보려면 벡터 저장소의 [구성 파라미터](#redisvector-properties) 목록을 확인하세요.

또한, 구성된 `EmbeddingModel` 빈이 필요합니다.
자세한 내용은 [EmbeddingModel](../../models/embeddings.md#available-implementations) 섹션을 참조하세요.

이제 애플리케이션에서 `RedisVectorStore`를 벡터 저장소로 자동 주입(auto-wire)할 수 있습니다.

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Redis에 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

자동 구성된 Redis 스키마에 커스텀 메타데이터 필드를 포함하려면 `List<RedisVectorStore.MetadataField>` 빈을 정의합니다:

```java
@Bean
List<RedisVectorStore.MetadataField> redisMetadataFields() {
    return List.of(RedisVectorStore.MetadataField.tag("conversationId"));
}
```

### 구성 프로퍼티 {#redisvector-properties}

Redis에 연결하여 `RedisVectorStore`를 사용하려면 인스턴스에 대한 접근 상세 정보를 제공해야 합니다.
Spring Boot의 `application.yml`을 통해 간단한 구성을 제공할 수 있습니다:

```yaml
spring:
  data:
    redis:
      client-type: jedis
      url: <redis instance url>
  ai:
    vectorstore:
      redis:
        initialize-schema: true
        index-name: custom-index
        prefix: custom-prefix
```

Redis 연결 구성의 경우, Spring Boot의 *application.properties*를 통해 간단한 구성을 제공할 수도 있습니다.

```properties
spring.data.redis.client-type=jedis
spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.data.redis.username=default
spring.data.redis.password=

```

`spring.ai.vectorstore.redis.*`로 시작하는 프로퍼티는 `RedisVectorStore`를 구성하는 데 사용됩니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.initialize-schema` | 필요한 스키마를 초기화할지 여부 | `false` |
| `spring.ai.vectorstore.redis.index-name` | 벡터를 저장할 인덱스의 이름 | `default-index` |
| `spring.ai.vectorstore.redis.prefix` | Redis 키의 접두사 | `default:` |
| `spring.ai.vectorstore.redis.dimensions` | 인덱스의 벡터 차원 크기. `initialize-schema`로 생성된 인덱스의 크기를 설정하며, `upsert` 시 벡터를 검증하는 기준 크기입니다. 설정하지 않으면 기존 인덱스에서 읽어오거나 `EmbeddingModel`에서 가져옵니다. | - |
| `spring.ai.vectorstore.redis.hnsw.m` | HNSW: 노드당 최대 발신 연결 수 | `16` |
| `spring.ai.vectorstore.redis.hnsw.ef-construction` | HNSW: 인덱스 구축 중 최대 연결 수 | `200` |
| `spring.ai.vectorstore.redis.hnsw.ef-runtime` | HNSW: 검색 중 고려할 연결 수 | `10` |

거리 메트릭, 벡터 알고리즘, 텍스트 스코어러 및 기본 범위 임계값에는 프로퍼티가 없습니다.
이를 변경하려면 수동 구성 섹션에 설명된 대로 자체 `RedisVectorStore` 빈을 정의하고 `RedisVectorStore.builder()`에서 설정하세요.

## 메타데이터 필터링 {#_metadata_filtering}

Redis에서도 일반적이고 이식 가능한 [메타데이터 필터](../../rag/vector-store/filters.md)를 활용할 수 있습니다.

예를 들어 텍스트 표현 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

또는 `Filter.Expression` DSL을 사용하여 프로그래밍 방식으로 사용할 수도 있습니다:

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression(b.and(
                b.in("country", "UK", "NL"),
                b.gte("year", 2020)).build()).build());
```

::: info
이러한 (이식 가능한) 필터 표현식은 [Redis 검색 쿼리](https://redis.io/docs/interact/search-and-query/query/)로 자동 변환됩니다.
:::

예를 들어 다음의 이식 가능한 필터 표현식은:

```sql
country in ['UK', 'NL'] && year >= 2020
```

Redis 전용 필터 형식으로 변환됩니다:

```text
@country:{UK | NL} @year:[2020 inf]
```

## Upsert 지원 {#_upsert_support}

`RedisVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 저장소가 문서를 임베딩하도록 하는 대신 다른 곳에서 계산한 임베딩과 함께 문서를 작성할 수 있습니다.
동일한 ID를 다시 작성하면 기존 행이 대체되므로, 고정된 ID로 다시 실행해도 중복이 생성되지 않습니다.
자세한 내용은 [사용자 제공 임베딩 작성](../../rag/vector-store/index.md#writing-precomputed-embeddings)을 참조하세요.

Redis는 작성한 모든 메타데이터 키를 저장하지만, 검색 시에는 `metadataFields`를 통해 선언된 필드만 반환되므로 그 외의 필드는 누락된 상태로 반환됩니다.
필터링에 사용하는 키뿐만 아니라 반환받아야 하는 키도 선언하세요:

```java
RedisVectorStore.builder(jedisClient, embeddingModel)
    .metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))
    .initializeSchema(true)
    .build();
```

저장소는 선언되지 않은 필드를 포함하는 문서를 처음 작성할 때 경고를 로깅합니다.

::: danger
인덱스와 너비(차원 수)가 일치하지 않는 벡터는 성공적으로 작성되지만 결코 인덱싱되지 않으므로, 행은 존재하지만 어떤 검색에서도 반환되지 않습니다.
유일한 흔적은 `FT.INFO`의 `hash_indexing_failures` 카운터뿐입니다.
이미 인덱스가 존재하는 저장소에 필드를 추가하려면 인덱스를 다시 생성해야 합니다.
:::

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성을 사용하는 대신 Redis 벡터 저장소를 수동으로 구성할 수 있습니다.
이를 위해 프로젝트에 `spring-ai-redis-store`를 추가해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-redis-store</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-redis-store'
}
```

`RedisClient` 빈을 생성합니다:

```java
@Bean
public RedisClient jedisClient() {
    return RedisClient.builder().hostAndPort("<host>", 6379).build();
}
```

그런 다음 빌더 패턴을 사용하여 `RedisVectorStore` 빈을 생성합니다:

```java
@Bean
public VectorStore vectorStore(RedisClient jedisClient, EmbeddingModel embeddingModel) {
    return RedisVectorStore.builder(jedisClient, embeddingModel)
        .indexName("custom-index")                // 선택 사항: 기본값은 "spring-ai-index"
        .prefix("custom-prefix")                  // 선택 사항: 기본값은 "embedding:"
        .contentFieldName("content")              // 선택 사항: 문서 내용 필드
        .embeddingFieldName("embedding")          // 선택 사항: 벡터 임베딩 필드
        .vectorAlgorithm(Algorithm.HNSW)          // 선택 사항: HNSW 또는 FLAT (기본값은 HNSW)
        .distanceMetric(DistanceMetric.COSINE)    // 선택 사항: COSINE, L2 또는 IP (기본값은 COSINE)
        .hnswM(16)                                // 선택 사항: HNSW 연결 수 (기본값은 16)
        .hnswEfConstruction(200)                  // 선택 사항: HNSW 구축 파라미터 (기본값은 200)
        .hnswEfRuntime(10)                        // 선택 사항: HNSW 검색 파라미터 (기본값은 10)
        .defaultRangeThreshold(0.8)               // 선택 사항: 범위 검색을 위한 기본 반경
        .textScorer(TextScorer.BM25)              // 선택 사항: 텍스트 스코어링 알고리즘 (기본값은 BM25)
        .metadataFields(                          // 선택 사항: 필터링을 위한 메타데이터 필드 정의
            MetadataField.tag("country"),
            MetadataField.numeric("year"),
            MetadataField.text("description"))
        .initializeSchema(true)                   // 선택 사항: 기본값은 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 선택 사항: 기본값은 TokenCountBatchingStrategy
        .build();
}

// 이 빈은 어떤 EmbeddingModel 구현체든 될 수 있습니다
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

::: info
필터 표현식에 사용되는 모든 메타데이터 필드의 이름과 유형(`TAG`, `TEXT` 또는 `NUMERIC`)을 명시적으로 나열해야 합니다.
위의 `metadataFields`는 필터링 가능한 메타데이터 필드로 `TAG` 유형의 `country`, `NUMERIC` 유형의 `year`를 등록합니다.
:::

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Redis Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Redis 클라이언트(`RedisClient`)에 대한 접근을 제공합니다:

```java
RedisVectorStore vectorStore = context.getBean(RedisVectorStore.class);
Optional<RedisClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    RedisClient jedisClient = nativeClient.get();
    // Redis 전용 작업을 위해 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않을 수 있는 Redis 전용 기능과 작업에 접근할 수 있습니다.

## 거리 메트릭 {#_distance_metrics}

Redis Vector Store는 벡터 유사도를 위해 세 가지 거리 메트릭을 지원합니다:

- ***COSINE***: 코사인 유사도(Cosine similarity, 기본값) - 벡터 간 각도의 코사인을 측정합니다.
- ***L2***: 유클리드 거리(Euclidean distance) - 벡터 간의 직선 거리를 측정합니다.
- ***IP***: 내적(Inner Product) - 벡터 간의 점곱을 측정합니다.

각 메트릭은 0부터 1까지의 유사도 점수로 자동 정규화되며, 1에 가까울수록 가장 유사합니다.

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .distanceMetric(DistanceMetric.COSINE)  // 또는 L2, IP
    .build();
```

## HNSW 알고리즘 구성 {#_hnsw_algorithm_configuration}

Redis Vector Store는 효율적인 근사 최근접 이웃(ANN) 검색을 위해 기본적으로 HNSW(Hierarchical Navigable Small World) 알고리즘을 사용합니다.
특정 사용 사례에 맞게 HNSW 파라미터를 튜닝할 수 있습니다:

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.HNSW)
    .hnswM(32)                    // 노드당 최대 발신 연결 수 (기본값: 16)
    .hnswEfConstruction(100)      // 인덱스 구축 중 연결 수 (기본값: 200)
    .hnswEfRuntime(50)            // 검색 중 연결 수 (기본값: 10)
    .build();
```

파라미터 가이드라인:

- ***M***: 값이 클수록 재현율(recall)이 향상되지만 메모리 사용량과 인덱싱 시간이 증가합니다.
  일반적인 값: 12-48.
- ***EF_CONSTRUCTION***: 값이 클수록 인덱스 품질이 향상되지만 구축 시간이 늘어납니다.
  일반적인 값: 100-500.
- ***EF_RUNTIME***: 값이 클수록 검색 정확도가 향상되지만 지연 시간(latency)이 늘어납니다.
  일반적인 값: 10-100.

데이터 세트가 작거나 정확한 결과가 필요한 경우에는 대신 FLAT 알고리즘을 사용하세요:

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.FLAT)
    .build();
```

## 텍스트 검색 {#_text_search}

Redis Vector Store는 Redis Query Engine의 전문 검색 기능을 사용하여 텍스트 검색 기능을 제공합니다.
이를 통해 TEXT 필드의 키워드 및 구문을 기반으로 문서를 찾을 수 있습니다:

```java
// 특정 텍스트를 포함하는 문서 검색
List<Document> textResults = vectorStore.searchByText(
    "machine learning",   // 검색 쿼리
    "content",            // 검색할 필드 (TEXT 유형이어야 함)
    10,                   // 개수 제한
    "category == 'AI'"    // 선택적 필터 표현식
);
```

텍스트 검색에서 지원하는 기능:

- 단일 단어 검색
- `inOrder`가 true일 때 정확한 일치를 사용한 구문 검색
- `inOrder`가 false일 때 OR 의미를 갖는 텀(term) 기반 검색
- 불용어(Stopword) 필터링을 통한 일반적인 단어 무시
- 다양한 텍스트 스코어링 알고리즘

생성 시점에 텍스트 검색 동작을 구성할 수 있습니다:

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .textScorer(TextScorer.TFIDF)                    // 텍스트 스코어링 알고리즘
    .inOrder(true)                                   // 텀을 순서대로 일치
    .stopwords(Set.of("is", "a", "the", "and"))      // 일반적인 단어 무시
    .metadataFields(MetadataField.text("description")) // TEXT 필드 정의
    .build();
```

### 텍스트 스코어링 알고리즘 {#_text_scoring_algorithms}

여러 텍스트 스코어링 알고리즘을 사용할 수 있습니다:

- ***BM25***: 텀 포화(term saturation)가 적용된 최신 버전의 TF-IDF (기본값)
- ***TFIDF***: 전통적인 단어 빈도-역문서 빈도(term frequency-inverse document frequency)
- ***BM25STD***: 표준화된 BM25
- ***DISMAX***: Disjunction max
- ***DOCSCORE***: 문서 점수(Document score)

점수는 벡터 유사도 점수와의 일관성을 위해 0-1 범위로 정규화됩니다.

## 범위 검색 {#_range_search}

범위 검색은 고정된 개수의 최근접 이웃 대신 지정된 반경 임계값 내의 모든 문서를 반환합니다:

```java
// 명시적 반경을 사용한 검색
List<Document> rangeResults = vectorStore.searchByRange(
    "AI and machine learning",  // 쿼리
    0.8,                        // 반경 (유사도 임계값)
    "category == 'AI'"          // 선택적 필터 표현식
);
```

생성 시점에 기본 범위 임계값을 설정할 수도 있습니다:

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .defaultRangeThreshold(0.8)  // 기본 임계값 설정
    .build();

// 기본 임계값 사용
List<Document> results = vectorStore.searchByRange("query");
```

범위 검색은 특정 개수로 제한하는 대신 유사도 임계값을 초과하는 관련된 모든 문서를 조회하고자 할 때 유용합니다.