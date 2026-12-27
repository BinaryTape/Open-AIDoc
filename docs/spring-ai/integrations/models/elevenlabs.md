# ElevenLabs 文本转语音 (TTS)

## 简介 {#_introduction}

ElevenLabs 提供基于深度学习的高保真语音合成软件。
其 AI 音频模型能够在 32 种语言中生成逼真、通用且感知上下文的语音、音色与音效。
ElevenLabs 文本转语音 (TTS) API 使用户能够通过超逼真的 AI 旁白，让任何书籍、文章、PDF、简报或文本变得生动鲜活。

## 前提条件 {#_prerequisites}

1. 创建 ElevenLabs 帐户并获取 API 密钥。
   您可以在 [ElevenLabs 注册页面](https://elevenlabs.io/sign-up) 进行注册。
   登录后，可以在个人资料（Profile）页面中找到您的 API 密钥。
2. 将 `spring-ai-elevenlabs` 依赖项添加到项目的构建文件中。
   有关详细信息，请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)部分。

## 自动配置 {#_auto_configuration}

Spring AI 为 ElevenLabs 文本转语音客户端提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-elevenlabs</artifactId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-elevenlabs'
}
```

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

## 语音属性 {#_speech_properties}

### 连接属性 {#_connection_properties}

前缀 `spring.ai.elevenlabs` 用作**所有** ElevenLabs 相关配置（包括连接和特定于 TTS 的设置）的属性前缀。
该属性在 `ElevenLabsConnectionProperties` 中定义。

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

spring.ai.elevenlabs.base-url

</td>
<td>

ElevenLabs API 的基础 URL。

</td>
<td>

[api.elevenlabs.io](https://api.elevenlabs.io)

</td>
</tr>
<tr>
<td>

spring.ai.elevenlabs.api-key

</td>
<td>

您的 ElevenLabs API 密钥。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 配置属性 {#_configuration_properties}

::: info
语音音频自动配置的启用和禁用现已通过前缀为 `spring.ai.model.audio.speech` 的顶级属性进行配置。

若要启用：`spring.ai.model.audio.speech=elevenlabs`（默认处于启用状态）

若要禁用：`spring.ai.model.audio.speech=none`（或任何不匹配 elevenlabs 的值）

此项变更旨在支持多模型的配置。
:::

前缀 `spring.ai.elevenlabs.tts` 专门用作配置 ElevenLabs 文本转语音客户端的属性前缀。
该属性在 `ElevenLabsSpeechProperties` 中定义。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 启用语音音频模型 | elevenlabs |
| spring.ai.elevenlabs.tts.model-id | 要使用的模型 ID。 | - |
| spring.ai.elevenlabs.tts.voice-id | 必需：要使用的音色 ID。注意这是 **voice ID**，而非音色名称。 | - |
| spring.ai.elevenlabs.tts.output-format | 生成音频的输出格式。请参阅下方的[输出格式](#output-formats)。 | - |

::: info
基础 URL 和 API 密钥由所有 ElevenLabs 模型共享，并通过 `spring.ai.elevenlabs.base-url` 与 `spring.ai.elevenlabs.api-key` 进行设置。
不过，为简便起见，通常建议使用全局的 `spring.ai.elevenlabs` 前缀，除非您有特定需求要为不同的 ElevenLabs 服务使用不同的凭据。
更具体的 `tts` 属性将覆盖全局属性。
:::

::: tip
所有以 `spring.ai.elevenlabs.tts` 为前缀的属性均可在运行时重写。
:::

**支持的输出格式**

<a id="output-formats"></a>

<table>
<tbody>
<tr>
<td>

枚举值

</td>
<td>

说明

</td>
</tr>
<tr>
<td>

MP3_22050_32

</td>
<td>

MP3, 22.05 kHz, 32 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_32

</td>
<td>

MP3, 44.1 kHz, 32 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_64

</td>
<td>

MP3, 44.1 kHz, 64 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_96

</td>
<td>

MP3, 44.1 kHz, 96 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_128

</td>
<td>

MP3, 44.1 kHz, 128 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_192

</td>
<td>

MP3, 44.1 kHz, 192 kbps

</td>
</tr>
<tr>
<td>

PCM_8000

</td>
<td>

PCM, 8 kHz

</td>
</tr>
<tr>
<td>

PCM_16000

</td>
<td>

PCM, 16 kHz

</td>
</tr>
<tr>
<td>

PCM_22050

</td>
<td>

PCM, 22.05 kHz

</td>
</tr>
<tr>
<td>

PCM_24000

</td>
<td>

PCM, 24 kHz

</td>
</tr>
<tr>
<td>

PCM_44100

</td>
<td>

PCM, 44.1 kHz

</td>
</tr>
<tr>
<td>

PCM_48000

</td>
<td>

PCM, 48 kHz

</td>
</tr>
<tr>
<td>

ULAW_8000

</td>
<td>

µ-law, 8 kHz

</td>
</tr>
<tr>
<td>

ALAW_8000

</td>
<td>

A-law, 8 kHz

</td>
</tr>
<tr>
<td>

OPUS_48000_32

</td>
<td>

Opus, 48 kHz, 32 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_64

</td>
<td>

Opus, 48 kHz, 64 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_96

</td>
<td>

Opus, 48 kHz, 96 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_128

</td>
<td>

Opus, 48 kHz, 128 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_192

</td>
<td>

Opus, 48 kHz, 192 kbps

</td>
</tr>
</tbody>
</table>

## 运行时选项 {#speech-options}

`ElevenLabsTextToSpeechOptions` 类提供了在发起文本转语音请求时可使用的选项。
在启动时，会使用 `spring.ai.elevenlabs.tts` 指定的选项，但您可以在运行时重写这些选项。
提供以下选项：

- `modelId`：要使用的模型 ID。
- `voiceId`：要使用的音色 ID。
- `outputFormat`：生成音频的输出格式。
- `voiceSettings`：包含音色设置的对象，例如 `stability`、`similarityBoost`、`style`、`useSpeakerBoost` 和 `speed`。
- `enableLogging`：用于启用或禁用日志记录的布尔值。
- `languageCode`：输入文本的语言代码（例如，英语为 "en"）。
- `pronunciationDictionaryLocators`：发音词典定位器列表。
- `seed`：随机数生成的种子，用于确保结果可复现。
- `previousText`：主体文本之前的文本，用于多轮对话中的上下文衔接。
- `nextText`：主体文本之后的文本，用于多轮对话中的上下文衔接。
- `previousRequestIds`：对话中前几轮的请求 ID。
- `nextRequestIds`：对话中后续轮次的请求 ID。
- `applyTextNormalization`：应用文本规范化（"auto"、"on" 或 "off"）。
- `applyLanguageTextNormalization`：应用语言文本规范化。

例如：

```java
ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .outputFormat(ElevenLabsApi.OutputFormat.MP3_44100_128.getValue())
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

### 使用音色设置 {#_using_voice_settings}

您可以通过在选项中提供 `VoiceSettings` 来自定义音色输出。
这允许您控制稳定性与相似度等属性。

```java
// 稳定性 (stability)、相似度增强 (similarity boost)、风格 (style)、说话人增强 (speaker boost)、语速 (speed)
var voiceSettings = new ElevenLabsApi.SpeechRequest.VoiceSettings(0.75, 0.75, 0.0, true, 1.0);

ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .voiceSettings(voiceSettings)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("This is a test with custom voice settings!", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

## 手动配置 {#_manual_configuration}

将 `spring-ai-elevenlabs` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elevenlabs</artifactId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elevenlabs'
}
```

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建 `ElevenLabsTextToSpeechModel`：

```java
ElevenLabsApi elevenLabsApi = ElevenLabsApi.builder()
		.apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
		.build();

ElevenLabsTextToSpeechModel elevenLabsTextToSpeechModel = ElevenLabsTextToSpeechModel.builder()
	.elevenLabsApi(elevenLabsApi)
	.options(ElevenLabsTextToSpeechOptions.builder()
		.model("eleven_turbo_v2_5")
		.voiceId("your_voice_id") // 例如 "9BWtsMINqrJLrRacOk9x"
		.outputFormat("mp3_44100_128")
		.build())
	.build();

// 该调用将使用上面配置的默认选项。
TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.");
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);

byte[] responseAsBytes = response.getResult().getOutput();
```

## 实时音频流式传输 {#_streaming_real_time_audio}

ElevenLabs Speech API 支持使用分块传输编码（chunk transfer encoding）实现实时音频流式传输。
这使得音频在完整文件生成之前便可以开始播放。

```java
ElevenLabsApi elevenLabsApi = ElevenLabsApi.builder()
		.apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
		.build();

ElevenLabsTextToSpeechModel elevenLabsTextToSpeechModel = ElevenLabsTextToSpeechModel.builder()
	.elevenLabsApi(elevenLabsApi)
	.build();

ElevenLabsTextToSpeechOptions streamingOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_turbo_v2_5")
    .voiceId("your_voice_id")
    .outputFormat("mp3_44100_128")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", streamingOptions);

Flux<TextToSpeechResponse> responseStream = elevenLabsTextToSpeechModel.stream(speechPrompt);

// 处理流，例如播放音频分块
responseStream.subscribe(speechResponse -> {
    byte[] audioChunk = speechResponse.getResult().getOutput();
    // 播放 audioChunk
});

```

## Voices API {#_voices_api}

ElevenLabs Voices API 允许您检索有关可用音色、音色设置以及默认音色设置的信息。
您可以使用此 API 来查找要在语音请求中使用的 `voiceId`。

若要使用 Voices API，您需要创建 `ElevenLabsVoicesApi` 的实例：

```java
ElevenLabsVoicesApi voicesApi = ElevenLabsVoicesApi.builder()
        .apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
        .build();
```

随后您可以使用以下方法：

- `getVoices()`：检索所有可用音色的列表。
- `getDefaultVoiceSettings()`：获取音色的默认设置。
- `getVoiceSettings(String voiceId)`：返回特定音色的设置。
- `getVoice(String voiceId)`：返回特定音色的元数据。

示例：

```java
// 获取所有音色
ResponseEntity<ElevenLabsVoicesApi.Voices> voicesResponse = voicesApi.getVoices();
List<ElevenLabsVoicesApi.Voice> voices = voicesResponse.getBody().voices();

// 获取默认音色设置
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> defaultSettingsResponse = voicesApi.getDefaultVoiceSettings();
ElevenLabsVoicesApi.VoiceSettings defaultSettings = defaultSettingsResponse.getBody();

// 获取特定音色的设置
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> voiceSettingsResponse = voicesApi.getVoiceSettings(voiceId);
ElevenLabsVoicesApi.VoiceSettings voiceSettings = voiceSettingsResponse.getBody();

// 获取特定音色的详细信息
ResponseEntity<ElevenLabsVoicesApi.Voice> voiceDetailsResponse = voicesApi.getVoice(voiceId);
ElevenLabsVoicesApi.Voice voiceDetails = voiceDetailsResponse.getBody();
```

## 示例代码 {#_example_code}

- [ElevenLabsTextToSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/ElevenLabsTextToSpeechModelIT.java) 测试提供了使用该库的一些通用示例。
- [ElevenLabsApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/api/ElevenLabsApiIT.java) 测试提供了使用底层 `ElevenLabsApi` 的示例。