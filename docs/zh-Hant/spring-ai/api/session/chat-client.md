# ChatClient 整合

`SessionAdvisors` 將工作階段串接至 `ChatClient`，因此應用程式程式碼絕不需要手動載入或附加歷程記錄。
`ChatClient` 是工作階段上的一個控工具（harness），其本身是無狀態的：Advisors 負責讀取檢視並附加事件，工作階段則維護狀態。
`SessionAdvisors` 建構了兩個 Advisor，分別對應 `ChatClient` 呼叫中的兩個位置：

- `SessionMemoryAdvisor` 於每次模型呼叫時運作，位於工具呼叫迴圈內部。
  它將作用中檢視載入至 prompt 中，並儲存請求的使用者訊息或工具結果，以及模型的答覆。
- `SessionTurnAdvisor` 於每次 `ChatClient` 呼叫時運作，位於迴圈外部，因此無論迴圈如何結束，它都能掌握呼叫的最終回應。
  一次呼叫即為工作階段的一個[輪次 (turn)](./concepts.md#session-concepts-turn)：包含使用者訊息、工具互動輪次與回覆。
  它會在首次使用時建立工作階段，儲存在未進行模型輪次即結束的工具迴圈結果，並在呼叫傳回後壓縮工作階段。

兩者各自獨立運作時提供的功能：

| 已註冊 | 您將獲得 |
| --- | --- |
| 兩者皆註冊，透過 `SessionAdvisors` | 完整工作階段：歷程記錄、壓縮，以及在沒有模型輪次即結束的迴圈結果。 |
| 僅 `SessionMemoryAdvisor` | 歷程記錄，但不具備壓縮功能；不會儲存 `returnDirect` 工具的結果。 |
| 僅 `SessionTurnAdvisor` | 不具備任何對話內容：它不儲存任何訊息。 |

兩者皆位於 `spring-ai-session-advisor` 中；核心模組對 `ChatClient` 沒有相依性。

![位於工具呼叫迴圈周圍的工作階段 Advisor](/spring-ai/session/spring-ai-session-advisors.png)

## Advisor 的運作方式 {#_what_the_advisors_do}

![透過工作階段 Advisor 的 ChatClient 呼叫流程](/spring-ai/session/session-chat-client-sequence.svg)

在每次模型呼叫時，記憶體 Advisor 會：

1. 從 `SESSION_ID_CONTEXT_KEY` 解析工作階段識別碼（每個請求中必須包含此索引鍵），若工作階段不存在則建立它。
   Advisor 建立的工作階段會取得 `SESSION_METADATA_CONTEXT_KEY` 的元資料，例如 [agent 屬性](./concepts.md#session-concepts-session)。
2. 使用設定的 `eventFilter` 讀取作用中檢視，並與個別請求的篩選器合併，且一律在該檢視範圍內：壓縮涵蓋的事件絕不會進入 prompt。
3. 建構 prompt：首先是最新儲存的系統訊息（若有）與請求的系統訊息，完全重複的訊息僅保留一次；接著是請求尚未攜帶的歷程記錄；最後是該請求的訊息。
   從工具迴圈的第二輪開始，迴圈的 prompt 會攜帶截至目前為止的輪次內容，因此僅會在前面附加其之前的歷程記錄。
4. 一律儲存請求的結尾使用者訊息（受 `MessageFilter` 規範）或其工具結果。
5. 在模型回應後，儲存其回覆（受 `MessageFilter` 規範），但包含工具呼叫的回覆則一律儲存。

在每次 `ChatClient` 呼叫時，輪次 Advisor 會尋找或建立工作階段，並回覆早期輪次未留下結果的工具呼叫；一旦呼叫傳回，它便會儲存未經模型輪次即結束的迴圈工具結果（例如 `returnDirect` 工具或超出工具呼叫上限），並執行壓縮觸發器。

## 設定 {#_setup}

`SessionAdvisors` 會以預設順序在 `ChatClient` 自行註冊的工具呼叫迴圈周圍建構這兩個 Advisor：輪次 Advisor 位於其外部 (`Ordered.HIGHEST_PRECEDENCE + 200`)，而記憶體 Advisor 位於其內部 (`HIGHEST_PRECEDENCE + 1000`)。

![工作階段 Advisor](/spring-ai/session/session-advisors-classes.svg)

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
        .asyncCompaction(true)                                    // 在傳回回覆後進行壓縮
        .sessionIdInToolContext(true)                             // 讓工作階段工具找到工作階段 ID
        .memory(memory -> memory.eventFilter(EventFilter.lastN(50)))  // 自訂記憶體 Advisor
        .build())                                                 // 一個 List<Advisor>：先是輪次，接著是記憶體
    .build();

String answer = chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

若要自行排列 Advisor 的順序，請逐一建構它們：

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

壓縮觸發器與策略必須同時設定：若只設定其中一個，呼叫 `build()` 時會擲出例外。
設定 `asyncCompaction(true)` 時，壓縮會在傳回回覆後於 Advisor 的 `Scheduler` 上執行，因此摘要策略不會增加回覆的模型呼叫延遲；呼叫者的上下文（例如安全性上下文）也會一併傳遞：包括阻塞呼叫者的 ThreadLocal，或是響應式呼叫者在 Reactor 上下文中攜帶的內容。
單一 Advisor 針對每個工作階段一次只會執行一個壓縮作業；若新的輪次寫入趕上了正在進行的壓縮，這些寫入仍會保留在檢視中，並以相同的摘要落盤，且只有另一個壓縮的邊界、或是持續超前的輪次才會使其暫停執行，直到下一個輪次。
壓縮採取盡力而為（best-effort）策略：若失敗會記錄日誌並照常傳回回覆。

設定 `sessionIdInToolContext(true)` 時，輪次 Advisor 會將工作階段 ID 放入每次呼叫的工具上下文中，以便[工作階段召回工具](./recall.md#session-recall-tool)無需在呼叫中指定 `toolContext(..)` 即可找到它。
此設定預設為關閉：若開啟，該呼叫的所有工具都能看見工作階段 ID，且 MCP 伺服器會將其作為請求元資料接收。
詳細影響請參閱[為工具提供工作階段識別碼](./recall.md#session-recall-session-id)。

::: info
記憶體 Advisor 的預設順序將其置於 `ToolCallingAdvisor` 的迴圈內部，因此每一輪都會執行一次。
這是刻意設計的：每一輪的 prompt 都會從工作階段重新建構，且只會儲存每一輪的結尾訊息與模型的回覆。
`SessionMemoryAdvisor` 屬於 `MemoryAdvisor`，因此 `ChatClient` 自行註冊的迴圈會在關閉自身歷程記錄的情況下運作，僅傳送系統 prompt 與最後的工具結果；若迴圈設定為開啟歷程記錄，則會傳送截至目前為止的輪次內容（載入的歷程記錄以此結尾），並且僅會在重疊部分之前附加更早的歷程記錄。
訊息是以內容而非識別值（identity）進行比對，因此當存儲庫未保留訊息元資料時，此檢查機制依然有效。
空白的系統訊息（迴圈用來替代沒有系統訊息的請求）不會被傳送。
:::

## 上下文索引鍵 {#session-chat-client-keys}

| 索引鍵 | 值 | 用途 |
| --- | --- | --- |
| `SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY` | `"chat_memory_conversation_id"`，等同於 `MemoryAdvisor.CONVERSATION_ID` | 呼叫所執行的工作階段。可透過 `SessionAdvisors.session(id)` 設定。若省略將擲出 `IllegalStateException`：共用預設工作階段會無預警地將不同使用者的歷程記錄合併。 |
| `SessionMemoryAdvisor.SESSION_METADATA_CONTEXT_KEY` | `"chat_memory_session_metadata"` | 包含中繼資料的 `Map<String, Object>`，供 Advisor 在首次使用建立工作階段時使用；現有工作階段會忽略此值。可透過 `.defaultAdvisors(a -> a.param(SESSION_METADATA_CONTEXT_KEY, Map.of(SessionAttributes.AGENT_NAME, "support")))` 設定一次 agent 屬性；若請求傳遞了自己的 Map，則會完全取代該預設值。 |
| `SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY` | `"chat_memory_event_filter"` | 個別請求的 `EventFilter`，會與 Advisor 的篩選器合併。 |
| `SessionMemoryAdvisor.REQUEST_EVENT_ID_CONTEXT_KEY` | `"chat_memory_request_event_id"` | 由 Advisor 設定：儲存請求結尾使用者或工具訊息的事件 ID；若未儲存則不存在。可從轉發的請求或從 `call().chatClientResponse().context()` 讀取。 |
| `SessionMemoryAdvisor.RESPONSE_EVENT_IDS_CONTEXT_KEY` | `"chat_memory_response_event_ids"` | 由 Advisor 設定於回應上：儲存回覆之助理訊息的事件 ID，為 `List<String>`，若未儲存則為空清單。 |

## 個別請求篩選器 {#session-chat-client-filter}

使用 `EVENT_FILTER_CONTEXT_KEY` 傳遞 `EventFilter`，即可在不重新設定 Advisor 的情況下縮小單次呼叫的歷程記錄範圍：

```java
String answer = chatClient.prompt()
    .user("Quick summary please")
    .advisors(a -> a
        .param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId)
        .param(SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY, EventFilter.lastN(5)))
    .call()
    .content();
```

請求的篩選器會透過 `EventFilter.merge` 與 Advisor 的篩選器合併：其型別與視窗設定優先採用請求端的設定，旗標以 OR 運算合併，且檢視一律會被合併進來。
請參閱[事件篩選 (Event Filtering)](./event-filter.md)。

## 儲存的內容 {#session-chat-client-stored}

`EventFilter` 控制哪些已儲存的事件會被載入至 prompt 中，而 `MessageFilter` 則控制哪些訊息會被儲存。
被篩選器拒絕的訊息絕不會被持久化儲存；對外發送的 prompt 則不受影響。

|  | `EventFilter`（讀取端） | `MessageFilter`（寫入端） |
| --- | --- | --- |
| 套用時機 | 在模型呼叫前載入歷程記錄時 | 附加請求訊息與回覆時 |
| 操作對象 | 已儲存的 `SessionEvent` | 即將被儲存的 `Message` |
| 被拒絕的項目 | 保留在記錄中，但在 prompt 中隱藏 | 絕不寫入 |
| 工具訊息 | 缺少對應項目的工具呼叫或結果會從 prompt 中捨棄 | 無論篩選器設定為何，一律儲存 |

```java
SessionMemoryAdvisor.builder(sessionService)
    // 絕不儲存包含 "confidential" 的訊息，但仍跳過空回覆
    .messageFilter(MessageFilter.containsText("confidential").negate().and(MessageFilter.skipEmptyMessages()))
    .build();
```

| 工廠方法 | 行為 |
| --- | --- |
| `MessageFilter.all()` | 儲存所有訊息。 |
| `MessageFilter.skipEmptyMessages()` | 跳過沒有文字、沒有工具呼叫且沒有媒體的助理訊息；此為預設值。部分模型會拒絕重放空白的助理訊息作為歷程記錄。 |
| `MessageFilter.byMessageType(types…)` | 僅儲存所列出的訊息型別。 |
| `MessageFilter.containsText(keyword)` | 僅儲存文字中包含該關鍵字的訊息（不區分大小寫）。 |

`MessageFilter` 是一個函式介面，篩選器可透過 `and()`、`or()` 和 `negate()` 進行組合。
自訂篩選器會取代預設值，因此請將其與 `skipEmptyMessages()` 組合以維持該保護機制。

無論篩選器設定為何，工具呼叫與工具結果一律會被儲存：兩者若缺少任何一方，都會產生所有供應商皆會拒絕的 prompt。
若要避免工具通訊內容進入 prompt，請改為在讀取時將其隱藏；Advisor 便會捨棄失去對應結果的工具呼叫：

```java
SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.builder().messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT)).build())
    .build();
```

## 工具呼叫完整性 {#session-chat-client-integrity}

若助理訊息中包含工具呼叫，但其後未緊接回應該呼叫的工具訊息，所有模型供應商皆會拒絕此 prompt。
Advisor 在兩端防止這種情況發生，且無需修改記錄：

- **視窗保持輪次完整。**
  `lastN` 視窗會由存儲庫自動延伸至其落點輪次的開頭，因此絕不會讀取到缺少對應結果的工具呼叫。
- **讀取防護機制。**
  載入歷程記錄後，若某個助理工具呼叫未被緊隨其後的工具訊息完全回應，該呼叫就會從 prompt 中捨棄；同樣地，未回應任何前置呼叫的工具訊息也會被捨棄。
  Advisor 會記錄 `WARN` 日誌並列出可能的原因：例如隱藏了 `TOOL` 事件的 `messageTypes` 篩選器，或是中途失敗的迴圈。
- **寫入端。**
  工具呼叫與工具結果一律會被儲存。
  在呼叫後沒有經過模型輪次即結束的迴圈本身不會儲存任何結果：例如 `returnDirect` 工具，或是超出工具呼叫上限的情況。
  此時 `SessionTurnAdvisor` 會負責儲存它們：直接傳回的結果；或者在超出上限時，儲存已執行呼叫的結果、超出上限呼叫的錯誤資訊，以及後續呼叫的備註。
- **早期輪次未結案的呼叫。**
  輪次結束時可能存在已儲存的工具呼叫卻沒有結果：迴圈在[需要確認的工具呼叫](../tools/tool-call-confirmation.md)上暫停，而使用者傳送了新訊息而非確認決定；或是迴圈在回覆儲存後發生失敗。
  當下一個輪次開始時，`SessionTurnAdvisor` 會在記錄中以 `SessionTurnAdvisor.UNANSWERED_TOOL_RESULT`（"No result was recorded for this tool call."）回應每個此類呼叫，使模型能夠看見該呼叫，且讀取防護機制也不會捨棄任何內容。
  該文字僅陳述記錄所知的事實：在失敗的迴圈之後，工具可能已經執行過。
  若請求攜帶了這些呼叫的結果（即恢復確認流程的方式），則會保留原樣不作更動。
  此寫入操作具備版本檢查機制：若有其他寫入者已先儲存了結果，則不會新增任何內容。

從記錄保存機制中衍生出以下三項限制：

- **每個工作階段一次只能有一個呼叫。**
  記錄無法標明某個輪次是否仍在執行中。
  在工具仍在執行的工作階段上發起第二個呼叫，會發現與放棄暫停後相同的未結案工具呼叫並對其進行回應；隨後真正的結果作為第二個回應送達時，會被讀取防護機制捨棄。
  此外，在同一個工作階段上並行發起的兩個呼叫會交錯混雜其訊息。
  請在應用程式中將工作階段的呼叫序列化（排隊依序執行）。
- **新輸入會關閉暫停狀態。**
  一旦接受了新訊息，處於暫停狀態的呼叫就會被自動回應結案。
  之後請勿再恢復該確認流程：其工具結果會形成第二個回應。
  若要記錄使用者拒絕了該操作，請在接受新訊息之前自行拒絕這些呼叫；請參閱[放棄的暫停 (Abandoned Pauses)](../tools/tool-call-confirmation.md#abandoned-pauses)。
- **全有或全無。**
  若請求僅帶來部分未結案呼叫的結果，整組請求會保持原樣；接著讀取防護機制會從 prompt 中捨棄該回覆以及這些結果。

## 串流與執行緒 {#_streaming_and_threads}

無論是 `call()` 還是 `stream()`，兩個 Advisor 的工作階段讀取與寫入操作皆在 `Scheduler`（預設為 `BaseAdvisor.DEFAULT_SCHEDULER`）上執行。
在串流中，回覆的聚合與壓縮操作會發佈回排程器上執行，因此不會佔用模型的串流執行緒。
串流的資料塊（chunk）不會攜帶 `RESPONSE_EVENT_IDS_CONTEXT_KEY`。