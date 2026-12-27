# 擴充點

工作階段（Session）是一份記錄（Log）以及圍繞其建立的若干規則。
本頁列出您可以在不變更 Spring AI 的前提下，基於這些規則所構建的內容：自訂的事件類型、衍生自記錄的狀態、環繞在工作階段 Advisor 外圍的 Advisor、經裝飾的服務，以及自訂的儲存庫。

::: tip 社群：Spring AI Session Extensions
[Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) 是一個由社群維護的專案，完全建立在這些擴充點之上。
其 [輪次狀態 (turn status)](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/turn-status/) 使用了自訂的事件類型、以最新事件呈現的狀態，以及具有版本檢查的附加操作；其 [輪次 Advisor (turn advisors)](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/) 則環繞在工作階段 Advisor 的外層。
:::

## 自訂事件類型 {#session-extending-event-types}

事件類型本質上是一個名稱。
`EventType.of(name)` 能為您建立一個事件類型，且所有儲存庫都會保留它。

```java
static final EventType AUDIT = EventType.of("ACME.AUDIT");

sessionService.appendEvent(SessionEvent.builder()
    .sessionId(sessionId)
    .type(AUDIT)
    .payload("action", "exported")
    .build());

// 該類型的所有事件，最舊的排在最前面
List<SessionEvent> audits = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(AUDIT)).build());
```

- 名稱由大寫英文字母、數字、`_` 與 `.` 組成，必須以字母開頭，長度上限為 64 個字元。
- 請以自訂的前綴開頭，如上例中的 `ACME.`。
  Spring AI 可能會在後續版本中加入新的事件類型，前綴能避免您的類型與其發生衝突。
- 資料存放在承載資料（payload）中，這是一個以 JSON 格式儲存的 Map。
- 自訂類型的事件不屬於對話內容的一部分。
  `EventFilter.active()`（即工作階段 Advisor 與壓縮作業所使用的讀取過濾條件）僅選取訊息事件，因此這類事件絕不會傳送給模型，壓縮作業也不會讀取或涵蓋它們。
- 請如上例所示，從完整記錄中讀取您的事件。
  現用檢視（active view）並非尋找這些事件的地方：設定了 `activeView(true)` 的篩選器僅會傳回在最新一次壓縮之後附加的事件。
- 與所有事件一樣，只要工作階段存在，它就絕不會被修改或移除。

## 以最新事件表示狀態 {#session-extending-state}

記錄是僅限追加（append-only）的，因此變動的狀態並不是一個直接被更新的欄位。
它是某個類型的最新事件：誰持有該工作階段、它在等待什麼、已使用了多少額度等。
讀取狀態只需依類型進行一次讀取：

```java
List<SessionEvent> newest = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(CLAIM)).lastN(1).build());
```

寫入時必須確保能防止第二個寫入者在同一時間讀取到相同的狀態。
帶有版本的 `appendEvents` 可以做到這點：如同[樂觀並行](./concepts.md#optimistic-concurrency)所述，只有在讀取該版本之後記錄未曾變更的情況下，它才會進行附加。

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
2. 接著讀取決策所依賴的內容。
3. `false` 表示期間有其他寫入者附加了事件：請重新讀取並重新決策。
4. 限制重試次數：持續變動的記錄不得無休止地卡住呼叫者。

以下三項規則可確保此操作的安全性：

- **僅透過帶有版本檢查的 `appendEvents` 寫入狀態事件。**
  在多個使用相同版本附加事件的寫入者中，有且僅有一個能附加成功。
  每個儲存庫都保證這一點，存儲庫合約測試也會對此進行檢查。
  普通的 `appendEvent` 沒有檢查機制且一律會寫入成功，因此若有任一寫入者將其用於狀態事件，就會破壞所有寫入者的規則。
- **請在外圍交易之外執行。**
  自動設定的 `JdbcSessionRepository` 在應用程式的交易管理器位於同一個 `DataSource` 上時，會在該交易管理器中執行，因此呼叫者的交易會包含在其內部進行的工作階段呼叫。
  在隔離等級為可重複讀（repeatable read）或更高的交易內（MySQL 與 MariaDB 的預設值），版本讀取將無法看見其他寫入者在此期間已提交的內容。
  如此一來，每次嘗試都會讀到相同的舊版本並導致失敗，而在某些資料庫上，寫入失敗時會擲出例外，而非傳回 `false`。
- **隨時預期任何附加操作都會推進版本**，而不僅僅是另一個狀態事件：記憶體 Advisor 儲存的訊息或是壓縮操作皆是如此。
  這就是迴圈為何會重新讀取狀態，而不是在第一次收到 `false` 時就放棄的原因。

## 環繞在工作階段 Advisor 外層的 Advisor {#session-extending-advisors}

自訂 Advisor 的執行位置取決於其他 Advisor 的順序（order）。
數值較小的順序會在較外層執行。

| Advisor | 順序 (Order) | 執行時機 |
| --- | --- | --- |
| `SessionTurnAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 200` | 每次 `ChatClient` 呼叫執行一次，環繞在工具呼叫迴圈外層。 |
| `ToolCallingAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 300` | 工具呼叫迴圈本身。 |
| `SessionMemoryAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 1000` | 工具呼叫迴圈的每一輪執行一次。 |

因此，順序小於 `SessionTurnAdvisor.DEFAULT_ORDER` 的 Advisor 會看見整個輪次（包括工作階段 Advisor），而順序高於迴圈的 Advisor 則會在每一輪中執行。
表格中列出的是預設值。
若您以其他順序註冊工具呼叫迴圈，該分界線也會隨之移動；而沒有迴圈的 `ChatClient` 則不存在輪次區分。

`SessionContexts` 會從 Advisor 上下文中讀取工作階段 Advisor 所讀取的內容，讓您的 Advisor 能以完全相同的方式命名並建立工作階段：

```java
public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
    String sessionId = SessionContexts.sessionId(request.context()); // (1)
    sessionService.findOrCreate(SessionContexts.createRequest(sessionId, request.context())); // (2)
    // ... 輪次執行前
    ChatClientResponse response = chain.nextCall(request);
    // ... 輪次執行後
    return response;
}
```

1. 該呼叫的工作階段識別碼（session id）；當呼叫缺少此識別碼時會擲出 `IllegalStateException`。
2. 在 `SessionTurnAdvisor` 之前執行的 Advisor 會自行建立具有相同元資料的工作階段。

這是阻塞式的執行路徑。
在 `adviseStream` 中，輪次執行後的工作屬於傳回的 Flux 內，例如放在 `doOnComplete` 中：放置在 `chain.nextStream(request)` 之後的程式碼會在 Flux 組裝時執行，此時仍處於輪次執行前。

上下文金鑰是 `SessionMemoryAdvisor` 的常數：工作階段識別碼、工作階段元資料，以及記憶體 Advisor 為請求與回覆所儲存的事件識別碼，詳見[上下文金鑰](./chat-client.md#session-chat-client-keys)列表。

## 裝飾服務 {#session-extending-service}

`SessionService` 是一個介面，工作階段 Advisor 會接收一個實作。
裝飾器可以在每次讀取與寫入時加入橫切關注點（例如授權）。
在 Spring Boot 中，您可以宣告一個 `SessionServiceDecorator` Bean：

```java
@Bean
SessionServiceDecorator authorizingSessionService() {
    return sessionService -> new AuthorizingSessionService(sessionService);
}
```

- **裝飾器僅適用於自動設定的服務。**
  當上下文僅包含一個 `SessionRepository` Bean（由 JDBC starter 提供）時，Spring AI 會建立該服務。
  自訂的 `SessionService` Bean 會取代它，而在 `InMemorySessionRepository` 上手動構建的服務也是如此：裝飾器不會套用至這兩者，因此您必須自行包裝此類服務。
- **最後一個裝飾器位於最外層。**
  裝飾器依照 Bean 順序套用：第一個裝飾器包裝服務本身，後續每個裝飾器則包裝前一個結果。
  因此，呼叫會最先經過最後一個裝飾器。
  若有裝飾器必須在其他裝飾器之前進行檢查，請為其設定最低的優先級數值（最高執行優先度）。

## 自訂儲存庫 {#session-extending-repository}

[實作存儲庫](../../integrations/stores/session-jdbc.md#session-jdbc-custom)說明了 `SessionRepository` 的協定（contract）。
`spring-ai-test` 中的 `AbstractSessionRepositoryContractTests` 負責驗證此協定：繼承該類別並傳回您的存儲庫即可。
該測試所涵蓋的項目包括本頁中儲存庫必須遵守的規則：自訂事件類型可順利寫入儲存庫並讀出（包括最長長度的名稱）；依類型讀取能正確傳回該類型的事件；以及當多個寫入者以相同版本進行附加時，有且僅有一個能成功附加。