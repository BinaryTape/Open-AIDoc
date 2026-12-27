# Quixotic AI Embeddings

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)는 [Quixotic AI](https://qxotic.ai) 프로젝트에서 개발한 순수 JVM 추론 엔진입니다.
별도의 추론 서버나 외부 서비스 없이, 애플리케이션의 JVM 내부에서 GGUF 임베딩 및 리랭킹(reranking) 모델을 직접 실행합니다.

Spring AI 애플리케이션은 두 개의 클래스를 통해 jinfer를 사용합니다:

- `JinferEmbeddingModel`은 Spring AI의 `EmbeddingModel`을 구현합니다.
- `JinferDocumentPostProcessor`는 RAG `DocumentPostProcessor`를 구현하며, 로컬 리랭커(reranker) 모델을 사용하여 검색된 문서를 재순위화합니다.
  자세한 내용은 [리랭킹](#reranking)을 참조하세요.

::: info
jinfer Spring AI 통합은 Spring AI 저장소의 일부가 아니며, Quixotic AI 프로젝트에서 유지 관리하는 외부 모듈입니다.
해당 아티팩트는 `com.qxotic` 그룹으로 Maven Central에 배포됩니다.
:::

## 필수 조건 {#_prerequisites}

- [Quixotic AI Chat](./chat.md#_prerequisites)과 동일한 Java 25, JVM 플래그 및 Spring Boot 요구 사항을 따릅니다.
- [지원되는 모델](#_supported_models)에 나열된 임베딩 또는 리랭킹 모델 패밀리가 클래스패스에 있어야 합니다.

모델은 로컬 `.gguf` 경로 또는 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`과 같은 [모델 참조(model reference)](./chat.md#_model_references) 형태로 설정합니다.
모델 참조는 애플리케이션이 시작될 때 또는 모델을 직접 빌드할 때 다운로드된 후 캐시됩니다.

### 지원되는 모델 {#_supported_models}

<table>
<tbody>
<tr>
<td>

모델

</td>
<td>

아티팩트

</td>
<td>

설명

</td>
</tr>
<tr>
<td>

[EmbeddingGemma 2](https://huggingface.co/unsloth/embeddinggemma-2-GGUF)

</td>
<td>

`jinfer-gemma-embedding2`

</td>
<td>

텍스트뿐만 아니라 `media` 프로젝터를 통해 이미지, 오디오, 비디오를 지원합니다. [미디어 임베딩](#media-embeddings)을 참조하세요. 768 차원이며, Matryoshka 학습을 통해 최저 128 차원까지 지원합니다.

</td>
</tr>
<tr>
<td>

[Qwen3-Embedding](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B-GGUF) (0.6B, 4B, 8B)

</td>
<td>

`jinfer-qwen3`

</td>
<td>

Matryoshka 학습 적용: 요청별로 출력 차원을 줄일 수 있습니다.

</td>
</tr>
<tr>
<td>

[LFM2.5-Embedding-350M](https://huggingface.co/LiquidAI/LFM2.5-Embedding-350M-GGUF)

</td>
<td>

`jinfer-lfm2`

</td>
<td>

고정 출력 차원입니다.

</td>
</tr>
<tr>
<td>

[Qwen3-Reranker](https://huggingface.co/mradermacher/Qwen3-Reranker-0.6B-GGUF)

</td>
<td>

`jinfer-qwen3`

</td>
<td>

리랭커입니다. 점수는 `[0, 1]` 범위의 확률값입니다.

</td>
</tr>
<tr>
<td>

[LFM2.5-ColBERT-350M](https://huggingface.co/LiquidAI/LFM2.5-ColBERT-350M-GGUF)

</td>
<td>

`jinfer-lfm2`

</td>
<td>

리랭커입니다. 점수는 확률이 아닌 32개의 토큰별 MaxSim 코사인 유사도의 합이며, 음수가 될 수 있습니다.

</td>
</tr>
</tbody>
</table>

`jinfer-models-all`에는 모든 모델 패밀리가 포함되어 있습니다.

## 자동 구성 {#_auto_configuration}

jinfer Spring Boot 스타터와 필요한 모델 패밀리를 추가합니다.
[Quixotic AI Chat](./chat.md#_auto_configuration)에 안내된 대로 두 BOM을 모두 임포트하세요.

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-qwen3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-qwen3'
}
```

:::

선택 사항인 `jam-native` 및 `jam-vector` 런타임 의존성을 추가하면 추론 속도를 높일 수 있습니다.
[선택적 행렬 곱셈 백엔드](./chat.md#_optional_matrix_multiplication_backends)를 참조하세요.

### 임베딩 프로퍼티 {#_embedding_properties}

::: info
챗 모델과 달리 jinfer 임베딩 모델은 `spring.ai.model.embedding=jinfer`를 통해 명시적으로 선택해야 합니다.
`spring.ai.jinfer.embedding.model`만 설정하는 것으로는 활성화되지 않습니다.
:::

jinfer 임베딩 모델의 프로퍼티 접두사는 `spring.ai.jinfer.embedding`입니다.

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

임베딩 프로바이더를 선택합니다. `jinfer`로 설정하세요.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.model

</td>
<td>

**필수.** 로컬 GGUF 경로 또는 모델 참조(예: `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`)입니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.companions.media

</td>
<td>

로컬 경로 또는 모델 참조로 제공되는 EmbeddingGemma 2와 같은 멀티모달 임베더의 멀티모달 프로젝터(`mmproj`)입니다. [미디어 문서](#media-embeddings) 기능을 활성화합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.context-capacity

</td>
<td>

배치 윈도우 및 각 임베딩 텍스트의 최대 길이(토큰 단위)입니다. 이미지, 오디오 및 비디오 입력도 위치를 차지합니다. 값이 클수록 한 번의 순전파(forward pass)에 더 많은 텍스트를 처리할 수 있고 더 긴 텍스트를 수용할 수 있지만 메모리를 더 많이 사용합니다. `0`으로 설정하면 4096 토큰을 사용하거나, 모델의 최대 컨텍스트 길이가 이보다 작을 경우 해당 길이를 사용합니다. `-1`은 모델의 최대 컨텍스트 길이를 사용합니다.

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.dimensions

</td>
<td>

차원을 설정하지 않은 모든 호출에 적용될 임베딩 너비(차원)이자, `dimensions()`가 벡터 스토어에 보고하는 너비입니다. `0`으로 설정하면 모델의 기본 너비를 사용합니다. Matryoshka 모델은 지원 범위 내의 모든 너비를 허용합니다(EmbeddingGemma 2: 128~768, Qwen3-Embedding: 32부터 기본 너비까지). 고정 너비 모델은 기본 너비만 허용합니다. 그 외의 값을 설정하면 시작 시 실패합니다.

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

```yaml
spring:
  ai:
    model:
      embedding: jinfer
    jinfer:
      embedding:
        model: Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0
        context-capacity: 2048
```

챗 모델과 임베딩 모델을 함께 구성할 수 있습니다.
예를 들어, RAG 애플리케이션은 챗 모델, 임베딩 모델, 그리고 인메모리 `SimpleVectorStore`를 단일 JVM 내에서 함께 실행할 수 있습니다.

## 런타임 옵션 {#embedding-options}

`JinferEmbeddingModel`은 표준 Spring AI `EmbeddingOptions`를 지원합니다:

- `dimensions`: 벡터를 더 작은 크기로 잘라내고(truncate) 다시 L2 정규화(L2-normalize)합니다.
  이 옵션은 Matryoshka 학습된 모델에서만 동작합니다. EmbeddingGemma 2는 128부터 768까지의 크기를 수용하며, Qwen3-Embedding은 32부터 기본 차원까지의 크기를 수용합니다.
  출력 차원이 고정된 모델은 잘린 접두사(truncated prefix)를 반환하는 대신 이 옵션을 거부합니다.
- `model`: 로드된 모델이어야 하거나 설정하지 않아야 합니다.
  각 인스턴스는 하나의 GGUF 파일에 바인딩됩니다.

```java
EmbeddingResponse response = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        EmbeddingOptions.builder().dimensions(256).build()));
```

`dimensions(int)` 빌더 메서드 또는 `spring.ai.jinfer.embedding.dimensions` 프로퍼티는 차원을 지정하지 않은 모든 호출에 대한 너비를 설정하며, `dimensions()`는 해당 너비를 반환합니다.
벡터 스토어는 별도의 옵션 없이 임베딩을 수행하며, 일부는 `dimensions()`를 기반으로 테이블 크기를 결정하므로, 더 짧은 Matryoshka 벡터를 저장할 때 이 방법을 사용합니다.
요청별로 지정된 `dimensions` 값이 있는 경우 해당 요청에 대해 항상 우선 적용됩니다.

`JinferEmbeddingModel`은 입력을 배치 단위로 처리하므로, 한 번의 순전파로 여러 텍스트를 동시에 임베딩합니다.
따라서 수백 개의 RAG 청크를 수집(ingest)할 때 청크당 한 번씩 처리하지 않고 몇 번의 패스만으로 완료됩니다.
반환되는 사용량 정보의 토큰 수는 추정치가 아닌 모델의 실제 토크나이저를 통해 계산됩니다.

### 쿼리 및 문서 프레이밍 {#_query_and_document_framing}

검색용 임베딩 모델은 쿼리, 문서, 또는 둘 다의 앞에 태스크 프롬프트를 붙이도록 학습됩니다.
`JinferEmbeddingModel`은 호출하는 메서드에 따라 모델 카드에 정의된 프롬프트를 적용합니다:

- `embed(String)`: 검색 쿼리를 임베딩하므로 쿼리 프롬프트를 추가합니다.
  `VectorStore.similaritySearch`가 이 메서드를 사용합니다.
- `embed(Document)` 및 `embed(List<Document>, EmbeddingOptions, BatchingStrategy)`: 문서를 임베딩하므로 문서 프롬프트를 추가합니다.
  벡터 스토어의 `add`에서 이 메서드들을 사용합니다.
- `call(EmbeddingRequest)`, `embed(List<String>)`, `embedForResponse(List<String>)`: 주어진 텍스트를 있는 그대로 임베딩합니다.

예를 들어, LFM2.5-Embedding은 쿼리 앞에 `query: `, 문서 앞에 `document: ` 접두사를 추가하며, Qwen3-Embedding은 쿼리 앞에 인스트럭션을 추가하고 문서는 그대로 둡니다. EmbeddingGemma 2는 검색 쿼리 및 문서 전용 프롬프트를 사용합니다.
따라서 벡터 스토어는 단일 `JinferEmbeddingModel` 빈만으로 양쪽 모두를 올바르게 임베딩할 수 있습니다.
인덱스를 생성할 때와 검색할 때 동일한 모델 파일, 양자화(quantization), 너비 및 프레이밍을 유지해야 합니다.

## 미디어 임베딩 {#media-embeddings}

멀티모달 프로젝터가 `media` 컴패니언으로 구성된 경우, EmbeddingGemma 2는 이미지, 오디오, 비디오를 텍스트와 동일한 벡터 공간으로 임베딩할 수 있습니다.
`spring.ai.jinfer.embedding.companions.media`를 설정하거나 빌더에서 `companion("media", …)` 또는 `companionPath("media", …)`를 호출하세요.

```yaml
spring:
  ai:
    model:
      embedding: jinfer
    jinfer:
      embedding:
        model: unsloth/embeddinggemma-2-GGUF:Q8_0
        companions:
          media: unsloth/embeddinggemma-2-GGUF/mmproj-BF16.gguf
        context-capacity: 8192
        dimensions: 256
```

텍스트 대신 이미지, 오디오, 비디오 `Media`를 포함하는 `Document`는 모델 카드의 지침에 따라 태스크 프롬프트 없이 해당 미디어로부터 직접 임베딩됩니다.
텍스트 문서와 쿼리는 프롬프트를 그대로 유지하므로, 텍스트 쿼리를 통해 일치하는 미디어 문서를 찾을 수 있습니다.

```java
float[] photo = embeddingModel.embed(Document.builder()
        .media(new Media(MimeTypeUtils.IMAGE_PNG, Path.of("photo.png").toUri()))
        .build());
float[] query = embeddingModel.embed("a photo of a cat");
```

`embed(List<Document>, EmbeddingOptions, BatchingStrategy)`는 텍스트와 미디어 문서가 혼합된 입력을 지원하며, 문서 순서대로 벡터를 반환합니다.
각 미디어 문서는 독립된 순전파를 통해 임베딩됩니다.

미디어는 인라인 바이트 또는 로컬 파일에서 읽어오며, 원격 URL은 거부됩니다.
비디오는 `file:` URI로 전달되어야 하며, (`PATH` 환경 변수에 등록된) `ffmpeg`를 사용해 초당 1프레임, 최대 32프레임까지 샘플링됩니다.
PDF 등 지원되지 않는 기타 미디어 타입은 거부됩니다.
프로젝터 없이 로드된 모델은 미디어 문서를 거부합니다.

::: info
Spring AI 벡터 스토어는 `add` 시 텍스트 문서만 허용하므로, `EmbeddingModel`을 통해 생성된 미디어 벡터는 직접 저장해야 합니다.
:::

## 관측성 {#_observability}

`JinferEmbeddingModel`은 `jinfer` 프로바이더 이름을 사용하여 Spring AI의 표준 임베딩 모델 관측 지표를 기록합니다.
자동 구성은 애플리케이션의 `ObservationRegistry` 및 선택적 `EmbeddingModelObservationConvention` 빈을 활용합니다.
[EmbeddingModel 관측성](../../../observability/index.md#_embeddingmodel)을 참조하세요.

## 리랭킹 {#reranking}

리랭커(reranker)는 임베딩 유사도 대신 검색된 문서가 실제로 쿼리에 대한 답을 제공하는지 여부에 따라 각 문서의 점수를 매깁니다.
`JinferDocumentPostProcessor`는 RAG `DocumentPostProcessor` 인터페이스를 구현하며 로컬 리랭커 모델을 실행합니다.

### 리랭킹 프로퍼티 {#_reranking_properties}

리랭커 빈은 `spring.ai.jinfer.rerank.model`이 설정될 때 생성됩니다.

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

spring.ai.jinfer.rerank.model

</td>
<td>

리랭커를 위한 로컬 GGUF 경로 또는 모델 참조(예: `mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0`)입니다. 이 값을 설정하면 빈이 생성됩니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.context-capacity

</td>
<td>

쿼리와 문서를 합친 최대 길이(토큰 단위)입니다. `0`으로 설정하면 4096 토큰을 사용하거나, 모델의 최대 컨텍스트 길이가 이보다 작을 경우 해당 길이를 사용합니다. `-1`은 모델의 최대 컨텍스트 길이를 사용합니다.

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.instruction

</td>
<td>

리랭커에 전달되는 태스크 인스트럭션입니다. 설정하지 않으면 모델 카드에 명시된 문구가 사용됩니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.top-k

</td>
<td>

상위 `top-k`개의 가장 우수한 문서만 유지합니다. `0`은 모든 문서를 유지합니다.

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.min-score

</td>
<td>

이 값보다 낮은 점수를 받은 문서를 제외합니다. Qwen3-Reranker 점수는 확률값이므로 `0.5`는 모델이 "예"라고 답함을 의미합니다. LFM2.5-ColBERT 점수는 음수가 될 수 있고 확률값이 아니므로 순위 지정이나 상대적인 임계값 용도로만 사용해야 합니다.

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### RAG 파이프라인에서 리랭커 사용하기 {#_using_the_reranker_in_a_rag_pipeline}

자동 구성된 `DocumentPostProcessor`를 `RetrievalAugmentationAdvisor`에 추가합니다:

```java
@Bean
RetrievalAugmentationAdvisor ragAdvisor(VectorStore vectorStore, DocumentPostProcessor reranker) {
    return RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
            .vectorStore(vectorStore)
            .topK(20)                       // 문서를 넉넉하게 검색한 후 ...
            .build())
        .documentPostProcessors(reranker)   // ... 리랭커가 최적의 문서만 남기도록 합니다
        .build();
}
```

반환되는 문서는 가장 관련성이 높은 순으로 정렬됩니다.
각 문서의 `getScore()`에는 리랭커의 관련도 점수가 저장되며, 이는 벡터 스토어의 유사도 점수를 대체합니다.
동일한 점수를 가진 문서는 원래 순서를 유지합니다.
한 번의 호출에 포함된 모든 문서는 처리된 쿼리 접두사를 공유하므로, 쿼리가 문서마다 처리되지 않고 한 번만 처리됩니다.

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성 없이 jinfer를 사용하려면 `com.qxotic:jinfer-spring-ai`와 필요한 모델 패밀리에 대한 의존성을 추가하세요.
리랭킹 기능을 사용하려면 `org.springframework.ai:spring-ai-rag`도 함께 추가해야 합니다.

```java
try (var embeddingModel = JinferEmbeddingModel.builder()
            .model("Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0")   // 또는 .modelPath(Path.of("embed.gguf"))
            .contextCapacity(2048)
            .build();
     var reranker = JinferDocumentPostProcessor.builder()
            .model("mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0")
            .topK(1)
            .build()) {

    float[] vector = embeddingModel.embed("How do I reset my password?");
    System.out.println("Dimensions: " + vector.length);

    List<Document> ranked = reranker.process(new Query("How do I reset my password?"), List.of(
            new Document("Use the password reset link on the sign-in page."),
            new Document("Standard shipping takes three business days.")));
}
```

모델을 직접 빌드하는 경우 애플리케이션이 모델의 라이프사이클을 관리해야 합니다. try-with-resources를 사용하거나 애플리케이션 종료 시 명시적으로 닫아주세요.

## 동시성 및 리소스 {#_concurrency_and_resources}

각 인스턴스는 한 번에 하나의 요청만 처리합니다.
병렬 처리를 위해서는 여러 인스턴스를 빌드하세요. 운영체제의 페이지 캐시가 인스턴스 간에 메모리 매핑된 가중치를 공유합니다.
또는 `Models.loadEmbedder(…)` 또는 `Models.loadReranker(…)`를 사용하여 애플리케이션 코드에서 관리하는 아레나(arena)에 가중치를 한 번 로드한 후, 각 인스턴스를 `model(loaded)`로 빌드할 수 있습니다.
해당 아레나를 기반으로 빌드된 모든 인스턴스가 닫힌 후에만 아레나를 닫아야 합니다.

## 관련 페이지 {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI Decision Models](./decision.md)
- [Embeddings Model API](../../../models/embeddings.md)
- [Retrieval Augmented Generation](../../../rag/index.md)
- [예제: 단일 JVM에서의 로컬 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)