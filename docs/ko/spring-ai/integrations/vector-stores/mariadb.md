# MariaDB Vector Store

이 섹션에서는 문서 임베딩(embedding)을 저장하고 유사도 검색을 수행하기 위해 `MariaDBVectorStore`를 설정하는 과정을 안내합니다.

[MariaDB Vector](https://mariadb.org/projects/mariadb-vector/)는 MariaDB 11.7의 일부로, 머신러닝을 통해 생성된 임베딩을 저장하고 검색할 수 있도록 지원합니다.
벡터 인덱스를 사용하여 효율적인 벡터 유사도 검색 기능을 제공하며, 코사인 유사도(cosine similarity) 및 유클리드 거리(Euclidean distance) 메트릭을 모두 지원합니다.

## 사전 요구 사항 {#_prerequisites}

- 실행 중인 MariaDB(11.7 이상) 인스턴스.
  다음과 같은 옵션을 사용할 수 있습니다:

  - [Docker](https://hub.docker.com/_/mariadb) 이미지
  - [MariaDB Server](https://mariadb.org/download/)
  - [MariaDB SkySQL](https://mariadb.com/products/skysql/)

- 필요한 경우, `MariaDBVectorStore`에 저장될 임베딩 생성을 위한 [EmbeddingModel](../../models/embeddings.md#available-implementations) API 키.

## 자동 구성 {#_auto_configuration}

Spring AI는 MariaDB Vector Store를 위한 Spring Boot 자동 구성(auto-configuration)을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mariadb</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mariadb'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

벡터 저장소 구현체는 필요한 스키마를 자동으로 초기화할 수 있지만, 적절한 생성자에서 `initializeSchema` 불리언 값을 지정하거나 `application.properties` 파일에 `…initialize-schema=true`를 설정하여 직접 활성화(opt-in)해야 합니다.

::: info
스키마 초기화는 옵트인(opt-in) 방식입니다.
`initialize-schema` 프로퍼티와 `initializeSchema` 빌더 옵션의 기본값은 모두 `false`입니다.
:::

또한 구성된 `EmbeddingModel` 빈(bean)이 필요합니다.
자세한 내용은 [EmbeddingModel](../../models/embeddings.md#available-implementations) 섹션을 참조하세요.

예를 들어 [OpenAI EmbeddingModel](../models/openai/embeddings.md)을 사용하려면 다음 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
빌드 파일에 Maven Central 및/또는 Snapshot 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.
:::

이제 애플리케이션에서 `MariaDBVectorStore`를 자동 주입(auto-wire)하여 사용할 수 있습니다:

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// MariaDB에 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 프로퍼티 {#mariadbvector-properties}

MariaDB에 연결하고 `MariaDBVectorStore`를 사용하려면 인스턴스에 대한 접근 정보를 제공해야 합니다.
Spring Boot의 `application.yml`을 통해 간단한 구성을 제공할 수 있습니다:

```yaml
spring:
  datasource:
    url: jdbc:mariadb://localhost/db
    username: myUser
    password: myPassword
  ai:
    vectorstore:
      mariadb:
        initialize-schema: true
        distance-type: COSINE
        dimensions: 1536
```

::: tip
[Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose)
또는 [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers)를 통해
MariaDB Vector를 Spring Boot 개발 서비스(dev service)로 실행하는 경우, Spring Boot에서 자동으로 설정해주므로 URL, username, password를 별도로 구성할 필요가 없습니다.
:::

`spring.ai.vectorstore.mariadb.*`로 시작하는 프로퍼티는 `MariaDBVectorStore`를 구성하는 데 사용됩니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.mariadb.initialize-schema` | 필요한 스키마를 초기화할지 여부 | `false` |
| `spring.ai.vectorstore.mariadb.distance-type` | 검색 거리 타입. `COSINE`(기본값) 또는 `EUCLIDEAN`을 사용합니다. 벡터가 길이 1로 정규화된 경우, 최상의 성능을 위해 `EUCLIDEAN`을 사용할 수 있습니다. | `COSINE` |
| `spring.ai.vectorstore.mariadb.dimensions` | 임베딩 차원(dimension) 수. 명시적으로 지정하지 않으면 제공된 `EmbeddingModel`에서 차원을 가져옵니다. | `1536` |
| `spring.ai.vectorstore.mariadb.remove-existing-vector-store-table` | 시작 시 기존 벡터 저장소 테이블 삭제 여부 | `false` |
| `spring.ai.vectorstore.mariadb.schema-name` | 벡터 저장소 스키마 이름 | `null` |
| `spring.ai.vectorstore.mariadb.table-name` | 벡터 저장소 테이블 이름 | `vector_store` |
| `spring.ai.vectorstore.mariadb.schema-validation` | 스키마 및 테이블 이름이 유효하고 존재하는 객체인지 확인하는 검증 활성화 여부 | `false` |

::: tip
사용자 정의 스키마 및/또는 테이블 이름을 구성하는 경우 `spring.ai.vectorstore.mariadb.schema-validation=true`로 설정하여 스키마 검증을 활성화하는 것을 권장합니다.
이를 통해 이름의 유효성을 보장하고 SQL 인젝션 공격 위험을 줄일 수 있습니다.
:::

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성을 사용하는 대신, MariaDB 벡터 저장소를 수동으로 구성할 수도 있습니다.
이를 위해 프로젝트에 다음 의존성을 추가해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
    <groupId>org.mariadb.jdbc</groupId>
    <artifactId>mariadb-java-client</artifactId>
    <scope>runtime</scope>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mariadb-store</artifactId>
</dependency>
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 빌더 패턴을 사용하여 `MariaDBVectorStore` 빈을 생성합니다:

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return MariaDBVectorStore.builder(jdbcTemplate, embeddingModel)
        .dimensions(1536)                      // 선택 사항: 기본값은 1536
        .distanceType(MariaDBDistanceType.COSINE) // 선택 사항: 기본값은 COSINE
        .schemaName("mydb")                    // 선택 사항: 기본값은 null
        .vectorTableName("custom_vectors")     // 선택 사항: 기본값은 "vector_store"
        .contentFieldName("text")             // 선택 사항: 기본값은 "content"
        .embeddingFieldName("embedding")      // 선택 사항: 기본값은 "embedding"
        .idFieldName("doc_id")                // 선택 사항: 기본값은 "id"
        .metadataFieldName("meta")           // 선택 사항: 기본값은 "metadata"
        .initializeSchema(true)               // 선택 사항: 기본값은 false
        .schemaValidation(true)              // 선택 사항: 기본값은 false
        .removeExistingVectorStoreTable(false) // 선택 사항: 기본값은 false
        .maxDocumentBatchSize(10000)         // 선택 사항: 기본값은 10000
        .build();
}

// 다음은 임의의 EmbeddingModel 구현체가 될 수 있습니다
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 지원 {#_upsert_support}

`MariaDBVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 저장소에서 직접 문서를 임베딩하도록 하는 대신 다른 곳에서 계산한 임베딩과 문서를 함께 작성할 수 있습니다.
동일한 ID를 다시 작성하면 기존 행의 콘텐츠, 메타데이터 및 임베딩이 대체되므로 고유한 ID를 유지하여 재실행하더라도 중복이 생성되지 않습니다.
ID 컬럼은 `UUID`이므로 ID는 반드시 UUID여야 합니다.
벡터 크기는 설정된 `dimensions`에서 가져오거나 기존 임베딩 컬럼의 `VECTOR(n)` 타입에서 읽어오므로 임베딩 모델을 호출하지 않습니다.
벡터 인덱스가 있는 테이블에 대한 동시 쓰기는 서로 다른 ID인 경우에도 MariaDB 데드락(deadlock) 오류로 인해 실패할 수 있으므로, 이러한 방식으로 실패한 쓰기는 재시도해야 합니다.
자세한 내용은 [사용자 제공 임베딩 작성하기(Writing User-Supplied Embeddings)](../../rag/vector-store/index.md#writing-precomputed-embeddings)를 참조하세요.

## 메타데이터 필터링 {#_metadata_filtering}

MariaDB Vector store에서는 일반적이고 이식 가능한 [메타데이터 필터](../../rag/vector-store/filters.md)를 활용할 수 있습니다.

예를 들어, 텍스트 표현식 언어를 사용할 수 있습니다:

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
        b.in("author", "john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
이러한 필터 표현식은 해당하는 MariaDB JSON 경로 표현식으로 자동 변환됩니다.
:::

## 유사도 점수 {#_similarity_scores}

MariaDB Vector Store는 유사도 검색에서 반환된 문서의 유사도 점수를 자동으로 계산합니다.
이 점수는 각 문서가 검색 쿼리와 얼마나 일치하는지를 정규화된 측정값으로 제공합니다.

### 점수 계산 {#_score_calculation}

유사도 점수는 `score = 1.0 - distance` 공식을 사용하여 계산됩니다:

- 점수(Score): `0.0`에서 `1.0` 사이의 값으로, `1.0`은 완전한 유사성을 나타내고 `0.0`은 유사성이 없음을 나타냅니다.
- 거리(Distance): 설정된 거리 타입(`COSINE` 또는 `EUCLIDEAN`)을 사용하여 계산된 원시 거리 값입니다.

즉, 거리가 짧을수록(더 유사할수록) 점수가 높아지므로 결과를 보다 직관적으로 해석할 수 있습니다.

### 점수 접근하기 {#_accessing_scores}

`getScore()` 메서드를 통해 각 문서의 유사도 점수에 접근할 수 있습니다:

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(5)
        .build());

for (Document doc : results) {
    double score = doc.getScore();  // 0.0과 1.0 사이의 값
    System.out.println("Document: " + doc.getText());
    System.out.println("Similarity Score: " + score);
}
```

### 검색 결과 정렬 {#_search_results_ordering}

검색 결과는 유사도 점수를 기준으로 내림차순(가장 높은 점수 우선)으로 자동 정렬됩니다.
이를 통해 가장 관련성이 높은 문서가 결과 상단에 표시됩니다.

### 거리 메타데이터 {#_distance_metadata}

유사도 점수 외에도 문서 메타데이터에서 원시 거리 값을 계속 확인할 수 있습니다:

```java
for (Document doc : results) {
    double score = doc.getScore();
    float distance = (Float) doc.getMetadata().get("distance");

    System.out.println("Score: " + score + ", Distance: " + distance);
}
```

### 유사도 임계값 {#_similarity_threshold}

검색 요청에서 유사도 임계값을 사용할 때는 거리가 아닌 점수 값(`0.0` ~ `1.0`)으로 임계값을 지정합니다:

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(10)
        .similarityThreshold(0.8)  // score >= 0.8인 문서만 반환
        .build());
```

이를 통해 임계값을 일관되고 직관적으로 다룰 수 있으며, 값이 높을수록 매우 유사한 문서만 반환하는 엄격한 검색을 의미합니다.

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

MariaDB Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 JDBC 클라이언트(`JdbcTemplate`)에 대한 접근을 제공합니다:

```java
MariaDBVectorStore vectorStore = context.getBean(MariaDBVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // MariaDB 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 MariaDB 전용 기능 및 작업에 접근할 수 있습니다.