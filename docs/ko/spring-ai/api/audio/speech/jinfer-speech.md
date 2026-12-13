# Qxotic jinfer 텍스트 음성 변환 (TTS)

## 소개 {#_introduction}

[jinfer](https://qxotic.ai/jinfer)는 [Qxotic AI](https://qxotic.ai) 프로젝트에서 개발한 순수 JVM 추론 엔진입니다.
`JinferSpeechModel`은 Spring AI의 `TextToSpeechModel` 및 `StreamingTextToSpeechModel` 인터페이스를 구현합니다.
API 키나 외부 서비스 없이 애플리케이션의 JVM 내부에서 GGUF 모델을 통해 로컬로 음성을 합성합니다.

::: info
jinfer Spring AI 통합은 Spring AI 저장소의 일부가 아니며, Qxotic AI 프로젝트에서 유지 관리하는 외부 모듈입니다.
해당 아티팩트는 `com.qxotic` 그룹으로 Maven Central에 배포됩니다.
:::

## 사전 요구 사항 {#_prerequisites}

- [jinfer 챗 모델](../../chat/jinfer-chat.md#_prerequisites)과 동일한 Java 25, JVM 플래그 및 Spring Boot 요구 사항.
- 클래스패스에 음성 모델 패밀리 추가:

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

  컴패니언(Companions)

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

  `lexicon`, 발음 어휘 사전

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

  `voice`, 음성 파일. 또한 `PATH`에 `espeak-ng`가 설정되어 있어야 합니다.

  </td>
  </tr>
  </tbody>
  </table>

## 자동 구성 {#_auto_configuration}

jinfer Spring Boot 스타터와 음성 모델 패밀리를 추가합니다.
[jinfer 챗 모델](../../chat/jinfer-chat.md#_auto_configuration) 문서에 나온 것처럼 두 BOM을 모두 임포트하세요.

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-inflect2</artifactId>
</dependency>
```

또는 Gradle의 경우:

```groovy
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-inflect2'
}
```

## 음성 속성 {#_speech_properties}

`JinferSpeechModel` 빈은 `spring.ai.jinfer.speech.model`이 설정되어 있을 때 생성됩니다.
`spring.ai.model.audio.speech` 선택 속성은 사용하지 않습니다.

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

로컬 GGUF 경로 또는 음성 모델의 [모델 참조](../../chat/jinfer-chat.md#_model_references)입니다. 이를 설정하면 빈이 생성됩니다.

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

경로 또는 모델 참조로 제공되는 모델용 보조 파일입니다. Inflect의 경우 `lexicon`, Kokoro의 경우 `voice`입니다.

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

재생 속도 배율입니다. 설정하지 않으면 모델 자체의 속도가 사용됩니다.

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

합성이 시작되기 전에 이 글자 수를 초과하는 입력 텍스트를 거부합니다. 합성 비용은 입력 길이에 비례하여 증가하므로 제한이 없으면 단일 요청이 CPU를 독점할 수 있습니다. `0`을 지정하면 OpenAI의 4096자 제한이 적용됩니다.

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
        model: remixerdec/Inflect-Nano-v2-GGUF:Q8_0
        companions:
          lexicon: remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin
```

## 런타임 옵션 {#speech-options}

요청에는 이식 가능한 `TextToSpeechOptions`가 사용됩니다.
이 옵션 중 `JinferSpeechModel`은 `speed`만 지원합니다.

`voice`, `model`, `format` 옵션은 조용히 무시되지 않고 `UnsupportedOperationException`을 발생시키며 거부됩니다.

- 음성은 로드된 모델에 의해 고정됩니다. 다른 음성을 사용하려면 다른 모델이나 음성 컴패니언을 로드하세요.
- 각 인스턴스는 로드한 GGUF 파일에 바인딩됩니다.
- 출력 형식은 고정되어 있습니다. `call`은 WAV를 반환하고, `stream`은 raw PCM16을 반환합니다.

```java
TextToSpeechResponse response = textToSpeechModel.call(new TextToSpeechPrompt(
    "Hello from local Java inference.",
    TextToSpeechOptions.builder().speed(1.1).build()));
```

## 출력 형식 {#_output_format}

- `call`은 완전한 WAV 파일을 반환합니다.
- `stream`은 헤더가 없는 리틀 엔디언(little-endian) PCM16 오디오 청크를 순차적으로 방출합니다. 청크는 순서대로 방출되며 무음이 포함될 수 있고 문장 단위와 일치하지 않을 수도 있습니다. 구독을 취소하면 합성이 중단됩니다.

모든 응답에는 `JinferSpeechModel.SAMPLE_RATE` (Hz) 및 `JinferSpeechModel.CHANNELS` 키 아래에 정수 메타데이터로 재생 파라미터가 포함됩니다.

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
위의 독립 실행형 예제와 같이 명령형 경계에서만 블로킹해야 하며, 이벤트 루프 스레드에서는 절대 블로킹하지 마세요.

`JinferSpeechModel`은 스레드 안전(thread-safe)합니다. 동시 요청은 독립적인 합성 상태를 사용하며 병렬로 실행될 수 있습니다.

## 수동 구성 {#_manual_configuration}

`com.qxotic:jinfer-spring-ai` 및 음성 모델 패밀리에 대한 의존성을 추가한 후 모델을 빌드합니다.

```java
try (var speech = JinferSpeechModel.builder()
        .model("remixerdec/Inflect-Nano-v2-GGUF:Q8_0")
        .companion("lexicon", "remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin")
        .build()) {

    Files.write(Path.of("hello.wav"), speech.call("Hello from local Java inference."));
}
```

Kokoro도 동일한 방식으로 음성을 컴패니언으로 전달받습니다.

```java
try (var speech = JinferSpeechModel.builder()
        .model("simonfxr/kokoro.cpp-GGUF:Q8_0")
        .companion("voice", "simonfxr/kokoro.cpp-GGUF/voices/kokoro-voice-af_heart.gguf")
        .build()) {

    Files.write(Path.of("kokoro.wav"), speech.call("Hello from Kokoro."));
}
```

`close()`는 진행 중인 합성 작업이 완료될 때까지 블로킹한 다음 모델 가중치를 해제합니다.