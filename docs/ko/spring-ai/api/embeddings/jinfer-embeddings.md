# Qxotic jinfer 임베딩 (Embeddings)

[jinfer](https://qxotic.ai/jinfer)는 [Qxotic AI](https://qxotic.ai) 프로젝트에서 개발한 순수 JVM 기반 추론 엔진입니다.
별도의 추론 서버나 외부 서비스 없이도 애플리케이션의 JVM 내부에서 GGUF 임베딩 및 리랭킹(reranking) 모델을 실행합니다.

Spring AI 애플리케이션에서는 두 가지 클래스를 통해 jinfer를 사용합니다:

- `JinferEmbeddingModel`: Spring AI의 `EmbeddingModel`을 구현합니다.
- `JinferDocumentPostProcessor`: RAG의 `DocumentPostProcessor`를 구현하며, 로컬 리랭커(reranker) 모델을 사용하여 검색된 문서를 재순위화(rerank)합니다. 자세한 내용은 [리랭킹](#reranking)을 참조하세요.

::: info
jinfer Spring AI 통합은 Qxotic AI 프로젝트에서 유지 관리하는 외부 모듈이며, Spring AI 리포지토리의 일부가 아닙니다.
해당 아티팩트는 Maven Central의 `com.qxotic` 그룹 아래에 배포되어 있습니다.
:::

## 사전 요구사항 {#_prerequisites}

jinfer 임베딩 모델은 [jinfer 챗 모델](../chat/jinfer-chat.md#_prerequisites)과 동일한 요구사항을 가집니다:

- Java 25 이상.
- JVM 플래그 `--add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED`.
- Spring Boot 4.1 및 Spring AI 2.0.

모델은 로컬 `.gguf` 경로 또는 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`과 같은 [모델 참조](../chat/jinfer-chat.md#_model_references)로 구성됩니다.
모델 참조는 최초 사용 시 다운로드되어 캐시됩니다.

### 지원 모델 {#_supported_models}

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

[Qwen3-Embedding](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B-GGUF) (0.6B, 4B, 8B)

</td>
<td>

`jinfer-qwen3`

</td>
<td>

Matryoshka 방식으로 학습됨: 요청별로 출력 차원(dimension)을 축소할 수 있습니다.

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

고정된 출력 차원.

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

리랭커. 점수는 `[0, 1]` 범위의 확률값입니다.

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

리랭커. 점수는 범위 제한이 없는 MaxSim 합계입니다.

</td>
</tr>
</tbody>
</table>

`jinfer-models-all`에는 모든 모델 패밀리가 포함되어 있습니다.

## 자동 구성 (Auto-configuration) {#_auto_configuration}

jinfer Spring Boot 스타터와 필요한 모델 패밀리를 추가합니다.
[jinfer 챗 모델](../chat/jinfer-chat.md#_auto_configuration) 문서에 설명된 대로 두 BOM을 모두 임포트하세요.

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
    implementation platform('org.springframework.ai:spring-ai-bom:2.0.1')
    implementation platform('com.qxotic:jinfer-bom:0.3.1')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-qwen3'
}
```

:::

선택적 런타임 의존성인 `jam-native` 및 `jam-vector`를 사용하면 추론 속도를 높일 수 있습니다.
자세한 내용은 [선택적 행렬 곱셈 백엔드](../chat/jinfer-chat.md#_optional_matrix_multiplication_backends)를 참조하세요.

### 임베딩 속성 {#_embedding_properties}

::: info
챗 모델과 달리, jinfer 임베딩 모델은 `spring.ai.model.embedding=jinfer`를 통해 명시적으로 선택해야 합니다.
`spring.ai.jinfer.embedding.model`만 구성해서는 활성화되지 않습니다.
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

임베딩 공급자(provider)를 선택합니다. `jinfer`로 설정하세요.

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

**필수.** 로컬 GGUF 경로 또는 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`과 같은 모델 참조입니다.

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

배치 처리 윈도우 및 각 임베딩 텍스트의 최대 길이(토큰 단위)입니다. 값이 클수록 한 번의 순전파(forward pass)에 더 많은 텍스트를 담을 수 있고 더 긴 텍스트를 처리할 수 있지만, 메모리를 더 많이 사용합니다. `0`으로 설정하면 모델의 최대 컨텍스트 길이를 사용합니다.

</td>
<td>

`2048`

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

챗 모델과 임베딩 모델을 함께 구성할 수도 있습니다.
예를 들어, RAG 애플리케이션은 챗 모델, 임베딩 모델, 인메모리 `SimpleVectorStore`를 단일 JVM 내에서 함께 실행할 수 있습니다.

## 런타임 옵션 {#embedding-options}

`JinferEmbeddingModel`은 표준 Spring AI `EmbeddingOptions`를 지원합니다:

- `dimensions`: 벡터를 더 작은 크기로 잘라내고(truncate) 다시 L2 정규화(L2-normalize)를 수행합니다. 이 옵션은 Matryoshka 방식으로 학습된 모델에서만 작동합니다. Qwen3-Embedding은 32부터 기본(native) 차원 크기까지의 모든 값을 허용합니다. 출력 차원이 고정된 모델은 잘린 접두사(prefix)를 반환하는 대신 이 옵션을 거부합니다.
- `model`: 로드된 모델과 일치해야 하거나 설정하지 않아야 합니다. 각 인스턴스는 단 하나의 GGUF 파일에 바인딩됩니다.

```java
EmbeddingResponse response = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        EmbeddingOptions.builder().dimensions(256).build()));
```

`JinferEmbeddingModel`은 입력을 배치로 처리합니다. 한 번의 순전파로 여러 텍스트를 동시에 임베딩합니다.
따라서 수백 개의 RAG 청크를 처리할 때 청크당 한 번씩 수행하는 대신 몇 번의 순전파만 거치면 됩니다.
반환된 사용량(usage)의 토큰 수는 추정치가 아닌 모델의 실제 토크나이저에서 계산된 값입니다.

`JinferEmbeddingModel`은 `jinfer` 공급자 이름을 사용하여 Spring AI의 표준 임베딩 모델 관측 지표(observation)를 기록합니다.

## 리랭킹 (Reranking) {#reranking}

리랭커(reranker)는 임베딩 유사도가 아닌 실제로 쿼리에 답변이 되는지 여부에 따라 검색된 각 문서의 점수를 매깁니다.
`JinferDocumentPostProcessor`는 RAG의 `DocumentPostProcessor` 인터페이스를 구현하며 로컬 리랭커 모델을 실행합니다.

### 리랭킹 속성 {#_reranking_properties}

리랭커 빈(bean)은 `spring.ai.jinfer.rerank.model`이 설정되면 생성됩니다.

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

리랭커를 위한 로컬 GGUF 경로 또는 `mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0`과 같은 모델 참조입니다. 이 값을 설정하면 빈이 생성됩니다.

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

쿼리와 문서를 합친 최대 길이(토큰 단위)입니다. `0`으로 설정하면 모델의 최대 컨텍스트 길이를 사용합니다.

</td>
<td>

`2048`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.instruction

</td>
<td>

리랭커에 전달되는 작업 지시사항(instruction)입니다. 설정하지 않으면 모델 카드(model card)의 문구가 사용됩니다.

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

점수가 가장 높은 상위 `top-k`개의 문서만 유지합니다. `0`으로 설정하면 모든 문서를 유지합니다.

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

이 값보다 낮은 점수를 받은 문서를 제외합니다. Qwen3-Reranker 점수는 확률값이며, `0.5`는 모델이 "예"라고 답함을 의미합니다. LFM2.5-ColBERT 점수는 범위 제한이 없으므로 순위를 매기거나 상대적인 임계값 용도로만 사용하세요.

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
        .documentPostProcessors(reranker)   // ... 리랭커가 최적의 문서를 선별하도록 설정
        .build();
}
```

반환된 문서는 가장 우수한 순서대로 정렬됩니다.
각 문서의 `getScore()`에는 벡터 스토어의 유사도 점수를 대체하는 리랭커의 관련성 점수가 담깁니다.
점수가 같은 문서는 원래 순서를 유지합니다.
한 번의 호출에 포함된 모든 문서는 처리된 쿼리 접두사를 공유하므로, 문서마다 매번 처리하지 않고 쿼리를 한 번만 처리합니다.

## 수동 구성 {#_manual_configuration}

Spring Boot 자동 구성 없이 jinfer를 사용하려면 `com.qxotic:jinfer-spring-ai` 및 필요한 모델 패밀리에 대한 의존성을 추가하세요.
리랭킹을 사용하려면 `org.springframework.ai:spring-ai-rag`도 추가해야 합니다.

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

모델을 직접 빌드하는 경우 애플리케이션이 모델의 라이프사이클을 관리해야 하므로, try-with-resources를 사용하거나 애플리케이션 종료 시 명시적으로 닫아주어야(close) 합니다.

각 인스턴스는 요청을 한 번에 하나씩 처리합니다.
병렬 처리를 위해서는 여러 인스턴스를 빌드하세요. 운영체제의 페이지 캐시(page cache)가 인스턴스 간에 메모리 매핑된 가중치(memory-mapped weights)를 공유합니다.
또는 애플리케이션 코드에서 관리하는 아레나(arena)에 가중치를 로드하고 `model(loaded)`로 빌드한 다음, `fork()`를 사용하여 추가 파이프라인을 생성할 수도 있습니다.

## 관련 페이지 {#_related_pages}

- [Qxotic jinfer 챗](../chat/jinfer-chat.md)
- [검색 증강 생성 (Retrieval Augmented Generation)](../retrieval-augmented-generation.md)
- [예제: 단일 JVM 내 로컬 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)