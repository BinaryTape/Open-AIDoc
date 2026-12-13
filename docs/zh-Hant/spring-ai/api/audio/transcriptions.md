# Transcription API

Spring AI 透過 `TranscriptionModel` 介面為語音轉文字（Speech-to-Text）轉錄提供統一的 API。這讓你可以撰寫出具備可攜性的程式碼，能夠在不同的轉錄提供者之間順暢運作。

## Supported Providers {#_supported_providers}

- [OpenAI’s Whisper API](./transcriptions/openai-transcriptions.md)
- [Google GenAI Transcription API](./transcriptions/google-genai-transcriptions.md)
- [Qxotic jinfer Transcriptions (local, in-JVM)](./transcriptions/jinfer-transcriptions.md)

## Common Interface {#_common_interface}

所有轉錄提供者皆實作了以下共用介面：

### TranscriptionModel {#_transcriptionmodel}

`TranscriptionModel` 介面提供了將音訊轉換為文字的方法：

```java
public interface TranscriptionModel extends Model<AudioTranscriptionPrompt, AudioTranscriptionResponse> {

    /**
     * 從給定的 prompt 轉錄音訊。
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

## Writing Provider-Agnostic Code {#_writing_provider_agnostic_code}

使用共用轉錄介面的主要好處之一，就是能夠撰寫無需修改即可適用於任何轉錄提供者的程式碼。實際使用的提供者（例如 OpenAI）是由你的 Spring Boot 配置所決定，讓你在切換提供者時無須更改應用程式程式碼。

### Basic Service Example {#_basic_service_example}

共用介面讓你可以撰寫相容於任何轉錄提供者的程式碼：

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

此服務可無縫搭配 OpenAI 或任何其他轉錄提供者使用，實際實作由你的 Spring Boot 配置決定。

## Provider-Specific Features {#_provider_specific_features}

雖然共用介面提供了可攜性，但各提供者也透過特定的選項類別（例如 `OpenAiAudioTranscriptionOptions`）提供了專屬功能。這些類別在實作 `AudioTranscriptionOptions` 介面的同時，也加入了提供者自訂的功能性。

若要了解有關提供者專屬功能的詳細資訊，請參閱各提供者的獨立文件頁面。