# 什么是 Spring AI

Spring AI 是一个用于使用 Spring 构建 AI 驱动型应用程序的应用框架。
它为 AI 模型、向量存储和工具提供了可移植的抽象，因此你编写的代码不会受制于单一提供商。

::: info
Spring AI 解决了 AI 集成的根本挑战：将你的企业数据与 API 连接到 AI 模型。
:::

![Spring AI 将你的应用程序连接到 AI 模型](/spring-ai/spring-ai-overview.svg)

Spring AI 位于你的应用程序与模型之间。
在一个方向上，它为模型提供所需的上下文：你的提示词、你的文档以及对话记忆。
在另一个方向上，它将模型的输出成果带入你的应用程序中：以 Java 类型的形式呈现答案，并调用你自己的方法和服务。

## 你可以构建的内容 {#_what_you_can_build}

- **助手与聊天应用程序**：使用 [ChatClient](./chatclient/index.md) 和[会话记忆](./memory/session/index.md)进行持续对话。
- **基于自有文档的问答**：使用[检索增强生成](./rag/index.md)和[向量存储](./integrations/vector-stores/index.md)。
- **执行操作的 [Agent](./agents/index.md)**：允许模型将你的 Java 方法作为[工具](./tools/index.md)调用，或通过 [Model Context Protocol](./mcp/index.md) 访问外部系统，并在关键节点由[人工审批](./tools/confirmation.md)。
- **返回数据而非纯文本的应用程序**：通过[结构化输出](./structured-output/index.md)将模型输出映射到 Java 类型。
- **具备看、听、说能力的应用程序**：使用[多模态输入](./multimodality.md)以及[图像和音频模型 API](./models/index.md)。

## 构建块 {#_building_blocks}

以下全景图展示了 Spring AI 的组成部分。
绿色部分属于 Spring AI，紫色部分在成为 Spring AI 的一部分之前先在 [spring-projects-experimental](https://github.com/spring-projects-experimental) 中孵化，蓝色部分则是 [Spring AI 社区](https://github.com/spring-ai-community)的项目。
浅蓝色的模型提供商是由提供商在自建仓库中维护的[社区维护集成](./integrations/community/index.md)。
选择某个部分即可转到其对应文档。

![Spring AI 的构建块](/spring-ai/spring-ai-project-map.svg)

下表介绍了主要的构建块：

| 构建块 | 功能说明 |
| --- | --- |
| [ChatClient](./chatclient/index.md) | 用于与聊天模型通信的 fluent API，其风格与 `WebClient` 和 `RestClient` 相似。 |
| [Model APIs](./models/index.md) | 针对聊天、嵌入、图像、音频、审查和决策模型的可移植接口。聊天、文本转语音及转录模型还支持流式输出。 |
| [Prompts](./prompts/index.md) | 发送给模型的文本消息和模板。 |
| [Advisors](./advisors/index.md) | 围绕模型调用的拦截器，添加记忆、检索、工具调用、日志记录及其他常见模式。 |
| [Tool calling](./tools/index.md) | 允许模型请求执行你的 `@Tool` 方法以获取信息或采取操作。人工可以在工具调用运行前对其进行[审批](./tools/confirmation.md)，而[工具搜索](./tools/tool-search.md)可在工具较多时保持提示词精简。 |
| [Model Context Protocol](./mcp/index.md) | 用于调用 MCP 服务器以及将 Spring 服务公开给 AI 生态系统的客户端和服务端支持，兼容协议的两个版本，包括 2026-07-28 修订版。 |
| [Memory](./memory/index.md) | 跨请求保留对话。[会话记忆](./memory/session/index.md)将其存储为事件日志，在日志增长时进行压缩，并允许模型对其进行搜索。 |
| [Retrieval augmented generation](./rag/index.md) | 将你的数据引入模型，提供用于数据摄取的 [ETL 流水线](./rag/etl/index.md)以及带有元数据过滤器的可移植[向量存储 API](./rag/vector-store/index.md)。 |
| [Structured output](./structured-output/index.md) | 将模型输出映射为 Java 类型。 |
| [Agents](./agents/index.md) | 将这些构建块组合为由模型决定下一步操作的应用程序（通过 [`ChatClient`](./agents/chat-client.md) 或孵化中的 [`Agent<I, O>`](./agents/foundations.md) API），并构建包含多次模型调用的[工作流](./agents/patterns.md)。 |
| [Evaluation and testing](./evaluation/index.md) | 用于评估生成内容以及在测试中本地运行模型和存储的实用工具。 |
| [Observability](./observability/index.md) | AI 操作的指标与跟踪。 |
| [Resilience and safety](./resilience/index.md) | 重试失败的模型调用，并通过护栏与审查模型拦截不合规的输入。 |

Spring Boot 自动配置和 Starter 适用于各模型提供商、向量存储、MCP 客户端与服务端以及会话存储。
请参阅[模块与 Starter](./reference/modules.md)。

## 要求 {#_requirements}

Spring AI 需要 Java 17 或更高版本以及 Spring Boot 4。
[项目设置](./get-started/project-setup.md)列出了支持的 Spring Boot 版本和依赖项管理。

## 支持的提供商 {#_supported_providers}

Spring AI 与各大主流[模型提供商](./integrations/models/index.md)（包括 Anthropic、OpenAI、Google、Amazon Bedrock、Mistral AI 和 Ollama）以及众多[向量存储](./integrations/vector-stores/index.md)进行了集成。
每个集成都遵循相同的可移植 API，同时在需要时也会暴露特定于提供商的选项。

社区维护的项目对 Spring AI 进行了扩展，例如提供现成的 Agent 工具以及 MCP 的安全功能。
它们在本文档中标记为“(Community)”，并在[社区维护的集成](./integrations/community/index.md)下列出。

## 下一步 {#_where_to_go_next}

- [快速入门](./get-started/quickstart.md)：在几分钟内构建你的第一个应用程序。
- 进阶教程：[与文档对话](./tutorials/rag.md)、[为模型提供工具](./tutorials/tools.md)、[带会话的对话应用](./tutorials/sessions.md)以及[构建与使用 MCP 服务器](./tutorials/mcp.md)。
- [AI 概念](./concepts.md)：解释 API 背后的核心理念。
- [选择模型提供商](./get-started/choose-provider.md)：帮助你选择一个起步模型。
- [升级到 2.1](./upgrading/spring-ai-2-1.md)：介绍自 2.0 以来的变化，[升级说明](./upgrading/index.md)涵盖更早的版本。