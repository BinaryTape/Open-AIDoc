# Google GenAI 语音转录

Spring AI 通过 `GoogleGenAiTranscriptionModel`（可移植 `TranscriptionModel` 接口的实现）支持使用 Google 的 [Gemini Transcribe](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-transcribe) 模型进行音频转录。
音频通过 Google Gen AI SDK（`com.google.genai`）内联发送到 Gemini 转录模型，模型将回复转录文本。
同时支持 Gemini Developer API 和 Vertex AI。

此实现提供了两种身份验证模式：

- ***Gemini Developer API***：使用 API 密钥进行快速原型设计和开发
- ***Vertex AI***：使用 Google Cloud 凭据进行具有企业级功能的生产部署

## 前提条件 {#_prerequisites}

选择以下身份验证方法之一：

### 选项 1：Gemini Developer API（API 密钥） {#_option_1_gemini_developer_api_api_key}

- 从 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取 API 密钥
- 将该 API 密钥设置为环境变量或配置在应用程序属性中

### 选项 2：Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 安装适用于您操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 运行以下命令进行身份验证。
  将 `PROJECT_ID` 替换为您的 Google Cloud 项目 ID，将 `ACCOUNT` 替换为您的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

或者，将 `spring.ai.google.genai.transcription.credentials-uri` 指向服务帐户 JSON 文件，并同时配置 `spring.ai.google.genai.transcription.project-id`。
默认的 Vertex AI 位置为 `global`。

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构件已发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../../getting-started.md#artifact-repositories)章节将这些仓库添加到您的构建系统中。

为了帮助进行依赖项管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖管理](../../../getting-started.md#dependency-management)章节将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置以及 Starter 模块的构件名称发生了重大变更。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 Google GenAI 转录模型提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-transcription</artifactId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-transcription'
}
```

::: tip
请参阅[依赖管理](../../../getting-started.md#dependency-management)章节将 Spring AI BOM 添加到您的构建文件中。
:::

## 转录属性 {#_transcription_properties}

### 连接属性 {#_connection_properties}

前缀 `spring.ai.google.genai.transcription` 用作允许您连接到 Gemini API 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.transcription.api-key | Gemini Developer API 的 API 密钥。提供后，客户端将使用 Gemini Developer API 代替 Vertex AI。 | - |
| spring.ai.google.genai.transcription.project-id | Google Cloud Platform 项目 ID（Vertex AI 模式必需）。 | - |
| spring.ai.google.genai.transcription.location | Google Cloud 区域（Vertex AI 模式必需），例如 `global`、`us`、`eu`。 | global |
| spring.ai.google.genai.transcription.credentials-uri | 指向 Google Cloud 凭据 JSON 的 URI。提供后，用于创建用于身份验证的 `GoogleCredentials` 实例；未设置时，使用应用默认凭据（ADC）。 | - |
| spring.ai.google.genai.transcription.vertex-ai | 显式启用 Vertex AI 模式。当同时存在 API 密钥和 Vertex AI 配置时很有用；否则将自动确定模式（API 密钥优先）。 | false |

### 启用和禁用转录自动配置 {#_enabling_and_disabling_transcription_auto_configuration}

Spring AI 使用配置属性 `spring.ai.model.audio.transcription` 来允许您启用或禁用转录模型。

要启用，请将 `spring.ai.model.audio.transcription` 设置为 `google-genai`（默认已启用）。

要禁用，请将 `spring.ai.model.audio.transcription` 设置为 `none`（或任何不匹配 `google-genai` 的值）。

此配置在允许多个不同的转录提供商时非常有用。

```application.properties
spring.ai.model.audio.transcription=google-genai
```

### 转录生成属性 {#_transcription_generation_properties}

前缀 `spring.ai.google.genai.transcription` 是用于配置转录模型的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.transcription.model | 要使用的 Gemini 转录模型（`gemini-3.5-transcribe` 或 `gemini-3.5-transcribe-live`）。 | gemini-3.5-transcribe |
| spring.ai.google.genai.transcription.prompt | 指导转录的自然语言指令（例如格式设置、词汇提示）。 | Transcribe the audio. |
| spring.ai.google.genai.transcription.language | 音频的 BCP-47 语言代码（例如 `en-US`），用作转录指令中的提示。 | - |
| spring.ai.google.genai.transcription.temperature | 用于转录请求的采样温度。 | - |
| spring.ai.google.genai.transcription.top-p | 采样时要考虑的 Token 的最大累积概率（核采样）。 | - |
| spring.ai.google.genai.transcription.top-k | 采样时要考虑的最大 Token 数量（top-k 采样）。 | - |
| spring.ai.google.genai.transcription.candidate-count | 要生成的转录候选数。 | - |
| spring.ai.google.genai.transcription.max-output-tokens | 转录中生成的最大 Token 数量。 | - |
| spring.ai.google.genai.transcription.stop-sequences | 模型停止生成转录的序列。 | - |
| spring.ai.google.genai.transcription.response-mime-type | 转录响应的 MIME 类型（例如 `text/plain`）。 | - |
| spring.ai.google.genai.transcription.presence-penalty | 根据 Token 是否出现在生成的转录中而应用的惩罚。 | - |
| spring.ai.google.genai.transcription.frequency-penalty | 根据 Token 在生成的转录中出现的频率而应用的惩罚。 | - |
| spring.ai.google.genai.transcription.seed | 用于确定性采样的种子。 | - |

## 模型选择 {#_model_selection}

有两个 Gemini 转录模型可用：

- `gemini-3.5-transcribe`（默认）通过标准的 `generateContent` 请求转录音频文件。
- `gemini-3.5-transcribe-live` 专为通过 Gemini Live API 进行实时（流式）语音转文字而设计。

## 运行时选项 {#_runtime_options}

`GoogleGenAiAudioTranscriptionOptions` 类提供了进行转录时使用的选项。
启动时，将使用 `spring.ai.google.genai.transcription` 属性指定的选项，但您可以在运行时重写这些选项。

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

## 示例控制器 {#_sample_controller}

创建一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-google-genai-transcription` 添加到您的依赖项中。

在 `src/main/resources` 下添加一个 `application.properties` 文件，以启用和配置 Google GenAI 转录模型：

### 使用 Gemini Developer API（API 密钥） {#_using_gemini_developer_api_api_key}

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

## 手动配置 {#_manual_configuration}

将 `spring-ai-google-genai-transcription` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-transcription</artifactId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-transcription'
}
```

::: tip
请参阅[依赖管理](../../../getting-started.md#dependency-management)章节将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `GoogleGenAiTranscriptionModel`：

### 使用 API 密钥 {#_using_api_key}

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