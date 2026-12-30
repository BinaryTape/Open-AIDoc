# 压缩 (Compaction)

随着对话不断增长，它会超出模型的上下文窗口。
压缩技术可以在保持对话连贯性的同时缩小活动视图以适应窗口限制。
它由两个抽象驱动：**触发器 (trigger)** 决定何时压缩，**策略 (strategy)** 决定从视图中移出哪些内容。

## 入口点 {#_entry_point}

`SessionService.compact(id, trigger, strategy)` 会评估活动视图上的触发器，且仅在其被触发时才运行相应策略。
策略的执行结果会记录为一个 `COMPACTION` 边界事件，后跟摘要事件，并通过一次经过版本检查的追加操作写入；当没有任何内容需要移出视图时，不会写入任何内容。
日志绝不会被修改：从此时起，边界事件指定了构成视图的各个事件。

```java
CompactionResult result = sessionService.compact(sessionId,
        new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

result.isUnchanged();           // 没有内容移出视图，未写入任何内容
result.coveredEvents();         // 移出视图的事件；它们仍保留在日志中
result.pinnedEvents();          // 优先保留在视图前端的事件：系统提示词、前导说明、先前的摘要
result.preservedEvents();       // 逐字保留的近期事件
result.summary();               // 摘要轮次（作为消息）；对于普通窗口则为空
result.tokensEstimatedSaved();  // 预估节省量，扣除摘要后的净值

// 无条件压缩
sessionService.compact(sessionId, request -> true, strategy);
```

配合 `ChatClient` 使用时，[`SessionTurnAdvisor`](./chat-client.md) 会在调用返回后调用 `compact`，因此应用程序本身很少需要直接调用它。

![压缩类型](/spring-ai/session/session-compaction-classes.svg)

![压缩传递流程](/spring-ai/session/session-compaction-sequence.svg)

## 触发器 {#_triggers}

`CompactionTrigger` 是一个函数式接口，用于根据 `CompactionRequest` 进行决策，该请求包含：会话、其活动视图以及视图的轮数 (turn count)。

```java
// 视图中超过 20 轮：非合成的用户消息会被计数
new TurnCountTrigger(20);

// 视图的预估 token 数达到 4000
TokenCountTrigger.builder().threshold(4000).build();
TokenCountTrigger.builder().threshold(4000).tokenCountEstimator(myEstimator).build();

// 满足多个条件之一
CompositeCompactionTrigger.anyOf(new TurnCountTrigger(20), TokenCountTrigger.builder().threshold(4000).build());
```

`TokenCountTrigger` 使用 `TokenCountEstimator`（默认使用 JTokkit）来计算发送给模型的内容数量、最新存储的系统消息、摘要和对话内容。这与 token 预算使用的度量方式相同，因此阈值和预算都使用相同的单位表示。

## 窗口策略 {#_the_window_strategy}

`WindowCompactionStrategy` 将近期的对话保留在视图中，并覆盖其余内容。
`CompactionWindow` 决定保留多少内容：最近的若干事件、最近的若干轮次，或是符合 token 预算的内容。

```java
WindowCompactionStrategy.builder().lastEvents(20).build();     // 默认窗口：最近 20 个事件
WindowCompactionStrategy.builder().lastTurns(10).build();      // 最近 10 轮
WindowCompactionStrategy.builder().tokenBudget(4000).build();  // 适合 4000 个预估 token 预算的内容

WindowCompactionStrategy.builder()
    .window(CompactionWindow.lastTurns(10))
    .tokenCountEstimator(myEstimator)                           // 用于 token 预算和节省预估
    .build();
```

| 窗口 | 保留内容 | 最适合场景 |
| --- | --- | --- |
| `lastEvents(n)` | 最近 `n` 个对话事件 | 可预测、零开销的窗口 |
| `lastTurns(n)` | 最近 `n` 个完整轮次，使窗口贴合对话结构：十个简短轮次和十个重度调用工具的轮次都被计为十轮 | 按轮次结构组织的对话 |
| `tokenBudget(maxTokens)` | 扣除固定事件的 token 之后，预估 token 数量符合预算的最新事件（作为连续后缀） | 严格的上下文窗口限制 |

### 单次执行过程 {#_one_pass}

无论何种窗口，单次执行过程的处理方式都是相同的：

![窗口策略如何选择截断点](/spring-ai/session/session-compaction-activity.svg)

1. 最新存储的系统消息会固定在视图最前端，绝不会被摘要。
   所有先前存储的系统消息都会被废弃，并在发生截断的执行中移出视图，无论其位置如何，即便其位于保留窗口内部也是如此。
2. 位于第一轮之前的事件（预置的前导说明）也会被固定。
3. 如果未配置摘要器，上一次执行留下的摘要将被固定并向后传递；如果配置了摘要器，该摘要将作为先前的摘要传递给摘要器，并被新的摘要所覆盖。
4. 窗口会在轮次之间给出初始的粗略截断点。
   截断点会向前移动到下一个轮次的起点，因此轮次绝不会被拆分；而当它会覆盖所有内容时，截断点会向后移动到最新轮次，因此即使最新轮次本身超出了窗口，它也会被保留。
5. 截断点之前的轮次移出视图（被覆盖），其余轮次保留。

固定事件不占用事件或轮次窗口的槽位，且会优先从 token 预算中扣除。
配置 token 预算的大小时，应确保扣除固定事件后仍能为对话留出足够空间，或者将系统提示词保留在会话外部。

无论采用哪种窗口，都遵循以下两项保证：

- **保留的窗口始终从某一轮次的起始点开始。**
  工具执行结果或助手回复绝不会在脱离启动该轮次的用户消息的情况下被单独保留。
- **最新的轮次始终会被保留。**
  当最新轮次本身超出窗口时（例如较长的工具调用循环），它仍会被保留，因此压缩绝不会覆盖正在进行的轮次。
  如果没有可以作为截断点的轮次，则不会覆盖任何内容，也不会调用摘要器。

```text
3 个事件的窗口      [u1, a1, u2, a2a, | a2b, u3, a3]   粗略截断点落入轮次 2 内部
保留内容           [u1, a1, u2, a2a, a2b, | u3, a3]   移动到下一个轮次的起始点
```

### 特殊边缘情况 {#_the_tricky_cases}

`S` 代表存储的系统消息，`U` 和 `A` 分别代表用户和助手消息，`Σ` 代表摘要轮次。

| 情况 | 处理前的视图 | 窗口 | 处理后的视图 | 被覆盖内容 |
| --- | --- | --- | --- | --- |
| 截断点落在轮次中间 | `U1 A1 U2 A2a A2b U3 A3` | `lastEvents(3)` | `U3 A3` | `U1 A1 U2 A2a A2b` |
| 仅最新的一轮就超过了窗口大小 | `U1 A1 U2 A2 A3 A4` | `lastEvents(2)` | `U2 A2 A3 A4` | `U1 A1` |
| 整个历史记录仅为一个超大轮次 | `U1 A1 A2 A3` | `lastEvents(2)` | 未更改 | 无 |
| 会话中途更新了系统消息，无需截断 | `S:v1 U1 A1 S:v2 U2 A2` | `lastEvents(20)` | 未更改 | 无 |
| 系统提示词存储在旧轮次中 | `U1 S A1 U2 A2 U3 A3` | `lastEvents(2)` | `S U3 A3` | `U1 A1 U2 A2` |
| 带有系统提示词的 token 预算（系统提示词 11 tokens，每轮 21 tokens） | `S U A U A` | `tokenBudget(45)` | `S U A` | 较旧的轮次 |
| 带有前置摘要的摘要器 | `Σold U1 A1 U2 A2 U3 A3` | `lastEvents(2)` + 摘要器 | `Σnew U3 A3` | `Σold U1 A1 U2 A2` |

在第四种情况中，`S:v1` 将一直保留在视图中，直到截断将其覆盖；反正顾问组件仅会使用最新存储的系统消息。
在第六种情况中，系统提示词的 token 会先从预算中扣除，剩余 34 个 token，因此只能容纳最新的轮次；若没有系统提示词，则两轮（42 个 token）都能容纳。

## 对移出视图的内容进行摘要 {#session-compaction-summarizer}

`CompactionSummarizer` 将被覆盖的轮次浓缩为一个替代它们的摘要轮次：包含一个用户“影子提示词 (shadow prompt)”和一个助手摘要，以便模型始终看到用户/助手交替的形式。
它是一个函数式接口，接收 `SummaryRequest`、会话、用于承接构建的基础先前摘要、被覆盖的事件以及用于保持上下文连续性的保留事件，并返回摘要轮次的消息。
如果摘要器未返回任何消息，则表示放弃摘要：视图保持原样且不写入任何内容，因此失败的模型调用绝不会导致历史记录丢失。

`ChatModelSummarizer` 请求 `ChatModel` 生成滚动摘要，如果需要由更小的模型处理，可以为其配置独立的 `ChatOptions`。
先前的摘要会作为上下文传回，从而使每个摘要都基于其前驱摘要进行构建，并且会引用前 `overlapSize` 个保留事件以确保连贯性；存储的系统消息绝不会包含在内。

```java
CompactionStrategy strategy = WindowCompactionStrategy.builder()
    .lastTurns(10)
    .summarizer(ChatModelSummarizer.builder(chatModel)
        .chatOptions(ChatOptions.builder().model("small-model").build())  // 可选：摘要调用的选项
        .overlapSize(2)                             // 用于保证连贯性而引用的保留事件数；默认为 2
        .systemPrompt("...")                        // 可选：摘要调用的系统提示词
        .shadowPrompt("Fasse unser Gespräch zusammen.")  // 可选：开启摘要轮次的用户消息
        .eventFormatter(event -> ...)               // 可选：事件在提示词中的呈现方式
        .onSummarizationFailure(request -> ...)     // 可选：调用失败或回复为空时的回调
        .build())
    .build();
```

摘要调用直接发送给 `ChatModel`：没有任何顾问组件会感知到它，而且它也绝不会作为对话内容被存储。

当模型调用失败或返回 null/空白回复时，将记录 `WARN` 级别的日志，触发失败回调，且视图保持不变。
摘要器会捕获模型调用失败抛出的异常，因此异常不会继续向外传播。
如果在执行过程中的其他地方抛出了异常（例如来自自定义策略或自定义摘要器），异常将从 `SessionService.compact` 向外抛出；`SessionTurnAdvisor` 会捕获并记录该异常，因此用户的请求调用依然能够成功执行。

`EventText.of(event)` 是事件的单行文本呈现形式，用于 token 估算和默认提示词：`User: …`、`Assistant: …`、`Assistant [tool calls: name(args)]`、`Tool [responses: name -> data]`。
因此，工具调用和工具结果均按其完整呈现形式计算，而不是使用它们的 `getText()`（两者调用该方法的结果均为 `null`）。

## 执行记录的持久化方式 {#session-compaction-boundary}

策略回答了一个问题：现在的视图应该是什么样子？
存储层则面临另一个问题：我需要写入什么？
无论策略如何，答案的格式都是统一的：一个有效负载为 `CompactionBoundary` 的 `COMPACTION` 事件，后跟每个摘要消息对应的一个合成 `MESSAGE` 事件，通过 `appendEvents(sessionId, events, expectedVersion)` 进行追加。

- **视图是通过 ID 指定的，而不是通过位置。**
  边界事件按视图顺序罗列了固定事件、摘要事件和保留事件的 ID；在第一个边界事件之前存储的固定系统消息，会在后续的每个边界事件中被再次指定。
- **未被指定的事件即为被覆盖。**
  被覆盖的事件不会被列出；系统会保留 `coveredEventCount` 和 `tokensEstimatedSaved` 以便进行统计报告。
- **视图在每次读取时都会被投影 (projected)。**
  `CompactionBoundary.project(log)` 会根据日志解析最新边界事件中记录的 ID，然后将该边界之后的所有事件追加上去。
  边界事件本身以及更早的边界事件都不会出现在视图中。

```text
处理前的日志    U1 A1 ⊥1 Σold U2 A2 U3 A3
处理前的视图    Σold U2 A2 U3 A3                 (⊥1 指定了 Σold；U2 A2 U3 A3 紧随其后)

使用 lastEvents(2) 进行带有摘要的过程：
  被覆盖 (covered)   = [Σold U2 A2]      固定 (pinned) = []      保留 (preserved) = [U3 A3]      摘要 (summary) = [Σnew]

追加内容        ⊥2 {summary: [Σnew], preserved: [U3, A3]}   Σnew

处理后的日志    U1 A1 ⊥1 Σold U2 A2 U3 A3 ⊥2 Σnew
处理后的视图    Σnew U3 A3
```

所有已存在的事件都会保留其位置和内容。
`Σold` 依然留在日志中，因此它仍能展示在本次处理之前提供给模型的内容。
新的摘要是通过投影放置在 `U3` 前面的，而不是通过物理写入调整的：写入操作只是一个简单的追加，这既保证了低开销，又让日志忠实地记录了历史。