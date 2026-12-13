# Embeddings Model API

Embeddings（嵌入）是文本、图像或视频的数值表示，用于捕捉输入之间的关系。

Embeddings 的工作原理是将文本、图像和视频转换为浮点数数组，这些数组称为向量。
这些向量旨在捕捉文本、图像和视频的含义。
Embedding 数组的长度称为向量的维度。

通过计算两段文本的向量表示之间的数值距离，应用程序可以确定用于生成嵌入向量的对象之间的相似度。

`EmbeddingModel` 接口旨在实现与 AI 和机器学习中嵌入模型的直接集成。
它的主要功能是将文本转换为数值向量，通常称为嵌入（embeddings）。
这些嵌入对于语义分析和文本分类等各种任务至关重要。

EmbeddingModel 接口的设计围绕两个主要目标：

- **可移植性 (Portability)**：该接口确保在各种嵌入模型之间轻松适配。
  它允许开发者以最小的代码更改在不同的嵌入技术或模型之间切换。
  这种设计符合 Spring 的模块化和可互换性理念。
- **简单性 (Simplicity)**：EmbeddingModel 简化了将文本转换为嵌入的过程。
  通过提供像 `embed(String text)` 和 `embed(Document document)` 这样简单直接的方法，它消除了处理原始文本数据和嵌入算法的复杂性。这种设计选择使开发者（特别是刚接触 AI 的开发者）更容易在其应用程序中使用嵌入，而无需深入研究底层机制。

## API 概述 {#_api_overview}

Embedding Model API 构建在通用 [Spring AI Model API](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-model/src/main/java/org/springframework/ai/model) 之上，后者是 Spring AI 库的一部分。
因此，EmbeddingModel 接口扩展了 `Model` 接口，后者提供了一组用于与 AI 模型交互的标准方法。继承自 `ModelRequest` 和 `ModelResponse` 的 `EmbeddingRequest` 与 `EmbeddingResponse` 类分别用于封装嵌入模型的输入和输出。

Embedding API 又被更高层级的组件用于为特定的嵌入模型实现嵌入模型，例如 OpenAI、Titan、Ollie 等。

下图展示了 Embedding API 及其与 Spring AI Model API 和 Embedding Models 之间的关系：

![embeddings api](/spring-ai/embeddings-api.jpg)

### EmbeddingModel {#_embeddingmodel}

本节提供 `EmbeddingModel` 接口及相关类的指南。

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
	 * 默认返回 Document.getText()。支持 MetadataMode 的实现
	 * 应重写此方法以返回 Document.getFormattedContent(MetadataMode)，
	 * 以便在发送给嵌入 API 的文本中包含元数据。
	 */
	default String getEmbeddingContent(Document document) {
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
	 * @return 嵌入向量的列表。
	 */
	default List<float[]> embed(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.EMPTY))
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
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.EMPTY));
	}

	/**
	 * @return 嵌入向量的维度数。该值特定于具体的生成模型。
	 */
	default int dimensions() {
		return embed("Test String").size();
	}

}
```

`embed` 方法提供了将文本转换为嵌入的多种选项，支持单个字符串、结构化的 `Document` 对象或批量文本。

该接口提供了多个用于嵌入文本的快捷方法，包括接收单个字符串并返回对应嵌入向量的 `embed(String text)` 方法。
所有快捷方法均围绕 `call` 方法实现，该方法是调用嵌入模型的主要方法。

`getEmbeddingContent(Document)` 方法控制在嵌入之前如何从 `Document` 中提取文本。
默认情况下它返回 `Document.getText()`，但支持 `MetadataMode` 的嵌入模型实现（例如 OpenAI 或 Mistral AI）会重写此方法以返回 `Document.getFormattedContent(MetadataMode)`，从而确保在配置后，发送给嵌入 API 的文本中包含文档元数据。
向量存储所依赖的批量嵌入路径正是使用此方法。

通常，嵌入操作返回一个浮点数列表，以数值向量格式表示嵌入。

`embedForResponse` 方法提供了更全面的输出，可能包含有关嵌入的附加信息。

`dimensions` 方法是一个便捷的工具，可供开发者快速确定嵌入向量的大小，这对于理解嵌入空间以及后续处理步骤非常重要。

#### EmbeddingRequest {#_embeddingrequest}

`EmbeddingRequest` 是一个 `ModelRequest`，它接收一个文本对象列表以及可选的嵌入请求选项。
以下代码清单展示了 `EmbeddingRequest` 类的截断版本，排除了构造函数和其他实用工具方法：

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

`EmbeddingResponse` 类保存 AI 模型的输出，每个 `Embedding` 实例包含来自单个文本输入的结果向量数据。

`EmbeddingResponse` 类还携带有关 AI 模型响应的 `EmbeddingResponseMetadata` 元数据。

#### Embedding {#_embedding}

`Embedding` 表示单个嵌入向量。

```java
public class Embedding implements ModelResult<float[]> {
	private float[] embedding;
	private Integer index;
	private EmbeddingResultMetadata metadata;
	// 省略其他方法
}
```

## 可用实现 {#available-implementations}

在内部，各种 `EmbeddingModel` 实现使用不同的底层库和 API 来执行嵌入任务。以下是部分可用的 `EmbeddingModel` 实现：

- [Spring AI OpenAI Embeddings](./embeddings/openai-embeddings.md)
- [Spring AI Ollama Embeddings](./embeddings/ollama-embeddings.md)
- [Spring AI Transformers (ONNX) Embeddings](./embeddings/onnx.md)
- [Qxotic jinfer Embeddings](./embeddings/jinfer-embeddings.md)（JVM 内本地推理）
- [Spring AI PostgresML Embeddings](./embeddings/postgresml-embeddings.md)
- [Spring AI Bedrock Cohere Embeddings](./embeddings/bedrock-cohere-embedding.md)
- [Spring AI Bedrock Titan Embeddings](./embeddings/bedrock-titan-embedding.md)
- [Spring AI VertexAI Embeddings](./embeddings/vertexai-embeddings-text.md)
- [Spring AI Mistral AI Embeddings](./embeddings/mistralai-embeddings.md)