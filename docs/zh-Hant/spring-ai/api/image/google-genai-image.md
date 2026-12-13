# Google GenAI 影像

[Gemini 2.5 Flash 影像模型](https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash-image) 與 [Gemini 3.1 Flash 影像模型](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-image) 透過 Gemini Developer API 或 Vertex AI，使用 Google 的影像模型提供影像產生功能。

它們以主流的價格定位和低延遲提供高品質的影像產生與對話式編輯功能。

它是 [Gemini 3 Pro 影像模型](https://ai.google.dev/gemini-api/docs/models/gemini-3-pro-image) 的高效能對應版本，專為速度與高用量的開發者使用情境進行了最佳化。

此實作提供兩種驗證模式：

- ***Gemini Developer API***：使用 API 金鑰進行快速原型設計與開發
- ***Vertex AI***：使用 Google Cloud 憑據進行具備企業級功能的正式環境部署

## 先決條件 {#_prerequisites}

選擇以下其中一種驗證方式：

### 選項 1：Gemini Developer API (API 金鑰) {#_option_1_gemini_developer_api_api_key}

- 從 [Google AI Studio](https://aistudio.google.com/app/apikey) 取得 API 金鑰
- 將 API 金鑰設定為環境變數或寫入應用程式屬性中

### 選項 2：Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 安裝適用於您作業系統的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 執行以下指令進行驗證。
  請將 `PROJECT_ID` 替換為您的 Google Cloud 專案 ID，並將 `ACCOUNT` 替換為您的 Google Cloud 使用者名稱。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件已發布至 Maven Central 與 Spring Snapshot 儲存庫。
請參閱[構件儲存庫](../../getting-started.md#artifact-repositories)章節，將這些儲存庫新增至您的建構系統中。

為了協助管理相依性，Spring AI 提供了 BOM (物料清單)，以確保整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構系統中。

## 自動設定 {#_auto_configuration}

::: info
Spring AI 的自動設定、starter 模組的構件名稱發生了重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Google GenAI 影像模型提供了 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-image</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 建構檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-image'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構檔案中。
:::

### 影像產生屬性 {#_image_generation_properties}

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.google.genai.image` 用作連線至 Google GenAI 影像產生 API 的屬性前綴。

::: info
連線屬性與 Google GenAI Chat 模組共用。如果您同時使用對話 (chat) 和影像 (image)，只需使用 `spring.ai.google.genai` 前綴（用於對話）或 `spring.ai.google.genai.image` 前綴（用於影像）設定一次連線即可。
:::

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.google.genai.image.api-key | Gemini Developer API 的 API 金鑰。提供此項時，用戶端將使用 Gemini Developer API 而非 Vertex AI。 | - |
| spring.ai.google.genai.image.project-id | Google Cloud Platform 專案 ID（Vertex AI 模式必填） | - |
| spring.ai.google.genai.image.location | Google Cloud 區域（Vertex AI 模式必填） | - |
| spring.ai.google.genai.image.credentials-uri | Google Cloud 憑據的 URI。提供此項時，將用於建立 `GoogleCredentials` 執行個體以進行驗證。 | - |

::: info
自動設定的啟用與停用現在透過前綴為 `spring.ai.model.image` 的頂層屬性進行配置。

若要啟用：spring.ai.model.image=google-genai（預設為啟用）

若要停用：spring.ai.model.image=none（或任何不符合 google-genai 的值）

此變更是為了允許配置多個模型。
:::

#### 影像產生屬性 {#_image_generation_properties_2}

前綴 `spring.ai.google.genai.image` 是用於配置 Google GenAI 影像模型實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.image | 啟用 Google GenAI API 模型。 | google-genai |
| spring.ai.google.genai.image.n | 要產生的影像數量。必須介於 1 到 4 之間。 | - |
| spring.ai.google.genai.image.model | 要使用的 [Google GenAI 模型](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models)。支援的模型包括 `gemini-2.5-flash-image`、`gemini-3-pro-image` 以及 `gemini-3.1-flash-image` | - |
| spring.ai.google.genai.image.aspect-ratio | 產生影像的外觀比例。支援的值為 1:1、3:4、4:3、9:16 和 16:9 | 1:1 |
| spring.ai.google.genai.image.seed | 影像產生的隨機種子。當 `add-watermark` 設定為 true 時不可用。 | - |
| spring.ai.google.genai.image.safety-filter-level | 安全篩選的篩選層級。支援的值為 BLOCK_LOW_AND_ABOVE、BLOCK_MEDIUM_AND_ABOVE、BLOCK_ONLY_HIGH 以及 BLOCK_NONE。 | - |
| spring.ai.google.genai.image.person-generation | 允許模型產生人物。支援的值為 DONT_ALLOW、ALLOW_ADULT 以及 ALLOW_ALL。 | - |
| spring.ai.google.genai.image.output-mime-type | 產生影像的 MIME 類型。 | - |
| spring.ai.google.genai.image.output-compression-quality | 產生影像的壓縮品質（僅適用於 `image/jpeg`）。 | - |
| spring.ai.google.genai.image.labels | 用於追蹤計費使用情況的使用者指定標籤。 | - |
| spring.ai.google.genai.image.image-size | 產生影像最大尺寸的大小。支援的大小為 1K 與 2K。 | - |
| spring.ai.google.genai.image.temperature | 控制 Token 選擇的隨機程度。較低的值會產生較收斂的回應，較高的值則會產生更多樣或具創意的結果。 | - |
| spring.ai.google.genai.image.top-p | 從最高機率到最低機率選取 Token，直到其機率總和等於此值。 | - |
| spring.ai.google.genai.image.top-k | 在每個 Token 選取步驟中，採樣機率最高的前 `top-k` 個 Token。 | - |
| spring.ai.google.genai.image.max-output-tokens | 回應中可產生的最大 Token 數量。 | - |

## 範例 Controller {#_sample_controller}

[建立](https://start.spring.io/) 一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-google-genai-image` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並配置 Google GenAI 影像模型：

### 使用 Gemini Developer API (API 金鑰) {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.image.api-key=YOUR_API_KEY
spring.ai.google.genai.image.model=gemini-2.5-flash-image
```

### 使用 Vertex AI {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.image.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.image.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.image.model=gemini-2.5-flash-image
```

這將建立一個可注入至類別中的 `GoogleGenAiImageModel` 實作。
以下是一個使用影像模型產生影像的簡單 `@Controller` 類別範例。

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

將 `spring-ai-google-genai-image` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-image</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 建構檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-image'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構檔案中。
:::

接著，建立 `GoogleGenAiImageModel` 並將其用於影像產生：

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

## 安全篩選層級 {#_safety_filter_levels}

Google GenAI 影像 API 支援多種安全篩選層級：

- `BLOCK_LOW_AND_ABOVE`：在存在低度、中度或高度不安全內容機率時進行封鎖
- `BLOCK_MEDIUM_AND_ABOVE`：在存在中度或高度不安全內容機率時進行封鎖
- `BLOCK_ONLY_HIGH`：僅在存在高度不安全內容機率時進行封鎖
- `BLOCK_NONE`：一律顯示，不論不安全內容的機率為何
- `SAFETY_FILTER_LEVEL_UNSPECIFIED`：未指定門檻，使用預設門檻進行封鎖

## 人物生成 {#_person_generation}

Google GenAI 影像 API 允許模型以不同的層級產生人物影像：

- `DONT_ALLOW`：禁止產生人物影像
- `ALLOW_ADULT`：產生成年人影像，但不產生兒童影像
- `ALLOW_ALL`：產生包含成年人與兒童的影像
- `PERSON_GENERATION_UNSPECIFIED`：未指定門檻，使用預設門檻產生人物影像