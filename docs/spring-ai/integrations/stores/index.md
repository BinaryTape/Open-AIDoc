# 会话与记忆存储

这些集成用于持久化对话。

| 存储 | 使用方 |
| --- | --- |
| [JDBC 会话仓库](./session-jdbc.md) | [Session API](../../memory/session/index.md) |
| [Chat Memory 仓库](./chat-memory-repositories.md) | 已弃用的 [Chat Memory](../../memory/chat-memory.md) API，提供适用于 JDBC、Cassandra、Neo4j、MongoDB 和 Redis 的仓库。 |

如需实现自己的会话存储，请参阅[扩展点](../../memory/session/extending.md)。