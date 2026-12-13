# Google VertexAI 文字嵌入 (Text Embeddings)

Vertex AI 支援兩種嵌入模型：文字與多模態。
本文件說明如何使用 Vertex AI [文字嵌入 API](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api) 來建立文字嵌入。

Vertex AI 文字嵌入 API 使用密集向量表示法。
與往往直接將字詞對應到數字的稀疏向量不同，密集向量的設計旨在更精準地表示一段文字的語意。
在生成式 AI 中使用密集向量嵌入的好處在於，您不再只是搜尋完全相符的文字或語法，而是能夠更有效地搜尋語意與查詢相符的段落，即使這些段落並非使用相同的語言。

## 先決條件 {#_prerequisites}

- 安裝適用於您作業系統的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 執行以下指令進行驗證。
  請將 `PROJECT_ID` 替換為您的 Google Cloud 專案 ID，並將 `ACCOUNT` 替換為您的 Google Cloud 使用者名稱。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 新增存儲庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈於 Maven Central 和 Spring Snapshot 存儲庫中。
請參閱[構件存儲庫](../../getting-started.md#artifact-repositories)章節，將這些存儲庫新增至您的建構系統。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單，Bill of Materials），以確保在整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構系統。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 自動配置與 starter 模組的構件名稱有重大變更。
更多資訊請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 VertexAI Embedding Model 提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-vertex-ai-embedding</artifactId>
</dependency>
```

或是新增至您的 Gradle `build.gradle` 建置檔案：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-vertex-ai-embedding'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案。
:::

### 嵌入屬性 {#_embedding_properties}

前綴 `spring.ai.vertex.ai.embedding` 是讓您連線至 VertexAI Embedding API 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 專案 ID | - |
| spring.ai.vertex.ai.embedding.location | 區域 (Region) | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API 端點。 | - |

::: info
啟用與停用嵌入自動配置現在是透過前綴為 `spring.ai.model.embedding` 的頂層屬性進行配置。

若要啟用：`spring.ai.model.embedding.text=vertexai`（預設為啟用）

若要停用：`spring.ai.model.embedding.text=none`（或任何不符合 vertexai 的值）

此項變更是為了支援多個模型的配置。
:::

前綴 `spring.ai.vertex.ai.embedding.text` 是讓您為 VertexAI Text Embedding 配置嵌入模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.text.enabled（已移除且不再有效） | 啟用 Vertex AI Embedding API 模型。 | true |
| spring.ai.model.embedding.text | 啟用 Vertex AI Embedding API 模型。 | vertexai |
| spring.ai.vertex.ai.embedding.text.model | 要使用的 [Vertex 文字嵌入模型](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-text-embeddings#supported-models) | text-embedding-004 |
| spring.ai.vertex.ai.embedding.text.task-type | 目標下游應用程式，協助模型產生更高品質的嵌入。可用的 [task-types](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api#request_body) | `RETRIEVAL_DOCUMENT` |
| spring.ai.vertex.ai.embedding.text.title | 選填標題，僅在 task_type=RETRIEVAL_DOCUMENT 時有效。 | - |
| spring.ai.vertex.ai.embedding.text.dimensions | 產生的輸出嵌入應具備的維度數量。支援模型版本 004 及更高版本。您可以使用此參數來縮小嵌入大小，例如用於儲存最佳化。 | - |
| spring.ai.vertex.ai.embedding.text.auto-truncate | 設定為 true 時，輸入文字將會被截斷。設定為 false 時，若輸入文字超過模型支援的最大長度，則會傳回錯誤。 | true |

## 控制器範例 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-vertex-ai-embedding` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並配置 VertexAi 聊天模型：

```application.properties
spring.ai.vertex.ai.embedding.project-id=<YOUR_PROJECT_ID>
spring.ai.vertex.ai.embedding.location=<YOUR_PROJECT_LOCATION>
spring.ai.vertex.ai.embedding.text.model=text-embedding-004
```

這將建立一個可注入至類別中的 `VertexAiTextEmbeddingModel` 實作。
以下是一個使用嵌入模型產生嵌入的簡單 `@Controller` 類別範例：

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手動配置 {#_manual_configuration}

[VertexAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/VertexAiTextEmbeddingModel.java) 實作了 `EmbeddingModel`。

將 `spring-ai-vertex-ai-embedding` 相依性新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-embedding</artifactId>
</dependency>
```

或是新增至您的 Gradle `build.gradle` 建置檔案：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-vertex-ai-embedding'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案。
:::

接下來，建立 `VertexAiTextEmbeddingModel` 並將其用於文字生成：

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
    .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiTextEmbeddingModel(this.connectionDetails, this.options);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### 從 Google 服務帳戶載入憑據 {#_load_credentials_from_a_google_service_account}

若要透過程式化方式從服務帳戶（Service Account）JSON 檔案載入 GoogleCredentials，您可以使用以下方式：

```java
GoogleCredentials credentials = GoogleCredentials.fromStream(<INPUT_STREAM_TO_CREDENTIALS_JSON>)
        .createScoped("https://www.googleapis.com/auth/cloud-platform");
credentials.refreshIfExpired();

VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .apiEndpoint(endpoint)
        .predictionServiceSettings(
            PredictionServiceSettings.newBuilder()
                .setEndpoint(endpoint)
                .setCredentialsProvider(FixedCredentialsProvider.create(credentials))
                .build());
```