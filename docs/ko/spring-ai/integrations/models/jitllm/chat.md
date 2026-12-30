# jitLLM Chat

[jitLLM](https://github.com/beehive-lab/jitllm)은 애플리케이션의 JVM 내부에서 CPU를 사용하거나, [TornadoVM](https://github.com/beehive-lab/TornadoVM)을 통해 GPU(CUDA, OpenCL 또는 Metal)에서 GGUF 모델을 실행합니다.
별도의 추론 서버, Docker 컨테이너 또는 Python 런타임을 사용하지 않습니다. 모델은 로컬 파일에서 로드되거나 한 번 다운로드되어 캐시되며, 생성 작업은 애플리케이션의 JVM 내부에서 이루어집니다.

Spring AI 애플리케이션은 Spring AI의 `ChatModel` 및 `StreamingChatModel` 인터페이스를 구현하는 `JitLlmChatModel`을 통해 jitLLM을 사용합니다.

::: info
jitLLM Spring AI 연동은 jitLLM 프로젝트에서 관리하는 외부 모듈이며, Spring AI 리포지토리의 일부가 아닙니다.
해당 아티팩트는 각 jitLLM 릴리스와 함께 `io.github.beehive-lab` 그룹으로 Maven Central에 배포됩니다.
최신 세부 정보는 [jitLLM Spring AI README](https://github.com/beehive-lab/jitllm/tree/main/spring-ai)를 참고하세요.
:::

## 필수 조건 (Prerequisites) {#_prerequisites}

- **Java 21 이상:** jitLLM은 인큐베이팅(incubating) 단계의 Vector API를 사용하므로, 이를 실행하는 모든 JVM에 `--add-modules jdk.incubator.vector` 플래그가 필요하며, JDK 21의 경우 `--enable-preview` 플래그도 필요합니다.
- **Spring Boot 4.2 및 Spring AI 2.1:** 연동 기능이 처음 포함된 릴리스인 jitLLM `3.1.1`은 Spring Boot `4.2.0` 및 Spring AI `2.1.0`을 기반으로 빌드 및 테스트되었습니다.
- **GGUF 모델:** Llama 3, Mistral, Qwen 2.5 및 3, Phi-3, IBM Granite, Gemma 4 또는 DeepSeek-R1-Distill 등 jitLLM이 지원하는 계열의 GGUF 모델(FP16, Q8_0 또는 Q4_0).
- **GPU 전용 요구사항:** 사용하는 JDK 라인 및 GPU 백엔드에 맞는 [TornadoVM SDK](https://www.tornadovm.org/downloads)가 필요하며, SDKMAN!(`sdk install tornadovm`)을 통해서도 설치할 수 있습니다.

API 키나 외부 서비스는 필요하지 않습니다.

각 jitLLM 릴리스는 두 가지 JDK 라인으로 제공됩니다. JDK 22 이상을 위한 `<version>-jdk22plus`와 JDK 21을 위한 `<version>-jdk21`입니다.
모든 jitLLM 아티팩트에 동일한 접미사를 사용해야 합니다. 각 라인은 동일한 라인의 jitLLM 버전에 의존합니다.

## 자동 구성 (Auto-configuration) {#_auto_configuration}

jitLLM Spring Boot 스타터는 챗 모델에 대한 자동 구성을 제공합니다.
Spring AI BOM을 가져온(import) 후 스타터를 추가하세요.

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
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>io.github.beehive-lab</groupId>
        <artifactId>jitllm-spring-ai-spring-boot-starter</artifactId>
        <version>3.1.1-jdk22plus</version> <!-- JDK 21의 경우 3.1.1-jdk21 -->
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.1.0')
    implementation 'io.github.beehive-lab:jitllm-spring-ai-spring-boot-starter:3.1.1-jdk22plus'
}
```

:::

스타터는 `spring-ai-client-chat`과 `ChatClient.Builder`, 도구 호출(tool calling), 대화 메모리(chat memory)를 위한 자동 구성도 함께 가져옵니다.

jitLLM은 TornadoVM을 TornadoVM SDK에 위임하며, SDK는 `tornado` 런처를 통해 모듈 경로에 배치됩니다.
jitLLM의 CPU 경로는 여전히 TornadoVM의 배열 타입을 사용하므로, SDK 없이 CPU에서 실행되는 애플리케이션에는 jitLLM이 빌드된 대상 TornadoVM 릴리스의 `tornado-api`를 `runtime` 스코프로 추가해야 합니다.

```xml
<dependency>
    <groupId>io.github.beehive-lab</groupId>
    <artifactId>tornado-api</artifactId>
    <version>8.2.0-jdk22plus</version> <!-- JDK 21의 경우 8.2.0-jdk21 -->
    <scope>runtime</scope>
</dependency>
```

애플리케이션이 TornadoVM을 통해 실행될 때는 SDK가 이미 이를 제공하므로 위 의존성을 추가하지 마세요.

::: tip
[start.spring.io](https://start.spring.io)에서 생성한 Spring Boot 프로젝트의 경우, Java 21 이상 및 Spring Boot 4.2를 선택하고 Spring AI 모델 스타터는 추가하지 마세요.
jitLLM은 해당 사이트에 등록되어 있지 않으므로, 위의 의존성을 직접 추가해야 합니다.
:::

### 챗 속성 (Chat Properties) {#_chat_properties}

::: info
챗 자동 구성은 `spring.ai.jitllm.chat.model-path` 또는 `spring.ai.jitllm.chat.model-url`이 설정되어 있고, `spring.ai.model.chat`이 `jitllm`이거나 설정되지 않았을 때 활성화됩니다.

이를 비활성화하려면 `spring.ai.model.chat`을 다른 값(예: `none`)으로 설정하세요.
:::

`spring.ai.jitllm.chat` 접두사는 jitLLM 챗 모델을 위한 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.chat | 챗 제공자(provider)를 선택합니다. `jitllm`으로 설정하세요. | - |
| spring.ai.jitllm.chat.model-path | 로드할 GGUF 모델 파일입니다. 이 값 또는 `model-url`을 설정하세요. | - |
| spring.ai.jitllm.chat.model-url | 캐시 디렉터리로 한 번 다운로드할 GGUF 모델입니다. `https` URL이거나 Hugging Face 리포지토리의 `main` 브랜치에 있는 파일의 경우 `hf://<owner>/<repository>/<file>.gguf` 형식으로 지정합니다. 이 값 또는 `model-path`를 설정하세요. | - |
| spring.ai.jitllm.chat.cache-directory | 다운로드한 모델이 보관되는 경로입니다. | `~/.cache/jitllm/models` |
| spring.ai.jitllm.chat.hugging-face-token | 게이트(gated) 또는 프라이빗 모델을 위한 Hugging Face 액세스 토큰입니다. `hf://` 형식의 `model-url`을 사용할 때 Hugging Face로만 전송됩니다. | - |
| spring.ai.jitllm.chat.thinking | Qwen 3와 같이 추론(reasoning) 단계가 있는 모델의 사용 여부입니다. `default`(모델 자체 동작), `enabled`, `disabled` 중 선택할 수 있습니다. 해당 제어를 지원하지 않는 모델의 경우 `enabled` 및 `disabled` 설정 시 오류가 발생합니다. | `default` |
| spring.ai.jitllm.chat.model-name | 응답 메타데이터에 보고되는 모델 이름입니다. | 모델 파일 이름 |
| spring.ai.jitllm.chat.on-gpu | TornadoVM을 통해 GPU에서 실행할지 여부입니다. JVM은 `-Duse.tornadovm=true`와 함께 TornadoVM을 통해 시작되어야 합니다. 백엔드는 SDK가 제공하는 것이 사용됩니다. | `false` |
| spring.ai.jitllm.chat.context-length | 할당할 컨텍스트 길이(토큰 단위)입니다. `0`은 모델 자체 설정을 사용합니다. | `0` |
| spring.ai.jitllm.chat.max-tokens | 생성할 최대 토큰 수입니다. | `512` |
| spring.ai.jitllm.chat.temperature | 샘플링 온도(temperature)입니다. | `0.1` |
| spring.ai.jitllm.chat.top-p | Nucleus 샘플링 확률 질량입니다. | `0.95` |
| spring.ai.jitllm.chat.seed | 샘플링 시드(seed)입니다. | - |
| spring.ai.jitllm.chat.stop-sequences | 출력에 나타나면 생성을 중단하는 시퀀스입니다. | - |

`topK`, `frequencyPenalty`, `presencePenalty`는 `ChatOptions`에서 허용되지만 무시됩니다. jitLLM의 샘플러는 이를 지원하지 않습니다.

::: tip
샘플링 관련 프로퍼티(`max-tokens`, `temperature`, `top-p`, `seed`, `stop-sequences`)는 `JitLlmChatOptions`를 사용하여 요청별로 재정의할 수 있습니다.
그 외 프로퍼티는 모델이 로드될 때 고정됩니다.
:::

## 모델 다운로드 {#_downloading_models}

로컬 파일 대신 다운로드할 모델을 지정할 수 있습니다.

```properties
spring.ai.jitllm.chat.model-url=hf://unsloth/Qwen3-0.6B-GGUF/Qwen3-0.6B-Q8_0.gguf
```

파일은 시작 시 `<cache-directory>/<owner>/<repository>/<file>`(`https` URL의 경우 `<cache-directory>/<host>/<path>`) 경로로 다운로드되며, 이후 시작할 때는 캐시된 복사본을 사용합니다.
다운로드는 임시로 `.part` 파일에 작성되며, 완료된 후에만 제 위치로 이동됩니다.

## 런타임 옵션 {#chat-options}

`JitLlmChatOptions`는 요청별 옵션을 제공합니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        JitLlmChatOptions.builder()
            .temperature(0.4)
            .maxTokens(256)
        .build()
    ));
```

## 도구 호출 (Tool Calling) {#_tool_calling}

jitLLM은 모델 자체의 챗 템플릿을 사용하여 도구를 제공하고 모델이 수행하는 호출을 파싱하며, Spring AI가 이를 실행합니다. 자세한 내용은 [도구 호출 (Tool Calling)](../../../tools/index.md)을 참고하세요.
이 연동 모듈은 Spring AI의 공유 `ToolCallingAdvisor` 테스트 스위트를 실행하며, Qwen3.8-27B는 `call` 및 `stream`을 통해 이 테스트를 모두 통과했습니다.
더 작은 모델도 도구를 호출할 수 있지만, 한 턴에 여러 도구를 호출하거나 직접 채워야 하는 도구 스키마를 다룰 때는 안정성이 떨어질 수 있습니다.
도구 호출을 사용하려면 Llama 3, Qwen 3, Gemma 4, IBM Granite, LFM2와 같이 이를 지원하는 대화 포맷이 필요합니다.
Mistral 및 Phi-3는 지원하지 않으므로, 이들 모델에 도구를 제공하는 요청은 `UnsupportedOperationException`과 함께 실패합니다. `JitLlmChatModel.supportsToolCalling()`을 통해 모델의 지원 여부를 확인할 수 있습니다.
강제 도구 선택(Forced tool choice) 및 JSON 응답 형식과 결합된 도구는 지원되지 않습니다.
요청에서 도구를 제공하는 경우, 스트리밍 호출은 생성이 끝난 후에만 호출 내용을 알 수 있으므로 단일 청크(chunk)로 응답을 반환합니다.

## 추론 (Reasoning/Thinking) {#_reasoning_thinking}

Qwen 3와 같은 추론 모델의 경우, `<think>` 블록의 내용은 답변에서 제외되고 어시스턴트 메시지의 `ReasoningPart`로 반환됩니다.

- `getReasoning()`은 추론 내용을 반환하고, `getText()`는 최종 답변만 반환합니다.
- 스트림(stream)에서는 추론 내용이 텍스트 없이 `ReasoningPart`만 포함된 독립적인 청크로 전달되므로, `ChatClient.stream().content()`는 답변만 반환하고 `MessageAggregator`는 추론 내용을 답변과 별도로 유지합니다.

```java
AssistantMessage message = chatModel.call(new Prompt("How many r's are in strawberry?"))
    .getResult().getOutput();
String reasoning = message.getReasoning().stream()
    .map(ReasoningPart::text)
    .collect(Collectors.joining());
String answer = message.getText();
```

추론 단계를 건너뛰려면 `spring.ai.jitllm.chat.thinking=disabled`로 설정하세요. 이를 통해 소요되는 토큰과 시간을 절약할 수 있습니다.
jitLLM은 추론 모드를 모델 구성으로 취급하므로 요청별이 아닌 모델이 로드될 때 설정됩니다.

::: info
추론 과정도 `max-tokens` 한도에 포함됩니다.
기본값인 512를 사용할 경우, 추론 모델이 전체 예산을 '생각'하는 데 다 써버리고 종료 사유(finish reason)가 `LENGTH`인 빈 답변을 반환할 수 있으며, 이는 특히 구조화된 출력(structured output)을 깨뜨릴 수 있습니다.
`max-tokens` 값을 늘리거나(Qwen 3의 경우 2048 권장) thinking 모드를 비활성화하세요.
:::

## GPU에서 실행하기 {#_running_on_a_gpu}

`spring.ai.jitllm.chat.on-gpu=true`로 설정하고 TornadoVM 런처를 통해 애플리케이션을 시작하세요.

```bash
tornado --jvm="-Duse.tornadovm=true --add-modules jdk.incubator.vector -Dtornado.device.memory=8GB" \
  -cp "target/classes:$(cat cp.txt)" com.example.Application
```

응답 메타데이터에는 `on-gpu` 여부와 프롬프트 및 생성된 토큰 처리 속도가 보고됩니다.

GPU에 로드하기 전에 모델의 디바이스 메모리 요구량이 메타데이터를 기반으로 예측되어 로그에 기록되며, TornadoVM의 메모리 예산인 `-Dtornado.device.memory`와 비교됩니다. 예측된 메모리 초과 시 경고로 로깅됩니다.
디바이스 메모리가 부족한 모델은 시작 시점이나, 런타임에 실행 계획을 수립하는 백엔드의 경우 첫 번째 요청 시에 무엇을 변경해야 하는지(더 큰 메모리 예산, 더 짧은 컨텍스트, 더 작거나 더 많이 양자화된 모델)를 명시하는 `IllegalStateException`과 함께 실패합니다.

::: info
JVM당 하나의 GPU 모델만 로드하세요. GPU 모델을 닫으면 동일한 JVM 내의 다른 GPU 모델이 계속 사용 중인 TornadoVM 상태까지 초기화됩니다.
:::

## 수동 구성 (Manual Configuration) {#_manual_configuration}

Spring Boot 자동 구성 없이 jitLLM을 사용하려면 스타터를 코어 연동 모듈 및 `ChatClient` API로 교체하세요.

::: code-group

```xml [Maven]
<dependency>
    <groupId>io.github.beehive-lab</groupId>
    <artifactId>jitllm-spring-ai</artifactId>
    <version>3.1.1-jdk22plus</version> <!-- JDK 21의 경우 3.1.1-jdk21 -->
</dependency>
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-client-chat</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'io.github.beehive-lab:jitllm-spring-ai:3.1.1-jdk22plus'
    implementation 'org.springframework.ai:spring-ai-client-chat'
}
```

:::

`JitLlmChatModel`은 빌드될 때 모델을 로드합니다.
모델을 직접 빌드할 경우 애플리케이션이 모델의 라이프사이클을 소유하므로, try-with-resources 구문을 사용하거나 애플리케이션 종료 시 닫아주어야(close) 합니다.

```java
try (JitLlmChatModel chatModel = JitLlmChatModel.builder()
        .modelPath(Path.of("/models/Qwen3-0.6B-F16.gguf"))
        .onGpu(true)
        .defaultOptions(JitLlmChatOptions.builder().temperature(0.2).build())
        .build()) {
    String answer = ChatClient.create(chatModel).prompt("Tell me a joke").call().content();
}
```

## 관련 페이지 {#_related_pages}

- [Chat Model API](../../../models/chat.md)
- [도구 호출 (Tool Calling)](../../../tools/index.md)
- [jitLLM Spring AI README](https://github.com/beehive-lab/jitllm/tree/main/spring-ai)