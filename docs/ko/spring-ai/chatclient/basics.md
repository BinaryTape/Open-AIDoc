# ChatClient 생성 및 호출

## ChatClient 생성하기 {#_creating_a_chatclient}

`ChatClient`는 `ChatClient.Builder` 객체를 사용하여 생성됩니다.
[ChatModel](../models/chat.md) Spring Boot 자동 구성(autoconfiguration)을 통해 사전 구성된 `ChatClient.Builder` 인스턴스를 얻거나 프로그래밍 방식으로 직접 생성할 수 있습니다.

### 자동 구성된 ChatClient.Builder 사용하기 {#_using_an_autoconfigured_chatclient_builder}

가장 간단한 사용 사례의 경우, Spring AI는 사용자의 클래스에 주입할 수 있도록 프로토타입(prototype) `ChatClient.Builder` 빈을 생성해 주는 Spring Boot 자동 구성을 제공합니다.
다음은 단순한 사용자 요청에 대해 `String` 응답을 받아오는 간단한 예제입니다.

```java
@RestController
class MyController {

    private final ChatClient chatClient;

    public MyController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping("/ai")
    String generation(String userInput) {
        return this.chatClient.prompt()
            .user(userInput)
            .call()
            .content();
    }
}
```

이 간단한 예제에서 사용자 입력은 사용자 메시지의 내용으로 설정됩니다.
`call()` 메서드는 AI 모델로 요청을 전송하고, `content()` 메서드는 AI 모델의 응답을 `String`으로 반환합니다.

::: tip
자동 구성된 빌더는 하나의 `ChatModel` 빈에 바인딩됩니다.
여러 모델이나 여러 제공자(provider)를 사용하려면 [다중 챗 모델 작업하기(Working with Multiple Chat Models)](./multiple-models.md)를 참조하세요.
:::

## ChatClient Fluent API {#_chatclient_fluent_api}

`ChatClient` fluent API를 사용하면 오버로드된 `prompt` 메서드로 fluent API를 시작하여 세 가지 고유한 방식으로 프롬프트를 생성할 수 있습니다.

- `prompt()`: 인자가 없는 이 메서드는 fluent API 사용을 시작하여 프롬프트의 사용자(user), 시스템(system) 및 기타 부분을 빌드할 수 있도록 해줍니다.
- `prompt(Prompt prompt)`: 이 메서드는 `Prompt` 인자를 받으며, Prompt의 non-fluent API를 사용하여 생성한 `Prompt` 인스턴스를 전달할 수 있습니다.
- `prompt(String content)`: 이전 오버로드와 유사한 편의 메서드입니다.
  사용자의 텍스트 내용을 인자로 받습니다.

## 프롬프트 템플릿(Prompt Templates) {#_prompt_templates}

`ChatClient` fluent API를 사용하면 사용자 및 시스템 텍스트를 런타임에 대체되는 변수가 포함된 템플릿 형태로 제공할 수 있습니다.

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by {composer}")
            .param("composer", "John Williams"))
    .call()
    .content();
```

내부적으로 ChatClient는 `PromptTemplate` 클래스를 사용하여 사용자 및 시스템 텍스트를 처리하고, 지정된 `TemplateRenderer` 구현체에 의존하여 런타임에 변수를 제공된 값으로 대체합니다.
기본적으로 Spring AI는 Terence Parr가 개발한 오픈 소스 [StringTemplate](https://www.stringtemplate.org/) 엔진을 기반으로 하는 `StTemplateRenderer` 구현체를 사용합니다.

또한 Spring AI는 템플릿 처리를 원하지 않는 경우를 위해 `NoOpTemplateRenderer`도 제공합니다.

::: info
`ChatClient`에 직접 구성된 `TemplateRenderer`(`.templateRenderer()`를 통해 설정)는 `ChatClient` 빌더 체인에서 직접 정의된 프롬프트 내용(예: `.user()`, `.system()`)에만 적용됩니다.
자체적인 템플릿 커스터마이징 메커니즘을 가지고 있는 `QuestionAnswerAdvisor`와 같은 [Advisors](../rag/index.md#_questionansweradvisor)에서 내부적으로 사용되는 템플릿에는 영향을 주지 **않습니다**([커스텀 어드바이저 템플릿](../rag/index.md#_custom_template) 참조).
:::

다른 템플릿 엔진을 사용하고 싶다면 ChatClient에 `TemplateRenderer` 인터페이스의 커스텀 구현체를 직접 제공할 수 있습니다.
또는 기본 `StTemplateRenderer`를 유지하되 설정을 커스텀하여 사용할 수도 있습니다.

예를 들어, 기본적으로 템플릿 변수는 `{}` 구문으로 식별됩니다.
프롬프트에 JSON을 포함할 계획이라면 JSON 구문과의 충돌을 피하기 위해 다른 구문을 사용하고 싶을 수 있습니다.
이 경우 `<`와 `>`를 구분 기호(delimiter)로 사용할 수 있습니다.

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by <composer>")
            .param("composer", "John Williams"))
    .templateRenderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .call()
    .content();
```