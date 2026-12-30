---
title: "会话概念"
---

# 会话概念 {#_title}

有四个概念用于描述对话的存储与读取方式：会话（session）、其事件（events）、它们构成的轮次（turns），以及模型所看到的日志视图（view）。

![核心会话类型](/spring-ai/session/session-core-classes.svg)

## Session {#session-concepts-session}

`Session` 是一段连续对话的标识。
它是一个仅持有元数据的不可变值；事件则是分开存储的，并按需读取。

| 字段 | 描述 |
| --- | --- |
| `id` | 会话的标识符：请求中指定的标识符，或随机生成的 UUID。 |
| `createdAt` | 会话的创建时间。 |
| `expiresAt` | 会话的过期时间。服务创建的会话始终包含此字段：为请求中的 `timeToLive`，或服务默认的 60 天。直接构建的 `Session` 则没有该字段（除非在其 builder 中进行了设置），因此永不过期。 |
| `metadata` | 任意元数据：所有者、智能体（agent）属性、标签以及应用程序添加的任何内容。 |

会话没有 owner 字段。
它归属于谁是其元数据的一个属性，形式类似于 Spring Session 的 principal-name 索引：每个存储都会对 `SessionAttributes.PRINCIPAL_NAME` 建立索引，因此 `findByMetadata(SessionAttributes.PRINCIPAL_NAME, "alice")` 可以列出某个用户的会话。
`SessionAttributes.AGENT_NAME`、`AGENT_VERSION` 和 `AGENT_MODEL` 用于标记会话所运行的智能体，以便在列表和 UI 中展示；`SessionAttributes.agentName(session)` 则用于重新读取它们。

```java
Session session = sessionService.create(CreateSessionRequest.builder()
    .id("session-abc")                       // 可选：否则为随机 UUID
    .timeToLive(Duration.ofDays(7))          // 可选：否则使用服务默认值
    .metadata(SessionAttributes.PRINCIPAL_NAME, "alice")
    .metadata(SessionAttributes.AGENT_NAME, "support")
    .build());
```

对已被占用的 id 执行 `create` 会抛出 `SessionAlreadyExistsException`，且现有的会话不会受到任何影响：并发创建相同 id 的两个调用方将分别得到一个会话和一个异常，因此第二个调用方可以读取第一个调用方创建的内容。

## SessionEvent {#session-concepts-event}

`SessionEvent` 是带有 `EventType` 的不可变值。
`MESSAGE` 事件包装了 Spring AI 的 `Message`，并且仅补充了消息故意省略的内容：标识、归属、顺序以及框架标记。
所有其他事件类型都在同一个日志中记录运行时状态，并将其数据保存在 `payload` map 中，而非保存在消息中。

| 字段 | 描述 |
| --- | --- |
| `id` | 事件的标识，默认是随机 UUID。事件 id 在跨会话中也是唯一的。 |
| `sessionId` | 该事件所属的会话。 |
| `timestamp` | 事件记录的时间，默认为 `Instant.now()`。 |
| `type` | 事件记录的内容；默认为 `MESSAGE`，用于对话消息。 |
| `message` | `MESSAGE` 事件对应的 Spring AI 消息。对于没有消息的事件，调用 `getMessage()` 会抛出异常；请先使用 `hasMessage()` 进行检查。 |
| `payload` | 非消息事件的可 JSON 序列化数据；对于消息事件，此项为空。 |
| `metadata` | 框架标记（例如 `METADATA_SYNTHETIC`、`METADATA_COMPACTION_SOURCE` 和 `METADATA_COMPACTION_ID`）以及应用程序添加的任何内容。 |

事件一经追加便不可更改。
压缩（compaction）操作不会对其进行标记或移动：它会追加一个 `COMPACTION` 事件，用于定义自此之后的视图（参见[活动视图](#session-concepts-view)）。

```java
// 消息事件，以当前时间戳记录
SessionEvent event = SessionEvent.builder()
    .sessionId(sessionId)
    .message(new UserMessage("Hello"))
    .build();

// 带有元数据和确定性时间戳
SessionEvent custom = SessionEvent.builder()
    .sessionId(sessionId)
    .timestamp(Instant.parse("2026-06-01T12:00:00Z"))
    .message(new AssistantMessage("Response"))
    .metadata("model", "gpt-5.4-mini")
    .build();

// 应用程序自定义事件：没有消息，而是使用 payload
SessionEvent progress = SessionEvent.builder()
    .sessionId(sessionId)
    .type(EventType.of("MY_APP.PROGRESS"))
    .payload("step", "research")
    .build();
```

### 事件类型 {#_event_types}

`EventType` 是开放的：类型即为其名称。
常见的已知类型包括 `MESSAGE`（对话消息）以及 `COMPACTION`（压缩边界，其 payload 为 `CompactionBoundary`）。
应用程序可以使用 `EventType.of("MY_APP.PROGRESS")` 定义自己的类型：由大写字母、数字、下划线和点号组成，最多 64 个字符。
每个存储都会保留该名称，并且按类型筛选对其中任何一种都有效；只有 `MESSAGE` 事件会参与 prompt 组装和压缩。

`EventType.canCarryMessage()` 指示该类型的事件是否包含消息。
`SessionService.getMessages()` 和 `getActiveMessages()` 会跳过不包含消息的事件。

### 消息类型 {#_message_types}

| 消息 | 合成 | 含义 | 压缩 |
| --- | --- | --- | --- |
| `UserMessage` | 否 | 真实用户输入；开启一个轮次 | 随其轮次一同被覆盖 |
| `AssistantMessage` | 否 | 智能体的回复，无论是否包含工具调用 | 随其轮次一同被覆盖，绝不与其工具结果分离 |
| `ToolResponseMessage` | 否 | 工具的输出 | 随其轮次一同被覆盖 |
| `SystemMessage` | 否 | 存储的系统 prompt：属于配置而非对话；存储系统 prompt 为自选启用项 | 最新的一个会被固定在视图的最前面，较早的则会被覆盖；绝不会被总结。参见[系统消息](./system-messages.md) |
| `UserMessage` | 是 | 开启总结轮次的阴影 prompt (shadow prompt) | 由普通窗口固定；被下一次总结替换并覆盖 |
| `AssistantMessage` | 是 | 结束总结轮次的总结 | 同上；其文本会作为前序总结提供给下一次总结 |

对于压缩写入的事件，`SessionEvent.isSynthetic()` 为 `true`；`EventFilter.excludeSynthetic(true)` 会在读取时隐藏它们。

## 轮次 {#session-concepts-turn}

轮次（turn）是对话的原子单元：包含一条用户消息以及直到下一条用户消息之前的所有内容，即助手回复、工具调用和工具执行结果。
它也是 [chat memory](../chat-memory.md) 进行逐出时的基本单位，并且等同于一次 `ChatClient` 调用及其工具轮次的总和；其中单次模型调用为一个回合（round）。

```text
Turn 1: [USER "What is Spring AI?"]  [ASSISTANT "Spring AI is..."]
Turn 2: [USER "Can it use tools?"]   [ASSISTANT (tool call)]  [TOOL result]  [ASSISTANT "Yes, ..."]
Turn 3: [USER "Show me an example"]  [ASSISTANT "Here is..."]
```

按轮次而非消息数量进行处理，可以防止压缩操作将工具调用及其结果拆散，或者在保留提问的同时覆盖引发该问题的回复。
读取也遵循同样的规则：`lastN` 窗口会向前延伸至其所落入轮次的起始处（`SessionEvent.isTurnStart()` 负责标记用户消息），因此从窗口构建的 prompt 也绝不会从半轮开始。
`CompactionRequest.currentTurnCount()` 仅统计非合成的用户消息，因此总结轮次的阴影 prompt 不会虚增 `TurnCountTrigger` 所看到的计数。

## 活动视图 {#session-concepts-view}

日志是仅追加（append-only）的：事件一经追加便不可被编辑、移动或标记。
随着时间发生变化的是**视图**（view），即日志中发送给模型的那一部分。
压缩会追加一个 `COMPACTION` 边界事件，该事件按 id 指定视图起始包含的事件：固定事件（最新的已存储系统消息，对于普通窗口还包括较早的总结）、代替被覆盖内容的总结事件，以及保留的最近事件。
在边界之后追加的所有内容也都在视图中；而位于边界之前的所有其他内容均被**覆盖**。

![事件的生命周期](/spring-ai/session/session-event-lifecycle.svg)

- **在视图中：** 上下文窗口的一部分。
- **已覆盖：** 最新的边界未指名它：例如旧的轮次、被更新的已存储系统消息取代的旧系统消息，或被更新的总结所替换的旧总结。
  后续边界只可能指名来自其所压缩视图中的事件，因此已覆盖的事件将保持被覆盖状态。
  它仍保留在日志中，`EventFilter.all()` 依然可以读取到它。
- **已移除：** 仅当整个会话被删除时（通过 `delete` 或 `deleteExpiredSessions`）。
  压缩操作绝不会执行删除。

视图是一种投影。
使用 `EventFilter.active()` 进行读取将按最新边界指定的顺序返回其所列出的事件，紧随其后的是自那之后追加的所有内容；`CompactionBoundary.project(log)` 是其参考实现。
视图即代表对话：边界指定了消息事件，因此在其之前记录的其他类型事件不在视图中，而在其之后记录的事件则在视图中。
要从日志中读取运行时状态，请使用 `eventTypes`，且无需通过视图。

## SessionService {#session-concepts-service}

`SessionService` 是应用程序和 Advisor 所使用的 API；`DefaultSessionService` 在 `SessionRepository` 之上实现了该接口。
一个会话从创建到清理的全过程，可由任意集成、自定义循环或 `ChatClient` Advisor 驱动：

![会话从创建到清理的过程](/spring-ai/session/session-lifecycle-sequence.svg)

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .defaultTimeToLive(Duration.ofDays(30))    // 默认为 60 天
    .allowSystemMessages(false)                // 默认值；参见“系统消息”
    .build();

// 1. 创建
Session session = sessionService.create(CreateSessionRequest.builder().build());

// 2. 追加事件；简写形式会将 Message 包装在 SessionEvent 中
sessionService.appendMessage(session.id(), new UserMessage("What is Spring AI?"));
sessionService.appendMessage(session.id(), new AssistantMessage("Spring AI is..."));

// 3. 活动视图，作为 prompt 的消息
List<Message> history = sessionService.getActiveMessages(session.id());

// 4. 整个日志，作为事件列表
List<SessionEvent> log = sessionService.getEvents(session.id(), EventFilter.all());

// 5. 触发器被激发时执行压缩
sessionService.compact(session.id(), new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

// 6. 删除单个会话，或通过调度程序删除所有已过期的会话
sessionService.delete(session.id());
int removed = sessionService.deleteExpiredSessions(Instant.now());
```

| 方法 | 描述 |
| --- | --- |
| `create(CreateSessionRequest)` | 使用请求中的 id、生存时间 (time to live) 和元数据创建会话。若 id 已被占用，则抛出 `SessionAlreadyExistsException`。 |
| `findOrCreate(CreateSessionRequest)` | 获取具有请求中 id 的会话，若不存在则根据请求创建。在首次并发使用时是安全的：以已存储的会话为准。 |
| `findById(id)` | 获取会话，若不存在则返回 `null`。 |
| `findByMetadata(name, value)` | 查询元数据中在已索引键下包含指定值的会话，按时间从旧到新排序。 |
| `appendEvent(event)`, `appendMessage(id, message)` | 向日志追加一个事件。除非设置了 `allowSystemMessages(true)`，否则 `SystemMessage` 将被拒绝。 |
| `appendEvents(id, events, expectedVersion)`, `getEventVersion(id)` | 一次性追加多个事件，仅当日志的版本仍与读取的版本一致时才生效；若版本已变动则返回 `false`。每次追加新事件以及每次批处理成功时，版本都会递增。参见[乐观并发](#optimistic-concurrency)。 |
| `getEvents(id, filter)`, `getEvents(id)` | 获取[筛选器](./event-filter.md)选取的事件，按日志顺序排列；若无筛选器则返回完整日志。 |
| `getMessages(id)`, `getActiveMessages(id)` | 获取整个日志或活动视图中的消息。 |
| `searchEvents(id, query)` | 通过关键字搜索在整个日志中检索到的消息事件，按分页返回；参见[召回](./recall.md)。 |
| `compact(id, trigger, strategy)` | 在活动视图上评估触发器，并在其触发时执行策略并记录结果。参见[压缩](./compaction.md)。 |
| `delete(id)` | 删除会话及其事件。不留墓碑标记 (tombstone)。 |
| `deleteExpiredSessions(before)` | 删除在指定时间点之前过期的所有会话及其事件，并返回删除的数量。会话不会自动清理：请从调度程序中调用此方法。 |

### 幂等追加 {#_idempotent_appends}

针对已提交的 id 重试 `appendEvent` 属于无操作 (no-op)，既不会报错也不会产生重复，并且不会推进日志的版本。
`InMemorySessionRepository` 会在会话的事件中检查该 id；`JdbcSessionRepository` 则在插入之前进行查询。
在 JDBC 存储中，事件 id 是整个事件表的主键，因此复用属于另一个会话的 id 会抛出 `IllegalStateException`，而不是被当作重放处理。
默认 id 是随机 UUID，因此只有当调用方自行提供 id 时才需要注意此机制。

### 乐观并发 {#optimistic-concurrency}

`SessionRepository.getEventVersion(sessionId)` 是一个计数器，在每次追加新事件以及每次成功的 `appendEvents` 调用时递增。
这两者在 `SessionService` 上同样提供且语义相同，因此构建在日志之上的任何功能都可以采用与压缩相同的方式进行写入：读取版本，读取写入所依赖的内容，然后调用 `appendEvents(sessionId, events, expectedVersion)`，若返回 `false` 则重新读取。
`DefaultSessionService.compact` 会先读取版本，接着读取最新的边界，再读取视图，根据策略的结果构建边界和总结事件，并将版本传递给 `appendEvents(sessionId, events, expectedVersion)`。
如果在中间有另一个写入者更改了日志，则比较并交换（CAS）将返回 `false`。
如果期间产生了更新的边界，则本次结果将被丢弃：因为它基于一个已经不复存在的视图。
如果只是发生了普通的追加，结果将被变基（rebase）：自视图读取以来新追加的事件将原样加入保留的尾部，保持原有总结不变，并重新尝试写入，最多重试两次。
因此，追加操作不会浪费已生成的总结，压缩也绝不会覆盖模型正准备查看的内容，只有在会话持续抢占写入的情况下才会放弃并等待下一次处理。

### 排序 {#_ordering}

事件按插入顺序返回，而不是按挂钟时间戳（wall-clock timestamp）。
JDBC 仓库为此维护了一个单调递增的 `seq` 列，以便压缩所写入的总结事件（带有压缩时间戳）能够正确定位在边界所放置的位置。