# ElevenLabs 文字轉語音 (TTS)

## 簡介 {#_introduction}

ElevenLabs 使用深度學習技術提供聲音自然的語音合成軟體。
其 AI 音訊模型可在 32 種語言中產生逼真、多樣且具情境感知能力的語音、聲音與音效。
ElevenLabs 文字轉語音 API 讓使用者能透過超逼真的 AI 旁白，為任何書籍、文章、PDF、電子報或文字賦予生命力。

## 先決條件 {#_prerequisites}

1. 建立 ElevenLabs 帳戶並取得 API 金鑰。
   您可以在 [ElevenLabs 註冊頁面](https://elevenlabs.io/sign-up) 進行註冊。
   登入後，您可以在個人資料頁面中找到您的 API 金鑰。
2. 將 `spring-ai-elevenlabs` 相依性新增至專案的建置檔案中。
   如需詳細資訊，請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節。

## 自動配置 {#_auto_configuration}

Spring AI 為 ElevenLabs 文字轉語音用戶端提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-elevenlabs</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-elevenlabs'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

## 語音屬性 {#_speech_properties}

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.elevenlabs` 被用作**所有** ElevenLabs 相關配置的屬性前綴（包含連線以及 TTS 專屬設定）。
這是在 `ElevenLabsConnectionProperties` 中定義的。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.elevenlabs.base-url

</td>
<td>

ElevenLabs API 的基礎 URL。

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

您的 ElevenLabs API 金鑰。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 配置屬性 {#_configuration_properties}

::: info
音訊語音自動配置的啟用與停用，現在已改由前綴為 `spring.ai.model.audio.speech` 的頂層屬性進行配置。

若要啟用：spring.ai.model.audio.speech=elevenlabs（預設為啟用）

若要停用：spring.ai.model.audio.speech=none（或任何不符合 elevenlabs 的值）

此變更是為了支援配置多個模型。
:::

前綴 `spring.ai.elevenlabs.tts` 專門用於配置 ElevenLabs 文字轉語音用戶端。
這是在 `ElevenLabsSpeechProperties` 中定義的。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 啟用音訊語音模型 | elevenlabs |
| spring.ai.elevenlabs.tts.model-id | 要使用的模型 ID。 | - |
| spring.ai.elevenlabs.tts.voice-id | 必要項：要使用的聲音 ID。這是**聲音 ID**，而非聲音名稱。 | - |
| spring.ai.elevenlabs.tts.output-format | 產生的音訊輸出格式。請參閱下方的[輸出格式](#output-formats)。 | - |

::: info
基礎 URL 與 API 金鑰由所有 ElevenLabs 模型共享，並透過 `spring.ai.elevenlabs.base-url` 與 `spring.ai.elevenlabs.api-key` 設定。
不過，為了簡化配置，通常建議使用全域的 `spring.ai.elevenlabs` 前綴，除非您有特定原因需要為不同的 ElevenLabs 服務使用不同的憑據。
較具體的 `tts` 屬性將會覆寫全域屬性。
:::

::: tip
所有以前綴 `spring.ai.elevenlabs.tts` 開頭的屬性均可在執行時被覆寫。
:::

**可用的輸出格式**

<a id="output-formats"></a>

<table>
<tbody>
<tr>
<td>

列舉值

</td>
<td>

說明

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

## 執行時選項 {#speech-options}

`ElevenLabsTextToSpeechOptions` 類別提供了在發起文字轉語音請求時可使用的選項。
在啟動時，會使用由 `spring.ai.elevenlabs.tts` 指定的選項，但您可以在執行時覆寫這些選項。
可用的選項如下：

- `modelId`：要使用的模型 ID。
- `voiceId`：要使用的聲音 ID。
- `outputFormat`：產生音訊的輸出格式。
- `voiceSettings`：包含聲音設定的物件，例如 `stability`、`similarityBoost`、`style`、`useSpeakerBoost` 與 `speed`。
- `enableLogging`：用於啟用或停用記錄的布林值。
- `languageCode`：輸入文字的語言代碼（例如英文為 "en"）。
- `pronunciationDictionaryLocators`：發音字典定位器清單。
- `seed`：用於隨機數產生的種子，以確保可重現性。
- `previousText`：位於主文字之前的文字，用於提供多輪對話的上下文。
- `nextText`：位於主文字之後的文字，用於提供多輪對話的上下文。
- `previousRequestIds`：來自對話中前幾輪的請求 ID。
- `nextRequestIds`：對話中後續幾輪的請求 ID。
- `applyTextNormalization`：套用文字正規化（"auto"、"on" 或 "off"）。
- `applyLanguageTextNormalization`：套用語言文字正規化。

範例：

```java
ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .outputFormat(ElevenLabsApi.OutputFormat.MP3_44100_128.getValue())
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

### 使用聲音設定 {#_using_voice_settings}

您可以透過在選項中提供 `VoiceSettings` 來客製化語音輸出。
這讓您能夠控制如穩定度（stability）與相似度（similarity）等屬性。

```java
// stability, similarity boost, style, speaker boost, speed
var voiceSettings = new ElevenLabsApi.SpeechRequest.VoiceSettings(0.75, 0.75, 0.0, true, 1.0);

ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .voiceSettings(voiceSettings)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("This is a test with custom voice settings!", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

## 手動配置 {#_manual_configuration}

將 `spring-ai-elevenlabs` 相依性新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elevenlabs</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elevenlabs'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接著，建立一個 `ElevenLabsTextToSpeechModel`：

```java
ElevenLabsApi elevenLabsApi = ElevenLabsApi.builder()
		.apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
		.build();

ElevenLabsTextToSpeechModel elevenLabsTextToSpeechModel = ElevenLabsTextToSpeechModel.builder()
	.elevenLabsApi(elevenLabsApi)
	.options(ElevenLabsTextToSpeechOptions.builder()
		.model("eleven_turbo_v2_5")
		.voiceId("your_voice_id") // e.g. "9BWtsMINqrJLrRacOk9x"
		.outputFormat("mp3_44100_128")
		.build())
	.build();

// 呼叫時將使用上方配置的預設選項。
TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.");
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);

byte[] responseAsBytes = response.getResult().getOutput();
```

## 即時音訊串流 {#_streaming_real_time_audio}

ElevenLabs 語音 API 支援使用分塊傳輸編碼（chunk transfer encoding）進行即時音訊串流。
這允許在完整音訊檔案產生完成之前就開始播放音訊。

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

// 處理串流，例如播放音訊區塊
responseStream.subscribe(speechResponse -> {
    byte[] audioChunk = speechResponse.getResult().getOutput();
    // 播放音訊區塊 (audioChunk)
});

```

## Voices API {#_voices_api}

ElevenLabs Voices API 讓您可以擷取可用聲音、其設定以及預設聲音設定的相關資訊。
您可以使用此 API 來找出要在語音請求中使用的 `voiceId`。

若要使用 Voices API，您需要建立 `ElevenLabsVoicesApi` 的執行個體：

```java
ElevenLabsVoicesApi voicesApi = ElevenLabsVoicesApi.builder()
        .apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
        .build();
```

接著您可以使用下列方法：

- `getVoices()`：擷取所有可用聲音的清單。
- `getDefaultVoiceSettings()`：取得聲音的預設設定。
- `getVoiceSettings(String voiceId)`：傳回特定聲音的設定。
- `getVoice(String voiceId)`：傳回特定聲音的元資料。

範例：

```java
// 取得所有聲音
ResponseEntity<ElevenLabsVoicesApi.Voices> voicesResponse = voicesApi.getVoices();
List<ElevenLabsVoicesApi.Voice> voices = voicesResponse.getBody().voices();

// 取得預設聲音設定
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> defaultSettingsResponse = voicesApi.getDefaultVoiceSettings();
ElevenLabsVoicesApi.VoiceSettings defaultSettings = defaultSettingsResponse.getBody();

// 取得特定聲音的設定
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> voiceSettingsResponse = voicesApi.getVoiceSettings(voiceId);
ElevenLabsVoicesApi.VoiceSettings voiceSettings = voiceSettingsResponse.getBody();

// 取得特定聲音的詳細資訊
ResponseEntity<ElevenLabsVoicesApi.Voice> voiceDetailsResponse = voicesApi.getVoice(voiceId);
ElevenLabsVoicesApi.Voice voiceDetails = voiceDetailsResponse.getBody();
```

## 程式碼範例 {#_example_code}

- [ElevenLabsTextToSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/ElevenLabsTextToSpeechModelIT.java) 測試提供了如何使用此程式庫的一些通用範例。
- [ElevenLabsApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/api/ElevenLabsApiIT.java) 測試提供了使用底層 `ElevenLabsApi` 的範例。