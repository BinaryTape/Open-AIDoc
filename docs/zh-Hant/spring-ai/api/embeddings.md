# Embeddings Model API

嵌入（Embeddings）是文字、影像或影片的數值表示形式，用於捕捉輸入之間的關聯性。

嵌入的運作方式是將文字、影像和影片轉換為浮點數陣列，稱為向量（vectors）。
這些向量旨在捕捉文字、影像和影片的語意。
嵌入陣列的長度稱為向量的維度（dimensionality）。

透過計算兩段文字之向量表示之間的數值距離，應用程式可以判定用來產生嵌入向量的物件之間的相似度。

`EmbeddingModel` 介面旨在簡化與 AI 和機器學習中嵌入模型的整合。
其主要功能是將文字轉換為數值向量，通常稱為嵌入（embeddings）。
這些嵌入對於語意分析和文字分類等各類任務至關重要。

`EmbeddingModel` 介面的設計圍繞著兩個主要目標：

- **可移植性（Portability）**：此介面確保了在各種嵌入模型之間的易適應性。它允許開發人員只需修改極少的程式碼，即可在不同的嵌入技術或模型之間切換。此設計符合 Spring 的模組化與可互換性哲學。
- **簡潔性（Simplicity）**：`EmbeddingModel` 簡化了將文字轉換為嵌入的過程。透過提供如 `embed(String text)` 和 `embed(Document document)` 等直覺的方法，免去了處理原始文字資料和嵌入演算法的複雜度。這種設計選擇使開發人員（尤其是剛接觸 AI 的開發人員）更容易在應用程式中使用嵌入，而無需深入研究底層機制。

## API 概觀 {#_api_overview}

Embedding Model API 建置於通用的 [Spring AI Model API](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-model/src/main/java/org/springframework/ai/model) 之上，後者是 Spring AI 程式庫的一部分。
因此，`EmbeddingModel` 介面繼承了 `Model` 介面，該介面提供了一組與 AI 模型互動的標準方法。繼承自 `ModelRequest` 和 `ModelResponse` 的 `EmbeddingRequest` 與 `EmbeddingResponse` 類別分別用於封裝嵌入模型的輸入和輸出。

Embedding API 接著被更高層級的組件用來實作特定嵌入模型的 Embedding Model，例如 OpenAI、Titan、Ollie 等。

下圖展示了 Embedding API 及其與 Spring AI Model API 和 Embedding Models 的關係：

![embeddings api](/spring-ai/embeddings-api.jpg)

### EmbeddingModel {#_embeddingmodel}

本節提供 `EmbeddingModel` 介面及相關類別的指引。

```java
public interface EmbeddingModel extends Model<EmbeddingRequest, EmbeddingResponse> {

	@Override
	EmbeddingResponse call(EmbeddingRequest request);

	/**
	 * 將指定文件的內容嵌入為向量。
	 * @param document 要進行嵌入的文件。
	 * @return 嵌入後的向量。
	 */
	float[] embed(Document document);

	/**
	 * 從 Document 中擷取用於嵌入的文字內容。
	 * 預設傳回 Document.getText()。支援
	 * MetadataMode 的實作應覆寫此方法以傳回
	 * Document.getFormattedContent(MetadataMode)，以便將元資料
	 * 包含在傳送至嵌入 API 的文字中。
	 */
	default String getEmbeddingContent(Document document) {
		return document.getText();
	}

	/**
	 * 將指定文字嵌入為向量。
	 * @param text 要進行嵌入的文字。
	 * @return 嵌入後的向量。
	 */
	default float[] embed(String text) {
		Assert.notNull(text, "Text must not be null");
		return this.embed(List.of(text)).iterator().next();
	}

	/**
	 * 將批次文字嵌入為向量。
	 * @param texts 要進行嵌入的文字清單。
	 * @return 嵌入向量的清單。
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
	 * 將批次文字嵌入為向量並傳回 {@link EmbeddingResponse}。
	 * @param texts 要進行嵌入的文字清單。
	 * @return 嵌入回應。
	 */
	default EmbeddingResponse embedForResponse(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.EMPTY));
	}

	/**
	 * @return 嵌入向量的維度數量。此數值取決於具體模型。
	 */
	default int dimensions() {
		return embed("Test String").size();
	}

}
```

`embed` 方法提供了將文字轉換為嵌入的多種選項，支援單一字串、結構化的 `Document` 物件或批次文字。

系統提供了多個用於嵌入文字的捷徑方法，包括接受單一字串並傳回對應嵌入向量的 `embed(String text)` 方法。
所有捷徑方法都是圍繞著 `call` 方法實作的，而 `call` 是叫用嵌入模型的主要方法。

`getEmbeddingContent(Document)` 方法控制在進行嵌入之前如何從 `Document` 中擷取文字。
預設情況下，它會傳回 `Document.getText()`；但支援 `MetadataMode` 的嵌入模型實作（例如 OpenAI 或 Mistral AI）會覆寫此方法以傳回 `Document.getFormattedContent(MetadataMode)`，以確保在設定後將文件元資料包含在傳送至嵌入 API 的文字中。
向量存放區（vector stores）所依賴的批次嵌入路徑便是使用此方法。

通常，嵌入會傳回浮點數清單，以數值向量格式表示嵌入。

`embedForResponse` 方法提供更全面的輸出，其中可能包含有關嵌入的額外資訊。

`dimensions` 方法是開發人員快速確定嵌入向量大小的便利工具，這對於理解嵌入空間以及後續處理步驟非常重要。

#### EmbeddingRequest {#_embeddingrequest}

`EmbeddingRequest` 是一個 `ModelRequest`，它接受文字物件清單以及選用的嵌入請求選項。
以下程式碼清單顯示了 `EmbeddingRequest` 類別的截斷版本，省略了建構函式和其他公用程式方法：

```java
public class EmbeddingRequest implements ModelRequest<List<String>> {
	private final List<String> inputs;
	private final EmbeddingOptions options;
	// 省略其他方法
}
```

#### EmbeddingResponse {#_embeddingresponse}

`EmbeddingResponse` 類別的結構如下：

```java
public class EmbeddingResponse implements ModelResponse<Embedding> {

	private List<Embedding> embeddings;
	private EmbeddingResponseMetadata metadata = new EmbeddingResponseMetadata();
	// 省略其他方法
}
```

`EmbeddingResponse` 類別保存 AI 模型的輸出，其中每個 `Embedding` 執行個體都包含來自單一文字輸入的結果向量資料。

`EmbeddingResponse` 類別還包含有關 AI 模型回應的 `EmbeddingResponseMetadata` 元資料。

#### Embedding {#_embedding}

`Embedding` 表示單一嵌入向量。

```java
public class Embedding implements ModelResult<float[]> {
	private float[] embedding;
	private Integer index;
	private EmbeddingResultMetadata metadata;
	// 省略其他方法
}
```

## 可用的實作 {#available-implementations}

在內部，各個 `EmbeddingModel` 實作使用不同的底層程式庫和 API 來執行嵌入任務。以下是 `EmbeddingModel` 的一些可用實作：

- [Spring AI OpenAI Embeddings](./embeddings/openai-embeddings.md)
- [Spring AI Ollama Embeddings](./embeddings/ollama-embeddings.md)
- [Spring AI Transformers (ONNX) Embeddings](./embeddings/onnx.md)
- [Qxotic jinfer Embeddings](./embeddings/jinfer-embeddings.md)（in-JVM 本機推論）
- [Spring AI PostgresML Embeddings](./embeddings/postgresml-embeddings.md)
- [Spring AI Bedrock Cohere Embeddings](./embeddings/bedrock-cohere-embedding.md)
- [Spring AI Bedrock Titan Embeddings](./embeddings/bedrock-titan-embedding.md)
- [Spring AI VertexAI Embeddings](./embeddings/vertexai-embeddings-text.md)
- [Spring AI Mistral AI Embeddings](./embeddings/mistralai-embeddings.md)