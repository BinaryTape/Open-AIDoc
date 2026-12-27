# 具備工作階段的對話應用程式

模型不會記住先前的請求。
本教學將[工作階段記憶體](../memory/session/index.md)新增至[快速入門](../get-started/quickstart.md)中的應用程式，以便每位使用者都能進行連續對話。

## 新增相依性 {#_add_the_dependencies}

新增工作階段 starter 與資料庫。
本教學使用 H2，這是一個嵌入式資料庫：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
</dependency>
```

在有可用 `DataSource` 的情況下，Spring Boot 會建立 `JdbcSessionRepository` 和 `SessionService` bean，並初始化嵌入式資料庫的架構。

## 將工作階段連接至 ChatClient {#_wire_sessions_into_chatclient}

將工作階段 advisor 新增至 `ChatClient`：

```java
@Bean
ChatClient chatClient(ChatModel chatModel, SessionService sessionService) {
    return ChatClient.builder(chatModel)
        .defaultAdvisors(SessionAdvisors.builder(sessionService)
            .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
            .build())
        .build();
}
```

這些 advisor 會將對話中的每則訊息儲存在工作階段中，並在下次請求時據此建構提示詞。
壓縮設定可防止長對話超出模型的上下文視窗：當傳送給模型的對話部分達到 20 個輪次時，會縮減為最後 10 個輪次。
較舊的訊息仍會保留在已儲存的工作階段中。

## 在每次呼叫中傳遞工作階段 ID {#_pass_a_session_id_with_every_call}

工作階段 ID 用於識別單一對話。
從請求中取得該 ID 並傳遞給 advisor：

```java
@RestController
class ConversationController {

    private final ChatClient chatClient;

    ConversationController(ChatClient chatClient) {
        this.chatClient = chatClient;
    }

    @GetMapping("/chat/{sessionId}")
    String chat(@PathVariable String sessionId, @RequestParam String message) {
        return this.chatClient.prompt()
            .user(message)
            .advisors(SessionAdvisors.session(sessionId))
            .call()
            .content();
    }
}
```

尚不存在的工作階段會在首次使用時建立。
每次呼叫都必須提供工作階段 ID。
沒有預設工作階段，因為共用工作階段會合併不同使用者的歷程記錄。

## 執行與測試 {#_run_and_test}

先向模型傳送一些內容，然後在帶有相同工作階段 ID 的第二次請求中詢問相關問題：

```shell
curl 'http://localhost:8080/chat/alice?message=My+name+is+Alice'
curl 'http://localhost:8080/chat/alice?message=What+is+my+name'
```

第二次回應會包含該名稱。
使用不同工作階段 ID（例如 `/chat/bob`）的請求將啟動獨立的對話。

## 後續步驟 {#_next_steps}

- [工作階段概念](../memory/session/concepts.md) 說明工作階段、事件、輪次與檢視。
- [壓縮](../memory/session/compaction.md) 說明長對話的觸發器與策略。
- [JDBC 工作階段儲存庫](../integrations/stores/session-jdbc.md) 列出支援的資料庫與架構選項。
- [ChatClient 整合](../memory/session/chat-client.md) 詳細介紹 advisor。