# Google GenAI Transcriptions

Spring AI는 이식 가능한 `TranscriptionModel` 인터페이스의 구현체인 `GoogleGenAiTranscriptionModel`을 통해 Google의 [Gemini Transcribe](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-transcribe) 모델을 활용한 오디오 전사(transcription)를 지원합니다.
오디오는 Google Gen AI SDK(`com.google.genai`)를 통해 Gemini 전사 모델로 인라인 전송되며, 모델은 전사된 텍스트로 응답합니다.
Gemini Developer API와 Vertex AI를 모두 지원합니다.

이 구현체는 두 가지 인증 모드를 제공합니다:

- ***Gemini Developer API***: 빠른 프로토타이핑 및 개발을 위해 API 키를 사용합니다.
- ***Vertex AI***: 엔터프라이즈 기능을 갖춘 프로덕션 배포를 위해 Google Cloud 자격 증명을 사용합니다.

## 필수 구성 요소 {#_prerequisites}

다음 인증 방법 중 하나를 선택하세요:

### 옵션 1: Gemini Developer API (API 키) {#_option_1_gemini_developer_api_api_key}

- [Google AI Studio](https://aistudio.google.com/app/apikey)에서 API 키를 발급받습니다.
- API 키를 환경 변수 또는 애플리케이션 프로퍼티로 설정합니다.

### 옵션 2: Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 사용 중인 운영체제에 맞는 [gcloud](https://cloud.google.com/sdk/docs/install) CLI를 설치합니다.
- 다음 명령어를 실행하여 인증합니다.
  `PROJECT_ID`는 Google Cloud 프로젝트 ID로, `ACCOUNT`는 Google Cloud 사용자 이름으로 바꿉니다.

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

또는 `spring.ai.google.genai.transcription.project-id`와 함께 `spring.ai.google.genai.transcription.credentials-uri`가 서비스 계정 JSON을 가리키도록 설정합니다.
기본 Vertex AI 리전(location)은 `global`입니다.

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소](../../../getting-started.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 버전의 Spring AI가 사용되도록 BOM(Bill of Materials)을 제공합니다. 빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중대한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 Google GenAI Transcription Model을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-transcription</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가하세요:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-transcription'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

## 전사 프로퍼티 {#_transcription_properties}

### 연결 프로퍼티 {#_connection_properties}

접두사 `spring.ai.google.genai.transcription`은 Gemini API에 연결할 때 사용하는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.google.genai.transcription.api-key | Gemini Developer API용 API 키입니다. 제공되면 클라이언트는 Vertex AI 대신 Gemini Developer API를 사용합니다. | - |
| spring.ai.google.genai.transcription.project-id | Google Cloud Platform 프로젝트 ID입니다(Vertex AI 모드에서 필수). | - |
| spring.ai.google.genai.transcription.location | Google Cloud 리전입니다(Vertex AI 모드에서 필수). 예: `global`, `us`, `eu`. | global |
| spring.ai.google.genai.transcription.credentials-uri | Google Cloud 자격 증명 JSON의 URI입니다. 제공되면 인증을 위해 `GoogleCredentials` 인스턴스를 생성하는 데 사용되며, 설정되지 않은 경우 애플리케이션 기본 자격 증명(Application Default Credentials, ADC)이 사용됩니다. | - |
| spring.ai.google.genai.transcription.vertex-ai | Vertex AI 모드를 명시적으로 활성화합니다. API 키와 Vertex AI 설정이 모두 존재할 때 유용하며, 그렇지 않으면 모드가 자동으로 결정됩니다(API 키가 우선 적용됨). | false |

### 전사 자동 구성 활성화 및 비활성화 {#_enabling_and_disabling_transcription_auto_configuration}

Spring AI는 구성 프로퍼티 `spring.ai.model.audio.transcription`을 사용하여 전사 모델을 활성화하거나 비활성화할 수 있도록 합니다.

활성화하려면 `spring.ai.model.audio.transcription`을 `google-genai`로 설정합니다(기본적으로 활성화되어 있습니다).

비활성화하려면 `spring.ai.model.audio.transcription`을 `none`(또는 `google-genai`와 일치하지 않는 임의의 값)으로 설정합니다.

이 설정은 여러 전사 프로바이더를 함께 허용해야 할 때 유용합니다.

```application.properties
spring.ai.model.audio.transcription=google-genai
```

### 전사 생성 프로퍼티 {#_transcription_generation_properties}

접두사 `spring.ai.google.genai.transcription`은 전사 모델을 구성하는 데 사용하는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.google.genai.transcription.model | 사용할 Gemini 전사 모델입니다(`gemini-3.5-transcribe` 또는 `gemini-3.5-transcribe-live`). | gemini-3.5-transcribe |
| spring.ai.google.genai.transcription.prompt | 전사를 가이드하는 자연어 지침입니다(예: 서식 지정, 어휘 힌트). | Transcribe the audio. |
| spring.ai.google.genai.transcription.language | 전사 지침의 힌트로 사용되는 오디오의 BCP-47 언어 코드입니다(예: `en-US`). | - |
| spring.ai.google.genai.transcription.temperature | 전사 요청에 사용할 샘플링 온도(temperature)입니다. | - |
| spring.ai.google.genai.transcription.top-p | 샘플링 시 고려할 토큰의 최대 누적 확률입니다(nucleus sampling). | - |
| spring.ai.google.genai.transcription.top-k | 샘플링 시 고려할 최대 토큰 수입니다(top-k sampling). | - |
| spring.ai.google.genai.transcription.candidate-count | 생성할 전사 후보(candidates)의 수입니다. | - |
| spring.ai.google.genai.transcription.max-output-tokens | 전사에서 생성할 최대 토큰 수입니다. | - |
| spring.ai.google.genai.transcription.stop-sequences | 모델이 전사 생성을 중단하는 시퀀스입니다. | - |
| spring.ai.google.genai.transcription.response-mime-type | 전사 응답의 MIME 타입입니다(예: `text/plain`). | - |
| spring.ai.google.genai.transcription.presence-penalty | 생성된 전사에 토큰이 존재하는지 여부에 따라 적용되는 페널티입니다. | - |
| spring.ai.google.genai.transcription.frequency-penalty | 생성된 전사에서 토큰이 등장하는 빈도에 따라 적용되는 페널티입니다. | - |
| spring.ai.google.genai.transcription.seed | 결정론적 샘플링에 사용되는 시드(seed) 값입니다. | - |

## 모델 선택 {#_model_selection}

두 가지 Gemini 전사 모델을 사용할 수 있습니다:

- `gemini-3.5-transcribe`(기본값): 표준 `generateContent` 요청을 통해 오디오 파일을 전사합니다.
- `gemini-3.5-transcribe-live`: Gemini Live API를 통한 실시간(스트리밍) 음성-텍스트 변환(speech-to-text)을 위해 설계되었습니다.

## 런타임 옵션 {#_runtime_options}

`GoogleGenAiAudioTranscriptionOptions` 클래스는 전사를 수행할 때 사용할 옵션을 제공합니다.
애플리케이션 시작 시에는 `spring.ai.google.genai.transcription` 프로퍼티로 지정된 옵션이 사용되지만, 런타임에 이를 재정의(override)할 수 있습니다.

예시:

```java
GoogleGenAiAudioTranscriptionOptions transcriptionOptions = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .prompt("Transcribe this interview verbatim, including speaker labels.")
    .language("en-US")
    .temperature(0.1f)
    .build();

AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = transcriptionModel.call(transcriptionRequest);
```

## 샘플 컨트롤러 {#_sample_controller}

새 Spring Boot 프로젝트를 생성하고 의존성에 `spring-ai-starter-model-google-genai-transcription`을 추가합니다.

`src/main/resources` 아래에 `application.properties` 파일을 추가하여 Google GenAI 전사 모델을 활성화하고 구성합니다:

### Gemini Developer API (API 키) 사용 시 {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.transcription.api-key=YOUR_API_KEY
spring.ai.google.genai.transcription.model=gemini-3.5-transcribe
spring.ai.google.genai.transcription.language=en-US
```

### Vertex AI 사용 시 {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.transcription.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.transcription.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.transcription.model=gemini-3.5-transcribe
```

```java
@RestController
public class TranscriptionController {

    private final GoogleGenAiTranscriptionModel transcriptionModel;

    @Value("classpath:/speech/jfk.flac")
    private Resource audioFile;

    TranscriptionController(GoogleGenAiTranscriptionModel transcriptionModel) {
        this.transcriptionModel = transcriptionModel;
    }

    @GetMapping("/ai/transcription")
    public String transcribe() {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(this.audioFile);
        AudioTranscriptionResponse response = this.transcriptionModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

## 수동 구성 {#_manual_configuration}

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-google-genai-transcription` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-transcription</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-transcription'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

다음으로, `GoogleGenAiTranscriptionModel`을 생성합니다:

### API 키 사용 시 {#_using_api_key}

```java
var connectionDetails = GoogleGenAiTranscriptionConnectionDetails.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var options = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .language("en-US")
    .build();

var transcriptionModel = new GoogleGenAiTranscriptionModel(connectionDetails, options);

var audioFile = new FileSystemResource("/path/to/audio.wav");
AudioTranscriptionResponse response = transcriptionModel
    .call(new AudioTranscriptionPrompt(audioFile));
System.out.println(response.getResult().getOutput());
```

### Vertex AI 사용 시 {#_using_vertex_ai_2}

```java
var connectionDetails = GoogleGenAiTranscriptionConnectionDetails.builder()
    .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
    .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
    .build();

var options = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .language("en-US")
    .build();

var transcriptionModel = new GoogleGenAiTranscriptionModel(connectionDetails, options);

var audioFile = new FileSystemResource("/path/to/audio.wav");
AudioTranscriptionResponse response = transcriptionModel
    .call(new AudioTranscriptionPrompt(audioFile));
System.out.println(response.getResult().getOutput());
```