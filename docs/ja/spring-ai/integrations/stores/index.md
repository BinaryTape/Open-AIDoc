# セッションおよびメモリストア

これらのインテグレーションは会話を永続化します。

| ストア | 利用元 |
| --- | --- |
| [JDBC Session Repository](./session-jdbc.md) | [Session API](../../memory/session/index.md) |
| [Chat Memory Repositories](./chat-memory-repositories.md) | 非推奨の [Chat Memory](../../memory/chat-memory.md) API。JDBC、Cassandra、Neo4j、MongoDB、Redis 用のリポジトリがあります。 |

独自のセッションストアを実装するには、[Extension Points](../../memory/session/extending.md) を参照してください。