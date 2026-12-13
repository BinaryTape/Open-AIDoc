# Google GenAI 文本转语音 (TTS)

Spring AI 通过 `GoogleGenAiTextToSpeechModel`（可移植的 `TextToSpeechModel` 接口的实现）支持使用 Google [Gemini-TTS](https://ai.google.dev/gemini-api/docs/speech-generation) 模型进行文本转语音。

::: info
Gemini-TTS 由 Google GenAI SDK（`com.google.genai`）提供支持，该客户端与 Google GenAI 聊天、嵌入（embedding）和图像模型所使用的客户端相同。语音是通过带有 `AUDIO` 响应模态以及 `speechConfig` 的 `generateContent` 生成的，而不是通过旧版 `google-cloud-texttospeech` 库生成的。
:::

## 前提条件 {#_prerequisites}

选择以下身份验证方法之一：

### 选项 1：Gemini Developer API (API 密钥) {#_option_1_gemini_developer_api_api_key}

- 从 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取 API 密钥
- 将该 API 密钥设置为环境变量或配置在你的应用程序属性中。
  无需 Google Cloud 项目。

### 选项 2：Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 安装适用于你的操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 运行以下命令进行身份验证。
  将 `PROJECT_ID` 替换为你的 Google Cloud 项目 ID，并将 `ACCOUNT` 替换为你的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

- 或者，将 `spring.ai.google.genai.credentials-uri` 指向服务帐户 JSON 文件。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置与 starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 Google GenAI 文本转语音模型提供了 Spring Boot 自动配置。
要启用它，请在项目的 Maven `pom.xml` 文件中添加以下依赖项：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-tts</artifactId>
</dependency>
```

或添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-tts'
}
```

::: tip
请参阅[依赖管理](../../../getting-started.md#dependency-management)章节，将 Spring AI BOM 添加到你的构建文件中。
:::

## 文本转语音属性 {#_text_to_speech_properties}

### 连接属性 {#_connection_properties}

前缀 `spring.ai.google.genai` 用作连接 Gemini API 的属性前缀。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.api-key | Gemini Developer API 的 API 密钥。提供后，客户端将使用 Gemini Developer API 而不是 Vertex AI。 | - |
| spring.ai.google.genai.project-id | Google Cloud 项目 ID（Vertex AI 模式下必需）。 | - |
| spring.ai.google.genai.location | Vertex AI 的位置。 | global |
| spring.ai.google.genai.credentials-uri | 指向 Google Cloud 凭据 JSON 的资源 URI。未设置时，将使用应用默认凭据 (ADC)。仅适用于 Vertex AI。 | - |

### 启用和禁用文本转语音自动配置 {#_enabling_and_disabling_text_to_speech_auto_configuration}

Spring AI 使用配置属性 `spring.ai.model.audio.speech` 来允许你启用或禁用 TTS 模型。

要启用，请将 `spring.ai.model.audio.speech` 设置为 `google-genai`（默认已启用）。

要禁用，请将 `spring.ai.model.audio.speech` 设置为 `none`（或任何不匹配 `google-genai` 的值）。

该配置可用于支持多个不同的 TTS 提供商。

```application.properties
spring.ai.model.audio.speech=google-genai
```

### 文本转语音生成属性 {#_text_to_speech_generation_properties}

前缀 `spring.ai.google.genai.tts` 是用于配置 TTS 模型的属性前缀。这些属性映射到带有 `AUDIO` 响应模态请求的 `GenerateContentConfig` 中的 `speechConfig` 字段。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.tts.model | 要使用的 Gemini-TTS 模型。可选值为 `gemini-2.5-flash-tts`、`gemini-2.5-pro-tts`、`gemini-2.5-flash-lite-tts` 之一。 | gemini-2.5-flash-tts |
| spring.ai.google.genai.tts.voice-name | 用于单说话人合成的预建声音名称（映射到 `speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName`），例如 `Kore`、`Leda`、`Callirrhoe`。与 `speaker-voice-configs` 互斥。 | Kore |
| spring.ai.google.genai.tts.language-code | 语音合成的语言代码（ISO 639-1）（映射到 `speechConfig.languageCode`），例如 `en`。 | - |
| spring.ai.google.genai.tts.style-prompt | 可选的自然语言风格指令，用于描述文本应如何发音，例如 "Say the following in a curious way"。它会附加在 `TextToSpeechPrompt` 所携带文本的前面。 | - |
| spring.ai.google.genai.tts.speaker-voice-configs | 用于多说话人合成的说话人到声音映射列表（映射到 `speechConfig.multiSpeakerVoiceConfig.speakerVoiceConfigs`）。必须严格提供两项，每一项将一个 `speaker`（与文本中使用的说话人标签匹配）与一个 `voice-name`（预建声音）配对。与 `voice-name` 互斥。 | - |
| spring.ai.google.genai.tts.multi-speaker-turns | 要合成的多说话人轮换发言列表，渲染为 `Speaker: text` 行，并代替 `TextToSpeechPrompt` 中传递的纯文本使用。每个条目都将一个 `speaker`（与来自 `speaker-voice-configs` 的说话人匹配）与该轮要说的 `text` 配对。 | - |
| spring.ai.google.genai.tts.audio-encoding | 音频字节流的格式。Gemini-TTS 模型始终生成 24 kHz、16 位、单声道 PCM 音频；`PCM` 返回原始字节，而 `LINEAR16` 则将其包装在 WAV 文件头中。可选值为 `LINEAR16`、`PCM` 之一。 | LINEAR16 |

::: info
Google GenAI SDK 还支持通过 `speechConfig.voiceConfig.replicatedVoiceConfig`（声音样本加上录制的同意声明）进行声音克隆。这通过 `GoogleGenAiAudioSpeechOptions.ReplicatedVoice` 以编程方式公开（请参阅[运行时选项](#_runtime_options)），且无法通过配置属性进行绑定。
:::

::: tip
Gemini-TTS 模型仅通过自然语言引导：没有 `speed`、`pitch` 或音量参数。可通过文本本身或 `style-prompt` 选项来控制语气、语速、口音和情感。
:::

## 模型选择 {#_model_selection}

Google 提供了具备不同能力的不同代 Gemini-TTS 模型：

- `gemini-2.5-flash-tts` 具有低延迟和高成本效益，同时支持单说话人和多说话人合成。非常适合实时语音助手和高吞吐量的日常应用程序。
- `gemini-2.5-pro-tts` 为播客生成、有声读物和客户支持等结构化工作流提供了高控制度。
- `gemini-2.5-flash-lite-tts` 是一款低延迟、高成本效益的预览（Preview）模型，仅支持单说话人合成。

所有 Gemini-TTS 模型都是可控的：自然语言风格指令（嵌入文本中或通过 `style-prompt` 设置）可以指导语气、语速、口音和情感表达。

## 运行时选项 {#_runtime_options}

`GoogleGenAiAudioSpeechOptions` 类提供了在进行 TTS 请求时所使用的选项。
在启动时，会使用由 `spring.ai.google.genai.tts` 属性指定的选项，但你可以在运行时重写这些选项。

例如，使用指定声音和风格提示的单说话人合成：

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .languageCode("en")
    .stylePrompt("Say the following in a curious way")
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

或者多说话人合成，其中文本中指定了每个说话人的名字，并通过 `speakerVoiceConfigs` 将每个说话人映射到一个声音：

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .speakerVoiceConfigs(List.of(
        new SpeakerVoiceConfig("Sam", "Kore"),
        new SpeakerVoiceConfig("Bob", "Charon")))
    .build();

String text = """
        Sam: How's it going today?
        Bob: Not too bad, how about you?
        """;

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

多说话人输入也可以直接通过 `multiSpeakerTurns` 提供，而无需依赖模型从纯文本中解析说话人标签：

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .speakerVoiceConfigs(List.of(
        new SpeakerVoiceConfig("Sam", "Kore"),
        new SpeakerVoiceConfig("Bob", "Charon")))
    .multiSpeakerTurns(List.of(
        new MultiSpeakerTurn("Sam", "How's it going today?"),
        new MultiSpeakerTurn("Bob", "Not too bad, how about you?")))
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt("ignored, turns take precedence", ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

声音克隆通过复刻声音（replicated voice，一段 24 kHz、16 位、单声道的 WAV 声音样本以及录制的同意声明，或是之前已验证同意声明的签名）提供支持：

```java
byte[] voiceSample = Files.readAllBytes(Path.of("voice-sample.wav"));
byte[] consent = Files.readAllBytes(Path.of("consent.wav"));

GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .replicatedVoice(new GoogleGenAiAudioSpeechOptions.ReplicatedVoice(
        voiceSample, consent, "audio/wav", null))
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

## 示例控制器 {#_sample_controller}

创建一个新的 Spring Boot 项目并将 `spring-ai-starter-model-google-genai-tts` 添加到你的依赖项中。

在 `src/main/resources` 下添加 `application.properties` 文件：

### 使用 Gemini Developer API (API 密钥) {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.api-key=YOUR_API_KEY
spring.ai.google.genai.tts.model=gemini-2.5-flash-tts
spring.ai.google.genai.tts.voice-name=Kore
```

### 使用 Vertex AI {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.location=global
spring.ai.google.genai.tts.model=gemini-2.5-flash-tts
spring.ai.google.genai.tts.voice-name=Kore
```

```java
@RestController
public class TextToSpeechController {

    private final GoogleGenAiTextToSpeechModel ttsModel;

    TextToSpeechController(GoogleGenAiTextToSpeechModel ttsModel) {
        this.ttsModel = ttsModel;
    }

    @GetMapping("/ai/tts")
    public List<Speech> synthetize(String text) {
        TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = ttsModel.call(ttsRequest);
        return response.getResults();
    }
}
```

## 手动配置 {#_manual_configuration}

将 `spring-ai-google-genai-tts` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-tts</artifactId>
</dependency>
```

或添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-tts'
}
```

::: tip
请参阅[依赖管理](../../../getting-started.md#dependency-management)章节，将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建一个 `GoogleGenAiTextToSpeechModel`：

### 使用 API 密钥 {#_using_api_key}

```java
var connectionDetails = GoogleGenAiTextToSpeechConnectionDetails.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var options = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .build();

var ttsModel = new GoogleGenAiTextToSpeechModel(connectionDetails, options);

TextToSpeechResponse response = ttsModel
    .call(new TextToSpeechPrompt("Hello from Spring AI and Gemini text to speech."));
System.out.println(response.getResults());
```

### 使用 Vertex AI {#_using_vertex_ai_2}

```java
var connectionDetails = GoogleGenAiTextToSpeechConnectionDetails.builder()
    .projectId("YOUR_PROJECT_ID")
    .location("global")
    .build();

var options = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .build();

var ttsModel = new GoogleGenAiTextToSpeechModel(connectionDetails, options);

TextToSpeechResponse response = ttsModel
    .call(new TextToSpeechPrompt("Hello from Spring AI and Gemini text to speech."));
System.out.println(response.getResults());
```