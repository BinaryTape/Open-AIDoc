# DeepSeek Chat

Spring AI는 DeepSeek의 다양한 AI 언어 모델을 지원합니다.
DeepSeek 언어 모델과 상호작용할 수 있으며, DeepSeek 모델을 기반으로 다국어 대화형 어시스턴트를 구축할 수 있습니다.

## 사전 요구사항 {#_prerequisites}

DeepSeek 언어 모델에 접근하려면 DeepSeek API 키를 생성해야 합니다.

[DeepSeek 가입 페이지](https://platform.deepseek.com/sign_up)에서 계정을 생성하고 [API Keys 페이지](https://platform.deepseek.com/api_keys)에서 토큰을 생성하세요.

Spring AI 프로젝트에는 `spring.ai.deepseek.api-key`라는 구성 속성(configuration property)이 정의되어 있으며, API Keys 페이지에서 가져온 `API Key` 값으로 이 속성을 설정해야 합니다.

이 구성 속성은 `application.properties` 파일에서 설정할 수 있습니다:

```properties
spring.ai.deepseek.api-key=<your-deepseek-api-key>
```

API 키와 같은 민감한 정보를 다룰 때 보안을 강화하기 위해 Spring Expression Language (SpEL)을 사용하여 커스텀 환경 변수를 참조할 수 있습니다:

```yaml
# application.yml
spring:
  ai:
    deepseek:
      api-key: ${DEEPSEEK_API_KEY}
```

```bash
# 환경 변수 또는 .env 파일
export DEEPSEEK_API_KEY=<your-deepseek-api-key>
```

애플리케이션 코드에서 프로그래밍 방식으로 이 구성을 설정할 수도 있습니다:

```java
// 보안 소스 또는 환경 변수에서 API 키 조회
String apiKey = System.getenv("DEEPSEEK_API_KEY");
```

### 리포지토리 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Spring Milestone 및 Snapshot 리포지토리에 배포됩니다.
빌드 시스템에 이러한 리포지토리를 추가하려면 [Artifact Repositories](../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 버전의 Spring AI가 사용되도록 BOM(bill of materials)을 제공합니다.
빌드 시스템에 Spring AI BOM을 추가하려면 [Dependency Management](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 {#_auto_configuration}

Spring AI는 DeepSeek Chat Model에 대한 Spring Boot 자동 구성(auto-configuration)을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-deepseek</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-deepseek'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [Dependency Management](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### Chat 속성 {#_chat_properties}

#### 재시도(Retry) 속성 {#_retry_properties}

`spring.ai.retry` 접두사는 DeepSeek Chat 모델의 재시도 메커니즘을 구성할 수 있는 속성 접두사로 사용됩니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 최대 재시도 횟수. | 10 |
| spring.ai.retry.backoff.initial-interval | 지수 백오프(exponential backoff) 정책의 초기 대기 시간. | 2초 |
| spring.ai.retry.backoff.multiplier | 백오프 간격 승수. | 5 |
| spring.ai.retry.backoff.max-interval | 최대 백오프 시간. | 3분 |
| spring.ai.retry.on-client-errors | false인 경우, NonTransientAiException을 발생시키며 `4xx` 클라이언트 오류 코드에 대해 재시도를 시도하지 않음 | false |
| spring.ai.retry.exclude-on-http-codes | 재시도를 트리거하지 않아야 하는 HTTP 상태 코드 목록 (예: NonTransientAiException 발생). | 비어 있음 |
| spring.ai.retry.on-http-codes | 재시도를 트리거해야 하는 HTTP 상태 코드 목록 (예: TransientAiException 발생). | 비어 있음 |

#### 연결(Connection) 속성 {#_connection_properties}

`spring.ai.deepseek` 접두사는 DeepSeek에 연결하기 위한 속성 접두사로 사용됩니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.deepseek.base-url | 연결할 URL | `https://api.deepseek.com` |
| spring.ai.deepseek.api-key | API 키 | - |

#### 구성(Configuration) 속성 {#_configuration_properties}

::: info
채팅 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.chat` 접두사를 갖는 최상위 속성을 통해 구성됩니다.

활성화하려면: spring.ai.model.chat=deepseek (기본적으로 활성화됨)

비활성화하려면: spring.ai.model.chat=none (또는 deepseek와 일치하지 않는 모든 값)

이 변경 사항은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

`spring.ai.deepseek.chat` 접두사는 DeepSeek의 챗 모델 구현체를 구성할 수 있는 속성 접두사입니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.chat | DeepSeek 챗 모델 활성화 여부. | deepseek |
| spring.ai.deepseek.chat.base-url | spring.ai.deepseek.base-url을 선택적으로 오버라이드하여 채팅 전용 URL 제공 | `https://api.deepseek.com/` |
| spring.ai.deepseek.chat.api-key | spring.ai.deepseek.api-key를 선택적으로 오버라이드하여 채팅 전용 API 키 제공 | - |
| spring.ai.deepseek.chat.completions-path | 채팅 완성 엔드포인트의 경로 | `/chat/completions` |
| spring.ai.deepseek.chat.beta-prefix-path | 베타 기능 엔드포인트의 접두사 경로 | `/beta` |
| spring.ai.deepseek.chat.model | 사용할 모델의 ID. deepseek-v4-flash, deepseek-v4-pro, deepseek-chat 또는 deepseek-reasoner를 사용할 수 있습니다. | deepseek-v4-flash |
| spring.ai.deepseek.chat.frequency-penalty | -2.0에서 2.0 사이의 숫자. 양수 값은 지금까지 텍스트에 나타난 기존 빈도에 따라 새로운 토큰에 페널티를 부여하여, 모델이 동일한 문장을 그대로 반복할 가능성을 줄입니다. | 0.0f |
| spring.ai.deepseek.chat.max-tokens | 채팅 완성에서 생성할 최대 토큰 수. 입력 토큰과 생성된 토큰의 총 길이는 모델의 컨텍스트 길이에 의해 제한됩니다. | - |
| spring.ai.deepseek.chat.presence-penalty | -2.0에서 2.0 사이의 숫자. 양수 값은 지금까지 텍스트에 나타났는지 여부에 따라 새로운 토큰에 페널티를 부여하여, 모델이 새로운 주제를 다룰 가능성을 높입니다. | 0.0f |
| spring.ai.deepseek.chat.stop | API가 추가 토큰 생성을 중단할 최대 4개의 시퀀스. | - |
| spring.ai.deepseek.chat.temperature | 사용할 샘플링 온도로 0에서 2 사이의 값. 0.8과 같은 높은 값은 출력을 더 무작위하게 만들고, 0.2와 같은 낮은 값은 출력을 더 집중되고 결정론적으로 만듭니다. 일반적으로 이 값이나 top_p 중 하나만 수정하는 것을 권장합니다. | 1.0F |
| spring.ai.deepseek.chat.top-p | 온도 샘플링의 대안인 핵 샘플링(nucleus sampling)으로, 모델이 top_p 확률 질량을 가진 토큰의 결과를 고려합니다. 따라서 0.1은 상위 10%의 확률 질량을 차지하는 토큰만 고려됨을 의미합니다. 일반적으로 이 값이나 temperature 중 하나만 수정하는 것을 권장합니다. | 1.0F |
| spring.ai.deepseek.chat.logprobs | 출력 토큰의 로그 확률(log probabilities) 반환 여부. true인 경우 메시지 내용으로 반환된 각 출력 토큰의 로그 확률을 반환합니다. | - |
| spring.ai.deepseek.chat.top-logprobs | 각 토큰 위치에서 반환할 가능성이 가장 높은 토큰 수를 지정하는 0에서 20 사이의 정수로, 각 토큰에 연결된 로그 확률이 함께 제공됩니다. 이 매개변수를 사용하는 경우 logprobs를 true로 설정해야 합니다. | - |
| spring.ai.deepseek.chat.thinking.type | 생각 모드(thinking mode)와 비생각 모드(non-thinking mode) 간의 전환을 제어합니다. `enabled`로 설정하면 생각 모드가 사용되고, `disabled`로 설정하면 비생각 모드가 사용됩니다. | - |
| spring.ai.deepseek.chat.reasoning-effort | DeepSeek 모델의 추론 노력(reasoning effort) 수준을 제어합니다. 일반적인 요청의 경우 `high`가 기본값이며, 복잡한 에이전트 스타일 요청(예: Claude Code, OpenCode)의 경우 자동으로 `max`가 사용됩니다. | - |

::: info
`ChatModel` 구현체에 대해 공통 `spring.ai.deepseek.base-url` 및 `spring.ai.deepseek.api-key`를 오버라이드할 수 있습니다.
`spring.ai.deepseek.chat.base-url` 및 `spring.ai.deepseek.chat.api-key` 속성이 설정된 경우, 공통 속성보다 우선순위를 갖습니다.
이는 서로 다른 모델 및 모델 엔드포인트에 대해 서로 다른 DeepSeek 계정을 사용하려는 경우에 유용합니다.
:::

::: tip
`spring.ai.deepseek.chat`으로 시작하는 모든 속성은 `Prompt` 호출 시 요청별 [런타임 옵션](#chat-options)을 추가하여 런타임에 오버라이드할 수 있습니다.
:::

## 런타임 옵션 {#chat-options}

[DeepSeekChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java)는 사용할 모델, temperature, frequency penalty 등과 같은 모델 구성을 제공합니다.

시작 시 기본 옵션은 `DeepSeekChatModel.builder().options(…)` 빌더 메서드 또는 `spring.ai.deepseek.chat.*` 속성을 통해 구성할 수 있습니다.

런타임에는 `Prompt` 호출 시 새로운 요청별 옵션을 추가하여 기본 옵션을 오버라이드할 수 있습니다.
예를 들어, 특정 요청에 대해 기본 모델과 temperature를 오버라이드하려면 다음과 같이 합니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates. Please provide the JSON response without any code block markers such as ```json```.",
        DeepSeekChatOptions.builder()
            .model(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
            .temperature(0.8)
        .build()
    ));
```

::: tip
모델 전용 [DeepSeekChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 외에도, [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java)로 생성된 범용 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 인스턴스를 사용할 수 있습니다.
:::

## 샘플 컨트롤러 (자동 구성) {#_sample_controller_auto_configuration}

새로운 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom (또는 gradle) 의존성에 `spring-ai-starter-model-deepseek`를 추가합니다.

`src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가하여 DeepSeek Chat 모델을 활성화하고 구성합니다:

```application.properties
spring.ai.deepseek.api-key=YOUR_API_KEY
spring.ai.deepseek.chat.model=deepseek-v4-pro
spring.ai.deepseek.chat.temperature=0.8
```

::: tip
`api-key`를 본인의 DeepSeek 인증 정보로 교체하세요.
:::

이렇게 하면 클래스에 주입할 수 있는 `DeepSeekChatModel` 구현체가 생성됩니다.
다음은 텍스트 생성을 위해 챗 모델을 사용하는 간단한 `@Controller` 클래스의 예입니다.

```java
@RestController
public class ChatController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public ChatController(DeepSeekChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        var prompt = new Prompt(new UserMessage(message));
        return chatModel.stream(prompt);
    }
}
```

## 툴 호출 (Tool Calling) {#_tool_calling}

`DeepSeekChatModel`은 툴 호출(tool calling)을 지원합니다.
모델은 툴 실행을 요청할 수 있지만 툴 자체를 직접 실행하지는 않으며, Spring AI가 실행을 처리합니다.

대부분의 애플리케이션에서는 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하는 것이 좋습니다. 자세한 내용은 [Tool Calling](../../tools/index.md)을 참조하세요.
루프를 직접 제어하는 저수준(low-level) 제어가 필요한 경우 [ChatModel Tool Calling](../../tools/chatmodel.md)을 참조하세요.

## 채팅 접두사 완성 (Chat Prefix Completion) {#_chat_prefix_completion}

채팅 접두사 완성은 Chat Completion API를 따르며, 사용자가 어시스턴트의 접두사 메시지를 제공하면 모델이 메시지의 나머지 부분을 완성합니다.

접두사 완성을 사용할 때 사용자는 `DeepSeekChatModel.PREFIX_METADATA_KEY` (`deepseek.prefix`) 메타데이터 항목을 `true`로 설정하여, 메시지 목록의 마지막 메시지가 접두사로 표시된 `AssistantMessage`인지 확인해야 합니다.

다음은 채팅 접두사 완성을 위한 완전한 Java 코드 예제입니다.
이 예제에서는 모델이 Python 코드를 출력하도록 강제하기 위해 어시스턴트의 접두사 메시지를 "```python\n"으로 설정하고, 모델의 추가 설명을 방지하기 위해 stop 매개변수를 [‘`’]로 설정합니다.

```java
@RestController
public class CodeGenerateController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public CodeGenerateController(DeepSeekChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generatePythonCode")
    public String generate(@RequestParam(value = "message", defaultValue = "Please write quick sort code") String message) {
		UserMessage userMessage = new UserMessage(message);
		Message assistantMessage = AssistantMessage.builder()
			.content("```python\\n")
			.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
			.build();
		Prompt prompt = new Prompt(List.of(userMessage, assistantMessage), ChatOptions.builder().stopSequences(List.of("```")).build());
		ChatResponse response = chatModel.call(prompt);
		return response.getResult().getOutput().getText();
    }
}
```

## 추론 지원 (Reasoning support) {#_reasoning_support}

해당 기능을 지원하는 모델은 사고의 연쇄(CoT, Chain-of-Thought) 내용을 `AssistantMessage`의 `ReasoningPart`로 반환하며, 이는 `getReasoning()`을 통해 접근할 수 있습니다([Message Parts](#message-parts) 참조).

```java
public void deepSeekReasoningExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    // 모델이 생성한 CoT 내용 가져오기
    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

### 생각 모드 (Thinking Mode) {#_thinking_mode}

DeepSeek 모델은 생각 모드(thinking mode)와 비생각 모드(non-thinking mode) 간의 전환을 지원합니다.
생각 모드는 `Thinking.ENABLED`(생각 모드) 또는 `Thinking.DISABLED`(비생각 모드)를 허용하는 `Thinking` 옵션을 통해 제어할 수 있습니다.
생각 기능이 비활성화되면 모델은 어떠한 추론 내용도 생성하지 않습니다.

```java
public void deepSeekThinkingExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .thinking(Thinking.DISABLED)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    // 생각 기능이 비활성화되면 추론 파트가 생성되지 않음
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

생각 모드는 편의를 위해 제공되는 `enableThinking()` 및 `disableThinking()` 빌더 메서드로 전환할 수도 있고, `spring.ai.deepseek.chat.thinking.type` 속성을 통해 전역적으로 구성할 수도 있습니다.

### 추론 노력 (Reasoning Effort) {#_reasoning_effort}

DeepSeek 모델을 사용하면 `ReasoningEffort` 옵션을 통해 추론 노력 수준을 제어할 수 있습니다.
일반 요청의 경우 `ReasoningEffort.HIGH`가 기본값이며, 복잡한 에이전트 스타일 요청(예: Claude Code, OpenCode)의 경우 자동으로 `ReasoningEffort.MAX`가 사용됩니다.

```java
public void deepSeekReasoningEffortExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .reasoningEffort(ReasoningEffort.MAX)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

추론 노력은 편의를 위해 제공되는 `reasoningEffortHigh()` 및 `reasoningEffortMax()` 빌더 메서드로 설정할 수도 있고, `spring.ai.deepseek.chat.reasoning-effort` 속성을 통해 전역적으로 구성할 수도 있습니다.

## 추론 모델 다중 턴 대화 (Multi-round Conversation) {#_reasoning_model_multi_round_conversation}

대화의 각 턴에서 모델은 CoT(`reasoning_content`)와 최종 답변(`content`)을 출력합니다.
다음 다이어그램에 설명된 대로, 다음 턴의 대화에서는 이전 턴의 CoT가 컨텍스트에 연결(concatenate)되지 않습니다:

![Multimodal Test Image](/spring-ai/deepseek_r1_multiround_example.png)

Spring AI는 이전 어시스턴트 메시지의 추론 내용을 `reasoning_content`로 다시 전송하며, 요청에 툴이 포함되지 않은 경우 API는 이를 무시합니다.

툴이 포함된 요청은 생각 모드에서 다르게 동작합니다. DeepSeek 문서에 따르면, 대화의 모든 어시스턴트 메시지는 해당 `reasoning_content`를 전달해야 하며, 그렇지 않으면 API가 요청을 거부할 수 있습니다.
Spring AI는 각 어시스턴트 메시지의 추론 파트를 해당 `reasoning_content`로 재생(replay)하므로([Message Parts](#message-parts) 참조), 스트리밍 여부와 관계없이 `ChatClient` 또는 `ToolCallingManager`에 의해 구동되는 툴 호출 루프가 계속 정상 작동합니다.
다른 제공자(예: Anthropic thinking)가 서명한 추론을 포함하는 대화는 해당 추론이 재생되지 않으므로 이러한 방식으로 계속 이어질 수 없습니다.
참고: 인메모리 [chat memory](../../memory/chat-memory.md) 저장소만 메시지 파트를 유지합니다.
다른 저장소에서 복원된 대화는 추론 내용을 유실하므로, 생각 모드에서 툴을 포함하는 후속 요청은 해당 요구사항을 충족하지 못합니다.

## 메시지 파트 (Message Parts) {#message-parts}

응답의 각 선택지(choice)는 `Generation`이며, 이 객체의 `AssistantMessage`는 순서가 지정된 [메시지 파트](../../models/chat.md#message-parts)로 선택지를 보유합니다:

| DeepSeek 필드 | 메시지 파트 |
| --- | --- |
| `reasoning_content` | 페이로드가 없고 추론 텍스트를 포함하는 `ReasoningPart` |
| `content` | `TextPart` |
| 툴 호출 | `ToolCallPart` |

각 파트는 추론, 텍스트, 툴 호출 순서를 따르며, 이는 DeepSeek이 파트를 생성하는 유일한 순서입니다.
DeepSeek 메시지는 콘텐츠 블록 목록 대신 콘텐츠 종류별로 하나의 필드를 가지며, 생각 모드에서 툴 호출과 교차되어 나타나는 추론은 툴 호출 턴당 하나씩 여러 어시스턴트 메시지에 걸쳐 있습니다.
콘텐츠가 비어 있는 선택지에는 다른 파트도 없는 경우가 아니라면 `TextPart`가 없으며, 두 경우 모두 `getText()`는 빈 문자열을 반환합니다.

::: info
반환된 메시지는 향후 제거될 예정(deprecated for removal)인 `DeepSeekAssistantMessage`입니다.
이 클래스의 `getReasoningContent()` 및 `getPrefix()` 접근자 메서드는 추론 파트와 `DeepSeekChatModel.PREFIX_METADATA_KEY` 메타데이터 항목에 대한 뷰입니다. 대신 이들을 직접 읽으세요.
:::

어시스턴트 메시지가 다시 전송될 때 해당 파트들은 단일 DeepSeek 메시지로 병합(fold)됩니다:

- 텍스트 파트들은 `content`로 결합됩니다.
- 다른 제공자가 일부에 서명하지 않은 한(예: Anthropic thinking), 추론 파트들은 `reasoning_content`로 결합되며, 다른 제공자가 서명한 경우 추론 내용은 전송되지 않습니다.
- ``ToolCallPart`들은 `tool_calls``가 됩니다.
- 그 외 다른 파트는 전송되지 않습니다.

스트리밍 시 각 청크의 추론 및 텍스트 델타(delta)는 합성된 인덱스가 부여된 부분 파트이므로, `MessageAggregator`가 하나의 `ReasoningPart`와 하나의 `TextPart`를 재구성합니다.
툴 호출이 스트리밍되는 동안, 각 인수 델타는 부분 `ToolCallPart`로 즉시 도착하지만 이는 화면 표시 목적으로만 적합하며 툴 호출이 아닙니다([Streaming Tool Call Arguments](../../tools/loop.md#streaming-tool-call-arguments) 참조).
모델이 툴 호출을 완료하면, 델타와 동일한 인덱스를 갖는 완전한 ``ToolCallPart`를 담은 추가 청크 하나가 전달되며, `getToolCalls()``는 이 완성된 파트만 반환합니다.

## 수동 구성 {#_manual_configuration}

[DeepSeekChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatModel.java)은 `ChatModel` 및 `StreamingChatModel`을 구현하며, [저수준 DeepSeekApi 클라이언트](#low-level-api)를 사용하여 DeepSeek 서비스에 연결합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-deepseek` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-deepseek</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-deepseek'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [Dependency Management](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

다음으로, `DeepSeekChatModel`을 생성하고 텍스트 생성에 사용합니다:

```java
DeepSeekApi deepSeekApi = DeepSeekApi.builder()
        .apiKey(System.getenv("DEEPSEEK_API_KEY"))
        .build();
DeepSeekChatOptions options = DeepSeekChatOptions.builder()
        .model(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
        .temperature(0.4)
        .maxTokens(200)
        .build();
DeepSeekChatModel chatModel = DeepSeekChatModel.builder()
        .deepSeekApi(deepSeekApi)
        .options(options)
        .build();
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 또는 스트리밍 응답 사용 시
Flux<ChatResponse> streamResponse = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`DeepSeekChatOptions`는 채팅 요청을 위한 구성 정보를 제공합니다.
`DeepSeekChatOptions.Builder`는 fluent 옵션 빌더입니다.

### 저수준 DeepSeekApi 클라이언트 {#low-level-api}

[DeepSeekApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java)는 [DeepSeek API](https://platform.deepseek.com/api-docs/)를 위한 가벼운 경량 Java 클라이언트입니다.

다음은 프로그래밍 방식으로 API를 사용하는 방법을 보여주는 간단한 코드 스니펫입니다:

```java
DeepSeekApi deepSeekApi = DeepSeekApi.builder()
    .apiKey(System.getenv("DEEPSEEK_API_KEY"))
    .build();

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 동기식 요청
ResponseEntity<ChatCompletion> response = deepSeekApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, false));

// 스트리밍 요청
Flux<ChatCompletionChunk> streamResponse = deepSeekApi.chatCompletionStream(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, true));
```

`chatCompletionStream`은 스트리밍된 툴 호출의 청크들을 하나의 청크로 병합합니다.
`chatCompletionStreamRaw`는 모든 툴 호출 인수 델타를 포함하여 서버가 전송하는 그대로 청크를 반환합니다.

자세한 내용은 [DeepSeekApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java)의 JavaDoc을 참조하세요.

#### DeepSeekApi 샘플 {#_deepseekapi_samples}

- [DeepSeekApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/test/java/org/springframework/ai/deepseek/api/DeepSeekApiIT.java) 테스트는 경량 라이브러리 사용 방법에 대한 몇 가지 일반적인 예제를 제공합니다.