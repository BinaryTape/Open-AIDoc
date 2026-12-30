# ToolCallingAdvisor

`ToolCallingAdvisor` 是一个递归式 advisor，负责管理 Spring AI 2.0 中的工具执行生命周期。
它由 `DefaultChatClient` 自动注册，并驱动请求/响应循环，直到模型生成不包含工具调用的响应为止。

本页面是 Builder API、配置选项、钩子方法和扩展模式的参考文档。
有关该循环的概念性概述，请参阅[工具调用循环](./loop.md#the-tool-calling-loop)。
有关更广泛的递归 advisor 模式，请参阅[递归 Advisor](../advisors/recursive.md)。

## 概述 {#overview}

`ToolCallingAdvisor` 同时实现了 `CallAdvisor` 和 `StreamAdvisor`，以及 `ToolAdvisor` 标记接口。
`DefaultChatClient` 正是通过该标记接口来确保调用链中最多只存在一个工具 advisor — 参见[单一 ToolAdvisor 不变量](#single-tooladvisor-invariant)。

默认的 `ToolCallingAdvisor.DEFAULT_ORDER` 为 `Ordered.HIGHEST_PRECEDENCE + 300`。
这高于默认的 `MessageChatMemoryAdvisor` 顺序（`HIGHEST_PRECEDENCE + 200`），从而使内存 advisor 默认位于工具循环的***外部***。
参见[内存与工具循环](./loop.md#memory-and-the-tool-loop)。

::: info
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 起已弃用，并计划在 3.0.0 中移除，推荐改用[会话内存](../memory/session/index.md)；参见[迁移到会话内存](../upgrading/session-memory.md)。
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
大多数应用程序不需要直接构建 `ToolCallingAdvisor` — `DefaultChatClient` 会使用合理的默认配置自动注册一个实例。
仅当需要非默认设置或使用自定义子类进行替换时，才需手动构建。
:::

### Builder 选项 {#builder-options}

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| `toolCallingManager(ToolCallingManager)` | 用于执行工具调用的 `ToolCallingManager` 实例。 | 自动构建的实例 |
| `toolExecutionEligibilityChecker(ToolExecutionEligibilityChecker)` | 决定模型响应是否应触发另一次工具调用迭代的谓词。默认检查 `chatResponse.hasToolCalls()`。可重写该配置以应用特定提供商的停止原因逻辑（例如除了存在工具调用外，还检查 finish-reason 字段）。 | `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()` |
| `advisorOrder(int)` | advisor 在链中的应用顺序。必须大于 `BaseAdvisor.HIGHEST_PRECEDENCE` 且小于 `BaseAdvisor.LOWEST_PRECEDENCE`。决定了其他 advisor 是在循环内部还是外部运行。 | `HIGHEST_PRECEDENCE + 300` |
| `conversationHistoryEnabled(boolean)` | advisor 是否在各次迭代之间于内部维护对话历史。当为 `true`（默认值）时，循环内的每次 LLM 调用都会接收由 advisor 自身管理的先前工具调用和响应的完整历史。当为 `false` 时，advisor 仅转发最新消息 — 适用于循环内部的 `MemoryAdvisor` 接管历史管理的情况。 | `true` |
| `disableInternalConversationHistory()` | `conversationHistoryEnabled(false)` 的快捷方式。 | — |

### `ToolExecutionEligibilityChecker` {#checker}

`ToolExecutionEligibilityChecker` 是一个 `Function<ChatResponse, Boolean>`，因此可以通过 lambda 表达式实现其 `apply` 方法：

```java
public interface ToolExecutionEligibilityChecker extends Function<ChatResponse, Boolean> {

    default boolean isToolCallResponse(@Nullable ChatResponse chatResponse) {
        return chatResponse != null && apply(chatResponse);
    }
}
```

对于 `null` 响应，`isToolCallResponse` 返回 `false`，因此该函数永远不会接收到 `null`。

默认检查器只要响应包含工具调用就会触发下一次迭代。
可以针对特定提供商的行为进行重写：

```java
ToolExecutionEligibilityChecker strictChecker = response ->
    response.hasToolCalls()
        && response.getResult().getMetadata().getFinishReasonCategory() == FinishReasonCategory.TOOL_CALL;

var advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(strictChecker)
    .build();
```

### 对话历史行为 {#conversation-history}

默认情况下，`ToolCallingAdvisor` 在其循环内部保留完整的对话历史（用户消息、模型响应、工具调用请求、工具响应）。
随后的每次迭代都会向模型发送完整的历史记录。

当内存位于循环***外部***时，这是正确的行为，因为外部内存 advisor 始终只能看到最终的用户/助手交互 — 每次迭代的历史属于 `ToolCallingAdvisor` 的私有关注点。

在以下情况下请设置 `disableInternalConversationHistory()`：

- 将 `MemoryAdvisor` 放置在循环***内部***（它将自行管理每次迭代的历史记录）。
- 自行驱动循环，且只希望转发最新消息。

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
使用自动注册的 `ToolCallingAdvisor` 时，`DefaultChatClient` 会检测放置在循环内部的任何 `MemoryAdvisor` 并自动禁用内部历史记录 — 无需亲自调用 `disableInternalConversationHistory()`。
仅在直接构建 `ToolCallingAdvisor` 时才需要手动调用。
参见[内存：循环内部](./loop.md#inside-the-loop)。
:::

## 钩子方法 {#hooks}

`ToolCallingAdvisor` 在循环中定义明确的各个节点公开了受保护的钩子方法。
子类可以重写这些钩子来自定义行为，而无需重新实现循环本身。

钩子方法分为两个平行的系列 — 一个用于 call（阻塞式）路径，另一个用于 stream（响应式）路径。
自定义子类应重写对应的成对方法以同时处理这两种模式。

### Call 路径钩子 {#call-hooks}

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

| 钩子 | 触发时机与作用 |
| --- | --- |
| `doInitializeLoop` | 仅在第一次迭代之前执行一次。用于设置会话作用域状态（索引、缓存、增强提示词）。 |
| `doBeforeCall` | 在每次迭代之前执行。用于注入或移除工具、变更选项或添加每次迭代的上下文。返回的请求即为发送给模型的请求。 |
| `doAfterCall` | 在每次迭代的模型响应之后执行。用于记录每次迭代的观测数据，或在循环决定是否继续之前转换响应。 |
| `doFinalizeLoop` | 仅在循环结束之后执行一次。用于发出聚合指标、清理会话状态或附加最终转换。 |
| `doGetNextInstructionsForToolCall` | 决定下一次迭代向模型发送哪些消息。默认行为取决于 `conversationHistoryEnabled`：为 `true` 时，返回完整对话历史；为 `false` 时，仅返回系统消息和最新的工具响应。这仅影响转发给链中其余部分的内容 — [工具调用限制](./reference.md#tool-call-limits)始终依据当前轮次的完整历史进行评估，与此设置无关。 |

### Stream 路径钩子 {#stream-hooks}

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

流式变体遵循与 call 变体相同的语义。
`doAfterStream` 处理在当前迭代所有数据块（chunk）上聚合后的响应。
`doFinalizeLoopStream` 仅接收跟随在流式数据块之后的发射项（例如用量校正或暂停的回复），因为数据块已经传递完毕；当工具直接返回其结果或超出工具调用限制时，不会调用该方法。

### 子类示例 {#subclass-example}

`ToolSearchToolCallingAdvisor` 是 `ToolCallingAdvisor` 子类的一个具体示例。
它重写了 `doInitializeLoop` 和 `doInitializeLoopStream` 以在会话开始时为工具集建立索引并增强系统消息，同时重写了 `doBeforeCall` 和 `doBeforeStream` 以在每次迭代中仅注入截至目前已发现的工具。
循环的其余部分均继承自基类。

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
            // 通过受保护的 getter 使用从 ToolCallingAdvisor.Builder 继承的字段。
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

自引用泛型模式（`Builder<T extends Builder<T>>`）允许子类 builder 链式调用继承的 setter 而不会丢失子类类型。
该 builder 重写了 `newCopy()` 和 `copy()`，从而使其副本仍然是具有相同 `audit` 值的 `MyAuditingToolCallingAdvisor.Builder`。
在注册该 builder 以进行自动注册时必须满足此要求，参见[自动配置集成](./loop.md#custom-tool-advisor-autoconfig)。
`ChatClient` 会针对每个请求在 builder 上调用 `copy()`；若不进行重写，副本将退化为普通的 `ToolCallingAdvisor.Builder`，而自动注册的 advisor 也会变成普通的 `ToolCallingAdvisor`。

## 单一 `ToolAdvisor` 不变量 {#single-tooladvisor-invariant}

`ToolAdvisor` 是一个标记接口。
`DefaultChatClient` 使用它来强制确保在任何给定的 advisor 链中最多只能存在一个工具 advisor。
该不变量防止了因堆叠两个工具调用 advisor 而导致的潜在二次执行错误。

在实践中：

- 自动注册的 `ToolCallingAdvisor` 计为这唯一的一个。
- 如果注册了实现 `ToolAdvisor` 的 advisor（例如自定义子类），`DefaultChatClient` 将跳过默认注册并使用你注册的实例 — 不变量得以保留。
- 如果同时注册了两个实现 `ToolAdvisor` 的自定义 advisor，链构建将快速失败并抛出明确的错误。

要在 Spring Boot 应用程序中替换默认实现，请通过自动配置注册你的子类 — 参见[自定义 ToolAdvisor：自动配置集成](./loop.md#custom-tool-advisor-autoconfig)。

## 用户控制的流式处理 {#user-controlled-streaming}

[用户控制的工具执行](./loop.md#user-controlled-tool-execution)介绍了阻塞式变体；本节介绍流式处理变体。

使用 `.stream()` 手动驱动循环时，每次迭代都会生成一个数据块 `Flux`。
可以使用 `ChatClientMessageAggregator` 聚合这些数据块以进行工具调用检测，同时仍将原始流转发给下游订阅者（例如 SSE 端点）：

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
        .doOnNext(chunk -> forwardToSse(chunk)),  // 附带通道发射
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

这种模式代码较为冗长。
在大多数情况下，建议优先[在循环内部放置自定义 advisor](#observing-the-tool-calling-loop) — 这样可以保留框架自带的循环，只需拦截数据块流即可。

## 观察工具调用循环 {#observing-the-tool-calling-loop}

对于大多数观察用例 — 向 UI 流式传输中间进度、将工具调用事件转发到审计日志、记录每次迭代的指标 — 无需禁用自动注册或自行驱动循环。
只需为自定义 advisor 指定一个大于 `ToolCallingAdvisor.DEFAULT_ORDER` 的顺序，将其放置在循环***内部***即可：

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
        return Ordered.HIGHEST_PRECEDENCE + 400;  // 位于 ToolCallingAdvisor (HIGHEST_PRECEDENCE + 300) 内部
    }

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
        // 每次迭代的请求都包含来自先前迭代的 ToolResponseMessages
        request.prompt().getInstructions().forEach(msg -> logger.debug("Message: {}", msg));
        ChatClientResponse response = chain.nextCall(request);
        observer.accept(response);
        return response;
    }

    @Override
    public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
        // 观察每个数据块，包括工具调用请求块
        return chain.nextStream(request).doOnNext(observer);
    }
}
```

将该观察 advisor 与自动注册的 `ToolCallingAdvisor` 一起注册：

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

`ToolCallObservingAdvisor` 会在每次迭代中运行；主调用方不会收到工具调用数据块，因为 `ToolCallingAdvisor` 已将它们从返回流中过滤掉，除非回复因等待[确认](./confirmation.md)而暂停。
流式调用方仍会接收到工具调用实参增量（delta），这些不属于工具调用本身（参见[流式传输工具调用实参](./loop.md#streaming-tool-call-arguments)）。

## 直接返回 {#return-direct}

当工具的 `ToolMetadata` 设置了 `returnDirect = true` 时，`ToolCallingAdvisor` 将：

1. 正常执行工具调用。
2. 在 `ToolExecutionResult` 中检测到 `returnDirect` 标志。
3. 跳出循环。
4. 将工具执行结果作为 `ChatResponse` 直接返回给调用方，该响应的生成内容即为该工具的输出。

模型永远不会看到工具结果 — 整个往返交互被跳过。
当工具的输出就是最终答案（例如 RAG 检索），或者工具应当终止智能体的推理循环时，这种机制非常有用。

::: info
如果模型在单次迭代中请求了多个工具调用，则仅当调用的***所有***工具都设置了 `returnDirect = true` 时，才会遵循 `returnDirect`。
否则，结果将发送回模型，循环继续执行。
关于在工具定义上声明该标志，请参阅[直接返回](./reference.md#return-direct)。
:::

## 暂停以等待确认 {#pausing-for-confirmation}

当 `ToolCallingManager` 通过抛出 `ToolCallConfirmationRequiredException` 报告工具调用需要人工确认时，`ToolCallingAdvisor` 会停止循环，而不执行回复中的任何调用。
它将该回复返回给调用方，并在响应元数据的 `ToolCallDecisions.AWAITING_DECISION_METADATA_KEY` 下附带等待决策的调用键（key）。
在流式传输时，最后一个数据块会携带工具调用及其键，并保留回复的 finish reason。

在循环暂停期间，advisor 不保留任何状态。
应用程序通过 `ToolCallingManager` 执行这些决策，并将工具结果作为其下一次请求发送，从而开启一个新的循环。
哪些调用需要确认是在管理器上配置的，而不是在 advisor 上。
参见[工具调用确认](./confirmation.md)。

## 选择退出自动注册 {#opting-out}

要全局禁用 `ToolCallingAdvisor` 自动注册（针对来自自动配置的 `ChatClient` 的每次调用）：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

要仅对单次调用禁用它：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

关闭自动注册后，通过 `.tools(…)` 传入的工具仍会发送给模型，但响应中的工具调用将***不会***自动执行。
此时将进入[用户控制模式](./loop.md#user-controlled-tool-execution)。

## 另请参阅 {#see-also}

- [工具调用：工具调用循环](./loop.md#the-tool-calling-loop) — 概念性概述
- [工具调用：内存与工具循环](./loop.md#memory-and-the-tool-loop) — 内部/外部顺序
- [工具调用：扩展循环](./loop.md#extending-the-loop) — 用于自定义子类的自动配置扩展点
- [工具搜索工具](./tool-search.md) — `ToolSearchToolCallingAdvisor`，实现渐进式工具公开的具体子类
- [工具调用确认](./confirmation.md) — 暂停循环直到人工允许或拒绝工具调用
- [递归 Advisor](../advisors/recursive.md) — 底层的递归 advisor 模式
- [Advisor](../advisors/index.md) — 更广泛的 advisor 系统