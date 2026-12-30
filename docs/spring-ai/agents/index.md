---
title: "Agent"
---

# Agent {#_title}

<style>@media (max-width: 640px) { .doc .imageblock.agent-loop { float: none; } }</style>

<a id="agentic-loop"></a>

![Agent 循环：大语言模型（LLM）进行推理与规划，工具作用于环境，记忆保留上下文，目标达成后循环结束](/spring-ai/agent-loop.svg)

Agent（智能体）是一种由模型决定下一步操作的应用程序：它调用工具、读取结果并继续执行，直至任务完成。
根据 [Simon Willison 的定义](https://simonwillison.net/2025/Sep/18/agents/)，LLM Agent 通过循环运行工具来实现目标。

该循环的每个步骤都会组装上下文、让模型选择操作、观察结果，并为下一步组装上下文。
在 Spring AI 中，大脑是[聊天模型](../models/chat.md)，身体是其[工具](../tools/index.md)与 [MCP 工具](../tools/mcp.md)，而[会话记忆](../memory/session/index.md)则跨请求保留上下文。

<div style="clear: both"></div>

Spring AI 提供了两种构建 Agent 的方式，它们共享相同的模型、工具、MCP 客户端与会话记忆，并且可以协同工作：

- [`ChatClient`](../chatclient/index.md)，Spring AI 的稳定 Fluent API：其工具调用循环与 Advisor 构成了 Agent，请参阅[基于 ChatClient 的 Agent](./chat-client.md)。
- `Agent<I, O>`，适用于各类 Agent 的类型安全抽象，目前处于孵化阶段并计划在 Spring AI 3.0 中推出：`ModelGraphAgent` 将 Agent 构建为图，而 `GraphAgent` 用于组合 Agent，请参阅 [`Agent<I, O>`](./foundations.md)。

## Agent Harness {#agent-harness}

模型本身只能预测文本。
真正将其转化为 Agent 的是围绕它的 *harness*（运行支架）：借用 LangChain [The Anatomy of an Agent Harness](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness) 的说法，它是除了模型本身之外的所有代码、配置以及执行逻辑。
简而言之，Agent = 模型 + Harness。
Harness 负责运行循环、为模型提供工具、管理其上下文与记忆、检查输入输出并记录发生的过程。

Spring AI 允许你使用 `ChatClient` 或 `ModelGraphAgent` 来构建 Agent 的 harness：

|  | `ChatClient` | `ModelGraphAgent` |
| --- | --- | --- |
| 状态 | 稳定。 | 孵化中，计划在 Spring AI 3.0 中推出。 |
| Harness | 客户端的 [Advisor 链](../advisors/index.md)，围绕由模型驱动的[工具调用循环](../tools/loop.md)。 | 一个图，其中每个模型调用与工具执行都是一个步骤，与确定性步骤以及等待人工处理的暂停并列。 |
| 输入与输出 | 提示词作为输入，文本或类型化的[结构化输出](../structured-output/index.md)作为输出。 | 类型化的输入与输出，如 Java record 或 Kotlin 数据类，同样适用于图的各个步骤之间。 |
| 扩展方式 | Advisor。 | 图的节点以及 [Feature](./foundations.md#features)。 |
| 持久性 | [会话记忆](../memory/session/index.md)保留对话内容，包括工具调用。借助社区 [Session Extensions](../integrations/community/index.md#session-extensions) 的 Turn Advisor，[工具调用确认](../tools/confirmation.md)的暂停会保存在会话中，并可在任意实例上恢复（即使在使用持久化会话仓库重启之后）。崩溃的调用不会恢复。 | 借助 [`CheckpointFeature`](./foundations.md#built-in-features)，等待人工处理而暂停或发生崩溃的运行，在以相同的 run id 再次运行时，会在最后完成的步骤后恢复（即使在使用持久化检查点存储重启之后）。 |
| 适用场景 | 循环由模型驱动的 Agent，从助手到编码 Agent，可通过诸如[护栏（Guardrails）](../resilience/guardrails.md)等 Advisor 以及[工具调用确认](../tools/confirmation.md)进行扩展。 | 由你控制步骤的 Agent：必需的第一步、对最终答案的检查、人工审批操作，或为每个阶段使用不同的提示词。 |
| 了解详情 | [基于 ChatClient 的 Agent](./chat-client.md) | [基于图的 Agent](./graph.md) |

`ChatClient` 并未被 `Agent<I, O>` 取代：它仍然是构建 Agent 的稳定方式，且 `ChatClientAgent` 将其公开为 `Agent<I, O>`，以便与其他 Agent 进行组合。
社区的 [Spring AI Agent Utils](./agent-utils.md) 库为 `ChatClient` 添加了开箱即用的工具（如文件、Shell 以及 Agent Skills 工具）和 Advisor。

## 组合 Agent {#composing-agents}

Agent 可以将其部分任务移交给子 Agent（subagent），子 Agent 使用自己的模型、工具和指令运行，并返回其输出：

- `GraphAgent` 将子 Agent 作为图的步骤运行，例如包装在 `ChatClientAgent` 中的 `ChatClient` 后接一个 `ModelGraphAgent`。
  当步骤预先可知时它非常适用，因为各步骤的顺序是确定性的且每一步都是强类型的，请参阅 [GraphAgent](./subagents.md#graph-agent)。
- 当模型自行决定何时进行委派时，任何 `Agent<I, O>` 也可以作为工具被 `ChatClient` 或 `ModelGraphAgent` 调用，请参阅[将 Agent 用作工具](./subagents.md#subagents-as-tools)。

Agent 还可以通过开放协议与使用其他框架或语言构建的 Agent 协同工作：MCP 用于其工具，A2A 用于其他 Agent，而 ACP 用于驱动它们的编辑器和命令行客户端，请参阅[协议](./protocols.md)。

## 工作流模式示例 {#workflow-pattern-examples}

Anthropic 的 [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) 描述了五种工作流模式：链式（chain）、路由（routing）、并行化（parallelization）、编排者-工作者（orchestrator-workers）以及评估者-优化者（evaluator-optimizer）。
[工作流模式示例](./patterns.md)展示了如何使用 `ChatClient` 应用其中的每一种模式。
这些示例是学习这些模式的起点，其代码位于 [spring-ai-examples](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) 仓库中，而不是直接添加到应用程序中的库。

## 本节内容 {#in-this-section}

- [基于 ChatClient 的 Agent](./chat-client.md)
- [Agent&lt;I, O&gt;（孵化中）](./foundations.md)
- [基于图的 Agent](./graph.md)
- [子 Agent](./subagents.md)
- [协议](./protocols.md)
- [Agent Utils（社区）](./agent-utils.md)
- [工作流模式示例](./patterns.md)

## 研讨会 {#_workshops}

AWS 维护了两个通过 Spring AI 逐步构建 Agent 的研讨会，其中一个结合了 Amazon Bedrock AgentCore。
它们与其他研讨会一起列在[示例与研讨会](../resources/samples.md#_workshops)中。