# Milvus

[Milvus](https://milvus.io/)는 데이터 과학 및 머신러닝 분야에서 큰 주목을 받고 있는 오픈 소스 벡터 데이터베이스입니다.
가장 두드러진 특징 중 하나는 벡터 인덱싱과 쿼리에 대한 강력한 지원입니다.
Milvus는 최첨단 알고리즘을 활용하여 검색 프로세스를 가속화하므로, 방대한 데이터셋을 다룰 때도 유사한 벡터를 매우 효율적으로 검색할 수 있습니다.

## 사전 요구 사항 {#_prerequisites}

- 실행 중인 Milvus 인스턴스.
  다음 옵션을 사용할 수 있습니다:

  - [Milvus Standalone](https://milvus.io/docs/install_standalone-docker.md): Docker, Operator, Helm, DEB/RPM, Docker Compose.
  - [Milvus Cluster](https://milvus.io/docs/install_cluster-milvusoperator.md): Operator, Helm.

- 필요한 경우, `MilvusVectorStore`에 저장할 임베딩을 생성하기 위한 [EmbeddingModel](../../models/embeddings.md#available-implementations)의 API 키.

## 의존성 {#_dependencies}

프로젝트에 Milvus VectorStore 부트 스타터 의존성을 추가합니다:

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-milvus</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-milvus'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
빌드 파일에 Maven Central 및/또는 스냅샷 저장소를 추가하려면 [아티팩트 저장소](../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.
:::

벡터 저장소 구현체는 필요한 스키마를 대신 초기화할 수 있지만, 적절한 생성자에서 `initializeSchema` 불리언 값을 지정하거나 `application.properties` 파일에 `…initialize-schema=true`를 설정하여 직접 활성화(opt-in)해야 합니다.

::: info
스키마 초기화는 옵트인(opt-in) 방식입니다.
`initialize-schema` 프로퍼티와 `initializeSchema` 빌더 옵션의 기본값은 모두 `false`입니다.
:::

또한 Vector Store는 문서의 임베딩을 계산하기 위해 `EmbeddingModel` 인스턴스가 필요합니다.
사용 가능한 [EmbeddingModel 구현체](../../models/embeddings.md#available-implementations) 중 하나를 선택할 수 있습니다.

`MilvusVectorStore`에 연결하고 구성하려면 해당 인스턴스의 접속 세부 정보를 제공해야 합니다.
간단한 설정은 Spring Boot의 `application.yml`을 통해 제공할 수 있습니다.

```text
spring:
	ai:
		vectorstore:
			milvus:
				client:
					host: "localhost"
					port: 19530
					username: "root"
					password: "milvus"
				databaseName: "default"
				collectionName: "vector_store"
				embeddingDimension: 1536
				indexType: IVF_FLAT
				metricType: COSINE
```

::: tip
기본값과 구성 옵션에 대해 자세히 알아보려면 [구성 파라미터](#milvus-properties) 목록을 확인하세요.
:::

이제 애플리케이션에서 Milvus Vector Store를 자동 주입(Auto-wire)하여 사용할 수 있습니다.

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Milvus Vector Store에 문서 추가
vectorStore.add(documents);

// 쿼리와 유사한 문서 검색
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성 대신 `MilvusVectorStore`를 수동으로 구성할 수도 있습니다.
프로젝트에 다음 의존성을 추가합니다:

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-milvus-store</artifactId>
</dependency>
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

애플리케이션에서 MilvusVectorStore를 구성하려면 다음 설정을 사용할 수 있습니다:

```java
	@Bean
	public VectorStore vectorStore(MilvusServiceClient milvusClient, EmbeddingModel embeddingModel) {
		return MilvusVectorStore.builder(milvusClient, embeddingModel)
				.collectionName("test_vector_store")
				.databaseName("default")
				.indexType(IndexType.IVF_FLAT)
				.metricType(MetricType.COSINE)
				.batchingStrategy(new TokenCountBatchingStrategy())
				.initializeSchema(true)
				.build();
	}

	@Bean
	public MilvusServiceClient milvusClient() {
		return new MilvusServiceClient(ConnectParam.newBuilder()
			.withAuthorization("minioadmin", "minioadmin")
			.withUri(milvusContainer.getEndpoint())
			.build());
	}
```

## 메타데이터 필터링 {#_metadata_filtering}

Milvus 저장소와 함께 범용적이고 이식 가능한 [메타데이터 필터](../../rag/vector-store/filters.md)를 활용할 수 있습니다.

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
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
이러한 필터 표현식은 그에 상응하는 Milvus 필터로 변환됩니다.
:::

::: info
검색 결과에서 메타데이터를 다시 읽어올 때, 숫자 값은 Gson을 사용하여 역직렬화됩니다.
정수 값은 `Long`으로 반환되고 소수 값은 `Double`로 반환됩니다.
정수 메타데이터 필드를 `Double`로 직접 캐스팅하는 코드가 있다면 `Long` 또는 상위 타입인 `Number`를 사용하도록 수정해야 합니다.
:::

## MilvusSearchRequest 사용하기 {#_using_milvussearchrequest}

MilvusSearchRequest는 SearchRequest를 확장하여 네이티브 표현식(native expressions) 및 검색 파라미터 JSON과 같은 Milvus 전용 검색 파라미터를 사용할 수 있도록 지원합니다.

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .similarityThreshold(0.7)
    .nativeExpression("metadata[\"age\"] > 30") // 둘 다 설정된 경우 filterExpression을 재정의(override)함
    .filterExpression("age <= 30") // nativeExpression이 설정된 경우 무시됨
    .searchParamsJson("{\"nprobe\":128}")
    .build();
List results = vectorStore.similaritySearch(request);
```

이를 통해 Milvus 전용 검색 기능을 사용할 때 더 큰 유연성을 확보할 수 있습니다.

## `MilvusSearchRequest`에서 `nativeExpression` 및 `searchParamsJson`의 중요성 {#_importance_of_nativeexpression_and_searchparamsjson_in_milvussearchrequest}

이 두 파라미터는 Milvus 검색 정확도를 높이고 최적의 쿼리 성능을 보장합니다:

**nativeExpression**: Milvus의 네이티브 필터링 표현식을 사용하여 추가적인 필터링 기능을 활성화합니다.
[Milvus 필터링](https://milvus.io/docs/boolean.md)

예제:

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .nativeExpression("metadata['category'] == 'science'")
    .build();
```

**searchParamsJson**: Milvus의 기본 인덱스인 IVF_FLAT을 사용할 때 검색 동작을 튜닝하는 데 필수적입니다.
[Milvus 벡터 인덱스](https://milvus.io/docs/index.md?tab=floating)

기본적으로 `IVF_FLAT`은 정확한 결과를 얻기 위해 `nprobe`를 설정해야 합니다.
지정하지 않으면 `nprobe`의 기본값은 `1`이 되며, 이는 재현율(recall) 저하를 유발하거나 검색 결과가 전혀 나오지 않는 문제를 일으킬 수 있습니다.

예제:

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .searchParamsJson("{\"nprobe\":128}")
    .build();
```

`nativeExpression`을 사용하면 고급 필터링이 가능하며, `searchParamsJson`을 사용하면 낮은 기본 `nprobe` 값으로 인해 검색이 제대로 수행되지 않는 현상을 방지할 수 있습니다.

## Milvus VectorStore 프로퍼티 {#milvus-properties}

Spring Boot 구성에서 다음 프로퍼티를 사용하여 Milvus 벡터 저장소를 커스터마이즈할 수 있습니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.vectorstore.milvus.database-name | 사용할 Milvus 데이터베이스의 이름입니다. | default |
| spring.ai.vectorstore.milvus.collection-name | 벡터를 저장할 Milvus 컬렉션 이름입니다. | vector_store |
| spring.ai.vectorstore.milvus.partition-name | 삽입, 삭제, 검색 작업의 범위를 지정하는 데 사용되는 기존 Milvus 파티션 이름입니다. 설정하지 않거나 비워둘 경우 Milvus 기본 동작이 적용됩니다. | - |
| spring.ai.vectorstore.milvus.initialize-schema | Milvus 백엔드 초기화 여부입니다. | false |
| spring.ai.vectorstore.milvus.embedding-dimension | Milvus 컬렉션에 저장될 벡터의 차원 수입니다. | 1536 |
| spring.ai.vectorstore.milvus.index-type | Milvus 컬렉션을 위해 생성할 인덱스 타입입니다. | IVF_FLAT |
| spring.ai.vectorstore.milvus.metric-type | Milvus 컬렉션에 사용할 메트릭 타입입니다. | COSINE |
| spring.ai.vectorstore.milvus.index-parameters | Milvus 컬렉션에 사용할 인덱스 파라미터입니다. | {"nlist":1024} |
| spring.ai.vectorstore.milvus.id-field-name | 컬렉션의 ID 필드 이름입니다. | doc_id |
| spring.ai.vectorstore.milvus.auto-id | ID 필드에 auto-id를 사용할지 여부를 나타내는 불리언 플래그입니다. | false |
| spring.ai.vectorstore.milvus.content-field-name | 컬렉션의 콘텐츠 필드 이름입니다. | content |
| spring.ai.vectorstore.milvus.metadata-field-name | 컬렉션의 메타데이터 필드 이름입니다. | metadata |
| spring.ai.vectorstore.milvus.embedding-field-name | 컬렉션의 임베딩 필드 이름입니다. | embedding |
| spring.ai.vectorstore.milvus.client.host | 호스트의 이름 또는 주소입니다. | localhost |
| spring.ai.vectorstore.milvus.client.port | 연결 포트입니다. | 19530 |
| spring.ai.vectorstore.milvus.client.uri | Milvus 인스턴스의 URI입니다. | - |
| spring.ai.vectorstore.milvus.client.token | 식별 및 인증 목적으로 사용되는 토큰 키입니다. | - |
| spring.ai.vectorstore.milvus.client.connect-timeout-ms | 클라이언트 채널의 연결 타임아웃 값입니다. 타임아웃 값은 0보다 커야 합니다. | 10000 |
| spring.ai.vectorstore.milvus.client.keep-alive-time-ms | 클라이언트 채널의 keep-alive 시간 값입니다. keep-alive 값은 0보다 커야 합니다. | 55000 |
| spring.ai.vectorstore.milvus.client.keep-alive-timeout-ms | 클라이언트 채널의 keep-alive 타임아웃 값입니다. 타임아웃 값은 0보다 커야 합니다. | 20000 |
| spring.ai.vectorstore.milvus.client.rpc-deadline-ms | 서버의 응답을 대기할 최대 시간(데드라인)입니다. 데드라인을 설정하면 네트워크 변동으로 인해 일시적인 빠른 RPC 실패가 발생할 때 클라이언트가 대기합니다. 데드라인 값은 0 이상이어야 합니다. | 0 |
| spring.ai.vectorstore.milvus.client.client-key-path | TLS 양방향 인증을 위한 client.key 경로이며, "secure"가 true일 때만 적용됩니다. | - |
| spring.ai.vectorstore.milvus.client.client-pem-path | TLS 양방향 인증을 위한 client.pem 경로이며, "secure"가 true일 때만 적용됩니다. | - |
| spring.ai.vectorstore.milvus.client.ca-pem-path | TLS 양방향 인증을 위한 ca.pem 경로이며, "secure"가 true일 때만 적용됩니다. | - |
| spring.ai.vectorstore.milvus.client.server-pem-path | TLS 단방향 인증을 위한 server.pem 경로이며, "secure"가 true일 때만 적용됩니다. | - |
| spring.ai.vectorstore.milvus.client.server-name | SSL 호스트 이름 검증을 위한 대상 이름 재정의를 설정하며, "secure"가 True일 때만 적용됩니다. 참고: 이 값은 grpc.ssl_target_name_override로 전달됩니다. | - |
| spring.ai.vectorstore.milvus.client.secure | 이 연결에 대한 보안 인가를 활성화하며, TLS를 활성화하려면 True로 설정합니다. | false |
| spring.ai.vectorstore.milvus.client.idle-timeout-ms | 클라이언트 채널의 유휴(idle) 타임아웃 값입니다. 타임아웃 값은 0보다 커야 합니다. | 24h |
| spring.ai.vectorstore.milvus.client.username | 이 연결에 사용할 사용자 이름입니다. | root |
| spring.ai.vectorstore.milvus.client.password | 이 연결에 사용할 비밀번호입니다. | milvus |

## Milvus Store 시작하기 {#_starting_milvus_store}

Milvus를 로컬에서 실행하려면 Milvus 문서의 [Docker Compose로 Milvus 실행하기](https://milvus.io/docs/install_standalone-docker-compose.md) 가이드를 따르세요.
그러면 Milvus가 포트 `19530`에서 수신 대기하며, 이는 `spring.ai.vectorstore.milvus.client.port`의 기본값입니다.

## 문제 해결 {#_troubleshooting}

Docker에서 리소스 부족 관련 문제가 발생하는 경우 다음 명령을 실행하세요:

```bash
docker system prune --all --force --volumes
```

## 네이티브 클라이언트 접근하기 {#_accessing_the_native_client}

Milvus Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Milvus 클라이언트(`MilvusServiceClient`)에 접근할 수 있는 경로를 제공합니다:

```java
MilvusVectorStore vectorStore = context.getBean(MilvusVectorStore.class);
Optional<MilvusServiceClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MilvusServiceClient client = nativeClient.get();
    // Milvus 전용 작업에 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Milvus 전용 기능 및 작업에 접근할 수 있습니다.