---
title: "Advisor 작성하기"
---

# Advisor 작성하기 {#_title}

직접 작성한 어드바이저(Advisor)는 내장 어드바이저와 마찬가지로 등록된 모든 `ChatClient` 호출에 참여합니다.
이 페이지에서는 어드바이저를 작성하는 방법을 설명합니다.
어드바이저 체인, 순서, 컨텍스트를 설명하는 [Advisors](./index.md)를 먼저 읽어보세요.

## 인터페이스 선택하기 {#_choosing_an_interface}

| 인터페이스 | 사용 시점 |
| --- | --- |
| `BaseAdvisor` | 모델 호출 전 요청을 변경/검사하고, 호출 후 응답을 변경/검사할 때 사용합니다. `before(…)` 및 `after(…)`를 구현하면 `BaseAdvisor`가 이를 기반으로 `call()`과 `stream()`을 모두 구현해 줍니다. |
| `CallAdvisor` 및 `StreamAdvisor` | 체인의 나머지 호출에 대한 제어가 필요할 때 사용합니다(예: 체인을 호출하지 않고 자체 응답 반환, 두 번 이상 호출, 스트리밍 응답의 스트림 변환 등). `call()`과 `stream()`을 모두 지원하려면 두 인터페이스를 모두 구현하세요. |

모든 어드바이저는 로그 및 관찰 지표(observation)에 표시되는 이름을 제공하는 `getName()`과 순서를 제공하는 `getOrder()`도 가지고 있습니다.

## 순서 선택하기 {#_choosing_an_order}

순서(order)는 어드바이저가 실행되는 위치를 결정합니다. 자세한 내용은 [순서](./index.md#_order)를 참조하세요.

- `ToolCallingAdvisor.DEFAULT_ORDER`(`HIGHEST_PRECEDENCE + 300`)보다 낮은 순서는 어드바이저를 도구 루프(tool loop) 앞에 배치합니다. 즉, 호출당 한 번 실행되며 최초 요청과 최종 응답만 확인합니다.
- 더 높은 순서는 어드바이저를 도구 루프 내부에 배치합니다. 즉, 각 도구 라운드마다 실행되며 각 중간 요청과 응답을 확인합니다.
- `LOWEST_PRECEDENCE`에 가까운 순서는 모델 호출 바로 옆에 배치합니다.

체인 내의 다른 모든 재귀적 어드바이저(recursive advisor)에도 동일하게 적용됩니다. 재귀적 어드바이저 뒤에 있는 어드바이저는 해당 어드바이저의 매 라운드마다 실행됩니다.

사용자가 여러분의 어드바이저를 다른 어드바이저와 결합할 수 있으므로, 생성자나 빌더를 통해 순서를 변경할 수 있도록 하세요.

## 요청 변경하기: Re-Reading 어드바이저 {#_changing_the_request_a_re_reading_advisor}

[Re-Reading](https://arxiv.org/pdf/2309.06275) 기법은 질문을 반복함으로써 모델의 추론 능력을 향상시킵니다.

```text
{Input_Query}
Read the question again: {Input_Query}
```

`BaseAdvisor`는 `before(…)`에서 이를 적용합니다.

```java
public class ReReadingAdvisor implements BaseAdvisor {

	private static final String TEMPLATE = """
			{query}
			Read the question again: {query}
			""";

	private final int order;

	public ReReadingAdvisor(int order) {
		this.order = order;
	}

	@Override
	public ChatClientRequest before(ChatClientRequest request, AdvisorChain chain) {
		String augmentedText = PromptTemplate.builder()
			.template(TEMPLATE)
			.variables(Map.of("query", request.prompt().getUserMessage().getText()))
			.build()
			.render();
		return request.mutate()
			.prompt(request.prompt().augmentUserMessage(augmentedText))
			.build();
	}

	@Override
	public ChatClientResponse after(ChatClientResponse response, AdvisorChain chain) {
		return response;
	}

	@Override
	public int getOrder() {
		return this.order;
	}
}
```

`BaseAdvisor`는 단순 클래스 이름을 반환하는 `getName()`을 제공합니다.

## 컨텍스트를 통한 상태 공유 {#_sharing_state_through_the_context}

컨텍스트는 요청과 함께 체인을 따라 내려갔다가 응답과 함께 다시 올라오므로, 어드바이저는 `before(…)`에서 요청 컨텍스트에 항목을 추가하고 `after(…)`에서 응답으로부터 이를 읽을 수 있습니다.
다음 어드바이저는 체인의 나머지 부분을 실행하는 데 걸리는 시간을 측정합니다.

```java
public class TimingAdvisor implements BaseAdvisor {

	private static final Logger logger = LoggerFactory.getLogger(TimingAdvisor.class);

	private static final String START = TimingAdvisor.class.getName() + ".start";

	@Override
	public ChatClientRequest before(ChatClientRequest request, AdvisorChain chain) {
		return request.mutate().context(START, System.nanoTime()).build();
	}

	@Override
	public ChatClientResponse after(ChatClientResponse response, AdvisorChain chain) {
		long start = (Long) response.context().get(START);
		logger.info("Model call took {} ms", (System.nanoTime() - start) / 1_000_000);
		return response;
	}

	@Override
	public int getOrder() {
		return Ordered.LOWEST_PRECEDENCE - 1000;
	}
}
```

클래스 이름으로 시작하는 이름과 같이 다른 어드바이저가 실수로 사용하지 않을 키를 사용하세요.
사용자가 `.advisors(a -> a.param(key, value))`로 전달하는 매개변수도 동일한 방식으로 `request.context()`에서 읽을 수 있습니다.

호출 상태는 어드바이저의 필드가 아니라 컨텍스트에 보관하세요.
하나의 어드바이저 인스턴스가 자신이 등록된 `ChatClient`의 모든 호출을 처리하며, 동시에 실행되는 호출들도 함께 처리하기 때문입니다.

루프 내부의 어드바이저가 추가한 항목은 해당 라운드의 나머지 과정(체인을 따라 내려갔다가 다시 올라오는 과정) 동안 존재합니다.
다음 라운드에서는 이 항목에 의존하지 마세요. 재귀적 어드바이저는 매 라운드의 요청을 직접 생성합니다.

## 어드바이저를 멱등적(Repeatable)으로 만들기 {#repeatable-advisors}

어드바이저는 동일한 사용자 요청에 대해 두 번 이상 실행될 수 있습니다. 앞에 위치한 재귀적 어드바이저의 매 라운드마다 실행될 수 있으며, 애플리케이션이 요청을 다시 보낼 때도 다시 실행됩니다.
따라서 한 번 실행된 것과 동일한 결과를 내야 합니다. 자세한 내용은 [Advisors Run More Than Once](./index.md#advisors-repeatable)를 참조하세요.

| 어드바이저의 동작 | 반복 실행 가능하게 유지하는 방법 |
| --- | --- |
| 요청 또는 응답 변경 | 전달받은 요청을 기반으로 변경 사항을 계산하세요. 마지막 메시지가 사용자 메시지라거나 요청에 사용자 메시지가 포함되어 있다고 가정하지 마세요. 도구 루프 내부에서 이후 라운드의 요청은 도구 결과로 끝나며, 라운드 기록을 유지하는 메모리 어드바이저 앞에서는 그 외의 내용이 거의 포함되지 않을 수 있습니다. |
| 타이머 시작이나 호출 횟수 카운트 등 호출당 한 번만 수행해야 하는 작업 | 재귀적 어드바이저보다 앞선 순서(`ToolCallingAdvisor.DEFAULT_ORDER`보다 낮음)를 어드바이저에 부여하세요. |
| 알림 전송이나 저장소 쓰기 등 두 번 발생해서는 안 되는 작업 | 호출 주기보다 오래 유지되는 저장소(예: [session](../memory/session/index.md)의 이벤트)에 작업이 완료되었음을 기록하고, 작업을 수행하기 전에 해당 기록을 확인하세요. 컨텍스트만으로는 충분하지 않습니다. 컨텍스트는 한 라운드에서 다음 라운드로 전달되지 않으며, 애플리케이션이 요청을 다시 보낼 때 사라집니다. |

## 양방향 관찰: 로깅 어드바이저 {#_observing_both_directions_a_logging_advisor}

어드바이저가 스트리밍 호출의 완전한 응답을 필요로 하는 경우, `ChatClientMessageAggregator`를 사용하여 스트림을 집계할 수 있습니다. 이 클래스는 집계된 응답으로 콜백을 호출하면서 청크는 변경 없이 그대로 전달합니다.

```java
public class LoggingAdvisor implements CallAdvisor, StreamAdvisor {

	private static final Logger logger = LoggerFactory.getLogger(LoggingAdvisor.class);

	@Override
	public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
		logger.debug("request: {}", request);
		ChatClientResponse response = chain.nextCall(request);
		logger.debug("response: {}", response);
		return response;
	}

	@Override
	public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
		logger.debug("request: {}", request);
		return new ChatClientMessageAggregator().aggregateChatClientResponse(chain.nextStream(request),
				response -> logger.debug("response: {}", response));
	}

	@Override
	public String getName() {
		return "LoggingAdvisor";
	}

	@Override
	public int getOrder() {
		return 0;
	}
}
```

Spring AI에는 이와 유사한 설정 가능한 어드바이저인 `SimpleLoggerAdvisor`가 포함되어 있습니다. 자세한 내용은 [로깅](../chatclient/advisors.md#_logging)을 참조하세요.

## 모델 없이 응답하기 {#_answering_without_the_model}

`CallAdvisor`는 요청을 차단하는 등의 목적으로 체인의 나머지 부분을 호출하지 않고 응답을 반환할 수 있습니다.
가드레일(Guardrail)은 `ChatClient` 및 다른 어드바이저들이 거부(refusal)로 인식할 수 있도록 `GuardrailRefusal.generation(text)`를 사용하여 응답을 구성해야 합니다. 자세한 내용은 [가드레일](../resilience/guardrails.md)을 참조하세요.

```java
@Override
public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
	if (isBlocked(request.prompt().getUserMessage().getText())) {
		ChatResponse refusal = ChatResponse.builder()
			.generations(List.of(GuardrailRefusal.generation("I can't help with that request.")))
			.build();
		return ChatClientResponse.builder().chatResponse(refusal).context(request.context()).build();
	}
	return chain.nextCall(request);
}
```

이러한 어드바이저는 다른 어드바이저 및 모델보다 먼저 실행되도록 낮은 순서 값을 지정하세요.

## 체인의 나머지 부분 다시 호출하기 {#_calling_the_rest_of_the_chain_again}

어드바이저는 재시도하거나 루프를 도는 등의 목적으로 체인의 나머지 부분을 두 번 이상 호출할 수 있습니다.
이때 `chain.copy(this)`로 생성한, 자신 이후부터 시작하는 체인의 복사본을 호출해야 합니다.
자세한 내용은 [재귀적 어드바이저](./recursive.md)를 참조하세요.

## 스트리밍 {#_streaming}

다음 다이어그램에서 볼 수 있듯이 `BaseAdvisor`가 스트리밍을 대신 처리해 줍니다.

![BaseAdvisor가 before() 및 after()를 실행하는 방식](/spring-ai/spring-ai-advisor-call-stream.svg)

- `before(…)`는 `getScheduler()`가 반환하는 스케줄러(기본값은 `Schedulers.boundedElastic()`)에서 실행되므로 블로킹 작업이 가능합니다.
- `after(…)`는 종료 사유(finish reason)를 포함하는 청크(일반적으로 마지막 청크)에 대해서만 실행됩니다.
  그 외의 모든 청크는 변경 없이 통과합니다.

`StreamAdvisor`를 직접 구현할 때는 청크를 전달하는 스레드를 블로킹하지 마세요.
블로킹 작업은 다른 스케줄러로 옮겨야 합니다.

```java
@Override
public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
	return Mono.just(request)
		.publishOn(Schedulers.boundedElastic())
		.map(this::augment) // 데이터베이스 조회 등 블로킹 작업 가능
		.flatMapMany(chain::nextStream)
		.map(this::inspect); // 매 청크마다 실행됨
}
```

## 모범 사례 {#_best_practices}

- 각 어드바이저에는 하나의 작업만 부여하고, 체인에서 여러 어드바이저를 결합하세요.
- 도구 루프 및 메모리와의 상대적 관계를 고려하여 신중하게 순서를 선택하고, 사용자가 순서를 변경할 수 있도록 허용하세요.
- `call()`과 `stream()`을 모두 지원하거나, 어드바이저가 둘 중 어느 것을 지원하는지 문서화하세요.
- 다른 어드바이저와 충돌하지 않는 키를 사용하여 컨텍스트를 통해 상태를 공유하고, 어드바이저 필드에는 호출 상태를 저장하지 마세요.
- 어드바이저를 멱등적(repeatable)으로 만드세요. 루프의 매 라운드마다 실행될 수 있으며, 애플리케이션이 요청을 다시 보낼 때도 다시 실행될 수 있습니다.
- 어드바이저가 요청을 차단할 때는 `GuardrailRefusal`로 생성된 거부 응답을 반환하세요.