# Quixotic AI 텍스트 음성 변환 (TTS)

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)는 [Quixotic AI](https://qxotic.ai) 프로젝트에서 제공하는 순수 JVM 기반의 추론 엔진입니다.
`JinferSpeechModel`은 Spring AI의 `TextToSpeechModel` 및 `StreamingTextToSpeechModel` 인터페이스를 구현합니다.
API 키나 외부 서비스 없이도 애플리케이션의 JVM 내에서 GGUF 모델로부터 로컬로 음성을 합성합니다.

::: info
jinfer Spring AI 통합은 Quixotic AI 프로젝트에서 관리하는 외부 모듈이며, Spring AI 리포지토리의 일부가 아닙니다.
해당 아티팩트는 Maven Central의 `com.qxotic` 그룹 아래에 배포됩니다.
:::

## 필수 조건 {#_prerequisites}

- [Quixotic AI Chat](./chat.md#_prerequisites)과 동일한 Java 25, JVM 플래그 및 Spring Boot 요구 사항.
- 클래스패스에 음성 모델 패밀리가 포함되어 있어야 합니다:

  <table>
  <tbody>
  <tr>
  <td>

  모델

  </td>
  <td>

  아티팩트

  </td>
  <td>

  컴패니언(Companion)

  </td>
  </tr>
  <tr>
  <td>

  [Inflect](https://huggingface.co/remixerdec/Inflect-Nano-v2-GGUF) (Nano, Micro)

  </td>
  <td>

  `jinfer-inflect2`

  </td>
  <td>

  `lexicon` (권장): 리포지토리의 `lexicon.bin` 발음 사전. 지정하지 않으면 jinfer는 GGUF 파일 옆이나 클래스패스에 있는 `lexicon.bin`을 사용하거나, `PATH`에 등록된 `espeak-ng`를 사용합니다.

  </td>
  </tr>
  <tr>
  <td>

  [Kokoro](https://huggingface.co/simonfxr/kokoro.cpp-GGUF)

  </td>
  <td>

  `jinfer-kokoro`

  </td>
  <td>

  `voice`, 음성 파일. `PATH`에 `espeak-ng`가 설정되어 있어야 합니다.

  </td>
  </tr>
  </tbody>
  </table>

## 자동 구성 {#_auto_configuration}

jinfer Spring Boot 스타터와 음성 모델 패밀리를 추가합니다.
[Quixotic AI Chat](./chat.md#_auto_configuration)에 설명된 대로 두 BOM을 모두 임포트하세요.

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-inflect2</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-inflect2'
}
```

:::

### 음성 속성 {#_speech_properties}

`JinferSpeechModel` 빈은 `spring.ai.jinfer.speech.model`이 설정될 때 생성됩니다.
`spring.ai.model.audio.speech`가 다른 프로바이더를 선택하거나 `none`으로 설정된 경우에는 생성되지 않습니다.
Spring AI의 다른 음성 프로바이더들도 기본적으로 활성화되어 있으므로, jinfer만 사용하려면 `spring.ai.model.audio.speech=jinfer`를 설정하세요.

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

spring.ai.jinfer.speech.model

</td>
<td>

로컬 GGUF 경로 또는 음성 모델의 [모델 참조(Model Reference)](./chat.md#_model_references). 이 속성을 설정하면 빈이 생성됩니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.speech.companions.&lt;capability&gt;

</td>
<td>

경로 또는 모델 참조로 제공되는 모델용 보조 파일: Inflect의 경우 `lexicon`, Kokoro의 경우 `voice`.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.speech.speed

</td>
<td>

속도를 지정하지 않은 요청의 발화 속도로, `0.5`에서 `2.0` 사이의 값이며 `1.0`이 모델의 기본 속도입니다. 설정하지 않으면 모델 자체의 속도가 사용됩니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.speech.max-input-chars

</td>
<td>

음성 합성이 시작되기 전에 입력 텍스트가 지정된 UTF-16 코드 유닛(`String.length()`)을 초과하면 `IllegalArgumentException`과 함께 거부합니다. 입력 길이에 따라 합성 비용이 증가하므로, 제한을 두지 않으면 단일 요청이 CPU를 독점할 수 있습니다. `0`으로 설정하면 OpenAI의 4096자 제한이 적용됩니다.

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

```yaml
spring:
  ai:
    jinfer:
      speech:
        model: remixerdec/Inflect-Nano-v2-GGUF/inflect_nano_v2_q8_0.gguf
        companions:
          lexicon: remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin
```

## 런타임 옵션 {#speech-options}

요청에는 이식 가능한 `TextToSpeechOptions`를 사용합니다.
이 옵션 중 `JinferSpeechModel`은 `speed`(`0.5`~`2.0`)만 지원합니다.
해당 범위를 벗어난 값은 특정 값으로 보정(clamp)되지 않고 `IllegalArgumentException`을 발생시켜 요청이 실패합니다.

`voice`, `model`, `format` 옵션은 경고 없이 무시되는 대신 `UnsupportedOperationException`을 발생시켜 거부됩니다:

- 음성(Voice)은 로드된 모델에 의해 고정됩니다.
  다른 음성을 사용하려면 다른 모델이나 음성 컴패니언을 로드해야 합니다.
- 각 인스턴스는 로드된 GGUF 파일에 바인딩됩니다.
- 출력 형식은 고정되어 있습니다. `call`은 WAV를 반환하고, `stream`은 원시(raw) PCM16을 반환합니다.

```java
TextToSpeechResponse response = textToSpeechModel.call(new TextToSpeechPrompt(
    "Hello from local Java inference.",
    TextToSpeechOptions.builder().speed(1.1).build()));
```

## 출력 형식 {#_output_format}

- `call`은 완전한 WAV 파일을 반환합니다.
- `stream`은 헤더가 없는 리틀 엔디언 PCM16 오디오 청크를 연속적으로 방출(emit)합니다.
  청크는 순서대로 방출되며, 무음 구간이 포함될 수 있고 문장 단위와 일치하지 않을 수도 있습니다.
  구독을 취소하면 합성이 중단됩니다.

모든 응답에는 재생 매개변수가 `JinferSpeechModel.SAMPLE_RATE`(Hz) 및 `JinferSpeechModel.CHANNELS` 키 아래에 정수 메타데이터로 포함되어 있습니다.

```java
byte[] wav = textToSpeechModel.call("Hello from local Java inference.");
Files.write(Path.of("hello.wav"), wav);

textToSpeechModel.stream(new TextToSpeechPrompt("Hello again."))
    .doOnNext(response -> System.out.printf("%d PCM bytes at %s Hz%n",
        response.getResult().getOutput().length,
        response.getMetadata().get(JinferSpeechModel.SAMPLE_RATE)))
    .blockLast();
```

WebFlux 애플리케이션에서는 핸들러에서 `Flux`를 반환하세요.
위의 단독 예제와 같은 명령형 경계에서만 블로킹을 사용해야 하며, 이벤트 루프 스레드에서는 절대 블로킹하지 마세요.

## 관찰 가능성(Observability) {#_observability}

`JinferSpeechModel`은 `jinfer` 프로바이더 이름을 사용하여 Spring AI의 표준 텍스트 음성 변환 모델 관측치를 기록합니다.
자동 구성은 애플리케이션의 `ObservationRegistry` 및 선택적 `TextToSpeechModelObservationConvention` 빈을 사용합니다.
[텍스트 음성 변환 모델 관찰 가능성](../../../observability/index.md#_text_to_speech_model)을 참조하세요.

## 동시성 및 리소스 {#_concurrency_and_resources}

`JinferSpeechModel`은 스레드 안전(thread-safe)합니다.
동시 요청은 독립적인 합성 상태를 사용하므로 병렬로 실행할 수 있습니다.

`close()`는 진행 중인 합성이 완료될 때까지 블로킹한 후 모델 가중치를 해제합니다.

## 수동 구성 {#_manual_configuration}

`com.qxotic:jinfer-spring-ai` 및 음성 모델 패밀리에 대한 의존성을 추가한 후 모델을 빌드합니다:

```java
try (var speech = JinferSpeechModel.builder()
        .model("remixerdec/Inflect-Nano-v2-GGUF/inflect_nano_v2_q8_0.gguf")
        .companion("lexicon", "remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin")
        .build()) {

    Files.write(Path.of("hello.wav"), speech.call("Hello from local Java inference."));
}
```

Kokoro도 동일한 방식으로 음성을 컴패니언으로 설정합니다:

```java
try (var speech = JinferSpeechModel.builder()
        .model("simonfxr/kokoro.cpp-GGUF:Q8_0")
        .companion("voice", "simonfxr/kokoro.cpp-GGUF/voices/kokoro-voice-af_heart.gguf")
        .build()) {

    Files.write(Path.of("kokoro.wav"), speech.call("Hello from Kokoro."));
}
```

## 관련 페이지 {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI 음성 텍스트 변환 (Transcriptions)](./transcription.md)
- [텍스트 음성 변환 (TTS) API](../../../models/audio/speech.md)