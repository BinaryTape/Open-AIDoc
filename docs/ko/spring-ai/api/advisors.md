# Advisors API

Spring AI Advisors API는 Spring 애플리케이션에서 AI 기반 상호작용을 가로채고(intercept), 수정하며, 향상시킬 수 있는 유연하고 강력한 방법을 제공합니다.
Advisors API를 활용하면 개발자는 더욱 정교하고 재사용 가능하며 유지보수가 용이한 AI 컴포넌트를 구축할 수 있습니다.

주요 장점으로는 반복되는 생성형 AI 패턴의 캡슐화, 대규모 언어 모델(LLM)과 주고받는 데이터의 변환, 다양한 모델 및 사용 사례 전반에 걸친 이식성 제공 등이 있습니다.

다음 예제와 같이 [ChatClient API](./chatclient.md#_advisor_configuration_in_chatclient)를 사용하여 기존 어드바이저(Advisor)를 구성할 수 있습니다:

```java

SessionService sessionService = ... // 세션 메모리 초기화
VectorStore vectorStore = ... // 벡터 스토어 초기화

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build()) // 세션 메모리 어드바이저
    .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore).build()) // RAG 어드바이저
    .build();

var conversationId = "678";

String response = this.chatClient.prompt()
    // 런타임에 어드바이저 파라미터 설정
    .advisors(advisor -> advisor.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .user(userText)
    .call()
	.content();
```

빌더의 `defaultAdvisors()` 메서드를 사용하여 빌드 시점에 어드바이저를 등록하는 것을 권장합니다.

또한 어드바이저는 관찰 가능성(Observability) 스택에 참여하므로, 실행과 관련된 메트릭 및 트레이스를 확인할 수 있습니다.

- [Question Answer Advisor 알아보기](./retrieval-augmented-generation.md#_questionansweradvisor)
- [Chat Memory Advisor 알아보기](./chat-memory.md#_memory_in_chat_client)

## 핵심 컴포넌트 {#_core_components}

이 API는 비스트리밍 시나리오를 위한 `CallAdvisor` 및 `CallAdvisorChain`, 스트리밍 시나리오를 위한 `StreamAdvisor` 및 `StreamAdvisorChain`으로 구성됩니다.
또한 아직 봉인되지 않은 Prompt 요청을 나타내는 `ChatClientRequest`와 Chat Completion 응답을 나타내는 `ChatClientResponse`도 포함되어 있습니다. 두 객체 모두 어드바이저 체인 전반에서 상태를 공유하기 위한 `advise-context`를 보유합니다.

![Advisors API Classes](/spring-ai/advisors-api-classes.jpg)

`adviseCall()`과 `adviseStream()`은 어드바이저의 핵심 메서드로, 일반적으로 요청의 프롬프트 데이터 검사, 프롬프트 데이터 커스터마이징 및 보강(augmenting), 어드바이저 체인의 다음 엔티티 호출, 선택적인 요청 차단, Chat Completion 응답 검사, 처리 오류를 나타내기 위한 예외 발생 등의 작업을 수행합니다.

추가로 `getOrder()` 메서드는 체인 내 어드바이저의 순서를 결정하며, `getName()`은 고유한 어드바이저 이름을 제공합니다.

Spring AI 프레임워크가 생성하는 어드바이저 체인은 `getOrder()` 값에 따라 정렬된 여러 어드바이저를 순차적으로 호출할 수 있게 해줍니다.
값이 작을수록 먼저 실행됩니다.
자동으로 추가되는 마지막 어드바이저가 LLM에 요청을 전송합니다.

다음 흐름도는 어드바이저 체인과 Chat Model 간의 상호작용을 보여줍니다:

![Advisors API Flow](/spring-ai/advisors-flow.jpg)

1. Spring AI 프레임워크는 사용자의 `Prompt`와 빈 어드바이저 `context` 객체로부터 `ChatClientRequest`를 생성합니다.
2. 체인의 각 어드바이저는 요청을 처리하며, 필요에 따라 이를 수정할 수 있습니다. 또는 다음 엔티티를 호출하지 않음으로써 요청을 차단하도록 선택할 수도 있습니다. 후자의 경우, 해당 어드바이저가 응답을 직접 채워 넣을 책임이 있습니다.
3. 프레임워크가 제공하는 최종 어드바이저가 `Chat Model`에 요청을 전송합니다.
4. 그런 다음 Chat Model의 응답은 어드바이저 체인을 거쳐 역방향으로 전달되며 `ChatClientResponse`로 변환됩니다. 여기에는 공유된 어드바이저 `context` 인스턴스가 포함됩니다.
5. 각 어드바이저는 응답을 처리하거나 수정할 수 있습니다.
6. 최종 `ChatClientResponse`에서 `ChatCompletion`을 추출하여 클라이언트에 반환합니다.

### 어드바이저 순서 {#_advisor_order}

체인 내 어드바이저의 실행 순서는 `getOrder()` 메서드에 의해 결정됩니다. 이해해야 할 주요 사항은 다음과 같습니다:

- 순서(order) 값이 낮은 어드바이저가 먼저 실행됩니다.
- 어드바이저 체인은 스택처럼 동작합니다:

  - 체인의 첫 번째 어드바이저가 요청을 가장 먼저 처리합니다.
  - 또한 응답을 가장 마지막에 처리합니다.

- 실행 순서를 제어하려면:

  - 어드바이저가 체인에서 가장 먼저 실행되도록 하려면 순서를 `Ordered.HIGHEST_PRECEDENCE`에 가깝게 설정하세요(요청 처리는 가장 먼저, 응답 처리는 가장 나중에 수행).
  - 어드바이저가 체인에서 가장 나중에 실행되도록 하려면 순서를 `Ordered.LOWEST_PRECEDENCE`에 가깝게 설정하세요(요청 처리는 가장 나중에, 응답 처리는 가장 먼저 수행).

- 더 높은 값은 더 낮은 우선순위로 해석됩니다.
- 여러 어드바이저가 동일한 순서 값을 가지는 경우, 실행 순서가 보장되지 않습니다.

::: info
순서 값과 실행 순서 사이의 겉보기 모순은 어드바이저 체인의 스택과 유사한 특성 때문입니다:

- 가장 높은 우선순위(가장 낮은 순서 값)를 가진 어드바이저가 스택의 맨 위에 추가됩니다.
- 스택이 풀리면서(unwind) 요청을 가장 먼저 처리합니다.
- 스택이 다시 감기면서(rewind) 응답을 가장 마지막에 처리합니다.
:::

참고로, Spring의 `Ordered` 인터페이스 시맨틱은 다음과 같습니다:

```java
public interface Ordered {

    /**
     * 가장 높은 우선순위 값에 대한 상수.
     * @see java.lang.Integer#MIN_VALUE
     */
    int HIGHEST_PRECEDENCE = Integer.MIN_VALUE;

    /**
     * 가장 낮은 우선순위 값에 대한 상수.
     * @see java.lang.Integer#MAX_VALUE
     */
    int LOWEST_PRECEDENCE = Integer.MAX_VALUE;

    /**
     * 이 객체의 순서 값을 가져옵니다.
     * <p>더 높은 값은 더 낮은 우선순위로 해석됩니다. 결과적으로
     * 가장 낮은 값을 가진 객체가 가장 높은 우선순위를 갖습니다(Servlet의
     * {@code load-on-startup} 값과 다소 유사함).
     * <p>동일한 순서 값은 대상 객체들에 대해 임의의 정렬 위치를 초래합니다.
     * @return 순서 값
     * @see #HIGHEST_PRECEDENCE
     * @see #LOWEST_PRECEDENCE
     */
    int getOrder();
}
```

::: tip
입력과 출력 양쪽 모두에서 체인의 맨 처음에 위치해야 하는 사용 사례의 경우:

1. 각 측면에 대해 별도의 어드바이저를 사용하세요.
2. 서로 다른 순서 값으로 구성하세요.
3. 어드바이저 컨텍스트를 사용하여 둘 사이의 상태를 공유하세요.
:::

## API 개요 {#_api_overview}

주요 Advisor 인터페이스는 `org.springframework.ai.chat.client.advisor.api` 패키지에 위치합니다. 자신만의 어드바이저를 만들 때 접하게 될 핵심 인터페이스는 다음과 같습니다:

```java
public interface Advisor extends Ordered {

	String getName();

}
```

동기식 및 리액티브 어드바이저를 위한 두 개의 서브인터페이스는 다음과 같습니다:

```java
public interface CallAdvisor extends Advisor {

	ChatClientResponse adviseCall(
		ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

}

```

그리고

```java
public interface StreamAdvisor extends Advisor {

	Flux<ChatClientResponse> adviseStream(
		ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

}
```

Advice 체인을 계속 이어가려면 Advice 구현체에서 `CallAdvisorChain` 및 `StreamAdvisorChain`을 사용하세요:

해당 인터페이스는 다음과 같습니다:

```java
public interface CallAdvisorChain extends AdvisorChain {

	/**
	 * 주어진 요청을 사용하여 {@link CallAdvisorChain}의 다음 {@link CallAdvisor}를 호출합니다.
	 */
	ChatClientResponse nextCall(ChatClientRequest chatClientRequest);

	/**
	 * 생성 시점에 이 체인에 포함된 모든 {@link CallAdvisor} 인스턴스의 목록을 반환합니다.
	 */
	List<CallAdvisor> getCallAdvisors();

}
```

그리고

```java
public interface StreamAdvisorChain extends AdvisorChain {

	/**
	 * 주어진 요청을 사용하여 {@link StreamAdvisorChain}의 다음 {@link StreamAdvisor}를 호출합니다.
	 */
	Flux<ChatClientResponse> nextStream(ChatClientRequest chatClientRequest);

	/**
	 * 생성 시점에 이 체인에 포함된 모든 {@link StreamAdvisor} 인스턴스의 목록을 반환합니다.
	 */
	List<StreamAdvisor> getStreamAdvisors();

}
```

## 어드바이저 구현하기 {#_implementing_an_advisor}

어드바이저를 생성하려면 `CallAdvisor` 또는 `StreamAdvisor`(혹은 둘 다)를 구현하세요. 구현해야 할 핵심 메서드는 비스트리밍 어드바이저의 경우 `nextCall()`, 스트리밍 어드바이저의 경우 `nextStream()`입니다.

### 예제 {#_examples}

관찰(observing) 및 보강(augmenting) 사용 사례에 맞는 어드바이저를 구현하는 방법을 설명하기 위해 몇 가지 실습 예제를 제공합니다.

#### 로깅 어드바이저 {#_logging_advisor}

체인의 다음 어드바이저를 호출하기 전에 `ChatClientRequest`를 기록하고 호출 후에 `ChatClientResponse`를 기록하는 간단한 로깅 어드바이저를 구현할 수 있습니다.
이 어드바이저는 요청과 응답을 관찰하기만 하며 수정하지는 않습니다.
이 구현은 비스트리밍 및 스트리밍 시나리오를 모두 지원합니다.

```java
public class SimpleLoggerAdvisor implements CallAdvisor, StreamAdvisor {

	private static final Logger logger = LoggerFactory.getLogger(SimpleLoggerAdvisor.class);

	@Override
	public String getName() { // (1)
		return this.getClass().getSimpleName();
	}

	@Override
	public int getOrder() { // (2)
		return 0;
	}

	@Override
	public ChatClientResponse adviseCall(ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain) {
		logRequest(chatClientRequest);

		ChatClientResponse chatClientResponse = callAdvisorChain.nextCall(chatClientRequest);

		logResponse(chatClientResponse);

		return chatClientResponse;
	}

	@Override
	public Flux<ChatClientResponse> adviseStream(ChatClientRequest chatClientRequest,
			StreamAdvisorChain streamAdvisorChain) {
		logRequest(chatClientRequest);

		Flux<ChatClientResponse> chatClientResponses = streamAdvisorChain.nextStream(chatClientRequest);

		return new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, this::logResponse); // (3)
	}

	private void logRequest(ChatClientRequest request) {
		logger.debug("request: {}", request);
	}

	private void logResponse(ChatClientResponse chatClientResponse) {
		logger.debug("response: {}", chatClientResponse);
	}

}
```

1. 어드바이저에 고유한 이름을 제공합니다.
2. 순서 값을 설정하여 실행 순서를 제어할 수 있습니다. 낮은 값이 먼저 실행됩니다.
3. `MessageAggregator`는 Flux 응답을 단일 ChatClientResponse로 집계하는 유틸리티 클래스입니다.
   이는 스트림의 개별 항목 대신 전체 응답을 관찰하는 로깅이나 기타 처리에 유용할 수 있습니다.
   단, `MessageAggregator`는 읽기 전용 작업이므로 응답을 변경할 수 없습니다.

#### Re-Reading (Re2) 어드바이저 {#_re_reading_re2_advisor}

"[Re-Reading Improves Reasoning in Large Language Models](https://arxiv.org/pdf/2309.06275)" 논문에서는 대규모 언어 모델의 추론 능력을 향상시키는 Re-Reading (Re2)이라는 기법을 소개합니다.
Re2 기법은 다음과 같이 입력 프롬프트를 보강해야 합니다:

```text
{Input_Query}
Read the question again: {Input_Query}
```

사용자의 입력 쿼리에 Re2 기법을 적용하는 어드바이저는 다음과 같이 구현할 수 있습니다:

```java

public class ReReadingAdvisor implements BaseAdvisor {

	private static final String DEFAULT_RE2_ADVISE_TEMPLATE = """
			{re2_input_query}
			Read the question again: {re2_input_query}
			""";

	private final String re2AdviseTemplate;

	private int order = 0;

	public ReReadingAdvisor() {
		this(DEFAULT_RE2_ADVISE_TEMPLATE);
	}

	public ReReadingAdvisor(String re2AdviseTemplate) {
		this.re2AdviseTemplate = re2AdviseTemplate;
	}

	@Override
	public ChatClientRequest before(ChatClientRequest chatClientRequest, AdvisorChain advisorChain) { // (1)
		String augmentedUserText = PromptTemplate.builder()
			.template(this.re2AdviseTemplate)
			.variables(Map.of("re2_input_query", chatClientRequest.prompt().getUserMessage().getText()))
			.build()
			.render();

		return chatClientRequest.mutate()
			.prompt(chatClientRequest.prompt().augmentUserMessage(augmentedUserText))
			.build();
	}

	@Override
	public ChatClientResponse after(ChatClientResponse chatClientResponse, AdvisorChain advisorChain) {
		return chatClientResponse;
	}

	@Override
	public int getOrder() { // (2)
		return this.order;
	}

	public ReReadingAdvisor withOrder(int order) {
		this.order = order;
		return this;
	}

}
```

1. `before` 메서드는 Re-Reading 기법을 적용하여 사용자의 입력 쿼리를 보강합니다.
2. 순서 값을 설정하여 실행 순서를 제어할 수 있습니다. 낮은 값이 먼저 실행됩니다.

#### Spring AI 기본 제공 어드바이저 {#_spring_ai_built_in_advisors}

Spring AI 프레임워크는 AI 상호작용을 향상시키기 위한 몇 가지 기본 제공 어드바이저를 제공합니다. 사용할 수 있는 어드바이저의 개요는 다음과 같습니다:

##### Chat Memory 어드바이저 {#_chat_memory_advisors}

이 어드바이저들은 대화 기록을 채팅 메모리 저장소에서 관리합니다:

- `SessionMemoryAdvisor` 및 `SessionTurnAdvisor` (`SessionAdvisors`를 통해 함께 빌드됨)

  대화를 추가 전용(append-only) 이벤트 로그 형태의 [세션](./session.md)에 유지하고, 해당 세션의 뷰로부터 각 프롬프트를 구성합니다. [ChatClient 연동](./session/chat-client.md)을 참조하세요.

- `MessageChatMemoryAdvisor` (세션 어드바이저 도입으로 인해 2.1.0부터 deprecated되었으며 3.0.0에서 제거 예정)

  메모리를 검색하여 프롬프트에 메시지 컬렉션으로 추가합니다. 이 접근 방식은 대화 기록의 구조를 유지합니다. 모든 AI 모델이 이 방식을 지원하는 것은 아닙니다.

- `VectorStoreChatMemoryAdvisor`

  VectorStore에서 메모리를 검색하여 프롬프트의 시스템 텍스트에 추가합니다. 이 어드바이저는 대규모 데이터셋에서 관련 정보를 효율적으로 검색하고 추출하는 데 유용합니다.

##### Question Answering 어드바이저 {#_question_answering_advisor}

- `QuestionAnswerAdvisor`

  이 어드바이저는 벡터 스토어를 사용하여 질문 답변 기능을 제공하며, Naive RAG(Retrieval-Augmented Generation) 패턴을 구현합니다.

- `RetrievalAugmentationAdvisor`

  `org.springframework.ai.rag` 패키지에 정의된 빌딩 블록을 사용하고 모듈식 RAG 아키텍처(Modular RAG Architecture)를 따르는 일반적인 검색 증강 생성(RAG) 흐름을 구현하는 어드바이저입니다.

##### Reasoning 어드바이저 {#_reasoning_advisor}

- `ReReadingAdvisor`

  입력 단계에서의 이해를 높이기 위해 RE2로 명명된 LLM 추론용 재읽기 전략을 구현합니다.
  논문 기반: [Re-Reading Improves Reasoning in LLMs](https://arxiv.org/pdf/2309.06275).

##### Tool Calling 어드바이저 {#_tool_calling_advisor}

- `ToolCallingAdvisor`

  어드바이저 체인의 일부로서 도구 호출 루프를 처리합니다. 이 어드바이저는 항상 `ChatClient`에 의해 자동 등록되므로(명시적으로 비활성화하지 않는 한), 정적 도구가 구성되지 않은 경우에도 다른 어드바이저가 런타임에 주입한 도구를 지원할 수 있습니다. 모델이 요청한 도구 호출을 실행하고 그 결과를 다시 전송하며, 더 이상 도구 호출이 필요하지 않을 때까지 반복합니다. 두 번째 `ToolCallingAdvisor`가 자동 등록되는 것을 방지하는 마커 인터페이스인 `ToolAdvisor`를 구현합니다.

  전체 문서는 [재귀적 어드바이저 - ToolCallingAdvisor](./advisors-recursive.md#_toolcallingadvisor) 및 [ChatClient - Tool Calling](./chatclient.md#_tool_calling)을 참조하세요.

##### Content Safety 어드바이저 {#_content_safety_advisor}

- `SafeGuardAdvisor`

  모델이 유해하거나 부적절한 콘텐츠를 생성하는 것을 방지하도록 설계된 간단한 어드바이저입니다.

  요청을 차단할 때 모델의 답변 대신 실패 응답을 반환합니다.
  이 응답은 `GuardrailRefusal.FINISH_REASON` 종료 이유로 표시되며, `GuardrailRefusal.isRefusal(chatResponse)`를 통해 일반 답변과 구분할 수 있습니다.
  직접 가드레일 어드바이저를 구현할 때는 `StructuredOutputValidationAdvisor`와 같은 어드바이저가 간섭하지 않도록 `GuardrailRefusal.generation(text)`를 사용하여 거부 응답을 구성해야 합니다.
  `SemanticCacheAdvisor`는 거부 응답을 캐시하지 않습니다.
  메모리 어드바이저는 다른 응답과 마찬가지로 거부 응답을 저장합니다.

  거부 응답은 `entity(…)` 호출자가 요청한 구조화된 출력이 아닙니다.
  따라서 `ChatClient.entity(…)`는 거부 응답이 담긴 `GuardrailRefusalException`을 던집니다.
  거부는 `FILTERED` [종료 이유 카테고리(finish reason category)](./chatclient.md#finish-reason-categories)로 종료되며, 해당 예외는 `ContentFilteredException`이므로 하나의 `catch` 문으로 가드레일의 거부와 제공자(provider)의 안전 중단을 모두 처리할 수 있습니다.
  `responseEntity(…)`는 엔티티가 `null`인 응답을 반환합니다.

  ```java
  try {
      Order order = chatClient.prompt().user(message).call().entity(Order.class);
  }
  catch (GuardrailRefusalException ex) {
      reply(ex.getRefusal()); // 모델 답변 대신 가드레일이 전달한 메시지
  }
  ```

### 스트리밍 vs 비스트리밍 {#_streaming_vs_non_streaming}

![Advisors Streaming vs Non-Streaming Flow](/spring-ai/advisors-non-stream-vs-stream.jpg)

- 비스트리밍 어드바이저는 완전한 요청 및 응답을 처리합니다.
- 스트리밍 어드바이저는 리액티브 프로그래밍 개념(예: 응답을 위한 Flux)을 사용하여 요청과 응답을 지속적인 스트림으로 처리합니다.

```java
@Override
public Flux<ChatClientResponse> adviseStream(ChatClientRequest chatClientRequest, StreamAdvisorChain chain) {

    return  Mono.just(chatClientRequest)
            .publishOn(Schedulers.boundedElastic())
            .map(request -> {
                // 블로킹 및 논블로킹 스레드에서 실행될 수 있습니다.
                // 다음 섹션 이전의 어드바이저 로직
            })
            .flatMapMany(request -> chain.nextStream(request))
            .map(response -> {
                // 다음 섹션 이후의 어드바이저 로직
            });
}
```

### 모범 사례 {#_best_practices}

1. 모듈성을 높이기 위해 어드바이저가 특정 작업에만 집중하도록 유지하세요.
2. 필요한 경우 어드바이저 간에 상태를 공유하기 위해 `adviseContext`를 사용하세요.
3. 유연성을 극대화하려면 어드바이저의 스트리밍 및 비스트리밍 버전을 모두 구현하세요.
4. 적절한 데이터 흐름을 보장하기 위해 체인 내 어드바이저의 순서를 신중하게 고려하세요.

## 주요 API 변경 사항 {#_breaking_api_changes}

### 어드바이저 인터페이스 {#_advisor_interfaces}

- 1.0 M2에서는 별도의 `RequestAdvisor` 및 `ResponseAdvisor` 인터페이스가 있었습니다.

  - `RequestAdvisor`는 `ChatModel.call` 및 `ChatModel.stream` 메서드 이전에 호출되었습니다.
  - `ResponseAdvisor`는 해당 메서드 이후에 호출되었습니다.

- 1.0 M3에서는 이 인터페이스들이 다음으로 대체되었습니다:

  - `CallAroundAdvisor`
  - `StreamAroundAdvisor`

- 이전에 `ResponseAdvisor`의 일부였던 `StreamResponseMode`가 제거되었습니다.
- 1.0.0에서는 다음 인터페이스들이 대체되었습니다:

  - `CallAroundAdvisor` → `CallAdvisor`, `StreamAroundAdvisor` → `StreamAdvisor`, `CallAroundAdvisorChain` → `CallAdvisorChain`, `StreamAroundAdvisorChain` → `StreamAdvisorChain`.
  - `AdvisedRequest` → `ChatClientRequest`, `AdivsedResponse` → `ChatClientResponse`.

### 컨텍스트 맵 처리 {#_context_map_handling}

- 1.0 M2:

  - 컨텍스트 맵이 별도의 메서드 인자였습니다.
  - 맵은 변경 가능(mutable)했으며 체인을 따라 전달되었습니다.

- 1.0 M3:

  - 컨텍스트 맵이 이제 `AdvisedRequest` 및 `AdvisedResponse` 레코드의 일부가 되었습니다.
  - 맵은 불변(immutable)입니다.
  - 컨텍스트를 업데이트하려면 업데이트된 내용으로 수정 불가능한 새 맵을 생성하는 `updateContext` 메서드를 사용하세요.