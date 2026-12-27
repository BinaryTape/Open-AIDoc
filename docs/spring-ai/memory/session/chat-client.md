# ChatClient 集成

`SessionAdvisors` 将会话接入 `ChatClient`，因此应用程序代码无需手动加载或追加历史记录。
`ChatClient` 是会话的一个挂载点，其本身是无状态的：Advisor 读取视图并追加事件，而会话则保持状态。
`SessionAdvisors` 构建了两个 Advisor，分别对应 `ChatClient` 调用的两个位置：

- `SessionMemoryAdvisor` 作用于每次模型调用，位于工具调用循环内部。
  它将活跃视图加载到提示词中，并存储请求的用户消息或工具结果以及模型的回复。
- `SessionTurnAdvisor` 作用于每次 `ChatClient` 调用，位于循环外部，因此无论循环如何结束，它都能看到调用的最终响应。
  一次调用对应会话的一个[轮次 (turn)](./concepts.md#session-concepts-turn)：包含用户消息、工具交互轮次以及回复。
  它在首次使用时创建会话，存储未经过模型轮次就结束的工具循环的结果，并在调用返回后压缩会话。

各自单独使用时的效果：

| 注册项 | 获得的能力 |
| --- | --- |
| 两者均注册（通过 `SessionAdvisors`） | 完整的会话：历史记录、压缩以及未经过模型轮次就结束的循环结果。 |
| 仅 `SessionMemoryAdvisor` | 历史记录，但不包含压缩；不存储 `returnDirect` 工具的结果。 |
| 仅 `SessionTurnAdvisor` | 不包含任何对话内容：不存储任何消息。 |

两者均位于 `spring-ai-session-advisor` 中；核心模块对 `ChatClient` 没有依赖。

![工具调用循环周围的会话 Advisor](/spring-ai/session/spring-ai-session-advisors.png)

## Advisor 的作用 {#_what_the_advisors_do}

![通过会话 Advisor 进行的 ChatClient 调用](/spring-ai/session/session-chat-client-sequence.svg)

在每次模型调用时，Memory Advisor 会执行以下操作：

1. 从 `SESSION_ID_CONTEXT_KEY` 解析会话 ID（每个请求中必须包含该键），并在会话不存在时创建会话。
   由该 Advisor 创建的会话将获取 `SESSION_METADATA_CONTEXT_KEY` 中的元数据，例如 [智能体属性 (agent attributes)](./concepts.md#session-concepts-session)。
2. 使用配置的 `eventFilter`（并与单个请求的过滤器合并）读取活跃视图，且始终在视图范围内：已被压缩覆盖的事件永远不会进入提示词中。
3. 构建提示词：首先是最新存储的系统消息（如果有）以及请求中的系统消息，完全重复的内容只保留一份；然后是请求尚未携带的历史记录；最后是请求的消息。
   从工具循环的第二轮开始，该循环的提示词已包含截至当前轮次的内容，因此仅在前面追加该轮次之前的历史记录。
4. 存储请求末尾的用户消息（受 `MessageFilter` 约束），或者始终存储其工具结果。
5. 在模型响应后，存储回复（受 `MessageFilter` 约束），但包含工具调用的回复始终会被存储。

在每次 `ChatClient` 调用时，Turn Advisor 会查找或创建会话，并为先前轮次中遗留的未返回结果的工具调用提供应答；在调用返回后，它会存储未经过模型轮次就结束的循环的工具结果（例如 `returnDirect` 工具，或超出了工具调用次数限制），并运行压缩触发器。

## 配置 {#_setup}

`SessionAdvisors` 会按照默认顺序构建这两个 Advisor，将其置于 `ChatClient` 自身注册的工具调用循环周围：Turn Advisor 位于循环外层（`Ordered.HIGHEST_PRECEDENCE + 200`），Memory Advisor 位于循环内层（`HIGHEST_PRECEDENCE + 1000`）。

![会话 Advisor](/spring-ai/session/session-advisors-classes.svg)

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
        .asyncCompaction(true)                                    // 在回复返回后进行压缩
        .sessionIdInToolContext(true)                             // 让会话工具能够找到会话 ID
        .memory(memory -> memory.eventFilter(EventFilter.lastN(50)))  // 自定义 memory advisor
        .build())                                                 // 一个 List<Advisor>：先是 turn，然后是 memory
    .build();

String answer = chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

若要自行安排 Advisor 的位置，可以逐个构建它们：

```java
SessionTurnAdvisor turn = SessionTurnAdvisor.builder(sessionService)
    .compactionTrigger(new TurnCountTrigger(20))
    .compactionStrategy(WindowCompactionStrategy.builder().lastTurns(10).build())
    .asyncCompaction(true)
    .build();

SessionMemoryAdvisor memory = SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.lastN(50))
    .messageFilter(MessageFilter.skipEmptyMessages())
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(turn, memory)
    .build();
```

压缩触发器与策略必须同时设置：仅设置其中一项会导致 `build()` 抛出异常。
使用 `asyncCompaction(true)` 时，压缩会在回复返回后在 Advisor 的 `Scheduler` 上运行，因此生成摘要的策略不会给回复延迟增加模型调用的时间；调用方上下文（例如安全上下文）也会随之传递：包括阻塞型调用方的线程局部变量（ThreadLocal），或响应式调用方在 Reactor 上下文中携带的内容。
每个 Advisor 一次只针对单个会话运行一个压缩任务；若新轮次的写入超出了正在进行的压缩，这些写入仍会保留在视图中并以相同的摘要落盘，只有遇到另一个压缩边界或持续被后续轮次超越时，它才会让步直至下一轮次。
压缩遵循尽力而为（best-effort）原则：若发生失败，会记录日志并正常返回回复。

使用 `sessionIdInToolContext(true)` 时，Turn Advisor 会将会话 ID 放入每次调用的工具上下文中，以便[会话回溯工具](./recall.md#session-recall-tool)在无需于调用上显式声明 `toolContext(..)` 的情况下找到它。
该选项默认关闭：开启后调用的每个工具都能看到会话 ID，并且 MCP 服务器会将其作为请求元数据接收。
[向工具提供会话 ID](./recall.md#session-recall-session-id) 列出了相关影响。

::: info
Memory Advisor 的默认顺序将其置于 `ToolCallingAdvisor` 的循环内部，因此它每轮运行一次。
这是经过深思熟虑的设计：每轮的提示词都会从会话中重新构建，并且仅存储每轮末尾的消息和模型的回复。
`SessionMemoryAdvisor` 是一个 `MemoryAdvisor`，因此 `ChatClient` 自身注册的循环在运行时会关闭其自带的历史记录，仅发送系统提示词和最新的工具结果；若循环配置为开启历史记录，则会发送截至当前轮次的内容（加载的历史记录以此结尾），并且仅在重叠部分之前追加历史记录。
消息按内容进行比对，而不是按对象同一性比对，因此即使仓库不保留消息元数据，该检查依然有效。
空白的系统消息（循环在请求缺少系统消息时的占位符）不会被发送。
:::

## 上下文键 {#session-chat-client-keys}

| 键 | 值 | 用途 |
| --- | --- | --- |
| `SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY` | `"chat_memory_conversation_id"`，等同于 `MemoryAdvisor.CONVERSATION_ID` | 调用运行所针对的会话。由 `SessionAdvisors.session(id)` 设置。如果省略该键，将抛出 `IllegalStateException`：因为共享的默认会话会无提示地合并不同用户的历史记录。 |
| `SessionMemoryAdvisor.SESSION_METADATA_CONTEXT_KEY` | `"chat_memory_session_metadata"` | Advisor 在首次使用时创建会话所使用的元数据 `Map<String, Object>`；对已存在的会话忽略。可以通过 `.defaultAdvisors(a -> a.param(SESSION_METADATA_CONTEXT_KEY, Map.of(SessionAttributes.AGENT_NAME, "support")))` 一次性设置智能体属性；传递了自定义 Map 的请求将整体替换该默认值。 |
| `SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY` | `"chat_memory_event_filter"` | 与 Advisor 的过滤器合并的单请求级 `EventFilter`。 |
| `SessionMemoryAdvisor.REQUEST_EVENT_ID_CONTEXT_KEY` | `"chat_memory_request_event_id"` | 由 Advisor 设置：存储请求末尾的用户或工具消息的事件 ID；未存储时不存在。可从转发的请求或 `call().chatClientResponse().context()` 中读取。 |
| `SessionMemoryAdvisor.RESPONSE_EVENT_IDS_CONTEXT_KEY` | `"chat_memory_response_event_ids"` | 由 Advisor 在响应上设置：存储回复中 assistant 消息的事件 ID 列表（`List<String>`），未存储时为空。 |

## 单请求过滤器 {#session-chat-client-filter}

通过 `EVENT_FILTER_CONTEXT_KEY` 传入 `EventFilter`，可以在无需重新配置 Advisor 的情况下缩小单次调用的历史记录范围：

```java
String answer = chatClient.prompt()
    .user("Quick summary please")
    .advisors(a -> a
        .param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId)
        .param(SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY, EventFilter.lastN(5)))
    .call()
    .content();
```

请求中的过滤器通过 `EventFilter.merge` 合并到 Advisor 的过滤器之上：以请求中指定的类型与窗口为准，标志位进行“或”运算，且视图始终会被合并进来。
请参阅[事件过滤](./event-filter.md)。

## 存储的内容 {#session-chat-client-stored}

`EventFilter` 控制将哪些已存储的事件加载到提示词中，而 `MessageFilter` 则控制哪些消息能够被存储。
被过滤器拒绝的消息永远不会被持久化；发出的提示词不受影响。

|  | `EventFilter`（读取侧） | `MessageFilter`（写入侧） |
| --- | --- | --- |
| 适用时机 | 模型调用前加载历史记录时 | 追加请求消息和回复时 |
| 作用对象 | 已存储的 `SessionEvent` | 即将存储的 `Message` |
| 拒绝的项目 | 保留在日志中，对提示词隐藏 | 绝不写入 |
| 工具消息 | 缺少对应项的工具调用或结果会从提示词中丢弃 | 无论过滤器如何设置，始终存储 |

```java
SessionMemoryAdvisor.builder(sessionService)
    // 从不存储包含 "confidential" 的消息，但仍跳过空回复
    .messageFilter(MessageFilter.containsText("confidential").negate().and(MessageFilter.skipEmptyMessages()))
    .build();
```

| 工厂方法 | 行为 |
| --- | --- |
| `MessageFilter.all()` | 存储所有消息。 |
| `MessageFilter.skipEmptyMessages()` | 跳过不包含文本、工具调用及媒体内容的 assistant 消息；此为默认行为。某些模型会拒绝在重放历史记录时出现空的 assistant 消息。 |
| `MessageFilter.byMessageType(types…)` | 仅存储列出的消息类型。 |
| `MessageFilter.containsText(keyword)` | 仅存储文本包含指定关键字的消息（不区分大小写）。 |

`MessageFilter` 是一个函数式接口，过滤器可通过 `and()`、`or()` 和 `negate()` 进行组合。
自定义过滤器会替换默认过滤器，因此请将其与 `skipEmptyMessages()` 组合使用以保留该防护能力。

无论过滤器如何设置，工具调用与工具结果始终会被存储：单独缺少其中任何一部分都会构成所有提供商都会拒绝的提示词。
若想让工具交互不出现在提示词中，应在读取时将其隐藏；此时 Advisor 会丢弃缺少对应结果的工具调用：

```java
SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.builder().messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT)).build())
    .build();
```

## 工具调用完整性 {#session-chat-client-integrity}

每个提供商都会拒绝其中包含工具调用的 assistant 消息后面没有紧跟用于应答的工具消息的提示词。
Advisor 在两端防止此类情况发生，且无需修改日志：

- **窗口保持轮次完整性。**
  `lastN` 窗口会被仓库自动延伸至其落入的轮次的起始位置，因此绝不会出现读取到工具调用却未读取到其结果的情况。
- **读取保护。**
  加载历史记录后，如果某个 assistant 工具调用的所有调用未能完全被紧随其后的工具消息应答，则该调用会从提示词中丢弃；同样，未应答任何前置调用的工具消息也会被丢弃。
  Advisor 会记录一条 `WARN` 日志指出可能的原因：隐藏了 `TOOL` 事件的 `messageTypes` 过滤器，或者是中途失败的循环。
- **写入侧保护。**
  工具调用与工具结果始终会被存储。
  在调用后未经过模型轮次就结束的循环不会自行存储任何结果：例如 `returnDirect` 工具，或超出了工具调用次数限制。
  `SessionTurnAdvisor` 此时会负责存储它们：直接返回的结果；或者在超出限制时，存储已执行调用的结果、针对突破限制调用的违例信息，以及针对其后续调用的备注说明。
- **先前轮次遗留的未闭合调用。**
  一个轮次可能会以已存储工具调用但无结果的形式结束：循环在[需要确认的工具调用](../../tools/confirmation.md)处暂停，而用户发送了新消息而非做出决策；或者循环在回复存储后发生失败。
  当下一轮开始时，`SessionTurnAdvisor` 会在日志中用 `SessionTurnAdvisor.UNANSWERED_TOOL_RESULT`（"No result was recorded for this tool call."）应答每一个此类调用，从而使模型能够看到该调用，且读取保护也不会丢弃任何内容。
  该文本仅陈述日志已知的事实而不多作推断：因为在失败的循环之后，工具实际上可能已经运行过了。
  若请求携带了这些调用的结果（即恢复确认流程的方式），则不会对其进行干预。
  写入操作包含版本检查：若已有其他写入方先存储了结果，则不会添加任何内容。

根据日志记录的内容，存在以下三个限制：

- **每个会话一次只能进行一个调用。**
  日志无法表明某个轮次是否仍在运行。
  当某个工具仍在运行时对该会话发起第二次调用，会检测到与放弃暂停后相同的未闭合工具调用并对其进行应答；随后真实的结果作为第二个应答返回，并被读取保护丢弃。
  同一会话上的两个并发调用也会导致它们的消息相互交错。
  请在应用程序中对同一会话的调用进行串行化。
- **新输入会关闭暂停状态。**
  一旦接受了新消息，暂停中的调用就会被应答。
  之后请勿恢复该确认：其工具结果将成为第二个应答。
  若要记录用户拒绝了该调用，请在接受新消息之前自行拒绝这些调用；请参阅[放弃暂停](../../tools/confirmation.md#abandoned-pauses)。
- **全有或全无。**
  对于仅携带部分未闭合调用结果的请求，整体将不作处理；读取保护随后会从提示词中丢弃该回复及这些结果。

::: tip 社区：Spring AI Session Extensions
[Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) 是一个由社区维护的项目，它会在会话日志中记录轮次是否正在运行。
其 [Turn Advisor](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/) 包装在会话 Advisor 的外层。
它们会在轮次运行时拒绝针对该会话的第二次调用，允许另一个实例中断正在运行的轮次，并将等待确认的工具调用保留为挂起的轮次，以便任何实例均可将其恢复。
:::

## 流式传输与线程 {#_streaming_and_threads}

对于 `stream()`，两个 Advisor 都会在 `Scheduler`（默认为 `BaseAdvisor.DEFAULT_SCHEDULER`）上执行其会话读取与写入操作。
`call()` 则在调用线程上运行它们；只有采用 `asyncCompaction(true)` 的异步压缩才会在调度器上运行。
在流式传输中，回复的聚合与压缩会重新发布到调度器上，因此没有任何逻辑会在模型的流式线程上运行。
流式传输的数据块（chunk）不携带 `RESPONSE_EVENT_IDS_CONTEXT_KEY`。