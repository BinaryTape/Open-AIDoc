# 工具调用确认

某些工具不应仅仅因为模型请求就去运行。
预订航班、删除文件或发送电子邮件等操作，通常需要先经由人工审批。
Spring AI 允许你将此类工具标记为需要确认。
当模型调用这类工具时，工具调用循环将*暂停*：该回复中的任何工具调用都不会运行，并且回复会连同等待决策的调用一起返回给你的应用程序。
你的应用程序将它们呈现给人工，根据人工的决定运行该回复中的调用，并携带执行结果继续对话。

循环在等待期间不保留任何状态。
暂停是一次普通的响应，而恢复是一次普通的请求。
这使得该功能在框架端保持无状态，并且只要你的应用程序保留了对话，就能够在服务重启后继续工作。

::: info
工具调用确认自 Spring AI 2.1.0 起可用。
:::

## 工作原理 {#how-it-works}

确认检查位于 `ToolCallingManager` 中，该组件负责执行工具调用。
该管理器的所有调用方都会应用此检查，包括 `ToolCallingAdvisor` 循环、自定义循环以及[用户控制的执行](./loop.md#user-controlled-tool-execution)。

1. 模型回复一个或多个工具调用。
2. 在该回复的任何调用运行之前，管理器会向其 `ToolCallConfirmationPolicy` 询问哪些调用需要确认。
3. 如果有任何调用需要确认，管理器将抛出 `ToolCallConfirmationRequiredException`，并且该回复中的任何调用都不会运行。
4. `ToolCallingAdvisor` 捕获该异常并将回复返回给调用方，在响应元数据中列出等待决策的调用的键。键通常是调用的 ID。
5. 你的应用程序针对回复中的每个工具调用收集一个 `ToolCallDecision`：允许运行，或附带消息拒绝。
6. 你的应用程序通过 `ToolCallingManager.executeToolCalls(prompt, reply, decisions)` 结合这些决策运行回复中的调用。允许的调用会正常运行，而被拒绝的调用则以决策中的消息回复模型，而不是实际运行。
7. 你的应用程序将工具结果作为下一次请求发送给模型，对话继续进行。

## 标记需要确认的工具 {#marking-tools}

在默认策略下，当工具的元数据指明需要确认时，该工具就需要确认。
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

对于以编程方式定义的工具，在 `ToolMetadata` 上进行设置：

```java
ToolCallback bookFlight = FunctionToolCallback.builder("bookFlight", bookingService::book)
    .description("Book a flight")
    .inputType(BookingRequest.class)
    .toolMetadata(ToolMetadata.builder().requiresConfirmation(true).build())
    .build();
```

对 `flightStatus` 的调用会照常运行。
同时请求 `flightStatus` 和 `bookFlight` 的回复将整体暂停，以便人工在该回复的任何调用运行之前做出决定。

## 确认策略 {#confirmation-policy}

`ToolCallConfirmationPolicy` 决定哪些调用需要确认。
它能够感知工具调用本身（包含其名称与实参），以及调用将要运行的工具的元数据。

| 策略 | 需要确认的调用 |
| --- | --- |
| `ToolCallConfirmationPolicy.fromToolMetadata()` | 标记为 `requiresConfirmation` 的工具的调用。这是默认策略。 |
| `ToolCallConfirmationPolicy.forTools("bookFlight", "cancelBooking")` | 指定名称的工具的调用，无论其元数据如何设置。适用于你无法直接修改元数据的工具，例如 MCP 工具。 |
| `ToolCallConfirmationPolicy.none()` | 无需任何调用的确认。 |
| `policy.or(other)` | 两个策略中任意一个指定的调用。 |

由于该策略是一个函数式接口，它还可以检查实参：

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
`ChatClient` 和 Tool Search Tool 的自动配置都使用该管理器，你的应用程序在恢复时也可以通过注入它来使用。

可以通过属性指定其他工具的名称，例如你无法添加注解的工具（如 MCP 工具）：

```properties
spring.ai.tools.confirmation.tools=deleteFile,transferMoney
```

请使用模型可见的名称（包含任何前缀），因为与任何工具都不匹配的名称将不会生效。

对于需要检查调用本身的规则，请声明 `ToolCallConfirmationPolicy` Bean：

```java
@Bean
ToolCallConfirmationPolicy largeTransfers() {
    return (toolCall, toolMetadata) -> toolCall.name().equals("transferMoney")
            && amountOf(toolCall.arguments()) > 1_000;
}
```

自动配置会将标志、属性以及每个策略 Bean 使用 `or` 组合在一起：只要其中任何一项指定需要确认，该调用就需要确认。
因此，属性或 Bean 只能增加需要确认的调用，而无法将其移除。
停止遵循 `requiresConfirmation` 标志的唯一方法是显式禁用它，这会在启动时记录一条警告日志：

```properties
spring.ai.tools.confirmation.enabled=false
```

请仅在无人可以进行确认的场景下执行此操作（例如测试或批处理作业）。
列表中指定的工具和策略 Bean 仍会生效。

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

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

需要确认调用的工具名称列表，无论其元数据如何设置。

</td>
<td>

—

</td>
</tr>
</tbody>
</table>

若要完全控制策略，请声明你自己的 `ToolCallingManager` Bean，它将替换自动配置的 Bean。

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
    // 向用户展示这些调用及其名称和实参
}
```

::: warning
请使用 `chatResponse()` 或 `chatClientResponse()` 读取回复。
`content()` 返回的是暂停回复的文本内容，该内容通常为空，并且不会给出循环已暂停的迹象。
流式调用的 `content()` 则会直接结束。
:::

这些键指定了需要确认的调用。
但决策仍必须覆盖回复中的*每一个*调用，请参阅[决策](#decisions)。

在使用流式传输时，回复的文本会照常流式传输，最后一个数据块（chunk）会携带工具调用和等待确认的键。
请检查最后一个数据块，因为聚合后的响应不会携带这些键：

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

最后一个数据块会保留回复的结束原因（finish reason），因此循环外部的 Advisor 可以照常感知轮次的结束。

### 工具调用键 {#tool-call-keys}

决策通过键来指定回复中的调用。
调用的键就是它的 ID。
某些模型提供方返回的工具调用不带 ID，并且同一个回复可能会为两个调用指定相同的 ID。
此类调用改用其在回复中的位置命名：第一个调用为 `#0`，第二个调用为 `#1`，依此类推。

`ToolCallDecisions.toolCallKeys(message)` 会按照 `message.getToolCalls()` 的顺序返回回复中调用的键，以便你可以将每个调用与其键并排展示：

```java
AssistantMessage message = reply.getResult().getOutput();
List<String> keys = ToolCallDecisions.toolCallKeys(message);
for (int i = 0; i < keys.size(); i++) {
    AssistantMessage.ToolCall toolCall = message.getToolCalls().get(i);
    // 为 keys.get(i) 显示 toolCall.name() 和 toolCall.arguments()
}
```

回复本身绝不会被修改：暂停的回复和工具结果会携带模型原样给出的 ID。
位置键依赖于回复中工具调用的顺序，因此在恢复时，请使用存储的原样回复及其原始调用顺序。

## 决策 {#decisions}

`ToolCallDecisions` 为暂停回复中的每个工具调用保存一个 `ToolCallDecision`：

```java
ToolCallDecisions decisions = ToolCallDecisions.of(
        ToolCallDecision.allow("call_1"),
        ToolCallDecision.deny("call_2"),
        ToolCallDecision.deny("call_3", "The user wants an aisle seat, ask again."));
```

- `allow(key)` 允许该调用运行。
- `deny(key)` 以 `ToolCallDecision.DEFAULT_DENY_MESSAGE` 作为调用的结果回复模型。
- `deny(key, message)` 使用你指定的消息回复模型，以便模型作出应对（例如向用户提问）。

在运行任何内容之前，管理器会强制执行三条规则，违背任何一条都将抛出 `IllegalArgumentException`：

- **回复中的每个调用都需要一个决策**，包括策略未标记的调用。
  恢复执行时不会再次查验策略，因此调用不会因为期间工具或策略的变更而蒙混过关。
- **决策必须对应回复中的某一个调用。**
- **允许运行的调用只能使用 Prompt 携带的工具执行。**
  恢复执行时绝不会回退到按名称解析工具。

## 恢复对话 {#resuming}

通过管理器运行这些决策，并传入模型所响应的 Prompt（携带工具）以及暂停的回复。
结果中的对话历史记录以该回复以及一个包含每个调用结果（按模型请求的顺序）的 `ToolResponseMessage` 结尾。

后续如何继续取决于由谁来维护对话状态。

### 应用程序维护对话 {#resuming-application-conversation}

将对话作为 Prompt 传入，并传递完整的历史记录：

```java
ToolCallingChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new BookingTools()))
    .build();

// 模型以暂停回复进行响应的对话
Prompt prompt = new Prompt(conversation, options);

ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, reply, decisions);

String answer = chatClient.prompt()
    .messages(result.conversationHistory())
    .call()
    .content();
```

Prompt 也可以直接以暂停的回复本身结尾，此时历史记录中只会保留一份该回复。

### Chat Memory Advisor 维护对话 {#resuming-chat-memory}

::: info
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 起已弃用，并计划在 3.0.0 中移除，推荐使用[会话内存](../memory/session/index.md)；请参阅[迁移到会话内存](../upgrading/session-memory.md)。
:::

内存中已经保存了用户消息和暂停的回复。
仅需发送工具结果即可，即历史记录中的最后一条消息：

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

无论内存 Advisor 位于[循环外部](./loop.md#outside-the-loop)（默认设置）还是[循环内部](./loop.md#inside-the-loop)，这种方式均可正常工作。
在这两种情况下，内存最终都会按模型提供方预期的顺序保存：用户消息、包含工具调用的回复、工具结果以及最终答案。

### 包含多个轮次的交互（Multi-Round Turns） {#multi-round-turns}

一次交互轮次（Turn）在暂停之前可以运行多个工具轮次（Round）。
例如，模型先使用无需确认的工具查询航班，然后请求使用需要确认的工具进行预订。
暂停的响应仅包含导致暂停的回复，而不包含该 Turn 中较早的轮次：它们先前的工具调用和工具结果均保留在循环内部。

这些轮次最终保存在哪里取决于内存 Advisor 的放置位置：

- **位于循环外部**（默认设置），内存永远感知不到它们。
  恢复后的请求在到达模型时将不包含先前的结果，因此模型可能会缺少作为暂停调用依据的信息。
  自行维护对话的应用程序也存在相同的断层，因为它仅接收到暂停的回复。
- **位于循环内部**，内存会实时存储发生的每一个轮次。
  恢复后的请求将携带整个 Turn 的内容，包括较早的工具调用和结果。

如果你的应用程序的交互轮次可能在触发需要确认的工具之前运行其他工具，请将内存 Advisor 放置在循环内部：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .order(ToolCallingAdvisor.DEFAULT_ORDER + 100)
        .build())
    .defaultTools(new BookingTools())
    .build();
```

自动注册的 `ToolCallingAdvisor` 随后将仅转发系统消息和每个轮次的最新消息，而将历史记录交由内存管理。
如果你是自行注册 `ToolCallingAdvisor`，请在其构建器上调用 `disableInternalConversationHistory()`。
按照 [Chat Memory Advisor 维护对话](#resuming-chat-memory) 中的示例进行恢复。
在循环内部，内存会存储工具调用和工具结果，因此请确认你的 `ChatMemoryRepository` 支持这些内容。
请参阅[工具调用：循环内部](./loop.md#inside-the-loop)。

### 直接返回 (Return Direct) {#return-direct}

当回复中的每个调用都被允许执行，且每个被调用的工具都设置了 `returnDirect = true` 时，`result.returnDirect()` 将为 `true`。
此时工具结果即为最终答案，无需再发送给模型查看。
可以使用 `ToolExecutionResult.buildGenerations(result)` 将它们转换为面向调用方的生成结果。
只要包含被拒绝的调用，就始终会将结果发送回模型。

### 工具调用限制 {#limits}

[工具调用限制](./reference.md#tool-call-limits)适用于被允许的调用。
在恢复执行时，管理器会统计它在 Prompt 中发现的当前 Turn 的调用次数，因此没有包含该 Turn 较早轮次的 Prompt 统计到的调用次数会更少。
当超出限制且采用默认的 `onLimitExceeded(THROW)` 时，管理器会向你的应用程序抛出 `ToolCallLimitExceededException`，因为此时没有循环来将其转换为回复。
如果设置为 `RETURN_ERROR_RESPONSE`，超出限制的情况则会转变为工具结果。

## 安全考量 {#security}

管理器会根据你提供的回复及其实参来运行工具调用。
**请务必从最终用户无法修改的存储介质中读取暂停的回复**：例如你自己的对话存储库、聊天内存或会话日志。
切勿直接从客户端请求中获取。
能够篡改回复的客户端可以随意指定实参运行任意工具，并自行批准该调用。

框架不会执行以下操作：

- **对审批者进行身份验证。**
  核验做出决策的人员是否有权批准调用是你应用程序的职责。
- **防止重放。**
  对相同的决策执行两次将导致工具运行两次。
  请确保恢复操作具有幂等性，或者记录暂停已被处理。
- **净化拒绝消息。**
  拒绝消息会作为工具结果发送给模型。
  请将其视为来自提供决策方的模型输入并谨慎对待。

## 废弃的暂停 {#abandoned-pauses}

如果人工始终没有做出决定，聊天内存中将保留一条包含工具调用但没有工具结果的回复。
大多数模型提供方会在下一次请求时拒绝此类对话。
在为存在未决暂停的对话接收新输入之前，请先解决该暂停，例如通过附带类似 "The user moved on." 的消息拒绝其所有调用。

在使用[会话内存](../memory/session/chat-client.md#session-chat-client-integrity)时，`SessionTurnAdvisor` 会在下一个 Turn 开始时以中立的 "No result was recorded for this tool call." 回复未决暂停的调用，因此即使你没有显式处理暂停，对话依然有效。
当需要让模型明确获知人工拒绝了操作时，请自行拒绝这些调用。
接收新输入之后，切勿再恢复之前的暂停。

::: tip 社区：Spring AI Session Extensions
在使用[会话内存](../memory/session/index.md)时，由社区维护的项目 [Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) 提供的 [turn advisors](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/) 能够保持暂停并支持恢复。
它们会将挂起的调用记录在会话日志中，因此任何实例都能向人工展示这些调用（即使在重启之后）。
仅携带人工决策的调用会运行被允许的工具并继续该 Turn。
如果有新输入到达，它们会在接受新输入前先拒绝挂起的调用。
:::

## 工具搜索工具 (Tool Search Tool) {#tool-search}

工具调用确认功能可与 [Tool Search Tool](./tool-search.md) 配合使用。
通过搜索显露（disclose）出来的工具会携带其元数据，因此被显露的工具如果标记了 `requiresConfirmation`，会像其他工具一样暂停循环。
恢复时所使用的 Prompt 需携带完整的工具集，即你在 `ChatClient` 上配置的相同工具集。

循环仅会返回暂停的回复，而不会返回其之前的搜索轮次，这与任何[包含多个轮次的交互](#multi-round-turns)相同。
当内存 Advisor 位于[循环内部](./loop.md#inside-the-loop)时，内存会保留这些轮次，显露出的工具在恢复后会再次提供给模型。
否则，模型只能重新看到搜索工具，并在需要其他工具时重新执行搜索。

## 自定义工具调用管理器 {#custom-tool-calling-managers}

`ToolCallingManager.executeToolCalls(Prompt, ChatResponse, ToolCallDecisions)` 是一个默认方法，其默认实现会抛出 `UnsupportedOperationException`。
委托给 `DefaultToolCallingManager` 的自定义管理器也应当委托此方法，就像 `GoogleGenAiToolCallingManager` 所做的那样。

## 向用户提问 {#_asking_the_user_a_question}

确认机制是让人工审批模型已经决定调用的工具。
若要允许模型在工作期间向用户提问（例如在多个选项之间做出选择），请为其提供专门用于提问的工具。

::: tip 社区：Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md) 提供了 `AskUserQuestionTool`，它通过你的应用程序实现的处理程序向用户提出单选/多选题。
:::

## 另请参阅 {#see-also}

- [工具调用：用户控制的工具执行](./loop.md#user-controlled-tool-execution) — 自行驱动整个循环
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 能够暂停的循环
- [工具调用：内存与工具循环](./loop.md#memory-and-the-tool-loop) — 内存 Advisor 的放置位置
- [Tool Search Tool](./tool-search.md) — 渐进式工具公开