# Google GenAI 텍스트 임베딩(Text Embeddings)

[Google GenAI Embeddings API](https://ai.google.dev/gemini-api/docs/embeddings)는 Gemini Developer API 또는 Vertex AI를 통해 Google의 임베딩 모델을 활용한 텍스트 임베딩 생성을 지원합니다.
이 문서는 Google GenAI 텍스트 임베딩 API를 사용하여 텍스트 임베딩을 생성하는 방법을 설명합니다.

Google GenAI 텍스트 임베딩 API는 밀집 벡터(dense vector) 표현을 사용합니다.
단어를 숫자에 직접 매핑하는 경향이 있는 희소 벡터(sparse vector)와 달리, 밀집 벡터는 텍스트의 의미를 더 잘 표현하도록 설계되었습니다.
생성형 AI에서 밀집 벡터 임베딩을 사용할 때의 이점은, 단순히 단어나 구문이 정확히 일치하는 것을 검색하는 대신 구절에 동일한 단어가 사용되지 않았더라도 쿼리의 의미와 일치하는 구절을 더 효과적으로 검색할 수 있다는 점입니다.

::: info
현재 Google GenAI SDK는 텍스트 임베딩만 지원합니다.
멀티모달 임베딩 지원은 추후 SDK에서 제공되는 대로 추가될 예정입니다.
:::

이 구현은 두 가지 인증 모드를 제공합니다:

- ***Gemini Developer API***: 빠른 프로토타이핑 및 개발을 위해 API 키 사용
- ***Vertex AI***: 엔터프라이즈 기능을 포함한 프로덕션 배포를 위해 Google Cloud 자격 증명 사용

## 사전 준비 작업 {#_prerequisites}

다음 인증 방법 중 하나를 선택하세요:

### 옵션 1: Gemini Developer API (API 키) {#_option_1_gemini_developer_api_api_key}

- [Google AI Studio](https://aistudio.google.com/app/apikey)에서 API 키를 발급받습니다.
- 발급받은 API 키를 환경 변수 또는 애플리케이션 프로퍼티에 설정합니다.

### 옵션 2: Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 사용 중인 OS에 맞는 [gcloud CLI](https://cloud.google.com/sdk/docs/install)를 설치합니다.
- 다음 명령어를 실행하여 인증합니다.
  `PROJECT_ID`는 사용자의 Google Cloud 프로젝트 ID로, `ACCOUNT`는 Google Cloud 사용자 이름으로 바꿉니다.

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 게시됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 버전의 Spring AI가 사용되도록 BOM(Bill of Materials)을 제공합니다.
빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.

## 자동 구성(Auto-configuration) {#_auto_configuration}

Spring AI는 Google GenAI 임베딩 모델을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-embedding</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-embedding'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### 임베딩 프로퍼티 {#_embedding_properties}

#### 연결 프로퍼티 {#_connection_properties}

`spring.ai.google.genai.embedding` 접두사는 Google GenAI Embedding API에 연결할 때 사용하는 프로퍼티 접두사입니다.

::: info
임베딩 모델은 채팅 연결을 공유하지 않습니다. 오직 `spring.ai.google.genai.embedding.*` 연결 프로퍼티만 읽습니다.
채팅과 임베딩을 모두 사용하는 경우, 두 접두사 아래에 각각 연결을 구성해야 합니다.
:::

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.google.genai.embedding.api-key | Gemini Developer API용 API 키입니다. 이 값이 제공되면 클라이언트는 Vertex AI 대신 Gemini Developer API를 사용합니다. | - |
| spring.ai.google.genai.embedding.project-id | Google Cloud Platform 프로젝트 ID입니다(Vertex AI 모드에 필수). | - |
| spring.ai.google.genai.embedding.location | Google Cloud 리전입니다(Vertex AI 모드에 필수). | - |

::: info
`spring.ai.google.genai.embedding.credentials-uri` 및 `spring.ai.google.genai.embedding.vertex-ai`는 프로퍼티로 허용되지만 아직 아무런 영향을 주지 않습니다.
임베딩 모델은 `api-key`가 설정되어 있으면 Gemini Developer API를 사용하고, 그렇지 않으면 Google 애플리케이션 기본 자격 증명(ADC)과 함께 Vertex AI를 사용합니다.
:::

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.embedding` 접두사가 붙은 최상위 프로퍼티를 통해 구성됩니다.

활성화: `spring.ai.model.embedding.text=google-genai` (기본값으로 활성화됨)

비활성화: `spring.ai.model.embedding.text=none` (또는 `google-genai`와 일치하지 않는 임의의 값)

이 변경 사항은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

#### 텍스트 임베딩 프로퍼티 {#_text_embedding_properties}

`spring.ai.google.genai.embedding.text` 접두사는 Google GenAI Text Embedding의 임베딩 모델 구현을 구성할 수 있는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.embedding.text | Google GenAI Embedding API 모델을 활성화합니다. | google-genai |
| spring.ai.google.genai.embedding.text.model | 사용할 [Google GenAI Text Embedding 모델](https://ai.google.dev/gemini-api/docs/models/gemini#text-embedding)입니다. 지원되는 모델로는 `gemini-embedding-001`, `text-embedding-004`, `text-multilingual-embedding-002`가 있습니다. | `gemini-embedding-001` |
| spring.ai.google.genai.embedding.text.task-type | 모델이 더 우수한 품질의 임베딩을 생성할 수 있도록 돕는 다운스트림 애플리케이션의 용도입니다. 사용 가능한 [태스크 유형(task-types)](https://ai.google.dev/api/embeddings#tasktype): `RETRIEVAL_QUERY`, `RETRIEVAL_DOCUMENT`, `SEMANTIC_SIMILARITY`, `CLASSIFICATION`, `CLUSTERING`, `QUESTION_ANSWERING`, `FACT_VERIFICATION` | `RETRIEVAL_DOCUMENT` |
| spring.ai.google.genai.embedding.text.title | 선택적 제목으로, task_type이 RETRIEVAL_DOCUMENT일 때만 유효합니다. | - |
| spring.ai.google.genai.embedding.text.dimensions | 결과로 생성될 출력 임베딩의 차원 수입니다. 모델 버전 004 이상에서 지원됩니다. 예를 들어 스토리지 최적화 등을 위해 임베딩 크기를 줄이는 데 이 파라미터를 사용할 수 있습니다. | - |

## 샘플 컨트롤러 {#_sample_controller}

새 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 `spring-ai-starter-model-google-genai-embedding`을 pom(또는 gradle) 의존성에 추가합니다.

`src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가하여 Google GenAI 임베딩 모델을 활성화하고 구성합니다:

### Gemini Developer API (API 키) 사용 시 {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.embedding.api-key=YOUR_API_KEY
spring.ai.google.genai.embedding.text.model=gemini-embedding-001
```

### Vertex AI 사용 시 {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.embedding.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.embedding.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.embedding.text.model=gemini-embedding-001
```

이렇게 하면 클래스에 주입할 수 있는 `GoogleGenAiTextEmbeddingModel` 구현체가 생성됩니다.
다음은 임베딩 생성에 임베딩 모델을 사용하는 간단한 `@Controller` 클래스의 예시입니다.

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

[GoogleGenAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai-embedding/src/main/java/org/springframework/ai/google/genai/text/GoogleGenAiTextEmbeddingModel.java)은 `EmbeddingModel`을 구현합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-google-genai-embedding` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-embedding</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-embedding'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

다음으로, `GoogleGenAiTextEmbeddingModel`을 생성하여 텍스트 임베딩에 사용합니다:

### API 키 사용 시 {#_using_api_key}

```java
GoogleGenAiEmbeddingConnectionDetails connectionDetails =
    GoogleGenAiEmbeddingConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build();

GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model(GoogleGenAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .build();

var embeddingModel = new GoogleGenAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### Vertex AI 사용 시 {#_using_vertex_ai_2}

```java
GoogleGenAiEmbeddingConnectionDetails connectionDetails =
    GoogleGenAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
        .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
        .build();

GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model(GoogleGenAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .build();

var embeddingModel = new GoogleGenAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

## 태스크 유형(Task Types) {#_task_types}

Google GenAI 임베딩 API는 특정 사용 사례에 맞게 임베딩을 최적화할 수 있도록 다양한 태스크 유형을 지원합니다:

- `RETRIEVAL_QUERY`: 검색 시스템의 검색 쿼리에 최적화
- `RETRIEVAL_DOCUMENT`: 검색 시스템의 문서에 최적화
- `SEMANTIC_SIMILARITY`: 텍스트 간의 의미적 유사도 측정에 최적화
- `CLASSIFICATION`: 텍스트 분류 작업에 최적화
- `CLUSTERING`: 유사한 텍스트 클러스터링에 최적화
- `QUESTION_ANSWERING`: 질의응답 시스템에 최적화
- `FACT_VERIFICATION`: 사실 검증(Fact Verification) 작업에 최적화

다양한 태스크 유형을 사용하는 예시:

```java
// 문서 색인용
GoogleGenAiTextEmbeddingOptions docOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .title("Product Documentation")  // 문서용 선택적 제목
    .build();

// 검색 쿼리용
GoogleGenAiTextEmbeddingOptions queryOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .taskType(TaskType.RETRIEVAL_QUERY)
    .build();
```

## 차원 축소(Dimension Reduction) {#_dimension_reduction}

모델 버전 004 이상에서는 스토리지 최적화를 위해 임베딩 차원을 축소할 수 있습니다:

```java
GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .dimensions(256)  // 기본 3072차원에서 256차원으로 축소
    .build();
```

## Vertex AI 텍스트 임베딩에서의 마이그레이션 {#_migration_from_vertex_ai_text_embeddings}

현재 Vertex AI Text Embeddings 구현체(`spring-ai-vertex-ai-embedding`)를 사용 중이라면, 최소한의 변경으로 Google GenAI로 마이그레이션할 수 있습니다:

주요 차이점:

1. ***SDK***: Google GenAI는 Vertex AI SDK 대신 새로운 `com.google.genai.Client`를 사용합니다.
2. ***인증***: API 키와 Google Cloud 자격 증명(Vertex AI 모드)을 모두 지원합니다.
3. ***패키지 이름***: 클래스가 `org.springframework.ai.vertexai.embedding` 대신 `org.springframework.ai.google.genai.text`에 위치합니다.
4. ***프로퍼티 접두사***: `spring.ai.vertex.ai.embedding` 대신 `spring.ai.google.genai.embedding`을 사용합니다.
5. ***연결 세부 정보(Connection Details)***: `VertexAiEmbeddingConnectionDetails` 대신 `GoogleGenAiEmbeddingConnectionDetails`를 사용합니다.

Google GenAI는 API 키를 사용한 빠른 프로토타이핑과 Google Cloud 자격 증명을 통한 Vertex AI 기반의 프로덕션 배포를 모두 지원합니다.