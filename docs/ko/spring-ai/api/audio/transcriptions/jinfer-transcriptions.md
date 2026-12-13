# Qxotic jinfer Transcriptions

[jinfer](https://qxotic.ai/jinfer)는 [Qxotic AI](https://qxotic.ai) 프로젝트에서 개발한 순수 JVM(pure-JVM) 추론 엔진입니다.
`JinferTranscriptionModel`은 Spring AI의 `TranscriptionModel`을 구현합니다.
API 키나 외부 서비스 없이 애플리케이션의 JVM 내부에서 GGUF 모델을 통해 로컬로 음성을 텍스트로 변환(transcribe)합니다.
CPU 환경에서도 실시간보다 빠르게 변환을 수행합니다.

::: info
jinfer Spring AI 연동은 Qxotic AI 프로젝트에서 유지 관리하는 외부 모듈이며, Spring AI 저장소의 일부가 아닙니다.
해당 아티팩트는 Maven Central의 `com.qxotic` 그룹으로 배포됩니다.
:::

## 필수 조건(Prerequisites) {#_prerequisites}

- [jinfer chat model](../../chat/jinfer-chat.md#_prerequisites)과 동일한 Java 25, JVM 플래그 및 Spring Boot 요구 사항.
- 클래스패스에 음성 변환(transcription) 모델 패밀리가 포함되어 있어야 합니다. [NVIDIA Parakeet](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) 모델은 `jinfer-parakeet`에서 제공됩니다.

## 자동 설정(Auto-configuration) {#_auto_configuration}

jinfer Spring Boot starter와 Parakeet 모델 패밀리를 추가합니다.
[jinfer chat model](../../chat/jinfer-chat.md#_auto_configuration) 문서에 설명된 대로 두 BOM을 모두 임포트하세요.

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-parakeet</artifactId>
</dependency>
```

Gradle의 경우는 다음과 같습니다:

```groovy
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-parakeet'
}
```

### 음성 변환 프로퍼티 {#_transcription_properties}

`JinferTranscriptionModel` 빈(bean)은 `spring.ai.jinfer.transcription.model`이 설정되면 생성됩니다.
`spring.ai.model.audio.transcription` 선택 프로퍼티는 사용하지 않습니다.

<table>
<tbody>
<tr>
<td>

Property

</td>
<td>

Description

</td>
<td>

Default

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.transcription.model

</td>
<td>

음성 변환 모델의 로컬 GGUF 경로 또는 [모델 참조(model reference)](../../chat/jinfer-chat.md#_model_references)입니다. 이를 설정하면 빈이 생성됩니다.

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

```yaml
spring:
  ai:
    jinfer:
      transcription:
        model: mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf
```

## 런타임 옵션 {#transcription-options}

`JinferTranscriptionModel`에는 조정 가능한 옵션이 없습니다.
각 인스턴스가 로드된 GGUF 파일에 바인딩되어 있으므로 요청별 `model` 옵션은 `UnsupportedOperationException`을 발생시키며 거부됩니다.

## 오디오 입력 {#_audio_input}

모델로 전달된 `Resource`는 로컬에서 16kHz 모노 오디오로 디코딩됩니다.
JVM에서 디코딩은 `javax.sound`를 사용하며, WAV, AIFF, AU 형식을 처리합니다.
MP3, M4A, OGG와 같은 기타 형식은 자동으로 `ffmpeg`로 폴백(fall back)되며, 이 경우 `ffmpeg`가 `PATH` 환경 변수에 등록되어 있어야 합니다.
특정 디코더만 항상 사용하도록 하려면 `-Djinfer.audioDecoder=ffmpeg` 또는 `-Djinfer.audioDecoder=javasound`를 설정하세요.
오디오 길이는 기본적으로 60분으로 제한됩니다. 제한을 늘리려면 `-Djinfer.codecs.maxAudioMinutes`를 설정하세요.

```java
String text = transcriptionModel.transcribe(new FileSystemResource("speech.wav"));
```

## 단어 타이밍 및 신뢰도 {#_word_timings_and_confidences}

이식 가능한(portable) `call` 메서드는 텍스트만 반환합니다.
`JinferTranscriptionModel`은 타입이 지정된 `transcribe(Path)` 및 `transcribe(byte[])` 메서드뿐만 아니라, jinfer 자체 `com.qxotic.jinfer.media.Media.Audio` 타입(16kHz 모노)으로 이미 디코딩된 오디오를 위한 `transcribe(Media.Audio)`도 제공합니다.
이 메서드들은 토큰별 시간 범위와 신뢰도를 포함하고 `words()`를 통해 토큰을 단어로 그룹화할 수 있는 jinfer의 전체 `Transcription` 객체를 반환합니다.

```java
Transcription transcription = jinferTranscriptionModel.transcribe(Path.of("speech.wav"));
System.out.println(transcription.text());
```

`JinferTranscriptionModel`은 스레드 안전(thread-safe)합니다. 동시 요청은 독립적인 상태를 사용하며 병렬로 실행할 수 있습니다.

## 수동 구성 {#_manual_configuration}

`com.qxotic:jinfer-spring-ai` 및 `com.qxotic:jinfer-parakeet`에 대한 의존성을 추가한 후 다음과 같이 모델을 빌드합니다:

```java
try (var transcriber = JinferTranscriptionModel.builder()
        .model("mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf")   // 또는 .modelPath(Path.of("parakeet.gguf"))
        .build()) {

    System.out.println(transcriber.transcribe(new FileSystemResource("speech.wav")));
}
```

`close()`는 진행 중인 변환 작업이 완료될 때까지 블록된 후 모델 가중치를 메모리에서 해제합니다.