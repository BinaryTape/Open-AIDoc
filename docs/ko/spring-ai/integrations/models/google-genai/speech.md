# Google GenAI 텍스트 음성 변환 (TTS)

Spring AI는 이식 가능한 `TextToSpeechModel` 인터페이스의 구현체인 `GoogleGenAiTextToSpeechModel`을 통해 Google [Gemini-TTS](https://ai.google.dev/gemini-api/docs/speech-generation) 모델을 사용한 텍스트 음성 변환(TTS)을 지원합니다.

::: info
Gemini-TTS는 Google GenAI 채팅, 임베딩, 이미지 모델에서 사용하는 것과 동일한 클라이언트인 Google GenAI SDK(`com.google.genai`)를 기반으로 동작합니다.
음성은 기존의 레거시 `google-cloud-texttospeech` 라이브러리가 아닌, `AUDIO` 응답 모달리티(response modality)와 `speechConfig`를 사용하는 `generateContent`를 통해 생성됩니다.
:::

## 사전 준비 사항 {#_prerequisites}

다음 인증 방법 중 하나를 선택하세요:

### 옵션 1: Gemini Developer API (API 키) {#_option_1_gemini_developer_api_api_key}

- [Google AI Studio](https://aistudio.google.com/app/apikey)에서 API 키를 발급받습니다.
- API 키를 환경 변수로 설정하거나 애플리케이션 프로퍼티(application properties)에 설정합니다.
  Google Cloud 프로젝트는 필요하지 않습니다.

### 옵션 2: Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 사용 중인 운영체제에 맞는 [gcloud](https://cloud.google.com/sdk/docs/install) CLI를 설치합니다.
- 다음 명령어를 실행하여 인증합니다.
  `PROJECT_ID`는 사용자의 Google Cloud 프로젝트 ID로, `ACCOUNT`는 Google Cloud 사용자 이름으로 바꿉니다.

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

- 또는 `spring.ai.google.genai.credentials-uri`가 서비스 계정 JSON 파일을 가리키도록 설정합니다.

## 자동 설정 {#_auto_configuration}

Spring AI는 Google GenAI Text To Speech Model에 대한 Spring Boot 자동 설정을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-tts</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-tts'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참고하세요.
:::

## Text To Speech 프로퍼티 {#_text_to_speech_properties}

### 연결 프로퍼티 {#_connection_properties}

`spring.ai.google.genai` 접두사는 Gemini API에 연결하는 데 사용되는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.google.genai.api-key | Gemini Developer API용 API 키입니다. 이 값이 제공되면 클라이언트는 Vertex AI 대신 Gemini Developer API를 사용합니다. | - |
| spring.ai.google.genai.project-id | Google Cloud 프로젝트 ID입니다(Vertex AI 모드에서 필수). | - |
| spring.ai.google.genai.location | Vertex AI 위치(location)입니다. | global |
| spring.ai.google.genai.credentials-uri | Google Cloud 자격 증명 JSON에 대한 리소스 URI입니다. 설정되지 않은 경우 애플리케이션 기본 자격 증명(ADC)이 사용됩니다. Vertex AI에만 적용됩니다. | - |

### Text To Speech 자동 설정 활성화 및 비활성화 {#_enabling_and_disabling_text_to_speech_auto_configuration}

Spring AI는 구성 프로퍼티 `spring.ai.model.audio.speech`를 사용하여 tts 모델을 활성화하거나 비활성화할 수 있도록 지원합니다.

활성화하려면 `spring.ai.model.audio.speech`를 `google-genai`로 설정합니다(기본적으로 활성화되어 있습니다).

비활성화하려면 `spring.ai.model.audio.speech`를 `none`(또는 `google-genai`와 일치하지 않는 임의의 값)으로 설정합니다.

이 설정은 여러 다른 tts 프로바이더를 함께 사용할 수 있도록 허용하는 데 유용합니다.

```application.properties
spring.ai.model.audio.speech=google-genai
```

### Text To Speech 생성 프로퍼티 {#_text_to_speech_generation_properties}

`spring.ai.google.genai.tts` 접두사는 tts 모델을 구성하는 데 사용되는 프로퍼티 접두사입니다.
이 프로퍼티들은 `AUDIO` 응답 모달리티로 요청된 `GenerateContentConfig`의 `speechConfig` 필드에 매핑됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.google.genai.tts.model | 사용할 Gemini-TTS 모델입니다. `gemini-2.5-flash-tts`, `gemini-2.5-pro-tts`, `gemini-2.5-flash-lite-tts` 중 하나입니다. | gemini-2.5-flash-tts |
| spring.ai.google.genai.tts.voice-name | 단일 화자 합성에 사용할 사전 구축된(prebuilt) 음성의 이름입니다(`speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName`에 매핑됨). 예: `Kore`, `Leda`, `Callirrhoe`. `speaker-voice-configs`와 상호 배타적입니다. | Kore |
| spring.ai.google.genai.tts.language-code | 음성 합성을 위한 언어 코드(ISO 639-1)입니다(`speechConfig.languageCode`에 매핑됨). 예: `en`. | - |
| spring.ai.google.genai.tts.style-prompt | 텍스트를 어떻게 발음해야 하는지 설명하는 선택적 자연어 스타일링 지침입니다. 예: "Say the following in a curious way". `TextToSpeechPrompt`가 전달하는 텍스트의 앞부분에 추가됩니다. | - |
| spring.ai.google.genai.tts.speaker-voice-configs | 다중 화자 합성을 위한 화자-음성 매핑 목록입니다(`speechConfig.multiSpeakerVoiceConfig.speakerVoiceConfigs`에 매핑됨). 정확히 두 개의 항목이 제공되어야 하며, 각 항목은 `speaker`(텍스트에서 사용된 화자 라벨과 일치)와 `voice-name`(사전 구축된 음성)을 쌍으로 묶습니다. `voice-name`과 상호 배타적입니다. | - |
| spring.ai.google.genai.tts.multi-speaker-turns | 합성할 다중 화자 턴(turn) 목록입니다. `Speaker: text` 줄로 렌더링되며 `TextToSpeechPrompt`에 전달된 일반 텍스트 대신 사용됩니다. 각 항목은 `speaker`(`speaker-voice-configs`의 화자와 일치)와 해당 턴에서 발화할 `text`를 쌍으로 묶습니다. | - |
| spring.ai.google.genai.tts.audio-encoding | 오디오 바이트 스트림의 포맷입니다. Gemini-TTS 모델은 항상 24 kHz, 16비트 모노 PCM 오디오를 생성합니다. `PCM`은 원시 바이트를 반환하고, `LINEAR16`은 WAV 헤더로 감쌉니다. `LINEAR16`, `PCM` 중 하나입니다. | LINEAR16 |

::: info
Google GenAI SDK는 `speechConfig.voiceConfig.replicatedVoiceConfig`(음성 샘플 및 녹음된 동의서)를 통한 음성 복제(voice cloning)도 지원합니다.
이는 `GoogleGenAiAudioSpeechOptions.ReplicatedVoice`를 통해 프로그래밍 방식으로 제공되며([런타임 옵션](#_runtime_options) 참조), 구성 프로퍼티를 통해서는 바인딩할 수 없습니다.
:::

::: tip
Gemini-TTS 모델은 오직 자연어로만 제어됩니다. 즉, `speed`, `pitch` 또는 볼륨 파라미터가 없습니다.
텍스트 자체나 `style-prompt` 옵션을 통해 톤, 속도, 억양, 감정을 제어하세요.
:::

## 모델 선택 {#_model_selection}

Google은 서로 다른 기능을 갖춘 다양한 Gemini-TTS 모델 세대를 제공합니다:

- `gemini-2.5-flash-tts`는 지연 시간이 짧고 비용 효율적이며, 단일 화자 및 다중 화자 합성을 모두 지원합니다.
  실시간 음성 어시스턴트 및 대규모 일상 애플리케이션에 이상적입니다.
- `gemini-2.5-pro-tts`는 팟캐스트 생성, 오디오북, 고객 지원과 같은 구조화된 워크플로에 대해 높은 제어력을 제공합니다.
- `gemini-2.5-flash-lite-tts`는 지연 시간이 짧고 비용 효율적인 프리뷰(Preview) 모델로, 단일 화자 합성만 지원합니다.

모든 Gemini-TTS 모델은 제어가 가능합니다. 자연어 스타일링 지침(텍스트에 임베드되거나 `style-prompt`를 통해 설정됨)을 사용하여 톤, 속도, 억양 및 감정 표현을 유도할 수 있습니다.

## 런타임 옵션 {#_runtime_options}

`GoogleGenAiAudioSpeechOptions` 클래스는 tts를 실행할 때 사용할 옵션을 제공합니다.
시작할 때는 `spring.ai.google.genai.tts` 프로퍼티로 지정된 옵션이 사용되지만, 런타임에 이를 오버라이드할 수 있습니다.

예를 들어, 선택한 음성과 스타일 프롬프트를 사용한 단일 화자 합성은 다음과 같습니다:

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .languageCode("en")
    .stylePrompt("Say the following in a curious way")
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

또는 텍스트에 각 화자의 이름을 명시하고 `speakerVoiceConfigs`가 각 화자를 음성에 매핑하는 다중 화자 합성은 다음과 같습니다:

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .speakerVoiceConfigs(List.of(
        new SpeakerVoiceConfig("Sam", "Kore"),
        new SpeakerVoiceConfig("Bob", "Charon")))
    .build();

String text = """
        Sam: How's it going today?
        Bob: Not too bad, how about you?
        """;

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

다중 화자 입력은 모델이 일반 텍스트에서 화자 라벨을 파싱하도록 의존하는 대신 `multiSpeakerTurns`를 통해 직접 제공할 수도 있습니다:

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .speakerVoiceConfigs(List.of(
        new SpeakerVoiceConfig("Sam", "Kore"),
        new SpeakerVoiceConfig("Bob", "Charon")))
    .multiSpeakerTurns(List.of(
        new MultiSpeakerTurn("Sam", "How's it going today?"),
        new MultiSpeakerTurn("Bob", "Not too bad, how about you?")))
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt("ignored, turns take precedence", ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

음성 복제는 복제된 음성(24 kHz, 16비트 모노 WAV 음성 샘플과 함께 녹음된 동의서 또는 이전에 검증된 동의서의 서명)을 통해 지원됩니다:

```java
byte[] voiceSample = Files.readAllBytes(Path.of("voice-sample.wav"));
byte[] consent = Files.readAllBytes(Path.of("consent.wav"));

GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .replicatedVoice(new GoogleGenAiAudioSpeechOptions.ReplicatedVoice(
        voiceSample, consent, "audio/wav", null))
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

## 샘플 컨트롤러 {#_sample_controller}

새 Spring Boot 프로젝트를 생성하고 의존성에 `spring-ai-starter-model-google-genai-tts`를 추가합니다.

`src/main/resources` 아래에 `application.properties` 파일을 추가합니다:

### Gemini Developer API (API 키) 사용 {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.api-key=YOUR_API_KEY
spring.ai.google.genai.tts.model=gemini-2.5-flash-tts
spring.ai.google.genai.tts.voice-name=Kore
```

### Vertex AI 사용 {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.location=global
spring.ai.google.genai.tts.model=gemini-2.5-flash-tts
spring.ai.google.genai.tts.voice-name=Kore
```

```java
@RestController
public class TextToSpeechController {

    private final GoogleGenAiTextToSpeechModel ttsModel;

    TextToSpeechController(GoogleGenAiTextToSpeechModel ttsModel) {
        this.ttsModel = ttsModel;
    }

    @GetMapping("/ai/tts")
    public List<Speech> synthetize(String text) {
        TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = ttsModel.call(ttsRequest);
        return response.getResults();
    }
}
```

## 수동 설정 {#_manual_configuration}

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-google-genai-tts` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-tts</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-tts'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참고하세요.
:::

다음으로, `GoogleGenAiTextToSpeechModel`을 생성합니다:

### API 키 사용 {#_using_api_key}

```java
var connectionDetails = GoogleGenAiTextToSpeechConnectionDetails.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var options = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .build();

var ttsModel = new GoogleGenAiTextToSpeechModel(connectionDetails, options);

TextToSpeechResponse response = ttsModel
    .call(new TextToSpeechPrompt("Hello from Spring AI and Gemini text to speech."));
System.out.println(response.getResults());
```

### Vertex AI 사용 {#_using_vertex_ai_2}

```java
var connectionDetails = GoogleGenAiTextToSpeechConnectionDetails.builder()
    .projectId("YOUR_PROJECT_ID")
    .location("global")
    .build();

var options = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .build();

var ttsModel = new GoogleGenAiTextToSpeechModel(connectionDetails, options);

TextToSpeechResponse response = ttsModel
    .call(new TextToSpeechPrompt("Hello from Spring AI and Gemini text to speech."));
System.out.println(response.getResults());
```