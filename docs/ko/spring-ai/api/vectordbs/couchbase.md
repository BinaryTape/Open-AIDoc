# Couchbase

이 섹션에서는 Couchbase를 사용하여 문서 임베딩을 저장하고 유사도 검색(similarity search)을 수행하도록 `CouchbaseSearchVectorStore`를 설정하는 방법을 안내합니다.

[Couchbase](https://docs.couchbase.com/server/current/vector-search/vector-search.html)는 관계형 DBMS의 유용한 기능들을 모두 갖춘 분산 JSON 문서 데이터베이스입니다. 다양한 기능 중에서도 벡터 기반 저장 및 검색을 통해 사용자가 정보를 쿼리할 수 있도록 지원합니다.

## 사전 요구 사항 {#_prerequisites}

실행 중인 Couchbase 인스턴스가 필요합니다. 다음과 같은 옵션을 사용할 수 있습니다:
Couchbase
* [Docker](https://hub.docker.com/_/couchbase/)
* [Capella - Couchbase as a Service](https://cloud.couchbase.com/)
* [로컬에 Couchbase 설치](https://www.couchbase.com/downloads/?family=couchbase-server)
* [Couchbase Kubernetes Operator](https://www.couchbase.com/downloads/?family=open-source-kubernetes)

## 자동 구성(Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중대한 변경 사항이 있습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 Couchbase Vector Store에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-couchbase</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-couchbase'
}
```

::: info
Couchbase 벡터 검색을 사용하려면 Couchbase Server 7.6 이상 및 Java SDK 3.6.0 이상이 필요합니다.
:::

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

::: tip
빌드 파일에 마일스톤 및/또는 스냅샷 저장소를 추가하려면 [아티팩트 저장소](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.
:::

벡터 저장소 구현체는 기본 옵션을 사용하여 구성된 버킷(bucket), 스코프(scope), 컬렉션(collection) 및 검색 인덱스를 대신 초기화할 수 있습니다. 단, 적절한 생성자에 `initializeSchema` 불리언 값을 지정하여 명시적으로 활성화(opt-in)해야 합니다.

::: info
이것은 호환성을 깨뜨리는 변경 사항(breaking change)입니다! 이전 버전의 Spring AI에서는 이 스키마 초기화가 기본적으로 수행되었습니다.
:::

기본값 및 구성 옵션에 대해 알아보려면 벡터 저장소의 [구성 속성(configuration parameters)](#couchbasevector-properties) 목록을 확인하세요.

또한 구성된 `EmbeddingModel` 빈(bean)이 필요합니다. 자세한 내용은 [EmbeddingModel](../embeddings.md#available-implementations) 섹션을 참조하세요.

이제 애플리케이션에서 `CouchbaseSearchVectorStore`를 벡터 저장소로 자동 주입(auto-wire)할 수 있습니다.

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Couchbase
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 속성(Configuration Properties) {#couchbasevector-properties}

Couchbase에 연결하고 `CouchbaseSearchVectorStore`를 사용하려면 인스턴스에 대한 접근 세부 정보를 제공해야 합니다.
구성은 Spring Boot의 `application.properties`를 통해 제공할 수 있습니다:

```properties
spring.ai.openai.api-key=<key>
spring.couchbase.connection-string=<conn_string>
spring.couchbase.username=<username>
spring.couchbase.password=<password>
```

비밀번호나 API 키와 같은 민감한 정보에 환경 변수를 사용하는 것을 선호하는 경우, 다음과 같은 몇 가지 옵션이 있습니다:

#### 옵션 1: SpEL(Spring Expression Language) 사용 {#_option_1_using_spring_expression_language_spel}

커스텀 환경 변수 이름을 사용하고 SpEL을 통해 애플리케이션 구성에서 이를 참조할 수 있습니다:

```yaml
# In application.yml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
  couchbase:
    connection-string: ${COUCHBASE_CONN_STRING}
    username: ${COUCHBASE_USER}
    password: ${COUCHBASE_PASSWORD}
```

```bash
# In your environment or .env file
export OPENAI_API_KEY=<api-key>
export COUCHBASE_CONN_STRING=<couchbase connection string like couchbase://localhost>
export COUCHBASE_USER=<couchbase username>
export COUCHBASE_PASSWORD=<couchbase password>
```

#### 옵션 2: 프로그래밍 방식으로 환경 변수 접근 {#_option_2_accessing_environment_variables_programmatically}

또는 Java 코드에서 환경 변수에 접근할 수도 있습니다:

```java
String apiKey = System.getenv("OPENAI_API_KEY");
```

이 접근 방식을 사용하면 민감한 정보를 애플리케이션 구성 파일 외부에 안전하게 보관하면서 환경 변수 이름 지정의 유연성을 확보할 수 있습니다.

::: info
추후 작업 편의를 위해 셸 스크립트를 작성하는 경우, 애플리케이션을 시작하기 전에 파일을 "소싱(sourcing)"(예: `source <your_script_name>.sh`)하여 실행해야 합니다.
:::

Couchbase 클러스터를 위한 Spring Boot 자동 구성 기능은 `CouchbaseSearchVectorStore`에서 사용할 빈 인스턴스를 생성합니다.

`spring.couchbase.*`로 시작하는 Spring Boot 속성은 Couchbase 클러스터 인스턴스를 구성하는 데 사용됩니다:

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.couchbase.connection-string` | Couchbase 연결 문자열 | `couchbase://localhost` |
| `spring.couchbase.password` | Couchbase 인증용 비밀번호. | - |
| `spring.couchbase.username` | Couchbase 인증용 사용자 이름. | - |
| `spring.couchbase.env.io.minEndpoints` | 노드당 최소 소켓 수. | 1 |
| `spring.couchbase.env.io.maxEndpoints` | 노드당 최대 소켓 수. | 12 |
| `spring.couchbase.env.io.idleHttpConnectionTimeout` | HTTP 연결이 닫혀 풀에서 제거되기 전까지 유휴 상태로 유지될 수 있는 시간. | 1s |
| `spring.couchbase.env.ssl.enabled` | SSL 지원 활성화 여부. 별도로 지정하지 않는 한 "bundle"이 제공되면 자동으로 활성화됩니다. | - |
| `spring.couchbase.env.ssl.bundle` | SSL 번들 이름. | - |
| `spring.couchbase.env.timeouts.connect` | 버킷 연결 제한 시간. | 10s |
| `spring.couchbase.env.timeouts.disconnect` | 버킷 연결 해제 제한 시간. | 10s |
| `spring.couchbase.env.timeouts.key-value` | 특정 키-값 작업에 대한 제한 시간. | 2500ms |
| `spring.couchbase.env.timeouts.key-value` | 지속성 수준(durability level)이 지정된 특정 키-값 작업에 대한 제한 시간. | 10s |
| `spring.couchbase.env.timeouts.key-value-durable` | 지속성 수준이 지정된 특정 키-값 작업에 대한 제한 시간. | 10s |
| `spring.couchbase.env.timeouts.query` | SQL++ 쿼리 작업 제한 시간. | 75s |
| `spring.couchbase.env.timeouts.view` | 일반 뷰 및 지리 공간적(geospatial) 뷰 작업 제한 시간. | 75s |
| `spring.couchbase.env.timeouts.search` | 검색 서비스 제한 시간. | 75s |
| `spring.couchbase.env.timeouts.analytics` | 분석 서비스 제한 시간. | 75s |
| `spring.couchbase.env.timeouts.management` | 관리 작업 제한 시간. | 75s |

`spring.ai.vectorstore.couchbase.*` 접두사로 시작하는 속성은 `CouchbaseSearchVectorStore`를 구성하는 데 사용됩니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.couchbase.index-name` | 벡터를 저장할 인덱스의 이름. | spring-ai-document-index |
| `spring.ai.vectorstore.couchbase.bucket-name` | 스코프의 부모인 Couchbase 버킷의 이름. | default |
| `spring.ai.vectorstore.couchbase.scope-name` | 컬렉션의 부모인 Couchbase 스코프의 이름. 검색 쿼리는 해당 스코프 컨텍스트 내에서 실행됩니다. | *default* |
| `spring.ai.vectorstore.couchbase.collection-name` | 문서를 저장할 Couchbase 컬렉션의 이름. | *default* |
| `spring.ai.vectorstore.couchbase.dimensions` | 벡터의 차원 수. 설정하지 않으면 기존 검색 인덱스에서 크기를 읽어오거나, 저장소가 인덱스를 생성할 때 임베딩 모델에서 가져옵니다. | - |
| `spring.ai.vectorstore.couchbase.similarity` | 사용할 유사도 함수. | `dot_product` |
| `spring.ai.vectorstore.couchbase.optimization` | 사용할 최적화 방식. | `recall` |
| `spring.ai.vectorstore.couchbase.initialize-schema` | 필수 스키마를 초기화할지 여부 | `false` |

사용 가능한 유사도 함수는 다음과 같습니다:

- l2_norm
- dot_product

사용 가능한 인덱스 최적화는 다음과 같습니다:

- recall
- latency

각 항목에 대한 자세한 내용은 벡터 검색에 대한 [Couchbase 문서](https://docs.couchbase.com/server/current/search/child-field-options-reference.html)를 참조하세요.

## Upsert 지원 {#_upsert_support}

`CouchbaseSearchVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 저장소가 문서를 임베딩하도록 하는 대신 다른 곳에서 미리 계산한 임베딩과 함께 문서를 작성할 수 있습니다.
동일한 ID를 다시 작성하면 문서 전체가 교체되므로, 생략한 메타데이터 키는 제거됩니다.
벡터 크기는 구성된 `dimensions`에서 가져오거나 검색 인덱스의 `embedding` 필드의 `dims`에서 읽어오므로 임베딩 모델이 호출되지 않습니다.
Couchbase는 잘못된 크기의 벡터도 오류 없이 저장하지만 검색 인덱스에서 해당 문서를 제외하므로, 저장소는 데이터를 쓰기 전에 전체 배치를 확인하고 크기가 구성되지 않았거나 인덱스에서 읽을 수 없는 경우 upsert를 거부합니다.
`initializeSchema`가 활성화된 경우 구성된 `dimensions`가 기존 인덱스의 크기와 일치하지 않으면 시작 시 실패합니다.
문서는 한 번에 하나씩 작성되므로 중간에 실패하면 이전에 작성된 문서는 그대로 유지됩니다.
자세한 내용은 [사용자 제공 임베딩 작성](./vectordbs.md#writing-precomputed-embeddings)을 참조하세요.

## 메타데이터 필터링 {#_metadata_filtering}

Couchbase 저장소에서 범용적이고 이식 가능한 [메타데이터 필터](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)를 활용할 수 있습니다.

예를 들어 텍스트 표현 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'")
    .build());
```

또는 `Filter.Expression` DSL을 사용하여 프로그래밍 방식으로 작성할 수도 있습니다:

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .filterExpression(b.and(
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build())
    .build());
```

::: info
이러한 필터 표현식은 그에 상응하는 Couchbase SQL++ 필터로 변환됩니다.
:::

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성을 사용하는 대신 Couchbase 벡터 저장소를 수동으로 구성할 수도 있습니다. 이를 위해서는 프로젝트에 `spring-ai-couchbase-store`를 추가해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-couchbase-store</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-couchbase-store'
}
```

Couchbase `Cluster` 빈을 생성합니다.
커스텀 Cluster 인스턴스 구성에 대한 자세한 내용은 [Couchbase 문서](https://docs.couchbase.com/java-sdk/current/hello-world/start-using-sdk.html)를 참조하세요.

```java
@Bean
public Cluster cluster() {
    return Cluster.connect("couchbase://localhost", "username", "password");
}

```

그런 다음 빌더 패턴을 사용하여 `CouchbaseSearchVectorStore` 빈을 생성합니다:

```java
@Bean
public VectorStore couchbaseSearchVectorStore(Cluster cluster,
                                              EmbeddingModel embeddingModel,
                                              Boolean initializeSchema) {
    return CouchbaseSearchVectorStore
            .builder(cluster, embeddingModel)
            .bucketName("test")
            .scopeName("test")
            .collectionName("test")
            .initializeSchema(initializeSchema)
            .build();
}

// 이 부분은 임의의 EmbeddingModel 구현체가 될 수 있습니다.
@Bean
public EmbeddingModel embeddingModel() {
    return OpenAiEmbeddingModel.builder()
            .options(OpenAiEmbeddingOptions.builder().apiKey(this.openaiKey).build())
            .build();
}
```

## 제약 사항 {#_limitations}

::: info
Data, Query, Index, Search 서비스가 Couchbase에 반드시 활성화되어 있어야 합니다. Data와 Search만으로도 충분할 수 있지만, 완전한 메타데이터 필터링 메커니즘을 지원하려면 Query와 Index가 필요합니다.
:::