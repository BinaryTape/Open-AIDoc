# 遷移至工作階段記憶體

[工作階段記憶體 (Session memory)](../memory/session/index.md) 取代了 `ChatMemory` API。
工作階段會將對話保留為僅附加 (append-only) 的事件記錄，且提示詞 (prompt) 是從其檢視建構而成，因此視窗或壓縮 (compaction) 永遠不會遺失說過的內容，也絕不會切分對話輪次。

| Chat memory | Session memory |
| --- | --- |
| `MessageChatMemoryAdvisor.builder(chatMemory)` | 來自 `spring-ai-session-advisor` 的 `SessionAdvisors.builder(sessionService)` |
| `ChatMemory.CONVERSATION_ID` | `MemoryAdvisor.CONVERSATION_ID`（相同的鍵值），或 `SessionAdvisors.session(conversationId)` |
| `MessageWindowChatMemory`, `maxMessages` | 記憶體 Advisor 上的視窗、`EventFilter.lastN`，或[壓縮](../memory/session/compaction.md) |
| `chatMemory.get(id)`, `add(id, messages)`, `clear(id)` | `sessionService.getActiveMessages(id)`, `appendMessage(id, message)`, `delete(id)`；需先建立工作階段，`findOrCreate` |
| `ChatMemoryRepository`, `InMemoryChatMemoryRepository` | `SessionRepository`, `InMemorySessionRepository` |
| `JdbcChatMemoryRepository`, `spring-ai-starter-model-chat-memory-repository-jdbc` | `JdbcSessionRepository`, `spring-ai-starter-model-session-jdbc`：PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、H2 與 HSQLDB |
| Cassandra、Neo4j、MongoDB 和 Redis 儲存庫；Oracle 和 SQLite 方言 | 尚無工作階段對應實作；預計在 3.0.0 移除這些模組之前加入。在此之前，儲存庫需實作 `SessionRepository` 並透過 `spring-ai-test` 中的 `AbstractSessionRepositoryContractTests` 自行驗證，方言則需實作 `JdbcSessionRepositoryDialect`。 |

上下文鍵值保持不變，因此設定 `ChatMemory.CONVERSATION_ID` 的請求會原封不動地傳遞給工作階段 Advisor：

```java
// Before
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// After
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(conversationId))
    .call()
    .content();
```

當類別路徑 (classpath) 包含 `spring-ai-starter-model-session-jdbc` 時，`SessionService` 會在應用程式的 `DataSource` 上自動配置。

這兩個儲存機制不會共用資料表：保留在 `SPRING_AI_CHAT_MEMORY` 中的對話不會被工作階段記憶體讀取。