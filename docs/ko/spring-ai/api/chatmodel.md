# Chat Model API

Chat Model API는 개발자가 애플리케이션에 AI 기반 챗 완성(chat completion) 기능을 통합할 수 있도록 지원합니다. GPT(Generative Pre-trained Transformer)와 같은 사전 학습된 언어 모델을 활용하여 사용자의 자연어 입력에 대해 사람과 유사한 응답을 생성합니다.

이 API는 일반적으로 프롬프트나 대화의 일부를 AI 모델에 전송하는 방식으로 동작합니다. 그러면 AI 모델은 학습 데이터와 자연어 패턴에 대한 이해를 바탕으로 완성된 응답을 생성하거나 대화를 이어 나갑니다. 완성된 응답은 애플리케이션으로 반환되어 사용자에게 보여주거나 추가 처리에 사용할 수 있습니다.

`Spring AI Chat Model API`는 다양한 [AI 모델](../concepts.md#_models)과 상호작용하기 위한 단순하고 이식성 있는 인터페이스로 설계되어, 개발자가 최소한의 코드 변경만으로 서로 다른 모델 간에 전환할 수 있도록 지원합니다.
이러한 설계는 모듈성과 상호 교체성을 강조하는 Spring의 철학과 일치합니다.

또한 입력 캡슐화를 위한 `Prompt` 및 출력 처리를 위한 `ChatResponse`와 같은 동반 클래스를 통해 Chat Model API는 AI 모델과의 통신을 일원화합니다.
요청 준비와 응답 파싱의 복잡성을 관리하여 직접적이고 단순화된 API 상호작용을 제공합니다.

사용 가능한 구현체에 대한 자세한 내용은 [사용 가능한 구현체](./chatmodel.md#_available_implementations) 섹션에서 확인할 수 있으며, 상세한 비교는 [Chat Models 비교](./chat/comparison.md) 섹션에서 확인할 수 있습니다.

## API 개요 {#_api_overview}

이 섹션에서는 Spring AI Chat Model API 인터페이스 및 관련 클래스에 대한 가이드를 제공합니다.

### ChatModel {#_chatmodel}

다음은 [ChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatModel.java) 인터페이스 정의입니다:

```java
public interface ChatModel extends Model<Prompt, ChatResponse>, StreamingChatModel {

	default String call(String message) {...}

    @Override
	ChatResponse call(Prompt prompt);
}

```

`String` 매개변수를 사용하는 `call()` 메서드는 복잡한 `Prompt` 및 `ChatResponse` 클래스를 사용하지 않고도 초기 사용을 단순화해 줍니다.
실제 애플리케이션에서는 `Prompt` 인스턴스를 받아 `ChatResponse`를 반환하는 `call()` 메서드를 사용하는 것이 더 일반적입니다.

### StreamingChatModel {#_streamingchatmodel}

다음은 [StreamingChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/StreamingChatModel.java) 인터페이스 정의입니다:

```java
public interface StreamingChatModel extends StreamingModel<Prompt, ChatResponse> {

    default Flux<String> stream(String message) {...}

    @Override
	Flux<ChatResponse> stream(Prompt prompt);
}
```

`stream()` 메서드는 `ChatModel`과 유사하게 `String` 또는 `Prompt` 매개변수를 받지만, 리액티브 Flux API를 사용하여 응답을 스트리밍합니다.

### Prompt {#_prompt}

[Prompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-client-chat/src/main/java/org/springframework/ai/chat/prompt/Prompt.java)는 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 객체 목록과 선택적 모델 요청 옵션을 캡슐화하는 `ModelRequest`입니다.
다음 코드는 생성자와 기타 유틸리티 메서드를 제외한 `Prompt` 클래스의 축약된 형태를 보여줍니다:

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions modelOptions;

	@Override
	public ChatOptions getOptions() {...}

	@Override
	public List<Message> getInstructions() {...}

    // constructors and utility methods omitted
}
```

#### Message {#_message}

`Message` 인터페이스는 `Prompt`의 텍스트 콘텐츠, 메타데이터 속성 컬렉션, 그리고 `MessageType`으로 알려진 분류를 캡슐화합니다.

인터페이스는 다음과 같이 정의됩니다:

```java
public interface Content {

	String getText();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

멀티모달 메시지 타입은 `MediaContent` 인터페이스도 구현하여 `Media` 콘텐츠 객체 목록을 제공합니다.

```java
public interface MediaContent extends Content {

	Collection<Media> getMedia();

}
```

`Message` 인터페이스에는 AI 모델이 처리할 수 있는 메시지 범주에 해당하는 다양한 구현체가 있습니다:

![Spring AI Message API](/spring-ai/spring-ai-message-api.jpg)

챗 완성 엔드포인트는 `MessageType`을 통해 효과적으로 매핑되는 대화 역할에 따라 메시지 범주를 구분합니다.

예를 들어, OpenAI는 `system`, `user`, `function`, `assistant`와 같은 구체적인 대화 역할을 위한 메시지 범주를 인식합니다.

`MessageType`이라는 용어가 특정 메시지 형식을 의미하는 것처럼 보일 수 있지만, 이 맥락에서는 메시지가 대화에서 수행하는 역할을 나타냅니다.

특정 역할을 사용하지 않는 AI 모델의 경우, `UserMessage` 구현체가 표준 범주로 작동하여 일반적으로 사용자가 생성한 질의나 지시사항을 나타냅니다.
`Prompt`와 `Message`의 실제 적용 방법과 이 둘 사이의 관계, 특히 이러한 역할이나 메시지 범주 맥락에서의 관계를 이해하려면 [Prompts](./prompt.md) 섹션의 자세한 설명을 참조하세요.

#### Chat Options {#_chat_options}

AI 모델에 전달할 수 있는 옵션을 나타냅니다. `ChatOptions` 클래스는 `ModelOptions`의 서브클래스이며, AI 모델에 전달할 수 있는 몇 가지 이식 가능한 옵션을 정의하는 데 사용됩니다.
`ChatOptions` 클래스는 다음과 같이 정의됩니다:

```java
public interface ChatOptions extends ModelOptions {

	String getModel();
	Double getFrequencyPenalty();
	Integer getMaxTokens();
	Double getPresencePenalty();
	List<String> getStopSequences();
	Double getTemperature();
	Integer getTopK();
	Double getTopP();
	ChatOptions.Builder<?> mutate();

}
```

또한 각 모델별 ChatModel/StreamingChatModel 구현체는 AI 모델에 전달할 수 있는 고유한 옵션을 가질 수 있습니다. 예를 들어 OpenAI Chat Completion 모델에는 `logitBias`, `seed`, `user`와 같은 자체 옵션이 있습니다.

Spring AI는 Chat Model을 구성하고 사용하는 정교한 시스템을 제공합니다.
시작 시 기본 구성을 설정할 수 있으면서도 요청 단위로 이러한 설정을 재정의할 수 있는 유연성을 제공합니다.
이 접근 방식을 통해 개발자는 Spring AI 프레임워크가 제공하는 일관된 인터페이스 내에서 다양한 AI 모델을 쉽게 다루고 필요에 따라 매개변수를 조정할 수 있습니다.

`ChatModel.call() / ChatModel/stream()`을 사용할 때 전달되는 프롬프트에는 모델에 설정된 옵션보다 완전히 우선시되는 전체 옵션 세트가 포함되어야 합니다(또는 모델의 기본값을 사용하려면 `Prompt`에서 `null` 옵션을 사용합니다).

[ChatClient](./chatclient.md) 추상화를 사용하면 요청별로 기본 옵션을 재정의하는 "델타(delta)" 커스터마이저를 제공하는 점진적 접근 방식이 가능합니다.

다음 흐름도는 Spring AI가 Chat Model의 구성 및 실행을 처리하는 방법을 보여줍니다:

![chat model conversions](/spring-ai/chat-model-conversions.png)

1. 시작 구성(Start-up Configuration) - ChatModel/StreamingChatModel이 "시작(Start-Up)" Chat Options로 초기화됩니다. 이 옵션들은 ChatModel 초기화 중에 설정되며 기본 구성을 제공하기 위한 것입니다.
2. 런타임 구성(Runtime Configuration) - 각 요청에 대해 Prompt에는 런타임 Chat Options가 포함될 수 있으며, 이는 시작 옵션을 완전히 재정의합니다.
3. 입력 처리(Input Processing) - "Convert Input" 단계에서 입력 지시사항을 네이티브 모델별 형식으로 변환합니다.
4. 출력 처리(Output Processing) - "Convert Output" 단계에서 모델의 응답을 표준화된 `ChatResponse` 형식으로 변환합니다.

### ChatResponse {#ChatResponse}

`ChatResponse` 클래스의 구조는 다음과 같습니다:

```java
public class ChatResponse implements ModelResponse<Generation> {

    private final ChatResponseMetadata chatResponseMetadata;
	private final List<Generation> generations;

	@Override
	public ChatResponseMetadata getMetadata() {...}

    @Override
	public List<Generation> getResults() {...}

    // other methods omitted
}
```

[ChatResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatResponse.java) 클래스는 AI 모델의 출력을 담고 있으며, 각 `Generation` 인스턴스에는 단일 프롬프트로 인해 발생할 수 있는 여러 출력 중 하나가 포함됩니다.

또한 `ChatResponse` 클래스는 AI 모델의 응답에 대한 메타데이터인 `ChatResponseMetadata`를 포함합니다.

### Generation {#Generation}

마지막으로 [Generation](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/Generation.java) 클래스는 `ModelResult`를 상속하여 모델 출력(어시스턴트 메시지) 및 관련 메타데이터를 나타냅니다:

```java
public class Generation implements ModelResult<AssistantMessage> {

	private final AssistantMessage assistantMessage;
	private ChatGenerationMetadata chatGenerationMetadata;

	@Override
	public AssistantMessage getOutput() {...}

	@Override
	public ChatGenerationMetadata getMetadata() {...}

    // other methods omitted
}
```

### Message Parts {#message-parts}

`AssistantMessage`, `UserMessage`, `ToolResponseMessage`의 콘텐츠는 `getParts()`를 통해 액세스할 수 있는 `MessagePart` 항목의 정렬된 목록입니다.
파트는 모두 `org.springframework.ai.chat.messages.part` 패키지에 속하는 다음 유형 중 하나입니다:

| Part | 콘텐츠 |
| --- | --- |
| `TextPart` | 연속된 텍스트. |
| `ReasoningPart` | 모델의 추론 내용: 텍스트, 선택적 요약, `redacted` 플래그, 그리고 변경 없이 그대로 다시 전송해야 하는 서명과 같은 제공자 페이로드. |
| `ToolCallPart` | `AssistantMessage.ToolCall`을 래핑하는 도구 호출(tool call). 제공자 전용 추가 필드는 해당 속성에 저장됩니다. |
| `ToolResultPart` | 도구 결과에 텍스트 이상의 내용이 포함될 때 사용되는 콘텐츠 파트 목록이 포함된 도구 결과. |
| `MediaPart` | 이미지, 오디오, 비디오 또는 문서 `Media`. |
| `UnknownPart` | Spring AI가 모델링하지 않는 제공자 블록으로, 동일한 제공자에게 다시 전달(replay)할 수 있도록 원시 JSON으로 유지됩니다. |

익숙한 접근자 메서드들은 파트 순서대로 파트를 보여주는 뷰입니다. `getText()`는 `TextPart` 항목들을 결합하고, `getMedia()`는 `MediaPart` 항목들을 선택하며, `AssistantMessage`의 `getToolCalls()`는 완전한 `ToolCallPart` 항목들을 선택하고 `getReasoning()`은 `ReasoningPart` 항목들을 선택합니다.
파트는 있지만 텍스트 파트가 없는 메시지는 빈 텍스트를 갖습니다.

생성자 또는 `content(…)`, `text(…)`, `toolCalls(…)`, `media(…)` 빌더 메서드를 통해 빌드된 메시지는 기존 순서(텍스트 우선, 그 다음 도구 호출, 그 다음 미디어)로 파트를 가져오므로 기존 코드가 변경 없이 그대로 작동합니다.
순서를 제어하려면 파트를 직접 추가하세요:

```java
UserMessage question = UserMessage.builder()
    .part(TextPart.of("What changed between these two charts?"))
    .part(MediaPart.of(firstChart))
    .part(MediaPart.of(secondChart))
    .build();

ChatResponse response = chatModel.call(new Prompt(question));
AssistantMessage answer = response.getResult().getOutput();
for (ReasoningPart reasoning : answer.getReasoning()) {
    System.out.println("Reasoning: " + reasoning.text());
}
System.out.println(answer.getText());
```

파트는 `provider`, `kind`, 불투명한 `data`를 포함하는 `OpaquePayload`를 전달할 수 있습니다(예: Anthropic thinking signature 또는 Gemini thought signature).
페이로드를 생성한 챗 모델은 다음 요청에서 이를 변경 없이 다시 전달하고, 다른 챗 모델은 이를 건너뛰므로 대화 기록을 제공자 간에 이동할 수 있습니다.
제공자 페이지에서는 각 챗 모델이 생성하는 페이로드와 속성에 대해 설명합니다.

스트리밍할 때 각 청크는 속해 있는 콘텐츠 블록의 인덱스와 `partial` 플래그가 표시된 파트를 전달합니다(`StreamingParts` 참조).
`ChatClient` 및 어드바이저에서 사용하는 `MessageAggregator`는 청크로부터 완전한 파트를 재구성하고 스트리밍 속성을 제거하므로, 집계된 메시지는 블로킹 호출이 반환하는 메시지와 동일해집니다.
부분적인 `ToolCallPart`는 표시 목적으로만 스트리밍되는 도구 호출 인자 델타(delta)입니다. 이는 도구 호출이 아니며 어그리게이터가 이를 건너뛰고, 완전한 호출이 동일한 인덱스에 이어집니다([도구 호출 인자 스트리밍](./tools.md#streaming-tool-call-arguments) 참조).

## 사용 가능한 구현체 {#_available_implementations}

다음 다이어그램은 통합 인터페이스인 `ChatModel`과 `StreamingChatModel`이 다양한 제공자의 여러 AI 챗 모델과 상호작용하는 데 사용되는 방식을 보여줍니다. 이를 통해 클라이언트 애플리케이션에 일관된 API를 유지하면서 서로 다른 AI 서비스를 쉽게 통합하고 전환할 수 있습니다.

![spring ai chat completions clients](/spring-ai/spring-ai-chat-completions-clients.jpg)

- [OpenAI Chat Completion](./chat/openai-chat.md) (스트리밍, 멀티모달리티 및 함수 호출 지원)
- [Ollama Chat Completion](./chat/ollama-chat.md) (스트리밍, 멀티모달리티 및 함수 호출 지원)
- [Amazon Bedrock](./bedrock.md)
- [Mistral AI Chat Completion](./chat/mistralai-chat.md) (스트리밍 및 함수 호출 지원)
- [Anthropic Chat Completion](./chat/anthropic-chat.md) (스트리밍 및 함수 호출 지원)
- [Qxotic jinfer Chat](./chat/jinfer-chat.md) (JVM 내 로컬 추론, 스트리밍, 멀티모달리티 및 함수 호출 지원)

::: tip
사용 가능한 Chat Model에 대한 자세한 비교는 [Chat Models 비교](./chat/comparison.md) 섹션에서 확인할 수 있습니다.
:::

## Chat Model API {#_chat_model_api}

Spring AI Chat Model API는 Spring AI의 `Generic Model API`를 기반으로 구축되어 Chat 전용 추상화 및 구현체를 제공합니다.
이를 통해 클라이언트 애플리케이션에 일관된 API를 유지하면서 서로 다른 AI 서비스를 쉽게 통합하고 전환할 수 있습니다.
다음 클래스 다이어그램은 Spring AI Chat Model API의 주요 클래스와 인터페이스를 보여줍니다.

![spring ai chat api](/spring-ai/spring-ai-chat-api.jpg)