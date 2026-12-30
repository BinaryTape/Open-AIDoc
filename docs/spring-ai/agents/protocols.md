---
title: "协议"
---

# 协议 {#_title}

Agent 很少单独工作。
三种开放协议将其与系统的其余部分连接起来：连接到其工具、连接到其他 Agent，以及连接到人员工作所使用的编辑器或命令行。

![Agent 客户端通过 ACP 与多个 Agent 通信；各 Agent 之间通过 A2A 互相通信，并通过 MCP 与各自的 MCP 服务器通信](/spring-ai/spring-ai-agentic-protocols.svg)

| 协议 | 连接对象 | 在 Spring AI 中 |
| --- | --- | --- |
| [Model Context Protocol (MCP)](../mcp/index.md) | Agent 及其工具、资源和提示词。 | 作为 Spring AI 的一部分：提供两代协议的 MCP 客户端和服务器。 |
| [Agent2Agent (A2A)](https://a2a-protocol.org/) | Agent 与其他 Agent，无论它们使用何种框架或语言构建。 | 孵化中：[`Agent<I, O>`](./foundations.md) 可以像调用本地 Agent 一样调用远程 A2A Agent，且任何 Agent（包括 `ChatClient`）均可公开为 A2A Agent，参见 [A2A](#a2a)。 |
| [Agent Client Protocol (ACP)](https://agentclientprotocol.com) | 编辑器或命令行客户端与其驱动的 Agent。 | 社区项目：[ACP Spring Boot 自动配置](../integrations/community/index.md#acp) 可将 Spring AI Agent 转为 ACP 服务器，而 [Spring AI ACP Harness Client](../integrations/community/index.md#acp-harness-client) 则允许 Spring 应用程序驱动支持 ACP 的编码 Agent。 |

架构图中的 Agent 可以是 Spring AI 应用程序，也可以是使用其他技术栈构建的 Agent：正是这些协议让它们能够协同工作。

## A2A {#a2a}

::: warning 孵化中
`Agent<I, O>` 以及基于它构建的 Agent 目前在 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 仓库中进行孵化，并计划成为 Spring AI 3.0 的一部分。
在此之前，它们将按照自己的节奏发布，并使用 `org.springframework.experimental.ai` 这一 group id，参见[依赖项](./foundations.md#dependencies)。
它们的 API 仍可能会发生变化，欢迎通过 [问题 (issues)](https://github.com/spring-projects-experimental/spring-ai-agent/issues) 对其设计提出反馈。
:::

基于 A2A Java SDK，Spring AI 实现了 [`Agent<I, O>`](./foundations.md) 与 A2A Agent 之间的双向映射。

### 调用远程 Agent {#a2a-client}

`spring-ai-agent-a2a-client` 模块中的 `A2ARemoteAgent` 会将 `AgentCard` 所对应的远程 Agent 公开为一个 `Agent<I, O>`，其名称和描述均由该卡片提供。
它可以作为[子 Agent](./subagents.md)、图节点（graph node）或工具与本地 Agent 一起运行：

```java
Agent<Trip, String> planner = A2ARemoteAgent.builder(agentCard)
    .inputType(Trip.class)       // 作为数据部分（data part）发送
    .outputType(String.class)    // 任务产物（artifact）的文本
    .build();

Graph<Trip, String> graph = Graph.sequence(AgentNodes.subAgent("plan", planner))
    .then(AgentNodes.subAgent("review", reviewer))
    .build();
```

一个 A2A 任务即为一次运行：请求输入的任务会中断本次运行，而恢复运行则会将答案发送给同一个任务，这需要在顶层 Agent 上启用 `CheckpointFeature`，参见[人机回环 (Human in the Loop)](./foundations.md#human-in-the-loop)。

### 公开 Agent {#a2a-server}

`spring-ai-agent-a2a-server` 模块中的 `ConvertingAgent` 和 `AgentExecutorAdapter` 可以将任何 Agent（包括包装在 `ChatClientAgent` 中的 [`ChatClient`](./chat-client.md)）公开为 A2A Agent：

```java
Agent<List<Part<?>>, List<Artifact>> a2aTripPlanner = ConvertingAgent.builder(tripPlanner)  // 任意 Agent<I, O>
    .enable(new CheckpointFeature())                 // 请求输入的任务会被恢复
    .enable(new SessionFeature(sessionService))      // 对话按 A2A context id 进行保留
    .build();

AgentExecutor executor = new AgentExecutorAdapter(a2aTripPlanner);  // 传递给 A2A SDK 请求处理程序
```