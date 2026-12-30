# Google Vertex AI Multimodal Embeddings

::: info
실험적 기능입니다.
실험 목적으로만 사용해야 합니다.
아직 `VectorStores`와 호환되지 않습니다.
:::

Vertex AI는 텍스트와 멀티모달이라는 두 가지 유형의 임베딩 모델을 지원합니다.
이 문서는 Vertex AI [Multimodal embeddings API](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings)를 사용하여 멀티모달 임베딩을 생성하는 방법을 설명합니다.

멀티모달 임베딩 모델은 사용자가 제공한 입력(이미지, 텍스트 및 비디오 데이터의 조합 포함 가능)을 기반으로 1408차원 벡터를 생성합니다.
이렇게 생성된 임베딩 벡터는 이미지 분류나 비디오 콘텐츠 검토(moderation)와 같은 후속 작업에 사용할 수 있습니다.

이미지 임베딩 벡터와 텍스트 임베딩 벡터는 동일한 차원을 가지며 동일한 의미 공간(semantic space)에 존재합니다.
따라서 이러한 벡터들은 텍스트로 이미지를 검색하거나 이미지로 비디오를 검색하는 등의 유스케이스에서 상호 교환하여 사용할 수 있습니다.

::: info
VertexAI Multimodal API에는 [다음과 같은 제한 사항](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings#api-limits)이 적용됩니다.
:::

::: tip
텍스트 전용 임베딩 유스케이스의 경우 대신 [Vertex AI 텍스트 임베딩 모델](./text-embeddings.md)을 사용하는 것을 권장합니다.
:::

## 사전 요구사항 {#_prerequisites}

- 사용 중인 OS에 맞는 [gcloud](https://cloud.google.com/sdk/docs/install) CLI를 설치합니다.
- 다음 명령을 실행하여 인증을 진행합니다.
  `PROJECT_ID`는 Google Cloud 프로젝트 ID로, `ACCOUNT`는 Google Cloud 사용자 이름으로 바꿉니다.

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 게시됩니다.
이러한 저장소를 빌드 시스템에 추가하려면 [아티팩트 저장소](../../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.

Spring AI는 의존성 관리를 돕기 위해 전체 프로젝트에서 일관된 버전의 Spring AI를 사용할 수 있도록 BOM(bill of materials)을 제공합니다.
빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 {#_auto_configuration}

Spring AI는 VertexAI Embedding Model에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가합니다.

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### 임베딩 프로퍼티 {#_embedding_properties}

`spring.ai.vertex.ai.embedding` 접두사는 VertexAI Embedding API에 연결할 수 있도록 해주는 프로퍼티 접두사로 사용됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 프로젝트 ID | - |
| spring.ai.vertex.ai.embedding.location | 리전 | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API 엔드포인트. | - |

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 최상위 프로퍼티 접두사 `spring.ai.model.embedding`을 통해 구성됩니다.

활성화하려면: spring.ai.model.embedding.multimodal=vertexai (기본적으로 활성화됨)

비활성화하려면: spring.ai.model.embedding.multimodal=none (또는 vertexai와 일치하지 않는 임의의 값)

이러한 변경은 다중 모델 구성을 허용하기 위해 적용되었습니다.
:::

`spring.ai.vertex.ai.embedding.multimodal` 접두사는 VertexAI Multimodal Embedding을 위한 임베딩 모델 구현체를 구성할 수 있도록 해주는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.embedding.multimodal=vertexai | Vertex AI Embedding API 모델을 활성화합니다. | vertexai |
| spring.ai.vertex.ai.embedding.multimodal.model | 다음 모델을 사용하여 멀티모달 임베딩을 가져올 수 있습니다. | multimodalembedding@001 |
| spring.ai.vertex.ai.embedding.multimodal.output-dimensionality | 더 낮은 차원의 임베딩을 지정합니다. 기본적으로 임베딩 요청은 데이터 유형에 대해 1408 float 벡터를 반환합니다. 텍스트 및 이미지 데이터의 경우 더 낮은 차원의 임베딩(128, 256 또는 512 float 벡터)을 지정할 수도 있습니다. | 1408 |

## 수동 구성 {#_manual_configuration}

[VertexAiMultimodalEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/multimodal/VertexAiMultimodalEmbeddingModel.java)은 `DocumentEmbeddingModel`을 구현합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-vertex-ai-embedding` 의존성을 추가합니다.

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

다음으로 `VertexAiMultimodalEmbeddingModel`을 생성하고 이를 사용하여 임베딩을 생성합니다.

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiMultimodalEmbeddingOptions options = VertexAiMultimodalEmbeddingOptions.builder()
    .model(VertexAiMultimodalEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiMultimodalEmbeddingModel(connectionDetails, options);

// 문서는 텍스트 또는 단일 미디어 항목을 보유합니다. 입력당 하나의 문서를 임베딩합니다.
var textDocument = Document.builder().text("Hello World").build();

var imageDocument = Document.builder()
    .media(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/test.image.png")))
    .build();

var videoDocument = Document.builder()
    .media(new Media(new MimeType("video", "mp4"), new ClassPathResource("/test.video.mp4")))
    .build();

DocumentEmbeddingRequest embeddingRequest = new DocumentEmbeddingRequest(
        List.of(textDocument, imageDocument, videoDocument));

// 문서당 하나의 결과가 동일한 순서(텍스트, 이미지, 비디오)로 반환됩니다.
EmbeddingResponse embeddingResponse = embeddingModel.call(embeddingRequest);
```