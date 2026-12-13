# Ollama 임베딩 (Ollama Embeddings)

[Ollama](https://ollama.ai/)를 사용하면 다양한 [AI 모델](https://ollama.com/search?c=embedding)을 로컬에서 실행하고 이를 통해 임베딩을 생성할 수 있습니다.
임베딩은 부동 소수점 숫자로 이루어진 벡터(리스트)입니다.
두 벡터 간의 거리는 이들의 연관성을 측정합니다.
거리가 가까울수록 높은 연관성을, 거리가 멀수록 낮은 연관성을 나타냅니다.

`OllamaEmbeddingModel` 구현체는 Ollama [Embeddings API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-embeddings) 엔드포인트를 활용합니다.

## 사전 요구 사항 {#_prerequisites}

먼저 Ollama 인스턴스에 접근할 수 있어야 합니다. 다음을 포함한 몇 가지 옵션이 있습니다:

- 로컬 머신에 [Ollama 다운로드 및 설치](https://ollama.com/download).
- [Testcontainers를 통한 Ollama](../testcontainers.md) 구성 및 실행.

애플리케이션에서 사용할 모델은 [Ollama 모델 라이브러리](https://ollama.com/search?c=embedding)에서 가져올 수 있습니다:

```shellscript
ollama pull <model-name>
```

또한 수천 개의 무료 [GGUF Hugging Face 모델](https://huggingface.co/models?library=gguf&amp;sort=trending) 중 원하는 것을 가져올 수도 있습니다:

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

또는 필요한 모델을 자동으로 다운로드하도록 옵션을 활성화할 수도 있습니다: [모델 자동 다운로드(Auto-pulling Models)](#auto-pulling-models).

## 자동 구성 (Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중대한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 Ollama 임베딩 모델을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 리포지토리에 배포됩니다.
빌드 시스템에 이러한 리포지토리를 추가하려면 Repositories 섹션을 참조하세요.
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

다음은 Ollama 연동을 초기화하고 [모델을 자동 다운로드(auto-pulling)](#auto-pulling-models)하기 위한 프로퍼티입니다.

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

시작 시 모델을 가져올지 여부와 그 방식입니다.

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

모델 다운로드를 대기할 시간입니다.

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

모델 다운로드 작업에 대한 최대 재시도 횟수입니다.

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.embedding.include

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

spring.ai.ollama.init.embedding.additional-models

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

### 임베딩 프로퍼티 {#_embedding_properties}

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 최상위 프로퍼티인 `spring.ai.model.embedding` 접두사를 통해 구성됩니다.

활성화하려면: spring.ai.model.embedding=ollama (기본적으로 활성화되어 있습니다)

비활성화하려면: spring.ai.model.embedding=none (또는 ollama와 일치하지 않는 모든 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 하기 위해 적용되었습니다.
:::

`spring.ai.ollama.embedding` 접두사는 Ollama 임베딩 모델을 구성하는 프로퍼티 접두사입니다.
여기에는 `model`, `keep-alive`, `truncate`와 같은 Ollama 요청(고급) 매개변수뿐만 아니라 Ollama 모델 프로퍼티도 포함됩니다.

다음은 Ollama 임베딩 모델을 위한 고급 요청 매개변수입니다:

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

spring.ai.ollama.embedding.enabled (제거되었으며 더 이상 유효하지 않음)

</td>
<td>

Ollama 임베딩 모델 자동 구성을 활성화합니다.

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

Ollama 임베딩 모델 자동 구성을 활성화합니다.

</td>
<td>

ollama

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.model

</td>
<td>

사용할 [지원 모델](https://github.com/ollama/ollama?tab=readme-ov-file#model-library)의 이름입니다.
전용 [임베딩 모델](https://ollama.com/search?c=embedding) 유형을 사용할 수 있습니다.

</td>
<td>

mxbai-embed-large

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.keep_alive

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

spring.ai.ollama.embedding.truncate

</td>
<td>

컨텍스트 길이에 맞게 각 입력의 끝을 잘라냅니다. false이고 컨텍스트 길이를 초과하면 오류를 반환합니다.

</td>
<td>

true

</td>
</tr>
</tbody>
</table>

나머지 `options` 프로퍼티는 [Ollama 유효한 매개변수 및 값](https://github.com/ollama/ollama/blob/main/docs/modelfile.md#valid-parameters-and-values)과 [Ollama 타입](https://github.com/ollama/ollama/blob/main/api/types.go)을 기반으로 합니다. 기본값은 [Ollama 타입 기본값](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364)을 기준으로 설정되어 있습니다.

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

spring.ai.ollama.embedding.numa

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

spring.ai.ollama.embedding.num-ctx

</td>
<td>

다음 토큰을 생성하는 데 사용되는 컨텍스트 윈도우의 크기를 설정합니다.

</td>
<td>

2048

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-batch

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

spring.ai.ollama.embedding.num-gpu

</td>
<td>

GPU로 전송할 레이어 수입니다. macOS에서는 Metal 지원을 활성화하기 위해 기본값이 1이며, 비활성화하려면 0으로 설정합니다. 여기서 1은 NumGPU를 동적으로 설정해야 함을 나타냅니다.

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.main-gpu

</td>
<td>

다중 GPU를 사용할 때, 모든 GPU에 걸쳐 계산을 분할하는 오버헤드가 크지 않은 작은 텐서에 어떤 GPU를 사용할지 제어합니다. 해당 GPU는 임시 결과를 위한 스크래치 버퍼를 저장하기 위해 약간 더 많은 VRAM을 사용합니다.

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.low-vram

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

spring.ai.ollama.embedding.f16-kv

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

spring.ai.ollama.embedding.logits-all

</td>
<td>

마지막 토큰뿐만 아니라 모든 토큰에 대한 로짓(logits)을 반환합니다. 완성(completions) 결과에서 logprobs를 반환받으려면 이 값을 true로 설정해야 합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.vocab-only

</td>
<td>

가중치는 제외하고 어휘집(vocabulary)만 로드합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.use-mmap

</td>
<td>

기본적으로 모델은 메모리에 매핑(mmap)되므로, 시스템은 필요에 따라 모델의 필요한 부분만 로드할 수 있습니다. 그러나 모델 크기가 전체 RAM 용량보다 크거나 시스템의 사용 가능한 메모리가 부족한 경우, mmap을 사용하면 페이지 아웃 위험이 증가하여 성능에 부정적인 영향을 미칠 수 있습니다. mmap을 비활성화하면 로드 시간은 느려지지만 mlock을 사용하지 않는 경우 페이지 아웃을 줄일 수 있습니다. 단, 모델 크기가 전체 RAM보다 큰 경우 mmap을 끄면 모델이 전혀 로드되지 않을 수 있습니다.

</td>
<td>

null

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.use-mlock

</td>
<td>

모델을 메모리에 고정하여 메모리 매핑 시 스왑 아웃(swapped out)되는 것을 방지합니다. 이렇게 하면 성능이 향상될 수 있지만, 실행에 더 많은 RAM이 필요하고 모델이 RAM에 로드되는 동안 로드 시간이 느려질 수 있어 메모리 매핑의 장점 중 일부를 포기해야 합니다.

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-thread

</td>
<td>

계산 중에 사용할 스레드 수를 설정합니다. 기본적으로 Ollama는 최적의 성능을 위해 이를 자동으로 감지합니다. 이 값은 (논리 코어 수가 아닌) 시스템의 물리적 CPU 코어 수로 설정하는 것이 좋습니다. 0 = 런타임이 결정하도록 함

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-keep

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

spring.ai.ollama.embedding.seed

</td>
<td>

생성에 사용할 난수 시드를 설정합니다. 특정 숫자로 설정하면 모델이 동일한 프롬프트에 대해 동일한 텍스트를 생성합니다.

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-predict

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

spring.ai.ollama.embedding.top-k

</td>
<td>

엉뚱한 텍스트를 생성할 확률을 줄입니다. 높은 값(예: 100)은 더 다양한 답변을 제공하고, 낮은 값(예: 10)은 더 보수적인 답변을 제공합니다.

</td>
<td>

40

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.top-p

</td>
<td>

top-k와 함께 동작합니다. 높은 값(예: 0.95)은 더 다양한 텍스트를 생성하고, 낮은 값(예: 0.5)은 더 집중되고 보수적인 텍스트를 생성합니다.

</td>
<td>

0.9

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.min-p

</td>
<td>

top_p의 대안으로, 품질과 다양성의 균형을 맞추는 것을 목표로 합니다. 매개변수 p는 가장 확률이 높은 토큰의 확률에 비례하여 고려될 토큰의 최소 확률을 나타냅니다. 예를 들어 p=0.05이고 가장 확률이 높은 토큰의 확률이 0.9인 경우, 값이 0.045 미만인 로짓은 필터링됩니다.

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.tfs-z

</td>
<td>

Tail-free sampling은 출력에서 확률이 낮은 토큰의 영향을 줄이는 데 사용됩니다. 높은 값(예: 2.0)은 영향을 더 많이 줄이고, 1.0은 이 설정을 비활성화합니다.

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.typical-p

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

spring.ai.ollama.embedding.repeat-last-n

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

spring.ai.ollama.embedding.temperature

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

spring.ai.ollama.embedding.repeat-penalty

</td>
<td>

반복에 대해 얼마나 강하게 페널티를 부여할지 설정합니다. 높은 값(예: 1.5)은 반복에 대해 더 강하게 페널티를 부여하고, 낮은 값(예: 0.9)은 더 관대해집니다.

</td>
<td>

1.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.presence-penalty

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

spring.ai.ollama.embedding.frequency-penalty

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

spring.ai.ollama.embedding.mirostat

</td>
<td>

Perplexity(혼란도)를 제어하기 위해 Mirostat 샘플링을 활성화합니다. (기본값: 0, 0 = 비활성화, 1 = Mirostat, 2 = Mirostat 2.0)

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.mirostat-tau

</td>
<td>

출력의 일관성과 다양성 사이의 균형을 제어합니다. 낮은 값을 사용하면 더 집중되고 일관된 텍스트가 생성됩니다.

</td>
<td>

5.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.mirostat-eta

</td>
<td>

생성된 텍스트의 피드백에 알고리즘이 얼마나 빠르게 반응하는지에 영향을 미칩니다. 학습률이 낮으면 조정 속도가 느려지고, 학습률이 높으면 알고리즘이 더 민감하게 반응합니다.

</td>
<td>

0.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.penalize-newline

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

spring.ai.ollama.embedding.stop

</td>
<td>

사용할 정지 시퀀스(stop sequences)를 설정합니다. 이 패턴이 발견되면 LLM은 텍스트 생성을 중단하고 반환합니다. modelfile에 별도의 stop 매개변수를 여러 개 지정하여 다중 정지 패턴을 설정할 수 있습니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.functions

</td>
<td>

단일 프롬프트 요청에서 함수 호출(function calling)에 사용할 함수 이름 목록입니다. 이 이름을 가진 함수는 toolCallbacks 레지스트리에 존재해야 합니다.

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.ollama.embedding` 접두사가 붙은 모든 프로퍼티는 `EmbeddingRequest` 호출 시 요청별 [런타임 옵션](#embedding-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 (Runtime Options) {#embedding-options}

[OllamaEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaEmbeddingOptions.java)는 사용할 모델, 로우 레벨 GPU 및 CPU 튜닝 등과 같은 Ollama 구성을 제공합니다.

::: warning
`OllamaOptions` 클래스는 지원 중단(deprecated)되었습니다. 대신 채팅 모델에는 `OllamaChatOptions`를, 임베딩 모델에는 `OllamaEmbeddingOptions`를 사용하세요. 새로운 클래스들은 타입 안전하고 모델에 특화된 구성 옵션을 제공합니다.
:::

기본 옵션은 `spring.ai.ollama.embedding` 프로퍼티를 사용하여 구성할 수도 있습니다.

시작 시에는 `OllamaEmbeddingModel(OllamaApi ollamaApi, OllamaEmbeddingOptions options)`을 사용하여 모든 임베딩 요청에 사용될 기본 옵션을 구성할 수 있습니다.
런타임에는 `EmbeddingRequest`의 일부로 `OllamaEmbeddingOptions` 인스턴스를 사용하여 기본 옵션을 재정의할 수 있습니다.

예를 들어 특정 요청에 대해 기본 모델 이름을 재정의하려면 다음과 같이 합니다:

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name"))
            .truncates(false)
            .build());
```

## 모델 자동 다운로드 (Auto-pulling Models) {#auto-pulling-models}

Spring AI Ollama는 Ollama 인스턴스에 모델이 없는 경우 모델을 자동으로 다운로드(pull)할 수 있습니다.
이 기능은 새로운 환경에 애플리케이션을 배포할 때뿐만 아니라 개발 및 테스트 시에도 특히 유용합니다.

::: tip
수천 개의 무료 [GGUF Hugging Face 모델](https://huggingface.co/models?library=gguf&amp;sort=trending)도 이름을 통해 가져올 수 있습니다.
:::

모델을 가져오는 세 가지 전략이 있습니다:

- `always` (`PullModelStrategy.ALWAYS`에 정의됨): 모델이 이미 사용 가능한 상태이더라도 항상 모델을 다시 가져옵니다. 최신 버전의 모델을 사용하고 있는지 확인할 때 유용합니다.
- `when_missing` (`PullModelStrategy.WHEN_MISSING`에 정의됨): 모델이 아직 사용 가능하지 않은 경우에만 가져옵니다. 이 경우 이전 버전의 모델을 사용할 수도 있습니다.
- `never` (`PullModelStrategy.NEVER`에 정의됨): 모델을 자동으로 가져오지 않습니다.

::: danger
모델 다운로드 중에 발생할 수 있는 지연 때문에 프로덕션 환경에서는 자동 다운로드를 권장하지 않습니다. 대신 필요한 모델을 사전에 검토하고 미리 다운로드하는 것을 고려하세요.
:::

구성 프로퍼티와 기본 옵션을 통해 정의된 모든 모델은 애플리케이션 시작 시 자동으로 다운로드될 수 있습니다.
구성 프로퍼티를 사용하여 다운로드 전략, 타임아웃, 최대 재시도 횟수를 설정할 수 있습니다:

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
애플리케이션은 지정된 모든 모델이 Ollama에서 사용 가능해질 때까지 초기화를 완료하지 않습니다. 모델 크기와 인터넷 연결 속도에 따라 애플리케이션의 시작 시간이 크게 느려질 수 있습니다.
:::

시작 시 추가 모델을 초기화할 수 있으며, 이는 런타임에 동적으로 사용되는 모델에 유용합니다:

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          additional-models:
            - mxbai-embed-large
            - nomic-embed-text
```

가져오기 전략을 특정 유형의 모델에만 적용하려는 경우, 초기화 작업에서 임베딩 모델을 제외할 수 있습니다:

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          include: false
```

이 구성은 임베딩 모델을 제외한 모든 모델에 가져오기 전략을 적용합니다.

## HuggingFace 모델 {#_huggingface_models}

Ollama는 모든 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 임베딩 모델에 기본적으로(out of the box) 접근할 수 있습니다.
이러한 모델은 이름(`ollama pull hf.co/<username>/<model-repository>`)을 지정하여 직접 가져오거나, 자동 다운로드 전략을 구성할 수 있습니다: [모델 자동 다운로드(Auto-pulling Models)](#auto-pulling-models):

```
spring.ai.ollama.embedding.model=hf.co/mixedbread-ai/mxbai-embed-large-v1
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.embedding.model`: 사용할 [Hugging Face GGUF 모델](https://huggingface.co/models?library=gguf&amp;sort=trending)을 지정합니다.
- `spring.ai.ollama.init.pull-model-strategy=always`: (선택 사항) 시작 시 모델 자동 다운로드를 활성화합니다.
  프로덕션 환경에서는 지연을 방지하기 위해 모델을 미리 다운로드해야 합니다: `ollama pull hf.co/mixedbread-ai/mxbai-embed-large-v1`.

## 샘플 컨트롤러 {#_sample_controller}

이렇게 하면 클래스에 주입할 수 있는 `EmbeddingModel` 구현체가 생성됩니다.
다음은 `EmbeddingModel` 구현체를 사용하는 간단한 `@Controller` 클래스의 예시입니다.

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 수동 구성 {#_manual_configuration}

Spring Boot를 사용하지 않는 경우, `OllamaEmbeddingModel`을 수동으로 구성할 수 있습니다.
이를 위해 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 spring-ai-ollama 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

::: info
`spring-ai-ollama` 의존성은 `OllamaChatModel`에 대한 접근도 제공합니다.
`OllamaChatModel`에 대한 자세한 내용은 [Ollama 채팅 클라이언트(Ollama Chat Client)](../chat/ollama-chat.html) 섹션을 참조하세요.
:::

다음으로 `OllamaEmbeddingModel` 인스턴스를 생성하고 전용 `chroma/all-minilm-l6-v2-f32` 임베딩 모델을 사용하여 두 입력 텍스트에 대한 임베딩을 계산합니다:

```java
var ollamaApi = OllamaApi.builder().build();

var embeddingModel = new OllamaEmbeddingModel(this.ollamaApi,
        OllamaEmbeddingOptions.builder()
			.model(OllamaModel.MISTRAL.id())
            .build());

EmbeddingResponse embeddingResponse = this.embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("chroma/all-minilm-l6-v2-f32"))
            .truncate(false)
            .build());
```

`OllamaEmbeddingOptions`는 모든 임베딩 요청에 대한 구성 정보를 제공합니다.