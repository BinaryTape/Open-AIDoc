# Google VertexAI 多模態嵌入

::: info
實驗性功能。僅供實驗用途使用。尚未與 `VectorStores` 相容。
:::

Vertex AI 支援兩種類型的嵌入模型：文字與多模態。
本文件說明如何使用 Vertex AI [多模態嵌入 API (Multimodal embeddings API)](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings) 建立多模態嵌入。

多模態嵌入模型會根據您提供的輸入產生 1408 維的向量，輸入可包含圖片、文字與影片資料的組合。
產生的嵌入向量隨後可用於後續任務，例如圖片分類或影片內容審查。

圖片嵌入向量與文字嵌入向量處於相同維度的同一語意空間中。
因此，這些向量可互換使用於各類使用案例，例如以文字搜尋圖片，或以圖片搜尋影片。

::: info
VertexAI 多模態 API 有[以下限制](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings#api-limits)。
:::

::: tip
對於僅限文字的嵌入使用案例，建議改為使用 [Vertex AI 文字嵌入模型](./vertexai-embeddings-text.md)。
:::

## 前置需求 {#_prerequisites}

- 安裝適用於您作業系統的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 執行以下指令進行身分驗證。
  請將 `PROJECT_ID` 替換為您的 Google Cloud 專案 ID，並將 `ACCOUNT` 替換為您的 Google Cloud 使用者名稱。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件已發布至 Maven Central 與 Spring Snapshot 儲存庫。
請參閱[構件儲存庫](../../getting-started.md#artifact-repositories)章節，將這些儲存庫新增至您的建置系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單，Bill of Materials），以確保整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置系統中。

## 自動設定 {#_auto_configuration}

::: info
Spring AI 自動設定以及 starter 模組的構件名稱有重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 VertexAI 嵌入模型提供了 Spring Boot 自動設定。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-vertex-ai-embedding</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-vertex-ai-embedding'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 嵌入屬性 {#_embedding_properties}

前綴 `spring.ai.vertex.ai.embedding` 作為屬性前綴，用於連線至 VertexAI 嵌入 API。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 專案 ID | - |
| spring.ai.vertex.ai.embedding.location | 區域 | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI 嵌入 API 端點。 | - |

::: info
嵌入自動設定的啟用與停用現在透過前綴為 `spring.ai.model.embedding` 的最上層屬性進行配置。

若要啟用：`spring.ai.model.embedding.multimodal=vertexai`（預設為啟用）

若要停用：`spring.ai.model.embedding.multimodal=none`（或任何不符合 vertexai 的值）

此項變更是為了支援多個模型的配置。
:::

前綴 `spring.ai.vertex.ai.embedding.multimodal` 是用於配置 VertexAI 多模態嵌入模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.multimodal.enabled（已移除且不再有效） | 啟用 Vertex AI 嵌入 API 模型。 | true |
| spring.ai.model.embedding.multimodal=vertexai | 啟用 Vertex AI 嵌入 API 模型。 | vertexai |
| spring.ai.vertex.ai.embedding.multimodal.model | 您可以使用以下模型取得多模態嵌入： | multimodalembedding@001 |
| spring.ai.vertex.ai.embedding.multimodal.dimensions | 指定較低維度的嵌入。預設情況下，嵌入請求會針對資料類型傳回 1408 維浮點向量。您也可以為文字和圖片資料指定較低維度的嵌入（128、256 或 512 維浮點向量）。 | 1408 |
| spring.ai.vertex.ai.embedding.multimodal.video-start-offset-sec | 影片片段的起始位移（秒）。若未指定，則透過 max(0, endOffsetSec - 120) 計算。 | - |
| spring.ai.vertex.ai.embedding.multimodal.video-end-offset-sec | 影片片段的結束位移（秒）。若未指定，則透過 min(video length, startOffSec + 120) 計算。若同時指定了 startOffSec 與 endOffSec，則 endOffsetSec 會調整為 min(startOffsetSec+120, endOffsetSec)。 | - |
| spring.ai.vertex.ai.embedding.multimodal.video-interval-sec | 產生嵌入的影片時間間隔。interval_sec 的最小值為 4。若間隔小於 4，將傳回 InvalidArgumentError。間隔的最大值沒有限制。然而，若間隔大於 min(video length, 120s)，將會影響所產生嵌入的品質。預設值：16。 | - |

## 手動配置 {#_manual_configuration}

[`VertexAiMultimodalEmbeddingModel`](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/VertexAiMultimodalEmbeddingModel.java) 實作了 `DocumentEmbeddingModel`。

將 `spring-ai-vertex-ai-embedding` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-embedding</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-vertex-ai-embedding'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接下來，建立 `VertexAiMultimodalEmbeddingModel` 並用於產生嵌入向量：

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiMultimodalEmbeddingOptions options = VertexAiMultimodalEmbeddingOptions.builder()
    .model(VertexAiMultimodalEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiMultimodalEmbeddingModel(this.connectionDetails, this.options);

Media imageMedial = new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/test.image.png"));
Media videoMedial = new Media(new MimeType("video", "mp4"), new ClassPathResource("/test.video.mp4"));

var document = new Document("Explain what do you see on this video?", List.of(this.imageMedial, this.videoMedial), Map.of());

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));

DocumentEmbeddingRequest embeddingRequest = new DocumentEmbeddingRequest(List.of(this.document),
        EmbeddingOptions.EMPTY);

EmbeddingResponse embeddingResponse = multiModelEmbeddingModel.call(this.embeddingRequest);

assertThat(embeddingResponse.getResults()).hasSize(3);
```