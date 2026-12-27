# 转录 API

Spring AI 通过 `TranscriptionModel` 接口为语音转文本（Speech-to-Text）转录提供了统一的 API。
这使你能够编写可移植的代码，适用于不同的转录提供商。

## 支持的提供商 {#_supported_providers}

- [OpenAI 的 Whisper API](../../integrations/models/openai/transcription.md)
- [Google GenAI 转录 API](../../integrations/models/google-genai/transcription.md)
- [Quixotic AI 转录（本地，JVM 内部）](../../integrations/models/jinfer/transcription.md)

## 通用接口 {#_common_interface}

所有转录提供商均实现了以下通用接口：

### TranscriptionModel {#_transcriptionmodel}

`TranscriptionModel` 接口提供了将音频转换为文本的方法：

```java
public interface TranscriptionModel
        extends Model<AudioTranscriptionPrompt, AudioTranscriptionResponse>, StreamingTranscriptionModel {

    /**
     * 对给定提示词中的音频进行转录。
     */
    AudioTranscriptionResponse call(AudioTranscriptionPrompt transcriptionPrompt);

    /**
     * 用于转录音频资源的便捷方法。
     */
    default String transcribe(Resource resource) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource);
        return this.call(prompt).getResult().getOutput();
    }

    /**
     * 用于转录带有选项的音频资源的便捷方法。
     */
    default String transcribe(Resource resource, AudioTranscriptionOptions options) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource, options);
        return this.call(prompt).getResult().getOutput();
    }
}
```

### StreamingTranscriptionModel {#_streamingtranscriptionmodel}

`TranscriptionModel` 继承了 `StreamingTranscriptionModel`，后者以 `Flux` 形式返回转录结果：

```java
Flux<String> text = transcriptionModel.streamTranscribe(new FileSystemResource("/path/to/audio.mp3"));
```

`stream(AudioTranscriptionPrompt)` 返回 `AudioTranscriptionResponse` 数据块，而不是纯文本。
OpenAI 转录模型在转录时流式传输文本。
Google GenAI 转录模型将整个转录结果作为单个元素返回。
不支持流式传输的模型将会抛出 `UnsupportedOperationException` 异常。

### AudioTranscriptionPrompt {#_audiotranscriptionprompt}

`AudioTranscriptionPrompt` 类封装了输入音频和选项：

```java
Resource audioFile = new FileSystemResource("/path/to/audio.mp3");
AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(
    audioFile,
    options
);
```

### AudioTranscriptionResponse {#_audiotranscriptionresponse}

`AudioTranscriptionResponse` 类包含转录文本和元数据：

```java
AudioTranscriptionResponse response = model.call(prompt);
String transcribedText = response.getResult().getOutput();
AudioTranscriptionResponseMetadata metadata = response.getMetadata();
```

## 编写与提供商无关的代码 {#_writing_provider_agnostic_code}

通用转录接口的关键优势之一是，能够编写无需修改即可适用于任何转录提供商的代码。
实际使用的提供商（例如 OpenAI）由你的 Spring Boot 配置决定，允许你在不更改应用程序代码的情况下切换提供商。

### 基础服务示例 {#_basic_service_example}

通用接口允许你编写适用于任何转录提供商的代码：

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

该服务可与 OpenAI 或任何其他转录提供商无缝协作，实际实现由你的 Spring Boot 配置决定。

## 特定于提供商的功能 {#_provider_specific_features}

虽然通用接口提供了可移植性，但各个提供商也会通过特定的选项类（例如 `OpenAiAudioTranscriptionOptions`）提供其独有的功能。
这些类实现了 `AudioTranscriptionOptions` 接口，同时添加了特定于提供商的功能特性。

有关特定于提供商的功能的详细信息，请参阅各个提供商的文档页面。