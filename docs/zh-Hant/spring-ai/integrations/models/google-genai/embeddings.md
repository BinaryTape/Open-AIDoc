# Google GenAI 文字嵌入 (Google GenAI Text Embeddings)

[Google GenAI Embeddings API](https://ai.google.dev/gemini-api/docs/embeddings) 透過 Gemini Developer API 或 Vertex AI，使用 Google 的嵌入模型提供文字嵌入產生功能。
本文件說明如何使用 Google GenAI Text embeddings API 建立文字嵌入。

Google GenAI 文字嵌入 API 使用稠密向量表示法。
與往往將單字直接對應為數字的稀疏向量不同，稠密向量旨在更好地表示一段文字的語意。
在生成式 AI 中使用稠密向量嵌入的好處在於，您不必搜尋字面或語法上的直接相符，而是能更有效地搜尋語意與查詢相符的段落，即使該段落使用了不同的語言。

::: info
目前 Google GenAI SDK 僅支援文字嵌入。
多模態嵌入支援尚在等待中，並將在 SDK 提供時加入。
:::

此實作提供兩種驗證模式：

- ***Gemini Developer API***：使用 API 金鑰進行快速原型設計與開發
- ***Vertex AI***：使用 Google Cloud 憑據進行具備企業級功能的生產環境部署

## 先決條件 {#_prerequisites}

請選擇下列其中一種驗證方式：

### 選項 1：Gemini Developer API (API 金鑰) {#_option_1_gemini_developer_api_api_key}

- 從 [Google AI Studio](https://aistudio.google.com/app/apikey) 取得 API 金鑰
- 將 API 金鑰設定為環境變數或寫入應用程式屬性中

### 選項 2：Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 安裝適用於您作業系統的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 執行下列指令進行驗證。
  請將 `PROJECT_ID` 替換為您的 Google Cloud 專案 ID，並將 `ACCOUNT` 替換為您的 Google Cloud 使用者名稱。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 新增存儲庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件已發佈至 Maven Central 與 Spring Snapshot 存儲庫。
請參閱[構件倉庫](../../../get-started/project-setup.md#artifact-repositories)章節，將這些存儲庫新增至您的建構系統。

為了協助進行相依性管理，Spring AI 提供了物料清單 (BOM, bill of materials)，以確保在整個專案中使用一致的 Spring AI 版本。
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構系統。

## 自動配置 {#_auto_configuration}

Spring AI 為 Google GenAI 嵌入模型提供了 Spring Boot 自動配置。
若要啟用它，請將下列相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-embedding</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-embedding'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 嵌入屬性 {#_embedding_properties}

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.google.genai.embedding` 作為屬性前綴，用於連線至 Google GenAI Embedding API。

::: info
嵌入模型不與對話 (chat) 共享連線：它僅讀取 `spring.ai.google.genai.embedding.*` 連線屬性。
如果您同時使用對話與嵌入，請在兩個前綴下分別設定連線。
:::

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.google.genai.embedding.api-key | Gemini Developer API 的 API 金鑰。提供時，用戶端將使用 Gemini Developer API 代替 Vertex AI。 | - |
| spring.ai.google.genai.embedding.project-id | Google Cloud Platform 專案 ID（Vertex AI 模式為必填） | - |
| spring.ai.google.genai.embedding.location | Google Cloud 區域（Vertex AI 模式為必填） | - |

::: info
`spring.ai.google.genai.embedding.credentials-uri` 和 `spring.ai.google.genai.embedding.vertex-ai` 雖可接受但尚無效果。
當設定了 `api-key` 時，嵌入模型會使用 Gemini Developer API；否則會透過 Google 應用程式預設憑據 (Application Default Credentials) 使用 Vertex AI。
:::

::: info
啟用與停用嵌入自動配置現在是透過帶有前綴 `spring.ai.model.embedding` 的頂層屬性進行配置。

若要啟用：spring.ai.model.embedding.text=google-genai（預設已啟用）

若要停用：spring.ai.model.embedding.text=none（或任何不符合 google-genai 的值）

此變更是為了支援多個模型的配置。
:::

#### 文字嵌入屬性 {#_text_embedding_properties}

前綴 `spring.ai.google.genai.embedding.text` 用於設定 Google GenAI 文字嵌入之嵌入模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.embedding.text | 啟用 Google GenAI Embedding API 模型。 | google-genai |
| spring.ai.google.genai.embedding.text.model | 要使用的 [Google GenAI 文字嵌入模型](https://ai.google.dev/gemini-api/docs/models/gemini#text-embedding)。支援的模型包括 `gemini-embedding-001`、`text-embedding-004` 和 `text-multilingual-embedding-002`。 | `gemini-embedding-001` |
| spring.ai.google.genai.embedding.text.task-type | 預期的下游應用程式，用於協助模型產生更高品質的嵌入。可用的 [task-types](https://ai.google.dev/api/embeddings#tasktype)：`RETRIEVAL_QUERY`、`RETRIEVAL_DOCUMENT`、`SEMANTIC_SIMILARITY`、`CLASSIFICATION`、`CLUSTERING`、`QUESTION_ANSWERING`、`FACT_VERIFICATION` | `RETRIEVAL_DOCUMENT` |
| spring.ai.google.genai.embedding.text.title | 選填標題，僅在 task_type=RETRIEVAL_DOCUMENT 時有效。 | - |
| spring.ai.google.genai.embedding.text.dimensions | 產生的輸出嵌入所應具備的維度數。支援模型版本 004 及更新版本。您可以使用此參數來縮減嵌入大小，例如用於儲存最佳化。 | - |

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-google-genai-embedding` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並配置 Google GenAI 嵌入模型：

### 使用 Gemini Developer API (API 金鑰) {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.embedding.api-key=YOUR_API_KEY
spring.ai.google.genai.embedding.text.model=gemini-embedding-001
```

### 使用 Vertex AI {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.embedding.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.embedding.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.embedding.text.model=gemini-embedding-001
```

這將建立一個可注入至類別中的 `GoogleGenAiTextEmbeddingModel` 實作。
以下是一個簡單的 `@Controller` 類別範例，它使用該嵌入模型來產生嵌入：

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

[GoogleGenAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai-embedding/src/main/java/org/springframework/ai/google/genai/text/GoogleGenAiTextEmbeddingModel.java) 實作了 `EmbeddingModel`。

將 `spring-ai-google-genai-embedding` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-embedding</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-embedding'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接下來，建立 `GoogleGenAiTextEmbeddingModel` 並將其用於文字嵌入：

### 使用 API 金鑰 {#_using_api_key}

```java
GoogleGenAiEmbeddingConnectionDetails connectionDetails =
    GoogleGenAiEmbeddingConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build();

GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model(GoogleGenAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .build();

var embeddingModel = new GoogleGenAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### 使用 Vertex AI {#_using_vertex_ai_2}

```java
GoogleGenAiEmbeddingConnectionDetails connectionDetails =
    GoogleGenAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
        .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
        .build();

GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model(GoogleGenAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .build();

var embeddingModel = new GoogleGenAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

## 任務類型 {#_task_types}

Google GenAI embeddings API 支援不同的任務類型，以便針對特定使用案例最佳化嵌入：

- `RETRIEVAL_QUERY`：針對檢索系統中的搜尋查詢進行最佳化
- `RETRIEVAL_DOCUMENT`：針對檢索系統中的文件進行最佳化
- `SEMANTIC_SIMILARITY`：針對衡量文字之間的語意相似度進行最佳化
- `CLASSIFICATION`：針對文字分類任務進行最佳化
- `CLUSTERING`：針對相似文字的叢集任務進行最佳化
- `QUESTION_ANSWERING`：針對問答系統進行最佳化
- `FACT_VERIFICATION`：針對事實查核任務進行最佳化

使用不同任務類型的範例：

```java
// 用於索引文件
GoogleGenAiTextEmbeddingOptions docOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .title("Product Documentation")  // 文件的選填標題
    .build();

// 用於搜尋查詢
GoogleGenAiTextEmbeddingOptions queryOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .taskType(TaskType.RETRIEVAL_QUERY)
    .build();
```

## 維度縮減 {#_dimension_reduction}

針對 004 及更新版本的模型，您可以縮減嵌入維度以達到儲存最佳化：

```java
GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .dimensions(256)  // 從預設的 3072 維縮減為 256 維
    .build();
```

## 從 Vertex AI 文字嵌入遷移 {#_migration_from_vertex_ai_text_embeddings}

如果您目前正在使用 Vertex AI 文字嵌入實作 (`spring-ai-vertex-ai-embedding`)，您可以透過極少的變更遷移至 Google GenAI：

主要差異：

1. ***SDK***：Google GenAI 使用全新的 `com.google.genai.Client`，而非 Vertex AI SDK
2. ***驗證 (Authentication)***：同時支援 API 金鑰與 Google Cloud 憑據（Vertex AI 模式）
3. ***套件名稱 (Package Names)***：類別位於 `org.springframework.ai.google.genai.text`，而非 `org.springframework.ai.vertexai.embedding`
4. ***屬性前綴 (Property Prefix)***：使用 `spring.ai.google.genai.embedding`，而非 `spring.ai.vertex.ai.embedding`
5. ***連線詳細資訊 (Connection Details)***：使用 `GoogleGenAiEmbeddingConnectionDetails`，而非 `VertexAiEmbeddingConnectionDetails`

Google GenAI 同時支援使用 API 金鑰進行快速原型設計，以及透過 Google Cloud 憑據使用 Vertex AI 進行生產環境部署。