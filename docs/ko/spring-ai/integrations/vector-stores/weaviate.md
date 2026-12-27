# Weaviate

이 섹션에서는 문서 임베딩(embedding)을 저장하고 유사도 검색을 수행하기 위해 Weaviate VectorStore를 설정하는 과정을 안내합니다.

[Weaviate](https://weaviate.io/)는 데이터 객체와 선호하는 ML 모델의 벡터 임베딩을 저장하고 수십억 개의 데이터 객체로 원활하게 확장할 수 있는 오픈 소스 벡터 데이터베이스입니다.
문서 임베딩, 콘텐츠, 메타데이터를 저장하고 메타데이터 필터링을 포함하여 해당 임베딩을 검색할 수 있는 도구를 제공합니다.

## 필수 조건 {#_prerequisites}

- 실행 중인 Weaviate 인스턴스.
  다음 옵션을 사용할 수 있습니다:

  - [Weaviate Cloud Service](https://console.weaviate.cloud/) (계정 생성 및 API 키 필요)
  - [Docker 컨테이너](https://weaviate.io/developers/weaviate/installation/docker)

- 필요한 경우, `WeaviateVectorStore`에 저장될 임베딩을 생성하기 위한 [EmbeddingModel](../../models/embeddings.md#available-implementations)의 API 키.

## 의존성 {#_dependencies}

프로젝트에 Weaviate Vector Store 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-weaviate-store</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-weaviate-store'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

## 구성 {#_configuration}

Weaviate에 연결하고 `WeaviateVectorStore`를 사용하려면 인스턴스에 대한 접근 상세 정보를 제공해야 합니다.
구성은 Spring Boot의 *application.properties*를 통해 제공할 수 있습니다:

```properties
spring.ai.vectorstore.weaviate.host=<host_of_your_weaviate_instance>
spring.ai.vectorstore.weaviate.scheme=<http_or_https>
spring.ai.vectorstore.weaviate.api-key=<your_api_key>
# API key if needed, e.g. OpenAI
spring.ai.openai.api-key=<api-key>
```

API 키와 같은 민감한 정보에 환경 변수를 사용하는 것을 선호한다면 여러 옵션이 있습니다:

### 옵션 1: Spring Expression Language (SpEL) 사용 {#_option_1_using_spring_expression_language_spel}

커스텀 환경 변수 이름을 사용하고 애플리케이션 구성에서 이를 참조할 수 있습니다:

```yaml
# In application.yml
spring:
  ai:
    vectorstore:
      weaviate:
        host: ${WEAVIATE_HOST}
        scheme: ${WEAVIATE_SCHEME}
        api-key: ${WEAVIATE_API_KEY}
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# In your environment or .env file
export WEAVIATE_HOST=<host_of_your_weaviate_instance>
export WEAVIATE_SCHEME=<http_or_https>
export WEAVIATE_API_KEY=<your_api_key>
export OPENAI_API_KEY=<api-key>
```

### 옵션 2: 프로그래밍 방식으로 환경 변수 접근 {#_option_2_accessing_environment_variables_programmatically}

또는 Java 코드에서 환경 변수에 접근할 수 있습니다:

```java
String weaviateApiKey = System.getenv("WEAVIATE_API_KEY");
String openAiApiKey = System.getenv("OPENAI_API_KEY");
```

::: info
환경 변수를 관리하기 위해 셸 스크립트를 생성하기로 했다면, 애플리케이션을 시작하기 전에 파일을 "소싱(sourcing)"하여(예: `source <your_script_name>.sh`) 실행해야 합니다.
:::

## 자동 구성 {#_auto_configuration}

Spring AI는 Weaviate Vector Store를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-weaviate</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-weaviate'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

기본값과 구성 옵션에 대해 알아보려면 벡터 스토어의 [구성 파라미터](#_weaviatevectorstore_properties) 목록을 확인하세요.

::: tip
빌드 파일에 Maven Central 및/또는 Snapshot 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.
:::

추가로, 구성된 `EmbeddingModel` 빈이 필요합니다.
자세한 내용은 [EmbeddingModel](../../models/embeddings.md#available-implementations) 섹션을 참조하세요.

필요한 빈의 예시는 다음과 같습니다:

```java
@Bean
public EmbeddingModel embeddingModel() {
    // Retrieve API key from a secure source or environment variable
    String apiKey = System.getenv("OPENAI_API_KEY");

    // Can be any other EmbeddingModel implementation
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(apiKey).build());
}
```

이제 애플리케이션에서 `WeaviateVectorStore`를 벡터 스토어로 자동 주입(auto-wire)할 수 있습니다.

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성을 사용하는 대신 빌더 패턴을 사용하여 `WeaviateVectorStore`를 수동으로 구성할 수 있습니다:

```java
@Bean
public WeaviateClient weaviateClient() {
    return new WeaviateClient(new Config("http", "localhost:8080"));
}

@Bean
public VectorStore vectorStore(WeaviateClient weaviateClient, EmbeddingModel embeddingModel) {
    return WeaviateVectorStore.builder(weaviateClient, embeddingModel)
        .options(options)                              // Optional: use custom options
        .consistencyLevel(ConsistentLevel.QUORUM)      // Optional: defaults to ConsistentLevel.ONE
        .filterMetadataFields(List.of(                 // Optional: fields that can be used in filters
            MetadataField.text("country"),
            MetadataField.number("year")))
        .build();
}
```

## 메타데이터 필터링 {#_metadata_filtering}

Weaviate 스토어에서도 제네릭하고 이식 가능한(portable) [메타데이터 필터](../../rag/vector-store/filters.md)를 활용할 수 있습니다.

예를 들어, 텍스트 표현식 언어를 사용할 수 있습니다:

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
이러한 (이식 가능한) 필터 표현식은 Weaviate 전용 [where 필터](https://weaviate.io/developers/weaviate/api/graphql/filters)로 자동 변환됩니다.
:::

예를 들어, 다음과 같은 이식 가능한 필터 표현식은:

```sql
country in ['UK', 'NL'] && year >= 2020
```

Weaviate 전용 GraphQL 필터 형식으로 변환됩니다:

```graphql
operator: And
operands:
    [{
        operator: Or
        operands:
            [{
                path: ["meta_country"]
                operator: Equal
                valueText: "UK"
            },
            {
                path: ["meta_country"]
                operator: Equal
                valueText: "NL"
            }]
    },
    {
        path: ["meta_year"]
        operator: GreaterThanEqual
        valueNumber: 2020
    }]
```

## Docker에서 Weaviate 실행 {#_run_weaviate_in_docker}

로컬 Weaviate 인스턴스를 빠르게 시작하려면 Docker에서 실행할 수 있습니다:

```bash
docker run -it --rm --name weaviate \
    -e AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true \
    -e PERSISTENCE_DATA_PATH=/var/lib/weaviate \
    -e QUERY_DEFAULTS_LIMIT=25 \
    -e DEFAULT_VECTORIZER_MODULE=none \
    -e CLUSTER_HOSTNAME=node1 \
    -p 8080:8080 \
    semitechnologies/weaviate:1.31.22
```

이렇게 하면 [localhost:8080](http://localhost:8080)에서 접근 가능한 Weaviate 인스턴스가 시작됩니다.

## WeaviateVectorStore 프로퍼티 {#_weaviatevectorstore_properties}

Spring Boot 구성에서 다음 프로퍼티를 사용하여 Weaviate 벡터 스토어를 커스터마이즈할 수 있습니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.weaviate.host` | Weaviate 서버의 호스트 | localhost:8080 |
| `spring.ai.vectorstore.weaviate.scheme` | 연결 스키마(schema) | http |
| `spring.ai.vectorstore.weaviate.api-key` | 인증을 위한 API 키 |  |
| `spring.ai.vectorstore.weaviate.object-class` | 문서를 저장하기 위한 클래스 이름 | SpringAiWeaviate |
| `spring.ai.vectorstore.weaviate.content-field-name` | 콘텐츠 필드 이름 | content |
| `spring.ai.vectorstore.weaviate.meta-field-prefix` | 메타데이터 필드 접두사 | meta_ |
| `spring.ai.vectorstore.weaviate.consistency-level` | 일관성과 속도 간의 원하는 트레이드오프 | ConsistentLevel.ONE |
| `spring.ai.vectorstore.weaviate.filter-field` | 필터에 사용할 수 있는 메타데이터 필드를 구성합니다. 형식: spring.ai.vectorstore.weaviate.filter-field.&lt;field-name&gt;=&lt;field-type&gt; |  |

::: tip
객체 클래스 이름은 대문자로 시작해야 하며, 필드 이름은 소문자로 시작해야 합니다.
[data-object-concepts](https://weaviate.io/developers/weaviate/concepts/data#data-object-concepts)를 참조하세요.
:::

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Weaviate Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Weaviate 클라이언트(`WeaviateClient`)에 대한 접근을 제공합니다:

```java
WeaviateVectorStore vectorStore = context.getBean(WeaviateVectorStore.class);
Optional<WeaviateClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    WeaviateClient client = nativeClient.get();
    // Use the native client for Weaviate-specific operations
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Weaviate 전용 기능 및 작업에 접근할 수 있습니다.