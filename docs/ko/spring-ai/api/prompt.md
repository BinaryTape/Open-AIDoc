---
title: "프롬프트(Prompts)"
---

# 프롬프트(Prompts) {#_title}

프롬프트(Prompt)는 AI 모델이 특정한 출력을 생성하도록 유도하는 입력값입니다.
이러한 프롬프트의 설계와 문구 구성은 모델의 응답에 큰 영향을 미칩니다.

Spring AI에서 AI 모델과 상호작용하는 가장 낮은 수준에서 프롬프트를 다루는 방식은 Spring MVC에서 "뷰(View)"를 관리하는 방식과 다소 유사합니다.
여기에는 동적 콘텐츠를 위한 플레이스홀더(자리표시자)가 포함된 방대한 텍스트 생성이 포함됩니다.
이 플레이스홀더는 사용자 요청이나 애플리케이션의 다른 코드에 따라 대체됩니다.
또 다른 비유로는 특정 표현식을 위한 플레이스홀더가 포함된 SQL 문을 들 수 있습니다.

Spring AI가 발전함에 따라 AI 모델과의 상호작용을 위한 더 높은 수준의 추상화가 도입될 것입니다.
이 섹션에서 설명하는 기반 클래스들은 그 역할과 기능 면에서 JDBC에 비유할 수 있습니다.
예를 들어 `ChatModel` 클래스는 JDK의 핵심 JDBC 라이브러리와 유사합니다.
`ChatClient` 클래스는 `ChatModel` 위에 구축된 `JdbcClient`에 비유할 수 있으며, `Advisor`를 통해 모델과의 과거 상호작용을 고려하고, 추가 컨텍스트 문서를 통해 프롬프트를 보강하며, 에이전트적 동작(agentic behavior)을 도입하는 등 더 발전된 구조를 제공합니다.

AI 분야에서 프롬프트의 구조는 시간이 지남에 따라 진화해 왔습니다.
초기 프롬프트는 단순한 문자열이었습니다.
시간이 지나면서 AI 모델이 인식할 수 있는 "USER:"와 같은 특정 입력용 플레이스홀더를 포함하도록 발전했습니다.
OpenAI는 여러 메시지 문자열을 AI 모델이 처리하기 전에 고유한 역할(role)로 분류함으로써 프롬프트에 훨씬 더 많은 구조적 형태를 도입했습니다.

## API 개요 {#_api_overview}

### Prompt {#_prompt}

`Prompt` 인스턴스를 받아 `ChatResponse`를 반환하는 `ChatModel`의 `call()` 메서드를 사용하는 것이 일반적입니다.

`Prompt` 클래스는 체계화된 일련의 `Message` 객체들과 요청 `ChatOptions`를 담는 컨테이너 역할을 합니다.
모든 `Message`는 내용과 의도에 따라 프롬프트 내에서 고유한 역할을 나타냅니다.
이러한 역할은 사용자 질문부터 AI가 생성한 응답, 관련 배경 정보에 이르기까지 다양한 요소를 포괄할 수 있습니다.
이러한 구조를 통해 대화에서 특정 역할을 부여받은 여러 메시지로 프롬프트가 구성되므로, AI 모델과 복잡하고 정교한 상호작용을 수행할 수 있습니다.

다음은 간결성을 위해 생성자와 유틸리티 메서드를 생략한 `Prompt` 클래스의 요약 버전입니다.

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions chatOptions;
}
```

#### 편의 메서드(Convenience Methods) {#_convenience_methods}

`Prompt` 클래스는 역할별로 메시지에 접근할 수 있는 여러 편의 메서드를 제공합니다.

***단일 메시지 접근:***

- `getUserMessage()`: 프롬프트의 마지막 사용자 메시지를 반환하거나, 존재하지 않는 경우 빈 `UserMessage`를 반환합니다.
- `getSystemMessage()`: 프롬프트의 첫 번째 시스템 메시지를 반환하거나, 존재하지 않는 경우 빈 `SystemMessage`를 반환합니다.
- `getLastUserOrToolResponseMessage()`: 대화의 연속성에 유용한 마지막 사용자 또는 툴 응답 메시지를 반환합니다.

***다중 메시지 접근:***

- `getUserMessages()`: 프롬프트 내의 모든 사용자 메시지 목록을 순서를 유지하여 반환합니다.
- `getSystemMessages()`: 프롬프트 내의 모든 시스템 메시지 목록을 순서를 유지하여 반환합니다.

이러한 메서드는 멀티턴 대화(multi-turn conversations)를 처리하거나 역할별로 메시지를 처리해야 할 때 특히 유용합니다.

### Message {#_message}

`Message` 인터페이스는 `Prompt`의 텍스트 콘텐츠, 메타데이터 속성 모음, 그리고 `MessageType`으로 알려진 분류를 캡슐화합니다.

이 인터페이스는 다음과 같이 정의됩니다.

```java
public interface Content {

	String getContent();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

멀티모달(multimodal) 메시지 유형은 `Media` 콘텐츠 객체 목록을 제공하는 `MediaContent` 인터페이스도 구현합니다.

```java
public interface MediaContent extends Content {

	Collection<Media> getMedia();

}
```

`AbstractMessage`의 모든 하위 클래스는 콘텐츠를 `MessagePart` 항목의 정렬된 목록으로 보관하며, 이는 `getParts()`를 통해 접근할 수 있습니다.
`getText()`는 `TextPart` 항목들을 결합하고, (`UserMessage`의) `getMedia()`는 파트 순서대로 `MediaPart` 항목들을 선택하므로 두 접근자(accessor)는 파트에 대한 유효한 뷰(view)로 유지됩니다.
따라서 사용자 메시지 내에서 텍스트와 미디어를 교차 배치할 수 있습니다. 모델에 도달해야 하는 순서대로 파트를 추가하면 됩니다.

```java
UserMessage message = UserMessage.builder()
    .part(TextPart.of("What is in this picture?"))
    .part(MediaPart.of(image))
    .part(TextPart.of("Answer in one sentence."))
    .build();
```

`text(…)` 및 `media(…)` 빌더 메서드는 계속 동작하며 해당 파트를 교체하므로, `mutate().text(…)`를 통해 질문을 다시 작성하는 어드바이저(advisor)는 미디어를 그대로 유지합니다.
명시적인 파트가 없는 빌더는 기존 방식의 순서인 텍스트 다음 미디어 순으로 생성합니다.
`AssistantMessage` 빌더도 동일한 규칙을 따릅니다. `content(…)`, `toolCalls(…)`, `media(…)`는 텍스트, 툴 호출, 미디어 파트를 제자리에서 교체하므로, `mutate().content(…)`는 추론이나 툴 호출의 위치를 바꾸지 않고 텍스트를 재작성하며, `mutate().toolCalls(List.of())`는 툴 호출을 제거합니다.
마찬가지로 `ToolResponseMessage` 빌더의 `responses(…)`는 해당 툴 결과 파트를 교체합니다.
이러한 세터(setter)는 메시지가 빌드될 때 적용되므로, 세터가 호출된 후 빌더에 추가된 해당 유형의 파트도 교체합니다.
빌더에 세터 유형의 파트가 없는 경우 새 파트는 기존 순서대로 배치됩니다. 즉, 텍스트가 툴 호출 및 미디어 파트 앞에, 툴 호출이 미디어 파트 앞에, 미디어가 마지막에 배치됩니다.
`getMedia()` 목록은 수정할 수 없는 뷰(unmodifiable view)이므로, 미디어 추가는 빌더를 통해 수행해야 합니다.

`Message` 인터페이스의 다양한 구현체는 AI 모델이 처리할 수 있는 다양한 메시지 범주에 해당합니다.
모델은 대화 역할을 기반으로 메시지 범주를 구분합니다.

![Spring AI Message API](/spring-ai/spring-ai-message-api.jpg)

이러한 역할들은 아래에서 설명하는 바와 같이 `MessageType`에 의해 효과적으로 매핑됩니다.

#### 역할(Roles) {#_roles}

각 메시지에는 특정 역할이 할당됩니다.
이러한 역할은 메시지를 분류하여 AI 모델에 프롬프트 각 부분의 컨텍스트와 목적을 명확히 전달합니다.
프롬프트의 각 부분이 상호작용에서 뚜렷하고 정의된 역할을 수행하므로, 이러한 구조화된 접근 방식은 AI와의 커뮤니케이션에 있어 뉘앙스와 효율성을 향상시킵니다.

주요 역할은 다음과 같습니다.

- 시스템 역할(System Role): AI의 동작과 응답 스타일을 안내하며, AI가 입력을 해석하고 답변하는 방식에 대한 매개변수나 규칙을 설정합니다. 대화를 시작하기 전에 AI에게 지침을 제공하는 것과 유사합니다.
- 사용자 역할(User Role): 사용자의 입력(AI에 대한 질문, 명령 또는 진술)을 나타냅니다. 이 역할은 AI 응답의 기반을 형성하므로 매우 중요합니다.
- 어시스턴트 역할(Assistant Role): 사용자의 입력에 대한 AI의 응답입니다.
  단순한 답변이나 반응을 넘어 대화의 흐름을 유지하는 데 매우 중요합니다.
  AI의 이전 응답('Assistant Role' 메시지)을 추적함으로써 시스템은 일관되고 문맥에 맞는 상호작용을 보장합니다.
  어시스턴트 메시지에는 함수 툴 호출(Function Tool Call) 요청 정보가 포함될 수도 있습니다.
  이는 단순한 대화를 넘어 계산, 데이터 조회 또는 기타 작업과 같은 특정 기능을 수행해야 할 때 사용되는 AI의 특수 기능과 같습니다.
- 툴/함수 역할(Tool/Function Role): 툴/함수 역할은 툴 호출 어시스턴트 메시지(Tool Call Assistant Messages)에 응답하여 추가 정보를 반환하는 데 중점을 둡니다.

역할은 아래와 같이 Spring AI에서 열거형(enum)으로 표현됩니다.

```java
public enum MessageType {

	USER("user"),

	ASSISTANT("assistant"),

	SYSTEM("system"),

	TOOL("tool");

    ...
}
```

### PromptTemplate {#_prompttemplate}

Spring AI에서 프롬프트 템플릿 생성을 위한 핵심 컴포넌트는 `PromptTemplate` 클래스로, 처리를 위해 AI 모델로 전송되는 구조화된 프롬프트 생성을 용이하게 하도록 설계되었습니다.

```java
public class PromptTemplate implements PromptTemplateActions, PromptTemplateMessageActions {

    // 추후 다룰 다른 메서드들
}
```

이 클래스는 템플릿을 렌더링하기 위해 `TemplateRenderer` API를 사용합니다. 기본적으로 Spring AI는 Terence Parr가 개발한 오픈 소스 [StringTemplate](https://www.stringtemplate.org/) 엔진을 기반으로 하는 `StTemplateRenderer` 구현체를 사용합니다. 템플릿 변수는 `{}` 구문으로 식별되지만, 다른 구문을 사용하도록 구분자(delimiters)를 구성할 수도 있습니다.

```java
public interface TemplateRenderer extends BiFunction<String, Map<String, Object>, String> {

	@Override
	String apply(String template, Map<String, Object> variables);

}
```

Spring AI는 `TemplateRenderer` 인터페이스를 사용하여 템플릿 문자열에 변수를 실제로 치환하는 작업을 처리합니다.
기본 구현체는 [StringTemplate](#StringTemplate)을 사용합니다.
커스텀 로직이 필요한 경우 `TemplateRenderer`의 자체 구현체를 제공할 수 있습니다.
템플릿 렌더링이 필요하지 않은 시나리오(예: 템플릿 문자열이 이미 완성된 경우)에는 제공되는 `NoOpTemplateRenderer`를 사용할 수 있습니다.

**'&lt;' 및 '&gt;' 구분자를 사용하는 커스텀 StringTemplate 렌더러 예제**

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

이 클래스가 구현하는 인터페이스들은 프롬프트 생성의 다양한 측면을 지원합니다.

`PromptTemplateStringActions`는 가장 기본적인 형태의 프롬프트 생성인 프롬프트 문자열 생성 및 렌더링에 중점을 둡니다.

`PromptTemplateMessageActions`는 `Message` 객체의 생성 및 조작을 통한 프롬프트 생성에 맞춰져 있습니다.

`PromptTemplateActions`는 응답 생성을 위해 `ChatModel`에 전달할 수 있는 `Prompt` 객체를 반환하도록 설계되었습니다.

이러한 인터페이스들은 많은 프로젝트에서 광범위하게 사용되지는 않을 수 있지만, 프롬프트 생성에 대한 다양한 접근 방식을 보여줍니다.

구현된 인터페이스는 다음과 같습니다.

```java
public interface PromptTemplateStringActions {

	String render();

	String render(Map<String, Object> model);

}
```

`String render()` 메서드: 외부 입력 없이 프롬프트 템플릿을 최종 문자열 형식으로 렌더링하며, 플레이스홀더나 동적 콘텐츠가 없는 템플릿에 적합합니다.

`String render(Map<String, Object> model)` 메서드: 동적 콘텐츠를 포함하도록 렌더링 기능을 확장합니다. 맵의 키가 프롬프트 템플릿의 플레이스홀더 이름이고 값이 삽입될 동적 콘텐츠인 `Map<String, Object>`를 사용합니다.

```java
public interface PromptTemplateMessageActions {

	Message createMessage();

    Message createMessage(List<Media> mediaList);

	Message createMessage(Map<String, Object> model);

}
```

`Message createMessage()` 메서드: 추가 데이터 없이 정적 또는 사전 정의된 메시지 콘텐츠에 사용되는 `Message` 객체를 생성합니다.

`Message createMessage(List<Media> mediaList)` 메서드: 정적 텍스트 및 미디어 콘텐츠가 포함된 `Message` 객체를 생성합니다.

`Message createMessage(Map<String, Object> model)` 메서드: 동적 콘텐츠를 통합하도록 메시지 생성을 확장하며, 각 엔트리가 메시지 템플릿의 플레이스홀더와 해당 동적 값을 나타내는 `Map<String, Object>`를 전달받습니다.

```java
public interface PromptTemplateActions extends PromptTemplateStringActions {

	Prompt create();

	Prompt create(ChatOptions modelOptions);

	Prompt create(Map<String, Object> model);

	Prompt create(Map<String, Object> model, ChatOptions modelOptions);

}
```

`Prompt create()` 메서드: 외부 데이터 입력 없이 정적 또는 사전 정의된 프롬프트에 적합한 `Prompt` 객체를 생성합니다.

`Prompt create(ChatOptions modelOptions)` 메서드: 외부 데이터 입력 없이 채팅 요청에 대한 특정 옵션이 지정된 `Prompt` 객체를 생성합니다.

`Prompt create(Map<String, Object> model)` 메서드: 동적 콘텐츠를 포함하도록 프롬프트 생성 기능을 확장하며, 각 맵 엔트리가 프롬프트 템플릿의 플레이스홀더와 연결된 동적 값인 `Map<String, Object>`를 전달받습니다.

`Prompt create(Map<String, Object> model, ChatOptions modelOptions)` 메서드: 동적 콘텐츠를 포함하도록 프롬프트 생성 기능을 확장하며, 각 맵 엔트리가 프롬프트 템플릿의 플레이스홀더와 연결된 동적 값인 `Map<String, Object>` 및 채팅 요청에 대한 특정 옵션을 전달받습니다.

## 사용 예제 {#_example_usage}

[AI Workshop on PromptTemplates](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/2-README-prompt-templating.md)에서 발췌한 간단한 예제는 다음과 같습니다.

```java
PromptTemplate promptTemplate = new PromptTemplate("Tell me a {adjective} joke about {topic}");

Prompt prompt = promptTemplate.create(Map.of("adjective", adjective, "topic", topic));

return chatModel.call(prompt).getResult();
```

[AI Workshop on Roles](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/3-README-prompt-roles.md)에서 발췌한 또 다른 예제는 다음과 같습니다.

```java
String userText = """
    Tell me about three famous pirates from the Golden Age of Piracy and why they did.
    Write at least a sentence for each pirate.
    """;

Message userMessage = new UserMessage(userText);

String systemText = """
  You are a helpful AI assistant that helps people find information.
  Your name is {name}
  You should reply to the user's request with your name and also in the style of a {voice}.
  """;

SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemText);
Message systemMessage = systemPromptTemplate.createMessage(Map.of("name", name, "voice", voice));

Prompt prompt = new Prompt(List.of(userMessage, systemMessage));

List<Generation> response = chatModel.call(prompt).getResults();
```

이 예제는 `SystemPromptTemplate`을 사용하여 플레이스홀더 값을 전달함으로써 시스템 역할을 가진 `Message`를 생성하여 `Prompt` 인스턴스를 구축하는 방법을 보여줍니다.
그런 다음 `user` 역할의 메시지와 `system` 역할의 메시지를 결합하여 프롬프트를 형성합니다.
이후 생성형 응답을 얻기 위해 프롬프트가 `ChatModel`로 전달됩니다.

### 커스텀 템플릿 렌더러 사용 {#_using_a_custom_template_renderer}

`TemplateRenderer` 인터페이스를 구현하고 이를 `PromptTemplate` 생성자에 전달하여 커스텀 템플릿 렌더러를 사용할 수 있습니다. 기본 `StTemplateRenderer`를 커스텀 설정과 함께 계속 사용할 수도 있습니다.

기본적으로 템플릿 변수는 `{}` 구문으로 식별됩니다. 프롬프트에 JSON을 포함할 계획이라면 JSON 구문과의 충돌을 피하기 위해 다른 구문을 사용하는 것이 좋습니다. 예를 들어 `<` 및 `>` 구분자를 사용할 수 있습니다.

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

### 원시 문자열 대신 리소스 사용 {#_using_resources_instead_of_raw_strings}

Spring AI는 `org.springframework.core.io.Resource` 추상화를 지원하므로, 프롬프트 데이터를 파일에 저장하여 `PromptTemplate`에서 직접 사용할 수 있습니다.
예를 들어 Spring 관리 컴포넌트에 `Resource`를 가져오기 위한 필드를 정의할 수 있습니다.

```java
@Value("classpath:/prompts/system-message.st")
private Resource systemResource;
```

그런 다음 해당 리소스를 `SystemPromptTemplate`에 직접 전달합니다.

```java
SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemResource);
```

## 프롬프트 엔지니어링 {#_prompt_engineering}

생성형 AI에서 프롬프트 생성은 개발자에게 매우 중요한 작업입니다.
이러한 프롬프트의 품질과 구조는 AI 출력의 효과성에 큰 영향을 미칩니다.
사려 깊은 프롬프트를 설계하는 데 시간과 노력을 투자하면 AI로부터 얻는 결과를 대폭 개선할 수 있습니다.

프롬프트를 공유하고 논의하는 것은 AI 커뮤니티에서 흔히 볼 수 있는 관행입니다.
이러한 협력적 접근 방식은 공동 학습 환경을 조성할 뿐만 아니라 매우 효과적인 프롬프트를 발견하고 사용하는 계기가 됩니다.

이 분야의 연구에는 다양한 상황에서의 효과성을 평가하기 위해 서로 다른 프롬프트를 분석하고 비교하는 작업이 자주 포함됩니다.
예를 들어, 프롬프트를 "심호흡을 하고 이 문제를 단계별로 해결해 보세요(Take a deep breath and work on this problem step by step)"로 시작하면 문제 해결 효율성이 크게 향상된다는 유의미한 연구 결과가 있습니다.
이는 적절하게 선택된 언어가 생성형 AI 시스템의 성능에 미칠 수 있는 영향을 잘 보여줍니다.

특히 AI 기술이 급격히 발전함에 따라 프롬프트의 가장 효과적인 활용법을 파악하는 것은 지속적인 과제입니다.
개발자는 프롬프트 엔지니어링의 중요성을 인식하고, 프롬프트 생성 전략을 개선하기 위해 커뮤니티와 연구를 통해 얻은 인사이트를 활용하는 것을 고려해야 합니다.

### 효과적인 프롬프트 작성하기 {#_creating_effective_prompts}

프롬프트를 개발할 때는 명확성과 효과성을 보장하기 위해 다음과 같은 몇 가지 핵심 구성 요소를 통합하는 것이 중요합니다.

- **지침(Instructions)**: 사람과 대화하듯이 AI에게 명확하고 직접적인 지침을 제공합니다. 이러한 명확성은 AI가 무엇이 요구되는지 "이해"하도록 돕는 데 필수적입니다.
- **외부 컨텍스트(External Context)**: 필요한 경우 AI의 응답을 위한 관련 배경 정보나 구체적인 가이드를 포함합니다. 이 "외부 컨텍스트"는 프롬프트의 틀을 형성하고 AI가 전반적인 시나리오를 파악하는 데 도움을 줍니다.
- **사용자 입력(User Input)**: 프롬프트의 핵심을 이루는 사용자의 직접적인 요청이나 질문에 해당하는 가장 직관적인 부분입니다.
- **출력 표시자(Output Indicator)**: 이 부분은 까다로울 수 있습니다. JSON과 같이 AI 응답에 대해 원하는 형식을 지정하는 것을 포함합니다. 하지만 AI가 항상 이 형식을 엄격하게 따르지는 않을 수 있음을 유의해야 합니다. 예를 들어 실제 JSON 데이터 앞에 "here is your JSON"과 같은 문구를 덧붙이거나, 때로는 정확하지 않은 JSON 유사 구조를 생성할 수도 있습니다.

프롬프트를 작성할 때 예상되는 질문과 답변 형식의 예시를 AI에 제공하는 것은 매우 유익할 수 있습니다.
이러한 방식은 AI가 쿼리의 구조와 의도를 "이해"하는 데 도움을 주어 더욱 정확하고 관련성 높은 응답을 이끌어냅니다.
이 문서에서는 이러한 기법을 깊이 있게 다루지는 않지만, AI 프롬프트 엔지니어링을 심층 탐구하기 위한 출발점을 제공합니다.

추가적인 연구를 위한 리소스 목록은 다음과 같습니다.

#### 기본 기법(Simple Techniques) {#_simple_techniques}

- **https://www.promptingguide.ai/introduction/examples.en#text-summarization[텍스트 요약(Text Summarization)]**:<br>
  방대한 텍스트를 간결한 요약으로 축소하여, 덜 중요한 세부사항은 생략하고 핵심 포인트와 주요 아이디어를 포착합니다.
- **https://www.promptingguide.ai/introduction/examples.en#question-answering[질의응답(Question Answering)]**:<br>
  사용자가 제기한 질문에 기반하여 제공된 텍스트에서 특정한 답변을 도출하는 데 중점을 둡니다. 질문에 답하기 위해 관련 정보를 정확히 찾아내고 추출하는 작업입니다.
- **https://www.promptingguide.ai/introduction/examples.en#text-classification[텍스트 분류(Text Classification)]**:<br>
  텍스트를 분석하여 그 내용에 따라 가장 적합한 카테고리에 할당함으로써, 텍스트를 사전 정의된 범주나 그룹으로 체계적으로 분류합니다.
- **https://www.promptingguide.ai/introduction/examples.en#conversation[대화(Conversation)]**:<br>
  자연스러운 대화 흐름을 시뮬레이션하여 AI가 사용자와 주고받는 커뮤니케이션에 참여할 수 있는 인터랙티브한 대화를 만듭니다.
- **https://www.promptingguide.ai/introduction/examples.en#code-generation[코드 생성(Code Generation)]**:<br>
  사용자의 구체적인 요구사항이나 설명을 바탕으로 동작 가능한 코드 스니펫을 생성하여 자연어 지침을 실행 가능한 코드로 변환합니다.

#### 고급 기법(Advanced Techniques) {#_advanced_techniques}

- **https://www.promptingguide.ai/techniques/zeroshot[제로샷(Zero-shot)], [퓨샷 학습(Few-shot Learning)](https://www.promptingguide.ai/techniques/fewshot)**:<br>
  특정 문제 유형에 대한 사전 예시가 거의 없거나 전혀 없는 상태에서도 모델이 정확한 예측이나 응답을 할 수 있도록 지원하며, 학습된 일반화 능력을 바탕으로 새로운 작업을 이해하고 수행합니다.
- **https://www.promptingguide.ai/techniques/cot[생각의 연쇄(Chain-of-Thought)]**:<br>
  여러 AI 응답을 연결하여 일관되고 맥락을 인식하는 대화를 생성합니다. AI가 논의의 맥락을 유지하여 관련성과 연속성을 보장하도록 돕습니다.
- **https://www.promptingguide.ai/techniques/react[ReAct (Reason + Act)]**:<br>
  이 방법에서 AI는 먼저 입력을 분석(추론, reasoning)한 다음 가장 적절한 행동 방침이나 응답을 결정합니다. 이해와 의사결정을 결합한 방식입니다.

#### Microsoft 가이드(Microsoft Guidance) {#_microsoft_guidance}

- **https://github.com/microsoft/guidance[프롬프트 작성 및 최적화 프레임워크(Framework for Prompt Creation and Optimization)]**:<br>
  Microsoft는 프롬프트를 개발하고 개선하기 위한 체계적인 접근 방식을 제공합니다. 이 프레임워크는 사용자가 AI 모델로부터 원하는 응답을 도출하는 효과적인 프롬프트를 작성하여 명확성과 효율성을 위해 상호작용을 최적화하도록 안내합니다.

## 토큰(Tokens) {#_tokens}

토큰은 AI 모델이 텍스트를 처리하는 방식에서 필수적인 요소로, 인간이 이해하는 단어를 AI 모델이 처리할 수 있는 형식으로 변환하는 다리 역할을 합니다.
이 변환은 두 단계로 이루어집니다. 입력 시 단어가 토큰으로 변환되고, 출력 시 이 토큰이 다시 단어로 변환됩니다.

텍스트를 토큰으로 분해하는 과정인 토큰화(Tokenization)는 AI 모델이 언어를 이해하고 처리하는 방식의 근간입니다.
AI 모델은 이 토큰화된 형식으로 작업하여 프롬프트를 이해하고 응답합니다.

토큰을 더 잘 이해하려면 단어의 일부분으로 생각하면 됩니다. 일반적으로 토큰 하나는 단어의 약 4분의 3에 해당합니다. 예를 들어 총 약 90만 단어에 달하는 셰익스피어의 전집은 약 120만 토큰으로 변환됩니다.

단어가 토큰으로 어떻게 변환되는지 확인하려면 [OpenAI Tokenizer UI](https://platform.openai.com/tokenizer)에서 직접 실험해 보세요.

토큰은 AI 처리에서의 기술적 역할을 넘어 특히 요금 청구 및 모델 기능과 관련하여 실질적인 영향을 미칩니다.

- 과금(Billing): AI 모델 서비스는 토큰 사용량을 기준으로 요금을 청구하는 경우가 많습니다. 입력(프롬프트)과 출력(응답) 모두 총 토큰 수에 포함되므로 프롬프트가 짧을수록 비용 효율성이 높아집니다.
- 모델 한도(Model Limits): AI 모델마다 한 번에 처리할 수 있는 최대 정보량을 정의하는 "컨텍스트 윈도우(context window)"인 토큰 한도가 다릅니다. 예를 들어 GPT-3의 한도는 4K 토큰인 반면, Claude 2나 Meta Llama 2 같은 다른 모델은 100K 토큰의 한도를 가지며, 일부 연구용 모델은 최대 100만 토큰까지 처리할 수 있습니다.
- 컨텍스트 윈도우(Context Window): 모델의 토큰 한도는 컨텍스트 윈도우를 결정합니다. 이 한도를 초과하는 입력은 모델에 의해 처리되지 않습니다. 따라서 처리에 필요한 최소한의 유효한 정보 집합만 전송하는 것이 중요합니다. 예를 들어 "햄릿(Hamlet)"에 대해 문의할 때 셰익스피어의 다른 모든 작품의 토큰을 포함할 필요는 없습니다.
- 응답 메타데이터(Response Metadata): AI 모델 응답의 메타데이터에는 사용된 토큰 수가 포함되어 있어 사용량과 비용을 관리하는 데 필수적인 정보가 됩니다.