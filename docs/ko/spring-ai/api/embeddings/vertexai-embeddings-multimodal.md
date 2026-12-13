# Google VertexAI 멀티모달 임베딩 (Google VertexAI Multimodal Embeddings)

::: info
실험적(EXPERIMENTAL) 기능입니다. 실험 목적으로만 사용해야 하며, 아직 `VectorStores`와 호환되지 않습니다.
:::

Vertex AI는 텍스트와 멀티모달의 두 가지 유형의 임베딩 모델을 지원합니다.
이 문서는 Vertex AI [멀티모달 임베딩 API(Multimodal embeddings API)](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings)를 사용하여 멀티모달 임베딩을 생성하는 방법을 설명합니다.

멀티모달 임베딩 모델은 이미지, 텍스트, 비디오 데이터의 조합을 포함할 수 있는 사용자가 제공한 입력을 기반으로 1408차원 벡터를 생성합니다.
생성된 임베딩 벡터는 이미지 분류나 비디오 콘텐츠 검토와 같은 후속 작업에 사용할 수 있습니다.

이미지 임베딩 벡터와 텍스트 임베딩 벡터는 동일한 차원을 가진 동일한 시맨틱 공간(semantic space)에 존재합니다.
따라서 텍스트로 이미지 검색하기, 또는 이미지로 비디오 검색하기와 같은 유스케이스에서 이 벡터들을 상호 호환하여 사용할 수 있습니다.

::: info
VertexAI Multimodal API에는 [다음과 같은 제한 사항](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings#api-limits)이 적용됩니다.
:::

::: tip
텍스트 전용 임베딩 유스케이스의 경우, [Vertex AI 텍스트 임베딩 모델](./vertexai-embeddings-text.md)을 대신 사용하는 것을 권장합니다.
:::

## 사전 준비 작업 {#_prerequisites}

- 사용 중인 운영체제에 적합한 [gcloud](https://cloud.google.com/sdk/docs/install) CLI를 설치합니다.
- 다음 명령어를 실행하여 인증합니다.
  `PROJECT_ID`를 Google Cloud 프로젝트 ID로 변경하고, `ACCOUNT`를 Google Cloud 사용자 이름으로 변경하세요.

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 게시됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해, Spring AI는 프로젝트 전체에서 일관된 버전의 Spring AI가 사용되도록 보장하는 BOM(Bill of Materials)을 제공합니다. 빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 (Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 상당한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트(upgrade notes)](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 VertexAI Embedding Model을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-vertex-ai-embedding</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-vertex-ai-embedding'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### 임베딩 프로퍼티 {#_embedding_properties}

`spring.ai.vertex.ai.embedding` 접두사는 VertexAI Embedding API에 연결할 수 있도록 지원하는 프로퍼티 접두사로 사용됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 프로젝트 ID | - |
| spring.ai.vertex.ai.embedding.location | 리전(Region) | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API 엔드포인트. | - |

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.embedding` 접두사가 붙은 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.embedding.multimodal=vertexai (기본적으로 활성화되어 있음)

비활성화하려면: spring.ai.model.embedding.multimodal=none (또는 vertexai와 일치하지 않는 모든 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 하기 위해 적용되었습니다.
:::

`spring.ai.vertex.ai.embedding.multimodal` 접두사는 VertexAI Multimodal Embedding을 위한 임베딩 모델 구현체를 구성할 수 있도록 지원하는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.multimodal.enabled (제거되었으며 더 이상 유효하지 않음) | Vertex AI Embedding API 모델을 활성화합니다. | true |
| spring.ai.model.embedding.multimodal=vertexai | Vertex AI Embedding API 모델을 활성화합니다. | vertexai |
| spring.ai.vertex.ai.embedding.multimodal.model | 다음 모델을 사용하여 멀티모달 임베딩을 가져올 수 있습니다. | multimodalembedding@001 |
| spring.ai.vertex.ai.embedding.multimodal.dimensions | 더 낮은 차원의 임베딩을 지정합니다. 기본적으로 임베딩 요청은 데이터 타입에 대해 1408 float 벡터를 반환합니다. 텍스트 및 이미지 데이터에 대해 더 낮은 차원의 임베딩(128, 256 또는 512 float 벡터)을 지정할 수도 있습니다. | 1408 |
| spring.ai.vertex.ai.embedding.multimodal.video-start-offset-sec | 비디오 세그먼트의 시작 오프셋(초 단위)입니다. 지정하지 않으면 max(0, endOffsetSec - 120)으로 계산됩니다. | - |
| spring.ai.vertex.ai.embedding.multimodal.video-end-offset-sec | 비디오 세그먼트의 종료 오프셋(초 단위)입니다. 지정하지 않으면 min(비디오 길이, startOffSec + 120)으로 계산됩니다. startOffSec과 endOffSec이 모두 지정된 경우 endOffsetSec은 min(startOffsetSec+120, endOffsetSec)으로 조정됩니다. | - |
| spring.ai.vertex.ai.embedding.multimodal.video-interval-sec | 임베딩이 생성될 비디오의 간격(interval)입니다. interval_sec의 최소값은 4입니다. 간격이 4보다 작으면 InvalidArgumentError가 반환됩니다. 간격의 최대값에는 제한이 없습니다. 그러나 간격이 min(비디오 길이, 120초)보다 크면 생성되는 임베딩의 품질에 영향을 미칩니다. 기본값: 16. | - |

## 수동 구성 {#_manual_configuration}

[VertexAiMultimodalEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/VertexAiMultimodalEmbeddingModel.java)은 `DocumentEmbeddingModel`을 구현합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-vertex-ai-embedding` 의존성을 추가하세요.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-embedding</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-vertex-ai-embedding'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 `VertexAiMultimodalEmbeddingModel`을 생성하고 임베딩 생성에 사용합니다.

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiMultimodalEmbeddingOptions options = VertexAiMultimodalEmbeddingOptions.builder()
    .model(VertexAiMultimodalEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiMultimodalEmbeddingModel(this.connectionDetails, this.options);

Media imageMedial = new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/test.image.png"));
Media videoMedial = new Media(new MimeType("video", "mp4"), new ClassPathResource("/test.video.mp4"));

var document = new Document("Explain what do you see on this video?", List.of(this.imageMedial, this.videoMedial), Map.of());

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));

DocumentEmbeddingRequest embeddingRequest = new DocumentEmbeddingRequest(List.of(this.document),
        EmbeddingOptions.EMPTY);

EmbeddingResponse embeddingResponse = multiModelEmbeddingModel.call(this.embeddingRequest);

assertThat(embeddingResponse.getResults()).hasSize(3);
```