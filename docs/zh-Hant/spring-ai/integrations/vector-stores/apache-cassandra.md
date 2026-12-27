# Apache Cassandra 向量存放庫

本節將逐步引導你設定 `CassandraVectorStore`，以儲存文件嵌入（document embeddings）並執行相似度搜尋。

## 什麼是 Apache Cassandra？ {#_what_is_apache_cassandra}

[Apache Cassandra®](https://cassandra.apache.org) 是一個真正的開源分散式資料庫，以線性擴充能力、久經考驗的容錯能力和低延遲聞名，使其成為關鍵任務交易資料的理想平台。

其向量相似度搜尋（Vector Similarity Search，VSS）是以 JVector 程式庫為基礎，確保提供同級最佳的效能與相關性。

在 Apache Cassandra 中進行向量搜尋非常簡單：

```sql
SELECT content FROM table ORDER BY content_vector ANN OF query_embedding;
```

如需更多相關文件，可參閱[此處](https://cassandra.apache.org/doc/latest/cassandra/getting-started/vector-search-quickstart.html)。

此 Spring AI 向量存放庫專為全新的 RAG 應用程式設計，同時也能直接改裝套用在現有的資料與資料表之上。

該存放庫也可以用於現有資料庫中的非 RAG 使用案例，例如語意搜尋、地理鄰近搜尋等。

存放庫會根據其配置，自動視需要建立或擴充結構結構（schema）。
如果你不想修改架構，請在配置存放庫時設定 `initializeSchema`。

當使用 spring-boot-autoconfigure 時，根據 Spring Boot 標準，`initializeSchema` 預設為 `false`，你必須在 `application.properties` 檔案中設定 `…initialize-schema=true` 來選擇啟用結構結構的建立／修改。

## 什麼是 JVector？ {#_what_is_jvector}

[JVector](https://github.com/jbellis/jvector) 是一個純 Java 的嵌入式向量搜尋引擎。

與其他 HNSW 向量相似度搜尋實作相比，其優勢在於：

- 演算法迅速。
  JVector 使用受 DiskANN 和相關研究啟發的尖端圖形演算法，提供高召回率與低延遲。
- 實作高效。
  JVector 使用 Panama SIMD API 來加速索引建置與查詢。
- 記憶體效率高。
  JVector 使用乘積量化（product quantization）壓縮向量，使其在搜尋期間能保留在記憶體中。
- 磁碟感知。
  JVector 的磁碟配置設計旨在查詢時執行最低限度所需的 IOPS。
- 並行能力。
  索引建置可線性擴充至至少 32 個執行緒。
  執行緒加倍，建置時間減半。
- 增量支援。
  在建置索引的同時即可對其進行查詢。
  新增向量到能夠在搜尋結果中找到該向量之間沒有延遲。
- 易於嵌入。
  由在生產環境中使用的人員設計，API 極易嵌入。

## 先決條件 {#_prerequisites}

1. 用於計算文件嵌入的 `EmbeddingModel` 執行個體。
   這通常配置為 Spring Bean。
   有幾種可用選項：

   - `Transformers Embedding` - 在本機環境中計算嵌入向量。
     預設透過 ONNX 和 all-MiniLM-L6-v2 Sentence Transformers。
     開箱即用。
   - 如果你想使用 OpenAI 的 Embeddings - 請使用 OpenAI 嵌入端點。
     你需要在 [OpenAI 註冊頁面](https://platform.openai.com/signup)建立帳戶，並在 [API 金鑰](https://platform.openai.com/account/api-keys)產生 api-key 權杖。
   - 還有更多選擇，請參閱 `Embeddings API` 文件。

2. Apache Cassandra 執行個體，版本需為 5.0-beta1 以上

   1. [DIY 快速入門](https://cassandra.apache.org/_/quickstart.html)
   2. 託管服務方面，[Astra DB](https://astra.datastax.com/) 提供相當優渥的免費層級方案。

## 相依性 {#_dependencies}

::: tip
在相依性管理方面，建議使用 Spring AI BOM，詳情請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節。
:::

將以下相依性新增至你的專案中：

- 僅需 Cassandra 向量存放庫：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-cassandra-store</artifactId>
</dependency>
```

- 或者，若需要該存放庫及其 `CqlSession` 的 Spring Boot 自動配置：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-cassandra</artifactId>
</dependency>
```

Starter 並不包含嵌入模型。
請新增其中一個 [EmbeddingModel](../../models/embeddings.md#available-implementations) 實作，例如用於本機 ONNX all-MiniLM-L6-v2 模型的 `spring-ai-starter-model-transformers`。

## 配置屬性 {#_configuration_properties}

你可以在 Spring Boot 配置中使用下列屬性來自訂 Apache Cassandra 向量存放庫。

| 屬性 | 預設值 |
| --- | --- |
| `spring.ai.vectorstore.cassandra.keyspace` | springframework |
| `spring.ai.vectorstore.cassandra.table` | ai_vector_store |
| `spring.ai.vectorstore.cassandra.initialize-schema` | false |
| `spring.ai.vectorstore.cassandra.index-name` |  |
| `spring.ai.vectorstore.cassandra.content-column-name` | content |
| `spring.ai.vectorstore.cassandra.embedding-column-name` | embedding |
| `spring.ai.vectorstore.cassandra.fixed-thread-pool-executor-size` | 16 |

## 使用方式 {#_usage}

### 基本用法 {#_basic_usage}

將 CassandraVectorStore 執行個體建立為 Spring Bean：

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("my_keyspace")
        .table("my_vectors")
        // 元資料鍵值僅在配置為欄位時才會被儲存且可供篩選
        .addMetadataColumns(new SchemaColumn("key1", DataTypes.TEXT, SchemaColumnTags.INDEXED))
        .build();
}
```

取得向量存放庫執行個體後，你就可以新增文件並執行搜尋：

```java
// 新增文件
vectorStore.add(List.of(
    new Document("1", "content1", Map.of("key1", "value1")),
    new Document("2", "content2", Map.of("key2", "value2"))
));

// 帶篩選條件搜尋
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder().query("search text")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("key1 == 'value1'")
        .build()
);
```

### 進階配置 {#_advanced_configuration}

對於更複雜的使用案例，你可以在 Spring Bean 中配置其他設定：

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
        // 新增元資料欄位並自訂是否建立索引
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

有兩種方式可以配置與 Cassandra 的連線：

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

### 元資料篩選 {#_metadata_filtering}

你可以將通用且可移植的元資料篩選器與 CassandraVectorStore 搭配使用。
元資料欄位必須是主鍵或建立 SAI 索引才能進行搜尋。
若要讓非主鍵欄位建立索引，請使用 `SchemaColumnTags.INDEXED` 來配置元資料欄位。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder().query("The World")
        .topK(5)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或是以程式設計方式使用運算式 DSL：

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

可移植的篩選運算式會自動轉換為 [CQL 查詢](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/index.html)。

支援的運算子為 `==`、`!=`、`>`、`>=`、`<`、`<=` 和 `in`，並結合 `&&` 與 `||`。
其他運算子（例如 `nin` 和 `not`）將會拋出 `UnsupportedOperationException`。

## 進階範例：以 Wikipedia 資料集為基礎的向量存放庫 {#_advanced_example_vector_store_on_top_of_wikipedia_dataset}

以下範例展示如何在現有架構上使用存放庫。
在此我們使用來自 [github.com/datastax-labs/colbert-wikipedia-data](https://github.com/datastax-labs/colbert-wikipedia-data) 專案的架構，該專案已隨附為你完成向量化的完整維基百科資料集。

首先，在 Cassandra 資料庫中建立架構：

```bash
wget https://s.apache.org/colbert-wikipedia-schema-cql -O colbert-wikipedia-schema.cql
cqlsh -f colbert-wikipedia-schema.cql
```

然後使用 builder 模式配置存放庫：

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
    // 預設為 ONNX all-MiniLM-L6-v2，這正是我們所需要的
    return new TransformersEmbeddingModel();
}
```

### 載入完整維基百科資料集 {#_loading_the_complete_wikipedia_dataset}

若要載入完整的維基百科資料集：

1. 從 [s.apache.org/simplewiki-sstable-tar](https://s.apache.org/simplewiki-sstable-tar) 下載 `simplewiki-sstable.tar`（這需要一些時間，檔案大小為數十 GB）
2. 載入資料：

```text
tar -xf simplewiki-sstable.tar -C ${CASSANDRA_DATA}/data/wikidata/articles-*/
nodetool import wikidata articles ${CASSANDRA_DATA}/data/wikidata/articles-*/
```

::: info
- 如果此資料表中已有現有資料，請在執行 `tar` 時確認 tarball 的檔案不會覆蓋現有的 sstable。
- 除了 `nodetool import` 之外，另一個方法是直接重新啟動 Cassandra。
- 如果索引出現任何失敗，系統都會自動重建。
:::

## 存取原生用戶端 {#_accessing_the_native_client}

Cassandra 向量存放庫實作透過 `getNativeClient()` 方法提供對底層原生 Cassandra 用戶端（`CqlSession`）的存取：

```java
CassandraVectorStore vectorStore = context.getBean(CassandraVectorStore.class);
Optional<CqlSession> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    CqlSession session = nativeClient.get();
    // 使用原生用戶端進行 Cassandra 專屬的操作
}
```

原生用戶端可讓你有權限存取可能未透過 `VectorStore` 介面公開的 Cassandra 特定功能與操作。