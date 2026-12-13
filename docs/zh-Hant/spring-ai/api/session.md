# 工作階段記憶 (Session Memory)

工作階段記憶將對話保存為僅支援附加 (append-only) 的事件記錄，並從該記錄的檢視中建構模型所看到的提示詞 (prompt)。
相較於 [Chat Memory](./chat-memory.md) 針對每個對話 ID 儲存扁平的訊息清單，工作階段則為 Agent 在長時間對話中補充所需的功能：

- **結構化事件。**
  每條訊息都是一個包含 ID、時間戳記、所屬工作階段與元資料的 `SessionEvent`；其他事件類型也會記錄在相同的記錄中。
- **感知輪次的壓縮。**
  觸發器會決定歷史記錄何時變得過大，而策略會決定哪些內容離開檢視，且始終以輪次邊界為準，因此模型永遠不會看到沒有結果的工具呼叫，或沒有問題的回答。
  壓縮絕不會修改記錄：它會附加一個邊界，用以定義從那時起的檢視。
- **存儲庫 SPI。**
  `SessionRepository` 提供用於測試的記憶體內實作，以及用於生產環境的 JDBC 實作；您自訂的儲存存放區也能通過相同的合約測試。

工作階段是狀態本身；在其之上執行的東西則不是。
帶有工作階段 advisor 的 `ChatClient` 就是這樣的一種執行階段載具 (harness)：它讀取檢視、呼叫模型、附加發生的事件，且不保留任何自身狀態，因此一個輪次可以由任何執行個體執行，而下一個輪次則由另一個執行個體執行。
另一種載具（例如您自己的迴圈）則透過相同的 `SessionService` 在同一個工作階段上執行。
後續功能皆奠基於此分離機制：工作階段將攜帶其狀態、正在執行的輪次、等待決策的輪次，而每個載具都會以相同的方式讀取與設定它。

## 模組 {#session-modules}

| 模組 | 構件 (Artifact) | 內容 |
| --- | --- | --- |
| Session | `spring-ai-session` | 核心部分：`Session`、`SessionEvent`、`SessionService`、包含 `InMemorySessionRepository` 的 `SessionRepository`、`EventFilter` 與壓縮，包含 `ChatModelSummarizer`。不相依於 `ChatClient`。 |
| Session Advisor | `spring-ai-session-advisor` | `ChatClient` 整合：`SessionMemoryAdvisor`、`SessionTurnAdvisor` 與 `SessionAdvisors`。 |
| JDBC Session | `spring-ai-session-jdbc` | 適用於 PostgreSQL、MySQL、MariaDB、Microsoft SQL Server 與 H2 的 `JdbcSessionRepository`，附帶架構指令碼。 |
| Auto-configuration | `spring-ai-autoconfigure-model-session`, `spring-ai-autoconfigure-model-session-jdbc` | `SessionService` 與 `JdbcSessionRepository` 的 Bean 及其屬性。 |
| Starter | `spring-ai-starter-model-session-jdbc` | 上述所有內容，搭配 Spring Boot 的 JDBC starter。 |

## 快速入門 {#_quick_start}

新增 starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
```

當類別路徑中存在 `DataSource` 時，Spring Boot 會建立 `JdbcSessionRepository` 和 `SessionService` Bean，從資料庫元資料中偵測 SQL 方言，並初始化嵌入式資料庫的架構。
在開發環境中使用 PostgreSQL 或 MySQL 時，請使用 `spring.ai.session.repository.jdbc.initialize-schema=always` 來初始化架構。

將 advisor 裝配至 `ChatClient`，並在每次呼叫時傳入工作階段 ID：

```java
@Bean
ChatClient chatClient(ChatModel chatModel, SessionService sessionService) {
    return ChatClient.builder(chatModel)
        .defaultAdvisors(SessionAdvisors.builder(sessionService)
            .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
            .build())
        .build();
}

String answer = chatClient.prompt()
    .user("Hello!")
    .advisors(SessionAdvisors.session("session-abc"))
    .call()
    .content();
```

尚不存在的工作階段會在首次使用時建立。
每次呼叫都必須提供工作階段 ID：沒有任何備援機制，因為共用的預設工作階段會悄悄合併不同使用者的歷史記錄。

在沒有 Spring Boot 或在測試中，可以在記憶體內存儲庫上建構該服務：

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .build();
```

::: info
`InMemorySessionRepository` 用於測試和示範：工作階段會在重啟時遺失，且不會跨執行個體共用。
:::

## 後續閱讀 {#_where_to_go_next}

- [概念](./session/concepts.md)：工作階段、事件、輪次、活動檢視以及 `SessionService` API。
- [事件篩選](./session/event-filter.md)：讀取操作傳回的內容，以及為何視窗能保持輪次的完整性。
- [壓縮](./session/compaction.md)：觸發器、視窗策略、摘要以及處理過程的記錄方式。
- [召回](./session/recall.md)：對記錄進行關鍵字搜尋，以及提供給模型使用的 `conversation_search` 工具。
- [系統訊息](./session/system-messages.md)：為什麼系統提示詞屬於配置，以及選擇性儲存該訊息的方式。
- [ChatClient 整合](./session/chat-client.md)：advisor、其上下文鍵值以及所儲存的內容。
- [JDBC 存儲庫](./session/jdbc.md)：資料表、方言、自動配置屬性，以及如何編寫自訂存儲庫。
- [擴充點](./session/extending.md)：自訂事件類型、從記錄衍生的狀態、圍繞工作階段 advisor 的 advisor，以及修飾過的服務。