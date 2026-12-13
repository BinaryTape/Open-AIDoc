# 递归 Advisor

## 什么是递归 Advisor？ {#_what_is_a_recursive_advisor}

![Advisors Recursive](/spring-ai/advisors-recursive.png)
递归 Advisor 是一种特殊类型的 Advisor，它可以多次循环遍历下游 Advisor 链。
当您需要重复调用 LLM 直到满足某个条件时，此模式非常有用，例如：

- 循环执行工具调用，直到无需再调用任何工具
- 验证结构化输出，并在验证失败时重试
- 实现包含修改请求逻辑的评估逻辑
- 实现包含修改请求逻辑的重试逻辑

`CallAdvisorChain.copy(CallAdvisor after)` 方法是实现递归 Advisor 模式的关键实用工具。
它会创建一个仅包含原始链中位于指定 Advisor 之后的 Advisor 的新链，并允许递归 Advisor 根据需要调用此子链。
这种方法确保了：

- 递归 Advisor 可以循环遍历链中剩余的 Advisor
- 链中的其他 Advisor 可以观察并拦截每一次迭代
- Advisor 链保持正确的顺序和可观测性
- 递归 Advisor 不会重复执行位于其之前的 Advisor

## 内置递归 Advisor {#_built_in_recursive_advisors}

Spring AI 提供了两个展示此模式的内置递归 Advisor。

### `ToolCallingAdvisor` {#toolcallingadvisor}

`ToolCallingAdvisor` 将工具调用循环作为 Advisor 链的一部分来实现，而不是依赖于每个 `ChatModel` 的内部执行。每当存在工具时，它都会由 `DefaultChatClient` 自动注册，并且是 `ChatClient` 驱动工具增强对话的默认机制。

亮点：

- 循环遍历 Advisor 链，直到 `ToolExecutionEligibilityChecker` 报告不再有工具调用为止。
- 使用 `callAdvisorChain.copy(this)` 创建用于递归调用的子链——其他 Advisor 可以观察并拦截每一次迭代。
- 支持直接返回（return-direct）：当工具结果包含 `returnDirect = true` 时，Advisor 会中断循环并将工具结果直接返回给调用方，而不会将其发送回 LLM。
- 实现了 `ToolAdvisor` 标记接口，`DefaultChatClient` 使用该接口来强制执行单一工具 Advisor 不变量——自定义子类可以作为替代项透明注册。
- 累加循环中每次迭代的 Token 用量，因此最终的 `ChatResponse` 会报告所有模型调用的累积用量，而不仅仅是最后一次调用的用量（请参阅[跨多步流的累积用量](./usage-handling.md#_cumulative_usage_across_multi_step_flows)）。

简短示例：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .toolCallingManager(toolCallingManager)
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(toolCallingAdvisor)
    .build();
```

有关完整的构建器 API、钩子方法、配置选项、记忆 Advisor 顺序交互、用户控制的执行模式以及自定义子类扩展模式，请参阅 [`ToolCallingAdvisor`](./tools/tool-calling-advisor.md)。

有关工具循环如何融入更广泛的工具调用架构的概念概述，请参阅[工具调用：工具调用循环](./tools.md#the-tool-calling-loop)。

有关使用 `ToolCallingAdvisor` 扩展钩子来实现渐进式工具公开的具体子类，请参阅[工具搜索工具](./tools/tool-search-tool.md)。

### `StructuredOutputValidationAdvisor` {#structured-output-validation-advisor}

`StructuredOutputValidationAdvisor` 根据 JSON 架构验证结构化 JSON 输出，并在验证失败时重试调用，最多达到可配置的尝试次数。

主要特性：

- 从预期的输出类型派生 JSON 架构，或接受预先提供的架构字符串。
- 根据架构验证 LLM 响应。
- 验证失败时重试调用（默认：最多 3 次尝试）。
- 在重试尝试中使用验证错误消息扩充 Prompt，以帮助模型进行自我纠错。
- 使用 `callAdvisorChain.copy(this)` 创建用于递归调用的子链。
- 累加每次验证尝试的 Token 用量，因此返回的 `ChatResponse` 会报告所有重试的累积用量，而不仅仅是最后一次尝试的用量（请参阅[跨多步流的累积用量](./usage-handling.md#_cumulative_usage_across_multi_step_flows)）。
- 可选支持自定义 `JsonMapper`。

该 Advisor 可以通过 `outputType`（自动派生架构）或 `outputJsonSchema`（预先提供的架构字符串）进行配置；这两个选项互斥。

使用 `outputType` 的示例：

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(MyResponseType.class)
    .maxRepeatAttempts(3)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

使用预先提供的 JSON 架构的示例：

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

或者，通过 `EntityParamSpec` 消费者在 `entity()` 调用上直接启用架构验证，无需手动配置 Advisor：

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec.validateSchema());
```

有关高阶用法，请参阅[架构验证与自我纠错](./structured-output/validation.md)。

## 在自定义递归 Advisor 中累加 Token 用量 {#_accumulating_token_usage_in_custom_recursive_advisors}

递归 Advisor 每次调用都会执行多次模型调用，因此它必须累加每次调用的 Token 用量才能报告正确的累积总量；否则，调用方只能看到最后一次调用的用量。
Spring AI 提供了 `org.springframework.ai.chat.client.advisor.UsageAccumulator` 来简化此过程。
每次 `adviseCall` 调用（或每个流式订阅，在 `Flux.defer` 内部，以保持其订阅局部性）创建一个实例，使用 `addRoundResponse(…)` 将每轮响应合并进来，并使用 `applyAccumulatedUsage(…)` 将累积总量应用到最终响应上：

```java
UsageAccumulator usage = new UsageAccumulator();
ChatClientResponse response;
do {
    response = callAdvisorChain.copy(this).nextCall(request);
    usage.addRoundResponse(response.chatResponse());
    // ... decide whether to loop again ...
}
while (loopAgain);
return usage.applyAccumulatedUsage(response);
```

底层的 Token 计算逻辑位于 `org.springframework.ai.support.UsageCalculator`（`accumulateResponseUsage` 和 `withUsage`）中，`UsageAccumulator` 对其进行了封装。