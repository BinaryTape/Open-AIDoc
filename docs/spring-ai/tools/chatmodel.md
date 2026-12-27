# 使用 ChatModel 进行工具调用

`ChatModel` 是通往聊天提供商的底层接口。
它将工具定义发送给模型并返回模型的响应，但它不会执行该响应中的工具调用：那是调用方的工作。

对于大多数应用程序而言，[`ChatClient`](./index.md) 是更好的入口点。
它的 [`ToolCallingAdvisor`](./tool-calling-advisor.md) 负责运行工具调用循环，并可与内存、检索以及其他 [advisor](../advisors/index.md) 协同工作。
本页适用于明确需要使用更底层 API 的代码。

## 何时直接使用 `ChatModel` {#when-to-use}

在以下情况下直接使用 `ChatModel`：

- 将工具调用集成到运行自定义循环的编排器中，例如工作流引擎或其他智能体框架；
- 在 Spring AI 之上构建基础架构，例如具有自身高级 API 的库。

对于聊天应用程序、检索、智能体和助手，请使用 `ChatClient`。

## 无内部工具执行 {#no-internal-tool-execution}

`ChatModel.call(prompt)` 和 `ChatModel.stream(prompt)` 会返回模型的响应（包括任何工具调用请求），而不会执行它们。
要执行工具并再次调用模型，请参阅[手动驱动循环](#driving-the-loop-manually)。

::: info
在 Spring AI 1.x 中，每个 `ChatModel` 都运行自己的工具执行循环。
有关变更内容，请参阅[将工具调用从 1.x 升级到 2.0](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x)。
:::

## 向 `ChatModel` 传递工具 {#passing-tools}

工具通过提供商的聊天选项传递，这些选项都实现了 `ToolCallingChatOptions`。
请使用您所用提供商的选项类，例如 `OpenAiChatOptions`、`AnthropicChatOptions` 或 `OllamaChatOptions`：
聊天模型需要各自特定的选项类型，有些模型会拒绝或忽略其他类型。

`ToolCallbacks.from(…)` 可将带有 `@Tool` 方法的对象转换为回调。

### 单次请求工具 {#per-request-tools}

```java
ToolCallback[] tools = ToolCallbacks.from(new DateTimeTools());

OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(tools)
	.build();

ChatResponse response = chatModel.call(new Prompt("What day is tomorrow?", options));
```

如果模型决定调用某个工具，响应中会包含该调用请求，且需要由您自行执行。

### 默认工具 {#default-tools}

在聊天模型的选项中设置的工具，会随每一个未自带选项的请求一同发送：

```java
ChatModel chatModel = OpenAiChatModel.builder()
	.options(OpenAiChatOptions.builder()
		.model("gpt-5.4-mini")
		.toolCallbacks(ToolCallbacks.from(new DateTimeTools()))
		.build())
	.build();
```

::: warning
默认工具会在每次请求时都提供给模型。
对于会修改数据或存在其他风险的工具，请改为按请求单独添加。
:::

### 请求选项会替换默认选项 {#override-semantics}

当 `Prompt` 携带选项时，聊天模型会完整使用这些选项来替换其默认选项。
不会进行任何合并：模型名称、temperature、工具以及工具上下文全部来自请求选项。
默认选项仅适用于不包含选项的 `Prompt`。

若要使用默认工具并额外添加一个工具，请基于默认选项来构建请求选项：

```java
OpenAiChatOptions defaults = (OpenAiChatOptions) chatModel.getOptions();

List<ToolCallback> tools = new ArrayList<>();
if (defaults.getToolCallbacks() != null) {
	tools.addAll(defaults.getToolCallbacks());
}
tools.add(otherTool);

OpenAiChatOptions options = defaults.mutate()
	.toolCallbacks(tools)
	.build();
```

::: info
OpenAI Responses API 模型是一个例外：当请求选项不是 `OpenAiResponsesChatOptions` 时，它会将其与默认选项结合。
`ChatClient` 也有所不同：其每次调用的 `.tools(&#8230;&#8203;)` 会追加到其 `.defaultTools(&#8230;&#8203;)` 中，请参阅[定义工具](./defining.md)。
:::

## 手动驱动循环 {#driving-the-loop-manually}

当响应中包含工具调用时，请执行它们并携带结果再次调用模型，直到模型返回的回答中不再包含工具调用为止。
这就是 `ToolCallingAdvisor` 为 `ChatClient` 运行的循环。

### 阻塞式 {#blocking-loop}

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(ToolCallbacks.from(new WeatherTools()))
	.build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", options);
ChatResponse response = chatModel.call(prompt);

while (response.hasToolCalls()) {
	ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
	if (result.returnDirect()) {
		break; // 工具结果即为最终答案，请参阅 Return Direct
	}
	prompt = new Prompt(result.conversationHistory(), options);
	response = chatModel.call(prompt);
}
```

- `ToolCallingManager` 执行工具调用。
  Spring Boot 会自动配置 `DefaultToolCallingManager`；若未使用 Spring Boot，可通过 `ToolCallingManager.builder().build()` 构建一个。
- `executeToolCalls(prompt, response)` 会执行模型所请求的工具并返回 `ToolExecutionResult`。
- `result.conversationHistory()` 包含 prompt 的消息、模型的工具调用请求以及工具执行结果。
  可将其用作下一次 prompt 的消息。
- 当所有被调用的工具都直接返回其结果时，`result.returnDirect()` 为 `true`，请参阅 [Return Direct](#return-direct)。

### 流式 {#streaming-loop}

使用 `stream()` 时，在检查工具调用之前，需使用 `MessageAggregator` 聚合每轮的 chunk：
在聚合这些 chunk 的同时，您也可以将它们传递下去，例如转发至 Server-Sent Events（SSE）端点：

```java
Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", options);

while (true) {
	AtomicReference<ChatResponse> aggregated = new AtomicReference<>();
	new MessageAggregator()
		.aggregate(chatModel.stream(prompt).doOnNext(chunk -> forwardToClient(chunk)), aggregated::set)
		.blockLast();

	ChatResponse response = aggregated.get();
	if (!response.hasToolCalls()) {
		break;
	}
	ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
	if (result.returnDirect()) {
		break;
	}
	prompt = new Prompt(result.conversationHistory(), options);
}
```

如需了解在 `ChatClient` 及其 advisor 中使用相同模式的做法，请参阅 [ToolCallingAdvisor：用户控制的流式处理](./tool-calling-advisor.md#user-controlled-streaming)。

## 工具上下文 {#tool-context}

工具上下文用于将不面向模型的数据（例如租户 ID）传递给工具。
可在选项中设置它：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(ToolCallbacks.from(new CustomerTools()))
	.toolContext(Map.of("tenantId", "acme"))
	.build();

chatModel.call(new Prompt("Tell me about customer 42", options));
```

与工具一样，请求选项中的工具上下文会替换默认的工具上下文。
有关工具如何读取该上下文，请参阅[工具上下文](./reference.md#tool-context)。

## 直接返回（Return Direct） {#return-direct}

`executeToolCalls(…)` 会遵循工具的 `returnDirect` 标志。
仅当该轮调用的每个工具都设置了 `returnDirect = true` 时，`ToolExecutionResult.returnDirect()` 才为 `true`。
此时工具结果即为最终回答，您可以跳过下一次模型调用。
有关如何在工具上设置该标志，请参阅[直接返回](./reference.md#return-direct)。

## 另请参阅 {#see-also}

- [工具调用](./index.md)，`ChatClient` 方式
- [`ToolCallingAdvisor`](./tool-calling-advisor.md)，负责为 `ChatClient` 运行循环
- [将工具调用从 1.x 升级到 2.0](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x)