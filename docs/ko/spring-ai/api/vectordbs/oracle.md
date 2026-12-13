# Oracle Database 23ai - AI Vector Search

Oracle Database 23ai(23.4+)의 [AI Vector Search](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 기능은 Spring AI `VectorStore`로 제공되어 문서 임베딩을 저장하고 유사도 검색(similarity search)을 수행할 수 있도록 지원합니다. 물론 다른 모든 기능도 함께 사용할 수 있습니다.

::: tip
[로컬에서 Oracle Database 23ai 실행하기](#_run_oracle_database_23ai_locally) 부록에서는 경량 Docker 컨테이너를 사용하여 데이터베이스를 시작하는 방법을 보여줍니다.
:::

## 자동 구성(Auto-Configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중대한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

먼저 프로젝트에 Oracle Vector Store 부트 스타터 의존성을 추가합니다.

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-oracle</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-oracle'
}
```

이 벡터 저장소가 스키마를 자동으로 초기화하도록 하려면 해당 생성자에서 `initializeSchema` 불리언 매개변수에 `true`를 전달하거나, `application.properties` 파일에 `…initialize-schema=true`를 설정해야 합니다.

::: info
이것은 이전 버전과의 호환성이 깨지는 변경 사항(breaking change)입니다! 이전 버전의 Spring AI에서는 이 스키마 초기화가 기본적으로 수행되었습니다.
:::

또한 Vector Store는 문서의 임베딩을 계산하기 위해 `EmbeddingModel` 인스턴스가 필요합니다.
사용 가능한 [EmbeddingModel 구현체](../embeddings.md#available-implementations) 중 하나를 선택할 수 있습니다.

예를 들어 [OpenAI EmbeddingModel](../embeddings/openai-embeddings.md)을 사용하려면 프로젝트에 다음 의존성을 추가합니다.

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
Maven Central 및/또는 Snapshot 저장소를 빌드 파일에 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.
:::

`OracleVectorStore`에 연결하고 구성하려면 데이터베이스 접속 정보를 제공해야 합니다.
간단한 구성은 Spring Boot의 `application.yml`을 통해 제공할 수 있습니다.

```text
spring:
  datasource:
    url: jdbc:oracle:thin:@//localhost:1521/freepdb1
    username: mlops
    password: mlops
  ai:
	vectorstore:
	  oracle:
		index-type: IVF
		distance-type: COSINE
		dimensions: 1536
```

::: tip
기본값과 구성 옵션에 대해 알아보려면 [구성 프로퍼티](#oracle-properties) 목록을 확인하세요.
:::

이제 애플리케이션에서 `OracleVectorStore`를 자동 주입(Auto-wire)하여 사용할 수 있습니다.

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Oracle Vector Store에 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 프로퍼티 {#oracle-properties}

Spring Boot 구성에서 다음 프로퍼티를 사용하여 `OracleVectorStore`를 커스터마이즈할 수 있습니다.

<table>
<thead>
<tr>
<th>

프로퍼티

</th>
<th>

설명

</th>
<th>

기본값

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`spring.ai.vectorstore.oracle.index-type`

</td>
<td>

최근접 이웃 검색(Nearest neighbor search) 인덱스 타입입니다. 옵션으로는 `NONE`(정확한 최근접 이웃 검색), `IVF`(Inverted Flat File 인덱스 - HNSW보다 빌드 시간이 빠르고 메모리를 덜 사용하지만 속도-재현율 트레이드오프 관점에서 쿼리 성능이 낮음), `HNSW`(다층 그래프 생성 - IVF보다 빌드 시간이 느리고 메모리를 더 많이 사용하지만 속도-재현율 트레이드오프 관점에서 쿼리 성능이 더 우수함)가 있습니다.

</td>
<td>

NONE

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.distance-type`

</td>
<td>

검색 거리 타입으로 `COSINE`(기본값), `DOT`, `EUCLIDEAN`, `EUCLIDEAN_SQUARED`, `MANHATTAN` 중에서 선택할 수 있습니다.

참고: 벡터가 정규화되어 있는 경우, 최상의 성능을 위해 `DOT` 또는 `COSINE`을 사용할 수 있습니다.

</td>
<td>

COSINE

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.forced-normalization`

</td>
<td>

삽입 전 및 유사도 검색 시 벡터 정규화 활성화 여부를 허용합니다(true인 경우).

주의: [검색 요청 유사도 임계값](./vectordbs.md#api-overview)을 허용하려면 이를 true로 설정해야 합니다.

참고: 벡터가 정규화되어 있는 경우, 최상의 성능을 위해 `DOT` 또는 `COSINE`을 사용할 수 있습니다.

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.dimensions`

</td>
<td>

임베딩 차원 수입니다. 명시적으로 지정하지 않으면 OracleVectorStore에서 허용하는 최댓값인 65535가 적용됩니다. 차원은 테이블 생성 시 임베딩 컬럼에 설정됩니다. 차원을 변경하려면 테이블도 다시 생성해야 합니다.

</td>
<td>

65535

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.remove-existing-vector-store-table`

</td>
<td>

시작 시 기존 테이블을 삭제(drop)할지 여부입니다.

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.initialize-schema`

</td>
<td>

필요한 스키마를 초기화할지 여부입니다.

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.search-accuracy`

</td>
<td>

인덱스가 존재할 때 요청할 목표 정확도를 나타냅니다. 기본적으로 비활성화되어 있습니다. 기본 인덱스 정확도(95)를 재정의하려면 [1,100] 범위의 정수를 제공해야 합니다. 정확도를 낮추면 속도와 정확도를 상호 절충하여 근사 유사도 검색을 제공합니다.

</td>
<td>

-1 (`DEFAULT_SEARCH_ACCURACY`)

</td>
</tr>
</tbody>
</table>

## 메타데이터 필터링 {#_metadata_filtering}

`OracleVectorStore`와 함께 범용적이고 이식 가능한 [메타데이터 필터](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)를 활용할 수 있습니다.

예를 들어, 텍스트 표현 언어를 사용할 수 있습니다.

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

또는 `Filter.Expression` DSL을 사용하여 프로그래밍 방식으로 구성할 수도 있습니다.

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
이러한 필터 표현식은 그에 상응하는 `OracleVectorStore` 필터로 변환됩니다.
:::

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성을 사용하는 대신 `OracleVectorStore`를 수동으로 구성할 수도 있습니다.
이를 위해 Oracle JDBC 드라이버와 `JdbcTemplate` 자동 구성 의존성을 프로젝트에 추가해야 합니다.

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
	<groupId>com.oracle.database.jdbc</groupId>
	<artifactId>ojdbc11</artifactId>
	<scope>runtime</scope>
</dependency>

<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-oracle-store</artifactId>
</dependency>
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

애플리케이션에서 `OracleVectorStore`를 구성하려면 다음과 같은 설정을 사용할 수 있습니다.

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return OracleVectorStore.builder(jdbcTemplate, embeddingModel)
        .tableName("my_vectors")
        .indexType(OracleVectorStoreIndexType.IVF)
        .distanceType(OracleVectorStoreDistanceType.COSINE)
        .dimensions(1536)
        .searchAccuracy(95)
        .initializeSchema(true)
        .build();
}
```

## 로컬에서 Oracle Database 23ai 실행하기 {#_run_oracle_database_23ai_locally}

```text
docker run --rm --name oracle23ai -p 1521:1521 -e APP_USER=mlops -e APP_USER_PASSWORD=mlops -e ORACLE_PASSWORD=mlops gvenzl/oracle-free:23-slim
```

그런 다음 다음 명령을 사용하여 데이터베이스에 연결할 수 있습니다.

```text
sql mlops/mlops@localhost/freepdb1
```

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Oracle Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 Oracle 네이티브 클라이언트(`OracleConnection`)에 대한 접근을 제공합니다.

```java
OracleVectorStore vectorStore = context.getBean(OracleVectorStore.class);
Optional<OracleConnection> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OracleConnection connection = nativeClient.get();
    // Oracle 관련 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Oracle 고유의 기능 및 작업에 접근할 수 있습니다.