# PGvector

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색을 수행하기 위해 PGvector `VectorStore`를 설정하는 방법을 안내합니다.

[PGvector](https://github.com/pgvector/pgvector)는 머신러닝으로 생성된 임베딩을 저장하고 검색할 수 있도록 지원하는 PostgreSQL용 오픈소스 확장(extension)입니다. 사용자가 정확한 최근접 이웃(exact nearest neighbor)과 근사 최근접 이웃(approximate nearest neighbor)을 모두 찾을 수 있는 다양한 기능을 제공합니다. 인덱싱 및 쿼리를 포함한 다른 PostgreSQL 기능과 원활하게 연동되도록 설계되었습니다.

## 사전 요구사항 {#_prerequisites}

먼저 `vector`, `hstore`, `uuid-ossp` 확장이 활성화된 PostgreSQL 인스턴스에 접근할 수 있어야 합니다.

::: tip
[Docker Compose](../docker-compose.md) 또는 [Testcontainers](../testcontainers.md)를 통해 PGvector 데이터베이스를 Spring Boot 개발 서비스(dev service)로 실행할 수 있습니다. 또는 [로컬 Postgres/PGVector 설정](#_run_postgres_pgvector_db_locally) 부록을 참조하여 Docker 컨테이너로 로컬에 DB를 설정할 수도 있습니다.
:::

스키마 초기화 기능이 명시적으로 활성화된 상태로 시작할 때, `PgVectorStore`는 필요한 데이터베이스 확장을 설치하고 존재하지 않는 경우 인덱스가 포함된 필수 `vector_store` 테이블을 생성을 시도합니다.

원하는 경우 다음과 같이 수동으로 직접 수행할 수도 있습니다:

```text
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS hstore;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS vector_store (
	id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
	content text,
	metadata json,
	embedding vector(1536) // 1536 is the default embedding dimension
);

CREATE INDEX ON vector_store USING HNSW (embedding vector_cosine_ops);
```

::: tip
다른 임베딩 차원을 사용하는 경우 `1536`을 실제 임베딩 차원으로 변경하세요. PGvector는 HNSW 인덱스에 대해 최대 2000차원까지 지원합니다.
:::

다음으로, 필요한 경우 `PgVectorStore`에 저장할 임베딩을 생성하기 위한 [EmbeddingModel](../embeddings.md#available-implementations)의 API 키가 필요합니다.

## 자동 구성 {#_auto_configuration}

::: info
Spring AI의 자동 구성(auto-configuration) 및 스타터 모듈의 아티팩트 이름에 중대한 변경이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

그런 다음 프로젝트에 PgVectorStore boot starter 의존성을 추가합니다:

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-pgvector</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pgvector'
}
```

벡터 스토어 구현체는 필요한 스키마를 자동으로 초기화할 수 있지만, 적절한 생성자에 `initializeSchema` 불리언 값을 지정하거나 `application.properties` 파일에 `…initialize-schema=true`를 설정하여 직접 활성화(opt-in)해야 합니다.

::: info
이는 브레이킹 체인지(breaking change)입니다! 이전 버전의 Spring AI에서는 이 스키마 초기화가 기본적으로 수행되었습니다.
:::

또한 Vector Store는 문서의 임베딩을 계산하기 위해 `EmbeddingModel` 인스턴스가 필요합니다.
사용 가능한 [EmbeddingModel 구현체](../embeddings.md#available-implementations) 중 하나를 선택할 수 있습니다.

예를 들어 [OpenAI EmbeddingModel](../embeddings/openai-embeddings.md)을 사용하려면 프로젝트에 다음 의존성을 추가하세요:

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
빌드 파일에 Maven Central 및/또는 스냅샷 저장소를 추가하려면 [아티팩트 저장소](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.
:::

`PgVectorStore`에 연결하고 구성하려면 인스턴스의 접근 세부 정보를 제공해야 합니다.
Spring Boot의 `application.yml`을 통해 간단하게 구성을 제공할 수 있습니다.

```text
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/postgres
    username: postgres
    password: postgres
  ai:
	vectorstore:
	  pgvector:
		index-type: HNSW
		distance-type: COSINE_DISTANCE
		dimensions: 1536
		max-document-batch-size: 10000 # Optional: Maximum number of documents per batch
```

::: tip
[Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose)
또는 [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers)를 통해 PGvector를 Spring Boot 개발 서비스로 실행하는 경우,
Spring Boot에 의해 자동으로 구성되므로 URL, 사용자 이름(username) 및 비밀번호(password)를 별도로 설정할 필요가 없습니다.
:::

::: tip
기본값 및 구성 옵션에 대해 알아보려면 [구성 속성](#pgvector-properties) 목록을 확인하세요.
:::

이제 애플리케이션에서 `VectorStore`를 자동 주입(auto-wire)하여 사용할 수 있습니다:

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to PGVector
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 속성 {#pgvector-properties}

Spring Boot 구성에서 다음 속성을 사용하여 PGVector 벡터 스토어를 커스터마이징할 수 있습니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.pgvector.index-type` | 최근접 이웃 검색 인덱스 타입입니다. 옵션은 다음과 같습니다: `NONE` - 정확한 최근접 이웃 검색, `IVFFlat` - 벡터를 여러 리스트로 분할한 후 쿼리 벡터와 가장 가까운 리스트의 하위 집합을 검색합니다. HNSW보다 빌드 시간이 빠르고 메모리를 덜 사용하지만, 쿼리 성능(속도-재현율 트레이드오프 측면)이 낮습니다. `HNSW` - 다계층 그래프를 생성합니다. IVFFlat보다 빌드 시간이 오래 걸리고 메모리를 더 많이 사용하지만, 쿼리 성능(속도-재현율 트레이드오프 측면)이 더 우수합니다. IVFFlat과 같은 트레이닝 단계가 없으므로 테이블에 데이터가 없는 상태에서도 인덱스를 생성할 수 있습니다. | HNSW |
| `spring.ai.vectorstore.pgvector.distance-type` | 검색 거리 타입입니다. 기본값은 `COSINE_DISTANCE`입니다. 단, 벡터의 길이가 1로 정규화되어 있다면 최상의 성능을 위해 `EUCLIDEAN_DISTANCE` 또는 `NEGATIVE_INNER_PRODUCT`를 사용할 수 있습니다. | COSINE_DISTANCE |
| `spring.ai.vectorstore.pgvector.dimensions` | 임베딩 차원입니다. 명시적으로 지정하지 않으면 PgVectorStore는 제공된 `EmbeddingModel`에서 차원을 가져옵니다. 차원은 테이블 생성 시 임베딩 컬럼에 설정됩니다. 차원을 변경하는 경우 vector_store 테이블도 다시 생성해야 합니다. | - |
| `spring.ai.vectorstore.pgvector.remove-existing-vector-store-table` | 시작 시 기존 `vector_store` 테이블을 삭제할지 여부입니다. | false |
| `spring.ai.vectorstore.pgvector.initialize-schema` | 필요한 스키마를 초기화할지 여부입니다. | false |
| `spring.ai.vectorstore.pgvector.schema-name` | 벡터 스토어 스키마 이름입니다. | `public` |
| `spring.ai.vectorstore.pgvector.table-name` | 벡터 스토어 테이블 이름입니다. | `vector_store` |
| `spring.ai.vectorstore.pgvector.schema-validation` | 스키마 및 테이블 이름이 유효하고 기존에 존재하는 객체인지 확인하기 위한 유효성 검사를 활성화합니다. | false |
| `spring.ai.vectorstore.pgvector.max-document-batch-size` | 단일 배치에서 처리할 최대 문서 수입니다. | 10000 |
| `spring.ai.vectorstore.pgvector.content-field-name` | 문서 텍스트를 저장하는 컬럼의 이름입니다. | `content` |
| `spring.ai.vectorstore.pgvector.metadata-field-name` | 문서 메타데이터를 저장하는 컬럼의 이름입니다. | `metadata` |
| `spring.ai.vectorstore.pgvector.embedding-field-name` | 임베딩 벡터를 저장하는 컬럼의 이름입니다. | `embedding` |

::: tip
사용자 정의 스키마 및/또는 테이블 이름을 구성하는 경우 `spring.ai.vectorstore.pgvector.schema-validation=true`를 설정하여 스키마 유효성 검사를 활성화하는 것이 좋습니다.
이를 통해 이름의 정확성을 보장하고 SQL 인젝션 공격 위험을 줄일 수 있습니다.
:::

::: tip
컬럼 이름이 다른 기존 테이블을 사용하려면 `content-field-name`, `metadata-field-name`, `embedding-field-name`을 설정하세요.
`id` 컬럼 이름은 변경할 수 없습니다.
컬럼 이름은 따옴표로 감싸지지 않으므로 PostgreSQL은 이를 소문자로 처리하며, 따옴표가 포함된 대소문자 혼용 이름으로 생성된 컬럼은 지원되지 않습니다.
:::

## 메타데이터 필터링 {#_metadata_filtering}

PgVector 스토어에서 범용적이고 이식 가능한 [메타데이터 필터](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)를 활용할 수 있습니다.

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
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
이러한 필터 표현식은 효율적인 메타데이터 필터링을 위해 PostgreSQL JSON 경로(path) 표현식으로 변환됩니다.
:::

## Upsert 지원 {#_upsert_support}

`PgVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 스토어가 직접 문서를 임베딩하도록 하는 대신 다른 곳에서 계산한 임베딩과 함께 문서를 저장할 수 있습니다.
동일한 ID를 다시 쓰면 기존 행이 대체되므로, 고정된 ID로 재실행하더라도 중복이 생성되지 않습니다.
자세한 내용은 [사용자가 제공한 임베딩 쓰기](./vectordbs.md#writing-precomputed-embeddings)를 참조하세요.

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성 대신 `PgVectorStore`를 수동으로 구성할 수 있습니다.
이를 위해 프로젝트에 PostgreSQL 연결 및 `JdbcTemplate` 자동 구성 의존성을 추가해야 합니다:

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
	<groupId>org.postgresql</groupId>
	<artifactId>postgresql</artifactId>
	<scope>runtime</scope>
</dependency>

<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-pgvector-store</artifactId>
</dependency>
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

애플리케이션에서 PgVector를 구성하려면 다음 설정을 사용할 수 있습니다:

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return PgVectorStore.builder(jdbcTemplate, embeddingModel)
        .dimensions(1536)                    // Optional: defaults to model dimensions or 1536
        .distanceType(COSINE_DISTANCE)       // Optional: defaults to COSINE_DISTANCE
        .indexType(HNSW)                     // Optional: defaults to HNSW
        .initializeSchema(true)              // Optional: defaults to false
        .schemaName("public")                // Optional: defaults to "public"
        .vectorTableName("vector_store")     // Optional: defaults to "vector_store"
        .maxDocumentBatchSize(10000)         // Optional: defaults to 10000
        .contentFieldName("content")       // Optional: defaults to "content"
        .metadataFieldName("metadata")     // Optional: defaults to "metadata"
        .embeddingFieldName("embedding")   // Optional: defaults to "embedding"
        .build();
}
```

## Postgres 및 PGVector DB 로컬 실행 {#_run_postgres_pgvector_db_locally}

```text
docker run -it --rm --name postgres -p 5432:5432 -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres pgvector/pgvector
```

다음과 같이 이 서버에 연결할 수 있습니다:

```text
psql -U postgres -h localhost -p 5432
```

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

PGVector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 JDBC 클라이언트(`JdbcTemplate`)에 접근할 수 있는 방법을 제공합니다:

```java
PgVectorStore vectorStore = context.getBean(PgVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // Use the native client for PostgreSQL-specific operations
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않을 수 있는 PostgreSQL 고유의 기능 및 작업에 접근할 수 있습니다.