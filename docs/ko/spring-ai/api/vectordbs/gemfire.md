# GemFire Vector Store

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색을 수행하기 위해 `GemFireVectorStore`를 설정하는 방법을 안내합니다.

[GemFire](https://tanzu.vmware.com/gemfire)는 매우 빠른 속도로 읽기 및 쓰기 작업을 수행하는 분산 인메모리 키-값 저장소입니다. 고가용성 병렬 메시지 큐, 지속적인 가용성, 다운타임 없이 동적으로 확장할 수 있는 이벤트 기반 아키텍처를 제공합니다. 고성능 실시간 애플리케이션을 지원하기 위해 데이터 크기 요구사항이 증가함에 따라 GemFire는 손쉽게 선형적으로 확장할 수 있습니다.

[GemFire VectorDB](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/overview.html)는 GemFire의 기능을 확장하여 벡터를 효율적으로 저장, 검색하고 벡터 유사도 검색을 수행하는 다목적 벡터 데이터베이스 역할을 합니다.

## 사전 요구 사항 {#_prerequisites}

1. GemFire VectorDB 확장이 활성화된 GemFire 클러스터

   - [GemFire VectorDB 확장 설치](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/install.html)

2. 문서 임베딩을 계산할 `EmbeddingModel` 빈(bean). 자세한 내용은 [EmbeddingModel](../embeddings.md#available-implementations) 섹션을 참조하세요.
   로컬 머신에서 실행 가능한 옵션으로는 [ONNX](../embeddings/onnx.md) 및 all-MiniLM-L6-v2 Sentence Transformers가 있습니다.

## 자동 구성 {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

프로젝트의 Maven 빌드 파일인 `pom.xml`에 GemFire VectorStore Spring Boot 스타터를 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-gemfire</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 파일에 추가합니다:

```xml
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-gemfire'
}
```

### 구성 프로퍼티 {#_configuration_properties}

Spring Boot 구성에서 다음 프로퍼티를 사용하여 `GemFireVectorStore`를 추가로 구성할 수 있습니다.

| 프로퍼티 | 기본값 |
| --- | --- |
| `spring.ai.vectorstore.gemfire.host` | localhost |
| `spring.ai.vectorstore.gemfire.port` | 8080 |
| `spring.ai.vectorstore.gemfire.initialize-schema` | `false` |
| `spring.ai.vectorstore.gemfire.index-name` | spring-ai-gemfire-store |
| `spring.ai.vectorstore.gemfire.beam-width` | 100 |
| `spring.ai.vectorstore.gemfire.max-connections` | 16 |
| `spring.ai.vectorstore.gemfire.vector-similarity-function` | COSINE |
| `spring.ai.vectorstore.gemfire.fields` | [] |
| `spring.ai.vectorstore.gemfire.buckets` | 0 |
| `spring.ai.vectorstore.gemfire.username` | null |
| `spring.ai.vectorstore.gemfire.password` | null |
| `spring.ai.vectorstore.gemfire.token` | null |

## 수동 구성 {#_manual_configuration}

Spring Boot의 자동 구성을 사용하지 않고 `GemFireVectorStore`만 단독으로 사용하려면 프로젝트의 Maven `pom.xml`에 다음 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-gemfire-store</artifactId>
</dependency>
```

Gradle 사용자의 경우, `GemFireVectorStore`만 단독으로 사용하려면 `build.gradle` 파일의 dependencies 블록에 다음을 추가합니다:

```text
dependencies {
    implementation 'org.springframework.ai:spring-ai-gemfire-store'
}
```

## 사용법 {#_usage}

다음은 자동 구성(AutoConfiguration)을 사용하는 대신 `GemFireVectorStore` 인스턴스를 직접 생성하는 예제입니다:

```java
@Bean
public GemFireVectorStore vectorStore(EmbeddingModel embeddingModel) {
    return GemFireVectorStore.builder(embeddingModel)
        .host("localhost")
        .port(7071)
        .username("my-user-name")
        .password("my-password")
        .indexName("my-vector-index")
        .fields(new String[] {"country", "year", "activationDate"}) // 선택 사항: 메타데이터 필터링용 필드
        .initializeSchema(true)
        .build();
}
```

::: info
기본 구성은 `localhost:8080`에 위치한 GemFire 클러스터에 연결됩니다.
:::

- 애플리케이션에서 몇 가지 문서를 생성합니다:

```java
List<Document> documents = List.of(
   new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("country", "UK", "year", 2020)),
   new Document("The World is Big and Salvation Lurks Around the Corner", Map.of()),
   new Document("You walk forward facing the past and you turn back toward the future.", Map.of("country", "NL", "year", 2023)));
```

- 문서를 벡터 스토어에 추가합니다:

```java
vectorStore.add(documents);
```

- 유사도 검색을 사용하여 문서를 검색합니다:

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5).build());
```

"Spring AI rocks!!"라는 텍스트가 포함된 문서가 검색되어야 합니다.

유사도 임계값(similarity threshold)을 사용하여 결과 수를 제한할 수도 있습니다:

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5)
      .similarityThreshold(0.5d).build());
```

## 메타데이터 필터링 {#_metadata_filtering}

GemFire VectorStore에서도 범용적이고 이식 가능한 [메타데이터 필터](./vectordbs.md#metadata-filters)를 활용할 수 있습니다.

예를 들어, 텍스트 표현 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("country == 'BG' && year >= 2020").build());
```

또는 `Filter.Expression` DSL을 사용하여 프로그래밍 방식으로 작성할 수도 있습니다:

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression(b.and(
                b.eq("country", "BG"),
                b.gte("year", 2020)).build()).build());
```

::: info
이러한 (이식 가능한) 필터 표현식은 독점적인 GemFire VectorDB 쿼리 형식으로 자동 변환됩니다.
:::

예를 들어, 다음과 같은 이식 가능한 필터 표현식은:

```sql
country == 'BG' && year >= 2020
```

GemFire VectorDB 전용 필터 형식으로 변환됩니다:

```text
country:BG AND year:[2020 TO *]
```

GemFire VectorStore는 다양한 필터 연산을 지원합니다:

- ***일치(Equality)***: `country == 'BG'` → `country:BG`
- ***불일치(Inequality)***: `city != 'Sofia'` → `city: NOT Sofia`
- ***초과(Greater Than)***: `year > 2020` → `year:{2020 TO *]`
- ***이상(Greater Than or Equal)***: `year >= 2020` → `year:[2020 TO *]`
- ***미만(Less Than)***: `year < 2025` → `year:[* TO 2025}`
- ***이하(Less Than or Equal)***: `year <= 2025` → `year:[* TO 2025]`
- ***IN***: `country in ['BG', 'NL']` → `country:(BG OR NL)`
- ***NOT IN***: `country nin ['BG', 'NL']` → `NOT country:(BG OR NL)`
- ***AND/OR***: 조건 결합을 위한 논리 연산자
- ***그룹화(Grouping)***: 복잡한 표현식을 위한 괄호 사용
- ***날짜 필터링(Date Filtering)***: ISO 8601 형식의 날짜 값 (예: `2024-01-07T14:29:12Z`)

::: warning
GemFire VectorStore에서 메타데이터 필터링을 사용하려면 벡터 스토어를 생성할 때 필터링 가능한 메타데이터 필드를 지정해야 합니다. 빌더의 `fields` 파라미터를 사용하여 지정할 수 있습니다:

```java
GemFireVectorStore.builder(embeddingModel)
    .fields(new String[] {"country", "year", "activationDate"})
    .build();
```

또는 구성 프로퍼티를 통해 지정할 수 있습니다:

```properties
spring.ai.vectorstore.gemfire.fields=country,year,activationDate
```
:::