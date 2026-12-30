# 递归 Advisor

递归 advisor 会在单次 `ChatClient` 调用中多次调用 advisor 链的其余部分。
它是围绕模型进行任何循环的模式：

- 运行工具，直到模型不再请求它们；
- 验证结构化输出，并在其无效时重新询问；
- 评估回答并要求给出更好的回答；
- 使用更改后的请求进行重试。

![递归 Advisor](/spring-ai/spring-ai-advisor-recursive.svg)

## 工作原理 {#_how_it_works}

`CallAdvisorChain.copy(CallAdvisor after)` 会返回一个新链，由当前链中跟在 `after` 后面的 advisor 组成。
递归 advisor 每轮都会调用通过 `copy(this)` 创建的这样一个副本：

- 位于递归 advisor 之前的 advisor 在每次调用中只运行一次。
- 位于其之后的 advisor 以及模型会在每一轮都运行，并且可以观察和修改每一轮。
- 递归 advisor 支持嵌套：位于两个递归 advisor 之后的 advisor 会在这两个 advisor 的每一轮中都运行。
- 每一轮都从递归 advisor 传递给副本的请求开始。后续 advisor 对较早轮次请求所做的更改不会包含在其中。
- 每一轮都像链的任何其他调用一样被观察。

位于递归 advisor 之后的 advisor 必须是可重复的，请参阅[多次运行的 Advisor](./index.md#advisors-repeatable)。

请为每一轮都创建一个新副本。
链在运行时会被消耗：每个 advisor 都会从链中获取下一个 advisor，因此已经运行过的链无法再次运行。

对于流式传输，`StreamAdvisorChain.copy(StreamAdvisor after)` 的作用相同。

由于顺序决定了哪些 advisor 会重复执行，因此请谨慎选择顺序，请参阅[顺序](./index.md#_order)。
例如，`ToolCallingAdvisor` 在 `HIGHEST_PRECEDENCE + 300` 运行，这样放在它后面的 memory 就能看到每个工具轮次。

## 编写递归 Advisor {#_writing_a_recursive_advisor}

当模型返回空回答时，以下 advisor 会重新询问模型，最多重试指定次数：

```java
public class RetryOnEmptyAnswerAdvisor implements CallAdvisor {

	private final int maxRetries;

	public RetryOnEmptyAnswerAdvisor(int maxRetries) {
		this.maxRetries = maxRetries;
	}

	@Override
	public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
		UsageAccumulator usage = new UsageAccumulator();
		ChatClientResponse response = chain.copy(this).nextCall(request);
		usage.addRoundResponse(response.chatResponse());

		for (int retry = 0; retry < this.maxRetries && isEmpty(response); retry++) {
			response = chain.copy(this).nextCall(request);
			usage.addRoundResponse(response.chatResponse());
		}
		return usage.applyAccumulatedUsage(response);
	}

	private boolean isEmpty(ChatClientResponse response) {
		ChatResponse chatResponse = response.chatResponse();
		return chatResponse == null || chatResponse.getResult() == null
				|| !StringUtils.hasText(chatResponse.getResult().getOutput().getText());
	}

	@Override
	public String getName() {
		return "RetryOnEmptyAnswerAdvisor";
	}

	@Override
	public int getOrder() {
		return Ordered.LOWEST_PRECEDENCE - 1000;
	}
}
```

### 累积 Token 使用量 {#_accumulating_token_usage}

递归 advisor 会多次调用模型，但它返回的响应来自于最后一轮。
要报告所有轮次的使用量，请像示例中那样使用 `UsageAccumulator` 进行收集：

- 为每次 `adviseCall(…)` 调用创建一个 `UsageAccumulator`。
  对于流式传输，在 `Flux.defer(…)` 内部创建它，以便每个订阅都有其自己的实例。
- 使用 `addRoundResponse(…)` 添加每一轮的响应。
- 通过 `applyAccumulatedUsage(…)` 返回应用了总使用量的最终响应。

`UsageAccumulator` 使用了来自 `org.springframework.ai.support` 包的 `UsageCalculator`（`accumulateResponseUsage` 和 `withUsage`）。
请参阅[跨多步流的累积使用量](../chatclient/response-metadata.md#_cumulative_usage_across_multi_step_flows)。

## 内置递归 Advisor {#_built_in_recursive_advisors}

### `ToolCallingAdvisor` {#toolcallingadvisor}

`ToolCallingAdvisor` 运行工具调用循环。
除非将其禁用或链中已存在 `ToolAdvisor`，否则 `ChatClient` 会在每次调用时注册它。

- 它调用链的其余部分，执行模型请求的工具，并带着结果再次调用链的其余部分，直到 `ToolExecutionEligibilityChecker` 发现不再有工具调用。
- 当某个工具被标记为直接返回其结果时，它会结束循环并返回工具结果，而不会将其发送给模型。
- 它同时支持 `call()` 和 `stream()`。
- 它会累积所有轮次的 token 使用量。
- 它实现了 `ToolAdvisor` 标记接口，因此你注册的子类会替换默认的实现。

若要自行配置，请注册你自己的实例：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
	.toolCallingManager(toolCallingManager)
	.build();

var chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(toolCallingAdvisor)
	.build();
```

相关的选项和扩展点请参阅 [ToolCallingAdvisor](../tools/tool-calling-advisor.md)，相关概念请参阅[工具调用循环](../tools/loop.md)，子类相关内容请参阅[工具搜索](../tools/tool-search.md)。

### `StructuredOutputValidationAdvisor` {#structured-output-validation-advisor}

`StructuredOutputValidationAdvisor` 会根据 JSON 架构验证回答，并在不匹配时重新询问。

- 它通过 `outputType(…)` 从类型推导架构，或通过 `outputJsonSchema(…)` 接收架构。这两个选项互斥。
- 当回答不匹配时，它会将验证错误添加到用户消息中，并再次调用链的其余部分。
- `maxRepeatAttempts(…)` 设置在首次调用后重新询问的次数，默认值为 3，因此模型最多会被调用四次。
- 它不会对模型请求工具的轮次进行验证，而是将其返回给工具调用 advisor。
- 当回答为[护栏拒绝](../resilience/guardrails.md#_refusals)，或者提供商的安全筛选器阻止了回答时，它会停止且不再重新询问。
- 它会累积所有尝试的 token 使用量。
- 它仅支持 `call()`：对于 `stream()`，它会抛出 `UnsupportedOperationException` 失败。

它的默认顺序是 `LOWEST_PRECEDENCE - 2000`，这使它紧邻模型调用，因此重试只重复模型调用。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
	.outputType(ActorFilms.class)
	.maxRepeatAttempts(3)
	.build();

var chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(validationAdvisor)
	.build();
```

大多数应用程序不会自行注册它，而是在单个 `entity(…)` 调用中将其开启：

```java
ActorFilms actorFilms = chatClient.prompt()
	.user("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class, spec -> spec.validateSchema());
```

请参阅[架构验证与自我纠正](../structured-output/validation.md)。