# ToolCallingAdvisor

`ToolCallingAdvisor` 是在 Spring AI 2.0 中负责工具执行生命周期的递归 advisor。它由 `DefaultChatClient` 自动注册，并驱动请求/响应循环，直到模型生成不包含工具调用的响应为止。

本页是 Builder API、配置选项、钩子方法及扩展模式的参考文档。有关该循环的概念性概述，请参阅[工具调用循环](./tools.md#the-tool-calling-loop)。有关更广泛的递归 advisor 模式，请参阅[递归 Advisor](../advisors-recursive.md)。

## 概述 {#overview}

`ToolCallingAdvisor` 同时实现了 `CallAdvisor` 和 `StreamAdvisor`，以及 `ToolAdvisor` 标记接口。该标记接口用于供 `DefaultChatClient` 强制保证在链中恰好存在一个工具 advisor —— 请参阅[单一 ToolAdvisor 不变量](#single-tooladvisor-invariant)。

默认的 `ToolCallingAdvisor.DEFAULT_ORDER` 为 `Ordered.HIGHEST_PRECEDENCE + 300`。该优先级高于默认的 `MessageChatMemoryAdvisor` 优先级（`HIGHEST_PRECEDENCE + 200`），这使得内存 advisor 默认位于工具循环的***外部***。请参阅[内存与工具循环](./tools.md#memory-and-the-tool-loop)。

::: info
自 2.1.0 起弃用 `MessageChatMemoryAdvisor` 和 `ChatMemory` API，并计划在 3.0.0 中移除，推荐使用[会话内存](../session.md)；请参阅[迁移到会话内存](../chat-memory.md#chat-memory-migration)。
:::

## Builder {#builder}

通过 `ToolCallingAdvisor.builder()` 构建 `ToolCallingAdvisor`：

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
大多数应用程序无需直接构建 `ToolCallingAdvisor` —— `DefaultChatClient` 会使用合理的默认值自动注册一个。仅在需要非默认设置或使用自定义子类替换它时，才需要手动构建。
:::

### Builder 选项 {#builder-options}

| 选项 | 说明 | 默认值 |
| --- | --- | --- |
| `toolCallingManager(ToolCallingManager)` | 用于执行工具调用的 `ToolCallingManager` 实例。 | 自动构建的实例 |
| `toolExecutionEligibilityChecker(ToolExecutionEligibilityChecker)` | 决定模型响应是否应触发另一次工具调用迭代的谓词。默认检查 `chatResponse.hasToolCalls()`。可重写该谓词以应用特定于提供商的停止原因逻辑（例如，除检查是否存在工具调用外，还检查 finish-reason 字段）。 | `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()` |
| `advisorOrder(int)` | Advisor 在链中应用的顺序。必须介于 `BaseAdvisor.HIGHEST_PRECEDENCE` 和 `BaseAdvisor.LOWEST_PRECEDENCE` 之间。决定其他哪些 advisor 在循环内部或外部运行。 | `HIGHEST_PRECEDENCE + 300` |
| `conversationHistoryEnabled(boolean)` | Advisor 是否在各次迭代间内部维护对话历史。当为 `true`（默认值）时，循环内的每次 LLM 调用都会接收由 advisor 自身管理的先前工具调用及响应的完整历史。当为 `false` 时，advisor 仅转发最新消息 —— 在循环内部的 `MemoryAdvisor` 接管历史管理时非常有用。 | `true` |
| `disableInternalConversationHistory()` | `conversationHistoryEnabled(false)` 的快捷方式。 | — |

### `ToolExecutionEligibilityChecker` {#checker}

`ToolExecutionEligibilityChecker` 是一个函数式接口：

```java
@FunctionalInterface
public interface ToolExecutionEligibilityChecker {
    boolean isToolCallResponse(@Nullable ChatResponse chatResponse);
}
```

默认检查器在响应携带工具调用时触发下一次迭代。可以针对特定提供商的行为对其进行重写：

```java
ToolExecutionEligibilityChecker strictChecker = response ->
    response != null
        && response.hasToolCalls()
        && "tool_calls".equals(response.getMetadata().getFinishReason());

var advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(strictChecker)
    .build();
```

### 对话历史行为 {#conversation-history}

默认情况下，`ToolCallingAdvisor` 在其循环内保留完整的对话历史（用户消息、模型响应、工具调用请求、工具响应）。随后的每次迭代都会向模型发送完整的历史记录。

当内存位于循环***外部***时，这是正确的行为，因为外部内存 advisor 始终只能看到最终的用户/助手交互 —— 每次迭代的历史记录是 `ToolCallingAdvisor` 的私有逻辑。

在以下情况下调用 `disableInternalConversationHistory()`：

- 您将 `MemoryAdvisor` 放置在循环***内部***（它将自行管理每次迭代的历史记录）。
- 您自行驱动循环，并且只希望转发最新的消息。

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()  // 循环内部的 memory advisor 处理历史记录
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // 位于循环内部
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor, toolCallingAdvisor)
    .build();
```

::: tip
使用自动注册的 `ToolCallingAdvisor` 时，`DefaultChatClient` 会检测放置在循环内部的任何 `MemoryAdvisor` 并自动禁用内部历史记录 —— 您无需手动调用 `disableInternalConversationHistory()`。仅在直接构建 `ToolCallingAdvisor` 时才需要手动调用。请参阅[内存：循环内部](./tools.md#inside-the-loop)。
:::

## 钩子方法 {#hooks}

`ToolCallingAdvisor` 在循环中定义良好的关键节点公开了受保护的钩子方法。子类可以重写这些钩子以自定义行为，而无需重新实现循环本身。

钩子分为两个平行的系列 —— 一个用于调用（阻塞）路径，另一个用于流（响应式）路径。自定义子类应重写对应的成对方法以同时处理这两种模式。

### 调用路径钩子 {#call-hooks}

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

| 钩子 | 调用时机与作用 |
| --- | --- |
| `doInitializeLoop` | 仅执行一次，在第一次迭代之前。用于设置会话作用域状态（索引、缓存、增强提示词）。 |
| `doBeforeCall` | 在每次迭代之前。用于注入或移除工具、改变选项或添加每次迭代的上下文。返回的请求即为发送给模型的请求。 |
| `doAfterCall` | 在每次迭代的模型响应之后。用于记录每次迭代的观察结果，或在循环决定是否继续之前转换响应。 |
| `doFinalizeLoop` | 仅执行一次，在循环结束后。用于发出聚合指标、清理会话状态或附加最终转换。 |
| `doGetNextInstructionsForToolCall` | 决定下一次迭代发送给模型的具体消息。默认行为取决于 `conversationHistoryEnabled`：为 `true` 时，返回完整的对话历史；为 `false` 时，仅返回系统消息和最新的工具响应。这仅影响转发给链中其余部分的内容 —— [工具调用限制](./tools.md#tool-call-limits)始终针对当前轮次的完整历史进行评估，与该设置无关。 |

### 流路径钩子 {#stream-hooks}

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

流式变体遵循与调用变体相同的语义。`doAfterStream` 处理在迭代的各数据块间聚合而成的响应；`doFinalizeLoopStream` 可以转换整个输出 `Flux`。

### 子类示例 {#subclass-example}

`ToolSearchToolCallingAdvisor` 是 `ToolCallingAdvisor` 子类的一个具体示例。它重写了 `doInitializeLoop` 和 `doInitializeLoopStream`，以在会话开始时为工具集建立索引并增强系统消息，同时重写了 `doBeforeCall` 和 `doBeforeStream`，以便在每次迭代中仅注入截至目前发现的工具。循环的其余部分继承自基类。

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
            // 通过受保护的 getter 使用继承自 ToolCallingAdvisor.Builder 的字段。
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

自引用泛型模式（`Builder<T extends Builder<T>>`）允许子类构建器链式调用继承的 setter 方法而不丢失子类类型。如果您需要支持 `DefaultChatClient` 用于每次调用调整的复制语义，请重写 `newCopy()` 和 `copy()`。

## 单一 `ToolAdvisor` 不变量 {#single-tooladvisor-invariant}

`ToolAdvisor` 是一个标记接口。`DefaultChatClient` 使用它来强制确保在任何给定的 advisor 链中恰好存在一个工具 advisor。该不变量可防止由于堆叠两个工具调用 advisor 而导致的微妙的双重执行错误。

在实际使用中：

- 自动注册的 `ToolCallingAdvisor` 计为一个。
- 如果您注册了第二个实现了 `ToolAdvisor` 的 advisor（例如自定义子类），`DefaultChatClient` 会跳过默认注册并使用您的 advisor —— 不变量得以保持。
- 如果同时注册了两个实现了 `ToolAdvisor` 的自定义 advisor，链构建将快速失败并抛出明确的错误。

要在 Spring Boot 应用程序中替换默认实现，请通过自动配置注册您的子类 —— 请参阅[自定义 ToolAdvisor：自动配置集成](./tools.md#custom-tool-advisor-autoconfig)。

## 用户控制的流式传输 {#user-controlled-streaming}

[用户控制的工具执行](./tools.md#user-controlled-tool-execution)介绍了阻塞变体；本节介绍流式传输。

使用 `.stream()` 手动驱动循环时，每次迭代都会生成一个 chunk `Flux`。您可以使用 `ChatClientMessageAggregator` 聚合这些 chunk 以进行工具调用检测，同时仍将原始流转发到下游订阅者（例如 SSE 端点）：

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
        .doOnNext(chunk -> forwardToSse(chunk)),  // 旁路发送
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

这种模式较为冗长。在大多数情况下，您应该更倾向于[在循环内部放置自定义 advisor](#observing-the-tool-calling-loop) —— 这样既能保留框架的循环逻辑，又能仅拦截 chunk 流。

## 观察工具调用循环 {#observing-the-tool-calling-loop}

对于大多数观察用例 —— 向 UI 流式传输中间进度、将工具调用事件转发到审计日志、记录每次迭代的指标 —— 无需禁用自动注册或手动驱动循环。通过为自定义 advisor 分配大于 `ToolCallingAdvisor.DEFAULT_ORDER` 的顺序，将其放置在循环***内部***：

```java
public class ToolCallObservingAdvisor implements CallAdvisor, StreamAdvisor {

    private final Consumer<ChatClientResponse> observer;

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 400;  // 位于 ToolCallingAdvisor（顺序为 300）内部
    }

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
        // 每次迭代的请求都包含来自先前迭代的 ToolResponseMessage
        request.prompt().getInstructions().forEach(msg -> log.debug("Message: {}", msg));
        ChatClientResponse response = chain.nextCall(request);
        observer.accept(response);
        return response;
    }

    @Override
    public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
        // 观察每个数据块，包括工具调用请求数据块
        return chain.nextStream(request).doOnNext(observer);
    }
}
```

将观察 advisor 与自动注册的 `ToolCallingAdvisor` 一同注册：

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

`ToolCallObservingAdvisor` 在每次迭代时运行；主调用方不会收到工具调用数据块，因为 `ToolCallingAdvisor` 已将它们从其返回的流中过滤掉。
流式调用方仍会收到工具调用实参增量（deltas），这些增量本身并不是工具调用（请参阅[流式传输工具调用实参](./tools.md#streaming-tool-call-arguments)）。

## 直接返回 {#return-direct}

当工具的 `ToolMetadata` 中 `returnDirect = true` 时，`ToolCallingAdvisor` 将：

1. 正常执行工具调用。
2. 检测 `ToolExecutionResult` 中的 `returnDirect` 标志。
3. 跳出循环。
4. 将工具执行结果作为 `ChatResponse` 直接返回给调用方，该响应的生成内容即为工具的输出。

模型永远不会看到该工具的结果 —— 往返调用被略过。当工具的输出就是最终答案（例如 RAG 检索），或者工具应当终止代理的推理循环时，这非常有用。

::: info
如果模型在单次迭代中请求了多个工具调用，则仅当调用的***所有***工具都具有 `returnDirect = true` 时，才会遵循 `returnDirect`。否则，结果将被发送回模型，循环继续进行。有关在工具定义上声明该标志的信息，请参阅[直接返回](./tools.md#return-direct)。
:::

## 暂停以等待确认 {#pausing-for-confirmation}

当 `ToolCallingManager` 通过抛出 `ToolCallConfirmationRequiredException` 报告工具调用需要人工确认时，`ToolCallingAdvisor` 会停止循环，而不会执行任何回复中的调用。
它将回复返回给调用方，并在响应元数据中的 `ToolCallDecisions.AWAITING_DECISION_METADATA_KEY` 下附带等待决策的调用键。
流式传输时，最后一个数据块会携带工具调用和这些键，并保留回复的结束原因（finish reason）。

循环暂停时，advisor 不保留任何状态。
应用程序通过 `ToolCallingManager` 执行决策，并将工具结果作为下一次请求发送，从而开启一个新的循环。
哪些调用需要确认是在管理器上配置的，而不是在 advisor 上配置的。
请参阅[工具调用确认](./tool-call-confirmation.md)。

## 选择退出自动注册 {#opting-out}

若要全局禁用 `ToolCallingAdvisor` 自动注册（针对由自动配置生成的 `ChatClient` 发起的每次调用）：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

若仅针对单次调用禁用：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

关闭自动注册后，通过 `.tools(…)` 传递的工具仍会发送给模型，但响应中的工具调用***不会***被自动执行。此时您将处于[用户控制模式](./tools.md#user-controlled-tool-execution)。

## 另请参阅 {#see-also}

- [工具调用：工具调用循环](./tools.md#the-tool-calling-loop) — 概念性概述
- [工具调用：内存与工具循环](./tools.md#memory-and-the-tool-loop) — 内部/外部顺序
- [工具调用：扩展循环](./tools.md#extending-the-loop) — 适用于自定义子类的自动配置扩展点
- [工具搜索工具](./tool-search-tool.md) — `ToolSearchToolCallingAdvisor`，实现渐进式工具公开的具体子类
- [工具调用确认](./tool-call-confirmation.md) — 暂停循环直到人工允许或拒绝工具调用
- [递归 Advisor](../advisors-recursive.md) — 底层递归 advisor 模式
- [Advisor](../advisors.md) — 更广泛的 advisor 系统