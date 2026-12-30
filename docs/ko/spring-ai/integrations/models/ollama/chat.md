# Ollama Chat

[Ollama](https://ollama.ai/)를 사용하면 로컬에서 다양한 대규모 언어 모델(LLM)을 실행하고 이를 통해 텍스트를 생성할 수 있습니다.
Spring AI는 `OllamaChatModel` API를 통해 Ollama 챗 완성(chat completion) 기능을 지원합니다.

::: tip
Ollama는 OpenAI API와 호환되는 엔드포인트도 제공합니다.
[Spring AI OpenAI](../openai/chat.md)를 사용하여 Ollama 서버에 연결하는 방법은 [OpenAI API 호환성](#_openai_api_compatibility) 섹션에서 설명합니다.
:::

## 사전 준비 사항 {#_prerequisites}

먼저 Ollama 인스턴스에 접근할 수 있어야 합니다.
다음과 같은 몇 가지 방법이 있습니다:

- 로컬 머신에 [Ollama 다운로드 및 설치](https://ollama.com/download).
- [Testcontainers를 통한 Ollama 구성 및 실행](../../../evaluation/testcontainers.md).

[Ollama 모델 라이브러리](https://ollama.com/library)에서 애플리케이션에 사용할 모델을 가져올(pull) 수 있습니다:

```shellscript
ollama pull <model-name>
```

또한 수천 개의 무료 [GGUF Hugging Face 모델](https://huggingface.co/models?library=gguf&amp;sort=trending) 중 원하는 모델을 가져올 수도 있습니다:

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

또는 필요한 모델을 자동으로 다운로드하도록 옵션을 활성화할 수도 있습니다: [모델 자동 가져오기](#auto-pulling-models).

## 자동 설정 {#_auto_configuration}

Spring AI는 Ollama 채팅 연동을 위한 Spring Boot 자동 설정을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### 기본 프로퍼티 {#_base_properties}

`spring.ai.ollama` 접두사는 Ollama 연결을 구성하기 위한 프로퍼티 접두사입니다.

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

spring.ai.ollama.base-url

</td>
<td>

Ollama API 서버가 실행 중인 기본 URL입니다.

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

다음은 Ollama 연동 초기화 및 [모델 자동 가져오기](#auto-pulling-models)를 위한 프로퍼티입니다.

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

spring.ai.ollama.init.pull-model-strategy

</td>
<td>

애플리케이션 시작 시 모델을 가져올지 여부와 그 방식입니다.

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

모델을 가져오는 데 대기할 시간입니다.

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

모델 가져오기 작업의 최대 재시도 횟수입니다.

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

기본 프로퍼티로 구성된 모델 외에 추가로 초기화할 모델 목록입니다.

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 채팅 프로퍼티 {#_chat_properties}

::: info
채팅 자동 설정의 활성화 및 비활성화는 이제 `spring.ai.model.chat` 접두사를 사용하는 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.chat=ollama (기본적으로 활성화되어 있음)

비활성화하려면: spring.ai.model.chat=none (또는 ollama와 일치하지 않는 임의의 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 하기 위해 도입되었습니다.
:::

`spring.ai.ollama.chat` 접두사는 Ollama 채팅 모델을 구성하는 프로퍼티 접두사입니다.
여기에는 `model`, `keep-alive`, `format`과 같은 Ollama 요청(고급) 매개변수와 Ollama 모델의 `options` 프로퍼티가 포함됩니다.

다음은 Ollama 채팅 모델의 고급 요청 매개변수입니다:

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

응답을 반환할 형식입니다. `"json"`(임의의 JSON 구조) 또는 JSON Schema 객체(강제된 구조)를 허용합니다. 자세한 내용은 [구조화된 출력](#_structured_outputs)을 참조하세요.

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

나머지 `options` 프로퍼티는 [Ollama Valid Parameters and Values](https://docs.ollama.com/modelfile#valid-parameters-and-values) 및 [Ollama Types](https://github.com/ollama/ollama/blob/main/api/types.go)를 기반으로 합니다.
기본값은 [Ollama Types Defaults](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364)를 기반으로 합니다.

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

spring.ai.ollama.chat.use-numa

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

프롬프트 처리의 최대 배치 크기입니다.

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

GPU로 전송할 레이어 수입니다. macOS에서는 Metal 지원을 활성화하기 위해 기본값이 1이고, 비활성화하려면 0입니다. 여기서 1은 NumGPU가 동적으로 설정되어야 함을 나타냅니다.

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

여러 GPU를 사용할 때, 모든 GPU에 계산을 분산시키는 오버헤드가 크지 않은 작은 텐서에 사용할 GPU를 제어합니다. 해당 GPU는 임시 결과를 저장하는 스크래치 버퍼를 위해 약간 더 많은 VRAM을 사용합니다.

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

마지막 토큰뿐만 아니라 모든 토큰에 대한 로짓(logits)을 반환합니다. 완성 응답에서 logprobs를 반환받으려면 이 값이 true여야 합니다.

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

가중치는 로드하지 않고 어휘(vocabulary)만 로드합니다.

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

기본적으로 모델은 메모리에 매핑(mmap)되므로 시스템이 필요에 따라 모델의 필요한 부분만 로드할 수 있습니다. 그러나 모델이 전체 RAM 용량보다 크거나 시스템의 사용 가능한 메모리가 부족한 경우, mmap을 사용하면 페이지아웃(pageout) 위험이 증가하여 성능에 부정적인 영향을 미칠 수 있습니다. mmap을 비활성화하면 로드 시간이 느려지지만 mlock을 사용하지 않는 경우 페이지아웃을 줄일 수 있습니다. 단, 모델이 전체 RAM 용량보다 큰 경우 mmap을 끄면 모델이 전혀 로드되지 않을 수 있습니다.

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

모델을 메모리에 고정(lock)하여 메모리 매핑 시 스왑아웃되는 것을 방지합니다. 이렇게 하면 성능이 향상될 수 있지만, 실행에 더 많은 RAM이 필요하고 모델이 RAM에 로드되는 동안 로드 시간이 느려질 수 있어 메모리 매핑의 장점 일부가 희생됩니다.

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

연산 중 사용할 스레드 수를 설정합니다. 기본적으로 Ollama는 최적의 성능을 위해 이를 자동으로 감지합니다. 이 값은 논리 코어 수가 아닌 시스템의 물리적 CPU 코어 수로 설정하는 것이 좋습니다. 0 = 런타임이 결정하도록 함.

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

생성에 사용할 난수 시드를 설정합니다. 이를 특정 숫자로 설정하면 동일한 프롬프트에 대해 모델이 동일한 텍스트를 생성합니다.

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

엉뚱한 내용(nonsense)이 생성될 확률을 줄입니다. 높은 값(예: 100)은 더 다양한 답변을 제공하고, 낮은 값(예: 10)은 더 보수적인 답변을 제공합니다.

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

top-k와 함께 동작합니다. 높은 값(예: 0.95)은 더 다양한 텍스트로 이어지며, 낮은 값(예: 0.5)은 더 집중되고 보수적인 텍스트를 생성합니다.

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

top_p의 대안으로, 품질과 다양성의 균형을 맞추는 것을 목표로 합니다. 매개변수 p는 가장 가능성이 높은 토큰의 확률에 대한 상대적인 최소 확률을 나타냅니다. 예를 들어 p=0.05이고 가장 가능성이 높은 토큰의 확률이 0.9인 경우, 값이 0.045 미만인 로짓은 필터링됩니다.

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

테일 프리 샘플링(Tail-free sampling)은 출력에서 확률이 낮은 토큰의 영향을 줄이기 위해 사용됩니다. 높은 값(예: 2.0)은 영향을 더 많이 줄이며, 1.0은 이 설정을 비활성화합니다.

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

반복에 대해 페널티를 얼마나 강하게 적용할지 설정합니다. 높은 값(예: 1.5)은 반복에 더 강한 페널티를 부여하고, 낮은 값(예: 0.9)은 더 관대하게 적용합니다.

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

퍼플렉시티(perplexity)를 제어하기 위한 Mirostat 샘플링을 활성화합니다. (기본값: 0, 0 = 비활성화, 1 = Mirostat, 2 = Mirostat 2.0)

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

출력의 일관성과 다양성 간의 균형을 제어합니다. 낮은 값일수록 더 집중되고 일관된 텍스트가 생성됩니다.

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

생성된 텍스트의 피드백에 알고리즘이 얼마나 빠르게 반응하는지에 영향을 미칩니다. 학습률이 낮을수록 조정이 느려지고, 학습률이 높을수록 알고리즘의 반응성이 높아집니다.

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

사용할 중지 시퀀스(stop sequences)를 설정합니다. 이 패턴을 만나면 LLM은 텍스트 생성을 중단하고 반환합니다. modelfile에 개별 중지 매개변수를 여러 개 지정하여 다중 중지 패턴을 설정할 수 있습니다.

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.ollama.chat`으로 시작하는 모든 프로퍼티는 `Prompt` 호출 시 요청별 [런타임 옵션](#chat-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#chat-options}

[OllamaChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) 클래스는 사용할 모델, 온도, 생각 모드(thinking mode) 등과 같은 모델 구성을 제공합니다.

::: warning
`OllamaOptions` 클래스는 제거되었습니다.
채팅 모델에는 `OllamaChatOptions`를 사용하고, 임베딩 모델에는 `OllamaEmbeddingOptions`를 사용하세요.
:::

시작 시 기본 옵션은 `OllamaChatModel.builder().options(…)` 빌더 메서드 또는 `spring.ai.ollama.chat.*` 프로퍼티를 통해 구성할 수 있습니다.

런타임에는 `Prompt` 호출에 요청별 새 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 모델과 온도를 재정의하려면 다음과 같이 작성합니다:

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

## 모델 자동 가져오기 {#auto-pulling-models}

Spring AI Ollama는 Ollama 인스턴스에 모델이 없을 때 자동으로 모델을 가져올(pull) 수 있습니다.
이 기능은 새로운 환경에 애플리케이션을 배포할 때뿐만 아니라 개발 및 테스트 시에도 매우 유용합니다.

::: tip
수천 개의 무료 [GGUF Hugging Face 모델](https://huggingface.co/models?library=gguf&amp;sort=trending)을 이름으로 직접 가져올 수도 있습니다.
:::

모델을 가져오는 데는 세 가지 전략이 있습니다:

- `always` (`PullModelStrategy.ALWAYS`에 정의됨): 모델을 항상 가져옵니다(이미 존재하는 경우에도 포함).
  최신 버전의 모델을 사용하도록 보장하는 데 유용합니다.
- `when_missing` (`PullModelStrategy.WHEN_MISSING`에 정의됨): 모델이 아직 없는 경우에만 가져옵니다.
  이전 버전의 모델을 사용하게 될 수 있습니다.
- `never` (`PullModelStrategy.NEVER`에 정의됨): 모델을 자동으로 가져오지 않습니다.

::: danger
모델 다운로드 시 지연이 발생할 수 있으므로, 프로덕션 환경에서는 자동 가져오기 기능을 사용하는 것을 권장하지 않습니다.
대신 사전에 필요한 모델을 평가하고 미리 다운로드해 두는 것을 고려하세요.
:::

구성 프로퍼티 및 기본 옵션을 통해 정의된 모든 모델은 시작 시 자동으로 가져올 수 있습니다.
구성 프로퍼티를 사용하여 가져오기 전략, 타임아웃 및 최대 재시도 횟수를 구성할 수 있습니다:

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
지정된 모든 모델이 Ollama에서 사용 가능해질 때까지 애플리케이션 초기화가 완료되지 않습니다.
모델 크기와 인터넷 연결 속도에 따라 애플리케이션의 시작 시간이 크게 느려질 수 있습니다.
:::

런타임에 동적으로 사용되는 모델과 같이 추가 모델을 시작 시 초기화할 수 있습니다:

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

특정 유형의 모델에만 가져오기 전략을 적용하려면, 초기화 작업에서 채팅 모델을 제외할 수 있습니다:

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          include: false
```

이 구성은 채팅 모델을 제외한 모든 모델에 가져오기 전략을 적용합니다.

## 도구 호출 {#_tool_calling}

`OllamaChatModel`은 도구 호출(Tool Calling)을 지원합니다.
모델은 도구 실행을 요청할 수 있지만 도구를 직접 실행하지는 않습니다. 실행은 Spring AI가 처리합니다.

::: tip
도구 호출을 사용하려면 Ollama 0.2.8 이상이 필요하며, 스트리밍 모드에서 사용하려면 Ollama 0.4.6 이상이 필요합니다.
:::

대부분의 애플리케이션에서는 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하세요. [도구 호출](../../../tools/index.md)을 참조하세요.
직접 루프를 구동하는 저수준 제어가 필요한 경우 [ChatModel 도구 호출](../../../tools/chatmodel.md)을 참조하세요.

## 생각 모드 (추론) {#_thinking_mode_reasoning}

Ollama는 최종 답변을 제공하기 전에 내부 추론 과정을 출력할 수 있는 추론 모델을 위한 생각 모드(Thinking Mode)를 지원합니다.
이 기능은 Qwen3, DeepSeek-v3.1, DeepSeek R1, GPT-OSS와 같은 모델에서 사용할 수 있습니다.

::: tip
생각 모드는 모델의 추론 과정을 이해하는 데 도움이 되며, 복잡한 문제에 대한 응답 품질을 향상시킬 수 있습니다.
:::

::: warning
**기본 동작 방식 (Ollama 0.12+)**: 생각 기능이 지원되는 모델(`qwen3:*-thinking`, `deepseek-r1`, `deepseek-v3.1` 등)은 think 옵션이 명시적으로 설정되지 않은 경우 **기본적으로 생각이 자동 활성화**됩니다.
표준 모델(`qwen2.5:*`, `llama3.2` 등)은 기본적으로 생각이 활성화되지 않습니다.
이 동작을 명시적으로 제어하려면 `.enableThinking()` 또는 `.disableThinking()`을 사용하세요.
:::

### 생각 모드 활성화 {#_enabling_thinking_mode}

대부분의 모델(Qwen3, DeepSeek-v3.1, DeepSeek R1)은 단순한 boolean 활성화/비활성화를 지원합니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "How many letter 'r' are in the word 'strawberry'?",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

// 추론 과정에 접근
String thinking = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .filter(Objects::nonNull)
    .collect(Collectors.joining());
String answer = response.getResult().getOutput().getText();
```

생각 모드를 명시적으로 비활성화할 수도 있습니다:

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

### 생각 수준 설정 (GPT-OSS 전용) {#_thinking_levels_gpt_oss_only}

GPT-OSS 모델은 boolean 값 대신 명시적인 생각 수준(thinking level)을 요구합니다:

```java
// 낮은 수준의 생각
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate a short headline",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkLow()
            .build()
    ));

// 중간 수준의 생각
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this dataset",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkMedium()
            .build()
    ));

// 높은 수준의 생각
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex problem",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkHigh()
            .build()
    ));
```

### 생각 내용 접근 {#_accessing_thinking_content}

생각 내용은 어시스턴트 메시지의 `ReasoningPart` 목록인 `getOutput().getReasoning()`으로 제공됩니다.
이전 릴리스의 `thinking` 메타데이터 항목은 2.1.0부터 deprecated되었습니다.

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
String thinking = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .filter(Objects::nonNull)
    .collect(Collectors.joining());
System.out.println("Reasoning: " + thinking);
// 출력: "17 × 20 = 340, 17 × 3 = 51, 340 + 51 = 391"

// 최종 답변 가져오기
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
// 출력: "The answer is 391"
```

### 생각을 포함한 스트리밍 {#_streaming_with_thinking}

생각 모드는 스트리밍 응답과도 함께 작동합니다:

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
    String thinking = response.getResult().getOutput().getReasoning().stream()
        .map(ReasoningPart::text)
        .filter(Objects::nonNull)
        .collect(Collectors.joining());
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
생각 모드가 비활성화되어 있거나 설정되지 않은 경우, `getOutput().getReasoning()`은 빈 리스트를 반환합니다.
:::

## 멀티모달 {#_multimodal}

멀티모달(Multimodality)은 텍스트, 이미지, 오디오 및 기타 데이터 형식을 포함한 다양한 소스의 정보를 모델이 동시에 이해하고 처리할 수 있는 능력을 의미합니다.

Ollama에서 멀티모달을 지원하는 대표적인 모델로는 [LLaVA](https://ollama.com/library/llava) 및 [BakLLaVA](https://ollama.com/library/bakllava)가 있습니다([전체 목록](https://ollama.com/search?c=vision) 참조).
자세한 내용은 [LLaVA: Large Language and Vision Assistant](https://llava-vl.github.io/)를 참조하세요.

Ollama [Message API](https://github.com/ollama/ollama/blob/main/docs/api.md#parameters-1)는 메시지와 함께 base64로 인코딩된 이미지 목록을 포함할 수 있는 "images" 매개변수를 제공합니다.

Spring AI의 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 인터페이스는 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
이 타입은 원시 미디어 데이터에 대해 Spring의 `org.springframework.util.MimeType` 및 `org.springframework.core.io.Resource`를 활용하여 메시지의 미디어 첨부 파일 관련 데이터와 상세 정보를 포함합니다.

다음은 [OllamaChatModelMultimodalIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/test/java/org/springframework/ai/ollama/OllamaChatModelMultimodalIT.java)에서 발췌한 간단한 코드 예제로, 사용자의 텍스트와 이미지를 결합하는 방법을 보여줍니다.

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OllamaChatOptions.builder().model(OllamaModel.LLAVA).build()));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OllamaChatOptions.builder().model(OllamaModel.LLAVA).build()));
```

:::

이 예제에서는 모델이 `multimodal.test.png` 이미지를 입력으로 받는 모습을 보여줍니다:

![Multimodal Test Image](/spring-ai/multimodal.test.png)

"Explain what do you see on this picture?"라는 텍스트 메시지와 함께 다음과 같은 응답을 생성합니다:

```text
The image shows a small metal basket filled with ripe bananas and red apples. The basket is placed on a surface,
which appears to be a table or countertop, as there's a hint of what seems like a kitchen cabinet or drawer in
the background. There's also a gold-colored ring visible behind the basket, which could indicate that this
photo was taken in an area with metallic decorations or fixtures. The overall setting suggests a home environment
where fruits are being displayed, possibly for convenience or aesthetic purposes.
```

## 구조화된 출력 {#_structured_outputs}

Ollama는 모델이 제공된 `JSON Schema`를 엄격히 준수하는 응답을 생성하도록 보장하는 커스텀 [구조화된 출력(Structured Outputs)](https://ollama.com/blog/structured-outputs) API를 제공합니다.
기존 Spring AI의 모델 독립적인 [구조화된 출력](../../../structured-output/index.md) 외에도, 이러한 API는 향상된 제어력과 정밀도를 제공합니다.

### 구조화된 출력의 두 가지 모드 {#_two_modes_for_structured_output}

Ollama는 `format` 매개변수를 통해 구조화된 출력에 대한 두 가지 모드를 지원합니다:

1. ***단순 "json" 형식***: Ollama에게 유효한 임의의 JSON 구조를 반환하도록 지시합니다(예측 불가능한 스키마).
2. ***JSON Schema 형식***: Ollama에게 특정 스키마를 준수하는 JSON을 반환하도록 지시합니다(예측 가능한 구조).

#### 단순 "json" 형식 {#_simple_json_format}

JSON 출력을 원하지만 특정 구조가 필요하지 않을 때 사용합니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .format("json")  // 모든 유효한 JSON
            .build()
    ));
```

모델은 임의의 JSON 구조를 선택하여 반환할 수 있습니다:

```json
["France", "Germany", "Italy"]
// 또는
{"countries": ["France", "Germany", "Italy"]}
// 또는
{"data": {"european_countries": ["France", "Germany", "Italy"]}}
```

#### JSON Schema 형식 (프로덕션 환경 권장) {#_json_schema_format_recommended_for_production}

보장된 예측 가능한 구조가 필요할 때 사용합니다:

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

모델은 반드시 이 정확한 구조를 반환해야 합니다:

```json
{"countries": ["France", "Germany", "Italy"]}
```

### 구성 {#_configuration}

Spring AI에서는 `OllamaChatOptions` 빌더를 사용하여 응답 형식을 프로그래밍 방식으로 구성할 수 있습니다.

#### JSON Schema와 함께 Chat Options Builder 사용 {#_using_the_chat_options_builder_with_json_schema}

`OllamaChatOptions` 빌더를 사용하여 응답 형식을 프로그래밍 방식으로 설정할 수 있습니다:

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
            .outputSchema(jsonSchema)  // JSON Schema를 문자열로 전달
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
```

#### BeanOutputConverter 유틸리티와 연동 {#_integrating_with_beanoutputconverter_utilities}

기존 [BeanOutputConverter](../../../structured-output/converters.md#_bean_output_converter) 유틸리티를 활용하여 도메인 객체로부터 JSON Schema를 자동으로 생성하고, 이후 구조화된 응답을 도메인 전용 인스턴스로 변환할 수 있습니다:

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
            .outputSchema(outputConverter.getJsonSchema())  // JSON Schema를 문자열로 가져오기
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
```

::: info
필드를 `required`로 정확히 표시하는 스키마를 생성하려면 `@JsonProperty(required = true,&#8230;&#8203;)` 어노테이션을 사용해야 합니다.
JSON Schema에서 이것이 선택 사항이기는 하지만, 구조화된 응답이 올바르게 작동하려면 권장됩니다.
:::

### API 메서드: `.format()` vs `.outputSchema()` {#_api_methods_format_vs_outputschema}

Spring AI는 구조화된 출력을 구성하기 위한 두 가지 메서드를 제공합니다:

| 메서드 | 사용 사례 | 예제 |
| --- | --- | --- |
| `.format("json")` | 단순 JSON 모드 - 임의의 구조 | `.format("json")` |
| `.outputSchema(jsonSchemaString)` | JSON Schema 모드 - 강제된 구조 | `.outputSchema("{\"type\":\"object\",…}")` |
| `.format(mapObject)` | JSON Schema 모드 - 대안 API | `.format(new JsonMapper().readValue(schema, Map.class))` |

::: tip
대부분의 사용 사례에서는 JSON Schema 검증을 위해 `.outputSchema(jsonSchemaString)`를 사용하거나, 단순 JSON 출력을 위해 `.format("json")`을 사용하세요.
`.format(Map)` 방식도 지원되지만 수동으로 JSON을 파싱해야 합니다.
:::

## OpenAI API 호환성 {#_openai_api_compatibility}

Ollama는 OpenAI API와 호환되므로 [Spring AI OpenAI](../openai/chat.md) 클라이언트를 사용하여 Ollama와 통신하고 도구를 사용할 수 있습니다.
이를 위해 OpenAI 기본 URL을 Ollama 인스턴스로 구성하고(`spring.ai.openai.chat.base-url=http://localhost:11434/v1`), 제공된 Ollama 모델 중 하나를 선택해야 합니다(`spring.ai.openai.chat.model=mistral`).

::: tip
Ollama와 함께 OpenAI 클라이언트를 사용할 때 [`extraBody` 옵션](../openai-compatible/index.md)을 사용하여 Ollama 전용 매개변수(`top_k`, `repeat_penalty`, `num_predict` 등)를 전달할 수 있습니다.
이를 통해 OpenAI 클라이언트를 사용하면서도 Ollama의 모든 기능을 활용할 수 있습니다.
:::

![Ollama OpenAI API compatibility](/spring-ai/spring-ai-ollama-over-openai.jpg)

### OpenAI 호환성을 통한 추론 내용 (Reasoning Content) {#_reasoning_content_via_openai_compatibility}

Ollama의 OpenAI 호환 엔드포인트는 생각 기능이 지원되는 모델(`qwen3:*-thinking`, `deepseek-r1`, `deepseek-v3.1` 등)에 대해 `reasoning_content` 필드를 지원합니다.
Spring AI OpenAI 클라이언트를 Ollama와 함께 사용할 때, 모델의 추론 과정은 어시스턴트 메시지의 `ReasoningPart` 목록인 `getOutput().getReasoning()`으로 자동 캡처됩니다.

::: info
이는 Ollama 고유의 생각 모드 API(위의 [생각 모드 (추론)](#_thinking_mode_reasoning)에 문서화됨)를 사용하는 것의 대안입니다.
두 접근 방식 모두 Ollama의 추론 모델에서 작동하지만, OpenAI 호환 엔드포인트는 `thinking` 대신 `reasoning_content` 필드 이름을 사용합니다.
:::

다음은 OpenAI 클라이언트를 통해 Ollama의 추론 내용에 접근하는 예제입니다:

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

// 추론 기능이 있는 모델과 함께 사용
ChatResponse response = chatModel.call(
    new Prompt("How many letter 'r' are in the word 'strawberry'?"));

// 추론 과정에 접근
String reasoning = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .filter(Objects::nonNull)
    .collect(Collectors.joining());
if (!reasoning.isEmpty()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning);
}

// 최종 답변 가져오기
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
```

::: tip
Ollama (0.12+)의 생각 지원 모델은 OpenAI 호환 엔드포인트를 통해 접근할 때 자동으로 생각 모드를 활성화합니다.
추론 내용은 추가 구성 없이도 자동으로 캡처됩니다.
:::

Spring AI OpenAI를 통해 Ollama를 사용하는 예제는 [OllamaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/OllamaWithOpenAiChatModelIT.java) 테스트를 확인하세요.

## Hugging Face 모델 {#_huggingface_models}

Ollama는 별도의 설정 없이 모든 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 채팅 모델에 접근할 수 있습니다.
이러한 모델은 이름(`ollama pull hf.co/<username>/<model-repository>`)으로 가져오거나, 자동 가져오기 전략([모델 자동 가져오기](#auto-pulling-models))을 구성할 수 있습니다:

```
spring.ai.ollama.chat.model=hf.co/bartowski/gemma-2-2b-it-GGUF
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.chat.model`: 사용할 [Hugging Face GGUF 모델](https://huggingface.co/models?library=gguf&amp;sort=trending)을 지정합니다.
- `spring.ai.ollama.init.pull-model-strategy=always`: (선택 사항) 시작 시 모델 자동 가져오기를 활성화합니다.
  프로덕션 환경에서는 지연을 방지하기 위해 모델을 미리 다운로드해야 합니다: `ollama pull hf.co/bartowski/gemma-2-2b-it-GGUF`.

## 샘플 컨트롤러 {#_sample_controller}

새 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom(또는 gradle) 의존성에 `spring-ai-starter-model-ollama`를 추가합니다.

Ollama 채팅 모델을 활성화하고 구성하기 위해 `src/main/resources` 디렉터리 아래에 `application.yaml` 파일을 추가합니다:

```yaml
spring:
  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        model: mistral
        temperature: 0.7
```

::: tip
`base-url`을 해당 Ollama 서버 URL로 변경하세요.
:::

이렇게 하면 클래스에 주입할 수 있는 `OllamaChatModel` 구현체가 생성됩니다.
다음은 텍스트 생성을 위해 채팅 모델을 사용하는 간단한 `@RestController` 클래스의 예입니다.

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

## 수동 설정 {#_manual_configuration}

Spring Boot 자동 설정을 사용하지 않으려는 경우, 애플리케이션에서 `OllamaChatModel`을 수동으로 구성할 수 있습니다.
[OllamaChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/OllamaChatModel.java)은 `ChatModel` 및 `StreamingChatModel`을 구현하며 [저수준 OllamaApi 클라이언트](#low-level-api)를 사용하여 Ollama 서비스에 연결합니다.

이를 사용하려면 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 `spring-ai-ollama` 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

::: tip
`spring-ai-ollama` 의존성은 `OllamaEmbeddingModel`에 대한 접근도 함께 제공합니다.
`OllamaEmbeddingModel`에 대한 자세한 내용은 [Ollama 임베딩 모델](./embeddings.md) 섹션을 참조하세요.
:::

그런 다음 `OllamaChatModel` 인스턴스를 생성하고 이를 사용하여 텍스트 생성을 위한 요청을 보냅니다:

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

// 또는 스트리밍 응답 사용
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OllamaChatOptions`는 모든 채팅 요청에 대한 구성 정보를 제공합니다.

## 저수준 OllamaApi 클라이언트 {#low-level-api}

[OllamaApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaApi.java)는 Ollama Chat Completion API([Ollama Chat Completion API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-a-chat-completion))를 위한 경량 Java 클라이언트를 제공합니다.

다음 클래스 다이어그램은 `OllamaApi` 채팅 인터페이스와 구성 요소를 보여줍니다:

![OllamaApi Chat Completion API Diagram](/spring-ai/ollama-chat-completion-api.jpg)

::: info
`OllamaApi`는 저수준 API이므로 직접 사용하는 것은 권장되지 않습니다.
대신 `OllamaChatModel`을 사용하세요.
:::

다음은 API를 프로그래밍 방식으로 사용하는 방법을 보여주는 간단한 코드 스니펫입니다:

```java
OllamaApi ollamaApi = OllamaApi.builder()
    .baseUrl("YOUR_HOST:YOUR_PORT")
    .build();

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
    .stream(true) // 스트리밍
    .messages(List.of(Message.builder(Role.USER)
        .content("What is the capital of Bulgaria and what is the size? " + "What is the national anthem?")
        .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build().toMap())
    .build();

Flux<ChatResponse> streamingResponse = this.ollamaApi.streamingChat(this.request2);
```