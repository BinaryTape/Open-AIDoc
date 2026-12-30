---
title: "子 Agent"
---

# 子 Agent {#_title}

::: warning 孵化中
`Agent<I, O>` 以及基于它构建的 Agent 正在 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 仓库中进行孵化，并计划成为 Spring AI 3.0 的一部分。
在此之前，它们按照自己的节奏独立发布，使用 `org.springframework.experimental.ai` group id，参见[依赖项](./foundations.md#dependencies)。
它们的 API 仍可能发生变化，欢迎通过 [issues](https://github.com/spring-projects-experimental/spring-ai-agent/issues) 对其设计提出反馈。
:::

子 Agent 是另一个 [`Agent<I, O>`](./foundations.md)，它使用自己的模型、工具、指令和对话来处理任务的一部分，然后返回其输出。
这使每个 Agent 的上下文能够保持专注，并且仅为每个 Agent 提供其任务所需的工具和权限。
Agent 可以通过两种方式运行子 Agent：

|  | 作为节点 | 作为工具 |
| --- | --- | --- |
| 创建方式 | `AgentNodes.subAgent(name, agent)` | `AgentTools.asToolCallback(agent)` |
| 运行契机 | 当父 Agent 的图到达该节点时。 | 当父 Agent 的模型调用该工具时。 |
| 输入与输出 | Agent 的类型化输入和输出。 | 由模型选择的实参，并将输出序列化为 JSON。 |
| 对话 | 默认情况下为父 Agent 对话的副本。 | 为空：子 Agent 仅知晓模型传递给它的内容。 |
| 适用场景 | 预先已知的步骤，例如先分流后搜索，参见 [GraphAgent](#graph-agent)。 | 由模型决定的委托，例如助手在需要时将部分任务移交给专业 Agent，参见[作为工具的 Agent](#subagents-as-tools)。 |

## GraphAgent {#graph-agent}

`GraphAgent` 没有模型、工具或指令：其节点运行通过 `AgentNodes.subAgent(..)` 创建的子 Agent，并由其图决定接下来运行哪一个。
它适用于预先已知步骤的场景，因为步骤的顺序是确定性的，且每个步骤都具有明确的类型。
它的图使用与 [`ModelGraphAgent`](./graph.md) 相同的节点和边构建，后者也可以运行子 Agent 节点以委托其部分任务。
与作为同一 Agent 片段的子图不同，子 Agent 带有自己的模型、工具和指令。

`ChatClientAgent` 将现有的 [`ChatClient`](./chat-client.md) 引入到图中，并带有其自有的模型、工具和 Advisor。
以下 Agent 用于处理航班取消的情况：`ChatClient` 将乘客的消息分流为 `Disruption`，然后两个 Agent 同时搜索改签选项，每个 Agent 都有自己的指令和工具，最先找到的选项胜出：

![运行 ChatClientAgent 的 GraphAgent](/spring-ai/agents/graph-agent.svg)

::: code-group

```java [Java]
Agent<String, Disruption> triage = ChatClientAgent.of(triageClient, Disruption.class);

Graph<Disruption, Option> search = ToolCallLoop.builder()
    .inputType(Disruption.class)
    .outputType(Option.class)
    .build();
Agent<Disruption, Option> flights = ModelGraphAgent.builder(search, chatModel)
    .instructions("Find a seat on another flight of our airline")
    .tools(flightTools)
    .build();
Agent<Disruption, Option> rail = ModelGraphAgent.builder(search, chatModel)
    .instructions("Find a train to the destination")
    .tools(railTools)
    .build();

Node<Disruption, List<Option>> rebook = AgentNodes.parallel("rebook",
        List.of(AgentNodes.subAgent("flights", flights), AgentNodes.subAgent("rail", rail)),
        SelectionPolicy.<Option>first().withTimeout(Duration.ofSeconds(30)));

Graph<String, List<Option>> graph = Graph.sequence(AgentNodes.subAgent("triage", triage))
    .then(rebook)
    .build();
Agent<String, List<Option>> agent = GraphAgent.builder(graph).build();

List<Option> options = agent.result("My flight to Lyon is cancelled").output();
```

```kotlin [Kotlin]
val triage = ChatClientAgent.of(triageClient, Disruption::class.java)

val search = toolCallLoop<Disruption, Option>()
val flights = modelGraphAgent<Disruption, Option>(chatModel) {
    instructions("Find a seat on another flight of our airline")
    tools(flightTools)
    start then subgraph("search", search) then end
}
val rail = modelGraphAgent<Disruption, Option>(chatModel) {
    instructions("Find a train to the destination")
    tools(railTools)
    start then subgraph("search", search) then end
}

val agent = graphAgent<String, List<Option>> {
    val rebook = parallel("rebook", SelectionPolicy.first<Option>().withTimeout(Duration.ofSeconds(30)),
            subAgent("flights", flights), subAgent("rail", rail))
    start then subAgent("triage", triage) then rebook then end
}

val options = agent.result("My flight to Lyon is cancelled").output()
```

:::

`AgentNodes.parallel(..)` 会并发运行其节点，每个节点运行在自己的线程上（在 Java 21 及更高版本上为虚拟线程）。
`SelectionPolicy` 决定节点返回哪些输出，以及何时停止等待其他分支（其他分支随后会被取消）：`all()`、最先成功的 `first()`，或用于满足法定仲裁数的 `atLeast(n, timeout)`。

::: info
`ChatClientAgent` 会从运行的对话中获取历史记录，因此其 `ChatClient` 不应包含 memory advisor：请改为在顶层 Agent 上启用 `SessionFeature`，参见[内置功能](./foundations.md#built-in-features)。
:::

### 子 Agent 的对话 {#subagent-conversation}

传递给 `AgentNodes.subAgent(..)` 的 `ExecutionContextPropagation` 决定了子 Agent 的对话从何开始：

| 传播策略 | 子 Agent 的对话 |
| --- | --- |
| `DELEGATED`（默认） | 从父 Agent 对话的副本开始。完成后，仅将其请求和最终回答追加到父 Agent 的对话中，而不包含其工具调用。 |
| `FORKED`（并行分支的默认值） | 从父 Agent 对话的副本开始，并且没有任何内容回传给父 Agent。 |
| `ISOLATED` | 从空对话开始。 |

`ExecutionContextPropagation.builder()` 用于创建自定义传播策略，该策略可以用选定的消息启动子 Agent 的对话，或者降低其迭代预算。

## 作为工具的 Agent {#subagents-as-tools}

`AgentTools.asToolCallback(agent)` 将任何 `Agent<I, O>` 转换为[工具](../tools/index.md)，该工具由 Agent 的 `name(..)` 和 `description(..)` 命名并描述，其实参为 Agent 的输入。
父 Agent 的模型像调用任何其他工具一样决定何时调用它，因此它既适用于 `ChatClient`，也适用于 `ModelGraphAgent`。

以下分别使用 `ChatClient` 和 `ModelGraphAgent` 构建的助手，将由专属 Agent 运行的 [ModelGraphAgent](./graph.md#model-graph-agent) 预测图作为工具进行调用：

::: code-group

```java [Java]
Agent<Trip, Forecast> forecaster = ModelGraphAgent.builder(forecast, chatModel)
    .name("forecaster")
    .description("Forecasts the weather of a trip")
    .tools(new WeatherTools())
    .build();

// 使用 ChatClient
ChatClient chatClientAssistant = chatClientBuilder
    .defaultSystem("You help travelers plan trips")
    .defaultTools(AgentTools.asToolCallback(forecaster))
    .build();

// 使用 ModelGraphAgent
Agent<String, String> modelGraphAssistant = ModelGraphAgent.builder(ToolCallLoop.create(), chatModel)
    .instructions("You help travelers plan trips")
    .toolCallbacks(AgentTools.asToolCallback(forecaster))
    .build();
```

```kotlin [Kotlin]
val forecaster = modelGraphAgent<Trip, Forecast>(chatModel) {
    name("forecaster")
    description("Forecasts the weather of a trip")
    tools(WeatherTools())
    start then subgraph("forecast", forecast) then end
}

// 使用 ChatClient
val chatClientAssistant = chatClientBuilder
    .defaultSystem("You help travelers plan trips")
    .defaultTools(AgentTools.asToolCallback(forecaster))
    .build()

// 使用 ModelGraphAgent
val modelGraphAssistant = modelGraphAgent<String, String>(chatModel) {
    instructions("You help travelers plan trips")
    toolCallbacks(AgentTools.asToolCallback(forecaster))
    start then subgraph("loop", toolCallLoop<String, String>()) then end
}
```

:::

子 Agent 从空对话开始，并且只有其输出会作为工具调用的结果返回给父 Agent，从而使其自身的工具调用不会进入父 Agent 的上下文。
当被 `Agent<I, O>` 调用时，子 Agent 会嵌套在父 Agent 的运行中执行：它继承运行的属性（例如经过身份验证的调用方，模型既无法看到也无法伪造），并且父 Agent 的特性会观察其各个步骤。
当被普通的 `ChatClient` 调用时，它会在其独立的运行中执行。