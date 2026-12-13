# 事件筛选

`EventFilter` 用于选择 `SessionService.getEvents(id, filter)` 的返回值：是整个日志还是活动视图、包含哪些事件和消息类型、是否包含合成的摘要事件，以及窗口范围。
它是一个读端筛选器：被排除的事件仍会保留在日志中，仅在返回结果中被忽略。

## 快捷方法 {#_shortcuts}

```java
// 日志中的每个事件，包括边界和被覆盖的事件
sessionService.getEvents(id, EventFilter.all());

// 活动视图的消息事件：上下文窗口
sessionService.getEvents(id, EventFilter.active());

// 最新的 20 个事件，扩展至窗口落入的轮次起始点
sessionService.getEvents(id, EventFilter.lastN(20));
```

## 构建器 {#_builder}

```java
EventFilter filter = EventFilter.builder()
    .activeView(true)                                         // 使用视图而非整个日志
    .messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT))
    .eventTypes(Set.of(EventType.MESSAGE))                   // 任意类型，包含您自定义的类型
    .excludeSynthetic(true)                                   // 排除摘要事件
    .lastN(50)                                                // 窗口：最新的 50 个匹配项，保持完整轮次
    .build();

EventFilter again = filter.toBuilder().lastN(10).build();
```

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| `activeView` | `boolean` | 当为 `true` 时，筛选器将作用于由最新压缩边界所定义的活动视图（依次包含固定事件、摘要和保留的事件，以及自那之后追加的所有内容），而非整个日志。`EventFilter.active()` 会设置此项。 |
| `messageTypes` | `Set<MessageType>` | 仅保留携带这些类型消息的事件。空集合表示不作限制。 |
| `eventTypes` | `Set<EventType>` | 仅保留这些类型的事件，包括应用程序自定义的类型（`EventType.of("MY_APP.PROGRESS")`）。空集合表示所有类型。`EventFilter.active()` 会将其设置为 `MESSAGE`。 |
| `excludeSynthetic` | `boolean` | 当为 `true` 时，将排除由压缩写入的合成事件。 |
| `window` | `EventFilter.Window` | 默认值为 `Window.ALL`，或通过构建器的 `lastN(n)` 设置的 `Window.last(n)`；`n` 必须为正数。 |

在匹配事件时，先确定视图范围，再应用筛选条件，最后对匹配的事件应用窗口。

![读取操作的处理方式](/spring-ai/session/session-event-filter-activity.svg)

## 窗口保持轮次完整 {#session-event-filter-turns}

`lastN` 窗口是一个下界。
当窗口中最旧的事件不是[轮次起始点](./concepts.md#session-concepts-turn)时，窗口会向前延伸至其前最近的轮次起始点，因此返回结果绝不会以提问被截断的 assistant 回复、缺失 tool call 的 tool result，或缺失 shadow prompt 的 summary 开头。
因此，tool call 绝不会在缺少其结果的情况下被返回，由该窗口构建的提示词也将是所有模型提供商都能接受的有效内容。

```text
log:          U1 A1 U2 A2[tool call] T2[result] A2'
lastN(2):     U2 A2[tool call] T2[result] A2'      从 "T2 A2'" 延伸至轮次起始点
lastN(5):     U1 A1 U2 A2[tool call] T2[result] A2'
```

此延伸最多限制为一个轮次，且在无法应用时会被跳过：若窗口落入首个轮次之前的事件前置区域，或者 `messageTypes` 筛选器隐藏了 user 消息，则返回常规窗口。
大于日志大小的窗口将返回整个日志。

对于以列表形式保存在内存中的日志，`EventFilter.apply(events)` 是完整读取逻辑的参考实现；JDBC 仓库则将筛选条件和窗口下推到 SQL 中执行，并在窗口落入轮次中间时，通过一次受限的额外查询来延伸窗口。

## 合并筛选器 {#_merging_filters}

`EventFilter.merge(other)` 用于合并两个筛选器：除 `Window.ALL` 会保留原窗口不变之外，另一个筛选器的类型和窗口将替换当前筛选器的对应配置，且两个布尔标志位会进行“或”（OR）运算，以便任一方均可开启对应选项。
`SessionMemoryAdvisor` 以此方式将[单请求筛选器](./chat-client.md#session-chat-client-filter)合并到自身配置之上，并始终会合并入 `EventFilter.active()`，以确保提示词绝不会看到已被压缩覆盖的事件。

```java
EventFilter merged = EventFilter.lastN(50).merge(EventFilter.lastN(5));
// merged.window() == Window.last(5)：请求级窗口优先

EventFilter view = EventFilter.lastN(50).merge(EventFilter.active());
// 窗口保持不变，引入了视图标志和 MESSAGE 类型
```

## 存储内容 {#_what_is_stored}

`EventFilter` 决定读取操作返回的内容。
而最初存储的内容则由写端决定：`SessionMemoryAdvisor` 中的 `MessageFilter` 规定了哪些消息会被持久化；详见[存储内容](./chat-client.md#session-chat-client-stored)。