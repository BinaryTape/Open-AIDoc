# 嵌入模型 API (Embedding Model API)

嵌入（Embeddings）是文本、图像或视频的数值化表示，用于捕获输入之间的关系。

嵌入的工作原理是将文本、图像和视频转换为浮点数数组，称为向量。
这些向量旨在捕获文本、图像和视频的语义。
嵌入数组的长度称为向量的维度（dimensionality）。

通过计算两段文本的向量表示之间的数值距离，应用程序可以确定用于生成这些嵌入向量的对象之间的相似度。

`EmbeddingModel` 接口旨在实现与 AI 及机器学习中的嵌入模型轻松集成。
它的主要功能是将文本转换为数值向量（通常称为嵌入）。
这些嵌入对于语义分析和文本分类等各种任务至关重要。

`EmbeddingModel` 接口的设计围绕两个主要目标：

- **可移植性 (Portability)**：该接口确保能够轻松适配各种嵌入模型。
  它允许开发者以极少的代码更改在不同的嵌入技术或模型之间进行切换。
  这种设计契合了 Spring 的模块化与可互换性理念。
- **易用性 (Simplicity)**：`EmbeddingModel` 简化了将文本转换为嵌入的过程。
  通过提供像 `embed(String text)` 和 `embed(Document document)` 这样直截了当的方法，它消除了处理原始文本数据和嵌入算法的复杂性。
  这种设计选择让开发者（尤其是刚接触 AI 的开发者）无需深入探究底层机制，就能更轻松地在应用程序中使用嵌入。

## API 概览 {#_api_overview}

嵌入模型 API 构建在通用的 [Spring AI Model API](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-model/src/main/java/org/springframework/ai/model) 之上，后者是 Spring AI 库的一部分。
因此，`EmbeddingModel` 接口扩展了 `Model` 接口，该接口提供了一组用于与 AI 模型交互的标准方法。
`EmbeddingRequest` 和 `EmbeddingResponse` 类分别继承自 `ModelRequest` 和 `ModelResponse`，用于封装嵌入模型的输入和输出。

随后，更高层级的组件使用 Embedding API 来实现针对具体嵌入模型（例如 OpenAI、Amazon Bedrock Titan、Ollama 等）的嵌入模型。

下图展示了 Embedding API 及其与 Spring AI Model API 和各类嵌入模型之间的关系：

![Embedding Model API 和通用的 Model API](/spring-ai/spring-ai-embedding-api.svg)

### EmbeddingModel {#_embeddingmodel}

本节提供 `EmbeddingModel` 接口及相关类的使用指南。

```java
public interface EmbeddingModel extends Model<EmbeddingRequest, EmbeddingResponse> {

	@Override
	EmbeddingResponse call(EmbeddingRequest request);

	/**
	 * 将给定文档的内容嵌入为向量。
	 * @param document 要嵌入的文档。
	 * @return 嵌入后的向量。
	 */
	float[] embed(Document document);

	/**
	 * 从 Document 中提取用于嵌入的文本内容。
	 * 默认情况下返回 Document.getText()。支持
	 * MetadataMode 的实现应重写此方法以返回
	 * Document.getFormattedContent(MetadataMode)，以便将元数据
	 * 包含在发送给嵌入 API 的文本中。
	 */
	default @Nullable String getEmbeddingContent(Document document) {
		return document.getText();
	}

	/**
	 * 将给定文本嵌入为向量。
	 * @param text 要嵌入的文本。
	 * @return 嵌入后的向量。
	 */
	default float[] embed(String text) {
		Assert.notNull(text, "Text must not be null");
		return this.embed(List.of(text)).iterator().next();
	}

	/**
	 * 将一批文本嵌入为向量。
	 * @param texts 要嵌入的文本列表。
	 * @return 嵌入向量列表。
	 */
	default List<float[]> embed(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.builder().build()))
			.getResults()
			.stream()
			.map(Embedding::getOutput)
			.toList();
	}

	/**
	 * 将一批文本嵌入为向量并返回 {@link EmbeddingResponse}。
	 * @param texts 要嵌入的文本列表。
	 * @return 嵌入响应。
	 */
	default EmbeddingResponse embedForResponse(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.builder().build()));
	}

	/**
	 * 根据批处理策略选择的分批方式，将一批文档嵌入为向量。
	 */
	default List<float[]> embed(List<Document> documents, @Nullable EmbeddingOptions options,
			BatchingStrategy batchingStrategy) {...}

	/**
	 * @return 嵌入向量的维数。
	 */
	default int dimensions() {
		return embed("Test String").length;
	}

}
```

这些 `embed` 方法提供了将文本转换为嵌入的多种选项，能够处理单个字符串、结构化的 `Document` 对象或批量文本。

接口还提供了多种用于嵌入文本的快捷方法，包括接收单个字符串并返回对应嵌入向量的 `embed(String text)` 方法。
所有快捷方法都是围绕 `call` 方法实现的，而 `call` 是调用嵌入模型的核心方法。

`getEmbeddingContent(Document)` 方法控制在嵌入之前如何从 `Document` 中提取文本。
默认情况下它返回 `Document.getText()`，但支持 `MetadataMode` 的嵌入模型实现（例如 OpenAI 或 Mistral AI）会重写此方法以返回 `Document.getFormattedContent(MetadataMode)`，从而确保在配置后将文档元数据包含在发送给嵌入 API 的文本中。
向量存储所依赖的批量嵌入路径使用的就是此方法。

嵌入结果以 `float[]`（即数值向量）的形式返回。

`embedForResponse` 方法提供更全面的输出，可能包含有关嵌入的附加信息。

`embed(List<Document>, EmbeddingOptions, BatchingStrategy)` 方法是向量存储使用的批处理路径：`BatchingStrategy` 会将文档拆分为符合嵌入 API 限制的批次。

`dimensions()` 方法返回嵌入向量的大小（维度）。
默认情况下，它会嵌入一个测试字符串，因此会调用嵌入模型；已知自身维度的实现类通常会重写该方法。

#### EmbeddingRequest {#_embeddingrequest}

`EmbeddingRequest` 是一个 `ModelRequest`，它接收一个文本对象列表以及可选的嵌入请求选项。
以下代码展示了 `EmbeddingRequest` 类的精简版本，省略了构造函数和其他实用方法：

```java
public class EmbeddingRequest implements ModelRequest<List<String>> {
	private final List<String> inputs;
	private final EmbeddingOptions options;
	// 省略其他方法
}
```

#### EmbeddingResponse {#_embeddingresponse}

`EmbeddingResponse` 类的结构如下：

```java
public class EmbeddingResponse implements ModelResponse<Embedding> {

	private List<Embedding> embeddings;
	private EmbeddingResponseMetadata metadata = new EmbeddingResponseMetadata();
	// 省略其他方法
}
```

`EmbeddingResponse` 类保存 AI 模型的输出，其中每个 `Embedding` 实例包含来自单个文本输入的计算结果向量数据。

`EmbeddingResponse` 类还携带关于 AI 模型响应的 `EmbeddingResponseMetadata` 元数据。

#### Embedding {#_embedding}

`Embedding` 代表单个嵌入向量。

```java
public class Embedding implements ModelResult<float[]> {
	private float[] embedding;
	private Integer index;
	private EmbeddingResultMetadata metadata;
	// 省略其他方法
}
```

## 可用的实现 {#available-implementations}

[模型提供商](../integrations/models/index.md)页面列出了实现了嵌入模型的提供商。
其中部分实现无需托管服务即可运行：[Transformers (ONNX)](../integrations/models/transformers.md) 以及社区维护的 [Quixotic AI Jinfer](../integrations/models/jinfer/embeddings.md) 在 JVM 内部计算嵌入，而 [Ollama](../integrations/models/ollama/embeddings.md) 则可在您自己的本地机器上运行。