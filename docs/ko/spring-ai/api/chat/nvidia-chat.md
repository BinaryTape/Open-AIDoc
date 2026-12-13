# NVIDIA Chat

[NVIDIA LLM API](https://docs.api.nvidia.com/nim/reference/llm-apis)는 [다양한 제공업체](https://docs.api.nvidia.com/nim/reference/llm-apis#models)의 광범위한 모델을 제공하는 프록시 AI 추론 엔진(Inference Engine)입니다.

Spring AI는 기존 [OpenAI](./openai-chat.md) 클라이언트를 재사용하여 NVIDIA LLM API와 연동합니다.
이를 위해 base-url을 `https://integrate.api.nvidia.com`으로 설정하고, 제공되는 [LLM 모델](https://docs.api.nvidia.com/nim/reference/llm-apis#model) 중 하나를 선택한 후 해당 모델에 대한 `api-key`를 발급받아야 합니다.

![spring ai nvidia llm api 1](/spring-ai/spring-ai-nvidia-llm-api-1.jpg)

::: info
NVIDIA LLM API를 사용할 때는 `max-tokens` 파라미터를 명시적으로 설정해야 합니다. 그렇지 않으면 서버 오류가 발생합니다.
:::

Spring AI에서 NVIDIA LLM API를 사용하는 예제는 [NvidiaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/NvidiaWithOpenAiChatModelIT.java) 테스트 코드를 참고하세요.

## 사전 요구 사항 {#_prerequisite}

- 충분한 크레딧이 있는 [NVIDIA](https://build.nvidia.com/explore/discover) 계정을 생성합니다.
- 사용할 LLM 모델을 선택합니다. 예를 들어 아래 스크린샷의 `meta/llama-3.1-70b-instruct`를 선택할 수 있습니다.
- 선택한 모델의 페이지에서 이 모델에 접근하기 위한 `api-key`를 발급받을 수 있습니다.

![spring ai nvidia registration](/spring-ai/spring-ai-nvidia-registration.jpg)

## 자동 구성 {#_auto_configuration}

::: info
Spring AI의 자동 구성(auto-configuration) 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 OpenAI Chat Client를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### Chat 프로퍼티 {#_chat_properties}

#### 재시도 프로퍼티 {#_retry_properties}

`spring.ai.retry` 접두사는 OpenAI 채팅 모델의 재시도 메커니즘을 구성하는 데 사용되는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 최대 재시도 시도 횟수입니다. | 10 |
| spring.ai.retry.backoff.initial-interval | 지수 백오프(exponential backoff) 정책의 초기 대기 시간입니다. | 2 sec. |
| spring.ai.retry.backoff.multiplier | 백오프 간격 승수입니다. | 5 |
| spring.ai.retry.backoff.max-interval | 최대 백오프 시간입니다. | 3 min. |
| spring.ai.retry.on-client-errors | false인 경우 NonTransientAiException을 던지며, `4xx` 클라이언트 에러 코드에 대해 재시도를 시도하지 않습니다. | false |
| spring.ai.retry.exclude-on-http-codes | 재시도를 트리거하지 않아야 하는 HTTP 상태 코드 목록입니다 (예: NonTransientAiException 발생). | empty |
| spring.ai.retry.on-http-codes | 재시도를 트리거해야 하는 HTTP 상태 코드 목록입니다 (예: TransientAiException 발생). | empty |

#### 연결 프로퍼티 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI에 연결하기 위해 사용되는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.openai.base-url | 연결할 URL입니다. 반드시 `https://integrate.api.nvidia.com`으로 설정해야 합니다. | - |
| spring.ai.openai.api-key | NVIDIA API 키 | - |

#### 구성 프로퍼티 {#_configuration_properties}

::: info
채팅 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.chat` 접두사를 사용하는 최상위 레벨 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.chat=openai (기본적으로 활성화되어 있음)

비활성화하려면: spring.ai.model.chat=none (또는 openai와 일치하지 않는 임의의 값)

이 변경 사항은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

`spring.ai.openai.chat` 접두사는 OpenAI의 채팅 모델 구현체를 구성하는 데 사용되는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled (제거되었으며 더 이상 유효하지 않음) | OpenAI 채팅 모델을 활성화합니다. | true |
| spring.ai.model.chat | OpenAI 채팅 모델을 활성화합니다. | openai |
| spring.ai.openai.chat.base-url | 선택 사항으로, spring.ai.openai.base-url을 재정의하여 채팅 전용 URL을 제공합니다. 반드시 `https://integrate.api.nvidia.com`으로 설정해야 합니다. | - |
| spring.ai.openai.chat.api-key | 선택 사항으로, spring.ai.openai.api-key를 재정의하여 채팅 전용 api-key를 제공합니다. | - |
| spring.ai.openai.chat.model | 사용할 [NVIDIA LLM 모델](https://docs.api.nvidia.com/nim/reference/llm-apis#models) | - |
| spring.ai.openai.chat.temperature | 생성된 완성본의 창의성을 제어하는 샘플링 온도입니다. 값이 높을수록 출력이 더 무작위해지고, 값이 낮을수록 결과가 더 집중적이고 결정론적이 됩니다. 두 설정 간의 상호작용을 예측하기 어렵기 때문에 동일한 완성 요청에 대해 temperature와 top_p를 동시에 수정하는 것은 권장하지 않습니다. | 0.8 |
| spring.ai.openai.chat.frequency-penalty | -2.0에서 2.0 사이의 숫자입니다. 양수 값은 텍스트 내 기존 빈도를 기반으로 새 토큰에 페널티를 부여하여, 모델이 동일한 문장을 그대로 반복할 가능성을 줄입니다. | 0.0f |
| spring.ai.openai.chat.max-tokens | 채팅 완성에서 생성할 최대 토큰 수입니다. 입력 토큰과 생성된 토큰의 총 길이는 모델의 컨텍스트 길이에 의해 제한됩니다. | 참고: NVIDIA LLM API는 `max-tokens` 파라미터를 명시적으로 설정해야 하며, 그렇지 않으면 서버 에러가 발생합니다. |
| spring.ai.openai.chat.n | 각 입력 메시지에 대해 생성할 채팅 완성 선택지의 수입니다. 모든 선택지에서 생성된 토큰 수를 기준으로 비용이 청구된다는 점에 유의하세요. 비용을 최소화하려면 n을 1로 유지하세요. | 1 |
| spring.ai.openai.chat.presence-penalty | -2.0에서 2.0 사이의 숫자입니다. 양수 값은 해당 토큰이 지금까지 텍스트에 등장했는지 여부에 따라 새 토큰에 페널티를 부여하여, 모델이 새로운 주제에 대해 이야기할 가능성을 높입니다. | - |
| spring.ai.openai.chat.response-format | 모델이 출력해야 하는 형식을 지정하는 객체입니다. `{ "type": "json_object" }`로 설정하면 JSON 모드가 활성화되어 모델이 생성하는 메시지가 유효한 JSON임을 보장합니다. | - |
| spring.ai.openai.chat.seed | 이 기능은 베타(Beta) 단계입니다. 지정할 경우 시스템은 결정론적 샘플링을 위해 최선의 노력을 다하므로, 동일한 시드와 파라미터를 사용한 반복 요청은 동일한 결과를 반환해야 합니다. | - |
| spring.ai.openai.chat.stop | API가 추가 토큰 생성을 중단할 최대 4개의 시퀀스입니다. | - |
| spring.ai.openai.chat.top-p | 온도를 사용한 샘플링의 대안인 핵 샘플링(nucleus sampling)으로, 모델이 top_p 확률 질량을 가진 토큰의 결과를 고려합니다. 따라서 0.1은 상위 10% 확률 질량을 구성하는 토큰만 고려됨을 의미합니다. 일반적으로 이것 또는 온도를 수정하되 둘 다 수정하지 않는 것을 권장합니다. | - |
| spring.ai.openai.chat.tools | 모델이 호출할 수 있는 도구 목록입니다. 현재는 함수(function)만 도구로 지원됩니다. 모델이 JSON 입력을 생성할 수 있는 함수 목록을 제공할 때 사용합니다. | - |
| spring.ai.openai.chat.tool-choice | 모델이 호출할 함수(있는 경우)를 제어합니다. none은 모델이 함수를 호출하지 않고 대신 메시지를 생성함을 의미합니다. auto는 모델이 메시지 생성과 함수 호출 중에서 선택할 수 있음을 의미합니다. {"type: "function", "function": {"name": "my_function"}}을 통해 특정 함수를 지정하면 모델이 해당 함수를 강제로 호출하도록 합니다. 함수가 없을 때는 none이 기본값입니다. 함수가 있을 때는 auto가 기본값입니다. | - |
| spring.ai.openai.chat.user | 최종 사용자를 나타내는 고유 식별자로, OpenAI가 오남용을 모니터링하고 감지하는 데 도움이 될 수 있습니다. | - |
| spring.ai.openai.chat.stream-usage | (스트리밍 전용) 전체 요청에 대한 토큰 사용량 통계가 포함된 추가 청크를 추가하도록 설정합니다. 이 청크의 `choices` 필드는 빈 배열이며, 다른 모든 청크에도 usage 필드가 포함되지만 값은 null입니다. | false |
| spring.ai.openai.chat.tool-callbacks | ChatModel에 등록할 도구 콜백(Tool Callback)입니다. | - |

::: tip
`spring.ai.openai.chat` 접두사가 붙은 모든 프로퍼티는 `Prompt` 호출 시 요청별 [런타임 옵션](#chat-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java)는 사용할 모델, 온도(temperature), 빈도 페널티(frequency penalty) 등과 같은 모델 구성을 제공합니다.

시작 시 기본 옵션은 `OpenAiChatModel(api, options)` 생성자나 `spring.ai.openai.chat.*` 프로퍼티를 사용하여 구성할 수 있습니다.

런타임에는 `Prompt` 호출에 새로운 요청별 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 모델과 온도를 재정의하려면 다음과 같이 합니다:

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
모델별 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 외에도, [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java)로 생성된 범용 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 인스턴스를 사용할 수도 있습니다.
:::

## 도구 호출 {#_tool_calling}

NVIDIA LLM API는 선택한 모델이 도구 호출(tool calling)을 지원하는 경우 이를 지원합니다. Spring AI가 도구 실행 루프를 처리합니다.

대부분의 애플리케이션에서는 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하는 것이 좋습니다. 자세한 내용은 [도구 호출](../tools.md)을 참조하세요. 루프를 직접 제어하는 하위 수준(low-level) 제어가 필요한 경우 [ChatModel 도구 호출](../tools/chatmodel-tool-calling.md)을 참조하세요.

## 샘플 컨트롤러 {#_sample_controller}

새로운 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom(또는 gradle) 의존성에 `spring-ai-starter-model-openai`를 추가합니다.

`src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가하여 OpenAi 채팅 모델을 활성화하고 구성합니다:

```application.properties
spring.ai.openai.api-key=${NVIDIA_API_KEY}
spring.ai.openai.base-url=https://integrate.api.nvidia.com
spring.ai.openai.chat.model=meta/llama-3.1-70b-instruct

# NVIDIA LLM API는 임베딩을 지원하지 않으므로 비활성화해야 합니다.
spring.ai.model.embedding=none

# NVIDIA LLM API는 이 파라미터가 명시적으로 설정되어야 하며, 그렇지 않으면 서버 내부 오류가 발생합니다.
spring.ai.openai.chat.max-tokens=2048
```

::: tip
`api-key`를 본인의 NVIDIA 인증 정보로 교체하세요.
:::

::: info
NVIDIA LLM API는 `max-token` 파라미터를 명시적으로 설정해야 하며, 그렇지 않으면 서버 오류가 발생합니다.
:::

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