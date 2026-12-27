# Google GenAI 轉錄

Spring AI 透過 `GoogleGenAiTranscriptionModel`（可移植 `TranscriptionModel` 介面的實作），支援使用 Google 的 [Gemini Transcribe](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-transcribe) 模型進行音訊轉錄。
音訊會透過 Google Gen AI SDK (`com.google.genai`) 內嵌傳送至 Gemini 轉錄模型，模型隨後會回傳轉錄文字。
同時支援 Gemini Developer API 與 Vertex AI。

此實作提供兩種驗證模式：

- ***Gemini Developer API***：使用 API 金鑰進行快速原型設計與開發
- ***Vertex AI***：使用 Google Cloud 憑據進行具備企業級功能的生產環境部署

## 先決條件 {#_prerequisites}

選擇以下其中一種驗證方式：

### 選項 1：Gemini Developer API (API 金鑰) {#_option_1_gemini_developer_api_api_key}

- 從 [Google AI Studio](https://aistudio.google.com/app/apikey) 取得 API 金鑰
- 將 API 金鑰設定為環境變數或寫入您的應用程式屬性中

### 選項 2：Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 安裝適用於您作業系統的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 執行以下指令進行驗證。
  請將 `PROJECT_ID` 替換為您的 Google Cloud 專案 ID，並將 `ACCOUNT` 替換為您的 Google Cloud 使用者名稱。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

或者，將 `spring.ai.google.genai.transcription.credentials-uri` 指向服務帳戶 JSON 檔案，並搭配 `spring.ai.google.genai.transcription.project-id` 一起設定。
預設的 Vertex AI 位置為 `global`。

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件已發佈至 Maven Central 與 Spring Snapshot 儲存庫。
請參閱[構件儲存庫](../../../get-started/project-setup.md#artifact-repositories)章節，將這些儲存庫新增至您的建構系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單），以確保在整個專案中使用一致的 Spring AI 版本。
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構系統中。

## 自動配置 {#_auto_configuration}

Spring AI 為 Google GenAI Transcription Model 提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-transcription</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建構檔中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-transcription'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構檔中。
:::

## 轉錄屬性 {#_transcription_properties}

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.google.genai.transcription` 用於讓您連線至 Gemini API 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.google.genai.transcription.api-key | Gemini Developer API 的 API 金鑰。提供時，用戶端將使用 Gemini Developer API 而非 Vertex AI。 | - |
| spring.ai.google.genai.transcription.project-id | Google Cloud Platform 專案 ID（Vertex AI 模式為必填）。 | - |
| spring.ai.google.genai.transcription.location | Google Cloud 區域（Vertex AI 模式為必填），例如 `global`、`us`、`eu`。 | global |
| spring.ai.google.genai.transcription.credentials-uri | 指向 Google Cloud 憑據 JSON 的 URI。提供時，會用於建立身分驗證所需的 `GoogleCredentials` 執行個體；未設定時，將使用應用程式預設憑證 (ADC)。 | - |
| spring.ai.google.genai.transcription.vertex-ai | 明確啟用 Vertex AI 模式。當同時存在 API 金鑰與 Vertex AI 配置時很有用；否則模式將自動判定（API 金鑰優先）。 | false |

### 啟用與停用轉錄自動配置 {#_enabling_and_disabling_transcription_auto_configuration}

Spring AI 使用配置屬性 `spring.ai.model.audio.transcription` 讓您啟用或停用轉錄模型。

若要啟用，請將 `spring.ai.model.audio.transcription` 設定為 `google-genai`（預設為啟用）。

若要停用，請將 `spring.ai.model.audio.transcription` 設定為 `none`（或任何不符合 `google-genai` 的值）。

此配置在允許多個不同的轉錄提供者時非常實用。

```application.properties
spring.ai.model.audio.transcription=google-genai
```

### 轉錄生成屬性 {#_transcription_generation_properties}

前綴 `spring.ai.google.genai.transcription` 是用於配置轉錄模型的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.google.genai.transcription.model | 要使用的 Gemini 轉錄模型（`gemini-3.5-transcribe` 或 `gemini-3.5-transcribe-live`）。 | gemini-3.5-transcribe |
| spring.ai.google.genai.transcription.prompt | 引導轉錄的自然語言指令（例如格式設定、詞彙提示）。 | Transcribe the audio. |
| spring.ai.google.genai.transcription.language | 音訊的 BCP-47 語言代碼（例如 `en-US`），用作轉錄指令中的提示。 | - |
| spring.ai.google.genai.transcription.temperature | 用於轉錄請求的取樣溫度。 | - |
| spring.ai.google.genai.transcription.top-p | 取樣時要考慮的 token 最大累積機率（核取樣 / nucleus sampling）。 | - |
| spring.ai.google.genai.transcription.top-k | 取樣時要考慮的最大 token 數量（top-k 取樣）。 | - |
| spring.ai.google.genai.transcription.candidate-count | 要生成的轉錄候選結果數量。 | - |
| spring.ai.google.genai.transcription.max-output-tokens | 轉錄中生成的最大 token 數。 | - |
| spring.ai.google.genai.transcription.stop-sequences | 模型停止生成轉錄的終止序列。 | - |
| spring.ai.google.genai.transcription.response-mime-type | 轉錄回應的 MIME 類型（例如 `text/plain`）。 | - |
| spring.ai.google.genai.transcription.presence-penalty | 根據 token 是否出現在已生成的轉錄中而套用的懲罰。 | - |
| spring.ai.google.genai.transcription.frequency-penalty | 根據 token 在已生成的轉錄中出現的頻率而套用的懲罰。 | - |
| spring.ai.google.genai.transcription.seed | 用於確定性取樣的種子。 | - |

## 模型選擇 {#_model_selection}

有兩個 Gemini 轉錄模型可供使用：

- `gemini-3.5-transcribe`（預設）透過標準的 `generateContent` 請求轉錄音訊檔案。
- `gemini-3.5-transcribe-live` 專為透過 Gemini Live API 進行即時（串流）語音轉文字而設計。

## 執行時選項 {#_runtime_options}

`GoogleGenAiAudioTranscriptionOptions` 類別提供了進行轉錄時所使用的選項。
在啟動時，會使用由 `spring.ai.google.genai.transcription` 屬性所指定的選項，但您可以在執行時覆寫這些設定。

例如：

```java
GoogleGenAiAudioTranscriptionOptions transcriptionOptions = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .prompt("Transcribe this interview verbatim, including speaker labels.")
    .language("en-US")
    .temperature(0.1f)
    .build();

AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = transcriptionModel.call(transcriptionRequest);
```

## 範例控制器 {#_sample_controller}

建立一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-google-genai-transcription` 新增至您的相依性中。

在 `src/main/resources` 下新增 `application.properties` 檔案，以啟用並配置 Google GenAI 轉錄模型：

### 使用 Gemini Developer API (API 金鑰) {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.transcription.api-key=YOUR_API_KEY
spring.ai.google.genai.transcription.model=gemini-3.5-transcribe
spring.ai.google.genai.transcription.language=en-US
```

### 使用 Vertex AI {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.transcription.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.transcription.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.transcription.model=gemini-3.5-transcribe
```

```java
@RestController
public class TranscriptionController {

    private final GoogleGenAiTranscriptionModel transcriptionModel;

    @Value("classpath:/speech/jfk.flac")
    private Resource audioFile;

    TranscriptionController(GoogleGenAiTranscriptionModel transcriptionModel) {
        this.transcriptionModel = transcriptionModel;
    }

    @GetMapping("/ai/transcription")
    public String transcribe() {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(this.audioFile);
        AudioTranscriptionResponse response = this.transcriptionModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

## 手動配置 {#_manual_configuration}

將 `spring-ai-google-genai-transcription` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-transcription</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建構檔中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-transcription'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構檔中。
:::

接著，建立 `GoogleGenAiTranscriptionModel`：

### 使用 API 金鑰 {#_using_api_key}

```java
var connectionDetails = GoogleGenAiTranscriptionConnectionDetails.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var options = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .language("en-US")
    .build();

var transcriptionModel = new GoogleGenAiTranscriptionModel(connectionDetails, options);

var audioFile = new FileSystemResource("/path/to/audio.wav");
AudioTranscriptionResponse response = transcriptionModel
    .call(new AudioTranscriptionPrompt(audioFile));
System.out.println(response.getResult().getOutput());
```

### 使用 Vertex AI {#_using_vertex_ai_2}

```java
var connectionDetails = GoogleGenAiTranscriptionConnectionDetails.builder()
    .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
    .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
    .build();

var options = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .language("en-US")
    .build();

var transcriptionModel = new GoogleGenAiTranscriptionModel(connectionDetails, options);

var audioFile = new FileSystemResource("/path/to/audio.wav");
AudioTranscriptionResponse response = transcriptionModel
    .call(new AudioTranscriptionPrompt(audioFile));
System.out.println(response.getResult().getOutput());
```