# Apache Cassandra Vector Store

이 섹션에서는 문서 임베딩을 저장하고 유사도 검색(similarity search)을 수행하기 위해 `CassandraVectorStore`를 설정하는 방법을 안내합니다.

## Apache Cassandra란 무엇인가요? {#_what_is_apache_cassandra}

[Apache Cassandra®](https://cassandra.apache.org)는 선형적 확장성(linear scalability), 검증된 내결함성(fault-tolerance), 낮은 지연 시간으로 유명한 진정한 오픈 소스 분산 데이터베이스로, 미션 크리티컬한 트랜잭션 데이터에 가장 적합한 플랫폼입니다.

Cassandra의 벡터 유사도 검색(VSS, Vector Similarity Search)은 동급 최고의 성능과 관련성을 보장하는 JVector 라이브러리를 기반으로 합니다.

Apache Cassandra에서의 벡터 검색은 다음과 같이 간단하게 수행됩니다.

```sql
SELECT content FROM table ORDER BY content_vector ANN OF query_embedding;
```

이에 대한 자세한 문서는 [여기](https://cassandra.apache.org/doc/latest/cassandra/getting-started/vector-search-quickstart.html)에서 확인할 수 있습니다.

이 Spring AI Vector Store는 새로운 RAG 애플리케이션에 적용할 수 있을 뿐만 아니라 기존 데이터와 테이블 위에 손쉽게 추가할 수 있도록 설계되었습니다.

또한 기존 데이터베이스에서 시맨틱 검색, 지리적 근접 검색 등과 같은 비 RAG(non-RAG) 사용 사례에도 이 저장소를 활용할 수 있습니다.

저장소는 설정에 따라 필요한 스키마를 자동으로 생성하거나 보강합니다.
스키마 수정을 원하지 않는 경우 `initializeSchema`를 사용하여 저장소를 구성하세요.

`spring-boot-autoconfigure`를 사용하는 경우, Spring Boot 표준에 따라 `initializeSchema`의 기본값은 `false`이므로, 스키마 생성/수정을 활성화하려면 `application.properties` 파일에 `…initialize-schema=true`를 명시적으로 설정해야 합니다.

## JVector란 무엇인가요? {#_what_is_jvector}

[JVector](https://github.com/jbellis/jvector)는 순수 Java 기반의 임베디드 벡터 검색 엔진입니다.

다른 HNSW 벡터 유사도 검색 구현체와 비교하여 다음과 같은 차별점을 가집니다.

- 알고리즘적으로 빠름(Algorithmic-fast).
  JVector는 높은 재현율(recall)과 낮은 지연 시간을 제공하는 DiskANN 및 관련 연구에서 영감을 받은 최신 그래프 알고리즘을 사용합니다.
- 구현 측면에서 빠름(Implementation-fast).
  JVector는 Panama SIMD API를 사용하여 인덱스 빌드 및 쿼리 속도를 향상합니다.
- 효율적인 메모리 사용(Memory efficient).
  JVector는 곱 양자화(product quantization)를 사용하여 벡터를 압축하므로 검색 중에도 벡터가 메모리에 상주할 수 있습니다.
- 디스크 인식(Disk-aware).
  JVector의 디스크 레이아웃은 쿼리 시 최소한의 필수 IOPS만 발생하도록 설계되었습니다.
- 동시성 지원(Concurrent).
  인덱스 빌드는 최소 32개 스레드까지 선형적으로 확장됩니다.
  스레드를 두 배로 늘리면 빌드 시간이 절반으로 줄어듭니다.
- 점진적(Incremental).
  인덱스를 빌드하는 도중에도 쿼리를 실행할 수 있습니다.
  벡터를 추가한 후 검색 결과에 반영되기까지 지연이 없습니다.
- 쉬운 임베딩(Easy to embed).
  프로덕션 환경에서 직접 사용하는 엔지니어들이 쉽게 임베딩할 수 있도록 설계한 API입니다.

## 사전 요구사항 {#_prerequisites}

1. 문서 임베딩을 계산하기 위한 `EmbeddingModel` 인스턴스.
   보통 Spring Bean으로 구성됩니다.
   다음과 같은 옵션을 사용할 수 있습니다.

   - `Transformers Embedding` - 로컬 환경에서 임베딩을 계산합니다.
     기본값은 ONNX 및 all-MiniLM-L6-v2 Sentence Transformers를 통하는 방식입니다.
     별도의 추가 설정 없이 바로 작동합니다.
   - OpenAI의 임베딩을 사용하려는 경우 - OpenAI 임베딩 엔드포인트를 사용합니다.
     [OpenAI 회원가입](https://platform.openai.com/signup)에서 계정을 생성하고 [API Keys](https://platform.openai.com/account/api-keys)에서 API 키 토큰을 발급받아야 합니다.
   - 그 외에도 많은 선택지가 있으므로 `Embeddings API` 문서를 참조하세요.

2. Apache Cassandra 5.0-beta1 이상 인스턴스

   1. [직접 설치 퀵스타트](https://cassandra.apache.org/_/quickstart.html)
   2. 매니지드 서비스의 경우 [Astra DB](https://astra.datastax.com/)에서 유용한 무료 티어를 제공합니다.

## 의존성 {#_dependencies}

::: tip
의존성 관리를 위해 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션에 설명된 대로 Spring AI BOM을 사용하는 것을 권장합니다.
:::

프로젝트에 다음 의존성을 추가하세요.

- Cassandra Vector Store만 필요한 경우:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-cassandra-store</artifactId>
</dependency>
```

- 또는 저장소 및 해당 `CqlSession`의 Spring Boot 자동 구성을 사용하는 경우:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-cassandra</artifactId>
</dependency>
```

스타터에는 임베딩 모델이 포함되어 있지 않습니다.
예를 들어 로컬 ONNX all-MiniLM-L6-v2 모델을 사용하려면 `spring-ai-starter-model-transformers`와 같은 [EmbeddingModel](../../models/embeddings.md#available-implementations) 구현체 중 하나를 추가하세요.

## 구성 속성 {#_configuration_properties}

Spring Boot 구성에서 다음 속성들을 사용하여 Apache Cassandra 벡터 저장소를 커스터마이징할 수 있습니다.

| 속성 | 기본값 |
| --- | --- |
| `spring.ai.vectorstore.cassandra.keyspace` | springframework |
| `spring.ai.vectorstore.cassandra.table` | ai_vector_store |
| `spring.ai.vectorstore.cassandra.initialize-schema` | false |
| `spring.ai.vectorstore.cassandra.index-name` |  |
| `spring.ai.vectorstore.cassandra.content-column-name` | content |
| `spring.ai.vectorstore.cassandra.embedding-column-name` | embedding |
| `spring.ai.vectorstore.cassandra.fixed-thread-pool-executor-size` | 16 |

## 사용법 {#_usage}

### 기본 사용법 {#_basic_usage}

Spring Bean으로 `CassandraVectorStore` 인스턴스를 생성합니다.

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("my_keyspace")
        .table("my_vectors")
        // 메타데이터 키는 컬럼으로 구성된 경우에만 저장되고 필터링할 수 있습니다.
        .addMetadataColumns(new SchemaColumn("key1", DataTypes.TEXT, SchemaColumnTags.INDEXED))
        .build();
}
```

벡터 저장소 인스턴스를 생성한 후에는 문서를 추가하고 검색을 수행할 수 있습니다.

```java
// 문서 추가
vectorStore.add(List.of(
    new Document("1", "content1", Map.of("key1", "value1")),
    new Document("2", "content2", Map.of("key2", "value2"))
));

// 필터와 함께 검색
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder().query("search text")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("key1 == 'value1'")
        .build()
);
```

### 고급 구성 {#_advanced_configuration}

보다 복잡한 사용 사례의 경우 Spring Bean에서 추가 설정을 구성할 수 있습니다.

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("my_keyspace")
        .table("my_vectors")
        // 기본 키(primary key) 구성
        .partitionKeys(List.of(
            new SchemaColumn("id", DataTypes.TEXT),
            new SchemaColumn("category", DataTypes.TEXT)
        ))
        .clusteringKeys(List.of(
            new SchemaColumn("timestamp", DataTypes.TIMESTAMP)
        ))
        // 인덱싱 옵션이 포함된 메타데이터 컬럼 추가
        .addMetadataColumns(
            new SchemaColumn("category", DataTypes.TEXT, SchemaColumnTags.INDEXED),
            new SchemaColumn("score", DataTypes.DOUBLE)
        )
        // 컬럼 이름 사용자 정의
        .contentColumnName("text")
        .embeddingColumnName("vector")
        // 성능 튜닝
        .fixedThreadPoolExecutorSize(32)
        // 스키마 관리
        .initializeSchema(true)
        // 커스텀 배치 전략
        .batchingStrategy(new TokenCountBatchingStrategy())
        .build();
}
```

### 연결 구성 {#_connection_configuration}

Cassandra에 대한 연결을 구성하는 방법에는 두 가지가 있습니다.

- 주입된 CqlSession 사용 (권장):

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("my_keyspace")
        .table("my_vectors")
        .build();
}
```

- 빌더에서 직접 연결 세부 정보 사용:

```java
@Bean
public VectorStore vectorStore(EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .contactPoint(new InetSocketAddress("localhost", 9042))
        .localDatacenter("datacenter1")
        .keyspace("my_keyspace")
        .build();
}
```

### 메타데이터 필터링 {#_metadata_filtering}

CassandraVectorStore에서는 범용적이고 이식 가능한 메타데이터 필터를 활용할 수 있습니다.
메타데이터 컬럼을 검색할 수 있도록 하려면 기본 키이거나 SAI(Storage-Attached Indexing)로 인덱싱되어 있어야 합니다.
기본 키가 아닌 컬럼을 인덱싱하려면 메타데이터 컬럼을 `SchemaColumnTags.INDEXED`로 구성하세요.

예를 들어 텍스트 표현식 언어를 사용할 수 있습니다.

```java
vectorStore.similaritySearch(
    SearchRequest.builder().query("The World")
        .topK(5)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

또는 표현식 DSL을 프로그래밍 방식으로 사용할 수도 있습니다.

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();
Filter.Expression f = b.and(
        b.in("country", "UK", "NL"),
        b.gte("year", 2020)
    ).build();

vectorStore.similaritySearch(
    SearchRequest.builder().query("The World")
        .topK(5)
        .filterExpression(f).build());
```

이러한 이식 가능한 필터 표현식은 자동으로 [CQL 쿼리](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/index.html)로 변환됩니다.

지원되는 연산자는 `==`, `!=`, `>`, `>=`, `<`, `<=`, `in`이며, `&&` 및 `||`와 결합하여 사용할 수 있습니다.
`nin` 및 `not`과 같은 다른 연산자는 `UnsupportedOperationException`을 발생시킵니다.

## 고급 예제: Wikipedia 데이터셋 기반의 Vector Store {#_advanced_example_vector_store_on_top_of_wikipedia_dataset}

다음 예제는 기존 스키마에서 저장소를 사용하는 방법을 보여줍니다.
여기서는 전체 Wikipedia 데이터셋이 이미 벡터화되어 제공되는 [github.com/datastax-labs/colbert-wikipedia-data](https://github.com/datastax-labs/colbert-wikipedia-data) 프로젝트의 스키마를 사용합니다.

먼저 Cassandra 데이터베이스에 스키마를 생성합니다.

```bash
wget https://s.apache.org/colbert-wikipedia-schema-cql -O colbert-wikipedia-schema.cql
cqlsh -f colbert-wikipedia-schema.cql
```

그런 다음 빌더 패턴을 사용하여 저장소를 구성합니다.

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    List<SchemaColumn> partitionColumns = List.of(
        new SchemaColumn("wiki", DataTypes.TEXT),
        new SchemaColumn("language", DataTypes.TEXT),
        new SchemaColumn("title", DataTypes.TEXT)
    );

    List<SchemaColumn> clusteringColumns = List.of(
        new SchemaColumn("chunk_no", DataTypes.INT),
        new SchemaColumn("bert_embedding_no", DataTypes.INT)
    );

    List<SchemaColumn> extraColumns = List.of(
        new SchemaColumn("revision", DataTypes.INT),
        new SchemaColumn("id", DataTypes.INT)
    );

    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("wikidata")
        .table("articles")
        .partitionKeys(partitionColumns)
        .clusteringKeys(clusteringColumns)
        .contentColumnName("body")
        .embeddingColumnName("all_minilm_l6_v2_embedding")
        .indexName("all_minilm_l6_v2_ann")
        .initializeSchema(false)
        .addMetadataColumns(extraColumns)
        .primaryKeyTranslator((List<Object> primaryKeys) -> {
            if (primaryKeys.isEmpty()) {
                return "test§¶0";
            }
            return String.format("%s§¶%s", primaryKeys.get(2), primaryKeys.get(3));
        })
        .documentIdTranslator((id) -> {
            String[] parts = id.split("§¶");
            String title = parts[0];
            int chunk_no = parts.length > 1 ? Integer.parseInt(parts[1]) : 0;
            return List.of("simplewiki", "en", title, chunk_no, 0);
        })
        .build();
}

@Bean
public EmbeddingModel embeddingModel() {
    // 기본값은 ONNX all-MiniLM-L6-v2이며, 이것이 우리가 원하는 모델입니다
    return new TransformersEmbeddingModel();
}
```

### 전체 Wikipedia 데이터셋 로드하기 {#_loading_the_complete_wikipedia_dataset}

전체 Wikipedia 데이터셋을 로드하는 방법은 다음과 같습니다.

1. [s.apache.org/simplewiki-sstable-tar](https://s.apache.org/simplewiki-sstable-tar)에서 `simplewiki-sstable.tar`를 다운로드합니다 (파일 크기가 수십 GB에 달하므로 시간이 다소 걸릴 수 있습니다).
2. 데이터를 로드합니다:

```text
tar -xf simplewiki-sstable.tar -C ${CASSANDRA_DATA}/data/wikidata/articles-*/
nodetool import wikidata articles ${CASSANDRA_DATA}/data/wikidata/articles-*/
```

::: info
- 이 테이블에 이미 기존 데이터가 있는 경우, `tar` 압축을 해제할 때 tarball의 파일이 기존 sstable을 덮어쓰지 않는지 확인하세요.
- `nodetool import` 대신 Cassandra를 단순히 재시작할 수도 있습니다.
- 인덱스에 장애가 발생하면 자동으로 다시 빌드됩니다.
:::

## 네이티브 클라이언트 접근하기 {#_accessing_the_native_client}

Cassandra Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Cassandra 클라이언트(`CqlSession`)에 대한 접근을 제공합니다.

```java
CassandraVectorStore vectorStore = context.getBean(CassandraVectorStore.class);
Optional<CqlSession> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    CqlSession session = nativeClient.get();
    // Cassandra 전용 작업을 위해 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Cassandra 고유의 기능 및 작업에 접근할 수 있습니다.