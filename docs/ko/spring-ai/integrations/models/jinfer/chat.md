# Quixotic AI Chat

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)("JVM inference")는 [Quixotic AI](https://qxotic.ai) 프로젝트의 순수 JVM 기반 추론 엔진입니다.
애플리케이션의 JVM 내부에서 GGUF 모델을 실행합니다.
별도의 추론 서버, Docker 컨테이너, Python 런타임, ONNX 런타임 또는 HTTP 호출을 사용하지 않습니다.
모델은 Hugging Face나 다른 호스트에서 한 번 다운로드되어 로컬에 캐시됩니다.
그 이후에는 추론이 전적으로 로컬 머신에서 실행됩니다.

Spring AI 애플리케이션은 Spring AI의 `ChatModel` 및 `StreamingChatModel` 인터페이스를 구현하는 `JinferChatModel`을 통해 jinfer를 사용합니다.

::: info
jinfer Spring AI 통합은 Spring AI 저장소의 일부가 아니라 Quixotic AI 프로젝트에서 관리하는 외부 모듈입니다.
해당 아티팩트는 `com.qxotic` 그룹 아래 Maven Central에 배포됩니다.
최신 세부 정보는 [jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)를 참고하세요.
:::

## 필수 조건 {#_prerequisites}

- **Java 25 이상.** jinfer는 Foreign Function &amp; Memory API 및 인큐베이팅 중인 Vector API를 사용합니다.
- **JVM 플래그.** jinfer를 실행하는 모든 JVM에는 다음 옵션이 필요합니다.

  ```text
  --add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED
  ```

- **Spring Boot 4.2 및 Spring AI 2.1.** jinfer `0.4.0`은 Spring Boot `4.2.0` 및 Spring AI `2.1.0`을 기반으로 빌드되고 테스트되었습니다.

API 키나 외부 서비스는 필요하지 않습니다.

### 지원되는 모델 패밀리 {#_supported_model_families}

jinfer는 GGUF 체크포인트를 로드합니다.
각 모델 아키텍처는 별도의 아티팩트로 제공되며, `jinfer-models-all`은 이들 모두를 포함합니다.
이 아티팩트들에는 모델 가중치가 아닌 아키텍처 코드만 포함되어 있습니다.

<table>
<tbody>
<tr>
<td>

패밀리

</td>
<td>

기능

</td>
<td>

아티팩트

</td>
</tr>
<tr>
<td>

Google Gemma 4

</td>
<td>

채팅, 비전(이미지 및 비디오), 오디오, 투기적 디코딩(MTP)

</td>
<td>

`jinfer-gemma4`

</td>
</tr>
<tr>
<td>

Liquid AI LFM 2.5

</td>
<td>

채팅, 비전, 임베딩, 리랭킹

</td>
<td>

`jinfer-lfm2`

</td>
</tr>
<tr>
<td>

Liquid AI LFM3

</td>
<td>

채팅(LFM3), 비전(LFM3-VL), 비전, 오디오 입력 및 음성 응답(LFM3-Omni)

</td>
<td>

`jinfer-lfm3`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3.5+

</td>
<td>

채팅, 비전, 투기적 디코딩(MTP)

</td>
<td>

`jinfer-qwen35`

</td>
</tr>
<tr>
<td>

PrismML Ternary Bonsai 2

</td>
<td>

2비트 및 삼진 가중치(`Q2_0`, `PQ2_0`, `PTQ1_0`)를 사용한 채팅 및 비전

</td>
<td>

`jinfer-qwen35`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3

</td>
<td>

임베딩, 리랭킹

</td>
<td>

`jinfer-qwen3`

</td>
</tr>
<tr>
<td>

Google EmbeddingGemma 2

</td>
<td>

텍스트, 이미지, 오디오 및 비디오 임베딩

</td>
<td>

`jinfer-gemma-embedding2`

</td>
</tr>
<tr>
<td>

Liquid AI d1, vLLM Semantic Router d3

</td>
<td>

디시전(decisions)

</td>
<td>

`jinfer-lfm3`(d1), `jinfer-qwen35`(d3)

</td>
</tr>
<tr>
<td>

OpenAI gpt-oss

</td>
<td>

채팅

</td>
<td>

`jinfer-gptoss`

</td>
</tr>
<tr>
<td>

Meta Llama 3+, IBM Granite 4.1+, Mistral Ministral 3, Hugging Face SmolLM3, OpenBMB MiniCPM5

</td>
<td>

채팅

</td>
<td>

`jinfer-llama`

</td>
</tr>
<tr>
<td>

NVIDIA Nemotron-H

</td>
<td>

채팅

</td>
<td>

`jinfer-nemotronh`

</td>
</tr>
<tr>
<td>

Poolside Laguna XS 2.1

</td>
<td>

채팅

</td>
<td>

`jinfer-laguna`

</td>
</tr>
<tr>
<td>

JetBrains Mellum 2

</td>
<td>

채팅

</td>
<td>

`jinfer-mellum`

</td>
</tr>
<tr>
<td>

inclusionAI Ling 3

</td>
<td>

채팅

</td>
<td>

`jinfer-bailingmoe3`

</td>
</tr>
</tbody>
</table>

지원되는 양자화 형식은 `Q4_0`, `Q4_1`, `Q5_0`, `Q5_1`, `Q4_K`, `Q5_K`, `Q6_K`, `Q8_0`, `MXFP4`, `NVFP4`, `Q1_0`, `Q2_0`, `PQ2_0`, `PTQ1_0`, `TQ1_0`, `TQ2_0` 및 고밀도(dense) `F32`, `F16`, `BF16` 형식입니다.
jinfer는 품질과 속도의 균형을 위해 `Q8_0`을 권장합니다.

### 모델 참조 {#_model_references}

모델은 로컬 `.gguf` 경로 또는 다음과 같은 모델 참조 형식으로 구성됩니다.

```text
[host/]owner/repository[@revision][/path][:quant]
```

예시:

- `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`: Hugging Face 저장소에서 `Q8_0` 파일을 선택합니다.
- `unsloth/gemma-4-E2B-it-GGUF/mmproj-F32.gguf`: 저장소 내의 특정 파일 하나를 선택합니다.
- `modelscope.cn/Qwen/Qwen3-0.6B-GGUF:Q8_0`: 다른 호스트의 파일을 선택합니다.

원격 참조는 애플리케이션 컨텍스트가 시작될 때 확인(resolve)되며, 아직 캐시되지 않은 경우 다운로드됩니다.
따라서 모델 이름에 오타가 있는 경우 첫 번째 요청 시점이 아닌 시작 시점에 `ModelNotFoundException`(`IllegalArgumentException`의 하위 클래스)과 함께 실패합니다.
Hugging Face의 모델은 공유 Hugging Face 캐시(`$HF_HUB_CACHE`, `$HF_HOME/hub`, `$XDG_CACHE_HOME/huggingface/hub` 또는 `~/.cache/huggingface/hub`)에 저장되므로 llama.cpp 및 `hf` CLI와 동일한 파일을 참조합니다.
기타 모델은 `~/Library/Caches/jinfer`(macOS), `$XDG_CACHE_HOME/jinfer` 또는 `~/.cache/jinfer`(Linux), `%LOCALAPPDATA%\jinfer`(Windows)에 캐시됩니다.

<table>
<tbody>
<tr>
<td>

환경 변수

</td>
<td>

설명

</td>
</tr>
<tr>
<td>

`JINFER_MODELS`

</td>
<td>

모델 캐시 디렉터리를 재정의합니다. Hugging Face에서 다운로드하는 항목을 포함한 모든 다운로드가 이 경로로 이동합니다.

</td>
</tr>
<tr>
<td>

`JINFER_OFFLINE=1`

</td>
<td>

이미 캐시된 모델만 사용하며 다운로드를 수행하지 않습니다.

</td>
</tr>
<tr>
<td>

`HF_TOKEN`

</td>
<td>

비공개 또는 접근 권한이 제한된(gated) Hugging Face 저장소를 위한 토큰입니다.

</td>
</tr>
</tbody>
</table>

## 자동 구성 (Auto-configuration) {#_auto_configuration}

jinfer Spring Boot 스타터는 채팅, 임베딩, 리랭킹, 디시전, 텍스트 음성 변환(TTS) 및 음성 텍스트 변환(STT) 모델에 대한 자동 구성을 제공합니다.
Spring AI 및 jinfer BOM을 가져온 후 스타터와 하나 이상의 모델 패밀리를 추가하세요.

::: code-group

```xml [Maven]
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.1.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
        <dependency>
            <groupId>com.qxotic</groupId>
            <artifactId>jinfer-bom</artifactId>
            <version>0.4.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
    </dependency>
    <!-- 또는 단일 패밀리 (예: jinfer-lfm2, jinfer-qwen35, jinfer-gemma4) -->
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-models-all</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.1.0')
    implementation platform('com.qxotic:jinfer-bom:0.4.0')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-models-all'
}
```

:::

또한 스타터는 `spring-ai-client-chat`, `spring-ai-rag`와 `ChatClient.Builder`, 도구 호출(Tool Calling) 및 [세션 메모리](../../../memory/session/index.md)를 위한 자동 구성을 함께 가져옵니다.
`SessionService`는 애플리케이션에서 JDBC 저장소 등 다른 저장소를 정의하지 않는 한 인메모리 `SessionRepository`를 사용합니다.

::: tip
[start.spring.io](https://start.spring.io)에서 생성한 Spring Boot 프로젝트의 경우, Java 25 및 Spring Boot 4.2를 선택하고 Spring AI 모델 스타터는 추가하지 마세요.
jinfer는 해당 사이트에 나열되어 있지 않으므로 위의 의존성을 직접 수동으로 추가해야 합니다.
:::

### 선택적 행렬 곱셈 백엔드 {#_optional_matrix_multiplication_backends}

추론 속도를 높여주는 두 가지 선택적 런타임 아티팩트가 있습니다.

- `jam-native`: 직접 튜닝된 네이티브 SIMD 커널을 제공합니다.
- `jam-vector`: Vector API 기반의 순수 Java 구현을 제공합니다.

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jam-native</artifactId>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jam-vector</artifactId>
    <scope>runtime</scope>
</dependency>
```

둘 다 존재하는 경우 jinfer는 네이티브 백엔드를 우선 사용하고 실패 시 Vector API 백엔드로 대체(fallback)합니다.
둘 다 없는 경우 내장 커널을 사용합니다.

### JVM 옵션 {#_jvm_options}

jinfer JVM 플래그를 `spring-boot:run`에 전달합니다.
또한 JIT 컴파일러를 제한하여 추론을 현저히 느리게 만드는 최적화 실행(optimized launch)을 비활성화하세요.

```xml
<plugin>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-maven-plugin</artifactId>
    <configuration>
        <optimizedLaunch>false</optimizedLaunch>
        <jvmArguments>--add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED</jvmArguments>
    </configuration>
</plugin>
```

`java -jar` 실행 시, 테스트를 위한 `maven-surefire-plugin`의 `<argLine>`, 그리고 IDE 실행 구성에도 동일한 플래그를 전달하세요.

### 채팅 프로퍼티 {#_chat_properties}

::: info
채팅 자동 구성은 다음 두 가지 경우 중 하나에 활성화됩니다.

- `spring.ai.model.chat=jinfer`가 설정된 경우.
  `spring.ai.jinfer.chat.model`이 누락되면 시작 오류로 보고됩니다.
- `spring.ai.model.chat`이 전혀 설정되지 않았고, `spring.ai.jinfer.chat.model`이 설정된 경우.

비활성화하려면 `spring.ai.model.chat`을 다른 값(예: `none`)으로 설정하세요.
:::

`spring.ai.jinfer.chat` 접두사는 jinfer 채팅 모델을 위한 프로퍼티 접두사입니다.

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

spring.ai.model.chat

</td>
<td>

채팅 제공자를 선택합니다. `jinfer`로 설정하세요.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.model

</td>
<td>

**필수.** 로컬 GGUF 경로 또는 모델 참조(예: `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`)입니다. URL은 거부되므로 파일을 먼저 다운로드하고 해당 로컬 경로를 구성하세요.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.companions.&lt;capability&gt;

</td>
<td>

기능을 위한 보조 파일로, 경로 또는 모델 참조로 지정합니다. 멀티모달 프로젝터(`mmproj`)에는 `media`를 사용하고 드래프트 헤드(draft head)에는 `speculation`을 사용합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.context-capacity

</td>
<td>

대화 컨텍스트의 상한값(토큰 단위)입니다. `0`은 기본값을 선택하고 `-1`은 모델의 최대 컨텍스트 길이를 선택합니다. 모델의 최대값을 초과하는 값은 시작 시 실패합니다.

</td>
<td>

`0` (4096, 또는 모델 최대값이 더 작을 경우 해당 값)

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.retained-sessions

</td>
<td>

메모리에 유지되는 완료된 대화 상태의 수입니다. 이 중 하나를 확장하는 후속 요청은 전체 히스토리를 다시 처리하는 대신 해당 상태를 재사용합니다. `0`은 아무것도 유지하지 않습니다.

</td>
<td>

`1`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.prompt-cache

</td>
<td>

시작 시 읽기 전용으로 로드할 캐시된 프롬프트 파일(`.jkv`)의 경로입니다. [프롬프트 캐싱](#prompt-caching)을 참고하세요.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.temperature

</td>
<td>

샘플링 온도(temperature)입니다. `0`은 탐욕적 디코딩(greedy decoding)을 수행합니다.

</td>
<td>

모델의 권장값, 없는 경우 `0.8`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-p

</td>
<td>

핵 샘플링(nucleus sampling) 확률 질량으로, `(0, 1]` 범위입니다.

</td>
<td>

모델의 권장값, 없는 경우 `0.95`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-k

</td>
<td>

top-k 컷오프입니다. `0`은 비활성화합니다.

</td>
<td>

모델의 권장값, 없는 경우 `40`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.min-p

</td>
<td>

가장 가능성이 높은 토큰에 대한 최소 토큰 확률 비율로, `[0, 1]` 범위입니다.

</td>
<td>

모델의 권장값, 없는 경우 `0.05`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.max-tokens

</td>
<td>

완성 토큰의 최대 개수입니다. 설정하지 않으면 컨텍스트 크기만 응답을 제한합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.seed

</td>
<td>

샘플링 시드입니다. 샘플링을 재현 가능하게 만들려면 설정하세요.

</td>
<td>

요청마다 새로운 무작위 시드

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.thinking

</td>
<td>

모델의 추론(reasoning) 기능을 켜거나 끕니다. 추론 기능이 없는 템플릿은 이를 무시합니다. 항상 추론하는 모델은 `false`를 거부합니다.

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.max-reasoning-tokens

</td>
<td>

추론에 소비되는 최대 토큰 수입니다. `-1`은 제한을 제거합니다.

</td>
<td>

모델 패밀리의 정책에 따름

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.reasoning-cutoff-message

</td>
<td>

추론 한도에 도달했을 때 삽입되는 텍스트로, 모델 자신의 말처럼 표현됩니다.

</td>
<td>

문단 구분선

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.timeout

</td>
<td>

단일 생성에 대한 실제 경과 시간 제한(예: `30s`)입니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.output-modalities

</td>
<td>

응답을 구성하는 모달리티입니다. `text,audio`는 음성 지원 모델이 텍스트 스크립트와 함께 음성으로 응답하도록 하며, `audio`는 스크립트 없이 음성으로만 응답하도록 합니다. `audio`를 허용하면 추론(reasoning) 기능이 꺼집니다. [음성 응답](#spoken-replies)을 참고하세요.

</td>
<td>

텍스트 전용

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.speculation-depth

</td>
<td>

투기적 디코딩을 위한 검증 단계당 드래프트 토큰 수로, `0`부터 `8`까지 지정할 수 있습니다. `0`은 비활성화합니다. 드래프트 헤드가 있는 모델(`speculation` 컴패니언이 있는 Gemma 4 또는 MTP 헤드가 내장된 Qwen 3.5 GGUF)에서만 작동합니다.

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

::: tip
샘플링 프로퍼티, `max-tokens`, `thinking`, `timeout`, `output-modalities` 등 `spring.ai.jinfer.chat` 접두사가 붙은 모든 생성 프로퍼티는 `Prompt` 호출에 요청별 [런타임 옵션](#chat-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

최소 구성은 다음과 같습니다.

```yaml
spring:
  ai:
    model:
      chat: jinfer
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0
        context-capacity: 8192
        max-tokens: 512
```

Spring은 `JinferChatModel` 빈을 생성하고 애플리케이션 종료 시 이를 닫아 모델 가중치를 해제합니다.

## 런타임 옵션 {#chat-options}

`JinferChatOptions` 클래스는 요청에 대한 생성 옵션을 보관합니다.
시작 시 `spring.ai.jinfer.chat` 프로퍼티로부터 빌드된 옵션이 기본값이 됩니다.
요청과 함께 전달된 옵션이 이를 재정의합니다.

<table>
<tbody>
<tr>
<td>

옵션

</td>
<td>

설명

</td>
</tr>
<tr>
<td>

`temperature`, `topP`, `topK`, `maxTokens`, `stopSequences`

</td>
<td>

표준 Spring AI `ChatOptions`입니다.

</td>
</tr>
<tr>
<td>

`toolCallbacks`, `toolContext`

</td>
<td>

표준 Spring AI 도구 호출(Tool Calling) 옵션입니다.

</td>
</tr>
<tr>
<td>

`seed`

</td>
<td>

샘플링 시드입니다.

</td>
</tr>
<tr>
<td>

`minP`

</td>
<td>

min-p 컷오프입니다.

</td>
</tr>
<tr>
<td>

`thinking`

</td>
<td>

추론 기능을 켜거나 끕니다.

</td>
</tr>
<tr>
<td>

`maxReasoningTokens`

</td>
<td>

추론 토큰의 최대 개수입니다. `-1`은 제한을 제거합니다.

</td>
</tr>
<tr>
<td>

`reasoningCutoffMessage`

</td>
<td>

추론 한도에 도달했을 때 삽입되는 텍스트입니다.

</td>
</tr>
<tr>
<td>

`timeout`

</td>
<td>

생성 시간 제한입니다.

</td>
</tr>
<tr>
<td>

`outputSchema`

</td>
<td>

응답이 따라야 하는 JSON 스키마입니다. jinfer는 토큰을 샘플링하는 동안 이를 적용합니다. [구조화된 출력](#structured-output)을 참고하세요.

</td>
</tr>
<tr>
<td>

`grammar`

</td>
<td>

응답이 따라야 하는 원시 [GBNF 문법](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)입니다. `outputSchema`와 함께 사용할 수 없습니다.

</td>
</tr>
<tr>
<td>

`outputModalities`

</td>
<td>

응답을 구성할 수 있는 모달리티로, `Modality.TEXT` 및 `Modality.AUDIO`로 지정합니다. [음성 응답](#spoken-replies)을 참고하세요.

</td>
</tr>
</tbody>
</table>

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates.",
        JinferChatOptions.builder()
            .temperature(0.4)
            .maxTokens(256)
            .seed(42L)
            .build()));
```

일부 옵션은 조용히 무시되는 대신 거부됩니다.

- `frequencyPenalty` 및 `presencePenalty`는 지원되지 않습니다.
- 로드된 모델과 다른 요청별 `model`은 실패합니다.
  각 `JinferChatModel` 인스턴스는 하나의 GGUF 파일에 바인딩됩니다.
- 범위를 벗어난 샘플링 값은 해당 옵션 이름을 명시하는 메시지와 함께 실패합니다.

## 도구 호출 (Tool Calling) {#_tool_calling}

`JinferChatModel`은 블로킹 및 스트리밍 방식 모두에서 도구 호출을 지원합니다.
모델이 도구 호출을 요청하면 Spring AI의 `ToolCallingAdvisor`가 이를 실행하고 결과를 다시 전달합니다.
jinfer는 Spring AI의 재사용 가능한 도구 호출 어드바이저 테스트 스위트를 통해 검증되었습니다.

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a city")
    String weather(@ToolParam(description = "City name, for example Paris") String city) {
        return "18C, sunny in " + city;
    }
}

String answer = ChatClient.create(chatModel)
    .prompt("What's the weather in Paris?")
    .tools(new WeatherTools())
    .call()
    .content();
```

요청의 각 도구는 고유한 이름을 가져야 하며, 각 도구 결과는 대화에서 이전에 발생한 정확히 하나의 도구 호출에 응답해야 합니다.
대화 히스토리를 정리할 때는 도구 호출과 그 결과를 함께 유지해야 합니다.

::: tip
소형 모델은 도구를 호출하는 안정성 면에서 편차가 큽니다.
멀티스텝 도구 루프에서는 `LiquidAI/LFM2.5-8B-A1B-GGUF:Q8_0`(약 1B 활성 파라미터를 가진 MoE 모델)이 우수한 성능을 보입니다.
온도를 `0.0`으로 설정하면 루프의 재현성이 향상됩니다.
:::

대부분의 애플리케이션에서는 [도구 호출](../../../tools/index.md)에 설명된 대로 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용합니다.
루프를 직접 제어하려면 [ChatModel Tool Calling](../../../tools/chatmodel.md)을 참고하세요.

## 구조화된 출력 (Structured Output) {#structured-output}

`JinferChatOptions`는 `StructuredOutputChatOptions`를 구현하므로 jinfer는 [네이티브 구조화된 출력](../../../structured-output/native.md)을 지원합니다.
jinfer는 JSON 스키마를 문법으로 컴파일하고 샘플링 중에 이를 위반하는 모든 토큰을 마스킹합니다.
따라서 토큰 제한, 타임아웃 또는 취소로 인해 응답이 조기 중단되지 않는 한 출력은 항상 파싱 가능하며 항상 스키마와 일치합니다.
`number` 범위 제한(`integer` 범위 제한은 지원됨), `pattern`, `allOf`, `uniqueItems`, 또는 `false` 이외의 `additionalProperties` 등 문법으로 강제할 수 없는 제약 조건을 사용하는 스키마는 해당 키워드를 명시하는 메시지와 함께 거부됩니다.

```java
record Incident(String severity, String summary, boolean pageOnCall) {}

Incident incident = ChatClient.create(chatModel)
    .prompt("""
        Extract this incident as a JSON object with severity (low, medium or high),
        summary (one short sentence) and pageOnCall (a boolean).
        Checkout has returned HTTP 503 for ten minutes. Page the on-call engineer.
        """)
    .call()
    .entity(Incident.class, ChatClient.EntityParamSpec::useProviderStructuredOutput);
```

::: info
jinfer는 프롬프트에서 스키마를 반복하지 않습니다.
`useProviderStructuredOutput`을 사용할 때는 작업과 예상 필드를 직접 설명해야 합니다.
`useProviderStructuredOutput`을 사용하지 않는 경우 Spring AI의 기본 `BeanOutputConverter`가 프롬프트에 형식 지침을 추가하며, 출력은 문법적으로 제한되지 않습니다.
:::

JSON 스키마 대신 임의의 형태로 응답을 제한하려면 GBNF 문법을 전달하세요.

```java
String grammar = """
    root ::= "yes" | "no"
    """;

String answer = ChatClient.create(chatModel)
    .prompt("Is Paris the capital of France? Answer yes or no.")
    .options(JinferChatOptions.builder().grammar(grammar))
    .call()
    .content();
```

## 추론 (Thinking) {#_reasoning_thinking}

Qwen 3.5, gpt-oss, Nemotron-H와 같이 응답하기 전에 추론하는 모델의 경우 jinfer는 추론 과정을 답변과 분리하여 유지합니다.

- 추론은 `AssistantMessage`의 `ReasoningPart`로 텍스트 및 도구 호출 앞에 위치하며 `getReasoning()`으로 반환됩니다.
  `getText()`는 최종 답변만 반환합니다.
  메시지가 대화 히스토리로 다시 전송될 때 추론 내용도 함께 포함됩니다.
- 스트림에서 추론은 텍스트 청크와 분리된 `ReasoningPart` 청크로 도착하므로, `ChatClient`와 `MessageAggregator`가 이를 콘텐츠와 구분하여 유지합니다.
- 네이티브 사용량(native usage)에는 추론에 소비된 완성 토큰 수가 보고됩니다.
  [사용량 및 응답 메타데이터](#usage-metadata)를 참고하세요.

```java
ChatResponse response = chatModel.call(new Prompt("How many r's are in strawberry?",
    JinferChatOptions.builder().maxReasoningTokens(512).build()));

AssistantMessage message = response.getResult().getOutput();
String reasoning = message.getReasoning().stream()
    .map(ReasoningPart::text)
    .collect(Collectors.joining());
String answer = message.getText();
```

추론을 지원하는 템플릿의 경우 `thinking(false)`를 사용하여 비활성화하고, 항상 추론하는 모델의 경우 `maxReasoningTokens`를 사용하여 제한합니다.

`ChatClient.stream().content()`는 답변 텍스트만 반환합니다.
스트리밍되는 동안 추론 과정을 표시하려면 각 청크에서 `getReasoning()`을 읽어옵니다.

```java
Flux<String> reasoning = chatClient.prompt("How many r's are in strawberry?")
    .stream()
    .chatResponse()
    .filter(r -> r.getResult() != null)
    .flatMapIterable(r -> r.getResult().getOutput().getReasoning())
    .map(ReasoningPart::text);
```

## 대화 메모리 {#_conversation_memory}

스타터는 Spring AI의 [세션 메모리](../../../memory/session/index.md)를 구성합니다.
자동 구성된 `SessionService` 빈에 세션 어드바이저를 한 번 등록하고, 호출할 때마다 세션 이름을 지정하세요.

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt("My name is Ada.")
    .advisors(SessionAdvisors.session("s1"))
    .call()
    .content();

String name = chatClient.prompt("What is my name?")
    .advisors(SessionAdvisors.session("s1"))
    .call()
    .content();
```

응답은 추론 및 도구 호출을 포함하여 생성된 그대로 세션에 저장됩니다.
따라서 해당 상태가 메모리에 보존되는 `spring.ai.jinfer.chat.retained-sessions` 개수 내에 유지되는 한, 후속 턴은 보존된 대화 상태를 확장하고 새로운 메시지만 처리합니다.
[컴팩션(Compaction)](../../../memory/session/compaction.md)은 대화의 시작 부분을 재작성하므로, 컴팩션 이후의 턴은 보존된 상태를 재사용하지 않습니다.

## 멀티모달 {#_multimodal}

로드된 모델이 해당 입력 유형을 지원하는 경우, jinfer는 Spring AI의 `Media` 타입을 통해 이미지, 오디오 및 비디오를 수락합니다.
llama.cpp의 `mmproj` 규칙에 따라 멀티모달 모델은 프로젝터를 `media` 컴패니언으로 구성해야 합니다.

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-VL-3B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM2.5-VL-3B-GGUF/mmproj-LFM2.5-VL-3B-Q8_0.gguf
```

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Describe this image in one sentence."))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png"))))
    .build();

String description = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();
```

```java [media(…)]
String description = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Describe this image in one sentence.")
                .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
    .call()
    .content();
```

:::

미디어는 로컬에서 디코딩되어 모델 임베딩으로 변환됩니다.
jinfer는 추론 중에 네트워크를 통해 미디어를 가져오지 않습니다.
이미지와 오디오는 `PATH`에 `ffmpeg`가 있는 경우 이를 사용해 디코딩되며, 그렇지 않은 경우 지원 형식이 더 제한적인 JDK의 ImageIO 및 `javax.sound`를 사용하여 디코딩됩니다(예: MP3에는 `ffmpeg`가 필요함).
오디오는 항상 16 kHz 모노 PCM으로 디코딩됩니다.
비디오는 반드시 `file:` URI를 사용하는 `new Media(mimeType, uri)`로 전달되어야 합니다. 인라인 비디오 바이트 및 원격 URL은 거부됩니다.
비디오 프레임은 `ffmpeg`를 통해 샘플링됩니다.
기본 설정은 비디오 전체에서 32개 프레임을 균일하게 샘플링합니다.
프레임 선택 방식을 변경하려면 `VideoSampler` 빈을 선언하세요.

Gemma 4는 이미지, 오디오 및 비디오 입력을 지원합니다.
LFM3-Omni는 이미지 및 오디오 입력을 지원합니다.
LFM2.5-VL, LFM3-VL, Qwen 3.5 및 Ternary Bonsai 2는 이미지 입력을 지원합니다.

## 음성 응답 {#spoken-replies}

프로젝터가 `media` 컴패니언으로 구성된 LFM3-Omni는 음성으로 응답할 수 있습니다.
`outputModalities` 옵션으로 이를 제어합니다. 설정하지 않으면 텍스트 전용, `TEXT` 및 `AUDIO`는 스크립트와 함께 음성 응답, `AUDIO` 단독은 스크립트 없이 음성으로만 응답합니다.
프롬프트가 아닌 이 옵션에 의해 결정됩니다.
음성은 스크립트 옆에 `audio/wav` 타입의 `MediaPart`로 포함되며, `call`에서는 전체가 한 번에 반환되고 `stream`에서는 발화 구간당 하나의 파트로 반환됩니다.

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM3-Omni-2B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM3-Omni-2B-GGUF/mmproj-LFM3-Omni-2B-F16.gguf
        output-modalities: text,audio
```

```java
ChatResponse response = chatModel.call(new Prompt(List.of(
    new SystemMessage("Respond with interleaved text and audio."),
    new UserMessage("What is the capital of France?"))));

AssistantMessage reply = response.getResult().getOutput();
String transcript = reply.getText();
for (MessagePart part : reply.getParts()) {
    if (part instanceof MediaPart speech) {
        Files.write(Path.of("reply.wav"), speech.media().getDataAsByteArray());
    }
}
```

시스템 메시지는 짧은 구어체 답변을 유도하는 LiquidAI의 음성 채팅 프롬프트입니다.
이 프롬프트 자체가 음성을 켜는 것은 아니며, 이 프롬프트 하에서 텍스트 전용 응답은 문장 중간에 끊길 수 있으므로 음성 응답 요청 시에만 함께 전송하세요.

`Modality`는 `com.qxotic.jinfer.chat.Modality`입니다.
요청의 `JinferChatOptions`에 동일한 옵션을 설정하여 해당 요청에 대해서만 음성을 켜거나 끌 수 있습니다.
음성 응답은 추론을 수행하지 않으므로 오디오를 허용하면 `thinking`이 꺼집니다.
음성 응답은 도구나 문법을 사용할 수 없으며, 이러한 요청은 `IllegalArgumentException`과 함께 실패합니다.
음성을 지원하지 않는 모델은 `TEXT`와 `AUDIO`가 설정된 경우 텍스트로 응답하며, `AUDIO` 단독 요청은 거부합니다.
스트림에서 오디오 청크는 집계되지 않습니다. `ChatClient.stream().content()`는 스크립트를 반환하고, `ChatModel.stream`의 구독자는 각각 독립된 WAV 클립인 오디오 파트를 수집합니다.

## 프롬프트 캐싱 {#prompt-caching}

jinfer는 이전에 계산된 모델 상태(KV 캐시)를 세 가지 방식으로 재사용합니다.

- **공유 접두사 (Shared prefixes).** `withCachedPrompt(messages, tools)`는 긴 시스템 프롬프트, 도구 정의 또는 퓨샷(few-shot) 예제와 같은 고정 접두사가 포함된 모델의 뷰를 반환합니다.
  접두사는 한 번 처리되며, 해당 뷰를 통한 모든 요청은 저장된 상태에서 시작합니다.
- **대화 재사용 (Conversation reuse).** `spring.ai.jinfer.chat.retained-sessions`는 완료된 대화를 메모리에 보존하므로 후속 턴에서는 새로운 메시지만 처리합니다.
- **영속적 캐시 (Persistent caches).** `saveCachedPrompts(path)`는 정의된 접두사를 `.jkv` 파일로 작성합니다.
  다른 프로세스에서 `spring.ai.jinfer.chat.prompt-cache`(또는 빌더의 `promptCache(path)`)를 사용하여 해당 파일을 로드하고 접두사 처리를 완전히 건너뛸 수 있습니다.

```java
List<Message> instructions = List.of(new SystemMessage(
    "You are a support assistant for AcmeCloud. Answer in one sentence."));

JinferChatModel support = jinferChatModel.withCachedPrompt(instructions, List.of());
support.call("How do I reset my password?"); // 지침이 이미 캐시에 존재함

jinferChatModel.saveCachedPrompts(Path.of("personas.jkv"));
```

캐싱은 출력을 변경하지 않습니다. 캐시된 요청은 캐시되지 않은 요청과 정확히 동일한 토큰을 생성합니다.
뷰는 기본 모델의 수명 주기를 공유하므로 뷰가 아닌 기본 모델을 닫아야 합니다.
캐시가 사용된 경우 재사용된 토큰 수는 `Usage.getCacheReadInputTokens()`에 보고됩니다.

## 투기적 디코딩 (Speculative Decoding) {#_speculative_decoding}

Gemma 4 및 Qwen 3.5와 같이 드래프트 헤드가 함께 제공되는 모델은 이를 투기적 디코딩에 활용할 수 있습니다.
투기적 디코딩은 기본적으로 꺼져 있으며, 켜려면 `spring.ai.jinfer.chat.speculation-depth`를 설정하세요.
Gemma 4의 경우 드래프트 헤드를 `speculation` 컴패니언으로 추가 구성해야 합니다.

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: unsloth/gemma-4-E2B-it-GGUF:Q8_0
        companions:
          speculation: unsloth/gemma-4-E2B-it-GGUF/MTP/mtp-gemma-4-E2B-it-Q8_0.gguf
        speculation-depth: 4
```

속도 향상은 드래프트 헤드가 텍스트를 얼마나 잘 예측하는지에 따라 달라집니다.
jinfer가 16코어 CPU에서 Gemma 4 E2B를 측정한 결과 목록 생성 시 약 2.0배, 코드 생성 시 약 1.7배 빨라졌으나, 일반 산문에서는 오히려 0.9배로 느려졌습니다.
사용자 고유의 워크로드에서 성능 향상을 직접 확인해 보세요.
네이티브 사용량에는 생성된(drafted) 토큰 수와 채택된(accepted) 토큰 수가 보고됩니다.

## 사용량 및 응답 메타데이터 {#usage-metadata}

`ChatResponse` 메타데이터에는 다음이 포함됩니다.

- 추정치가 아닌 모델의 실제 토크나이저로 계산된 `Usage.getPromptTokens()` 및 `getCompletionTokens()`.
- 캐시에서 복원된 프롬프트 토큰 수인 `Usage.getCacheReadInputTokens()`.
  캐시를 사용하지 않은 요청의 경우 `null`입니다.
- 프롬프트 및 디코딩 시간(`promptNanos`, `predictedNanos`), 추론 토큰 수(`reasoningTokens`), 프롬프트를 제공한 캐시 티어(`servedFrom`), 투기적 디코딩 카운터(`speculatedDrafted`, `speculatedAccepted`, `speculatedForwards`)가 포함된 `JinferChatModel.JinferUsage` 레코드인 `Usage.getNativeUsage()`.
- `prompt-eval-duration` 및 `eval-duration` 메타데이터 항목.
- `stop`, `length`, `tool_calls` 또는 `other` 중 하나의 종료 사유(finish reason).

## 관측 가능성 (Observability) {#_observability}

`JinferChatModel`은 `jinfer` 제공자 이름을 사용하여 Spring AI의 표준 채팅 모델 관측 데이터를 기록합니다.
자동 구성은 애플리케이션의 `ObservationRegistry` 및 선택적 `ChatModelObservationConvention` 빈을 사용합니다.
[Chat Model observability](../../../observability/index.md#_chat_model)를 참고하세요.

## 동시성 및 리소스 {#_concurrency_and_resources}

`JinferChatModel` 인스턴스는 요청을 한 번에 하나씩 처리합니다. 동시 요청은 공정 큐(fair queue)에서 대기합니다.
병렬 처리를 위해서는 코드가 관리하는 아레나(arena)에 `com.qxotic.jinfer.chat.Models.load(path, arena)`를 사용하여 가중치를 한 번 로드하고, `model(loaded)`를 사용하여 파이프라인당 하나의 `JinferChatModel`을 빌드하세요.
각 모델은 가중치만 공유하고 그 외의 것은 공유하지 않으며, 각각 하나의 추가 컨텍스트 비용이 발생합니다.
아레나를 닫기 전에 모델들을 먼저 닫으세요.

모델은 가중치, 최대 `retained-sessions`개의 대화 상태, 그리고 최대 2 GiB의 KV 블록 캐시를 메모리에 유지합니다.
이에 맞게 JVM 호스트의 크기를 산정하세요.
`close()`는 진행 중인 요청이 완료될 때까지 블로킹된 후 네이티브 메모리를 해제합니다.

## 컨트롤러 예제 {#_sample_controller}

Java 25 및 Spring Boot 4.2를 사용하여 [start.spring.io](https://start.spring.io/)에서 새 Spring Boot 프로젝트를 생성하고, [자동 구성](#_auto_configuration)에 설명된 의존성을 추가하고, [JVM 옵션](#_jvm_options)에 설명된 플래그를 전달한 다음, [채팅 프로퍼티](#_chat_properties)에 나온 대로 `application.yaml`에서 모델을 구성합니다.

```java
@RestController
class ChatController {

    private final ChatClient chatClient;

    ChatController(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @GetMapping("/ai/generate")
    String generate(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).call().content();
    }

    @GetMapping(value = "/ai/generateStream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    Flux<String> generateStream(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성 없이 jinfer를 사용하려면 스타터 대신 코어 통합 모듈과 `ChatClient` API를 사용하세요.

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-client-chat</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai'
    implementation 'org.springframework.ai:spring-ai-client-chat'
}
```

:::

[자동 구성](#_auto_configuration)에 설명된 BOM 및 모델 패밀리 의존성은 그대로 유지합니다.

```java
try (var chatModel = JinferChatModel.builder()
        .model("LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0")   // 또는 .modelPath(Path.of("model.gguf"))
        .contextCapacity(8192)
        .options(JinferChatOptions.builder().maxTokens(512).build())
        .build()) {

    ChatResponse response = chatModel.call(new Prompt("What is the capital of France?"));

    // 또는 스트리밍 응답 사용
    chatModel.stream(new Prompt("Write a haiku about rivers."))
        .doOnNext(r -> System.out.print(r.getResult().getOutput().getText()))
        .blockLast();
}
```

모델을 직접 빌드하는 경우 애플리케이션이 모델을 소유하게 되므로 try-with-resources를 사용하거나 애플리케이션 종료 시 닫아주어야 합니다.
컴패니언은 `companion(capability, ref)` 또는 `companionPath(capability, path)`를 통해 구성합니다.

## 관련 페이지 {#_related_pages}

- [Quixotic AI Embeddings and Reranking](./embeddings.md)
- [Quixotic AI Decision Models](./decision.md)
- [Quixotic AI Text-to-Speech](./speech.md)
- [Quixotic AI Transcriptions](./transcription.md)
- [Chat Model API](../../../models/chat.md)
- [예제: 단일 JVM 환경의 로컬 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)
- [예제: 자체 개선(self-refine) 어드바이저의 로컬 문법 제한 판정기(judge)](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-judge-advisor)