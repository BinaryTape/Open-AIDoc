# 迁移到 Session Memory

[Session memory](../memory/session/index.md) 取代了 `ChatMemory` API。
会话以仅追加的事件日志形式保留对话，而 prompt 则基于该日志的视图构建，因此窗口或压缩操作绝不会遗失对话内容，也不会拆分单轮对话。

| Chat memory | Session memory |
| --- | --- |
| `MessageChatMemoryAdvisor.builder(chatMemory)` | `SessionAdvisors.builder(sessionService)`，来自 `spring-ai-session-advisor` |
| `ChatMemory.CONVERSATION_ID` | `MemoryAdvisor.CONVERSATION_ID`，相同的键，或 `SessionAdvisors.session(conversationId)` |
| `MessageWindowChatMemory`、`maxMessages` | Memory advisor 上的窗口、`EventFilter.lastN` 或[压缩](../memory/session/compaction.md) |
| `chatMemory.get(id)`、`add(id, messages)`、`clear(id)` | `sessionService.getActiveMessages(id)`、`appendMessage(id, message)`、`delete(id)`；需先通过 `findOrCreate` 创建会话 |
| `ChatMemoryRepository`、`InMemoryChatMemoryRepository` | `SessionRepository`、`InMemorySessionRepository` |
| `JdbcChatMemoryRepository`、`spring-ai-starter-model-chat-memory-repository-jdbc` | `JdbcSessionRepository`、`spring-ai-starter-model-session-jdbc`：PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、H2 和 HSQLDB |
| Cassandra、Neo4j、MongoDB 和 Redis 仓库；Oracle 和 SQLite 方言 | 目前尚无对应的 session 实现；计划在 3.0.0 移除这些模块之前完成。在此之前，存储需实现 `SessionRepository` 并使用 `spring-ai-test` 中的 `AbstractSessionRepositoryContractTests` 进行自测，方言则需实现 `JdbcSessionRepositoryDialect`。 |

上下文键保持不变，因此设置了 `ChatMemory.CONVERSATION_ID` 的请求可以原样传递至 session advisor：

```java
// 迁移前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 迁移后
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(conversationId))
    .call()
    .content();
```

当类路径中包含 `spring-ai-starter-model-session-jdbc` 时，`SessionService` 会在应用程序的 `DataSource` 上自动配置。

这两个存储不共享数据表：保留在 `SPRING_AI_CHAT_MEMORY` 中的对话不会被 session memory 读取。