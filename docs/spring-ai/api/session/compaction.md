# 压缩

随着对话的增长，它会超出模型的上下文窗口。
压缩能够在保持对话连贯性的同时缩小活动视图以适应窗口大小。
它由两个抽象驱动：**触发器 (trigger)** 决定何时触发，**策略 (strategy)** 决定将哪些内容移出视图。

## 入口点 {#_entry_point}

`SessionService.compact(id, trigger, strategy)` 会在活动视图上评估触发器，且仅在触发器被激活时才运行策略。
策略的结果会记录为一个 `COMPACTION` 边界事件，后跟摘要事件，并在一次带有版本检查的追加操作中写入；当无需将任何内容移出视图时，则不会写入任何内容。
日志绝不会被修改：边界事件会指明从此时起构成视图的各个事件。

```java
CompactionResult result = sessionService.compact(sessionId,
        new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

result.isUnchanged();           // 没有内容移出视图，未写入任何内容
result.coveredEvents();         // 移出视图的事件；它们仍保留在日志中
result.pinnedEvents();          // 保留在视图最前端：系统提示、前导内容、先前的摘要
result.preservedEvents();       // 原样保留的最近事件
result.summary();               // 摘要轮次，作为消息呈现；对于普通窗口则为空
result.tokensEstimatedSaved();  // 预估节省的 Token 数，扣除摘要所占用的 Token

// 无条件压缩
sessionService.compact(sessionId, request -> true, strategy);
```

在使用 `ChatClient` 时，[`SessionTurnAdvisor`](./chat-client.md) 会在调用返回后调用 `compact`，因此应用程序很少需要自行调用它。

![压缩类型](/spring-ai/session/session-compaction-classes.svg)

![压缩过程](/spring-ai/session/session-compaction-sequence.svg)

## 触发器 {#_triggers}

`CompactionTrigger` 是一个函数式接口，它基于 `CompactionRequest` 做出决策：包括会话、其活动视图以及视图的轮次数。

```java
// 视图中的轮次超过 20 轮：仅统计非合成的用户消息
new TurnCountTrigger(20);

// 视图的预估 Token 达到 4000
TokenCountTrigger.builder().threshold(4000).build();
TokenCountTrigger.builder().threshold(4000).tokenCountEstimator(myEstimator).build();

// 满足多个条件之一
CompositeCompactionTrigger.anyOf(new TurnCountTrigger(20), TokenCountTrigger.builder().threshold(4000).build());
```

`TokenCountTrigger` 使用 `TokenCountEstimator`（默认采用 JTokkit）来计算发送给模型的内容（最新的存储系统消息、摘要以及对话）的 Token 数量，这与 Token 预算使用的度量方式相同，因此阈值和预算采用相同的单位表示。

## 窗口策略 {#_the_window_strategy}

`WindowCompactionStrategy` 将最近的对话保留在视图中，并覆盖其余内容。
`CompactionWindow` 决定保留多少内容：最近的事件、最近的轮次，或符合 Token 预算的内容。

```java
WindowCompactionStrategy.builder().lastEvents(20).build();     // 默认窗口：最近 20 个事件
WindowCompactionStrategy.builder().lastTurns(10).build();      // 最近 10 轮
WindowCompactionStrategy.builder().tokenBudget(4000).build();  // 符合 4000 个预估 Token 的内容

WindowCompactionStrategy.builder()
    .window(CompactionWindow.lastTurns(10))
    .tokenCountEstimator(myEstimator)                           // 用于 Token 预算及节省预估
    .build();
```

| 窗口 | 保留内容 | 最适合 |
| --- | --- | --- |
| `lastEvents(n)` | 最近 `n` 个对话事件 | 可预测、无额外开销的窗口 |
| `lastTurns(n)` | 最近 `n` 个完整轮次，因此窗口遵循对话的形态：十个简短轮次和十个包含大量工具调用的轮次均计为十轮 | 按轮次组织的对话 |
| `tokenBudget(maxTokens)` | 预估 Token 符合预算的最新事件（作为一个连续后缀），在扣除固定（pinned）事件的 Token 之后计算 | 严格的上下文窗口限制 |

### 单次压缩过程 {#_one_pass}

无论采用何种窗口，单次压缩过程的操作都是相同的：

![窗口策略如何选择截断点](/spring-ai/session/session-compaction-activity.svg)

1. 最新存储的系统消息会被固定在视图的最前端，并且绝不会被汇总摘要。
   所有早期存储的系统消息都会被取代，并在产生截断的压缩过程中离开视图，无论它位于何处，即使位于保留窗口内也是如此。
2. 第一轮之前的事件（预置的前导内容）也会被固定。
3. 在没有摘要器的情况下，上一次压缩留下的摘要会被固定并顺延；若配置了摘要器，该摘要会作为前置摘要提供给摘要器，并被新的摘要所覆盖。
4. 窗口在各个轮次间给出一个原始截断点。
   截断点会向前移动至下一轮的起点，以确保轮次绝不会被拆分；而在截断会覆盖全部内容时，截断点会向后回退至最新的一轮，因此即使最新一轮单独超出了窗口大小，它也会被保留下来。
5. 截断点之前的轮次会移出视图（被覆盖），其余轮次则继续保留。

被固定的事件不占用事件或轮次窗口的槽位，并且会优先从 Token 预算中扣除。
在调整 Token 预算大小时，应确保固定事件扣除后仍为对话留有足够空间，或者将系统提示保留在会话之外。

无论采用何种窗口，均遵循以下两项保证：

- **保留的窗口始终从某一轮的起点开始。**
  工具返回结果或助手回复绝不会在脱离启动该轮次的用户消息的情况下被单独保留。
- **始终保留最新的一轮。**
  当最新一轮单独超过窗口大小（例如一个很长的工具调用循环）时，它仍然会被保留，因此压缩绝不会覆盖正在进行的轮次。
  如果没有可以截断的轮次，则不会覆盖任何内容，也不会调用摘要器。

```text
3 个事件的窗口     [u1, a1, u2, a2a, | a2b, u3, a3]   原始截断点落在第 2 轮内部
保留               [u1, a1, u2, a2a, a2b, | u3, a3]   移动至下一轮起点
```

### 特殊边缘情况 {#_the_tricky_cases}

`S` 表示存储的系统消息，`U` 和 `A` 分别表示用户消息和助手消息，`Σ` 表示摘要轮次。

| 场景 | 压缩前视图 | 窗口 | 压缩后视图 | 被覆盖内容 |
| --- | --- | --- | --- | --- |
| 截断点落在轮次中间 | `U1 A1 U2 A2a A2b U3 A3` | `lastEvents(3)` | `U3 A3` | `U1 A1 U2 A2a A2b` |
| 仅最新一轮就超过了窗口大小 | `U1 A1 U2 A2 A3 A4` | `lastEvents(2)` | `U2 A2 A3 A4` | `U1 A1` |
| 整个历史记录仅为一个超大轮次 | `U1 A1 A2 A3` | `lastEvents(2)` | 未变更 | 无 |
| 会话中途更新了系统消息，无需截断 | `S:v1 U1 A1 S:v2 U2 A2` | `lastEvents(20)` | 未变更 | 无 |
| 系统提示存储在旧轮次中 | `U1 S A1 U2 A2 U3 A3` | `lastEvents(2)` | `S U3 A3` | `U1 A1 U2 A2` |
| 包含系统提示的 Token 预算（提示 11 个 Token，每轮 21 个） | `S U A U A` | `tokenBudget(45)` | `S U A` | 较旧的一轮 |
| 带有前置摘要的摘要器 | `Σold U1 A1 U2 A2 U3 A3` | `lastEvents(2)` + 摘要器 | `Σnew U3 A3` | `Σold U1 A1 U2 A2` |

在第四种情况下，`S:v1` 会一直保留在视图中，直到截断将其覆盖；不过无论如何 Advisor 都只会使用最新存储的系统消息。
在第六种情况下，系统提示的 Token 会优先从预算中扣除，剩余 34 个 Token，因此只能容纳最新的一轮；若没有系统提示，则两轮（42 个 Token）都可以容纳。

## 汇总移出视图的内容 {#session-compaction-summarizer}

`CompactionSummarizer` 将被覆盖的轮次压缩为一个代表它们的摘要轮次：包含一个用户“影子提示词 (shadow prompt)”和一个助手摘要，以便模型继续看到用户/助手的交替对话。
它是一个函数式接口，接收一个 `SummaryRequest`、当前会话、可在此基础上构建的前置摘要、被覆盖的事件以及用于保持连贯性的保留事件，并返回摘要轮次的消息。
若摘要器未返回任何消息，则表示拒绝执行摘要：视图保持原样且不写入任何内容，因此失败的模型调用绝不会丢失历史记录。

`ChatModelSummarizer` 请求 `ChatModel` 生成滚动摘要，如果需要由较小的模型来处理，还可以指定专属的 `ChatOptions`。
先前的摘要会作为上下文传回，因此每个摘要都会建立在其前置摘要的基础上，并且会引用前 `overlapSize` 个保留事件以确保连贯性；存储的系统消息绝不会包含在内。

```java
CompactionStrategy strategy = WindowCompactionStrategy.builder()
    .lastTurns(10)
    .summarizer(ChatModelSummarizer.builder(chatModel)
        .chatOptions(ChatOptions.builder().model("small-model").build())  // 可选：摘要调用的选项
        .overlapSize(2)                             // 用于保持连贯性而引用的保留事件数；默认为 2
        .systemPrompt("...")                        // 可选：摘要调用的系统提示
        .shadowPrompt("Fasse unser Gespräch zusammen.")  // 可选：开启摘要轮次的用户消息
        .eventFormatter(event -> ...)               // 可选：事件在提示中的呈现方式
        .onSummarizationFailure(request -> ...)     // 可选：在调用失败或回复为空时调用
        .build())
    .build();
```

摘要调用直接发送给 `ChatModel`：任何 Advisor 都不会看到它，且它绝不会作为对话内容存储。

失败的模型调用或为 null、空白的回复会以 `WARN` 级别记录日志，调用失败回调函数，且视图保持不变。
模型调用抛出的异常会向外传播出 `SessionService.compact`；`SessionTurnAdvisor` 会捕获并记录该异常，因此用户的调用仍可正常成功。

`EventText.of(event)` 是 Token 估算和默认提示所使用的事件单行呈现形式：`User: …`、`Assistant: …`、`Assistant [tool calls: name(args)]`、`Tool [responses: name -> data]`。
因此，工具调用和工具结果均按其完整呈现形式计算，而不是按它们的 `getText()` 计算（两者调用该方法的结果均为 `null`）。

## 如何记录单次压缩过程 {#session-compaction-boundary}

策略回答了一个问题：现在的视图应该是什么样子？
存储层则被问及另一个问题：我应该写入什么？
无论采取何种策略，答案都具有相同的结构：一个有效负载为 `CompactionBoundary` 的 `COMPACTION` 事件，后跟每个摘要消息对应的一个合成 `MESSAGE` 事件，并通过 `appendEvents(sessionId, events, expectedVersion)` 进行追加。

- **视图通过 ID 命名，而非通过位置。**
  边界事件按照视图顺序罗列被固定事件、摘要事件和保留事件的 ID；存储在首个边界事件之前的固定系统消息会在其后的每一个边界事件中再次被命名。
- **未被命名的内容即被覆盖。**
  被覆盖的事件不会被列出；保留 `coveredEventCount` 和 `tokensEstimatedSaved` 用于指标报告。
- **视图在每次读取时进行投影。**
  `CompactionBoundary.project(log)` 会根据日志解析最新边界中的各 ID，然后追加该边界之后的所有事件。
  边界本身以及较旧的边界均不会出现在视图中。

```text
压缩前日志      U1 A1 ⊥1 Σold U2 A2 U3 A3
压缩前视图      Σold U2 A2 U3 A3                 (⊥1 命名了 Σold；U2 A2 U3 A3 紧随其后)

使用 lastEvents(2) 的摘要压缩过程：
  covered   = [Σold U2 A2]      pinned = []      preserved = [U3 A3]      summary = [Σnew]

追加内容        ⊥2 {summary: [Σnew], preserved: [U3, A3]}   Σnew

压缩后日志      U1 A1 ⊥1 Σold U2 A2 U3 A3 ⊥2 Σnew
压缩后视图      Σnew U3 A3
```

每一个已有的事件都保留其位置和内容。
`Σold` 仍保留在日志中，因此它仍能显示在此次压缩过程之前提供给模型的内容。
新的摘要是通过投影放置在 `U3` 前面的，而不是通过写入操作：写入操作仅为普通追加，从而保证了较低的开销并使日志成为忠实的记录。