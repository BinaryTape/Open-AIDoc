# Transcription API

Spring AI는 `TranscriptionModel` 인터페이스를 통해 음성을 텍스트로 변환(Speech-to-Text)하는 통합 API를 제공합니다.
이를 통해 서로 다른 트랜스크립션 제공자(Provider) 간에도 호환되는 이식성 높은 코드를 작성할 수 있습니다.

## 지원되는 제공자 {#_supported_providers}

- [OpenAI의 Whisper API](../../integrations/models/openai/transcription.md)
- [Google GenAI Transcription API](../../integrations/models/google-genai/transcription.md)
- [Quixotic AI Transcriptions (로컬, in-JVM)](../../integrations/models/jinfer/transcription.md)

## 공통 인터페이스 {#_common_interface}

모든 트랜스크립션 제공자는 다음과 같은 공통 인터페이스를 구현합니다.

### TranscriptionModel {#_transcriptionmodel}

`TranscriptionModel` 인터페이스는 오디오를 텍스트로 변환하기 위한 메서드를 제공합니다.

```java
public interface TranscriptionModel
        extends Model<AudioTranscriptionPrompt, AudioTranscriptionResponse>, StreamingTranscriptionModel {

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

### StreamingTranscriptionModel {#_streamingtranscriptionmodel}

`TranscriptionModel`은 트랜스크립션 결과를 `Flux`로 반환하는 `StreamingTranscriptionModel`을 상속합니다.

```java
Flux<String> text = transcriptionModel.streamTranscribe(new FileSystemResource("/path/to/audio.mp3"));
```

`stream(AudioTranscriptionPrompt)`는 텍스트 대신 `AudioTranscriptionResponse` 청크(chunk)를 반환합니다.
OpenAI 트랜스크립션 모델은 오디오가 변환되는 동안 텍스트를 스트리밍합니다.
Google GenAI 트랜스크립션 모델은 전체 트랜스크립션 결과를 단일 요소로 반환합니다.
스트리밍을 지원하지 않는 모델의 경우 `UnsupportedOperationException`이 발생하며 실패합니다.

### AudioTranscriptionPrompt {#_audiotranscriptionprompt}

`AudioTranscriptionPrompt` 클래스는 입력 오디오와 옵션을 캡슐화합니다.

```java
Resource audioFile = new FileSystemResource("/path/to/audio.mp3");
AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(
    audioFile,
    options
);
```

### AudioTranscriptionResponse {#_audiotranscriptionresponse}

`AudioTranscriptionResponse` 클래스는 변환된 텍스트와 메타데이터를 포함합니다.

```java
AudioTranscriptionResponse response = model.call(prompt);
String transcribedText = response.getResult().getOutput();
AudioTranscriptionResponseMetadata metadata = response.getMetadata();
```

## 제공자 독립적인 코드 작성 {#_writing_provider_agnostic_code}

공통 트랜스크립션 인터페이스의 주요 이점 중 하나는 코드 수정 없이 모든 트랜스크립션 제공자와 호환되는 코드를 작성할 수 있다는 점입니다.
실제 제공자(예: OpenAI)는 Spring Boot 구성에 따라 결정되므로 애플리케이션 코드를 변경하지 않고도 제공자를 전환할 수 있습니다.

### 기본 서비스 예제 {#_basic_service_example}

공통 인터페이스를 사용하면 모든 트랜스크립션 제공자와 동작하는 코드를 작성할 수 있습니다.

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

이 서비스는 OpenAI를 비롯한 다른 모든 트랜스크립션 제공자와 매끄럽게 연동되며, 실제 구현체는 Spring Boot 구성에 의해 결정됩니다.

## 제공자 전용 기능 {#_provider_specific_features}

공통 인터페이스가 이식성을 제공하는 반면, 각 제공자는 제공자 전용 옵션 클래스(예: `OpenAiAudioTranscriptionOptions`)를 통해 고유한 기능도 제공합니다.
이러한 클래스들은 `AudioTranscriptionOptions` 인터페이스를 구현하면서 제공자 전용 기능을 추가합니다.

제공자별 세부 기능에 대한 자세한 정보는 각 제공자의 문서 페이지를 참고하세요.