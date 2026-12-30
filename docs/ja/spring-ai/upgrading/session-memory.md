# Session Memory への移行

[セッションメモリ（Session memory）](../memory/session/index.md) は `ChatMemory` API を置き換えるものです。
セッションは会話を一連のイベントの追記専用ログ（append-only log）として保持し、プロンプトはそのビューから構築されるため、ウィンドウやコンパクション（compaction）によって発話内容が失われたり、ターンが分割されたりすることはありません。

| Chat memory | Session memory |
| --- | --- |
| `MessageChatMemoryAdvisor.builder(chatMemory)` | `spring-ai-session-advisor` の `SessionAdvisors.builder(sessionService)` |
| `ChatMemory.CONVERSATION_ID` | 同じキーである `MemoryAdvisor.CONVERSATION_ID`、または `SessionAdvisors.session(conversationId)` |
| `MessageWindowChatMemory`、`maxMessages` | メモリアドバイザー上のウィンドウ、`EventFilter.lastN`、または [コンパクション](../memory/session/compaction.md) |
| `chatMemory.get(id)`、`add(id, messages)`、`clear(id)` | `sessionService.getActiveMessages(id)`、`appendMessage(id, message)`、`delete(id)`（セッションを事前に作成する場合は `findOrCreate`） |
| `ChatMemoryRepository`、`InMemoryChatMemoryRepository` | `SessionRepository`、`InMemorySessionRepository` |
| `JdbcChatMemoryRepository`、`spring-ai-starter-model-chat-memory-repository-jdbc` | `JdbcSessionRepository`、`spring-ai-starter-model-session-jdbc`: PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、H2、HSQLDB |
| Cassandra、Neo4j、MongoDB、Redis のリポジトリ、および Oracle、SQLite のダイアレクト | まだ対応するセッションの実装はありません。これらのモジュールが削除される 3.0.0 より前に計画されています。それまでは、ストア側で `SessionRepository` を実装して `spring-ai-test` の `AbstractSessionRepositoryContractTests` で検証するか、ダイアレクト側で `JdbcSessionRepositoryDialect` を実装します。 |

コンテキストキーは同じままであるため、`ChatMemory.CONVERSATION_ID` を設定したリクエストは変更されることなくそのままセッションアドバイザーに届きます。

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

クラスパスに `spring-ai-starter-model-session-jdbc` が存在する場合、`SessionService` はアプリケーションの `DataSource` を使用して自動設定（auto-configure）されます。

これら 2 つのストアはテーブルを共有しません。`SPRING_AI_CHAT_MEMORY` に保持されている会話がセッションメモリによって読み取られることはありません。