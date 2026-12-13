# Neo4j

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색(similarity search)을 수행하기 위해 `Neo4jVectorStore`를 설정하는 방법을 안내합니다.

[Neo4j](https://neo4j.com)는 오픈 소스 NoSQL 그래프 데이터베이스입니다.
관계(relationship)로 연결된 노드(node)로 구성된 그래프 형태로 데이터를 저장하는 완전한 트랜잭션 데이터베이스(ACID)입니다.
실제 세계의 구조에서 영감을 받아 개발자에게 직관적이고 단순하면서도 복잡한 데이터에 대한 높은 쿼리 성능을 제공합니다.

[Neo4j의 Vector Search](https://neo4j.com/docs/cypher-manual/current/indexes-for-vector-search/)를 사용하면 대규모 데이터 세트에서 벡터 임베딩을 쿼리할 수 있습니다.
임베딩은 텍스트, 이미지, 오디오, 문서 등과 같은 데이터 객체의 수치적 표현입니다.
임베딩은 *노드(Node)* 속성에 저장할 수 있으며 `db.index.vector.queryNodes()` 함수를 통해 쿼리할 수 있습니다.
이러한 인덱스는 Lucene을 기반으로 하며, HNSW(Hierarchical Navigable Small World Graph)를 사용하여 벡터 필드에 대해 k-근사 최근접 이웃(k-ANN, k approximate nearest neighbors) 쿼리를 수행합니다.

## 사전 요구 사항 {#_prerequisites}

- 실행 중인 Neo4j(5.15+) 인스턴스. 다음 옵션을 사용할 수 있습니다:

  - [Docker](https://hub.docker.com/_/neo4j) 이미지
  - [Neo4j Desktop](https://neo4j.com/download/)
  - [Neo4j Aura](https://neo4j.com/cloud/aura-free/)
  - [Neo4j Server](https://neo4j.com/deployment-center/) 인스턴스

- 필요한 경우, `Neo4jVectorStore`에 저장할 임베딩을 생성하기 위한 [EmbeddingModel](../embeddings.md#available-implementations)의 API 키.

## 자동 설정 {#_auto_configuration}

::: info
Spring AI의 자동 설정 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 Neo4j Vector Store에 대한 Spring Boot 자동 설정을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-neo4j</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-neo4j'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

기본값 및 설정 옵션을 알아보려면 벡터 스토어의 [설정 프로퍼티(Configuration Properties)](#neo4jvector-properties) 목록을 살펴보세요.

::: tip
빌드 파일에 Maven Central 및/또는 스냅샷 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.
:::

벡터 스토어 구현체는 필요한 스키마를 자동으로 초기화할 수 있지만, 적절한 생성자에 `initializeSchema` 불리언(boolean) 값을 지정하거나 `application.properties` 파일에 `…initialize-schema=true`를 설정하여 직접 활성화(opt-in)해야 합니다.

::: info
이것은 하위 호환성이 깨지는 변경 사항(breaking change)입니다! 이전 버전의 Spring AI에서는 이 스키마 초기화가 기본적으로 수행되었습니다.
:::

추가로, 설정된 `EmbeddingModel` 빈(bean)이 필요합니다. 자세한 내용은 [EmbeddingModel](../embeddings.md#available-implementations) 섹션을 참조하세요.

이제 애플리케이션에서 `Neo4jVectorStore`를 벡터 스토어로 자동 주입(auto-wire)할 수 있습니다.

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Neo4j에 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 설정 프로퍼티 {#neo4jvector-properties}

Neo4j에 연결하고 `Neo4jVectorStore`를 사용하려면 인스턴스에 대한 접속 정보를 제공해야 합니다.
Spring Boot의 `application.yml`을 통해 간단히 설정할 수 있습니다:

```yaml
spring:
  neo4j:
    uri: <neo4j instance URI>
    authentication:
      username: <neo4j username>
      password: <neo4j password>
  ai:
    vectorstore:
      neo4j:
        initialize-schema: true
        database-name: neo4j
        index-name: custom-index
        embedding-dimension: 1536
        distance-type: cosine
```

`spring.neo4j.*`로 시작하는 Spring Boot 프로퍼티는 Neo4j 클라이언트를 구성하는 데 사용됩니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.neo4j.uri` | Neo4j 인스턴스에 연결하기 위한 URI | `neo4j://localhost:7687` |
| `spring.neo4j.authentication.username` | Neo4j 인증을 위한 사용자 이름 | `neo4j` |
| `spring.neo4j.authentication.password` | Neo4j 인증을 위한 비밀번호 | - |

`spring.ai.vectorstore.neo4j.*`로 시작하는 프로퍼티는 `Neo4jVectorStore`를 구성하는 데 사용됩니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.neo4j.initialize-schema` | 필요한 스키마를 초기화할지 여부 | `false` |
| `spring.ai.vectorstore.neo4j.database-name` | 사용할 Neo4j 데이터베이스 이름 | `neo4j` |
| `spring.ai.vectorstore.neo4j.index-name` | 벡터를 저장할 인덱스 이름 | `spring-ai-document-index` |
| `spring.ai.vectorstore.neo4j.embedding-dimension` | 벡터의 차원 수. 설정되지 않은 경우 벡터 인덱스에서 읽거나 새 인덱스의 경우 임베딩 모델에서 읽어옵니다. | - |
| `spring.ai.vectorstore.neo4j.distance-type` | 사용할 거리 함수 | `cosine` |
| `spring.ai.vectorstore.neo4j.label` | 문서 노드에 사용되는 레이블 | `Document` |
| `spring.ai.vectorstore.neo4j.embedding-property` | 임베딩을 저장하는 데 사용되는 프로퍼티 이름 | `embedding` |

다음과 같은 거리 함수를 사용할 수 있습니다:

- `cosine` - 기본값으로, 대부분의 사용 사례에 적합합니다. 벡터 간의 코사인 유사도를 측정합니다.
- `euclidean` - 벡터 간의 유클리드 거리입니다. 값이 작을수록 유사도가 높음을 나타냅니다.

## 수동 설정 {#_manual_configuration}

Spring Boot 자동 설정을 사용하는 대신 Neo4j 벡터 스토어를 수동으로 구성할 수도 있습니다. 이를 위해 프로젝트에 `spring-ai-neo4j-store` 의존성을 추가해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-neo4j-store</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-neo4j-store'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

Neo4j `Driver` 빈을 생성합니다.
사용자 정의 드라이버 구성에 대한 자세한 내용은 [Neo4j 문서](https://neo4j.com/docs/java-manual/current/client-applications/)를 참조하세요.

```java
@Bean
public Driver driver() {
    return GraphDatabase.driver("neo4j://<host>:<bolt-port>",
            AuthTokens.basic("<username>", "<password>"));
}
```

그런 다음 빌더 패턴을 사용하여 `Neo4jVectorStore` 빈을 생성합니다:

```java
@Bean
public VectorStore vectorStore(Driver driver, EmbeddingModel embeddingModel) {
    return Neo4jVectorStore.builder(driver, embeddingModel)
        .databaseName("neo4j")                // 선택 사항: 기본값은 "neo4j"
        .distanceType(Neo4jDistanceType.COSINE) // 선택 사항: 기본값은 COSINE
        .embeddingDimension(1536)              // 선택 사항: 인덱스 또는 임베딩 모델에서 읽어옴
        .label("Document")                     // 선택 사항: 기본값은 "Document"
        .embeddingProperty("embedding")        // 선택 사항: 기본값은 "embedding"
        .indexName("custom-index")             // 선택 사항: 기본값은 "spring-ai-document-index"
        .initializeSchema(true)                // 선택 사항: 기본값은 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 선택 사항: 기본값은 TokenCountBatchingStrategy
        .build();
}

// 임의의 EmbeddingModel 구현체를 사용할 수 있습니다
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 지원 {#_upsert_support}

`Neo4jVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 저장소가 직접 문서를 임베딩하도록 하는 대신 다른 곳에서 계산한 임베딩과 함께 문서를 저장할 수 있습니다.
동일한 ID를 다시 기록하면 텍스트, 임베딩, 메타데이터가 대체되며, 생략된 메타데이터 키는 제거됩니다.
노드의 다른 프로퍼티, 레이블 및 관계는 유지됩니다.
벡터 크기는 설정된 `embeddingDimension`에서 가져오거나 벡터 인덱스의 `vector.dimensions` 옵션에서 읽어오므로 임베딩 모델이 호출되지 않습니다.
Neo4j는 잘못된 크기의 벡터도 오류 없이 저장하고 해당 노드를 인덱스에서 제외하기 때문에, 저장소는 데이터를 쓰기 전에 전체 배치를 검사하고 인덱스를 읽을 수 없는 경우 upsert를 거부합니다.
배치는 단일 트랜잭션 내에서 처리됩니다.
자세한 내용은 [사용자 제공 임베딩 작성(Writing User-Supplied Embeddings)](./vectordbs.md#writing-precomputed-embeddings)을 참조하세요.

## 메타데이터 필터링 {#_metadata_filtering}

Neo4j 스토어에서도 일반적이고 이식 가능한 [메타데이터 필터](./vectordbs.md#metadata-filters)를 활용할 수 있습니다.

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
이러한 (이식 가능한) 필터 표현식은 독점적인 Neo4j `WHERE` [필터 표현식](https://neo4j.com/developer/cypher/filtering-query-results/)으로 자동 변환됩니다.
:::

예를 들어, 다음과 같은 이식 가능한 필터 표현식은:

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

Neo4j 전용 필터 형식으로 변환됩니다:

```text
node.`metadata.author` IN ["john","jill"] AND node.`metadata.'article_type'` = "blog"
```

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Neo4j Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Neo4j 클라이언트(`Driver`)에 접근할 수 있는 방법을 제공합니다:

```java
Neo4jVectorStore vectorStore = context.getBean(Neo4jVectorStore.class);
Optional<Driver> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Driver driver = nativeClient.get();
    // Neo4j 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Neo4j 전용 기능 및 작업에 접근할 수 있습니다.