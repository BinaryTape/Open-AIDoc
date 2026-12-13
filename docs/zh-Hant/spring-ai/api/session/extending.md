# 擴充點

工作階段是一份記錄以及圍繞它的一些規則。
本頁列出了您可以在不變更 Spring AI 的情況下，基於這些規則構建的內容：您自訂的事件類型、從記錄衍生出的狀態、包覆在工作階段 advisor 周圍的 advisor、裝飾過的服務，以及您自訂的存儲。

## 自訂事件類型 {#session-extending-event-types}

事件類型是一個名稱。
`EventType.of(name)` 會為您提供一個事件類型，且每個存儲都會保存它。

```java
static final EventType AUDIT = EventType.of("ACME.AUDIT");

sessionService.appendEvent(SessionEvent.builder()
    .sessionId(sessionId)
    .type(AUDIT)
    .payload("action", "exported")
    .build());

// Every event of the type, oldest first
List<SessionEvent> audits = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(AUDIT)).build());
```

- 名稱由大寫字母、數字、`_` 和 `.` 組成，以字母開頭，且長度最多為 64 個字元。
- 請以您自訂的前綴開頭，如上面的 `ACME.`。
  Spring AI 可能會在後續版本中加入事件類型，而前綴能將您的事件類型與其區隔開來。
- 資料會放入 payload 中，這是一個以 JSON 格式儲存的 Map。
- 您自訂類型的事件不屬於對話的一部分。
  `EventFilter.active()`（工作階段 advisor 與壓縮的讀取操作）僅會選取訊息事件，因此這類事件絕不會傳送給模型，壓縮作業既不會讀取也不會涵蓋它。
- 請如上所述從完整記錄中讀取您的事件。
  動態檢視（active view）不是尋找它們的地方：帶有 `activeView(true)` 的篩選器只會傳回在最新壓縮之後附加的事件。
- 就像每個事件一樣，在工作階段存在期間，它絕不會被變更或移除。

## 將狀態作為最新事件 {#session-extending-state}

記錄是僅限附加（append-only）的，因此會變動的狀態並不是一個被更新的欄位。
它是某個類型的最新事件：誰持有該工作階段、它在等待什麼、已使用了多少資源。
讀取它只需要依類型執行一次讀取：

```java
List<SessionEvent> newest = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(CLAIM)).lastN(1).build());
```

寫入時必須確保能安全防範同時讀取相同狀態的第二個寫入者。
帶有版本的 `appendEvents` 能做到這一點：如 [樂觀並行](./concepts.md#optimistic-concurrency) 所述，僅當自讀取該版本以來記錄未曾變更時，它才會執行附加。

```java
for (int attempt = 0; attempt < 3; attempt++) {
    long version = sessionService.getEventVersion(sessionId); // (1)
    Optional<SessionEvent> current = newestClaim(sessionId); // (2)
    if (current.isPresent() && !isFree(current.get())) {
        throw new IllegalStateException("The session is taken");
    }
    SessionEvent claim = SessionEvent.builder().sessionId(sessionId).type(CLAIM).payload("owner", me).build();
    if (sessionService.appendEvents(sessionId, List.of(claim), version)) { // (3)
        return;
    }
}
throw new IllegalStateException("The session kept changing"); // (4)
```

1. 先取得版本。
2. 接著是決策所依賴的內容。
3. `false` 表示期間有另一個寫入者附加了內容：重新讀取並重新決策。
4. 限制重試次數：不斷變動的記錄不得無休止地阻塞呼叫端。

三項規則確保了其安全性：

- **僅使用經過版本檢查的 `appendEvents` 寫入狀態事件。**
  在多個使用相同版本附加的寫入者中，只有一個能成功附加。
  每個存儲都保證了這一點，存儲庫合約測試也會對此進行檢查。
  普通的 `appendEvent` 沒有檢查且總是會成功寫入，因此若有一個寫入者將其用於狀態事件，就會破壞所有寫入者的規則。
- **在外部包覆交易之外執行它。**
  當應用程式的交易管理員位於相同的 `DataSource` 時，自動設定的 `JdbcSessionRepository` 會在該管理員中執行，因此呼叫端的交易會包含在其內部進行的工作階段呼叫。
  在隔離等級為可重複讀取（repeatable read）或更高的交易中（MySQL 和 MariaDB 的預設值），讀取版本時無法看見另一個寫入者在期間提交的內容。
  如此一來，每次嘗試都會讀取到相同的舊版本並失敗，且在某些資料庫上，失敗的寫入會拋出例外狀況，而不是傳回 `false`。
- **預期任何附加操作都會推動版本前進**，而不僅僅是另一個狀態事件：包括記憶體 advisor 儲存的訊息或壓縮作業。
  這就是為什麼迴圈會再次讀取狀態，而不是在第一次遇到 `false` 時就放棄。

## 包覆在工作階段 advisor 周圍的 Advisor {#session-extending-advisors}

自訂的 advisor 會根據其他 advisor 的順序（order）來決定其位置。
數值越低的順序會在越外層執行。

| Advisor | 順序 | 執行時機 |
| --- | --- | --- |
| `SessionTurnAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 200` | 每次 `ChatClient` 呼叫執行一次，包覆在工具呼叫迴圈外。 |
| `ToolCallingAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 300` | 迴圈本身。 |
| `SessionMemoryAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 1000` | 迴圈的每輪執行一次。 |

因此，順序低於 `SessionTurnAdvisor.DEFAULT_ORDER` 的 advisor 可以看到整個輪次（包括工作階段 advisor），而順序高於迴圈的 advisor 則會在每一輪中執行。
表格列出了預設值。
若您以其他順序註冊工具呼叫迴圈，該分界線也會隨之移動，而沒有迴圈的 `ChatClient` 則沒有輪次。

`SessionContexts` 會從 advisor 上下文中讀取工作階段 advisor 所讀取的內容，讓您的 advisor 能以完全相同的方式命名並建立工作階段：

```java
public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
    String sessionId = SessionContexts.sessionId(request.context()); // (1)
    sessionService.findOrCreate(SessionContexts.createRequest(sessionId, request.context())); // (2)
    // ... before the turn
    ChatClientResponse response = chain.nextCall(request);
    // ... after the turn
    return response;
}
```

1. 呼叫的工作階段 ID；當呼叫沒有工作階段 ID 時會拋出 `IllegalStateException`。
2. 在 `SessionTurnAdvisor` 之前執行的 advisor 會自行建立帶有相同元資料的工作階段。

這是阻塞路徑。
在 `adviseStream` 中，輪次結束後的工作屬於傳回的 Flux，例如在 `doOnComplete` 中：放置在 `chain.nextStream(request)` 之後的程式碼會在組裝 Flux 時執行，也就是在輪次開始之前。

上下文鍵是 `SessionMemoryAdvisor` 的常數：工作階段 ID、工作階段元資料，以及記憶體 advisor 為請求和回覆所儲存的事件 ID，詳見 [上下文鍵](./chat-client.md#session-chat-client-keys) 所列。

## 裝飾服務 {#session-extending-service}

`SessionService` 是一個介面，工作階段 advisor 會接受一個該介面的執行個體。
裝飾器可為每次讀取和寫入加入橫切關注點（例如授權）。
使用 Spring Boot 時，宣告一個 `SessionServiceDecorator` Bean：

```java
@Bean
SessionServiceDecorator authorizingSessionService() {
    return sessionService -> new AuthorizingSessionService(sessionService);
}
```

- **裝飾器僅適用於自動設定的服務。**
  當上下文僅包含一個由 JDBC starter 提供的 `SessionRepository` Bean 時，Spring AI 會建立該服務。
  您自訂的 `SessionService` Bean 會取代它，而您在 `InMemorySessionRepository` 上手動建立的服務也是如此：裝飾器不會套用至這兩者，因此您必須自行包裝此類服務。
- **最後一個裝飾器是最外層的。**
  裝飾器會依據 Bean 的順序套用：第一個裝飾器包裝服務本身，後續的每個裝飾器則包裝前一個結果。
  因此呼叫會先經過最後一個裝飾器。
  若某個裝飾器必須先於其他裝飾器進行檢查，請賦予其最低的優先順序（lowest precedence）。

## 自訂存儲 {#session-extending-repository}

[實作存儲庫](./jdbc.md#session-jdbc-custom) 說明了 `SessionRepository` 的合約。
`spring-ai-test` 中的 `AbstractSessionRepositoryContractTests` 會對其進行檢查：將其子類別化並傳回您的存儲庫。
該測試包含本頁中存儲必須遵守的規則：自訂事件類型可順利通過存儲，最長長度的名稱亦同；依類型讀取會傳回該類型的事件；以及在多個使用相同版本附加的寫入者中，恰好只有一個能成功附加。