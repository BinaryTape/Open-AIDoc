# Google GenAI Image

[Gemini 2.5 Flash Image Model](https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash-image) 與 [Gemini 3.1 Flash Image Model](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-image) 透過 Gemini Developer API 或 Vertex AI，使用 Google 的圖像模型提供圖片生成功能。

它們以主流的價格區間與低延遲，提供高品質的圖片生成與對話式編輯功能。

它作為 [Gemini 3 Pro Image Model](https://ai.google.dev/gemini-api/docs/models/gemini-3-pro-image) 的高效能對應版本，專為速度與高用量開發者使用案例進行了最佳化。

此實作提供兩種驗證模式：

- ***Gemini Developer API***：使用 API 金鑰進行快速原型設計與開發
- ***Vertex AI***：使用 Google Cloud 憑據進行具備企業級功能的正式環境部署

## 先決條件 {#_prerequisites}

請選擇以下其中一種驗證方式：

### 選項 1：Gemini Developer API (API 金鑰) {#_option_1_gemini_developer_api_api_key}

- 從 [Google AI Studio](https://aistudio.google.com/app/apikey) 取得 API 金鑰
- 將 API 金鑰設定為環境變數或寫入您的應用程式屬性中

### 選項 2：Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 安裝適合您作業系統的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 執行以下指令進行驗證。
  請將 `PROJECT_ID` 替換為您的 Google Cloud 專案 ID，並將 `ACCOUNT` 替換為您的 Google Cloud 使用者名稱。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈於 Maven Central 和 Spring Snapshot 存儲庫中。
請參閱[構件儲存庫](../../../get-started/project-setup.md#artifact-repositories)章節，將這些存儲庫新增至您的建構系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單），以確保在整個專案中使用一致的 Spring AI 版本。
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構系統中。

## 自動配置 {#_auto_configuration}

Spring AI 為 Google GenAI 圖像模型提供了 Spring Boot 自動配置。
若要啟用此功能，請在專案的 Maven `pom.xml` 檔案中新增以下相依性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-image</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-image'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 圖片生成屬性 {#_image_generation_properties}

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.google.genai` 作為屬性前綴，用於連線至 Google GenAI 圖片生成 API。

::: info
連線屬性與 Google GenAI Chat 模組共用。
如果您同時使用聊天與圖片生成功能，只需在 `spring.ai.google.genai` 前綴下配置一次連線即可。
:::

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.google.genai.api-key | Gemini Developer API 的 API 金鑰。提供時，用戶端將使用 Gemini Developer API 代替 Vertex AI。 | - |
| spring.ai.google.genai.project-id | Google Cloud Platform 專案 ID（Vertex AI 模式需要） | - |
| spring.ai.google.genai.location | Google Cloud 區域（Vertex AI 模式需要） | - |
| spring.ai.google.genai.credentials-uri | Google Cloud 憑據的 URI。提供時將用於建立 `GoogleCredentials` 執行個體以進行驗證。 | - |

::: info
自動配置的啟用與停用現在透過前綴為 `spring.ai.model.image` 的頂層屬性進行配置。

若要啟用：spring.ai.model.image=google-genai（預設為啟用）

若要停用：spring.ai.model.image=none（或任何與 google-genai 不相符的值）

進行此變更是為了支援多個模型的配置。
:::

#### 圖片生成屬性 {#_image_generation_properties_2}

前綴 `spring.ai.google.genai.image` 是用於配置 Google GenAI 圖像模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.image | 啟用 Google GenAI API 模型。 | google-genai |
| spring.ai.google.genai.image.n | 要生成的圖片數量。必須介於 1 到 4 之間。 | - |
| spring.ai.google.genai.image.model | 要使用的 [Google GenAI 模型](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models)。支援的模型包括 `gemini-2.5-flash-image`、`gemini-3-pro-image` 與 `gemini-3.1-flash-image` | - |
| spring.ai.google.genai.image.aspect-ratio | 生成圖片的外觀比例（長寬比）。支援的值為 1:1、3:4、4:3、9:16 與 16:9 | 1:1 |
| spring.ai.google.genai.image.seed | 圖片生成的隨機種子。當 `add-watermark` 設定為 true 時不可用。 | - |
| spring.ai.google.genai.image.safety-filter-level | 安全過濾的過濾層級。支援的值為 BLOCK_LOW_AND_ABOVE、BLOCK_MEDIUM_AND_ABOVE、BLOCK_ONLY_HIGH 與 BLOCK_NONE。 | - |
| spring.ai.google.genai.image.person-generation | 允許模型生成人物圖片。支援的值為 DONT_ALLOW、ALLOW_ADULT 與 ALLOW_ALL。 | - |
| spring.ai.google.genai.image.output-mime-type | 生成圖片的 MIME 類型。 | - |
| spring.ai.google.genai.image.output-compression-quality | 生成圖片的壓縮品質（僅適用於 `image/jpeg`）。 | - |
| spring.ai.google.genai.image.labels | 用於追蹤計費使用情況的使用者指定標籤。 | - |
| spring.ai.google.genai.image.image-size | 生成圖片最大維度的尺寸。支援的尺寸為 1K 與 2K。 | - |
| spring.ai.google.genai.image.temperature | 控制 Token 選取的隨機程度。較低的值會產生較收斂的回應，較高的值會產生更多樣化或具創意的結果。 | - |
| spring.ai.google.genai.image.top-p | 從機率最高到最低選取 Token，直到其機率總和等於此值。 | - |
| spring.ai.google.genai.image.top-k | 在每個 Token 選取步驟中，對機率最高的前 `top-k` 個 Token 進行取樣。 | - |
| spring.ai.google.genai.image.max-output-tokens | 回應中可生成的最大 Token 數。 | - |

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-google-genai-image` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並配置 Google GenAI 圖像模型：

### 使用 Gemini Developer API (API 金鑰) {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.api-key=YOUR_API_KEY
spring.ai.google.genai.image.model=gemini-2.5-flash-image
```

### 使用 Vertex AI {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.image.model=gemini-2.5-flash-image
```

這將建立一個可注入至類別中的 `GoogleGenAiImageModel` 實作。
以下是一個使用圖像模型進行圖片生成的簡單 `@Controller` 類別範例。

```java
@RestController
public class ImageController {

    private final ImageModel imageModel;

    @Autowired
    public ImageController(ImageModel imageModel) {
        this.imageModel = imageModel;
    }

    @GetMapping("/ai/image")
    public Map generate(@RequestParam(value = "message", defaultValue = "A painting of a sunset over a mountain") String message) {
        ImagePrompt imagePrompt = new ImagePrompt(message);
        ImageResponse imageResponse = this.imageModel.call(imagePrompt);
        return Map.of("images", imageResponse);
    }
}
```

## 手動配置 {#_manual_configuration}

[GoogleGenAiImageModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai-image/src/main/java/org/springframework/ai/google/genai/image/GoogleGenAiImageModel.java) 實作了 `ImageModel`。

在專案的 Maven `pom.xml` 檔案中新增 `spring-ai-google-genai-image` 相依性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-image</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-image'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接著，建立一個 `GoogleGenAiImageModel` 並用於處理圖片：

### 使用 API 金鑰 {#_using_api_key}

```java
GoogleGenAiImageConnectionDetails connectionDetails =
    GoogleGenAiImageConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build();

GoogleGenAiImageOptions options = GoogleGenAiImageOptions.builder()
    .model(GoogleGenAiImageOptions.DEFAULT_MODEL_NAME)
    .build();

var imageModel = new GoogleGenAiImageModel(connectionDetails, options);

ImageResponse imageResponse = imageModel
	.call(new ImagePrompt("A painting of a sunset over a mountain"));
```

### 使用 Vertex AI {#_using_vertex_ai_2}

```java
GoogleGenAiImageConnectionDetails connectionDetails =
    GoogleGenAiImageConnectionDetails.builder()
        .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
        .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
        .build();

GoogleGenAiImageOptions options = GoogleGenAiImageOptions.builder()
    .model(GoogleGenAiImageOptions.DEFAULT_MODEL_NAME)
    .build();

var imageModel = new GoogleGenAiImageModel(connectionDetails, options);

ImageResponse imageResponse = imageModel
	.call(new ImagePrompt("A painting of a sunset over a mountain"));
```

## 安全過濾層級 {#_safety_filter_levels}

Google GenAI 圖像 API 支援不同的安全過濾層級：

- `BLOCK_LOW_AND_ABOVE`：當不安全內容的機率為低、中或高時封鎖
- `BLOCK_MEDIUM_AND_ABOVE`：當不安全內容的機率為中或高時封鎖
- `BLOCK_ONLY_HIGH`：當不安全內容的機率為高時封鎖
- `BLOCK_NONE`：無論不安全內容的機率為何，一律顯示
- `SAFETY_FILTER_LEVEL_UNSPECIFIED`：未指定閾值，使用預設閾值進行封鎖

## 人物生成 {#_person_generation}

Google GenAI 圖像 API 允許模型以不同的層級生成人物圖片：

- `DONT_ALLOW`：封鎖人物圖片的生成
- `ALLOW_ADULT`：生成成年人圖片，但不生成兒童圖片
- `ALLOW_ALL`：生成包含成年人與兒童的圖片
- `PERSON_GENERATION_UNSPECIFIED`：未指定閾值，使用預設閾值生成人物圖片