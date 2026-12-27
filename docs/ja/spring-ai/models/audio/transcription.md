# Transcription API

Spring AI は、`TranscriptionModel` インターフェースを通じて音声テキスト変換（Speech-to-Text）の文字起こしを行うための統一された API を提供します。
これにより、異なる文字起こしプロバイダー間でも動作するポータブルなコードを記述できます。

## サポートされているプロバイダー {#_supported_providers}

- [OpenAI の Whisper API](../../integrations/models/openai/transcription.md)
- [Google GenAI Transcription API](../../integrations/models/google-genai/transcription.md)
- [Quixotic AI Transcriptions（ローカル、in-JVM）](../../integrations/models/jinfer/transcription.md)

## 共通インターフェース {#_common_interface}

すべての文字起こしプロバイダーは、以下の共通インターフェースを実装しています。

### TranscriptionModel {#_transcriptionmodel}

`TranscriptionModel` インターフェースは、音声をテキストに変換するためのメソッドを提供します。

```java
public interface TranscriptionModel
        extends Model<AudioTranscriptionPrompt, AudioTranscriptionResponse>, StreamingTranscriptionModel {

    /**
     * 与えられたプロンプトから音声を文字起こしします。
     */
    AudioTranscriptionResponse call(AudioTranscriptionPrompt transcriptionPrompt);

    /**
     * 音声リソースを文字起こしするための便利なメソッドです。
     */
    default String transcribe(Resource resource) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource);
        return this.call(prompt).getResult().getOutput();
    }

    /**
     * オプションを指定して音声リソースを文字起こしするための便利なメソッドです。
     */
    default String transcribe(Resource resource, AudioTranscriptionOptions options) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource, options);
        return this.call(prompt).getResult().getOutput();
    }
}
```

### StreamingTranscriptionModel {#_streamingtranscriptionmodel}

`TranscriptionModel` は `StreamingTranscriptionModel` を拡張しており、文字起こし結果を `Flux` として返します。

```java
Flux<String> text = transcriptionModel.streamTranscribe(new FileSystemResource("/path/to/audio.mp3"));
```

`stream(AudioTranscriptionPrompt)` は、テキストの代わりに `AudioTranscriptionResponse` のチャンクを返します。
OpenAI の文字起こしモデルは、文字起こし処理を行いながらテキストをストリーミングします。
Google GenAI の文字起こしモデルは、文字起こし全体を単一の要素として返します。
ストリーミングをサポートしていないモデルは、`UnsupportedOperationException` をスローして失敗します。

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

共通の文字起こしインターフェースを使用する主な利点の 1 つは、変更を加えることなく任意の文字起こしプロバイダーで動作するコードを記述できる点です。
実際のプロバイダー（例: OpenAI）は Spring Boot の設定によって決定されるため、アプリケーションコードを変更することなくプロバイダーを切り替えることができます。

### 基本的なサービス例 {#_basic_service_example}

共通インターフェースを使用することで、任意の文字起こしプロバイダーで動作するコードを記述できます。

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

このサービスは OpenAI やその他の文字起こしプロバイダーとシームレスに動作し、実際の実装は Spring Boot の設定によって決定されます。

## プロバイダー固有の機能 {#_provider_specific_features}

共通インターフェースによってポータビリティが提供される一方で、各プロバイダーはプロバイダー固有のオプションクラス（例: `OpenAiAudioTranscriptionOptions`）を通じて固有の機能も提供します。
これらのクラスは、`AudioTranscriptionOptions` インターフェースを実装しつつ、プロバイダー固有の機能を追加します。

プロバイダー固有の機能に関する詳細情報は、各プロバイダーのドキュメントページを参照してください。