---
title: "编写 Advisor"
---

# 编写 Advisor {#_title}

你自定义的 Advisor 会像内置 Advisor 一样，参与到为其注册的每一次 `ChatClient` 调用中。
本页将介绍如何编写一个自定义 Advisor。
请先阅读 [Advisor](./index.md)：其中解释了 Advisor 链、顺序以及上下文。

## 选择接口 {#_choosing_an_interface}

| 接口 | 适用场景 |
| --- | --- |
| `BaseAdvisor` | Advisor 在模型调用前修改或检查请求，并在模型调用后修改或检查响应。你只需实现 `before(…)` 和 `after(…)`，`BaseAdvisor` 会基于它们同时实现 `call()` 与 `stream()`。 |
| `CallAdvisor` 和 `StreamAdvisor` | Advisor 需要控制链中后续部分的调用：在不调用后续链的情况下直接返回应答、多次调用后续链，或者转换流式响应的数据流。同时实现这两个接口可同时支持 `call()` 和 `stream()`。 |

每个 Advisor 还有一个源自 `getName()` 的名称（会显示在日志和可观测性记录中），以及一个源自 `getOrder()` 的顺序。

## 选择顺序 {#_choosing_an_order}

顺序决定了 Advisor 在何处运行，参见[顺序](./index.md#_order)：

- 小于 `ToolCallingAdvisor.DEFAULT_ORDER` (`HIGHEST_PRECEDENCE + 300`) 的顺序会将 Advisor 放置在工具循环之前：它在每次调用中仅运行一次，且只能看到最初的请求和最终的响应。
- 更大的顺序会将其放置在工具循环内部：它会在每个工具轮次中运行，并能看到每个中间请求和响应。
- 接近 `LOWEST_PRECEDENCE` 的顺序会将其放置在紧邻模型调用的位置。

链中的任何其他递归 Advisor 也是如此：排在其后的 Advisor 会在其每一轮中运行。

建议允许用户通过构造函数或构建器更改顺序，因为他们可能会将你的 Advisor 与其他 Advisor 组合使用。

## 修改请求：Re-Reading Advisor {#_changing_the_request_a_re_reading_advisor}

[Re-Reading](https://arxiv.org/pdf/2309.06275) 技术通过重复问题来提升模型的推理能力：

```text
{Input_Query}
Read the question again: {Input_Query}
```

`BaseAdvisor` 在 `before(…)` 中应用该技术：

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

`BaseAdvisor` 提供了 `getName()`，默认返回简单类名。

## 通过上下文共享状态 {#_sharing_state_through_the_context}

Advisor 可以在 `before(…)` 中向请求的上下文中放入条目，并在 `after(…)` 中从响应中读取它，因为上下文会随请求沿链向下传递，并随响应向上回传。
该 Advisor 用于测量链中后续部分耗时多久：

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

请使用其他 Advisor 不会意外冲突的键，例如以你的类名开头的名称。
可以采用相同的方式，从 `request.context()` 中读取用户通过 `.advisors(a -> a.param(key, value))` 传入的形参。

请将调用的状态保存在上下文中，而不是 Advisor 的字段中。
一个 Advisor 实例会为其所注册的 `ChatClient` 的每一次调用提供服务，这也包括并发运行的调用。

循环内部的 Advisor 添加的条目仅存在于该轮次的后续过程（沿链向下及回传）。
请勿在下一轮中依赖它：递归 Advisor 会自行构建每一轮的请求。

## 使 Advisor 可重复运行 {#repeatable-advisors}

针对同一个用户请求，Advisor 可能会运行多次：对于位于其前面的递归 Advisor 的每一轮都会运行，且当应用程序重新发送请求时还会再次运行。
它产生的结果必须与仅运行一次相同，请参阅 [Advisor 运行多次](./index.md#advisors-repeatable)。

| Advisor 的行为 | 如何保持其可重复运行 |
| --- | --- |
| 修改请求或响应 | 根据你收到的请求来计算变更。不要假设最后一条消息一定是用户消息，或者请求中一定包含用户消息：在工具循环内部，后续轮次的请求以工具结果结尾；而在保留轮次历史记录的 Memory Advisor 之前，请求中可能几乎没有其他内容。 |
| 执行每次调用必须发生一次的工作，例如启动计时器或对调用进行计数 | 为该 Advisor 分配一个先于递归 Advisor 的顺序，即小于 `ToolCallingAdvisor.DEFAULT_ORDER`。 |
| 执行绝对不能发生两次的工作，例如发送通知或写入存储 | 将工作已完成的记录保存在生命周期超出该次调用的存储中，例如作为[会话](../memory/session/index.md)中的事件，并在执行工作之前检查该记录。仅凭上下文是不够的：它无法从一轮传递到下一轮，而且当应用程序重新发送请求时上下文也会丢失。 |

## 双向观察：Logging Advisor {#_observing_both_directions_a_logging_advisor}

当 Advisor 需要流式调用的完整响应时，可以使用 `ChatClientMessageAggregator` 聚合数据流，它会在回调中提供聚合后的响应，同时将数据块原样透传：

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

Spring AI 内置了一个类似的可配置 Advisor，即 `SimpleLoggerAdvisor`，参见[日志记录](../chatclient/advisors.md#_logging)。

## 不调用模型直接应答 {#_answering_without_the_model}

`CallAdvisor` 可以在不调用链中后续部分的情况下直接返回响应，例如用于拦截请求。
护栏应使用 `GuardrailRefusal.generation(text)` 来构建其应答，以便 `ChatClient` 和其他 Advisor 将其识别为拒绝，参见[护栏](../resilience/guardrails.md)：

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

为此类 Advisor 分配较低的顺序值，使其先于其他 Advisor 和模型运行。

## 再次调用链中后续部分 {#_calling_the_rest_of_the_chain_again}

Advisor 可以多次调用链中的后续部分，例如用于重试或循环。
它必须调用从其自身之后开始的链副本，该副本使用 `chain.copy(this)` 创建。
参见[递归 Advisor](./recursive.md)。

## 流式传输 {#_streaming}

`BaseAdvisor` 会为你处理流式传输，如下图所示：

![BaseAdvisor 如何运行 before() 和 after()](/spring-ai/spring-ai-advisor-call-stream.svg)

- `before(…)` 在 `getScheduler()` 返回的调度器上运行，默认是 `Schedulers.boundedElastic()`，因此它允许阻塞。
- `after(…)` 仅对携带结束原因的数据块运行，通常是最后一个数据块。
  所有其他数据块均原样透传。

当你自行实现 `StreamAdvisor` 时，切勿阻塞传递数据块的线程。
将阻塞型工作移至另一个调度器：

```java
@Override
public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
	return Mono.just(request)
		.publishOn(Schedulers.boundedElastic())
		.map(this::augment) // may block, for example to query a database
		.flatMapMany(chain::nextStream)
		.map(this::inspect); // runs for every chunk
}
```

## 最佳实践 {#_best_practices}

- 为每个 Advisor 分配单一职责，并在链中组合多个 Advisor。
- 针对工具循环和 Memory 审慎选择顺序，并允许用户进行修改。
- 同时支持 `call()` 和 `stream()`，或者在文档中说明你的 Advisor 支持哪一种。
- 使用上下文共享状态，确保键名不会与其他 Advisor 发生冲突，且不要在 Advisor 的字段中保存调用的状态。
- 确保 Advisor 可重复运行：它可能会在循环的每一轮中运行，并且在应用程序重新发送请求时还会再次运行。
- 当 Advisor 拦截请求时，返回使用 `GuardrailRefusal` 构建的拒绝应答。