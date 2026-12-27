# Recall

壓縮（compaction）藉由將較舊的訊息移出使用中檢視，來保持 prompt 精簡。
這些訊息仍會保留在記錄中。
Recall 即是重新找回它們的方式：針對工作階段中的訊息進行關鍵字搜尋，供你的程式碼使用，亦可透過工具供模型使用。

## 搜尋工作階段 {#_searching_a_session}

`SessionService.searchEvents(id, query)` 會傳回 `EventQuery` 找到的訊息事件，依時間由舊到新排序，一次傳回一頁。

```java
// 包含 "invoice" 的訊息第一頁，忽略大小寫
List<SessionEvent> found = sessionService.searchEvents(id, EventQuery.keyword("invoice"));

// 包含這兩個單字、來自過去一週的訊息，每頁 20 筆的第 2 頁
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
| `keywords` | 一或多個關鍵字，最多 20 個，每個最多 200 個字元。當訊息文字包含該關鍵字（忽略大小寫）即視為相符。此處視為純文字處理：`%`、`_` 與 `[` 不是萬用字元。 |
| `matchMode` | `ANY`（預設值），符合包含任一關鍵字的訊息；`ALL` 則符合包含所有關鍵字的訊息。 |
| `messageTypes` | 要搜尋的訊息類型；預設為所有類型。 |
| `since` | 僅搜尋此時間點（精確至微秒）或之後發生的事件。 |
| `page`, `pageSize` | 從 0 開始起算的相符結果頁碼與頁面大小，預設為 10，上限為 100。搜尋只會在前 1000 個相符結果內進行分頁；超過此範圍的分頁將會被拒絕。 |

這些邊界限制保證了單次搜尋的開銷是受控的：儲存機制會讀取從第一筆開始直到所請求頁面為止的相符項目。

搜尋涵蓋的範圍與為 prompt 服務的 [`EventFilter`](./event-filter.md) 讀取有所不同：

- **完整的記錄。**
  搜尋能找出被壓縮處理涵蓋的事件。
  它不會檢視使用中檢視。
- **僅限訊息，依其文字內容搜尋。**
  其他類型的事件不會被搜尋。
  工具結果的資料是攜帶在訊息文字之外，因此無法被搜尋到。
- **絕不包含合成事件 (synthetic events)。**
  摘要僅會重複記錄中仍持有的內容。
- **單一工作階段。**
  搜尋絕不會讀取其他工作階段。
  若要搜尋某個使用者的所有工作階段，請使用 `findByMetadata(SessionAttributes.PRINCIPAL_NAME, name)` 列出它們並逐一搜尋。
- **超出 ASCII 的字母遵循儲存機制的規則。**
  ASCII 文字在各處的匹配方式相同。
  對於其他文字，資料庫會根據其定序規則（collation）決定：例如 MySQL 與 MariaDB 預設忽略重音符號，因此在那裡搜尋 `cafe` 可以找到 `café`，但在 PostgreSQL 上則不行。
  資料庫會將關鍵字與文字統一折疊大小寫，因此訊息始終能與其自身的詞彙相符。

`JdbcSessionRepository` 在 SQL 中執行此搜尋。
未實作它的存儲庫則會讀取工作階段的記錄並在記憶體中進行匹配，這也就是 `EventQuery.apply(events)` 的運作方式。

## `conversation_search` 工具 {#session-recall-tool}

`SessionRecallTools` 以工具形式為模型提供相同的搜尋功能。
當模型需要不再存在於其上下文中的內容時，便會呼叫此工具。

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

1. 該工具會從工具上下文（tool context）讀取要搜尋的工作階段。
   非 `String` 的值（例如 `UUID`）會取其文字形式。
   Advisor 參數不會傳遞給工具，因此工作階段 ID 需傳遞兩次：分別傳給 advisor 與工具上下文。
   兩者使用相同的鍵。
   [為工具提供工作階段 ID](#session-recall-session-id) 介紹了如何只傳遞一次。

該工具從模型接收以下引數：

| 引數 | 意義 |
| --- | --- |
| `query` | 一或多個關鍵字，以逗號分隔。關鍵字為純常值文字：`invoice, refund` 會尋找兩個單字，`invoice refund` 則尋找該完整片語。 |
| `match` | `any`（預設值）或 `all`。其他值將會收到錯誤訊息。 |
| `page` | 相符項目的頁碼，從 0 開始。 |

它會以 JSON 格式傳回一頁相符項目，依時間由舊到新排序：

```json
{
  "results": [
    { "timestamp": "2026-11-11T09:30:00Z", "type": "user", "text": "Where is my invoice?" }
  ],
  "nextPage": 1
}
```

當該頁已滿時便會出現 `nextPage`，表示後續可能還有更多相符項目，搜尋依然能讀取該頁。
如果沒有相符項目，工具會回應 "No results found."；在後續頁面則回應 "No more results."。
超出前述邊界限制的查詢會收到錯誤文字，以便模型採取相應動作。

兩個 builder 選項限制了單次呼叫放入 prompt 的內容：

- `pageSize(n)`：每頁的相符項目數，預設為 10。
- `maxTextLength(n)`：結果中最長的文字長度，預設為 1000 個字元。
  較長的訊息會被截斷為圍繞其所包含的第一個關鍵字的摘錄，並在截斷處加上 `…`。
  若沒有此限制，搜尋可能會將壓縮移出的內容重新放回 prompt 中。

搜尋範圍涵蓋整個記錄（包含當前輪次），因此提出問題的該條訊息也可能出現在其自身的相符結果中。

模型絕不會指定工作階段名稱。
工具僅搜尋工具上下文中所指定的工作階段，不包含其他內容，且僅具備讀取權限。

## 為工具提供工作階段 ID {#session-recall-session-id}

工具需要在該次呼叫的工具上下文中取得工作階段 ID。
有兩種方式可以將其置入：

### 在每次呼叫時傳遞 {#_pass_it_on_every_call}

這是預設方式，如上方所示：在 `advisors(SessionAdvisors.session(sessionId))` 旁加上 `toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId))`。
凡是你的程式碼未置入的內容，都不會進入工具上下文。

遺漏傳遞的呼叫會導致以下兩種錯誤之一，且僅在模型決定進行搜尋時才會發生：

- 若工具上下文中未包含工作階段 ID，工具將不會搜尋任何內容，並告知模型搜尋功能無法使用。
- 若完全沒有提供工具上下文，該呼叫會失敗並擲出 `IllegalArgumentException`：此時 Spring AI 不會呼叫需要接收 `ToolContext` 的工具。

### 讓 turn advisor 自動新增 {#_let_the_turn_advisor_add_it}

啟用 `sessionIdInToolContext(true)` 後，`SessionTurnAdvisor` 會將工作階段 ID 自動放入其所提供建議的每次呼叫的工具上下文中。
如此一來，工作階段 ID 僅需傳遞一次：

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

你的程式碼在工具上下文中設定的工作階段 ID 依然有效，且工具上下文中的其他項目也會被保留。
該選項位於 turn advisor 上，因此需要使用 `SessionAdvisors` 或你自訂的 `SessionTurnAdvisor`；單獨使用 memory advisor 並不會新增該 ID。

此選項預設為關閉，因為工具上下文並非工作階段工具所專用。
它會傳遞給該次呼叫中的每一個工具。
開啟此選項會產生以下影響：

- **每一個接收 `ToolContext` 的工具都會看到工作階段 ID**，不僅限於 `conversation_search`。
- **MCP 伺服器會接收到它。**
  Spring AI 會將工具上下文的項目作為工具呼叫的元資料傳送給 MCP 伺服器。
  開啟此選項後，模型呼叫的每個 MCP 工具都會將工作階段 ID 攜帶至其伺服器。
  若要將其排除，請宣告一個排除該鍵的 `ToolContextToMcpMetaConverter` Bean：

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

- **接收 `ToolContext` 的工具不再會因為缺少工具上下文而被拒絕執行。**
  若未開啟此選項，當呼叫到達此類工具且沒有工具上下文時，Spring AI 會使呼叫失敗。
  開啟後，工具上下文永遠不為空，因此工具會正常執行，但其上下文僅包含工作階段 ID，而不包含該工具預期的其他條目。

前兩項影響同樣適用於第一種方式（即你的程式碼將工作階段 ID 置入工具上下文的時刻起）。
差異在於，在第一種方式中，這完全取決於你的程式碼在每次呼叫時的自主選擇。