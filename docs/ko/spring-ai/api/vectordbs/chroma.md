# Chroma

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색을 수행하기 위해 Chroma VectorStore를 설정하는 방법을 안내합니다.

[Chroma](https://docs.trychroma.com/)는 오픈 소스 임베딩 데이터베이스입니다. 문서 임베딩, 콘텐츠, 메타데이터를 저장하고 메타데이터 필터링을 포함하여 해당 임베딩을 검색할 수 있는 도구를 제공합니다.

## 사전 요구 사항 {#_prerequisites}

1. ChromaDB에 대한 접근 권한. [Chroma Cloud](https://trychroma.com/signup)와 호환되며, 부록의 [로컬에서 Chroma 실행](#_run_chroma_locally)에서는 Docker 컨테이너를 사용하여 로컬에 DB를 설정하는 방법을 보여줍니다.

   - Chroma Cloud의 경우: Chroma Cloud 대시보드에서 발급받은 API 키, 테넌트(tenant) 이름, 데이터베이스 이름이 필요합니다.
   - 로컬 ChromaDB의 경우: 컨테이너를 시작하는 것 외에 추가 설정이 필요하지 않습니다.

2. 문서 임베딩을 계산할 `EmbeddingModel` 인스턴스. 여러 옵션을 사용할 수 있습니다:

   - 필요한 경우, `ChromaVectorStore`에 저장될 임베딩을 생성하기 위한 [EmbeddingModel](../embeddings.md#available-implementations)의 API 키.

시작 시 `ChromaVectorStore`는 컬렉션이 아직 프로비저닝되지 않은 경우 필요한 컬렉션을 생성합니다.

## 자동 구성 {#_auto_configuration}

::: info
Spring AI 자동 구성(auto-configuration) 및 스타터 모듈의 아티팩트 이름에 상당한 변경이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 Chroma Vector Store를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-chroma</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-chroma'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

::: tip
빌드 파일에 Maven Central 및/또는 스냅샷 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.
:::

벡터 스토어 구현체는 필요한 스키마를 대신 초기화할 수 있지만, 적절한 생성자에서 `initializeSchema` 부울 값을 지정하거나 `application.properties` 파일에 `…initialize-schema=true`를 설정하여 명시적으로 선택(opt-in)해야 합니다.

::: info
이것은 호환성을 깨뜨리는 변경 사항(breaking change)입니다! 이전 버전의 Spring AI에서는 이 스키마 초기화가 기본적으로 수행되었습니다.
:::

또한 구성된 `EmbeddingModel` 빈(bean)이 필요합니다. 자세한 내용은 [EmbeddingModel](../embeddings.md#available-implementations) 섹션을 참조하세요.

필요한 빈의 예시는 다음과 같습니다:

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 다른 EmbeddingModel 구현체여도 무방합니다.
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

Chroma에 연결하려면 인스턴스에 대한 접근 상세 정보를 제공해야 합니다.
간단한 설정은 Spring Boot의 *application.properties*를 통해 제공할 수 있습니다.

```properties
# Chroma Vector Store 연결 속성
spring.ai.vectorstore.chroma.client.host=<your Chroma instance host>  // Chroma Cloud의 경우: api.trychroma.com
spring.ai.vectorstore.chroma.client.port=<your Chroma instance port> // Chroma Cloud의 경우: 443
spring.ai.vectorstore.chroma.client.key-token=<your access token (if configure)> // Chroma Cloud의 경우: API 키 사용
spring.ai.vectorstore.chroma.client.username=<your username (if configure)>
spring.ai.vectorstore.chroma.client.password=<your password (if configure)>

# Chroma Vector Store 테넌트 및 데이터베이스 속성 (Chroma Cloud에 필수)
spring.ai.vectorstore.chroma.tenant-name=<your tenant name> // 기본값: SpringAiTenant
spring.ai.vectorstore.chroma.database-name=<your database name> // 기본값: SpringAiDatabase

# Chroma Vector Store 컬렉션 속성
spring.ai.vectorstore.chroma.initialize-schema=<true or false>
spring.ai.vectorstore.chroma.collection-name=<your collection name>

# Chroma Vector Store 구성 속성

# OpenAI 자동 구성을 사용하는 경우의 OpenAI API 키
spring.ai.openai.api.key=<OpenAI Api-key>
```

기본값 및 구성 옵션에 대해 알아보려면 벡터 스토어의 [구성 속성(configuration parameters)](#_configuration_properties) 목록을 확인하세요.

이제 애플리케이션에서 Chroma Vector Store를 자동 주입(@Autowired)하여 사용할 수 있습니다.

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 속성 {#_configuration_properties}

벡터 스토어를 커스터마이즈하기 위해 Spring Boot 구성에서 다음 속성을 사용할 수 있습니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.chroma.client.host` | 서버 연결 호스트 | [http://localhost](http://localhost) |
| `spring.ai.vectorstore.chroma.client.port` | 서버 연결 포트 | `8000` |
| `spring.ai.vectorstore.chroma.client.key-token` | 액세스 토큰 (구성된 경우) | - |
| `spring.ai.vectorstore.chroma.client.username` | 액세스 사용자 이름 (구성된 경우) | - |
| `spring.ai.vectorstore.chroma.client.password` | 액세스 비밀번호 (구성된 경우) | - |
| `spring.ai.vectorstore.chroma.tenant-name` | 테넌트 (Chroma Cloud에 필수) | `SpringAiTenant` |
| `spring.ai.vectorstore.chroma.database-name` | 데이터베이스 이름 (Chroma Cloud에 필수) | `SpringAiDatabase` |
| `spring.ai.vectorstore.chroma.collection-name` | 컬렉션 이름 | `SpringAiCollection` |
| `spring.ai.vectorstore.chroma.initialize-schema` | 필요한 스키마를 초기화할지 여부 (존재하지 않는 경우 tenant/database/collection 생성) | `false` |

::: info
[정적 API 토큰 인증(Static API Token Authentication)](https://docs.trychroma.com/usage-guide#static-api-token-authentication)으로 보안이 적용된 ChromaDB의 경우 `ChromaApi#withKeyToken(<Your Token Credentials>)` 메서드를 사용하여 자격 증명을 설정하세요. 예시는 `ChromaWhereIT`를 확인하세요.

[기본 인증(Basic Authentication)](https://docs.trychroma.com/usage-guide#basic-authentication)으로 보안이 적용된 ChromaDB의 경우 `ChromaApi#withBasicAuth(<your user>, <your password>)` 메서드를 사용하여 자격 증명을 설정하세요. 예시는 `BasicAuthChromaWhereIT`를 확인하세요.
:::

### Chroma Cloud 구성 {#_chroma_cloud_configuration}

Chroma Cloud의 경우 Chroma Cloud 인스턴스에서 테넌트 및 데이터베이스 이름을 제공해야 합니다. 다음은 구성 예시입니다:

```properties
# Chroma Cloud 연결
spring.ai.vectorstore.chroma.client.host=api.trychroma.com
spring.ai.vectorstore.chroma.client.port=443
spring.ai.vectorstore.chroma.client.key-token=<your-chroma-cloud-api-key>

# Chroma Cloud 테넌트 및 데이터베이스 (필수)
spring.ai.vectorstore.chroma.tenant-name=<your-tenant-id>
spring.ai.vectorstore.chroma.database-name=<your-database-name>

# 컬렉션 구성
spring.ai.vectorstore.chroma.collection-name=my-collection
spring.ai.vectorstore.chroma.initialize-schema=true
```

::: info
Chroma Cloud의 경우:
- 호스트는 `api.trychroma.com`이어야 합니다.
- 포트는 `443` (HTTPS)이어야 합니다.
- `key-token`을 통해 API 키를 제공해야 합니다.
- 테넌트 및 데이터베이스 이름이 Chroma Cloud 구성과 일치해야 합니다.
- 컬렉션이 없는 경우 자동으로 생성하도록 `initialize-schema=true`로 설정하세요 (기존 테넌트/데이터베이스는 재생성되지 않음).
:::

## 메타데이터 필터링 {#_metadata_filtering}

ChromaVector 저장소와 함께 범용적이고 이식 가능한 [메타데이터 필터](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)를 활용할 수도 있습니다.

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
                            b.in("john", "jill"),
                            b.eq("article_type", "blog")).build()).build());
```

::: info
이러한 (이식 가능한) 필터 표현식은 독점적인(proprietary) Chroma `where` [필터 표현식](https://docs.trychroma.com/usage-guide#using-where-filters)으로 자동 변환됩니다.
:::

예를 들어, 다음의 이식 가능한 필터 표현식은:

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

다음과 같은 독점적인 Chroma 형식으로 변환됩니다.

```json
{"$and":[
	{"author": {"$in": ["john", "jill"]}},
	{"article_type":{"$eq":"blog"}}]
}
```

## Upsert 지원 {#_upsert_support}

`ChromaVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 저장소가 문서를 직접 임베딩하도록 하는 대신 다른 곳에서 계산한 임베딩과 함께 문서를 저장할 수 있습니다.
동일한 id를 다시 쓰면 기존 문서를 덮어쓰므로(replace), 안정적인 id로 다시 실행해도 중복 항목이 생성되지 않습니다.
Chroma는 쓰기 또는 검색 쿼리로 처음 사용된 임베딩을 기준으로 새 컬렉션의 벡터 크기를 고정합니다.
저장소는 컬렉션에서 해당 크기를 읽어오므로, 첫 번째 쓰기 또는 검색이 완료된 후에만 벡터 크기를 확인할 수 있습니다.
Chroma는 해당 크기를 유지하고 이후 다른 크기를 거부하므로, 빈 컬렉션으로 전송되는 첫 번째 벡터가 올바른 크기를 갖추었는지 확인해야 합니다.
자세한 내용은 [사용자 제공 임베딩 작성](./vectordbs.md#writing-precomputed-embeddings)을 참조하세요.

Chroma는 단일 쓰기 작업으로 문서의 메타데이터를 대체할 수 없습니다.
저장소는 먼저 각 id에 대해 이미 저장된 키를 읽은 다음, 쓰기 작업의 일환으로 새 메타데이터에서 생략된 키를 제거합니다.
두 작성자가 동시에 동일한 id를 upsert하는 경우 텍스트와 임베딩에 대해서는 마지막 쓰기가 우선 적용(last write wins)되지만, 다른 작성자가 추가한 메타데이터 키는 남아있을 수 있습니다.
서로 다른 id의 upsert에는 영향을 주지 않습니다.

## 수동 구성 {#_manual_configuration}

Chroma Vector Store를 수동으로 구성하려는 경우 Spring Boot 애플리케이션에 `ChromaVectorStore` 빈을 생성하여 구성할 수 있습니다.

프로젝트에 다음 의존성을 추가하세요:
* Chroma VectorStore.

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-chroma-store</artifactId>
</dependency>
```

- OpenAI: 임베딩을 계산하는 데 필요합니다. 다른 임베딩 모델 구현체를 사용할 수도 있습니다.

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### 샘플 코드 {#_sample_code}

올바른 ChromaDB 인증 구성으로 `RestClient.Builder` 인스턴스를 생성하고, 이를 사용하여 `ChromaApi` 인스턴스를 생성합니다:

```java
@Bean
public RestClient.Builder builder() {
    return RestClient.builder().requestFactory(new SimpleClientHttpRequestFactory());
}

@Bean
public ChromaApi chromaApi(RestClient.Builder restClientBuilder) {
   String chromaUrl = "http://localhost:8000";
   ChromaApi chromaApi = new ChromaApi(chromaUrl, restClientBuilder);
   return chromaApi;
}
```

프로젝트에 Spring Boot OpenAI 스타터를 추가하여 OpenAI의 임베딩과 통합합니다. 이를 통해 Embeddings 클라이언트의 구현체가 제공됩니다:

```java
@Bean
public VectorStore chromaVectorStore(EmbeddingModel embeddingModel, ChromaApi chromaApi) {
 return ChromaVectorStore.builder(chromaApi, embeddingModel)
    .tenantName("your-tenant-name") // 기본값: SpringAiTenant
    .databaseName("your-database-name") // 기본값: SpringAiDatabase
    .collectionName("TestCollection")
    .initializeSchema(true)
    .build();
}
```

메인 코드에서 문서를 생성합니다:

```java
List<Document> documents = List.of(
 new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
 new Document("The World is Big and Salvation Lurks Around the Corner"),
 new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));
```

벡터 스토어에 문서를 추가합니다:

```java
vectorStore.add(documents);
```

마지막으로 쿼리와 유사한 문서를 검색합니다:

```java
List<Document> results = vectorStore.similaritySearch("Spring");
```

모든 것이 정상적으로 작동하면 "Spring AI rocks!!" 텍스트가 포함된 문서를 검색할 수 있습니다.

### 로컬에서 Chroma 실행 {#_run_chroma_locally}

```shell
docker run -it --rm --name chroma -p 8000:8000 ghcr.io/chroma-core/chroma:1.0.0
```

[localhost:8000/api/v1](http://localhost:8000/api/v1)에서 chroma 스토어를 시작합니다.