---
title: "内置 Advisor"
---

# 内置 Advisor {#_title}

Spring AI 提供了以下 Advisor。
每个 Advisor 在其所实现功能对应的页面中均有详细介绍。

| Advisor | 模块 | 默认顺序 | 功能说明 |
| --- | --- | --- | --- |
| `SimpleLoggerAdvisor` | `spring-ai-client-chat` | `0` | 记录 `ChatClient` 调用的请求和响应。请参阅 [ChatClient 中的 Advisor 与记忆](../chatclient/advisors.md)。 |
| `SafeGuardAdvisor` | `spring-ai-client-chat` | `0` | 当用户输入包含敏感词列表中的词汇时，阻止对模型的调用。请参阅[护栏 (Guardrails)](../resilience/guardrails.md)。 |
| `StructuredOutputValidationAdvisor` | `spring-ai-client-chat` | `LOWEST_PRECEDENCE - 2000` | 根据预期的架构验证模型输出，并在不匹配时进行重试。请参阅[架构验证与自我纠错](../structured-output/validation.md)。 |
| `ToolCallingAdvisor` | `spring-ai-client-chat` | `HIGHEST_PRECEDENCE + 300` | 运行工具调用循环。请参阅 [ToolCallingAdvisor](../tools/tool-calling-advisor.md)。 |
| `ToolSearchToolCallingAdvisor` | `spring-ai-tool-search-advisor` | `HIGHEST_PRECEDENCE + 300` | 一种工具调用 Advisor，它允许模型按需发现工具，而不是在每个请求中都接收所有工具。请参阅[工具搜索](../tools/tool-search.md)。 |
| `SessionMemoryAdvisor`, `SessionTurnAdvisor` | `spring-ai-session-advisor` | `HIGHEST_PRECEDENCE + 1000` 和 `+ 200` | 将 `ChatClient` 调用连接到[会话记忆](../memory/session/index.md)。请参阅 [ChatClient 集成](../memory/session/chat-client.md)。 |
| `MessageChatMemoryAdvisor` | `spring-ai-client-chat` | `HIGHEST_PRECEDENCE + 200` | 将来自 `ChatMemory` 的对话历史记录添加到提示词中。属于已弃用的 [Chat Memory](../memory/chat-memory.md) API 的一部分。 |
| `VectorStoreChatMemoryAdvisor` | `spring-ai-vector-store-advisor` | `HIGHEST_PRECEDENCE + 200` | 在向量存储中存储和检索对话记忆。请参阅 [Chat Memory](../memory/chat-memory.md)。 |
| `QuestionAnswerAdvisor` | `spring-ai-vector-store-advisor` | `0` | 从向量存储中检索文档并将其添加到提示词中。请参阅[检索增强生成 (RAG)](../rag/index.md)。 |
| `RetrievalAugmentationAdvisor` | `spring-ai-rag` | `0` | 通过可组合模块实现检索增强生成。请参阅[模块化 RAG](../rag/modules.md)。 |
| `SemanticCacheAdvisor` | `spring-ai-redis-semantic-cache` | `HIGHEST_PRECEDENCE + 200` | 当之前已回答过语义相似的问题时返回缓存的响应。请参阅[语义缓存](../rag/semantic-cache.md)。 |

该链总是以位于 `LOWEST_PRECEDENCE` 优先级的 `ChatModelCallAdvisor` 或 `ChatModelStreamAdvisor` 结尾，它们负责将请求发送给聊天模型。
`ChatClient` 会为你自动添加它们，以及 `ToolCallingAdvisor`，请参阅 [Advisor 链](./index.md#_the_advisor_chain)。
每个内置 Advisor 都允许你通过其构建器 (builder) 或构造函数来修改其执行顺序。

要编写自己的 Advisor，请参阅[编写 Advisor](./custom.md)。