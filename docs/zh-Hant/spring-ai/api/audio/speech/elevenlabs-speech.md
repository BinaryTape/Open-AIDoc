# ElevenLabs 文字轉語音 (TTS)

## 簡介 {#_introduction}

ElevenLabs 使用深度學習技術提供聲音自然流暢的語音合成軟體。其 AI 音訊模型可在 32 種語言中產生逼真、多樣化且具備情境感知的語音、聲音與音效。ElevenLabs Text-to-Speech API 讓使用者能透過超逼真的 AI 旁白，為任何書籍、文章、PDF、電子報或文字賦予生動活力。

## 先決條件 {#_prerequisites}

1. 建立 ElevenLabs 帳戶並取得 API 金鑰。您可以在 [ElevenLabs 註冊頁面](https://elevenlabs.io/sign-up) 註冊。登入後即可在個人設定檔頁面中找到您的 API 金鑰。
2. 將 `spring-ai-elevenlabs` 相依性新增至專案的組建檔案中。如需詳細資訊，請參閱[相依性管理](../../../getting-started.md#dependency-management)小節。

## 自動配置 {#_auto_configuration}

Spring AI 為 ElevenLabs Text-to-Speech 用戶端提供 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-elevenlabs</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 組建檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-elevenlabs'
}
```

::: tip
請參閱[相依性管理](../../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至您的組建檔案中。
:::

## 語音屬性 {#_speech_properties}

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.elevenlabs` 用作**所有** ElevenLabs 相關配置（包含連線與 TTS 特定設定）的屬性前綴。此內容定義於 `ElevenLabsConnectionProperties` 中。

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

預設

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
音訊語音自動配置的啟用與停用現在透過前綴為 `spring.ai.model.audio.speech` 的頂層屬性進行配置。

若要啟用：spring.ai.model.audio.speech=elevenlabs（預設為啟用）

若要停用：spring.ai.model.audio.speech=none（或任何不符合 elevenlabs 的值）

進行此變更是為了支援多個模型的配置。
:::

前綴 `spring.ai.elevenlabs.tts` 專門用作配置 ElevenLabs Text-to-Speech 用戶端的屬性前綴。此內容定義於 `ElevenLabsSpeechProperties` 中。

| 屬性 | 說明 | 預設 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 啟用音訊語音模型 | elevenlabs |
| spring.ai.elevenlabs.tts.model-id | 要使用的模型 ID。 | eleven_turbo_v2_5 |
| spring.ai.elevenlabs.tts.voice-id | 要使用的語音 ID。這是**語音 ID**，而非語音名稱。 | 9BWtsMINqrJLrRacOk9x |
| spring.ai.elevenlabs.tts.output-format | 產生音訊的輸出格式。請參閱下方的[輸出格式](#output-formats)。 | mp3_22050_32 |

::: info
基礎 URL 與 API 金鑰也可以使用 `spring.ai.elevenlabs.tts.base-url` 和 `spring.ai.elevenlabs.tts.api-key` **專門**為 TTS 進行配置。然而，為了簡化配置，通常建議使用全域的 `spring.ai.elevenlabs` 前綴，除非您有特定原因需要為不同的 ElevenLabs 服務使用不同的憑據。較為具體的 `tts` 屬性將會覆寫全域屬性。
:::

::: tip
所有前綴為 `spring.ai.elevenlabs.tts` 的屬性皆可在執行期覆寫。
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

## 執行期選項 {#speech-options}

`ElevenLabsTextToSpeechOptions` 類別提供了在發起文字轉語音請求時可使用的選項。在啟動時，會使用由 `spring.ai.elevenlabs.tts` 指定的選項，但您可以在執行期覆寫這些選項。可用的選項如下：

- `modelId`：要使用的模型 ID。
- `voiceId`：要使用的語音 ID。
- `outputFormat`：產生音訊的輸出格式。
- `voiceSettings`：包含語音設定的物件，例如 `stability`、`similarityBoost`、`style`、`useSpeakerBoost` 及 `speed`。
- `enableLogging`：用於啟用或停用記錄的布林值。
- `languageCode`：輸入文字的語言代碼（例如，英文為 "en"）。
- `pronunciationDictionaryLocators`：發音字典定位器清單。
- `seed`：用於產生隨機數的種子，以確保可重現性。
- `previousText`：主要文字之前的文字，用於多輪對話中的情境。
- `nextText`：主要文字之後的文字，用於多輪對話中的情境。
- `previousRequestIds`：對話中先前輪次的請求 ID。
- `nextRequestIds`：對話中後續輪次的請求 ID。
- `applyTextNormalization`：套用文字正規化（"auto"、"on" 或 "off"）。
- `applyLanguageTextNormalization`：套用語言文字正規化。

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

### 使用語音設定 {#_using_voice_settings}

您可以透過在選項中提供 `VoiceSettings` 來自訂語音輸出。這讓您能夠控制穩定度與相似度等屬性。

```java
var voiceSettings = new ElevenLabsApi.SpeechRequest.VoiceSettings(0.75f, 0.75f, 0.0f, true);

ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .voiceSettings(voiceSettings)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("This is a test with custom voice settings!", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

## 手動配置 {#_manual_configuration}

將 `spring-ai-elevenlabs` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elevenlabs</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 組建檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elevenlabs'
}
```

::: tip
請參閱[相依性管理](../../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至您的組建檔案中。
:::

接下來，建立 `ElevenLabsTextToSpeechModel`：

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

// 呼叫時將使用上方配置的預設選項。
TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.");
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);

byte[] responseAsBytes = response.getResult().getOutput();
```

## 即時音訊串流 {#_streaming_real_time_audio}

ElevenLabs Speech API 支援使用分塊傳輸編碼（chunk transfer encoding）進行即時音訊串流。這讓音訊播放可以在整個音訊檔案產生完成之前就開始。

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
    // 播放 audioChunk
});

```

## Voices API {#_voices_api}

ElevenLabs Voices API 允許您擷取可用語音、其設定以及預設語音設定的相關資訊。您可以使用此 API 來找出要在語音請求中使用的 `voiceId`。

若要使用 Voices API，您需要建立 `ElevenLabsVoicesApi` 的執行個體：

```java
ElevenLabsVoicesApi voicesApi = ElevenLabsVoicesApi.builder()
        .apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
        .build();
```

接著您可以使用下列方法：

- `getVoices()`：擷取所有可用語音的清單。
- `getDefaultVoiceSettings()`：取得語音的預設設定。
- `getVoiceSettings(String voiceId)`：傳回特定語音的設定。
- `getVoice(String voiceId)`：傳回特定語音的元資料。

範例：

```java
// 取得所有語音
ResponseEntity<ElevenLabsVoicesApi.Voices> voicesResponse = voicesApi.getVoices();
List<ElevenLabsVoicesApi.Voice> voices = voicesResponse.getBody().voices();

// 取得預設語音設定
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> defaultSettingsResponse = voicesApi.getDefaultVoiceSettings();
ElevenLabsVoicesApi.VoiceSettings defaultSettings = defaultSettingsResponse.getBody();

// 取得特定語音的設定
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> voiceSettingsResponse = voicesApi.getVoiceSettings(voiceId);
ElevenLabsVoicesApi.VoiceSettings voiceSettings = voiceSettingsResponse.getBody();

// 取得特定語音的詳細資訊
ResponseEntity<ElevenLabsVoicesApi.Voice> voiceDetailsResponse = voicesApi.getVoice(voiceId);
ElevenLabsVoicesApi.Voice voiceDetails = voiceDetailsResponse.getBody();
```

## 範例程式碼 {#_example_code}

- [ElevenLabsTextToSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/ElevenLabsTextToSpeechModelIT.java) 測試提供了一些關於如何使用此程式庫的通用範例。
- [ElevenLabsApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/api/ElevenLabsApiIT.java) 測試提供了使用低階 `ElevenLabsApi` 的範例。