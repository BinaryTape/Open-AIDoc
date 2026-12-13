# Mistral AI 임베딩(Embeddings)

Spring AI는 Mistral AI의 텍스트 임베딩 모델을 지원합니다.
임베딩은 고차원 벡터 공간에서의 위치를 통해 텍스트 단락의 의미적 의미(semantic meaning)를 포착하는 벡터 표현입니다. Mistral AI Embeddings API는 다양한 NLP 작업에 활용할 수 있는 최첨단 최고 수준의 텍스트 임베딩을 제공합니다.

## 사용 가능한 모델 {#_available_models}

Mistral AI는 서로 다른 사용 사례에 최적화된 두 가지 임베딩 모델을 제공합니다.

| 모델 | 차원(Dimensions) | 사용 사례 | 설명 |
| --- | --- | --- | --- |
| `mistral-embed` | 1024 | 일반 텍스트 | 시맨틱 검색, 클러스터링 및 텍스트 유사도 작업에 적합한 범용 임베딩 모델입니다. 자연어 콘텐츠에 이상적입니다. |
| `codestral-embed` | 1536 | 코드 | 코드 유사도, 코드 검색 및 코드 리포지토리를 활용한 검색 증강 생성(RAG)에 최적화된 특화 임베딩 모델입니다. 코드의 의미를 이해하도록 특별히 설계된 고차원 임베딩을 제공합니다. |

모델 선택 가이드:

- 문서, 기사 또는 사용자 쿼리와 같은 일반 텍스트 콘텐츠에는 `mistral-embed`를 사용합니다.
- 코드, 기술 문서 작업 또는 코드를 인식하는 RAG 시스템을 구축할 때는 `codestral-embed`를 사용합니다.

## 사전 요구 사항 {#_prerequisites}

MistralAI 임베딩 모델에 접근하려면 MistralAI에서 API를 생성해야 합니다.

[MistralAI 등록 페이지](https://auth.mistral.ai/ui/registration)에서 계정을 생성하고 [API Keys 페이지](https://console.mistral.ai/api-keys/)에서 토큰을 생성합니다.

Spring AI 프로젝트는 console.mistral.ai에서 획득한 `API Key` 값으로 설정해야 하는 `spring.ai.mistralai.api-key`라는 설정 프로퍼티를 정의합니다.

이 설정 프로퍼티를 `application.properties` 파일에 설정할 수 있습니다.

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

API 키와 같은 민감한 정보를 처리할 때 보안을 강화하려면 Spring Expression Language (SpEL)을 사용하여 환경 변수를 참조할 수 있습니다.

```yaml
# application.yml
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# 환경 변수 또는 .env 파일
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

애플리케이션 코드에서 프로그래밍 방식으로 이 설정을 지정할 수도 있습니다.

```java
// 안전한 소스 또는 환경 변수에서 API 키를 가져옵니다.
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### 리포지토리 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 리포지토리에 배포됩니다.
빌드 시스템에 해당 리포지토리를 추가하려면 [아티팩트 리포지토리(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하십시오.

Spring AI는 종속성 관리를 돕기 위해 프로젝트 전체에서 일관된 버전의 Spring AI가 사용되도록 보장하는 BOM(Bill of Materials)을 제공합니다. 빌드 시스템에 Spring AI BOM을 추가하려면 [종속성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하십시오.

## 자동 구성(Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하십시오.
:::

Spring AI는 MistralAI 임베딩 모델을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 종속성을 추가합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [종속성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하십시오.
:::

### 임베딩 프로퍼티 {#_embedding_properties}

#### 재시도 프로퍼티 {#_retry_properties}

`spring.ai.retry` 접두사는 Mistral AI 임베딩 모델의 재시도 메커니즘을 구성하는 프로퍼티 접두사로 사용됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 최대 재시도 횟수입니다. | 10 |
| spring.ai.retry.backoff.initial-interval | 지수 백오프 정책의 초기 대기 시간입니다. | 2초 |
| spring.ai.retry.backoff.multiplier | 백오프 간격 배수입니다. | 5 |
| spring.ai.retry.backoff.max-interval | 최대 백오프 기간입니다. | 3분 |
| spring.ai.retry.on-client-errors | false인 경우 NonTransientAiException을 발생시키며 `4xx` 클라이언트 오류 코드에 대해 재시도를 시도하지 않습니다. | false |
| spring.ai.retry.exclude-on-http-codes | 재시도를 트리거하지 않아야 하는 HTTP 상태 코드 목록입니다(예: NonTransientAiException 발생). | 비어 있음 |
| spring.ai.retry.on-http-codes | 재시도를 트리거해야 하는 HTTP 상태 코드 목록입니다(예: TransientAiException 발생). | 비어 있음 |

#### 연결 프로퍼티 {#_connection_properties}

`spring.ai.mistralai` 접두사는 MistralAI에 연결하는 데 사용되는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 연결할 URL입니다. | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API 키입니다. | - |

#### 구성 프로퍼티 {#_configuration_properties}

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.embedding` 접두사를 사용하는 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.embedding=mistral (기본적으로 활성화됨)

비활성화하려면: spring.ai.model.embedding=none (또는 mistral과 일치하지 않는 임의의 값)

이 변경 사항은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

`spring.ai.mistralai.embedding` 접두사는 MistralAI용 `EmbeddingModel` 구현체를 구성하는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.mistralai.embedding.enabled (제거되었으며 더 이상 유효하지 않음) | OpenAI 임베딩 모델을 활성화합니다. | true |
| spring.ai.model.embedding | OpenAI 임베딩 모델을 활성화합니다. | mistral |
| spring.ai.mistralai.embedding.base-url | 선택 사항으로, spring.ai.mistralai.base-url을 재정의하여 임베딩 전용 URL을 제공합니다. | - |
| spring.ai.mistralai.embedding.api-key | 선택 사항으로, spring.ai.mistralai.api-key를 재정의하여 임베딩 전용 API 키를 제공합니다. | - |
| spring.ai.mistralai.embedding.metadata-mode | 문서 콘텐츠 추출 모드입니다. | EMBED |
| spring.ai.mistralai.embedding.model | 사용할 모델입니다. | mistral-embed |
| spring.ai.mistralai.embedding.encoding-format | 임베딩을 반환할 형식입니다. float 또는 base64일 수 있습니다. | - |

::: info
`ChatModel` 및 `EmbeddingModel` 구현체에 대해 공통 `spring.ai.mistralai.base-url` 및 `spring.ai.mistralai.api-key`를 재정의할 수 있습니다.
`spring.ai.mistralai.embedding.base-url` 및 `spring.ai.mistralai.embedding.api-key` 프로퍼티가 설정된 경우 공통 프로퍼티보다 우선합니다.
마찬가지로 `spring.ai.mistralai.chat.base-url` 및 `spring.ai.mistralai.chat.api-key` 프로퍼티가 설정된 경우 공통 프로퍼티보다 우선합니다.
이는 서로 다른 모델 및 모델 엔드포인트에 대해 서로 다른 MistralAI 계정을 사용하고자 할 때 유용합니다.
:::

::: tip
`spring.ai.mistralai.embedding` 접두사가 붙은 모든 프로퍼티는 `EmbeddingRequest` 호출에 요청별 [런타임 옵션](#embedding-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#embedding-options}

[MistralAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiEmbeddingOptions.java)는 사용할 모델 등과 같은 MistralAI 구성을 제공합니다.

기본 옵션은 `spring.ai.mistralai.embedding` 프로퍼티를 사용하여 구성할 수도 있습니다.

시작 시점에는 `MistralAiEmbeddingModel` 생성자를 사용하여 모든 임베딩 요청에 사용될 기본 옵션을 설정합니다.
런타임에는 `EmbeddingRequest`의 일부로 `MistralAiEmbeddingOptions` 인스턴스를 사용하여 기본 옵션을 재정의할 수 있습니다.

예를 들어 특정 요청에 대해 기본 모델 이름을 재정의하려면 다음과 같이 합니다.

```java
// 일반 텍스트에 mistral-embed 사용
EmbeddingResponse textEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        MistralAiEmbeddingOptions.builder()
            .withModel("mistral-embed")
        .build()));

// 코드에 codestral-embed 사용
EmbeddingResponse codeEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("public class HelloWorld {}", "def hello_world():"),
        MistralAiEmbeddingOptions.builder()
            .withModel("codestral-embed")
        .build()));
```

## 샘플 컨트롤러 {#_sample_controller}

이렇게 하면 클래스에 주입할 수 있는 `EmbeddingModel` 구현체가 생성됩니다.
다음은 `EmbeddingModel` 구현체를 사용하는 간단한 `@Controller` 클래스의 예입니다.

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.embedding.model=mistral-embed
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
        var embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 수동 구성 {#_manual_configuration}

Spring Boot를 사용하지 않는 경우 OpenAI 임베딩 모델을 직접 구성할 수 있습니다.
이를 위해 프로젝트의 Maven `pom.xml` 파일에 `spring-ai-mistral-ai` 종속성을 추가합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [종속성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하십시오.
:::

::: info
`spring-ai-mistral-ai` 종속성은 `MistralAiChatModel`에 대한 접근도 제공합니다.
`MistralAiChatModel`에 대한 자세한 내용은 [MistralAI Chat 클라이언트](../chat/mistralai-chat.html) 섹션을 참조하십시오.
:::

다음으로 `MistralAiEmbeddingModel` 인스턴스를 생성하고 이를 사용하여 두 입력 텍스트 간의 유사도를 계산합니다.

```java
var mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

var embeddingModel = new MistralAiEmbeddingModel(this.mistralAiApi,
        MistralAiEmbeddingOptions.builder()
                .withModel("mistral-embed")
                .withEncodingFormat("float")
                .build());

EmbeddingResponse embeddingResponse = this.embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`MistralAiEmbeddingOptions`는 임베딩 요청을 위한 구성 정보를 제공합니다.
이 옵션 클래스는 옵션을 쉽게 생성할 수 있도록 `builder()`를 제공합니다.