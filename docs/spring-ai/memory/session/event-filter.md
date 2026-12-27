# 事件过滤

`EventFilter` 用于选择 `SessionService.getEvents(id, filter)` 返回的内容：整个日志还是活动视图、哪些事件和消息类型、是否包含合成摘要事件，以及窗口。
这是一个读取端过滤器：被它排除的事件仍会保留在日志中，仅在结果中被忽略。

## 快捷方式 {#_shortcuts}

```java
// 日志中的所有事件，包括边界事件和被覆盖的事件
sessionService.getEvents(id, EventFilter.all());

// 活动视图的消息事件：上下文窗口
sessionService.getEvents(id, EventFilter.active());

// 最新的 20 个事件，扩展至窗口所在轮次的开始处
sessionService.getEvents(id, EventFilter.lastN(20));
```

## 构建器 {#_builder}

```java
EventFilter filter = EventFilter.builder()
    .activeView(true)                                         // 使用视图而非完整日志
    .messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT))
    .eventTypes(Set.of(EventType.MESSAGE))                   // 任何类型，包括您自定义的类型
    .excludeSynthetic(true)                                   // 不包含摘要事件
    .lastN(50)                                                // 窗口：最新的 50 个匹配项，保持完整轮次
    .build();

EventFilter again = filter.toBuilder().lastN(10).build();
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `activeView` | `boolean` | 当为 `true` 时，过滤器作用于最新压缩边界所定义的活动视图（依次包含固定事件、摘要与保留事件，以及此后追加的所有内容），而非整个日志。`EventFilter.active()` 会设置此项。 |
| `messageTypes` | `Set<MessageType>` | 仅保留包含这些类型消息的事件。空集合表示无限制。 |
| `eventTypes` | `Set<EventType>` | 仅保留这些类型的事件，包括应用程序自定义的类型（如 `EventType.of("MY_APP.PROGRESS")`）。空集合表示匹配所有类型。`EventFilter.active()` 会将其设置为 `MESSAGE`。 |
| `excludeSynthetic` | `boolean` | 当为 `true` 时，排除压缩写入的合成事件。 |
| `window` | `EventFilter.Window` | 默认为 `Window.ALL`，或通过构建器的 `lastN(n)` 设置为 `Window.last(n)`；`n` 必须为正数。 |

视图首先生效，随后应用过滤条件，最后将窗口作用于匹配的事件。

![读取操作的处理方式](/spring-ai/session/session-event-filter-activity.svg)

## 窗口保持轮次完整 {#session-event-filter-turns}

`lastN` 窗口是一个下限。
当其中最旧的事件不是[轮次开始](./concepts.md#session-concepts-turn)时，窗口会向前回溯扩展至其前最近的轮次开始处，因此返回结果绝不会以被截断问题的助手回复、缺少工具调用的工具结果，或缺少阴影提示（shadow prompt）的摘要开头。
因此，工具调用绝不会在没有对应结果的情况下返回，并且基于该窗口构建的 prompt 能够被所有提供商所接受。

```text
log:          U1 A1 U2 A2[tool call] T2[result] A2'
lastN(2):     U2 A2[tool call] T2[result] A2'      从 "T2 A2'" 扩展至轮次开始
lastN(5):     U1 A1 U2 A2[tool call] T2[result] A2'
```

扩展范围受限于一个轮次，并在无法适用时跳过：如果窗口落在第一个轮次之前的序幕事件中，或者 `messageTypes` 过滤器隐藏了用户消息，则返回原始窗口。
大于日志大小的窗口将返回整个日志。

对于以列表形式保存的日志，`EventFilter.apply(events)` 是整个读取逻辑的参考实现；JDBC 仓库则将过滤条件和窗口下推到 SQL 中，并在窗口落在轮次中间时，通过一次有界的额外查询来扩展窗口。

## 合并过滤器 {#_merging_filters}

`EventFilter.merge(other)` 用于组合两个过滤器：另一个过滤器的类型和窗口将替换当前过滤器的设置（但 `Window.ALL` 不会覆盖已有窗口），两个标志位则进行按位“或”（OR）操作，从而只要任一方启用即可生效。
`SessionMemoryAdvisor` 以这种方式将其自身的过滤器与[单请求过滤器](./chat-client.md#session-chat-client-filter)进行合并，并始终合入 `EventFilter.active()`，以确保 prompt 绝不会看到被压缩覆盖的事件。

```java
EventFilter merged = EventFilter.lastN(50).merge(EventFilter.lastN(5));
// merged.window() == Window.last(5)：请求级窗口优先

EventFilter view = EventFilter.lastN(50).merge(EventFilter.active());
// 窗口保持不变，视图标志和 MESSAGE 类型生效
```

## 存储内容 {#_what_is_stored}

`EventFilter` 决定读取时返回的内容。
最初存储什么则由写入端决定：`SessionMemoryAdvisor` 上的 `MessageFilter` 决定哪些消息会被持久化；详见[存储内容](./chat-client.md#session-chat-client-stored)。