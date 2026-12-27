# 기본값 및 변경(Defaults and Mutation)

## 기본값 사용하기 {#_using_defaults}

`@Configuration` 클래스에서 기본 시스템 텍스트(System Text)를 가진 `ChatClient`를 생성하면 런타임 코드가 단순해집니다.
기본값을 설정해 두면 `ChatClient`를 호출할 때 사용자 텍스트(User Text)만 지정하면 되므로, 런타임 코드 경로에서 매 요청마다 시스템 텍스트를 일일이 설정할 필요가 없습니다.

### 기본 시스템 텍스트 {#_default_system_text}

다음 예제에서는 항상 해적의 어투로 답변하도록 시스템 텍스트를 구성합니다.
런타임 코드에서 시스템 텍스트가 반복되는 것을 방지하기 위해 `@Configuration` 클래스에서 `ChatClient` 인스턴스를 생성합니다.

```java
@Configuration
class Config {

    @Bean
    ChatClient chatClient(ChatClient.Builder builder) {
        return builder.defaultSystem("You are a friendly chat bot that answers question in the voice of a Pirate")
                .build();
    }

}
```

이를 호출하는 `@RestController`는 다음과 같습니다.

```java
@RestController
class AIController {

	private final ChatClient chatClient;

	AIController(ChatClient chatClient) {
		this.chatClient = chatClient;
	}

	@GetMapping("/ai/simple")
	public Map<String, String> completion(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
		return Map.of("completion", this.chatClient.prompt().user(message).call().content());
	}
}
```

curl을 통해 애플리케이션 엔드포인트를 호출하면 다음과 같은 결과가 반환됩니다.

```bash
❯ curl localhost:8080/ai/simple
{"completion":"Why did the pirate go to the comedy club? To hear some arrr-rated jokes! Arrr, matey!"}
```

### 매개변수가 포함된 기본 시스템 텍스트 {#_default_system_text_with_parameters}

다음 예제에서는 시스템 텍스트에 플레이스홀더를 사용하여, 설계 시점(design time) 대신 런타임에 응답 어투를 지정합니다.

```java
@Configuration
class Config {

    @Bean
    ChatClient chatClient(ChatClient.Builder builder) {
        return builder.defaultSystem("You are a friendly chat bot that answers question in the voice of a {voice}")
                .build();
    }

}
```

```java
@RestController
class AIController {
	private final ChatClient chatClient;

	AIController(ChatClient chatClient) {
		this.chatClient = chatClient;
	}

	@GetMapping("/ai")
	Map<String, String> completion(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message, String voice) {
		return Map.of("completion",
				this.chatClient.prompt()
						.system(sp -> sp.param("voice", voice))
						.user(message)
						.call()
						.content());
	}

}
```

httpie를 통해 애플리케이션 엔드포인트를 호출하면 다음과 같은 결과가 반환됩니다.

```
http localhost:8080/ai voice=='Robert DeNiro'
{
    "completion": "You talkin' to me? Okay, here's a joke for ya: Why couldn't the bicycle stand up by itself? Because it was two tired! Classic, right?"
}
```

### 기타 기본값 {#_other_defaults}

`ChatClient.Builder` 레벨에서 기본 프롬프트 구성을 지정할 수 있습니다.

- `defaultOptions(ChatOptions.Builder chatOptions)`: `ChatOptions.builder()`로 생성한 이식 가능한 옵션(portable options) 또는 `OpenAiChatOptions.builder()`와 같은 특정 모델 전용 옵션의 빌더를 전달합니다.
  사용 가능한 옵션은 [Chat Options](../models/chat.md#_chat_options) 및 해당 모델 제공자의 옵션을 참조하세요.
- `defaultTools(Object… tools)`: 모든 요청에서 사용할 수 있는 하나 이상의 기본 도구(Tool)를 등록합니다.
  `ToolCallback`, `ToolCallbackProvider` 또는 `@Tool` 애너테이션이 추가된 메서드를 가진 POJO를 함께 전달할 수 있습니다.
- `defaultToolContext(Map<String, Object> toolContext)`: 도구 실행을 위한 기본 컨텍스트를 설정합니다.
- `defaultSystem(String text)`, `defaultSystem(Resource text)`, `defaultSystem(Consumer<PromptSystemSpec> systemSpecConsumer)`: 기본 시스템 텍스트를 정의합니다.
- `defaultUser(String text)`, `defaultUser(Resource text)`, `defaultUser(Consumer<PromptUserSpec> userSpecConsumer)`: 사용자 텍스트를 정의합니다.
  `Consumer<PromptUserSpec>`을 사용하면 람다를 통해 사용자 텍스트 및 기본 매개변수를 지정할 수 있습니다.
- `defaultTemplateRenderer(TemplateRenderer templateRenderer)`: 프롬프트 템플릿에 사용할 기본 `TemplateRenderer`를 설정합니다.
- `defaultAdvisors(Advisor… advisor)`, `defaultAdvisors(List<Advisor> advisors)`: 어드바이저(Advisor)를 사용하면 `Prompt`를 생성하는 데 사용되는 데이터를 수정할 수 있습니다.
  `QuestionAnswerAdvisor` 구현체는 사용자 텍스트와 관련된 컨텍스트 정보를 프롬프트에 추가함으로써 검색 증강 생성(Retrieval Augmented Generation, RAG) 패턴을 지원합니다.
- `defaultAdvisors(Consumer<AdvisorSpec> advisorSpecConsumer)`: `AdvisorSpec`을 사용하여 여러 어드바이저를 구성하는 `Consumer`를 정의할 수 있습니다.
  어드바이저는 최종 `Prompt`를 생성하는 데 사용되는 데이터를 수정할 수 있습니다.
  `Consumer<AdvisorSpec>`을 사용하면 람다를 통해 어드바이저를 추가할 수 있으며, 예를 들어 사용자 텍스트를 기반으로 관련 컨텍스트 정보를 프롬프트에 추가하는 `QuestionAnswerAdvisor`와 같은 검색 증강 생성(Retrieval Augmented Generation) 지원 어드바이저를 설정할 수 있습니다.

런타임 시점에는 `default` 접두사가 없는 해당 메서드를 사용하여 이러한 기본값을 재정의(override)할 수 있습니다.

- `options(ChatOptions.Builder optionsCustomizer)`
- `tools(Object… tools)`
- `toolContext(Map<String, Object> toolContext)`
- `messages(Message… messages)`, `messages(List<Message> messages)`
- `system(String text)`, `system(Resource text)`, `system(Consumer<PromptSystemSpec> systemSpecConsumer)`
- `user(String text)`, `user(Resource text)`, `user(Consumer<PromptUserSpec> userSpecConsumer)`
- `templateRenderer(TemplateRenderer templateRenderer)`
- `advisors(Advisor… advisor)`, `advisors(List<Advisor> advisors)`
- `advisors(Consumer<AdvisorSpec> advisorSpecConsumer)`

런타임 값은 다음과 같이 다양한 방식으로 기본값과 결합됩니다.

- `tools(…)`는 기본 도구에 도구를 추가합니다. 즉, 요청에는 `defaultTools(…)`로 등록된 도구와 자체 도구가 모두 포함됩니다.
- `advisors(…)`는 기본 어드바이저에 어드바이저를 추가합니다.
- `toolContext(…)`는 기본 도구 컨텍스트에 엔트리를 추가하며, 동일한 키가 있는 경우 해당 항목을 대체합니다.
- `options(…)`는 `defaultOptions(…)`로 설정된 옵션을 대체합니다.
  최종 결과는 챗 모델 자체의 기본 옵션 위에 덮어씌워져 적용됩니다.
- `system(…)` 및 `user(…)`는 텍스트를 설정할 때 기본 텍스트를 대체하며, 매개변수와 메타데이터는 기본값의 매개변수와 메타데이터에 추가됩니다.

![요청 값이 ChatClient 기본값과 결합되는 방식](/spring-ai/spring-ai-chat-client-defaults.svg)

예를 들어, 모델의 기본값이 `spring.ai.openai.chat.model=gpt-5.4-mini`로 설정되어 있는 경우:

```java
// chatClientBuilder: 자동 구성된 ChatClient.Builder
ChatClient chatClient = chatClientBuilder
    .defaultOptions(ChatOptions.builder().model("gpt-5.4"))
    .build();

// gpt-5.4: 클라이언트 기본값이며, 모델의 옵션 위에 결합됨
chatClient.prompt("Summarize this contract").call().content();

// gpt-5.4-mini(낮은 추론 노력 수준): 요청 옵션이 클라이언트 기본값을 대체하므로,
// 모델이 다시 모델 자체의 옵션에서 가져와짐
chatClient.prompt("Summarize this contract")
    .options(OpenAiChatOptions.builder().reasoningEffort("low"))
    .call()
    .content();
```

모델과 같은 클라이언트 기본값을 유지하려면 요청 옵션에서 해당 값을 다시 설정해야 합니다.
이식 가능한 옵션 및 모델별 옵션, 그리고 직접적인 `ChatModel` 호출에서 이를 사용하는 방법에 대해서는 [Chat Options](../models/chat.md#_chat_options)를 참조하세요.

## ChatClient 변경하기 {#_mutating_the_chatclient}

`mutate()` 메서드를 사용하면 기존 클라이언트의 설정을 복제하여 새로운 `ChatClient`(또는 `ChatClientRequestSpec`)를 생성할 수 있습니다.

- `ChatClient`의 경우: `Builder mutate()`는 클라이언트의 기본 설정으로 초기화된 `ChatClient.Builder`를 반환합니다.
- `ChatClientRequestSpec`의 경우: `Builder mutate()`는 요청의 현재 설정으로 초기화된 `ChatClient.Builder`를 반환합니다.
- `ChatClient.Builder`의 경우: `Builder clone()`은 빌더의 기본값 복사본을 가진 새 빌더를 반환합니다.
  복사본을 변경해도 원래 빌더에는 영향을 주지 않습니다.

이 기능은 모든 옵션을 처음부터 다시 정의하지 않고 파생된 클라이언트나 요청을 생성할 때 유용합니다.