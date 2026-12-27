# Quixotic AI Embeddings

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) 是來自 [Quixotic AI](https://qxotic.ai) 專案的純 JVM 推論引擎。
它可以在應用程式的 JVM 內部執行 GGUF 嵌入（embedding）與重新排序（reranking）模型，無需獨立的推論伺服器或外部服務。

Spring AI 應用程式透過兩個類別來使用 jinfer：

- `JinferEmbeddingModel` 實作了 Spring AI 的 `EmbeddingModel`。
- `JinferDocumentPostProcessor` 實作了 RAG 的 `DocumentPostProcessor`，並使用本機重新排序模型對檢索到的文件進行重新排序。
  請參閱[重新排序](#reranking)。

::: info
jinfer 的 Spring AI 整合是由 Quixotic AI 專案維護的外部模組，並非 Spring AI 存放庫的一部分。
其構件以 `com.qxotic` 群組發佈至 Maven Central。
:::

## 先決條件 {#_prerequisites}

- 與 [Quixotic AI Chat](./chat.md#_prerequisites) 相同的 Java 25、JVM 旗標以及 Spring Boot 需求。
- 類別路徑（classpath）上具備[支援的模型](#_supported_models)中所列的嵌入或重新排序模型系列。

模型可設定為本機 `.gguf` 路徑或[模型參照](./chat.md#_model_references)，例如 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`。
模型參照會在應用程式啟動時下載，或者在你自行建構模型時下載，隨後進行快取。

### 支援的模型 {#_supported_models}

<table>
<tbody>
<tr>
<td>

模型

</td>
<td>

構件

</td>
<td>

說明

</td>
</tr>
<tr>
<td>

[EmbeddingGemma 2](https://huggingface.co/unsloth/embeddinggemma-2-GGUF)

</td>
<td>

`jinfer-gemma-embedding2`

</td>
<td>

文字，加上透過其 `media` 投影器的影像、音訊和視訊。請參閱[媒體嵌入](#media-embeddings)。768 維度，透過 Matryoshka 訓練可縮減至 128 維度。

</td>
</tr>
<tr>
<td>

[Qwen3-Embedding](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B-GGUF) (0.6B, 4B, 8B)

</td>
<td>

`jinfer-qwen3`

</td>
<td>

Matryoshka 訓練：可依每次請求縮減輸出維度。

</td>
</tr>
<tr>
<td>

[LFM2.5-Embedding-350M](https://huggingface.co/LiquidAI/LFM2.5-Embedding-350M-GGUF)

</td>
<td>

`jinfer-lfm2`

</td>
<td>

固定輸出維度。

</td>
</tr>
<tr>
<td>

[Qwen3-Reranker](https://huggingface.co/mradermacher/Qwen3-Reranker-0.6B-GGUF)

</td>
<td>

`jinfer-qwen3`

</td>
<td>

重新排序器。分數為介於 `[0, 1]` 之間的機率值。

</td>
</tr>
<tr>
<td>

[LFM2.5-ColBERT-350M](https://huggingface.co/LiquidAI/LFM2.5-ColBERT-350M-GGUF)

</td>
<td>

`jinfer-lfm2`

</td>
<td>

重新排序器。分數為 32 個每權杖 MaxSim 餘弦值的總和，並非機率值，且可能為負數。

</td>
</tr>
</tbody>
</table>

`jinfer-models-all` 包含所有模型系列。

## 自動設定 {#_auto_configuration}

新增 jinfer Spring Boot starter 以及你需要的模型系列。
如 [Quixotic AI Chat](./chat.md#_auto_configuration) 所示匯入這兩個 BOM。

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-qwen3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-qwen3'
}
```

:::

選用的 `jam-native` 和 `jam-vector` 執行階段相依性可加快推論速度。
請參閱[選用的矩陣乘法後端](./chat.md#_optional_matrix_multiplication_backends)。

### 嵌入屬性 {#_embedding_properties}

::: info
與對話模型不同，jinfer 嵌入模型必須透過 `spring.ai.model.embedding=jinfer` 明確選取。
僅設定 `spring.ai.jinfer.embedding.model` 並不會啟用它。
:::

前綴 `spring.ai.jinfer.embedding` 是 jinfer 嵌入模型的屬性前綴。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

選取嵌入提供者。請將其設為 `jinfer`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.model

</td>
<td>

**必要。** 本機 GGUF 路徑或模型參照，例如 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.companions.media

</td>
<td>

多模態嵌入器（如 EmbeddingGemma 2）的多模態投影器（`mmproj`），以本機路徑或模型參照的形式提供。它啟用了[媒體文件](#media-embeddings)。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.context-capacity

</td>
<td>

批次處理視窗，以及每個嵌入文字的最大長度（以權杖計）。影像、音訊和視訊輸入也會計入其位置。較大的值可在一次前向傳遞中容納更多文字並接受更長的文字，但會使用更多記憶體。`0` 表示使用 4096 個權杖，或者在模型的最大上下文長度較小時使用該長度。`-1` 則使用模型的最大上下文長度。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.dimensions

</td>
<td>

所有未指定維度的呼叫所使用的嵌入寬度，以及 `dimensions()` 回報給向量存儲庫的寬度。`0` 表示使用模型的原生寬度。Matryoshka 模型可接受其範圍內的任何寬度（EmbeddingGemma 2：128 至 768，Qwen3-Embedding：32 至其原生寬度）。固定寬度的模型僅接受其原生寬度。任何其他值都會在啟動時失敗。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

```yaml
spring:
  ai:
    model:
      embedding: jinfer
    jinfer:
      embedding:
        model: Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0
        context-capacity: 2048
```

對話模型與嵌入模型可以並存設定。
例如，RAG 應用程式可以在單一 JVM 中執行其對話模型、嵌入模型以及記憶體內的 `SimpleVectorStore`。

## 執行階段選項 {#embedding-options}

`JinferEmbeddingModel` 接受標準的 Spring AI `EmbeddingOptions`：

- `dimensions` 會將向量截斷為較小的維度並重新進行 L2 正則化。
  這僅適用於經過 Matryoshka 訓練的模型：EmbeddingGemma 2 接受 128 到 768 之間的任何大小，而 Qwen3-Embedding 接受從 32 到其原生維度的任何大小。
  輸出維度固定的模型會拒絕此選項，而不會傳回截斷的前綴。
- `model` 必須是已載入的模型，或保持未設定。
  每個執行個體都繫結至一個 GGUF 檔案。

```java
EmbeddingResponse response = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        EmbeddingOptions.builder().dimensions(256).build()));
```

`dimensions(int)` 建構器方法或 `spring.ai.jinfer.embedding.dimensions` 屬性會為每個未設定維度的呼叫設定寬度，且 `dimensions()` 會回報該寬度。
向量存儲庫在嵌入時不帶選項，且某些存儲庫會依據 `dimensions()` 來調整其資料表大小，因此這是儲存較短 Matryoshka 向量的方式。
單次請求中的 `dimensions` 值在該請求中仍具有最高優先權。

`JinferEmbeddingModel` 採用批次處理輸入：一次前向傳遞即可同時嵌入多個文字。
因此，攝取數百個 RAG 區塊只需要少數幾次傳遞，而不是每個區塊一次傳遞。
傳回的使用量中的權杖計數來自模型真正的分詞器（tokenizer），而非預估值。

### 查詢與文件框架處理 {#_query_and_document_framing}

檢索嵌入模型在訓練時，會在查詢、文件或兩者前面加上任務提示（prompt）。
`JinferEmbeddingModel` 會根據你呼叫的方法套用來自模型卡的提示：

- `embed(String)` 嵌入搜尋查詢，因此會加入查詢提示。
  `VectorStore.similaritySearch` 使用此方法。
- `embed(Document)` 與 `embed(List<Document>, EmbeddingOptions, BatchingStrategy)` 嵌入文件，因此會加入文件提示。
  向量存儲庫在 `add` 中使用這些方法。
- `call(EmbeddingRequest)`、`embed(List<String>)` 與 `embedForResponse(List<String>)` 會完全按原樣嵌入文字。

例如，LFM2.5-Embedding 會在查詢前加上 `query:`，在文件前加上 `document:`（後面各接一個空格）；Qwen3-Embedding 會在查詢前加上指示並保持文件不變；而 EmbeddingGemma 2 則使用其搜尋查詢與文件提示。
因此，向量存儲庫可以使用單一 `JinferEmbeddingModel` Bean 正確嵌入兩端。
在建立索引與搜尋索引時，請保持模型檔案、量化、寬度和框架處理一致。

## 媒體嵌入 {#media-embeddings}

當 EmbeddingGemma 2 的多模態投影器設定為 `media` 伴隨元件時，它可以將影像、音訊和視訊嵌入到與文字相同的向量空間中。
請設定 `spring.ai.jinfer.embedding.companions.media`，或在建構器上呼叫 `companion("media", …)` 或 `companionPath("media", …)`。

```yaml
spring:
  ai:
    model:
      embedding: jinfer
    jinfer:
      embedding:
        model: unsloth/embeddinggemma-2-GGUF:Q8_0
        companions:
          media: unsloth/embeddinggemma-2-GGUF/mmproj-BF16.gguf
        context-capacity: 8192
        dimensions: 256
```

帶有影像、音訊或視訊 `Media` 而非文字的 `Document`，會依模型卡的規定直接從該媒體進行嵌入，而不包含任務提示。
文字文件與查詢則保留其提示，因此文字查詢可以找到相符的媒體文件。

```java
float[] photo = embeddingModel.embed(Document.builder()
        .media(new Media(MimeTypeUtils.IMAGE_PNG, Path.of("photo.png").toUri()))
        .build());
float[] query = embeddingModel.embed("a photo of a cat");
```

`embed(List<Document>, EmbeddingOptions, BatchingStrategy)` 接受文字與媒體文件的混合清單，並依文件順序傳回向量。
每個媒體文件都在其專屬的前向傳遞中進行嵌入。

媒體是從內嵌位元組或本機檔案讀取，不支援遠端 URL。
視訊必須以 `file:` URI 傳遞，並透過 `ffmpeg`（需在 `PATH` 中）以每秒一幀的速度取樣，最多 32 幀。
其他媒體類型（例如 PDF）會被拒絕。
未載入投影器的模型會拒絕媒體文件。

::: info
Spring AI 向量存儲庫在 `add` 中僅接受文字文件，因此請自行儲存來自 `EmbeddingModel` 的媒體向量。
:::

## 可觀測性 {#_observability}

`JinferEmbeddingModel` 使用 `jinfer` 提供者名稱記錄 Spring AI 的標準嵌入模型觀測資料。
自動設定會使用應用程式的 `ObservationRegistry` 以及選用的 `EmbeddingModelObservationConvention` Bean。
請參閱 [EmbeddingModel 可觀測性](../../../observability/index.md#_embeddingmodel)。

## 重新排序 {#reranking}

重新排序器會依據檢索到的每份文件是否真正回答了查詢來評分，而不是依據嵌入相似度。
`JinferDocumentPostProcessor` 實作了 RAG 的 `DocumentPostProcessor` 介面，並執行本機重新排序模型。

### 重新排序屬性 {#_reranking_properties}

當設定了 `spring.ai.jinfer.rerank.model` 時，便會建立重新排序器 Bean。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.model

</td>
<td>

重新排序器的本機 GGUF 路徑或模型參照，例如 `mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0`。設定此屬性將建立 Bean。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.context-capacity

</td>
<td>

查詢與文件加總的最大長度（以權杖計）。`0` 表示使用 4096 個權杖，或者在模型的最大上下文長度較小時使用該長度。`-1` 則使用模型的最大上下文長度。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.instruction

</td>
<td>

提供給重新排序器的任務指示。未設定時，將使用模型卡中的文字說明。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.top-k

</td>
<td>

僅保留 `top-k` 個最佳文件。`0` 表示保留全部。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.min-score

</td>
<td>

捨棄評分低於此值的文件。Qwen3-Reranker 的分數為機率值，其中 `0.5` 代表模型會回答「是」。LFM2.5-ColBERT 的分數可能為負數且不是機率值，因此僅能用於排序或相對門檻值。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 在 RAG 管線中使用重新排序器 {#_using_the_reranker_in_a_rag_pipeline}

將自動設定的 `DocumentPostProcessor` 新增至 `RetrievalAugmentationAdvisor`：

```java
@Bean
RetrievalAugmentationAdvisor ragAdvisor(VectorStore vectorStore, DocumentPostProcessor reranker) {
    return RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
            .vectorStore(vectorStore)
            .topK(20)                       // retrieve generously ...
            .build())
        .documentPostProcessors(reranker)   // ... then let the reranker keep the best ones
        .build();
}
```

傳回的文件會按最佳程度由高到低排序。
每份文件的 `getScore()` 會包含重新排序器的關聯性分數，此分數會取代來自向量存儲庫的相似度分數。
分數相同的文件會保留其原始順序。
單次呼叫中的所有文件共享已處理的查詢前綴，因此查詢只會處理一次，而不是每份文件處理一次。

## 手動設定 {#_manual_configuration}

若要在不使用 Spring Boot 自動設定的情況下使用 jinfer，請相依於 `com.qxotic:jinfer-spring-ai` 以及你需要的模型系列。
若要進行重新排序，還需新增 `org.springframework.ai:spring-ai-rag`。

```java
try (var embeddingModel = JinferEmbeddingModel.builder()
            .model("Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0")   // or .modelPath(Path.of("embed.gguf"))
            .contextCapacity(2048)
            .build();
     var reranker = JinferDocumentPostProcessor.builder()
            .model("mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0")
            .topK(1)
            .build()) {

    float[] vector = embeddingModel.embed("How do I reset my password?");
    System.out.println("Dimensions: " + vector.length);

    List<Document> ranked = reranker.process(new Query("How do I reset my password?"), List.of(
            new Document("Use the password reset link on the sign-in page."),
            new Document("Standard shipping takes three business days.")));
}
```

當你自行建構模型時，應用程式即擁有這些模型：請使用 try-with-resources 或在關閉應用程式時將其關閉。

## 並行與資源 {#_concurrency_and_resources}

每個執行個體一次處理一個請求。
如需平行處理，請建構多個執行個體：作業系統的分頁快取會在它們之間共用記憶體對應的權重。
或者，使用 `Models.loadEmbedder(…)` 或 `Models.loadReranker(…)` 將權重載入到由你的程式碼管理的 arena 中一次，然後使用 `model(loaded)` 建構每個執行個體。
僅在建構於該 arena 上的每個執行個體都已關閉後，才關閉該 arena。

## 相關頁面 {#_related_pages}

- [Quixotic AI 對話](./chat.md)
- [Quixotic AI 決策模型](./decision.md)
- [嵌入模型 API](../../../models/embeddings.md)
- [檢索增強生成（RAG）](../../../rag/index.md)
- [範例：單一 JVM 中的本機 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)