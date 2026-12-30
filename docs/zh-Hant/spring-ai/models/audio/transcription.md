# Transcription API

Spring AI 透過 `TranscriptionModel` 介面為語音轉文字（Speech-to-Text）轉錄提供了統一的 API。
這讓你能撰寫可跨不同轉錄提供者運作的可移植程式碼。

## 支援的提供者 {#_supported_providers}

- [OpenAI 的 Whisper API](../../integrations/models/openai/transcription.md)
- [Google GenAI Transcription API](../../integrations/models/google-genai/transcription.md)
- [Quixotic AI Transcriptions（本機，JVM 內部）](../../integrations/models/jinfer/transcription.md)

## 通用介面 {#_common_interface}

所有轉錄提供者皆實作以下共用介面：

### TranscriptionModel {#_transcriptionmodel}

`TranscriptionModel` 介面提供了將音訊轉換為文字的方法：

```java
public interface TranscriptionModel
        extends Model<AudioTranscriptionPrompt, AudioTranscriptionResponse>, StreamingTranscriptionModel {

    /**
     * 轉錄來自給定 prompt 的音訊。
     */
    AudioTranscriptionResponse call(AudioTranscriptionPrompt transcriptionPrompt);

    /**
     * 用於轉錄音訊資源的便利方法。
     */
    default String transcribe(Resource resource) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource);
        return this.call(prompt).getResult().getOutput();
    }

    /**
     * 帶有選項用於轉錄音訊資源的便利方法。
     */
    default String transcribe(Resource resource, AudioTranscriptionOptions options) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource, options);
        return this.call(prompt).getResult().getOutput();
    }
}
```

### StreamingTranscriptionModel {#_streamingtranscriptionmodel}

`TranscriptionModel` 繼承了 `StreamingTranscriptionModel`，後者會以 `Flux` 形式回傳轉錄結果：

```java
Flux<String> text = transcriptionModel.streamTranscribe(new FileSystemResource("/path/to/audio.mp3"));
```

`stream(AudioTranscriptionPrompt)` 會回傳 `AudioTranscriptionResponse` 區塊（chunks）而非純文字。
OpenAI 轉錄模型會在轉錄時串流傳輸文字。
Google GenAI 轉錄模型則會將整個轉錄結果作為單一元素回傳。
不支援串流的模型將拋出 `UnsupportedOperationException` 失敗。

### AudioTranscriptionPrompt {#_audiotranscriptionprompt}

`AudioTranscriptionPrompt` 類別封裝了輸入音訊與選項：

```java
Resource audioFile = new FileSystemResource("/path/to/audio.mp3");
AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(
    audioFile,
    options
);
```

### AudioTranscriptionResponse {#_audiotranscriptionresponse}

`AudioTranscriptionResponse` 類別包含轉錄後的文字與元資料：

```java
AudioTranscriptionResponse response = model.call(prompt);
String transcribedText = response.getResult().getOutput();
AudioTranscriptionResponseMetadata metadata = response.getMetadata();
```

## 撰寫無關提供者的程式碼 {#_writing_provider_agnostic_code}

使用共用轉錄介面的主要優勢之一，在於能夠撰寫無需修改即可與任何轉錄提供者搭配運作的程式碼。
實際的提供者（例如 OpenAI）是由你的 Spring Boot 配置所決定，讓你在切換提供者時無需更改應用程式程式碼。

### 基本服務範例 {#_basic_service_example}

此共用介面讓你可以撰寫適用於任何轉錄提供者的程式碼：

```java
@Service
public class TranscriptionService {

    private final TranscriptionModel transcriptionModel;

    public TranscriptionService(TranscriptionModel transcriptionModel) {
        this.transcriptionModel = transcriptionModel;
    }

    public String transcribeAudio(Resource audioFile) {
        return transcriptionModel.transcribe(audioFile);
    }

    public String transcribeWithOptions(Resource audioFile, AudioTranscriptionOptions options) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(audioFile, options);
        AudioTranscriptionResponse response = transcriptionModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

此服務可與 OpenAI 或任何其他轉錄提供者無縫運作，實際實作由你的 Spring Boot 配置決定。

## 特定提供者功能 {#_provider_specific_features}

雖然共用介面提供了可移植性，但各提供者也透過特定提供者的選項類別（例如 `OpenAiAudioTranscriptionOptions`）提供專屬功能。
這些類別在實作 `AudioTranscriptionOptions` 介面的同時，也加入了特定提供者的專屬功能。

若要了解特定提供者功能的詳細資訊，請參閱各個提供者的說明文件頁面。