# Apache Cassandra 向量存储

本节将向你介绍如何设置 `CassandraVectorStore` 来存储文档嵌入并执行相似度搜索。

## 什么是 Apache Cassandra？ {#_what_is_apache_cassandra}

[Apache Cassandra®](https://cassandra.apache.org) 是一款名副其实的开源分布式数据库，以线性可扩展性、久经考验的容错能力和低延迟而闻名，是关键任务事务型数据的理想平台。

其向量相似度搜索 (VSS) 基于 JVector 库，可确保业界一流的性能和相关性。

在 Apache Cassandra 中执行向量搜索非常简单：

```sql
SELECT content FROM table ORDER BY content_vector ANN OF query_embedding;
```

更多关于此内容的文档可以在[此处](https://cassandra.apache.org/doc/latest/cassandra/getting-started/vector-search-quickstart.html)阅读。

此 Spring AI 向量存储既适用于全新构建的 RAG 应用程序，也可以直接改造并应用在现有的数据和表格之上。

该存储还可用于现有数据库中的非 RAG 用例，例如语义搜索、地理邻近搜索等。

该存储将根据其配置按需自动创建或扩充架构。
如果你不希望修改架构，可以通过 `initializeSchema` 配置该存储。

根据 Spring Boot 标准，使用 spring-boot-autoconfigure 时 `initializeSchema` 默认为 `false`，你必须在 `application.properties` 文件中设置 `…initialize-schema=true` 来选择启用架构的创建/修改。

## 什么是 JVector？ {#_what_is_jvector}

[JVector](https://github.com/jbellis/jvector) 是一个纯 Java 的嵌入式向量搜索引擎。

它在众多 HNSW 向量相似度搜索实现中脱颖而出，具备以下特点：

- 算法高效。
  JVector 采用受 DiskANN 和相关研究启发的尖端图算法，提供高召回率和低延迟。
- 实现高效。
  JVector 利用 Panama SIMD API 来加速索引构建和查询。
- 内存利用高效。
  JVector 使用乘积量化压缩向量，使其在搜索期间能常驻内存。
- 磁盘感知。
  JVector 的磁盘布局经过精心设计，可在查询时将 IOPS 降至最低。
- 高并发。
  索引构建可随线程数线性扩展，至少支持 32 个线程。
  线程数翻倍，构建时间减半。
- 增量构建。
  边构建索引边进行查询。
  从添加向量到能够在搜索结果中找到它之间没有任何延迟。
- 易于嵌入。
  API 专为易于嵌入而设计，出自拥有生产环境使用经验的人员之手。

## 先决条件 {#_prerequisites}

1. 用于计算文档嵌入的 `EmbeddingModel` 实例。
   这通常配置为 Spring Bean。
   有几种选项可用：

   - `Transformers Embedding` - 在本地环境中计算嵌入。
     默认使用 ONNX 和 all-MiniLM-L6-v2 Sentence Transformers。
     开箱即用。
   - 如果你想使用 OpenAI 的 Embeddings - 则使用 OpenAI 嵌入端点。
     你需要在 [OpenAI 注册页面](https://platform.openai.com/signup)创建帐户，并在 [API 密钥](https://platform.openai.com/account/api-keys)处生成 API 密钥令牌。
   - 还有更多选择，请参阅 `Embeddings API` 文档。

2. Apache Cassandra 实例，要求 5.0-beta1 及以上版本

   1. [自行搭建快速入门指南](https://cassandra.apache.org/_/quickstart.html)
   2. 托管服务方面，[Astra DB](https://astra.datastax.com/) 提供了十分可观的免费层级服务。

## 依赖项 {#_dependencies}

::: tip
对于依赖项管理，建议按照[依赖项管理](../../get-started/project-setup.md#dependency-management)小节中的说明使用 Spring AI BOM。
:::

将以下依赖项添加到你的项目中：

- 仅使用 Cassandra 向量存储：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-cassandra-store</artifactId>
</dependency>
```

- 或者，使用该存储及其 `CqlSession` 的 Spring Boot 自动配置：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-cassandra</artifactId>
</dependency>
```

该 starter 不包含嵌入模型。
请添加 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的其中一种实现，例如用于本地 ONNX all-MiniLM-L6-v2 模型的 `spring-ai-starter-model-transformers`。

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

将 CassandraVectorStore 实例创建为 Spring Bean：

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("my_keyspace")
        .table("my_vectors")
        // 元数据键仅在配置为列时才会被存储且可用于过滤
        .addMetadataColumns(new SchemaColumn("key1", DataTypes.TEXT, SchemaColumnTags.INDEXED))
        .build();
}
```

拥有向量存储实例后，即可添加文档并执行搜索：

```java
// 添加文档
vectorStore.add(List.of(
    new Document("1", "content1", Map.of("key1", "value1")),
    new Document("2", "content2", Map.of("key2", "value2"))
));

// 带过滤条件的搜索
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder().query("search text")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("key1 == 'value1'")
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
        // 添加元数据列并带有可选索引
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

配置 Cassandra 连接有两种方式：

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

- 直接在构建器中使用连接详情：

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

你可以在 CassandraVectorStore 中使用通用的可移植元数据筛选器。
要使元数据列可供搜索，它们必须是主键或已建立 SAI 索引。
若要为非主键列建立索引，请使用 `SchemaColumnTags.INDEXED` 配置该元数据列。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder().query("The World")
        .topK(5)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或者以编程方式使用表达式 DSL：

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

可移植的筛选器表达式会自动转换为 [CQL 查询](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/index.html)。

支持的运算符包括 `==`、`!=`、`>`、`>=`、`<`、`<=` 和 `in`，可结合使用 `&&` 和 `||`。
其他运算符（如 `nin` 和 `not`）将抛出 `UnsupportedOperationException`。

## 高级示例：基于维基百科数据集构建向量存储 {#_advanced_example_vector_store_on_top_of_wikipedia_dataset}

下面的示例演示如何在现有架构上使用该存储。
这里我们使用来自 [github.com/datastax-labs/colbert-wikipedia-data](https://github.com/datastax-labs/colbert-wikipedia-data) 项目的架构，该项目自带已完成向量化的完整维基百科数据集。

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
    // 默认是 ONNX all-MiniLM-L6-v2，这正是我们所需的
    return new TransformersEmbeddingModel();
}
```

### 加载完整的维基百科数据集 {#_loading_the_complete_wikipedia_dataset}

要加载完整的维基百科数据集：

1. 从 [s.apache.org/simplewiki-sstable-tar](https://s.apache.org/simplewiki-sstable-tar) 下载 `simplewiki-sstable.tar`（此文件大小达数十 GB，需要耗费一些时间）
2. 加载数据：

```text
tar -xf simplewiki-sstable.tar -C ${CASSANDRA_DATA}/data/wikidata/articles-*/
nodetool import wikidata articles ${CASSANDRA_DATA}/data/wikidata/articles-*/
```

::: info
- 如果此表中已有数据，请在执行 `tar` 时检查归档文件是否会覆盖现有的 sstable。
- 除了使用 `nodetool import`，也可以直接重启 Cassandra。
- 如果索引出现任何错误，系统将自动重新构建。
:::

## 访问原生客户端 {#_accessing_the_native_client}

Cassandra 向量存储实现通过 `getNativeClient()` 方法提供对底层原生 Cassandra 客户端 (`CqlSession`) 的访问：

```java
CassandraVectorStore vectorStore = context.getBean(CassandraVectorStore.class);
Optional<CqlSession> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    CqlSession session = nativeClient.get();
    // 使用原生客户端执行特定于 Cassandra 的操作
}
```

原生客户端让你可以访问那些可能未通过 `VectorStore` 接口公开的特定于 Cassandra 的功能和操作。