# Ollama Chat

[Ollama](https://ollama.ai/)를 사용하면 로컬에서 다양한 대규모 언어 모델(LLM, Large Language Model)을 실행하고 텍스트를 생성할 수 있습니다.
Spring AI는 `OllamaChatModel` API를 통해 Ollama 채팅 완성(Chat Completion) 기능을 지원합니다.

::: tip
Ollama는 OpenAI API와 호환되는 엔드포인트도 제공합니다.
[OpenAI API 호환성](#_openai_api_compatibility) 섹션에서 [Spring AI OpenAI](./openai-chat.md)를 사용하여 Ollama 서버에 연결하는 방법을 설명합니다.
:::

## 필수 조건 {#_prerequisites}

먼저 Ollama 인스턴스에 접근할 수 있어야 합니다. 다음과 같은 몇 가지 옵션이 있습니다.

- 로컬 머신에 [Ollama 다운로드 및 설치](https://ollama.com/download)
- [Testcontainers를 통한 Ollama 설정 및 실행](../testcontainers.md)

애플리케이션에서 사용하려는 모델은 [Ollama 모델 라이브러리](https://ollama.com/library)에서 풀(pull)할 수 있습니다.

```shellscript
ollama pull <model-name>
```

또한 수천 개의 무료 [GGUF Hugging Face 모델](https://huggingface.co/models?library=gguf&amp;sort=trending)을 풀할 수도 있습니다.

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

또는 필요한 모델을 자동으로 다운로드하는 옵션을 활성화할 수도 있습니다: [모델 자동 풀(Auto-pulling Models)](#auto-pulling-models).

## 자동 구성(Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중대한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 안내(upgrade notes)](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 Ollama 채팅 연동을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가하세요.

::: code-group

```xml [Maven]
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### 기본 속성 {#_base_properties}

`spring.ai.ollama` 접두사는 Ollama 연결을 구성하기 위한 속성 접두사입니다.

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

spring.ai.ollama.base-url

</td>
<td>

Ollama API 서버가 실행 중인 기본 URL(Base URL)입니다.

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

다음은 Ollama 연동 초기화 및 [모델 자동 풀](#auto-pulling-models)을 위한 속성입니다.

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

spring.ai.ollama.init.pull-model-strategy

</td>
<td>

시작 시점에 모델을 풀할지 여부 및 방법입니다.

</td>
<td>

`never`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.timeout

</td>
<td>

모델 풀 작업을 기다리는 대기 시간입니다.

</td>
<td>

`5m`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.max-retries

</td>
<td>

모델 풀 작업의 최대 재시도 횟수입니다.

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.chat.include

</td>
<td>

초기화 작업에 이 유형의 모델을 포함할지 여부입니다.

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.chat.additional-models

</td>
<td>

기본 속성을 통해 구성된 모델 외에 추가로 초기화할 모델 목록입니다.

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 채팅 속성 {#_chat_properties}

::: info
채팅 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.chat` 접두사를 사용하는 최상위 속성을 통해 구성됩니다.

활성화하려면: spring.ai.model.chat=ollama (기본적으로 활성화되어 있음)

비활성화하려면: spring.ai.model.chat=none (또는 ollama와 일치하지 않는 임의의 값)

이 변경 사항은 여러 모델 구성을 허용하기 위해 적용되었습니다.
:::

`spring.ai.ollama.chat` 접두사는 Ollama 채팅 모델을 구성하는 속성 접두사입니다.
여기에는 `model`, `keep-alive`, `format`과 같은 Ollama 요청(고급) 매개변수뿐만 아니라 Ollama 모델 `options` 속성이 포함됩니다.

다음은 Ollama 채팅 모델에 대한 고급 요청 매개변수입니다.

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

spring.ai.ollama.chat.enabled (제거되었으며 더 이상 유효하지 않음)

</td>
<td>

Ollama 채팅 모델을 활성화합니다.

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.model.chat

</td>
<td>

Ollama 채팅 모델을 활성화합니다.

</td>
<td>

ollama

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.model

</td>
<td>

사용할 [지원 모델](https://github.com/ollama/ollama?tab=readme-ov-file#model-library)의 이름입니다.

</td>
<td>

mistral

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.format

</td>
<td>

응답을 반환할 형식입니다. `"json"`(임의의 JSON 구조) 또는 JSON Schema 객체(강제된 구조)를 허용합니다. 자세한 내용은 [구조화된 출력(Structured Outputs)](#_structured_outputs)을 참조하세요.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.keep_alive

</td>
<td>

요청 후 모델이 메모리에 로드된 상태로 유지되는 시간을 제어합니다.

</td>
<td>

5m

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.think

</td>
<td>

모델이 최종 답변 전에 추론 과정(reasoning trace)을 출력할지 여부를 제어합니다.

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

나머지 `options` 속성들은 [Ollama 유효한 매개변수 및 값](https://github.com/ollama/ollama/blob/main/docs/modelfile.md#valid-parameters-and-values)과 [Ollama Types](https://github.com/ollama/ollama/blob/main/api/types.go)를 기반으로 합니다. 기본값은 [Ollama Types 기본값](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364)을 따릅니다.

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

spring.ai.ollama.chat.numa

</td>
<td>

NUMA 사용 여부입니다.

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-ctx

</td>
<td>

다음 토큰을 생성하는 데 사용되는 컨텍스트 윈도우 크기를 설정합니다.

</td>
<td>

2048

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-batch

</td>
<td>

프롬프트 처리 최대 배치 크기입니다.

</td>
<td>

512

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-gpu

</td>
<td>

GPU로 전송할 레이어 수입니다. macOS에서는 Metal 지원을 활성화하기 위해 기본값이 1이고, 비활성화하려면 0입니다. 여기서 1은 NumGPU를 동적으로 설정해야 함을 나타냅니다.

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.main-gpu

</td>
<td>

다중 GPU를 사용할 때, 모든 GPU에 걸쳐 계산을 분할하는 오버헤드가 가치가 없는 작은 텐서에 사용할 GPU를 제어합니다. 해당 GPU는 임시 결과를 위한 스크래치 버퍼를 저장하기 위해 약간 더 많은 VRAM을 사용합니다.

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.low-vram

</td>
<td>

-

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.f16-kv

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.logits-all

</td>
<td>

마지막 토큰뿐만 아니라 모든 토큰에 대한 로짓(logits)을 반환합니다. 완성이 logprobs를 반환하도록 하려면 이 값이 true여야 합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.vocab-only

</td>
<td>

가중치 없이 어휘(vocabulary)만 로드합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.use-mmap

</td>
<td>

기본적으로 모델은 메모리에 매핑(mmap)되어, 시스템이 필요에 따라 모델의 필수 부분만 로드할 수 있도록 합니다. 그러나 모델이 전체 RAM 크기보다 크거나 시스템의 사용 가능한 메모리가 부족한 경우 mmap을 사용하면 페이지 아웃 위험이 증가하여 성능에 부정적인 영향을 미칠 수 있습니다. mmap을 비활성화하면 로드 시간이 느려지지만 mlock을 사용하지 않는 경우 페이지 아웃을 줄일 수 있습니다. 모델이 전체 RAM 용량보다 큰 경우 mmap을 끄면 모델이 전혀 로드되지 않을 수 있습니다.

</td>
<td>

null

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.use-mlock

</td>
<td>

모델을 메모리에 잠가 메모리 매핑 시 스왑 아웃(swapped out)되는 것을 방지합니다. 이렇게 하면 성능이 향상될 수 있지만, 실행에 더 많은 RAM이 필요하고 모델이 RAM에 로드될 때 로드 시간이 느려질 수 있어 메모리 매핑의 일부 이점을 포기하게 됩니다.

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-thread

</td>
<td>

연산 중에 사용할 스레드 수를 설정합니다. 기본적으로 Ollama는 최적의 성능을 위해 이를 감지합니다. 이 값을 시스템의 물리적 CPU 코어 수(논리 코어 수가 아님)로 설정하는 것이 좋습니다. 0 = 런타임이 결정하도록 함

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-keep

</td>
<td>

-

</td>
<td>

4

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.seed

</td>
<td>

생성에 사용할 난수 시드를 설정합니다. 특정 숫자로 설정하면 동일한 프롬프트에 대해 모델이 동일한 텍스트를 생성합니다.

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-predict

</td>
<td>

텍스트 생성 시 예측할 최대 토큰 수입니다. (-1 = 무한 생성, -2 = 컨텍스트 채우기)

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.top-k

</td>
<td>

말이 안 되는 텍스트가 생성될 확률을 줄입니다. 값이 높을수록(예: 100) 더 다양한 답변을 제공하고, 값이 낮을수록(예: 10) 더 보수적입니다.

</td>
<td>

40

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.top-p

</td>
<td>

top-k와 함께 작동합니다. 높은 값(예: 0.95)은 더 다양한 텍스트로 이어지며, 낮은 값(예: 0.5)은 더 집중되고 보수적인 텍스트를 생성합니다.

</td>
<td>

0.9

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.min-p

</td>
<td>

top_p의 대안으로, 품질과 다양성의 균형을 맞추는 것을 목표로 합니다. 매개변수 p는 가장 가능성이 높은 토큰의 확률에 비례하여 고려할 토큰의 최소 확률을 나타냅니다. 예를 들어 p=0.05이고 가장 가능성이 높은 토큰의 확률이 0.9인 경우, 값이 0.045 미만인 로짓은 필터링됩니다.

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.tfs-z

</td>
<td>

출력에서 덜 가능성 있는 토큰의 영향을 줄이기 위해 테일 프리 샘플링(Tail-free sampling)이 사용됩니다. 값이 높을수록(예: 2.0) 영향이 더 줄어들고, 값 1.0은 이 설정을 비활성화합니다.

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.typical-p

</td>
<td>

-

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.repeat-last-n

</td>
<td>

반복을 방지하기 위해 모델이 되돌아볼 범위를 설정합니다. (기본값: 64, 0 = 비활성화, -1 = num_ctx)

</td>
<td>

64

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.temperature

</td>
<td>

모델의 온도(temperature)입니다. 온도를 높이면 모델이 더 창의적으로 답변합니다.

</td>
<td>

0.8

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.repeat-penalty

</td>
<td>

반복에 대한 페널티 강도를 설정합니다. 높은 값(예: 1.5)은 반복에 대해 더 강하게 페널티를 부여하고, 낮은 값(예: 0.9)은 더 관대해집니다.

</td>
<td>

1.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.presence-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.frequency-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat

</td>
<td>

퍼플렉서티(perplexity)를 제어하기 위해 Mirostat 샘플링을 활성화합니다. (기본값: 0, 0 = 비활성화, 1 = Mirostat, 2 = Mirostat 2.0)

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat-tau

</td>
<td>

출력의 일관성과 다양성 사이의 균형을 제어합니다. 값이 낮을수록 더 집중되고 일관된 텍스트가 생성됩니다.

</td>
<td>

5.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat-eta

</td>
<td>

생성된 텍스트의 피드백에 알고리즘이 얼마나 빠르게 반응하는지에 영향을 미칩니다. 학습률이 낮을수록 조정 속도가 느려지고, 높을수록 알고리즘의 반응성이 높아집니다.

</td>
<td>

0.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.penalize-newline

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.stop

</td>
<td>

사용할 정지 시퀀스를 설정합니다. 이 패턴이 감지되면 LLM은 텍스트 생성을 중단하고 반환합니다. modelfile에 여러 개의 개별 정지 매개변수를 지정하여 여러 정지 패턴을 설정할 수 있습니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.tool-callbacks

</td>
<td>

ChatModel에 등록할 도구 콜백(Tool Callbacks)입니다.

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.ollama.chat` 접두사가 붙은 모든 속성은 `Prompt` 호출에 요청별 [런타임 옵션(Runtime Options)](#chat-options)을 추가하여 런타임에 재정의(override)할 수 있습니다.
:::

## 런타임 옵션 {#chat-options}

[OllamaChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) 클래스는 사용할 모델, 온도, 사고 모드(thinking mode) 등과 같은 모델 구성을 제공합니다.

::: warning
`OllamaOptions` 클래스는 지원 중단(deprecated)되었습니다. 채팅 모델에는 `OllamaChatOptions`를, 임베딩 모델에는 `OllamaEmbeddingOptions`를 대신 사용하세요. 새로운 클래스는 타입 안전하며 모델에 특화된 구성 옵션을 제공합니다.
:::

시작 시 기본 옵션은 `OllamaChatModel(api, options)` 생성자 또는 `spring.ai.ollama.chat.*` 속성을 통해 구성할 수 있습니다.

런타임에는 `Prompt` 호출에 요청별 새 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 모델과 온도를 재정의하려면 다음과 같이 합니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_1)
            .temperature(0.4)
            .build()
    ));
```

::: tip
모델 전용 [OllamaChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) 외에도, [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java)로 생성된 범용 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 인스턴스를 사용할 수 있습니다.
:::

## 모델 자동 풀(Auto-pulling Models) {#auto-pulling-models}

Spring AI Ollama는 Ollama 인스턴스에 모델이 없는 경우 자동으로 풀할 수 있습니다.
이 기능은 새로운 환경에 애플리케이션을 배포할 때뿐만 아니라 개발 및 테스트 시 매우 유용합니다.

::: tip
수천 개의 무료 [GGUF Hugging Face 모델](https://huggingface.co/models?library=gguf&amp;sort=trending)을 이름으로 직접 풀할 수도 있습니다.
:::

모델 풀링 전략에는 세 가지가 있습니다.

- `always` (`PullModelStrategy.ALWAYS`에 정의됨): 이미 사용 가능한 상태여도 항상 모델을 풀합니다. 최신 버전의 모델을 사용하고 있는지 확인할 때 유용합니다.
- `when_missing` (`PullModelStrategy.WHEN_MISSING`에 정의됨): 아직 사용 가능하지 않은 경우에만 모델을 풀합니다. 이로 인해 모델의 이전 버전을 사용할 수도 있습니다.
- `never` (`PullModelStrategy.NEVER`에 정의됨): 모델을 자동으로 풀하지 않습니다.

::: danger
모델 다운로드 중 지연이 발생할 수 있으므로 프로덕션 환경에서는 자동 풀을 권장하지 않습니다. 대신 필요한 모델을 사전에 검토하고 미리 다운로드하는 것을 고려하세요.
:::

구성 속성 및 기본 옵션을 통해 정의된 모든 모델은 시작 시 자동으로 풀될 수 있습니다.
구성 속성을 사용하여 풀 전략, 타임아웃 및 최대 재시도 횟수를 구성할 수 있습니다.

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        timeout: 60s
        max-retries: 1
```

::: danger
지정된 모든 모델이 Ollama에서 사용 가능해질 때까지 애플리케이션 초기화가 완료되지 않습니다. 모델 크기와 인터넷 연결 속도에 따라 애플리케이션 시작 시간이 크게 느려질 수 있습니다.
:::

런타임에 동적으로 사용되는 모델의 경우 유용하게 시작 시 추가 모델을 초기화할 수 있습니다.

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          additional-models:
            - llama3.2
            - qwen2.5
```

풀링 전략을 특정 유형의 모델에만 적용하려는 경우, 초기화 작업에서 채팅 모델을 제외할 수 있습니다.

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          include: false
```

이 구성은 채팅 모델을 제외한 모든 모델에 풀링 전략을 적용합니다.

## 도구 호출(Tool Calling) {#_tool_calling}

`OllamaChatModel`은 도구 호출을 지원합니다. 모델은 도구 실행을 요청할 수 있지만 직접 도구를 실행하지는 않으며, Spring AI가 실행을 처리합니다.

::: tip
도구 호출을 사용하려면 Ollama 0.2.8 이상이 필요하며, 스트리밍 모드에서 사용하려면 Ollama 0.4.6 이상이 필요합니다.
:::

대부분의 애플리케이션에서는 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하는 것이 좋습니다 — [도구 호출(Tool Calling)](../tools.md)을 참조하세요. 루프를 직접 제어하는 저수준 제어가 필요한 경우 [ChatModel Tool Calling](../tools/chatmodel-tool-calling.md)을 참조하세요.

## 사고 모드 (추론) {#_thinking_mode_reasoning}

Ollama는 최종 답변을 제공하기 전에 내부 추론 과정을 출력할 수 있는 추론 모델을 위한 사고 모드(Thinking Mode)를 지원합니다. 이 기능은 Qwen3, DeepSeek-v3.1, DeepSeek R1 및 GPT-OSS와 같은 모델에서 사용할 수 있습니다.

::: tip
사고 모드는 모델의 추론 과정을 이해하는 데 도움이 되며 복잡한 문제에 대한 응답 품질을 향상시킬 수 있습니다.
:::

::: warning
**기본 동작 (Ollama 0.12+)**: 추론 가능 모델(`qwen3:*-thinking`, `deepseek-r1`, `deepseek-v3.1` 등)은 think 옵션이 명시적으로 설정되지 않은 경우 **기본적으로 사고 모드를 자동 활성화**합니다. 표준 모델(`qwen2.5:*`, `llama3.2` 등)은 기본적으로 사고 모드를 활성화하지 않습니다. 이 동작을 명시적으로 제어하려면 `.enableThinking()` 또는 `.disableThinking()`을 사용하세요.
:::

### 사고 모드 활성화 {#_enabling_thinking_mode}

대부분의 모델(Qwen3, DeepSeek-v3.1, DeepSeek R1)은 단순한 불리언(boolean) 활성화/비활성화를 지원합니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "How many letter 'r' are in the word 'strawberry'?",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

// 추론 과정 접근
String thinking = response.getResult().getMetadata().get("thinking");
String answer = response.getResult().getOutput().getText();
```

사고 모드를 명시적으로 비활성화할 수도 있습니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What is 2+2?",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .disableThinking()
            .build()
    ));
```

### 사고 수준 (GPT-OSS 전용) {#_thinking_levels_gpt_oss_only}

GPT-OSS 모델은 불리언 값 대신 명시적인 사고 수준(thinking levels)을 요구합니다.

```java
// 낮은 사고 수준
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate a short headline",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkLow()
            .build()
    ));

// 중간 사고 수준
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this dataset",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkMedium()
            .build()
    ));

// 높은 사고 수준
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex problem",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkHigh()
            .build()
    ));
```

### 사고 내용 접근 {#_accessing_thinking_content}

사고 내용은 응답 메타데이터에서 확인할 수 있습니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Calculate 17 × 23",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .enableThinking()
            .build()
    ));

// 추론 과정 가져오기
String thinking = response.getResult().getMetadata().get("thinking");
System.out.println("Reasoning: " + thinking);
// 출력: "17 × 20 = 340, 17 × 3 = 51, 340 + 51 = 391"

// 최종 답변 가져오기
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
// 출력: "The answer is 391"
```

### 사고 모드를 사용한 스트리밍 {#_streaming_with_thinking}

사고 모드는 스트리밍 응답에서도 작동합니다.

```java
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt(
        "Explain quantum entanglement",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

stream.subscribe(response -> {
    String thinking = response.getResult().getMetadata().get("thinking");
    String content = response.getResult().getOutput().getText();

    if (thinking != null && !thinking.isEmpty()) {
        System.out.println("[Thinking] " + thinking);
    }
    if (content != null && !content.isEmpty()) {
        System.out.println("[Response] " + content);
    }
});
```

::: info
사고 모드가 비활성화되어 있거나 설정되지 않은 경우 `thinking` 메타데이터 필드는 null이거나 비어 있습니다.
:::

## 멀티모달 (Multimodal) {#_multimodal}

멀티모달리티(Multimodality)는 텍스트, 이미지, 오디오 및 기타 데이터 형식을 포함한 다양한 소스의 정보를 동시에 이해하고 처리하는 모델의 능력을 의미합니다.

멀티모달을 지원하는 Ollama 제공 모델로는 [LLaVA](https://ollama.com/library/llava) 및 [BakLLaVA](https://ollama.com/library/bakllava) 등이 있습니다([전체 목록](https://ollama.com/search?c=vision) 참조).
자세한 내용은 [LLaVA: Large Language and Vision Assistant](https://llava-vl.github.io/)를 참조하세요.

Ollama [Message API](https://github.com/ollama/ollama/blob/main/docs/api.md#parameters-1)는 메시지와 함께 base64로 인코딩된 이미지 목록을 포함할 수 있는 "images" 매개변수를 제공합니다.

Spring AI의 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 인터페이스는 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
이 타입은 메시지의 미디어 첨부 파일과 관련된 데이터 및 세부 정보를 캡슐화하며, 원시 미디어 데이터에 Spring의 `org.springframework.util.MimeType`과 `org.springframework.core.io.Resource`를 사용합니다.

아래는 [OllamaChatModelMultimodalIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/test/java/org/springframework/ai/ollama/OllamaChatModelMultimodalIT.java)에서 발췌한 간단한 코드 예제로, 사용자의 텍스트와 이미지를 결합하는 방법을 보여줍니다.

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OllamaChatOptions.builder().model(OllamaModel.LLAVA)).build());
```

이 예제는 모델이 `multimodal.test.png` 이미지를 입력으로 받는 모습을 보여줍니다.

![Multimodal Test Image](/spring-ai/multimodal.test.png)

"Explain what do you see on this picture?"라는 텍스트 메시지와 함께 전달되어 다음과 같은 응답을 생성합니다.

```text
The image shows a small metal basket filled with ripe bananas and red apples. The basket is placed on a surface,
which appears to be a table or countertop, as there's a hint of what seems like a kitchen cabinet or drawer in
the background. There's also a gold-colored ring visible behind the basket, which could indicate that this
photo was taken in an area with metallic decorations or fixtures. The overall setting suggests a home environment
where fruits are being displayed, possibly for convenience or aesthetic purposes.
```

## 구조화된 출력 (Structured Outputs) {#_structured_outputs}

Ollama는 모델이 사용자가 제공한 `JSON Schema`를 엄격하게 준수하는 응답을 생성하도록 보장하는 커스텀 [구조화된 출력(Structured Outputs)](https://ollama.com/blog/structured-outputs) API를 제공합니다.
기존 Spring AI의 모델 중립적인 [구조화된 출력(Structured Output)](../structured-output.md) 외에도, 이러한 API를 통해 향상된 제어와 정밀성을 제공합니다.

### 구조화된 출력을 위한 두 가지 모드 {#_two_modes_for_structured_output}

Ollama는 `format` 매개변수를 통해 구조화된 출력에 대한 두 가지 모드를 지원합니다.

1. ***단순 "json" 형식***: 임의의 유효한 JSON 구조를 반환하도록 Ollama에 지시(예측 불가능한 스키마)
2. ***JSON Schema 형식***: 특정 스키마를 준수하는 JSON을 반환하도록 Ollama에 지시(예측 가능한 구조)

#### 단순 "json" 형식 {#_simple_json_format}

JSON 출력을 원하지만 특정 구조가 필요하지 않을 때 사용합니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .format("json")  // 임의의 유효한 JSON
            .build()
    ));
```

모델은 선택에 따라 어떤 JSON 구조든 반환할 수 있습니다.

```json
["France", "Germany", "Italy"]
// 또는
{"countries": ["France", "Germany", "Italy"]}
// 또는
{"data": {"european_countries": ["France", "Germany", "Italy"]}}
```

#### JSON Schema 형식 (프로덕션 환경 권장) {#_json_schema_format_recommended_for_production}

보장되고 예측 가능한 구조가 필요할 때 사용합니다.

```java
String jsonSchema = """
{
    "type": "object",
    "properties": {
        "countries": {
            "type": "array",
            "items": { "type": "string" }
        }
    },
    "required": ["countries"]
}
""";

ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .outputSchema(jsonSchema)  // 강제된 스키마
            .build()
    ));
```

모델은 ***반드시*** 다음과 같은 정확한 구조를 반환해야 합니다.

```json
{"countries": ["France", "Germany", "Italy"]}
```

### 구성 {#_configuration}

Spring AI에서는 `OllamaChatOptions` 빌더를 사용하여 프로그래밍 방식으로 응답 형식을 구성할 수 있습니다.

#### JSON Schema와 함께 Chat Options 빌더 사용하기 {#_using_the_chat_options_builder_with_json_schema}

`OllamaChatOptions` 빌더를 사용하여 응답 형식을 프로그래밍 방식으로 설정할 수 있습니다.

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "steps": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "explanation": { "type": "string" },
                            "output": { "type": "string" }
                        },
                        "required": ["explanation", "output"],
                        "additionalProperties": false
                    }
                },
                "final_answer": { "type": "string" }
            },
            "required": ["steps", "final_answer"],
            "additionalProperties": false
        }
        """;

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_2.getName())
            .outputSchema(jsonSchema)  // 문자열로 JSON Schema 전달
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
```

#### BeanOutputConverter 유틸리티와의 통합 {#_integrating_with_beanoutputconverter_utilities}

기존 [BeanOutputConverter](../structured-output/converters.md#_bean_output_converter) 유틸리티를 활용하여 도메인 객체로부터 JSON Schema를 자동으로 생성하고, 나중에 구조화된 응답을 도메인 전용 인스턴스로 변환할 수 있습니다.

```java
record MathReasoning(
    @JsonProperty(required = true, value = "steps") Steps steps,
    @JsonProperty(required = true, value = "final_answer") String finalAnswer) {

    record Steps(
        @JsonProperty(required = true, value = "items") Items[] items) {

        record Items(
            @JsonProperty(required = true, value = "explanation") String explanation,
            @JsonProperty(required = true, value = "output") String output) {
        }
    }
}

var outputConverter = new BeanOutputConverter<>(MathReasoning.class);

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_2.getName())
            .outputSchema(outputConverter.getJsonSchema())  // 문자열로 JSON Schema 가져오기
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
```

::: info
필드를 `required`로 정확하게 표시하는 스키마를 생성하려면 `@JsonProperty(required = true,&#8230;&#8203;)` 애너테이션을 사용해야 합니다.
JSON Schema에서는 이것이 선택 사항이지만, 구조화된 응답이 올바르게 작동하려면 권장됩니다.
:::

### API 메서드: `.format()` vs `.outputSchema()` {#_api_methods_format_vs_outputschema}

Spring AI는 구조화된 출력을 구성하기 위한 두 가지 메서드를 제공합니다.

| 메서드 | 사용 사례 | 예제 |
| --- | --- | --- |
| `.format("json")` | 단순 JSON 모드 - 임의의 구조 | `.format("json")` |
| `.outputSchema(jsonSchemaString)` | JSON Schema 모드 - 강제된 구조 | `.outputSchema("{\"type\":\"object\",…}")` |
| `.format(mapObject)` | JSON Schema 모드 - 대체 API | `.format(new JsonMapper().readValue(schema, Map.class))` |

::: tip
대부분의 사용 사례에서는 JSON Schema 유효성 검증을 위해 `.outputSchema(jsonSchemaString)`을 사용하거나 단순 JSON 출력을 위해 `.format("json")`을 사용하세요.
`.format(Map)` 방식도 지원되지만 수동으로 JSON을 파싱해야 합니다.
:::

## OpenAI API 호환성 {#_openai_api_compatibility}

Ollama는 OpenAI API와 호환되며, [Spring AI OpenAI](./openai-chat.md) 클라이언트를 사용하여 Ollama와 통신하고 도구를 사용할 수 있습니다.
이를 위해 OpenAI의 기본 URL을 사용 중인 Ollama 인스턴스로 설정하고(`spring.ai.openai.chat.base-url=http://localhost:11434/v1`), 제공된 Ollama 모델 중 하나를 선택해야 합니다(`spring.ai.openai.chat.model=mistral`).

::: tip
Ollama와 함께 OpenAI 클라이언트를 사용할 때 [`extraBody` 옵션](./openai-chat.md#openai-compatible-servers)을 사용하여 Ollama 전용 매개변수(`top_k`, `repeat_penalty`, `num_predict` 등)를 전달할 수 있습니다.
이를 통해 OpenAI 클라이언트를 사용하면서도 Ollama의 모든 기능을 활용할 수 있습니다.
:::

![Ollama OpenAI API 호환성](/spring-ai/spring-ai-ollama-over-openai.jpg)

### OpenAI 호환성을 통한 추론 내용 (Reasoning Content) {#_reasoning_content_via_openai_compatibility}

Ollama의 OpenAI 호환 엔드포인트는 추론 가능 모델(`qwen3:*-thinking`, `deepseek-r1`, `deepseek-v3.1` 등)을 위한 `reasoning_content` 필드를 지원합니다.
Spring AI OpenAI 클라이언트를 Ollama와 함께 사용할 때, 모델의 추론 과정이 자동으로 캡처되어 응답 메타데이터를 통해 제공됩니다.

::: info
이는 Ollama의 기본 사고 모드 API(위의 [사고 모드 (추론)](#_thinking_mode_reasoning)에 설명됨)를 사용하는 것의 대안입니다.
두 접근 방식 모두 Ollama의 추론 모델에서 작동하지만, OpenAI 호환 엔드포인트는 `thinking` 대신 `reasoning_content` 필드 이름을 사용합니다.
:::

다음은 OpenAI 클라이언트를 통해 Ollama의 추론 내용에 접근하는 예제입니다.

```java
// Ollama를 가리키도록 Spring AI OpenAI 클라이언트 구성
@Configuration
class OllamaConfig {
    @Bean
    OpenAiChatModel ollamaChatModel() {
        return OpenAiChatModel.builder()
            .options(OpenAiChatOptions.builder()
                .baseUrl("http://localhost:11434/v1")
                .apiKey("ollama")
                .model("deepseek-r1")  // 또는 qwen3, deepseek-v3.1 등
                .build())
            .build();
    }
}

// 추론 가능 모델과 함께 모델 사용
ChatResponse response = chatModel.call(
    new Prompt("How many letter 'r' are in the word 'strawberry'?"));

// 메타데이터에서 추론 과정 접근
String reasoning = response.getResult().getMetadata().get("reasoningContent");
if (reasoning != null && !reasoning.isEmpty()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning);
}

// 최종 답변 가져오기
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
```

::: tip
Ollama(0.12+)의 추론 가능 모델은 OpenAI 호환 엔드포인트를 통해 접근할 때 자동으로 사고 모드를 활성화합니다.
추가 구성 없이도 추론 내용이 자동으로 캡처됩니다.
:::

Spring AI OpenAI를 통해 Ollama를 사용하는 예제는 [OllamaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/OllamaWithOpenAiChatModelIT.java) 테스트를 확인하세요.

## HuggingFace 모델 {#_huggingface_models}

Ollama는 별도의 추가 설정 없이 모든 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 채팅 모델에 접근할 수 있습니다.
이러한 모델은 `ollama pull hf.co/<username>/<model-repository>`를 통해 이름으로 풀하거나, 자동 풀 전략([모델 자동 풀](#auto-pulling-models))을 구성하여 사용할 수 있습니다.

```
spring.ai.ollama.chat.model=hf.co/bartowski/gemma-2-2b-it-GGUF
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.chat.model`: 사용할 [Hugging Face GGUF 모델](https://huggingface.co/models?library=gguf&amp;sort=trending)을 지정합니다.
- `spring.ai.ollama.init.pull-model-strategy=always`: (선택 사항) 시작 시 모델 자동 풀을 활성화합니다.
  프로덕션 환경에서는 지연을 방지하기 위해 모델을 미리 다운로드해야 합니다: `ollama pull hf.co/bartowski/gemma-2-2b-it-GGUF`.

## 샘플 컨트롤러 {#_sample_controller}

새로운 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom(또는 gradle) 의존성에 `spring-ai-starter-model-ollama`를 추가하세요.

`src/main/resources` 디렉터리 아래에 `application.yaml` 파일을 추가하여 Ollama 채팅 모델을 활성화하고 구성합니다.

```yaml
spring:
  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        options:
          model: mistral
          temperature: 0.7
```

::: tip
`base-url`을 해당 Ollama 서버 URL로 교체하세요.
:::

이렇게 하면 클래스에 주입할 수 있는 `OllamaChatModel` 구현체가 생성됩니다.
다음은 텍스트 생성을 위해 채팅 모델을 사용하는 간단한 `@RestController` 클래스의 예제입니다.

```java
@RestController
public class ChatController {

    private final OllamaChatModel chatModel;

    @Autowired
    public ChatController(OllamaChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }

}
```

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성을 사용하지 않으려는 경우, 애플리케이션에서 `OllamaChatModel`을 수동으로 구성할 수 있습니다.
[OllamaChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/OllamaChatModel.java)은 `ChatModel` 및 `StreamingChatModel`을 구현하며 [저수준 OllamaApi 클라이언트](#low-level-api)를 사용하여 Ollama 서비스에 연결합니다.

이를 사용하려면 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 `spring-ai-ollama` 의존성을 추가하세요.

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-ollama'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

::: tip
`spring-ai-ollama` 의존성은 `OllamaEmbeddingModel`에 대한 접근도 제공합니다.
`OllamaEmbeddingModel`에 대한 자세한 내용은 [Ollama 임베딩 모델](../embeddings/ollama-embeddings.html) 섹션을 참조하세요.
:::

다음으로 `OllamaChatModel` 인스턴스를 생성하고 이를 사용하여 텍스트 생성 요청을 보냅니다.

```java
var ollamaApi = OllamaApi.builder().build();

var chatModel = OllamaChatModel.builder()
                    .ollamaApi(ollamaApi)
                    .options(
                        OllamaChatOptions.builder()
                            .model(OllamaModel.MISTRAL)
                            .temperature(0.9)
                            .build())
                    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 또는 스트리밍 응답 사용 시
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OllamaChatOptions`는 모든 채팅 요청에 대한 구성 정보를 제공합니다.

## 저수준 OllamaApi 클라이언트 {#low-level-api}

[OllamaApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaApi.java)는 [Ollama Chat Completion API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-a-chat-completion)를 위한 경량 Java 클라이언트를 제공합니다.

다음 클래스 다이어그램은 `OllamaApi` 채팅 인터페이스와 빌딩 블록을 보여줍니다.

![OllamaApi Chat Completion API Diagram](/spring-ai/ollama-chat-completion-api.jpg)

::: info
`OllamaApi`는 저수준(low-level) API이므로 직접 사용하는 것은 권장되지 않습니다. 대신 `OllamaChatModel`을 사용하세요.
:::

다음은 API를 프로그래밍 방식으로 사용하는 방법을 보여주는 간단한 코드 스니펫입니다.

```java
OllamaApi ollamaApi = new OllamaApi("YOUR_HOST:YOUR_PORT");

// 동기식 요청
var request = ChatRequest.builder("orca-mini")
    .stream(false) // 스트리밍 안 함
    .messages(List.of(
            Message.builder(Role.SYSTEM)
                .content("You are a geography teacher. You are talking to a student.")
                .build(),
            Message.builder(Role.USER)
                .content("What is the capital of Bulgaria and what is the size? "
                        + "What is the national anthem?")
                .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build())
    .build();

ChatResponse response = this.ollamaApi.chat(this.request);

// 스트리밍 요청
var request2 = ChatRequest.builder("orca-mini")
    .ttream(true) // 스트리밍
    .messages(List.of(Message.builder(Role.USER)
        .content("What is the capital of Bulgaria and what is the size? " + "What is the national anthem?")
        .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build().toMap())
    .build();

Flux<ChatResponse> streamingResponse = this.ollamaApi.streamingChat(this.request2);
```