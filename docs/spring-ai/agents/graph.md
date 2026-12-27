---
title: "Agent 即图"
---

# Agent 即图 {#_title}

::: warning 孵化中
`Agent<I, O>` 以及基于它构建的 Agent 目前在 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 仓库中进行孵化，并计划成为 Spring AI 3.0 的一部分。
在此之前，它们按照自己的排期发布，采用 `org.springframework.experimental.ai` group id，参见[依赖项](./foundations.md#dependencies)。
它们的 API 仍可能发生变动，欢迎通过 [问题](https://github.com/spring-projects-experimental/spring-ai-agent/issues) 对其设计提出反馈。
:::

`ModelGraphAgent` 是一种以图（Graph）作为运行框架的 [`Agent<I, O>`](./foundations.md)。
本页将逐步构建一个 Agent：从单个类型化节点开始，直到构建出一个能够在崩溃后恢复执行、并能等待人工回复数天的运行任务（run）。

示例为一个旅行助手：给定一个 `Trip`，它在工具的协助下预测天气，向人工确认是否继续，然后生成一份 `PackingList`：

::: code-group

```java [Java]
record Trip(String city, int days) {}
record Forecast(String summary, boolean rainExpected) {}
record Approval(boolean approved, String comment) {}
record PackingList(List<String> items) {}
```

```kotlin [Kotlin]
data class Trip(val city: String, val days: Int)
data class Forecast(val summary: String, val rainExpected: Boolean)
data class Approval(val approved: Boolean, val comment: String)
data class PackingList(val items: List<String>)
```

:::

## 为什么选择图 {#why-a-graph}

最简单的 Agent 就是处于循环中的模型。
模型给出回答或请求调用工具，工具运行并将其结果返回给模型，循环重新开始，直到模型在不请求任何工具的情况下给出回答。
这种模式的能力非常强大；对于没有人能够预测具体步骤的开放式问题，它正是你所需要的。

![循环中的模型与图的对比](/spring-ai/agents/control-vs-autonomy.svg)

但当应用程序需要更严格的控制时，问题就出现了：

- 第一步必须始终调用某个指定的工具，因为跳过它绝非正确的做法。
- 最终回答在离开系统前必须经过检查。
- 在发生任何具有副作用的操作之前，必须由人工批准。
- 某一阶段应当使用成本更低的模型，而另一阶段则使用更严格的提示词。

在普通的循环中，上述每一项都只是向模型发出的请求，期望它能遵从。
而图则将工作流的形态转化为切实写下的代码结构。
节点负责执行工作：一次模型调用、一次工具执行、一个普通 Java 函数，甚至是另一个完整的 Agent。
边决定下一步发生什么，并且可以通过查看前一个节点的输出来做出决定。
图允许存在环（Cycle）——因为工具调用循环本身就是一个单环图——并且环受到迭代预算的限制。
模型仍然在受邀参与的节点中各尽其能，发挥其擅长的能力。

图带来了其他方式难以实现的几大优势：

- 经由编译器检查的装配关系：由于节点和边都是强类型的，将两个不匹配的事物连接在一起会直接引发编译错误，而不是在生产环境中出现意料之外的故障。
- 天然的进度单元：两个节点之间的边界是一个明确定义的切入点，非常适合用于保存状态、暂停等待人工干预、发出事件或在失败后恢复执行。
- 可视化的结构：图既是代码也是数据，因此可以被绘制、审查和讨论。

::: tip
图并不总是灵丹妙药。
如果控制流并非问题的难点所在，那么由模型驱动循环的 [带有 `ChatClient` 的 Agent](./chat-client.md) 会更为简单，你应该优先考虑它。
:::

## 适用各种规模的统一模型 {#one-model-at-every-scale}

图可以在两个截然不同的尺度上发挥作用。

在宏观尺度上，工作流负责编排多个 Agent：分类请求、预测天气、进行预订。
每个步骤都是一个拥有独立模型和工具的 Agent，而图负责决定执行顺序、分支走向以及哪些任务并行运行。
`GraphAgent` 正是胜任这项工作的 Agent：它本身没有模型，只有节点，参见 [GraphAgent](./subagents.md#graph-agent)。

在微观尺度上，图是围绕单个模型的控制框架：工具调用循环、对回答的验证、向人工提问。
这正是 `ModelGraphAgent` 的本质：它拥有模型及其工具，其图结构决定了每一次模型调用和每一次工具执行。

![三种尺度下的同一种图模型](/spring-ai/agents/big-and-small.svg)

这两者并非两种不同的技术：它们使用相同的 `Node`、`Graph`、执行上下文和功能特性。
工作流的一个步骤可以是一个子 Agent（subagent），子 Agent 本身是一个图，其步骤又可以包含一个子图（subgraph，例如工具调用循环），而子图同样是一个图。
你在一个层次上学到的知识完全适用于另一个层次。
本页接下来的内容将通过使用全部这些概念的 `ModelGraphAgent`，深入介绍其底层的核心概念。

## ModelGraphAgent {#model-graph-agent}

Agent 即 `Agent<I, O>`：它接收输入 `I` 并生成输出 `O`，两者通常应当是富领域类型。
它们不是普通的字符串或聊天消息列表，而是像 `Trip` 和 `Forecast` 这样的具体领域类型。

`ModelGraphAgent` 拥有模型、工具和指令，其图结构通过需要它们的节点来调用这些资源。
`ToolCallLoop` 是一个现成的图，用于运行工具调用循环，并在结束时将模型的回答转换为指定的输出类型：

::: code-group

```java [Java]
Graph<Trip, Forecast> forecast = ToolCallLoop.builder()
    .inputType(Trip.class, trip -> "Forecast the weather in %s for %d days".formatted(trip.city(), trip.days()))
    .outputType(Forecast.class)
    .build();

Agent<Trip, Forecast> forecaster = ModelGraphAgent.builder(forecast, chatModel)
    .instructions("You are a weather forecaster")
    .tools(new WeatherTools())
    .build();
```

```kotlin [Kotlin]
val forecast = toolCallLoop<Trip, Forecast> { "Forecast the weather in ${it.city} for ${it.days} days" }

val forecaster = modelGraphAgent<Trip, Forecast>(chatModel) {
    instructions("You are a weather forecaster")
    tools(WeatherTools())
    start then subgraph("forecast", forecast) then end
}
```

:::

`forecaster` 的调用者永远不会直接接触到提示词。
与模型的对话依然存在，但它保存在单次运行的旁路通道中：`ExecutionContext.getConversation()`。
与模型通信的节点可以读取和扩展该对话，而沿图中的边流动的数据则始终保持为你自己的业务类型。
图的边承载着可供测试、序列化和推理的业务数据，而对话则是模型的工作内存。

## 图的解剖结构 {#anatomy-of-a-graph}

图由节点以及连接它们的边组成，从 `start` 延伸至 `end`。
`Node<I, O>` 将输入 `I` 转换为输出 `O`，而 `Graph<I, O>` 本身的类型则由 `start` 处流入的类型和 `end` 处流出的类型所决定。

![类型化图的解剖结构](/spring-ai/agents/graph-anatomy.svg)

边同样是类型化的：仅当类型匹配时，一个节点的输出才能连接到另一个节点的输入。
将 `forecast` 直接连接到 `pack` 无法通过编译，因为 `Forecast` 不是 `Approval`。
当两个节点类型不完全匹配时，可以使用转换边在传输途中对值进行转换。

节点会声明其所需的上下文，运行该图的 Agent 会提供该上下文：

- 普通节点无需任何上下文。
- 需要读写运行数据的节点请求 `ExecutionContext`。
- 需要与模型通信的节点请求 `ModelExecutionContext`。

由于 `GraphAgent` 没有模型，如果它的某个节点需要 `ModelExecutionContext`，它将拒绝被构建，因此这类错误会在构建 Agent 时暴露出来，而不是在运行过程中突然爆发。

## 连接节点 {#wiring-nodes}

对于直线流程，只需使用 `Graph.sequence(..)` 即可。
旅行助手的图将工具调用循环作为子图运行，依次经过记录天气的节点、审批步骤，最后生成行李打包清单：

::: code-group

```java [Java]
Graph<Trip, PackingList> graph = Graph.sequence(AgentNodes.subgraph("forecast", forecast))
    .then(remember)
    .then(approve)
    .then(pack)
    .build();
```

```kotlin [Kotlin]
val graph = graph<Trip, PackingList> {
    start then AgentNodes.subgraph("forecast", forecast) then remember then approve then pack then end
}
```

:::

对于任何包含分支或环的情况，可使用 `Graph.builder()` 显式添加每条边。
普通边总是会被执行，条件边仅在其节点的输出满足匹配时才会被走通，且节点的出边会按照添加顺序进行检测。
这足以表达“如果回答被拒绝，则返回重新起草”这类的逻辑，`ToolCallLoop` 正是基于这种方式构建的。

环路受到迭代预算的限制：默认情况下，Agent 在执行 100 次节点后停止（包含子图和子 Agent），因此失控的循环会以报错告终，而不会让你收到天价账单。
可以为 Agent 调整该预算，或为子 Agent 降低预算。

## 传递数据 {#passing-data}

在大多数情况下，数据从一个节点流向下一个节点，前一个节点的输出作为后一个节点的输入。
这是推荐的做法：它是强类型的、在图中清晰可见，且易于测试。

有时，后续的节点需要用到更早之前产生的值，中间跨越了几个与其无关的节点。例如，在审批步骤之后编写行李清单时，仍然需要用到之前的天气预测结果。
针对这种情况，每个上下文都提供了一个类型化存储（typed storage），通过类型化键（typed keys）进行索引：

::: code-group

```java [Java]
static final Key<Forecast> FORECAST = Key.of("forecast", Forecast.class);

Node<Forecast, Forecast> remember = AgentNodes.builder("remember")
    .inputType(Forecast.class)
    .outputType(Forecast.class)
    .action((weather, ctx) -> {
        ctx.getStorage().set(FORECAST, weather);
        return weather;
    })
    .build();
```

```kotlin [Kotlin]
val FORECAST = storageKey<Forecast>("forecast")

val remember = AgentNodes.builder("remember")
    .inputType<Forecast>()
    .outputType<Forecast>()
    .action { weather, ctx ->
        ctx.storage.set(FORECAST, weather)
        weather
    }
    .build()
```

:::

存储（Storage）用于保存单次运行自身产生的数据，是运行状态的一部分：它会随检查点一同保存，并在恢复运行时还原，这也是其值必须能够序列化为 JSON 的原因。

与其相对应的是属性（attributes）：在运行启动时传入的对象，例如租户、经过身份验证的调用者或跟踪 ID（trace id）。
属性会被嵌套上下文继承，一经设置便不可更改，并且不会被序列化（因为在恢复运行时它们会被重新设置），因此它们可以持有活动对象。
经验法则是：如果是节点生成的数据，放入存储中；如果是传递给单次运行的数据，则作为属性。

## 与模型通信 {#talking-to-the-model}

`ModelGraphAgent` 为图带来的核心补充主要在于：其节点可以请求 `ModelExecutionContext`，从而允许它们调用模型并执行工具，而无需向外直接暴露模型或工具本身：

::: code-group

```java [Java]
Node<Approval, PackingList> pack = AgentNodes.builder("pack")
    .inputType(Approval.class)
    .outputType(PackingList.class)
    .actionWithModel((approval, ctx) -> ctx.callStructured(
            new UserMessage("Packing list for " + ctx.getStorage().get(FORECAST)), PackingList.class).value())
    .build();
```

```kotlin [Kotlin]
val pack = AgentNodes.builder("pack")
    .inputType<Approval>()
    .outputType<PackingList>()
    .actionWithModel { _, ctx ->
        ctx.callStructured<PackingList>(UserMessage("Packing list for ${ctx.storage.get(FORECAST)}")).value()
    }
    .build()
```

:::

模型调用会将 Agent 的指令作为系统消息发送，后跟对话的快照。
调用过程不会持有对话的任何锁，当模型回答后，请求与回复会在单次更新中一并追加。
这样即使图中的多个分支同时操作对话，也能保证对话的一致性。

该上下文还提供了用于普通模型调用的 `call(..)`、用于获取类型化回复的 `callStructured(..)`，以及用于运行模型所请求工具调用的 `executeToolCalls(..)`。
如果工具因运行时异常而失败，并不会导致整个运行失败：异常信息会作为调用结果返回给模型，以便模型进行自我恢复。

`AgentNodes` 提供了现成的节点，大多数图都会将它们与自己的业务逻辑结合使用：

- `builder(..)` 根据函数创建节点，例如 `remember` 和 `pack`。
- `callModel(..)`、`callModelStructured(..)` 和 `executeToolCalls(..)` 是构建自定义循环的基础积木。
- `subgraph(..)` 嵌入一个图，该图共享 Agent 的模型、工具和对话。
- `interrupt(..)` 暂停运行直至人工做出回答，参见[持久性与人工介入](#durability)。
- `subAgent(..)` 和 `parallel(..)` 用于运行其他 Agent 和分支，参见[三种组合方式](#composition)和[并行分支](#parallel)。

## 工具调用循环本身也是一个图 {#tool-call-loop}

上文使用的 `ToolCallLoop` 并不是 Agent 内部的某种特殊机制：它就是一个普通的图，由三个现成的节点构建而成。

![作为图的工具调用循环](/spring-ai/agents/tool-loop-graph.svg)

`nodeSendInput` 使用输入调用模型。
如果模型请求调用工具，`nodeExecuteTool` 将运行这些工具，`nodeSendToolResult` 将结果发送回模型，模型可能会继续请求更多工具，依此类推。
当模型给出回答且不再请求工具时，图执行结束，并将该回答转换为指定的输出类型。

正因为它是图，所以它可以作为基础构建块：

- 作为 Agent 的主图使用时，它构成了经典的循环。
- 作为子图嵌入时（如旅行助手示例），它只是众多步骤中的一步。
- 由于下一个节点能够看到前一个节点的完整输出，因此可以在循环后设置安全护栏（guardrail）节点，在最终回答成为运行输出前对其进行检查。
  在模型流式传输（model streaming）情况下，事件消费者已经接收到了增量数据（deltas），这些增量数据相当于预览。

如果你需要循环未提供的功能，可以在节点中使用 `call(..)` 和 `executeToolCalls(..)` 编写自定义逻辑，并以同样的方式进行组合。

## 执行上下文 {#execution-context}

`ExecutionContext` 在尝试运行 Agent 开始时创建，并在该尝试结束时终止。
它持有单次运行共享的一切内容：运行标识符、对话、存储、属性，以及负责发布事件和运行[功能特性](#durability)的流水线。

上下文构成一棵树：

![执行上下文树](/spring-ai/agents/context-tree.svg)

- 根上下文属于顶级 Agent。
- 子图获得一个嵌套上下文：作为同一 Agent 的组成片段，它共享父级的对话，并拥有独立的存储。
- 子 Agent 同样获得一个嵌套上下文，但它的对话是独立的，根据其[传播规则](./subagents.md#subagent-conversation)派生自父级对话。
- 每个并行分支在各自线程的嵌套上下文中运行，其对话默认从父级分叉（fork）而来或保持隔离，且绝不会合并回去。

每个上下文都知道其父级以及从根节点算起的路径，例如 `forecast/` 或 `reviews[security]/`。
事件携带该路径，因此你始终能够明确某件事发生在树中的哪个位置。

## 三种组合方式 {#composition}

图与其他图和 Agent 恰好有三种组合方式。

![三种组合方式](/spring-ai/agents/composition.svg)

- 将图作为子图：`AgentNodes.subgraph(name, graph)` 将 `Graph<A, B>` 作为节点嵌入到另一个图中。
  它是同一 Agent 的一部分，使用其模型、工具、指令和对话，就像旅行助手中的工具调用循环一样。
- 将 Agent 作为子 Agent：`AgentNodes.subAgent(name, agent)` 将 `Agent<A, B>` 嵌入为一个节点。
  它是另一个 Agent，拥有自己的模型、工具和指令，其对话由其传播规则决定，参见 [GraphAgent](./subagents.md#graph-agent)。
- 将 Agent 作为工具：`AgentTools.asToolCallback(agent)` 将 `Agent<A, B>` 暴露给模型，由模型决定是否以及何时调用它，并由模型自行选择传入的实参，参见[将 Agent 作为工具](./subagents.md#subagents-as-tools)。

::: code-group

```java [Java]
Node<Trip, Forecast> viaSubgraph = AgentNodes.subgraph("forecast", forecast);
Node<Trip, Forecast> viaSubagent = AgentNodes.subAgent("forecast", forecaster);
ToolCallback asTool = AgentTools.asToolCallback(forecaster);
```

```kotlin [Kotlin]
val viaSubgraph: Node<Trip, Forecast> = AgentNodes.subgraph("forecast", forecast)
val viaSubagent: Node<Trip, Forecast> = AgentNodes.subAgent("forecast", forecaster)
val asTool: ToolCallback = AgentTools.asToolCallback(forecaster)
```

:::

## 并行分支 {#parallel}

图拥有单一光标，因此并行性就像其他任何节点一样，本身也是一个节点。
`AgentNodes.parallel(..)` 同时运行多个节点，并在其所有分支完成时返回。
分支可以是任何节点，包括子图或子 Agent。

什么情况视为“完成”由 `SelectionPolicy` 决定：等待所有分支完成、获取第一个成功的分支并取消其他分支、在超时时间内达到法定人数（quorum），或是由你自定义的策略。
然后，组合器（combiner）可以将各分支的输出（即使分支类型各不相同）转换为该节点的单一输出。

每个分支在各自的线程（在 Java 21 及更高版本上为虚拟线程）上的嵌套上下文中运行，默认具有分叉的对话或隔离的对话。
为了实现持久性，并行节点具有原子性：如果在并行节点执行过程中发生中断，恢复运行时会将其作为一个整体重新执行。

## 持久性与人工介入 {#durability}

所有不属于图核心业务逻辑的关注点，都通过[功能特性](./foundations.md#features)放入上下文的流水线中：包括钩子（hooks）、拦截器（interceptors）和监听器（listeners）。
图对此毫无感知，且在顶级 Agent 上启用的功能特性同样会观测其子 Agent。

`CheckpointFeature` 会在节点上安装一个拦截器：在每个节点完成之后，它会保存一个检查点，记录当前运行所处的位置、其对话以及其存储。
这正是使运行具备持久性的关键。
如果进程崩溃，使用相同的运行标识符再次运行 Agent 将从最后一个已完成节点的后方继续执行，而无需重新执行已完成节点的模型调用和工具。
它可以在任意深度（包括子图和子 Agent 内部）正常工作，并且一旦运行完成，该次运行的检查点就会被自动删除。

![基于检查点的崩溃恢复](/spring-ai/agents/crash-recovery.svg)

这也是实现人工介入（human in the loop）的基础，无需额外的复杂机制。
`AgentNodes.interrupt(..)` 会通过一个问题暂停当前运行。
在等待回答期间没有任何代码在运行，等待可以持续数分钟或数天；在使用如 `FileCheckpointStore` 这类持久化存储时，甚至可以跨越应用程序的重启。
提交回答后，运行将从上次暂停的地方恢复。

![人工介入](/spring-ai/agents/human-in-the-loop.svg)

完整的旅行助手示例，包含审批步骤和 `CheckpointFeature`：

::: code-group

```java [Java]
static final Key<Forecast> FORECAST = Key.of("forecast", Forecast.class);

Graph<Trip, Forecast> forecast = ToolCallLoop.builder()
    .inputType(Trip.class, trip -> "Forecast the weather in %s for %d days".formatted(trip.city(), trip.days()))
    .outputType(Forecast.class)
    .build();

Node<Forecast, Forecast> remember = AgentNodes.builder("remember")
    .inputType(Forecast.class)
    .outputType(Forecast.class)
    .action((weather, ctx) -> {
        ctx.getStorage().set(FORECAST, weather);
        return weather;
    })
    .build();

Node<Forecast, Approval> approve = AgentNodes.interrupt("approve", Forecast.class, Approval.class,
        weather -> "Go ahead with this forecast: %s?".formatted(weather.summary()));

Node<Approval, PackingList> pack = AgentNodes.builder("pack")
    .inputType(Approval.class)
    .outputType(PackingList.class)
    .actionWithModel((approval, ctx) -> ctx.callStructured(
            new UserMessage("Packing list for " + ctx.getStorage().get(FORECAST)), PackingList.class).value())
    .build();

Graph<Trip, PackingList> graph = Graph.sequence(AgentNodes.subgraph("forecast", forecast))
    .then(remember)
    .then(approve)
    .then(pack)
    .build();

Agent<Trip, PackingList> agent = ModelGraphAgent.builder(graph, chatModel)
    .instructions("You help travelers plan trips")
    .tools(new WeatherTools())
    .enable(new CheckpointFeature(checkpointStore))
    .build();

try {
    agent.result(new Trip("Lisbon", 4));
}
catch (InteractionRequiredException ex) {
    // ex.getPayload() 即为问题，可在合适的时候展示给人工查看
    PackingList packingList = agent.resumeResult(ex.getRunId(), new Approval(true, "Looks good")).output();
}
```

```kotlin [Kotlin]
val FORECAST = storageKey<Forecast>("forecast")

val agent = modelGraphAgent<Trip, PackingList>(chatModel) {
    instructions("You help travelers plan trips")
    tools(WeatherTools())
    enable(CheckpointFeature(checkpointStore))
    val forecast = subgraph("forecast", toolCallLoop<Trip, Forecast> { "Forecast the weather in ${it.city} for ${it.days} days" })
    val remember = node<Forecast, Forecast>("remember") { weather, ctx ->
        ctx.storage.set(FORECAST, weather)
        weather
    }
    val approve = interrupt<Forecast, Approval>("approve") { weather -> "Go ahead with this forecast: ${weather.summary}?" }
    val pack = node<Approval, PackingList>("pack") { _, ctx ->
        ctx.callStructured<PackingList>(UserMessage("Packing list for ${ctx.storage.get(FORECAST)}")).value()
    }
    start then forecast then remember then approve then pack then end
}

try {
    agent.result(Trip("Lisbon", 4))
}
catch (ex: InteractionRequiredException) {
    // ex.payload 即为问题，可在合适的时候展示给人工查看
    val packingList = agent.resumeResult(ex.runId, Approval(true, "Looks good")).output()
}
```

:::

当运行恢复时，不会为天气预测再次调用模型：运行从最后一个检查点继续，再次运行 `approve` 步骤，此时该步骤将接收到回答。
由于图在恢复时会从最后一个已完成节点的输出重新沿边行进，因此边的条件必须是该输出的纯函数。

## 了解详情 {#learn-more}

- [深入 ModelGraphAgent：将你的 Agent 构建为图](https://spring.io/blog/2026/12/09/spring-ai-modelgraphagent)，本页所基于的博客文章。
- `Agent<I, O>` 的[设计文档](https://github.com/spring-projects-experimental/spring-ai-agent/blob/main/DESIGN.md)。
- [仓库](https://github.com/spring-projects-experimental/spring-ai-agent)的集成测试，它们全部使用脚本化模型离线运行，例如 `HumanInTheLoopTests`、`ParallelTests` 和 `TripPlannerTests`。