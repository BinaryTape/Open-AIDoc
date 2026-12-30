# Typesense

이 섹션에서는 문서 임베딩(embedding)을 저장하고 유사도 검색(similarity search)을 수행하도록 `TypesenseVectorStore`를 설정하는 방법을 안내합니다.

[Typesense](https://typesense.org)는 직관적인 개발자 경험을 제공하면서도 50ms 미만의 즉각적인 검색에 최적화된 오픈 소스 오타 허용(typo tolerant) 검색 엔진입니다.
일반 검색 데이터와 함께 고차원 벡터를 저장하고 쿼리할 수 있는 벡터 검색 기능을 제공합니다.

## 사전 요구사항 {#_prerequisites}

- 실행 중인 Typesense 인스턴스.
  다음 옵션을 사용할 수 있습니다:

  - [Typesense Cloud](https://typesense.org/docs/guide/install-typesense.html) (권장)
  - [Docker](https://hub.docker.com/r/typesense/typesense/) 이미지 *typesense/typesense:latest*

- 필요한 경우, `TypesenseVectorStore`에 저장될 임베딩을 생성하기 위한 [EmbeddingModel](../../models/embeddings.md#available-implementations)의 API 키.

## 자동 설정 {#_auto_configuration}

Spring AI는 Typesense Vector Store를 위한 Spring Boot 자동 설정을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-typesense</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-typesense'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

기본값 및 구성 옵션에 대해 알아보려면 벡터 저장소의 [구성 파라미터](#_configuration_properties) 목록을 확인하세요.

::: tip
빌드 파일에 Maven Central 및/또는 스냅샷(Snapshot) 저장소를 추가하려면 [아티팩트 저장소](../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.
:::

벡터 저장소 구현체는 필요한 스키마를 대신 초기화할 수 있지만, `application.properties` 파일에서 `…initialize-schema=true`를 설정하여 직접 활성화해야 합니다.

추가로 구성된 `EmbeddingModel` 빈(Bean)이 필요합니다.
자세한 내용은 [EmbeddingModel](../../models/embeddings.md#available-implementations) 섹션을 참조하세요.

이제 애플리케이션에서 `TypesenseVectorStore`를 벡터 저장소로 자동 주입(auto-wire)할 수 있습니다:

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Typesense에 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 프로퍼티 {#_configuration_properties}

Typesense에 연결하고 `TypesenseVectorStore`를 사용하려면 인스턴스 접속 정보를 제공해야 합니다.
Spring Boot의 `application.yml`을 통해 간단히 설정할 수 있습니다:

```yaml
spring:
  ai:
    vectorstore:
      typesense:
        initialize-schema: true
        collection-name: vector_store
        embedding-dimension: 1536
        client:
          protocol: http
          host: localhost
          port: 8108
          api-key: xyz
```

`spring.ai.vectorstore.typesense.*`로 시작하는 프로퍼티는 `TypesenseVectorStore`를 구성하는 데 사용됩니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.typesense.initialize-schema` | 필요한 스키마를 초기화할지 여부 | `false` |
| `spring.ai.vectorstore.typesense.collection-name` | 벡터를 저장할 컬렉션 이름 | `vector_store` |
| `spring.ai.vectorstore.typesense.embedding-dimension` | 벡터의 차원 수. 설정되지 않은 경우 컬렉션 스키마에서 읽어오며, 새 컬렉션인 경우 임베딩 모델에서 읽어옵니다. 임베딩 모델이 크기를 반환할 수 없는 경우 새 컬렉션의 크기는 `1536`이 됩니다. | - |
| `spring.ai.vectorstore.typesense.client.protocol` | HTTP 프로토콜 | `http` |
| `spring.ai.vectorstore.typesense.client.host` | 호스트 이름 | `localhost` |
| `spring.ai.vectorstore.typesense.client.port` | 포트 번호 | `8108` |
| `spring.ai.vectorstore.typesense.client.api-key` | API 키 | `xyz` |

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 설정을 사용하는 대신 Typesense 벡터 저장소를 직접 수동으로 구성할 수도 있습니다.
이를 위해 프로젝트에 `spring-ai-typesense-store`를 추가해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-typesense-store</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-typesense-store'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

Typesense `Client` 빈을 생성합니다:

```java
@Bean
public Client typesenseClient() {
    List<Node> nodes = new ArrayList<>();
    nodes.add(new Node("http", "localhost", "8108"));
    Configuration configuration = new Configuration(nodes, Duration.ofSeconds(5), "xyz");
    return new Client(configuration);
}
```

그런 다음 빌더 패턴을 사용하여 `TypesenseVectorStore` 빈을 생성합니다:

```java
@Bean
public VectorStore vectorStore(Client client, EmbeddingModel embeddingModel) {
    return TypesenseVectorStore.builder(client, embeddingModel)
        .collectionName("custom_vectors")     // 선택 사항: 기본값은 "vector_store"
        .embeddingDimension(1536)            // 선택 사항: 기본값은 스키마 또는 모델 크기
        .initializeSchema(true)              // 선택 사항: 기본값은 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 선택 사항: 기본값은 TokenCountBatchingStrategy
        .build();
}

// 다음은 어떠한 EmbeddingModel 구현체든 가능합니다
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 지원 {#_upsert_support}

`TypesenseVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 저장소가 직접 임베딩하도록 하는 대신 다른 곳에서 계산한 임베딩과 함께 문서를 기록할 수 있습니다.
동일한 ID를 다시 기록하면 전체 문서를 대체하므로 내용, 메타데이터, 임베딩이 교체되며 생략한 메타데이터 키는 제거됩니다.
벡터 크기는 구성된 `embeddingDimension`에서 가져오거나 컬렉션 스키마에 있는 임베딩 필드의 `num_dim`에서 읽어오므로 임베딩 모델을 호출하지 않습니다.
Typesense는 배치를 한 번에 문서 하나씩 작성하므로 특정 문서가 거부되더라도 다른 문서의 작성이 중단되지 않습니다.
저장소가 벡터 크기를 알고 있는 경우 어떤 작업도 작성하기 전에 전체 배치를 먼저 검사하지만, 그렇지 않은 경우에는 거부된 문서가 발생하면 다른 문서들이 작성된 후에 upsert 작업이 실패합니다.
Typesense 클라이언트는 JSON으로 직렬화할 수 없는 문서(예: `java.time.Instant` 메타데이터 값을 가진 문서)를 건너뛰며, 이 경우에도 다른 문서가 작성된 후 upsert가 실패합니다.
자세한 내용은 [사용자 제공 임베딩 작성](../../rag/vector-store/index.md#writing-precomputed-embeddings)을 참조하세요.

## 메타데이터 필터링 {#_metadata_filtering}

Typesense 저장소에서도 범용적이고 이식 가능한 [메타데이터 필터](../../rag/vector-store/filters.md)를 활용할 수 있습니다.

예를 들어 텍스트 표현식 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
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
이러한 (이식 가능한) 필터 표현식은 [Typesense 검색 필터](https://typesense.org/docs/27.1/api/search.html#filter-parameters)로 자동 변환됩니다.
:::

예를 들어 다음과 같은 이식 가능한 필터 표현식은:

```sql
country in ['UK', 'NL'] && year >= 2020
```

Typesense 전용 필터 형식으로 변환됩니다:

```text
metadata.country: ["UK","NL"] && metadata.year: >= 2020
```

::: info
문서가 예상한 순서대로 검색되지 않거나 검색 결과가 기대와 다른 경우, 사용 중인 임베딩 모델을 확인하세요.

임베딩 모델은 검색 결과에 큰 영향을 미칠 수 있습니다(예: 데이터가 스페인어로 되어 있다면 스페인어 전용 또는 다국어 임베딩 모델을 사용해야 합니다).
:::

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Typesense Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Typesense 클라이언트(`Client`)에 대한 접근을 제공합니다:

```java
TypesenseVectorStore vectorStore = context.getBean(TypesenseVectorStore.class);
Optional<Client> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Client client = nativeClient.get();
    // Typesense 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Typesense 전용 기능 및 작업에 접근할 수 있습니다.