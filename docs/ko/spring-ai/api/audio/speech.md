# Text-To-Speech (TTS) API

Spring AI는 `TextToSpeechModel` 및 `StreamingTextToSpeechModel` 인터페이스를 통해 음성 합성(Text-To-Speech, TTS)을 위한 통합 API를 제공합니다. 이를 통해 서로 다른 TTS 제공자(Provider) 전반에서 동작하는 이식성 높은 코드를 작성할 수 있습니다.

## 지원하는 제공자 {#_supported_providers}

- [OpenAI Speech API](./speech/openai-speech.md)
- [Eleven Labs Text-To-Speech API](./speech/elevenlabs-speech.md)
- [Google GenAI Text-To-Speech API](./speech/google-genai-speech.md)
- [Qxotic jinfer Text-To-Speech (로컬, in-JVM)](./speech/jinfer-speech.md)

## 공통 인터페이스 {#_common_interface}

모든 TTS 제공자는 다음과 같은 공통 인터페이스를 구현합니다.

### TextToSpeechModel {#_texttospeechmodel}

`TextToSpeechModel` 인터페이스는 텍스트를 음성으로 변환하기 위한 메서드를 제공합니다.

```java
public interface TextToSpeechModel extends Model<TextToSpeechPrompt, TextToSpeechResponse>, StreamingTextToSpeechModel {

    /**
     * 기본 옵션으로 텍스트를 음성으로 변환합니다.
     */
    default byte[] call(String text) {
        // 기본 구현
    }

    /**
     * 커스텀 옵션으로 텍스트를 음성으로 변환합니다.
     */
    TextToSpeechResponse call(TextToSpeechPrompt prompt);

    /**
     * 이 모델의 기본 옵션을 반환합니다.
     */
    default TextToSpeechOptions getOptions() {
        // 기본 구현
    }
}
```

### StreamingTextToSpeechModel {#_streamingtexttospeechmodel}

`StreamingTextToSpeechModel` 인터페이스는 오디오를 실시간으로 스트리밍하기 위한 메서드를 제공합니다.

```java
@FunctionalInterface
public interface StreamingTextToSpeechModel extends StreamingModel<TextToSpeechPrompt, TextToSpeechResponse> {

    /**
     * 메타데이터와 함께 텍스트 음성 변환 응답을 스트리밍합니다.
     */
    Flux<TextToSpeechResponse> stream(TextToSpeechPrompt prompt);

    /**
     * 주어진 텍스트에 대한 오디오 바이트를 스트리밍합니다.
     */
    default Flux<byte[]> stream(String text) {
        // 기본 구현
    }
}
```

### TextToSpeechPrompt {#_texttospeechprompt}

`TextToSpeechPrompt` 클래스는 입력 텍스트와 옵션을 캡슐화합니다.

```java
TextToSpeechPrompt prompt = new TextToSpeechPrompt(
    "Hello, this is a text-to-speech example.",
    options
);
```

### TextToSpeechResponse {#_texttospeechresponse}

`TextToSpeechResponse` 클래스는 생성된 오디오와 메타데이터를 포함합니다.

```java
TextToSpeechResponse response = model.call(prompt);
byte[] audioBytes = response.getResult().getOutput();
TextToSpeechResponseMetadata metadata = response.getMetadata();
```

## 제공자 독립적인 코드 작성하기 {#_writing_provider_agnostic_code}

공통 TTS 인터페이스의 핵심 이점 중 하나는 코드 수정 없이 모든 TTS 제공자와 연동되는 코드를 작성할 수 있다는 점입니다. 실제 제공자(OpenAI, ElevenLabs 등)는 Spring Boot 설정을 통해 결정되므로 애플리케이션 코드를 변경하지 않고도 제공자를 전환할 수 있습니다.

### 기본 서비스 예제 {#_basic_service_example}

공통 인터페이스를 사용하면 모든 TTS 제공자에서 동작하는 코드를 작성할 수 있습니다.

```java
@Service
public class NarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public NarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text) {
        // 모든 TTS 제공자에서 동작
        return textToSpeechModel.call(text);
    }

    public byte[] narrateWithOptions(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

이 서비스는 OpenAI, ElevenLabs 또는 다른 어떤 TTS 제공자와도 매끄럽게 연동되며, 실제 구현체는 Spring Boot 설정에 의해 결정됩니다.

### 고급 예제: 다중 제공자 지원 {#_advanced_example_multi_provider_support}

여러 TTS 제공자를 동시에 지원하는 애플리케이션을 구축할 수 있습니다.

```java
@Service
public class MultiProviderNarrationService {

    private final Map<String, TextToSpeechModel> providers;

    public MultiProviderNarrationService(List<TextToSpeechModel> models) {
        // Spring이 사용 가능한 모든 TextToSpeechModel 빈을 주입함
        this.providers = models.stream()
            .collect(Collectors.toMap(
                model -> model.getClass().getSimpleName(),
                model -> model
            ));
    }

    public byte[] narrateWithProvider(String text, String providerName) {
        TextToSpeechModel model = providers.get(providerName);
        if (model == null) {
            throw new IllegalArgumentException("Unknown provider: " + providerName);
        }
        return model.call(text);
    }

    public Set<String> getAvailableProviders() {
        return providers.keySet();
    }
}
```

### 오디오 스트리밍 예제 {#_streaming_audio_example}

공통 인터페이스는 실시간 오디오 생성을 위한 스트리밍도 지원합니다.

```java
@Service
public class StreamingNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public StreamingNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public Flux<byte[]> streamNarration(String text) {
        // TextToSpeechModel은 StreamingTextToSpeechModel을 상속함
        return textToSpeechModel.stream(text);
    }

    public Flux<TextToSpeechResponse> streamWithMetadata(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        return textToSpeechModel.stream(prompt);
    }
}
```

### REST 컨트롤러 예제 {#_rest_controller_example}

제공자 독립적인 TTS로 REST API 구축하기:

```java
@RestController
@RequestMapping("/api/tts")
public class TextToSpeechController {

    private final TextToSpeechModel textToSpeechModel;

    public TextToSpeechController(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    @PostMapping(value = "/synthesize", produces = "audio/mpeg")
    public ResponseEntity<byte[]> synthesize(@RequestBody SynthesisRequest request) {
        byte[] audio = textToSpeechModel.call(request.text());
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .header("Content-Disposition", "attachment; filename=\"speech.mp3\"")
            .body(audio);
    }

    @GetMapping(value = "/stream", produces = MediaType.APPLICATION_OCTET_STREAM_VALUE)
    public Flux<byte[]> streamSynthesis(@RequestParam String text) {
        return textToSpeechModel.stream(text);
    }

    record SynthesisRequest(String text) {}
}
```

### 블로킹 `InputStream`으로 스트림 소비하기 {#streaming-consume-inputstream}

일부 API는 리액티브(reactive) `Flux` 대신 `java.io.InputStream`만 허용하기도 합니다.
오디오 재생 라이브러리나 블로킹 I/O를 통해 디스크에 점진적으로 쓰는 코드가 대표적인 예입니다.
`Flux<byte[]>`를 `InputStream`으로 브리징(연결)하는 것은 간단하지만, 이러한 브리지가 실제로 보장하는 사항을 명확히 이해해 둘 가치가 있습니다.

올바르게 동작하는 브리지라면 `Flux`로부터 한 번에 하나의 청크(chunk)만 요청해야 하므로, `InputStream` 소비자가 읽어간 데이터보다 앞서 이미 수신된 청크를 단 하나 초과하여 버퍼링하지 않습니다.
또한 스트림의 끝에 도달하기 전에 `InputStream`이 닫히면 기반 구독(subscription)을 취소해야 합니다. 그래야 재생을 중단하는 등 조기에 중지한 소비자가 정상 완료 시점까지 연결을 방치하지 않고 제공자 연결을 즉시 해제할 수 있습니다.
`Flux#toIterable()`을 기반으로 빌드된 브리지는 이 두 번째 속성을 제공할 수 없는데, 이터레이터가 구독을 취소할 수 있는 방법을 노출하지 않기 때문입니다.
`reactor.core.publisher.BaseSubscriber`를 통해 브리징하면 두 속성을 모두 충족할 수 있습니다. 즉, `hookOnNext`에서 한 번에 하나의 요소만 요청하고, `close()` 호출 시 `Subscriber.dispose()`를 통해 취소할 수 있습니다.

`InputStream` 소비자를 일시 중지하면 OpenAI처럼 클라이언트가 HTTP/2를 사용하는 제공자에게 실제 배압(backpressure)이 전파됩니다.
기반 전송 계층인 OkHttp는 애플리케이션 코드가 버퍼링된 바이트를 실제로 읽어야만 서버에 데이터를 더 보내라는 `WINDOW_UPDATE` 프레임을 전송하므로, 소비자가 정체되면 결국 서버가 해당 연결을 통해 추가 데이터를 보내는 것을 멈추게 됩니다.
이 효과는 실재하지만 조잡(coarse-grained, 거친 단위)합니다. 단일 미독 청크 단위가 아니라 보통 수십 킬로바이트에 달하는 전체 HTTP/2 흐름 제어 윈도우 분량의 읽지 않은 데이터가 누적된 후에야 작동합니다.
또한 이는 전송 계층에서의 전송 중단만을 보장할 뿐, 특정 제공자의 백엔드가 송신 버퍼가 찼을 때 서버 측 버퍼링을 계속하지 않고 실제 오디오 생성을 늦출지 여부는 제공자마다 다르며 클라이언트 측 브리지가 제어하거나 검증할 수 있는 영역이 아닙니다.

::: tip
완전하고 검증된 참조 구현체인 `FluxInputStream`은 `spring-ai-openai` 모듈의 테스트 소스 내 `OpenAiAudioSpeechModelIT`에서 확인할 수 있습니다.
:::

### 설정 기반 제공자 선택 {#_configuration_based_provider_selection}

Spring 프로필 또는 프로퍼티를 사용하여 제공자 간을 전환할 수 있습니다.

```yaml
# application-openai.yml
spring:
  ai:
    model:
      audio:
        speech: openai
    openai:
      api-key: ${OPENAI_API_KEY}
      audio:
        speech:
          options:
            model: gpt-4o-mini-tts
            voice: alloy

# application-elevenlabs.yml
spring:
  ai:
    model:
      audio:
        speech: elevenlabs
    elevenlabs:
      api-key: ${ELEVENLABS_API_KEY}
      tts:
        options:
          model-id: eleven_turbo_v2_5
          voice-id: your_voice_id
```

그런 다음 원하는 제공자를 활성화합니다.

```bash
# OpenAI 사용
java -jar app.jar --spring.profiles.active=openai

# ElevenLabs 사용
java -jar app.jar --spring.profiles.active=elevenlabs
```

### 이식 가능한 옵션 사용하기 {#_using_portable_options}

최대의 이식성을 확보하려면 공통 `TextToSpeechOptions` 인터페이스 메서드만 사용하세요.

```java
@Service
public class PortableNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public PortableNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createPortableNarration(String text) {
        // 최대의 이식성을 위해 제공자의 기본 옵션 사용
        TextToSpeechOptions options = textToSpeechModel.getOptions();
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 제공자 고유 기능 활용하기 {#_working_with_provider_specific_features}

제공자 고유의 기능이 필요한 경우에도 이식 가능한 코드베이스를 유지하면서 해당 기능을 활용할 수 있습니다.

```java
@Service
public class FlexibleNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public FlexibleNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text, TextToSpeechOptions baseOptions) {
        TextToSpeechOptions options = baseOptions;

        // 가능한 경우 제공자 전용 최적화 적용
        if (textToSpeechModel instanceof OpenAiAudioSpeechModel) {
            options = OpenAiAudioSpeechOptions.builder()
                .from(baseOptions)
                .model("gpt-4o-tts")  // OpenAI 전용: 고품질 모델 사용
                .speed(1.0)
                .build();
        } else if (textToSpeechModel instanceof ElevenLabsTextToSpeechModel) {
            // ElevenLabs 전용 옵션이 위치할 수 있음
        }

        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 이식 가능한 코드를 위한 모범 사례 {#_best_practices_for_portable_code}

1. ***인터페이스에 의존하기***: 구체적인 구현 클래스 대신 항상 `TextToSpeechModel`을 주입받으세요.
2. ***공통 옵션 사용하기***: 최대의 이식성을 위해 `TextToSpeechOptions` 인터페이스 메서드를 유지하세요.
3. ***메타데이터 유연하게 처리하기***: 제공자마다 반환하는 메타데이터가 다르므로 일반적인(generic) 방식으로 처리하세요.
4. ***다양한 제공자로 테스트하기***: 코드가 최소 두 개 이상의 TTS 제공자에서 정상 동작하는지 확인하세요.
5. ***제공자 관련 가정 문서화하기***: 특정 제공자의 동작 방식에 의존해야 하는 경우 이를 명확하게 문서화하세요.

## 제공자 고유 기능 {#_provider_specific_features}

공통 인터페이스가 이식성을 제공하는 반면, 각 제공자는 전용 옵션 클래스(예: `OpenAiAudioSpeechOptions`, `ElevenLabsSpeechOptions`)를 통해 고유한 기능도 제공합니다. 이러한 클래스는 `TextToSpeechOptions` 인터페이스를 구현하는 동시에 제공자 전용 기능을 추가합니다.