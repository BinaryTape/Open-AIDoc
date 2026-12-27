# OpenAI 임베딩

Spring AI는 OpenAI의 텍스트 임베딩 모델을 지원합니다.
OpenAI의 텍스트 임베딩은 텍스트 문자열 간의 관련성을 측정합니다.
임베딩은 부동 소수점 수(floating point numbers)의 벡터(리스트)입니다.
두 벡터 사이의 거리는 둘 사이의 관련성을 측정합니다.
거리가 짧을수록 높은 관련성을 나타내고, 거리가 멀수록 낮은 관련성을 나타냅니다.

::: info
Spring AI는 모든 OpenAI 모델에 공식 `openai-java` SDK를 사용합니다.
Spring AI OpenAI 클라이언트를 사용하던 이전 버전에서 업그레이드하는 경우, [OpenAI Java SDK 전환](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)을 참고하세요.
문제가 발생하면 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)에 제보해 주세요.
:::

## 필수 조건 {#_prerequisites}

OpenAI 임베딩 모델에 액세스하려면 OpenAI에서 API를 생성해야 합니다.

[OpenAI 가입 페이지](https://platform.openai.com/signup)에서 계정을 생성하고 [API 키 페이지](https://platform.openai.com/account/api-keys)에서 토큰을 생성하세요.

Spring AI 프로젝트에는 openai.com에서 발급받은 `API Key` 값으로 설정해야 하는 `spring.ai.openai.api-key`라는 구성 속성(configuration property)이 정의되어 있습니다.

이 구성 속성은 `application.properties` 파일에서 설정할 수 있습니다:

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

API 키와 같은 민감한 정보를 처리할 때 보안을 강화하기 위해, Spring Expression Language(SpEL)를 사용하여 환경 변수를 참조할 수 있습니다:

```yaml
# application.yml에서
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 환경 또는 .env 파일에서
export OPENAI_API_KEY=<your-openai-api-key>
```

애플리케이션 코드에서 프로그래밍 방식으로 이 구성을 설정할 수도 있습니다:

```java
// 안전한 소스나 환경 변수에서 API 키를 가져옵니다
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 리포지토리 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 리포지토리에 배포됩니다.
빌드 시스템에 이러한 리포지토리를 추가하려면 [아티팩트 리포지토리](../../../get-started/project-setup.md#artifact-repositories) 섹션을 참고하세요.

Spring AI는 의존성 관리를 돕기 위해 전체 프로젝트에서 일관된 버전의 Spring AI가 사용되도록 보장하는 BOM(bill of materials)을 제공합니다.
빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참고하세요.

## 자동 구성 {#_auto_configuration}

Spring AI는 OpenAI 임베딩 모델을 위한 Spring Boot 자동 구성(auto-configuration)을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참고하세요.
:::

### 임베딩 속성 {#_embedding_properties}

#### 재시도 속성 {#_retry_properties}

OpenAI 모듈은 `spring.ai.retry` 속성을 사용하지 않습니다.
OpenAI Java SDK는 실패한 요청을 자체적으로 재시도합니다. 모든 OpenAI 모델에 대해 `spring.ai.openai.max-retries`(기본값 `3`)를 설정하거나, 이 모델에만 한정하여 `spring.ai.openai.embedding.max-retries`를 설정하세요.
Spring AI 재시도를 사용하는 제공업체에 대해서는 [재시도](../../../resilience/retry.md)를 참고하세요.

#### 연결 속성 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI에 연결할 수 있도록 해주는 속성 접두사로 사용됩니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.openai.base-url | 연결할 URL | https://api.openai.com |
| spring.ai.openai.api-key | API 키 | - |
| spring.ai.openai.organization-id | API 요청에 사용할 조직을 선택적으로 지정할 수 있습니다. | - |
| spring.ai.openai.timeout | OpenAI 클라이언트의 요청 타임아웃입니다. | 60 sec. |
| spring.ai.openai.max-retries | OpenAI 클라이언트의 최대 재시도 횟수입니다. | 3 |
| spring.ai.openai.proxy | OpenAI 클라이언트의 프록시 설정입니다. | - |
| spring.ai.openai.custom-headers | OpenAI 클라이언트 요청에 추가할 커스텀 HTTP 헤더입니다. | empty |
| spring.ai.openai.connection-pool-metrics-enabled | 기본 OkHttp 클라이언트의 커넥션 풀 메트릭 활성화 여부입니다. | false |

::: tip
여러 조직에 속해 있거나 레거시 사용자 API 키를 통해 프로젝트에 액세스하는 사용자의 경우, API 요청에 사용할 조직과 프로젝트를 선택적으로 지정할 수 있습니다.
해당 API 요청으로 발생한 사용량은 지정된 조직 및 프로젝트의 사용량으로 집계됩니다.
:::

#### 구성 속성 {#_configuration_properties}

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 최상위 속성인 `spring.ai.model.embedding` 접두사를 통해 구성됩니다.

활성화하려면: spring.ai.model.embedding=openai (기본적으로 활성화되어 있습니다)

비활성화하려면: spring.ai.model.embedding=none (또는 openai와 일치하지 않는 모든 값)

이 변경 사항은 다중 모델 구성을 지원하기 위해 도입되었습니다.
:::

`spring.ai.openai.embedding` 접두사는 OpenAI용 `EmbeddingModel` 구현체를 구성하는 속성 접두사입니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.embedding | OpenAI 임베딩 모델을 활성화합니다. | openai |
| spring.ai.openai.embedding.base-url | 선택 사항으로, `spring.ai.openai.base-url`을 재정의하여 임베딩 전용 URL을 제공합니다. | - |
| spring.ai.openai.embedding.api-key | 선택 사항으로, `spring.ai.openai.api-key`를 재정의하여 임베딩 전용 API 키를 제공합니다. | - |
| spring.ai.openai.embedding.organization-id | API 요청에 사용할 조직을 선택적으로 지정할 수 있습니다. | - |
| spring.ai.openai.embedding.metadata-mode | 문서 콘텐츠 추출 모드입니다. | EMBED |
| spring.ai.openai.embedding.model | 사용할 모델입니다. | text-embedding-ada-002 (기타 옵션: text-embedding-3-large, text-embedding-3-small) |
| spring.ai.openai.embedding.encoding-format | 임베딩을 반환할 형식입니다. float 또는 base64일 수 있습니다. | - |
| spring.ai.openai.embedding.user | 최종 사용자를 나타내는 고유 식별자로, OpenAI가 오남용을 모니터링하고 감지하는 데 도움이 됩니다. | - |
| spring.ai.openai.embedding.dimensions | 결과로 출력될 임베딩이 가져야 할 차원 수입니다. `text-embedding-3` 및 이후 모델에서만 지원됩니다. | - |
| spring.ai.openai.embedding.extra-body | OpenAI 호환 제공자에게 전송할 추가 본문(body) 속성입니다. | - |

::: info
`ChatModel` 및 `EmbeddingModel` 구현체에 대해 공통 `spring.ai.openai.base-url` 및 `spring.ai.openai.api-key`를 재정의할 수 있습니다.
`spring.ai.openai.embedding.base-url` 및 `spring.ai.openai.embedding.api-key` 속성이 설정되어 있으면 공통 속성보다 우선 적용됩니다.
마찬가지로 `spring.ai.openai.chat.base-url` 및 `spring.ai.openai.chat.api-key` 속성이 설정되어 있으면 공통 속성보다 우선 적용됩니다.
이는 모델별로 서로 다른 OpenAI 계정이나 모델 엔드포인트를 사용하려는 경우에 유용합니다.
:::

::: tip
`spring.ai.openai.embedding` 접두사가 붙은 모든 속성은 `EmbeddingRequest` 호출 시 요청별 [런타임 옵션](#embedding-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#embedding-options}

[OpenAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiEmbeddingOptions.java)는 사용할 모델 등과 같은 OpenAI 구성을 제공합니다.

기본 옵션은 `spring.ai.openai.embedding.*` 속성을 사용해서도 구성할 수 있습니다.

시작 시점에 `OpenAiEmbeddingModel.builder().options(…)`를 사용하여 모든 임베딩 요청에 적용될 기본 옵션을 설정할 수 있습니다.
런타임에는 `EmbeddingRequest`의 일부로 `OpenAiEmbeddingOptions` 인스턴스를 전달하여 기본 옵션을 재정의할 수 있습니다.

예를 들어 특정 요청에 대해 기본 모델 이름을 재정의하려면 다음과 같이 합니다:

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OpenAiEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name")
        .build()));
```

## 샘플 컨트롤러 {#_sample_controller}

이렇게 하면 클래스에 주입할 수 있는 `EmbeddingModel` 구현체가 생성됩니다.
다음은 `EmbeddingModel` 구현체를 사용하는 간단한 `@Controller` 클래스의 예시입니다.

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.embedding.model=text-embedding-ada-002
```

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

Spring Boot를 사용하지 않는 경우, OpenAI 임베딩 모델을 수동으로 구성할 수 있습니다.
이를 위해 프로젝트의 Maven `pom.xml` 파일에 `spring-ai-openai` 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참고하세요.
:::

::: info
`spring-ai-openai` 의존성은 `OpenAiChatModel`에 대한 액세스도 제공합니다.
`OpenAiChatModel`에 대한 자세한 내용은 [OpenAI Chat 클라이언트](./chat.md) 섹션을 참고하세요.
:::

다음으로, `OpenAiEmbeddingModel` 인스턴스를 생성하고 이를 사용하여 두 입력 텍스트 간의 유사도를 계산합니다:

```java
var embeddingModel = OpenAiEmbeddingModel.builder()
        .metadataMode(MetadataMode.EMBED)
        .options(OpenAiEmbeddingOptions.builder()
                .apiKey(System.getenv("OPENAI_API_KEY"))
                .model("text-embedding-ada-002")
                .user("user-6")
                .build())
        .build();

EmbeddingResponse embeddingResponse = embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`OpenAiEmbeddingOptions`는 임베딩 요청을 위한 구성 정보를 제공합니다.
API 및 옵션 클래스는 간편한 옵션 생성을 위해 `builder()`를 제공합니다.

## HTTP 클라이언트 커스터마이징 {#_customizing_the_http_client}

Spring AI는 내부적으로 공식 `openai-java` SDK를 사용하며, `SpringAiOpenAiHttpClient.Builder`로 빌드된 커스텀 OkHttp 클라이언트로 HTTP 전송을 구성합니다.
하나 이상의 `OpenAiHttpClientBuilderCustomizer` 빈(bean)을 노출하면 기본 `OkHttpClient`가 생성되기 전에 해당 빌더를 가로챌 수 있습니다.
각 커스터마이저는 모든 OpenAI 모델(chat, embedding, image, audio, moderation)에서 사용하는 동일한 빌더를 전달받으므로 일관된 커스터마이징이 적용됩니다.

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다:

- OkHttp `Interceptor` 인스턴스 등록(인증, 전파 헤더, 커스텀 로깅)
- 디스패처 `ExecutorService` 교체(예: 가상 스레드를 통해 비동기 I/O 라우팅)
- 프록시, SSL, 호스트 이름 검증 설정 또는 빌더에 노출된 커넥션 풀 크기 구성

여러 커스터마이저가 존재하는 경우, Spring AI의 자체 기본값 설정 이후 `@Order` / `Ordered` 순서에 따라 적용되므로 사용자 코드가 우선권을 갖습니다.

`OpenAi*Model.Builder`를 통해 모델을 수동으로 연결할 때도 동일한 훅(hook)을 사용할 수 있습니다:

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```