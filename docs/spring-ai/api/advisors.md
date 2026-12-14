# Advisors API

Spring AI 的 Advisors API 提供了一种灵活且强大的方式，用于拦截、修改和增强 Spring 应用程序中 AI 驱动的交互。
通过利用 Advisors API，开发者可以创建更复杂、可重用且更易维护的 AI 组件。

主要优势包括：封装反复出现的生成式 AI 模式、转换在大型语言模型 (LLM) 之间收发的数据，以及跨多种模型和用例的可移植性。

您可以使用 [ChatClient API](./chatclient.md#_advisor_configuration_in_chatclient) 配置现有 Advisor，如下例所示：

```java

SessionService sessionService = ... // 初始化会话内存
VectorStore vectorStore = ... // 初始化向量存储

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build()) // 会话内存 Advisor
    .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore).build()) // RAG Advisor
    .build();

var conversationId = "678";

String response = this.chatClient.prompt()
    // 在运行时设置 Advisor 形参
    .advisors(advisor -> advisor.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .user(userText)
    .call()
	.content();
```

建议在构建时使用 Builder 的 `defaultAdvisors()` 方法注册 Advisor。

Advisor 还会参与可观测性技术栈，因此您可以查看与其执行相关的指标与跟踪。

- [了解问答 Advisor (Question Answer Advisor)](./retrieval-augmented-generation.md#_questionansweradvisor)
- [了解对话内存 Advisor (Chat Memory Advisor)](./chat-memory.md#_memory_in_chat_client)

## 核心组件 {#_core_components}

该 API 由用于非流式场景的 `CallAdvisor` 与 `CallAdvisorChain`，以及用于流式场景的 `StreamAdvisor` 与 `StreamAdvisorChain` 组成。
它还包含用于表示未密封 Prompt 请求的 `ChatClientRequest`，以及用于聊天补全响应的 `ChatClientResponse`。两者都持有一个 `advise-context`，用于在 Advisor 链中共享状态。

![Advisors API Classes](/spring-ai/advisors-api-classes.jpg)

`adviseCall()` 和 `adviseStream()` 是核心的 Advisor 方法，通常执行以下操作：检查未密封的 Prompt 数据、自定义和增强 Prompt 数据、调用 Advisor 链中的下一个实体、选择性地阻止请求、检查聊天补全响应，以及抛出异常以指示处理错误。

此外，`getOrder()` 方法决定了 Advisor 在链中的顺序，而 `getName()` 则提供了唯一的 Advisor 名称。

由 Spring AI 框架创建的 Advisor 链允许按照其 `getOrder()` 值的顺序相继调用多个 Advisor。
较小的值会先执行。
自动添加的最后一个 Advisor 会将请求发送给 LLM。

下面的流程图说明了 Advisor 链与 Chat Model 之间的交互：

![Advisors API Flow](/spring-ai/advisors-flow.jpg)

1. Spring AI 框架根据用户的 `Prompt` 创建一个 `ChatClientRequest` 以及一个空的 Advisor `context` 对象。
2. 链中的每个 Advisor 都会处理该请求，并可能会对其进行修改。或者，它也可以选择不调用下一个实体来阻止请求。在后一种情况下，该 Advisor 负责填充响应。
3. 框架提供的最后一个 Advisor 将请求发送给 `Chat Model`。
4. 随后，Chat Model 的响应会传回 Advisor 链，并转换为 `ChatClientResponse`。后者包含了共享的 Advisor `context` 实例。
5. 每个 Advisor 都可以处理或修改该响应。
6. 最终的 `ChatClientResponse` 通过提取 `ChatCompletion` 返回给客户端。

### Advisor 顺序 {#_advisor_order}

链中 Advisor 的执行顺序由 `getOrder()` 方法决定。需要理解的要点：

- 具有较小 order 值的 Advisor 会先执行。
- Advisor 链像栈一样运作：

  - 链中的第一个 Advisor 最先处理请求。
  - 它也是最后一个处理响应的。

- 要控制执行顺序：

  - 将顺序设置为接近 `Ordered.HIGHEST_PRECEDENCE`，以确保 Advisor 在链中排在最前执行（最先处理请求，最后处理响应）。
  - 将顺序设置为接近 `Ordered.LOWEST_PRECEDENCE`，以确保 Advisor 在链中排在最后执行（最后处理请求，最先处理响应）。

- 较大的值被视为具有较低的优先级。
- 如果多个 Advisor 具有相同的 order 值，则无法保证它们的执行顺序。

::: info
order 与执行序列之间看似矛盾的现象，是由于 Advisor 链具有类似栈的特性：

- 具有最高优先级（最低 order 值）的 Advisor 会被添加到栈顶。
- 随着调用栈向下深入，它将最先处理请求。
- 随着调用栈原路回溯，它将最后处理响应。
:::

提示：以下是 Spring `Ordered` 接口的语义：

```java
public interface Ordered {

    /**
     * Constant for the highest precedence value.
     * @see java.lang.Integer#MIN_VALUE
     */
    int HIGHEST_PRECEDENCE = Integer.MIN_VALUE;

    /**
     * Constant for the lowest precedence value.
     * @see java.lang.Integer#MAX_VALUE
     */
    int LOWEST_PRECEDENCE = Integer.MAX_VALUE;

    /**
     * Get the order value of this object.
     * <p>Higher values are interpreted as lower priority. As a consequence,
     * the object with the lowest value has the highest priority (somewhat
     * analogous to Servlet {@code load-on-startup} values).
     * <p>Same order values will result in arbitrary sort positions for the
     * affected objects.
     * @return the order value
     * @see #HIGHEST_PRECEDENCE
     * @see #LOWEST_PRECEDENCE
     */
    int getOrder();
}
```

::: tip
对于需要在输入端和输出端都排在链中首位的用例：

1. 在输入和输出端分别使用独立的 Advisor。
2. 为它们配置不同的 order 值。
3. 使用 Advisor 上下文在它们之间共享状态。
:::

## API 概览 {#_api_overview}

主要的 Advisor 接口位于 `org.springframework.ai.chat.client.advisor.api` 包中。以下是创建自定义 Advisor 时会遇到的核心接口：

```java
public interface Advisor extends Ordered {

	String getName();

}
```

用于同步和响应式 Advisor 的两个子接口为：

```java
public interface CallAdvisor extends Advisor {

	ChatClientResponse adviseCall(
		ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

}

```

以及

```java
public interface StreamAdvisor extends Advisor {

	Flux<ChatClientResponse> adviseStream(
		ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

}
```

若要在通知实现中继续调用链，请使用 `CallAdvisorChain` 和 `StreamAdvisorChain`：

接口如下：

```java
public interface CallAdvisorChain extends AdvisorChain {

	/**
	 * Invokes the next {@link CallAdvisor} in the {@link CallAdvisorChain} with the given
	 * request.
	 */
	ChatClientResponse nextCall(ChatClientRequest chatClientRequest);

	/**
	 * Returns the list of all the {@link CallAdvisor} instances included in this chain at
	 * the time of its creation.
	 */
	List<CallAdvisor> getCallAdvisors();

}
```

以及

```java
public interface StreamAdvisorChain extends AdvisorChain {

	/**
	 * Invokes the next {@link StreamAdvisor} in the {@link StreamAdvisorChain} with the
	 * given request.
	 */
	Flux<ChatClientResponse> nextStream(ChatClientRequest chatClientRequest);

	/**
	 * Returns the list of all the {@link StreamAdvisor} instances included in this chain
	 * at the time of its creation.
	 */
	List<StreamAdvisor> getStreamAdvisors();

}
```

## 实现 Advisor {#_implementing_an_advisor}

若要创建 Advisor，请实现 `CallAdvisor` 或 `StreamAdvisor`（或两者都实现）。需要实现的关键方法是非流式 Advisor 的 `nextCall()` 或流式 Advisor 的 `nextStream()`。

### 示例 {#_examples}

我们将提供几个实战示例，说明如何实现用于观察和增强用例的 Advisor。

#### 日志 Advisor {#_logging_advisor}

我们可以实现一个简单的日志 Advisor，在调用链中的下一个 Advisor 之前记录 `ChatClientRequest`，在调用之后记录 `ChatClientResponse`。
请注意，该 Advisor 仅观察请求和响应，并不修改它们。
此实现同时支持非流式和流式场景。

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

1. 为 Advisor 提供唯一名称。
2. 您可以通过设置 order 值来控制执行顺序。较小的值先执行。
3. `MessageAggregator` 是一个实用工具类，可将 Flux 响应聚合为单个 `ChatClientResponse`。
   这对于日志记录或其他需要观察整个响应而非流中单个条目的处理非常有用。
   请注意，您无法在 `MessageAggregator` 中更改响应，因为这属于只读操作。

#### 重读 (Re2) Advisor {#_re_reading_re2_advisor}

论文《[Re-Reading Improves Reasoning in Large Language Models](https://arxiv.org/pdf/2309.06275)》介绍了一种称为重读 (Re2) 的技术，该技术可以提高大型语言模型的推理能力。
Re2 技术需要像这样对输入 Prompt 进行增强：

```text
{Input_Query}
Read the question again: {Input_Query}
```

可以像这样实现一个将 Re2 技术应用于用户输入查询的 Advisor：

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

1. `before` 方法应用重读技术来增强用户的输入查询。
2. 您可以通过设置 order 值来控制执行顺序。较小的值先执行。

#### Spring AI 内置 Advisor {#_spring_ai_built_in_advisors}

Spring AI 框架提供了多个内置 Advisor，以增强您的 AI 交互。以下是可用 Advisor 的概览：

##### 对话内存 Advisor {#_chat_memory_advisors}

这些 Advisor 用于管理聊天内存存储中的对话历史记录：

- 由 `SessionAdvisors` 共同构建的 `SessionMemoryAdvisor` 和 `SessionTurnAdvisor`

  将对话保存在 [session](./session.md)（一个仅追加的事件日志）中，并从其视图构建每个 Prompt。参见 [ChatClient 集成](./session/chat-client.md)。

- `MessageChatMemoryAdvisor`，自 2.1.0 起弃用，将在 3.0.0 中移除，推荐使用 Session Advisor

  检索内存并将其作为消息集合添加到 Prompt 中。这种方法保留了对话历史的结构。请注意，并非所有 AI 模型都支持此方法。

- `VectorStoreChatMemoryAdvisor`

  从 VectorStore 检索内存并将其添加到 Prompt 的系统文本中。该 Advisor 对于从大型数据集中高效搜索和检索相关信息非常有用。

##### 问答 Advisor {#_question_answering_advisor}

- `QuestionAnswerAdvisor`

  该 Advisor 使用向量存储来提供问答能力，实现了朴素 RAG（检索增强生成）模式。

- `RetrievalAugmentationAdvisor`

  使用 `org.springframework.ai.rag` 包中定义的构建块并遵循模块化 RAG 架构实现通用检索增强生成 (RAG) 流程的 Advisor。

##### 推理 Advisor {#_reasoning_advisor}

- `ReReadingAdvisor`

  实现了一种被称为 RE2 的 LLM 推理重读策略，以增强输入阶段的理解能力。
  基于论文：[Re-Reading Improves Reasoning in LLMs](https://arxiv.org/pdf/2309.06275)。

##### 工具调用 Advisor {#_tool_calling_advisor}

- `ToolCallingAdvisor`

  作为 Advisor 链的一部分处理工具调用循环。该 Advisor 始终由 `ChatClient` 自动注册（除非显式禁用），因此即使未配置静态工具，也支持由另一个 Advisor 在运行时注入的工具。它执行模型请求的工具调用并将结果发送回，循环往复直至不再需要工具调用。它实现了 `ToolAdvisor`，这是一个标记接口，可防止重复自动注册第二个 `ToolCallingAdvisor`。

  如需完整文档，请参阅[递归 Advisor - ToolCallingAdvisor](./advisors-recursive.md#_toolcallingadvisor)和 [ChatClient - 工具调用](./chatclient.md#_tool_calling)。

##### 内容安全 Advisor {#_content_safety_advisor}

- `SafeGuardAdvisor`

  旨在防止模型生成有害或不当内容的简易 Advisor。

  当它阻止请求时，回复将是其失败响应，用以代替模型的回答。
  回复会被标记为 `GuardrailRefusal.FINISH_REASON` 结束原因，且可以通过 `GuardrailRefusal.isRefusal(chatResponse)` 将其与正常回答区分开来。
  您自定义的护栏 Advisor 应使用 `GuardrailRefusal.generation(text)` 构建拒绝信息，以便让诸如 `StructuredOutputValidationAdvisor` 之类的 Advisor 不对其进行处理。
  `SemanticCacheAdvisor` 不会缓存拒绝响应。
  内存 Advisor 则会像存储其他任何回复一样存储它。

  拒绝响应并不是 `entity(…)` 的调用方所请求的结构化输出。
  因此，`ChatClient.entity(…)` 会抛出 `GuardrailRefusalException`，其中包含带有拒绝信息的响应。
  拒绝状态归属于 `FILTERED` [结束原因类别](./chatclient.md#finish-reason-categories)，并且该异常是一个 `ContentFilteredException`，因此一个 `catch` 即可同时涵盖护栏拒绝和提供商的安全拦截。
  `responseEntity(…)` 则返回实体为 `null` 的响应。

  ```java
  try {
      Order order = chatClient.prompt().user(message).call().entity(Order.class);
  }
  catch (GuardrailRefusalException ex) {
      reply(ex.getRefusal()); // 护栏返回的内容，用以代替回答
  }
  ```

### 流式与非流式 {#_streaming_vs_non_streaming}

![Advisors Streaming vs Non-Streaming Flow](/spring-ai/advisors-non-stream-vs-stream.jpg)

- 非流式 Advisor 处理完整的请求和响应。
- 流式 Advisor 将请求和响应作为连续流处理，利用响应式编程概念（例如，使用 Flux 处理响应）。

```java
@Override
public Flux<ChatClientResponse> adviseStream(ChatClientRequest chatClientRequest, StreamAdvisorChain chain) {

    return  Mono.just(chatClientRequest)
            .publishOn(Schedulers.boundedElastic())
            .map(request -> {
                // 这可以由阻塞和非阻塞线程执行。
                // 调用下一个实体之前的 Advisor 操作
            })
            .flatMapMany(request -> chain.nextStream(request))
            .map(response -> {
                // 调用下一个实体之后的 Advisor 操作
            });
}
```

### 最佳做法 {#_best_practices}

1. 保持 Advisor 专注于特定任务，以实现更好的模块化。
2. 必要时使用 `adviseContext` 在 Advisor 之间共享状态。
3. 同时实现 Advisor 的流式和非流式版本，以获得最大的灵活性。
4. 仔细考虑链中 Advisor 的顺序，以确保正确的数据流。

## API 破坏性变更 {#_breaking_api_changes}

### Advisor 接口 {#_advisor_interfaces}

- 在 1.0 M2 中，存在独立的 `RequestAdvisor` 和 `ResponseAdvisor` 接口。

  - `RequestAdvisor` 在 `ChatModel.call` 和 `ChatModel.stream` 方法之前被调用。
  - `ResponseAdvisor` 在这些方法之后被调用。

- 在 1.0 M3 中，这些接口已被替换为：

  - `CallAroundAdvisor`
  - `StreamAroundAdvisor`

- 之前作为 `ResponseAdvisor` 一部分的 `StreamResponseMode` 已被移除。
- 在 1.0.0 中，以下接口已被替换：

  - `CallAroundAdvisor` → `CallAdvisor`、`StreamAroundAdvisor` → `StreamAdvisor`、`CallAroundAdvisorChain` → `CallAdvisorChain` 以及 `StreamAroundAdvisorChain` → `StreamAdvisorChain`。
  - `AdvisedRequest` → `ChatClientRequest` 以及 `AdivsedResponse` → `ChatClientResponse`。

### Context Map 处理 {#_context_map_handling}

- 在 1.0 M2 中：

  - 上下文映射 (context map) 是一个独立的方法实参。
  - 该 Map 是可变的，并在链中传递。

- 在 1.0 M3 中：

  - 上下文映射现已成为 `AdvisedRequest` 和 `AdvisedResponse` Record 的一部分。
  - 该 Map 是不可变的。
  - 若要更新上下文，请使用 `updateContext` 方法，该方法会创建一个包含已更新内容的新不可变 Map。