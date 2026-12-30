# Agent&lt;I, O&gt; (Incubating)

::: warning 孵化中
`Agent<I, O>` 以及基于它构建的智能体在 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 仓库中进行孵化，并计划成为 Spring AI 3.0 的一部分。
在此之前，它们按照自己的排期发布，group id 为 `org.springframework.experimental.ai`，参见[依赖项](./foundations.md#dependencies)。
它们的 API 仍可能会发生变化，欢迎通过 [issue](https://github.com/spring-projects-experimental/spring-ai-agent/issues) 对其设计提供反馈。
:::

`Agent<I, O>` 是适用于 Java 和 Kotlin 的任意类型智能体的类型安全抽象，通过其输入与输出进行类型化，例如 Java record、Kotlin 数据类或 `String`：

::: code-group

```java [Java]
AgentRunResult<O> result(I input);                                      // synchronous run
AgentRun<O> run(I input);                                               // asynchronous run
<R> AgentRunResult<O> resumeResult(RunIdentification runId, R value);   // resume an interrupted run
<R> AgentRun<O> resumeRun(RunIdentification runId, R value);
```

```kotlin [Kotlin]
fun result(input: I): AgentRunResult<O>                                             // synchronous run
fun run(input: I): AgentRun<O>                                                      // asynchronous run
fun <R : Any> resumeResult(runId: RunIdentification, value: R): AgentRunResult<O>   // resume an interrupted run
fun <R : Any> resumeRun(runId: RunIdentification, value: R): AgentRun<O>
```

:::

由于每个智能体都是一个 `Agent<I, O>`，因此智能体之间可以相互组合：[图](./subagents.md#graph-agent)可将智能体作为节点运行，模型可将它们作为[工具](./subagents.md#subagents-as-tools)调用，通过 [A2A](./protocols.md#a2a) 调用的远程智能体也与其他智能体无异。
[`ChatClient`](./chat-client.md) 仍然是构建智能体的稳定方式，`Agent<I, O>` 旨在与其协同工作，而非取而代之。

以下智能体实现了 `Agent<I, O>`：

| 智能体 | 用途 |
| --- | --- |
| `ModelGraphAgent` | 将智能体构建为拥有模型和工具的图，参见 [ModelGraphAgent](./graph.md#model-graph-agent)。 |
| `GraphAgent` | 使用图编排其他智能体，无需自带模型，参见 [GraphAgent](./subagents.md#graph-agent)。 |
| `ChatClientAgent` | 将带有工具和 advisor 的 `ChatClient` 公开为 `Agent<String, O>`，其中 `O` 为其结构化输出类型，对于文本则为 `String`。 |
| `A2ARemoteAgent` | 通过 A2A 协议调用远程智能体，参见 [A2A](./protocols.md#a2a)。 |

每个智能体的行为都可以通过[特性](#features)进行扩展，例如会话记忆（conversation memory）、持久化执行（durable execution）或人在回路（person in the loop）。
有关概览，请参阅[发布公告博文](https://spring.io/blog/2026/12/03/spring-ai-agent-announcement)；有关各个特性的详细信息，请参阅[设计文档](https://github.com/spring-projects-experimental/spring-ai-agent/blob/main/DESIGN.md)。

## 依赖项 {#dependencies}

启动项目的最简单方式是访问 [start.spring.io](https://start.spring.io/#!jvmVersion=25&amp;dependencies=spring-ai-agent)。
或者，将 `spring-ai-agent` 依赖项添加到 Spring AI 2.1 项目中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.experimental.ai</groupId>
    <artifactId>spring-ai-agent</artifactId>
    <version>{spring-ai-agent-version}</version>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.experimental.ai:spring-ai-agent:{spring-ai-agent-version}'
}
```

:::

具有相同 group id 的其他模块提供了额外特性以及 A2A 支持：

| 模块 | 内容 |
| --- | --- |
| `spring-ai-agent` | 智能体、图、执行上下文、事件和特性，适用于同步和异步运行。 |
| `spring-ai-agent-checkpoint` | `CheckpointFeature`，用于在崩溃或中断后恢复运行。 |
| `spring-ai-agent-session` | `SessionFeature`，用于将对话保存在[会话](../memory/session/index.md)中。 |
| `spring-ai-agent-a2a-client` | `A2ARemoteAgent`，用于将远程 A2A 智能体作为 `Agent<I, O>` 调用。 |
| `spring-ai-agent-a2a-server` | `ConvertingAgent` 和 `AgentExecutorAdapter`，用于将 `Agent<I, O>` 公开为 A2A 智能体。 |

## 运行智能体 {#running-an-agent}

`result(..)` 会在调用方线程上运行智能体并返回其输出，同时包含该次运行的消息和 Token 用量。
`run(..)` 会在独立的线程（在 Java 21 及更高版本上为虚拟线程）上运行同一个智能体，并返回一个 `AgentRun`，可以通过循环读取其事件（例如模型流式传输的文本增量）：

::: code-group

```java [Java]
try (AgentRun<String> run = agent.run("Weather in Paris?")) {
    Source<AgentEvent> events = run.events();
    while (events.receiveNext()) {
        if (events.next() instanceof ModelFrameEvent event && event.frame() instanceof TextDelta delta) {
            System.out.print(delta.text());
        }
    }
}
```

```kotlin [Kotlin]
agent.run("Weather in Paris?").use { run ->
    val events = run.events()
    while (events.receiveNext()) {
        val frame = (events.next() as? ModelFrameEvent)?.frame()
        if (frame is TextDelta) {
            print(frame.text())
        }
    }
}
```

:::

`Source` 来自 [stream-source](https://github.com/spring-projects-experimental/stream-source) 库：读取它会阻塞消费方线程，因此建议优先使用虚拟线程；如果消费方停止读取，最终会暂停智能体。
增量（deltas）属于预览内容：它们在模型写入时即时发布，早于拦截器或后续节点对响应的处理。
经过安全护栏（guardrail）检查的内容是运行的最终输出，而非其实时增量。

`resumeResult(..)` 和 `resumeRun(..)` 用于恢复因等待人工操作而暂停的运行，参见[人在回路](#human-in-the-loop)。

## 特性 {#features}

`Feature` 可以在不改变图结构的前提下，为智能体的运行添加横切关注点，例如持久性、会话记忆、审计或安全护栏。
它通过智能体构建器上的 `enable(..)` 启用，并通过三种机制参与运行：

| 机制 | 目的 | 执行方式 |
| --- | --- | --- |
| Hook | 在运行或智能体的边界处参与：启动、完成、失败和中断。 | 同步，且可以修改运行的上下文。 |
| Interceptor | 包装模型调用、工具调用、节点和对话更新，以修改其实参或结果、重试或跳过它们。 | 同步。 |
| Listener | 观察运行的类型化事件，用于日志、跟踪、指标或用户界面。 | 异步，且不会干扰运行。 |

顶层智能体的特性也会应用到其[子智能体](./subagents.md)。
构建器的 `hook(..)`、`interceptor(..)` 和 `listener(..)` 方法可用于安装单个 hook、interceptor 或 listener：

::: code-group

```java [Java]
Agent<String, List<Option>> agent = GraphAgent.builder(graph)
    .enable(new SessionFeature(sessionService))
    .enable(new CheckpointFeature(checkpointStore))
    .interceptor(piiRedaction)
    .listener(auditTrail)
    .build();
```

```kotlin [Kotlin]
val agent = GraphAgent.builder(graph)
    .enable(SessionFeature(sessionService))
    .enable(CheckpointFeature(checkpointStore))
    .interceptor(piiRedaction)
    .listener(auditTrail)
    .build()
```

:::

### 内置特性 {#built-in-features}

提供了两个特性：

- `SessionFeature`（位于 `spring-ai-agent-session` 模块中）将对话保存在[会话](../memory/session/index.md)中，以该次运行的会话 ID 为键，并在配置后对其进行[压缩](../memory/session/compaction.md)。
- `CheckpointFeature`（位于 `spring-ai-agent-checkpoint` 模块中）在每个节点之后，以及在 `ChatClientAgent` 的每个工具轮次之后（无论层级深度），将检查点保存到 `InMemoryCheckpointStore` 或 `FileCheckpointStore` 中。
  崩溃后使用相同的 `RunIdentification` 再次运行智能体，将从其最后完成的步骤之后恢复运行，而无需再次调用已完成步骤的模型或工具。

### 人在回路 {#human-in-the-loop}

`AgentNodes.interrupt(..)` 会通过向人工提问来暂停运行，例如在操作执行前等待审批。
此时 `result(..)` 会抛出 `InteractionRequiredException`，其有效负载（payload）即为提问内容，而 `resumeResult(..)` 则通过传入回答来恢复运行。
在智能体等待期间不会运行任何代码；结合持久化存储（如 `FileCheckpointStore`），即使应用程序重启后也可以恢复运行：

::: code-group

```java [Java]
record Approval(boolean approved, String comment) {}

Node<String, AssistantMessage> draft = AgentNodes.callModel("draft");
Node<String, Approval> approve = AgentNodes.interrupt("approve", String.class, Approval.class,
        text -> "Publish '%s'?".formatted(text));

Graph<String, Approval> graph = Graph.sequence()
    .inputType(String.class)
    .transform(topic -> "Write a short poem about " + topic)
    .then(draft)
    .transform(AssistantMessage::getText)
    .then(approve)
    .build();

Agent<String, Approval> agent = ModelGraphAgent.builder(graph, chatModel)
    .enable(new CheckpointFeature(new FileCheckpointStore(checkpointDirectory)))
    .build();

try {
    agent.result("spring");
}
catch (InteractionRequiredException ex) {
    Object question = ex.getPayload();    // "Publish '...'?"
    Approval approval = agent.resumeResult(ex.getRunId(), new Approval(true, "Lovely")).output();
}
```

```kotlin [Kotlin]
data class Approval(val approved: Boolean, val comment: String)

val agent = modelGraphAgent<String, Approval>(chatModel) {
    enable(CheckpointFeature(FileCheckpointStore(checkpointDirectory)))
    val draft = callModel("draft")
    val approve = interrupt<String, Approval>("approve") { text -> "Publish '$text'?" }
    transformingEdge(start, draft) { topic -> "Write a short poem about $topic" }
    transformingEdge(draft, approve) { it.text.orEmpty() }
    approve then end
}

try {
    agent.result("spring")
}
catch (ex: InteractionRequiredException) {
    val question = ex.payload    // "Publish '...'?"
    val approval = agent.resumeResult(ex.runId, Approval(true, "Lovely")).output()
}
```

:::

运行会从其最新的检查点恢复，因此不会重新起草诗歌。
工具也可以通过抛出 `InteractionRequiredException` 来暂停运行。
配合 `ChatClient` 使用时，[工具调用确认](../tools/confirmation.md)会暂停循环，以便人工审批工具调用。