# ChatClient 整合

`SessionAdvisors` 會將 session 連接至 `ChatClient`，因此應用程式程式碼絕不需要手動載入或附加歷程記錄。
`ChatClient` 本身只是 session 上的一個無狀態（stateless）控具：advisor 負責讀取檢視並附加事件，session 則負責保持狀態。
`SessionAdvisors` 會建置兩個 advisor，分別對應 `ChatClient` 呼叫發生的兩個位置：

- `SessionMemoryAdvisor` 在每次模型呼叫時運作，位於工具呼叫迴圈（tool-calling loop）內部。
  它會將作用中的檢視載入至提示（prompt）中，並儲存請求的使用者訊息或工具結果，以及模型的建構回覆。
- `SessionTurnAdvisor` 在每次 `ChatClient` 呼叫時運作，位於迴圈外部，因此無論迴圈如何結束，它都能看到該次呼叫的最終回應。
  一次呼叫即為 session 的一個[輪次 (turn)](./concepts.md#session-concepts-turn)：包含使用者訊息、工具調用輪次以及回覆。
  它會在首次使用時建立 session、儲存未經模型回覆即結束的工具迴圈結果，並在呼叫返回後壓縮（compact）session。

各自單獨運作時所提供的功能：

| 已註冊 | 你將獲得 |
| --- | --- |
| 兩者皆有（透過 `SessionAdvisors`） | 完整的 session：歷程記錄、壓縮，以及未經模型回覆即結束的迴圈結果。 |
| 僅 `SessionMemoryAdvisor` | 歷程記錄（不含壓縮功能）；`returnDirect` 工具的結果不會被儲存。 |
| 僅 `SessionTurnAdvisor` | 無任何對話內容：它不儲存任何訊息。 |

兩者均位於 `spring-ai-session-advisor` 中；核心模組對 `ChatClient` 沒有相依性。

![工具呼叫迴圈周圍的 session advisor](/spring-ai/session/spring-ai-session-advisors.png)

## Advisor 的運作機制 {#_what_the_advisors_do}

![透過 session advisor 進行 ChatClient 呼叫](/spring-ai/session/session-chat-client-sequence.svg)

在每次模型呼叫時，記憶體 advisor 會：

1. 從 `SESSION_ID_CONTEXT_KEY` 解析 session id（每個請求中都必須包含此索引鍵），若 session 不存在則予以建立。
   Advisor 所建立的 session 會取得 `SESSION_METADATA_CONTEXT_KEY` 的元資料，例如 [agent 屬性](./concepts.md#session-concepts-session)。
2. 使用設定的 `eventFilter` 讀取作用中檢視，並與個別請求的篩選器合併，且一律保持在檢視範圍內：壓縮所涵蓋的事件絕不會進入提示中。
3. 建置提示：最新的已儲存系統訊息（若有）與請求的系統訊息優先，完全重複者僅保留一筆；接著是請求尚未攜帶的歷程記錄；最後是該請求的訊息。
   從工具迴圈的第二輪開始，該迴圈的提示已攜帶截至目前的輪次內容，因此僅會在前面附加其之前的歷程記錄。
4. 依據 `MessageFilter` 的規則儲存請求結尾的使用者訊息，工具結果則一律儲存。
5. 在模型回應後，依據 `MessageFilter` 儲存回覆，但帶有工具呼叫的回覆一律會被儲存。

在每次 `ChatClient` 呼叫時，輪次 advisor 會尋找或建立 session，並回應用戶端較早輪次未留下結果的工具呼叫；一旦呼叫返回，它會儲存未經模型回覆即結束的迴圈工具結果（例如 `returnDirect` 工具，或超出工具呼叫次數限制），並執行壓縮觸發器。

## 設定 {#_setup}

`SessionAdvisors` 會在 `ChatClient` 自行註冊的工具呼叫迴圈周圍，以預設順序建置這兩個 advisor：輪次 advisor 位於外側（`Ordered.HIGHEST_PRECEDENCE + 200`），而記憶體 advisor 位於內側（`HIGHEST_PRECEDENCE + 1000`）。

![Session advisors](/spring-ai/session/session-advisors-classes.svg)

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
        .asyncCompaction(true)                                    // 在回覆返回後執行壓縮
        .sessionIdInToolContext(true)                             // 讓 session 工具能夠找到 session id
        .memory(memory -> memory.eventFilter(EventFilter.lastN(50)))  // 自訂記憶體 advisor
        .build())                                                 // 回傳 List<Advisor>：先是輪次，接著是記憶體
    .build();

String answer = chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

若要自行安排 advisor 的位置，請逐一建置它們：

```java
SessionTurnAdvisor turn = SessionTurnAdvisor.builder(sessionService)
    .compactionTrigger(new TurnCountTrigger(20))
    .compactionStrategy(WindowCompactionStrategy.builder().lastTurns(10).build())
    .asyncCompaction(true)
    .build();

SessionMemoryAdvisor memory = SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.lastN(50))
    .messageFilter(MessageFilter.skipEmptyMessages())
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(turn, memory)
    .build();
```

壓縮觸發器（compaction trigger）和策略（strategy）必須同時設定：僅設定其中一個會導致 `build()` 擲出例外。
啟用 `asyncCompaction(true)` 時，壓縮會在回覆返回後於 advisor 的 `Scheduler` 上執行，因此摘要策略不會在回覆的延遲時間上增加額外的模型呼叫；呼叫者的上下文（例如安全性上下文）也會一併傳遞：包含阻塞呼叫者的執行緒區域變數（ThreadLocal），或響應式呼叫者在 Reactor 上下文中攜帶的內容。
單一 advisor 一次只會針對每個 session 執行一次壓縮；若壓縮程序被新輪次的寫入作業超越，該壓縮會將這些新寫入保留在檢視中，並以相同的摘要落盤，且只有在遇到另一個壓縮邊界或輪次持續超越它時，才會暫停讓位直到下一個輪次。
壓縮採取盡力而為（best-effort）機制：若失敗會記錄日誌並照常返回回覆。

啟用 `sessionIdInToolContext(true)` 時，輪次 advisor 會將 session id 置入每次呼叫的工具上下文中，以便[工作階段召回工具](./recall.md#session-recall-tool)在不需要於呼叫上額外設定 `toolContext(..)` 的情況下找到它。
此設定預設為關閉：啟用後，呼叫中的每個工具都能看見 session id，且 MCP 伺服器會將其作為請求元資料接收。
請參閱[為工具提供 session id](./recall.md#session-recall-session-id)以取得相關影響清單。

::: info
記憶體 advisor 的預設順序會將其置於 `ToolCallingAdvisor` 迴圈內部，因此每一輪呼叫都會執行一次。
這是特意設計的：每一輪的提示都會從 session 重新建置，並且只儲存每一輪結尾的訊息和模型的回覆。
`SessionMemoryAdvisor` 屬於 `MemoryAdvisor`，因此 `ChatClient` 自行註冊的迴圈會在關閉自身歷程記錄的情況下執行，僅傳送系統提示與最後一個工具結果；若迴圈設定為開啟歷程記錄，則會傳送截至目前為止的輪次內容（載入的歷程記錄以此結尾），並且僅會在重疊部分之前附加更早的歷程記錄。
訊息是依據內容而非物件身分（identity）進行比較，因此當存儲庫未保留訊息元資料時，此檢查機制依然有效。
空白的系統訊息（迴圈用來替代未提供系統訊息的請求）將不會被傳送。
:::

## 上下文索引鍵 (Context keys) {#session-chat-client-keys}

| 索引鍵 | 值 | 用途 |
| --- | --- | --- |
| `SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY` | `"chat_memory_conversation_id"`，等同於 `MemoryAdvisor.CONVERSATION_ID` | 呼叫所執行的 session。可透過 `SessionAdvisors.session(id)` 進行設定。若省略將擲出 `IllegalStateException`：共用預設 session 會在無意間將不同使用者的歷程記錄合併。 |
| `SessionMemoryAdvisor.SESSION_METADATA_CONTEXT_KEY` | `"chat_memory_session_metadata"` | 一個 `Map<String, Object>`，為 advisor 首次使用時所建立的 session 提供元資料；對現有的 session 則會忽略。可透過 `.defaultAdvisors(a -> a.param(SESSION_METADATA_CONTEXT_KEY, Map.of(SessionAttributes.AGENT_NAME, "support")))` 一次性設定 agent 屬性；傳入自訂 map 的請求將會完整取代該預設值。 |
| `SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY` | `"chat_memory_event_filter"` | 個別請求的 `EventFilter`，會合併覆寫於 advisor 的篩選器之上。 |
| `SessionMemoryAdvisor.REQUEST_EVENT_ID_CONTEXT_KEY` | `"chat_memory_request_event_id"` | 由 advisor 設定：儲存請求結尾使用者訊息或工具訊息之事件的 id；若未儲存任何內容則不存在。可從轉發的請求或透過 `call().chatClientResponse().context()` 讀取。 |
| `SessionMemoryAdvisor.RESPONSE_EVENT_IDS_CONTEXT_KEY` | `"chat_memory_response_event_ids"` | 由 advisor 設定於回應上：儲存回覆中 assistant 訊息之事件的 id 列表（`List<String>`），若未儲存則為空。 |

## 個別請求篩選器 {#session-chat-client-filter}

透過 `EVENT_FILTER_CONTEXT_KEY` 傳入 `EventFilter`，即可縮小單次呼叫的歷程記錄範圍，而無須重新設定 advisor：

```java
String answer = chatClient.prompt()
    .user("Quick summary please")
    .advisors(a -> a
        .param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId)
        .param(SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY, EventFilter.lastN(5)))
    .call()
    .content();
```

請求的篩選器會透過 `EventFilter.merge` 合併覆寫於 advisor 的篩選器上：其型別與視窗範圍具有較高優先權，旗標會進行 OR 運算，且檢視內容一律會被合併進來。
請參閱[事件篩選](./event-filter.md)。

## 儲存的內容 {#session-chat-client-stored}

`EventFilter` 控制哪些已儲存的事件會被載入至提示中，而 `MessageFilter` 則控制哪些訊息會被儲存。
被篩選器拒絕的訊息絕不會被持久化儲存；外發的提示內容則不受影響。

|  | `EventFilter`（讀取端） | `MessageFilter`（寫入端） |
| --- | --- | --- |
| 套用時機 | 在模型呼叫前載入歷程記錄時 | 附加請求訊息與回覆時 |
| 操作對象 | 已儲存的 `SessionEvent` | 即將被儲存的 `Message` |
| 被拒絕的項目 | 保留在記錄中，但對提示隱藏 | 絕不寫入 |
| 工具訊息 | 缺少對應項目的工具呼叫或結果會從提示中捨棄 | 無論篩選器規則為何，一律儲存 |

```java
SessionMemoryAdvisor.builder(sessionService)
    // 絕不儲存包含 "confidential" 的訊息，但仍略過空白回覆
    .messageFilter(MessageFilter.containsText("confidential").negate().and(MessageFilter.skipEmptyMessages()))
    .build();
```

| Factory | 行為 |
| --- | --- |
| `MessageFilter.all()` | 儲存所有訊息。 |
| `MessageFilter.skipEmptyMessages()` | 略過沒有文字、沒有工具呼叫且沒有媒體的 assistant 訊息；此為預設值。某些模型會拒絕重放為歷程記錄的空白 assistant 訊息。 |
| `MessageFilter.byMessageType(types…)` | 僅儲存所列出的訊息類型。 |
| `MessageFilter.containsText(keyword)` | 僅儲存文字中包含該關鍵字（不分大小寫）的訊息。 |

`MessageFilter` 是一個函式介面（functional interface），篩選器可透過 `and()`、`or()` 和 `negate()` 進行組合。
自訂篩選器會取代預設值，因此請將其與 `skipEmptyMessages()` 組合以維持該保護機制。

無論篩選器規則為何，工具呼叫與工具結果一律會被儲存：兩者若缺少任一半，都會產生被所有供應商拒絕的提示內容。
若要避免工具通訊內容出現在提示中，應改為在讀取時予以隱藏；接著 advisor 便會自動捨棄缺少對應結果的工具呼叫：

```java
SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.builder().messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT)).build())
    .build();
```

## 工具呼叫完整性 {#session-chat-client-integrity}

如果包含工具呼叫的 assistant 訊息後面沒有緊接回應它的工具訊息，所有提供商都會拒絕該提示。
Advisor 透過兩端控管防止這種情況發生，且無須修改記錄：

- **以視窗保持輪次完整。**
  存儲庫會將 `lastN` 視窗延伸至其落入之輪次的起始點，因此工具呼叫絕不會在缺少其結果的情況下被讀取。
- **讀取保護機制。**
  載入歷程記錄後，若某個 assistant 工具呼叫並未被緊接其後的工具訊息全數回應，該呼叫就會從提示中捨棄；同樣地，若某個工具訊息未回應任何前置呼叫，也會被捨棄。
  Advisor 會記錄一則 `WARN` 警告並指明可能的原因：`messageTypes` 篩選器隱藏了 `TOOL` 事件，或是迴圈在中途執行失敗。
- **寫入端機制。**
  工具呼叫與工具結果一律會被儲存。
  在呼叫結束後若未進行模型輪次就結束的迴圈，本身不會儲存任何結果：例如 `returnDirect` 工具，或是超出了工具呼叫次數限制。
  此時 `SessionTurnAdvisor` 會將其儲存：直接回傳的結果；或者在超出限制的情況下，儲存已執行呼叫的結果、突破限制之呼叫的違規資訊，以及針對後續呼叫的備註。
- **較早輪次未結束的呼叫。**
  一個輪次可能會以已儲存工具呼叫但無結果的形式結束：迴圈暫停在[需要確認的工具呼叫](../../tools/confirmation.md)上，而使用者傳送了新訊息而非決定，或是迴圈在回覆儲存後發生失敗。
  當下一個輪次開始時，`SessionTurnAdvisor` 會在記錄中以 `SessionTurnAdvisor.UNANSWERED_TOOL_RESULT`（"No result was recorded for this tool call."）回應每個此類呼叫，使模型能夠看到該呼叫，且讀取保護機制不會捨棄任何內容。
  該文字僅描述記錄中所知的事實：在失敗的迴圈之後，工具可能已經執行過。
  若請求中攜帶了這些呼叫的結果（即恢復確認流程的方式），則不會被變動。
  此寫入操作具有版本檢查機制：若已有另一個寫入者先儲存了結果，則不會新增任何內容。

根據記錄所記載的內容，會產生以下三項限制：

- **單一 session 一次僅限一次呼叫。**
  記錄中不會標明輪次是否仍在執行中。
  若在 session 的工具仍在執行時發起第二次呼叫，將會發現與被遺棄暫停狀態相同的未回應工具呼叫並加以回應；真正的結果隨後作為第二次回應送達，並會被讀取保護機制捨棄。
  同一個 session 上的兩個並行呼叫也會導致彼此的訊息交錯。
  請在應用程式中將單一 session 的呼叫序列化（排隊依序執行）。
- **新輸入會關閉暫停狀態。**
  一旦接受了新訊息，處於暫停中的呼叫就會被自動回應。
  此後請勿再恢復該確認流程：其工具結果將會構成重複回應。
  若要記錄使用者已拒絕，請在接受新訊息之前自行拒絕這些呼叫；請參閱[被遺棄的暫停](../../tools/confirmation.md#abandoned-pauses)。
- **全有或全無。**
  若某個請求僅攜帶部分未完成呼叫的結果，該請求整體將不會被處理；讀取保護機制隨後會將回覆以及這些結果從提示中一併捨棄。

::: tip 社群：Spring AI Session Extensions
[Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) 是一個由社群維護的專案，會在 session 記錄中標記輪次是否正在執行。
其 [輪次 advisor (turn advisors)](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/) 封裝在 session advisor 外層。
它們會在輪次執行期間拒絕 session 上的第二個呼叫、允許另一個執行個體中斷正在執行的輪次，並將等待確認的工具呼叫保留為可由任何執行個體恢復的暫留輪次。
:::

## 串流處理與執行緒 {#_streaming_and_threads}

針對 `stream()`，兩個 advisor 都會在 `Scheduler`（預設為 `BaseAdvisor.DEFAULT_SCHEDULER`）上執行其 session 的讀取與寫入操作。
`call()` 則會在呼叫端執行緒上執行它們；只有非同步壓縮（透過 `asyncCompaction(true)` 設定）會在排程器上執行。
在串流中，回覆的聚合與壓縮操作會重新發布至排程器上，因此模型串流執行緒上不會執行任何額外作業。
串流資料區塊（chunks）不會攜帶 `RESPONSE_EVENT_IDS_CONTEXT_KEY`。