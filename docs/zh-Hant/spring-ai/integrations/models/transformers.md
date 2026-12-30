# Transformers (ONNX) 嵌入

`TransformersEmbeddingModel` 是一個 `EmbeddingModel` 實作，使用選定的 [sentence transformer](https://www.sbert.net/) 在本機計算[句子嵌入 (sentence embeddings)](https://sbert.net/examples/sentence_transformer/applications/computing-embeddings/README.html)。

你可以使用任何 [HuggingFace 嵌入模型 (HuggingFace Embedding model)](https://huggingface.co/spaces/mteb/leaderboard)。

它使用已[預先訓練](https://www.sbert.net/docs/pretrained_models.html)且已序列化為 [Open Neural Network Exchange (ONNX)](https://onnx.ai/) 格式的 transformer 模型。

執行 ONNX 模型並在 Java 中計算嵌入時，套用了 [Deep Java Library](https://djl.ai/) 與 Microsoft [ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html) 程式庫。

## 先決條件 {#_prerequisites}

若要在 Java 中執行，我們需要**將 Tokenizer 和 Transformer 模型序列化**為 `ONNX` 格式。

使用 optimum-cli 進行序列化 - 達成此目標的一種快速方法是使用 [optimum-cli](https://huggingface.co/docs/optimum/exporters/onnx/usage_guides/export_a_model#exporting-a-model-to-onnx-using-the-cli) 命令列工具。
以下程式碼片段會準備 Python 虛擬環境、安裝所需的套件，並使用 `optimum-cli` 序列化（例如匯出）指定的模型：

```bash
python3 -m venv venv
source ./venv/bin/activate
(venv) pip install --upgrade pip
(venv) pip install optimum onnx onnxruntime sentence-transformers
(venv) optimum-cli export onnx --model sentence-transformers/all-MiniLM-L6-v2 onnx-output-folder
```

該程式碼片段會將 [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) transformer 匯出至 `onnx-output-folder` 資料夾中。
後者包含嵌入模型所使用的 `tokenizer.json` 與 `model.onnx` 檔案。

你可以選擇任何 HuggingFace transformer 識別碼，或提供直接檔案路徑來取代 all-MiniLM-L6-v2。

## 自動配置 {#_auto_configuration}

Spring AI 為 ONNX Transformer 嵌入模型提供 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-transformers</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-transformers'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)章節，將這些存儲庫新增至你的建構系統中。
:::

若要進行配置，請使用 `spring.ai.embedding.transformer.*` 屬性。

例如，將以下內容新增至你的 *application.properties* 檔案中，以使用 [intfloat/e5-small-v2](https://huggingface.co/intfloat/e5-small-v2) 文字嵌入模型配置用戶端：

```text
spring.ai.embedding.transformer.onnx.model-uri=https://huggingface.co/intfloat/e5-small-v2/resolve/main/model.onnx
spring.ai.embedding.transformer.tokenizer.uri=https://huggingface.co/intfloat/e5-small-v2/raw/main/tokenizer.json
```

支援的完整屬性清單如下：

### 嵌入屬性 {#_embedding_properties}

::: info
啟用與停用嵌入自動配置現在是透過前綴為 `spring.ai.model.embedding` 的頂層屬性來配置。

若要啟用：spring.ai.model.embedding=transformers（預設為啟用）

若要停用：spring.ai.model.embedding=none（或任何不符合 transformers 的值）

此變更是為了允許配置多個模型。
:::

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.embedding | 啟用 Transformer 嵌入模型。 | transformers |
| spring.ai.embedding.transformer.tokenizer.uri | 由 ONNX 引擎建立的預先訓練 HuggingFaceTokenizer URI（例如 tokenizer.json）。 | 從 Spring AI GitHub 存儲庫下載的 `all-MiniLM-L6-v2` `tokenizer.json` |
| spring.ai.embedding.transformer.tokenizer.options | HuggingFaceTokenizer 選項，例如「addSpecialTokens」、「modelMaxLength」、「truncation」、「padding」、「maxLength」、「stride」、「padToMultipleOf」。留空則回復為預設值。 | empty |
| spring.ai.embedding.transformer.cache.enabled | 啟用遠端資源快取。 | true |
| spring.ai.embedding.transformer.cache.directory | 快取遠端資源（例如 ONNX 模型）的目錄路徑。 | 每次啟動時建立的新暫存目錄 |
| spring.ai.embedding.transformer.onnx.model-uri | 現有的預先訓練 ONNX 模型。 | 從 Spring AI GitHub 存儲庫下載的 `all-MiniLM-L6-v2` `model.onnx` |
| spring.ai.embedding.transformer.onnx.model-output-name | 用於計算嵌入的 ONNX 模型輸出節點名稱。 | last_hidden_state |
| spring.ai.embedding.transformer.onnx.gpu-device-id | 要執行的 GPU 裝置 ID。僅在 &gt;= 0 時適用。否則予以忽略。（需要額外的 onnxruntime_gpu 相依性） | -1 |
| spring.ai.embedding.transformer.metadata-mode | 指定將使用 Document 內容和元資料的哪些部分來計算嵌入。 | NONE |

### 錯誤與特殊情況 {#_errors_and_special_cases}

::: info
若看到類似 `Caused by: ai.onnxruntime.OrtException: Supplied array is ragged,..` 的錯誤，你還需要在 `application.properties` 中啟用 tokenizer 填充（padding），如下所示：

```text
spring.ai.embedding.transformer.tokenizer.options.padding=true
```
:::

::: info
若遇到類似 `The generative output names don’t contain expected: last_hidden_state. Consider one of the available model outputs: token_embeddings, ….` 的錯誤，你需要根據你的模型將模型輸出名稱設定為正確的值。
請參考錯誤訊息中列出的名稱。
例如：

```text
spring.ai.embedding.transformer.onnx.model-output-name=token_embeddings
```
:::

::: info
若遇到類似 `ai.onnxruntime.OrtException: Error code - ORT_FAIL - message: Deserialize tensor onnx::MatMul_10319 failed.GetFileLength for ./model.onnx_data failed:Invalid fd was supplied: -1` 的錯誤，
這表示你的模型大於 2 GB，並已序列化為兩個檔案：`model.onnx` 與 `model.onnx_data`。

`model.onnx_data` 被稱為[外部資料 (External Data)](https://onnx.ai/onnx/repo-docs/ExternalData.html#external-data)，且預期應位於與 `model.onnx` 相同的目錄下。

目前唯一的替代方案是將龐大的 `model.onnx_data` 複製到執行 Boot 應用程式的資料夾中。
:::

::: info
若遇到類似 `ai.onnxruntime.OrtException: Error code - ORT_EP_FAIL - message: Failed to find CUDA shared provider` 的錯誤，
這表示你使用了 GPU 參數 `spring.ai.embedding.transformer.onnx.gpu-device-id`，但缺少 onnxruntime_gpu 相依性。

```text
<dependency>
    <groupId>com.microsoft.onnxruntime</groupId>
    <artifactId>onnxruntime_gpu</artifactId>
</dependency>
```

請根據 CUDA 版本選擇合適的 onnxruntime_gpu 版本（[ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html)）。
:::

## 手動配置 {#_manual_configuration}

如果你未使用 Spring Boot，可以手動配置 ONNX Transformers 嵌入模型。
為此，請將 `spring-ai-transformers` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-transformers</artifactId>
</dependency>
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

接著建立新的 `TransformersEmbeddingModel` 執行個體，並使用 `setTokenizerResource(tokenizerJsonUri)` 與 `setModelResource(modelOnnxUri)` 方法來設定匯出的 `tokenizer.json` 和 `model.onnx` 檔案的 URI。
（支援 `classpath:`、`file:` 或 `https:` URI 結構定義）。

若未明確設定模型，`TransformersEmbeddingModel` 預設為 [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2)：

<table>
<tbody>
<tr>
<td>

維度

</td>
<td>

384

</td>
</tr>
<tr>
<td>

平均效能

</td>
<td>

58.80

</td>
</tr>
<tr>
<td>

速度

</td>
<td>

14200 句子/秒

</td>
</tr>
<tr>
<td>

大小

</td>
<td>

80 MB

</td>
</tr>
</tbody>
</table>

以下程式碼片段說明如何手動使用 `TransformersEmbeddingModel`：

```java
TransformersEmbeddingModel embeddingModel = new TransformersEmbeddingModel();

// (選用) 預設為 Spring AI GitHub 存儲庫中的 all-MiniLM-L6-v2 tokenizer
embeddingModel.setTokenizerResource("classpath:/onnx/all-MiniLM-L6-v2/tokenizer.json");

// (選用) 預設為 Spring AI GitHub 存儲庫中的 all-MiniLM-L6-v2 模型
embeddingModel.setModelResource("classpath:/onnx/all-MiniLM-L6-v2/model.onnx");

// (選用) 預設為新的暫存目錄
// 預設僅快取 http/https 資源。
embeddingModel.setResourceCacheDirectory("/tmp/onnx-zoo");

// (選用) 若看到類似以下錯誤，請設定 tokenizer 填充 (padding)：
// "ai.onnxruntime.OrtException: Supplied array is ragged, ..."
embeddingModel.setTokenizerOptions(Map.of("padding", "true"));

embeddingModel.afterPropertiesSet();

List<float[]> embeddings = embeddingModel.embed(List.of("Hello world", "World is big"));

```

::: info
若手動建立 `TransformersEmbeddingModel` 的執行個體，在設定屬性之後且使用用戶端之前，必須呼叫 `afterPropertiesSet()` 方法。
:::

第一次呼叫 `embed()` 時會下載龐大的 ONNX 模型並快取在本機檔案系統上。
因此，第一次呼叫可能需要比平常更長的時間。
使用 `#setResourceCacheDirectory(<path>)` 方法可設定儲存 ONNX 模型的本機資料夾。
預設快取資料夾是每次啟動時建立的新暫存目錄，因此每次重新啟動後都會重新下載模型。
請設定固定的快取目錄（`spring.ai.embedding.transformer.cache.directory`）以保留已下載的檔案。

將 TransformersEmbeddingModel 建立為 `Bean` 會更方便（也是推薦的做法）。
如此一來，你就不必手動呼叫 `afterPropertiesSet()`。

```java
@Bean
public EmbeddingModel embeddingModel() {
   return new TransformersEmbeddingModel();
}
```