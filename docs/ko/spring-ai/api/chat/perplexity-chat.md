# Perplexity Chat

[Perplexity AI](https://perplexity.ai/)는 언어 모델과 실시간 검색 기능을 결합한 독창적인 AI 서비스를 제공합니다. 다양한 모델을 제공하며 대화형 AI를 위한 스트리밍 응답을 지원합니다.

Spring AI는 기존 [OpenAI](./openai-chat.md) 클라이언트를 재사용하여 Perplexity AI와 통합할 수 있습니다. 시작하려면 [Perplexity API Key](https://docs.perplexity.ai/guides/getting-started)를 발급받고, 베이스 URL(base URL)을 설정한 다음, 지원되는 [모델](https://docs.perplexity.ai/guides/model-cards) 중 하나를 선택해야 합니다.

![spring ai perplexity integration](/spring-ai/spring-ai-perplexity-integration.jpg)

::: info
Perplexity API는 OpenAI API와 완전히 호환되지는 않습니다.
Perplexity는 실시간 웹 검색 결과를 언어 모델의 응답과 결합합니다.
OpenAI와 달리 Perplexity는 `toolCalls` - `function call` 메커니즘을 노출하지 않습니다.
또한 현재 Perplexity는 멀티모달(multimodal) 메시지를 지원하지 않습니다.
:::

Spring AI에서 Perplexity를 사용하는 예제는 [PerplexityWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/PerplexityWithOpenAiChatModelIT.java) 테스트를 참조하세요.

## 사전 준비 작업 {#_prerequisites}

- ***API Key 생성***:
  [여기](https://docs.perplexity.ai/guides/getting-started)에 방문하여 API Key를 생성합니다.
  Spring AI 프로젝트의 `spring.ai.openai.api-key` 속성에 이 키를 구성합니다.
- ***Perplexity 베이스 URL 설정***:
  `spring.ai.openai.base-url` 속성을 `https://api.perplexity.ai`로 설정합니다.
- ***Perplexity 모델 선택***:
  `spring.ai.openai.chat.model=<model name>` 속성을 사용하여 모델을 지정합니다.
  사용 가능한 옵션은 [Supported Models](https://docs.perplexity.ai/guides/model-cards)를 참조하세요.

이러한 구성 속성은 `application.properties` 파일에 설정할 수 있습니다:

```properties
spring.ai.openai.api-key=<your-perplexity-api-key>
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.chat.model=llama-3.1-sonar-small-128k-online
```

API 키와 같은 민감한 정보를 다룰 때 보안을 강화하려면 Spring Expression Language (SpEL)를 사용하여 커스텀 환경 변수를 참조할 수 있습니다:

```yaml
# application.yml에서
spring:
  ai:
    openai:
      api-key: ${PERPLEXITY_API_KEY}
      base-url: ${PERPLEXITY_BASE_URL}
      chat:
        model: ${PERPLEXITY_MODEL}
```

```bash
# 환경 또는 .env 파일에서
export PERPLEXITY_API_KEY=<your-perplexity-api-key>
export PERPLEXITY_BASE_URL=https://api.perplexity.ai
export PERPLEXITY_MODEL=llama-3.1-sonar-small-128k-online
```

애플리케이션 코드에서 프로그래밍 방식으로 이러한 설정을 적용할 수도 있습니다:

```java
// 보안 소스 또는 환경 변수에서 구성 가져오기
String apiKey = System.getenv("PERPLEXITY_API_KEY");
String baseUrl = System.getenv("PERPLEXITY_BASE_URL");
String model = System.getenv("PERPLEXITY_MODEL");
```

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.

Spring AI는 종속성 관리를 돕기 위해 프로젝트 전체에서 일관된 Spring AI 버전을 사용하도록 보장하는 BOM(Bill of Materials)을 제공합니다. 빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 {#_auto_configuration}

::: info
Spring AI의 자동 구성(auto-configuration) 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
자세한 정보는 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 OpenAI Chat Client에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가합니다:

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### Chat 속성 {#_chat_properties}

#### 재시도 속성 {#_retry_properties}

`spring.ai.retry` 접두사는 OpenAI 챗 모델의 재시도(retry) 메커니즘을 구성하는 데 사용되는 속성 접두사입니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 최대 재시도 횟수. | 10 |
| spring.ai.retry.backoff.initial-interval | 지수 백오프(exponential backoff) 정책의 초기 대기 시간. | 2초 |
| spring.ai.retry.backoff.multiplier | 백오프 간격 배수. | 5 |
| spring.ai.retry.backoff.max-interval | 최대 백오프 시간. | 3분 |
| spring.ai.retry.on-client-errors | false인 경우, NonTransientAiException을 발생시키고 `4xx` 클라이언트 오류 코드에 대해 재시도를 시도하지 않음 | false |
| spring.ai.retry.exclude-on-http-codes | 재시도를 트리거하지 않아야 하는 HTTP 상태 코드 목록(예: NonTransientAiException 발생용). | 비어 있음 |
| spring.ai.retry.on-http-codes | 재시도를 트리거해야 하는 HTTP 상태 코드 목록(예: TransientAiException 발생용). | 비어 있음 |

#### 연결 속성 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI에 연결하는 데 사용되는 속성 접두사입니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.openai.base-url | 연결할 URL. `https://api.perplexity.ai`로 설정해야 합니다. | - |
| spring.ai.openai.chat.api-key | Perplexity API Key | - |

#### 구성 속성 {#_configuration_properties}

::: info
챗 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.chat` 접두사를 사용하는 최상위 속성을 통해 구성됩니다.

활성화하려면: spring.ai.model.chat=openai (기본적으로 활성화되어 있습니다)

비활성화하려면: spring.ai.model.chat=none (또는 openai와 일치하지 않는 모든 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 하기 위해 도입되었습니다.
:::

`spring.ai.openai.chat` 접두사는 OpenAI의 챗 모델 구현을 구성할 수 있는 속성 접두사입니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.chat | OpenAI 챗 모델을 활성화합니다. | openai |
| spring.ai.openai.chat.model | 지원되는 [Perplexity 모델](https://docs.perplexity.ai/guides/model-cards) 중 하나입니다. 예: `llama-3.1-sonar-small-128k-online`. | - |
| spring.ai.openai.chat.base-url | 선택 사항으로, spring.ai.openai.base-url을 재정의하여 챗 전용 URL을 제공합니다. `https://api.perplexity.ai`로 설정해야 합니다. | - |
| spring.ai.openai.chat.temperature | 응답의 무작위성 정도를 나타내며, 0 이상 2 미만의 값을 가집니다. 값이 높을수록 더 무작위적이고, 낮을수록 더 결정론적입니다. 필수 범위: `0 < x < 2`. | 0.2 |
| spring.ai.openai.chat.frequency-penalty | 0보다 큰 곱셈 페널티(multiplicative penalty)입니다. 1.0보다 큰 값은 지금까지 텍스트에 나타난 기존 빈도를 기반으로 새 토큰에 페널티를 부여하여 모델이 동일한 문장을 글자 그대로 반복할 가능성을 줄입니다. 1.0은 페널티가 없음을 의미합니다. presence_penalty와 함께 사용할 수 없습니다. 필수 범위: `x > 0`. | 1 |
| spring.ai.openai.chat.max-tokens | API에서 반환하는 완성 토큰의 최대 개수입니다. max_tokens에서 요청한 총 토큰 수와 메시지로 전송된 프롬프트 토큰 수의 합은 요청된 모델의 컨텍스트 윈도우 토큰 제한을 초과할 수 없습니다. 지정하지 않으면 모델은 정지 토큰(stop token)에 도달하거나 컨텍스트 윈도우의 끝에 도달할 때까지 토큰을 생성합니다. | - |
| spring.ai.openai.chat.presence-penalty | -2.0에서 2.0 사이의 값입니다. 양수 값은 새 토큰이 지금까지 텍스트에 나타났는지 여부에 따라 페널티를 부여하여 모델이 새로운 주제를 다룰 가능성을 높입니다. `frequency_penalty`와 함께 사용할 수 없습니다. 필수 범위: `-2 < x < 2` | 0 |
| spring.ai.openai.chat.top-p | 뉴클리어스 샘플링(nucleus sampling) 임계값으로, 0 이상 1 이하의 값을 가집니다. 모델은 각 후속 토큰에 대해 top_p 확률 질량을 가진 토큰들의 결과를 고려합니다. top_k 또는 top_p 중 하나만 수정하고 둘 다 변경하지 않는 것을 권장합니다. 필수 범위: `0 < x < 1` | 0.9 |
| spring.ai.openai.chat.stream-usage | (스트리밍 전용) 전체 요청에 대한 토큰 사용량 통계가 포함된 청크를 추가하려면 설정합니다. 이 청크의 `choices` 필드는 빈 배열이며 다른 모든 청크에도 usage 필드가 포함되지만 null 값을 가집니다. | false |

::: tip
`spring.ai.openai.chat` 접두사가 붙은 모든 속성은 `Prompt` 호출 시 요청별 [런타임 옵션](#chat-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java)는 사용할 모델, temperature, frequency penalty 등과 같은 모델 구성을 제공합니다.

시작 시 기본 옵션은 `OpenAiChatModel(api, options)` 생성자 또는 `spring.ai.openai.chat.*` 속성을 통해 구성할 수 있습니다.

런타임에는 `Prompt` 호출 시 새 요청별 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 모델과 temperature를 재정의하려면 다음과 같이 합니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("llama-3.1-sonar-large-128k-online")
            .temperature(0.4)
        .build()
    ));
```

::: tip
모델별 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 외에도 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java)로 생성된 범용 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 인스턴스를 사용할 수 있습니다.
:::

## 도구 호출(Tool Calling) {#_tool_calling}

::: info
Perplexity는 명시적인 도구 호출(tool calling)을 지원하지 않습니다. 대신 응답에 검색 결과를 직접 통합합니다. Spring AI의 일반적인 툴 호출 아키텍처에 대해서는 [도구 호출](../tools.md)을 참조하세요.
:::

## 멀티모달 {#_multimodal}

::: info
현재 Perplexity API는 미디어 콘텐츠를 지원하지 않습니다.
:::

## 샘플 컨트롤러 {#_sample_controller}

새로운 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom(또는 gradle) 의존성에 `spring-ai-starter-model-openai`를 추가합니다.

`src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가하여 OpenAi 챗 모델을 활성화하고 구성합니다:

```application.properties
spring.ai.openai.api-key=<PERPLEXITY_API_KEY>
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.chat.model=llama-3.1-sonar-small-128k-online
spring.ai.openai.chat.temperature=0.7

# The Perplexity API doesn't support embeddings, so we need to disable it.
spring.ai.model.embedding=none
```

::: tip
`api-key`를 본인의 Perplexity API 키로 교체하세요.
:::

이렇게 하면 클래스에 주입할 수 있는 `OpenAiChatModel` 구현체가 생성됩니다.
다음은 텍스트 생성에 챗 모델을 사용하는 간단한 `@Controller` 클래스의 예입니다.

```java
@RestController
public class ChatController {

    private final OpenAiChatModel chatModel;

    @Autowired
    public ChatController(OpenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 지원 모델 {#_supported_models}

Perplexity는 검색 기능이 강화된 대화형 AI에 최적화된 여러 모델을 지원합니다. 자세한 내용은 [지원 모델](https://docs.perplexity.ai/guides/model-cards)을 참조하세요.

## 참고 자료 {#_references}

- [문서 홈](https://docs.perplexity.ai/home)
- [API 레퍼런스](https://docs.perplexity.ai/api-reference/chat-completions)
- [시작 가이드](https://docs.perplexity.ai/guides/getting-started)
- [속도 제한(Rate Limits)](https://docs.perplexity.ai/guides/rate-limits)