# Amazon Bedrock Knowledge Base

이 섹션에서는 사전 구성된 Knowledge Base를 대상으로 유사도 검색을 수행하기 위해 Amazon Bedrock Knowledge Base `VectorStore`를 설정하는 방법을 안내합니다.

[Amazon Bedrock Knowledge Bases](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html)는 파운데이션 모델을 데이터 소스에 연결할 수 있는 완전 관리형 RAG(검색 증강 생성, Retrieval-Augmented Generation) 기능입니다.
다른 벡터 저장소와 달리 Bedrock Knowledge Base는 문서 수집(ingestion), 청킹(chunking), 임베딩(embedding)을 내부적으로 처리합니다.

## 사전 요구사항 {#_prerequisites}

1. Bedrock 접근 권한이 활성화된 AWS 계정
2. 하나 이상의 데이터 소스가 동기화된 사전 구성된 Bedrock Knowledge Base
3. 구성된 AWS 자격 증명 (환경 변수, AWS 구성 파일 또는 IAM 역할을 통해)

::: info
이 벡터 저장소는 읽기 전용입니다.
문서는 `add()` 또는 `delete()` 메서드가 아니라 Knowledge Base의 데이터 소스 동기화 프로세스를 통해 관리됩니다.
:::

## 자동 구성 {#_auto_configuration}

Spring AI는 Bedrock Knowledge Base Vector Store를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-bedrock-knowledgebase</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-bedrock-knowledgebase'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

::: info
다른 벡터 저장소와 달리 Bedrock Knowledge Base는 `EmbeddingModel` 빈을 필요로 하지 않습니다.
Knowledge Base는 데이터 소스 동기화 중에 내부적으로 임베딩을 처리합니다.
:::

Knowledge Base에 연결하려면 Spring Boot의 `application.properties`를 통해 Knowledge Base ID를 제공합니다:

```properties
spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id=YOUR_KNOWLEDGE_BASE_ID
spring.ai.vectorstore.bedrock-knowledge-base.region=us-east-1
```

또는 환경 변수를 통해 지정할 수도 있습니다:

```bash
export SPRING_AI_VECTORSTORE_BEDROCK_KNOWLEDGE_BASE_KNOWLEDGE_BASE_ID=YOUR_KNOWLEDGE_BASE_ID
```

이제 애플리케이션에서 Vector Store를 자동으로 주입(auto-wire)할 수 있습니다:

```java
@Autowired VectorStore vectorStore;

// ...

// 쿼리와 유사한 문서 검색
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("What is the return policy?")
        .topK(5)
        .build());
```

### 구성 프로퍼티 {#_configuration_properties}

Spring Boot 구성에서 다음 프로퍼티를 사용하여 Bedrock Knowledge Base 벡터 저장소를 사용자 지정할 수 있습니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id` | 쿼리할 Bedrock Knowledge Base의 ID | - |
| `spring.ai.vectorstore.bedrock-knowledge-base.region` | Bedrock 서비스의 AWS 리전 | SDK 기본값 |
| `spring.ai.vectorstore.bedrock-knowledge-base.top-k` | 반환할 결과 수 | 5 |
| `spring.ai.vectorstore.bedrock-knowledge-base.similarity-threshold` | 최소 유사도 점수 (0.0 ~ 1.0) | 0.0 |
| `spring.ai.vectorstore.bedrock-knowledge-base.search-type` | 검색 유형: SEMANTIC 또는 HYBRID | null (KB 기본값) |
| `spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn` | Bedrock 리랭킹(reranking) 모델의 ARN | null (비활성화) |

## 검색 유형 {#_search_types}

Bedrock Knowledge Base는 두 가지 검색 유형을 지원합니다:

- `SEMANTIC` - 벡터 유사도 검색만 수행 (기본값)
- `HYBRID` - 시맨틱 검색과 키워드 검색을 결합하여 수행

::: info
HYBRID 검색은 OpenSearch 기반 벡터 저장소에서만 사용할 수 있습니다.
S3 Vectors, Aurora PostgreSQL 및 기타 벡터 저장소 유형은 SEMANTIC 검색만 지원합니다.
:::

```properties
spring.ai.vectorstore.bedrock-knowledge-base.search-type=HYBRID
```

## 리랭킹 {#_reranking}

Bedrock 리랭킹(reranking) 모델을 활성화하여 검색 관련성을 향상시킬 수 있습니다:

```properties
spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn=arn:aws:bedrock:us-west-2::foundation-model/amazon.rerank-v1:0
```

사용 가능한 리랭킹 모델:

- Amazon Rerank 1.0 - us-west-2, ap-northeast-1, ca-central-1, eu-central-1에서 사용 가능
- Cohere Rerank 3.5 - AWS Marketplace 구독 필요

## 메타데이터 필터링 {#_metadata_filtering}

Bedrock Knowledge Base 저장소에서 범용적이고 이식 가능한 [메타데이터 필터](../../rag/vector-store/filters.md)를 활용할 수 있습니다.

예를 들어 텍스트 표현 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("travel policy")
        .topK(5)
        .similarityThreshold(0.5)
        .filterExpression("department == 'HR' && year >= 2024")
        .build());
```

또는 `Filter.Expression` DSL을 사용하여 프로그래밍 방식으로 작성할 수도 있습니다:

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("travel policy")
        .topK(5)
        .filterExpression(b.and(
            b.eq("department", "HR"),
            b.gte("year", 2024)).build())
        .build());
```

### 지원되는 필터 연산자 {#_supported_filter_operators}

| Spring AI | Bedrock | 설명 |
| --- | --- | --- |
| EQ | equals | 같음 (Equal to) |
| NE | notEquals | 같지 않음 (Not equal to) |
| GT | greaterThan | 초과 (Greater than) |
| GTE | greaterThanOrEquals | 이상 (Greater than or equal) |
| LT | lessThan | 미만 (Less than) |
| LTE | lessThanOrEquals | 이하 (Less than or equal) |
| IN | in | 목록에 포함된 값 (Value in list) |
| NIN | notIn | 목록에 포함되지 않은 값 (Value not in list) |
| AND | andAll | 논리 AND |
| OR | orAll | 논리 OR |
| NOT | (negation) | 논리 NOT |

::: info
메타데이터 필터링을 사용하려면 Knowledge Base의 문서에 메타데이터 속성이 있어야 합니다.
S3 데이터 소스의 경우 문서와 함께 `.metadata.json` 파일을 생성하세요.
:::

## 수동 구성 {#_manual_configuration}

벡터 저장소를 수동으로 구성하려면 빈을 직접 생성하여 설정할 수 있습니다.

프로젝트에 다음 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock-knowledgebase-store</artifactId>
</dependency>
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### 예제 코드 {#_sample_code}

```java
@Bean
public BedrockAgentRuntimeClient bedrockAgentRuntimeClient() {
    return BedrockAgentRuntimeClient.builder()
        .region(Region.US_EAST_1)
        .build();
}

@Bean
public VectorStore vectorStore(BedrockAgentRuntimeClient client) {
    return BedrockKnowledgeBaseVectorStore.builder(client, "YOUR_KNOWLEDGE_BASE_ID")
        .topK(10)
        .similarityThreshold(0.5)
        .searchType(SearchType.SEMANTIC)
        .build();
}
```

그런 다음 벡터 저장소를 사용합니다:

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("What are the company holidays?")
        .topK(3)
        .build());

for (Document doc : results) {
    System.out.println("Content: " + doc.getText());
    System.out.println("Score: " + doc.getScore());
    System.out.println("Source: " + doc.getMetadata().get("source"));
}
```

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Bedrock Knowledge Base Vector Store는 `getNativeClient()` 메서드를 통해 기본 네이티브 클라이언트에 대한 접근을 제공합니다:

```java
BedrockKnowledgeBaseVectorStore vectorStore = context.getBean(BedrockKnowledgeBaseVectorStore.class);
Optional<BedrockAgentRuntimeClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    BedrockAgentRuntimeClient client = nativeClient.get();
    // Bedrock 전용 작업에 네이티브 클라이언트 사용
}
```

## 제한 사항 {#_limitations}

- ***읽기 전용***: `add()` 및 `delete()` 메서드는 `UnsupportedOperationException`을 발생시킵니다.
  문서는 Knowledge Base의 데이터 소스 동기화 프로세스를 통해 관리됩니다.
- ***HYBRID 검색***: OpenSearch 기반 벡터 저장소에서만 사용할 수 있습니다.
- ***리랭킹 가용성***: 모델 가용성은 AWS 리전에 따라 다릅니다.

## 지원되는 데이터 소스 {#_supported_data_sources}

Bedrock Knowledge Base는 여러 데이터 소스 유형을 지원합니다.
소스 위치는 문서 메타데이터에 포함됩니다:

| 데이터 소스 | 메타데이터 필드 | 예시 |
| --- | --- | --- |
| S3 | `source` | `s3://bucket/path/document.pdf` |
| Confluence | `source` | `https://confluence.example.com/page/123` |
| SharePoint | `source` | `https://sharepoint.example.com/doc/456` |
| Salesforce | `source` | `https://salesforce.example.com/record/789` |
| Web Crawler | `source` | `https://example.com/page` |
| 사용자 정의 (Custom) | `source` | 사용자 정의 문서 ID |