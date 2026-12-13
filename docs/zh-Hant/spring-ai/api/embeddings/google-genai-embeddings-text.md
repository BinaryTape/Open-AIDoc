# Google GenAI Text Embeddings

[Google GenAI Embeddings API](https://ai.google.dev/gemini-api/docs/embeddings) 透過 Gemini Developer API 或 Vertex AI，使用 Google 的嵌入模型提供文字嵌入產生功能。
本文件說明如何使用 Google GenAI Text Embeddings API 建立文字嵌入。

Google GenAI 文字嵌入 API 使用密集向量表示（dense vector representations）。
不同於傾向於直接將詞彙對應至數字的稀疏向量（sparse vectors），密集向量旨在更好地呈現一段文字的語意。
在生成式 AI 中使用密集向量嵌入的優勢在於：您不再需要依賴直接的詞彙或語法比對，而是能更有效地搜尋語意與查詢相符的段落，即使該段落使用了不同的語言。

::: info
目前 Google GenAI SDK 僅支援文字嵌入。多模態嵌入（Multimodal embeddings）支援仍在規劃中，待 SDK 支援後將會加入。
:::

此實作提供兩種驗證模式：

- ***Gemini Developer API***：使用 API 金鑰進行快速原型設計與開發
- ***Vertex AI***：使用 Google Cloud 憑據進行具備企業級特性的正式環境部署

## 先決條件 {#_prerequisites}

請選擇以下其中一種驗證方式：

### 選項 1：Gemini Developer API (API 金鑰) {#_option_1_gemini_developer_api_api_key}

- 從 [Google AI Studio](https://aistudio.google.com/app/apikey) 取得 API 金鑰
- 將 API 金鑰設定為環境變數或設定在您的應用程式屬性中

### 選項 2：Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 安裝適用於您作業系統的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 執行以下指令進行驗證。
  請將 `PROJECT_ID` 替換為您的 Google Cloud 專案 ID，並將 `ACCOUNT` 替換為您的 Google Cloud 使用者名稱。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈於 Maven Central 和 Spring Snapshot 存儲庫中。
請參閱[構件儲存庫](../../getting-started.md#artifact-repositories)章節，將這些儲存庫新增至您的建構系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單），以確保在整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構系統中。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置以及 Starter 模組的構件名稱有重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Google GenAI Embedding Model 提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-embedding</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-embedding'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 嵌入屬性 {#_embedding_properties}

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.google.genai.embedding` 用於設定連線至 Google GenAI Embedding API 的屬性前綴。

::: info
連線屬性與 Google GenAI Chat 模組共用。若您同時使用 Chat 與 Embeddings，只需使用 `spring.ai.google.genai` 前綴（用於 Chat）或 `spring.ai.google.genai.embedding` 前綴（用於 Embeddings）設定一次連線即可。
:::

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.google.genai.embedding.api-key | Gemini Developer API 的 API 金鑰。提供此金鑰時，用戶端將使用 Gemini Developer API 而非 Vertex AI。 | - |
| spring.ai.google.genai.embedding.project-id | Google Cloud Platform 專案 ID（Vertex AI 模式必填） | - |
| spring.ai.google.genai.embedding.location | Google Cloud 區域（Vertex AI 模式必填） | - |
| spring.ai.google.genai.embedding.credentials-uri | Google Cloud 憑據的 URI。提供時將用於建立驗證所需的 `GoogleCredentials` 執行個體。 | - |

::: info
嵌入自動配置的啟用與停用現在透過前綴為 `spring.ai.model.embedding` 的最上層屬性進行配置。

若要啟用：spring.ai.model.embedding.text=google-genai（預設已啟用）

若要停用：spring.ai.model.embedding.text=none（或任何與 google-genai 不符的值）

此變更旨在支援多個模型的配置。
:::

#### 文字嵌入屬性 {#_text_embedding_properties}

前綴 `spring.ai.google.genai.embedding.text` 用於設定 Google GenAI Text Embedding 的嵌入模型實作。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.embedding.text | 啟用 Google GenAI Embedding API 模型。 | google-genai |
| spring.ai.google.genai.embedding.text.model | 要使用的 [Google GenAI 文字嵌入模型](https://ai.google.dev/gemini-api/docs/models/gemini#text-embedding)。支援的模型包含 `text-embedding-004` 與 `text-multilingual-embedding-002` | text-embedding-004 |
| spring.ai.google.genai.embedding.text.task-type | 預期的下游應用情境，協助模型產生品質更佳的嵌入。可用的 [task-types](https://ai.google.dev/api/embeddings#tasktype)：`RETRIEVAL_QUERY`、`RETRIEVAL_DOCUMENT`、`SEMANTIC_SIMILARITY`、`CLASSIFICATION`、`CLUSTERING`、`QUESTION_ANSWERING`、`FACT_VERIFICATION` | `RETRIEVAL_DOCUMENT` |
| spring.ai.google.genai.embedding.text.title | 選填標題，僅在 task_type=RETRIEVAL_DOCUMENT 時有效。 | - |
| spring.ai.google.genai.embedding.text.dimensions | 產生的輸出嵌入所具備的維度數量。模型版本 004 及更新版本支援。您可以使用此參數來縮減嵌入大小，例如用於最佳化存儲空間。 | - |
| spring.ai.google.genai.embedding.text.auto-truncate | 設定為 true 時，輸入文字將會被截斷。設定為 false 時，若輸入文字超過模型支援的最大長度，將傳回錯誤。 | true |

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-google-genai-embedding` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並配置 Google GenAI 嵌入模型：

### 使用 Gemini Developer API (API 金鑰) {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.embedding.api-key=YOUR_API_KEY
spring.ai.google.genai.embedding.text.model=text-embedding-004
```

### 使用 Vertex AI {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.embedding.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.embedding.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.embedding.text.model=text-embedding-004
```

這將建立一個可注入至您的類別中的 `GoogleGenAiTextEmbeddingModel` 實作。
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

[GoogleGenAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai-embedding/src/main/java/org/springframework/ai/google/genai/text/GoogleGenAiTextEmbeddingModel.java) 實作了 `EmbeddingModel`。

將 `spring-ai-google-genai-embedding` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-embedding</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-embedding'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接著，建立 `GoogleGenAiTextEmbeddingModel` 並將其用於文字嵌入：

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

Google GenAI 嵌入 API 支援不同的任務類型，以針對特定使用案例最佳化嵌入：

- `RETRIEVAL_QUERY`：專為檢索系統中的搜尋查詢最佳化
- `RETRIEVAL_DOCUMENT`：專為檢索系統中的文件最佳化
- `SEMANTIC_SIMILARITY`：專為評估文字間的語意相似度最佳化
- `CLASSIFICATION`：專為文字分類任務最佳化
- `CLUSTERING`：專為相似文字分群最佳化
- `QUESTION_ANSWERING`：專為問答系統最佳化
- `FACT_VERIFICATION`：專為事實查核任務最佳化

使用不同任務類型的範例：

```java
// 用於文件建立索引
GoogleGenAiTextEmbeddingOptions docOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("text-embedding-004")
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .title("Product Documentation")  // 文件專用的選填標題
    .build();

// 用於搜尋查詢
GoogleGenAiTextEmbeddingOptions queryOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("text-embedding-004")
    .taskType(TaskType.RETRIEVAL_QUERY)
    .build();
```

## 維度縮減 {#_dimension_reduction}

針對模型版本 004 及更新版本，您可以縮減嵌入維度以最佳化存儲空間：

```java
GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model("text-embedding-004")
    .dimensions(256)  // 從預設的 768 維縮減至 256 維
    .build();
```

## 從 Vertex AI Text Embeddings 遷移 {#_migration_from_vertex_ai_text_embeddings}

若您目前使用的是 Vertex AI Text Embeddings 實作（`spring-ai-vertex-ai-embedding`），只需進行微小變更即可遷移至 Google GenAI：

主要差異：

1. ***SDK***：Google GenAI 使用全新的 `com.google.genai.Client`，取代原有的 Vertex AI SDK
2. ***驗證***：同時支援 API 金鑰與 Google Cloud 憑據（Vertex AI 模式）
3. ***套件名稱***：類別位於 `org.springframework.ai.google.genai.text`，而非 `org.springframework.ai.vertexai.embedding`
4. ***屬性前綴***：使用 `spring.ai.google.genai.embedding`，而非 `spring.ai.vertex.ai.embedding`
5. ***連線詳細資訊***：使用 `GoogleGenAiEmbeddingConnectionDetails`，而非 `VertexAiEmbeddingConnectionDetails`

Google GenAI 同時支援使用 API 金鑰進行快速原型設計，以及透過 Google Cloud 憑據使用 Vertex AI 進行正式環境部署。