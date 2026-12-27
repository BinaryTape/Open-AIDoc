# 系統訊息 (System Messages)

系統訊息用於指示模型應如何運作：其人設、規則、輸出格式。
工作階段將其視為**設定**，而非對話的一部分，本頁面將說明各部分的工作應由誰負責。

簡而言之：

- **讓系統訊息保持在工作階段之外。**
  在每次請求中從你的程式碼提供系統提示詞，並將每個工作階段的設定保留在 `Session.metadata` 中。
  這樣工作階段就只會儲存對話內容。
- **此程式庫預設強制執行此規則。**
  除非啟用了 `allowSystemMessages`，否則 `DefaultSessionService` 會拒絕儲存 `SystemMessage`。
  如果啟用該設定，**則以最新儲存的系統訊息為準**：它是該工作階段的系統提示詞，較早的訊息會被取代，並在後續壓縮裁剪時移出檢視。
- **整合**僅使用最新儲存的系統訊息、將系統訊息置於首位、捨棄完全重複的項目，且不會在工具迴圈內重新傳送歷程記錄。
  `SessionMemoryAdvisor` 為 `ChatClient` 實現了這一點；任何其他整合都必須自行處理。

## 對話還是設定？ {#_conversation_or_configuration}

對話是其參與者之間交流的記錄：使用者、助理，以及助理呼叫的工具。
每個項目都是參與者在某個時間點所說或所做的事情，而且其位置至關重要。
該記錄即為工作階段所儲存、篩選與壓縮的內容。

系統訊息通常由其他人撰寫：部署代理程式的開發人員。
有幾點特徵將其標記為設定：

- **不同的作者。** 沒有任何參與者說過這句話；它來自程式碼或範本。
- **不同的生命週期。** 它是與應用程式一起進行版本控制和部署的，並同時套用至每個工作階段；對話項目屬於單一工作階段且永不變更。
- **無有意義的位置。** 「一律用法語回答」在第 1 輪與在第 50 輪時代表的意思完全相同。
- **模型 API 將其視為獨立的輸入。** Anthropic 的 `system` 參數、Gemini 的 `system_instruction` 和 OpenAI 的 `instructions` 均位於訊息清單之外。

在記憶體架構中將設定儲存為對話會引發眾所皆知的問題：應用程式變更提示詞後，提示詞會過期；若每個請求也同時傳送該提示詞，則會重複；它可能會被裁切或摘要掉；在歷程記錄內重寫它會破壞提示詞快取。
因此，大多數對話記憶架構會在每個請求上重新傳送系統提示詞，並將其保留在已儲存的歷程記錄之外，工作階段也是針對相同方法而設計的。

不過，並非每條指令都是設定。
有些指令發生在特定時間點，且其位置很重要：「使用者剛剛升級為進階版」、「你現在已轉接給帳務專員」。
這些屬於對話：將它們作為使用者訊息發送，或作為應用程式本身的事件發送，並讓它們與所屬的輪次一起進行壓縮。

## 此程式庫的作用 {#_what_the_library_does}

這些規則適用於每個整合，因為 `SessionService`、存儲庫和壓縮策略均實作了這些規則。

**它只儲存你附加的內容，且預設不儲存系統訊息。**
此程式庫絕不會建立或注入系統訊息：日誌中完全只保留整合傳遞給 `appendEvent` 或 `appendMessage` 的訊息。
`DefaultSessionService` 會拒絕包裝了 `SystemMessage` 的事件，並擲出說明替代方案的 `IllegalArgumentException`。
這能捕捉到自訂整合中的常見錯誤：在每個輪次附加完整的提示詞，包含系統提示詞。
只有 `DefaultSessionService` 會強制執行該規則；自訂的 `SessionService` 或直接存取 `SessionRepository` 則不會進行檢查。

**它傳回的是檢視，而非日誌。**
在第一次壓縮之前，`getActiveMessages(id)` 和 `getEvents(id, EventFilter.active())` 會按日誌順序傳回檢視；在一次壓縮之後，檢視開頭會是釘選的最新系統訊息，接著是摘要，然後是保留的事件和後續事件。
讀取作業不會消除系統訊息的重複項；這交由整合處理。

**壓縮：以最新儲存的系統訊息為準。**
如果儲存了系統訊息，最新的訊息就是該工作階段的系統提示詞；儲存新的系統訊息將會取代前一個，因此它必須包含完整的預期內容。
壓縮會將其釘選在檢視的最前面，絕不覆蓋或摘要它，也不為其分配事件或輪次視窗的槽位；Token 預算會扣除其 Token，因為它是隨對話一起傳送的。
較早的訊息將被取代：下一次進行裁剪的壓縮無論它們位於何處（即使在保留視窗內）都會將其覆蓋，且絕不對其進行摘要。
最多只有一個已儲存的系統訊息處於作用中狀態，因此每輪儲存一個系統訊息的整合不會導致檢視擴大。

## 整合的作用 {#_what_the_integration_does}

負責建置傳送至模型的提示詞的元件擁有以下步驟的處理權：

1. **在每個請求中提供系統提示詞**，從程式碼提供或從 `Session.metadata` 呈現；不要將其附加至工作階段中。
2. **僅載入作用中的檢視**：`getActiveMessages(id)` 或 `getEvents(id, EventFilter.active())`。
3. 從載入的歷程記錄中**僅使用最新儲存的系統訊息**，並將系統訊息放在最前面：若系統訊息不在開頭，許多模型會拒絕或忽略它。
4. **捨棄完全重複的項目**，例如隨請求一同提供的已儲存系統訊息；不要合併或重寫文字，以便讓提示詞保持位元組層級的穩定，以利提示詞快取。
5. **僅保留對話**：使用者訊息、模型回覆，以及工具呼叫和結果。
6. **在工具呼叫迴圈中**，不要將已儲存的歷程記錄加入至已包含該記錄的提示詞中。
7. 當觸發條件達成時，在一個輪次後**進行壓縮**。

`SessionMemoryAdvisor` 為 `ChatClient` 實作了所有這些步驟。

![記憶體顧問如何建置提示詞](/spring-ai/session/session-prompt-assembly-activity.svg)

系統提示詞來自 `defaultSystem` 或 `.system(…)` 且絕不會被保留；在已儲存的系統訊息中，顧問僅傳送最新的一則訊息，將每個 `SystemMessage` 置於首位，僅傳送一次完全重複的項目，並且在工具迴圈內僅在提示詞尚未包含的輪次前置歷程記錄。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultSystem("You are a helpful travel assistant. Answer concisely in {language}.")
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

// 每次請求時從 Session.metadata 呈現工作階段設定；每次請求的
// .system(s -> s.text(...)) 將替換預設的系統文字，因此只需傳遞參數
String answer = chatClient.prompt()
    .system(s -> s.param("language", session.metadata().get("language")))
    .user(question)
    .advisors(SessionAdvisors.session(session.id()))
    .call()
    .content();
```

直接建立在工作階段服務之上、擁有自己迴圈或其他架構的代理程式，會自行實作這些步驟：讀取 `getEvents(id, EventFilter.active())`、如果有已儲存的提示詞，取最新非合成的 `SYSTEM` 事件作為已儲存的提示詞、將系統訊息置於首位並根據文字去重、附加對話訊息、呼叫模型，且只保留使用者訊息和回覆。

## 何時適合儲存系統訊息 {#_when_storing_a_system_message_is_acceptable}

儲存功能支援指令無法在每次請求時由程式碼提供的案例，例如當工作階段由一個服務建立，並由另一個不知道其設定的服務繼續執行時。
首先啟用它，因為它預設為停用：

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(sessionRepository)
    .allowSystemMessages(true)
    .build();
```

或者，使用自動組態：`spring.ai.session.allow-system-messages=true`。
然後儲存工作階段的系統提示詞；它會維持作用中狀態並受到保護免於壓縮，直到儲存新的提示詞為止：

```java
sessionService.appendMessage(session.id(), new SystemMessage("Answer in French."));
// 稍後：以最新的一則為準，前一則會被取代
sessionService.appendMessage(session.id(), new SystemMessage("Answer in German."));
```

請記住其取捨：當你的程式碼變更時它不會跟著改變，其 Token 會在每次請求時傳送並計入 Token 預算中，且自訂迴圈仍必須挑選最新的一則、將其放在最前面並捨棄重複項。