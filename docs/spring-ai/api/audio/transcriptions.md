# 转录 API

Spring AI 通过 `TranscriptionModel` 接口为语音转文本（Speech-to-Text）转录提供了统一的 API。这使您能够编写可在不同转录提供商之间移植的代码。

## 支持的提供商 {#_supported_providers}

- [OpenAI 的 Whisper API](./transcriptions/openai-transcriptions.md)
- [Google GenAI 转录 API](./transcriptions/google-genai-transcriptions.md)
- [Qxotic jinfer 转录（本地，JVM 内）](./transcriptions/jinfer-transcriptions.md)

## 通用接口 {#_common_interface}

所有转录提供商均实现以下共享接口：

### TranscriptionModel {#_transcriptionmodel}

`TranscriptionModel` 接口提供了将音频转换为文本的方法：

```java
public interface TranscriptionModel extends Model<AudioTranscriptionPrompt, AudioTranscriptionResponse> {

    /**
     * 转录给定 prompt 中的音频。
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
     * 用于带选项转录音频资源的便捷方法。
     */
    default String transcribe(Resource resource, AudioTranscriptionOptions options) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource, options);
        return this.call(prompt).getResult().getOutput();
    }
}
```

### AudioTranscriptionPrompt {#_audiotranscriptionprompt}

`AudioTranscriptionPrompt` 类封装了输入的音频和选项：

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

共享转录接口的核心优势之一是能够编写无需修改即可适用于任何转录提供商的代码。实际使用的提供商（例如 OpenAI）由您的 Spring Boot 配置决定，允许您在不更改应用程序代码的情况下切换提供商。

### 基础服务示例 {#_basic_service_example}

共享接口允许您编写适用于任何转录提供商的代码：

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

该服务可以无缝配合 OpenAI 或任何其他转录提供商使用，实际实现由您的 Spring Boot 配置决定。

## 提供商特有功能 {#_provider_specific_features}

虽然共享接口提供了可移植性，但每个提供商还通过特定于提供商的选项类（例如 `OpenAiAudioTranscriptionOptions`）提供特定功能。这些类在实现 `AudioTranscriptionOptions` 接口的同时，添加了特定于提供商的功能特性。

有关特定于提供商功能的详细信息，请参阅各个提供商的文档页面。