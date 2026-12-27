# 공통 Text-to-Speech API로 마이그레이션하기

더 이상 사용되지 않는(deprecated) `SpeechModel` 및 `SpeechPrompt` 클래스에서 업그레이드하는 경우, 이 가이드에서 새로운 공통 인터페이스로 마이그레이션하기 위한 자세한 지침을 제공합니다.

## 주요 변경 사항(Breaking Changes) 요약 {#_breaking_changes_summary}

이번 마이그레이션에는 다음과 같은 주요 변경 사항이 포함되어 있습니다.

1. ***클래스 제거***: `org.springframework.ai.openai.audio.speech` 패키지에서 지원 중단된 6개의 클래스가 제거되었습니다.
2. ***패키지 변경***: 핵심 TTS 클래스가 `org.springframework.ai.audio.tts` 패키지로 이동했습니다.
3. ***타입 변경***: 모든 OpenAI TTS 컴포넌트에서 `speed` 파라미터가 `Float`에서 `Double`로 변경되었습니다.
4. ***인터페이스 계층 구조***: `TextToSpeechModel`이 이제 `StreamingTextToSpeechModel`을 상속(extends)합니다.

## 클래스 매핑 레퍼런스 {#_class_mapping_reference}

| 지원 중단됨(제거됨) | 새로운 인터페이스 |
| --- | --- |
| `SpeechModel` | `TextToSpeechModel` |
| `StreamingSpeechModel` | `StreamingTextToSpeechModel` |
| `SpeechPrompt` | `TextToSpeechPrompt` |
| `SpeechResponse` | `TextToSpeechResponse` |
| `SpeechMessage` | `TextToSpeechMessage` |
| `Speech` (`org.springframework.ai.openai.audio.speech` 내부) | `Speech` (`org.springframework.ai.audio.tts` 내부) |

## 단계별 마이그레이션 지침 {#_step_by_step_migration_instructions}

### 1단계: 임포트(Import) 업데이트 {#_step_1_update_imports}

이전 `org.springframework.ai.openai.audio.speech` 패키지의 모든 임포트를 새로운 공통 인터페이스로 교체합니다.

```text
Find:    import org.springframework.ai.openai.audio.speech.SpeechModel;
Replace: import org.springframework.ai.audio.tts.TextToSpeechModel;

Find:    import org.springframework.ai.openai.audio.speech.StreamingSpeechModel;
Replace: import org.springframework.ai.audio.tts.StreamingTextToSpeechModel;

Find:    import org.springframework.ai.openai.audio.speech.SpeechPrompt;
Replace: import org.springframework.ai.audio.tts.TextToSpeechPrompt;

Find:    import org.springframework.ai.openai.audio.speech.SpeechResponse;
Replace: import org.springframework.ai.audio.tts.TextToSpeechResponse;

Find:    import org.springframework.ai.openai.audio.speech.SpeechMessage;
Replace: import org.springframework.ai.audio.tts.TextToSpeechMessage;

Find:    import org.springframework.ai.openai.audio.speech.Speech;
Replace: import org.springframework.ai.audio.tts.Speech;
```

### 2단계: 타입 참조 업데이트 {#_step_2_update_type_references}

코드 내의 모든 타입 참조를 교체합니다.

```text
Find:    SpeechModel
Replace: TextToSpeechModel

Find:    StreamingSpeechModel
Replace: StreamingTextToSpeechModel

Find:    SpeechPrompt
Replace: TextToSpeechPrompt

Find:    SpeechResponse
Replace: TextToSpeechResponse

Find:    SpeechMessage
Replace: TextToSpeechMessage
```

### 3단계: 속도(Speed) 파라미터 업데이트 (Float → Double) {#_step_3_update_speed_parameter_float_double}

`speed` 파라미터가 `Float`에서 `Double`로 변경되었습니다.
해당하는 모든 항목을 업데이트합니다.

```text
Find:    .speed(1.0f)
Replace: .speed(1.0)

Find:    .speed(0.5f)
Replace: .speed(0.5)

Find:    Float speed
Replace: Double speed
```

Float 값을 사용하는 직렬화된 데이터나 구성 파일이 있는 경우 해당 항목도 업데이트해야 합니다.

```json
// Before
{
  "speed": 1.0
}

// After (JSON의 경우 코드 변경이 필요하지 않지만, Java에서의 타입 변경에 유의하세요)
{
  "speed": 1.0
}
```

### 4단계: Bean 선언 업데이트 {#_step_4_update_bean_declarations}

Spring Boot 자동 구성(auto-configuration) 또는 수동 빈(bean) 정의를 사용하는 경우:

```java
// Before
@Bean
public SpeechModel speechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}

// After
@Bean
public TextToSpeechModel textToSpeechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}
```

## 코드 마이그레이션 예제 {#_code_migration_examples}

### 예제 1: 기본 Text-to-Speech 변환 {#_example_1_basic_text_to_speech_conversion}

***변경 전 (지원 중단):***

```java
import org.springframework.ai.openai.audio.speech.*;

@Service
public class OldNarrationService {

    private final SpeechModel speechModel;

    public OldNarrationService(SpeechModel speechModel) {
        this.speechModel = speechModel;
    }

    public byte[] createNarration(String text) {
        SpeechPrompt prompt = new SpeechPrompt(text);
        SpeechResponse response = speechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

***변경 후 (공통 인터페이스 사용):***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;

@Service
public class NarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public NarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createNarration(String text) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 예제 2: 사용자 지정 옵션을 사용한 Text-to-Speech {#_example_2_text_to_speech_with_custom_options}

***변경 전 (지원 중단):***

```java
import org.springframework.ai.openai.audio.speech.*;
import org.springframework.ai.openai.api.OpenAiAudioApi;

SpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0f)  // Float value
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

SpeechPrompt prompt = new SpeechPrompt("Hello, world!", options);
SpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

***변경 후 (공통 인터페이스 사용):***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import org.springframework.ai.openai.OpenAiAudioSpeechOptions;
import org.springframework.ai.openai.api.OpenAiAudioApi;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0)  // Double value
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

TextToSpeechPrompt prompt = new TextToSpeechPrompt("Hello, world!", options);
TextToSpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

### 예제 3: 스트리밍 Text-to-Speech {#_example_3_streaming_text_to_speech}

***변경 전 (지원 중단):***

```java
import org.springframework.ai.openai.audio.speech.*;
import reactor.core.publisher.Flux;

StreamingSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
SpeechPrompt prompt = new SpeechPrompt("Stream this text");

Flux<SpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // Process audio chunk
});
```

***변경 후 (공통 인터페이스 사용):***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import reactor.core.publisher.Flux;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
TextToSpeechPrompt prompt = new TextToSpeechPrompt("Stream this text");

Flux<TextToSpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // Process audio chunk
});
```

### 예제 4: Spring Boot를 통한 의존성 주입(Dependency Injection) {#_example_4_dependency_injection_with_spring_boot}

***변경 전 (지원 중단):***

```java
@RestController
public class OldSpeechController {

    private final SpeechModel speechModel;

    @Autowired
    public OldSpeechController(SpeechModel speechModel) {
        this.speechModel = speechModel;
    }

    @PostMapping("/narrate")
    public ResponseEntity<byte[]> narrate(@RequestBody String text) {
        SpeechPrompt prompt = new SpeechPrompt(text);
        SpeechResponse response = speechModel.call(prompt);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .body(response.getResult().getOutput());
    }
}
```

***변경 후 (공통 인터페이스 사용):***

```java
@RestController
public class SpeechController {

    private final TextToSpeechModel textToSpeechModel;

    @Autowired
    public SpeechController(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    @PostMapping("/narrate")
    public ResponseEntity<byte[]> narrate(@RequestBody String text) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .body(response.getResult().getOutput());
    }
}
```

## Spring Boot 구성 변경 사항 {#_spring_boot_configuration_changes}

Spring Boot 자동 구성 속성(properties)은 동일하게 유지됩니다.
`application.properties` 또는 `application.yml` 파일은 변경할 필요가 없습니다.

단, 명시적인 빈 참조나 한정자(qualifier)를 사용하는 경우 이를 업데이트해야 합니다.

```java
// Before
@Qualifier("speechModel")

// After
@Qualifier("textToSpeechModel")
```

## 마이그레이션의 이점 {#_benefits_of_the_migration}

- ***이식성(Portability)***: 한 번 코드를 작성하면 OpenAI, ElevenLabs 또는 기타 TTS 제공업체 간에 쉽게 전환할 수 있습니다.
- ***일관성(Consistency)***: ChatModel 및 기타 Spring AI 추상화와 동일한 패턴을 따릅니다.
- ***타입 안정성(Type Safety)***: 적절한 인터페이스 구현을 통해 타입 계층 구조가 개선되었습니다.
- ***미래 보장(Future-Proof)***: 새로운 TTS 제공업체가 추가되어도 기존 코드와 자동으로 호환됩니다.
- ***표준화(Standardization)***: 모든 TTS 제공업체 전반에서 속도(speed) 파라미터에 일관된 `Double` 타입을 사용합니다.

## 흔히 발생하는 마이그레이션 문제 및 해결 방법 {#_common_migration_issues_and_solutions}

### 문제 1: 컴파일 에러 - SpeechModel 기호를 찾을 수 없음 {#_issue_1_compilation_error_cannot_find_symbol_speechmodel}

***에러:***

```
error: cannot find symbol SpeechModel
```

***해결 방법:*** 1단계에 설명된 대로 임포트를 업데이트하여 `SpeechModel`을 `TextToSpeechModel`로 변경합니다.

### 문제 2: 타입 불일치 - Float을 Double로 변환할 수 없음 {#_issue_2_type_mismatch_float_cannot_be_converted_to_double}

***에러:***

```
error: incompatible types: float cannot be converted to Double
```

***해결 방법:*** 부동소수점 리터럴에서 `f` 접미사를 제거합니다(예: `1.0f`를 `1.0`으로 변경).

### 문제 3: 런타임 빈 생성 오류 {#_issue_3_bean_creation_error_at_runtime}

***에러:***

```
NoSuchBeanDefinitionException: No qualifying bean of type 'SpeechModel'
```

***해결 방법:*** `SpeechModel` 대신 `TextToSpeechModel`을 사용하도록 의존성 주입을 업데이트합니다.