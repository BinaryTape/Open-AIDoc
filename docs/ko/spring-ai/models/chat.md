# Chat Model API

Chat Model API는 개발자가 애플리케이션에 AI 기반 채팅 완성(chat completion) 기능을 통합할 수 있도록 지원합니다.
이 API는 GPT(Generative Pre-trained Transformer)와 같은 사전 학습된 언어 모델을 활용하여 자연어로 된 사용자 입력에 대해 사람이 작성한 것과 유사한 응답을 생성합니다.

이 API는 일반적으로 프롬프트나 대화의 일부를 AI 모델로 전송하는 방식으로 동작하며, 모델은 학습 데이터와 자연어 패턴에 대한 이해를 바탕으로 완성본을 생성하거나 대화를 이어 나갑니다.
완성된 응답은 다시 애플리케이션으로 반환되어 사용자에게 표시되거나 추가 처리에 사용될 수 있습니다.

`Spring AI Chat Model API`는 다양한 [AI 모델](../concepts.md#_models)과 상호작용하기 위한 단순하고 이식성 있는 인터페이스로 설계되어, 개발자가 최소한의 코드 변경만으로 서로 다른 모델 간에 전환할 수 있도록 지원합니다.
이러한 설계는 모듈성과 상호 교환성(interchangeability)이라는 Spring의 철학과 일치합니다.

또한 입력을 캡슐화하는 `Prompt` 및 출력을 처리하는 `ChatResponse`와 같은 도우미 클래스를 통해 Chat Model API는 AI 모델과의 통신을 단일화합니다.
요청 준비 및 응답 파싱의 복잡성을 관리하여 직접적이고 단순화된 API 상호작용을 제공합니다.

사용 가능한 구현체에 대한 자세한 내용은 [사용 가능한 구현체](./chat.md#_available_implementations) 섹션에서, 모델별 상세 비교는 [채팅 모델 비교](../integrations/models/comparison.md) 섹션에서 확인할 수 있습니다.

## API 개요 {#_api_overview}

이 섹션에서는 Spring AI Chat Model API 인터페이스 및 관련 클래스에 대한 가이드를 제공합니다.

### ChatModel {#_chatmodel}

다음은 [ChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatModel.java) 인터페이스 정의입니다.

```java
public interface ChatModel extends Model<Prompt, ChatResponse>, StreamingChatModel {

	default String call(String message) {...}

    @Override
	ChatResponse call(Prompt prompt);
}

```

`String` 매개변수를 사용하는 `call()` 메서드는 보다 정교한 `Prompt` 및 `ChatResponse` 클래스의 복잡성을 피해 초기 사용을 단순화합니다.
실제 애플리케이션에서는 `Prompt` 인스턴스를 받아 `ChatResponse`를 반환하는 `call()` 메서드를 사용하는 것이 더 일반적입니다.

### StreamingChatModel {#_streamingchatmodel}

다음은 [StreamingChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/StreamingChatModel.java) 인터페이스 정의입니다.

```java
public interface StreamingChatModel extends StreamingModel<Prompt, ChatResponse> {

    default Flux<String> stream(String message) {...}

    @Override
	Flux<ChatResponse> stream(Prompt prompt);
}
```

`stream()` 메서드는 `ChatModel`과 유사하게 `String` 또는 `Prompt` 매개변수를 받지만, 리액티브 Flux API를 사용하여 응답을 스트리밍합니다.

### Prompt {#_prompt}

[Prompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/Prompt.java)는 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 객체 목록과 선택적 모델 요청 옵션을 캡슐화하는 `ModelRequest`입니다.
다음 목록은 생성자 및 기타 유틸리티 메서드를 제외한 `Prompt` 클래스의 축약된 버전을 보여줍니다.

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions modelOptions;

	@Override
	public ChatOptions getOptions() {...}

	@Override
	public List<Message> getInstructions() {...}

    // 생성자 및 유틸리티 메서드 생략
}
```

#### Message {#_message}

`Message` 인터페이스는 `Prompt`의 텍스트 콘텐츠, 메타데이터 속성 모음, 그리고 `MessageType`으로 알려진 분류를 캡슐화합니다.

인터페이스는 다음과 같이 정의됩니다.

```java
public interface Content {

	String getText();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

멀티모달 메시지 타입은 `Media` 콘텐츠 객체 목록을 제공하는 `MediaContent` 인터페이스도 구현합니다.

```java
public interface MediaContent extends Content {

	List<Media> getMedia();

}
```

`Message` 인터페이스에는 AI 모델이 처리할 수 있는 메시지 범주에 해당하는 다양한 구현체가 있습니다.

![The Message API](/spring-ai/spring-ai-message-api.svg)

채팅 완성 엔드포인트는 대화 역할에 따라 메시지 범주를 구분하며, 이는 `MessageType`에 의해 효과적으로 매핑됩니다.

예를 들어 OpenAI는 `system`(또는 `developer`), `user`, `assistant`, `tool` 역할을 인식합니다.

`MessageType`이라는 용어가 특정 메시지 형식을 의미하는 것처럼 보일 수 있지만, 이 맥락에서는 메시지가 대화에서 수행하는 역할을 실질적으로 지정합니다.

특정 역할을 사용하지 않는 AI 모델의 경우 `UserMessage` 구현체가 표준 범주 역할을 하며, 일반적으로 사용자가 생성한 질문이나 지시를 나타냅니다.
이러한 역할 또는 메시지 범주의 맥락에서 `Prompt`와 `Message`의 실제 적용 및 관계를 이해하려면 [Prompts](../prompts/index.md) 섹션의 자세한 설명을 참조하세요.

#### Chat Options {#_chat_options}

AI 모델에 전달할 수 있는 옵션을 나타냅니다.
`ChatOptions` 인터페이스는 `ModelOptions`를 상속하며 모든 채팅 모델이 공유하는 몇 가지 옵션을 정의합니다.
다음과 같이 정의됩니다.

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

또한 각 모델별 ChatModel/StreamingChatModel 구현체는 AI 모델에 전달할 수 있는 자체 옵션을 가질 수 있습니다.
예를 들어 OpenAI Chat Completion 모델에는 `logitBias`, `seed`, `user`와 같은 고유한 옵션이 있습니다.

Spring AI는 Chat Model을 구성하고 사용하기 위한 정교한 시스템을 제공합니다.
시작 시 기본 구성을 설정할 수 있도록 지원하는 동시에, 요청별로 이러한 설정을 재정의할 수 있는 유연성도 제공합니다.
이러한 접근 방식을 통해 개발자는 Spring AI 프레임워크가 제공하는 일관된 인터페이스 내에서 다양한 AI 모델을 쉽게 다루고 필요에 따라 매개변수를 조정할 수 있습니다.

`ChatModel.call()` 또는 `ChatModel.stream()`을 직접 호출할 때는 `OpenAiChatOptions`와 같은 해당 모델의 옵션 타입을 전달하세요.
대부분의 모델은 프롬프트의 옵션을 있는 그대로 사용합니다. 즉, 모델의 기본 옵션과 병합되지 않고 이를 대체합니다.
하나의 옵션만 변경하고 다른 기본값은 유지하려면 모델의 옵션에서 시작하세요. 예를 들어 `chatModel.getOptions().mutate().model("gpt-5.4").build()`를 사용하면 올바른 옵션 타입도 얻을 수 있습니다.
옵션이 `null`인 프롬프트는 모델의 기본값을 사용합니다.

반면 [ChatClient](../chatclient/index.md)는 옵션을 병합합니다. 클라이언트나 요청에 설정된 옵션이 모델의 기본 옵션 위에 결합되므로, 사용자가 설정한 값만 기본값을 재정의합니다.
자세한 내용은 [기타 기본값](../chatclient/defaults.md#_other_defaults)을 참조하세요.

다음 흐름도는 Spring AI가 Chat Model의 구성과 실행을 처리하는 방식을 보여줍니다.

![chat model conversions](/spring-ai/chat-model-conversions.png)

1. 시작 시 구성(Start-up Configuration) - ChatModel/StreamingChatModel이 "시작(Start-Up)" Chat Options로 초기화됩니다. 이 옵션들은 ChatModel 초기화 중에 설정되며 기본 구성을 제공하기 위한 것입니다.
2. 런타임 구성(Runtime Configuration) - 각 요청마다 Prompt에 런타임 채팅 옵션이 포함될 수 있습니다. `ChatModel`을 직접 호출할 때 대부분의 모델은 시작 옵션 대신 이 옵션을 사용하며, `ChatClient`는 먼저 시작 옵션 위에 이를 결합합니다.
3. 입력 처리(Input Processing) - "LLM 요청으로 변환(Convert to LLM request)" 단계에서 입력 지시 사항을 모델별 네이티브 형식으로 변환합니다.
4. 출력 처리(Output Processing) - "ChatResponse로 변환(Convert to ChatResponse)" 단계에서 모델의 응답을 표준화된 `ChatResponse` 형식으로 변환합니다.

### ChatResponse {#ChatResponse}

`ChatResponse` 클래스의 구조는 다음과 같습니다.

```java
public class ChatResponse implements ModelResponse<Generation> {

    private final ChatResponseMetadata chatResponseMetadata;
	private final List<Generation> generations;

	@Override
	public ChatResponseMetadata getMetadata() {...}

    @Override
	public List<Generation> getResults() {...}

    // 기타 메서드 생략
}
```

[ChatResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatResponse.java) 클래스는 AI 모델의 출력을 담고 있으며, 각 `Generation` 인스턴스에는 단일 프롬프트로 인해 발생할 수 있는 여러 출력 중 하나가 포함됩니다.

또한 `ChatResponse` 클래스는 AI 모델 응답에 대한 메타데이터인 `ChatResponseMetadata`를 포함합니다.

### Generation {#Generation}

마지막으로 [Generation](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/Generation.java) 클래스는 `ModelResult`를 상속하여 모델 출력(assistant 메시지) 및 관련 메타데이터를 나타냅니다.

```java
public class Generation implements ModelResult<AssistantMessage> {

	private final AssistantMessage assistantMessage;
	private ChatGenerationMetadata chatGenerationMetadata;

	@Override
	public AssistantMessage getOutput() {...}

	@Override
	public ChatGenerationMetadata getMetadata() {...}

    // 기타 메서드 생략
}
```

### Message Parts {#message-parts}

`AssistantMessage`, `UserMessage`, `ToolResponseMessage`의 콘텐츠는 `getParts()`를 통해 접근할 수 있는 `MessagePart` 항목의 순서가 지정된 목록입니다.
파트(part)는 다음 타입 중 하나이며, 모두 `org.springframework.ai.chat.messages.part` 패키지에 속합니다.

| Part | Content |
| --- | --- |
| `TextPart` | 일련의 텍스트입니다. |
| `ReasoningPart` | 모델의 추론(reasoning) 정보입니다. 텍스트, 선택적 요약, `redacted` 플래그, 그리고 변경 없이 그대로 다시 전송해야 하는 서명과 같은 제공자 페이로드를 포함합니다. |
| `ToolCallPart` | `AssistantMessage.ToolCall`을 래핑하는 툴 호출입니다. 제공자별 추가 필드는 해당 속성에 저장됩니다. |
| `ToolResultPart` | 콘텐츠 파트 목록을 포함하는 툴 결과로, 툴 결과가 텍스트 이상의 정보를 전달할 때 사용됩니다. |
| `MediaPart` | 이미지, 오디오, 비디오 또는 문서 `Media`입니다. |
| `UnknownPart` | Spring AI가 모델링하지 않는 제공자 블록으로, 동일한 제공자에게 다시 전달할 수 있도록 원시 JSON 형태로 유지됩니다. |

익숙한 접근자(accessor)들은 파트 순서대로 파트를 보여주는 뷰입니다. `getText()`는 `TextPart` 항목들을 결합하고, `getMedia()`는 `MediaPart` 항목들을 선택하며, `AssistantMessage`에서 `getToolCalls()`는 완전한 `ToolCallPart` 항목들을, `getReasoning()`은 `ReasoningPart` 항목들을 선택합니다.
파트는 있지만 텍스트 파트가 없는 메시지는 빈 텍스트를 갖습니다.

생성자나 `content(…)`, `text(…)`, `toolCalls(…)`, `media(…)` 빌더 메서드로 빌드된 메시지는 기존 순서(텍스트가 먼저 오고 그다음 툴 호출, 미디어 순)대로 파트를 가져오므로 기존 코드가 변경 없이 그대로 작동합니다.
순서를 직접 제어하려면 파트를 직접 추가하세요.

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

파트는 `provider`, `kind`, 불투명한(opaque) `data`를 가진 `OpaquePayload`를 전달할 수 있습니다. 예를 들어 Anthropic thinking 서명이나 Gemini thought 서명이 이에 해당합니다.
페이로드를 생성한 채팅 모델은 다음 요청에서 이를 변경 없이 다시 재생(replay)하며, 다른 채팅 모델은 이를 건너뛰므로 대화 기록을 제공자 간에 이동할 수 있습니다.
제공자 페이지에서는 각 채팅 모델이 생성하는 페이로드와 속성을 설명합니다.

스트리밍할 때 각 청크는 자신이 속한 콘텐츠 블록의 인덱스와 `partial` 플래그가 찍힌 파트를 전달합니다. `StreamingParts`를 참조하세요.
`ChatClient` 및 어드바이저에서 사용하는 `MessageAggregator`는 청크로부터 완전한 파트를 다시 구성하고 스트리밍 속성을 제거하므로, 집계된 메시지는 블로킹 호출이 반환하는 메시지와 동일해집니다.
부분적인 `ToolCallPart`는 표시 전용으로 스트리밍되는 툴 호출 인자 델타(delta)입니다. 이는 완전한 툴 호출이 아니므로 애그리게이터가 이를 건너뛰며, 완전한 호출이 동일한 인덱스로 뒤따라옵니다. 자세한 내용은 [툴 호출 인자 스트리밍](../tools/loop.md#streaming-tool-call-arguments)을 참조하세요.

## 사용 가능한 구현체 {#_available_implementations}

모든 채팅 모델은 `ChatModel`과 `StreamingChatModel`을 모두 구현하므로 이러한 인터페이스를 대상으로 작성된 코드는 어떤 제공자와도 연동됩니다.
[모델 제공자](../integrations/models/index.md) 페이지에는 채팅 모델을 구현하는 제공자가 나열되어 있으며, [채팅 모델 비교](../integrations/models/comparison.md)에서는 툴 호출, 멀티모달, 구조화된 출력과 같은 기능들을 비교합니다.

## Chat Model API {#_chat_model_api}

Spring AI Chat Model API는 채팅 전용 추상화 및 구현체를 제공하는 Spring AI `Generic Model API`를 기반으로 구축되었습니다.
이를 통해 클라이언트 애플리케이션에 일관된 API를 유지하면서 서로 다른 AI 서비스 간의 손쉬운 통합 및 전환이 가능합니다.
다음 클래스 다이어그램은 Spring AI Chat Model API의 주요 클래스 및 인터페이스를 보여줍니다.

![The Chat Model API and the generic Model API](/spring-ai/spring-ai-chat-api.svg)