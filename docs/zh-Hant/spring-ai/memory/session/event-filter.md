# 事件篩選

`EventFilter` 用於選取 `SessionService.getEvents(id, filter)` 所傳回的內容：完整記錄或現用檢視、哪些事件與訊息類型、是否包含合成的摘要事件，以及視窗。
這是一個讀取端篩選器：被排除的事件仍會保留在記錄中，僅是不會包含在傳回結果內。

## 捷徑 {#_shortcuts}

```java
// 記錄中的每個事件，包含邊界與被涵蓋的事件
sessionService.getEvents(id, EventFilter.all());

// 現用檢視的訊息事件：上下文視窗
sessionService.getEvents(id, EventFilter.active());

// 最新的 20 個事件，擴展至視窗所在輪次的開頭
sessionService.getEvents(id, EventFilter.lastN(20));
```

## Builder {#_builder}

```java
EventFilter filter = EventFilter.builder()
    .activeView(true)                                         // 使用檢視而非完整記錄
    .messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT))
    .eventTypes(Set.of(EventType.MESSAGE))                   // 任何類型，包含自訂類型
    .excludeSynthetic(true)                                   // 不包含摘要事件
    .lastN(50)                                                // 視窗：最新的 50 個相符項，完整的輪次
    .build();

EventFilter again = filter.toBuilder().lastN(10).build();
```

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `activeView` | `boolean` | 設為 `true` 時，篩選器會套用至最新壓縮邊界所定義的現用檢視，優先包含釘選事件、摘要及保留的事件，接著是後續附加的所有內容，而非整個記錄。`EventFilter.active()` 會設定此項。 |
| `messageTypes` | `Set<MessageType>` | 僅保留攜帶這些類型訊息的事件。空集合表示不設限制。 |
| `eventTypes` | `Set<EventType>` | 僅保留這些類型的事件，包含應用程式自訂的類型（`EventType.of("MY_APP.PROGRESS")`）。空集合表示包含所有類型。`EventFilter.active()` 會設定為 `MESSAGE`。 |
| `excludeSynthetic` | `boolean` | 設為 `true` 時，壓縮所寫入的合成事件會被排除。 |
| `window` | `EventFilter.Window` | `Window.ALL`（預設值），或由 builder 的 `lastN(n)` 所設定的 `Window.last(n)`；`n` 必須為正數。 |

檢視會最先套用，接著是條件準則，最後才對相符的事件套用視窗。

![How a read is answered](/spring-ai/session/session-event-filter-activity.svg)

## 視窗保持輪次完整 {#session-event-filter-turns}

`lastN` 視窗是一個下限值。
當其最舊的事件不是[輪次開頭](./concepts.md#session-concepts-turn)時，視窗會往前延伸至其前最近的輪次開頭，因此結果絕不會以問題被截斷的助手回覆、缺少工具呼叫的工具結果，或是缺少影子提示（shadow prompt）的摘要開始。
因此，絕不會傳回缺少結果的工具呼叫，且從該視窗建構出的提示詞是所有提供者都能接受的。

```text
log:          U1 A1 U2 A2[tool call] T2[result] A2'
lastN(2):     U2 A2[tool call] T2[result] A2'      從 "T2 A2'" 擴展至輪次開頭
lastN(5):     U1 A1 U2 A2[tool call] T2[result] A2'
```

該擴展以一個輪次為限，且在無法套用時會略過：若視窗落在第一個輪次之前的序言事件中，或是 `messageTypes` 篩選器隱藏了使用者訊息，則會直接傳回原本的視窗。
若視窗大於記錄的大小，則傳回完整記錄。

對於以清單形式保留的記錄，`EventFilter.apply(events)` 是完整讀取操作的參考實作；JDBC 存儲庫會將準則和視窗下推至 SQL，並在視窗落在輪次中間時，使用一次有範圍限制的額外查詢來擴展視窗。

## 合併篩選器 {#_merging_filters}

`EventFilter.merge(other)` 會合併兩個篩選器：另一個篩選器的類型與視窗會取代此篩選器的設定，但 `Window.ALL` 不會變更既有視窗，且兩個旗標會進行 OR 運算，因此任一方皆可選擇啟用。
`SessionMemoryAdvisor` 以此方式將[單一請求的篩選器](./chat-client.md#session-chat-client-filter)與其本身的篩選器合併，並且一律合併 `EventFilter.active()`，讓提示詞絕不會讀取到被壓縮所涵蓋的事件。

```java
EventFilter merged = EventFilter.lastN(50).merge(EventFilter.lastN(5));
// merged.window() == Window.last(5)：請求層級的視窗優先

EventFilter view = EventFilter.lastN(50).merge(EventFilter.active());
// 視窗保持不變，並套用 view 旗標與 MESSAGE 類型
```

## 儲存的內容 {#_what_is_stored}

`EventFilter` 決定讀取時傳回的內容。
最一開始儲存了哪些內容則是由寫入端決定：`SessionMemoryAdvisor` 上的 `MessageFilter` 決定了哪些訊息會被持久化保存；請參閱[儲存的內容](./chat-client.md#session-chat-client-stored)。