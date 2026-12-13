# Apache Cassandra 向量存储

本节将指导你设置 `CassandraVectorStore`，以存储文档嵌入并执行相似度搜索。

## 什么是 Apache Cassandra？ {#_what_is_apache_cassandra}

[Apache Cassandra®](https://cassandra.apache.org) 是一款真正的开源分布式数据库，以线性可扩展性、久经考验的容错能力和低延迟而闻名，是关键任务事务数据的理想平台。

它的向量相似度搜索（Vector Similarity Search，简称 VSS）基于 JVector 库构建，可确保同类最优的性能与相关性。

在 Apache Cassandra 中进行向量搜索非常简单：

```sql
SELECT content FROM table ORDER BY content_vector ANN OF query_embedding;
```

有关此内容的更多文档可以在[此处](https://cassandra.apache.org/doc/latest/cassandra/getting-started/vector-search-quickstart.html)阅读。

该 Spring AI 向量存储既适用于全新构建的 RAG 应用程序，也可以直接改造并应用在现有的数据和数据表之上。

该存储还可以用于现有数据库中的非 RAG 用例，例如语义搜索、地理邻近度搜索等。

该存储会根据其配置自动创建或增强架构（schema）。如果你不希望修改架构，请使用 `initializeSchema` 来配置该存储。

按照 Spring Boot 标准，使用 spring-boot-autoconfigure 时 `initializeSchema` 默认值为 `false`，你必须在 `application.properties` 文件中设置 `…initialize-schema=true` 来显式启用架构创建/修改。

## 什么是 JVector？ {#_what_is_jvector}

[JVector](https://github.com/jbellis/jvector) 是一个纯 Java 的嵌入式向量搜索引擎。

它与其他 HNSW 向量相似度搜索实现相比脱颖而出，其特点包括：

- 算法高效。JVector 使用受 DiskANN 及相关研究启发的尖端图算法，提供高召回率和低延迟。
- 实现高效。JVector 使用 Panama SIMD API 来加速索引构建和查询。
- 内存高效。JVector 使用乘积量化压缩向量，使其能够在搜索期间保留在内存中。
- 感知磁盘。JVector 的磁盘布局经过精心设计，可在查询时将 IOPS 降至最低。
- 并发性高。索引构建至少可线性扩展至 32 个线程。线程数翻倍，构建时间减半。
- 支持增量。可以在构建索引的同时进行查询。添加向量与在搜索结果中找到它之间没有延迟。
- 易于嵌入。由在生产环境中使用它的开发者设计，API 极易于嵌入。

## 前提条件 {#_prerequisites}

1. 一个用于计算文档嵌入的 `EmbeddingModel` 实例。这通常配置为一个 Spring Bean。有几种可选方案：

   - `Transformers Embedding` - 在你的本地环境中计算嵌入。默认通过 ONNX 和 all-MiniLM-L6-v2 Sentence Transformers 进行计算。开箱即用。
   - 如果你想使用 OpenAI 的嵌入 - 使用 OpenAI 嵌入端点。你需要在 [OpenAI Signup](https://platform.openai.com/signup) 创建一个帐户，并在 [API Keys](https://platform.openai.com/account/api-keys) 生成 api-key 令牌。
   - 还有更多选择，请参阅 `Embeddings API` 文档。

2. 一个 Apache Cassandra 实例，版本为 5.0-beta1 或更高

   1. [自行搭建快速入门](https://cassandra.apache.org/_/quickstart.html)
   2. 对于托管服务，[Astra DB](https://astra.datastax.com/) 提供了充裕的免费层服务。

## 依赖项 {#_dependencies}

::: info
Spring AI 自动配置、Starter 模块的构件名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解详情。
:::

::: tip
对于依赖项管理，建议按照[依赖项管理](../../getting-started.md#dependency-management)部分中的说明使用 Spring AI BOM。
:::

将以下依赖项添加到你的项目中：

- 仅使用 Cassandra 向量存储：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-cassandra-store</artifactId>
</dependency>
```

- 或者，获取 RAG 应用程序所需的一切（使用默认的 ONNX Embedding 模型）：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-cassandra</artifactId>
</dependency>
```

## 配置属性 {#_configuration_properties}

你可以在 Spring Boot 配置中使用以下属性来自定义 Apache Cassandra 向量存储。

| 属性 | 默认值 |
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

将 CassandraVectorStore 实例创建为一个 Spring Bean：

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

获取向量存储实例后，即可添加文档并执行搜索：

```java
// 添加文档
vectorStore.add(List.of(
    new Document("1", "content1", Map.of("key1", "value1")),
    new Document("2", "content2", Map.of("key2", "value2"))
));

// 带过滤条件搜索
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder().query("search text")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("metadata.key1 == 'value1'")
        .build()
);
```

### 高级配置 {#_advanced_configuration}

对于更复杂的用例，你可以在 Spring Bean 中配置其他设置：

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("my_keyspace")
        .table("my_vectors")
        // 配置主键
        .partitionKeys(List.of(
            new SchemaColumn("id", DataTypes.TEXT),
            new SchemaColumn("category", DataTypes.TEXT)
        ))
        .clusteringKeys(List.of(
            new SchemaColumn("timestamp", DataTypes.TIMESTAMP)
        ))
        // 添加可选索引的元数据列
        .addMetadataColumns(
            new SchemaColumn("category", DataTypes.TEXT, SchemaColumnTags.INDEXED),
            new SchemaColumn("score", DataTypes.DOUBLE)
        )
        // 自定义列名
        .contentColumnName("text")
        .embeddingColumnName("vector")
        // 性能调优
        .fixedThreadPoolExecutorSize(32)
        // 架构管理
        .initializeSchema(true)
        // 自定义批处理策略
        .batchingStrategy(new TokenCountBatchingStrategy())
        .build();
}
```

### 连接配置 {#_connection_configuration}

有两种方法可以配置与 Cassandra 的连接：

- 使用注入的 CqlSession（推荐）：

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

- 直接在构建器中使用连接详细信息：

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

### 元数据过滤 {#_metadata_filtering}

你可以在 CassandraVectorStore 中使用通用且可移植的元数据过滤器。若要使元数据列可供搜索，它们必须是主键或已建立 SAI 索引。若要为非主键列建立索引，请使用 `SchemaColumnTags.INDEXED` 配置该元数据列。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder().query("The World")
        .topK(5)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或者通过程序代码使用表达式 DSL：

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

这些可移植的过滤表达式会自动转换为 [CQL 查询](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/index.html)。

## 高级示例：基于维基百科数据集的向量存储 {#_advanced_example_vector_store_on_top_of_wikipedia_dataset}

以下示例演示了如何在现有的架构上使用该存储。这里我们使用来自 [github.com/datastax-labs/colbert-wikipedia-data](https://github.com/datastax-labs/colbert-wikipedia-data) 项目的架构，该项目附带了已完全向量化准备就绪的完整维基百科数据集。

首先，在 Cassandra 数据库中创建架构：

```bash
wget https://s.apache.org/colbert-wikipedia-schema-cql -O colbert-wikipedia-schema.cql
cqlsh -f colbert-wikipedia-schema.cql
```

然后使用构建器模式配置该存储：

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
    // 默认为 ONNX all-MiniLM-L6-v2，这正是我们所需的
    return new TransformersEmbeddingModel();
}
```

### 加载完整的维基百科数据集 {#_loading_the_complete_wikipedia_dataset}

若要加载完整的维基百科数据集：

1. 从 [s.apache.org/simplewiki-sstable-tar](https://s.apache.org/simplewiki-sstable-tar) 下载 `simplewiki-sstable.tar`（这需要一段时间，文件大小有数十 GB）
2. 加载数据：

```text
tar -xf simplewiki-sstable.tar -C ${CASSANDRA_DATA}/data/wikidata/articles-*/
nodetool import wikidata articles ${CASSANDRA_DATA}/data/wikidata/articles-*/
```

::: info
- 如果此表中已有数据，在执行 `tar` 解压时请检查压缩包中的文件，确保不会覆盖现有的 sstable。
- `nodetool import` 的替代方法是直接重启 Cassandra。
- 如果索引中出现任何故障，它们都会自动重建。
:::

## 访问原生客户端 {#_accessing_the_native_client}

Cassandra 向量存储实现通过 `getNativeClient()` 方法提供对底层原生 Cassandra 客户端（`CqlSession`）的访问：

```java
CassandraVectorStore vectorStore = context.getBean(CassandraVectorStore.class);
Optional<CqlSession> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    CqlSession session = nativeClient.get();
    // 使用原生客户端执行特定于 Cassandra 的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的特定于 Cassandra 的功能和操作。