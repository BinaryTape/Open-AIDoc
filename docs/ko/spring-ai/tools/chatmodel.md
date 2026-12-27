# ChatModel을 사용한 도구 호출(Tool Calling)

`ChatModel`은 채팅 제공자(chat provider)를 위한 저수준(low-level) 인터페이스입니다.
모델에 도구 정의를 전송하고 모델의 응답을 반환하지만, 해당 응답에 포함된 도구 호출을 직접 실행하지는 않습니다. 도구 실행은 호출자(caller)의 몫입니다.

대부분의 애플리케이션에서는 [`ChatClient`](./index.md)를 진입점으로 사용하는 것이 더 좋습니다.
`ChatClient`의 [`ToolCallingAdvisor`](./tool-calling-advisor.md)가 도구 호출 루프를 실행하며 메모리, 검색(retrieval) 및 기타 [어드바이저(advisors)](../advisors/index.md)와 함께 작동합니다.
이 문서는 저수준 API를 직접 사용해야 하는 코드를 위한 안내서입니다.

## `ChatModel`을 직접 사용해야 하는 경우 {#when-to-use}

다음과 같은 경우에 `ChatModel`을 직접 사용합니다.

- 자체적인 루프를 실행하는 워크플로 엔진이나 별도의 에이전트 프레임워크와 같은 자체 오케스트레이터에 도구 호출을 통합할 때
- 독자적인 고수준 API를 갖춘 라이브러리처럼 Spring AI를 기반으로 인프라를 구축할 때

채팅 애플리케이션, 검색, 에이전트 및 어시스턴트의 경우에는 `ChatClient`를 사용하세요.

## 내부 도구 실행 미지원 {#no-internal-tool-execution}

`ChatModel.call(prompt)` 및 `ChatModel.stream(prompt)`는 도구 호출 요청을 실행하지 않고, 해당 요청을 포함한 모델의 응답을 그대로 반환합니다.
도구를 실행하고 모델을 다시 호출하는 방법은 [수동으로 루프 구동하기](#driving-the-loop-manually)를 참조하세요.

::: info
Spring AI 1.x에서는 각 `ChatModel`이 자체 도구 실행 루프를 구동했습니다.
변경된 사항은 [1.x에서 2.0으로 도구 호출 업그레이드하기](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x)를 참조하세요.
:::

## `ChatModel`에 도구 전달하기 {#passing-tools}

도구는 모두 `ToolCallingChatOptions`를 구현하는 각 제공자의 채팅 옵션을 통해 전달됩니다.
`OpenAiChatOptions`, `AnthropicChatOptions`, `OllamaChatOptions`와 같은 제공자별 옵션 클래스를 사용해야 합니다.
채팅 모델은 자신만의 옵션 타입을 기대하며, 일부 모델은 다른 타입을 거부하거나 무시합니다.

`ToolCallbacks.from(…)`을 사용하면 `@Tool` 메서드가 포함된 객체를 콜백으로 변환할 수 있습니다.

### 요청별 도구 설정 {#per-request-tools}

```java
ToolCallback[] tools = ToolCallbacks.from(new DateTimeTools());

OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(tools)
	.build();

ChatResponse response = chatModel.call(new Prompt("What day is tomorrow?", options));
```

모델이 도구를 호출하기로 결정하면 응답에 호출 요청이 포함되며, 이를 직접 실행해야 합니다.

### 기본 도구 설정 {#default-tools}

채팅 모델의 옵션에 설정된 도구는 별도의 옵션이 지정되지 않은 모든 요청에 함께 전달됩니다.

```java
ChatModel chatModel = OpenAiChatModel.builder()
	.options(OpenAiChatOptions.builder()
		.model("gpt-5.4-mini")
		.toolCallbacks(ToolCallbacks.from(new DateTimeTools()))
		.build())
	.build();
```

::: warning
기본 도구는 모든 요청마다 모델에 제공됩니다.
데이터를 수정하거나 기타 위험성이 있는 도구는 기본 도구 대신 요청별로 추가하세요.
:::

### 요청 옵션의 기본 옵션 덮어쓰기 {#override-semantics}

`Prompt`에 옵션이 포함되어 있으면 채팅 모델은 기본 옵션 대신 해당 요청 옵션을 전체적으로 사용합니다.
병합(merge)되는 값은 없습니다. 모델 이름, temperature, 도구 및 도구 컨텍스트(tool context) 모두 요청 옵션에서 가져옵니다.
기본 옵션은 옵션이 없는 `Prompt`에만 적용됩니다.

기본 도구에 도구를 하나 더 추가하여 사용하려면 기본 옵션을 바탕으로 요청 옵션을 빌드하세요.

```java
OpenAiChatOptions defaults = (OpenAiChatOptions) chatModel.getOptions();

List<ToolCallback> tools = new ArrayList<>();
if (defaults.getToolCallbacks() != null) {
	tools.addAll(defaults.getToolCallbacks());
}
tools.add(otherTool);

OpenAiChatOptions options = defaults.mutate()
	.toolCallbacks(tools)
	.build();
```

::: info
OpenAI Responses API 모델은 예외입니다. 요청 옵션이 `OpenAiResponsesChatOptions`가 아닌 경우 기본 옵션과 결합합니다.
`ChatClient` 역시 동작 방식이 다릅니다. 호출별 `.tools(…)`는 `.defaultTools(…)`에 추가됩니다. 자세한 내용은 [도구 정의하기](./defining.md)를 참조하세요.
:::

## 수동으로 루프 구동하기 {#driving-the-loop-manually}

응답에 도구 호출이 포함되어 있으면 도구를 실행하고 그 결과를 바탕으로 모델이 도구 호출 없이 응답할 때까지 다시 모델을 호출합니다.
이것이 바로 `ToolCallingAdvisor`가 `ChatClient`를 위해 실행하는 루프입니다.

### 블로킹(Blocking) 방식 {#blocking-loop}

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(ToolCallbacks.from(new WeatherTools()))
	.build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", options);
ChatResponse response = chatModel.call(prompt);

while (response.hasToolCalls()) {
	ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
	if (result.returnDirect()) {
		break; // 도구 실행 결과가 최종 답변이므로 종료 (Return Direct 참조)
	}
	prompt = new Prompt(result.conversationHistory(), options);
	response = chatModel.call(prompt);
}
```

- `ToolCallingManager`는 도구 호출을 실행합니다.
  Spring Boot는 `DefaultToolCallingManager`를 자동 구성(auto-configure)하며, Spring Boot가 없는 환경에서는 `ToolCallingManager.builder().build()`로 직접 빌드할 수 있습니다.
- `executeToolCalls(prompt, response)`는 모델이 요청한 도구를 실행하고 `ToolExecutionResult`를 반환합니다.
- `result.conversationHistory()`는 프롬프트의 메시지, 모델의 도구 호출 요청 및 도구 실행 결과를 보관합니다.
  이것을 다음 프롬프트의 메시지로 사용합니다.
- `result.returnDirect()`는 호출된 모든 도구가 결과를 직접 반환할 때 `true`가 됩니다. [직접 반환(Return Direct)](#return-direct)을 참조하세요.

### 스트리밍(Streaming) 방식 {#streaming-loop}

`stream()`을 사용할 때는 도구 호출 여부를 확인하기 전에 각 라운드의 청크(chunk)를 `MessageAggregator`로 병합해야 합니다.
청크가 병합되는 동안 Server-Sent Events 엔드포인트 등으로 청크를 전달할 수 있습니다.

```java
Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", options);

while (true) {
	AtomicReference<ChatResponse> aggregated = new AtomicReference<>();
	new MessageAggregator()
		.aggregate(chatModel.stream(prompt).doOnNext(chunk -> forwardToClient(chunk)), aggregated::set)
		.blockLast();

	ChatResponse response = aggregated.get();
	if (!response.hasToolCalls()) {
		break;
	}
	ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
	if (result.returnDirect()) {
		break;
	}
	prompt = new Prompt(result.conversationHistory(), options);
}
```

`ChatClient`와 해당 어드바이저를 사용한 동일한 패턴에 대해서는 [ToolCallingAdvisor: 사용자 제어 스트리밍](./tool-calling-advisor.md#user-controlled-streaming)을 참조하세요.

## 도구 컨텍스트(Tool Context) {#tool-context}

도구 컨텍스트는 테넌트 ID와 같이 모델용이 아닌 데이터를 도구에 전달할 때 사용합니다.
옵션에서 이를 설정할 수 있습니다.

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(ToolCallbacks.from(new CustomerTools()))
	.toolContext(Map.of("tenantId", "acme"))
	.build();

chatModel.call(new Prompt("Tell me about customer 42", options));
```

도구와 마찬가지로, 요청 옵션의 도구 컨텍스트는 기본 설정을 덮어씁니다.
도구에서 컨텍스트를 읽는 방법에 대해서는 [도구 컨텍스트](./reference.md#tool-context)를 참조하세요.

## 직접 반환(Return Direct) {#return-direct}

`executeToolCalls(…)`는 도구의 `returnDirect` 플래그 설정을 준수합니다.
`ToolExecutionResult.returnDirect()`는 해당 라운드에서 호출된 모든 도구의 `returnDirect = true`로 설정된 경우에만 `true`를 반환합니다.
이 경우 도구 실행 결과가 곧 최종 답변이 되며, 다음 모델 호출은 생략합니다.
도구에 이 플래그를 설정하는 방법은 [직접 반환(Return Direct)](./reference.md#return-direct)을 참조하세요.

## 함께 보기 {#see-also}

- [도구 호출(Tool Calling)](./index.md): `ChatClient` 방식
- [`ToolCallingAdvisor`](./tool-calling-advisor.md): `ChatClient`를 위한 루프 실행기
- [1.x에서 2.0으로 도구 호출 업그레이드하기](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x)