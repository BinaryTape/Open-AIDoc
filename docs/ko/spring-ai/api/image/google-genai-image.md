# Google GenAI Image

[Gemini 2.5 Flash Image Model](https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash-image) 및 [Gemini 3.1 Flash Image Model](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-image)은 Gemini Developer API 또는 Vertex AI를 통해 Google의 이미지 모델을 사용한 이미지 생성을 제공합니다.

이 모델들은 대중적인 가격대와 짧은 지연 시간(low latency)으로 고품질 이미지 생성 및 대화형 편집 기능을 제공합니다.

또한 속도와 대규모 개발자 사용 사례에 최적화되어 [Gemini 3 Pro Image Model](https://ai.google.dev/gemini-api/docs/models/gemini-3-pro-image)의 고효율 대안 역할을 합니다.

이 구현체는 두 가지 인증 모드를 제공합니다:

- ***Gemini Developer API***: 빠른 프로토타이핑 및 개발을 위해 API 키 사용
- ***Vertex AI***: 엔터프라이즈 기능을 갖춘 프로덕션 배포를 위해 Google Cloud 자격 증명 사용

## 사전 준비 사항 {#_prerequisites}

다음 인증 방법 중 하나를 선택하세요:

### 옵션 1: Gemini Developer API (API 키) {#_option_1_gemini_developer_api_api_key}

- [Google AI Studio](https://aistudio.google.com/app/apikey)에서 API 키를 발급받습니다.
- 환경 변수 또는 애플리케이션 프로퍼티(application properties)에 API 키를 설정합니다.

### 옵션 2: Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 사용 중인 운영체제에 맞는 [gcloud](https://cloud.google.com/sdk/docs/install) CLI를 설치합니다.
- 다음 명령어를 실행하여 인증합니다.
  `PROJECT_ID`는 Google Cloud 프로젝트 ID로, `ACCOUNT`는 Google Cloud 사용자 이름으로 바꿉니다.

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 게시되어 있습니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 버전의 Spring AI가 사용되도록 BOM(Bill of Materials)을 제공합니다. 빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성(Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중대한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 Google GenAI 이미지 모델을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-image</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-image'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### 이미지 생성 프로퍼티 {#_image_generation_properties}

#### 연결 프로퍼티 {#_connection_properties}

Google GenAI 이미지 생성 API에 연결할 수 있도록 `spring.ai.google.genai.image`가 프로퍼티 접두사(prefix)로 사용됩니다.

::: info
연결 프로퍼티는 Google GenAI Chat 모듈과 공유됩니다. 채팅과 이미지를 모두 사용하는 경우, `spring.ai.google.genai` 접두사(채팅용) 또는 `spring.ai.google.genai.image` 접두사(이미지용) 중 하나만 사용하여 연결을 한 번만 구성하면 됩니다.
:::

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.google.genai.image.api-key | Gemini Developer API용 API 키입니다. 제공된 경우 클라이언트는 Vertex AI 대신 Gemini Developer API를 사용합니다. | - |
| spring.ai.google.genai.image.project-id | Google Cloud Platform 프로젝트 ID입니다 (Vertex AI 모드에 필수). | - |
| spring.ai.google.genai.image.location | Google Cloud 리전입니다 (Vertex AI 모드에 필수). | - |
| spring.ai.google.genai.image.credentials-uri | Google Cloud 자격 증명의 URI입니다. 제공된 경우 인증을 위한 `GoogleCredentials` 인스턴스를 생성하는 데 사용됩니다. | - |

::: info
자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.image` 접두사를 가진 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.image=google-genai (기본적으로 활성화되어 있습니다)

비활성화하려면: spring.ai.model.image=none (또는 google-genai와 일치하지 않는 임의의 값)

이 변경 사항은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

#### 이미지 생성 프로퍼티 {#_image_generation_properties_2}

`spring.ai.google.genai.image` 접두사는 Google GenAI의 이미지 모델 구현체를 구성할 수 있는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.image | Google GenAI API 모델을 활성화합니다. | google-genai |
| spring.ai.google.genai.image.n | 생성할 이미지 수입니다. 1에서 4 사이여야 합니다. | - |
| spring.ai.google.genai.image.model | 사용할 [Google GenAI 모델](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models)입니다. 지원되는 모델에는 `gemini-2.5-flash-image`, `gemini-3-pro-image`, `gemini-3.1-flash-image`가 포함됩니다. | - |
| spring.ai.google.genai.image.aspect-ratio | 생성된 이미지의 가로세로 비율(aspect ratio)입니다. 지원되는 값은 1:1, 3:4, 4:3, 9:16, 16:9입니다. | 1:1 |
| spring.ai.google.genai.image.seed | 이미지 생성을 위한 랜덤 시드입니다. `add-watermark`가 true로 설정되어 있으면 사용할 수 없습니다. | - |
| spring.ai.google.genai.image.safety-filter-level | 안전성 필터링의 필터 수준입니다. 지원되는 값은 BLOCK_LOW_AND_ABOVE, BLOCK_MEDIUM_AND_ABOVE, BLOCK_ONLY_HIGH, BLOCK_NONE입니다. | - |
| spring.ai.google.genai.image.person-generation | 모델의 인물 이미지 생성을 허용할지 여부입니다. 지원되는 값은 DONT_ALLOW, ALLOW_ADULT, ALLOW_ALL입니다. | - |
| spring.ai.google.genai.image.output-mime-type | 생성된 이미지의 MIME 타입입니다. | - |
| spring.ai.google.genai.image.output-compression-quality | 생성된 이미지의 압축 품질입니다 (`image/jpeg` 전용). | - |
| spring.ai.google.genai.image.labels | 청구(billing) 사용량을 추적하기 위한 사용자 지정 라벨입니다. | - |
| spring.ai.google.genai.image.image-size | 생성된 이미지의 가장 긴 변의 크기입니다. 지원되는 크기는 1K 및 2K입니다. | - |
| spring.ai.google.genai.image.temperature | 토큰 선택의 무작위성 정도를 제어합니다. 낮은 값은 덜 개방적인 응답을 생성하고, 높은 값은 더 다양하거나 창의적인 결과를 생성합니다. | - |
| spring.ai.google.genai.image.top-p | 확률의 합이 이 값에 도달할 때까지 확률이 가장 높은 토큰부터 선택됩니다. | - |
| spring.ai.google.genai.image.top-k | 각 토큰 선택 단계에서 확률이 가장 높은 `top-k`개의 토큰이 샘플링됩니다. | - |
| spring.ai.google.genai.image.max-output-tokens | 응답에서 생성할 수 있는 최대 토큰 수입니다. | - |

## 샘플 컨트롤러 {#_sample_controller}

새로운 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 `spring-ai-starter-model-google-genai-image`를 pom (또는 gradle) 의존성에 추가합니다.

Google GenAI 이미지 모델을 활성화하고 구성하기 위해 `src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가합니다:

### Gemini Developer API (API 키) 사용 시 {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.image.api-key=YOUR_API_KEY
spring.ai.google.genai.image.model=gemini-2.5-flash-image
```

### Vertex AI 사용 시 {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.image.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.image.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.image.model=gemini-2.5-flash-image
```

이렇게 하면 클래스에 주입할 수 있는 `GoogleGenAiImageModel` 구현체가 생성됩니다.
다음은 이미지 생성을 위해 이미지 모델을 사용하는 간단한 `@Controller` 클래스의 예시입니다.

```java
@RestController
public class ImageController {

    private final ImageModel imageModel;

    @Autowired
    public ImageController(ImageModel imageModel) {
        this.imageModel = imageModel;
    }

    @GetMapping("/ai/image")
    public Map generate(@RequestParam(value = "message", defaultValue = "A painting of a sunset over a mountain") String message) {
        ImagePrompt imagePrompt = new ImagePrompt(message);
        ImageResponse imageResponse = this.imageModel.call(imagePrompt);
        return Map.of("images", imageResponse);
    }
}
```

## 수동 구성(Manual Configuration) {#_manual_configuration}

[GoogleGenAiImageModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai-image/src/main/java/org/springframework/ai/google/genai/image/GoogleGenAiImageModel.java)은 `ImageModel`을 구현합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-google-genai-image` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-image</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-image'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 `GoogleGenAiImageModel`을 생성하여 이미지 작업에 사용합니다:

### API 키 사용 시 {#_using_api_key}

```java
GoogleGenAiImageConnectionDetails connectionDetails =
    GoogleGenAiImageConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build();

GoogleGenAiImageOptions options = GoogleGenAiImageOptions.builder()
    .model(GoogleGenAiImageOptions.DEFAULT_MODEL_NAME)
    .build();

var imageModel = new GoogleGenAiImageModel(connectionDetails, options);

ImageResponse imageResponse = imageModel
	.call(new ImagePrompt("A painting of a sunset over a mountain"));
```

### Vertex AI 사용 시 {#_using_vertex_ai_2}

```java
GoogleGenAiImageConnectionDetails connectionDetails =
    GoogleGenAiImageConnectionDetails.builder()
        .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
        .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
        .build();

GoogleGenAiImageOptions options = GoogleGenAiImageOptions.builder()
    .model(GoogleGenAiImageOptions.DEFAULT_MODEL_NAME)
    .build();

var imageModel = new GoogleGenAiImageModel(connectionDetails, options);

ImageResponse imageResponse = imageModel
	.call(new ImagePrompt("A painting of a sunset over a mountain"));
```

## 안전성 필터 수준(Safety Filter Levels) {#_safety_filter_levels}

Google GenAI 이미지 API는 안전성 필터링을 위한 다양한 필터 수준을 지원합니다:

- `BLOCK_LOW_AND_ABOVE`: 유해 콘텐츠의 가능성이 낮음(low), 보통(medium), 높음(high)일 때 차단
- `BLOCK_MEDIUM_AND_ABOVE`: 유해 콘텐츠의 가능성이 보통(medium), 높음(high)일 때 차단
- `BLOCK_ONLY_HIGH`: 유해 콘텐츠의 가능성이 높음(high)일 때만 차단
- `BLOCK_NONE`: 유해 콘텐츠의 가능성에 관계없이 항상 표시
- `SAFETY_FILTER_LEVEL_UNSPECIFIED`: 임계값이 지정되지 않음, 기본 임계값을 사용하여 차단

## 인물 생성(Person Generation) {#_person_generation}

Google GenAI 이미지 API는 모델이 인물 이미지를 생성할 때 다양한 수준을 설정할 수 있도록 지원합니다:

- `DONT_ALLOW`: 인물 이미지 생성 차단
- `ALLOW_ADULT`: 성인 이미지는 생성하되 어린이는 생성하지 않음
- `ALLOW_ALL`: 성인 및 어린이를 포함한 이미지 생성 허용
- `PERSON_GENERATION_UNSPECIFIED`: 임계값이 지정되지 않음, 기본 임계값을 사용하여 인물 이미지 생성