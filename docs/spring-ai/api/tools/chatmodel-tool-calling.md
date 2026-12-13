---
title: "ChatModel 工具调用"
---

# ChatModel 工具调用 {#_title}

`ChatModel` 是面向聊天提供商的底层请求/响应接口。它接收工具定义，将其发送给模型，并返回模型的响应。响应中的工具调用***不会***自动执行——这是调用者的责任。

对于大多数应用程序，[`ChatClient`](./tools.md) 是推荐的入口点：它通过 [`ToolCallingAdvisor`](./tool-calling-advisor.md) 处理工具调用循环，可与记忆（memory）和可观测性（observability）Advisor 组合使用，并支持自动配置扩展点。本页面适用于明确希望使用更底层路径的用户。

## 何时直接使用 `ChatModel` {#when-to-use}

在以下情况下，`ChatModel` 是合适之选：

- 您不需要 Advisor 链（没有记忆 Advisor、没有可观测性 Advisor、没有 `ToolCallingAdvisor`）。
- 您正在将工具调用集成到具有独立循环的自定义编排器（领域专用工作流引擎、非 Spring Agent 框架）中。
- 您正在 Spring AI 之上构建基础架构——例如，自定义的 `ChatClient` 实现，或公开自身更高级 API 的库。

对于其他所有场景——聊天应用程序、RAG、Agent 工作流、重度依赖工具的助手——请使用 `ChatClient`。

## 无内部工具执行 {#no-internal-tool-execution}

`ChatModel` 不会执行工具调用。`ChatModel.call(prompt)` 和 `ChatModel.stream(prompt)` 会返回模型的原始响应（包括任何工具调用请求），而不会执行它们。执行所请求的工具并重新调用模型是调用者的责任——请参阅[手动驱动循环](#driving-the-loop-manually)。

::: info
如果您是从 Spring AI 1.x 过渡而来（在 1.x 中每个 `ChatModel` 都运行自己的内部工具执行循环），请参阅[从 1.x 升级工具调用至 2.0](../../upgrade-notes.md#tool-calling-1x-to-2x)以了解变更内容及迁移方法。
:::

## 向 `ChatModel` 传递工具 {#passing-tools}

工具通过 `ToolCallingChatOptions.toolCallbacks(…)` 传递。该选项接收 `List<ToolCallback>` 或 `ToolCallback[]`。使用 `ToolCallbacks.from(…)` 可将带有 `@Tool` 注解的对象转换为回调。

### 单次请求工具 {#per-request-tools}

```java
ChatModel chatModel = ...
ToolCallback[] tools = ToolCallbacks.from(new DateTimeTools());

ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What day is tomorrow?", chatOptions);
ChatResponse response = chatModel.call(prompt);
```

这会将工具定义发送给模型。如果模型决定调用某个工具，响应中将包含调用请求；您需要自行执行该请求（请参阅[手动驱动循环](#driving-the-loop-manually)）。

### 默认工具（在模型上配置） {#default-tools}

部分 `ChatModel` 构建器支持配置默认选项。在默认选项中设置的工具将应用于每个请求，除非被重写：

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
通过此 `ChatModel` 实例发出的每个请求都会将默认工具发送给模型。对于应始终可用的工具来说这很方便，但也可能存在风险——高风险级别及破坏性工具通常应按请求添加，而不应作为默认工具。
:::

### 重写语义 {#override-semantics}

当同时在 `ChatModel` 的默认选项和单次请求选项中设置工具时，***单次请求的工具列表将完全替换默认列表***：

```java
ChatModel chatModel = OllamaChatModel.builder()
    .options(ToolCallingChatOptions.builder()
        .toolCallbacks(defaultTools)  // 5 个默认工具
        .build())
    .build();

ChatOptions runtimeOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(otherTool)          // 1 个工具
    .build();

ChatResponse response = chatModel.call(new Prompt("...", runtimeOptions));
// 模型仅能看到 otherTool —— defaultTools 已被替换，而非追加。
```

要在单次请求中使用默认工具加上额外工具，请在运行时选项中显式包含默认工具：

```java
List<ToolCallback> combined = new ArrayList<>(Arrays.asList(defaultTools));
combined.add(otherTool);

ChatOptions runtimeOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(combined)
    .build();
```

::: info
这种重写行为是 `ChatModel` API 特有的。使用 `ChatClient` 时，每次调用的 `.tools(&#8230;&#8203;)` 会***追加***到 `.defaultTools(&#8230;&#8203;)`——两层结构自然组合。请参阅[向 ChatClient 传递工具](./tools.md#passing-tools)。
:::

## 手动驱动循环 {#driving-the-loop-manually}

当模型返回包含工具调用的响应时，您需要执行这些工具并将结果再次传给模型进行调用。这就是 `ToolCallingAdvisor` 为 `ChatClient` 自动运行的循环。而在使用 `ChatModel` 时，您需要自行编写该循环。

### 阻塞式 {#blocking-loop}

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
        // 工具的 returnDirect=true —— 退出循环，无需发回给模型
        return result.conversationHistory();
    }

    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatModel.call(prompt);
}

String finalAnswer = response.getResult().getOutput().getText();
```

关键组件：

- `ToolCallingManager` —— 执行工具调用。默认的 `DefaultToolCallingManager` 由 Spring Boot 自动配置。如果未使用自动配置，可通过 `ToolCallingManager.builder().build()` 手动构建。
- `response.hasToolCalls()` —— 如果模型请求了至少一个工具，则为 `true`。
- `toolCallingManager.executeToolCalls(prompt, response)` —— 查找每个被请求的工具并执行，然后返回包含已更新对话历史记录的 `ToolExecutionResult`。
- `result.returnDirect()` —— 如果***所有***被调用的工具都具有 `returnDirect = true`，则为 `true`。请参阅 [Return Direct](#return-direct)。
- `result.conversationHistory()` —— 原始消息加上 assistant 的工具调用请求以及工具响应。将其用作下一个 Prompt 的消息。

### 流式 {#streaming-loop}

流式变体在检查工具调用之前，通过 `ChatClientMessageAggregator` 聚合每次迭代的数据块（chunk）。您可以在聚合的同时将原始数据块流转发给下游订阅者（例如 SSE 端点）：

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

有关具有完整 Advisor 组合能力的 `ChatClient` 驱动流式处理，请参阅 [ToolCallingAdvisor：用户控制的流式处理](./tool-calling-advisor.md#user-controlled-streaming)。

## 工具上下文 {#tool-context}

工具上下文（Tool context）——即传递给工具方法的非模型数据——在 `ChatModel` 中的工作方式与在 `ChatClient` 中相同。可以通过 `ToolCallingChatOptions` 进行设置：

```java
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new CustomerTools()))
    .toolContext(Map.of("tenantId", "acme"))
    .build();

Prompt prompt = new Prompt("Tell me about customer 42", chatOptions);
chatModel.call(prompt);
```

当同时设置了默认和运行时的 `toolContext` 时，最终的上下文是两者的***合并***（与会被替换的 `toolCallbacks` 不同）——对于匹配的键，运行时条目优先于默认条目。

有关工具端 API，请参阅[工具上下文](./tools.md#tool-context)。

## Return Direct {#return-direct}

`returnDirect` 标志由 `ToolCallingManager.executeToolCalls(…)` 遵循。执行后，检查 `ToolExecutionResult.returnDirect()`：

```java
ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);

if (result.returnDirect()) {
    // 跳过下一次模型调用 —— 直接将工具结果返回给调用者
    return result.conversationHistory();
}
```

如果模型在单次迭代中请求了多个工具调用，则仅当***所有***被调用的工具都具有 `returnDirect = true` 时，`returnDirect()` 才为 `true`。有关在工具上声明该标志的方法，请参阅 [Return Direct](./tools.md#return-direct)。

## 另请参阅 {#see-also}

- [工具调用](./tools.md) —— 推荐的基于 `ChatClient` 的路径
- [`ToolCallingAdvisor`](./tool-calling-advisor.md) —— 为 `ChatClient` 运行循环的 Advisor
- [使用 ChatClient 进行用户控制的流式处理](./tool-calling-advisor.md#user-controlled-streaming) —— 仍然保留 Advisor 链的类似模式
- [从 1.x 升级工具调用至 2.0](../../upgrade-notes.md#tool-calling-1x-to-2x)