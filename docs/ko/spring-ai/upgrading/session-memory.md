# 세션 메모리로 마이그레이션

[세션 메모리](../memory/session/index.md)가 `ChatMemory` API를 대체합니다.
세션은 대화를 이벤트의 추가 전용(append-only) 로그로 보관하며, 프롬프트는 이 로그의 뷰(view)로부터 빌드되므로 윈도우나 압축(compaction) 시에도 대화 내용이 유실되지 않고 턴(turn)이 나뉘지 않습니다.

| Chat memory | Session memory |
| --- | --- |
| `MessageChatMemoryAdvisor.builder(chatMemory)` | `SessionAdvisors.builder(sessionService)` (`spring-ai-session-advisor` 제공) |
| `ChatMemory.CONVERSATION_ID` | `MemoryAdvisor.CONVERSATION_ID` (동일한 키) 또는 `SessionAdvisors.session(conversationId)` |
| `MessageWindowChatMemory`, `maxMessages` | 메모리 어드바이저의 윈도우, `EventFilter.lastN` 또는 [압축(compaction)](../memory/session/compaction.md) |
| `chatMemory.get(id)`, `add(id, messages)`, `clear(id)` | `sessionService.getActiveMessages(id)`, `appendMessage(id, message)`, `delete(id)`. 단, 먼저 세션을 생성해야 함 (`findOrCreate`) |
| `ChatMemoryRepository`, `InMemoryChatMemoryRepository` | `SessionRepository`, `InMemorySessionRepository` |
| `JdbcChatMemoryRepository`, `spring-ai-starter-model-chat-memory-repository-jdbc` | `JdbcSessionRepository`, `spring-ai-starter-model-session-jdbc`: PostgreSQL, MySQL, MariaDB, Microsoft SQL Server, H2, HSQLDB |
| Cassandra, Neo4j, MongoDB, Redis 리포지토리; Oracle 및 SQLite 방언(dialect) | 아직 세션에 대응하는 구현체가 없습니다. 해당 모듈들이 제거되는 3.0.0 이전에 추가될 예정입니다. 그전까지는 저장소(store)에서 `SessionRepository`를 구현하고 `spring-ai-test`의 `AbstractSessionRepositoryContractTests`로 직접 검증할 수 있으며, 방언의 경우 `JdbcSessionRepositoryDialect`를 구현합니다. |

컨텍스트 키는 동일하게 유지되므로, `ChatMemory.CONVERSATION_ID`를 설정한 요청은 변경 없이 그대로 세션 어드바이저에 전달됩니다.

```java
// 변경 전
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 변경 후
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(conversationId))
    .call()
    .content();
```

클래스패스에 `spring-ai-starter-model-session-jdbc`가 포함되어 있으면, 애플리케이션의 `DataSource`를 기반으로 `SessionService`가 자동 구성(auto-configured)됩니다.

두 저장소는 테이블을 공유하지 않습니다. 즉, `SPRING_AI_CHAT_MEMORY`에 보관된 대화는 세션 메모리에서 읽어오지 않습니다.