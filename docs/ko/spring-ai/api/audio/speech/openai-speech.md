# OpenAI Text-to-Speech (TTS)

## 소개 {#_introduction}

Audio API는 OpenAI의 TTS(Text-to-Speech) 모델을 기반으로 한 음성 엔드포인트를 제공하여 사용자가 다음 작업을 수행할 수 있도록 합니다.

- 작성된 블로그 게시물 낭독
- 다양한 언어로 음성 오디오 생성
- 스트리밍을 통한 실시간 오디오 출력 제공

::: info
`2.0.0-M5` 버전부터 Spring AI는 모든 OpenAI 모델의 내부 구현에 공식 `openai-java` SDK를 사용합니다. 이 전환은 매끄럽게 이루어질 예정이며, 기존 OpenAI API 프로퍼티 및 빌더 사용자에게 하위 호환성을 깨뜨리는 변경 사항(breaking changes)은 없습니다. 문제가 발생하면 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)로 제보해 주세요.
:::

## 사전 요구 사항 {#_prerequisites}

1. OpenAI 계정을 생성하고 API 키를 발급받습니다. [OpenAI 가입 페이지](https://platform.openai.com/signup)에서 가입할 수 있으며, [API 키 페이지](https://platform.openai.com/account/api-keys)에서 API 키를 생성할 수 있습니다.
2. 프로젝트 빌드 파일에 `spring-ai-openai` 의존성을 추가합니다. 자세한 내용은 [의존성 관리](../../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성(Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 큰 변화가 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 OpenAI Text-to-Speech 클라이언트를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

## 음성 프로퍼티 {#_speech_properties}

### 연결 프로퍼티 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI에 연결하는 데 사용되는 프로퍼티 접두사입니다.

<table>
<tbody>
<tr>
<td>

프로퍼티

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

spring.ai.openai.base-url

</td>
<td>

연결할 URL

</td>
<td>

[api.openai.com](https://api.openai.com)

</td>
</tr>
<tr>
<td>

spring.ai.openai.api-key

</td>
<td>

API 키

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.organization-id

</td>
<td>

API 요청에 사용할 조직을 선택적으로 지정할 수 있습니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.project-id

</td>
<td>

API 요청에 사용할 프로젝트를 선택적으로 지정할 수 있습니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.timeout

</td>
<td>

OpenAI 클라이언트의 요청 타임아웃입니다.

</td>
<td>

60초

</td>
</tr>
<tr>
<td>

spring.ai.openai.max-retries

</td>
<td>

OpenAI 클라이언트의 최대 재시도 횟수입니다.

</td>
<td>

3

</td>
</tr>
<tr>
<td>

spring.ai.openai.proxy

</td>
<td>

OpenAI 클라이언트의 프록시 설정입니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.custom-headers

</td>
<td>

OpenAI 클라이언트 요청에 추가할 커스텀 HTTP 헤더입니다.

</td>
<td>

empty

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

내부 OkHttp 클라이언트의 커넥션 풀 메트릭 활성화 여부입니다.

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
여러 조직에 속해 있거나 레거시 사용자 API 키를 통해 프로젝트에 접근하는 사용자는 API 요청에 사용할 조직 및 프로젝트를 선택적으로 지정할 수 있습니다.
이러한 API 요청 사용량은 지정된 조직 및 프로젝트의 사용량으로 집계됩니다.
:::

### 구성 프로퍼티 {#_configuration_properties}

::: info
오디오 음성 자동 구성의 활성화 및 비활성화는 이제 최상위 프로퍼티인 `spring.ai.model.audio.speech` 접두사를 통해 구성됩니다.

활성화하려면: `spring.ai.model.audio.speech=openai` (기본값으로 활성화되어 있음)

비활성화하려면: `spring.ai.model.audio.speech=none` (또는 `openai`와 일치하지 않는 임의의 값)

이 변경 사항은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

`spring.ai.openai.audio.speech` 접두사는 OpenAI Text-to-Speech 클라이언트를 구성하는 데 사용되는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 오디오 음성 모델 활성화 | openai |
| spring.ai.openai.audio.speech.base-url | 연결할 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.speech.api-key | API 키 | - |
| spring.ai.openai.audio.speech.organization-id | API 요청에 사용할 조직을 선택적으로 지정할 수 있습니다. | - |
| spring.ai.openai.audio.speech.project-id | API 요청에 사용할 프로젝트를 선택적으로 지정할 수 있습니다. | - |
| spring.ai.openai.audio.speech.model | 오디오 생성에 사용할 모델의 ID입니다. 사용 가능한 모델: `gpt-4o-mini-tts` (기본값, 속도 및 비용 최적화), `gpt-4o-tts` (고품질), `tts-1` (레거시, 속도 최적화), `tts-1-hd` (레거시, 품질 최적화). | gpt-4o-mini-tts |
| spring.ai.openai.audio.speech.voice | 음성 합성에 사용할 음성입니다. OpenAI의 TTS API에서 선택한 모델에 사용할 수 있는 음성 중 하나: alloy, echo, fable, onyx, nova, shimmer. | alloy |
| spring.ai.openai.audio.speech.response-format | 오디오 출력 형식입니다. 지원되는 형식은 mp3, opus, aac, flac, wav, pcm입니다. | mp3 |
| spring.ai.openai.audio.speech.speed | 음성 합성 속도입니다. 허용되는 범위는 0.25(가장 느림)부터 4.0(가장 빠름)까지입니다. | 1.0 |
| spring.ai.openai.audio.speech.instructions | 음성 전달에 대한 제어 지침(예: 어조, 말의 빠르기)입니다. `gpt-4o-mini-tts`와 같은 모델에서만 지원되며, `tts-1` 및 `tts-1-hd`에서는 무시됩니다. | - |

::: info
공통 프로퍼티인 `spring.ai.openai.base-url`, `spring.ai.openai.api-key`, `spring.ai.openai.organization-id`, `spring.ai.openai.project-id`를 재정의할 수 있습니다.
`spring.ai.openai.audio.speech.base-url`, `spring.ai.openai.audio.speech.api-key`, `spring.ai.openai.audio.speech.organization-id`, `spring.ai.openai.audio.speech.project-id` 프로퍼티가 설정된 경우 공통 프로퍼티보다 우선 적용됩니다.
이는 모델 및 모델 엔드포인트마다 서로 다른 OpenAI 계정을 사용하려는 경우에 유용합니다.
:::

::: tip
`spring.ai.openai.audio.speech`로 시작하는 모든 프로퍼티는 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#speech-options}

`OpenAiAudioSpeechOptions` 클래스는 텍스트 음성 변환(TTS) 요청을 생성할 때 사용할 옵션을 제공합니다.
시작 시에는 `spring.ai.openai.audio.speech`로 지정된 옵션이 사용되지만, 런타임에 이를 재정의할 수 있습니다.

`OpenAiAudioSpeechOptions` 클래스는 `TextToSpeechOptions` 인터페이스를 구현하여 이식 가능한 공통 설정 옵션과 OpenAI 전용 설정 옵션을 모두 제공합니다.

예시:

```java
OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .model("gpt-4o-mini-tts")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.ALLOY)
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .speed(1.0)
    .instructions("Friendly; warm tone; natural pauses")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);
```

## 수동 구성 {#_manual_configuration}

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-openai` 의존성을 추가합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

다음으로, `OpenAiAudioSpeechModel`을 생성합니다.

```java
var openAiAudioApi = new OpenAiAudioApi()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .build();

var openAiAudioSpeechModel = new OpenAiAudioSpeechModel(openAiAudioApi);

var speechOptions = OpenAiAudioSpeechOptions.builder()
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .speed(1.0)
    .model(OpenAiAudioApi.TtsModel.GPT_4_O_MINI_TTS.value)
    .build();

var speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);

// 메타데이터(요청 제한 정보) 접근
OpenAiAudioSpeechResponseMetadata metadata = (OpenAiAudioSpeechResponseMetadata) response.getMetadata();

byte[] responseAsBytes = response.getResult().getOutput();
```

## 실시간 오디오 스트리밍 {#_streaming_real_time_audio}

Speech API는 청크 전송 인코딩(chunk transfer encoding)을 사용한 실시간 오디오 스트리밍을 지원합니다. 즉, 전체 파일이 모두 생성되어 접근 가능해지기 전에도 오디오를 재생할 수 있습니다.

`OpenAiAudioSpeechModel`은 `StreamingTextToSpeechModel` 인터페이스를 구현하여 표준 방식과 스트리밍 방식을 모두 지원합니다.

```java
var openAiAudioApi = new OpenAiAudioApi()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .build();

var openAiAudioSpeechModel = new OpenAiAudioSpeechModel(openAiAudioApi);

OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .voice(OpenAiAudioApi.SpeechRequest.Voice.ALLOY)
    .speed(1.0)
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .model(OpenAiAudioApi.TtsModel.GPT_4_O_MINI_TTS.value)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", speechOptions);

Flux<TextToSpeechResponse> responseStream = openAiAudioSpeechModel.stream(speechPrompt);

// 원시 오디오 바이트를 직접 스트리밍할 수도 있습니다.
Flux<byte[]> audioByteStream = openAiAudioSpeechModel.stream("Hello, world!");
```

스트림의 각 요소는 최대 8KB의 오디오를 전달합니다. 이는 `OpenAiAudioSpeechModel`이 내부 HTTP 응답에서 바이트를 가져올 때 사용하는 내부 읽기 버퍼 크기입니다. 각 읽기 시점에 OpenAI로부터 도착한 데이터의 양에 따라 청크는 이보다 작을 수 있습니다.

::: tip
블로킹 방식의 `java.io.InputStream`만 허용하는 API에 이 스트림을 전달해야 하는 경우, 주요 고려 사항과 검증된 참조 구현이 담긴 [스트림을 블로킹 InputStream으로 사용하기](./speech.md#streaming-consume-inputstream)를 참조하세요.
:::

열려 있는 각 스트림은 전체 응답 시간 동안 스레드를 점유하므로, `OpenAiAudioSpeechModel`은 Reactor의 공유 `Schedulers.boundedElastic()` 대신 전용 bounded-elastic 스케줄러에서 스트리밍을 실행합니다. 이를 통해 과도한 음성 스트리밍 부하로 인해 애플리케이션의 다른 관련 없는 블로킹 작업이 지연되는 것을 방지합니다.
컴포넌트 간에 스케줄러를 공유하거나 예상되는 동시 스트림 부하에 맞게 풀 크기를 다르게 조정하려면 `OpenAiAudioSpeechModel.builder().streamScheduler(customScheduler)`로 재정의하세요.

## HTTP 클라이언트 커스터마이징 {#_customizing_the_http_client}

Spring AI는 공식 `openai-java` SDK를 내부적으로 사용하며, `SpringAiOpenAiHttpClient.Builder`로 빌드된 커스텀 OkHttp 클라이언트를 통해 HTTP 전송을 구성합니다.
하나 이상의 `OpenAiHttpClientBuilderCustomizer` 빈을 노출하여 기본 `OkHttpClient`가 생성되기 전에 해당 빌더를 가로챌 수 있습니다.
각 커스터마이저는 모든 OpenAI 모델(chat, embedding, image, audio, moderation)에서 사용하는 것과 동일한 빌더를 전달받으므로 일관되게 커스터마이징이 적용됩니다.

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다.

- OkHttp `Interceptor` 인스턴스 등록(인증, 전파 헤더, 커스텀 로깅)
- 디스패처 `ExecutorService` 변경(예: 가상 스레드를 통해 비동기 I/O 라우팅)
- 빌더에서 노출하는 프록시, SSL, 호스트 이름 검증 또는 커넥션 풀 크기 설정

여러 커스터마이저가 존재하는 경우 `@Order` / `Ordered` 순서에 따라 적용되며, Spring AI의 자체 기본값 이후에 실행되므로 사용자 코드가 우선권을 가집니다.

동일한 훅을 `OpenAi*Model.Builder`를 통해 모델을 수동으로 연결할 때도 사용할 수 있습니다.

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 마이그레이션 가이드 {#_migration_guide}

더 이상 사용되지 않는(deprecated) `SpeechModel` 및 `SpeechPrompt` 클래스에서 업그레이드하는 경우, 이 가이드에서 새로운 공통 인터페이스로 마이그레이션하는 자세한 지침을 제공합니다.

### 하위 호환성을 깨뜨리는 변경 사항 요약 {#_breaking_changes_summary}

이번 마이그레이션에는 다음과 같은 주요 변경 사항이 포함되어 있습니다.

1. ***클래스 제거***: `org.springframework.ai.openai.audio.speech` 패키지에서 지원 중단된 6개의 클래스가 제거되었습니다.
2. ***패키지 변경***: 핵심 TTS 클래스가 `org.springframework.ai.audio.tts` 패키지로 이동했습니다.
3. ***타입 변경***: 모든 OpenAI TTS 컴포넌트에서 `speed` 파라미터가 `Float`에서 `Double`로 변경되었습니다.
4. ***인터페이스 계층 구조***: `TextToSpeechModel`이 이제 `StreamingTextToSpeechModel`을 상속합니다.

### 클래스 매핑 참조 {#_class_mapping_reference}

| 지원 중단됨(제거됨) | 새로운 인터페이스 |
| --- | --- |
| `SpeechModel` | `TextToSpeechModel` |
| `StreamingSpeechModel` | `StreamingTextToSpeechModel` |
| `SpeechPrompt` | `TextToSpeechPrompt` |
| `SpeechResponse` | `TextToSpeechResponse` |
| `SpeechMessage` | `TextToSpeechMessage` |
| `Speech` (`org.springframework.ai.openai.audio.speech` 소속) | `Speech` (`org.springframework.ai.audio.tts` 소속) |

### 단계별 마이그레이션 지침 {#_step_by_step_migration_instructions}

#### 1단계: import 구문 업데이트 {#_step_1_update_imports}

기존 `org.springframework.ai.openai.audio.speech` 패키지의 모든 import 구문을 새로운 공통 인터페이스로 교체합니다.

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

#### 2단계: 타입 참조 업데이트 {#_step_2_update_type_references}

코드의 모든 타입 참조를 교체합니다.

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

#### 3단계: Speed 파라미터 업데이트 (Float → Double) {#_step_3_update_speed_parameter_float_double}

`speed` 파라미터가 `Float`에서 `Double`로 변경되었습니다. 해당하는 모든 항목을 업데이트하세요.

```text
Find:    .speed(1.0f)
Replace: .speed(1.0)

Find:    .speed(0.5f)
Replace: .speed(0.5)

Find:    Float speed
Replace: Double speed
```

Float 값을 사용하는 직렬화된 데이터나 구성 파일이 있는 경우 이 역시 업데이트해야 합니다.

```json
// 변경 전
{
  "speed": 1.0
}

// 변경 후 (JSON에 대한 코드 변경은 필요 없으나, Java 내 타입 변경에 유의하세요)
{
  "speed": 1.0
}
```

#### 4단계: 빈 선언 업데이트 {#_step_4_update_bean_declarations}

Spring Boot 자동 구성 또는 수동 빈 정의가 있는 경우:

```java
// 변경 전
@Bean
public SpeechModel speechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}

// 변경 후
@Bean
public TextToSpeechModel textToSpeechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}
```

### 코드 마이그레이션 예시 {#_code_migration_examples}

#### 예시 1: 기본적인 텍스트 음성 변환 {#_example_1_basic_text_to_speech_conversion}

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

#### 예시 2: 커스텀 옵션을 사용한 텍스트 음성 변환 {#_example_2_text_to_speech_with_custom_options}

***변경 전 (지원 중단):***

```java
import org.springframework.ai.openai.audio.speech.*;
import org.springframework.ai.openai.api.OpenAiAudioApi;

SpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0f)  // Float 값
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
    .speed(1.0)  // Double 값
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

TextToSpeechPrompt prompt = new TextToSpeechPrompt("Hello, world!", options);
TextToSpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

#### 예시 3: 스트리밍 텍스트 음성 변환 {#_example_3_streaming_text_to_speech}

***변경 전 (지원 중단):***

```java
import org.springframework.ai.openai.audio.speech.*;
import reactor.core.publisher.Flux;

StreamingSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
SpeechPrompt prompt = new SpeechPrompt("Stream this text");

Flux<SpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 오디오 청크 처리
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
    // 오디오 청크 처리
});
```

#### 예시 4: Spring Boot 의존성 주입 {#_example_4_dependency_injection_with_spring_boot}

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

### Spring Boot 구성 변경 사항 {#_spring_boot_configuration_changes}

Spring Boot 자동 구성 프로퍼티는 동일하게 유지됩니다. `application.properties` 또는 `application.yml` 파일은 변경할 필요가 없습니다.

단, 명시적인 빈 참조나 한정자(qualifier)가 있는 경우 이를 업데이트해야 합니다.

```java
// 변경 전
@Qualifier("speechModel")

// 변경 후
@Qualifier("textToSpeechModel")
```

### 마이그레이션의 장점 {#_benefits_of_the_migration}

- ***이식성(Portability)***: 코드를 한 번 작성하면 OpenAI, ElevenLabs 또는 기타 TTS 제공자 간을 쉽게 전환할 수 있습니다.
- ***일관성(Consistency)***: ChatModel 및 기타 Spring AI 추상화와 동일한 패턴을 따릅니다.
- ***타입 안정성(Type Safety)***: 적절한 인터페이스 구현을 통해 개선된 타입 계층 구조를 제공합니다.
- ***미래 지향적(Future-Proof)***: 새로운 TTS 제공자가 추가되어도 기존 코드와 자동으로 호환됩니다.
- ***표준화(Standardization)***: 모든 TTS 제공자 전반에 걸쳐 `speed` 파라미터가 `Double` 타입으로 통일되었습니다.

### 일반적인 마이그레이션 문제 및 해결 방법 {#_common_migration_issues_and_solutions}

#### 문제 1: 컴파일 오류 - Cannot Find Symbol SpeechModel {#_issue_1_compilation_error_cannot_find_symbol_speechmodel}

***오류:***

```
error: cannot find symbol SpeechModel
```

***해결 방법:*** 1단계에 설명된 대로 import 구문을 업데이트하여 `SpeechModel`을 `TextToSpeechModel`로 변경합니다.

#### 문제 2: 타입 불일치 - Float Cannot Be Converted to Double {#_issue_2_type_mismatch_float_cannot_be_converted_to_double}

***오류:***

```
error: incompatible types: float cannot be converted to Double
```

***해결 방법:*** 부동 소수점 리터럴에서 `f` 접미사를 제거합니다(예: `1.0f`를 `1.0`으로 변경).

#### 문제 3: 런타임 빈 생성 오류 {#_issue_3_bean_creation_error_at_runtime}

***오류:***

```
NoSuchBeanDefinitionException: No qualifying bean of type 'SpeechModel'
```

***해결 방법:*** 의존성 주입 코드를 업데이트하여 `SpeechModel` 대신 `TextToSpeechModel`을 사용하도록 변경합니다.

## 예제 코드 {#_example_code}

- 라이브러리 사용 방법에 대한 전반적인 예제는 [OpenAiAudioSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/audio/OpenAiAudioSpeechModelIT.java) 테스트를 참조하세요.