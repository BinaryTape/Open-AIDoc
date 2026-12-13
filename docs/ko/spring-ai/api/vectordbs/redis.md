# Redis

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색(similarity search)을 수행하기 위해 `RedisVectorStore`를 설정하는 방법을 안내합니다.

[Redis](https://redis.io)는 데이터베이스, 캐시, 메시지 브로커 및 스트리밍 엔진으로 사용되는 오픈 소스(BSD 라이선스) 인메모리 데이터 구조 저장소입니다. Redis는 문자열(string), 해시(hash), 리스트(list), 세트(set), 범위 쿼리가 가능한 정렬된 세트(sorted set), 비트맵(bitmap), 하이퍼로그로그(hyperloglog), 지리공간 인덱스(geospatial index), 스트림(stream)과 같은 데이터 구조를 제공합니다.

[Redis Search and Query](https://redis.io/docs/interact/search-and-query/)는 Redis OSS의 핵심 기능을 확장하여 Redis를 벡터 데이터베이스로 사용할 수 있게 해줍니다:

- 해시 또는 JSON 문서 내에 벡터 및 관련 메타데이터 저장
- 벡터 검색(검색 및 조회)
- 벡터 유사도 검색(KNN) 수행
- 반경 임계값(radius threshold)을 사용한 범위 기반 벡터 검색 수행
- TEXT 필드에 대한 전문 검색(Full-text search) 수행
- 다양한 거리 측정 기준(COSINE, L2, IP) 및 벡터 알고리즘(HNSW, FLAT) 지원

## 사전 요구 사항 {#_prerequisites}

1. Redis Stack 인스턴스

   - [Redis Cloud](https://app.redislabs.com/#/) (권장)
   - [Docker](https://hub.docker.com/r/redis/redis-stack) 이미지 *redis/redis-stack:latest*

2. 문서 임베딩을 계산할 `EmbeddingModel` 인스턴스. 몇 가지 옵션을 사용할 수 있습니다:

   - 필요한 경우, `RedisVectorStore`에 저장될 임베딩 생성을 위한 [EmbeddingModel](../embeddings.md#available-implementations)의 API 키.

## 자동 설정 {#_auto_configuration}

::: info
Spring AI의 자동 설정 및 스타터 모듈의 아티팩트 이름에 중대한 변경이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참고하세요.
:::

Spring AI는 Redis Vector Store를 위한 Spring Boot 자동 설정을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참고하세요.
:::

::: tip
빌드 파일에 Maven Central 또는 Snapshot 저장소를 추가하는 방법은 [아티팩트 저장소(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참고하세요.
:::

벡터 저장소 구현체는 필요한 스키마를 자동으로 초기화할 수 있지만, 적절한 생성자에서 `initializeSchema` 부울(boolean) 값을 지정하거나 `application.properties` 파일에 `…initialize-schema=true`를 설정하여 직접 활성화(opt-in)해야 합니다.

::: info
이것은 하위 호환성이 깨지는 변경 사항(breaking change)입니다! 이전 버전의 Spring AI에서는 이 스키마 초기화가 기본적으로 수행되었습니다.
:::

기본값 및 구성 옵션에 대해 알아보려면 벡터 저장소의 [구성 파라미터(Configuration Parameters)](#redisvector-properties) 목록을 확인하세요.

또한 구성된 `EmbeddingModel` 빈이 필요합니다. 자세한 내용은 [EmbeddingModel](../embeddings.md#available-implementations) 섹션을 참고하세요.

이제 애플리케이션에서 `RedisVectorStore`를 벡터 저장소로 주입(`@Autowired`)하여 사용할 수 있습니다.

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

Redis에 연결하고 `RedisVectorStore`를 사용하려면 인스턴스에 대한 접근 정보를 제공해야 합니다.
Spring Boot의 `application.yml`을 통해 간단한 구성을 제공할 수 있습니다:

```yaml
spring:
  data:
    redis:
      url: <redis instance url>
  ai:
    vectorstore:
      redis:
        initialize-schema: true
        index-name: custom-index
        prefix: custom-prefix
```

Redis 연결 구성의 대안으로, Spring Boot의 *application.properties*를 통해 간단한 구성을 제공할 수도 있습니다.

```properties
spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.data.redis.username=default
spring.data.redis.password=

```

`spring.ai.vectorstore.redis.*`로 시작하는 프로퍼티는 `RedisVectorStore`를 구성하는 데 사용됩니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.initialize-schema` | 필수 스키마를 초기화할지 여부 | `false` |
| `spring.ai.vectorstore.redis.index-name` | 벡터를 저장할 인덱스의 이름 | `spring-ai-index` |
| `spring.ai.vectorstore.redis.prefix` | Redis 키에 사용할 접두사(prefix) | `embedding:` |
| `spring.ai.vectorstore.redis.dimensions` | 인덱스의 벡터 크기(차원). `initialize-schema`에 의해 생성된 인덱스의 크기를 설정하며, `upsert` 시 벡터를 검증하는 기준 크기입니다. 설정하지 않으면 기존 인덱스에서 읽어오거나 `EmbeddingModel`에서 가져옵니다. | - |
| `spring.ai.vectorstore.redis.distance-metric` | 벡터 유사도 측정을 위한 거리 지표 (COSINE, L2, IP) | `COSINE` |
| `spring.ai.vectorstore.redis.vector-algorithm` | 벡터 인덱싱 알고리즘 (HNSW, FLAT) | `HNSW` |
| `spring.ai.vectorstore.redis.hnsw-m` | HNSW: 노드당 최대 발신 연결 수 | `16` |
| `spring.ai.vectorstore.redis.hnsw-ef-construction` | HNSW: 인덱스 생성 중 고려할 최대 연결 수 | `200` |
| `spring.ai.vectorstore.redis.hnsw-ef-runtime` | HNSW: 검색 중 고려할 연결 수 | `10` |
| `spring.ai.vectorstore.redis.default-range-threshold` | 범위 검색을 위한 기본 반경 임계값 | `0.8` |
| `spring.ai.vectorstore.redis.text-scorer` | 텍스트 스코어링 알고리즘 (BM25, TFIDF, BM25STD, DISMAX, DOCSCORE) | `BM25` |

## 메타데이터 필터링 {#_metadata_filtering}

Redis에서도 범용적이고 이식 가능한 [메타데이터 필터(Metadata Filters)](./vectordbs.md#metadata-filters)를 활용할 수 있습니다.

예를 들어 텍스트 표현식 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

또는 `Filter.Expression` DSL을 사용하여 프로그래밍 방식으로 작성할 수도 있습니다:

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

## 업서트(Upsert) 지원 {#_upsert_support}

`RedisVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 저장소가 직접 문서를 임베딩하도록 하는 대신 다른 곳에서 계산한 임베딩과 문서를 함께 작성할 수 있습니다.
동일한 ID를 다시 작성하면 기존 행이 대체되므로 고유하고 고정된 ID로 다시 실행해도 중복 항목이 생성되지 않습니다.
자세한 내용은 [사용자 제공 임베딩 작성하기](./vectordbs.md#writing-precomputed-embeddings)를 참고하세요.

Redis는 사용자가 작성한 모든 메타데이터 키를 저장하지만, 검색 시에는 `metadataFields`를 통해 선언된 필드만 반환하므로 그 외의 필드는 누락된 상태로 반환됩니다.
필터링에 사용하는 필드뿐만 아니라 반환받아야 하는 키도 선언하세요:

```java
RedisVectorStore.builder(jedisClient, embeddingModel)
    .metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))
    .initializeSchema(true)
    .build();
```

저장소는 선언되지 않은 필드가 포함된 문서를 처음 작성할 때 경고 로그를 남깁니다.

::: danger
인덱스와 크기(차원)가 일치하지 않는 벡터는 성공적으로 작성되지만 인덱싱되지 않으므로, 데이터 행은 존재하지만 어떤 검색에서도 반환되지 않습니다.
유일한 흔적은 `FT.INFO`의 `hash_indexing_failures` 카운터뿐입니다.
이미 인덱스가 있는 저장소에 필드를 추가하려면 인덱스를 다시 생성해야 합니다.
:::

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 설정 대신 Redis 벡터 저장소를 직접 수동으로 구성할 수도 있습니다. 이를 위해 프로젝트에 `spring-ai-redis-store`를 추가해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-redis-store</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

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
        .contentFieldName("content")              // 선택 사항: 문서 본문용 필드
        .embeddingFieldName("embedding")          // 선택 사항: 벡터 임베딩용 필드
        .vectorAlgorithm(Algorithm.HNSW)          // 선택 사항: HNSW 또는 FLAT (기본값: HNSW)
        .distanceMetric(DistanceMetric.COSINE)    // 선택 사항: COSINE, L2, 또는 IP (기본값: COSINE)
        .hnswM(16)                                // 선택 사항: HNSW 연결 수 (기본값: 16)
        .hnswEfConstruction(200)                  // 선택 사항: HNSW 빌드 파라미터 (기본값: 200)
        .hnswEfRuntime(10)                        // 선택 사항: HNSW 검색 파라미터 (기본값: 10)
        .defaultRangeThreshold(0.8)               // 선택 사항: 범위 검색을 위한 기본 반경
        .textScorer(TextScorer.BM25)              // 선택 사항: 텍스트 스코어링 알고리즘 (기본값: BM25)
        .metadataFields(                          // 선택 사항: 필터링을 위한 메타데이터 필드 정의
            MetadataField.tag("country"),
            MetadataField.numeric("year"),
            MetadataField.text("description"))
        .initializeSchema(true)                   // 선택 사항: 기본값은 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 선택 사항: 기본값은 TokenCountBatchingStrategy
        .build();
}

// 이는 어떤 EmbeddingModel 구현체든 가능합니다
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

::: info
필터 표현식에 사용되는 모든 메타데이터 필드의 이름과 타입(`TAG`, `TEXT`, 또는 `NUMERIC`)을 명시적으로 나열해야 합니다.
위의 `metadataFields`는 필터링 가능한 메타데이터 필드로 `TAG` 타입의 `country`와 `NUMERIC` 타입의 `year`를 등록합니다.
:::

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Redis Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Redis 클라이언트(`RedisClient`)에 접근할 수 있는 경로를 제공합니다:

```java
RedisVectorStore vectorStore = context.getBean(RedisVectorStore.class);
Optional<RedisClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    RedisClient jedisClient = nativeClient.get();
    // Redis 전용 작업을 위해 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Redis 전용 기능 및 작업에 접근할 수 있습니다.

## 거리 지표 (Distance Metrics) {#_distance_metrics}

Redis Vector Store는 벡터 유사도를 위해 세 가지 거리 지표를 지원합니다:

- ***COSINE***: 코사인 유사도(Cosine similarity, 기본값) - 벡터 간 각도의 코사인을 측정
- ***L2***: 유클리드 거리(Euclidean distance) - 벡터 간의 직선 거리를 측정
- ***IP***: 내적(Inner Product) - 벡터 간의 점곱(dot product)을 측정

각 지표는 0-1 사이의 유사도 점수로 자동 정규화되며, 1에 가까울수록 가장 유사합니다.

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .distanceMetric(DistanceMetric.COSINE)  // 또는 L2, IP
    .build();
```

## HNSW 알고리즘 구성 {#_hnsw_algorithm_configuration}

Redis Vector Store는 효율적인 근사 최근접 이웃(ANN) 검색을 위해 기본적으로 HNSW(Hierarchical Navigable Small World) 알고리즘을 사용합니다. 특정 사용 사례에 맞게 HNSW 파라미터를 튜닝할 수 있습니다:

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.HNSW)
    .hnswM(32)                    // 노드당 최대 발신 연결 수 (기본값: 16)
    .hnswEfConstruction(100)      // 인덱스 생성 중 연결 수 (기본값: 200)
    .hnswEfRuntime(50)            // 검색 중 연결 수 (기본값: 10)
    .build();
```

파라미터 가이드라인:

- ***M***: 값이 높을수록 재현율(recall)이 향상되지만 메모리 사용량과 인덱싱 시간이 증가합니다. 일반적인 값: 12-48.
- ***EF_CONSTRUCTION***: 값이 높을수록 인덱스 품질이 향상되지만 빌드 시간이 늘어납니다. 일반적인 값: 100-500.
- ***EF_RUNTIME***: 값이 높을수록 검색 정확도가 향상되지만 지연 시간(latency)이 증가합니다. 일반적인 값: 10-100.

규모가 작은 데이터셋이거나 정확한 결과가 필요한 경우에는 FLAT 알고리즘을 사용하세요:

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.FLAT)
    .build();
```

## 텍스트 검색 {#_text_search}

Redis Vector Store는 Redis Query Engine의 전문 검색 기능을 사용하여 텍스트 검색 기능을 제공합니다. 이를 통해 TEXT 필드의 키워드와 구문을 기반으로 문서를 찾을 수 있습니다:

```java
// 특정 텍스트를 포함하는 문서 검색
List<Document> textResults = vectorStore.searchByText(
    "machine learning",   // 검색 쿼리
    "content",            // 검색할 필드 (반드시 TEXT 타입이어야 함)
    10,                   // 개수 제한
    "category == 'AI'"    // 선택적 필터 표현식
);
```

텍스트 검색은 다음을 지원합니다:

- 단일 단어 검색
- `inOrder`가 true일 때의 정확한 구문 일치(phrase searches)
- `inOrder`가 false일 때의 OR 의미론을 사용한 용어 기반 검색
- 일반적인 불용어를 무시하는 불용어 필터링(Stopword filtering)
- 여러 텍스트 스코어링 알고리즘

생성 시점에 텍스트 검색 동작을 구성할 수 있습니다:

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .textScorer(TextScorer.TFIDF)                    // 텍스트 스코어링 알고리즘
    .inOrder(true)                                   // 용어를 순서대로 일치
    .stopwords(Set.of("is", "a", "the", "and"))      // 불용어 무시
    .metadataFields(MetadataField.text("description")) // TEXT 필드 정의
    .build();
```

### 텍스트 스코어링 알고리즘 {#_text_scoring_algorithms}

여러 텍스트 스코어링 알고리즘을 사용할 수 있습니다:

- ***BM25***: 용어 포화(term saturation)가 적용된 최신 버전의 TF-IDF (기본값)
- ***TFIDF***: 클래식 TF-IDF(단어 빈도-역문서 빈도)
- ***BM25STD***: 표준화된 BM25
- ***DISMAX***: Disjunction max
- ***DOCSCORE***: 문서 점수(Document score)

점수는 벡터 유사도 점수와의 일관성을 위해 0-1 범위로 정규화됩니다.

## 범위 검색 (Range Search) {#_range_search}

범위 검색은 고정된 수의 최근접 이웃 대신 지정된 반경 임계값 내의 모든 문서를 반환합니다:

```java
// 명시적 반경으로 검색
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

범위 검색은 특정 개수로 제한하기보다 특정 유사도 임계값을 넘는 모든 관련 문서를 검색하고자 할 때 유용합니다.

## 시맨틱 캐싱 (Semantic Caching) {#_semantic_caching}

시맨틱 캐싱은 Redis 벡터 검색 기능을 활용하여 정확한 문자열 일치가 아닌 사용자 쿼리의 **의미적 유사도(semantic similarity)**를 기반으로 AI 채팅 응답을 캐시하고 검색하는 강력한 최적화 기법입니다.
이를 통해 사용자가 유사한 질문을 다르게 표현하더라도 지능적으로 응답을 재사용할 수 있습니다.

### 왜 시맨틱 캐싱인가? {#_why_semantic_caching}

기존 캐싱은 정확한 키 일치에 의존하므로 사용자가 의미는 같지만 다른 어휘로 질문할 경우 제대로 작동하지 않습니다:

- "What is the capital of France?" (프랑스의 수도는 어디인가요?)
- "Tell me France’s capital city" (프랑스의 수도를 알려주세요)
- "Which city is the capital of France?" (어느 도시가 프랑스의 수도인가요?)

세 쿼리는 모두 동일한 답을 가지지만, 기존 캐싱은 이를 서로 다른 요청으로 처리하여 불필요한 LLM API 호출을 유발합니다.
시맨틱 캐싱은 벡터 임베딩을 사용하여 쿼리의 **의미**를 비교함으로써 이 문제를 해결합니다.

***이점:***

- ***API 비용 절감***: 고비용의 LLM API에 대한 중복 호출 방지
- ***지연 시간 단축***: 모델 추론을 기다리는 대신 캐시된 응답을 즉시 반환
- ***확장성 향상***: API 비용이 비례하여 증가하지 않으면서 더 많은 양의 쿼리 처리 가능
- ***일관된 응답***: 의미적으로 유사한 질문에 대해 동일한 답변 반환

### 자동 설정 {#_auto_configuration_2}

Spring AI는 Redis 시맨틱 캐시를 위한 Spring Boot 자동 설정을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis-semantic-cache</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis-semantic-cache'
}
```

::: tip
자동 설정은 시맨틱 캐싱에 최적화된 기본 임베딩 모델(`redis/langcache-embed-v1`)을 제공합니다.
자체 `EmbeddingModel` 빈을 제공하여 이를 재정의(override)할 수 있습니다.
:::

### 구성 프로퍼티 {#semantic-cache-properties}

`spring.ai.vectorstore.redis.semantic-cache.*`로 시작하는 프로퍼티는 시맨틱 캐시를 구성합니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.semantic-cache.enabled` | 시맨틱 캐시 활성화 또는 비활성화 | `true` |
| `spring.ai.vectorstore.redis.semantic-cache.host` | Redis 서버 호스트 | `localhost` |
| `spring.ai.vectorstore.redis.semantic-cache.port` | Redis 서버 포트 | `6379` |
| `spring.ai.vectorstore.redis.semantic-cache.similarity-threshold` | 캐시 히트를 위한 유사도 임계값 (0.0-1.0). 값이 높을수록 더 엄격한 의미적 일치가 필요합니다. | `0.95` |
| `spring.ai.vectorstore.redis.semantic-cache.index-name` | 캐시 항목을 위한 Redis 검색 인덱스 이름 | `semantic-cache-index` |
| `spring.ai.vectorstore.redis.semantic-cache.prefix` | Redis에 저장되는 캐시 항목의 키 접두사 | `semantic-cache:` |
| `spring.ai.vectorstore.redis.semantic-cache.ttl` | 자동 구성된 `SemanticCacheAdvisor`가 캐시하는 응답의 TTL(유효 기간). 예: `1h`. 설정하지 않으면 캐시된 응답이 만료되지 않습니다. | - |

`application.yml`의 구성 예시:

```yaml
spring:
  ai:
    vectorstore:
      redis:
        semantic-cache:
          enabled: true
          host: localhost
          port: 6379
          similarity-threshold: 0.85
          index-name: my-app-cache
          prefix: "my-app:semantic-cache:"
```

### SemanticCacheAdvisor 사용하기 {#_using_the_semanticcacheadvisor}

`SemanticCacheAdvisor`는 Spring AI의 `ChatClient` 어드바이저 패턴과 완벽하게 통합됩니다.
이 어드바이저는 응답을 자동으로 캐시하고 유사한 쿼리에 대해 캐시된 결과를 반환합니다.
어드바이저에는 캐시된 응답을 공유할 수 있는 요청을 결정하는 `SemanticCacheScopeResolver`가 필요합니다. 자세한 내용은 [캐시 스코프](#semantic-cache-scope)를 참고하세요:

```java
@Autowired
private SemanticCache semanticCache;

@Autowired
private ChatModel chatModel;

public void example() {
    // 모든 사용자 간에 캐시된 응답을 공유하는 캐시 어드바이저 생성
    SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
        .cache(semanticCache)
        .scopeResolver(request -> "shared")
        .build();

    // 첫 번째 쿼리 - LLM을 호출하고 응답을 캐시함
    ChatResponse response1 = ChatClient.builder(chatModel)
        .build()
        .prompt("What is the capital of France?")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // 유사한 쿼리 - 캐시된 응답을 반환함 (LLM 호출 없음)
    ChatResponse response2 = ChatClient.builder(chatModel)
        .build()
        .prompt("Tell me the capital city of France")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // response1과 response2에는 동일한 캐시된 답변이 포함됨
}
```

어드바이저는 자동으로 다음 작업을 수행합니다:

1. LLM을 호출하기 전에 캐시에서 의미적으로 유사한 쿼리가 있는지 확인합니다.
2. 유사도 임계값을 초과하는 일치 항목이 발견되면 캐시된 응답을 반환합니다.
3. LLM 호출이 성공하면 새 응답을 캐시합니다.
4. 동기 및 스트리밍 채팅 작업을 모두 지원합니다.

::: info
자동 설정은 애플리케이션이 `SemanticCacheScopeResolver` 빈을 정의한 경우에만 `SemanticCacheAdvisor` 빈을 등록합니다.
:::

### 캐시 스코프 (Cache Scope) {#semantic-cache-scope}

시맨틱 캐시는 한 요청에 대해 생성된 응답을 의미적으로 유사한 다른 모든 요청에 반환합니다.
멀티유저 애플리케이션에서는 다른 사용자가 다른 사용자에게 했던 것과 유사한 질문을 할 경우 해당 사용자의 데이터에 접근하게 될 위험이 있습니다.

이를 방지하기 위해 `SemanticCacheAdvisor`는 `SemanticCacheScopeResolver`를 요구합니다.
리졸버는 `ChatClientRequest`에 접근할 수 있으며 테넌트 또는 사용자 식별자와 같은 요청의 스코프를 반환합니다.
캐시된 응답은 동일한 스코프로 확인(resolve)된 요청 간에만 공유됩니다.
리졸버가 `null` 또는 빈 문자열을 반환하면 해당 요청은 캐시를 우회하여 캐시에서 읽거나 쓰지 않습니다.

한 가지 접근 방식은 스코프를 어드바이저 파라미터로 전달하는 것이며, 이는 요청 컨텍스트에 포함됩니다:

```java
@Bean
public SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}

// 각 요청마다
ChatResponse response = chatClient.prompt()
    .user("What is my account balance?")
    .advisors(a -> a.param("tenantId", tenantId))
    .call()
    .chatResponse();
```

::: warning
스코프는 최종 사용자가 직접 선택할 수 있는 값이 아니라 인증된 주체(authenticated principal)와 같은 신뢰할 수 있는 소스에서 제공되어야 합니다.
스트리밍 요청의 경우 리졸버가 요청을 발행한 스레드와 다른 스레드에서 호출될 수 있으므로, SpringSecurity의 `SecurityContextHolder`와 같은 스레드 바인딩 상태보다는 요청 컨텍스트를 사용하는 것이 좋습니다.
:::

모든 사용자가 동일한 캐시 응답을 공유해야 하는 경우에만 상수를 반환하세요.

### 직접 캐시 사용 {#_direct_cache_usage}

세밀한 제어를 위해 `SemanticCache`와 직접 상호작용할 수도 있습니다:

```java
@Autowired
private SemanticCache semanticCache;

// 쿼리와 함께 응답 저장
semanticCache.set("What is the capital of France?", chatResponse);

// 자동 만료를 위해 TTL(유효 기간)과 함께 저장
semanticCache.set("What's the weather today?", weatherResponse, Duration.ofHours(1));

// 의미적으로 유사한 응답 검색
Optional<ChatResponse> cached = semanticCache.get("Tell me France's capital");

if (cached.isPresent()) {
    // 캐시된 응답 사용
    String answer = cached.get().getResult().getOutput().getText();
}

// 캐시된 모든 항목 삭제
semanticCache.clear();
```

### 수동 구성 {#_manual_configuration_2}

더 세부적인 제어가 필요한 경우 시맨틱 캐시 컴포넌트를 수동으로 구성할 수 있습니다:

```java
@Configuration
public class SemanticCacheConfig {

    @Bean
    public RedisClient jedisClient() {
        return RedisClient.builder().hostAndPort("localhost", 6379).build();
    }

    @Bean
    public SemanticCache semanticCache(RedisClient jedisClient, EmbeddingModel embeddingModel) {
        return DefaultSemanticCache.builder()
            .jedisClient(jedisClient)
            .embeddingModel(embeddingModel)
            .distanceThreshold(0.3)           // 낮을수록 = 더 엄격하게 일치
            .indexName("my-semantic-cache")
            .prefix("cache:")
            .build();
    }

    @Bean
    public SemanticCacheAdvisor semanticCacheAdvisor(SemanticCache cache) {
        return SemanticCacheAdvisor.builder()
            .cache(cache)
            .scopeResolver(request -> (String) request.context().get("tenantId"))
            .build();
    }
}
```

### 네임스페이스를 통한 캐시 격리 {#_cache_isolation_with_namespaces}

다중 테넌트(multi-tenant) 애플리케이션이거나 별도의 캐시 공간이 필요한 경우 다른 인덱스 이름을 사용하여 캐시 항목을 격리하세요:

```java
// 사용자 또는 컨텍스트별로 격리된 캐시 생성
SemanticCache user1Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-1-cache")
    .build();

SemanticCache user2Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-2-cache")
    .build();

// 각 사용자는 자신만의 격리된 캐시 공간을 가짐
SemanticCacheAdvisor user1Advisor = SemanticCacheAdvisor.builder()
    .cache(user1Cache)
    .scopeResolver(request -> "user-1")
    .build();
```

### 시스템 프롬프트 격리 {#_system_prompt_isolation}

스코프는 `SemanticCacheAdvisor`의 유일한 격리 경계입니다. 서로 다른 시스템 프롬프트를 사용하는 요청이라도 동일한 스코프 내에서는 캐시된 응답을 공유하게 됩니다.
여러 AI 페르소나나 컨텍스트에 따라 다르게 동작해야 하는 애플리케이션의 경우, 스코프에 시스템 프롬프트를 포함하여 격리함으로써 동일한 사용자 쿼리라도 시스템 프롬프트가 다르면 서로 다른 캐시 응답이 반환되도록 할 수 있습니다.

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> {
        String tenantId = (String) request.context().get("tenantId");
        // 테넌트가 없으면 스코프 없음: "null" 스코프를 공유하는 대신 캐시를 우회함
        return (tenantId != null) ? tenantId + "|" + request.prompt().getSystemMessage().getText() : null;
    })
    .build();

// 기술 지원 페르소나를 사용한 쿼리
ChatResponse technicalResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 고객 서비스 페르소나를 사용한 동일한 쿼리 - 캐시 미스 (컨텍스트가 다름)
ChatResponse serviceResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a friendly customer service agent. Keep responses brief and helpful.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 기술 지원 페르소나를 사용한 동일 쿼리 재호출 - 캐시 히트
ChatResponse technicalAgain = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();
// 캐시된 기술 지원 응답 반환
```

***작동 방식:***

어드바이저는 스코프의 결정론적 해시(deterministic hash)를 계산하고, 캐시된 응답을 저장하고 조회할 때 이를 메타데이터 필터로 사용합니다:

- 동일한 스코프 + 의미적으로 유사한 사용자 질문 → 캐시 히트(cache hit)
- 다른 스코프 → 사용자 질문과 관계없이 캐시 미스(cache miss)
- 위의 스코프 리졸버를 사용하면 시스템 프롬프트가 다를 때 서로 다른 스코프가 생성되므로 캐시 미스가 발생합니다.

### 컨텍스트 인식 캐시 API {#_context_aware_cache_api}

고급 사용 사례의 경우 컨텍스트 인식 캐시 메서드를 직접 사용할 수 있습니다:

```java
// 명시적 컨텍스트 해시와 함께 저장
String contextHash = "technical-support-context";
semanticCache.set("How do I reset my password?", response, contextHash);

// 컨텍스트 필터링을 사용하여 조회
Optional<ChatResponse> cached = semanticCache.get("How do I reset my password?", contextHash);

// 다른 컨텍스트 해시는 비어 있는 값을 반환 (일치 항목 없음)
Optional<ChatResponse> otherContext = semanticCache.get("How do I reset my password?", "billing-context");
```

### 유사도 임계값 튜닝 {#_tuning_the_similarity_threshold}

유사도 임계값은 쿼리가 캐시된 항목과 얼마나 밀접하게 일치해야 히트로 간주할지를 결정합니다.
임계값은 0.0과 1.0 사이의 값으로 표현됩니다:

- ***더 높은 임계값 (예: 0.95)***: 매우 근접한 의미적 일치를 요구합니다.
  오탐(false positive)을 줄이지만 유효한 캐시 히트를 놓칠 수 있습니다.
- ***더 낮은 임계값 (예: 0.70)***: 더 폭넓은 의미적 일치를 허용합니다.
  캐시 히트율은 높아지지만 관련성이 떨어지는 캐시 응답이 반환될 수 있습니다.

```java
// 엄격한 일치 - 매우 유사한 쿼리만 캐시 히트됨
SemanticCache strictCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.2)  // 엄격함 (거리 기반, 낮을수록 엄격함)
    .build();

// 관대한 일치 - 더 넓은 의미적 유사성을 허용함
SemanticCache lenientCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.5)  // 관대함
    .build();
```

::: tip
높은 임계값(더 엄격한 일치)으로 시작하여 의미적 변형에 대한 애플리케이션의 허용 오차를 기반으로 점진적으로 낮추는 것이 좋습니다.
:::

### TTL 및 캐시 만료 {#_ttl_and_cache_expiration}

캐시된 응답에 TTL(Time-to-Live, 유효 기간)을 설정하여 자동으로 만료되도록 구성할 수 있습니다.
이는 시간에 민감한 데이터에 필수적입니다:

```java
// 날씨 데이터를 1시간 동안 캐시
semanticCache.set("What's the weather in New York?", weatherResponse, Duration.ofHours(1));

// 일반적인 지식은 무기한 캐시 (TTL 없음)
semanticCache.set("What is photosynthesis?", scienceResponse);

// Redis는 만료된 항목을 자동으로 제거함
```

`SemanticCacheAdvisor`는 기본적으로 TTL 없이 캐시된 응답을 저장하므로 절대 만료되지 않습니다.
어드바이저에 TTL을 구성하거나 자동 구성된 어드바이저의 경우 `spring.ai.vectorstore.redis.semantic-cache.ttl` 프로퍼티를 사용하여 만료되도록 설정하세요.
이는 특정 요청에 대해 생성된 응답이 동일한 스코프의 다른 요청에 사용 가능한 유효 시간도 제한합니다:

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .ttl(Duration.ofHours(1))
    .build();
```

::: info
TTL을 사용하려면 `DefaultSemanticCache`의 백엔드로 `RedisVectorStore`가 지원되어야 합니다. 그렇지 않으면 만료되지 않는 항목이 저장되는 대신 응답을 저장할 때 `UnsupportedOperationException` 오류가 발생합니다.
:::

### 작동 방식 {#_how_it_works}

시맨틱 캐시는 다음과 같은 흐름으로 작동합니다:

1. ***쿼리 임베딩***: 쿼리가 들어오면 구성된 `EmbeddingModel`을 사용하여 벡터 임베딩으로 변환됩니다.
2. ***벡터 검색***: Redis가 유사도 임계값 내에서 캐시된 항목을 찾기 위해 범위 기반 벡터 검색(`VECTOR_RANGE`)을 수행합니다.
3. ***캐시 히트***: 의미적으로 유사한 쿼리가 발견되면 캐시된 `ChatResponse`가 즉시 반환됩니다.
4. ***캐시 미스***: 일치하는 항목이 없으면 쿼리가 LLM으로 전달되고, 향후 재사용을 위해 응답이 캐시됩니다.

이 구현체는 대규모 캐시 크기에서도 빠른 유사도 검색을 지원하기 위해 Redis의 효율적인 벡터 인덱싱(HNSW 알고리즘)을 활용합니다.