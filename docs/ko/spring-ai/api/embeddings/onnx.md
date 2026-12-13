# Transformers (ONNX) 임베딩

`TransformersEmbeddingModel`은 선택한 [문장 트랜스포머(sentence transformer)](https://www.sbert.net/)를 사용하여 로컬에서 [문장 임베딩(sentence embeddings)](https://www.sbert.net/examples/applications/computing-embeddings/README.html#sentence-embeddings-with-transformers)을 계산하는 `EmbeddingModel` 구현체입니다.

모든 [HuggingFace 임베딩 모델](https://huggingface.co/spaces/mteb/leaderboard)을 사용할 수 있습니다.

이 모델은 [Open Neural Network Exchange (ONNX)](https://onnx.ai/) 포맷으로 직렬화된 [사전 학습된(pre-trained)](https://www.sbert.net/docs/pretrained_models.html) 트랜스포머 모델을 사용합니다.

Java에서 ONNX 모델을 실행하고 임베딩을 계산하기 위해 [Deep Java Library](https://djl.ai/) 및 Microsoft [ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html) 라이브러리가 적용됩니다.

## 사전 요구 사항 {#_prerequisites}

Java에서 실행하려면 **토크나이저(Tokenizer)와 트랜스포머 모델을 `ONNX` 포맷으로 직렬화**해야 합니다.

optimum-cli로 직렬화하기 - 이를 달성하는 빠르고 간단한 방법 중 하나는 [optimum-cli](https://huggingface.co/docs/optimum/exporters/onnx/usage_guides/export_a_model#exporting-a-model-to-onnx-using-the-cli) 명령줄 도구를 사용하는 것입니다.
다음 스니펫은 Python 가상 환경을 준비하고, 필요한 패키지를 설치한 후 `optimum-cli`를 사용하여 지정된 모델을 직렬화(즉, 내보내기)합니다.

```bash
python3 -m venv venv
source ./venv/bin/activate
(venv) pip install --upgrade pip
(venv) pip install optimum onnx onnxruntime sentence-transformers
(venv) optimum-cli export onnx --model sentence-transformers/all-MiniLM-L6-v2 onnx-output-folder
```

이 스니펫은 [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) 트랜스포머를 `onnx-output-folder` 폴더로 내보냅니다. 이 폴더에는 임베딩 모델에서 사용하는 `tokenizer.json` 및 `model.onnx` 파일이 포함됩니다.

all-MiniLM-L6-v2 대신 다른 HuggingFace 트랜스포머 식별자를 선택하거나 직접 파일 경로를 제공할 수도 있습니다.

## 자동 구성 {#_auto_configuration}

::: info
Spring AI의 자동 구성(auto-configuration) 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 ONNX Transformer Embedding Model을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-transformers</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-transformers'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
빌드 시스템에 해당 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.
:::

설정하려면 `spring.ai.embedding.transformer.*` 프로퍼티를 사용하세요.

예를 들어, [intfloat/e5-small-v2](https://huggingface.co/intfloat/e5-small-v2) 텍스트 임베딩 모델로 클라이언트를 구성하려면 *application.properties* 파일에 다음을 추가합니다.

```text
spring.ai.embedding.transformer.onnx.model-uri=https://huggingface.co/intfloat/e5-small-v2/resolve/main/model.onnx
spring.ai.embedding.transformer.tokenizer.uri=https://huggingface.co/intfloat/e5-small-v2/raw/main/tokenizer.json
```

지원되는 전체 프로퍼티 목록은 다음과 같습니다.

### 임베딩 프로퍼티 {#_embedding_properties}

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.embedding` 접두사가 붙은 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.embedding=transformers (기본적으로 활성화되어 있음)

비활성화하려면: spring.ai.model.embedding=none (또는 transformers와 일치하지 않는 모든 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 하기 위해 도입되었습니다.
:::

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.embedding.transformer.enabled (제거되었으며 더 이상 유효하지 않음) | Transformer 임베딩 모델을 활성화합니다. | true |
| spring.ai.model.embedding | Transformer 임베딩 모델을 활성화합니다. | transformers |
| spring.ai.embedding.transformer.tokenizer.uri | ONNX 엔진에서 생성된 사전 학습된 HuggingFaceTokenizer의 URI(예: tokenizer.json). | onnx/all-MiniLM-L6-v2/tokenizer.json |
| spring.ai.embedding.transformer.tokenizer.options | ‘addSpecialTokens’, ‘modelMaxLength’, ‘truncation’, ‘padding’, ‘maxLength’, ‘stride’, ‘padToMultipleOf’와 같은 HuggingFaceTokenizer 옵션입니다. 기본값을 사용하려면 비워 두세요. | empty |
| spring.ai.embedding.transformer.cache.enabled | 원격 리소스 캐싱을 활성화합니다. | true |
| spring.ai.embedding.transformer.cache.directory | ONNX 모델과 같은 원격 리소스를 캐시할 디렉터리 경로입니다. | ${java.io.tmpdir}/spring-ai-onnx-model |
| spring.ai.embedding.transformer.onnx.model-uri | 기존의 사전 학습된 ONNX 모델입니다. | onnx/all-MiniLM-L6-v2/model.onnx |
| spring.ai.embedding.transformer.onnx.model-output-name | 임베딩 계산에 사용할 ONNX 모델의 출력 노드 이름입니다. | last_hidden_state |
| spring.ai.embedding.transformer.onnx.gpu-device-id | 실행할 GPU 장치 ID입니다. &gt;= 0인 경우에만 적용되며, 그렇지 않으면 무시됩니다. (추가적인 onnxruntime_gpu 의존성이 필요함) | -1 |
| spring.ai.embedding.transformer.metadata-mode | 임베딩 계산에 사용될 Document 콘텐츠 및 메타데이터의 부분을 지정합니다. | NONE |

### 오류 및 특수한 경우 {#_errors_and_special_cases}

::: info
`Caused by: ai.onnxruntime.OrtException: Supplied array is ragged,..`와 같은 오류가 발생하는 경우, 다음과 같이 `application.properties`에서 토크나이저 패딩도 활성화해야 합니다.

```text
spring.ai.embedding.transformer.tokenizer.options.padding=true
```
:::

::: info
`The generative output names don’t contain expected: last_hidden_state. Consider one of the available model outputs: token_embeddings, ….`와 같은 오류가 발생하는 경우, 모델에 맞게 모델 출력 이름을 올바른 값으로 설정해야 합니다.
오류 메시지에 나열된 이름들을 참고하세요.
예를 들면 다음과 같습니다:

```text
spring.ai.embedding.transformer.onnx.model-output-name=token_embeddings
```
:::

::: info
`ai.onnxruntime.OrtException: Error code - ORT_FAIL - message: Deserialize tensor onnx::MatMul_10319 failed.GetFileLength for ./model.onnx_data failed:Invalid fd was supplied: -1`과 같은 오류가 발생하는 경우,
이는 모델 크기가 2GB보다 커서 `model.onnx`와 `model.onnx_data`라는 두 개의 파일로 직렬화되었음을 의미합니다.

`model.onnx_data`는 [외부 데이터(External Data)](https://onnx.ai/onnx/repo-docs/ExternalData.html#external-data)라고 불리며 `model.onnx`와 동일한 디렉터리에 위치해야 합니다.

현재 유일한 해결 방법은 큰 `model.onnx_data` 파일을 Boot 애플리케이션을 실행하는 폴더에 복사하는 것입니다.
:::

::: info
`ai.onnxruntime.OrtException: Error code - ORT_EP_FAIL - message: Failed to find CUDA shared provider`와 같은 오류가 발생하는 경우,
이는 GPU 파라미터인 `spring.ai.embedding.transformer.onnx.gpu-device-id`를 사용하고 있지만 onnxruntime_gpu 의존성이 누락되었음을 의미합니다.

```text
<dependency>
    <groupId>com.microsoft.onnxruntime</groupId>
    <artifactId>onnxruntime_gpu</artifactId>
</dependency>
```

CUDA 버전에 따라 적절한 onnxruntime_gpu 버전을 선택하세요([ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html)).
:::

## 수동 구성 {#_manual_configuration}

Spring Boot를 사용하지 않는 경우, Onnx Transformers Embedding Model을 수동으로 구성할 수 있습니다.
이를 위해 프로젝트의 Maven `pom.xml` 파일에 `spring-ai-transformers` 의존성을 추가합니다.

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-transformers</artifactId>
</dependency>
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 새 `TransformersEmbeddingModel` 인스턴스를 생성하고, `setTokenizerResource(tokenizerJsonUri)` 및 `setModelResource(modelOnnxUri)` 메서드를 사용하여 내보낸 `tokenizer.json` 및 `model.onnx` 파일의 URI를 설정합니다. (`classpath:`, `file:`, `https:` URI 스키마 지원).

모델을 명시적으로 설정하지 않으면 `TransformersEmbeddingModel`의 기본값은 [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2)로 설정됩니다.

<table>
<tbody>
<tr>
<td>

차원 수(Dimensions)

</td>
<td>

384

</td>
</tr>
<tr>
<td>

평균 성능(Avg. performance)

</td>
<td>

58.80

</td>
</tr>
<tr>
<td>

속도(Speed)

</td>
<td>

14200 문장/초

</td>
</tr>
<tr>
<td>

크기(Size)

</td>
<td>

80MB

</td>
</tr>
</tbody>
</table>

다음 스니펫은 `TransformersEmbeddingModel`을 수동으로 사용하는 방법을 보여줍니다.

```java
TransformersEmbeddingModel embeddingModel = new TransformersEmbeddingModel();

// (선택 사항) 기본값: classpath:/onnx/all-MiniLM-L6-v2/tokenizer.json
embeddingModel.setTokenizerResource("classpath:/onnx/all-MiniLM-L6-v2/tokenizer.json");

// (선택 사항) 기본값: classpath:/onnx/all-MiniLM-L6-v2/model.onnx
embeddingModel.setModelResource("classpath:/onnx/all-MiniLM-L6-v2/model.onnx");

// (선택 사항) 기본값: ${java.io.tmpdir}/spring-ai-onnx-model
// 기본적으로 http/https 리소스만 캐시됩니다.
embeddingModel.setResourceCacheDirectory("/tmp/onnx-zoo");

// (선택 사항) "ai.onnxruntime.OrtException: Supplied array is ragged, ..."와 같은 오류가 발생하는 경우 토크나이저 패딩을 설정합니다.
embeddingModel.setTokenizerOptions(Map.of("padding", "true"));

embeddingModel.afterPropertiesSet();

List<List<Double>> embeddings = this.embeddingModel.embed(List.of("Hello world", "World is big"));

```

::: info
`TransformersEmbeddingModel`의 인스턴스를 수동으로 생성하는 경우, 프로퍼티를 설정한 후 클라이언트를 사용하기 전에 반드시 `afterPropertiesSet()` 메서드를 호출해야 합니다.
:::

첫 번째 `embed()` 호출 시 대용량 ONNX 모델을 다운로드하여 로컬 파일 시스템에 캐시합니다.
따라서 첫 번째 호출은 평소보다 오래 걸릴 수 있습니다.
`#setResourceCacheDirectory(<path>)` 메서드를 사용하여 ONNX 모델이 저장되는 로컬 폴더를 설정할 수 있습니다.
기본 캐시 폴더는 `${java.io.tmpdir}/spring-ai-onnx-model`입니다.

TransformersEmbeddingModel을 `Bean`으로 생성하는 것이 더 편리하며 권장됩니다.
이렇게 하면 `afterPropertiesSet()`을 수동으로 호출할 필요가 없습니다.

```java
@Bean
public EmbeddingModel embeddingModel() {
   return new TransformersEmbeddingModel();
}
```