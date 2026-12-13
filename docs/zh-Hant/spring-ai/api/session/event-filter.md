# 事件篩選

`EventFilter` 用於選取 `SessionService.getEvents(id, filter)` 回傳的內容：整個記錄或作用中檢視、哪些事件與訊息類型、是否包含合成摘要事件，以及視窗範圍。
它是一個讀取端篩選器：被排除的事件仍會保留在記錄中，僅不會出現在結果中。

## 捷徑 {#_shortcuts}

```java
// 記錄中的每個事件，包含邊界與被涵蓋的事件
sessionService.getEvents(id, EventFilter.all());

// 作用中檢視的訊息事件：上下文視窗
sessionService.getEvents(id, EventFilter.active());

// 最新的 20 個事件，並延伸至該視窗所落入的回合起點
sessionService.getEvents(id, EventFilter.lastN(20));
```

## Builder {#_builder}

```java
EventFilter filter = EventFilter.builder()
    .activeView(true)                                         // 使用檢視而非完整記錄
    .messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT))
    .eventTypes(Set.of(EventType.MESSAGE))                   // 任何類型，包含自訂類型
    .excludeSynthetic(true)                                   // 排除摘要事件
    .lastN(50)                                                // 視窗：最新的 50 個相符項目，完整回合
    .build();

EventFilter again = filter.toBuilder().lastN(10).build();
```

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `activeView` | `boolean` | 當為 `true` 時，篩選器會套用至最新壓縮邊界所定義的作用中檢視（依序為釘選事件、摘要與保留事件，接著是之後附加的所有內容），而非整個記錄。`EventFilter.active()` 會設定此項目。 |
| `messageTypes` | `Set<MessageType>` | 僅保留攜帶這些類型訊息的事件。空集合表示不設限制。 |
| `eventTypes` | `Set<EventType>` | 僅保留這些類型的事件，包含應用程式自訂的類型（如 `EventType.of("MY_APP.PROGRESS")`）。空集合表示所有類型。`EventFilter.active()` 會設定為 `MESSAGE`。 |
| `excludeSynthetic` | `boolean` | 當為 `true` 時，會排除壓縮所寫入的合成事件。 |
| `window` | `EventFilter.Window` | 預設為 `Window.ALL`，或由 builder 的 `lastN(n)` 設定的 `Window.last(n)`；`n` 必須為正數。 |

準則會最先套用，檢視次之，視窗最後套用至相符的事件。

![讀取請求的處理流程](/spring-ai/session/session-event-filter-activity.svg)

## 視窗保持回合完整 {#session-event-filter-turns}

`lastN` 視窗是一個下限值。
當其中最舊的事件不是[回合起點](./concepts.md#session-concepts-turn)時，視窗會往前延伸至其前方最近的回合起點，因此結果絕不會以問題被截斷的助手回覆、缺少工具呼叫的工具結果，或是缺少 shadow prompt 的摘要開頭。
因此，工具呼叫絕不會在缺少對應結果的情況下被回傳，且從該視窗建構的提示詞亦能被每個模型提供者所接受。

```text
log:          U1 A1 U2 A2[tool call] T2[result] A2'
lastN(2):     U2 A2[tool call] T2[result] A2'      從 "T2 A2'" 延伸至回合起點
lastN(5):     U1 A1 U2 A2[tool call] T2[result] A2'
```

該延伸範圍以一個回合為限，且在無法套用時會略過：若視窗落入第一個回合之前的事件序言中，或是 `messageTypes` 篩選器隱藏了使用者訊息，則會回傳原始視窗。
大於記錄範圍的視窗則會回傳完整記錄。

對於以清單形式保留的記錄，`EventFilter.apply(events)` 是整個讀取操作的參考實作；JDBC 存儲庫會將準則與視窗下推至 SQL 執行，並在落入回合中間時透過一次有界的額外查詢來延伸視窗。

## 合併篩選器 {#_merging_filters}

`EventFilter.merge(other)` 可結合兩個篩選器：另一個篩選器的類型與視窗會取代當前篩選器的設定，但 `Window.ALL` 會保留原本的視窗，且兩個旗標會進行 OR 運算，以便任一方皆可選擇啟用。
`SessionMemoryAdvisor` 會透過此方式將[單一請求篩選器](./chat-client.md#session-chat-client-filter)合併至本身的篩選器之上，並且一律合併 `EventFilter.active()`，以確保提示詞絕不會看到壓縮所涵蓋的事件。

```java
EventFilter merged = EventFilter.lastN(50).merge(EventFilter.lastN(5));
// merged.window() == Window.last(5)：請求層級的視窗優先

EventFilter view = EventFilter.lastN(50).merge(EventFilter.active());
// 保留原本視窗，並帶入檢視旗標與 MESSAGE 類型
```

## 儲存的內容 {#_what_is_stored}

`EventFilter` 決定讀取時回傳的內容。
最一開始儲存了哪些內容則是由寫入端決定：`SessionMemoryAdvisor` 上的 `MessageFilter` 會決定哪些訊息會被持久化儲存；請參閱[儲存的內容](./chat-client.md#session-chat-client-stored)。