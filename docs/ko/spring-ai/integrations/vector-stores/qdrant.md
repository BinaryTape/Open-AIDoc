# Qdrant

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색(similarity search)을 수행하기 위해 Qdrant `VectorStore`를 설정하는 방법을 안내합니다.

[Qdrant](https://www.qdrant.tech/)는 오픈 소스 기반의 고성능 벡터 검색 엔진/데이터베이스입니다.
효율적인 k-NN 검색 작업을 위해 HNSW(Hierarchical Navigable Small World) 알고리즘을 사용하며, 메타데이터 기반 쿼리를 위한 고급 필터링 기능을 제공합니다.

## 사전 요구 사항 {#_prerequisites}

- Qdrant 인스턴스: Qdrant 문서의 [설치 지침](https://qdrant.tech/documentation/guides/installation/)에 따라 Qdrant 인스턴스를 설정합니다.
- 필요한 경우, `QdrantVectorStore`가 저장할 임베딩을 생성하기 위한 [EmbeddingModel](../../models/embeddings.md#available-implementations)의 API 키가 필요합니다.

::: info
적절한 차원(dimension)과 설정을 사용하여 Qdrant 컬렉션을 미리 [생성](https://qdrant.tech/documentation/concepts/collections/#create-a-collection)해 두는 것을 권장합니다.
컬렉션이 존재하지 않고 `initialize-schema`가 `true`인 경우, `QdrantVectorStore`는 `Cosine` 유사도와 설정된 `dimensions`(지정되지 않은 경우 구성된 `EmbeddingModel`의 차원)을 사용하여 컬렉션을 생성합니다.
`initialize-schema`를 `false`로 둔 경우, 저장소는 컬렉션을 생성하지 않습니다.
:::

## 자동 구성 {#_auto_configuration}

Spring AI는 Qdrant Vector Store에 대한 Spring Boot 자동 구성(auto-configuration)을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-qdrant</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-qdrant'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

기본값 및 구성 옵션에 대해 알아보려면 벡터 스토어의 [구성 속성](#qdrant-vectorstore-properties) 목록을 확인하세요.

::: tip
빌드 파일에 Maven Central 및/또는 스냅샷 저장소를 추가하려면 [아티팩트 저장소](../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.
:::

벡터 스토어 구현체는 필요한 스키마를 자동으로 초기화할 수 있지만, 빌더에서 `initializeSchema` 불리언 값을 지정하거나 `application.properties` 파일에 `…initialize-schema=true`를 설정하여 직접 활성화(opt-in)해야 합니다.

::: info
스키마 초기화는 옵트인(opt-in) 방식입니다.
`initialize-schema` 속성과 `initializeSchema` 빌더 옵션의 기본값은 모두 `false`입니다.
:::

또한 구성된 `EmbeddingModel` 빈(bean)이 필요합니다.
자세한 내용은 [EmbeddingModel](../../models/embeddings.md#available-implementations) 섹션을 참조하세요.

이제 애플리케이션에서 `QdrantVectorStore`를 벡터 스토어로 자동 주입(auto-wire)하여 사용할 수 있습니다.

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Qdrant에 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 속성 {#qdrant-vectorstore-properties}

Qdrant에 연결하고 `QdrantVectorStore`를 사용하려면 인스턴스에 대한 접근 정보를 제공해야 합니다.
Spring Boot의 `application.yml`을 통해 간단히 설정할 수 있습니다:

```yaml
spring:
  ai:
    vectorstore:
      qdrant:
        host: <qdrant host>
        port: <qdrant grpc port>
        api-key: <qdrant api key>
        collection-name: <collection name>
        content-field-name: <content field name>
        use-tls: false
        initialize-schema: true
```

`spring.ai.vectorstore.qdrant.*`로 시작하는 속성들은 `QdrantVectorStore`를 구성하는 데 사용됩니다:

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.qdrant.host` | Qdrant 서버의 호스트 | `localhost` |
| `spring.ai.vectorstore.qdrant.port` | Qdrant 서버의 gRPC 포트 | `6334` |
| `spring.ai.vectorstore.qdrant.api-key` | 인증에 사용할 API 키 | - |
| `spring.ai.vectorstore.qdrant.collection-name` | 사용할 컬렉션 이름 | `vector_store` |
| `spring.ai.vectorstore.qdrant.content-field-name` | Qdrant 페이로드에서 문서 콘텐츠를 저장하는 필드의 이름입니다. 다른 필드 이름(예: "page_content", "text", "content")을 사용하는 기존 컬렉션과 연동할 때 유용합니다. | `doc_content` |
| `spring.ai.vectorstore.qdrant.use-tls` | TLS(HTTPS) 사용 여부 | `false` |
| `spring.ai.vectorstore.qdrant.initialize-schema` | 스키마 초기화 여부 | `false` |
| `spring.ai.vectorstore.qdrant.dimensions` | 컬렉션의 벡터 크기입니다. `initialize-schema`로 생성되는 컬렉션의 크기를 지정하며, `upsert` 시 벡터 크기 검증에 사용됩니다. 설정하지 않으면 기존 컬렉션에서 읽어오거나 `EmbeddingModel`에서 가져옵니다. | - |

## Upsert 지원 {#_upsert_support}

`QdrantVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 저장소가 문서를 임베딩하도록 하는 대신 다른 곳에서 이미 계산한 임베딩과 함께 문서를 저장할 수 있습니다.
동일한 ID를 다시 기록하면 기존 행을 대체하므로, 고유 ID가 유지되는 한 재실행해도 중복이 발생하지 않습니다.
자세한 내용은 [사용자 제공 임베딩 작성](../../rag/vector-store/index.md#writing-precomputed-embeddings)을 참조하세요.

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성을 사용하는 대신 Qdrant 벡터 스토어를 수동으로 구성할 수도 있습니다.
이를 위해 프로젝트에 `spring-ai-qdrant-store`를 추가해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-qdrant-store</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-qdrant-store'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

Qdrant 클라이언트 빈을 생성합니다:

```java
@Bean
public QdrantClient qdrantClient() {
    QdrantGrpcClient.Builder grpcClientBuilder =
        QdrantGrpcClient.newBuilder(
            "<QDRANT_HOSTNAME>",
            <QDRANT_GRPC_PORT>,
            <IS_TLS>);
    grpcClientBuilder.withApiKey("<QDRANT_API_KEY>");

    return new QdrantClient(grpcClientBuilder.build());
}
```

그런 다음 빌더 패턴을 사용하여 `QdrantVectorStore` 빈을 생성합니다:

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("custom-collection")     // 선택 사항: 기본값은 "vector_store"
        .contentFieldName("page_content")        // 선택 사항: 기본값은 "doc_content"
        .initializeSchema(true)                  // 선택 사항: 기본값은 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 선택 사항: 기본값은 TokenCountBatchingStrategy
        .build();
}

// 모든 EmbeddingModel 구현체를 사용할 수 있습니다
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 기존 컬렉션 작업 {#_working_with_existing_collections}

Spring AI를 이미 존재하는 Qdrant 컬렉션과 연동할 때는, 이미 사용 중인 스키마와 일치하도록 콘텐츠 필드 이름을 구성해야 할 수 있습니다.

기본적으로 `QdrantVectorStore`는 문서 콘텐츠를 `doc_content`라는 필드에 저장합니다.
그러나 기존 컬렉션에서는 `page_content`, `text`, `content` 또는 기타 커스텀 이름을 사용할 수 있습니다.

### 커스텀 콘텐츠 필드 이름 사용 {#_using_custom_content_field_names}

기존 컬렉션 스키마와 일치하도록 콘텐츠 필드 이름을 구성할 수 있습니다:

***속성을 통한 설정:***

```yaml
spring:
  ai:
    vectorstore:
      qdrant:
        collection-name: my_existing_collection
        content-field-name: page_content  # 기존 스키마와 일치시킴
```

***프로그래밍 방식 설정:***

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("my_existing_collection")
        .contentFieldName("text")  // 기존 필드 이름 사용
        .initializeSchema(false)   // 기존 스키마를 다시 생성하지 않음
        .build();
}
```

## 메타데이터 필터링 {#_metadata_filtering}

Qdrant 스토어에서도 범용적이고 이식 가능한 [메타데이터 필터](../../rag/vector-store/filters.md)를 활용할 수 있습니다.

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
이러한 (이식 가능한) 필터 표현식은 Qdrant 전용 [필터 표현식](https://qdrant.tech/documentation/concepts/filtering/)으로 자동 변환됩니다.
:::

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Qdrant Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Qdrant 클라이언트(`QdrantClient`)에 접근할 수 있도록 지원합니다:

```java
QdrantVectorStore vectorStore = context.getBean(QdrantVectorStore.class);
Optional<QdrantClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    QdrantClient client = nativeClient.get();
    // Qdrant 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Qdrant 고유의 기능 및 작업에 접근할 수 있습니다.