# S3 Vector Store

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색을 수행하도록 `S3VectorStore`를 설정하는 방법을 안내합니다.

[AWS S3 Vector Store](https://aws.amazon.com/s3/features/vectors/)는 대규모 벡터 저장 및 쿼리를 지원하는 서버리스 객체 스토리지입니다.

[S3 Vector Store API](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html)는 AWS S3 버킷의 핵심 기능을 확장하여 S3를 벡터 데이터베이스로 사용할 수 있게 해줍니다:

- 해시 또는 JSON 문서 내에 벡터 및 관련 메타데이터 저장
- 벡터 조회
- 벡터 검색 수행

## 사전 요구 사항 {#_prerequisites}

1. S3 Vector Store 버킷

   - [S3 Vector 버킷 생성 방법](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors-buckets-create.html)

2. 문서 임베딩을 계산하기 위한 `EmbeddingModel` 인스턴스. 여러 옵션을 사용할 수 있습니다:

   - 필요한 경우, `S3VectorStore`에 저장될 임베딩을 생성하기 위한 [EmbeddingModel](../embeddings.md#available-implementations)의 API 키.

## 자동 구성 {#_auto_configuration}

Spring AI는 S3 Vector Store에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-s3</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가하세요.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-s3'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

::: tip
빌드 파일에 Maven Central 및/또는 스냅샷(Snapshot) 저장소를 추가하려면 [아티팩트 저장소](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.
:::

기본값과 구성 옵션에 대한 자세한 내용은 벡터 스토어의 [구성 속성](#s3-properties) 목록을 확인하세요.

또한 구성된 `EmbeddingModel` 빈이 필요합니다. 자세한 내용은 [EmbeddingModel](../embeddings.md#available-implementations) 섹션을 참조하세요.

이제 애플리케이션에서 `S3VectorStore`를 벡터 스토어로 자동 주입하여 사용할 수 있습니다.

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// S3 Vector Store 버킷에 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 속성 {#s3-properties}

AWS S3 Vector Store에 연결하고 `S3VectorStore`를 사용하려면 올바른 자격 증명(Credentials)과 리전(Region)이 지정된 `S3VectorsClient`의 `Bean`을 생성해야 합니다.

`spring.ai.vectorstore.s3.*`로 시작하는 속성은 `S3VectorStore`를 구성하는 데 사용됩니다:

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.s3.index-name` | 벡터를 저장할 인덱스의 이름 | `spring-ai-index` |
| `spring.ai.vectorstore.s3.vector-bucket-name` | 벡터가 위치한 버킷의 이름 | `my-vector-bucket-on-aws` |

## 메타데이터 필터링 {#_metadata_filtering}

S3 Vector Store에서도 범용적이고 이식 가능한 [메타데이터 필터](./vectordbs.md#metadata-filters)를 활용할 수 있습니다.

예를 들어 텍스트 표현 언어(expression language)를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

또는 `Filter.Expression` DSL을 사용하여 프로그래밍 방식으로 구성할 수도 있습니다:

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
이러한 (이식 가능한) 필터 표현식은 [AWS SDK Java V2 Filter Document 객체](https://sdk.amazonaws.com/java/api/latest/software/amazon/awssdk/core/document/Document.html)로 자동 변환됩니다.
:::

예를 들어 다음과 같은 이식 가능한 필터 표현식은:

```sql
country in ['UK', 'NL'] && year >= 2020
```

다음과 같은 S3 Vector Store 필터 형식으로 변환됩니다:

```json
{"$and": [{"country": {"$in": ["UK", "NL"]}}, {"year": {"$gte": 2020}}]}
```

### 필터 기반 삭제 {#_filter_based_deletion}

필터 표현식을 사용하여 문서를 삭제할 수도 있습니다:

```java
vectorStore.delete("country in ['UK', 'NL'] && year >= 2020");
```

또는 프로그래밍 방식으로 구성할 수 있습니다:

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.delete(b.and(
        b.in("country", "UK", "NL"),
        b.gte("year", 2020)).build());
```

::: info
S3 Vectors는 서버 측 필터 삭제 API를 제공하지 않습니다.
필터 기반 삭제는 인덱스의 모든 벡터를 나열(페이지당 500개 단위 페이징)한 후 로컬에서 필터 표현식을 평가합니다.
대규모 인덱스의 경우 이 작업은 저장된 총 벡터 수에 비례하여 처리 시간이 소요됩니다.
:::

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성을 사용하는 대신 S3 Vector Store를 수동으로 구성할 수도 있습니다. 이를 위해 프로젝트에 `spring-ai-s3-vector-store` 의존성을 추가해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-s3-vector-store</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가하세요.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-s3-vector-store'
}
```

그런 다음 빌더 패턴을 사용하여 `S3VectorStore` 빈을 생성합니다:

```java
@Bean
VectorStore s3VectorStore(S3VectorsClient s3VectorsClient, EmbeddingModel embeddingModel) {
    S3VectorStore.Builder builder = new S3VectorStore.Builder(s3VectorsClient, embeddingModel); // 필수 항목
    builder.indexName(properties.getIndexName()) // 필수 항목: indexName을 지정해야 함
            .vectorBucketName(properties.getVectorBucketName()) // 필수 항목: vectorBucketName을 지정해야 함
            .filterExpressionConverter(yourConverter);  // 선택 항목: 기본 filterConverter를 재정의하려는 경우
    return builder.build();
	}

// 어떤 EmbeddingModel 구현체든 사용할 수 있습니다
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

S3 Vector Store 구현체는 내부의 네이티브 `S3VectorsClient` 클라이언트에 대한 접근을 제공합니다:

```java
S3VectorStore vectorStore = context.getBean(S3VectorStore.class);
Optional<S3VectorsClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    S3VectorsClient s3Client = nativeClient.get();
    // S3 Vector Store 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 제공되지 않는 S3 Vector Store 전용 기능 및 작업을 활용할 수 있습니다.