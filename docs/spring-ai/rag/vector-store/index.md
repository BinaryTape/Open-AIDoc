# Vector Store API

向量数据库是一种特殊类型的数据库，在 AI 应用程序中扮演着至关重要的角色。

在向量数据库中，查询不同于传统的关系型数据库。
它们执行的是相似度搜索，而不是精确匹配。
当以一个向量作为查询输入时，向量数据库会返回与该查询向量“相似”的向量。
有关如何在宏观层面上计算该相似度的更多详情，请参阅[向量相似度](./vectors.md#vectordbs-similarity)。

向量数据库用于将您的数据与 AI 模型进行集成。
使用它们的第一步是将数据加载到向量数据库中。
然后，当需要向 AI 模型发送用户查询时，首先检索出一组相似文档。
接着，这些文档将作为用户问题的上下文，与用户的查询一起发送给 AI 模型。
这种技术被称为[检索增强生成 (RAG)](../../concepts.md#concept-rag)。

以下各节介绍了用于多种向量数据库实现的 Spring AI 接口以及一些高级示例用法。

最后一节旨在揭开向量数据库中相似度搜索底层方法的神秘面纱。

## API 概述 {#api-overview}

本节将对 Spring AI 框架中的 `VectorStore` 接口及其关联类提供指引。

Spring AI 通过 `VectorStore` 接口及其只读副本 `VectorStoreRetriever` 接口，提供了用于与向量数据库交互的抽象 API。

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

该函数式接口专为只需从向量存储中检索文档而无需执行任何变更操作的用例而设计。
它遵循最小权限原则，仅公开文档检索所必需的功能。

### VectorStore 接口 {#_vectorstore_interface}

`VectorStore` 接口继承了 `VectorStoreRetriever` 并添加了变更功能：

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
`add` 会为您计算嵌入向量，而 `upsert` 则写入您自行提供的嵌入向量；请参阅[写入用户提供的嵌入向量](#writing-precomputed-embeddings)。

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

要将数据插入到向量数据库中，请将其封装在 `Document` 对象中。
`Document` 类封装了来自数据源（例如 PDF 或 Word 文档）的内容，并包含表示为字符串的文本。
它还包含键值对形式的元数据，包括文件名等详细信息。

插入向量数据库后，文本内容会使用嵌入模型转换为数值数组（即 `float[]`），称为向量嵌入。
嵌入模型（例如 [Word2Vec](https://en.wikipedia.org/wiki/Word2vec)、[GLoVE](https://en.wikipedia.org/wiki/GloVe_(machine_learning)) 和 [BERT](https://en.wikipedia.org/wiki/BERT_(language_model))，或 OpenAI 的 `text-embedding-ada-002`）用于将单词、句子或段落转换为这些向量嵌入。

向量数据库的作用是存储这些嵌入向量并便于对其进行相似度搜索。
它本身不会生成嵌入向量。
若要创建向量嵌入，应使用 `EmbeddingModel`。

接口中的 `similaritySearch` 方法允许检索与给定查询字符串相似的文档。
可以使用以下形参对这些方法进行微调：

- `k`：指定要返回的相似文档最大数量的整数。这通常被称为“top K”搜索或“K 最近邻”（KNN）。
- `threshold`：取值范围为 0 到 1 的双精度浮点数，值越接近 1 表示相似度越高。默认情况下，例如将阈值设置为 0.75，则仅返回相似度高于该值的文档。
- `Filter.Expression`：用于传递流式 DSL（领域专用语言）表达式的类，其作用类似于 SQL 中的 'where' 子句，但仅适用于 `Document` 的元数据键值对。
- `filterExpression`：基于 ANTLR4 的外部 DSL，接受字符串形式的过滤表达式。例如，对于 country、year 和 `isActive` 等元数据键，您可以使用如下表达式：`country == 'UK' && year >= 2020 && isActive == true.`。

有关 `Filter.Expression` 的更多信息，请参阅[元数据过滤器](./filters.md)一节。

## 使用示例 {#_example_usage}

若要计算向量数据库的嵌入向量，您需要选择一个与所使用的高级 AI 模型相匹配的嵌入模型。

例如，对于 OpenAI 的 ChatGPT，我们使用 `OpenAiEmbeddingModel` 以及名为 `text-embedding-ada-002` 的模型。

Spring Boot starter 针对 OpenAI 的自动配置会在 Spring 应用程序上下文中提供一个 `EmbeddingModel` 实现，以便进行依赖注入。

### 写入向量存储 {#_writing_to_a_vector_store}

将数据加载到向量存储中的常规用法通常在类似批处理的作业中完成，首先将数据加载到 Spring AI 的 `Document` 类中，然后调用 `VectorStore` 接口上的 `add` 方法。

给定一个源文件的 `String` 引用（该文件代表包含我们要加载到向量数据库中的数据的 JSON 文件），我们使用 Spring AI 的 `JsonReader` 读取 JSON 中的特定字段，将其拆分为小片段，然后将这些小片段传递给向量存储实现。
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
如果您已经拥有这些向量，请改用 `upsert` 按原样写入它们；请参阅[写入用户提供的嵌入向量](#writing-precomputed-embeddings)。

### 写入用户提供的嵌入向量 {#writing-precomputed-embeddings}

`add` 使用存储自身的嵌入模型为存储内的每个文档计算嵌入向量。
有时您已经拥有这些向量，并希望直接写入而不再重新嵌入：例如提供商的批量 API 在夜间以半价计算了它们、另一个团队负责嵌入流水线，或者您正在从一个同时导出文本和向量的系统中进行迁移。
对于这些情况，`VectorStore` 接口提供了 `upsert` 方法，它接收配对在 `EmbeddedDocument` 中的文档及其向量，且自身绝不执行任何嵌入操作：

```java
public record EmbeddedDocument(Document document, float[] embedding) {
}
```

顾名思义，`upsert` 根据 ID 进行替换：再次写入相同的 ID 会覆盖现有行，而不是添加重复项。
这使得具有稳定 ID 的重新运行变得安全，这对于失败后可能重试的摄取作业非常有用。

```java
@Autowired
VectorStore vectorStore;

// 您在别处计算的向量
float[] embedding = ...;
Document document = new Document("8f14e45f-ceea-467a-9a3e-5b1c2d6f7a90", "some text",
        Map.of("source", "manual"));

this.vectorStore.upsert(List.of(new EmbeddedDocument(document, embedding)));
```

::: info
某些存储会对文档 ID 进行约束。
Qdrant 要求使用 UUID，而 `PgVectorStore` 会将 ID 存储在 UUID 列中（除非您配置了 `idType`），因此任意字符串在这些存储上都会失败。
根据您自己的键派生 UUID（例如 `UUID.nameUUIDFromBytes(key.getBytes(UTF_8))`）可以在多次运行之间保持 ID 稳定，这正是让重新运行能够替换该行而不是添加第二行的关键。
:::

若要通过 `upsert` 写入纯文本，请先对其进行嵌入并提交结果：

```java
@Autowired
EmbeddingModel embeddingModel;

float[] vector = this.embeddingModel.embed(document);
this.vectorStore.upsert(List.of(new EmbeddedDocument(document, vector)));
```

`upsert` 在各个存储中是可选择性启用的（opt-in）：默认实现会抛出 `UnsupportedOperationException`，因此只有实现了该方法的存储才支持它。
它适用于 pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j 和 Couchbase，后续还将支持更多存储。
继承 `AbstractObservationVectorStore` 的自定义存储可以通过实现 `doUpsert` 并重写 `supportsUpsert()` 返回 `true` 来选择启用；对于使用查询嵌入向量进行搜索，对应的组合是 `doSimilaritySearch(float[], SearchRequest)` 和 `supportsQueryEmbeddingSearch()`。
`EmbeddedDocument` 会拒绝为空或包含 `NaN` 或无穷大的向量，当向量来自您无法控制的流水线时，这一点非常值得注意：否则 `NaN` 会破坏距离计算而不是直接报错。
某些存储会针对余弦相似度对向量进行归一化（Redis 和 Qdrant 就在其中），因此存储保留的内容在长度上可能与您写入的内容不同，但方向保持一致。
搜索不受影响，但切勿依赖从存储的原生客户端中读取回完全相同的原始向量。
当存储知道其索引维度时，它会在写入任何内容之前对照该维度检查批次中的每个向量，因此尺寸错误的向量会快速失败并且无法部分写入。
存储通过您配置的 `dimensions` 值确定该维度，否则从现有的索引、表或集合中读取。
它仅在必须自行创建索引时才会向嵌入模型询问宽度，而绝不会在针对已存在的索引检查向量时询问，因为模型的宽度并不能说明现有索引的宽度。
因此，仅对现有索引执行 upsert 操作或配置了 `dimensions` 的应用程序永远不会联系嵌入模型，也不需要能够访问它。
如果无法确定维度（例如由于当前无法读取索引），检查将留给数据库，数据库会以自己的错误拒绝该向量。
存储会在下一次调用时尝试重新读取维度。
声明为纯 `vector`（未指定大小）的 pgvector 列接受任何宽度，因此那里也不会进行任何检查。
Redis 无法将检查留给数据库：它会毫无怨言地存储尺寸错误的向量，然后永远找不到它，因此 `RedisVectorStore` 会直接拒绝写入。
一旦获知维度，存储就会记住它，因此在以不同的宽度重新创建索引后，请创建新的存储实例。

由于向量来自存储外部，因此使其与索引保持一致需要由您来把控。
有三件事必须达成一致，而系统仅为您检查第一项：

- **宽度**

  您的嵌入模型决定宽度，并且创建索引时必须采用相同的宽度，例如存储构建器上的 `dimensions(1024)` 或映射声明为 1024 的预创建索引。
  不匹配会在第一次写入时失败。

- **向量空间**

  没有任何机制记录哪一行是由哪个模型生成的，因此由一个模型写入并使用来自不同嵌入空间的模型进行搜索的向量，返回的结果看似合理但毫无意义，且全程不会出现任何错误。
  将模型名称和版本写入元数据几乎没有成本，并且能告知后续读取者某一行实际包含的内容。

- **查询端**

  使用查询文本进行的 `similaritySearch` 会使用存储自带的 `EmbeddingModel` 对查询进行嵌入，因此该模型生成的向量必须与您执行 upsert 的向量处于相同的空间且具有相同的宽度。
  为了避开存储的模型，您可以使用相同的模型自行嵌入查询并使用向量进行搜索；请参阅[使用用户提供的查询嵌入向量进行搜索](#searching-with-precomputed-embeddings)。

### 为非文本或超大内容建立索引 {#_indexing_non_text_or_oversized_content}

对于文本，存储会将文档及其向量一起保留在一行中：搜索匹配向量并返回文本。
多模态模型打破了这一假设。
它为您提供了图像、视频片段或音频剪辑的可搜索向量，但内容本身存放在 S3、CDN 或数据库中，行中没有可放置的文本。
这同样适用于由于过大而无法放入单行的文本，例如分块索引的完整文章。

此时该行将保留除内容之外的所有内容：ID、元数据、向量以及指向内容存放位置的指针。
该指针放在 `DocumentMetadata.CONTENT_REF` 下的元数据中，存储永远不会对其进行解析：它是一个 S3 URI、CDN URL 或数据库键，只能由您的应用程序解析。
这样的行是通过 `upsert` 写入的，因为多模态模型提供的向量是由您自行提供的：

```java
byte[] frame = ...;                                 // 图像/视频/音频字节
float[] embedding = multimodalModel.embed(frame);   // 您的多模态模型

String key = "video-42/frame-4711";

Document reference = Document.builder()
    // 稳定且符合 UUID 格式，因此重新运行会替换该行
    .id(UUID.nameUUIDFromBytes(key.getBytes(UTF_8)).toString())
    .text("")                                       // 为空：内容存放在别处
    .metadata(DocumentMetadata.CONTENT_REF.value(), "s3://media/video-42.mp4#t=4711")
    .metadata("camera", "north-gate")               // 像任何行一样仍可被过滤
    .build();

this.vectorStore.upsert(List.of(new EmbeddedDocument(reference, embedding)));
```

::: info
空的文本正是让文档有效的原因；它不是内容。
携带 `CONTENT_REF` 的文档是一行引用，即使 `isText()` 返回 true 也是如此。
`upsert` 出于这个原因要求必须有文本：没有任何存储可以持久化不携带任何文本的行，因此媒体文档会被直接拒绝而不是部分写入。
:::

该指针是一个普通的元数据条目。
框架中没有任何内容会读取或验证它，因此保持其非空取决于您。
仍然具有自身真实文本的行可以通过 `add` 写入，这就是摘要或分块保留指向完整文章的指针的方式：

```java
Document chunk = Document.builder()
    .text(chunkText)                                                  // 真实的文本，因此 add 可以对其进行嵌入
    .metadata(DocumentMetadata.CONTENT_REF.value(), "articles/1042")  // 完整文章的存放位置
    .build();

this.vectorStore.add(List.of(chunk));
```

只有文本为空的行才必须通过 `upsert`，因为 `add` 会嵌入文本，而此时没有可供嵌入的内容。

搜索保持不变。
`similaritySearch` 与往常一样匹配向量并返回 `Document`，对于这些行，调用方会追踪指针：

```java
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder()
    .query("a truck at the north gate after dark")   // 由相同的多模态模型进行嵌入
    .filterExpression("camera == 'north-gate'")
    .build());

for (Document doc : results) {
    String ref = (String) doc.getMetadata().get(DocumentMetadata.CONTENT_REF.value());
    byte[] frame = mediaStorage.fetch(ref);           // S3、CDN 或指针指向的任何位置
}
```

::: warning
此处涉及两个模型，并且它们必须在同一个空间中生成具有相同维度的向量：一个用于嵌入内容，另一个是存储自带的 `EmbeddingModel`（用于在 `similaritySearch` 内部嵌入查询）。
Spring AI 的 `VertexAiMultimodalEmbeddingModel` 将文本和图像置于同一个 1408 维空间中，但它实现的是 `DocumentEmbeddingModel` 而非 `EmbeddingModel`，因此若要在两端都使用它，需要为存储对其进行包装。
若改为接入普通的文本模型，您的查询将完全落入不同的空间：如果维度不同则会报错，如果碰巧匹配则会静默返回毫无意义的结果。
:::

::: info
Redis 仅返回构建存储时声明的元数据字段，因此必须声明 `content_ref` 指针才能在读取后留存：`.metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))`。
对于您过滤的任何字段（例如上面的 `camera`）也是如此。
向已有索引的存储中添加字段意味着重新创建索引。
:::

### 从向量存储读取 {#_reading_from_a_vector_store}

随后，当用户问题传递到 AI 模型中时，会进行相似度搜索以检索相似文档，然后将这些文档作为用户问题的上下文“填充”到 prompt 中。

对于只读操作，您可以使用 `VectorStore` 接口或针对性更强的 `VectorStoreRetriever` 接口：

```java
@Autowired
VectorStoreRetriever retriever; // 此处也可以使用 VectorStore

String question = "<question from user>";
List<Document> similarDocuments = retriever.similaritySearch(question);

// 或者使用更具体的搜索参数
SearchRequest request = SearchRequest.builder()
    .query(question)
    .topK(5)                       // 返回前 5 条结果
    .similarityThreshold(0.7)      // 仅返回相似度评分 >= 0.7 的结果
    .build();

List<Document> filteredDocuments = retriever.similaritySearch(request);
```

可以将其他选项传递给 `similaritySearch` 方法，以定义要检索的文档数量以及相似度搜索的阈值。

### 使用用户提供的查询嵌入向量进行搜索 {#searching-with-precomputed-embeddings}

使用文本进行搜索会使用存储自身的 `EmbeddingModel` 对查询进行嵌入。
如果您的应用程序自行计算其嵌入向量（例如因为向量是通过 `upsert` 写入的），则可以采用相同的方式嵌入查询并使用向量进行搜索：

```java
float[] queryEmbedding = myEmbeddingPipeline.embed(question);

SearchRequest request = SearchRequest.builder()
    .topK(5)
    .similarityThreshold(0.7)
    .filterExpression("tenant == 'acme'")
    .build();

List<Document> documents = retriever.similaritySearch(queryEmbedding, request);
```

请求提供了除查询之外的所有内容：`topK`、相似度阈值和过滤表达式。
其查询文本（如果已设置）将被忽略。
存储的 `EmbeddingModel` 永远不会被使用，因此通过 `upsert` 写入并以这种方式搜索的应用程序不需要能够访问它。

查询嵌入向量必须来自兼容的编码器，且与它所比对的向量处于相同的嵌入空间中。
这通常是同一个模型，但某些提供商希望对文档和查询使用不同的设置（例如为每种设置单独的输入类型），因此请使用专用于查询的设置。
来自不同嵌入空间的查询向量在维度碰巧匹配时不会被拒绝；搜索只会返回看起来合理但毫无意义的结果。
系统为您检查的内容包括：向量不得为空，不得包含 `NaN` 或无穷大，且在其维度已知时必须与存储的维度相匹配。

与 `upsert` 一样，使用查询嵌入向量进行搜索在各个存储中是可选择性启用的：默认实现会抛出 `UnsupportedOperationException`。
它适用于 pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j 和 Couchbase。

### 读写操作分离 {#_separation_of_read_and_write_operations}

使用独立的接口可以让您明确定义哪些组件需要写权限，哪些组件只需要读权限：

```java
// 需要完整访问权限的服务中的写操作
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

// 仅需要检索功能的服务中的只读操作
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

这种关注点分离有助于限制仅真正需要变更操作的组件才能访问这些操作，从而构建出更易于维护和更安全的应用程序。

## 使用 VectorStoreRetriever 进行检索操作 {#_retrieval_operations_with_vectorstoreretriever}

`VectorStoreRetriever` 接口提供了向量存储的只读视图，仅公开相似度搜索功能。
这遵循了最小权限原则，在 RAG（检索增强生成）应用程序中尤其有用，因为在这些应用程序中您只需要检索文档而无需修改底层数据。

### 使用 VectorStoreRetriever 的优势 {#_benefits_of_using_vectorstoreretriever}

1. ***关注点分离***：明确分离读操作与写操作。
2. ***接口隔离***：仅需要检索功能的客户端不会暴露在变更方法之下。
3. ***函数式接口***：对于简单用例，可以使用 lambda 表达式或方法引用来实现。
4. ***减少依赖***：仅需要执行搜索的组件无需依赖完整的 `VectorStore` 接口。

### 使用示例 {#_example_usage_2}

当您只需要执行相似度搜索时，可以直接使用 `VectorStoreRetriever`：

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

在此示例中，该服务仅依赖于 `VectorStoreRetriever` 接口，这明确表明它仅执行检索操作且不会修改向量存储。

### 与 RAG 应用程序集成 {#_integration_with_rag_applications}

`VectorStoreRetriever` 接口在 RAG 应用程序中特别有用，在此类程序中您需要检索相关文档来为 AI 模型提供上下文：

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
            .map(Document::getText)
            .collect(Collectors.joining("\n\n"));

        // 使用检索到的上下文生成响应
        String prompt = "Context information:\n" + context + "\n\nUser query: " + userQuery;
        return chatModel.call(prompt);
    }
}
```

该模式允许在 RAG 应用程序中将检索组件与生成组件彻底分离开来。

## 理解向量 {#_understanding_vectors}

[理解向量](./vectors.md)

## 本节内容 {#_in_this_section}

- [元数据过滤器](./filters.md)
- [批处理与架构初始化](./batching.md)
- [删除文档](./delete.md)
- [理解向量](./vectors.md)