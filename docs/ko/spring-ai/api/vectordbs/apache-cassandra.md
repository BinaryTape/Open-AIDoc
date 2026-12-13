# Apache Cassandra 벡터 스토어

이 섹션에서는 문서 임베딩(embedding)을 저장하고 유사도 검색(similarity search)을 수행하기 위해 `CassandraVectorStore`를 설정하는 방법을 안내합니다.

## Apache Cassandra란 무엇인가요? {#_what_is_apache_cassandra}

[Apache Cassandra®](https://cassandra.apache.org)는 선형적인 확장성(linear scalability), 검증된 내결함성(fault-tolerance) 및 짧은 지연 시간(low latency)으로 잘 알려진 진정한 오픈 소스 분산 데이터베이스로, 미션 크리티컬한 트랜잭션 데이터에 이상적인 플랫폼입니다.

Cassandra의 벡터 유사도 검색(Vector Similarity Search, VSS)은 동급 최고의 성능과 관련성을 보장하는 JVector 라이브러리를 기반으로 합니다.

Apache Cassandra에서의 벡터 검색은 다음과 같이 간단하게 수행할 수 있습니다.

```sql
SELECT content FROM table ORDER BY content_vector ANN OF query_embedding;
```

자세한 문서는 [여기](https://cassandra.apache.org/doc/latest/cassandra/getting-started/vector-search-quickstart.html)에서 확인할 수 있습니다.

이 Spring AI 벡터 스토어는 완전히 새로운 RAG 애플리케이션뿐만 아니라 기존 데이터 및 테이블 위에 소급 적용하여 사용할 수 있도록 설계되었습니다.

또한 기존 데이터베이스에서 시맨틱 검색(semantic search), 지리적 근접 검색(geo-proximity search) 등 비 RAG 유스케이스에도 이 스토어를 활용할 수 있습니다.

스토어는 설정에 따라 필요한 스키마를 자동으로 생성하거나 개선합니다. 스키마 수정을 원하지 않는 경우 `initializeSchema`를 설정하여 비활성화할 수 있습니다.

`spring-boot-autoconfigure`를 사용하는 경우 Spring Boot 표준에 따라 `initializeSchema`는 기본적으로 `false`로 설정되며, 스키마 생성/수정을 활성화하려면 `application.properties` 파일에 `…initialize-schema=true`를 명시적으로 설정해야 합니다.

## JVector란 무엇인가요? {#_what_is_jvector}

[JVector](https://github.com/jbellis/jvector)는 순수 Java 기반의 임베디드 벡터 검색 엔진입니다.

다른 HNSW 벡터 유사도 검색 구현체와 비교하여 다음과 같은 차별점을 가집니다.

- **알고리즘적 속도:** JVector는 DiskANN 및 관련 연구에서 영감을 받은 최첨단 그래프 알고리즘을 사용하여 높은 재현율(recall)과 짧은 지연 시간을 제공합니다.
- **구현적 속도:** JVector는 Panama SIMD API를 활용하여 인덱스 빌드 및 쿼리 속도를 가속합니다.
- **메모리 효율성:** JVector는 검색 중에 벡터가 메모리에 유지될 수 있도록 프로덕트 양자화(product quantization)를 사용하여 벡터를 압축합니다.
- **디스크 인식(Disk-aware):** JVector의 디스크 레이아웃은 쿼리 시 최소한의 IOPS만 발생하도록 설계되었습니다.
- **동시성:** 인덱스 빌드는 최소 32개 스레드까지 선형적으로 확장됩니다. 스레드를 2배로 늘리면 빌드 시간이 절반으로 단축됩니다.
- **점진적(Incremental):** 인덱스를 구축하는 동안에도 쿼리를 실행할 수 있습니다. 벡터를 추가한 후 검색 결과에서 조회될 때까지 지연이 발생하지 않습니다.
- **손쉬운 임베딩:** 프로덕션 환경에서 직접 사용하는 엔지니어들이 개발하여 쉽게 임베딩할 수 있도록 설계된 API를 제공합니다.

## 사전 요구 사항 {#_prerequisites}

1. 문서 임베딩을 계산하기 위한 `EmbeddingModel` 인스턴스. 일반적으로 Spring Bean으로 구성됩니다. 다음과 같은 여러 옵션을 사용할 수 있습니다:

   - `Transformers Embedding` - 로컬 환경에서 임베딩을 계산합니다. 기본값은 ONNX 및 all-MiniLM-L6-v2 Sentence Transformers를 사용하는 것입니다. 별도 설정 없이 바로 동작합니다.
   - OpenAI 임베딩을 사용하려는 경우 - OpenAI 임베딩 엔드포인트를 사용합니다. [OpenAI Signup](https://platform.openai.com/signup)에서 계정을 생성하고 [API Keys](https://platform.openai.com/account/api-keys)에서 API 키 토큰을 생성해야 합니다.
   - 더 많은 선택지는 `Embeddings API` 문서를 참조하세요.

2. 5.0-beta1 이상 버전의 Apache Cassandra 인스턴스

   1. [DIY 빠른 시작](https://cassandra.apache.org/_/quickstart.html)
   2. 관리형 서비스를 원하는 경우, [Astra DB](https://astra.datastax.com/)에서 넉넉한 무료 티어를 제공합니다.

## 의존성 {#_dependencies}

::: info
Spring AI의 자동 구성(auto-configuration) 및 스타터 모듈의 아티팩트 이름에 상당한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

::: tip
의존성 관리를 위해 [의존성 관리](../../getting-started.md#dependency-management) 섹션에 설명된 대로 Spring AI BOM을 사용하는 것을 권장합니다.
:::

프로젝트에 다음 의존성을 추가하세요:

- Cassandra 벡터 스토어만 사용하는 경우:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-cassandra-store</artifactId>
</dependency>
```

- 또는 RAG 애플리케이션에 필요한 모든 것을 포함하려는 경우(기본 ONNX Embedding Model 사용):

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-cassandra</artifactId>
</dependency>
```

## 환경설정 속성 {#_configuration_properties}

Spring Boot 구성에서 다음 속성을 사용하여 Apache Cassandra 벡터 스토어를 커스터마이즈할 수 있습니다.

| Property | Default Value |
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

`CassandraVectorStore` 인스턴스를 Spring Bean으로 생성합니다:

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

벡터 스토어 인스턴스가 준비되면 문서를 추가하고 검색을 수행할 수 있습니다:

```java
// 문서 추가
vectorStore.add(List.of(
    new Document("1", "content1", Map.of("key1", "value1")),
    new Document("2", "content2", Map.of("key2", "value2"))
));

// 필터를 사용한 검색
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder().query("search text")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("metadata.key1 == 'value1'")
        .build()
);
```

### 고급 구성 {#_advanced_configuration}

더 복잡한 유스케이스의 경우 Spring Bean에서 추가 설정을 구성할 수 있습니다:

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("my_keyspace")
        .table("my_vectors")
        // 기본 키 구성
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

Cassandra 연결을 구성하는 방법에는 두 가지가 있습니다:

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

`CassandraVectorStore`에서 범용적이고 이식 가능한 메타데이터 필터를 활용할 수 있습니다. 메타데이터 컬럼을 검색 가능하게 만들려면 기본 키이거나 SAI(Storage-Attached Indexing) 인덱스가 생성되어 있어야 합니다. 기본 키가 아닌 컬럼을 인덱싱하려면 메타데이터 컬럼을 `SchemaColumnTags.INDEXED`로 구성하세요.

예를 들어, 텍스트 표현식 언어를 사용할 수 있습니다:

```java
vectorStore.similaritySearch(
    SearchRequest.builder().query("The World")
        .topK(5)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

또는 표현식 DSL을 사용하여 프로그래밍 방식으로 작성할 수도 있습니다:

```java
Filter.Expression f = new FilterExpressionBuilder()
    .and(
        f.in("country", "UK", "NL"),
        f.gte("year", 2020)
    ).build();

vectorStore.similaritySearch(
    SearchRequest.builder().query("The World")
        .topK(5)
        .filterExpression(f).build());
```

이러한 이식 가능한 필터 표현식은 [CQL 쿼리](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/index.html)로 자동 변환됩니다.

## 고급 예제: Wikipedia 데이터셋 기반 벡터 스토어 {#_advanced_example_vector_store_on_top_of_wikipedia_dataset}

다음 예제는 기존 스키마에서 스토어를 사용하는 방법을 보여줍니다. 여기서는 전체 위키백과 데이터셋이 미리 벡터화되어 제공되는 [github.com/datastax-labs/colbert-wikipedia-data](https://github.com/datastax-labs/colbert-wikipedia-data) 프로젝트의 스키마를 사용합니다.

먼저 Cassandra 데이터베이스에 스키마를 생성합니다:

```bash
wget https://s.apache.org/colbert-wikipedia-schema-cql -O colbert-wikipedia-schema.cql
cqlsh -f colbert-wikipedia-schema.cql
```

그런 다음 빌더 패턴을 사용하여 스토어를 구성합니다:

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

    return CassandraVectorStore.builder()
        .session(session)
        .embeddingModel(embeddingModel)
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
    // 기본값은 ONNX all-MiniLM-L6-v2이며 우리가 원하는 설정입니다
    return new TransformersEmbeddingModel();
}
```

### 전체 Wikipedia 데이터셋 로드 {#_loading_the_complete_wikipedia_dataset}

전체 위키백과 데이터셋을 로드하려면:

1. [s.apache.org/simplewiki-sstable-tar](https://s.apache.org/simplewiki-sstable-tar)에서 `simplewiki-sstable.tar`를 다운로드합니다 (파일 크기가 수십 GB에 달하므로 시간이 다소 걸립니다).
2. 데이터를 로드합니다:

```text
tar -xf simplewiki-sstable.tar -C ${CASSANDRA_DATA}/data/wikidata/articles-*/
nodetool import wikidata articles ${CASSANDRA_DATA}/data/wikidata/articles-*/
```

::: info
- 이 테이블에 기존 데이터가 있는 경우, `tar` 압축을 해제할 때 타르볼 파일이 기존 sstable을 덮어쓰지 않는지 확인하세요.
- `nodetool import` 대신 Cassandra를 재시작하는 방법도 있습니다.
- 인덱스에 문제가 발생하는 경우 자동으로 다시 빌드됩니다.
:::

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Cassandra 벡터 스토어 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Cassandra 클라이언트(`CqlSession`)에 대한 접근을 제공합니다:

```java
CassandraVectorStore vectorStore = context.getBean(CassandraVectorStore.class);
Optional<CqlSession> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    CqlSession session = nativeClient.get();
    // Cassandra 전용 작업을 위해 네이티브 클라이언트 사용
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Cassandra 고유의 기능 및 작업에 접근할 수 있습니다.