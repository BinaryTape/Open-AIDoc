# 基于 ChatClient 的 Agent

[`ChatClient`](../chatclient/index.md) 是 Spring AI 的稳定 Fluent API，且其本身就是一个 Agent：它的[工具调用循环](../tools/loop.md)让模型可以不断调用工具，直至任务完成，而它的 Advisor 则构成了 Agent 的 [Harness](./index.md#agent-harness)。

对于基于 `ChatClient` 构建的 Agent，Harness 的骨干是客户端的 [Advisor 链](../advisors/index.md)。
每次调用都会流经该链，并且只有链中的最后一个 Advisor 会调用模型：其他所有 Advisor 均是 Harness 的一部分。
该链还将 Harness 与其外部内容连接起来，例如工具、MCP 服务器、会话存储和向量存储。

![Agent = 模型 + Harness：ChatClient 的 Advisor 链及其调用的组件构成了 Harness，而聊天模型位于其外部](/spring-ai/spring-ai-agent-harness.svg)

因此，在 `ChatClient` 上构建 Agent 意味着为其选择合适的 Advisor 和工具。
下表将 Harness 的各项职责映射到 Spring AI 中：

| Harness 职责 | 在 Spring AI 中 |
| --- | --- |
| 循环机制 | 由 `ToolCallingAdvisor` 运行的[工具调用循环](../tools/loop.md)负责执行模型所请求的工具并返回结果，直到模型给出的回答不再需要调用工具为止。 |
| 工具 | 定义为 Java 方法的[工具](../tools/defining.md)，以及由 MCP 服务器提供的 [MCP 工具](../tools/mcp.md)。当 Agent 拥有众多工具时，[工具搜索](../tools/tool-search.md)可保持提示词精炼。 |
| 上下文与内存 | [会话内存](../memory/session/index.md)可跨请求保留包含工具调用在内的对话，在对话增长时进行[压缩](../memory/session/compaction.md)，并允许模型对其进行[搜索](../memory/session/recall.md)。 |
| 钩子 (Hooks) | [您自定义的 Advisor](../advisors/custom.md)，它们会根据定义的顺序，在每次调用前后或循环的每一轮前后运行。 |
| 权限 | [工具调用确认](../tools/confirmation.md)会暂停循环，以便人工审批工具调用。借助社区版 [Session Extensions](../integrations/community/index.md#session-extensions) 的轮次 Advisor，暂停状态会保存在会话中，并能在任意实例上恢复运行，即使在使用持久化会话仓库重启后亦可恢复。 |
| 护栏与验证 | [护栏](../resilience/guardrails.md)通过 `SafeGuardAdvisor` 检查输入，或通过决策/审核模型检查输入和回答。[架构验证](../structured-output/validation.md)会在回答不符合其架构时重新调用模型。作为架构验证底层机制的[递归 Advisor](../advisors/recursive.md)也可用于构建您自己的自纠错循环。 |
| 步骤间传递 | [结构化输出](../structured-output/index.md)允许一个步骤向下一个步骤传递类型化数据。 |
| 记录 | [可观测性](../observability/index.md)：每个 Advisor 和每次工具调用都是调用跟踪中的一个 Span。 |
| Agent 技能、文件系统、Shell、沙箱、向用户提问、长期记忆 | **社区：** [Spring AI Agent Utils](./agent-utils.md)。 |

`ChatClient` 还可以与其他 Agent 协同组合：

- 它可以将任意 `Agent<I, O>` 作为工具进行调用，请参阅[作为工具的 Agent](./subagents.md#subagents-as-tools)。
- `ChatClientAgent` 可将其公开为 `Agent<String, O>`，以便其作为图的一个步骤运行（请参阅 [GraphAgent](./subagents.md#graph-agent)），或作为 A2A Agent 运行（请参阅 [A2A](./protocols.md#a2a)）。