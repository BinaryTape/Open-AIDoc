---
title: "工作階段概念"
---

# 工作階段概念 {#_title}

四個概念描述了一次對話如何被儲存與讀取：工作階段 (session)、其事件 (event)、它們所構成的輪次 (turn)，以及模型所看到的記錄檢視 (view)。

![核心工作階段型別](/spring-ai/session/session-core-classes.svg)

## Session {#session-concepts-session}

`Session` 是一段連續對話的識別身分。
它是一個僅持有元資料的不可變值；事件會分開儲存並依需求讀取。

| 欄位 | 說明 |
| --- | --- |
| `id` | 工作階段的識別碼：來自請求的識別碼，或隨機生成的 UUID。 |
| `createdAt` | 工作階段的建立時間。 |
| `expiresAt` | 工作階段的過期時間。由服務建立的工作階段一律具備過期時間：來自請求的 `timeToLive`，或是服務預設的 60 天。直接建構的 `Session` 則沒有過期時間，因此除非其 builder 有進行設定，否則永不過期。 |
| `metadata` | 任意的元資料：擁有者、Agent 屬性、標籤，以及應用程式所新增的任何內容。 |

工作階段沒有 owner 欄位。
它屬於誰是其元資料中的一個屬性，形式採用 Spring Session 的 principal-name 索引：每個存儲庫都會對 `SessionAttributes.PRINCIPAL_NAME` 建立索引，因此 `findByMetadata(SessionAttributes.PRINCIPAL_NAME, "alice")` 可列出使用者的工作階段。
`SessionAttributes.AGENT_NAME`、`AGENT_VERSION` 與 `AGENT_MODEL` 用於標記工作階段所執行的 Agent，供清單顯示與 UI 使用；`SessionAttributes.agentName(session)` 則可將其讀回。

```java
Session session = sessionService.create(CreateSessionRequest.builder()
    .id("session-abc")                       // 選填：否則為隨機 UUID
    .timeToLive(Duration.ofDays(7))          // 選填：否則採用服務預設值
    .metadata(SessionAttributes.PRINCIPAL_NAME, "alice")
    .metadata(SessionAttributes.AGENT_NAME, "support")
    .build());
```

若針對已被佔用的 ID 呼叫 `create`，將拋出 `SessionAlreadyExistsException`，且現有的工作階段不會受到任何更動：兩個同時以相同 ID 進行建立的呼叫者，會分別得到一個工作階段與一個例外狀況，因此第二個呼叫者可以讀取第一個呼叫者所建立的內容。

## SessionEvent {#session-concepts-event}

`SessionEvent` 是一個帶有 `EventType` 的不可變值。
`MESSAGE` 事件封裝了 Spring AI 的 `Message`，並僅補充了訊息刻意省略的內容：身分標識、擁有權、順序以及架構旗標。
其他所有事件型別都在同一個記錄中記錄執行階段狀態，並將其資料攜帶於 `payload` Map 中而非訊息內。

| 欄位 | 說明 |
| --- | --- |
| `id` | 事件的識別碼，預設為隨機 UUID。事件 ID 跨工作階段具唯一性。 |
| `sessionId` | 該事件所屬的工作階段。 |
| `timestamp` | 事件被記錄的時間，預設為 `Instant.now()`。 |
| `type` | 事件所記錄的內容；對話訊息預設為 `MESSAGE`。 |
| `message` | `MESSAGE` 事件的 Spring AI 訊息。對不含訊息的事件呼叫 `getMessage()` 會拋出例外；請先以 `hasMessage()` 測試。 |
| `payload` | 非訊息事件的可 JSON 序列化資料；訊息事件此欄為空。 |
| `metadata` | 架構旗標，例如 `METADATA_SYNTHETIC`、`METADATA_COMPACTION_SOURCE` 和 `METADATA_COMPACTION_ID`，以及應用程式新增的任何內容。 |

事件一旦附加便不再變更。
壓縮（Compaction）不會標記或移動它：而是附加一個 `COMPACTION` 事件來定義從那時起的檢視（請參閱[作用中檢視](#session-concepts-view)）。

```java
// 訊息事件，時間戳記為當前時間
SessionEvent event = SessionEvent.builder()
    .sessionId(sessionId)
    .message(new UserMessage("Hello"))
    .build();

// 包含元資料與確定性時間戳記
SessionEvent custom = SessionEvent.builder()
    .sessionId(sessionId)
    .timestamp(Instant.parse("2026-06-01T12:00:00Z"))
    .message(new AssistantMessage("Response"))
    .metadata("model", "gpt-5")
    .build();

// 應用程式自訂的事件：沒有訊息，改用 payload
SessionEvent progress = SessionEvent.builder()
    .sessionId(sessionId)
    .type(EventType.of("MY_APP.PROGRESS"))
    .payload("step", "research")
    .build();
```

### Event types {#_event_types}

`EventType` 是開放的：型別即為其名稱。
知名的內建型別為 `MESSAGE`（對話訊息）與 `COMPACTION`（壓縮邊界，其 payload 為 `CompactionBoundary`）。
應用程式可透過 `EventType.of("MY_APP.PROGRESS")` 定義專屬型別：大寫字母、數字、底線與句點，長度最多 64 個字元。
每個存儲庫都會保留此名稱，且依型別篩選對任何型別均有效；僅有 `MESSAGE` 事件會參與提示詞組裝與壓縮。

`EventType.canCarryMessage()` 表示該型別的事件是否可攜帶訊息。
`SessionService.getMessages()` 與 `getActiveMessages()` 會略過不含訊息的事件。

### Message types {#_message_types}

| 訊息 | 合成 (Synthetic) | 含意 | 壓縮 (Compaction) |
| --- | --- | --- | --- |
| `UserMessage` | 否 | 真實的使用者輸入；開啟一個輪次 | 與其所屬輪次一同被涵蓋覆蓋 |
| `AssistantMessage` | 否 | Agent 的回覆，可能包含或不包含工具呼叫 | 與其所屬輪次一同被涵蓋覆蓋，絕不與其工具結果分離 |
| `ToolResponseMessage` | 否 | 工具的輸出 | 與其所屬輪次一同被涵蓋覆蓋 |
| `SystemMessage` | 否 | 儲存的系統提示詞：屬於組態而非對話；是否儲存採自由選擇 (opt-in) | 最新的一筆會固定置頂在檢視中，先前的會被涵蓋覆蓋；絕不會被摘要。請參閱 [系統訊息](./system-messages.md) |
| `UserMessage` | 是 | 開啟摘要輪次的影子提示詞 (shadow prompt) | 由純視窗固定；被下一筆摘要取代並涵蓋覆蓋 |
| `AssistantMessage` | 是 | 結束摘要輪次的摘要內容 | 同上；其文字會作為先前的摘要傳遞給下一筆摘要 |

`SessionEvent.isSynthetic()` 對壓縮所寫入的事件為 `true`；`EventFilter.excludeSynthetic(true)` 會在讀取時隱藏它們。

## Turn {#session-concepts-turn}

輪次（Turn）是對話的最小不可分割單元：包含一則使用者訊息，以及直到下一則使用者訊息前的所有內容，亦即助理回覆、工具呼叫與工具結果。
這也是[交談記憶](../chat-memory.md)進行逐出淘汰的單位，並等同於一次包含工具往返輪次的 `ChatClient` 呼叫總和；其中單次模型呼叫為一個 round（回合）。

```text
Turn 1: [USER "What is Spring AI?"]  [ASSISTANT "Spring AI is..."]
Turn 2: [USER "Can it use tools?"]   [ASSISTANT (tool call)]  [TOOL result]  [ASSISTANT "Yes, ..."]
Turn 3: [USER "Show me an example"]  [ASSISTANT "Here is..."]
```

以輪次而非訊息數量為單位進行操作，可避免壓縮過程拆散工具呼叫與其對應的結果，或避免覆蓋回覆卻保留引發該回覆的問題。
讀取也遵循相同規則：`lastN` 視窗會向後延伸至其所落入輪次的開頭（`SessionEvent.isTurnStart()` 會標記使用者訊息），因此從視窗構建的提示詞絕不會從輪次中途開始。
`CompactionRequest.currentTurnCount()` 僅計算非合成的使用者訊息，因此摘要輪次的影子提示詞不會灌水 `TurnCountTrigger` 所見的計數。

## The active view {#session-concepts-view}

記錄採用僅能附加 (append-only) 的方式：事件一旦附加便不再編輯、移動或標記。
隨著時間變化的部分是**檢視 (view)**，即記錄中傳送給模型的部分。
壓縮會附加一個 `COMPACTION` 邊界事件，並依 ID 指定檢視的起始事件：固定事件（最新儲存的系統訊息，若是純視窗則是先前的摘要）、代表被涵蓋覆蓋內容的摘要事件，以及保留的近期事件。
在該邊界之後附加的所有內容也都會包含在檢視中；在此之前未被指定的其餘內容則全數被**涵蓋覆蓋 (covered)**。

![事件的生命週期](/spring-ai/session/session-event-lifecycle.svg)

- **在檢視中 (In the view)：** 上下文視窗的一部分。
- **已涵蓋覆蓋 (Covered)：** 最新邊界未指名的內容：舊輪次、被更新系統訊息取代的舊系統訊息，或是被新摘要取代的摘要。
  後續的邊界只會指名其所壓縮之檢視中的事件，因此已涵蓋覆蓋的事件將維持涵蓋覆蓋狀態。
  它仍保留在記錄中，透過 `EventFilter.all()` 依然可以讀取。
- **已移除 (Gone)：** 僅在透過 `delete` 或 `deleteExpiredSessions` 刪除整個工作階段時才會移除。
  壓縮絕不會執行刪除。

檢視是一種投影 (projection)。
使用 `EventFilter.active()` 進行讀取時，會依序回傳最新邊界所指名的事件，接著是自那時起附加的所有內容；`CompactionBoundary.project(log)` 即為其參考實作。
檢視即代表當前對話：邊界指名訊息事件，因此在其之前記錄的其他型別事件不會出現在檢視中，而在其之後記錄的事件則會包含在內。
若要讀取執行階段狀態，請直接從記錄讀取，並搭配 `eventTypes`，且不經過檢視。

## SessionService {#session-concepts-service}

`SessionService` 是應用程式與 Advisors 所使用的 API；`DefaultSessionService` 則在 `SessionRepository` 之上實作了此介面。
從建立到清除的工作階段生命週期，可由任何整合、您自訂的迴圈或 `ChatClient` advisors 驅動：

![工作階段從建立到清除的流程](/spring-ai/session/session-lifecycle-sequence.svg)

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .defaultTimeToLive(Duration.ofDays(30))    // 預設為 60 天
    .allowSystemMessages(false)                // 預設值；請參閱系統訊息 (System Messages)
    .build();

// 1. 建立
Session session = sessionService.create(CreateSessionRequest.builder().build());

// 2. 附加事件；簡寫語法會將 Message 包裝在 SessionEvent 中
sessionService.appendMessage(session.id(), new UserMessage("What is Spring AI?"));
sessionService.appendMessage(session.id(), new AssistantMessage("Spring AI is..."));

// 3. 作用中檢視，作為提示詞所需的訊息
List<Message> history = sessionService.getActiveMessages(session.id());

// 4. 完整的記錄，以事件呈現
List<SessionEvent> log = sessionService.getEvents(session.id(), EventFilter.all());

// 5. 當觸發條件滿足時執行壓縮
sessionService.compact(session.id(), new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

// 6. 刪除單一工作階段，或由排程器刪除所有過期的工作階段
sessionService.delete(session.id());
int removed = sessionService.deleteExpiredSessions(Instant.now());
```

| 方法 | 說明 |
| --- | --- |
| `create(CreateSessionRequest)` | 根據請求中的 ID、存活時間與元資料建立工作階段。若 ID 已被使用則拋出 `SessionAlreadyExistsException`。 |
| `findOrCreate(CreateSessionRequest)` | 取得該請求 ID 對應的工作階段，若不存在則根據請求建立。支援並行首次呼叫的安全機制：以已儲存的工作階段為準。 |
| `findById(id)` | 取得工作階段，若不存在則為 `null`。 |
| `findByMetadata(name, value)` | 依已建立索引的索引鍵尋找元資料包含該值的工作階段，由舊到新排序。 |
| `appendEvent(event)`, `appendMessage(id, message)` | 將事件附加至記錄中。除非設定 `allowSystemMessages(true)`，否則將拒絕 `SystemMessage`。 |
| `appendEvents(id, events, expectedVersion)`, `getEventVersion(id)` | 一次附加多個事件，僅當記錄版本仍與先前讀取的版本一致時才執行；若版本已變更則回傳 `false`。記錄版本在每次附加新事件以及每次批次附加成功時遞增。請參閱[樂觀並行](#optimistic-concurrency)。 |
| `getEvents(id, filter)`, `getEvents(id)` | 取得由[篩選器](./event-filter.md)所選取的事件（依記錄順序）；未指定篩選器時則取得完整記錄。 |
| `getMessages(id)`, `getActiveMessages(id)` | 取得完整記錄或作用中檢視的訊息。 |
| `searchEvents(id, query)` | 透過關鍵字搜尋在完整記錄中尋找訊息事件，一次一頁；請參閱[召回](./recall.md)。 |
| `compact(id, trigger, strategy)` | 在作用中檢視上評估觸發器，觸發時執行策略並記錄結果。請參閱[壓縮](./compaction.md)。 |
| `delete(id)` | 刪除工作階段及其事件。不留標記標記 (tombstone)。 |
| `deleteExpiredSessions(before)` | 刪除在指定時間點之前過期的所有工作階段及其事件，並回傳計數。工作階段不會自動清除：請從排程器中呼叫此方法。 |

### Idempotent appends {#_idempotent_appends}

針對已認可提交的 ID 重試呼叫 `appendEvent` 屬於無操作 (no-op)，不會引發錯誤亦不會產生重複項目，且不會遞增記錄版本。
`InMemorySessionRepository` 會檢查工作階段的事件中是否已存在該 ID；`JdbcSessionRepository` 則會在插入前先查詢。
在 JDBC 存儲庫中，事件 ID 是整個事件資料表的主鍵 (primary key)，因此重複使用屬於其他工作階段的 ID 會拋出 `IllegalStateException`，而不會被視為重放操作。
預設的 ID 為隨機 UUID，因此這僅在呼叫者自行提供 ID 時才會有影響。

### Optimistic concurrency {#optimistic-concurrency}

`SessionRepository.getEventVersion(sessionId)` 是一個計數器，每次附加新事件以及每次 `appendEvents` 呼叫成功時都會遞增。
兩者在 `SessionService` 上亦有對應方法，具備相同語意，因此任何建構於記錄之上的功能都能以如同壓縮的方式寫入：讀取版本、讀取寫入所相依的內容，接著執行 `appendEvents(sessionId, events, expectedVersion)`，若回傳 `false` 則重新讀取。
`DefaultSessionService.compact` 會先讀取版本，接著讀取最新邊界，再讀取檢視，根據策略的結果建構邊界與摘要事件，並將版本傳遞給 `appendEvents(sessionId, events, expectedVersion)`。
當有另一個寫入者在中間變更了記錄時，此比較並交換 (compare-and-swap) 操作將回傳 `false`。
若有更新的邊界寫入，本次結果將會被捨棄：因為它是基於一個已失效的檢視所產生。
若變更是附加事件，結果將會重新定基 (rebase)：自檢視讀取以來附加的事件會逐字加入保留的末端，相同的摘要依然有效，且寫入作業將進行重試（最多兩次）。
因此，附加操作不會浪費摘要的計算成果，壓縮也絕不會覆蓋模型即將看到的內容，只有在工作階段持續搶先寫入的情況下，才會暫停等待下一次處理。

### Ordering {#_ordering}

事件會以插入順序回傳，而非依據時鐘時間戳記。
JDBC 儲存庫為此維護了一個單調遞增的 `seq` 欄位，因此壓縮所寫入並標有壓縮時間的摘要事件，會正確地座落在邊界所放置的位置。