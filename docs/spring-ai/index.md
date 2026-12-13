---
title: "简介"
---

# 简介 {#_title}

![集成问题](/spring-ai/spring_ai_logo_with_text.svg)

`Spring AI` 项目旨在简化融入人工智能功能性的应用程序开发，避免不必要的复杂性。

该项目从 LangChain 和 LlamaIndex 等著名的 Python 项目中汲取了灵感，但 Spring AI 并非这些项目的直接移植版本。
该项目创立的初衷在于坚信：下一波生成式 AI 应用程序不仅属于 Python 开发者，还将在多种编程语言中无处不在。

::: info
Spring AI 解决了 AI 集成的根本挑战：`将您的企业数据和 API 与 AI 模型连接起来`。
:::

![交互式](/spring-ai/spring-ai-integration-diagram-3.svg)

Spring AI 提供了作为开发 AI 应用程序基础的抽象。
这些抽象具有多种实现，只需极少的代码更改即可轻松交换组件。

Spring AI 提供以下功能：

- 跨 AI 提供商为 Chat、文本到图像（text-to-image）以及 Embedding 模型提供可移植的 API 支持。同时支持同步和流式 API 选项。还可访问特定于模型的功能。
- 支持所有主流 [AI 模型提供商](./api/index.md)，如 Anthropic、OpenAI、Microsoft、Amazon、Google 和 Ollama。支持的模型类型包括：

  - [聊天补全 (Chat Completion)](./api/chatmodel.md)
  - [向量嵌入 (Embedding)](./api/embeddings.md)
  - [文本到图像 (Text to Image)](./api/imageclient.md)
  - [音频转写 (Audio Transcription)](./api/audio/transcriptions.md)
  - [文本转语音 (Text to Speech)](./api/audio/speech.md)
  - [内容审核 (Moderation)](./api/moderation.md)

- [结构化输出 (Structured Outputs)](./api/structured-output.md) - 将 AI 模型输出映射为 POJO。
- 支持所有主流[向量数据库提供商](./api/vectordbs.md)，如 Apache Cassandra、Azure Vector Search、Chroma、Elasticsearch、GemFire、MariaDB、Milvus、MongoDB Atlas、Neo4j、OpenSearch、Oracle、PostgreSQL/PGVector、Pinecone、Qdrant、Redis、Typesense 以及 Weaviate。
- 跨 Vector Store（向量存储）提供商的可移植 API，包括一套新颖的类似 SQL 的元数据筛选器 API。
- [工具/函数调用 (Tools/Function Calling)](./api/tools.md) - 允许模型请求执行客户端工具和函数，从而按需访问所需的实时信息并采取行动。
- [可观测性 (Observability)](./observability/index.md) - 提供对 AI 相关操作的洞察。
- 用于数据工程的文档摄取 [ETL 框架](./api/etl-pipeline.md)。
- [AI 模型评估 (AI Model Evaluation)](./api/testing.md) - 用于帮助评估生成内容并防范幻觉响应的实用工具。
- [MCP (Model Context Protocol)](./api/mcp/mcp-overview.md) - 无缝集成，用于构建使用 MCP 服务器或向 AI 生态系统公开基于 Spring 服务的 AI 应用程序。
- 适用于 AI 模型和向量存储的 Spring Boot 自动配置与 Starter。
- [ChatClient API](./api/chatclient.md) - 用于与 AI 聊天模型通信的 Fluent API，在风格上类似于 WebClient 和 RestClient API。
- [Advisors API](./api/advisors.md) - 封装常见的生成式 AI 模式，转换往返于大语言模型 (LLM) 的数据，并提供跨各种模型和用例的可移植性。
- 支持[聊天会话记忆 (Chat Conversation Memory)](./api/chatclient.md#_chat_memory)与[检索增强生成 (Retrieval Augmented Generation, RAG)](./api/chatclient.md#_retrieval_augmented_generation)。

这套功能集让您可以实现常见的用例，例如“基于文档的问答”或“与文档聊天”。

[概念章节](./concepts.md)提供了 AI 概念及其在 Spring AI 中表现形式的高级概述。

[快速入门](./getting-started.md)部分向您展示如何创建您的第一个 AI 应用程序。
后续章节将以代码为中心深入探讨各个组件和常见用例。