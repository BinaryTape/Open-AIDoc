---
title: "ChatModel 툴 호출"
---

# ChatModel 툴 호출 {#_title}

`ChatModel`은 챗 공급자(chat provider)에 대한 저수준(low-level) 요청/응답 인터페이스입니다. 툴 정의를 받아 모델로 전송하고 모델의 응답을 반환합니다. 해당 응답에 포함된 툴 호출은 자동으로 실행되지 ***않으며***, 이는 호출자의 책임입니다.

대부분의 애플리케이션에서는 [`ChatClient`](./tools.md)를 사용하는 것을 권장합니다. [`ToolCallingAdvisor`](./tool-calling-advisor.md)를 통해 툴 호출 루프를 처리하고, 메모리 및 관찰 가능성(observability) 어드바이저와 결합되며, 자동 설정 확장 포인트를 지원하기 때문입니다. 이 문서는 의도적으로 하위 수준의 방식을 사용하고자 하는 사용자를 위한 것입니다.

## `ChatModel`을 직접 사용하는 경우 {#when-to-use}

다음과 같은 경우에 `ChatModel`을 사용하는 것이 적합합니다:

- 어드바이저 체인을 사용하고 싶지 않은 경우 (메모리 어드바이저, 관찰 가능성 어드바이저, `ToolCallingAdvisor` 미사용).
- 자체적인 루프를 보유한 커스텀 오케스트레이터(도메인 특화 워크플로 엔진, 비 Spring 에이전트 프레임워크)에 툴 호출을 통합하는 경우.
- Spring AI 위에 자체 인프라를 구축하는 경우 (예: 커스텀 `ChatClient` 구현체 또는 자체 고수준 API를 노출하는 라이브러리).

그 외의 모든 경우(채팅 애플리케이션, RAG, 에이전트 워크플로, 툴 사용 빈도가 높은 어시스턴트 등)에는 `ChatClient`를 사용하세요.

## 내부 툴 실행 없음 {#no-internal-tool-execution}

`ChatModel`은 툴 호출을 실행하지 않습니다. `ChatModel.call(prompt)` 및 `ChatModel.stream(prompt)`은 툴 호출 요청을 포함한 모델의 원시 응답을 그대로 반환할 뿐 실행하지는 않습니다. 요청된 툴을 실행하고 모델을 다시 호출하는 것은 호출자의 책임입니다. 자세한 내용은 [수동으로 루프 구동하기](#driving-the-loop-manually)를 참조하세요.

::: info
각 `ChatModel`이 자체 내부 툴 실행 루프를 실행하던 Spring AI 1.x를 사용하다 오셨다면, 변경 사항과 마이그레이션 방법은 [1.x에서 2.0으로 툴 호출 업그레이드하기](../../upgrade-notes.md#tool-calling-1x-to-2x)를 참조하세요.
:::

## `ChatModel`에 툴 전달하기 {#passing-tools}

툴은 `ToolCallingChatOptions.toolCallbacks(…)`를 통해 전달됩니다. 이 옵션은 `List<ToolCallback>` 또는 `ToolCallback[]`을 허용합니다. `@Tool` 어노테이션이 지정된 객체를 콜백으로 변환하려면 `ToolCallbacks.from(…)`을 사용하세요.

### 요청별 툴 설정 {#per-request-tools}

```java
ChatModel chatModel = ...
ToolCallback[] tools = ToolCallbacks.from(new DateTimeTools());

ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What day is tomorrow?", chatOptions);
ChatResponse response = chatModel.call(prompt);
```

이렇게 하면 툴 정의가 모델로 전송됩니다. 모델이 툴을 호출하기로 결정하면 응답에 호출 요청이 포함되며, 이를 직접 실행해야 합니다([수동으로 루프 구동하기](#driving-the-loop-manually) 참조).

### 기본 툴 (모델에 구성됨) {#default-tools}

일부 `ChatModel` 빌더는 기본 옵션을 허용합니다. 기본 옵션에 설정된 툴은 재정의(override)되지 않는 한 모든 요청에 적용됩니다:

```java
ToolCallback[] dateTimeTools = ToolCallbacks.from(new DateTimeTools());

ChatModel chatModel = OllamaChatModel.builder()
    .ollamaApi(OllamaApi.builder().build())
    .options(ToolCallingChatOptions.builder()
        .toolCallbacks(dateTimeTools)
        .build())
    .build();
```

::: warning
기본 툴은 이 `ChatModel` 인스턴스를 통해 발행되는 모든 요청마다 모델로 전송됩니다. 항상 사용 가능해야 하는 툴에는 편리하지만 위험할 수도 있습니다. 위험 수준이 높거나 파괴적인 툴은 일반적으로 기본값이 아니라 요청별로 추가해야 합니다.
:::

### 재정의 동작 방식 {#override-semantics}

`ChatModel`의 기본 옵션과 요청별 옵션 모두에 툴이 설정되어 있는 경우, ***요청별 툴 목록이 기본값을 완전히 대체합니다***:

```java
ChatModel chatModel = OllamaChatModel.builder()
    .options(ToolCallingChatOptions.builder()
        .toolCallbacks(defaultTools)  // 5개의 기본 툴
        .build())
    .build();

ChatOptions runtimeOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(otherTool)          // 1개의 툴
    .build();

ChatResponse response = chatModel.call(new Prompt("...", runtimeOptions));
// 모델에는 otherTool만 보입니다 — defaultTools는 덧붙여진 것이 아니라 대체되었습니다.
```

단일 요청에서 기본 툴에 추가 툴을 함께 사용하려면 런타임 옵션에 기본 툴을 명시적으로 포함해야 합니다:

```java
List<ToolCallback> combined = new ArrayList<>(Arrays.asList(defaultTools));
combined.add(otherTool);

ChatOptions runtimeOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(combined)
    .build();
```

::: info
이 재정의 동작은 `ChatModel` API에만 해당됩니다. `ChatClient`를 사용할 때 호출별 `.tools(…)`는 `.defaultTools(…)`에 ***추가(append)***되며, 두 계층이 자연스럽게 결합됩니다. 자세한 내용은 [ChatClient에 툴 전달하기](./tools.md#passing-tools)를 참조하세요.
:::

## 수동으로 루프 구동하기 {#driving-the-loop-manually}

모델이 툴 호출이 포함된 응답을 반환하면 사용자가 툴을 실행하고 그 결과를 바탕으로 모델을 다시 호출합니다. 이것이 바로 `ToolCallingAdvisor`가 `ChatClient`를 위해 자동으로 실행해 주는 루프입니다. `ChatModel`에서는 이를 직접 작성해야 합니다.

### 블로킹 방식 {#blocking-loop}

```java
ChatModel chatModel = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", chatOptions);
ChatResponse response = chatModel.call(prompt);

while (response.hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);

    if (result.returnDirect()) {
        // 툴의 returnDirect=true인 경우 — 모델로 다시 보내지 않고 루프를 빠져나옴
        return result.conversationHistory();
    }

    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatModel.call(prompt);
}

String finalAnswer = response.getResult().getOutput().getText();
```

주요 구성 요소:

- `ToolCallingManager` — 툴 호출을 실행합니다. 기본값인 `DefaultToolCallingManager`는 Spring Boot에 의해 자동 구성됩니다. 자동 구성을 사용하지 않는 경우 `ToolCallingManager.builder().build()`로 직접 빌드할 수 있습니다.
- `response.hasToolCalls()` — 모델이 하나 이상의 툴을 요청한 경우 `true`입니다.
- `toolCallingManager.executeToolCalls(prompt, response)` — 요청된 각 툴을 찾아 실행하고 업데이트된 대화 기록이 포함된 `ToolExecutionResult`를 반환합니다.
- `result.returnDirect()` — 호출된 ***모든*** 툴의 `returnDirect = true`인 경우 `true`입니다. 자세한 내용은 [Return Direct](#return-direct)를 참조하세요.
- `result.conversationHistory()` — 기존 메시지에 어시스턴트의 툴 호출 요청과 툴 응답이 추가된 목록입니다. 다음 프롬프트의 메시지로 사용합니다.

### 스트리밍 방식 {#streaming-loop}

스트리밍 변형에서는 툴 호출 여부를 확인하기 전에 `ChatClientMessageAggregator`를 통해 각 반복(iteration)의 청크(chunk)를 집계합니다. 집계하는 동안 원시 청크 스트림을 다운스트림 구독자(예: SSE 엔드포인트)로 전달할 수 있습니다:

```java
ChatModel chatModel = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", chatOptions);

while (true) {
    AtomicReference<ChatResponse> aggregated = new AtomicReference<>();

    new MessageAggregator().aggregate(
        chatModel.stream(prompt).doOnNext(chunk -> forwardToSse(chunk)),
        aggregated::set
    ).blockLast();

    ChatResponse response = aggregated.get();
    if (!response.hasToolCalls()) {
        break;
    }

    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
    if (result.returnDirect()) {
        break;
    }
    prompt = new Prompt(result.conversationHistory(), chatOptions);
}
```

완전한 어드바이저 구성을 지원하는 `ChatClient` 기반 스트리밍에 대해서는 [ToolCallingAdvisor: 사용자 제어 스트리밍](./tool-calling-advisor.md#user-controlled-streaming)을 참조하세요.

## 툴 컨텍스트 {#tool-context}

툴 컨텍스트(툴 메서드로 전달되는 비모델 데이터)는 `ChatClient`에서와 마찬가지로 `ChatModel`에서도 동일하게 작동합니다. `ToolCallingChatOptions`를 통해 설정할 수 있습니다:

```java
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new CustomerTools()))
    .toolContext(Map.of("tenantId", "acme"))
    .build();

Prompt prompt = new Prompt("Tell me about customer 42", chatOptions);
chatModel.call(prompt);
```

기본 `toolContext`와 런타임 `toolContext`가 모두 설정되어 있는 경우, 결과 컨텍스트는 둘의 ***병합(merge)*** 결과가 됩니다(대체되는 `toolCallbacks`와 다름). 일치하는 키에 대해서는 런타임 항목이 기본값보다 우선합니다.

툴 측 API에 대한 자세한 내용은 [툴 컨텍스트](./tools.md#tool-context)를 참조하세요.

## Return Direct {#return-direct}

`returnDirect` 플래그는 `ToolCallingManager.executeToolCalls(…)`에 의해 반영됩니다. 실행 후 `ToolExecutionResult.returnDirect()`를 확인하세요:

```java
ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);

if (result.returnDirect()) {
    // 다음 모델 호출을 건너뛰고 — 툴 결과를 호출자에게 반환
    return result.conversationHistory();
}
```

모델이 단일 반복에서 여러 툴 호출을 요청한 경우, 호출된 ***모든*** 툴의 `returnDirect = true`인 경우에만 `returnDirect()`가 `true`가 됩니다. 툴에서 플래그를 선언하는 방법은 [Return Direct](./tools.md#return-direct)를 참조하세요.

## 참고 항목 {#see-also}

- [툴 호출](./tools.md) — 권장되는 `ChatClient` 기반 경로
- [`ToolCallingAdvisor`](./tool-calling-advisor.md) — `ChatClient`의 루프를 실행하는 어드바이저
- [ChatClient를 사용한 사용자 제어 스트리밍](./tool-calling-advisor.md#user-controlled-streaming) — 어드바이저 체인을 유지하는 유사한 패턴
- [1.x에서 2.0으로 툴 호출 업그레이드하기](../../upgrade-notes.md#tool-calling-1x-to-2x)