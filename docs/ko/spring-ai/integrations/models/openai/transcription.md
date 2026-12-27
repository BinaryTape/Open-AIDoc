# OpenAI 음성 텍스트 변환 (Transcriptions)

Spring AI는 [OpenAI의 Transcription 모델](https://platform.openai.com/docs/api-reference/audio/createTranscription)을 지원합니다.

::: info
Spring AI는 모든 OpenAI 모델에 공식 `openai-java` SDK를 사용합니다.
Spring AI OpenAI 클라이언트를 사용하던 이전 버전에서 업그레이드하는 경우, [OpenAI Java SDK 전환](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition) 문서를 참조하세요.
문제가 발생하면 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)에 등록해 주세요.
:::

## 사전 요구 사항 {#_prerequisites}

ChatGPT 모델에 접근하려면 OpenAI에서 API 키를 생성해야 합니다.
[OpenAI 가입 페이지](https://platform.openai.com/signup)에서 계정을 생성하고 [API 키 페이지](https://platform.openai.com/account/api-keys)에서 토큰을 생성하세요.
Spring AI 프로젝트는 openai.com에서 발급받은 `API Key` 값으로 설정해야 하는 `spring.ai.openai.api-key`라는 구성 속성을 정의합니다.
환경 변수를 내보내는(export) 방식이 해당 구성 속성을 설정하는 한 가지 방법입니다.

## 자동 구성 {#_auto_configuration}

Spring AI는 OpenAI Transcription Client를 위한 Spring Boot 자동 구성을 제공합니다.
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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### Transcription 속성 {#_transcription_properties}

#### 연결 속성 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI에 연결하는 데 사용되는 속성 접두사입니다.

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

비어 있음

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

기본 OkHttp 클라이언트의 커넥션 풀 메트릭 활성화 여부입니다.

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
여러 조직에 속해 있거나 레거시 사용자 API 키를 통해 프로젝트에 접근하는 사용자의 경우, 선택적으로 API 요청에 사용할 조직 및 프로젝트를 지정할 수 있습니다.
이러한 API 요청에서 발생한 사용량은 지정된 조직 및 프로젝트의 사용량으로 집계됩니다.
:::

#### 구성 속성 {#_configuration_properties}

::: info
오디오 트랜스크립션 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.audio.transcription` 접두사를 갖는 최상위 속성을 통해 구성됩니다.

활성화하려면: spring.ai.model.audio.transcription=openai (기본적으로 활성화됨)

비활성화하려면: spring.ai.model.audio.transcription=none (또는 openai와 일치하지 않는 임의의 값)

이러한 변경은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

`spring.ai.openai.audio.transcription` 접두사는 OpenAI 트랜스크립션 모델의 재시도 메커니즘을 구성하는 데 사용되는 속성 접두사입니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.audio.transcription | OpenAI Audio Transcription Model 활성화 여부 | openai |
| spring.ai.openai.audio.transcription.base-url | 연결할 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.transcription.api-key | API 키 | - |
| spring.ai.openai.audio.transcription.organization-id | API 요청에 사용할 조직을 선택적으로 지정할 수 있습니다. | - |
| spring.ai.openai.audio.transcription.model | 트랜스크립션에 사용할 모델 ID입니다. 사용 가능한 모델: `gpt-4o-transcribe` (GPT-4o 기반 음성-텍스트 변환), `gpt-4o-mini-transcribe` (GPT-4o mini 기반 음성-텍스트 변환), `gpt-4o-transcribe-diarize` (화자 분리), 또는 `whisper-1` (범용 음성 인식 모델, 기본값). | whisper-1 |
| spring.ai.openai.audio.transcription.response-format | 트랜스크립트 출력 형식: `json`, `text`, `srt`, `verbose_json`, `vtt` 또는 `diarized_json` (화자 레이블이 지정된 세그먼트, `gpt-4o-transcribe-diarize` 필요). | text |
| spring.ai.openai.audio.transcription.prompt | 모델의 스타일을 가이드하거나 이전 오디오 세그먼트를 이어가기 위한 선택적 텍스트입니다. 프롬프트는 오디오 언어와 일치해야 합니다. |  |
| spring.ai.openai.audio.transcription.language | 입력 오디오의 언어입니다. 입력 언어를 ISO-639-1 형식으로 제공하면 정확도와 레이턴시가 개선됩니다. |  |
| spring.ai.openai.audio.transcription.temperature | 0과 1 사이의 샘플링 온도입니다. 0.8과 같이 높은 값은 출력을 더 무작위로 만들고, 0.2와 같이 낮은 값은 출력을 더 집중되고 결정론적으로 만듭니다. 0으로 설정하면 모델이 특정 임계값에 도달할 때까지 로그 확률(log probability)을 사용하여 온도를 자동으로 높입니다. | 0 |
| spring.ai.openai.audio.transcription.timestamp-granularities | 이 트랜스크립션에 포함할 타임스탬프 세분성입니다. 타임스탬프 세분성을 사용하려면 response_format을 `verbose_json`으로 설정해야 합니다. `word` 또는 `segment` 중 하나 또는 둘 다 지원됩니다. 참고: segment 타임스탬프에는 추가 레이턴시가 없지만, word 타임스탬프 생성에는 추가 레이턴시가 발생합니다. | segment |
| spring.ai.openai.audio.transcription.known-speaker-names | 화자 이름(최대 4개)으로, `known-speaker-references`와 위치 기반으로 매칭됩니다. `gpt-4o-transcribe-diarize`에서만 사용됩니다. |  |
| spring.ai.openai.audio.transcription.known-speaker-references | 알려진 화자의 오디오 샘플(데이터 URL 형식, 예: `data:audio/wav;base64,…`)로, `known-speaker-names`와 위치 기반으로 매칭됩니다. `gpt-4o-transcribe-diarize`에서만 사용됩니다. |  |
| spring.ai.openai.audio.transcription.chunking-strategy | 오디오 분할(청킹) 방식을 제어합니다. 이 속성을 통해서는 `auto`만 지원됩니다. 음성 활동 감지(VAD) 튜닝을 위해서는 프로그래밍 방식으로 `OpenAiAudioTranscriptionOptions.Builder`를 사용하세요. `whisper-1`에서는 지원되지 않습니다. |  |
| spring.ai.openai.audio.transcription.diarized-json-workaround-enabled | `diarized_json` 응답을 잘못 분류하는 알려진 OpenAI Java SDK 버그([openai-java#802](https://github.com/openai/openai-java/issues/802))에 대한 우회책(workaround) 적용 여부입니다. 자세한 내용은 [`diarized_json` SDK 우회책](#diarized-json-workaround)을 참조하세요. | true |

::: info
공통 속성인 `spring.ai.openai.base-url`, `spring.ai.openai.api-key`, `spring.ai.openai.organization-id`를 재정의할 수 있습니다.
`spring.ai.openai.audio.transcription.base-url`, `spring.ai.openai.audio.transcription.api-key`, `spring.ai.openai.audio.transcription.organization-id` 속성이 설정되어 있으면 공통 속성보다 우선순위를 갖습니다.
이는 모델별 및 모델 엔드포인트별로 서로 다른 OpenAI 계정을 사용하고자 할 때 유용합니다.
:::

::: tip
`spring.ai.openai.audio.transcription` 접두사가 붙은 모든 속성은 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#transcription-options}

`OpenAiAudioTranscriptionOptions` 클래스는 트랜스크립션을 수행할 때 사용할 옵션을 제공합니다.
애플리케이션 시작 시에는 `spring.ai.openai.audio.transcription`에 지정된 옵션이 사용되지만, 런타임에 이를 재정의할 수 있습니다.

예를 들면 다음과 같습니다.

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

`verbose_json` 및 `diarized_json`의 경우, `response.getMetadata()`는 변환된 텍스트 외에도 `getDuration()`, `getLanguage()`, `getUsage()`, `getSegments()`, `getWords()`를 노출하는 `OpenAiAudioTranscriptionResponseMetadata`가 됩니다.
다른 응답 형식에서는 이러한 값이 `null` 또는 비어 있습니다.

### `diarized_json` SDK 우회책 {#diarized-json-workaround}

OpenAI Java SDK(`4.42.0` 기준)는 `diarized_json` 응답을 잘못 분류하여 원시 JSON 페이로드가 트랜스크립트 텍스트로 노출되는 문제가 있습니다([openai-java#802](https://github.com/openai/openai-java/issues/802)).
Spring AI는 이를 감지하여 정제된 텍스트, 화자 세그먼트 및 사용량을 자동으로 복구합니다.
API에서 `duration`을 반환하지 않으므로 이 형식에서는 해당 값을 사용할 수 없습니다.
이 우회책을 비활성화하려면 `OpenAiAudioTranscriptionOptions.Builder#diarizedJsonWorkaroundEnabled(false)` 또는 `spring.ai.openai.audio.transcription.diarized-json-workaround-enabled=false`를 사용하세요.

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

다음으로 `OpenAiAudioTranscriptionModel`을 생성합니다.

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

Spring AI는 내부적으로 공식 `openai-java` SDK를 사용하며, `SpringAiOpenAiHttpClient.Builder`로 빌드된 커스텀 OkHttp 클라이언트를 통해 HTTP 전송을 구성합니다.
하나 이상의 `OpenAiHttpClientBuilderCustomizer` 빈을 노출하여 기본 `OkHttpClient`가 생성되기 전에 해당 빌더를 가로챌 수 있습니다.
각 커스터마이저는 모든 OpenAI 모델(chat, embedding, image, audio, moderation)에서 공유하는 동일한 빌더를 전달받으므로 커스터마이징이 균일하게 적용됩니다.

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다.

- OkHttp `Interceptor` 인스턴스 등록 (인증, 전파 헤더, 커스텀 로깅)
- 디스패처 `ExecutorService` 교체 (예: 가상 스레드를 통한 비동기 I/O 라우팅)
- 빌더에서 노출하는 프록시, SSL, 호스트 이름 검증 또는 커넥션 풀 크기 구성

여러 커스터마이저가 존재하는 경우 Spring AI의 자체 기본값 이후에 `@Order` / `Ordered` 순서로 적용되므로 사용자 코드가 우선합니다.

`OpenAi*Model.Builder`를 통해 모델을 수동으로 연결할 때도 동일한 훅을 사용할 수 있습니다.

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 예제 코드 {#_example_code}

- [OpenAiAudioTranscriptionModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/transcription/OpenAiAudioTranscriptionModelIT.java) 테스트는 라이브러리 사용 방법에 대한 전반적인 예제를 제공합니다.