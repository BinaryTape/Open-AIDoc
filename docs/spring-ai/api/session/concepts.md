---
title: "Session 概念"
---

# Session 概念 {#_title}

有四个概念用于描述对话的存储与读取方式：会话（session）、会话的事件（event）、由它们构成的轮次（turn），以及模型所看到的日志视图（view）。

![核心 Session 类型](/spring-ai/session/session-core-classes.svg)

## Session {#session-concepts-session}

`Session` 是一次连续对话的标识。
它是一个仅包含元数据的不可变值；事件单独存储，并按需读取。

| 字段 | 描述 |
| --- | --- |
| `id` | 会话的标识符：来自请求中指定，或随机生成的 UUID。 |
| `createdAt` | 会话创建的时间。 |
| `expiresAt` | 会话过期的时间。由服务创建的会话总会包含一个过期时间：来自请求的 `timeToLive`，或服务的默认值 60 天。直接构建的 `Session` 则没有过期时间，因此永不过期，除非在其构建器（builder）中进行了设置。 |
| `metadata` | 任意元数据：所有者、智能体（agent）属性、标签以及应用程序添加的任何内容。 |

会话没有 owner 字段。
它归属于谁是其元数据中的一个属性，形式类似于 Spring Session 的主体名称（principal-name）索引：每个存储都会为 `SessionAttributes.PRINCIPAL_NAME` 建立索引，因此 `findByMetadata(SessionAttributes.PRINCIPAL_NAME, "alice")` 可以列出某个用户的会话。
`SessionAttributes.AGENT_NAME`、`AGENT_VERSION` 和 `AGENT_MODEL` 用于标记会话运行的智能体，以便在列表和 UI 中展示；`SessionAttributes.agentName(session)` 可以回读这些信息。

```java
Session session = sessionService.create(CreateSessionRequest.builder()
    .id("session-abc")                       // 可选：否则为随机 UUID
    .timeToLive(Duration.ofDays(7))          // 可选：否则使用服务的默认值
    .metadata(SessionAttributes.PRINCIPAL_NAME, "alice")
    .metadata(SessionAttributes.AGENT_NAME, "support")
    .build());
```

对已被占用的 id 执行 `create` 会抛出 `SessionAlreadyExistsException`，且现有会话保持不变：并发创建相同 id 的两个调用方会得到一个会话和一个异常，因此第二个调用方可以读取第一个调用方创建的内容。

## SessionEvent {#session-concepts-event}

`SessionEvent` 是带有 `EventType` 的不可变值。
`MESSAGE` 事件包装了 Spring AI 的 `Message`，并仅补充了消息故意省略的内容：标识、归属、顺序以及框架标记。
其他所有事件类型都在同一日志中记录运行时状态，并将其数据保存在 `payload` 映射中，而不是消息中。

| 字段 | 描述 |
| --- | --- |
| `id` | 事件的标识，默认是随机 UUID。事件 id 跨会话唯一。 |
| `sessionId` | 事件所属的会话。 |
| `timestamp` | 记录事件的时间，默认为 `Instant.now()`。 |
| `type` | 事件记录的内容；对话消息默认为 `MESSAGE`。 |
| `message` | `MESSAGE` 事件中的 Spring AI 消息。对于不含消息的事件，调用 `getMessage()` 会抛出异常；应先使用 `hasMessage()` 进行检测。 |
| `payload` | 非消息事件的可 JSON 序列化数据；对于消息事件为空。 |
| `metadata` | 框架标记（例如 `METADATA_SYNTHETIC`、`METADATA_COMPACTION_SOURCE` 和 `METADATA_COMPACTION_ID`）以及应用程序添加的任何内容。 |

事件一旦追加便不可更改。
压缩不会标记或移动它：压缩只会追加一个 `COMPACTION` 事件，用于定义此后的视图（参见[活动视图](#session-concepts-view)）。

```java
// 消息事件，时间戳为当前时间
SessionEvent event = SessionEvent.builder()
    .sessionId(sessionId)
    .message(new UserMessage("Hello"))
    .build();

// 带有元数据和确定性时间戳
SessionEvent custom = SessionEvent.builder()
    .sessionId(sessionId)
    .timestamp(Instant.parse("2026-06-01T12:00:00Z"))
    .message(new AssistantMessage("Response"))
    .metadata("model", "gpt-5")
    .build();

// 应用程序自身的事件：没有消息，而是使用 payload
SessionEvent progress = SessionEvent.builder()
    .sessionId(sessionId)
    .type(EventType.of("MY_APP.PROGRESS"))
    .payload("step", "research")
    .build();
```

### 事件类型 {#_event_types}

`EventType` 是开放的：类型即为其名称。
众所周知的类型包括 `MESSAGE`（对话消息）和 `COMPACTION`（压缩边界，其有效负载为 `CompactionBoundary`）。
应用程序可以通过 `EventType.of("MY_APP.PROGRESS")` 定义自己的类型：由大写字母、数字、下划线和点号组成，最多 64 个字符。
每个存储都会保留该名称，且按类型筛选适用于其中的任何存储；只有 `MESSAGE` 事件会参与提示词装配与压缩。

`EventType.canCarryMessage()` 用于表明该类型的事件是否包含消息。
`SessionService.getMessages()` 和 `getActiveMessages()` 会跳过不包含消息的事件。

### 消息类型 {#_message_types}

| 消息 | 是否合成 | 含义 | 压缩处理 |
| --- | --- | --- | --- |
| `UserMessage` | 否 | 真实的用户输入；开启一个轮次 | 随其所属轮次一起被覆盖 |
| `AssistantMessage` | 否 | 智能体的回复，包含或不包含工具调用 | 随其所属轮次一起被覆盖，绝不会与其工具结果分离 |
| `ToolResponseMessage` | 否 | 工具的输出 | 随其所属轮次一起被覆盖 |
| `SystemMessage` | 否 | 存储的系统提示词：属于配置而非对话；存储它是可选项 | 最新的系统提示词会被固定在视图的最前面，较早的会被覆盖；绝不会被总结。参见 [System Messages](./system-messages.md) |
| `UserMessage` | 是 | 开启总结轮次的影子提示词（shadow prompt） | 被普通窗口固定；被下一次总结替换并覆盖 |
| `AssistantMessage` | 是 | 结束总结轮次的总结内容 | 同上；其文本会作为前置总结输入给下一次总结 |

对于由压缩写入的事件，`SessionEvent.isSynthetic()` 为 `true`；`EventFilter.excludeSynthetic(true)` 会在读取时隐藏它们。

## 轮次 {#session-concepts-turn}

轮次（turn）是对话的原子单位：一条用户消息加上直到下一条用户消息之前的所有内容，即助手回复、工具调用和工具结果。
它也是 [chat memory](../chat-memory.md) 进行逐出的单位，相当于带有工具调用轮次的一次 `ChatClient` 调用；其中的单次模型调用即为一个回合（round）。

```text
Turn 1: [USER "What is Spring AI?"]  [ASSISTANT "Spring AI is..."]
Turn 2: [USER "Can it use tools?"]   [ASSISTANT (tool call)]  [TOOL result]  [ASSISTANT "Yes, ..."]
Turn 3: [USER "Show me an example"]  [ASSISTANT "Here is..."]
```

以轮次而非消息数量为单位进行处理，可以防止压缩将工具调用与其结果拆开，或者防止在覆盖回复的同时保留引发该回复的问题。
读取也遵循同样的规则：`lastN` 窗口会向前延伸至其所在轮次的起始位置（`SessionEvent.isTurnStart()` 用于标记用户消息），因此基于窗口构建的提示词绝不会从轮次中间开始。
`CompactionRequest.currentTurnCount()` 仅统计非合成的用户消息，因此总结轮次的影子提示词不会虚增 `TurnCountTrigger` 所看到的计数。

## 活动视图 {#session-concepts-view}

日志是仅追加（append-only）的：事件一旦追加便绝不会被编辑、移动或标记。
随时间变化的是**视图**（view），即日志中发送给模型的部分。
压缩会追加一个 `COMPACTION` 边界事件，该事件按 id 指定视图起始包含的事件：固定事件（最新的已存储系统消息，以及对于普通窗口而言的早期总结）、代表被覆盖内容的总结事件，以及保留的最近事件。
在边界之后追加的所有内容也都在视图中；边界之前未被提及的其他所有内容均**被覆盖**（covered）。

![事件的生命周期](/spring-ai/session/session-event-lifecycle.svg)

- **在视图中：** 属于上下文窗口的一部分。
- **被覆盖：** 最新的边界未指名该事件：旧轮次、被新消息取代的已存储系统消息，或被新总结替换的总结。
  后续的边界只会指名来自其所压缩视图中的事件，因此被覆盖的事件将保持覆盖状态。
  它仍保留在日志中，`EventFilter.all()` 仍然可以读取它。
- **已移除：** 仅当通过 `delete` 或 `deleteExpiredSessions` 删除整个会话时才会发生。
  压缩绝不会删除事件。

视图是一种投影（projection）。
使用 `EventFilter.active()` 读取时，会按最新边界中指定的顺序返回其指名的事件，随后跟上自那之后追加的所有内容；`CompactionBoundary.project(log)` 是其参考实现。
视图即代表对话：边界指名的是消息事件，因此在其之前记录的其他类型事件不在视图中，而在其之后记录的事件则包含在视图中。
读取运行时状态应直接从日志读取（使用 `eventTypes`），无需通过视图。

## SessionService {#session-concepts-service}

`SessionService` 是应用程序与 Advisor 所使用的 API；`DefaultSessionService` 基于 `SessionRepository` 实现了该接口。
会话从创建到清理的过程，可由任意集成、自定义循环或 `ChatClient` Advisor 驱动：

![会话从创建到清理](/spring-ai/session/session-lifecycle-sequence.svg)

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .defaultTimeToLive(Duration.ofDays(30))    // 默认 60 天
    .allowSystemMessages(false)                // 默认值；参见 System Messages
    .build();

// 1. 创建
Session session = sessionService.create(CreateSessionRequest.builder().build());

// 2. 追加事件；快捷方法会将 Message 包装在 SessionEvent 中
sessionService.appendMessage(session.id(), new UserMessage("What is Spring AI?"));
sessionService.appendMessage(session.id(), new AssistantMessage("Spring AI is..."));

// 3. 活动视图，作为提示词的消息
List<Message> history = sessionService.getActiveMessages(session.id());

// 4. 整个日志，作为事件
List<SessionEvent> log = sessionService.getEvents(session.id(), EventFilter.all());

// 5. 触发器触发时执行压缩
sessionService.compact(session.id(), new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

// 6. 删除单个会话，或通过调度器删除所有过期会话
sessionService.delete(session.id());
int removed = sessionService.deleteExpiredSessions(Instant.now());
```

| 方法 | 描述 |
| --- | --- |
| `create(CreateSessionRequest)` | 使用请求中的 id、生存时间（time to live）和元数据创建会话。若 id 已被占用，则抛出 `SessionAlreadyExistsException`。 |
| `findOrCreate(CreateSessionRequest)` | 获取具有请求 id 的会话；若不存在，则根据请求创建。在并发首次使用时是安全的：以已存储的会话为准。 |
| `findById(id)` | 返回会话，若不存在则返回 `null`。 |
| `findByMetadata(name, value)` | 获取元数据中在已索引键下包含指定值的会话，按时间从旧到新排序。 |
| `appendEvent(event)`, `appendMessage(id, message)` | 向日志追加一个事件。除非设置了 `allowSystemMessages(true)`，否则会拒绝追加 `SystemMessage`。 |
| `appendEvents(id, events, expectedVersion)`, `getEventVersion(id)` | 仅当日志版本仍为所读取的版本时，一次性追加多个事件；若版本已发生变动则返回 `false`。每追加一个新事件以及每次批处理成功时，版本都会递增。参见[乐观并发](#optimistic-concurrency)。 |
| `getEvents(id, filter)`, `getEvents(id)` | [筛选器](./event-filter.md) 选出的事件，按日志顺序排列；若未指定筛选器，则返回整个日志。 |
| `getMessages(id)`, `getActiveMessages(id)` | 整个日志或活动视图的消息。 |
| `searchEvents(id, query)` | 关键字搜索在整个日志中找到的消息事件，每次返回一页；参见[召回 (Recall)](./recall.md)。 |
| `compact(id, trigger, strategy)` | 在活动视图上评估触发器，并在触发时运行策略并记录结果。参见[压缩](./compaction.md)。 |
| `delete(id)` | 删除会话及其事件。不保留墓碑（tombstone）记录。 |
| `deleteExpiredSessions(before)` | 删除在指定时间点之前过期的所有会话及其事件，并返回删除数量。会话不会自动清理：应从调度器中调用该方法。 |

### 幂等追加 {#_idempotent_appends}

对已经提交的 id 重试 `appendEvent` 是空操作（no-op），既不会报错也不会产生重复项，并且不会递增日志的版本。
`InMemorySessionRepository` 会检查会话事件中是否存在该 id；`JdbcSessionRepository` 则在插入前进行查找。
在 JDBC 存储中，事件 id 是整个事件表的主键，因此复用属于另一个会话的 id 会抛出 `IllegalStateException`，而不是被当作重放处理。
默认 id 为随机 UUID，因此这仅在调用方自行提供 id 时才需要注意。

### 乐观并发 {#optimistic-concurrency}

`SessionRepository.getEventVersion(sessionId)` 是一个计数器，每追加一个新事件以及每次 `appendEvents` 调用成功时都会递增。
`SessionService` 上也提供了这两个方法，含义相同，因此基于日志构建的任何组件都可以采用与压缩相同的方式进行写入：读取版本，读取写入所依赖的内容，然后执行 `appendEvents(sessionId, events, expectedVersion)`；若返回 `false` 则重新读取。
`DefaultSessionService.compact` 会先读取版本，接着读取最新的边界和视图，根据策略结果构建边界和总结事件，并将版本传递给 `appendEvents(sessionId, events, expectedVersion)`。
当在此期间有其他写入者修改了日志时，比较并交换（compare-and-swap）将返回 `false`。
如果期间有新的边界写入，则该结果会被丢弃：因为它基于一个已经消失的视图。
如果是普通追加，该结果会被变基：自读取视图以来追加的事件会原样加入保留的尾部，保持相同的总结不变，并重试写入（最多重试两次）。
因此，追加操作不会使总结白费，压缩也绝不会覆盖模型即将看到的内容；只有在会话持续抢先写入的情况下，才会让本次压缩退让，留待下一轮处理。

### 排序 {#_ordering}

事件按插入顺序返回，而不是按实际时钟（wall-clock）时间戳返回。
JDBC 仓库为此维护了一个单调递增的 `seq` 列，因此由压缩写入且打上压缩时间戳的总结事件，会精准位于边界所放置的位置。