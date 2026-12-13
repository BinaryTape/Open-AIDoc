# ElevenLabs 텍스트 음성 변환 (TTS)

## 소개 {#_introduction}

ElevenLabs는 딥러닝을 활용하여 자연스러운 음성 합성 소프트웨어를 제공합니다. ElevenLabs의 AI 오디오 모델은 32개 언어에 걸쳐 현실적이고 다재다능하며 문맥을 인식하는 음성, 목소리 및 사운드 효과를 생성합니다. ElevenLabs Text-to-Speech API를 사용하면 모든 책, 기사, PDF, 뉴스레터 또는 텍스트에 매우 사실적인 AI 내레이션을 적용할 수 있습니다.

## 사전 요구 사항 {#_prerequisites}

1. ElevenLabs 계정을 생성하고 API 키를 발급받습니다. [ElevenLabs 가입 페이지](https://elevenlabs.io/sign-up)에서 가입할 수 있습니다. API 키는 로그인 후 프로필 페이지에서 확인할 수 있습니다.
2. 프로젝트의 빌드 파일에 `spring-ai-elevenlabs` 의존성을 추가합니다. 자세한 내용은 [의존성 관리](../../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 (Auto-configuration) {#_auto_configuration}

Spring AI는 ElevenLabs Text-to-Speech 클라이언트를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-elevenlabs</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-elevenlabs'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

## 음성 프로퍼티 {#_speech_properties}

### 연결 프로퍼티 {#_connection_properties}

`spring.ai.elevenlabs` 접두사는 **모든** ElevenLabs 관련 설정(연결 및 TTS 전용 설정 모두)의 프로퍼티 접두사로 사용됩니다. 이는 `ElevenLabsConnectionProperties`에 정의되어 있습니다.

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

spring.ai.elevenlabs.base-url

</td>
<td>

ElevenLabs API의 기본 URL입니다.

</td>
<td>

[api.elevenlabs.io](https://api.elevenlabs.io)

</td>
</tr>
<tr>
<td>

spring.ai.elevenlabs.api-key

</td>
<td>

ElevenLabs API 키입니다.

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 구성 프로퍼티 {#_configuration_properties}

::: info
오디오 음성 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.audio.speech` 접두사가 붙은 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: `spring.ai.model.audio.speech=elevenlabs` (기본적으로 활성화되어 있습니다)

비활성화하려면: `spring.ai.model.audio.speech=none` (또는 `elevenlabs`와 일치하지 않는 모든 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 하기 위해 적용되었습니다.
:::

`spring.ai.elevenlabs.tts` 접두사는 구체적으로 ElevenLabs Text-to-Speech 클라이언트를 구성하기 위한 프로퍼티 접두사로 사용됩니다. 이는 `ElevenLabsSpeechProperties`에 정의되어 있습니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 오디오 음성 모델 활성화 | elevenlabs |
| spring.ai.elevenlabs.tts.model-id | 사용할 모델의 ID입니다. | eleven_turbo_v2_5 |
| spring.ai.elevenlabs.tts.voice-id | 사용할 음성의 ID입니다. 음성 이름이 아니라 **음성 ID (voice ID)**입니다. | 9BWtsMINqrJLrRacOk9x |
| spring.ai.elevenlabs.tts.output-format | 생성된 오디오의 출력 형식입니다. 아래의 [출력 형식](#output-formats)을 참조하세요. | mp3_22050_32 |

::: info
기본 URL과 API 키는 `spring.ai.elevenlabs.tts.base-url` 및 `spring.ai.elevenlabs.tts.api-key`를 사용하여 TTS에 **한정하여** 구성할 수도 있습니다. 그러나 서비스별로 다른 자격 증명을 사용해야 하는 특별한 이유가 없다면, 단순성을 위해 전역 `spring.ai.elevenlabs` 접두사를 사용하는 것을 권장합니다. 더 구체적인 `tts` 프로퍼티는 전역 설정을 덮어씁니다(override).
:::

::: tip
`spring.ai.elevenlabs.tts` 접두사가 붙은 모든 프로퍼티는 런타임에 재정의할 수 있습니다.
:::

**지원하는 출력 형식 (Output Formats)**

<a id="output-formats"></a>

<table>
<tbody>
<tr>
<td>

Enum 값

</td>
<td>

설명

</td>
</tr>
<tr>
<td>

MP3_22050_32

</td>
<td>

MP3, 22.05 kHz, 32 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_32

</td>
<td>

MP3, 44.1 kHz, 32 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_64

</td>
<td>

MP3, 44.1 kHz, 64 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_96

</td>
<td>

MP3, 44.1 kHz, 96 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_128

</td>
<td>

MP3, 44.1 kHz, 128 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_192

</td>
<td>

MP3, 44.1 kHz, 192 kbps

</td>
</tr>
<tr>
<td>

PCM_8000

</td>
<td>

PCM, 8 kHz

</td>
</tr>
<tr>
<td>

PCM_16000

</td>
<td>

PCM, 16 kHz

</td>
</tr>
<tr>
<td>

PCM_22050

</td>
<td>

PCM, 22.05 kHz

</td>
</tr>
<tr>
<td>

PCM_24000

</td>
<td>

PCM, 24 kHz

</td>
</tr>
<tr>
<td>

PCM_44100

</td>
<td>

PCM, 44.1 kHz

</td>
</tr>
<tr>
<td>

PCM_48000

</td>
<td>

PCM, 48 kHz

</td>
</tr>
<tr>
<td>

ULAW_8000

</td>
<td>

µ-law, 8 kHz

</td>
</tr>
<tr>
<td>

ALAW_8000

</td>
<td>

A-law, 8 kHz

</td>
</tr>
<tr>
<td>

OPUS_48000_32

</td>
<td>

Opus, 48 kHz, 32 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_64

</td>
<td>

Opus, 48 kHz, 64 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_96

</td>
<td>

Opus, 48 kHz, 96 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_128

</td>
<td>

Opus, 48 kHz, 128 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_192

</td>
<td>

Opus, 48 kHz, 192 kbps

</td>
</tr>
</tbody>
</table>

## 런타임 옵션 {#speech-options}

`ElevenLabsTextToSpeechOptions` 클래스는 텍스트 음성 변환 요청을 생성할 때 사용할 옵션을 제공합니다. 시작 시에는 `spring.ai.elevenlabs.tts`에 지정된 옵션이 사용되지만, 런타임에 이를 재정의할 수 있습니다. 다음과 같은 옵션을 사용할 수 있습니다:

- `modelId`: 사용할 모델의 ID입니다.
- `voiceId`: 사용할 음성의 ID입니다.
- `outputFormat`: 생성된 오디오의 출력 형식입니다.
- `voiceSettings`: `stability`, `similarityBoost`, `style`, `useSpeakerBoost`, `speed`와 같은 음성 설정을 포함하는 객체입니다.
- `enableLogging`: 로깅 활성화 여부를 나타내는 boolean 값입니다.
- `languageCode`: 입력 텍스트의 언어 코드입니다 (예: 영어의 경우 "en").
- `pronunciationDictionaryLocators`: 발음 사전 로케이터 목록입니다.
- `seed`: 재현성을 위한 난수 생성 시드입니다.
- `previousText`: 멀티턴 대화의 문맥 유지를 위한 본문 이전의 텍스트입니다.
- `nextText`: 멀티턴 대화의 문맥 유지를 위한 본문 이후의 텍스트입니다.
- `previousRequestIds`: 대화의 이전 턴에서 반환된 요청 ID들입니다.
- `nextRequestIds`: 대화의 후속 턴을 위한 요청 ID들입니다.
- `applyTextNormalization`: 텍스트 정규화 적용 여부입니다 ("auto", "on", 또는 "off").
- `applyLanguageTextNormalization`: 언어 텍스트 정규화 적용 여부입니다.

예시:

```java
ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .outputFormat(ElevenLabsApi.OutputFormat.MP3_44100_128.getValue())
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

### 음성 설정 사용하기 {#_using_voice_settings}

옵션에 `VoiceSettings`를 제공하여 음성 출력을 커스터마이징할 수 있습니다. 이를 통해 안정성(stability) 및 유사성(similarity)과 같은 속성을 제어할 수 있습니다.

```java
var voiceSettings = new ElevenLabsApi.SpeechRequest.VoiceSettings(0.75f, 0.75f, 0.0f, true);

ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .voiceSettings(voiceSettings)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("This is a test with custom voice settings!", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

## 수동 구성 {#_manual_configuration}

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-elevenlabs` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elevenlabs</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elevenlabs'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

다음으로, `ElevenLabsTextToSpeechModel`을 생성합니다:

```java
ElevenLabsApi elevenLabsApi = ElevenLabsApi.builder()
		.apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
		.build();

ElevenLabsTextToSpeechModel elevenLabsTextToSpeechModel = ElevenLabsTextToSpeechModel.builder()
	.elevenLabsApi(elevenLabsApi)
	.options(ElevenLabsTextToSpeechOptions.builder()
		.model("eleven_turbo_v2_5")
		.voiceId("your_voice_id") // 예: "9BWtsMINqrJLrRacOk9x"
		.outputFormat("mp3_44100_128")
		.build())
	.build();

// 이 호출은 위에서 구성된 기본 옵션을 사용합니다.
TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.");
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);

byte[] responseAsBytes = response.getResult().getOutput();
```

## 실시간 오디오 스트리밍 {#_streaming_real_time_audio}

ElevenLabs Speech API는 청크 전송 인코딩(chunk transfer encoding)을 사용한 실시간 오디오 스트리밍을 지원합니다. 이를 통해 전체 오디오 파일 생성이 완료되기 전에 오디오 재생을 시작할 수 있습니다.

```java
ElevenLabsApi elevenLabsApi = ElevenLabsApi.builder()
		.apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
		.build();

ElevenLabsTextToSpeechModel elevenLabsTextToSpeechModel = ElevenLabsTextToSpeechModel.builder()
	.elevenLabsApi(elevenLabsApi)
	.build();

ElevenLabsTextToSpeechOptions streamingOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_turbo_v2_5")
    .voiceId("your_voice_id")
    .outputFormat("mp3_44100_128")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", streamingOptions);

Flux<TextToSpeechResponse> responseStream = elevenLabsTextToSpeechModel.stream(speechPrompt);

// 스트림을 처리합니다 (예: 오디오 청크 재생)
responseStream.subscribe(speechResponse -> {
    byte[] audioChunk = speechResponse.getResult().getOutput();
    // audioChunk 재생
});

```

## Voices API {#_voices_api}

ElevenLabs Voices API를 사용하면 사용 가능한 음성, 음성 설정 및 기본 음성 설정에 대한 정보를 조회할 수 있습니다. 이 API를 활용하여 음성 요청 시 사용할 `voiceId`를 찾아낼 수 있습니다.

Voices API를 사용하려면 `ElevenLabsVoicesApi` 인스턴스를 생성해야 합니다:

```java
ElevenLabsVoicesApi voicesApi = ElevenLabsVoicesApi.builder()
        .apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
        .build();
```

그런 다음 아래 메서드들을 사용할 수 있습니다:

- `getVoices()`: 사용 가능한 모든 음성 목록을 가져옵니다.
- `getDefaultVoiceSettings()`: 음성의 기본 설정을 가져옵니다.
- `getVoiceSettings(String voiceId)`: 특정 음성에 대한 설정을 반환합니다.
- `getVoice(String voiceId)`: 특정 음성에 대한 메타데이터를 반환합니다.

예시:

```java
// 모든 음성 조회
ResponseEntity<ElevenLabsVoicesApi.Voices> voicesResponse = voicesApi.getVoices();
List<ElevenLabsVoicesApi.Voice> voices = voicesResponse.getBody().voices();

// 기본 음성 설정 조회
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> defaultSettingsResponse = voicesApi.getDefaultVoiceSettings();
ElevenLabsVoicesApi.VoiceSettings defaultSettings = defaultSettingsResponse.getBody();

// 특정 음성의 설정 조회
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> voiceSettingsResponse = voicesApi.getVoiceSettings(voiceId);
ElevenLabsVoicesApi.VoiceSettings voiceSettings = voiceSettingsResponse.getBody();

// 특정 음성의 상세 정보 조회
ResponseEntity<ElevenLabsVoicesApi.Voice> voiceDetailsResponse = voicesApi.getVoice(voiceId);
ElevenLabsVoicesApi.Voice voiceDetails = voiceDetailsResponse.getBody();
```

## 예제 코드 {#_example_code}

- [ElevenLabsTextToSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/ElevenLabsTextToSpeechModelIT.java) 테스트에서 라이브러리 사용 방법에 대한 전반적인 예제를 제공합니다.
- [ElevenLabsApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/api/ElevenLabsApiIT.java) 테스트에서 저수준(low-level) `ElevenLabsApi`를 사용하는 예제를 제공합니다.