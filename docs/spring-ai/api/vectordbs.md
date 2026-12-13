---
title: "向量数据库"
---

# 向量数据库 {#_title}

向量数据库是一种特殊类型的数据库，在 AI 应用程序中扮演着至关重要的角色。

在向量数据库中，查询方式不同于传统的关系统数据库。
它执行相似度搜索，而不是精确匹配。
当给定一个向量作为查询时，向量数据库会返回与查询向量“相似”的向量。
有关如何在较高层面上计算此相似度的更多详细信息，请参阅[向量相似度](./vectordbs/understand-vectordbs.md#vectordbs-similarity)。

向量数据库用于将您的数据与 AI 模型进行集成。
使用向量数据库的第一步是将数据加载到其中。
随后，当需要将用户查询发送给 AI 模型时，首先会检索一组相似的文档。
这些文档随后作为用户问题的上下文，与用户查询一起发送给 AI 模型。
这项技术被称为[检索增强生成 (RAG)](../concepts.md#concept-rag)。

下列各节介绍了用于多种向量数据库实现的 Spring AI 接口以及一些高级别的使用示例。

最后一节旨在揭开向量数据库中相似度搜索底层方法的神秘面纱。

## API 概述 {#api-overview}

本节作为 Spring AI 框架中 `VectorStore` 接口及其关联类的指南。

Spring AI 提供了用于与向量数据库交互的抽象 API，包括 `VectorStore` 接口及其只读对应接口 `VectorStoreRetriever`。

### VectorStoreRetriever 接口 {#_vectorstoreretriever_interface}

Spring AI 提供了一个名为 `VectorStoreRetriever` 的只读接口，该接口仅公开文档检索功能：

```java
@FunctionalInterface
public interface VectorStoreRetriever {

    List<Document> similaritySearch(SearchRequest request);

    default List<Document> similaritySearch(String query) {
        return this.similaritySearch(SearchRequest.builder().query(query).build());
    }

    default List<Document> similaritySearch(float[] queryEmbedding, SearchRequest request) { ... }
}
```

此函数式接口适用于仅需从向量存储中检索文档而无需执行任何变更操作的用例。它遵循最小权限原则，仅公开文档检索所必需的功能。

### VectorStore 接口 {#_vectorstore_interface}

`VectorStore` 接口扩展了 `VectorStoreRetriever` 并添加了变更能力：

```java
public interface VectorStore extends DocumentWriter, VectorStoreRetriever {

    default String getName() {
		return this.getClass().getSimpleName();
	}

    void add(List<Document> documents);

    default void upsert(List<EmbeddedDocument> entries) { ... }

    void delete(List<String> idList);

    void delete(Filter.Expression filterExpression);

    default void delete(String filterExpression) { ... }

    default <T> Optional<T> getNativeClient() {
		return Optional.empty();
	}
}
```

`VectorStore` 接口结合了读写操作，允许您在向量数据库中添加、删除和搜索文档。
`add` 会为您计算嵌入向量，而 `upsert` 则写入您自行提供的向量；请参阅[写入用户提供的嵌入向量](#writing-precomputed-embeddings)。

### SearchRequest 构建器 {#_searchrequest_builder}

```java
public class SearchRequest {

	public static final double SIMILARITY_THRESHOLD_ACCEPT_ALL = 0.0;

	public static final int DEFAULT_TOP_K = 4;

	private String query = "";

	private int topK = DEFAULT_TOP_K;

	private double similarityThreshold = SIMILARITY_THRESHOLD_ACCEPT_ALL;

	@Nullable
	private Filter.Expression filterExpression;

    public static Builder from(SearchRequest originalSearchRequest) {
		return builder().query(originalSearchRequest.getQuery())
			.topK(originalSearchRequest.getTopK())
			.similarityThreshold(originalSearchRequest.getSimilarityThreshold())
			.filterExpression(originalSearchRequest.getFilterExpression());
	}

	public static class Builder {

		private final SearchRequest searchRequest = new SearchRequest();

		public Builder query(String query) {
			Assert.notNull(query, "Query can not be null.");
			this.searchRequest.query = query;
			return this;
		}

		public Builder topK(int topK) {
			Assert.isTrue(topK >= 0, "TopK should be positive.");
			this.searchRequest.topK = topK;
			return this;
		}

		public Builder similarityThreshold(double threshold) {
			Assert.isTrue(threshold >= 0 && threshold <= 1, "Similarity threshold must be in [0,1] range.");
			this.searchRequest.similarityThreshold = threshold;
			return this;
		}

		public Builder similarityThresholdAll() {
			this.searchRequest.similarityThreshold = 0.0;
			return this;
		}

		public Builder filterExpression(@Nullable Filter.Expression expression) {
			this.searchRequest.filterExpression = expression;
			return this;
		}

		public Builder filterExpression(@Nullable String textExpression) {
			this.searchRequest.filterExpression = (textExpression != null)
					? new FilterExpressionTextParser().parse(textExpression) : null;
			return this;
		}

		public SearchRequest build() {
			return this.searchRequest;
		}

	}

	public String getQuery() {...}
	public int getTopK() {...}
	public double getSimilarityThreshold() {...}
	public Filter.Expression getFilterExpression() {...}
}

```

要将数据插入向量数据库，请将其封装在 `Document` 对象中。
`Document` 类封装了来自数据源（例如 PDF 或 Word 文档）的内容，并包含表示为字符串的文本。
它还包含键值对形式的元数据，包括文件名等详细信息。

插入向量数据库时，文本内容会使用嵌入模型转换为数值数组或 `float[]`，这被称为向量嵌入（vector embeddings）。嵌入模型（如 [Word2Vec](https://en.wikipedia.org/wiki/Word2vec)、[GLoVE](https://en.wikipedia.org/wiki/GloVe_(machine_learning)) 和 [BERT](https://en.wikipedia.org/wiki/BERT_(language_model)) 或 OpenAI 的 `text-embedding-ada-002`）用于将单词、句子或段落转换为这些向量嵌入。

向量数据库的作用是存储这些嵌入向量并促进相似度搜索。它本身并不生成嵌入向量。若要创建向量嵌入，应使用 `EmbeddingModel`。

接口中的 `similaritySearch` 方法允许检索与给定查询字符串相似的文档。可以使用以下形参对这些方法进行微调：

- `k`：指定要返回的相似文档最大数量的整数。这通常被称为“Top K”搜索或“K 最近邻”（KNN）。
- `threshold`：介于 0 到 1 之间的 double 值，越接近 1 表示相似度越高。默认情况下，例如将阈值设置为 0.75，则仅返回相似度高于该值的文档。
- `Filter.Expression`：一个用于传递流畅 DSL（领域专用语言）表达式的类，其作用类似于 SQL 中的 'where' 子句，但仅适用于 `Document` 的元数据键值对。
- `filterExpression`：基于 ANTLR4 的外部 DSL，接受字符串形式的过滤表达式。例如，对于 country、year 和 `isActive` 等元数据键，可以使用如下表达式：`country == 'UK' && year >= 2020 && isActive == true`。

有关 `Filter.Expression` 的更多信息，请参阅[元数据过滤器](#metadata-filters)部分。

## 架构初始化 {#_schema_initialization}

某些向量存储要求在使用前初始化其后端架构。
默认情况下不会自动为您初始化。
您必须主动启用：可以通过为相应的构造函数实参传递 `boolean` 值，或者如果使用 Spring Boot，则在 `application.properties` 或 `application.yml` 中将相应的 `initialize-schema` 属性设置为 `true`。
请查看您所使用的向量存储的文档以获取具体属性名称。

## 批处理策略 {#_batching_strategy}

在使用向量存储时，通常需要对大量文档进行向量嵌入。
虽然一次性调用对所有文档进行嵌入看起来很直接，但这种方法可能会导致问题。
嵌入模型将文本作为 token 处理，并且具有最大 token 限制（通常称为上下文窗口大小）。
该限制制约了单次嵌入请求中可以处理的文本量。
尝试在一次调用中嵌入过多 token 可能会导致错误或嵌入被截断。

为解决此 token 限制，Spring AI 实现了批处理策略。
该方法将大型文档集分解为适合嵌入模型最大上下文窗口的较小批次。
批处理不仅解决了 token 限制问题，还可以提升性能并更高效地利用 API 速率限制。

Spring AI 通过 `BatchingStrategy` 接口提供此功能，允许根据文档的 token 数量将文档分批处理。

核心 `BatchingStrategy` 接口定义如下：

```java
public interface BatchingStrategy {
    List<List<Document>> batch(List<Document> documents);
}
```

该接口定义了一个方法 `batch`，它接收文档列表并返回文档批次列表。

### 默认实现 {#_default_implementation}

Spring AI 提供了一个名为 `TokenCountBatchingStrategy` 的默认实现。
该策略根据文档的 token 数量对文档进行分批，确保每个批次不超过计算出的最大输入 token 数量。

`TokenCountBatchingStrategy` 的主要特性：

1. 使用 [OpenAI 的最大输入 token 数量](https://platform.openai.com/docs/guides/embeddings/embedding-models) (8191) 作为默认上限。
2. 包含预留百分比（默认 10%），为潜在开销提供缓冲。
3. 实际最大输入 token 数量计算如下：`actualMaxInputTokenCount = originalMaxInputTokenCount * (1 - RESERVE_PERCENTAGE)`

该策略会估算每个文档的 token 数量，在不超过最大输入 token 数量的情况下将它们分组为批次，如果单个文档超过此限制，则会抛出异常。

您还可以自定义 `TokenCountBatchingStrategy` 以更好地满足特定要求。这可以通过在 Spring Boot `@Configuration` 类中使用自定义形参创建新实例来实现。

以下是如何创建自定义 `TokenCountBatchingStrategy` Bean 的示例：

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customTokenCountBatchingStrategy() {
        return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,  // 指定编码类型
            8000,                      // 设置最大输入 token 数量
            0.1                        // 设置预留百分比
        );
    }
}
```

在此配置中：

1. `EncodingType.CL100K_BASE`：指定用于 Token 化的编码类型。`JTokkitTokenCountEstimator` 使用此编码类型来准确估算 token 数量。
2. `8000`：设置最大输入 token 数量。该值应小于或等于嵌入模型的最大上下文窗口大小。
3. `0.1`：设置预留百分比。从最大输入 token 数量中预留的 token 百分比。这为处理期间潜在的 token 数量增加提供了缓冲。

默认情况下，该构造函数使用 `Document.DEFAULT_CONTENT_FORMATTER` 进行内容格式化，并使用 `MetadataMode.NONE` 进行元数据处理。如果需要自定义这些形参，可以使用带有额外形参的完整构造函数。

定义之后，应用程序中的 `EmbeddingModel` 实现将自动使用此自定义 `TokenCountBatchingStrategy` Bean，从而替换默认策略。

`TokenCountBatchingStrategy` 在内部使用 `TokenCountEstimator`（具体为 `JTokkitTokenCountEstimator`）计算 token 数量以实现高效分批。这确保了基于指定编码类型的准确 token 估算。

此外，`TokenCountBatchingStrategy` 还允许您传入自己的 `TokenCountEstimator` 接口实现，从而提供了灵活性。该功能使您能够使用针对特定需求定制的自定义 token 计数策略。例如：

```java
TokenCountEstimator customEstimator = new YourCustomTokenCountEstimator();
TokenCountBatchingStrategy strategy = new TokenCountBatchingStrategy(
		this.customEstimator,
    8000,  // maxInputTokenCount
    0.1,   // reservePercentage
    Document.DEFAULT_CONTENT_FORMATTER,
    MetadataMode.NONE
);
```

### 处理自动截断 {#_working_with_auto_truncation}

某些嵌入模型（例如 Vertex AI 文本嵌入）支持 `auto_truncate` 功能。启用后，模型会静默截断超出最大大小的文本输入并继续处理；禁用后，对于过大的输入会显式抛出错误。

当将自动截断与批处理策略配合使用时，必须将批处理策略配置为远高于模型实际最大值的输入 token 数量。这可以防止批处理策略对大型文档引发异常，从而允许嵌入模型在内部处理截断。

#### 自动截断配置 {#_configuration_for_auto_truncation}

启用自动截断时，将批处理策略的最大输入 token 数量设置为远高于模型的实际限制。这可以防止批处理策略对大型文档引发异常，从而允许嵌入模型在内部处理截断。

以下是将 Vertex AI 与自动截断和自定义 `BatchingStrategy` 配合使用，然后在 PgVectorStore 中使用它们的配置示例：

```java
@Configuration
public class AutoTruncationEmbeddingConfig {

    @Bean
    public VertexAiTextEmbeddingModel vertexAiEmbeddingModel(
            VertexAiEmbeddingConnectionDetails connectionDetails) {

        VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
                .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
                .autoTruncate(true)  // 启用自动截断
                .build();

        return new VertexAiTextEmbeddingModel(connectionDetails, options);
    }

    @Bean
    public BatchingStrategy batchingStrategy() {
        // 仅在嵌入模型启用了自动截断时才使用高 token 限制。
        // 设置远高于模型实际支持的 token 数量
        //（例如，当 Vertex AI 仅支持最高 20,000 时，设置为 132,900）
        return new TokenCountBatchingStrategy(
                EncodingType.CL100K_BASE,
                132900,  // 人为设置的高限制
                0.1      // 10% 预留
        );
    }

    @Bean
    public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel, BatchingStrategy batchingStrategy) {
        return PgVectorStore.builder(jdbcTemplate, embeddingModel)
            // 省略其他属性
            .build();
    }
}
```

在此配置中：

1. 嵌入模型启用了自动截断，使其能够平稳处理超大输入。
2. 批处理策略使用了人为设定的高 token 限制 (132,900)，该限制远大于模型的实际限制 (20,000)。
3. 向量存储使用配置好的嵌入模型和自定义的 `BatchingStrategy` Bean。

#### 为什么这种方法有效 {#_why_this_works}

这种方法之所以有效，是因为：

1. `TokenCountBatchingStrategy` 会检查是否有任何单个文档超过配置的最大值，并在超过时抛出 `IllegalArgumentException`。
2. 通过在批处理策略中设置非常高的限制，我们可以确保此项检查绝不会失败。
3. 超过模型限制的文档或批次将被嵌入模型的自动截断功能静默截断并处理。

#### 最佳做法 {#_best_practices}

使用自动截断时：

- 将批处理策略的最大输入 token 数量设置为至少比模型实际限制大 5-10 倍，以避免批处理策略过早抛出异常。
- 监控日志中来自嵌入模型的截断警告（注意：并非所有模型都会记录截断事件）。
- 考虑静默截断对嵌入质量可能产生的影响。
- 使用样本示例进行测试，确保截断后的嵌入向量仍能满足您的要求。
- 为将来的维护者记录此配置，因为这是非标准配置。

::: danger
虽然自动截断可以防止出错，但它可能导致不完整的嵌入。长文档末尾的重要信息可能会丢失。如果您的应用程序要求嵌入所有内容，请在嵌入之前将文档拆分为较小的块（chunk）。
:::

#### Spring Boot 自动配置 {#_spring_boot_auto_configuration}

如果您使用的是 Spring Boot 自动配置，则必须提供自定义 `BatchingStrategy` Bean 来覆盖 Spring AI 附带的默认 Bean：

```java
@Bean
public BatchingStrategy customBatchingStrategy() {
    // 此 Bean 将覆盖默认的 BatchingStrategy
    return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,
            132900,  // 远高于模型的实际限制
            0.1
    );
}
```

应用程序上下文中存在此 Bean 会自动替换所有向量存储使用的默认批处理策略。

### 自定义实现 {#_custom_implementation}

虽然 `TokenCountBatchingStrategy` 提供了健壮的默认实现，但您也可以自定义批处理策略以满足特定需求。
这可以通过 Spring Boot 的自动配置来完成。

要自定义批处理策略，请在 Spring Boot 应用程序中定义一个 `BatchingStrategy` Bean：

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customBatchingStrategy() {
        return new CustomBatchingStrategy();
    }
}
```

随后，应用程序中的 `EmbeddingModel` 实现将自动使用此自定义 `BatchingStrategy`。

::: info
Spring AI 支持的向量存储默认配置为使用 `TokenCountBatchingStrategy`。
:::

## VectorStore 实现 {#_vectorstore_implementations}

以下是 `VectorStore` 接口的可用实现：

- [Azure Vector Search](./vectordbs/azure.md) - [Azure](https://learn.microsoft.com/en-us/azure/search/vector-search-overview) 向量存储。
- [Apache Cassandra](./vectordbs/apache-cassandra.md) - [Apache Cassandra](https://cassandra.apache.org/doc/latest/cassandra/vector-search/overview.html) 向量存储。
- [Chroma Vector Store](./vectordbs/chroma.md) - [Chroma](https://www.trychroma.com/) 向量存储。
- [Elasticsearch Vector Store](./vectordbs/elasticsearch.md) - [Elasticsearch](https://www.elastic.co/) 向量存储。
- [GemFire Vector Store](./vectordbs/gemfire.md) - [GemFire](https://tanzu.vmware.com/content/blog/vmware-gemfire-vector-database-extension) 向量存储。
- [MariaDB Vector Store](./vectordbs/mariadb.md) - [MariaDB](https://mariadb.com/) 向量存储。
- [Milvus Vector Store](./vectordbs/milvus.md) - [Milvus](https://milvus.io/) 向量存储。
- [MongoDB Atlas Vector Store](./vectordbs/mongodb.md) - [MongoDB Atlas](https://www.mongodb.com/atlas/database) 向量存储。
- [Neo4j Vector Store](./vectordbs/neo4j.md) - [Neo4j](https://neo4j.com/) 向量存储。
- [OpenSearch Vector Store](./vectordbs/opensearch.md) - [OpenSearch](https://opensearch.org/platform/search/vector-database.html) 向量存储。
- [Oracle Vector Store](./vectordbs/oracle.md) - [Oracle Database](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 向量存储。
- [PgVector Store](./vectordbs/pgvector.md) - [PostgreSQL/PGVector](https://github.com/pgvector/pgvector) 向量存储。
- [Pinecone Vector Store](./vectordbs/pinecone.md) - [Pinecone](https://www.pinecone.io/) 向量存储。
- [Qdrant Vector Store](./vectordbs/qdrant.md) - [Qdrant](https://www.qdrant.tech/) 向量存储。
- [Redis Vector Store](./vectordbs/redis.md) - [Redis](https://redis.io/) 向量存储。
- [Typesense Vector Store](./vectordbs/typesense.md) - [Typesense](https://typesense.org/docs/0.24.0/api/vector-search.html) 向量存储。
- [Weaviate Vector Store](./vectordbs/weaviate.md) - [Weaviate](https://weaviate.io/) 向量存储。
- [S3 Vector Store](./vectordbs/s3-vector-store.md) - [AWS S3](https://aws.amazon.com/s3/features/vectors/) 向量存储。
- [SimpleVectorStore](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-vector-store/src/main/java/org/springframework/ai/vectorstore/SimpleVectorStore.java) - 向量存储的一个简单实现，仅适用于测试目的。

::: info
Azure Cosmos DB 向量存储支持作为外部模块提供，由 Azure Cosmos DB 团队维护。
更多信息请参阅 [azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html)。
:::

::: warning
`SimpleVectorStore` 实现并非针对生产环境设计，应仅用于测试或演示目的。
:::

未来的版本可能会支持更多实现。

如果您有希望 Spring AI 支持的向量数据库，可以在 GitHub 上提交问题，或者更进一步，提交包含实现的拉取请求。

有关每个 `VectorStore` 实现的信息，请参阅本章的后续小节。

## 用法示例 {#_example_usage}

要计算向量数据库的嵌入向量，您需要选择与所使用的高层 AI 模型匹配的嵌入模型。

例如，对于 OpenAI 的 ChatGPT，我们使用 `OpenAiEmbeddingModel` 和名为 `text-embedding-ada-002` 的模型。

Spring Boot starter 针对 OpenAI 的自动配置会使 `EmbeddingModel` 的实现可在 Spring 应用程序上下文中用于依赖注入。

### 写入向量存储 {#_writing_to_a_vector_store}

将数据加载到向量存储的常规用法通常是在类似批处理作业的任务中执行，方法是首先将数据加载到 Spring AI 的 `Document` 类中，然后调用 `VectorStore` 接口上的 `add` 方法。

给定一个源文件的 `String` 引用（该文件代表包含我们要加载到向量数据库中的数据的 JSON 文件），我们使用 Spring AI 的 `JsonReader` 加载 JSON 中的特定字段，将其拆分为小块，然后将这些小块传递给向量存储实现。
`VectorStore` 实现会计算嵌入向量，并将 JSON 和嵌入向量存储在向量数据库中：

```java
@Autowired
VectorStore vectorStore;

void load(String sourceFile) {
    JsonReader jsonReader = new JsonReader(new FileSystemResource(sourceFile),
            "price", "name", "shortDescription", "description", "tags");
    List<Document> documents = jsonReader.get();
    this.vectorStore.add(documents);
}
```

`add` 会为您计算嵌入向量。
如果您已经拥有向量，可以使用 `upsert` 直接按原样写入；请参阅[写入用户提供的嵌入向量](#writing-precomputed-embeddings)。

### 写入用户提供的嵌入向量 {#writing-precomputed-embeddings}

`add` 会在存储内部使用存储自身的嵌入模型为每个文档计算嵌入向量。
有时您已经有了向量，并希望直接写入而无需重新嵌入：例如提供商的批处理 API 在夜间以半价计算了它们、另一个团队负责嵌入流水线，或者您正在从一个将文本和向量一起导出的系统中进行迁移。
对于这些情况，`VectorStore` 接口提供了 `upsert`，它将文档与其向量配对封装在 `EmbeddedDocument` 中，本身从不对任何内容执行嵌入：

```java
public record EmbeddedDocument(Document document, float[] embedding) {
}
```

顾名思义，`upsert` 通过 ID 进行替换：再次写入相同的 ID 会覆盖现有行，而不是添加重复项。
这使得使用稳定 ID 进行重新运行变得安全，这对于失败后可能重试的摄取作业非常有用。

```java
@Autowired
VectorStore vectorStore;

// 您在其他地方计算的向量
float[] embedding = ...;
Document document = new Document("8f14e45f-ceea-467a-9a3e-5b1c2d6f7a90", "some text",
        Map.of("source", "manual"));

this.vectorStore.upsert(List.of(new EmbeddedDocument(document, embedding)));
```

::: info
某些存储对文档 ID 有约束。
Qdrant 需要 UUID，而除非您配置了 `idType`，否则 `PgVectorStore` 会将 ID 存储在 UUID 列中，因此任意字符串在这些存储中都会失败。
根据您自己的键派生 UUID（例如 `UUID.nameUUIDFromBytes(key.getBytes(UTF_8))`）可以使 ID 在多次运行之间保持稳定，从而使得重新运行能够替换该行，而不是添加第二行。
:::

要通过 `upsert` 写入纯文本，请先对其进行嵌入并提交结果：

```java
@Autowired
EmbeddingModel embeddingModel;

float[] vector = this.embeddingModel.embed(document);
this.vectorStore.upsert(List.of(new EmbeddedDocument(document, vector)));
```

`upsert` 在每个存储中都是可选支持的（opt-in）：默认实现会抛出 `UnsupportedOperationException`，因此只有存储实现了该操作才支持。
它目前适用于 pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j 和 Couchbase，后续还将支持更多存储。
扩展了 `AbstractObservationVectorStore` 的自定义存储可以通过实现 `doUpsert` 并重写 `supportsUpsert()` 返回 `true` 来选择启用；对于使用查询嵌入进行搜索，对应的组合是 `doSimilaritySearch(float[], SearchRequest)` 和 `supportsQueryEmbeddingSearch()`。
`EmbeddedDocument` 会拒绝为空或包含 `NaN` 或无穷大的向量，当向量来自不受您控制的流水线时了解这一点非常有用：否则 `NaN` 会破坏距离计算而不是直接报错。
某些存储会针对余弦相似度对向量进行归一化（Redis 和 Qdrant 即在此列），因此存储保存的向量在方向相同的情况下，其长度可能与您写入的向量不同。
搜索不受影响，但请不要依赖从存储的原生客户端读取回完全一致的原始向量。
当存储知道其索引维度时，它会在写入任何内容之前对照该维度检查批次中的每个向量，因此尺寸错误的向量会快速失败，且无法部分写入。
存储会从您配置的 `dimensions` 值中计算出该维度，否则从现有索引、表或集合中读取。
只有在必须自行创建索引时，它才会向嵌入模型询问宽度，而绝不会根据现有索引检查向量，因为模型的宽度与现有索引的宽度无关。
因此，仅向现有索引执行 upsert 或配置了 `dimensions` 的应用程序绝不会联系嵌入模型，也不需要能够访问它。
如果无法确定维度（例如由于当前无法读取索引），则将检查留给数据库，数据库会以其自身的错误拒绝该向量。
存储将在下一次调用时再次尝试读取维度。
声明为不带大小的普通 `vector` 的 pgvector 列接受任意宽度，因此那里也不会进行任何检查。
Redis 则不能将检查留给数据库：它会毫无怨言地存储尺寸错误的向量且再也找不到它，因此 `RedisVectorStore` 会直接拒绝写入。
一旦获知维度，存储就会记住它，因此在以不同宽度重新创建索引后，请创建新的存储实例。

由于向量来自存储外部，因此使其与索引保持一致需要由您来确保正确。
有三点必须保持一致，而系统只会为您检查第一点：

- **宽度（Width）**

  您的嵌入模型决定了宽度，而索引必须以相同的宽度创建，例如在存储构建器上配置 `dimensions(1024)`，或者预先创建的索引映射中指定为 1024。
  如果不匹配，将在第一次写入时失败。

- **向量空间（Vector space）**

  没有任何机制记录是哪个模型生成了某一行，因此由一个模型写入并使用来自不同嵌入空间的模型进行搜索的向量，返回的结果看似合理却毫无意义，且不会在任何地方报错。
  将模型名称和版本写入元数据毫无开销，却能让后来的读取者了解某一行实际包含的内容。

- **查询端（The query side）**

  使用查询文本的 `similaritySearch` 会使用存储自带的 `EmbeddingModel` 对查询进行嵌入，因此该模型生成的向量必须与您 upsert 的向量位于同一空间且具有相同宽度。
  为了避免使用存储的模型，您可以自己使用相同的模型对查询进行嵌入并使用该向量进行搜索；请参阅[使用用户提供的查询嵌入进行搜索](#searching-with-precomputed-embeddings)。

### 为非文本或超大内容建立索引 {#_indexing_non_text_or_oversized_content}

对于文本，存储会将文档及其向量一起保存在一行中：搜索匹配向量并返回文本。
多模态模型打破了这一假设。它为图像、视频片段或音频片段提供可搜索的向量，但内容本身存储在 S3、CDN 或数据库中，且行中没有文本可放。
这同样适用于对于单个行来说过大的文本，例如已将其块索引的整篇文章。

因此，该行保留除内容本身之外的所有内容：ID、元数据、向量以及指向内容存放位置的指针。
该指针作为元数据保存在 `DocumentMetadata.CONTENT_REF` 下，存储绝不会对其进行解析：它是仅由您的应用程序解析的 S3 URI、CDN URL 或数据库键。
此类行使用 `upsert` 写入，因为您自行提供了来自多模态模型的向量：

```java
byte[] frame = ...;                                 // 图像/视频/音频字节
float[] embedding = multimodalModel.embed(frame);   // 您的多模态模型

String key = "video-42/frame-4711";

Document reference = Document.builder()
    // 稳定且呈 UUID 格式，因此重新运行会替换该行
    .id(UUID.nameUUIDFromBytes(key.getBytes(UTF_8)).toString())
    .text("")                                       // 为空：内容保存在其他地方
    .metadata(DocumentMetadata.CONTENT_REF.value(), "s3://media/video-42.mp4#t=4711")
    .metadata("camera", "north-gate")               // 与任何行一样仍可进行过滤
    .build();

this.vectorStore.upsert(List.of(new EmbeddedDocument(reference, embedding)));
```

::: info
空文本使文档有效；它并不是内容。带有 `CONTENT_REF` 的文档即使 `isText()` 报告为 true，也是一个引用行。`upsert` 出于这个原因需要文本：没有任何存储可以持久化不包含文本的行，因此媒体文档会被拒绝而不是部分写入。
:::

指针是一个普通的元数据条目。
框架中没有任何机制读取或验证它，因此保持其非空取决于您。
本身仍具有真实文本的行可以使用 `add` 写入，摘要或分块就是通过这种方式保留指向完整文章的指针的：

```java
Document chunk = Document.builder()
    .text(chunkText)                                                  // 真实文本，因此 add 可以对其进行嵌入
    .metadata(DocumentMetadata.CONTENT_REF.value(), "articles/1042")  // 完整文章的存放位置
    .build();

this.vectorStore.add(List.of(chunk));
```

只有包含空文本的行才必须通过 `upsert` 写入，因为 `add` 会对文本进行嵌入，而此时没有任何内容可供嵌入。

搜索方式保持不变。`similaritySearch` 匹配向量并一如既往地返回 `Document`，对于这些行，调用者循着指针查找即可：

```java
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder()
    .query("a truck at the north gate after dark")   // 由相同的多模态模型嵌入
    .filterExpression("camera == 'north-gate'")
    .build());

for (Document doc : results) {
    String ref = (String) doc.getMetadata().get(DocumentMetadata.CONTENT_REF.value());
    byte[] frame = mediaStorage.fetch(ref);           // S3、CDN 或指针指向的任何位置
}
```

::: warning
此处涉及两个模型，并且它们必须在同一空间中生成相同宽度的向量：一个用于嵌入内容，另一个是存储自带的 `EmbeddingModel`（在 `similaritySearch` 内部嵌入查询）。
Spring AI 的 `VertexAiMultimodalEmbeddingModel` 将文本和图像放在同一个 1408 维空间中，但它实现的是 `DocumentEmbeddingModel` 而不是 `EmbeddingModel`，因此在两端都使用它意味着需要为存储对其进行包装。
如果改为装配普通的文本模型，您的查询将完全落到别处：如果宽度不同则会报错，如果恰好匹配则会静默返回毫无意义的结果。
:::

::: info
Redis 仅返回构建存储时声明的元数据字段，因此必须声明 `content_ref`，指针才能在读取后保留：`.metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))`。
您用于过滤的任何字段（例如上面的 `camera`）也是如此。
向已有索引的存储中添加字段意味着重新创建索引。
:::

### 从向量存储中读取 {#_reading_from_a_vector_store}

稍后，当用户问题传入 AI 模型时，将执行相似度搜索以检索相似文档，然后将这些文档“填充”到提示词中，作为用户问题的上下文。

对于只读操作，您可以使用 `VectorStore` 接口或更具针对性的 `VectorStoreRetriever` 接口：

```java
@Autowired
VectorStoreRetriever retriever; // 此处也可以使用 VectorStore

String question = "<question from user>";
List<Document> similarDocuments = retriever.similaritySearch(question);

// 或者使用更具体的搜索形参
SearchRequest request = SearchRequest.builder()
    .query(question)
    .topK(5)                       // 返回前 5 个结果
    .similarityThreshold(0.7)      // 仅返回相似度得分 >= 0.7 的结果
    .build();

List<Document> filteredDocuments = retriever.similaritySearch(request);
```

可以向 `similaritySearch` 方法传递附加选项，以定义要检索的文档数量以及相似度搜索的阈值。

### 使用用户提供的查询嵌入进行搜索 {#searching-with-precomputed-embeddings}

使用文本进行搜索会使用存储自身的 `EmbeddingModel` 对查询进行嵌入。
如果您的应用程序自行计算嵌入向量（例如因为向量是通过 `upsert` 写入的），则它可以以相同的方式对查询进行嵌入，并使用该向量进行搜索：

```java
float[] queryEmbedding = myEmbeddingPipeline.embed(question);

SearchRequest request = SearchRequest.builder()
    .topK(5)
    .similarityThreshold(0.7)
    .filterExpression("tenant == 'acme'")
    .build();

List<Document> documents = retriever.similaritySearch(queryEmbedding, request);
```

请求提供除查询之外的所有内容：`topK`、相似度阈值和过滤表达式。
其查询文本（如果设置）将被忽略。
存储的 `EmbeddingModel` 绝不会被使用，因此通过 `upsert` 写入并以此方式搜索的应用程序无需能够访问它。

查询嵌入必须来自与所比较向量处于相同嵌入空间中的兼容编码器。
这通常是同一个模型，但某些提供商对文档和查询期望不同的设置（例如为两者分别指定独立的输入类型），因此请使用专为查询设计的设置。
当宽度恰好匹配时，来自不同嵌入空间的查询向量不会被拒绝；搜索只会返回看似合理但毫无意义的结果。
系统为您检查的内容包括：向量不能为空，不能包含 `NaN` 或无穷大，并且在存储已知其维度时，其宽度必须与存储的维度相匹配。

使用查询嵌入进行搜索在每个存储中都是可选支持的（opt-in），类似于 `upsert`：默认实现抛出 `UnsupportedOperationException`。
它目前适用于 pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j 和 Couchbase。

### 读写操作分离 {#_separation_of_read_and_write_operations}

使用独立的接口使您能够明确定义哪些组件需要写权限，哪些组件只需要读权限：

```java
// 在需要完全访问权限的服务中执行写操作
@Service
class DocumentIndexer {
    private final VectorStore vectorStore;

    DocumentIndexer(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    public void indexDocuments(List<Document> documents) {
        vectorStore.add(documents);
    }
}

// 在仅需检索的服务中执行只读操作
@Service
class DocumentRetriever {
    private final VectorStoreRetriever retriever;

    DocumentRetriever(VectorStoreRetriever retriever) {
        this.retriever = retriever;
    }

    public List<Document> findSimilar(String query) {
        return retriever.similaritySearch(query);
    }
}
```

这种关注点分离有助于通过仅限真正需要变更操作的组件访问这些操作，从而构建更具可维护性和安全性的应用程序。

## 使用 VectorStoreRetriever 执行检索操作 {#_retrieval_operations_with_vectorstoreretriever}

`VectorStoreRetriever` 接口提供了向量存储的只读视图，仅公开相似度搜索功能。这遵循了最小权限原则，在只需检索文档而无需修改底层数据的 RAG（检索增强生成）应用程序中特别有用。

### 使用 VectorStoreRetriever 的优势 {#_benefits_of_using_vectorstoreretriever}

1. ***关注点分离***：清晰地将读操作与写操作分离。
2. ***接口隔离***：仅需要检索功能的客户端不会暴露于变更方法中。
3. ***函数式接口***：对于简单的用例，可以通过 lambda 表达式或方法引用来实现。
4. ***减少依赖项***：只需执行搜索的组件无需依赖完整的 `VectorStore` 接口。

### 用法示例 {#_example_usage_2}

当您只需执行相似度搜索时，可以直接使用 `VectorStoreRetriever`：

```java
@Service
public class DocumentRetrievalService {

    private final VectorStoreRetriever retriever;

    public DocumentRetrievalService(VectorStoreRetriever retriever) {
        this.retriever = retriever;
    }

    public List<Document> findSimilarDocuments(String query) {
        return retriever.similaritySearch(query);
    }

    public List<Document> findSimilarDocumentsWithFilters(String query, String country) {
        SearchRequest request = SearchRequest.builder()
            .query(query)
            .topK(5)
            .filterExpression("country == '" + country + "'")
            .build();

        return retriever.similaritySearch(request);
    }
}
```

在此示例中，该服务仅依赖于 `VectorStoreRetriever` 接口，明确表明它仅执行检索操作而不修改向量存储。

### 与 RAG 应用程序集成 {#_integration_with_rag_applications}

`VectorStoreRetriever` 接口在 RAG 应用程序中特别有用，在这些应用程序中，您需要检索相关文档以向 AI 模型提供上下文：

```java
@Service
public class RagService {

    private final VectorStoreRetriever retriever;
    private final ChatModel chatModel;

    public RagService(VectorStoreRetriever retriever, ChatModel chatModel) {
        this.retriever = retriever;
        this.chatModel = chatModel;
    }

    public String generateResponse(String userQuery) {
        // 检索相关文档
        List<Document> relevantDocs = retriever.similaritySearch(userQuery);

        // 从文档中提取内容作为上下文
        String context = relevantDocs.stream()
            .map(Document::getContent)
            .collect(Collectors.joining("\n\n"));

        // 使用检索到的上下文生成响应
        String prompt = "Context information:\n" + context + "\n\nUser query: " + userQuery;
        return chatModel.generate(prompt);
    }
}
```

这种模式使得 RAG 应用程序中检索组件与生成组件之间能够实现清晰的分离。

## 元数据过滤器 {#metadata-filters}

本节介绍了可用于针对查询结果的各种过滤器。

### 过滤字符串 {#_filter_string}

您可以将类 SQL 的过滤表达式作为 `String` 传递给 `similaritySearch` 重载之一。

请参考以下示例：

- `"country == 'BG'"`
- `"genre == 'drama' && year >= 2020"`
- `"genre in ['comedy', 'documentary', 'drama']"`

### Filter.Expression {#_filter_expression}

您可以使用公开了流畅 API 的 `FilterExpressionBuilder` 来创建 `Filter.Expression` 的实例。
简单示例如下：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();
Expression expression = this.b.eq("country", "BG").build();
```

您可以使用以下运算符构建复杂的表达式：

```text
EQUALS: '=='
MINUS : '-'
PLUS: '+'
GT: '>'
GE: '>='
LT: '<'
LE: '<='
NE: '!='
```

您可以使用以下运算符组合表达式：

```text
AND: 'AND' | 'and' | '&&';
OR: 'OR' | 'or' | '||';
```

请参考以下示例：

```java
Expression exp = b.and(b.eq("genre", "drama"), b.gte("year", 2020)).build();
```

您还可以使用以下运算符：

```text
IN: 'IN' | 'in';
NIN: 'NIN' | 'nin';
NOT: 'NOT' | 'not';
```

请参考以下示例：

```java
Expression exp = b.and(b.in("genre", "drama", "documentary"), b.not(b.lt("year", 2020))).build();
```

您还可以使用以下运算符：

```text
IS: 'IS' | 'is';
NULL: 'NULL' | 'null';
NOT NULL: 'NOT NULL' | 'not null';
```

请参考以下示例：

```java
Expression exp = b.and(b.isNull("year")).build();
Expression exp = b.and(b.isNotNull("year")).build();
```

::: info
`IS NULL` 和 `IS NOT NULL` 尚未在所有向量存储中实现。
:::

### 分区共享索引 {#_partitioning_a_shared_index}

单个向量存储通常由许多逻辑文档组共享——例如，一个索引保存着多个客户、项目或知识库的内容。
`VectorStore` 在整个索引上运行，并根据相似度以及您提供的过滤器返回或删除文档，因此过滤表达式用于选择您要处理的组。

其方法是在写入时使用标识其所属组的元数据标记每个文档，然后在搜索和删除时应用匹配的过滤器：

```java
// 写入时，记录文档所属的组。
Document document = new Document(content, Map.of("group", groupId));
vectorStore.add(List.of(document));

// 搜索时，选择该组的文档。
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query(query)
    .filterExpression("group == '" + groupId + "'")
    .build());

// 按过滤器删除时，定位到同一个组。
Filter.Expression scoped = new FilterExpressionBuilder().eq("group", groupId).build();
vectorStore.delete(scoped);
```

以下几项做法可以保持各组之间清晰分离：

- 在写入时为每个文档添加标识元数据，以便后续始终可用于过滤。
- 在搜索和删除时始终一致地应用对应的过滤器，使操作仅影响目标组。

## 从向量存储中删除文档 {#_deleting_documents_from_vector_store}

向量存储接口提供了多种删除文档的方法，允许您通过特定文档 ID 或使用过滤表达式来移除数据。

### 按文档 ID 删除 {#_delete_by_document_ids}

删除文档最简单的方法是提供文档 ID 列表：

```java
void delete(List<String> idList);
```

此方法会移除 ID 与所提供列表中的 ID 匹配的所有文档。
如果列表中的任何 ID 在存储中不存在，它将被忽略。

**用法示例**

```java
// 创建并添加文档
Document document = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(document));

// 按 ID 删除文档
vectorStore.delete(List.of(document.getId()));
```

### 按过滤表达式删除 {#_delete_by_filter_expression}

对于更复杂的删除条件，您可以使用过滤表达式：

```java
void delete(Filter.Expression filterExpression);
```

此方法接受一个 `Filter.Expression` 对象，该对象定义了应删除哪些文档的条件。
当您需要根据文档的元数据属性删除文档时，该方法特别有用。

**用法示例**

```java
// 创建具有不同元数据的测试文档
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));

// 将文档添加到存储
vectorStore.add(List.of(bgDocument, nlDocument));

// 使用过滤表达式删除来自保加利亚的文档
Filter.Expression filterExpression = new Filter.Expression(
    Filter.ExpressionType.EQ,
    new Filter.Key("country"),
    new Filter.Value("Bulgaria")
);
vectorStore.delete(filterExpression);

// 通过搜索验证删除
SearchRequest request = SearchRequest.builder()
    .query("World")
    .filterExpression("country == 'Bulgaria'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 结果将为空，因为保加利亚文档已被删除
```

### 按字符串过滤表达式删除 {#_delete_by_string_filter_expression}

为方便起见，您还可以使用基于字符串的过滤表达式来删除文档：

```java
void delete(String filterExpression);
```

此方法在内部将提供的字符串过滤器转换为 `Filter.Expression` 对象。
当您拥有字符串格式的过滤条件时，这非常有用。

**用法示例**

```java
// 创建并添加文档
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(bgDocument, nlDocument));

// 使用字符串过滤器删除保加利亚文档
vectorStore.delete("country == 'Bulgaria'");

// 验证剩余文档
SearchRequest request = SearchRequest.builder()
    .query("World")
    .topK(5)
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 结果将仅包含荷兰文档
```

### 调用删除 API 时的错误处理 {#_error_handling_when_calling_the_delete_api}

在发生错误时，所有删除方法都可能抛出异常：

最佳做法是将删除操作包装在 try-catch 块中：

**用法示例**

```java
try {
    vectorStore.delete("country == 'Bulgaria'");
}
catch (Exception  e) {
    logger.error("Invalid filter expression", e);
}
```

### 文档版本控制用例 {#_document_versioning_use_case}

一个常见的场景是管理文档版本，在该场景中，您需要上传文档的新版本同时移除旧版本。以下是如何使用过滤表达式处理此情况：

**用法示例**

```java
// 创建带有版本元数据的初始文档 (v1)
Document documentV1 = new Document(
    "AI and Machine Learning Best Practices",
    Map.of(
        "docId", "AIML-001",
        "version", "1.0",
        "lastUpdated", "2024-01-01"
    )
);

// 将 v1 添加到向量存储
vectorStore.add(List.of(documentV1));

// 创建同一文档的更新版本 (v2)
Document documentV2 = new Document(
    "AI and Machine Learning Best Practices - Updated",
    Map.of(
        "docId", "AIML-001",
        "version", "2.0",
        "lastUpdated", "2024-02-01"
    )
);

// 首先，使用过滤表达式删除旧版本
Filter.Expression deleteOldVersion = new Filter.Expression(
    Filter.ExpressionType.AND,
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("docId"),
        new Filter.Value("AIML-001")
    ),
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("version"),
        new Filter.Value("1.0")
    )
);
vectorStore.delete(deleteOldVersion);

// 添加新版本
vectorStore.add(List.of(documentV2));

// 验证仅存在 v2
SearchRequest request = SearchRequest.builder()
    .query("AI and Machine Learning")
    .filterExpression("docId == 'AIML-001'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 结果将仅包含文档的 v2 版本
```

您还可以使用字符串过滤表达式来实现相同的目的：

**用法示例**

```java
// 使用字符串过滤器删除旧版本
vectorStore.delete("docId == 'AIML-001' AND version == '1.0'");

// 添加新版本
vectorStore.add(List.of(documentV2));
```

### 删除文档时的性能考量 {#_performance_considerations_while_deleting_documents}

- 当您明确知道要移除哪些文档时，按 ID 列表删除通常更快。
- 基于过滤器的删除可能需要扫描索引以查找匹配的文档；但这取决于具体的向量存储实现。
- 大型删除操作应进行分批处理，以避免系统过载。
- 当根据文档属性进行删除时，请考虑使用过滤表达式，而不是先收集 ID。

## 理解向量 {#_understanding_vectors}

[理解向量](./vectordbs/understand-vectordbs.md)