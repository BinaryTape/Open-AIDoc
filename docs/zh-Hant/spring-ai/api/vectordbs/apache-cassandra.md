# Apache Cassandra 向量存儲庫

本節將引導你設定 `CassandraVectorStore` 以儲存文件嵌入向量 (document embeddings) 並執行相似度搜尋。

## 什麼是 Apache Cassandra？ {#_what_is_apache_cassandra}

[Apache Cassandra®](https://cassandra.apache.org) 是一個真正的開源分散式資料庫，以線性擴充能力、經實證的容錯能力與低延遲著稱，是處理關鍵任務事務資料的理想平台。

其向量相似度搜尋（VSS）以 JVector 程式庫為基礎，可確保同級最佳的效能與相關性。

在 Apache Cassandra 中進行向量搜尋非常簡單：

```sql
SELECT content FROM table ORDER BY content_vector ANN OF query_embedding;
```

更多相關文件可於[此處](https://cassandra.apache.org/doc/latest/cassandra/getting-started/vector-search-quickstart.html)閱讀。

此 Spring AI 向量存儲庫專為全新的 RAG 應用程式而設計，同時也能直接改裝套用於現有的資料與資料表之上。

該存儲庫亦可用於現有資料庫中的非 RAG 使用案例，例如語意搜尋、地理鄰近搜尋等。

存儲庫會依據其配置，視需要自動建立或增強架構。若你不希望修改架構，請在配置存儲庫時設定 `initializeSchema`。

當使用 spring-boot-autoconfigure 時，依據 Spring Boot 標準，`initializeSchema` 預設為 `false`，你必須在 `application.properties` 檔案中設定 `…initialize-schema=true` 以明確選擇啟用架構建立／修改。

## 什麼是 JVector？ {#_what_is_jvector}

[JVector](https://github.com/jbellis/jvector) 是一個純 Java 嵌入式向量搜尋引擎。

它在眾多 HNSW 向量相似度搜尋實作中脫穎而出，其優勢包括：

- 演算法層面的高速。JVector 採用受 DiskANN 及相關研究啟發的最先進圖形演算法，提供高召回率與低延遲。
- 實作層面的高速。JVector 使用 Panama SIMD API 來加速索引建構與查詢。
- 記憶體使用高效。JVector 使用乘積量化 (product quantization) 壓縮向量，使它們在搜尋期間能常駐於記憶體中。
- 磁碟感知。JVector 的磁碟配置設計可在查詢時執行最少必要的 IOPS。
- 並行能力。索引建構可線性擴充至至少 32 個執行緒。執行緒加倍，建置時間減半。
- 增量處理。邊建置索引即可邊進行查詢。新增向量與能在搜尋結果中找到該向量之間毫無延遲。
- 易於嵌入。API 由在生產環境中使用的人員設計，易於嵌入整合。

## 先決條件 {#_prerequisites}

1. 一個用於計算文件嵌入向量的 `EmbeddingModel` 執行個體。這通常會配置為 Spring Bean。有幾種可用的選項：

   - `Transformers Embedding` - 在本機環境中計算嵌入向量。預設透過 ONNX 以及 all-MiniLM-L6-v2 Sentence Transformers。開箱即用。
   - 若你想使用 OpenAI 的 Embeddings - 使用 OpenAI 的嵌入端點。你需要在 [OpenAI Signup](https://platform.openai.com/signup) 註冊帳戶，並在 [API Keys](https://platform.openai.com/account/api-keys) 產生 api-key 權杖。
   - 還有更多選擇，請參閱 `Embeddings API` 文件。

2. 一個 Apache Cassandra 執行個體，版本需為 5.0-beta1 以上

   1. [自行設定快速入門指南](https://cassandra.apache.org/_/quickstart.html)
   2. 若需要代管方案，[Astra DB](https://astra.datastax.com/) 提供了充裕的免費層級方案。

## 相依性 {#_dependencies}

::: info
Spring AI 的自動配置、入門模組（starter modules）的構件名稱發生了重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

::: tip
對於相依性管理，建議使用 Spring AI BOM，如[相依性管理](../../getting-started.md#dependency-management)一節所述。
:::

將以下相依性新增至你的專案中：

- 僅需 Cassandra 向量存儲庫：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-cassandra-store</artifactId>
</dependency>
```

- 或者，包含 RAG 應用程式所需的一切（使用預設的 ONNX Embedding Model）：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-cassandra</artifactId>
</dependency>
```

## 配置屬性 {#_configuration_properties}

你可以在 Spring Boot 配置中使用以下屬性來自訂 Apache Cassandra 向量存儲庫。

| 屬性 | 預設值 |
| --- | --- |
| `spring.ai.vectorstore.cassandra.keyspace` | springframework |
| `spring.ai.vectorstore.cassandra.table` | ai_vector_store |
| `spring.ai.vectorstore.cassandra.initialize-schema` | false |
| `spring.ai.vectorstore.cassandra.index-name` |  |
| `spring.ai.vectorstore.cassandra.content-column-name` | content |
| `spring.ai.vectorstore.cassandra.embedding-column-name` | embedding |
| `spring.ai.vectorstore.cassandra.fixed-thread-pool-executor-size` | 16 |

## 用法 {#_usage}

### 基本用法 {#_basic_usage}

建立一個 `CassandraVectorStore` 執行個體作為 Spring Bean：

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

取得向量存儲庫執行個體後，你就可以新增文件並執行搜尋：

```java
// 新增文件
vectorStore.add(List.of(
    new Document("1", "content1", Map.of("key1", "value1")),
    new Document("2", "content2", Map.of("key2", "value2"))
));

// 使用篩選器進行搜尋
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder().query("search text")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("metadata.key1 == 'value1'")
        .build()
);
```

### 進階配置 {#_advanced_configuration}

對於更複雜的使用案例，你可以在 Spring Bean 中配置額外設定：

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("my_keyspace")
        .table("my_vectors")
        // 配置主鍵
        .partitionKeys(List.of(
            new SchemaColumn("id", DataTypes.TEXT),
            new SchemaColumn("category", DataTypes.TEXT)
        ))
        .clusteringKeys(List.of(
            new SchemaColumn("timestamp", DataTypes.TIMESTAMP)
        ))
        // 新增中繼資料欄位與選用索引
        .addMetadataColumns(
            new SchemaColumn("category", DataTypes.TEXT, SchemaColumnTags.INDEXED),
            new SchemaColumn("score", DataTypes.DOUBLE)
        )
        // 自訂欄位名稱
        .contentColumnName("text")
        .embeddingColumnName("vector")
        // 效能調校
        .fixedThreadPoolExecutorSize(32)
        // 架構管理
        .initializeSchema(true)
        // 自訂批次策略
        .batchingStrategy(new TokenCountBatchingStrategy())
        .build();
}
```

### 連線配置 {#_connection_configuration}

有兩種方法可以配置與 Cassandra 的連線：

- 使用注入的 CqlSession（建議）：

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

- 直接在 builder 中使用連線詳細資訊：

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

### 中繼資料篩選 {#_metadata_filtering}

你可以搭配 CassandraVectorStore 運用通用、可攜的中繼資料篩選器。中繼資料欄位若要可供搜尋，必須為主鍵或建立了 SAI 索引。若要為非主鍵欄位建立索引，請使用 `SchemaColumnTags.INDEXED` 配置該中繼資料欄位。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder().query("The World")
        .topK(5)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或是透過程式化方式使用運算式 DSL：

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

可攜的篩選運算式會自動轉換為 [CQL 查詢](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/index.html)。

## 進階範例：基於維基百科資料集的向量存儲庫 {#_advanced_example_vector_store_on_top_of_wikipedia_dataset}

以下範例示範如何在現有架構上使用此存儲庫。在此我們使用來自 [github.com/datastax-labs/colbert-wikipedia-data](https://github.com/datastax-labs/colbert-wikipedia-data) 專案的架構，該專案隨附已預先完成向量化的完整維基百科資料集。

首先，在 Cassandra 資料庫中建立架構：

```bash
wget https://s.apache.org/colbert-wikipedia-schema-cql -O colbert-wikipedia-schema.cql
cqlsh -f colbert-wikipedia-schema.cql
```

接著使用 builder 模式配置存儲庫：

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
    // 預設為 ONNX all-MiniLM-L6-v2，這正是我們所需的
    return new TransformersEmbeddingModel();
}
```

### 載入完整的維基百科資料集 {#_loading_the_complete_wikipedia_dataset}

若要載入完整的維基百科資料集：

1. 從 [s.apache.org/simplewiki-sstable-tar](https://s.apache.org/simplewiki-sstable-tar) 下載 `simplewiki-sstable.tar`（這需要一些時間，檔案大小達數十 GB）
2. 載入資料：

```text
tar -xf simplewiki-sstable.tar -C ${CASSANDRA_DATA}/data/wikidata/articles-*/
nodetool import wikidata articles ${CASSANDRA_DATA}/data/wikidata/articles-*/
```

::: info
- 若此資料表中已有現有資料，請在執行 `tar` 時檢查 tarball 的檔案不會覆蓋現有的 sstable。
- 除了 `nodetool import` 之外，另一種替代方法是直接重新啟動 Cassandra。
- 若索引出現任何失敗，將會自動重建。
:::

## 存取原生用戶端 {#_accessing_the_native_client}

Cassandra 向量存儲庫實作透過 `getNativeClient()` 方法提供對底層原生 Cassandra 用戶端（`CqlSession`）的存取：

```java
CassandraVectorStore vectorStore = context.getBean(CassandraVectorStore.class);
Optional<CqlSession> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    CqlSession session = nativeClient.get();
    // 使用原生用戶端執行 Cassandra 特定的操作
}
```

原生用戶端可讓你有權存取可能未透過 `VectorStore` 介面公開的 Cassandra 特定功能與操作。