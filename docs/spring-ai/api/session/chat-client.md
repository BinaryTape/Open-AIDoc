# ChatClient 集成

`SessionAdvisors` 将 session 连接到 `ChatClient` 中，因此应用程序代码无需手动加载或追加历史记录。
`ChatClient` 是 session 的一个载体，其本身是无状态的：advisor 读取视图并追加事件，session 则保留状态。
`SessionAdvisors` 构建两个 advisor，分别对应 `ChatClient` 调用中的两个位置：

- `SessionMemoryAdvisor` 作用于每次模型调用，位于工具调用循环内部。
  它将活动视图加载到 prompt 中，并存储请求的用户消息或工具结果以及模型的回复。
- `SessionTurnAdvisor` 作用于每次 `ChatClient` 调用，位于循环外部，因此无论循环如何结束，它都能看到调用的最终响应。
  一次调用即 session 的一个[轮次 (turn)](./concepts.md#session-concepts-turn)：包含用户消息、工具交互轮数和回复。
  它在首次使用时创建 session，存储在没有模型交互轮的情况下结束的工具循环的结果，并在调用返回后压缩 session。

各自独立使用时的效果：

| 已注册 | 你将获得 |
| --- | --- |
| 通过 `SessionAdvisors` 注册两者 | 完整的 session：历史记录、压缩以及在没有模型交互轮的情况下结束的循环结果。 |
| 仅 `SessionMemoryAdvisor` | 历史记录，不包含压缩；不会存储 `returnDirect` 工具的结果。 |
| 仅 `SessionTurnAdvisor` | 不包含任何对话内容：它不存储任何消息。 |

两者均位于 `spring-ai-session-advisor` 中；核心模块对 `ChatClient` 没有依赖。

![工具调用循环周围的 session advisor](/spring-ai/session/spring-ai-session-advisors.png)

## Advisor 的作用 {#_what_the_advisors_do}

![通过 session advisor 进行的 ChatClient 调用](/spring-ai/session/session-chat-client-sequence.svg)

在每次模型调用时，内存 advisor 会：

1. 从 `SESSION_ID_CONTEXT_KEY` 解析 session id（每个请求中都必须提供），如果 session 不存在则进行创建。
   由 advisor 创建的 session 会获取 `SESSION_METADATA_CONTEXT_KEY` 的元数据，例如 [agent attributes](./concepts.md#session-concepts-session)。
2. 使用配置的 `eventFilter`（并与按请求设置的过滤器合并）读取活动视图，且始终在视图范围内：已被压缩涵盖的事件绝不会传递到 prompt 中。
3. 构建 prompt：首先是最新存储的系统消息（如果有）和请求的系统消息，完全重复的消息仅保留一条；然后是请求尚未携带的历史记录；最后是请求自身的消息。
   从工具循环的第二轮开始，循环的 prompt 会携带当前轮次迄今为止的内容，因此仅在前面追加其之前的历史记录。
4. 受 `MessageFilter` 约束存储请求末尾的用户消息，或始终存储其工具结果。
5. 在模型响应后，受 `MessageFilter` 约束存储回复，但包含工具调用的回复始终会被存储。

在每次 `ChatClient` 调用时，轮次 advisor 会查找或创建 session，并应答先前轮次中遗留的未返回结果的工具调用；调用返回后，它会存储在没有模型交互轮的情况下结束的循环的工具结果（例如 `returnDirect` 工具，或超出工具调用限制的情况），并运行压缩触发器。

## 配置设置 {#_setup}

`SessionAdvisors` 以默认顺序围绕 `ChatClient` 自身注册的工具调用循环构建这两个 advisor：轮次 advisor 位于其外部（`Ordered.HIGHEST_PRECEDENCE + 200`），内存 advisor 位于其内部（`HIGHEST_PRECEDENCE + 1000`）。

![Session advisor](/spring-ai/session/session-advisors-classes.svg)

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
        .asyncCompaction(true)                                    // 在回复返回后进行压缩
        .sessionIdInToolContext(true)                             // 允许 session 工具查找 session id
        .memory(memory -> memory.eventFilter(EventFilter.lastN(50)))  // 自定义内存 advisor
        .build())                                                 // List<Advisor>：先是轮次 advisor，然后是内存 advisor
    .build();

String answer = chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

若要自行放置这些 advisor，可以逐个构建它们：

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

压缩触发器和策略必须同时设置：仅设置其中一项会导致 `build()` 抛出异常。
启用 `asyncCompaction(true)` 后，压缩将在回复返回后在 advisor 的 `Scheduler` 上运行，因此总结策略不会为回复延迟增加模型调用开销；调用方的上下文（例如安全上下文）也会随之传递：包括阻塞型调用方的线程局部变量，或响应式调用方在 Reactor 上下文中携带的内容。
同一个 advisor 一次只对每个 session 运行一次压缩；如果新的轮次写入赶超了当前正在进行的压缩，压缩会将它们保留在视图中并以相同的总结落地，只有当遇到另一个压缩的边界、或者后续轮次持续赶超它时，它才会退让直到下一个轮次。
压缩是尽力而为的：如果失败会记录日志，并正常返回回复。

启用 `sessionIdInToolContext(true)` 后，轮次 advisor 会将 session id 放入每次调用的工具上下文中，以便 [session recall tool](./recall.md#session-recall-tool) 无需在调用上指定 `toolContext(..)` 即可找到它。
该选项默认关闭：开启后调用的每个工具都会看到 session id，并且 MCP 服务器会将其作为请求元数据接收。
[Giving the tool the session id](./recall.md#session-recall-session-id) 列出了其带来的影响。

::: info
内存 advisor 的默认顺序将其置于 `ToolCallingAdvisor` 的循环内部，因此它每轮运行一次。
这是有意为之的：每一轮的 prompt 都会从 session 中重新构建，并且仅存储每一轮的末尾消息以及模型的回复。
`SessionMemoryAdvisor` 是一个 `MemoryAdvisor`，因此 `ChatClient` 自身注册的循环在运行时会关闭自身历史记录，并且仅发送系统 prompt 和最后的工具结果；配置为开启自身历史记录的循环会发送当前轮次迄今为止的内容（已加载的历史记录以此结尾），并且仅在前面追加重叠之前的历史记录。
消息是按内容而非按引用标识进行比较的，因此即使仓库不保留消息元数据，该检查同样有效。
空白的系统消息（循环中用于替代未提供系统消息的请求的占位符）不会被发送。
:::

## 上下文键 {#session-chat-client-keys}

| 键 | 值 | 用途 |
| --- | --- | --- |
| `SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY` | `"chat_memory_conversation_id"`，等同于 `MemoryAdvisor.CONVERSATION_ID` | 调用所运行的 session。通过 `SessionAdvisors.session(id)` 设置。如果省略会抛出 `IllegalStateException`：共享的默认 session 会无感知地合并不同用户的历史记录。 |
| `SessionMemoryAdvisor.SESSION_METADATA_CONTEXT_KEY` | `"chat_memory_session_metadata"` | Advisor 首次使用创建 session 时的元数据 `Map<String, Object>`；对于已存在的 session 会忽略。通过 `.defaultAdvisors(a -> a.param(SESSION_METADATA_CONTEXT_KEY, Map.of(SessionAttributes.AGENT_NAME, "support")))` 一次性设置智能体属性；传入自身 map 的请求将整体替换该默认值。 |
| `SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY` | `"chat_memory_event_filter"` | 合并到 advisor 过滤器之上的按请求 `EventFilter`。 |
| `SessionMemoryAdvisor.REQUEST_EVENT_ID_CONTEXT_KEY` | `"chat_memory_request_event_id"` | 由 advisor 设置：存储了请求末尾的用户或工具消息的事件 id；未存储时不存在。可从转发的请求或 `call().chatClientResponse().context()` 中读取。 |
| `SessionMemoryAdvisor.RESPONSE_EVENT_IDS_CONTEXT_KEY` | `"chat_memory_response_event_ids"` | 由 advisor 在响应上设置：存储了回复的 assistant 消息的事件 id，类型为 `List<String>`，未存储时为空。 |

## 按请求过滤 {#session-chat-client-filter}

通过 `EVENT_FILTER_CONTEXT_KEY` 传递 `EventFilter`，可以在无需重新配置 advisor 的情况下缩小单次调用的历史记录范围：

```java
String answer = chatClient.prompt()
    .user("Quick summary please")
    .advisors(a -> a
        .param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId)
        .param(SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY, EventFilter.lastN(5)))
    .call()
    .content();
```

请求的过滤器通过 `EventFilter.merge` 合并到 advisor 的过滤器之上：请求过滤器的类型和窗口优先，标志位进行“或”（OR）操作，且视图始终会被合并进来。
请参阅[事件过滤](./event-filter.md)。

## 存储的内容 {#session-chat-client-stored}

`EventFilter` 控制将哪些已存储的事件加载到 prompt 中，而 `MessageFilter` 则控制根本上存储哪些消息。
被过滤器拒绝的消息绝不会被持久化；发出的 prompt 不受影响。

|  | `EventFilter`（读取侧） | `MessageFilter`（写入侧） |
| --- | --- | --- |
| 适用时机 | 在模型调用前加载历史记录时 | 追加请求的消息和回复时 |
| 操作对象 | 已存储的 `SessionEvent` | 即将存储的 `Message` |
| 被拒绝项 | 保留在日志中，但在 prompt 中隐藏 | 绝不写入 |
| 工具消息 | 缺少对应项的工具调用或结果会从 prompt 中被丢弃 | 始终存储，无论过滤器如何规定 |

```java
SessionMemoryAdvisor.builder(sessionService)
    // 绝不存储包含 "confidential" 的消息，同时仍跳过空回复
    .messageFilter(MessageFilter.containsText("confidential").negate().and(MessageFilter.skipEmptyMessages()))
    .build();
```

| 工厂方法 | 行为 |
| --- | --- |
| `MessageFilter.all()` | 存储所有消息。 |
| `MessageFilter.skipEmptyMessages()` | 跳过既无文本、无工具调用也无媒体内容的 assistant 消息；默认行为。某些模型会拒绝重放为空的 assistant 历史消息。 |
| `MessageFilter.byMessageType(types…)` | 仅存储列出的消息类型。 |
| `MessageFilter.containsText(keyword)` | 仅存储文本包含指定关键字（不区分大小写）的消息。 |

`MessageFilter` 是一个函数式接口，过滤器可通过 `and()`、`or()` 和 `negate()` 进行组合。
自定义过滤器会替换默认过滤器，因此请将其与 `skipEmptyMessages()` 组合使用以保留该保护机制。

无论过滤器如何设置，工具调用和工具结果始终会被存储：单独出现其中任何一半都会构成所有提供商都会拒绝的 prompt。
若想将工具交互流量排除在 prompt 之外，请改为在读取时将其隐藏；此时 advisor 会丢弃没有对应结果的工具调用：

```java
SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.builder().messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT)).build())
    .build();
```

## 工具调用完整性 {#session-chat-client-integrity}

所有模型提供商都会拒绝包含工具调用但其后未紧跟应答该调用的工具消息的 assistant 消息 prompt。
Advisor 从两端防止这种情况发生，且无需修改日志：

- **窗口保持轮次完整。**
  `lastN` 窗口会被仓库扩展到其落入的轮次的起始位置，因此工具调用绝不会在缺少其结果的情况下被读取。
- **读取保护。**
  加载历史记录后，如果 assistant 工具调用的所有调用未被其后紧跟的工具消息完全应答，则该调用会从 prompt 中丢弃；同样，没有应答任何先前调用的工具消息也会被丢弃。
  Advisor 会记录一条 `WARN` 日志指出可能的原因：例如隐藏了 `TOOL` 事件的 `messageTypes` 过滤器，或者中途失败的循环。
- **写入侧。**
  工具调用和工具结果始终会被存储。
  在调用后没有模型交互轮就结束的循环不会自行存储任何结果：例如 `returnDirect` 工具，或超出工具调用限制。
  此时 `SessionTurnAdvisor` 会负责存储它们：直接返回的结果；或者对于超出限制的情况，存储已运行调用的结果、针对突破限制调用的违规记录，以及针对其后续调用的说明注释。
- **先前轮次遗留的未闭合调用。**
  一个轮次可能会以已存储的工具调用且无结果而告终：循环在[需要确认的工具调用](../tools/tool-call-confirmation.md)处暂停，而用户发送了新消息而不是确认决定；或者在回复存储后循环失败。
  当下一轮开始时，`SessionTurnAdvisor` 会使用 `SessionTurnAdvisor.UNANSWERED_TOOL_RESULT`（"No result was recorded for this tool call."）应答日志中的每个此类调用，从而使模型看到该调用，且读取保护无需丢弃任何内容。
  该文本仅陈述日志中已知的信息，没有多余内容：在循环失败后，工具可能已经运行过。
  为这些调用携带结果的请求（即恢复确认的方式）将保持原样不作修改。
  该写入操作带有版本检查：如果有其他写入程序优先存储了结果，则不会添加任何内容。

从日志记录的内容可以推导出三个限制：

- **每个 session 一次只能进行一个调用。**
  日志无法表明某个轮次是否仍在运行。
  在工具仍在运行的 session 上发起第二次调用，会发现与放弃暂停后相同的未闭合工具调用并对其进行应答；随后真正的结果作为第二个应答到达，读取保护会将其丢弃。
  在同一个 session 上并发进行的两次调用也会导致它们的消息相互交错。
  请在应用程序中对 session 的调用进行串行化。
- **新输入会关闭暂停。**
  一旦接受了新消息，已暂停的调用就会被应答。
  事后请勿再恢复该确认：其工具结果将变成第二个应答。
  若要记录用户拒绝了操作，请在接受新消息之前自行拒绝这些调用；请参阅[放弃暂停](../tools/tool-call-confirmation.md#abandoned-pauses)。
- **全有或全无。**
  若请求仅为部分未闭合的调用携带结果，整个请求将保持原样不作修改；读取保护随后会从 prompt 中丢弃该回复及这些结果。

## 流式处理与线程 {#_streaming_and_threads}

对于 `call()` 和 `stream()`，两个 advisor 都在 `Scheduler`（默认为 `BaseAdvisor.DEFAULT_SCHEDULER`）上运行其 session 的读取与写入。
在流式调用中，回复的聚合和压缩会发布回调度器上，因此不会在模型的流式线程上运行任何操作。
流式传输的块不会携带 `RESPONSE_EVENT_IDS_CONTEXT_KEY`。