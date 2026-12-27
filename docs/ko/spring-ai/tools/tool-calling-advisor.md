# ToolCallingAdvisor

`ToolCallingAdvisor`는 Spring AI 2.0에서 툴 실행 라이프사이클을 담당하는 재귀 어드바이저(recursive advisor)입니다.
`DefaultChatClient`에 의해 자동으로 등록되며, 모델이 툴 호출이 없는 응답을 생성할 때까지 요청/응답 루프를 구동합니다.

이 페이지는 빌더 API, 구성 옵션, 훅(hook) 메서드 및 확장 패턴에 대한 레퍼런스입니다.
루프에 대한 개념적 개요는 [도구 호출 루프](./loop.md#the-tool-calling-loop)를 참조하세요.
더 넓은 범위의 재귀 어드바이저 패턴에 대해서는 [재귀 어드바이저](../advisors/recursive.md)를 참조하세요.

## 개요 {#overview}

`ToolCallingAdvisor`는 `CallAdvisor`와 `StreamAdvisor`를 모두 구현하며, 추가로 `ToolAdvisor` 마커 인터페이스를 구현합니다.
이 마커 인터페이스는 `DefaultChatClient`가 체인 내에 최대 하나의 툴 어드바이저만 존재하도록 강제하는 데 사용됩니다 — [단일 ToolAdvisor 불변성](#single-tooladvisor-invariant)을 참조하세요.

기본 `ToolCallingAdvisor.DEFAULT_ORDER`는 `Ordered.HIGHEST_PRECEDENCE + 300`입니다.
이는 기본 `MessageChatMemoryAdvisor` 순서(`HIGHEST_PRECEDENCE + 200`)보다 높으며, 이에 따라 기본적으로 메모리 어드바이저가 툴 루프 ***외부***에 배치됩니다.
자세한 내용은 [메모리와 툴 루프](./loop.md#memory-and-the-tool-loop)를 참조하세요.

::: info
`MessageChatMemoryAdvisor`와 `ChatMemory` API는 2.1.0부터 지원 중단(deprecated)되었으며, 3.0.0에서 [세션 메모리](../memory/session/index.md)를 위해 제거될 예정입니다. 자세한 내용은 [세션 메모리로 마이그레이션](../upgrading/session-memory.md)을 참조하세요.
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
대부분의 애플리케이션은 `ToolCallingAdvisor`를 직접 생성하지 않습니다. `DefaultChatClient`가 적절한 기본값을 사용하여 자동으로 등록하기 때문입니다.
기본값이 아닌 설정이 필요하거나 커스텀 하위 클래스로 교체하려는 경우에만 수동으로 생성하세요.
:::

### 빌더 옵션 {#builder-options}

| 옵션 | 설명 | 기본값 |
| --- | --- | --- |
| `toolCallingManager(ToolCallingManager)` | 툴 호출을 실행하는 데 사용되는 `ToolCallingManager` 인스턴스입니다. | 자동 빌드된 인스턴스 |
| `toolExecutionEligibilityChecker(ToolExecutionEligibilityChecker)` | 모델 응답이 또 다른 툴 호출 반복(iteration)을 트리거해야 하는지 여부를 결정하는 조건자(Predicate)입니다. 기본값은 `chatResponse.hasToolCalls()`를 확인합니다. 제공자별 종료 사유 로직을 적용하려면 재정의하세요 (예: 툴 호출 존재 여부 외에도 finish-reason 필드 확인). | `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()` |
| `advisorOrder(int)` | 어드바이저가 체인에 적용되는 순서입니다. `BaseAdvisor.HIGHEST_PRECEDENCE`보다 크고 `BaseAdvisor.LOWEST_PRECEDENCE`보다 작아야 합니다. 다른 어드바이저가 루프 내부에서 실행될지 외부에서 실행될지를 결정합니다. | `HIGHEST_PRECEDENCE + 300` |
| `conversationHistoryEnabled(boolean)` | 어드바이저가 반복 간에 대화 기록을 내부적으로 유지할지 여부입니다. `true`(기본값)인 경우, 루프 내부의 각 LLM 호출은 어드바이저가 직접 관리하는 이전 툴 호출 및 응답의 전체 기록을 수신합니다. `false`인 경우, 어드바이저는 최신 메시지만 전달하며, 이는 루프 내부의 `MemoryAdvisor`가 대화 기록 관리를 대신할 때 유용합니다. | `true` |
| `disableInternalConversationHistory()` | `conversationHistoryEnabled(false)`의 축약 메서드입니다. | — |

### `ToolExecutionEligibilityChecker` {#checker}

`ToolExecutionEligibilityChecker`는 `Function<ChatResponse, Boolean>`이므로 람다로 `apply` 메서드를 구현할 수 있습니다:

```java
public interface ToolExecutionEligibilityChecker extends Function<ChatResponse, Boolean> {

    default boolean isToolCallResponse(@Nullable ChatResponse chatResponse) {
        return chatResponse != null && apply(chatResponse);
    }
}
```

`isToolCallResponse`는 `null` 응답에 대해 `false`를 반환하므로 함수는 절대 `null`을 전달받지 않습니다.

기본 검사기(checker)는 응답에 툴 호출이 포함되어 있을 때마다 다음 반복을 실행합니다.
제공자별 동작을 위해 이를 재정의할 수 있습니다:

```java
ToolExecutionEligibilityChecker strictChecker = response ->
    response.hasToolCalls()
        && response.getResult().getMetadata().getFinishReasonCategory() == FinishReasonCategory.TOOL_CALL;

var advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(strictChecker)
    .build();
```

### 대화 기록 동작 {#conversation-history}

기본적으로 `ToolCallingAdvisor`는 전체 대화 기록(사용자 메시지, 모델 응답, 툴 호출 요청, 툴 응답)을 루프 내부에 유지합니다.
이후의 각 반복마다 모델에 완전한 기록을 전송합니다.

이는 메모리가 루프 ***외부***에 위치할 때 올바른 동작입니다. 외부 메모리 어드바이저는 최종 사용자/어시스턴트 상호작용만 보게 되며, 각 반복별 기록은 `ToolCallingAdvisor` 내부의 관심사이기 때문입니다.

다음과 같은 경우에 `disableInternalConversationHistory()`를 설정하세요:

- 루프 ***내부***에 `MemoryAdvisor`를 배치하는 경우 (각 반복별 기록을 직접 관리함).
- 루프를 직접 구동하며 최신 메시지만 전달하려는 경우.

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()  // 루프 내부의 메모리 어드바이저가 대화 기록을 처리함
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
자동 등록되는 `ToolCallingAdvisor`를 사용하는 경우, `DefaultChatClient`는 루프 내부에 배치된 모든 `MemoryAdvisor`를 감지하여 내부 대화 기록을 자동으로 비활성화하므로 직접 `disableInternalConversationHistory()`를 호출할 필요가 없습니다.
수동 호출은 `ToolCallingAdvisor`를 직접 생성할 때만 필요합니다.
자세한 내용은 [메모리: 루프 내부](./loop.md#inside-the-loop)를 참조하세요.
:::

## 훅 메서드 {#hooks}

`ToolCallingAdvisor`는 루프의 명확하게 정의된 지점에서 protected 훅 메서드를 제공합니다.
하위 클래스는 루프 자체를 다시 구현하지 않고도 이러한 훅을 재정의하여 동작을 커스터마이징할 수 있습니다.

호출(블로킹) 경로용과 스트림(리액티브) 경로용의 두 가지 병렬 제품군이 있습니다.
커스텀 하위 클래스는 두 모드를 모두 처리하기 위해 관련 쌍을 재정의해야 합니다.

### 호출 경로 훅 {#call-hooks}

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

| 훅 | 시점 및 용도 |
| --- | --- |
| `doInitializeLoop` | 첫 번째 반복 전에 한 번 실행됩니다. 세션 범위 상태(인덱스, 캐시, 증강된 프롬프트)를 설정하는 데 사용합니다. |
| `doBeforeCall` | 각 반복 전에 실행됩니다. 툴을 주입 또는 제거하거나, 옵션을 변경하거나, 반복별 컨텍스트를 추가하는 데 사용합니다. 반환된 요청이 모델로 전송됩니다. |
| `doAfterCall` | 각 반복의 모델 응답 후에 실행됩니다. 반복별 관찰(observation)을 기록하거나 루프가 계속 진행될지 결정하기 전에 응답을 변환하는 데 사용합니다. |
| `doFinalizeLoop` | 루프가 종료된 후 한 번 실행됩니다. 집계된 메트릭을 발행하거나 세션 상태를 정리하거나 최종 변환을 적용하는 데 사용합니다. |
| `doGetNextInstructionsForToolCall` | 다음 반복에서 모델로 전송할 메시지를 결정합니다. 기본 동작은 `conversationHistoryEnabled`에 따라 달라집니다. `true`인 경우 전체 대화 기록을 반환하고, `false`인 경우 시스템 메시지와 최신 툴 응답만 반환합니다. 이는 나머지 체인으로 전달되는 항목에만 영향을 미치며, [툴 호출 제한](./reference.md#tool-call-limits)은 이 설정과 무관하게 항상 현재 턴(turn)의 전체 기록을 기준으로 평가됩니다. |

### 스트림 경로 훅 {#stream-hooks}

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

스트림 변형은 호출 변형과 동일한 시맨틱을 따릅니다.
`doAfterStream`은 해당 반복의 청크(chunk)들 전체에 걸쳐 집계된 응답에 대해 작동합니다.
`doFinalizeLoopStream`은 청크가 이미 전달되었기 때문에 사용량 수정(usage correction)이나 일시 중지된 응답과 같이 스트리밍된 청크 뒤에 이어지는 방출(emission)만 수신합니다. 툴이 결과를 직접 반환하거나 툴 호출 제한을 초과한 경우에는 호출되지 않습니다.

### 하위 클래스 예제 {#subclass-example}

`ToolSearchToolCallingAdvisor`는 `ToolCallingAdvisor` 하위 클래스의 구체적인 예입니다.
이 클래스는 세션 시작 시 툴 세트를 인덱싱하고 시스템 메시지를 보강하기 위해 `doInitializeLoop` 및 `doInitializeLoopStream`을 재정의하며, 각 반복마다 지금까지 검색된 툴만 주입하기 위해 `doBeforeCall` 및 `doBeforeStream`을 재정의합니다.
루프의 나머지 부분은 기본 클래스에서 상속받습니다.

```java
public class MyAuditingToolCallingAdvisor extends ToolCallingAdvisor {

    private final AuditService audit;

    protected MyAuditingToolCallingAdvisor(ToolCallingManager toolCallingManager,
            ToolExecutionEligibilityChecker toolExecutionEligibilityChecker, int advisorOrder,
            boolean conversationHistoryEnabled, AuditService audit) {
        super(toolCallingManager, toolExecutionEligibilityChecker, advisorOrder, conversationHistoryEnabled);
        this.audit = audit;
    }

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

        @Override
        protected ToolCallingAdvisor.Builder<?> newCopy() {
            return new Builder<>();
        }

        @Override
        public ToolCallingAdvisor.Builder<?> copy() {
            Builder<?> copy = (Builder<?>) super.copy();
            copy.audit = this.audit;
            return copy;
        }
    }
}
```

자기 참조 제네릭 패턴(`Builder<T extends Builder<T>>`)을 사용하면 하위 클래스 빌더가 하위 클래스 타입을 잃지 않고 상속된 setter를 체이닝할 수 있습니다.
빌더는 `newCopy()`와 `copy()`를 재정의하여 복사본도 동일한 `audit` 값을 가진 `MyAuditingToolCallingAdvisor.Builder`가 되도록 합니다.
이는 빌더를 자동 등록용으로 등록할 때 필수적입니다. [자동 구성 통합](./loop.md#custom-tool-advisor-autoconfig)을 참조하세요.
`ChatClient`는 모든 요청마다 빌더의 `copy()`를 호출합니다. 재정의하지 않으면 복사본이 일반 `ToolCallingAdvisor.Builder`가 되어 자동 등록된 어드바이저가 일반 `ToolCallingAdvisor`가 됩니다.

## 단일 `ToolAdvisor` 불변성 {#single-tooladvisor-invariant}

`ToolAdvisor`는 마커 인터페이스입니다.
`DefaultChatClient`는 주어진 어드바이저 체인에 최대 하나의 툴 어드바이저만 존재하도록 강제하기 위해 이를 사용합니다.
이 불변성(invariant)은 두 개의 툴 호출 어드바이저를 중복 적용함으로써 발생할 수 있는 미묘한 이중 실행 버그를 방지합니다.

실제로는 다음과 같이 동작합니다:

- 자동 등록된 `ToolCallingAdvisor`가 유일한 어드바이저 역할을 합니다.
- `ToolAdvisor`를 구현하는 어드바이저(예: 커스텀 하위 클래스)를 등록하면, `DefaultChatClient`는 기본 등록을 건너뛰고 사용자의 것을 사용하므로 불변성이 유지됩니다.
- `ToolAdvisor`를 구현하는 커스텀 어드바이저를 동시에 2개 등록하면 체인 생성이 명확한 에러와 함께 즉시 실패(fail-fast)합니다.

Spring Boot 애플리케이션에서 기본값을 대체하려면 자동 구성을 통해 하위 클래스를 등록하세요 — [커스텀 ToolAdvisor: 자동 구성 통합](./loop.md#custom-tool-advisor-autoconfig)을 참조하세요.

## 사용자 제어 스트리밍 {#user-controlled-streaming}

[사용자 제어 툴 실행](./loop.md#user-controlled-tool-execution)에서는 블로킹 변형을 다루며, 이 섹션에서는 스트리밍을 다룹니다.

`.stream()`을 사용하여 수동으로 루프를 구동할 때 각 반복은 청크 `Flux`를 생성합니다.
`ChatClientMessageAggregator`를 사용하여 툴 호출 감지를 위해 청크를 집계하는 동시에, 원시 스트림을 다운스트림 구독자(예: SSE 엔드포인트)로 전달할 수 있습니다:

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ToolCallingChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

AtomicReference<ChatClientResponse> ref = new AtomicReference<>();

new ChatClientMessageAggregator().aggregateChatClientResponse(
    chatClient.prompt()
        .messages(prompt.getInstructions())
        .tools(tools)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .stream()
        .chatClientResponse()
        .doOnNext(chunk -> forwardToSse(chunk)),  // 사이드 채널 방출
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
            .tools(tools)
            .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
            .stream()
            .chatClientResponse()
            .doOnNext(chunk -> forwardToSse(chunk)),
        nextRef::set
    ).blockLast();

    response = nextRef.get();
}
```

이 패턴은 코드가 장황합니다.
대부분의 경우에는 [루프 내부에 커스텀 어드바이저 배치](#observing-the-tool-calling-loop)를 사용하는 것이 좋습니다. 프레임워크의 루프를 유지하면서 청크 스트림만 가로챌 수 있습니다.

## 툴 호출 루프 관찰 {#observing-the-tool-calling-loop}

대부분의 관찰 사례(UI로 중간 진행 상황 스트리밍, 감사 로그로 툴 호출 이벤트 전달, 반복별 메트릭 기록)에서는 자동 등록을 비활성화하거나 루프를 직접 구동할 필요가 없습니다.
커스텀 어드바이저에 `ToolCallingAdvisor.DEFAULT_ORDER`보다 큰 순서를 부여하여 루프 ***내부***에 배치하세요:

```java
public class ToolCallObservingAdvisor implements CallAdvisor, StreamAdvisor {

    private static final Logger logger = LoggerFactory.getLogger(ToolCallObservingAdvisor.class);

    private final Consumer<ChatClientResponse> observer;

    public ToolCallObservingAdvisor(Consumer<ChatClientResponse> observer) {
        this.observer = observer;
    }

    @Override
    public String getName() {
        return "ToolCallObservingAdvisor";
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 400;  // ToolCallingAdvisor (HIGHEST_PRECEDENCE + 300) 내부
    }

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
        // 각 반복의 요청에는 이전 반복의 ToolResponseMessages가 포함됩니다.
        request.prompt().getInstructions().forEach(msg -> logger.debug("Message: {}", msg));
        ChatClientResponse response = chain.nextCall(request);
        observer.accept(response);
        return response;
    }

    @Override
    public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
        // 툴 호출 요청 청크를 포함한 모든 청크를 관찰합니다.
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

`ToolCallObservingAdvisor`는 모든 반복마다 실행됩니다. 메인 호출자는 툴 호출 청크를 수신하지 않는데, 이는 [확인](./confirmation.md)을 위해 일시 중지된 응답을 제외하고는 `ToolCallingAdvisor`가 반환 스트림에서 이를 필터링하기 때문입니다.
스트리밍 호출자는 툴 호출 자체가 아닌 툴 호출 인수 델타(delta)는 여전히 수신합니다 ([툴 호출 인수 스트리밍](./loop.md#streaming-tool-call-arguments) 참조).

## 직접 반환 (Return Direct) {#return-direct}

툴의 `ToolMetadata`에 `returnDirect = true`가 설정되어 있으면 `ToolCallingAdvisor`는 다음과 같이 동작합니다:

1. 툴 호출을 정상적으로 실행합니다.
2. `ToolExecutionResult`에서 `returnDirect` 플래그를 감지합니다.
3. 루프를 빠져나옵니다.
4. 생성 콘텐츠가 툴의 출력인 `ChatResponse` 형태로 호출자에게 툴 실행 결과를 직접 반환합니다.

모델은 툴 결과를 보지 않으며 왕복(round-trip)이 생략됩니다.
이는 툴의 출력이 최종 답변인 경우(예: RAG 검색)나 툴이 에이전트의 추론 루프를 종료해야 하는 경우에 유용합니다.

::: info
모델이 단일 반복에서 여러 툴 호출을 요청하는 경우, 호출된 ***모든*** 툴에 `returnDirect = true`가 설정되어 있어야만 `returnDirect`가 적용됩니다.
그렇지 않으면 결과가 모델로 다시 전송되고 루프가 계속됩니다.
툴 정의에서 플래그를 선언하는 방법은 [직접 반환(Return Direct)](./reference.md#return-direct)을 참조하세요.
:::

## 확인을 위한 일시 중지 {#pausing-for-confirmation}

`ToolCallingManager`가 `ToolCallConfirmationRequiredException`을 발생시켜 툴 호출에 사람의 확인이 필요하다고 알리면, `ToolCallingAdvisor`는 응답에 포함된 어떤 호출도 실행하지 않고 루프를 중지합니다.
그리고 응답 메타데이터의 `ToolCallDecisions.AWAITING_DECISION_METADATA_KEY` 아래에 결정을 기다리는 호출의 키를 포함하여 호출자에게 응답을 반환합니다.
스트리밍 시에는 마지막 청크가 툴 호출과 키를 전달하며, 응답의 finish reason을 유지합니다.

어드바이저는 루프가 일시 중지된 동안 상태를 유지하지 않습니다.
애플리케이션은 `ToolCallingManager`를 통해 결정을 실행하고 툴 결과를 다음 요청으로 전송하여 새로운 루프를 시작합니다.
어떤 호출에 확인이 필요한지는 어드바이저가 아니라 매니저에 구성됩니다.
자세한 내용은 [툴 호출 확인](./confirmation.md)을 참조하세요.

## 자동 등록 비활성화 {#opting-out}

`ToolCallingAdvisor` 자동 등록을 전역적으로 비활성화하려면 (자동 구성된 `ChatClient`의 모든 호출에 대해):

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

자동 등록이 해제되면 `.tools(…)`를 통해 전달된 툴이 모델로 전송되지만, 응답에 포함된 툴 호출이 자동으로 실행되지는 ***않습니다***.
이 경우 [사용자 제어 모드](./loop.md#user-controlled-tool-execution)로 동작하게 됩니다.

## 관련 문서 {#see-also}

- [툴 호출: 도구 호출 루프](./loop.md#the-tool-calling-loop) — 개념적 개요
- [툴 호출: 메모리와 툴 루프](./loop.md#memory-and-the-tool-loop) — 내부/외부 순서 지정
- [툴 호출: 루프 확장](./loop.md#extending-the-loop) — 커스텀 하위 클래스를 위한 자동 구성 확장 지점
- [툴 검색 도구](./tool-search.md) — 점진적 툴 공개를 구현한 구체적 하위 클래스인 `ToolSearchToolCallingAdvisor`
- [툴 호출 확인](./confirmation.md) — 사람이 툴 호출을 허용하거나 거부할 때까지 루프 일시 중지
- [재귀 어드바이저](../advisors/recursive.md) — 기반이 되는 재귀 어드바이저 패턴
- [어드바이저](../advisors/index.md) — 광범위한 어드바이저 시스템 개요