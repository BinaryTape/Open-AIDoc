# Chroma

이 섹션에서는 문서 임베딩(embedding)을 저장하고 유사도 검색을 수행하기 위해 Chroma VectorStore를 설정하는 방법을 안내합니다.

[Chroma](https://docs.trychroma.com/)는 오픈 소스 임베딩 데이터베이스입니다.
문서 임베딩, 콘텐츠, 메타데이터를 저장하고 메타데이터 필터링을 포함하여 해당 임베딩을 검색할 수 있는 도구를 제공합니다.

## 사전 요구 사항 {#_prerequisites}

1. ChromaDB에 대한 접근 권한.
   [Chroma Cloud](https://trychroma.com/signup)와 호환되며, 부록의 [로컬 ChromaDB 실행하기](#_run_chroma_locally)에서는 Docker 컨테이너를 사용하여 로컬에 DB를 설정하는 방법을 보여줍니다.

   - Chroma Cloud 사용 시: Chroma Cloud 대시보드에서 발급받은 API 키, 테넌트(tenant) 이름, 데이터베이스 이름이 필요합니다.
   - 로컬 ChromaDB 사용 시: 컨테이너 실행 외에 추가 설정이 필요하지 않습니다.

2. 문서 임베딩을 계산할 `EmbeddingModel` 인스턴스.
   여러 옵션을 사용할 수 있습니다:

   - 필요한 경우, `ChromaVectorStore`에 저장될 임베딩을 생성하기 위한 [EmbeddingModel](../../models/embeddings.md#available-implementations)의 API 키.

시작 시 `ChromaVectorStore`는 컬렉션을 조회합니다.
`initialize-schema`를 `true`로 설정하면 테넌트, 데이터베이스, 컬렉션이 없을 경우 이를 생성합니다.
그렇지 않으면 컬렉션이 없을 때 애플리케이션 시작에 실패합니다.

## 자동 구성 {#_auto_configuration}

Spring AI는 Chroma Vector Store에 대한 Spring Boot 자동 구성(auto-configuration)을 제공합니다.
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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

::: tip
빌드 파일에 Maven Central 및/또는 스냅샷(Snapshot) 저장소를 추가하는 방법은 [아티팩트 저장소](../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.
:::

벡터 스토어 구현체가 필요한 스키마를 대신 초기화할 수 있지만, 적절한 생성자에 `initializeSchema` 불리언 값을 지정하거나 `application.properties` 파일에 `…initialize-schema=true`를 설정하여 명시적으로 동의(opt-in)해야 합니다.

::: info
스키마 초기화는 옵트인(opt-in) 방식입니다.
`initialize-schema` 프로퍼티와 `initializeSchema` 빌더 옵션의 기본값은 모두 `false`입니다.
:::

또한 구성된 `EmbeddingModel` 빈이 필요합니다.
자세한 내용은 [EmbeddingModel](../../models/embeddings.md#available-implementations) 섹션을 참조하세요.

필요한 빈의 예시는 다음과 같습니다:

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 다른 EmbeddingModel 구현체로 대체할 수 있습니다.
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

Chroma에 연결하려면 인스턴스의 접근 세부 정보를 제공해야 합니다.
Spring Boot의 *application.properties*를 통해 간단히 설정할 수 있습니다.

```properties
# Chroma Vector Store 연결 프로퍼티
spring.ai.vectorstore.chroma.client.host=<your Chroma instance host>  // Chroma Cloud의 경우: api.trychroma.com
spring.ai.vectorstore.chroma.client.port=<your Chroma instance port> // Chroma Cloud의 경우: 443
spring.ai.vectorstore.chroma.client.key-token=<your access token (if configure)> // Chroma Cloud의 경우: API 키 사용
spring.ai.vectorstore.chroma.client.username=<your username (if configure)>
spring.ai.vectorstore.chroma.client.password=<your password (if configure)>

# Chroma Vector Store 테넌트 및 데이터베이스 프로퍼티 (Chroma Cloud 사용 시 필수)
spring.ai.vectorstore.chroma.tenant-name=<your tenant name> // 기본값: SpringAiTenant
spring.ai.vectorstore.chroma.database-name=<your database name> // 기본값: SpringAiDatabase

# Chroma Vector Store 컬렉션 프로퍼티
spring.ai.vectorstore.chroma.initialize-schema=<true or false>
spring.ai.vectorstore.chroma.collection-name=<your collection name>

# Chroma Vector Store 구성 프로퍼티

# OpenAI 자동 구성을 사용하는 경우 필요한 OpenAI API 키.
spring.ai.openai.api-key=<OpenAI Api-key>
```

기본값과 구성 옵션에 대해 알아보려면 벡터 스토어 [구성 파라미터](#_configuration_properties) 목록을 확인하세요.

이제 애플리케이션에서 Chroma Vector Store를 자동 주입(`@Autowired`)하여 사용할 수 있습니다.

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 문서 추가
vectorStore.add(documents);

// 질의와 유사한 문서 검색
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 구성 프로퍼티 {#_configuration_properties}

Spring Boot 구성에서 다음 프로퍼티를 사용하여 벡터 스토어를 커스터마이징할 수 있습니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.chroma.client.host` | 서버 연결 호스트 | [http://localhost](http://localhost) |
| `spring.ai.vectorstore.chroma.client.port` | 서버 연결 포트 | `8000` |
| `spring.ai.vectorstore.chroma.client.key-token` | 액세스 토큰 (구성된 경우) | - |
| `spring.ai.vectorstore.chroma.client.username` | 액세스 사용자 이름 (구성된 경우) | - |
| `spring.ai.vectorstore.chroma.client.password` | 액세스 비밀번호 (구성된 경우) | - |
| `spring.ai.vectorstore.chroma.tenant-name` | 테넌트 (Chroma Cloud 사용 시 필수) | `SpringAiTenant` |
| `spring.ai.vectorstore.chroma.database-name` | 데이터베이스 이름 (Chroma Cloud 사용 시 필수) | `SpringAiDatabase` |
| `spring.ai.vectorstore.chroma.collection-name` | 컬렉션 이름 | `SpringAiCollection` |
| `spring.ai.vectorstore.chroma.initialize-schema` | 필수 스키마 초기화 여부 (존재하지 않는 경우 테넌트/데이터베이스/컬렉션 생성) | `false` |

::: info
정적 API 토큰 인증으로 보호되는 ChromaDB의 경우 `ChromaApi#withKeyToken(<Your Token Credentials>)` 메서드를 사용하여 자격 증명을 설정하세요.
예시는 `TokenSecuredChromaWhereIT`를 확인하세요.

기본 인증(Basic Authentication)으로 보호되는 ChromaDB의 경우 `ChromaApi#withBasicAuthCredentials(<your user>, <your password>)` 메서드를 사용하여 자격 증명을 설정하세요.
예시는 `BasicAuthChromaWhereIT`를 확인하세요.
:::

### Chroma Cloud 구성 {#_chroma_cloud_configuration}

Chroma Cloud의 경우 Chroma Cloud 인스턴스의 테넌트 및 데이터베이스 이름을 제공해야 합니다.
구성 예시는 다음과 같습니다:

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
Chroma Cloud 사용 시:
- 호스트는 `api.trychroma.com`이어야 합니다.
- 포트는 `443`(HTTPS)이어야 합니다.
- `key-token`을 통해 API 키를 제공해야 합니다.
- 테넌트 및 데이터베이스 이름은 Chroma Cloud 구성과 일치해야 합니다.
- 컬렉션이 존재하지 않을 때 자동으로 생성되도록 `initialize-schema=true`로 설정하세요(기존 테넌트/데이터베이스는 재생성하지 않습니다).
:::

## 메타데이터 필터링 {#_metadata_filtering}

ChromaVector 스토어에서도 범용적이고 이식 가능한 [메타데이터 필터](../../rag/vector-store/filters.md)를 활용할 수 있습니다.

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
이러한 (이식 가능한) 필터 표현식은 Chroma 전용 `where` [필터 표현식](https://docs.trychroma.com/docs/querying-collections/metadata-filtering)으로 자동 변환됩니다.
:::

예를 들어, 다음과 같은 이식 가능한 필터 표현식은:

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

다음과 같은 Chroma 전용 포맷으로 변환됩니다:

```json
{"$and":[
	{"author": {"$in": ["john", "jill"]}},
	{"article_type":{"$eq":"blog"}}]
}
```

## 업서트(Upsert) 지원 {#_upsert_support}

`ChromaVectorStore`는 `upsert(List<EmbeddedDocument>)`를 구현하므로, 스토어에서 직접 임베딩을 생성하도록 하는 대신 다른 곳에서 계산한 임베딩과 함께 문서를 기록할 수 있습니다.
동일한 ID를 다시 쓰면 기존 문서를 대체하므로, 고정된 ID로 다시 실행해도 중복이 발생하지 않습니다.
Chroma는 쓰기 작업이든 검색 쿼리로 사용되든, 새 컬렉션이 처음으로 접하는 임베딩을 기준으로 벡터 크기를 고정합니다.
스토어는 컬렉션에서 해당 크기를 읽어오므로, 첫 번째 쓰기나 검색 이후에만 벡터 크기를 검사할 수 있습니다.
Chroma는 해당 크기를 유지하고 이후 다른 크기를 거부하므로, 빈 컬렉션에 전송되는 첫 번째 벡터가 올바른 크기를 갖도록 해야 합니다.
자세한 내용은 [사용자 제공 임베딩 작성](../../rag/vector-store/index.md#writing-precomputed-embeddings)을 참조하세요.

Chroma는 단일 쓰기 작업으로 문서의 메타데이터를 교체할 수 없습니다.
스토어는 먼저 각 ID에 대해 이미 저장된 키를 읽은 다음, 쓰기 작업의 일부로서 새 메타데이터에서 제외된 키들을 제거합니다.
두 작성자가 동시에 동일한 ID를 업서트하는 경우, 텍스트와 임베딩에 대해서는 마지막 쓰기가 적용되지만, 다른 작성자가 추가한 메타데이터 키는 남아 있을 수 있습니다.
서로 다른 ID의 업서트는 영향을 받지 않습니다.

## 수동 구성 {#_manual_configuration}

Chroma Vector Store를 수동으로 구성하려는 경우, Spring Boot 애플리케이션에서 `ChromaVectorStore` 빈을 직접 생성하여 설정할 수 있습니다.

프로젝트에 다음 의존성을 추가하세요:
* Chroma VectorStore.

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-chroma-store</artifactId>
</dependency>
```

- OpenAI: 임베딩 계산에 필요합니다.
  다른 임베딩 모델 구현체로 대체할 수 있습니다.

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### 샘플 코드 {#_sample_code}

올바른 ChromaDB 인증 구성을 가진 `RestClient.Builder` 인스턴스를 생성하고, 이를 사용하여 `ChromaApi` 인스턴스를 생성합니다:

```java
@Bean
public RestClient.Builder builder() {
    return RestClient.builder().requestFactory(new SimpleClientHttpRequestFactory());
}

@Bean
public ChromaApi chromaApi(RestClient.Builder restClientBuilder) {
   return ChromaApi.builder()
       .baseUrl("http://localhost:8000")
       .restClientBuilder(restClientBuilder)
       .build();
}
```

프로젝트에 Spring Boot OpenAI 스타터를 추가하여 OpenAI의 임베딩과 연동합니다.
이를 통해 Embeddings 클라이언트 구현체가 제공됩니다:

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

마지막으로, 질의와 유사한 문서를 검색합니다:

```java
List<Document> results = vectorStore.similaritySearch("Spring");
```

정상적으로 작동하면 "Spring AI rocks!!"라는 텍스트가 포함된 문서를 가져올 수 있습니다.

### 로컬 Chroma 실행하기 {#_run_chroma_locally}

```shell
docker run -it --rm --name chroma -p 8000:8000 ghcr.io/chroma-core/chroma:1.0.0
```

이렇게 하면 [localhost:8000](http://localhost:8000)에서 Chroma 서버가 시작됩니다.
`ChromaApi`는 해당 서버의 `/api/v2` 엔드포인트를 호출합니다.