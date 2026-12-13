# Transcription API

Spring AI는 `TranscriptionModel` 인터페이스를 통해 음성-텍스트 변환(Speech-to-Text)을 위한 통합 API를 제공합니다. 이를 통해 서로 다른 트랜스크립션 제공자(Provider) 간에 호환되는 이식성 높은 코드를 작성할 수 있습니다.

## 지원되는 제공자 {#_supported_providers}

- [OpenAI의 Whisper API](./transcriptions/openai-transcriptions.md)
- [Google GenAI Transcription API](./transcriptions/google-genai-transcriptions.md)
- [Qxotic jinfer Transcriptions (로컬, JVM 내부)](./transcriptions/jinfer-transcriptions.md)

## 공통 인터페이스 {#_common_interface}

모든 트랜스크립션 제공자는 다음과 같은 공통 인터페이스를 구현합니다.

### TranscriptionModel {#_transcriptionmodel}

`TranscriptionModel` 인터페이스는 오디오를 텍스트로 변환하는 메서드를 제공합니다.

```java
public interface TranscriptionModel extends Model<AudioTranscriptionPrompt, AudioTranscriptionResponse> {

    /**
     * 주어진 프롬프트의 오디오를 텍스트로 변환합니다.
     */
    AudioTranscriptionResponse call(AudioTranscriptionPrompt transcriptionPrompt);

    /**
     * 오디오 리소스를 텍스트로 변환하기 위한 편의 메서드입니다.
     */
    default String transcribe(Resource resource) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource);
        return this.call(prompt).getResult().getOutput();
    }

    /**
     * 옵션을 지정하여 오디오 리소스를 텍스트로 변환하기 위한 편의 메서드입니다.
     */
    default String transcribe(Resource resource, AudioTranscriptionOptions options) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource, options);
        return this.call(prompt).getResult().getOutput();
    }
}
```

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

## 제공자에 독립적인(Provider-Agnostic) 코드 작성 {#_writing_provider_agnostic_code}

공통 트랜스크립션 인터페이스의 핵심 이점 중 하나는 코드 수정 없이도 모든 트랜스크립션 제공자와 함께 동작하는 코드를 작성할 수 있다는 점입니다. 실제 제공자(예: OpenAI)는 Spring Boot 설정을 통해 결정되므로, 애플리케이션 코드를 변경하지 않고도 제공자를 전환할 수 있습니다.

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

이 서비스는 OpenAI를 비롯한 모든 트랜스크립션 제공자와 매끄럽게 동작하며, 실제 구현체는 Spring Boot 설정을 통해 결정됩니다.

## 제공자별 특화 기능 {#_provider_specific_features}

공통 인터페이스가 이식성을 제공하는 반면, 각 제공자는 제공자별 옵션 클래스(예: `OpenAiAudioTranscriptionOptions`)를 통해 고유한 기능도 제공합니다. 이러한 클래스는 `AudioTranscriptionOptions` 인터페이스를 구현하면서 제공자 전용 기능을 추가합니다.

제공자별 기능에 대한 자세한 내용은 개별 제공자 문서 페이지를 참조하세요.