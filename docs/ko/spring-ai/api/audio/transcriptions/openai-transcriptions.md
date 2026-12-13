# OpenAI 트랜스크립션 (Transcriptions)

Spring AI는 [OpenAI의 트랜스크립션 모델(Transcription model)](https://platform.openai.com/docs/api-reference/audio/createTranscription)을 지원합니다.

::: info
`2.0.0-M5` 버전부터 Spring AI는 모든 OpenAI 모델에 대해 내부적으로 공식 `openai-java` SDK를 사용합니다. 이 전환은 매끄럽게 진행될 것으로 예상되며 기존 사용자가 사용하던 OpenAI API 프로퍼티 및 빌더에 대한 브레이킹 체인지(breaking change)는 없습니다. 문제가 발생하는 경우 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)로 제보해 주시기 바랍니다.
:::

## 사전 요구 사항 {#_prerequisites}

ChatGPT 모델에 접근하려면 OpenAI의 API 키를 생성해야 합니다.
[OpenAI 가입 페이지](https://platform.openai.com/signup)에서 계정을 생성하고 [API 키 페이지](https://platform.openai.com/account/api-keys)에서 토큰을 생성하세요.
Spring AI 프로젝트에는 openai.com에서 발급받은 `API Key` 값으로 설정해야 하는 `spring.ai.openai.api-key`라는 구성 프로퍼티가 정의되어 있습니다.
환경 변수를 내보내는(export) 것이 이 구성 프로퍼티를 설정하는 한 가지 방법입니다.

## 자동 구성 {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중대한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 OpenAI 트랜스크립션 클라이언트에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### 트랜스크립션 프로퍼티 {#_transcription_properties}

#### 연결 프로퍼티 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI에 연결할 수 있도록 하는 프로퍼티 접두사로 사용됩니다.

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

선택 사항으로, API 요청에 사용할 조직(organization)을 지정할 수 있습니다.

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

선택 사항으로, API 요청에 사용할 프로젝트를 지정할 수 있습니다.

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

기반이 되는 OkHttp 클라이언트에 대한 커넥션 풀 메트릭을 활성화할지 여부입니다.

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
여러 조직에 속해 있거나 레거시 사용자 API 키를 통해 프로젝트에 액세스하는 사용자의 경우, 선택 사항으로 API 요청에 사용할 조직 및 프로젝트를 지정할 수 있습니다.
이러한 API 요청의 사용량은 지정된 조직 및 프로젝트의 사용량으로 집계됩니다.
:::

#### 구성 프로퍼티 {#_configuration_properties}

::: info
오디오 트랜스크립션 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.audio.transcription` 접두사를 가진 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.audio.transcription=openai (기본적으로 활성화되어 있음)

비활성화하려면: spring.ai.model.audio.transcription=none (또는 openai와 일치하지 않는 모든 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 하기 위해 적용되었습니다.
:::

`spring.ai.openai.audio.transcription` 접두사는 OpenAI 트랜스크립션 모델의 재시도 메커니즘을 구성할 수 있는 프로퍼티 접두사로 사용됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.audio.transcription | OpenAI 오디오 트랜스크립션 모델 활성화 | openai |
| spring.ai.openai.audio.transcription.base-url | 연결할 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.transcription.api-key | API 키 | - |
| spring.ai.openai.audio.transcription.organization-id | 선택 사항으로, API 요청에 사용할 조직을 지정할 수 있습니다. | - |
| spring.ai.openai.audio.transcription.project-id | 선택 사항으로, API 요청에 사용할 프로젝트를 지정할 수 있습니다. | - |
| spring.ai.openai.audio.transcription.model | 트랜스크립션에 사용할 모델의 ID입니다. 사용 가능한 모델: `gpt-4o-transcribe` (GPT-4o 기반 음성-텍스트 변환), `gpt-4o-mini-transcribe` (GPT-4o mini 기반 음성-텍스트 변환), `gpt-4o-transcribe-diarize` (화자 분리), 또는 `whisper-1` (범용 음성 인식 모델, 기본값). | whisper-1 |
| spring.ai.openai.audio.transcription.response-format | 텍스트 변환 출력 형식: `json`, `text`, `srt`, `verbose_json`, `vtt` 또는 `diarized_json` (화자 라벨이 지정된 세그먼트, `gpt-4o-transcribe-diarize` 필요). | text |
| spring.ai.openai.audio.transcription.prompt | 모델의 스타일을 유도하거나 이전 오디오 세그먼트를 이어가기 위한 선택적 텍스트입니다. 프롬프트는 오디오 언어와 일치해야 합니다. |  |
| spring.ai.openai.audio.transcription.language | 입력 오디오의 언어입니다. ISO-639-1 형식으로 입력 언어를 제공하면 정확도와 지연 시간이 개선됩니다. |  |
| spring.ai.openai.audio.transcription.temperature | 0과 1 사이의 샘플링 온도입니다. 0.8과 같이 높은 값은 출력을 더 무작위로 만들고, 0.2와 같이 낮은 값은 출력을 더 집중적이고 결정론적으로 만듭니다. 0으로 설정하면 모델이 특정 임계값에 도달할 때까지 로그 확률을 사용하여 자동으로 온도를 높입니다. | 0 |
| spring.ai.openai.audio.transcription.timestamp-granularities | 이 트랜스크립션에 채울 타임스탬프 세분성(granularities)입니다. 타임스탬프 세분성을 사용하려면 response_format을 `verbose_json`으로 설정해야 합니다. `word` 또는 `segment` 중 하나 또는 둘 다 지원됩니다. 참고: 세그먼트 타임스탬프에는 추가 지연 시간이 발생하지 않지만, 단어 타임스탬프를 생성하면 추가 지연 시간이 발생합니다. | segment |
| spring.ai.openai.audio.transcription.known-speaker-names | 화자 이름(최대 4개)으로, `known-speaker-references`와 위치순으로 매칭됩니다. `gpt-4o-transcribe-diarize`에서만 사용됩니다. |  |
| spring.ai.openai.audio.transcription.known-speaker-references | 알려진 화자의 오디오 샘플(데이터 URL 형식, 예: `data:audio/wav;base64,…`)로, `known-speaker-names`와 위치순으로 매칭됩니다. `gpt-4o-transcribe-diarize`에서만 사용됩니다. |  |
| spring.ai.openai.audio.transcription.chunking-strategy | 오디오를 청크로 나누는 방식을 제어합니다. 이 프로퍼티를 통해서는 `auto`만 지원됩니다. 음성 활동 감지(voice-activity-detection) 튜닝을 프로그래밍 방식으로 수행하려면 `OpenAiAudioTranscriptionOptions.Builder`를 사용하세요. `whisper-1`에서는 지원되지 않습니다. |  |
| spring.ai.openai.audio.transcription.diarized-json-workaround-enabled | `diarized_json` 응답을 잘못 분류하는 알려진 OpenAI Java SDK 버그([openai-java#802](https://github.com/openai/openai-java/issues/802))를 우회할지 여부입니다. 자세한 내용은 [`diarized_json` SDK 우회 방법](#diarized-json-workaround)을 참조하세요. | true |

::: info
공통 프로퍼티인 `spring.ai.openai.base-url`, `spring.ai.openai.api-key`, `spring.ai.openai.organization-id`, `spring.ai.openai.project-id`를 재정의할 수 있습니다.
`spring.ai.openai.audio.transcription.base-url`, `spring.ai.openai.audio.transcription.api-key`, `spring.ai.openai.audio.transcription.organization-id`, `spring.ai.openai.audio.transcription.project-id` 프로퍼티가 설정된 경우 공통 프로퍼티보다 우선 적용됩니다.
이는 모델 및 모델 엔드포인트별로 서로 다른 OpenAI 계정을 사용하려는 경우에 유용합니다.
:::

::: tip
`spring.ai.openai.audio.transcription` 접두사가 붙은 모든 프로퍼티는 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#transcription-options}

`OpenAiAudioTranscriptionOptions` 클래스는 트랜스크립션을 수행할 때 사용할 옵션을 제공합니다.
시작 시에는 `spring.ai.openai.audio.transcription`에 지정된 옵션이 사용되지만 런타임에 이를 재정의할 수 있습니다.

예시:

```java
OpenAiAudioTranscriptionOptions transcriptionOptions = OpenAiAudioTranscriptionOptions.builder()
    .language("en")
    .prompt("Ask not this, but ask that")
    .temperature(0f)
    .responseFormat(AudioResponseFormat.VTT)
    .build();
AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = openAiTranscriptionModel.call(transcriptionRequest);
```

### 응답 메타데이터 {#_response_metadata}

`verbose_json` 및 `diarized_json`의 경우, `response.getMetadata()`는 변환된 텍스트 외에도 `getDuration()`, `getLanguage()`, `getUsage()`, `getSegments()`, `getWords()`를 노출하는 `OpenAiAudioTranscriptionResponseMetadata`입니다. 다른 응답 형식의 경우 이 값들은 `null`이거나 비어 있습니다.

### `diarized_json` SDK 우회 방법 {#diarized-json-workaround}

OpenAI Java SDK(`4.42.0` 기준)는 `diarized_json` 응답을 잘못 분류하여 원시 JSON 페이로드가 트랜스크립션 텍스트로 노출되는 문제가 있습니다([openai-java#802](https://github.com/openai/openai-java/issues/802)). Spring AI는 이를 감지하여 정제된 텍스트, 화자 세그먼트, 사용량을 자동으로 복구합니다. API에서 `duration`을 반환하지 않으므로 이 형식에서는 해당 값을 계속 사용할 수 없습니다. `OpenAiAudioTranscriptionOptions.Builder#diarizedJsonWorkaroundEnabled(false)` 또는 `spring.ai.openai.audio.transcription.diarized-json-workaround-enabled=false`를 사용하여 이 우회 기능을 비활성화할 수 있습니다.

## 수동 구성 {#_manual_configuration}

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-openai` 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

다음으로 `OpenAiAudioTranscriptionModel`을 생성합니다:

```java
var transcriptionOptions = OpenAiAudioTranscriptionOptions.builder()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .responseFormat(AudioResponseFormat.TEXT)
    .temperature(0f)
    .build();

var openAiAudioTranscriptionModel = OpenAiAudioTranscriptionModel.builder()
    .options(transcriptionOptions)
    .build();

var audioFile = new FileSystemResource("/path/to/your/resource/speech/jfk.flac");

AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = openAiAudioTranscriptionModel.call(transcriptionRequest);
```

## HTTP 클라이언트 커스터마이징 {#_customizing_the_http_client}

Spring AI는 내부적으로 공식 `openai-java` SDK를 사용하며, `SpringAiOpenAiHttpClient.Builder`로 빌드된 커스텀 OkHttp 클라이언트로 HTTP 전송을 구성합니다.
하나 이상의 `OpenAiHttpClientBuilderCustomizer` 빈을 노출하여 기반이 되는 `OkHttpClient`가 생성되기 전에 해당 빌더를 가로챌 수 있습니다.
각 커스터마이저는 모든 OpenAI 모델(chat, embedding, image, audio, moderation)에서 사용하는 것과 동일한 빌더를 전달받으므로 커스터마이징이 균일하게 적용됩니다.

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다:

- OkHttp `Interceptor` 인스턴스 등록 (인증, 전파 헤더, 커스텀 로깅);
- 디스패처 `ExecutorService` 교체 (예: 가상 스레드를 통해 비동기 I/O 라우팅);
- 빌더에서 노출하는 프록시, SSL, 호스트 이름 검증 또는 커넥션 풀 크기 구성.

여러 커스터마이저가 존재하는 경우 Spring AI 자체의 기본값 적용 후에 `@Order` / `Ordered` 순서대로 적용되므로 사용자 코드가 우선권을 갖습니다.

`OpenAi*Model.Builder`를 통해 모델을 수동으로 연결할 때도 동일한 훅을 사용할 수 있습니다:

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 예제 코드 {#_example_code}

- [OpenAiAudioTranscriptionModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/transcription/OpenAiAudioTranscriptionModelIT.java) 테스트는 이 라이브러리를 사용하는 방법에 대한 몇 가지 일반적인 예제를 제공합니다.