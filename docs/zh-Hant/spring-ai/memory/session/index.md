# Session API

Session API 將對話中發生的事情保留為僅附加 (append-only) 的事件記錄。
它的首要用途是工作階段記憶體：模型看到的提示詞是根據該記錄的檢視所建構的。
此記錄不僅限於對話的訊息：應用程式或程式庫可以在其中記錄自己的事件，例如 Agent 控制架構 (agent harness) 的狀態，如[擴充點](./extending.md)中所述。
相較於 [Chat Memory](../chat-memory.md) 針對每個對話 ID 儲存一份扁平的訊息清單，工作階段則為 Agent 在長對話中提供了所需的功能：

- **結構化事件。**
  每個訊息都是一個帶有 ID、時間戳記、所屬工作階段與元資料的 `SessionEvent`；其他事件類型則會在同一個記錄中記錄所發生的事情。
- **輪次感知壓縮。**
  觸發器決定何時歷程記錄過大，而策略決定哪些內容離開檢視，且始終維持在輪次邊界上，因此模型絕不會看到缺少結果的工具呼叫，或缺少問題的答案。
  壓縮絕不會修改記錄：它會附加一個邊界，用以定義從該時間點開始的檢視。
- **存儲庫 SPI。**
  `SessionRepository` 具有用於測試的記憶體內實作，以及用於生產環境的 JDBC 實作；您自訂的存放區也能通過相同的協定測試。

工作階段即為狀態；在其之上執行的部分則不是。
搭配工作階段 Advisor 的 `ChatClient` 就是這樣的一種執行階段控制架構：它讀取檢視、呼叫模型、附加發生的事件，且本身不保留任何狀態，因此一個輪次可以由任何執行個體執行，而下一個輪次則可由另一個執行個體執行。
另一個控制架構（例如您自訂的迴圈）也可以透過同一個 `SessionService` 在同一個工作階段上執行。

## 模組 {#session-modules}

| 模組 | 構件 | 內容 |
| --- | --- | --- |
| Session | `spring-ai-session` | 核心部分：`Session`、`SessionEvent`、`SessionService`、包含 `InMemorySessionRepository` 的 `SessionRepository`、`EventFilter` 以及壓縮機制，並包含 `ChatModelSummarizer`。不相依於 `ChatClient`。 |
| Session Advisor | `spring-ai-session-advisor` | `ChatClient` 整合：`SessionMemoryAdvisor`、`SessionTurnAdvisor` 與 `SessionAdvisors`。 |
| JDBC Session | `spring-ai-session-jdbc` | 適用於 PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、H2 與 HSQLDB 的 `JdbcSessionRepository`，附帶架構指令碼。 |
| Auto-configuration | `spring-ai-autoconfigure-model-session`、`spring-ai-autoconfigure-model-session-jdbc` | `SessionService` 與 `JdbcSessionRepository` 的 Bean 及其屬性。 |
| Starter | `spring-ai-starter-model-session-jdbc` | 包含上述所有內容以及 Spring Boot 的 JDBC starter。 |

## 快速入門 {#_quick_start}

新增 starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
```

當應用程式具有單一 `DataSource` Bean，或標記為 `@Primary` 的 Bean 時，Spring Boot 會建立 `JdbcSessionRepository` 和 `SessionService` Bean，從資料庫元資料中偵測 SQL 方言，並初始化內嵌資料庫的架構。
同樣地，`SessionService` Bean 需要單一或主要 (primary) 的 `SessionRepository` Bean。
若沒有 JDBC starter，除非您自行宣告 `SessionRepository` Bean，否則不會存在任何 `SessionService` Bean。
在開發環境中使用 PostgreSQL 或 MySQL 時，請使用 `spring.ai.session.repository.jdbc.initialize-schema=always` 初始化架構。

將 Advisor 連接至 `ChatClient`，並在每次呼叫時傳入工作階段 ID：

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
每次呼叫都需要工作階段 ID：這裡沒有提供備援機制，因為共用的預設工作階段會無預警地合併不同使用者的歷程記錄。

在沒有 Spring Boot 的情況下或在測試中，請基於記憶體內存儲庫建置服務：

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .build();
```

::: info
`InMemorySessionRepository` 僅適用於測試和示範：重新啟動時工作階段會遺失，且不會跨執行個體共用。
:::

## 後續閱讀 {#_where_to_go_next}

- [概念](./concepts.md)：工作階段、事件、輪次、活動檢視以及 `SessionService` API。
- [事件篩選](./event-filter.md)：讀取操作傳回的內容，以及為什麼視窗會保持輪次的完整性。
- [壓縮](./compaction.md)：觸發器、視窗策略、摘要以及處理階段如何被記錄。
- [召回](./recall.md)：記錄上的關鍵字搜尋，以及將此功能提供給模型的 `conversation_search` 工具。
- [系統訊息](./system-messages.md)：為什麼系統提示詞屬於配置，以及選擇儲存它的方式。
- [ChatClient 整合](./chat-client.md)：Advisor、其上下文鍵值以及它們儲存的內容。
- [JDBC 存儲庫](../../integrations/stores/session-jdbc.md)：資料表、方言、自動配置屬性，以及如何編寫自訂存儲庫。
- [擴充點](./extending.md)：自訂事件類型、衍生自記錄的狀態、圍繞工作階段 Advisor 的 Advisor，以及裝飾後的服務。