# Google GenAI 文字轉語音 (TTS)

Spring AI 透過 `GoogleGenAiTextToSpeechModel`（可攜式 `TextToSpeechModel` 介面的實作）支援 Google [Gemini-TTS](https://ai.google.dev/gemini-api/docs/speech-generation) 模型的文字轉語音功能。

::: info
Gemini-TTS 是由 Google GenAI SDK (`com.google.genai`) 提供支援，該 SDK 與 Google GenAI 對話、嵌入 (embedding) 和圖像模型所使用的用戶端相同。語音是透過帶有 `AUDIO` 回應模態 (modality) 與 `speechConfig` 的 `generateContent` 產生的，而非透過舊版 `google-cloud-texttospeech` 程式庫。
:::

## 先決條件 {#_prerequisites}

請選擇以下其中一種驗證方式：

### 選項 1：Gemini Developer API (API 金鑰) {#_option_1_gemini_developer_api_api_key}

- 從 [Google AI Studio](https://aistudio.google.com/app/apikey) 取得 API 金鑰
- 將 API 金鑰設定為環境變數或設定在應用程式屬性中。
  不需要 Google Cloud 專案。

### 選項 2：Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 安裝適合您作業系統的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 執行以下指令進行驗證。
  將 `PROJECT_ID` 替換為您的 Google Cloud 專案 ID，並將 `ACCOUNT` 替換為您的 Google Cloud 使用者名稱。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

- 或者，將 `spring.ai.google.genai.credentials-uri` 指向服務帳戶 JSON 檔案。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置、starter 模組的構件名稱發生了重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Google GenAI 文字轉語音模型提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-tts</artifactId>
</dependency>
```

或者新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-tts'
}
```

::: tip
請參閱[相依性管理](../../../getting-started.md#dependency-management)小節，以將 Spring AI BOM 新增至您的建置檔案中。
:::

## 文字轉語音屬性 {#_text_to_speech_properties}

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.google.genai` 用作讓您連線至 Gemini API 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.google.genai.api-key | Gemini Developer API 的 API 金鑰。提供時，用戶端將使用 Gemini Developer API 而非 Vertex AI。 | - |
| spring.ai.google.genai.project-id | Google Cloud 專案 ID（Vertex AI 模式所需）。 | - |
| spring.ai.google.genai.location | Vertex AI 位置。 | global |
| spring.ai.google.genai.credentials-uri | 指向 Google Cloud 憑證 JSON 的資源 URI。未設定時，將使用應用程式預設憑證 (Application Default Credentials, ADC)。僅適用於 Vertex AI。 | - |

### 啟用與停用文字轉語音自動配置 {#_enabling_and_disabling_text_to_speech_auto_configuration}

Spring AI 使用設定屬性 `spring.ai.model.audio.speech` 來讓您啟用或停用 TTS 模型。

若要啟用，請將 `spring.ai.model.audio.speech` 設定為 `google-genai`（預設已啟用）。

若要停用，請將 `spring.ai.model.audio.speech` 設定為 `none`（或任何不符合 `google-genai` 的值）。

此設定對於允許使用多個不同的 TTS 提供者非常有用。

```application.properties
spring.ai.model.audio.speech=google-genai
```

### 文字轉語音生成屬性 {#_text_to_speech_generation_properties}

前綴 `spring.ai.google.genai.tts` 是讓您設定 TTS 模型的屬性前綴。這些屬性會對應到請求 `AUDIO` 回應模態時 `GenerateContentConfig` 中的 `speechConfig` 欄位。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.google.genai.tts.model | 要使用的 Gemini-TTS 模型。可選值為 `gemini-2.5-flash-tts`、`gemini-2.5-pro-tts`、`gemini-2.5-flash-lite-tts` 之一。 | gemini-2.5-flash-tts |
| spring.ai.google.genai.tts.voice-name | 單說話者合成時使用的預設聲音名稱（對應到 `speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName`），例如 `Kore`、`Leda`、`Callirrhoe`。與 `speaker-voice-configs` 互斥。 | Kore |
| spring.ai.google.genai.tts.language-code | 語音合成的語言代碼 (ISO 639-1)（對應到 `speechConfig.languageCode`），例如 `en`。 | - |
| spring.ai.google.genai.tts.style-prompt | 選填的自然語言風格指示，描述文字應該如何被唸出，例如 "Say the following in a curious way"。它會被加在 `TextToSpeechPrompt` 所攜帶的文字前面。 | - |
| spring.ai.google.genai.tts.speaker-voice-configs | 多說話者合成的說話者至聲音對應清單（對應到 `speechConfig.multiSpeakerVoiceConfig.speakerVoiceConfigs`）。必須恰好提供兩筆項目，每筆都將 `speaker`（與文字中使用的說話者標籤相符）與 `voice-name`（預設聲音）配對。與 `voice-name` 互斥。 | - |
| spring.ai.google.genai.tts.multi-speaker-turns | 要合成的多說話者輪替清單，呈現為 `Speaker: text` 行，並用於取代 `TextToSpeechPrompt` 中傳遞的純文字。每筆項目將一個 `speaker`（與 `speaker-voice-configs` 中的說話者相符）與該輪次要朗讀的 `text` 配對。 | - |
| spring.ai.google.genai.tts.audio-encoding | 音訊位元組串流的格式。Gemini-TTS 模型一律產生 24 kHz、16 位元、單聲道的 PCM 音訊；`PCM` 會傳回原始位元組，而 `LINEAR16` 則會將其包裝在 WAV 標頭中。可選值為 `LINEAR16`、`PCM` 之一。 | LINEAR16 |

::: info
Google GenAI SDK 也透過 `speechConfig.voiceConfig.replicatedVoiceConfig` 支援聲音複製（聲音樣本加上錄製的同意授權）。這可以透過 `GoogleGenAiAudioSpeechOptions.ReplicatedVoice` 以程式化方式公開（請參閱[執行時期選項](#_runtime_options)），且無法透過設定屬性進行繫結。
:::

::: tip
Gemini-TTS 模型僅能透過自然語言進行引導：沒有 `speed`、`pitch` 或音量參數。請透過文字本身或 `style-prompt` 選項來控制語氣、節奏、口音和情感。
:::

## 模型選擇 {#_model_selection}

Google 提供不同世代且具有不同功能的 Gemini-TTS 模型：

- `gemini-2.5-flash-tts` 具有低延遲和高成本效益的特點，並同時支援單說話者和多說話者合成。非常適合即時語音助理和高用量的日常應用程式。
- `gemini-2.5-pro-tts` 為結構化工作流程提供高度控制能力，例如播客生成、有聲書和客戶支援。
- `gemini-2.5-flash-lite-tts` 是一款低延遲、符合成本效益的預覽 (Preview) 模型，僅支援單說話者合成。

所有 Gemini-TTS 模型皆可受控：自然語言風格指示（嵌入在文字中或透過 `style-prompt` 設定）可以引導語氣、節奏、口音和情緒表達。

## 執行時期選項 {#_runtime_options}

`GoogleGenAiAudioSpeechOptions` 類別提供了在執行 TTS 時使用的選項。
在啟動時，會使用由 `spring.ai.google.genai.tts` 屬性所指定的選項，但您可以在執行時期覆寫這些選項。

例如，使用所選聲音和風格提示進行單說話者合成：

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

或者是多說話者合成，其中文字標註了每個說話者的名稱，且 `speakerVoiceConfigs` 將每個說話者對應到一個聲音：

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

多說話者輸入也可以直接透過 `multiSpeakerTurns` 提供，而無需依賴模型從純文字中剖析說話者標籤：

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

聲音複製是透過複製聲音 (replicated voice) 支援的（一個 24 kHz、16 位元、單聲道 WAV 聲音樣本，連同錄製的同意授權，或是先前已驗證同意授權的簽名）：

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

## 控制器範例 {#_sample_controller}

建立一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-google-genai-tts` 新增至您的相依性中。

在 `src/main/resources` 下新增 `application.properties` 檔案：

### 使用 Gemini Developer API (API 金鑰) {#_using_gemini_developer_api_api_key}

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

## 手動配置 {#_manual_configuration}

將 `spring-ai-google-genai-tts` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-tts</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-tts'
}
```

::: tip
請參閱[相依性管理](../../../getting-started.md#dependency-management)小節，以將 Spring AI BOM 新增至您的建置檔案中。
:::

接下來，建立 `GoogleGenAiTextToSpeechModel`：

### 使用 API 金鑰 {#_using_api_key}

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