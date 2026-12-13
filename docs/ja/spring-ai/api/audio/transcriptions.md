# 文字起こし API (Transcription API)

Spring AI は、`TranscriptionModel` インターフェースを通じて音声認識（Speech-to-Text）による文字起こしのための統一された API を提供します。これにより、さまざまな文字起こしプロバイダー間で動作する移植性の高いコードを作成できます。

## サポートされているプロバイダー {#_supported_providers}

- [OpenAI の Whisper API](./transcriptions/openai-transcriptions.md)
- [Google GenAI 文字起こし API](./transcriptions/google-genai-transcriptions.md)
- [Qxotic jinfer 文字起こし（ローカル、in-JVM）](./transcriptions/jinfer-transcriptions.md)

## 共通インターフェース {#_common_interface}

すべての文字起こしプロバイダーは、次の共有インターフェースを実装しています。

### TranscriptionModel {#_transcriptionmodel}

`TranscriptionModel` インターフェースは、音声をテキストに変換するためのメソッドを提供します。

```java
public interface TranscriptionModel extends Model<AudioTranscriptionPrompt, AudioTranscriptionResponse> {

    /**
     * Transcribes the audio from the given prompt.
     */
    AudioTranscriptionResponse call(AudioTranscriptionPrompt transcriptionPrompt);

    /**
     * A convenience method for transcribing an audio resource.
     */
    default String transcribe(Resource resource) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource);
        return this.call(prompt).getResult().getOutput();
    }

    /**
     * A convenience method for transcribing an audio resource with options.
     */
    default String transcribe(Resource resource, AudioTranscriptionOptions options) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource, options);
        return this.call(prompt).getResult().getOutput();
    }
}
```

### AudioTranscriptionPrompt {#_audiotranscriptionprompt}

`AudioTranscriptionPrompt` クラスは、入力音声とオプションをカプセル化します。

```java
Resource audioFile = new FileSystemResource("/path/to/audio.mp3");
AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(
    audioFile,
    options
);
```

### AudioTranscriptionResponse {#_audiotranscriptionresponse}

`AudioTranscriptionResponse` クラスには、文字起こしされたテキストとメタデータが含まれます。

```java
AudioTranscriptionResponse response = model.call(prompt);
String transcribedText = response.getResult().getOutput();
AudioTranscriptionResponseMetadata metadata = response.getMetadata();
```

## プロバイダーに依存しないコードの記述 {#_writing_provider_agnostic_code}

共有文字起こしインターフェースの主な利点の1つは、変更を加えることなく任意の文字起こしプロバイダーで動作するコードを記述できることです。実際のプロバイダー（例: OpenAI）は Spring Boot の設定によって決定されるため、アプリケーションコードを変更することなくプロバイダーを切り替えることができます。

### 基本的なサービス例 {#_basic_service_example}

共有インターフェースを使用すると、任意の文字起こしプロバイダーで動作するコードを作成できます。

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

このサービスは OpenAI やその他の文字起こしプロバイダーとシームレスに連携し、実際の実装は Spring Boot の設定によって決定されます。

## プロバイダー固有の機能 {#_provider_specific_features}

共有インターフェースによって移植性が提供される一方で、各プロバイダーはプロバイダー固有のオプションクラス（例: `OpenAiAudioTranscriptionOptions`）を通じて固有の機能も提供します。これらのクラスは、プロバイダー固有の機能を追加しながら `AudioTranscriptionOptions` インターフェースを実装しています。

プロバイダー固有の機能の詳細については、各プロバイダーのドキュメントページを参照してください。