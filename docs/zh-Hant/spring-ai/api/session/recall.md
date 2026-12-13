# Recall

壓縮 (compaction) 透過將較舊的訊息從使用中檢視 (active view) 移除，以保持 prompt 簡短。
它們仍會保留在記錄中。
Recall（召回）就是重新找到它們的方式：對工作階段 (session) 的訊息進行關鍵字搜尋，供您的程式碼使用，並可透過工具提供給模型使用。

## 搜尋工作階段 {#_searching_a_session}

`SessionService.searchEvents(id, query)` 會回傳 `EventQuery` 找到的訊息事件，依時間由舊到新排序，一次回傳一頁。

```java
// 包含 "invoice" 的訊息第一頁，忽略大小寫
List<SessionEvent> found = sessionService.searchEvents(id, EventQuery.keyword("invoice"));

// 包含這兩個單字、來自上週的訊息，每頁 20 筆的第二頁
EventQuery query = EventQuery.builder()
    .keywords("invoice", "refund")
    .matchMode(EventQuery.MatchMode.ALL)
    .since(Instant.now().minus(7, ChronoUnit.DAYS))
    .page(1)
    .pageSize(20)
    .build();
```

| 選項 | 意義 |
| --- | --- |
| `keywords` | 一個或多個關鍵字，最多 20 個，每個最多 200 個字元。當訊息文字包含該關鍵字時即視為符合，忽略大小寫。此內容會被視為純文字處理：`%`、`_` 和 `[` 不會被當作萬用字元。 |
| `matchMode` | 預設為 `ANY`，符合包含其中任一關鍵字的訊息；`ALL` 則符合包含所有關鍵字的訊息。 |
| `messageTypes` | 要搜尋的訊息類型；預設為所有類型。 |
| `since` | 僅搜尋此時間點（包含）之後的事件，精確至微秒。 |
| `page`, `pageSize` | 符合結果以 0 為基底的頁數及其大小，預設為 10，上限為 100。搜尋只會在前 1000 筆符合項目內進行分頁；超過此範圍的頁面將會被拒絕。 |

這些邊界限制讓單次搜尋的成本保持在受控範圍內：存儲庫會從第一筆符合項目讀取到所請求的頁面。

搜尋所涵蓋的範圍與為 prompt 服務的 [`EventFilter`](./event-filter.md) 讀取有所不同：

- **整個記錄。**
  搜尋會找出壓縮所涵蓋的事件。
  它不會檢查使用中檢視。
- **僅限訊息，依其文字。**
  其他類型的事件不會被搜尋。
  工具結果的資料帶在訊息文字之外，因此不會被找到。
- **絕不包含合成事件。**
  摘要重複了記錄中仍保留的內容。
- **單一工作階段。**
  搜尋絕不會讀取另一個工作階段。
  若要搜尋單一使用者的工作階段，請使用 `findByMetadata(SessionAttributes.PRINCIPAL_NAME, name)` 列出它們並逐一搜尋。
- **ASCII 以外的字母依儲存機制而定。**
  ASCII 文字在所有地方的比對方式都相同。
  對於其他文字，資料庫由其定序 (collation) 決定：例如 MySQL 和 MariaDB 預設會忽略重音符號，因此在那裡 `cafe` 可以找到 `café`，但在 PostgreSQL 上則不行。
  資料庫會將關鍵字與文字統一折疊大小寫，因此訊息一律會與其自身的單字相符。

`JdbcSessionRepository` 會在 SQL 中執行搜尋。
未實作該方法的存放庫則會讀取工作階段的記錄並在記憶體中進行比對，這正是 `EventQuery.apply(events)` 的處理方式。

## `conversation_search` 工具 {#session-recall-tool}

`SessionRecallTools` 以工具的形式為模型提供相同的搜尋功能。
當模型需要已經不在其上下文中的內容時，就會呼叫該工具。

```java
ChatClient client = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .defaultTools(SessionRecallTools.builder(sessionService).build())
    .build();

String reply = client.prompt()
    .user(text)
    .advisors(SessionAdvisors.session(sessionId))
    .toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId)) // (1)
    .call()
    .content();
```

1. 工具會從工具上下文讀取要搜尋的工作階段。
   非 `String` 的值（例如 `UUID`）會取其文字形式。
   Advisor 參數不會傳遞給工具，因此工作階段 ID 會傳遞兩次：傳遞給 advisors，以及傳遞給工具上下文。
   兩者使用相同的鍵。
   [為工具提供工作階段 ID](#session-recall-session-id) 說明了如何只傳遞一次。

該工具接受來自模型的以下引數：

| 引數 | 意義 |
| --- | --- |
| `query` | 一個或多個以逗號分隔的關鍵字。關鍵字為常值文字：`invoice, refund` 會尋找這兩個單字，`invoice refund` 則會尋找該精準詞組。 |
| `match` | 預設為 `any`，或為 `all`。傳入其他值會收到錯誤文字。 |
| `page` | 符合結果的頁數，從 0 開始。 |

它會以 JSON 格式回傳一頁符合項目，依時間由舊到新排序：

```json
{
  "results": [
    { "timestamp": "2026-11-11T09:30:00Z", "type": "user", "text": "Where is my invoice?" }
  ],
  "nextPage": 1
}
```

當該頁已滿時便會出現 `nextPage`，表示後續可能還有更多符合項目，且搜尋仍然可以讀取該頁。
如果沒有符合項目，工具會回應 "No results found."；若在後續頁面沒有更多結果，則回應 "No more results."。
超出上述限制的查詢會收到模型可據以採取動作的錯誤文字。

兩個 builder 選項限制了單次呼叫放入 prompt 的內容：

- `pageSize(n)`：一頁中的符合項目數量，預設為 10。
- `maxTextLength(n)`：結果的最長文字長度，預設為 1000 個字元。
  較長的訊息會被截斷為其所包含的第一個關鍵字周圍的摘要，並在截斷處加上 `…`。
  若沒有此限制，搜尋可能會將壓縮移出的內容重新放回 prompt 中。

搜尋範圍涵蓋整個記錄，包括當前輪次，因此提出問題的訊息也可能出現在其自身的符合項目中。

模型絕不會指定工作階段名稱。
工具僅會搜尋工具上下文中的工作階段，不做其他事情，且僅執行讀取操作。

## 為工具提供工作階段 ID {#session-recall-session-id}

工具需要在該次呼叫的工具上下文中取得工作階段 ID。
有兩種方式可以將其放入其中。

### 在每次呼叫時傳遞 {#_pass_it_on_every_call}

這是如上所示的預設方式：在 `advisors(SessionAdvisors.session(sessionId))` 旁加上 `toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId))`。
除了您的程式碼放入的內容外，沒有其他內容會進入工具上下文。

遺漏它的呼叫會以兩種方式之一出錯，且僅在模型決定進行搜尋時才會發生：

- 在工具上下文未包含工作階段 ID 的情況下，工具不會搜尋任何內容，並告知模型搜尋無法使用。
- 完全沒有工具上下文的情況下，呼叫會失敗並擲出 `IllegalArgumentException`：此時 Spring AI 不會呼叫接受 `ToolContext` 的工具。

### 讓 turn advisor 自動新增 {#_let_the_turn_advisor_add_it}

透過設定 `sessionIdInToolContext(true)`，`SessionTurnAdvisor` 會將工作階段 ID 放入它所處理之每次呼叫的工具上下文中。
這樣工作階段 ID 就只需傳遞一次：

```java
ChatClient client = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .sessionIdInToolContext(true)
        .build())
    .defaultTools(SessionRecallTools.builder(sessionService).build())
    .build();

String reply = client.prompt()
    .user(text)
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

您在工具上下文中手動設定的工作階段 ID 依然有效，且工具上下文的其他項目也會予以保留。
該選項位於 turn advisor 上，因此需要使用 `SessionAdvisors` 或您自訂的 `SessionTurnAdvisor`；僅使用 memory advisor 不會新增該 ID。

此功能預設為關閉，因為工具上下文並非工作階段工具所專用。
它會傳遞給該次呼叫中的每個工具。
開啟該選項會產生以下影響：

- **每個接受 `ToolContext` 的工具都會看到工作階段 ID**，而不僅僅是 `conversation_search`。
- **MCP 伺服器會接收到它。**
  Spring AI 會將工具上下文的項目作為工具呼叫的元資料傳送給 MCP 伺服器。
  啟用該選項後，模型呼叫的每個 MCP 工具都會將工作階段 ID 攜帶至其伺服器。
  若要排除它，可宣告一個排除該鍵的 `ToolContextToMcpMetaConverter` Bean：

  ```java
  @Bean
  ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
      ToolContextToMcpMetaConverter defaults = ToolContextToMcpMetaConverter.defaultConverter();
      return toolContext -> {
          Map<String, Object> meta = new HashMap<>(defaults.convert(toolContext));
          meta.remove(SessionRecallTools.SESSION_ID_CONTEXT_KEY);
          return meta;
      };
  }
  ```

- **接受 `ToolContext` 的工具不再因缺少工具上下文而被拒絕。**
  未啟用此選項時，若 Spring AI 在沒有工具上下文的情況下遇到此類工具，呼叫將會失敗。
  啟用後，工具上下文永遠不為空，因此工具將會執行，但其上下文僅包含工作階段 ID，而不包含該工具可能預期的其他項目。

前兩個影響同樣適用於第一種方式（從您的程式碼將工作階段 ID 放入工具上下文的那一刻起）。
差別在於，第一種方式是由您的程式碼在每次呼叫中自主選擇。