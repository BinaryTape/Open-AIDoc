# Qxotic jinfer Embeddings

[jinfer](https://qxotic.ai/jinfer) 是來自 [Qxotic AI](https://qxotic.ai) 專案的純 JVM 推論引擎。
它可在應用程式的 JVM 內部直接執行 GGUF 嵌入（embedding）與重新排序（reranking）模型，無需獨立的推論伺服器或外部服務。

Spring AI 應用程式透過兩個類別來使用 jinfer：

- `JinferEmbeddingModel` 實作了 Spring AI 的 `EmbeddingModel`。
- `JinferDocumentPostProcessor` 實作了 RAG 的 `DocumentPostProcessor`，並使用本機重新排序模型對檢索出的文件進行重新排序。請參閱[重新排序](#reranking)。

::: info
jinfer Spring AI 整合是由 Qxotic AI 專案維護的外部模組，並非 Spring AI 存放庫的一部分。
其構件發佈於 Maven Central 的 `com.qxotic` 群組下。
:::

## 先決條件 {#_prerequisites}

jinfer 嵌入模型與 [jinfer 對話模型](../chat/jinfer-chat.md#_prerequisites)具有相同的需求：

- Java 25 或更高版本。
- JVM 旗標 `--add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED`。
- Spring Boot 4.1 和 Spring AI 2.0。

模型可配置為本機 `.gguf` 路徑或[模型參考](../chat/jinfer-chat.md#_model_references)，例如 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`。
模型參考會在首次使用時下載並快取。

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

[Qwen3-Embedding](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B-GGUF) (0.6B, 4B, 8B)

</td>
<td>

`jinfer-qwen3`

</td>
<td>

採用 Matryoshka 訓練：可依據每次請求縮減輸出維度。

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

重新排序器（Reranker）。分數為介於 `[0, 1]` 之間的機率值。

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

重新排序器（Reranker）。分數為無界的 MaxSim 總和。

</td>
</tr>
</tbody>
</table>

`jinfer-models-all` 包含所有模型系列。

## 自動配置 {#_auto_configuration}

新增 jinfer Spring Boot starter 以及所需的模型系列。
如 [jinfer 對話模型](../chat/jinfer-chat.md#_auto_configuration)文件中所示匯入兩個 BOM。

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
    implementation platform('org.springframework.ai:spring-ai-bom:2.0.1')
    implementation platform('com.qxotic:jinfer-bom:0.3.1')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-qwen3'
}
```

:::

選用的 `jam-native` 和 `jam-vector` 執行階段相依性可加速推論。
請參閱[選用的矩陣乘法後端](../chat/jinfer-chat.md#_optional_matrix_multiplication_backends)。

### 嵌入屬性 {#_embedding_properties}

::: info
與對話模型不同，jinfer 嵌入模型必須透過 `spring.ai.model.embedding=jinfer` 明確選取。
僅配置 `spring.ai.jinfer.embedding.model` 並不會啟用它。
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

**必填。**本機 GGUF 路徑或模型參考，例如 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`。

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

批次處理視窗以及每個嵌入文字的最大長度（以 token 為單位）。較大的值可在單次正向傳播中容納更多文字並接受較長文字，但會消耗更多記憶體。設為 `0` 則使用模型的最大上下文長度。

</td>
<td>

`2048`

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

對話模型與嵌入模型可以並存配置。
例如，RAG 應用程式可以在單一 JVM 中同時執行其對話模型、嵌入模型以及記憶體內的 `SimpleVectorStore`。

## 執行階段選項 {#embedding-options}

`JinferEmbeddingModel` 接受標準的 Spring AI `EmbeddingOptions`：

- `dimensions` 會將向量截斷為較小的維度並再次進行 L2 正規化。這僅適用於採用 Matryoshka 訓練的模型：Qwen3-Embedding 接受從 32 到其原生維度之間的任何大小。具有固定輸出維度的模型會拒絕此選項，而不會傳回截斷的前綴。
- `model` 必須是已載入的模型，或是未設定。每個執行個體都繫結至一個 GGUF 檔案。

```java
EmbeddingResponse response = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        EmbeddingOptions.builder().dimensions(256).build()));
```

`JinferEmbeddingModel` 採用批次處理輸入：單次正向傳播即可同時嵌入多段文字。
因此，載入數百個 RAG 區塊（chunks）僅需數次傳播，而非每個區塊進行一次傳播。
傳回使用情況中的 token 計數來自模型真正的 tokenizer，而非估算值。

`JinferEmbeddingModel` 會記錄 Spring AI 的標準嵌入模型觀測指標，並使用 `jinfer` 作為提供者名稱。

## 重新排序 {#reranking}

重新排序器會依據檢索到的每份文件是否真正回答了查詢來進行評分，而非僅憑嵌入相似度。
`JinferDocumentPostProcessor` 實作了 RAG 的 `DocumentPostProcessor` 介面，並執行本機重新排序模型。

### 重新排序屬性 {#_reranking_properties}

當設定了 `spring.ai.jinfer.rerank.model` 時，便會建立重新排序器 bean。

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

重新排序器的本機 GGUF 路徑或模型參考，例如 `mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0`。設定此屬性即可建立 bean。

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

查詢與文件合計的最大長度（以 token 為單位）。設為 `0` 則使用模型的最大上下文長度。

</td>
<td>

`2048`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.instruction

</td>
<td>

提供給重新排序器的任務指示。未設定時，將使用模型卡片（model card）中的用詞。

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

僅保留 `top-k` 個最佳文件。設為 `0` 則保留所有文件。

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

捨棄評分低於此值的文件。Qwen3-Reranker 的分數為機率值，其中 `0.5` 代表模型會回答「是」。LFM2.5-ColBERT 的分數為無界值，因此僅能用於排序或相對門檻值。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 在 RAG 管線中使用重新排序器 {#_using_the_reranker_in_a_rag_pipeline}

將自動配置的 `DocumentPostProcessor` 新增至 `RetrievalAugmentationAdvisor`：

```java
@Bean
RetrievalAugmentationAdvisor ragAdvisor(VectorStore vectorStore, DocumentPostProcessor reranker) {
    return RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
            .vectorStore(vectorStore)
            .topK(20)                       // 寬鬆地檢索 ...
            .build())
        .documentPostProcessors(reranker)   // ... 然後讓重新排序器保留最佳的文件
        .build();
}
```

傳回的文件將依照最佳優先順序排序。
每份文件的 `getScore()` 都包含重新排序器的相關性分數，此分數會取代來自向量存儲庫的相似度分數。
分數相同的文件會保留原有的順序。
在單次呼叫中的所有文件共享已處理的查詢前綴，因此查詢只會處理一次，而非每份文件處理一次。

## 手動配置 {#_manual_configuration}

若要在不使用 Spring Boot 自動配置的情況下使用 jinfer，請加入 `com.qxotic:jinfer-spring-ai` 以及所需模型系列的相依性。
如需重新排序功能，還需新增 `org.springframework.ai:spring-ai-rag`。

```java
try (var embeddingModel = JinferEmbeddingModel.builder()
            .model("Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0")   // 或 .modelPath(Path.of("embed.gguf"))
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

當自行建置模型時，應用程式擁有其生命週期：請使用 try-with-resources 或在關閉時將其關閉。

每個執行個體一次處理一個請求。
如需平行處理，可建置多個執行個體：作業系統的頁面快取會在它們之間共享記憶體對應的權重。
或者，可將權重載入至由程式碼管理的 arena 中，使用 `model(loaded)` 進行建置，並透過 `fork()` 建立額外的管線。

## 相關頁面 {#_related_pages}

- [Qxotic jinfer 對話](../chat/jinfer-chat.md)
- [檢索增強生成（Retrieval Augmented Generation）](../retrieval-augmented-generation.md)
- [範例：單一 JVM 中的本機 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)