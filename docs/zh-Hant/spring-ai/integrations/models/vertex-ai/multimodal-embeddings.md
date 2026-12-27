# Google Vertex AI 多模態嵌入

::: info
實驗性功能。
僅供實驗用途。
尚未與 `VectorStores` 相容。
:::

Vertex AI 支援兩種類型的嵌入模型：文字與多模態。
本文件說明如何使用 Vertex AI [Multimodal embeddings API](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings) 建立多模態嵌入。

多模態嵌入模型會根據您提供的輸入產生 1408 維度的向量，輸入內容可包含影像、文字與影片資料的組合。
產生的嵌入向量隨後可用於後續任務，例如影像分類或影片內容審核。

影像嵌入向量與文字嵌入向量位於具有相同維度的同一個語意空間中。
因此，這些向量可以互換使用於諸如以文字搜尋影像，或以影像搜尋影片等使用案例。

::: info
VertexAI Multimodal API 施加了[下列限制](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings#api-limits)。
:::

::: tip
對於純文字嵌入的使用案例，我們建議改用 [Vertex AI 文字嵌入模型](./text-embeddings.md)。
:::

## 先決條件 {#_prerequisites}

- 安裝適用於您作業系統的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 執行以下指令進行身分驗證。
  請將 `PROJECT_ID` 替換為您的 Google Cloud 專案 ID，並將 `ACCOUNT` 替換為您的 Google Cloud 使用者名稱。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 新增存儲庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈在 Maven Central 與 Spring Snapshot 存儲庫中。
請參閱[構件存儲庫](../../../get-started/project-setup.md#artifact-repositories)章節，將這些存儲庫新增至您的建置系統中。

為了協助進行相依性管理，Spring AI 提供了一個 BOM（物料清單），以確保在整個專案中使用一致的 Spring AI 版本。
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置系統中。

## 自動配置 {#_auto_configuration}

Spring AI 為 VertexAI 嵌入模型提供了 Spring Boot 自動配置。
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
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 嵌入屬性 {#_embedding_properties}

前綴 `spring.ai.vertex.ai.embedding` 用作連線至 VertexAI Embedding API 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 專案 ID | - |
| spring.ai.vertex.ai.embedding.location | 區域 | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API 端點。 | - |

::: info
啟用與停用嵌入自動配置現在透過帶有前綴 `spring.ai.model.embedding` 的頂層屬性進行配置。

若要啟用：spring.ai.model.embedding.multimodal=vertexai（預設啟用）

若要停用：spring.ai.model.embedding.multimodal=none（或任何不符合 vertexai 的值）

進行此變更是為了支援多個模型的配置。
:::

前綴 `spring.ai.vertex.ai.embedding.multimodal` 是用於配置 VertexAI 多模態嵌入之嵌入模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.embedding.multimodal=vertexai | 啟用 Vertex AI Embedding API 模型。 | vertexai |
| spring.ai.vertex.ai.embedding.multimodal.model | 您可以使用下列模型取得多模態嵌入： | multimodalembedding@001 |
| spring.ai.vertex.ai.embedding.multimodal.output-dimensionality | 指定較低維度的嵌入。預設情況下，嵌入請求會針對資料類型傳回 1408 維度的浮點數向量。您也可以為文字與影像資料指定較低維度的嵌入（128、256 或 512 維度的浮點數向量）。 | 1408 |

## 手動配置 {#_manual_configuration}

[VertexAiMultimodalEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/multimodal/VertexAiMultimodalEmbeddingModel.java) 實作了 `DocumentEmbeddingModel`。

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
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接下來，建立 `VertexAiMultimodalEmbeddingModel` 並使用它來產生嵌入向量：

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiMultimodalEmbeddingOptions options = VertexAiMultimodalEmbeddingOptions.builder()
    .model(VertexAiMultimodalEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiMultimodalEmbeddingModel(connectionDetails, options);

// 一個文件包含文字或一個媒體項目：每個輸入嵌入一個文件
var textDocument = Document.builder().text("Hello World").build();

var imageDocument = Document.builder()
    .media(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/test.image.png")))
    .build();

var videoDocument = Document.builder()
    .media(new Media(new MimeType("video", "mp4"), new ClassPathResource("/test.video.mp4")))
    .build();

DocumentEmbeddingRequest embeddingRequest = new DocumentEmbeddingRequest(
        List.of(textDocument, imageDocument, videoDocument));

// 每個文件對應一個結果，順序相同：文字、影像、影片
EmbeddingResponse embeddingResponse = embeddingModel.call(embeddingRequest);
```