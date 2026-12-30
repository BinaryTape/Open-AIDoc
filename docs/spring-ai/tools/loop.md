---
title: "工具调用循环"
---

# 工具调用循环 {#_title}

## 工具调用循环 {#the-tool-calling-loop}

当你在 `ChatClient` 请求上调用 `.call()` 或 `.stream()` 时，请求会流经 advisor 链。
由 `DefaultChatClient` 自动注册的 `ToolCallingAdvisor` 掌管工具执行的生命周期：

![工具调用 Advisor 流程](/spring-ai/tools/spring-ai-tool-calling-advisor-flow.png)

1. Advisor 将请求发送给模型，其中包含所有已注册的工具定义。
2. 模型决定是否调用任何工具并返回响应。
3. 如果响应包含工具调用，Advisor 将：

   1. 将其移交给 `ToolCallingManager`，由其查找匹配的 `ToolCallback` 并执行。
   2. 将工具执行结果追加到对话历史中。
   3. 将更新后的历史记录发送回模型。

4. 重复步骤 2–3，直到模型生成不含工具调用的响应；该响应将返回给调用方。

阻塞（`.call()`）和流式（`.stream()`）模式均受到完全支持。

`ToolCallingAdvisor` 是一个***递归 advisor (recursive advisor)***——它在循环的每次迭代中重新进入下游 advisor 链。
驱动结构化输出验证重试以及任何其他循环 advisor 模式的也是相同的机制。
底层模式请参阅[递归 Advisor](../advisors/recursive.md)。

`DefaultChatClient` 强制规定链中***最多存在一个 `ToolAdvisor`***。
尝试注册第二个将会失败并抛出明确错误。

有关完整的 `ToolCallingAdvisor` 构建器 API、钩子方法和配置选项，请参阅 [ToolCallingAdvisor](./tool-calling-advisor.md)。

### 流式传输工具调用实参 {#streaming-tool-call-arguments}

在进行流式传输时，API 支持流式传输工具调用实参的聊天模型（Anthropic、OpenAI Chat Completions 与 Responses、Amazon Bedrock Converse、DeepSeek）也会将其流式传输给调用方，以便 UI 能够在模型仍在编写实参时，显示模型正在调用的工具及其对应实参。
每个实参增量（delta）作为一个包含标记为 partial 的 `ToolCallPart` 的块（chunk）到达（参见 `StreamingParts`），附带调用的 id、名称以及新增的实参片段。
调用的第一个增量可能已经包含实参，也可能尚未包含。
拼接在一起时，调用的所有片段构成了其完整的实参，而单个片段通常不是合法的 JSON。
完整的工具调用可能仍会略有不同：例如 Bedrock 会将没有实参的调用补全为 `{}`。
对于 id 和名称在不同增量中到达的调用（如某些 OpenAI 兼容服务器的发送方式），OpenAI Chat Completions 或 DeepSeek 不会流式传输任何增量，只会到达其完整的工具调用。

部分（partial）`ToolCallPart` 并不是一个完整的工具调用：`AssistantMessage.getToolCalls()` 和 `hasToolCalls()` 会跳过它，因此 `ToolCallingManager` 绝不会执行它，并且 `MessageAggregator` 不会聚合它，记忆 advisor 也绝不会将其持久化。
聊天模型会在同一响应的稍后阶段发出完整的工具调用，`ToolCallingAdvisor` 会执行该调用，并像之前一样将该数据块排除在流之外。

```java
chatClient.prompt("Write a hello world script to hello.py")
    .tools(new FileTools())
    .stream()
    .chatResponse()
    .subscribe(response -> response.getResults().forEach(generation -> {
        for (MessagePart part : generation.getOutput().getParts()) {
            if (part instanceof ToolCallPart toolCallPart && StreamingParts.isPartial(part)) {
                ToolCall delta = toolCallPart.toolCall();
                ui.showToolCallProgress(delta.id(), delta.name(), delta.arguments());
            }
        }
    }));
```

`.stream().content()` 不受影响：实参增量数据块不携带文本。

## 记忆与工具循环 {#memory-and-the-tool-loop}

::: info
自 2.1.0 起，`MessageChatMemoryAdvisor` 和 `ChatMemory` API 已被弃用，并计划在 3.0.0 中移除，推荐使用[会话记忆](../memory/session/index.md)；请参阅[迁移到会话记忆](../upgrading/session-memory.md)。
会话记忆 advisor 默认位于循环内部；请参阅 [ChatClient 集成](../memory/session/chat-client.md)。
:::

将 `MessageChatMemoryAdvisor` 相对于 `ToolCallingAdvisor`（默认 order 为 `HIGHEST_PRECEDENCE + 300`）放置在何处，决定了记忆存储能捕获多少对话上下文。

### 循环外部（默认） {#outside-the-loop}

`MessageChatMemoryAdvisor` 的默认 order 为 `HIGHEST_PRECEDENCE + 200`——低于 `ToolCallingAdvisor`，这使其位于循环***外部***。
该记忆 advisor：

- 在循环开始前加载一次历史记录。
- 在循环完成后，仅持久化最终的用户消息和最终的助手消息。
- 绝不会看到工具调用请求或工具响应消息。

这是安全的默认设置，适用于所有 `ChatMemoryRepository` 实现。
这也与 Spring AI 1.x 的行为一致，在 1.x 中，工具循环在各个 `ChatModel` 内部运行，记忆无法观察到工具消息。

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())  // 默认在循环外部
    .build();
```

### 循环内部 {#inside-the-loop}

为了在随后的轮次中为模型提供完整的工具调用记录——使其能够推理已经尝试过的内容、调用了哪些工具以及它们返回了什么——可以将记忆 advisor 的 order 设置为大于 `ToolCallingAdvisor.DEFAULT_ORDER`，从而将其放置在循环***内部***：

```java
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // 位于 ToolCallingAdvisor 内部（之后）
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor)
    .build();
```

为了避免重复写入，当记忆 advisor 位于循环内部时，必须禁用 `ToolCallingAdvisor` 的内部对话历史。
***对于自动注册的 `ToolCallingAdvisor`，这是自动处理的***——`DefaultChatClient` 会检测循环内的任何 `MemoryAdvisor`，并在无需额外配置的情况下禁用内部历史记录。
如果你手动构建 `ToolCallingAdvisor`，请在构建器上自行调用 `.disableInternalConversationHistory()`。

::: info
禁用内部历史记录只会更改每轮转发给链其余部分的内容——无论如何，[工具调用限制](./reference.md#tool-call-limits)仍会查看当前轮次的完整历史记录，因此限制功能在嵌套于循环内部的记忆 advisor 中仍可正常工作。
:::

![位于 ToolCallingAdvisor 循环内部的 ChatMemoryAdvisor](/spring-ai/tools/spring-ai-tool-calling-with-inside-memory.png)

### 后端兼容性 {#backend-compatibility}

并非每个 `ChatMemoryRepository` 都能够持久化工具消息。
仓库必须知道如何将 `ToolResponseMessage` 和工具调用请求消息与普通的用户和助手轮次一起序列化——而目前大多数实现仅对后者进行了建模。

截至 2.0 版本，支持完整消息集的内置仓库有：

- [InMemoryChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_in_memory_repository)
- [RedisChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_redischatmemoryrepository)
- [Neo4jChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_neo4j_chatmemoryrepository)

它们中的任何一个都可以安全地放在循环内部使用。

::: tip
如果需要具有完整工具消息支持、事件日志和轮次感知压缩的 JDBC 后端持久化，请使用[会话记忆](../memory/session/index.md)及其 [JDBC 仓库](../integrations/stores/session-jdbc.md)。
:::

## 用户控制的工具执行 {#user-controlled-tool-execution}

自动注册的循环覆盖了大多数情况，但某些场景确实需要由你来掌控每次迭代：

- 将工具执行建立在外部审批步骤的基础上。
  对于人工审批各个工具调用的情况，[工具调用确认](./confirmation.md)会保留该循环并仅对其进行暂停。
- 将中间进度转发到 SSE 或 WebSocket 端点。
- 在轮次之间应用条件逻辑。
- 根据带外信号停止循环。

通过在请求中设置 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 可以在单次调用中停用自动循环。
随后你将负责检测 `ChatResponse` 中的工具调用并通过 `ToolCallingManager` 执行它们：

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ToolCallingChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";

// 禁用了 ToolCallingAdvisor — 不会自动运行工具循环
ChatClientResponse response = chatClient.prompt()
    .user(question)
    .tools(tools)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

// 自行驱动循环 — 每次迭代均可观察和中断
while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .tools(tools)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
```

相同的模式也适用于流式 API，其中每次迭代的数据块 `Flux` 都可以转发给订阅者，同时使用 `ChatClientMessageAggregator` 进行聚合。
完整的流式变体请参阅[用户控制的流式传输](./tool-calling-advisor.md#user-controlled-streaming)。

若要为通过自动配置创建的 `ChatClient` 全局禁用每次调用的自动注册，请设置：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

::: info
在框架外部自行驱动循环也会绕过对每轮的观察以及本应在循环内部运行的 advisor。
对于大多数需求（包括将中间进度流式传输到 UI），将自定义 advisor 放置在循环***内部***（参见[扩展循环](#extending-the-loop)）比完全停用更为简单且更具组合性。
:::

## 扩展循环：自定义 `ToolAdvisor` {#extending-the-loop}

工具循环并不是一个黑盒。
`ToolCallingAdvisor` 在明确定义的节点公开了钩子方法，并且 `DefaultChatClient` 的自动配置可以无缝接受自定义实现。
这也是 `ToolSearchToolCallingAdvisor` 用来实现渐进式工具公开的同一个扩展点。

`ToolAdvisor` 是一个标记接口：任何自定义工具调用 advisor 都必须实现它，以便 `DefaultChatClient` 识别它、强制执行单一 advisor 约束，并将其注册以替换默认实现。

### 钩子方法 {#hook-methods}

基础 `ToolCallingAdvisor` 公开了五对受保护的钩子方法（调用和流式路径各一对）：

| 钩子 | 触发时机 |
| --- | --- |
| `doInitializeLoop` / `doInitializeLoopStream` | 在第一次迭代前执行一次 |
| `doBeforeCall` / `doBeforeStream` | 在每次迭代前执行 |
| `doAfterCall` / `doAfterStream` | 在每次迭代后执行 |
| `doFinalizeLoop` / `doFinalizeLoopStream` | 在循环结束后执行一次 |
| `doGetNextInstructionsForToolCall` / `doGetNextInstructionsForToolCallStream` | 工具运行后执行，用于构建下一次迭代的消息 |

`ToolSearchToolCallingAdvisor` 使用 `doInitializeLoop` 来索引工具集并扩充系统消息，并使用 `doBeforeCall` 仅注入目前发现的工具。
任何自定义子类都遵循相同的模式。

自定义循环的常见用例：

- ***审批关卡*** — 在执行破坏性工具之前暂停并等待人工确认。
- ***可观测性*** — 将每次工具调用的结构化事件发送到侧通道。
- ***预算控制*** — 统计每个会话的 token 或 LLM 调用次数，并在超出限制时中止。
- ***自定义工具解析*** — 从启动时不可用的动态数据源解析工具。

### 自动配置集成 {#custom-tool-advisor-autoconfig}

自定义 `ToolAdvisor` 实现可接入自动配置系统，而无需任何手动 `ChatClient` 组装。
扩展点是 `ToolCallingAdvisor.Builder<?>` Bean。

`ChatClientAutoConfiguration` 声明了一个由 `@ConditionalOnMissingBean` 保护的默认 `ToolCallingAdvisor.Builder<?>` Bean。
若要替换它，请在运行于 `ChatClientAutoConfiguration` ***之前***的自动配置中注册你自己的 `ToolCallingAdvisor.Builder<?>` Bean（类型为基础 `ToolCallingAdvisor.Builder<?>`）：

```java
@AutoConfiguration(beforeName = "org.springframework.ai.model.chat.client.autoconfigure.ChatClientAutoConfiguration")
@ConditionalOnProperty(prefix = "my.advisor", name = "enabled", havingValue = "true")
public class MyToolAdvisorAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager toolCallingManager) {
        return MyCustomToolCallingAdvisor.builder()
            .toolCallingManager(toolCallingManager);
    }
}
```

随后，`ChatClient.Builder` 会使用你的自定义构建器透明地自动注册你的 advisor。
`ToolSearchToolCallingAdvisor` 的自动配置使用的正是这种机制。
你的构建器必须重写 `newCopy()` 和 `copy()`，如[子类示例](./tool-calling-advisor.md#subclass-example)中所示。
`ChatClient` 会针对每个请求在构建器上调用 `copy()`；若没有这些重写，它将自动注册一个普通的 `ToolCallingAdvisor`，而不是你的子类。

有关完整的 `ToolCallingAdvisor` 构建器 API 和钩子签名，请参阅 [ToolCallingAdvisor](./tool-calling-advisor.md)。

## 停止与观察循环 {#_stopping_and_observing_the_loop}

循环会一直运行，直到模型生成最终答案。
为了提前结束循环（例如通过停止按钮或当预算耗尽时），循环内部的 advisor 可以在每次向模型发起请求前检查信号。

::: tip 社区：Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md#_stopping_and_observing_the_loop) 提供了实现此功能的 `InterruptAdvisor`，以及观察每个工具调用的 `ToolCallListener`。
:::