---
title: "工作階段概念"
---

# 工作階段概念 {#_title}

有四個概念描述了一段對話是如何儲存與讀取的：工作階段（Session）、其事件（Events）、它們所構成的輪次（Turns），以及模型所見到的記錄檢視（View）。

![核心工作階段型別](/spring-ai/session/session-core-classes.svg)

## Session {#session-concepts-session}

`Session` 是一段連續對話的識別項（identity）。
它是一個僅持有元資料的不可變值；事件會分開儲存，並視需要隨選讀取。

| 欄位 | 說明 |
| --- | --- |
| `id` | 工作階段的識別碼：請求所提供的識別碼，或是隨機 UUID。 |
| `createdAt` | 工作階段的建立時間。 |
| `expiresAt` | 工作階段的過期時間。由服務建立的工作階段一律具有過期時間：請求的 `timeToLive`，或服務預設的 60 天。直接建構的 `Session` 則沒有，因此永不過期，除非其建構器（builder）有設定。 |
| `metadata` | 任意元資料：擁有者、代理屬性（agent attributes）、標籤，以及應用程式所新增的任何內容。 |

工作階段沒有 owner 欄位。
它屬於誰是其元資料中的一個屬性，採用 Spring Session 的 principal-name 索引形式：每個儲存區都會為 `SessionAttributes.PRINCIPAL_NAME` 建立索引，因此 `findByMetadata(SessionAttributes.PRINCIPAL_NAME, "alice")` 可以列出該使用者的工作階段。
`SessionAttributes.AGENT_NAME`、`AGENT_VERSION` 與 `AGENT_MODEL` 標記了該工作階段執行的代理，用於清單顯示與 UI；`SessionAttributes.agentName(session)` 則可將它們讀取回來。

```java
Session session = sessionService.create(CreateSessionRequest.builder()
    .id("session-abc")                       // optional: a random UUID otherwise
    .timeToLive(Duration.ofDays(7))          // optional: the service's default otherwise
    .metadata(SessionAttributes.PRINCIPAL_NAME, "alice")
    .metadata(SessionAttributes.AGENT_NAME, "support")
    .build());
```

針對已被佔用的識別碼呼叫 `create` 會擲出 `SessionAlreadyExistsException`，且既有的工作階段會保持不變：兩個呼叫方並行建立同一個識別碼時，會得到一個工作階段和一個例外狀況，因此第二個呼叫方可以讀取第一個呼叫方所建立的內容。

## SessionEvent {#session-concepts-event}

`SessionEvent` 是一個帶有 `EventType` 的不可變值。
`MESSAGE` 事件封裝了一個 Spring AI 的 `Message`，且僅補充訊息特意省略的內容：識別項、所有權、順序以及架構旗標。
所有其他事件型別則在同一個記錄中記錄執行階段狀態，並將資料保存在 `payload` 映射（map）中，而不是訊息中。

| 欄位 | 說明 |
| --- | --- |
| `id` | 事件的識別項，預設為隨機 UUID。事件識別碼跨工作階段唯一。 |
| `sessionId` | 事件所屬的工作階段。 |
| `timestamp` | 記錄事件的時間，預設為 `Instant.now()`。 |
| `type` | 事件記錄的內容；對話訊息預設為 `MESSAGE`。 |
| `message` | `MESSAGE` 事件的 Spring AI 訊息。對沒有訊息的事件呼叫 `getMessage()` 會擲出例外；請先使用 `hasMessage()` 進行測試。 |
| `payload` | 非訊息事件的 JSON 可序列化資料；訊息事件為空。 |
| `metadata` | 架構旗標（如 `METADATA_SYNTHETIC`、`METADATA_COMPACTION_SOURCE` 和 `METADATA_COMPACTION_ID`），以及應用程式所新增的任何內容。 |

事件一旦附加後就永遠不會變更。
壓縮（Compaction）不會標記或移動它：它會附加一個 `COMPACTION` 事件，藉此定義從那時起的檢視（參見[使用中檢視](#session-concepts-view)）。

```java
// A message event, timestamped now
SessionEvent event = SessionEvent.builder()
    .sessionId(sessionId)
    .message(new UserMessage("Hello"))
    .build();

// With metadata and a deterministic timestamp
SessionEvent custom = SessionEvent.builder()
    .sessionId(sessionId)
    .timestamp(Instant.parse("2026-06-01T12:00:00Z"))
    .message(new AssistantMessage("Response"))
    .metadata("model", "gpt-5.4-mini")
    .build();

// An event of the application's own: no message, a payload instead
SessionEvent progress = SessionEvent.builder()
    .sessionId(sessionId)
    .type(EventType.of("MY_APP.PROGRESS"))
    .payload("step", "research")
    .build();
```

### 事件型別 {#_event_types}

`EventType` 是開放的：型別即為其名稱。
已知的型別有 `MESSAGE`（對話訊息）和 `COMPACTION`（壓縮邊界，其 payload 為 `CompactionBoundary`）。
應用程式可以使用 `EventType.of("MY_APP.PROGRESS")` 定義自己的型別：大寫字母、數字、底線和點號，最多 64 個字元。
每個儲存區都會保留該名稱，依型別篩選可適用於其中任何一種；只有 `MESSAGE` 事件會參與提示詞組裝與壓縮。

`EventType.canCarryMessage()` 指示該型別的事件是否包含訊息。
`SessionService.getMessages()` 和 `getActiveMessages()` 會略過不含訊息的事件。

### 訊息型別 {#_message_types}

| 訊息 | 合成 (Synthetic) | 意義 | 壓縮 (Compaction) |
| --- | --- | --- | --- |
| `UserMessage` | 否 | 真實的使用者輸入；開啟一個輪次 | 與其輪次一同涵蓋 |
| `AssistantMessage` | 否 | 代理的回覆，包含或不包含工具呼叫 | 與其輪次一同涵蓋，絕不與其工具結果分離 |
| `ToolResponseMessage` | 否 | 工具的輸出 | 與其輪次一同涵蓋 |
| `SystemMessage` | 否 | 儲存的系統提示詞：屬於設定而非對話；儲存為選擇性加入（opt-in） | 最新的系統提示詞會被固定在檢視的最前端，較早的會被涵蓋；絕不會被摘要。請參閱 [系統訊息](./system-messages.md) |
| `UserMessage` | 是 | 開啟摘要輪次的陰影提示詞（shadow prompt） | 由純視窗固定；被下一個摘要取代並涵蓋 |
| `AssistantMessage` | 是 | 結束摘要輪次的摘要 | 同上；其文字會作為先前的摘要傳送給下一個摘要 |

由壓縮所寫入的事件，其 `SessionEvent.isSynthetic()` 為 `true`；`EventFilter.excludeSynthetic(true)` 在讀取時會隱藏這些事件。

## 輪次 {#session-concepts-turn}

輪次（turn）是對話的最小不可部分完成單元（atomic unit）：一個使用者訊息，加上直到下一個使用者訊息之前的所有內容，亦即助理回覆、工具呼叫與工具結果。
這也是[聊天記憶](../chat-memory.md)逐出（evict）的基本單元，相當於一次包含其工具回合（rounds）的 `ChatClient` 呼叫；其中一次模型呼叫即為一個回合。

```text
Turn 1: [USER "What is Spring AI?"]  [ASSISTANT "Spring AI is..."]
Turn 2: [USER "Can it use tools?"]   [ASSISTANT (tool call)]  [TOOL result]  [ASSISTANT "Yes, ..."]
Turn 3: [USER "Show me an example"]  [ASSISTANT "Here is..."]
```

依輪次而非訊息數量進行處理，可避免壓縮將工具呼叫與其結果拆散，或是避免在涵蓋回覆的同時卻保留了觸發該回覆的問題。
讀取作業也遵循相同的規則：`lastN` 視窗會向後延伸至其落入之輪次的起點（`SessionEvent.isTurnStart()` 會標記使用者訊息），因此從視窗建構的提示詞也絕不會從輪次中途開始。
`CompactionRequest.currentTurnCount()` 計算非合成的使用者訊息數量，因此摘要輪次的陰影提示詞不會虛增 `TurnCountTrigger` 所見的計數。

## 使用中檢視 {#session-concepts-view}

記錄是僅能附加（append-only）的：事件一旦附加後就永遠不會被編輯、移動或標記。
隨時間改變的是**檢視**（view），亦即傳送給模型的那部分記錄。
壓縮會附加一個 `COMPACTION` 邊界事件，該事件透過識別碼指定檢視起始的事件：固定事件（最新的儲存系統訊息，以及對於純視窗而言的較早摘要）、代表已被涵蓋內容的摘要事件，以及保留的近期事件。
邊界之後附加的所有內容也都在檢視中；邊界之前的所有其他內容則被**涵蓋**（covered）。

![事件的生命週期](/spring-ai/session/session-event-lifecycle.svg)

- **在檢視中：** 上下文視窗（context window）的一部分。
- **已涵蓋：** 最新的邊界未指定它：舊輪次、被較新系統訊息取代的已儲存系統訊息，或被較新摘要取代的摘要。
  較後的邊界永遠只會指定來自其所壓縮之檢視中的事件，因此已涵蓋的事件會保持涵蓋狀態。
  它會保留在記錄中，`EventFilter.all()` 仍可讀取它。
- **已清除：** 僅在整個工作階段透過 `delete` 或 `deleteExpiredSessions` 刪除時才會發生。
  壓縮絕不會刪除。

檢視是一種投影（projection）。
使用 `EventFilter.active()` 進行讀取會依序傳回最新邊界所指定的事件，後面接著自那時起附加的所有內容；`CompactionBoundary.project(log)` 是其參考實作。
檢視即為對話：邊界指定訊息事件，因此在它之前記錄的其他型別事件不在檢視中，而在它之後記錄的則會在檢視中。
若要讀取執行階段狀態，請從記錄中透過 `eventTypes` 讀取，而不透過檢視。

## SessionService {#session-concepts-service}

`SessionService` 是應用程式和 Advisor 所使用的 API；`DefaultSessionService` 在 `SessionRepository` 之上實作了它。
工作階段從建立到清理，可由任何整合、您自己的迴圈或 `ChatClient` Advisor 驅動：

![工作階段從建立到清理](/spring-ai/session/session-lifecycle-sequence.svg)

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .defaultTimeToLive(Duration.ofDays(30))    // 60 days by default
    .allowSystemMessages(false)                // the default; see System Messages
    .build();

// 1. Create
Session session = sessionService.create(CreateSessionRequest.builder().build());

// 2. Append events; the shorthand wraps a Message in a SessionEvent
sessionService.appendMessage(session.id(), new UserMessage("What is Spring AI?"));
sessionService.appendMessage(session.id(), new AssistantMessage("Spring AI is..."));

// 3. The active view, as messages for a prompt
List<Message> history = sessionService.getActiveMessages(session.id());

// 4. The whole log, as events
List<SessionEvent> log = sessionService.getEvents(session.id(), EventFilter.all());

// 5. Compact when a trigger fires
sessionService.compact(session.id(), new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

// 6. Delete one session, or every expired one from a scheduler
sessionService.delete(session.id());
int removed = sessionService.deleteExpiredSessions(Instant.now());
```

| 方法 | 說明 |
| --- | --- |
| `create(CreateSessionRequest)` | 使用請求的識別碼、存留時間（time to live）與元資料建立工作階段。若識別碼已被佔用則擲出 `SessionAlreadyExistsException`。 |
| `findOrCreate(CreateSessionRequest)` | 取得具有請求識別碼的工作階段；若不存在則根據請求建立。在首次並行使用時是安全的：以儲存的工作階段為準。 |
| `findById(id)` | 工作階段，若不存在則為 `null`。 |
| `findByMetadata(name, value)` | 其元資料在索引鍵下包含該值的工作階段，由舊到新排序。 |
| `appendEvent(event)`, `appendMessage(id, message)` | 將事件附加到記錄中。除非設定了 `allowSystemMessages(true)`，否則 `SystemMessage` 會被拒絕。 |
| `appendEvents(id, events, expectedVersion)`, `getEventVersion(id)` | 僅當記錄的版本仍為讀取時的版本時，才一次附加多個事件；若版本已變更則傳回 `false`。版本在每次附加新事件時以及每次批次成功時都會遞增。請參閱[開放式並行控制](#optimistic-concurrency)。 |
| `getEvents(id, filter)`, `getEvents(id)` | [篩選器](./event-filter.md)所選取的事件，依記錄順序排列；若未指定篩選器則傳回整個記錄。 |
| `getMessages(id)`, `getActiveMessages(id)` | 整個記錄或使用中檢視的訊息。 |
| `searchEvents(id, query)` | 關鍵字搜尋在整個記錄中找到的訊息事件，一次一頁；請參閱[召回](./recall.md)。 |
| `compact(id, trigger, strategy)` | 評估使用中檢視上的觸發條件，並在觸發時執行策略並記錄結果。請參閱[壓縮](./compaction.md)。 |
| `delete(id)` | 刪除工作階段及其事件。沒有標記刪除（tombstone）。 |
| `deleteExpiredSessions(before)` | 刪除在該時間點之前過期的所有工作階段及其事件，並傳回計數。工作階段不會自動清除：請從排程器中呼叫它。 |

### 冪等附加 {#_idempotent_appends}

針對已認可的識別碼重試 `appendEvent` 屬於無操作（no-op），不會產生錯誤或重複項目，也不會遞增記錄的版本。
`InMemorySessionRepository` 會檢查工作階段的事件中是否已存在該識別碼；`JdbcSessionRepository` 則會在插入前先行查詢。
在 JDBC 儲存區中，事件識別碼是整個事件資料表的主鍵，因此重複使用屬於另一個工作階段的識別碼會擲出 `IllegalStateException`，而不會被視為重放（replay）。
預設的識別碼是隨機 UUID，因此只有在呼叫方自行提供識別碼時才會受到影響。

### 開放式並行控制 {#optimistic-concurrency}

`SessionRepository.getEventVersion(sessionId)` 是一個計數器，在每次附加新事件以及每次成功的 `appendEvents` 呼叫時都會遞增。
這兩者在 `SessionService` 上也同樣具備且含義相同，因此建構於記錄之上的任何組件都可以像壓縮一樣進行寫入：讀取版本、讀取寫入所相依的內容，接著執行 `appendEvents(sessionId, events, expectedVersion)`，若傳回 `false` 則重新讀取。
`DefaultSessionService.compact` 會讀取它，接著讀取最新的邊界，然後讀取檢視，根據策略的結果建構邊界與摘要事件，並將版本傳遞給 `appendEvents(sessionId, events, expectedVersion)`。
當在此期間有另一個寫入者變更了記錄時，比較並交換（compare-and-swap）會傳回 `false`。
如果出現了較新的邊界，則此結果會被捨棄：因為它是建立在已不存在的檢視之上。
如果是附加操作，則結果會重新定基（rebase）：自讀取檢視以來附加的事件會逐字加入保留的末尾，相同的摘要依然有效，且寫入作業最多重試兩次。
因此附加操作不會浪費摘要，壓縮絕不會涵蓋模型即將看到的內容，只有在工作階段持續搶先寫入時才會使其退讓，直到下一輪處理。

### 排序 {#_ordering}

事件依插入順序傳回，而非依掛鐘時間戳記（wall-clock timestamp）。
JDBC 存儲庫為此維護了一個單調遞增的 `seq` 欄位，因此壓縮所寫入並帶有壓縮時間戳記的摘要事件，會座落在邊界所放置的位置。