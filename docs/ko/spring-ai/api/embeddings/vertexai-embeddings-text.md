# Google VertexAI 텍스트 임베딩 (Google VertexAI Text Embeddings)

Vertex AI는 텍스트와 멀티모달이라는 두 가지 유형의 임베딩 모델을 지원합니다.
이 문서는 Vertex AI [텍스트 임베딩 API(Text embeddings API)](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api)를 사용하여 텍스트 임베딩을 생성하는 방법을 설명합니다.

Vertex AI 텍스트 임베딩 API는 밀집 벡터(dense vector) 표현을 사용합니다.
단어를 숫자로 직접 매핑하는 경향이 있는 희소 벡터(sparse vector)와 달리, 밀집 벡터는 텍스트 구절의 의미를 더 잘 표현하도록 설계되었습니다.
생성형 AI에서 밀집 벡터 임베딩을 사용할 때의 이점은 단어나 구문의 직접적인 일치를 검색하는 대신, 해당 구절이 동일한 언어를 사용하지 않더라도 쿼리의 의미와 부합하는 구절을 더 효과적으로 검색할 수 있다는 점입니다.

## 사전 요구사항 {#_prerequisites}

- 사용 중인 OS에 적합한 [gcloud](https://cloud.google.com/sdk/docs/install) CLI를 설치합니다.
- 다음 명령어를 실행하여 인증을 진행합니다.
  `PROJECT_ID`는 Google Cloud 프로젝트 ID로, `ACCOUNT`는 Google Cloud 사용자 이름으로 바꿉니다.

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
이러한 저장소를 빌드 시스템에 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 Spring AI 버전을 사용하도록 보장하는 BOM(bill of materials)을 제공합니다. Spring AI BOM을 빌드 시스템에 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 {#_auto_configuration}

::: info
Spring AI의 자동 구성 및 스타터 모듈 아티팩트 이름에 중대한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트(upgrade notes)](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 VertexAI 임베딩 모델을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### 임베딩 프로퍼티 {#_embedding_properties}

`spring.ai.vertex.ai.embedding` 접두사는 VertexAI Embedding API에 연결할 수 있도록 해주는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 프로젝트 ID | - |
| spring.ai.vertex.ai.embedding.location | 리전 | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API 엔드포인트. | - |

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.embedding` 접두사를 사용하는 최상위 프로퍼티를 통해 설정됩니다.

활성화하려면: `spring.ai.model.embedding.text=vertexai` (기본값으로 활성화되어 있습니다)

비활성화하려면: `spring.ai.model.embedding.text=none` (또는 vertexai와 일치하지 않는 임의의 값)

이 변경 사항은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

`spring.ai.vertex.ai.embedding.text` 접두사는 VertexAI Text Embedding에 대한 임베딩 모델 구현체를 구성할 수 있도록 해주는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.text.enabled (제거되었으며 더 이상 유효하지 않음) | Vertex AI Embedding API 모델을 활성화합니다. | true |
| spring.ai.model.embedding.text | Vertex AI Embedding API 모델을 활성화합니다. | vertexai |
| spring.ai.vertex.ai.embedding.text.model | 사용할 [Vertex 텍스트 임베딩 모델](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-text-embeddings#supported-models)입니다. | text-embedding-004 |
| spring.ai.vertex.ai.embedding.text.task-type | 모델이 더 우수한 품질의 임베딩을 생성할 수 있도록 돕기 위한 대상 다운스트림 애플리케이션입니다. 사용 가능한 [task-types](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api#request_body) | `RETRIEVAL_DOCUMENT` |
| spring.ai.vertex.ai.embedding.text.title | 선택적 제목으로, task_type=RETRIEVAL_DOCUMENT인 경우에만 유효합니다. | - |
| spring.ai.vertex.ai.embedding.text.dimensions | 결과로 출력되는 임베딩이 가져야 할 차원 수입니다. 모델 버전 004 이상에서 지원됩니다. 예를 들어 스토리지 최적화를 위해 임베딩 크기를 줄이는 데 이 파라미터를 사용할 수 있습니다. | - |
| spring.ai.vertex.ai.embedding.text.auto-truncate | true로 설정하면 입력 텍스트가 잘립니다. false로 설정하면 입력 텍스트가 모델에서 지원하는 최대 길이보다 길 경우 오류가 반환됩니다. | true |

## 컨트롤러 예제 {#_sample_controller}

새로운 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom(또는 gradle) 의존성에 `spring-ai-starter-model-vertex-ai-embedding`을 추가합니다.

`src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가하여 VertexAi 챗 모델을 활성화하고 구성합니다:

```application.properties
spring.ai.vertex.ai.embedding.project-id=<YOUR_PROJECT_ID>
spring.ai.vertex.ai.embedding.location=<YOUR_PROJECT_LOCATION>
spring.ai.vertex.ai.embedding.text.model=text-embedding-004
```

이렇게 하면 클래스에 주입할 수 있는 `VertexAiTextEmbeddingModel` 구현체가 생성됩니다.
다음은 임베딩 생성을 위해 임베딩 모델을 사용하는 간단한 `@Controller` 클래스 예제입니다.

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

[VertexAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/VertexAiTextEmbeddingModel.java)은 `EmbeddingModel`을 구현합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-vertex-ai-embedding` 의존성을 추가합니다:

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

다음으로, `VertexAiTextEmbeddingModel`을 생성하고 이를 사용하여 텍스트를 생성합니다:

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
    .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiTextEmbeddingModel(this.connectionDetails, this.options);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### Google 서비스 계정에서 자격 증명 로드하기 {#_load_credentials_from_a_google_service_account}

서비스 계정 json 파일에서 `GoogleCredentials`를 프로그래밍 방식으로 로드하려면 다음과 같이 할 수 있습니다:

```java
GoogleCredentials credentials = GoogleCredentials.fromStream(<INPUT_STREAM_TO_CREDENTIALS_JSON>)
        .createScoped("https://www.googleapis.com/auth/cloud-platform");
credentials.refreshIfExpired();

VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .apiEndpoint(endpoint)
        .predictionServiceSettings(
            PredictionServiceSettings.newBuilder()
                .setEndpoint(endpoint)
                .setCredentialsProvider(FixedCredentialsProvider.create(credentials))
                .build());
```