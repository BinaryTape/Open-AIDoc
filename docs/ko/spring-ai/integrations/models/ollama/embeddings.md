# Ollama 임베딩 (Ollama Embeddings)

[Ollama](https://ollama.ai/)를 사용하면 다양한 [AI 모델](https://ollama.com/search?c=embedding)을 로컬에서 실행하고 이를 통해 임베딩을 생성할 수 있습니다.
임베딩은 부동 소수점 숫자의 벡터(목록)입니다.
두 벡터 간의 거리는 이들의 연관성을 측정합니다.
거리가 가까울수록 연관성이 높고, 거리가 멀수록 연관성이 낮음을 의미합니다.

`OllamaEmbeddingModel` 구현체는 Ollama [Embeddings API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-embeddings) 엔드포인트를 활용합니다.

## 사전 요구 사항 {#_prerequisites}

먼저 Ollama 인스턴스에 접근할 수 있어야 합니다.
다음과 같은 몇 가지 방법이 있습니다.

- 로컬 머신에 [Ollama를 다운로드하여 설치](https://ollama.com/download)합니다.
- [Testcontainers를 통해 Ollama를 구성하고 실행](../../../evaluation/testcontainers.md)합니다.

[Ollama 모델 라이브러리](https://ollama.com/search?c=embedding)에서 애플리케이션에 사용할 모델을 풀(pull)할 수 있습니다:

```shellscript
ollama pull <model-name>
```

또한 수천 개의 무료 [GGUF Hugging Face 모델](https://huggingface.co/models?library=gguf&amp;sort=trending) 중 원하는 모델을 풀할 수도 있습니다:

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

또는 필요한 모델을 자동으로 다운로드하도록 옵션을 활성화할 수도 있습니다: [모델 자동 풀링 (Auto-pulling Models)](#auto-pulling-models).

## 자동 구성 {#_auto_configuration}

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 저장소(Repositories) 섹션을 참조하세요.
:::

### 기본 프로퍼티 {#_base_properties}

`spring.ai.ollama` 접두사는 Ollama와의 연결을 구성하기 위한 프로퍼티 접두사입니다.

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

다음은 Ollama 연동을 초기화하고 [모델을 자동 풀링](#auto-pulling-models)하기 위한 프로퍼티입니다.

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

모델이 풀될 때까지 대기하는 시간입니다.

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
임베딩 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.embedding` 접두사를 사용하는 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.embedding=ollama (기본적으로 활성화되어 있습니다)

비활성화하려면: spring.ai.model.embedding=none (또는 ollama와 일치하지 않는 임의의 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 하기 위해 도입되었습니다.
:::

`spring.ai.ollama.embedding` 접두사는 Ollama 임베딩 모델을 구성하는 프로퍼티 접두사입니다.
여기에는 `model`, `keep-alive`, `truncate`와 같은 Ollama 요청 (고급) 파라미터뿐만 아니라 Ollama 모델 프로퍼티도 포함됩니다.

다음은 Ollama 임베딩 모델의 고급 요청 파라미터입니다:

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

spring.ai.ollama.embedding.keep-alive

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

각 입력의 끝부분을 컨텍스트 길이에 맞게 자릅니다(truncate). false로 설정되어 있고 컨텍스트 길이를 초과하면 오류를 반환합니다.

</td>
<td>

true

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.ollama.embedding` 접두사가 붙은 모든 프로퍼티는 런타임에 `EmbeddingRequest` 호출 시 요청별 [런타임 옵션](#embedding-options)을 추가하여 재정의할 수 있습니다.
:::

## 런타임 옵션 {#embedding-options}

[OllamaEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaEmbeddingOptions.java)는 사용할 모델, 저수준 GPU 및 CPU 튜닝 등과 같은 Ollama 구성을 제공합니다.

::: warning
`OllamaOptions` 클래스는 제거되었습니다.
채팅 모델에는 `OllamaChatOptions`를, 임베딩 모델에는 `OllamaEmbeddingOptions`를 사용하세요.
:::

기본 옵션은 `spring.ai.ollama.embedding` 프로퍼티를 사용하여 구성할 수도 있습니다.

시작 시점에 `OllamaEmbeddingModel.builder().options(…)`를 사용하여 모든 임베딩 요청에 사용될 기본 옵션을 구성합니다.
런타임에는 `EmbeddingRequest`의 일부로 `OllamaEmbeddingOptions` 인스턴스를 사용하여 기본 옵션을 재정의할 수 있습니다.

예를 들어 특정 요청에 대해 기본 모델 이름을 재정의하려면 다음과 같이 합니다:

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name")
            .truncate(false)
            .build()));
```

## 모델 자동 풀링 {#auto-pulling-models}

Spring AI Ollama는 Ollama 인스턴스에 모델이 없는 경우 모델을 자동으로 풀(pull)할 수 있습니다.
이 기능은 새로운 환경에 애플리케이션을 배포할 때뿐만 아니라 개발 및 테스트 시에도 매우 유용합니다.

::: tip
수천 개의 무료 [GGUF Hugging Face 모델](https://huggingface.co/models?library=gguf&amp;sort=trending) 중 원하는 모델을 이름으로 풀할 수도 있습니다.
:::

모델을 풀링하기 위한 세 가지 전략이 있습니다:

- `always` (`PullModelStrategy.ALWAYS`에 정의됨): 이미 사용 가능한 상태이더라도 항상 모델을 풀합니다.
  모델의 최신 버전을 사용하고 있는지 확인할 때 유용합니다.
- `when_missing` (`PullModelStrategy.WHEN_MISSING`에 정의됨): 모델이 아직 사용 가능하지 않은 경우에만 풀합니다.
  이 경우 이전 버전의 모델을 사용하게 될 수 있습니다.
- `never` (`PullModelStrategy.NEVER`에 정의됨): 모델을 자동으로 풀하지 않습니다.

::: danger
모델 다운로드 중 지연이 발생할 수 있으므로 프로덕션 환경에서는 자동 풀링을 권장하지 않습니다.
대신 사전에 필요한 모델을 평가하고 미리 다운로드해 두는 것을 고려하세요.
:::

구성 프로퍼티 및 기본 옵션을 통해 정의된 모든 모델은 시작 시점에 자동으로 풀될 수 있습니다.
구성 프로퍼티를 사용하여 풀 전략, 타임아웃, 최대 재시도 횟수를 구성할 수 있습니다:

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
지정된 모든 모델이 Ollama에서 사용 가능해질 때까지 애플리케이션의 초기화가 완료되지 않습니다.
모델 크기와 인터넷 연결 속도에 따라 애플리케이션의 시작 시간이 크게 느려질 수 있습니다.
:::

런타임에 동적으로 사용되는 모델을 위해 시작 시점에 추가 모델을 초기화할 수 있습니다:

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

특정 유형의 모델에만 풀링 전략을 적용하려는 경우, 초기화 작업에서 임베딩 모델을 제외할 수 있습니다:

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          include: false
```

이 구성은 임베딩 모델을 제외한 모든 모델에 풀링 전략을 적용합니다.

## HuggingFace 모델 {#_huggingface_models}

Ollama는 별도의 설정 없이도 모든 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 임베딩 모델에 접근할 수 있습니다.
이러한 모델은 이름(`ollama pull hf.co/<username>/<model-repository>`)으로 풀하거나 자동 풀링 전략([모델 자동 풀링](#auto-pulling-models))을 구성하여 사용할 수 있습니다:

```
spring.ai.ollama.embedding.model=hf.co/mixedbread-ai/mxbai-embed-large-v1
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.embedding.model`: 사용할 [Hugging Face GGUF 모델](https://huggingface.co/models?library=gguf&amp;sort=trending)을 지정합니다.
- `spring.ai.ollama.init.pull-model-strategy=always`: (선택 사항) 시작 시점에 자동 모델 풀링을 활성화합니다.
  프로덕션 환경에서는 지연을 피하기 위해 `ollama pull hf.co/mixedbread-ai/mxbai-embed-large-v1` 명령으로 모델을 미리 다운로드해 두어야 합니다.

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

Spring Boot를 사용하지 않는 경우 `OllamaEmbeddingModel`을 수동으로 구성할 수 있습니다.
이를 위해 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 `spring-ai-ollama` 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

::: info
`spring-ai-ollama` 의존성은 `OllamaChatModel`에 대한 접근도 제공합니다.
`OllamaChatModel`에 대한 자세한 정보는 [Ollama Chat 클라이언트](./chat.md) 섹션을 참조하세요.
:::

다음으로 `OllamaEmbeddingModel` 인스턴스를 생성하고, 이를 사용하여 전용 `chroma/all-minilm-l6-v2-f32` 임베딩 모델로 두 입력 텍스트에 대한 임베딩을 계산합니다:

```java
var ollamaApi = OllamaApi.builder().build();

var embeddingModel = OllamaEmbeddingModel.builder()
    .ollamaApi(ollamaApi)
    .options(OllamaEmbeddingOptions.builder()
        .model("chroma/all-minilm-l6-v2-f32")
        .build())
    .build();

EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("chroma/all-minilm-l6-v2-f32")
            .truncate(false)
            .build()));
```

`OllamaEmbeddingOptions`는 모든 임베딩 요청에 대한 구성 정보를 제공합니다.