# Quixotic AI Transcriptions

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)는 [Quixotic AI](https://qxotic.ai) 프로젝트의 순수 JVM 추론 엔진입니다.
`JinferTranscriptionModel`은 Spring AI의 `TranscriptionModel`을 구현합니다.
API 키나 외부 서비스 없이 애플리케이션의 JVM 내부에서 GGUF 모델로부터 로컬로 음성을 텍스트로 변환(전사)합니다.
CPU 환경에서도 실시간보다 빠르게 전사 작업을 수행합니다.

::: info
jinfer Spring AI 연동은 Spring AI 저장소의 일부가 아니며, Quixotic AI 프로젝트에서 관리하는 외부 모듈입니다.
해당 아티팩트는 `com.qxotic` 그룹으로 Maven Central에 배포됩니다.
:::

## 사전 요구 사항 {#_prerequisites}

- [Quixotic AI Chat](./chat.md#_prerequisites)과 동일한 Java 25, JVM 플래그 및 Spring Boot 요구 사항.
- 클래스패스에 전사 모델 패밀리 필요.
  [NVIDIA Parakeet](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) 모델은 `jinfer-parakeet`에서 제공됩니다.

지원되는 체크포인트는 다국어를 지원하여 언어 옵션이 필요 없는 `parakeet-tdt-0.6b-v3`와, 영어 전용인 `parakeet-tdt-0.6b-v2`, `parakeet-tdt-1.1b`, `parakeet-tdt_ctc-1.1b`, `parakeet-tdt_ctc-110m`입니다.
해당 GGUF 파일은 [mudler/parakeet-cpp-gguf](https://huggingface.co/mudler/parakeet-cpp-gguf) 저장소에 있으며, `Q4_K`, `Q5_K`, `Q6_K`, `Q8_0`, `F16` 형식으로 제공됩니다.
이 저장소에는 여러 체크포인트가 포함되어 있으므로 `mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf`와 같이 파일 이름으로 참조해야 합니다.

## 자동 구성 {#_auto_configuration}

jinfer Spring Boot 스타터와 Parakeet 모델 패밀리를 추가합니다.
[Quixotic AI Chat](./chat.md#_auto_configuration)에 나온 대로 두 BOM을 모두 임포트합니다.

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-parakeet</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-parakeet'
}
```

:::

### 전사 속성 {#_transcription_properties}

`JinferTranscriptionModel` 빈은 `spring.ai.jinfer.transcription.model`이 설정되면 생성됩니다.
`spring.ai.model.audio.transcription`이 다른 프로바이더를 선택하거나 `none`으로 설정된 경우에는 생성되지 않습니다.
Spring AI의 다른 전사 프로바이더도 기본적으로 활성화되어 있으므로, jinfer만 사용하려면 `spring.ai.model.audio.transcription=jinfer`로 설정하십시오.

<table>
<tbody>
<tr>
<td>

속성

</td>
<td>

설명

</td>
<td>

기본값

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.transcription.model

</td>
<td>

전사 모델의 로컬 GGUF 경로 또는 [모델 참조](./chat.md#_model_references). 이 값을 설정하면 빈이 생성됩니다.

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
각 인스턴스가 로드된 GGUF 파일에 바인딩되어 있으므로 요청별 `model` 옵션을 지정하면 `UnsupportedOperationException`이 발생하며 거부됩니다.

## 오디오 입력 {#_audio_input}

모델에 전달된 `Resource`는 로컬에서 16 kHz 모노 오디오로 디코딩됩니다.
jinfer는 `PATH`에 `ffmpeg`가 있을 경우 이를 사용하여 디코딩하며, MP3, M4A, OGG 및 대부분의 기타 포맷을 읽을 수 있습니다.
`ffmpeg`가 없으면 JVM은 WAV, AIFF, AU만 읽을 수 있고 다른 형식은 거부하는 `javax.sound`를 사용합니다.
항상 하나의 디코더만 사용하도록 지정하려면 `-Djinfer.audioDecoder=ffmpeg` 또는 `-Djinfer.audioDecoder=javasound`를 설정하십시오.
오디오는 기본적으로 60분으로 제한됩니다.
`-Djinfer.codecs.maxAudioMinutes`를 사용하여 1에서 559 사이로 제한을 변경할 수 있습니다.

```java
String text = transcriptionModel.transcribe(new FileSystemResource("speech.wav"));
```

## 단어 타이밍 및 신뢰도 {#_word_timings_and_confidences}

이식성을 제공하는 `call` 메서드는 텍스트만 반환합니다.
`JinferTranscriptionModel`은 타입 안전한 `transcribe(Path)` 및 `transcribe(byte[])` 메서드뿐만 아니라, 이미 jinfer 자체 `com.qxotic.jinfer.media.Media.Audio` 타입(16 kHz 모노)으로 디코딩된 오디오를 위한 `transcribe(Media.Audio)`도 제공합니다.
이 메서드들은 토큰별 타임스팬(time spans)과 신뢰도(confidences)가 포함된 jinfer의 전체 `Transcription` 객체를 반환하며, `words()`를 통해 토큰을 단어 단위로 묶을 수 있습니다.

```java
Transcription transcription = jinferTranscriptionModel.transcribe(Path.of("speech.wav"));
System.out.println(transcription.text());
```

## 관찰 가능성 {#_observability}

`JinferTranscriptionModel`은 `jinfer` 프로바이더 이름을 사용하여 Spring AI의 표준 전사 모델 관찰(observation)을 기록합니다.
자동 구성은 애플리케이션의 `ObservationRegistry` 및 선택적 `TranscriptionModelObservationConvention` 빈을 사용합니다.
자세한 내용은 [전사 모델 관찰 가능성(Transcription Model observability)](../../../observability/index.md#_transcription_model)을 참조하십시오.

## 동시성 및 리소스 {#_concurrency_and_resources}

`JinferTranscriptionModel`은 스레드 안전(thread-safe)합니다.
동시 요청은 독립된 상태를 사용하며 병렬로 실행될 수 있습니다.

`close()`는 진행 중인 전사 작업이 완료될 때까지 블로킹된 후 모델 가중치를 해제합니다.

## 수동 구성 {#_manual_configuration}

`com.qxotic:jinfer-spring-ai` 및 `com.qxotic:jinfer-parakeet`에 대한 의존성을 추가한 후 모델을 빌드합니다:

```java
try (var transcriber = JinferTranscriptionModel.builder()
        .model("mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf")   // 또는 .modelPath(Path.of("parakeet.gguf"))
        .build()) {

    System.out.println(transcriber.transcribe(new FileSystemResource("speech.wav")));
}
```

## 관련 페이지 {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI Text-to-Speech](./speech.md)
- [Transcription API](../../../models/audio/transcription.md)