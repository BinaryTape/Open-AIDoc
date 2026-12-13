# ToolCallingAdvisor

`ToolCallingAdvisor`는 Spring AI 2.0에서 도구 실행 수명 주기를 담당하는 재귀적 어드바이저(recursive advisor)입니다. `DefaultChatClient`에 의해 자동으로 등록되며, 모델이 도구 호출(tool call)이 없는 응답을 생성할 때까지 요청/응답 루프를 구동합니다.

이 문서는 빌더 API, 구성 옵션, 훅(hook) 메서드 및 확장 패턴에 대한 레퍼런스입니다. 루프에 대한 개념적 개요는 [도구 호출 루프(The Tool Calling Loop)](./tools.md#the-tool-calling-loop)를 참조하세요. 더 광범위한 재귀적 어드바이저 패턴에 대해서는 [재귀적 어드바이저(Recursive Advisors)](../advisors-recursive.md)를 참조하세요.

## 개요 {#overview}

`ToolCallingAdvisor`는 `CallAdvisor`와 `StreamAdvisor`뿐만 아니라 `ToolAdvisor` 마커 인터페이스도 구현합니다. `DefaultChatClient`는 이 마커 인터페이스를 사용하여 체인에 정확히 하나의 도구 어드바이저만 존재하도록 강제합니다. 자세한 내용은 [단일 ToolAdvisor 불변식(Single-ToolAdvisor Invariant)](#single-tooladvisor-invariant)을 참조하세요.

기본 `ToolCallingAdvisor.DEFAULT_ORDER`는 `Ordered.HIGHEST_PRECEDENCE + 300`입니다. 이는 기본 `MessageChatMemoryAdvisor`의 순서(`HIGHEST_PRECEDENCE + 200`)보다 높기 때문에, 기본적으로 메모리 어드바이저가 도구 루프 ***외부(outside)***에 배치됩니다. 자세한 내용은 [메모리와 도구 루프(Memory and the Tool Loop)](./tools.md#memory-and-the-tool-loop)를 참조하세요.

::: info
`MessageChatMemoryAdvisor` 및 `ChatMemory` API는 2.1.0부터 deprecated되었으며 3.0.0에서 제거될 예정입니다. 대신 [세션 메모리(session memory)](../session.md)를 사용하세요. 자세한 내용은 [세션 메모리로 마이그레이션](../chat-memory.md#chat-memory-migration)을 참조하세요.
:::

## 빌더 {#builder}

`ToolCallingAdvisor.builder()`를 통해 `ToolCallingAdvisor`를 생성합니다:

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .toolCallingManager(toolCallingManager)
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(toolCallingAdvisor)
    .build();
```

::: info
대부분의 애플리케이션은 `ToolCallingAdvisor`를 직접 생성하지 않습니다. `DefaultChatClient`가 적절한 기본값을 사용하여 자동으로 등록하기 때문입니다. 기본값이 아닌 설정이 필요하거나 커스텀 하위 클래스로 교체하려는 경우에만 수동으로 생성하세요.
:::

### 빌더 옵션 {#builder-options}

| 옵션 | 설명 | 기본값 |
| --- | --- | --- |
| `toolCallingManager(ToolCallingManager)` | 도구 호출을 실행하는 데 사용되는 `ToolCallingManager` 인스턴스입니다. | 자동 빌드된 인스턴스 |
| `toolExecutionEligibilityChecker(ToolExecutionEligibilityChecker)` | 모델 응답이 또 다른 도구 호출 반복을 트리거해야 하는지 여부를 결정하는 조건자(Predicate)입니다. 기본값은 `chatResponse.hasToolCalls()`를 검사합니다. 공급자별(provider-specific) 중지 이유 로직을 적용하려면 재정의하세요(예: 도구 호출 존재 여부 외에도 finish-reason 필드 확인). | `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()` |
| `advisorOrder(int)` | 체인에서 어드바이저가 적용되는 순서입니다. `BaseAdvisor.HIGHEST_PRECEDENCE`와 `BaseAdvisor.LOWEST_PRECEDENCE` 사이의 값이어야 합니다. 다른 어드바이저가 루프 내부에서 실행될지 외부에서 실행될지를 결정합니다. | `HIGHEST_PRECEDENCE + 300` |
| `conversationHistoryEnabled(boolean)` | 어드바이저가 반복(iteration) 전반에 걸쳐 내부적으로 대화 기록을 유지할지 여부입니다. `true`(기본값)인 경우, 루프 내부의 각 LLM 호출은 어드바이저 자체가 관리하는 이전 도구 호출 및 응답의 전체 기록을 수신합니다. `false`인 경우 어드바이저는 최신 메시지만 전달합니다. 이는 루프 내부의 `MemoryAdvisor`가 기록 관리를 인계받을 때 유용합니다. | `true` |
| `disableInternalConversationHistory()` | `conversationHistoryEnabled(false)`의 단축 메서드입니다. | — |

### `ToolExecutionEligibilityChecker` {#checker}

`ToolExecutionEligibilityChecker`는 함수형 인터페이스입니다:

```java
@FunctionalInterface
public interface ToolExecutionEligibilityChecker {
    boolean isToolCallResponse(@Nullable ChatResponse chatResponse);
}
```

기본 체커는 응답에 도구 호출이 포함되어 있을 때마다 다음 반복을 실행합니다. 공급자별 특정 동작이 필요한 경우 이를 재정의하세요:

```java
ToolExecutionEligibilityChecker strictChecker = response ->
    response != null
        && response.hasToolCalls()
        && "tool_calls".equals(response.getMetadata().getFinishReason());

var advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(strictChecker)
    .build();
```

### 대화 기록 동작 방식 {#conversation-history}

기본적으로 `ToolCallingAdvisor`는 루프 내에서 전체 대화 기록(사용자 메시지, 모델 응답, 도구 호출 요청, 도구 응답)을 유지합니다. 이후의 각 반복마다 모델에 전체 기록을 전송합니다.

메모리가 루프 ***외부***에 위치할 때는 외부 메모리 어드바이저가 최종 사용자/어시스턴트 간의 상호작용만 확인하므로 이것이 올바른 동작 방식입니다. 반복별 기록은 `ToolCallingAdvisor`의 내부적인 관심사이기 때문입니다.

다음과 같은 경우 `disableInternalConversationHistory()`를 설정하세요:

- 루프 ***내부***에 `MemoryAdvisor`를 배치하는 경우(각 반복별 기록을 직접 관리함).
- 루프를 직접 구동하며 최신 메시지만 전달하고자 하는 경우.

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()  // 루프 내부의 메모리 어드바이저가 기록을 처리함
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // 루프 내부
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor, toolCallingAdvisor)
    .build();
```

::: tip
자동 등록된 `ToolCallingAdvisor`를 사용하는 경우, `DefaultChatClient`가 루프 내부에 배치된 `MemoryAdvisor`를 감지하여 내부 기록을 자동으로 비활성화하므로 직접 `disableInternalConversationHistory()`를 호출할 필요가 없습니다. 수동 호출은 `ToolCallingAdvisor`를 직접 생성할 때만 필요합니다. 자세한 내용은 [메모리: 루프 내부(Memory: Inside the Loop)](./tools.md#inside-the-loop)를 참조하세요.
:::

## 훅 메서드 {#hooks}

`ToolCallingAdvisor`는 루프의 명확히 정의된 지점에서 protected 훅 메서드를 제공합니다. 하위 클래스는 루프 자체를 다시 구현하지 않고도 이러한 훅을 재정의하여 동작을 커스터마이즈할 수 있습니다.

동기 호출(call, 블로킹) 경로와 스트림(stream, 리액티브) 경로를 위한 두 가지 병렬 제품군이 있습니다. 커스텀 하위 클래스는 두 모드를 모두 처리할 수 있도록 해당하는 쌍을 재정의해야 합니다.

### 호출 경로 훅(Call-Path Hooks) {#call-hooks}

```java
protected ChatClientRequest doInitializeLoop(
        ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

protected ChatClientRequest doBeforeCall(
        ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

protected ChatClientResponse doAfterCall(
        ChatClientResponse chatClientResponse, CallAdvisorChain callAdvisorChain);

protected ChatClientResponse doFinalizeLoop(
        ChatClientResponse chatClientResponse, CallAdvisorChain callAdvisorChain);

protected List<Message> doGetNextInstructionsForToolCall(
        ChatClientRequest chatClientRequest,
        ChatClientResponse chatClientResponse,
        ToolExecutionResult toolExecutionResult);
```

| 훅 | 실행 시점 및 용도 |
| --- | --- |
| `doInitializeLoop` | 첫 번째 반복 전에 한 번 실행됩니다. 세션 범위의 상태(인덱스, 캐시, 보강된 프롬프트 등)를 설정하는 데 사용합니다. |
| `doBeforeCall` | 각 반복 전에 실행됩니다. 도구를 주입하거나 제거하고, 옵션을 변경하거나, 반복별 컨텍스트를 추가하는 데 사용합니다. 반환된 요청이 모델로 전송됩니다. |
| `doAfterCall` | 각 반복의 모델 응답 후에 실행됩니다. 반복별 관측값을 기록하거나 루프가 계속 진행될지 결정하기 전에 응답을 변환하는 데 사용합니다. |
| `doFinalizeLoop` | 루프가 종료된 후 한 번 실행됩니다. 집계된 메트릭을 발행하거나, 세션 상태를 정리하거나, 최종 변환을 적용하는 데 사용합니다. |
| `doGetNextInstructionsForToolCall` | 다음 반복에서 모델로 전송할 메시지를 결정합니다. 기본 동작은 `conversationHistoryEnabled`에 따라 달라집니다. `true`인 경우 전체 대화 기록을 반환하고, `false`인 경우 시스템 메시지와 최신 도구 응답만 반환합니다. 이는 체인의 나머지 부분으로 전달되는 내용에만 영향을 줍니다. [도구 호출 제한(tool call limits)](./tools.md#tool-call-limits)은 이 설정과 관계없이 항상 현재 턴의 전체 기록을 기준으로 평가됩니다. |

### 스트림 경로 훅(Stream-Path Hooks) {#stream-hooks}

```java
protected ChatClientRequest doInitializeLoopStream(
        ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

protected ChatClientRequest doBeforeStream(
        ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

protected ChatClientResponse doAfterStream(
        ChatClientResponse chatClientResponse, StreamAdvisorChain streamAdvisorChain);

protected Flux<ChatClientResponse> doFinalizeLoopStream(
        Flux<ChatClientResponse> chatClientResponseFlux, StreamAdvisorChain streamAdvisorChain);

protected List<Message> doGetNextInstructionsForToolCallStream(
        ChatClientRequest chatClientRequest,
        ChatClientResponse chatClientResponse,
        ToolExecutionResult toolExecutionResult);
```

스트림 변형은 호출 변형과 동일한 시맨틱을 따릅니다. `doAfterStream`은 해당 반복의 청크 전체에서 집계된 응답에 대해 작동하며, `doFinalizeLoopStream`은 전체 출력 `Flux`를 변환할 수 있습니다.

### 하위 클래스 예제 {#subclass-example}

`ToolSearchToolCallingAdvisor`는 `ToolCallingAdvisor` 하위 클래스의 구체적인 예입니다. 이 클래스는 `doInitializeLoop` 및 `doInitializeLoopStream`을 재정의하여 세션 시작 시 도구 세트를 인덱싱하고 시스템 메시지를 보강하며, `doBeforeCall` 및 `doBeforeStream`을 재정의하여 각 반복마다 지금까지 검색된 도구만 주입합니다. 루프의 나머지 부분은 기본 클래스에서 상속받습니다.

```java
public class MyAuditingToolCallingAdvisor extends ToolCallingAdvisor {

    private final AuditService audit;

    @Override
    protected ChatClientResponse doAfterCall(
            ChatClientResponse response, CallAdvisorChain chain) {
        var toolCalls = response.chatResponse().getResult().getOutput().getToolCalls();
        for (var call : toolCalls) {
            audit.recordIntent(call.name(), call.arguments());
        }
        return response;
    }

    public static Builder<?> builder() {
        return new Builder<>();
    }

    public static class Builder<T extends Builder<T>> extends ToolCallingAdvisor.Builder<T> {

        private AuditService audit;

        public T audit(AuditService audit) {
            this.audit = audit;
            return self();
        }

        @Override
        public MyAuditingToolCallingAdvisor build() {
            // protected getter를 통해 ToolCallingAdvisor.Builder로부터 상속된 필드를 사용합니다.
            return new MyAuditingToolCallingAdvisor(
                getToolCallingManager(),
                getToolExecutionEligibilityChecker(),
                getAdvisorOrder(),
                isConversationHistoryEnabled(),
                audit);
        }
    }
}
```

자기 참조 제네릭 패턴(`Builder<T extends Builder<T>>`)을 사용하면 하위 클래스 빌더가 하위 클래스 타입을 유지하면서 상속된 setter를 체이닝할 수 있습니다. 호출별 조정을 위해 `DefaultChatClient`에서 사용하는 복사 시맨틱을 지원해야 하는 경우 `newCopy()` 및 `copy()`를 재정의하세요.

## 단일 `ToolAdvisor` 불변식 {#single-tooladvisor-invariant}

`ToolAdvisor`는 마커 인터페이스입니다. `DefaultChatClient`는 이를 사용하여 주어진 어드바이저 체인에 정확히 하나의 도구 어드바이저만 존재하도록 강제합니다. 이 불변식은 두 개의 도구 호출 어드바이저가 중첩되어 발생할 수 있는 미묘한 이중 실행 버그를 방지합니다.

실질적으로는 다음과 같습니다:

- 자동으로 등록된 `ToolCallingAdvisor`가 이 하나의 어드바이저로 간주됩니다.
- `ToolAdvisor`를 구현하는 두 번째 어드바이저(예: 커스텀 하위 클래스)를 등록하면, `DefaultChatClient`는 기본 등록을 건너뛰고 사용자의 어드바이저를 사용하므로 불변식이 유지됩니다.
- `ToolAdvisor`를 구현하는 커스텀 어드바이저를 동시에 두 개 등록하면 명확한 오류와 함께 체인 생성이 즉시 실패(fail-fast)합니다.

Spring Boot 애플리케이션에서 기본값을 교체하려면 자동 구성을 통해 하위 클래스를 등록하세요. 자세한 내용은 [커스텀 ToolAdvisor: 자동 구성 통합(Custom ToolAdvisor: Auto-Configuration Integration)](./tools.md#custom-tool-advisor-autoconfig)을 참조하세요.

## 사용자 제어 스트리밍 {#user-controlled-streaming}

[사용자 제어 도구 실행(User-controlled tool execution)](./tools.md#user-controlled-tool-execution)에서 블로킹 변형을 다루며, 이 섹션에서는 스트리밍을 다룹니다.

`.stream()`을 사용하여 수동으로 루프를 구동할 때 각 반복은 청크 `Flux`를 생성합니다. `ChatClientMessageAggregator`를 사용하여 도구 호출 감지를 위해 청크를 집계하는 동시에, 원시 스트림을 다운스트림 구독자(예: SSE 엔드포인트)로 계속 전달할 수 있습니다:

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

AtomicReference<ChatClientResponse> ref = new AtomicReference<>();

new ChatClientMessageAggregator().aggregateChatClientResponse(
    chatClient.prompt()
        .messages(prompt.getInstructions())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .stream()
        .chatClientResponse()
        .doOnNext(chunk -> forwardToSse(chunk)),  // 부가 채널 방출(side-channel emission)
    ref::set
).blockLast();

ChatClientResponse response = ref.get();

while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);

    AtomicReference<ChatClientResponse> nextRef = new AtomicReference<>();
    new ChatClientMessageAggregator().aggregateChatClientResponse(
        chatClient.prompt()
            .messages(result.conversationHistory())
            .options(chatOptions)
            .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
            .stream()
            .chatClientResponse()
            .doOnNext(chunk -> forwardToSse(chunk)),
        nextRef::set
    ).blockLast();

    response = nextRef.get();
}
```

이 패턴은 장황합니다. 대부분의 경우에는 [루프 내부에 커스텀 어드바이저 배치](#observing-the-tool-calling-loop)를 선호하는 것이 좋습니다. 프레임워크의 루프는 유지하면서 청크 스트림만 가로챌 수 있기 때문입니다.

## 도구 호출 루프 관찰하기 {#observing-the-tool-calling-loop}

중간 진행 상황을 UI로 스트리밍하거나, 도구 호출 이벤트를 감사 로그로 전달하거나, 반복별 메트릭을 기록하는 등의 대부분의 관찰 사용 사례에서는 자동 등록을 비활성화하거나 루프를 직접 구동할 필요가 없습니다. `ToolCallingAdvisor.DEFAULT_ORDER`보다 큰 순서(order)를 지정하여 커스텀 어드바이저를 루프 ***내부***에 배치하세요:

```java
public class ToolCallObservingAdvisor implements CallAdvisor, StreamAdvisor {

    private final Consumer<ChatClientResponse> observer;

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 400;  // ToolCallingAdvisor(순서 300) 내부
    }

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
        // 각 반복의 요청에는 이전 반복의 ToolResponseMessages가 포함됩니다.
        request.prompt().getInstructions().forEach(msg -> log.debug("Message: {}", msg));
        ChatClientResponse response = chain.nextCall(request);
        observer.accept(response);
        return response;
    }

    @Override
    public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
        // 도구 호출 요청 청크를 포함한 모든 청크를 관찰합니다.
        return chain.nextStream(request).doOnNext(observer);
    }
}
```

자동 등록된 `ToolCallingAdvisor`와 함께 관찰 어드바이저를 등록합니다:

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(new ToolCallObservingAdvisor(chunk -> forwardToSse(chunk)))
    .build();

String response = chatClient.prompt()
    .user("What is the weather in Amsterdam and Paris?")
    .tools(new WeatherTools())
    .call()
    .content();
```

`ToolCallObservingAdvisor`는 매 반복마다 실행됩니다. `ToolCallingAdvisor`가 반환 스트림에서 도구 호출 청크를 필터링하여 제외하므로 메인 호출자는 도구 호출 청크를 받지 않습니다.
스트리밍 호출자는 도구 호출 자체가 아닌 도구 호출 인자 델타(deltas)는 계속 수신합니다([도구 호출 인자 스트리밍](./tools.md#streaming-tool-call-arguments) 참조).

## 직접 반환(Return Direct) {#return-direct}

도구의 `ToolMetadata`에 `returnDirect = true`가 설정되어 있는 경우, `ToolCallingAdvisor`는 다음과 같이 동작합니다:

1. 도구 호출을 평소대로 실행합니다.
2. `ToolExecutionResult`에서 `returnDirect` 플래그를 감지합니다.
3. 루프를 빠져나옵니다.
4. 생성 콘텐츠(generation content)가 도구의 출력인 `ChatResponse` 형태로 호출자에게 도구 실행 결과를 직접 반환합니다.

모델은 도구 결과를 전혀 보지 못하며, 왕복(round-trip)이 생략됩니다. 이는 도구의 출력이 최종 답변인 경우(예: RAG 검색)나 도구가 에이전트의 추론 루프를 종료해야 할 때 유용합니다.

::: info
모델이 단일 반복에서 여러 도구 호출을 요청하는 경우, 호출된 ***모든*** 도구에 `returnDirect = true`가 설정되어 있을 때만 `returnDirect`가 적용됩니다. 그렇지 않은 경우 결과가 모델로 다시 전송되고 루프가 계속됩니다. 도구 정의에서 플래그를 선언하는 방법은 [직접 반환(Return Direct)](./tools.md#return-direct)을 참조하세요.
:::

## 승인을 위한 일시 중지 {#pausing-for-confirmation}

`ToolCallingManager`가 `ToolCallConfirmationRequiredException`을 발생시켜 도구 호출에 사람의 승인이 필요함을 알리면, `ToolCallingAdvisor`는 응답의 어떤 호출도 실행하지 않고 루프를 중지합니다.
그리고 결정 대기 중인 호출의 키를 응답 메타데이터의 `ToolCallDecisions.AWAITING_DECISION_METADATA_KEY` 아래에 포함하여 호출자에게 응답을 반환합니다.
스트리밍 시에는 마지막 청크에 도구 호출과 키가 전달되며, 응답의 finish reason이 유지됩니다.

루프가 일시 중지되어 있는 동안 어드바이저는 아무런 상태도 유지하지 않습니다.
애플리케이션은 `ToolCallingManager`를 통해 결정을 처리하고 도구 결과를 다음 요청으로 전송하여 새로운 루프를 시작합니다.
어떤 호출에 승인이 필요한지는 어드바이저가 아니라 매니저에서 구성됩니다.
자세한 내용은 [도구 호출 승인(Tool Call Confirmation)](./tool-call-confirmation.md)을 참조하세요.

## 자동 등록 비활성화 {#opting-out}

자동 구성된 `ChatClient`의 모든 호출에 대해 `ToolCallingAdvisor` 자동 등록을 전역적으로 비활성화하려면:

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

단일 호출에 대해서만 비활성화하려면:

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

자동 등록을 끄면 `.tools(…)`를 통해 전달된 도구가 모델로 전송되지만, 응답의 도구 호출은 자동으로 실행되지 ***않습니다***. 이때는 [사용자 제어 모드](./tools.md#user-controlled-tool-execution)로 동작하게 됩니다.

## 관련 항목 {#see-also}

- [도구 호출: 도구 호출 루프(The Tool Calling Loop)](./tools.md#the-tool-calling-loop) — 개념적 개요
- [도구 호출: 메모리와 도구 루프(Memory and the Tool Loop)](./tools.md#memory-and-the-tool-loop) — 내부/외부 순서 지정
- [도구 호출: 루프 확장하기(Extending the Loop)](./tools.md#extending-the-loop) — 커스텀 하위 클래스를 위한 자동 구성 확장 지점
- [도구 검색 툴(Tool Search Tool)](./tool-search-tool.md) — 점진적 도구 공개를 구현하는 구체적인 하위 클래스인 `ToolSearchToolCallingAdvisor`
- [도구 호출 승인(Tool Call Confirmation)](./tool-call-confirmation.md) — 사람이 도구 호출을 허용하거나 거부할 때까지 루프 일시 중지
- [재귀적 어드바이저(Recursive Advisors)](../advisors-recursive.md) — 기반이 되는 재귀적 어드바이저 패턴
- [어드바이저(Advisors)](../advisors.md) — 더 넓은 범위의 어드바이저 시스템