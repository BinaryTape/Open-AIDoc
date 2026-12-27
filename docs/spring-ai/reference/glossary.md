---
title: "术语表"
---

# 术语表 {#_title}

- **Advisor**

  围绕模型调用构建的拦截器，能够修改请求和响应。
  Advisor 实现了诸如内存、检索和工具调用等常见模式。
  参见 [Advisor](../advisors/index.md)。

- **Agent**

  一种由模型决定下一步操作的应用程序，通常通过循环调用工具直到任务完成。
  参见 [Agent](../agents/index.md)。

- **Agent harness**

  Agent 中除模型以外的所有内容：循环、工具、上下文与内存管理，以及围绕每次调用进行的检查，即 Agent = Model + Harness。
  对于基于 `ChatClient` 构建的 Agent，其骨架是客户端的 advisor 链；对于 [`ModelGraphAgent`](../agents/graph.md#model-graph-agent)，其骨架是一个图（graph）。
  参见 [Agent Harness](../agents/index.md#agent-harness)。

- **ChatClient**

  用于向聊天模型发送提示词并读取响应的 Fluent API。
  参见 [ChatClient](../chatclient/index.md)。

- **Chat model**

  接收消息列表并生成响应的模型。
  参见 [聊天模型](../models/chat.md)。

- **Compaction**

  压缩较长的对话以使其适应上下文窗口，例如通过总结较早的消息。
  参见 [压缩](../memory/session/compaction.md)。

- **Context window**

  模型在单次请求中可处理的最大 Token 数量，包括输入和生成的输出。

- **Document**

  包含元数据的内容片段，是在向量存储中存储和检索的基本单元。
  参见 [ETL 流水线](../rag/etl/index.md)。

- **Embedding**

  表示内容语义的数值向量，相似的内容具有相似的向量。
  参见 [Embedding 模型](../models/embeddings.md)。

- **ETL pipeline**

  读取文档、对其进行转换并写入向量存储的过程。
  参见 [ETL 流水线](../rag/etl/index.md)。

- **Evaluator**

  对模型响应进行评分的组件，例如评估其相关性或事实准确性。
  参见 [评估器](../evaluation/evaluators.md)。

- **Guardrail**

  在内容传递给模型或用户之前对其进行的检查。
  参见 [护栏](../resilience/guardrails.md)。

- **Metadata filter**

  一种可移植的表达式，用于将相似度搜索限制在元数据匹配的文档范围内。
  参见 [元数据筛选器](../rag/vector-store/filters.md)。

- **Model Context Protocol (MCP)**

  一种开放协议，允许 AI 应用程序以标准化方式连接到外部工具、资源和提示词。
  参见 [Model Context Protocol](../mcp/index.md)。

- **Multimodality**

  模型处理多种输入形式的能力，例如文本、图像、音频和视频。
  参见 [多模态](../multimodality.md)。

- **Prompt**

  发送给模型的输入，由一条或多条具有系统（system）、用户（user）和助手（assistant）等角色的消息组成。
  参见 [提示词与模板](../prompts/index.md)。

- **Prompt template**

  带有占位符的提示词，占位符会在运行时被填充。
  参见 [提示词与模板](../prompts/index.md)。

- **Retrieval augmented generation (RAG)**

  一种从自有数据中检索相关内容并添加到提示词中的技术，以便模型可以据此进行回答。
  参见 [检索增强生成](../rag/index.md)。

- **Session**

  单次对话的持久化记录，以仅追加（append-only）的事件日志形式保存。
  参见 [Session API](../memory/session/index.md)。

- **Structured output**

  映射到 Java 类型而非作为自由文本返回的模型输出。
  参见 [结构化输出](../structured-output/index.md)。

- **Token**

  模型读取和写入文本的基本单位。
  服务商以 Token 为单位衡量使用限制和费用。
  参见 [AI 概念](../concepts.md)。

- **Tool calling**

  模型请求应用程序运行函数并返回结果的机制。
  参见 [工具调用](../tools/index.md)。

- **Vector store**

  用于存储 Embedding 并检索与查询最相似条目的数据库。
  参见 [Vector Store API](../rag/vector-store/index.md)。