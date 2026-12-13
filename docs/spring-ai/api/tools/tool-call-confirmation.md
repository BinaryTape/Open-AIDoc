# 工具调用确认

某些工具不应仅因为模型请求就直接运行。
预订航班、删除文件或发送电子邮件等操作，可能需要人工先行批准。
Spring AI 允许你将此类工具标记为需要确认。
当模型调用此类工具时，工具调用循环将*暂停*：该回复中的任何工具调用都不会运行，并且回复会连同等待决策的调用一起返回给你的应用程序。
你的应用程序会将它们展示给人工，根据人工的决定运行回复中的调用，并使用其结果继续对话。

循环在等待期间不保留任何内容。
暂停是一次普通的响应，而恢复是一次普通的请求。
这使得该功能在框架侧保持无状态，只要你的应用程序保留了对话，它就能在重启后继续存续。

::: info
工具调用确认自 Spring AI 2.1.0 起可用。
:::

## 工作原理 {#how-it-works}

确认检查位于 `ToolCallingManager` 中，该组件负责执行工具调用。
该管理器的所有调用方都会包含此逻辑，包括 `ToolCallingAdvisor` 循环、自定义循环以及[用户受控的执行](./tools.md#user-controlled-tool-execution)。

1. 模型回复一个或多个工具调用。
2. 在回复中的任何调用运行之前，管理器会向其 `ToolCallConfirmationPolicy` 询问哪些调用需要确认。
3. 如果有任何调用需要确认，管理器会抛出 `ToolCallConfirmationRequiredException`，并且回复中的任何调用都不会运行。
4. `ToolCallingAdvisor` 捕获该异常并将回复返回给调用方，在响应元数据中列出等待决策的调用的键（key）。键通常是调用的 ID。
5. 你的应用程序针对回复中的每个工具调用收集一个 `ToolCallDecision`：允许运行，或附带消息拒绝。
6. 你的应用程序通过 `ToolCallingManager.executeToolCalls(prompt, reply, decisions)` 结合这些决策来运行回复中的调用。被允许的调用会正常运行，而被拒绝的调用不会运行，而是将决策中的消息回复给模型。
7. 你的应用程序将工具结果作为下一次请求发送给模型，对话继续进行。

## 标记需要确认的工具 {#marking-tools}

在默认策略下，当工具的元数据声明需要确认时，该工具便需要确认。
对于 `@Tool` 方法，设置 `requiresConfirmation`：

```java
class BookingTools {

    @Tool(description = "Book a flight", requiresConfirmation = true)
    String bookFlight(String flightNumber) {
        return bookingService.book(flightNumber);
    }

    @Tool(description = "Get the status of a flight")
    String flightStatus(String flightNumber) {
        return bookingService.status(flightNumber);
    }

}
```

对于编程式工具，在 `ToolMetadata` 上进行设置：

```java
ToolCallback bookFlight = FunctionToolCallback.builder("bookFlight", bookingService::book)
    .description("Book a flight")
    .inputType(BookingRequest.class)
    .toolMetadata(ToolMetadata.builder().requiresConfirmation(true).build())
    .build();
```

对 `flightStatus` 的调用照常运行。
同时请求 `flightStatus` 和 `bookFlight` 的回复会整体暂停，以便人工在其中任何一个调用运行之前对该回复做出决策。

## 确认策略 {#confirmation-policy}

`ToolCallConfirmationPolicy` 决定哪些调用需要确认。
它能查看工具调用及其名称和实参，以及调用将与之一起运行的工具的元数据。

| 策略 | 需要确认的调用 |
| --- | --- |
| `ToolCallConfirmationPolicy.fromToolMetadata()` | 标记为 `requiresConfirmation` 的工具调用。这是默认值。 |
| `ToolCallConfirmationPolicy.forTools("bookFlight", "cancelBooking")` | 指定名称的工具调用，无论其元数据如何声明。对于非你所有的工具（例如 MCP 工具）非常有用。 |
| `ToolCallConfirmationPolicy.none()` | 无调用。 |
| `policy.or(other)` | 任意一个策略指定的调用。 |

由于策略是一个函数式接口，它还可以检查实参：

```java
ToolCallConfirmationPolicy expensiveTransfers = (toolCall, toolMetadata) ->
        toolCall.name().equals("transferMoney") && amountOf(toolCall.arguments()) > 1_000;
```

在 `ToolCallingManager` 上配置该策略，并将该管理器传递给工具调用 Advisor：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallConfirmationPolicy(ToolCallConfirmationPolicy.fromToolMetadata()
        .or(ToolCallConfirmationPolicy.forTools("deleteFile")))
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(ToolCallingAdvisor.builder().toolCallingManager(toolCallingManager).build())
    .defaultTools(new BookingTools())
    .build();
```

恢复执行时，使用相同的管理器来运行这些决策。

### Spring Boot {#spring-boot}

自动配置的 `ToolCallingManager` 默认遵循 `requiresConfirmation` 标志。
`ChatClient` 和工具搜索工具（Tool Search Tool）的自动配置会使用该管理器，你的应用程序在恢复时也可以通过注入它来使用。

通过属性指定其他工具的名称，例如无法添加注解的工具（如 MCP 工具）：

```properties
spring.ai.tools.confirmation.tools=deleteFile,transferMoney
```

请使用模型看到的名称（包括任何前缀），因为无法匹配任何工具的名称不会生效。

对于需要检查调用本身的规则，声明 `ToolCallConfirmationPolicy` Bean：

```java
@Bean
ToolCallConfirmationPolicy largeTransfers() {
    return (toolCall, toolMetadata) -> toolCall.name().equals("transferMoney")
            && amountOf(toolCall.arguments()) > 1_000;
}
```

自动配置会使用 `or` 将标志、属性以及每个策略 Bean 组合起来：只要其中任何一个指示需要确认，该调用就需要确认。
因此，属性或 Bean 只能增加需要确认的调用，而绝不能移除它们。
停止遵循 `requiresConfirmation` 标志的唯一方法是显式禁用它，这会在启动时记录一条警告日志：

```properties
spring.ai.tools.confirmation.enabled=false
```

仅在无法进行人工确认的环境中这样做，例如测试或批处理作业。
列表中列出的工具和策略 Bean 仍将适用。

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

描述

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

`spring.ai.tools.confirmation.enabled`

</td>
<td>

标记为 `requiresConfirmation` 的工具调用是否需要人工确认。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.confirmation.tools`

</td>
<td>

无论其元数据如何声明，其调用都需要确认的工具名称。

</td>
<td>

—

</td>
</tr>
</tbody>
</table>

要完全控制策略，可以声明你自己的 `ToolCallingManager` Bean，它会替换自动配置的 Bean。

## 识别暂停的回复 {#pausing}

暂停的回复是一个普通的 `ChatResponse`，其 assistant 消息中包含工具调用。
`ToolCallDecisions.awaitingDecision(response)` 会返回等待决策的调用的键，对于任何其他响应则返回空列表。
键通常是调用的 ID，请参阅[工具调用键](#tool-call-keys)。

```java
ChatResponse reply = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .call()
    .chatResponse();

List<String> awaiting = ToolCallDecisions.awaitingDecision(reply);
if (!awaiting.isEmpty()) {
    List<AssistantMessage.ToolCall> toolCalls = reply.getResult().getOutput().getToolCalls();
    // Show the calls, with their names and arguments, to the person
}
```

::: warning
请使用 `chatResponse()` 或 `chatClientResponse()` 读取回复。
`content()` 返回暂停回复的文本（通常为空），且不会显示循环已暂停的迹象。
流式传输的 `content()` 会直接结束。
:::

这些键指定了需要确认的调用。
决策仍然必须覆盖回复中的*每个*调用，请参阅[决策](#decisions)。

流式传输时，回复的文本会照常流式传输，最后一个数据块（chunk）会携带工具调用和等待中的键。
请检查最后一个数据块，因为聚合响应不携带这些键：

```java
List<ChatResponse> chunks = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .stream()
    .chatResponse()
    .collectList()
    .block();

ChatResponse last = chunks.get(chunks.size() - 1);
List<String> awaiting = ToolCallDecisions.awaitingDecision(last);
```

最后一个数据块保留了回复的 finish reason，因此循环外部的 Advisor 会照常感知到当前轮次（turn）的结束。

### 工具调用键 {#tool-call-keys}

决策通过键来指定回复中的调用。
调用的键即为其 ID。
某些模型提供商返回的工具调用没有 ID，且一个回复可能给两个调用分配相同的 ID。
此类调用将通过其在回复中的位置进行命名：第一个调用为 `#0`，第二个调用为 `#1`，依此类推。

`ToolCallDecisions.toolCallKeys(message)` 按照 `message.getToolCalls()` 的顺序返回回复调用的键，以便你可以将每个调用与其键并列展示：

```java
AssistantMessage message = reply.getResult().getOutput();
List<String> keys = ToolCallDecisions.toolCallKeys(message);
for (int i = 0; i < keys.size(); i++) {
    AssistantMessage.ToolCall toolCall = message.getToolCalls().get(i);
    // Show toolCall.name() and toolCall.arguments() for keys.get(i)
}
```

回复本身绝不会被更改：暂停的回复和工具结果会保留模型所提供的原始 ID。
基于位置的键取决于回复中工具调用的顺序，因此在恢复时，请使用存储时的原始回复及其原本的调用顺序。

## 决策 {#decisions}

`ToolCallDecisions` 为暂停回复中的每个工具调用持有一个 `ToolCallDecision`：

```java
ToolCallDecisions decisions = ToolCallDecisions.of(
        ToolCallDecision.allow("call_1"),
        ToolCallDecision.deny("call_2"),
        ToolCallDecision.deny("call_3", "The user wants an aisle seat, ask again."));
```

- `allow(key)` 允许调用运行。
- `deny(key)` 使用 `ToolCallDecision.DEFAULT_DENY_MESSAGE` 作为调用的结果回复给模型。
- `deny(key, message)` 使用你指定的消息回复给模型，以便模型做出反应（例如向用户提问）。

管理器在运行任何操作之前都会强制执行三条规则，违背其中任何一条都将抛出 `IllegalArgumentException`：

- **回复中的每个调用都需要一个决策**，包括策略未标记的调用。
  恢复时不会再次查阅策略，因此调用不会因为在此期间工具或策略发生变更而侥幸漏网。
- **决策必须指定回复中的某一个调用。**
- **被允许的调用仅能通过 Prompt 中携带的工具运行。**
  恢复时绝不会回退到按名称解析工具。

## 恢复对话 {#resuming}

通过管理器运行这些决策，传入模型作答时所用的包含工具的 Prompt，以及暂停的回复。
结果中的对话历史记录以该回复和包含每个调用结果的 `ToolResponseMessage` 结尾，其顺序与模型请求时的顺序一致。

后续如何继续取决于谁来维护对话。

### 由你的应用程序维护对话 {#resuming-application-conversation}

将对话作为 Prompt 传入，并继续发送完整的历史记录：

```java
ToolCallingChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new BookingTools()))
    .build();

// The conversation the model answered with the paused reply
Prompt prompt = new Prompt(conversation, options);

ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, reply, decisions);

String answer = chatClient.prompt()
    .messages(result.conversationHistory())
    .call()
    .content();
```

Prompt 可以以暂停的回复本身结尾，历史记录中随后会将其保留一次。

### 由 Chat Memory Advisor 维护对话 {#resuming-chat-memory}

::: info
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 起已弃用，计划在 3.0.0 中移除，推荐使用[会话内存](../session.md)；请参阅[迁移到会话内存](../chat-memory.md#chat-memory-migration)。
:::

Memory 中已经保存了用户消息和暂停的回复。
仅发送工具结果，即历史记录中的最后一条消息：

```java
ToolExecutionResult result = toolCallingManager.executeToolCalls(
        new Prompt(List.of(), options), reply, decisions);

List<Message> history = result.conversationHistory();

String answer = chatClient.prompt()
    .messages(history.get(history.size() - 1))
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

这适用于 Memory Advisor 位于[循环外部](./tools.md#outside-the-loop)（默认）和[循环内部](./tools.md#inside-the-loop)的情况。
在这两种情况下，Memory 最终都会包含用户消息、带工具调用的回复、工具结果以及最终答案，这正是模型提供商所期望的顺序。

### 包含多个回合的轮次 {#multi-round-turns}

一个轮次（turn）在暂停之前可以先运行某些工具。
例如，模型先使用无需把关的工具查询航班，然后请求使用需要把关的工具来预订。
暂停的响应仅携带发生暂停的那次回复，而不包含该轮次中较早的回合（round）：那些较早的工具调用和工具结果保留在循环内部。

这些回合最终保存在何处取决于 Memory Advisor 的放置位置：

- **循环外部**（默认）：Memory 永远看不到它们。
  恢复后的请求在发送给模型时不包含较早的结果，因此模型可能会缺少作为暂停调用依据的信息。
  自行维护对话的应用程序也存在相同的缺口，因为它只接收到了暂停的回复。
- **循环内部**：Memory 会在每个回合发生时将其存储。
  恢复后的请求携带整个轮次的信息，包括较早的工具调用和结果。

如果你的应用程序的轮次可能会在受控工具之前运行其他工具，请将 Memory Advisor 放置在循环内部：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .order(ToolCallingAdvisor.DEFAULT_ORDER + 100)
        .build())
    .defaultTools(new BookingTools())
    .build();
```

自动注册的 `ToolCallingAdvisor` 随后将仅转发每个回合的最新消息，并将历史记录交由 Memory 处理。
如果你自己注册 `ToolCallingAdvisor`，请在其构建器上调用 `disableInternalConversationHistory()`。
按照[由 Chat Memory Advisor 维护对话](#resuming-chat-memory)所示进行恢复。
在循环内部，Memory 会存储工具调用和工具结果，因此请确保你的 `ChatMemoryRepository` 支持它们。
请参阅[工具调用：循环内部](./tools.md#inside-the-loop)。

### 直接返回 (Return Direct) {#return-direct}

当回复中的每个调用均被允许，且调用的每个工具都有 `returnDirect = true` 时，`result.returnDirect()` 为 `true`。
此时工具结果即为最终答案，模型无需再查看它们。
使用 `ToolExecutionResult.buildGenerations(result)` 将它们转换为面向调用方的生成结果。
被拒绝的调用始终会将结果发送回模型。

### 工具调用限制 {#limits}

[工具调用限制](./tools.md#tool-call-limits)适用于被允许的调用。
恢复时，管理器会统计它在 Prompt 中找到的当前轮次的调用，因此不包含该轮次较早回合的 Prompt 统计到的调用数会更少。
当超出限制时，管理器会向你的应用程序抛出 `ToolCallLimitExceededException`，因为此时没有循环将其转换为回复。

## 安全注意事项 {#security}

管理器会运行你传入的回复中的工具调用及其实参。
**从终端用户无法篡改的存储中读取暂停的回复**：你自己的对话存储、Chat Memory 或会话日志。
绝不要直接从客户端请求中获取它。
能够编辑回复的客户端可以使用任意实参运行任意工具，并自行批准该调用。

框架不会：

- **验证批准者身份。**
  检查做决策的人是否有权批准该调用是你的应用程序的职责。
- **防止重放。**
  重复运行相同的决策会重复运行工具。
  请确保恢复操作具有幂等性，或记录该暂停已被解决。
- **清理拒绝消息。**
  拒绝消息会作为工具结果发送给模型。
  请将其视为来自决策提供者的模型输入予以对待。

## 废弃的暂停 {#abandoned-pauses}

如果人工始终没有做出决定，Chat Memory 将保留一条带有工具调用但没有工具结果的回复。
大多数模型提供商在下一次请求时都会拒绝此类对话。
在为存在待决暂停的对话接受新输入之前，请先解决该暂停，例如通过附带类似 "The user moved on." 的消息拒绝其所有调用。

使用[会话内存](../session/chat-client.md#session-chat-client-integrity)时，`SessionTurnAdvisor` 会在下一个轮次开始时使用中性的 "No result was recorded for this tool call." 回答待决暂停的调用，因此即使你没有主动解决暂停，对话仍能保持有效。
当需要让模型知道人工已拒绝时，请自行拒绝这些调用。
在接受新输入后，请不要再恢复该暂停。

## 工具搜索工具 (Tool Search Tool) {#tool-search}

工具调用确认支持与[工具搜索工具 (Tool Search Tool)](./tool-search-tool.md)配合使用。
搜索公开的工具会携带其元数据，因此标记为 `requiresConfirmation` 的已公开工具会像其他工具一样暂停循环。
使用携带完整工具集的 Prompt 恢复，该工具集与你在 `ChatClient` 上配置的相同。

与任何[包含多个回合的轮次](#multi-round-turns)一样，循环仅返回暂停的回复，而不返回其之前的搜索回合。
当 Memory Advisor 位于[循环内部](./tools.md#inside-the-loop)时，Memory 会保留这些回合，并且在恢复后会再次提供已公开的工具。
否则模型只能再次看到搜索工具，并在需要其他工具时重新搜索。

## 自定义工具调用管理器 {#custom-tool-calling-managers}

`ToolCallingManager.executeToolCalls(Prompt, ChatResponse, ToolCallDecisions)` 是一个默认方法，会抛出 `UnsupportedOperationException`。
委托给 `DefaultToolCallingManager` 的自定义管理器也应该委托此方法，就像 `GoogleGenAiToolCallingManager` 所做的那样。

## 另请参阅 {#see-also}

- [工具调用：用户受控的工具执行](./tools.md#user-controlled-tool-execution) — 自行驱动整个循环
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 负责暂停的循环
- [工具调用：内存与工具循环](./tools.md#memory-and-the-tool-loop) — Memory Advisor 的放置
- [工具搜索工具](./tool-search-tool.md) — 渐进式工具公开