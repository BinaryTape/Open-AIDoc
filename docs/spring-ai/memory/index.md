---
title: "记忆"
---

# 记忆 {#_title}

大型语言模型是无状态的：它们不会记住先前的请求。
为了进行连续对话，应用程序必须存储之前交谈的内容，并在发送每个新请求时附带相关的部分。

Spring AI 为此提供了两个 API。

| API | 状态 |
| --- | --- |
| [Session API](./session/index.md) | 推荐的 API。Session 将对话保留为仅追加的事件日志，Session Memory 则根据该日志的视图构建提示词（prompt）。 |
| [Chat Memory](./chat-memory.md) | 自 2.1.0 起已弃用，并计划在 3.0.0 中移除。[`VectorStoreChatMemoryAdvisor`](./chat-memory.md#_vectorstorechatmemoryadvisor) 未被弃用。 |

对于新应用程序，请使用 Session Memory。
如果您已经在使用 `ChatMemory` API，[迁移到 Session Memory](../upgrading/session-memory.md) 介绍了从一个 API 映射到另一个 API 的方法。

有关对话在何处持久化的内容，请参阅 [Session 与 Memory 存储](../integrations/stores/index.md)。

## 长期记忆 {#_long_term_memory}

这两个 API 都会保留对话。
若要在跨对话中记住事实（例如用户的偏好），应用程序需要自行进行存储，例如保存在数据库、向量存储或文件中。

::: tip 社区：Spring AI Agent Utils
由社区维护的 [Spring AI Agent Utils](../agents/agent-utils.md#_long_term_memory) 库以工具形式提供长期记忆：由模型决定要记住的内容并将其保存在文件中，这些文件会在后台进行整合。
:::