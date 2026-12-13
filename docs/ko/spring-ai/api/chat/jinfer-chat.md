# Qxotic jinfer Chat

[jinfer](https://qxotic.ai/jinfer)("JVM inference")는 [Qxotic AI](https://qxotic.ai) 프로젝트에서 개발한 순수 JVM(pure-JVM) 추론 엔진입니다.
애플리케이션의 JVM 내부에서 GGUF 모델을 실행합니다.
별도의 추론 서버, Docker 컨테이너, Python 런타임, ONNX 런타임 또는 HTTP 호출을 사용하지 않습니다.
모델은 처음 사용할 때 Hugging Face에서 다운로드되어 로컬에 캐시됩니다.
그 이후에는 추론이 사용자 머신에서 전적으로 실행됩니다.

Spring AI 애플리케이션은 Spring AI의 `ChatModel` 및 `StreamingChatModel` 인터페이스를 구현하는 `JinferChatModel`을 통해 jinfer를 사용합니다.

::: info
jinfer Spring AI 통합은 Spring AI 저장소의 일부가 아니며, Qxotic AI 프로젝트에서 유지 관리하는 외부 모듈입니다.
아티팩트는 Maven Central의 `com.qxotic` 그룹으로 배포됩니다.
최신 세부 정보는 [jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)를 참고하세요.
:::

## 필수 조건(Prerequisites) {#_prerequisites}

- **Java 25 이상.** jinfer는 Foreign Function &amp; Memory API 및 인큐베이팅 중인 Vector API를 사용합니다.
- **JVM 플래그.** jinfer를 실행하는 모든 JVM에는 다음 옵션이 필요합니다.

  ```text
  --add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED
  ```

- **Spring Boot 4.1 및 Spring AI 2.0.** jinfer `0.3.1`은 Spring Boot `4.1.1` 및 Spring AI `2.0.1`을 기반으로 빌드되고 테스트되었습니다.

API 키나 외부 서비스는 필요하지 않습니다.

### 지원되는 모델 패밀리 {#_supported_model_families}

jinfer는 GGUF 체크포인트를 로드합니다. 각 모델 아키텍처는 별도의 아티팩트로 제공되며, `jinfer-models-all`은 이들 모두를 번들로 제공합니다.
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

chat, vision(이미지 및 동영상), audio, speculative decoding(MTP)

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

chat, vision, embeddings, reranking

</td>
<td>

`jinfer-lfm2`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3.5+

</td>
<td>

chat, vision, speculative decoding(MTP)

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

embeddings, reranking

</td>
<td>

`jinfer-qwen3`

</td>
</tr>
<tr>
<td>

OpenAI gpt-oss

</td>
<td>

chat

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

chat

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

chat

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

chat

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

chat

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

chat

</td>
<td>

`jinfer-bailingmoe3`

</td>
</tr>
</tbody>
</table>

지원되는 양자화(quantization) 형식은 `Q4_0`, `Q4_1`, `Q5_0`, `Q5_1`, `Q4_K`, `Q5_K`, `Q6_K`, `Q8_0`, `MXFP4`, `NVFP4`, `Q1_0`, `TQ1_0`, `TQ2_0`이며, dense 포맷인 `F32`, `F16`, `BF16`도 지원합니다.
jinfer는 품질과 속도의 균형을 위해 `Q8_0`을 권장합니다.

### 모델 참조(Model References) {#_model_references}

모델은 로컬 `.gguf` 경로나 다음과 같은 형식의 모델 참조로 구성됩니다.

```text
[provider.com/]owner/repository[@revision][/path][:quant]
```

예를 들면 다음과 같습니다.

- `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`은 Hugging Face 저장소에서 `Q8_0` 파일을 선택합니다.
- `unsloth/gemma-4-E2B-it-GGUF/mmproj-F32.gguf`는 저장소 내의 특정 파일 하나를 선택합니다.
- `modelscope.cn/Qwen/Qwen3-0.6B-GGUF:Q8_0`은 다른 제공자에서 파일을 선택합니다.

원격 참조는 애플리케이션 컨텍스트가 시작될 때 확인(resolve)되며, 아직 캐시되지 않은 경우 다운로드됩니다.
따라서 모델 이름에 오타가 있으면 첫 번째 요청 시점이 아닌 시작(startup) 시점에 실패합니다.
다운로드된 모델은 `~/Library/Caches/jinfer`(macOS), `~/.cache/jinfer`(Linux) 또는 `%LOCALAPPDATA%\jinfer`(Windows)에 캐시됩니다.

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

모델 캐시 디렉터리를 재정의(override)합니다.

</td>
</tr>
<tr>
<td>

`JINFER_OFFLINE=1`

</td>
<td>

이미 캐시된 모델만 사용하며 새로 다운로드하지 않습니다.

</td>
</tr>
</tbody>
</table>

## 자동 구성(Auto-configuration) {#_auto_configuration}

jinfer Spring Boot 스타터는 chat, embedding, reranking, text-to-speech, transcription 모델에 대한 자동 구성을 제공합니다.
Spring AI 및 jinfer BOM을 가져온 다음, 스타터와 최소 하나 이상의 모델 패밀리를 추가하세요.

::: code-group

```xml [Maven]
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.0.1</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
        <dependency>
            <groupId>com.qxotic</groupId>
            <artifactId>jinfer-bom</artifactId>
            <version>0.3.1</version>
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
    <!-- 또는 jinfer-lfm2, jinfer-qwen35, jinfer-gemma4 등 단일 패밀리 추가 -->
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-models-all</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.0.1')
    implementation platform('com.qxotic:jinfer-bom:0.3.1')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-models-all'
}
```

:::

또한 이 스타터는 `spring-ai-client-chat`, `spring-ai-rag`와 `ChatClient.Builder`, 도구 호출(tool calling), `ChatMemory`에 대한 자동 구성도 함께 가져옵니다.

::: tip
[start.spring.io](https://start.spring.io)에서 생성한 Spring Boot 프로젝트의 경우, Java 25를 선택하고 Spring AI 모델 스타터를 추가하지 마세요. jinfer는 해당 목록에 없으므로 위의 의존성을 직접 추가해야 합니다.
:::

### 선택적 행렬 곱셈 백엔드 {#_optional_matrix_multiplication_backends}

추론 속도를 높여주는 두 가지 선택적 런타임 아티팩트가 있습니다.

- `jam-native`는 수작업으로 튜닝된 네이티브 SIMD 커널을 제공합니다.
- `jam-vector`는 Vector API 기반의 순수 Java 구현을 제공합니다.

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

두 아티팩트가 모두 존재하면 jinfer는 네이티브 백엔드를 사용하고, 실패 시 Vector API 백엔드로 폴백합니다.
둘 다 없는 경우 내장 커널을 사용합니다.

### JVM 옵션 {#_jvm_options}

`spring-boot:run`에 jinfer JVM 플래그를 전달하세요.
또한 JIT 컴파일러를 제한하여 추론을 눈에 띄게 느려지게 만드는 최적화 실행(optimized launch)을 비활성화하세요.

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

`java -jar`, 테스트를 위한 `maven-surefire-plugin`의 `<argLine>`, IDE 실행 구성에도 동일한 플래그를 전달하세요.

### Chat 프로퍼티 {#_chat_properties}

::: info
Chat 자동 구성은 다음 두 가지 경우 중 하나에 활성화됩니다.

- `spring.ai.model.chat=jinfer`가 설정된 경우. 이때 `spring.ai.jinfer.chat.model`이 누락되면 시작 오류로 보고됩니다.
- `spring.ai.model.chat`이 전혀 설정되지 않았고, `spring.ai.jinfer.chat.model`이 설정된 경우.

이를 비활성화하려면 `spring.ai.model.chat`을 다른 값(예: `none`)으로 설정하세요.
:::

`spring.ai.jinfer.chat` 접두사는 jinfer chat 모델의 프로퍼티 접두사입니다.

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

Chat 제공자를 선택합니다. `jinfer`로 설정하세요.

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

**필수.** 로컬 GGUF 경로 또는 모델 참조(예: `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`). URL은 허용되지 않습니다. 파일을 먼저 다운로드한 후 로컬 경로를 구성하세요.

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

경로 또는 모델 참조로 제공되는 기능별 보조 파일입니다. 멀티모달 프로젝터(`mmproj`)에는 `media`를, 드래프트 헤드(draft head)에는 `speculation`을 사용하세요.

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

대화 컨텍스트의 상한선(토큰 수 단위)입니다. `0`은 모델의 최대 컨텍스트 길이를 사용합니다. 모델의 최대값을 초과하는 값은 시작 시 실패합니다.

</td>
<td>

`4096`(또는 모델의 최대값이 더 작은 경우 해당 값)

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.retained-sessions

</td>
<td>

메모리에 유지되는 완료된 대화 상태의 수입니다. 그중 하나를 확장하는 후속 요청은 전체 히스토리를 다시 처리하는 대신 해당 상태를 재사용합니다. `0`은 아무것도 유지하지 않습니다.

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

샘플링 온도입니다. `0`은 탐욕적 디코딩(greedy decoding)을 수행합니다.

</td>
<td>

해당 모델 권장값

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

해당 모델 권장값

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-k

</td>
<td>

Top-k 컷오프입니다. `0`은 비활성화합니다.

</td>
<td>

해당 모델 권장값

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.min-p

</td>
<td>

가장 가능성이 높은 토큰에 대한 상대적인 최소 토큰 확률로, `[0, 1]` 범위입니다.

</td>
<td>

해당 모델 권장값, 없는 경우 `0.05`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.max-tokens

</td>
<td>

최대 생성 토큰 수입니다. 설정하지 않으면 컨텍스트 크기만 응답을 제한합니다.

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

샘플링 시드입니다. 샘플링 재현성을 확보하려면 이 값을 설정하세요.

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

모델의 추론(reasoning) 기능을 켜거나 끕니다. 추론 기능이 없는 템플릿은 이를 무시합니다. 항상 추론을 수행하는 모델은 `false`를 거부합니다.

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

추론에 사용할 최대 토큰 수입니다. `-1`은 제한을 해제합니다.

</td>
<td>

모델 패밀리의 정책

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

문단 나눔(paragraph break)

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.timeout

</td>
<td>

단일 생성에 대한 실시간(wall-clock) 시간 제한입니다(예: `30s`).

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.speculation-depth

</td>
<td>

추측 디코딩(speculative decoding)을 위한 검증 단계당 드래프트 토큰 수입니다. `0`은 비활성화합니다. `speculation` 컴패니언이 구성된 경우에만 적용됩니다.

</td>
<td>

엔진 기본값

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.jinfer.chat` 접두사가 붙은 모든 샘플링 프로퍼티는 `Prompt` 호출 시 요청별 [런타임 옵션](#chat-options)을 추가하여 런타임에 재정의할 수 있습니다.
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

Spring은 `JinferChatModel` 빈을 생성하고 애플리케이션 종료 시 이를 닫아(close) 모델 가중치를 해제합니다.

## 런타임 옵션 {#chat-options}

`JinferChatOptions` 클래스는 요청에 대한 생성 옵션을 보관합니다.
시작 시 `spring.ai.jinfer.chat` 프로퍼티로부터 빌드된 옵션이 기본값이 됩니다.
요청과 함께 전달된 옵션은 이를 재정의합니다.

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

표준 Spring AI `ChatOptions`.

</td>
</tr>
<tr>
<td>

`toolCallbacks`, `toolContext`

</td>
<td>

표준 Spring AI 도구 호출 옵션.

</td>
</tr>
<tr>
<td>

`seed`

</td>
<td>

샘플링 시드.

</td>
</tr>
<tr>
<td>

`minP`

</td>
<td>

Min-p 컷오프.

</td>
</tr>
<tr>
<td>

`thinking`

</td>
<td>

추론 기능 활성화/비활성화.

</td>
</tr>
<tr>
<td>

`maxReasoningTokens`

</td>
<td>

최대 추론 토큰 수. `-1`은 제한을 해제합니다.

</td>
</tr>
<tr>
<td>

`reasoningCutoffMessage`

</td>
<td>

추론 한도에 도달했을 때 삽입되는 텍스트.

</td>
</tr>
<tr>
<td>

`timeout`

</td>
<td>

생성 시간 제한.

</td>
</tr>
<tr>
<td>

`outputSchema`

</td>
<td>

응답이 따라야 하는 JSON 스키마. jinfer는 토큰을 샘플링하는 동안 이를 강제합니다. [구조화된 출력](#structured-output)을 참고하세요.

</td>
</tr>
<tr>
<td>

`grammar`

</td>
<td>

응답이 따라야 하는 원시(raw) [GBNF 문법](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md). `outputSchema`와 함께 사용할 수 없습니다.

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
- 로드된 모델과 다른 요청별 `model`은 실패합니다. 각 `JinferChatModel` 인스턴스는 하나의 GGUF 파일에 바인딩됩니다.
- 범위를 벗어난 샘플링 값은 해당 옵션 이름을 명시하는 메시지와 함께 실패합니다.

## 도구 호출(Tool Calling) {#_tool_calling}

`JinferChatModel`은 블로킹 및 스트리밍 도구 호출을 모두 지원합니다.
모델이 도구 호출을 요청하면 Spring AI의 `ToolCallingAdvisor`가 이를 실행하고 결과를 다시 전송합니다.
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

jinfer는 [도구 검색 도구(Tool Search Tool)](../tools/tool-search-tool.md) 어드바이저와도 함께 작동합니다.
이를 사용하려면 `VectorStore` 기반 도구 색인 뒤에 jinfer 임베딩 모델을 구성하세요.

::: tip
소형 모델은 도구를 얼마나 안정적으로 호출하는지에 있어 편차가 큽니다.
다단계 도구 루프에서는 `LiquidAI/LFM2.5-8B-A1B-GGUF:Q8_0`(약 10억 개의 활성 매개변수를 가진 전문가 혼합(MoE) 모델)의 성능이 우수합니다.
온도를 `0.0`으로 설정하면 루프의 반복 재현성이 높아집니다.
:::

대부분의 애플리케이션에서는 [도구 호출](../tools.md)에 설명된 대로 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하세요.
루프를 직접 제어하려면 [ChatModel 도구 호출](../tools/chatmodel-tool-calling.md)을 참고하세요.

## 구조화된 출력(Structured Output) {#structured-output}

`JinferChatOptions`는 `StructuredOutputChatOptions`를 구현하므로 jinfer는 [네이티브 구조화된 출력](../structured-output/native.md)을 지원합니다.
jinfer는 JSON 스키마를 문법으로 컴파일하고 샘플링 중에 이를 위반하는 모든 토큰을 마스킹합니다.
따라서 토큰 한도나 취소로 인해 응답이 조기 중단되지 않는 한 출력은 항상 파싱 가능하며 스키마와 일치합니다.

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
`useProviderStructuredOutput`을 사용할 때는 작업과 기대하는 필드를 직접 설명하세요.
`useProviderStructuredOutput`을 사용하지 않으면 Spring AI의 기본 `BeanOutputConverter`가 프롬프트에 형식 지침을 대신 추가하며, 출력은 문법 제약을 받지 않습니다.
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

Qwen 3.5, gpt-oss, Nemotron-H와 같이 답변 전에 추론을 수행하는 모델의 경우, jinfer는 추론 내용을 답변과 별도로 보관합니다.

- 블로킹 호출에서는 추론 텍스트가 `AssistantMessage` 메타데이터의 `thinking` 키 아래에 저장됩니다. 해당 메시지가 대화 히스토리로 다시 전송될 때 추론 내용이 다시 포함됩니다.
- 스트림에서 추론 청크는 `isThought` 메타데이터 플래그로 표시되므로 개별적으로 표시하거나 건너뛸 수 있습니다.
- 네이티브 사용량 통계는 추론에 사용된 생성 토큰 수를 보고합니다. [사용량 및 응답 메타데이터](#usage-metadata)를 참고하세요.

```java
ChatResponse response = chatModel.call(new Prompt("How many r's are in strawberry?",
    JinferChatOptions.builder().maxReasoningTokens(512).build()));

AssistantMessage message = response.getResult().getOutput();
String reasoning = (String) message.getMetadata().get("thinking");
String answer = message.getText();
```

이를 지원하는 템플릿의 경우 `thinking(false)`를 사용하여 추론을 끄고, 항상 추론하는 모델의 경우 `maxReasoningTokens`를 사용하여 제한하세요.

::: warning
`ChatClient.stream().content()`는 추론 청크를 포함한 모든 청크의 텍스트를 반환합니다.
추론 모델을 사용할 때는 대신 `chatResponse()`를 스트리밍하고 `isThought`로 표시된 청크를 건너뛰거나, 추론 기능을 비활성화하세요.
:::

```java
Flux<String> answerOnly = chatClient.prompt("How many r's are in strawberry?")
    .stream()
    .chatResponse()
    .filter(r -> r.getResult() != null
            && !Boolean.TRUE.equals(r.getResult().getOutput().getMetadata().get("isThought")))
    .map(r -> r.getResult().getOutput().getText())
    .filter(StringUtils::hasLength);
```

## 멀티모달(Multimodal) {#_multimodal}

jinfer는 로드된 모델이 해당 입력 유형을 지원하는 경우 Spring AI의 `Media` 타입을 통해 이미지, 오디오, 비디오를 수락합니다.
llama.cpp `mmproj` 규약에 따라, 멀티모달 모델은 프로젝터를 `media` 컴패니언으로 구성해야 합니다.

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-VL-3B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM2.5-VL-3B-GGUF/mmproj-LFM2.5-VL-3B-Q8_0.gguf
```

```java
String description = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Describe this image in one sentence.")
                .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
    .call()
    .content();
```

미디어는 로컬에서 디코딩되어 모델 임베딩으로 변환됩니다.
jinfer는 추론 중에 네트워크를 통해 미디어를 가져오지 않습니다.
이미지는 플랫폼 이미지 API를 사용하여 디코딩됩니다.
오디오는 `javax.sound`를 사용하여 16 kHz 모노 PCM으로 디코딩되며, MP3와 같이 읽을 수 없는 형식의 경우 `PATH`에 있는 `ffmpeg`로 폴백합니다.
비디오 프레임은 `ffmpeg`를 통해 샘플링됩니다. 프레임 선택 방식을 변경하려면 `VideoSampler` 빈을 선언하세요. 기본값은 프레임을 균등하게 샘플링합니다.

Gemma 4는 이미지, 오디오, 비디오 입력을 지원합니다. LFM 2.5-VL 및 Qwen 3.5는 이미지 입력을 지원합니다.

## 프롬프트 캐싱(Prompt Caching) {#prompt-caching}

jinfer는 이전에 계산된 모델 상태(KV 캐시)를 세 가지 방식으로 재사용합니다.

- **공유 접두사(Shared prefixes).** `withCachedPrompt(messages, tools)`는 긴 시스템 프롬프트, 도구 정의, few-shot 예제와 같이 고정된 접두사가 포함된 모델의 뷰를 반환합니다. 접두사는 한 번만 처리되며, 해당 뷰를 통한 모든 요청은 저장된 상태에서 시작합니다.
- **대화 재사용(Conversation reuse).** `spring.ai.jinfer.chat.retained-sessions`는 완료된 대화를 메모리에 유지하므로 후속 턴에서는 새로운 메시지만 처리합니다.
- **영구 캐시(Persistent caches).** `saveCachedPrompts(path)`는 정의된 접두사를 `.jkv` 파일에 작성합니다. 다른 프로세스에서 `spring.ai.jinfer.chat.prompt-cache`(또는 빌더의 `promptCache(path)`)를 사용하여 해당 파일을 로드하고 접두사 처리를 완전히 건너뛸 수 있습니다.

```java
List<Message> instructions = List.of(new SystemMessage(
    "You are a support assistant for AcmeCloud. Answer in one sentence."));

JinferChatModel support = jinferChatModel.withCachedPrompt(instructions, List.of());
support.call("How do I reset my password?"); // 지침은 이미 캐시에 존재함

jinferChatModel.saveCachedPrompts(Path.of("personas.jkv"));
```

캐싱은 출력을 변경하지 않습니다. 캐시된 요청은 캐시되지 않은 요청과 정확히 동일한 토큰을 생성합니다.
뷰는 기본 모델의 수명 주기를 공유하므로 뷰가 아닌 기본 모델을 닫아야 합니다.
캐시가 사용되면 재사용된 토큰 수가 `Usage.getCacheReadInputTokens()`에 보고됩니다.

## 추측 디코딩(Speculative Decoding) {#_speculative_decoding}

Gemma 4 및 Qwen 3.5와 같이 드래프트 헤드(draft head)와 함께 제공되는 모델은 이를 추측 디코딩에 사용할 수 있습니다.
드래프트 헤드를 `speculation` 컴패니언으로 구성하세요.

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: unsloth/gemma-4-E2B-it-GGUF:Q8_0
        companions:
          speculation: unsloth/gemma-4-E2B-it-GGUF/MTP/mtp-gemma-4-E2B-it-Q8_0.gguf
```

속도 향상은 모델이 아닌 드래프트 헤드가 텍스트를 얼마나 잘 예측하는지에 따라 달라집니다.
jinfer가 16코어 CPU에서 Gemma 4 E2B를 측정한 결과, 목록의 경우 약 2.0배, 코드의 경우 1.7배, 일반 텍스트(산문)의 경우 0.9배로 나타났습니다.
실제 워크로드에서 성능 향상을 확인해 보세요. 네이티브 사용량 통계는 드래프트된 토큰 수와 수락된 토큰 수를 보고합니다.

## 사용량 및 응답 메타데이터 {#usage-metadata}

`ChatResponse` 메타데이터에는 다음이 포함됩니다.

- 추정치가 아닌 모델의 실제 토크나이저로 계산된 `Usage.getPromptTokens()` 및 `getCompletionTokens()`.
- 캐시에서 복원된 프롬프트 토큰 수인 `Usage.getCacheReadInputTokens()`. 캐시를 사용하지 않은 요청의 경우 `null`입니다.
- 프롬프트 및 디코드 타이밍, 추론 토큰 수, 프롬프트를 제공한 캐시 계층, 추측 디코딩 카운터를 포함하는 `JinferChatModel.JinferUsage` 레코드인 `Usage.getNativeUsage()`.
- `prompt-eval-duration` 및 `eval-duration` 메타데이터 항목.
- `stop`, `length`, `tool_calls` 또는 `other` 종료 사유(finish reason).

## 관측 가능성(Observability) {#_observability}

`JinferChatModel`은 `jinfer` 제공자 이름을 사용하여 Spring AI의 표준 chat 모델 관측(observations)을 기록합니다.
자동 구성은 애플리케이션의 `ObservationRegistry`와 선택적 `ChatModelObservationConvention` 빈을 사용합니다.
[관측 가능성](../../observability/index.md)을 참고하세요.

## 동시성 및 리소스 {#_concurrency_and_resources}

`JinferChatModel` 인스턴스는 한 번에 하나의 요청만 처리합니다. 동시 요청은 공정한 큐(fair queue)에서 대기합니다.
병렬 처리를 위해서는 코드가 관리하는 아레나에 가중치를 직접 로드(`Models.load(path, arena)`)하고, `model(loaded)`을 사용하여 모델을 빌드하세요.
그런 다음 `fork()`를 사용하여 추가 파이프라인을 생성합니다.
각 포크에는 가중치의 복사본이 추가로 필요하지 않고 하나의 추가 컨텍스트 비용만 발생합니다.
자동 구성된 빈을 포함하여 자체적으로 가중치를 로드한 모델은 포크할 수 없습니다.

모델은 가중치, 최대 `retained-sessions`개의 대화 상태, 최대 2GiB의 KV 블록 캐시를 메모리에 보관합니다.
이에 맞게 JVM 호스트의 크기를 조정하세요.
`close()`는 진행 중인 요청이 완료될 때까지 블록된 후 네이티브 메모리를 해제합니다.

## 샘플 컨트롤러 {#_sample_controller}

Java 25로 새 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고, [자동 구성](#_auto_configuration)에 설명된 의존성을 추가한 후, [Chat 프로퍼티](#_chat_properties)에 표시된 대로 `application.yaml`에서 모델을 구성하세요.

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

Spring Boot 자동 구성 없이 jinfer를 사용하려면 스타터를 코어 통합 및 `ChatClient` API로 대체하세요.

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

[자동 구성](#_auto_configuration)에 설명된 BOM 및 모델 패밀리 의존성은 유지해야 합니다.

```java
try (var chatModel = JinferChatModel.builder()
        .model("LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0")   // 또는 .modelPath(Path.of("model.gguf"))
        .contextCapacity(8192)
        .options(JinferChatOptions.builder().maxTokens(512).build())
        .build()) {

    ChatResponse response = chatModel.call(new Prompt("What is the capital of France?"));

    // 또는 스트리밍 응답 사용 시
    Flux<ChatResponse> stream = chatModel.stream(new Prompt("Write a haiku about rivers."));
}
```

모델을 직접 빌드하는 경우 애플리케이션이 모델을 소유하므로, try-with-resources를 사용하거나 애플리케이션 종료 시 명시적으로 닫아주어야 합니다.
컴패니언은 `companion(capability, ref)` 또는 `companionPath(capability, path)`를 사용하여 구성할 수 있습니다.

## 관련 페이지 {#_related_pages}

- [Qxotic jinfer 임베딩 및 리랭킹](../embeddings/jinfer-embeddings.md)
- [Qxotic jinfer 텍스트 음성 변환 (Text-to-Speech)](../audio/speech/jinfer-speech.md)
- [Qxotic jinfer 오디오 텍스트 변환 (Transcription)](../audio/transcriptions/jinfer-transcriptions.md)
- [예제: 단일 JVM 내 로컬 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)
- [예제: 자가 개선(self-refine) 어드바이저의 로컬 문법 제약 판정기](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-judge-advisor)