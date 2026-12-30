# Advisors

每次 `ChatClient` 调用都由一条 Advisor 链执行。
Advisor 是一个环绕模型调用运行的组件：它可以在模型看到请求之前更改请求，在代码看到响应之前更改响应，多次调用模型，或者完全不调用模型直接返回响应。
Advisor 之于 `ChatClient`，就像过滤器（Filter）之于 Servlet 容器。

`ChatClient` 的大多数功能都是 Advisor：
[会话内存](../memory/session/chat-client.md)、[检索增强生成](../rag/index.md)、[工具调用循环](../tools/loop.md)、[架构验证](../structured-output/validation.md)、[护栏](../resilience/guardrails.md)以及日志记录。
甚至对模型的调用本身也是由一个 Advisor 发起的，即链中的最后一个 Advisor。
要理解 `ChatClient` 调用执行了什么操作，只需查看其 Advisor 链即可。
对于基于 `ChatClient` 构建的智能体（Agent），该链是其[测试夹具](../agents/index.md#agent-harness)（即智能体中除模型以外的部分）的主干。

## 四条规则模型 {#advisor-model}

1. **调用是对已排序堆栈的一次单向传递。**
   `ChatClient` 根据调用中各 Advisor 的顺序（Order）对其进行排序，并从第一个依次运行到最后一个（最后一个负责调用模型）。
   请求作为 `ChatClientRequest` 沿链向下传递，响应则作为 `ChatClientResponse` 沿链向上传递。
2. **每个 Advisor 都环绕链的其余部分运行。**
   它包含在调用下一个 Advisor 之前运行的代码，以及在下一个 Advisor 返回之后运行的代码。
   两者都可以读写生命周期长于该调用的状态，例如[会话](../memory/session/index.md)。
3. **Advisor 决定链的其余部分如何执行。**
   它可以继续传递请求、多次运行链的其余部分，或者完全不运行后续部分直接返回。
4. **递归 Advisor 会倍增其后续组件的执行次数。**
   位于所有递归 Advisor 之前的 Advisor 在每次调用中仅运行一次。
   位于递归 Advisor 之后的 Advisor 在其每轮递归中都会运行一次。

以下各节将对每条规则进行详细解释。

## Advisor 链 {#_the_advisor_chain}

对于每次调用，`ChatClient` 都会构建一条链：

1. 获取在构建器上通过 `defaultAdvisors(…)` 注册的 Advisor，以及通过 `advisors(…)` 添加到本次调用中的 Advisor。
2. 添加 `ToolCallingAdvisor`（除非链中已包含该 Advisor，或禁用了自动注册）。
   即使调用没有配置工具，它也会执行此操作，因为在调用运行过程中其他 Advisor 可能会添加工具。
3. 在末尾添加 `ChatModelCallAdvisor` 和 `ChatModelStreamAdvisor`。
   它们会将 `.entity(…)` 的格式指令或[原生结构化输出](../structured-output/native.md)的架构添加到 prompt 中，并调用聊天模型。
4. 根据 Advisor 的顺序对其进行排序。

以下链使用了会话内存、检索和架构验证：

![ChatClient 调用的 Advisor 链](/spring-ai/spring-ai-advisor-chain.svg)

链在运行过程中会被消耗：每个 Advisor 都会从中取出下一个 Advisor。
因此，`ChatClient` 会为每次调用构建一条新链。

每个 Advisor 都可以决定如何执行：

- **传递请求，并更改请求或响应。** `QuestionAnswerAdvisor` 将文档添加到 prompt 中，而 `SessionMemoryAdvisor` 会在模型调用前保存请求的最后一条消息，并在调用后保存回复。
- **多次运行链的其余部分。** `ToolCallingAdvisor` 会在每个工具轮次中重新运行其后的所有内容；当响应与架构不匹配时，`StructuredOutputValidationAdvisor` 也会这样做。
  参见[递归 Advisor](./recursive.md)。
- **不调用链的其余部分直接回答。** 当输入包含违禁词时，`SafeGuardAdvisor` 会返回拒绝信息；`SemanticCacheAdvisor` 则直接返回缓存的答案。

## 顺序 {#_order}

Advisor 的顺序（来自 `getOrder()`）决定了它在链中的位置：

- Order 值最低的 Advisor 在去往模型方向最先运行，而在返回方向最后运行。
  该链的工作方式类似于堆栈。
- `Ordered.HIGHEST_PRECEDENCE` 具有最小值，而 `Ordered.LOWEST_PRECEDENCE` 具有最大值。
- 具有相同 order 的 Advisor 的运行顺序是不确定的。

相对于递归 Advisor 的位置最为关键，而工具循环是每条链都具备的递归 Advisor。
位于 `ToolCallingAdvisor` 之前的 Advisor 每次调用只运行一次。
位于它之后的 Advisor 会在每个工具轮次中重新运行，并能看到每个中间请求和响应。
例如，`SessionTurnAdvisor` 放置在循环之前，以便每次对话轮次仅记录一次；而 `SessionMemoryAdvisor` 放置在循环之后，使每一轮都能看到包含先前轮次工具调用在内的完整对话。

对于其他任何递归 Advisor 同样适用，且轮次会相乘：位于两个递归 Advisor 之后的 Advisor 会在这两个 Advisor 的每一轮中都运行。

| Advisor | 默认顺序 | 位置 |
| --- | --- | --- |
| `SessionTurnAdvisor`, `MessageChatMemoryAdvisor`, `VectorStoreChatMemoryAdvisor`, `SemanticCacheAdvisor` | `HIGHEST_PRECEDENCE + 200` | 工具循环之前 |
| `ToolCallingAdvisor`, `ToolSearchToolCallingAdvisor` | `HIGHEST_PRECEDENCE + 300` | 工具循环 |
| `SessionMemoryAdvisor` | `HIGHEST_PRECEDENCE + 1000` | 工具循环内部 |
| `QuestionAnswerAdvisor`, `RetrievalAugmentationAdvisor`, `SafeGuardAdvisor`, `SimpleLoggerAdvisor` | `0` | 工具循环内部 |
| `StructuredOutputValidationAdvisor` | `LOWEST_PRECEDENCE - 2000` | 靠近模型，以便重试时仅重复执行模型调用 |
| `ChatModelCallAdvisor`, `ChatModelStreamAdvisor` | `LOWEST_PRECEDENCE` | 最后：调用模型 |

内置的 Advisor 允许你通过它们的构建器更改其顺序。
当 `ChatClient` 自动注册 `ToolCallingAdvisor` 并发现链中位于其后存在 `MemoryAdvisor`（如 `SessionMemoryAdvisor`）时，它会关闭该 Advisor 内部的对话历史记录，并将工具轮次的历史记录交由该内存 Advisor 处理。
如果你手动注册 `ToolCallingAdvisor`，请在其构建器上调用 `disableInternalConversationHistory()` 以获得相同的行为。

## Advisor 会运行多次 {#advisors-repeatable}

对于同一个用户请求，Advisor 可能会运行多次：

- **在其前面的递归 Advisor 的每个轮次中运行一次。**
  在默认链中，位于 `ToolCallingAdvisor` 之后的每个 Advisor 都会在每个工具轮次中重新运行。
- **当应用程序再次发送请求时重新运行。**
  失败后的重试将从第一个 Advisor 开始重新运行整条链。
  在工具调用等待确认后[恢复对话](../tools/confirmation.md#resuming)的调用也是如此。

因此，Advisor 必须具备可重复性：当它再次运行时，产生的结果与运行一次相同。

- **仅更改请求或响应的 Advisor，如果根据接收到的请求计算变更，则具有可重复性。**
  递归 Advisor 会自行构建每一轮的请求。
  某个 Advisor 在某一轮中所做的更改不会出现在下一轮的请求中，因此该 Advisor 会再次执行修改。
- **每次调用中必须仅执行一次的工作应置于递归 Advisor 之前。**
  `SessionTurnAdvisor` 正是出于此原因而在工具循环之前运行。
- **绝对不能执行两次的工作需要有记录。**
  发送通知或扣费的 Advisor 会在一个生命周期长于该调用的存储区中，首先检查其是否已经执行过该操作。
  当应用程序再次发送请求时，Advisor 保存在内存中的任何内容都不会保留下来。

[编写 Advisor](./custom.md#repeatable-advisors) 介绍了如何在自定义 Advisor 中遵循此规则。

## 注册 Advisor {#_registering_advisors}

在构建器上一次性注册每次调用都需要的 Advisor。
将单个调用所需的 Advisor 添加到该调用中：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(SessionAdvisors.builder(sessionService).build()) // 会话内存 Advisor
	.defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore).build()) // 检索
	.build();

String answer = chatClient.prompt()
	.user(userText)
	.advisors(SessionAdvisors.session(sessionId)) // 会话 Advisor 的参数
	.advisors(new SimpleLoggerAdvisor()) // 仅用于本次调用的 Advisor
	.call()
	.content();
```

`advisors(…)` 还可以向链中的 Advisor 传递参数。
`SessionAdvisors.session(sessionId)` 是 `advisors(a -> a.param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId))` 的便捷简写，其键与 `MemoryAdvisor.CONVERSATION_ID` 相同。
每个 Advisor 都会在其文档中说明其读取的参数。

[ChatClient 中的 Advisor 与内存](../chatclient/advisors.md)展示了更多配置，例如日志记录和工具调用 Advisor 的选项。

## 请求、响应与上下文 {#_the_request_the_response_and_the_context}

`ChatClientRequest` 包含 `Prompt` 和一个上下文映射，而 `ChatClientResponse` 包含 `ChatResponse` 和相同的上下文。
`ChatClient` 会根据通过 `advisors(…)` 提供的参数为每次调用创建上下文，并添加它自己的条目，例如 `.entity(…)` 的输出格式。

Advisor 使用上下文相互传递信息以及在自身各阶段之间传递信息：Advisor 可以在向下传递时向上下文中放入一个条目，并在向上传递时读取它。
请求和响应的 `mutate()` 方法会创建一个更改后的副本，例如包含增强 prompt 的副本。

## 工具调用 Advisor {#_the_tool_calling_advisor}

除了负责调用模型的 Advisor 之外，`ToolCallingAdvisor` 是 `ChatClient` 自行添加的唯一 Advisor。
一条链最多只能有一个实现 `ToolAdvisor` 的 Advisor，因此添加你自定义的 `ToolCallingAdvisor` 或其子类（例如 `ToolSearchToolCallingAdvisor`）会替换默认的 Advisor。

要禁用自动注册（例如自行运行工具循环）：

- 对于自动配置的 `ChatClient` 的每次调用，设置 `spring.ai.chat.client.tool-calling.enabled=false`；
- 对于单次调用，添加 `.advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))`。

参见 [ToolCallingAdvisor](../tools/tool-calling-advisor.md) 和[工具调用循环](../tools/loop.md)。

## 可观测性 {#_observability}

链中的每个 Advisor 都会被观测：`spring.ai.advisor` 观测项会测量在该 Advisor（包括位于其后的 Advisor）中花费的时间，并附带其名称和顺序。
在跟踪中，调用的 Advisor 链会显示为嵌套的 span。
参见[可观测性](../observability/index.md#_chat_client_advisors)。

## Advisor API {#_the_advisor_api}

Advisor 接口位于 `org.springframework.ai.chat.client.advisor.api` 包中：

![Advisor API](/spring-ai/spring-ai-advisor-api.svg)

- `CallAdvisor` 增强 `call()`，而 `StreamAdvisor` 增强 `stream()`。
  若要同时适用于两者，Advisor 应同时实现这两个接口。
- `BaseAdvisor` 通过 `before(…)` 和 `after(…)` 两个方法实现了这两个接口，适用于需要修改请求和响应但无需控制链其余部分调用的 Advisor。
- `CallAdvisorChain` 和 `StreamAdvisorChain` 负责调用下一个 Advisor。
  它们的 `copy(after)` 方法会创建一个包含指定 Advisor 之后所有 Advisor 的链，递归 Advisor 会多次调用该链。
- `ToolAdvisor` 和 `MemoryAdvisor` 是标记接口。
  `ChatClient` 使用它们来在链中查找工具调用 Advisor 和内存 Advisor。

[编写 Advisor](./custom.md) 介绍了如何实现它们。

## 本节内容 {#_in_this_section}

- [内置 Advisor](./built-in.md)
- [编写 Advisor](./custom.md)
- [递归 Advisor](./recursive.md)