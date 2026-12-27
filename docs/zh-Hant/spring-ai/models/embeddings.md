# 嵌入模型 API (Embeddings Model API)

嵌入 (Embeddings) 是文字、圖片或影片的數值表示形式，能夠擷取輸入內容之間的關聯性。

嵌入的運作方式是將文字、圖片和影片轉換為浮點數陣列，這些陣列稱為向量 (vectors)。
這些向量旨在捕捉文字、圖片和影片的語意。
嵌入陣列的長度稱為向量的維度 (dimensionality)。

透過計算兩段文字的向量表示之間的數值距離，應用程式可以判定用於產生嵌入向量的物件之間的相似度。

`EmbeddingModel` 介面旨在簡化與 AI 和機器學習中嵌入模型的整合。
其主要功能是將文字轉換為數值向量，通常稱為嵌入向量。
這些嵌入向量對於語意分析和文字分類等多種任務至關重要。

EmbeddingModel 介面的設計圍繞著兩個主要目標：

- **可攜性 (Portability)**：此介面確保了在各種嵌入模型之間的輕鬆適應性。
  它允許開發人員以最少的程式碼變更在不同的嵌入技術或模型之間進行切換。
  這項設計符合 Spring 的模組化與可互換性哲學。
- **簡潔性 (Simplicity)**：EmbeddingModel 簡化了將文字轉換為嵌入向量的過程。
  透過提供直觀的方法（如 `embed(String text)` 和 `embed(Document document)`），它消除了處理原始文字資料和嵌入演算法的複雜性。
  這項設計選擇讓開發人員（特別是 AI 領域的新手）更容易在應用程式中使用嵌入向量，而無需深入研究底層機制。

## API 概觀 {#_api_overview}

嵌入模型 API (Embedding Model API) 建構在通用的 [Spring AI Model API](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-model/src/main/java/org/springframework/ai/model) 之上，後者是 Spring AI 程式庫的一部分。
因此，EmbeddingModel 介面擴充了 `Model` 介面，該介面提供了一組用於與 AI 模型互動的標準方法。
`EmbeddingRequest` 和 `EmbeddingResponse` 類別繼承自 `ModelRequest` 和 `ModelResponse`，分別用於封裝嵌入模型的輸入和輸出。

進一步而言，較高層級的組件會使用 Embedding API 來為特定的嵌入模型（如 OpenAI、Amazon Bedrock Titan、Ollama 等）實作嵌入模型。

下圖展示了 Embedding API 以及它與 Spring AI Model API 和 Embedding Models 之間的關係：

![嵌入模型 API 與通用 Model API](/spring-ai/spring-ai-embedding-api.svg)

### EmbeddingModel {#_embeddingmodel}

本節提供 `EmbeddingModel` 介面及相關類別的指南。

```java
public interface EmbeddingModel extends Model<EmbeddingRequest, EmbeddingResponse> {

	@Override
	EmbeddingResponse call(EmbeddingRequest request);

	/**
	 * 將給定文件的內容嵌入為向量。
	 * @param document 要進行嵌入的文件。
	 * @return 嵌入後的向量。
	 */
	float[] embed(Document document);

	/**
	 * 從 Document 中擷取用於嵌入的文字內容。
	 * 預設情況下傳回 Document.getText()。支援 MetadataMode 的實作
	 * 應覆寫此方法以傳回 Document.getFormattedContent(MetadataMode)，
	 * 以便將元資料包含在傳送至嵌入 API 的文字中。
	 */
	default @Nullable String getEmbeddingContent(Document document) {
		return document.getText();
	}

	/**
	 * 將給定的文字嵌入為向量。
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
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.builder().build()))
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
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.builder().build()));
	}

	/**
	 * 根據批次處理策略所選擇的批次，將批次文件嵌入為向量。
	 */
	default List<float[]> embed(List<Document> documents, @Nullable EmbeddingOptions options,
			BatchingStrategy batchingStrategy) {...}

	/**
	 * @return 嵌入向量的維度數量。
	 */
	default int dimensions() {
		return embed("Test String").length;
	}

}
```

這些 embed 方法提供了多種將文字轉換為嵌入向量的選項，適用於單一字串、結構化 `Document` 物件或批次文字。

系統提供了多個用於嵌入文字的便捷方法，包括 `embed(String text)` 方法，該方法接受單一字串並傳回對應的嵌入向量。
所有便捷方法都是圍繞著 `call` 方法實作的，而 `call` 是呼叫嵌入模型的主要方法。

`getEmbeddingContent(Document)` 方法控制在進行嵌入前如何從 `Document` 擷取文字。
預設情況下它會傳回 `Document.getText()`，但支援 `MetadataMode` 的嵌入模型實作（例如 OpenAI 或 Mistral AI）會覆寫此方法以傳回 `Document.getFormattedContent(MetadataMode)`，確保在設定時將文件元資料包含在傳送至嵌入 API 的文字中。
向量儲存庫所依賴的批次嵌入路徑便會使用此方法。

嵌入結果以數值向量 `float[]` 形式傳回。

`embedForResponse` 方法提供更全面的輸出，可能包含有關嵌入向量的額外資訊。

`embed(List<Document>, EmbeddingOptions, BatchingStrategy)` 方法是向量儲存庫使用的批次路徑：`BatchingStrategy` 會將文件拆分為符合嵌入 API 限制的批次。

`dimensions()` 方法傳回嵌入向量的大小。
預設情況下，它會嵌入一個測試字串，因此會呼叫嵌入模型；已知自身維度的實作通常會覆寫此方法。

#### EmbeddingRequest {#_embeddingrequest}

`EmbeddingRequest` 是一個 `ModelRequest`，它接受文字物件清單和選用的嵌入請求選項。
以下程式碼清單顯示了 EmbeddingRequest 類別的截斷版本，省略了建構函式和其他公用方法：

```java
public class EmbeddingRequest implements ModelRequest<List<String>> {
	private final List<String> inputs;
	private final EmbeddingOptions options;
	// other methods omitted
}
```

#### EmbeddingResponse {#_embeddingresponse}

`EmbeddingResponse` 類別的結構如下：

```java
public class EmbeddingResponse implements ModelResponse<Embedding> {

	private List<Embedding> embeddings;
	private EmbeddingResponseMetadata metadata = new EmbeddingResponseMetadata();
	// other methods omitted
}
```

`EmbeddingResponse` 類別保存 AI 模型的輸出，其中每個 `Embedding` 執行個體包含來自單一文字輸入的結果向量資料。

`EmbeddingResponse` 類別還包含有關 AI 模型回應的 `EmbeddingResponseMetadata` 元資料。

#### Embedding {#_embedding}

`Embedding` 代表單一嵌入向量。

```java
public class Embedding implements ModelResult<float[]> {
	private float[] embedding;
	private Integer index;
	private EmbeddingResultMetadata metadata;
	// other methods omitted
}
```

## 可用的實作 {#available-implementations}

[模型提供者 (Model Providers)](../integrations/models/index.md) 頁面列出了實作嵌入模型的提供者。
其中某些可以在沒有託管服務的情況下執行：[Transformers (ONNX)](../integrations/models/transformers.md) 與社群維護的 [Quixotic AI Jinfer](../integrations/models/jinfer/embeddings.md) 會在 JVM 內部計算嵌入向量，而 [Ollama](../integrations/models/ollama/embeddings.md) 則在您自己的電腦上執行。