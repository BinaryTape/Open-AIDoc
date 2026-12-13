# Groq Chat

[Groq](https://groq.com/)은 다양한 [AI 모델](https://console.groq.com/docs/models)을 지원하는 매우 빠른 LPU™ 기반 AI 추론 엔진(Inference Engine)으로, `도구/함수 호출(Tool/Function Calling)`을 지원하며 `OpenAI API`와 호환되는 엔드포인트를 제공합니다.

Spring AI는 기존 [OpenAI](./openai-chat.md) 클라이언트를 재사용하여 [Groq](https://groq.com/)과 연동합니다.
이를 위해 [Groq API 키](https://console.groq.com/keys)를 발급받고, base-url을 [api.groq.com/openai/v1](https://api.groq.com/openai/v1)로 설정한 후 제공되는 [Groq 모델](https://console.groq.com/docs/models) 중 하나를 선택해야 합니다.

![spring ai groq integration](/spring-ai/spring-ai-groq-integration.jpg)

::: info
Groq API는 OpenAI API와 완전히 호환되지는 않습니다.
다음의 [호환성 제약 사항](https://console.groq.com/docs/openai)에 유의하세요.
또한 현재 Groq은 멀티모달(multimodal) 메시지를 지원하지 않습니다.
:::

Spring AI에서 Groq을 사용하는 예제는 [GroqWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/GroqWithOpenAiChatModelIT.java) 테스트 코드를 참조하세요.

## 사전 요구 사항 {#_prerequisites}

- ***API 키 생성***:
  [여기](https://console.groq.com/keys)를 방문하여 API 키를 생성합니다.
  Spring AI 프로젝트에는 `spring.ai.openai.api-key`라는 설정 프로퍼티가 정의되어 있으며, groq.com에서 발급받은 `API 키` 값을 이 프로퍼티에 설정해야 합니다.
- ***Groq URL 설정***:
  `spring.ai.openai.base-url` 프로퍼티를 `https://api.groq.com/openai/v1`로 설정해야 합니다.
- ***Groq 모델 선택***:
  `spring.ai.openai.chat.model=<모델 이름>` 프로퍼티를 사용하여 사용 가능한 [Groq 모델](https://console.groq.com/docs/models) 중에서 선택합니다.

`application.properties` 파일에 다음과 같이 구성 프로퍼티를 설정할 수 있습니다.

```properties
spring.ai.openai.api-key=<your-groq-api-key>
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.chat.model=llama3-70b-8192
```

API 키와 같은 민감한 정보를 다룰 때 보안을 강화하려면 Spring Expression Language (SpEL)를 사용하여 커스텀 환경 변수를 참조할 수 있습니다.

```yaml
# application.yml 파일
spring:
  ai:
    openai:
      api-key: ${GROQ_API_KEY}
      base-url: ${GROQ_BASE_URL}
      chat:
        model: ${GROQ_MODEL}
```

```bash
# 환경 변수 또는 .env 파일
export GROQ_API_KEY=<your-groq-api-key>
export GROQ_BASE_URL=https://api.groq.com/openai/v1
export GROQ_MODEL=llama3-70b-8192
```

애플리케이션 코드에서 프로그래밍 방식으로 이러한 설정을 구성할 수도 있습니다.

```java
// 안전한 소스 또는 환경 변수에서 설정 조회
String apiKey = System.getenv("GROQ_API_KEY");
String baseUrl = System.getenv("GROQ_BASE_URL");
String model = System.getenv("GROQ_MODEL");
```

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 버전의 Spring AI를 사용할 수 있도록 BOM(Bill of Materials)을 제공합니다. 빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성(Auto-configuration) {#_auto_configuration}

::: info
Spring AI의 자동 구성 및 스타터 모듈 아티팩트 이름에 중대한 변경이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 OpenAI Chat Client를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가하세요.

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

### 채팅 프로퍼티 {#_chat_properties}

#### 재시도 프로퍼티 {#_retry_properties}

`spring.ai.retry` 접두사는 OpenAI 채팅 모델의 재시도 메커니즘을 구성하는 프로퍼티 접두사로 사용됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 최대 재시도 횟수. | 10 |
| spring.ai.retry.backoff.initial-interval | 지수 백오프(exponential backoff) 정책의 초기 대기 시간. | 2 sec. |
| spring.ai.retry.backoff.multiplier | 백오프 간격 배수. | 5 |
| spring.ai.retry.backoff.max-interval | 최대 백오프 시간. | 3 min. |
| spring.ai.retry.on-client-errors | false인 경우 NonTransientAiException을 발생시키고 `4xx` 클라이언트 오류 코드에 대해 재시도를 시도하지 않습니다. | false |
| spring.ai.retry.exclude-on-http-codes | 재시도를 트리거하지 않아야 하는 HTTP 상태 코드 목록(예: NonTransientAiException 발생용). | 비어 있음 |
| spring.ai.retry.on-http-codes | 재시도를 트리거해야 하는 HTTP 상태 코드 목록(예: TransientAiException 발생용). | 비어 있음 |

#### 연결 프로퍼티 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI에 연결하기 위한 프로퍼티 접두사로 사용됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.openai.base-url | 연결할 URL. `https://api.groq.com/openai/v1`로 설정해야 합니다. | - |
| spring.ai.openai.api-key | Groq API 키. | - |

#### 구성 프로퍼티 {#_configuration_properties}

::: info
채팅 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.chat` 접두사가 붙은 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.chat=openai (기본적으로 활성화되어 있음)

비활성화하려면: spring.ai.model.chat=none (또는 openai와 일치하지 않는 모든 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 하기 위해 적용되었습니다.
:::

`spring.ai.openai.chat` 접두사는 OpenAI용 채팅 모델 구현을 구성할 수 있는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled (제거되었으며 더 이상 유효하지 않음) | OpenAI 채팅 모델을 활성화합니다. | true |
| spring.ai.openai.chat | OpenAI 채팅 모델을 활성화합니다. | openai |
| spring.ai.openai.chat.base-url | (선택 사항) 채팅 전용 URL을 제공하기 위해 spring.ai.openai.base-url을 재정의합니다. `https://api.groq.com/openai/v1`로 설정해야 합니다. | - |
| spring.ai.openai.chat.api-key | (선택 사항) 채팅 전용 API 키를 제공하기 위해 spring.ai.openai.api-key를 재정의합니다. | - |
| spring.ai.openai.chat.model | [사용 가능한 모델](https://console.groq.com/docs/models) 이름에는 `llama3-8b-8192`, `llama3-70b-8192`, `mixtral-8x7b-32768`, `gemma2-9b-it` 등이 있습니다. | - |
| spring.ai.openai.chat.temperature | 생성된 완성(completion)의 창의성을 제어하는 데 사용되는 샘플링 온도(temperature). 값이 높을수록 출력이 더 무작위해지고, 값이 낮을수록 결과가 더 집중적이고 결정론적이 됩니다. 두 설정 간의 상호작용을 예측하기 어렵기 때문에 동일한 완성 요청에 대해 temperature와 top_p를 동시에 수정하는 것은 권장되지 않습니다. | 0.8 |
| spring.ai.openai.chat.frequency-penalty | -2.0에서 2.0 사이의 숫자입니다. 양수 값은 텍스트의 기존 등장 빈도에 따라 새로운 토큰에 페널티를 부여하여 모델이 동일한 줄을 문자 그대로 반복할 가능성을 줄입니다. | 0.0f |
| spring.ai.openai.chat.max-tokens | 채팅 완성에서 생성할 최대 토큰 수입니다. 입력 토큰과 생성된 토큰의 총 길이는 모델의 컨텍스트 길이에 의해 제한됩니다. | - |
| spring.ai.openai.chat.n | 각 입력 메시지에 대해 생성할 채팅 완성 선택지의 수입니다. 모든 선택지에서 생성된 토큰 수를 기준으로 요금이 청구되므로 비용을 최소화하려면 n을 1로 유지하세요. | 1 |
| spring.ai.openai.chat.presence-penalty | -2.0에서 2.0 사이의 숫자입니다. 양수 값은 해당 토큰이 지금까지 텍스트에 나타났는지 여부에 따라 새로운 토큰에 페널티를 부여하여 모델이 새로운 주제에 대해 이야기할 가능성을 높입니다. | - |
| spring.ai.openai.chat.response-format | 모델이 출력해야 하는 형식을 지정하는 객체입니다. `{ "type": "json_object" }`로 설정하면 JSON 모드가 활성화되어 모델이 생성하는 메시지가 유효한 JSON임을 보장합니다. | - |
| spring.ai.openai.chat.seed | 이 기능은 베타 버전입니다. 지정된 경우 시스템은 동일한 시드와 매개변수를 사용하는 반복 요청이 동일한 결과를 반환하도록 결정론적으로 샘플링하기 위해 최선을 다합니다. | - |
| spring.ai.openai.chat.stop | API가 추가 토큰 생성을 중단할 최대 4개의 시퀀스입니다. | - |
| spring.ai.openai.chat.top-p | temperature를 사용한 샘플링의 대안인 핵 샘플링(nucleus sampling)으로, 모델이 top_p 확률 질량을 가진 토큰의 결과를 고려합니다. 예를 들어 0.1은 상위 10%의 확률 질량을 구성하는 토큰만 고려됨을 의미합니다. 일반적으로 이것 또는 temperature 중 하나만 변경하는 것을 권장합니다. | - |
| spring.ai.openai.chat.tools | 모델이 호출할 수 있는 도구 목록입니다. 현재는 함수(function)만 도구로 지원됩니다. 모델이 JSON 입력을 생성할 수 있는 함수 목록을 제공하는 데 사용합니다. | - |
| spring.ai.openai.chat.tool-choice | 모델이 호출할 함수를 제어합니다(있는 경우). none은 모델이 함수를 호출하지 않고 메시지를 생성함을 의미합니다. auto는 모델이 메시지 생성과 함수 호출 중에서 선택할 수 있음을 의미합니다. {"type: "function", "function": {"name": "my_function"}}을 통해 특정 함수를 지정하면 모델이 해당 함수를 강제로 호출합니다. 함수가 없는 경우 none이 기본값이며, 함수가 있는 경우 auto가 기본값입니다. | - |
| spring.ai.openai.chat.user | 최종 사용자를 나타내는 고유 식별자로, OpenAI가 오용을 모니터링하고 감지하는 데 도움을 줍니다. | - |
| spring.ai.openai.chat.stream-usage | (스트리밍 전용) 전체 요청에 대한 토큰 사용량 통계가 포함된 추가 청크를 추가하도록 설정합니다. 이 청크의 `choices` 필드는 빈 배열이며, 다른 모든 청크에도 usage 필드가 포함되지만 null 값을 갖습니다. | false |
| spring.ai.openai.chat.tool-callbacks | ChatModel에 등록할 Tool Callback 목록입니다. | - |

::: tip
`spring.ai.openai.chat` 접두사가 붙은 모든 프로퍼티는 `Prompt` 호출 시 요청별 [런타임 옵션](#chat-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java)는 사용할 모델, temperature, frequency penalty 등과 같은 모델 구성을 제공합니다.

시작 시 기본 옵션은 `OpenAiChatModel(api, options)` 생성자 또는 `spring.ai.openai.chat.*` 프로퍼티를 통해 구성할 수 있습니다.

런타임에는 `Prompt` 호출에 요청별 새 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 모델과 temperature를 재정의하려면 다음과 같이 작성합니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("mixtral-8x7b-32768")
            .temperature(0.4)
        .build()
    ));
```

::: tip
모델별 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 외에도 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java)로 생성된 범용 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 인스턴스를 사용할 수도 있습니다.
:::

## 도구 호출(Tool Calling) {#_tool_calling}

Groq은 선택한 모델이 지원하는 경우 [도구 호출](https://console.groq.com/docs/tool-use)을 지원합니다. 도구 실행 루프는 Spring AI가 처리합니다.

::: tip
[지원되는 모델](https://console.groq.com/docs/tool-use)을 확인하세요.
:::

대부분의 애플리케이션에서는 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하는 것을 권장합니다([도구 호출](../tools.md) 참조). 루프를 직접 제어하는 저수준(low-level) 제어가 필요한 경우 [ChatModel 도구 호출](../tools/chatmodel-tool-calling.md)을 참조하세요.

## 멀티모달(Multimodal) {#_multimodal}

::: info
현재 Groq API는 미디어 콘텐츠를 지원하지 않습니다.
:::

## 샘플 컨트롤러 {#_sample_controller}

새 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom(또는 gradle) 의존성에 `spring-ai-starter-model-openai`를 추가합니다.

`src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가하여 OpenAI 채팅 모델을 활성화하고 구성합니다.

```application.properties
spring.ai.openai.api-key=<GROQ_API_KEY>
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.chat.model=llama3-70b-8192
spring.ai.openai.chat.temperature=0.7
```

::: tip
`api-key`를 본인의 OpenAI 자격 증명으로 교체하세요.
:::

이렇게 하면 클래스에 주입할 수 있는 `OpenAiChatModel` 구현체가 생성됩니다.
다음은 텍스트 생성을 위해 채팅 모델을 사용하는 간단한 `@Controller` 클래스의 예입니다.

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

## 수동 구성 {#_manual_configuration}

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java)은 `ChatModel` 및 `StreamingChatModel`을 구현하며 [low-level-api](#low-level-api)를 사용하여 OpenAI 서비스에 연결합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-openai` 의존성을 추가합니다.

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 `OpenAiChatModel`을 생성하여 텍스트 생성에 사용합니다.

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .baseUrl("https://api.groq.com/openai/v1")
        .apiKey(System.getenv("GROQ_API_KEY"))
        .model("llama3-70b-8192")
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 또는 스트리밍 응답 사용 시
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions`는 채팅 요청에 대한 구성 정보를 제공합니다.
`OpenAiChatOptions.Builder`는 fluent 옵션 빌더입니다.