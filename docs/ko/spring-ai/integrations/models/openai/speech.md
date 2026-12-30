# OpenAI Text-to-Speech (TTS)

## 소개 {#_introduction}

Audio API는 OpenAI의 TTS(Text-to-Speech) 모델을 기반으로 한 음성 엔드포인트를 제공하여 사용자가 다음 작업을 수행할 수 있도록 지원합니다.

- 작성된 블로그 게시물 낭독
- 다양한 언어로 음성 오디오 생성
- 스트리밍을 통한 실시간 오디오 출력 제공

::: info
Spring AI는 모든 OpenAI 모델에 공식 `openai-java` SDK를 사용합니다.
Spring AI OpenAI 클라이언트를 사용하던 이전 버전에서 업그레이드하는 경우 [OpenAI Java SDK 전환](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)을 참조하세요.
문제가 발생하면 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)에 제보해 주세요.
:::

## 사전 요구 사항 {#_prerequisites}

1. OpenAI 계정을 생성하고 API 키를 발급받습니다.
   [OpenAI 가입 페이지](https://platform.openai.com/signup)에서 가입할 수 있으며, [API 키 페이지](https://platform.openai.com/account/api-keys)에서 API 키를 생성할 수 있습니다.
2. 프로젝트 빌드 파일에 `spring-ai-openai` 의존성을 추가합니다.
   자세한 내용은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.

## 자동 설정 {#_auto_configuration}

Spring AI는 OpenAI Text-to-Speech 클라이언트를 위한 Spring Boot 자동 설정을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

## 음성 속성 {#_speech_properties}

### 연결 속성 {#_connection_properties}

OpenAI 연결에 사용되는 속성 접두사는 `spring.ai.openai`입니다.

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

OpenAI 클라이언트의 요청 타임아웃(Timeout)입니다.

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

기반 OkHttp 클라이언트의 커넥션 풀 메트릭 활성화 여부입니다.

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
여러 조직에 속해 있거나 레거시 사용자 API 키를 통해 프로젝트에 액세스하는 경우, API 요청에 사용할 조직 및 프로젝트를 선택적으로 지정할 수 있습니다.
이러한 API 요청에서 발생하는 사용량은 지정된 조직 및 프로젝트의 사용량으로 집계됩니다.
:::

### 구성 속성 {#_configuration_properties}

::: info
오디오 음성 자동 설정의 활성화 및 비활성화는 이제 최상위 속성 접두사 `spring.ai.model.audio.speech`를 통해 구성됩니다.

활성화하려면: spring.ai.model.audio.speech=openai (기본적으로 활성화됨)

비활성화하려면: spring.ai.model.audio.speech=none (또는 openai와 일치하지 않는 임의의 값)

이러한 변경은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

OpenAI Text-to-Speech 클라이언트를 구성하는 데 사용되는 속성 접두사는 `spring.ai.openai.audio.speech`입니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 오디오 음성 모델 활성화 여부 | openai |
| spring.ai.openai.audio.speech.base-url | 연결할 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.speech.api-key | API 키 | - |
| spring.ai.openai.audio.speech.organization-id | API 요청에 사용할 조직을 선택적으로 지정할 수 있습니다. | - |
| spring.ai.openai.audio.speech.model | 오디오 생성에 사용할 모델의 ID입니다. 사용 가능한 모델: `gpt-4o-mini-tts`(기본값, 속도 및 비용 최적화), `gpt-4o-tts`(고품질), `tts-1`(레거시, 속도 최적화), `tts-1-hd`(레거시, 품질 최적화). | gpt-4o-mini-tts |
| spring.ai.openai.audio.speech.voice | 음성 합성에 사용할 음성입니다. OpenAI의 TTS API의 경우 선택한 모델에서 지원하는 음성 중 하나입니다: alloy, echo, fable, onyx, nova, shimmer. | alloy |
| spring.ai.openai.audio.speech.response-format | 오디오 출력 포맷입니다. 지원되는 포맷은 mp3, opus, aac, flac, wav, pcm입니다. | mp3 |
| spring.ai.openai.audio.speech.speed | 음성 합성의 속도입니다. 허용되는 범위는 0.25(가장 느림)부터 4.0(가장 빠름)까지입니다. | 1.0 |
| spring.ai.openai.audio.speech.instructions | 음성 전달을 제어하기 위한 지시사항입니다(예: 억양, 속도). `gpt-4o-mini-tts`와 같은 모델에서만 지원되며, `tts-1` 및 `tts-1-hd`에서는 무시됩니다. | - |

::: info
공통 속성인 `spring.ai.openai.base-url`, `spring.ai.openai.api-key`, `spring.ai.openai.organization-id`를 오버라이드할 수 있습니다.
`spring.ai.openai.audio.speech.base-url`, `spring.ai.openai.audio.speech.api-key`, `spring.ai.openai.audio.speech.organization-id` 속성이 설정되어 있으면 공통 속성보다 우선 적용됩니다.
이는 모델 및 엔드포인트마다 서로 다른 OpenAI 계정을 사용하고자 할 때 유용합니다.
:::

::: tip
`spring.ai.openai.audio.speech` 접두사로 시작하는 모든 속성은 런타임에 오버라이드할 수 있습니다.
:::

## 런타임 옵션 {#speech-options}

`OpenAiAudioSpeechOptions` 클래스는 텍스트 음성 변환(TTS) 요청 시 사용할 옵션을 제공합니다.
애플리케이션 시작 시에는 `spring.ai.openai.audio.speech`에 지정된 옵션이 사용되지만, 런타임에 이를 오버라이드할 수 있습니다.

`OpenAiAudioSpeechOptions` 클래스는 `TextToSpeechOptions` 인터페이스를 구현하여 이식 가능한 구성 옵션과 OpenAI 전용 구성 옵션을 모두 제공합니다.

예시:

```java
OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .model("gpt-4o-mini-tts")
    .voice(OpenAiAudioSpeechOptions.Voice.ALLOY)
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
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

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

그 다음, `OpenAiAudioSpeechModel`을 생성합니다.

```java
var openAiAudioSpeechModel = OpenAiAudioSpeechModel.builder()
    .options(OpenAiAudioSpeechOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .build())
    .build();

var speechOptions = OpenAiAudioSpeechOptions.builder()
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
    .speed(1.0)
    .model("gpt-4o-mini-tts")
    .build();

var speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);

// 메타데이터 접근 (속도 제한 정보 등)
OpenAiAudioSpeechResponseMetadata metadata = (OpenAiAudioSpeechResponseMetadata) response.getMetadata();

byte[] responseAsBytes = response.getResult().getOutput();
```

## 실시간 오디오 스트리밍 {#_streaming_real_time_audio}

Speech API는 청크 전송 인코딩(Chunk transfer encoding)을 사용한 실시간 오디오 스트리밍을 지원합니다.
즉, 전체 파일이 생성되어 준비 완료될 때까지 기다릴 필요 없이 오디오를 바로 재생할 수 있습니다.

`OpenAiAudioSpeechModel`은 `StreamingTextToSpeechModel` 인터페이스를 구현하여 일반 요청과 스트리밍 기능을 모두 제공합니다.

```java
var openAiAudioSpeechModel = OpenAiAudioSpeechModel.builder()
    .options(OpenAiAudioSpeechOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .build())
    .build();

OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .voice(OpenAiAudioSpeechOptions.Voice.ALLOY)
    .speed(1.0)
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
    .model("gpt-4o-mini-tts")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", speechOptions);

Flux<TextToSpeechResponse> responseStream = openAiAudioSpeechModel.stream(speechPrompt);

// 로우(raw) 오디오 바이트를 직접 스트리밍할 수도 있습니다
Flux<byte[]> audioByteStream = openAiAudioSpeechModel.stream("Hello, world!");
```

스트림의 각 요소는 최대 8KB의 오디오를 전달합니다. 이는 `OpenAiAudioSpeechModel`이 기본 HTTP 응답에서 바이트를 가져올 때 사용하는 내부 읽기 버퍼의 크기입니다. 각 읽기 시점에 OpenAI로부터 도착한 데이터의 양에 따라 청크 크기는 8KB보다 작을 수 있습니다.

::: tip
이 스트림을 블로킹 방식의 `java.io.InputStream`만 허용하는 API로 전달해야 하는 경우, 핵심 모범 사례와 검증된 참조 구현이 포함된 [스트림을 블로킹 InputStream으로 소비하기](../../../models/audio/speech.md#streaming-consume-inputstream)를 참조하세요.
:::

개방된 각 스트림은 전체 응답 시간 동안 하나의 스레드를 점유하므로, `OpenAiAudioSpeechModel`은 Reactor의 공유 `Schedulers.boundedElastic()` 대신 전용 bounded-elastic 스케줄러에서 스트리밍을 실행합니다. 이를 통해 많은 음성 스트리밍 부하로 인해 애플리케이션의 다른 관련 없는 블로킹 작업이 굶주리는(Starvation) 현상을 방지합니다.
컴포넌트 간에 스케줄러를 공유하거나 예상되는 동시 스트림 부하에 맞춰 풀 크기를 다르게 조정하려면 `OpenAiAudioSpeechModel.builder().streamScheduler(customScheduler)`를 사용하여 재정의할 수 있습니다.

## HTTP 클라이언트 커스터마이징 {#_customizing_the_http_client}

Spring AI는 내부적으로 공식 `openai-java` SDK를 사용하며, `SpringAiOpenAiHttpClient.Builder`로 빌드된 커스텀 OkHttp 클라이언트로 HTTP 트랜스포트를 구성합니다.
기본 `OkHttpClient`가 생성되기 전에 하나 이상의 `OpenAiHttpClientBuilderCustomizer` 빈(Bean)을 노출하여 해당 빌더를 인터셉트할 수 있습니다.
각 커스터마이저는 모든 OpenAI 모델(chat, embedding, image, audio, moderation)에서 사용하는 동일한 빌더를 전달받으므로 일관된 커스터마이징이 적용됩니다.

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다.

- OkHttp `Interceptor` 인스턴스 등록 (인증, 전파 헤더, 커스텀 로깅)
- 디스패처 `ExecutorService` 교체 (예: 가상 스레드를 통해 비동기 I/O 라우팅)
- 빌더에서 노출하는 프록시, SSL, 호스트 이름 검증 또는 커넥션 풀 크기 설정

여러 커스터마이저가 존재하는 경우 Spring AI 자체 기본값 설정 이후에 `@Order` / `Ordered` 순서대로 적용되므로 사용자 코드가 우선권을 갖습니다.

`OpenAi*Model.Builder`를 통해 모델을 수동으로 구성할 때도 동일한 훅을 사용할 수 있습니다.

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 예제 코드 {#_example_code}

- [OpenAiAudioSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/audio/OpenAiAudioSpeechModelIT.java) 테스트는 라이브러리 사용 방법에 대한 전반적인 예제를 제공합니다.