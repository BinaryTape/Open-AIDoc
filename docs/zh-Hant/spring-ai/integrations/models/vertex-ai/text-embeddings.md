# Google Vertex AI 文字嵌入 (Text Embeddings)

Vertex AI 支援兩種類型的嵌入模型：文字與多模態。
本文件說明如何使用 Vertex AI [文字嵌入 API (Text embeddings API)](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api) 來建立文字嵌入。

Vertex AI 文字嵌入 API 使用密集向量表示。
不同於通常直接將單字對應到數字的稀疏向量，密集向量的設計旨在更好地呈現一段文字的語意。
在生成式 AI 中使用密集向量嵌入的好處在於，你不再只是搜尋字面或語法上的直接符合，而是能更有效地搜尋符合查詢語意的段落，即使這些段落並未使用相同的語言。

## 先決條件 {#_prerequisites}

- 安裝適合您作業系統的 [gcloud](https://cloud.google.com/sdk/docs/install) 命令列工具 (CLI)。
- 執行以下指令進行身份驗證。
  將 `PROJECT_ID` 替換為您的 Google Cloud 專案 ID，並將 `ACCOUNT` 替換為您的 Google Cloud 使用者名稱。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈於 Maven Central 和 Spring Snapshot 儲存庫中。
請參閱[構件儲存庫 (Artifact Repositories)](../../../get-started/project-setup.md#artifact-repositories) 一節，將這些儲存庫新增至您的建構系統中。

為了協助管理相依性，Spring AI 提供了 BOM（物料清單，Bill of Materials），以確保整個專案中使用一致的 Spring AI 版本。
請參閱[相依性管理 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 一節，將 Spring AI BOM 新增至您的建構系統中。

## 自動配置 {#_auto_configuration}

Spring AI 為 VertexAI Embedding Model 提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-vertex-ai-embedding</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 建置檔中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-vertex-ai-embedding'
}
```

::: tip
請參閱[相依性管理 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 一節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 嵌入屬性 {#_embedding_properties}

前綴 `spring.ai.vertex.ai.embedding` 用作為連線至 VertexAI Embedding API 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 專案 ID | - |
| spring.ai.vertex.ai.embedding.location | 區域 (Region) | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API 端點。 | - |

::: info
嵌入自動配置的啟用與停用現在透過前綴為 `spring.ai.model.embedding` 的頂層屬性來配置。

若要啟用：`spring.ai.model.embedding.text=vertexai`（預設為啟用）

若要停用：`spring.ai.model.embedding.text=none`（或任何不符合 vertexai 的值）

此項變更旨在允許配置多個模型。
:::

前綴 `spring.ai.vertex.ai.embedding.text` 是讓您配置 VertexAI 文字嵌入之嵌入模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.embedding.text | 啟用 Vertex AI Embedding API 模型。 | vertexai |
| spring.ai.vertex.ai.embedding.text.model | 要使用的 [Vertex 文字嵌入模型](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-text-embeddings#supported-models) | text-embedding-004 |
| spring.ai.vertex.ai.embedding.text.task-type | 預期的下游應用程式，以協助模型產生品質更好的嵌入。可用的 [task-types](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api#request_body) | `RETRIEVAL_DOCUMENT` |
| spring.ai.vertex.ai.embedding.text.title | 選用標題，僅在 task_type=RETRIEVAL_DOCUMENT 時有效。 | - |
| spring.ai.vertex.ai.embedding.text.output-dimensionality | 產生的輸出嵌入應具有的維度數量。支援模型版本 004 及更高版本。您可以使用此參數來縮減嵌入大小，例如用於儲存最佳化。 | - |

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-vertex-ai-embedding` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並配置 VertexAi 聊天模型：

```application.properties
spring.ai.vertex.ai.embedding.project-id=<YOUR_PROJECT_ID>
spring.ai.vertex.ai.embedding.location=<YOUR_PROJECT_LOCATION>
spring.ai.vertex.ai.embedding.text.model=text-embedding-004
```

這將建立一個 `VertexAiTextEmbeddingModel` 實作，您可以將其注入到類別中。
以下是一個使用嵌入模型產生嵌入的簡易 `@Controller` 類別範例：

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

[VertexAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/text/VertexAiTextEmbeddingModel.java) 實作了 `EmbeddingModel`。

將 `spring-ai-vertex-ai-embedding` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-embedding</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 建置檔中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-vertex-ai-embedding'
}
```

::: tip
請參閱[相依性管理 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 一節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接下來，建立一個 `VertexAiTextEmbeddingModel` 並將其用於文字生成：

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
    .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### 從 Google 服務帳戶載入憑據 {#_load_credentials_from_a_google_service_account}

若要以程式設計方式從服務帳戶 JSON 檔案載入 GoogleCredentials，您可以使用以下程式碼：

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
                .build())
        .build();
```