# MongoDB Atlas

이 섹션에서는 Spring AI와 함께 사용하기 위해 MongoDB Atlas를 벡터 스토어(vector store)로 설정하는 방법을 안내합니다.

## MongoDB Atlas란 무엇인가요? {#_what_is_mongodb_atlas}

[MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database)는 AWS, Azure, GCP에서 사용할 수 있는 MongoDB의 완전 관리형 클라우드 데이터베이스입니다.
Atlas는 MongoDB 문서 데이터에 대한 네이티브 Vector Search와 전체 텍스트 검색(full text search)을 지원합니다.

[MongoDB Atlas Vector Search](https://www.mongodb.com/products/platform/atlas-vector-search)를 사용하면 임베딩을 MongoDB 문서에 저장하고, 벡터 검색 인덱스를 생성하며, 근사 최근접 이웃(approximate nearest neighbor) 알고리즘(Hierarchical Navigable Small Worlds)을 사용해 KNN 검색을 수행할 수 있습니다.
MongoDB 집계 파이프라인 단계에서 `$vectorSearch` 집계 연산자를 사용하여 벡터 임베딩에 대한 검색을 수행할 수 있습니다.

## 사전 요구 사항 {#_prerequisites}

- MongoDB 버전 6.0.11, 7.0.2 이상을 실행하는 Atlas 클러스터. MongoDB Atlas를 시작하려면 [여기](https://www.mongodb.com/docs/atlas/getting-started/)의 지침을 참조하세요. IP 주소가 Atlas 프로젝트의 [액세스 목록(access list)](https://www.mongodb.com/docs/atlas/security/ip-access-list/#std-label-access-list)에 포함되어 있는지 확인하세요.
- Vector Search가 활성화된 실행 중인 MongoDB Atlas 인스턴스
- 벡터 검색 인덱스가 구성된 컬렉션
- id (string), content (string), metadata (document), embedding (vector) 필드를 갖춘 컬렉션 스키마
- 인덱스 및 컬렉션 작업에 적합한 액세스 권한

## 자동 구성 (Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중대한 변경이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 MongoDB Atlas Vector Store를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mongodb-atlas</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mongodb-atlas'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

::: tip
빌드 파일에 Maven Central 및/또는 스냅샷 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.
:::

벡터 스토어 구현체가 필요한 스키마를 대신 초기화할 수 있지만, `application.properties` 파일에서 `spring.ai.vectorstore.mongodb.initialize-schema=true`를 설정하여 직접 활성화(opt-in)해야 합니다.
또는 초기화를 비활성화(opt-out)하고 MongoDB Atlas UI, Atlas Administration API 또는 Atlas CLI를 사용하여 인덱스를 수동으로 생성할 수도 있습니다. 이는 인덱스에 고급 매핑이나 추가 구성이 필요한 경우 유용할 수 있습니다.

::: info
이는 기존 동작을 변경하는 중대한 변경 사항(breaking change)입니다! 이전 버전의 Spring AI에서는 이 스키마 초기화가 기본적으로 수행되었습니다.
:::

기본값 및 구성 옵션에 대해 알아보려면 벡터 스토어의 [구성 속성(configuration parameters)](#mongodbvector-properties) 목록을 확인하세요.

또한 구성된 `EmbeddingModel` 빈(bean)이 필요합니다. 자세한 내용은 [EmbeddingModel](../embeddings.md#available-implementations) 섹션을 참조하세요.

이제 애플리케이션에서 `MongoDBAtlasVectorStore`를 벡터 스토어로 자동 주입(auto-wire)할 수 있습니다:

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// MongoDB Atlas에 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 속성 (Configuration Properties) {#mongodbvector-properties}

MongoDB Atlas에 연결하고 `MongoDBAtlasVectorStore`를 사용하려면 인스턴스에 대한 접근 세부 정보를 제공해야 합니다.
Spring Boot의 `application.yml`을 통해 간단한 구성을 제공할 수 있습니다:

```yaml
spring:
  data:
    mongodb:
      uri: <mongodb atlas connection string>
      database: <database name>
  ai:
    vectorstore:
      mongodb:
        initialize-schema: true
        collection-name: custom_vector_store
        index-name: custom_vector_index
        path-name: custom_embedding
        metadata-fields-to-filter: author,year
```

`spring.ai.vectorstore.mongodb.*`로 시작하는 속성은 `MongoDBAtlasVectorStore`를 구성하는 데 사용됩니다:

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.mongodb.initialize-schema` | 필요한 스키마 초기화 여부 | `false` |
| `spring.ai.vectorstore.mongodb.collection-name` | 벡터를 저장할 컬렉션 이름 | `vector_store` |
| `spring.ai.vectorstore.mongodb.index-name` | 벡터 검색 인덱스 이름 | `vector_index` |
| `spring.ai.vectorstore.mongodb.path-name` | 벡터가 저장되는 경로 | `embedding` |
| `spring.ai.vectorstore.mongodb.metadata-fields-to-filter` | 필터링에 사용할 수 있는 메타데이터 필드의 쉼표로 구분된 목록 | 빈 목록 |

## 수동 구성 (Manual Configuration) {#_manual_configuration}

Spring Boot 자동 구성 대신 MongoDB Atlas 벡터 스토어를 수동으로 구성할 수도 있습니다. 이를 위해 프로젝트에 `spring-ai-mongodb-atlas-store`를 추가해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mongodb-atlas-store</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mongodb-atlas-store'
}
```

`MongoTemplate` 빈을 생성합니다:

```java
@Bean
public MongoTemplate mongoTemplate() {
    return new MongoTemplate(MongoClients.create("<mongodb atlas connection string>"), "<database name>");
}
```

그런 다음 빌더 패턴을 사용하여 `MongoDBAtlasVectorStore` 빈을 생성합니다:

```java
@Bean
public VectorStore vectorStore(MongoTemplate mongoTemplate, EmbeddingModel embeddingModel) {
    return MongoDBAtlasVectorStore.builder(mongoTemplate, embeddingModel)
        .collectionName("custom_vector_store")           // 선택 사항: 기본값 "vector_store"
        .vectorIndexName("custom_vector_index")          // 선택 사항: 기본값 "vector_index"
        .pathName("custom_embedding")                    // 선택 사항: 기본값 "embedding"
        .numCandidates(500)                             // 선택 사항: 기본값 200
        .metadataFieldsToFilter(List.of("author", "year")) // 선택 사항: 기본값 빈 목록
        .initializeSchema(true)                         // 선택 사항: 기본값 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 선택 사항: 기본값 TokenCountBatchingStrategy
        .build();
}

// 이 빈은 어떤 EmbeddingModel 구현체든 가능합니다
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 지원 {#_upsert_support}

`MongoDBAtlasVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 스토어에서 문서를 임베딩하도록 하는 대신 다른 곳에서 미리 계산한 임베딩과 함께 문서를 쓸 수 있습니다.
동일한 id로 다시 쓰면 전체 문서가 교체되므로 내용, 메타데이터, 임베딩이 모두 교체되며 생략한 메타데이터 키는 제거됩니다.
벡터 크기는 검색 인덱스의 벡터 필드에서 읽어오므로 임베딩 모델이 호출되지 않습니다.
Atlas는 크기가 잘못된 벡터라도 오류 없이 저장하지만, 검색 인덱스가 이를 건너뛰기 때문에 해당 문서를 더 이상 찾을 수 없게 됩니다.
이러한 이유로 스토어는 쓰기 전에 모든 임베딩의 크기를 확인하며, 인덱스를 읽을 수 없어 크기를 알 수 없는 동안에는 쓰기 작업을 완전히 거부합니다.
크기를 한 번 확인하고 나면 유지되므로 이후에 인덱스 읽기에 실패하더라도 쓰기 작업이 중단되지 않습니다.
Atlas는 쓰기 작업 직후 검색 인덱스를 업데이트하므로 검색 결과에 문서가 나타나기까지 약간의 시간이 걸릴 수 있습니다.
자세한 내용은 [사용자 제공 임베딩 작성하기](./vectordbs.md#writing-precomputed-embeddings)를 참조하세요.

기본적으로 각 문서는 개별적으로 저장됩니다.
대규모 배치의 경우 데이터베이스 요청 수를 줄이기 위해 빌더에서 `bulkUpsertBatchSize`를 설정하여 최대 해당 개수만큼의 문서를 순서가 보장된 일괄 교체(ordered bulk replacements) 방식으로 쓸 수 있습니다.
문서는 여전히 제공된 순서대로 기록되므로 id가 중복될 경우 마지막 항목이 우선 적용되며, 쓰기에 실패하면 이전 문서는 그대로 유지되고 이후 문서는 건너뜁니다.
중복 키와 같은 개별 쓰기 오류는 `DuplicateKeyException` 대신 `BulkOperationException`으로 보고됩니다.
대량 쓰기는 `MongoTemplate`의 쓰기 고려(write concern)를 사용하지만 커스텀 `WriteConcernResolver`는 거치지 않으므로, 이를 사용해야 하는 경우 이 옵션을 설정하지 마세요.

## 메타데이터 필터링 (Metadata Filtering) {#_metadata_filtering}

MongoDB Atlas에서도 범용적이고 이식성 있는 [메타데이터 필터](./vectordbs.md#metadata-filters)를 활용할 수 있습니다.

예를 들어, 텍스트 표현 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

또는 `Filter.Expression` DSL을 사용하여 프로그래밍 방식으로 작성할 수도 있습니다:

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression(b.and(
                b.in("author", "john", "jill"),
                b.eq("article_type", "blog")).build()).build());
```

::: info
이러한 (이식 가능한) 필터 표현식은 MongoDB Atlas 전용 필터 표현식으로 자동 변환됩니다.
:::

예를 들어, 다음 이식 가능한 필터 표현식은:

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

MongoDB Atlas 전용 필터 형식으로 변환됩니다:

```json
{
  "$and": [
    {
      "$or": [
        { "metadata.author": "john" },
        { "metadata.author": "jill" }
      ]
    },
    {
      "metadata.article_type": "blog"
    }
  ]
}
```

## 튜토리얼 및 코드 예제 {#_tutorials_and_code_examples}

Spring AI 및 MongoDB를 시작하려면 다음을 참조하세요:

- [Spring AI 연동을 위한 시작 가이드](https://www.mongodb.com/docs/atlas/atlas-vector-search/ai-integrations/spring-ai/#std-label-spring-ai)를 확인하세요.
- Spring AI와 MongoDB를 활용한 검색 증강 생성(Retrieval Augmented Generation, RAG)을 보여주는 종합적인 코드 예제는 이 [상세 튜토리얼](https://www.mongodb.com/developer/languages/java/retrieval-augmented-generation-spring-ai/)을 참조하세요.

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

MongoDB Atlas Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 MongoDB 클라이언트(`MongoClient`)에 대한 접근을 제공합니다:

```java
MongoDBAtlasVectorStore vectorStore = context.getBean(MongoDBAtlasVectorStore.class);
Optional<MongoClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MongoClient client = nativeClient.get();
    // MongoDB 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않을 수 있는 MongoDB 전용 기능 및 작업에 접근할 수 있습니다.