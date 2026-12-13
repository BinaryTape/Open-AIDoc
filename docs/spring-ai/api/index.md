# Spring AI API

## 简介 {#_introduction}

Spring AI API 涵盖了广泛的功能性。
每个主要特性均在其专属章节中进行了详细介绍。
作为总览，以下核心功能性可供使用：

### AI 模型 API {#_ai_model_api}

跨 AI 提供商的可移植 `Model API`，支持 `Chat`、`Text to Image`、`Audio Transcription`、`Text to Speech` 以及 `Embedding` 模型。
同时支持 `synchronous` 和 `stream` API 选项。
还支持向下访问特定模型专属的功能。

![Model hierarchy](/spring-ai/model-hierarchy.jpg)

支持来自 OpenAI、Microsoft、Amazon、Google、Amazon Bedrock 等厂商的 AI 模型。

![spring ai chat completions clients](/spring-ai/spring-ai-chat-completions-clients.jpg)

### Vector Store API {#_vector_store_api}

跨多个提供商的可移植 `Vector Store API`，包含同样具备可移植性且新颖的 `SQL-like metadata filter API`。支持多种向量数据库。

### Tool Calling API {#_tool_calling_api}

Spring AI 让 AI 模型能够轻松地将您的服务作为带有 `@Tool` 注解的方法或 POJO `java.util.Function` 对象进行调用。

![The main sequence of actions for tool calling](/spring-ai/tools/tool-calling-01.jpg)

请查阅 Spring AI [Tool Calling](./tools.md) 文档。

### ChatClient API {#_chatclient_api}

[ChatClient API](./chatclient.md) 提供了一个用于与 AI 模型通信的 Fluent API，符合 Spring 开发者的习惯，类似于 `WebClient` 或 `RestClient`。

### Advisors API {#_advisors_api}

[Advisors API](./advisors.md) 封装了常见的生成式 AI 模式，转换发送给大型语言模型（LLM）以及从其接收的数据，并在各种模型和用例（例如记忆、工具调用、RAG）之间提供可移植性。

### MCP (Model Context Protocol) {#_mcp_model_context_protocol}

[MCP (Model Context Protocol)](./mcp/mcp-overview.md) - 无缝集成，用于构建使用 MCP 服务器或向 AI 生态系统公开基于 Spring 的服务的 AI 应用程序。

### 自动配置 {#_auto_configuration}

适用于 AI 模型和向量存储的 Spring Boot 自动配置与 Starters。

### ETL 数据工程 {#_etl_data_engineering}

用于数据工程的 ETL 框架。这为将数据加载到向量数据库中提供了基础，有助于实现检索增强生成（Retrieval Augmented Generation）模式，使您能够将自己的数据引入 AI 模型并融入其响应中。

![etl pipeline](/spring-ai/etl-pipeline.jpg)

## 反馈与贡献 {#_feedback_and_contributions}

项目的 [GitHub discussions](https://github.com/spring-projects/spring-ai/discussions) 是提交反馈的绝佳场所。