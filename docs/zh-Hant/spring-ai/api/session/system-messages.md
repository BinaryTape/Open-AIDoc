# 系統訊息

系統訊息會指示模型該如何運作：其人設、規則以及輸出格式。
工作階段將其視為**配置**而非對話的一部分，本頁面將說明各部分工作分別歸屬於誰。

簡而言之：

- **避免將系統訊息放入工作階段中。**
  請在每次從程式碼發出請求時提供系統提示詞，並將個別工作階段的設定保留在 `Session.metadata` 中。
  如此一來，工作階段就只會保存對話內容。
- **此程式庫預設強制執行此規則。**
  `DefaultSessionService` 會拒絕儲存 `SystemMessage`，除非啟用了 `allowSystemMessages`。
  若啟用該選項，**則以最後儲存的系統訊息為準**：它將做為該工作階段的系統提示詞，而先前的系統訊息會被取代，並在後續的壓實（compaction）進行切割時移出檢視。
- **整合層**僅會使用最後儲存的系統訊息、將系統訊息置於首位、捨棄完全重複的內容，且不會在工具呼叫迴圈中重複傳送歷程記錄。
  `SessionMemoryAdvisor` 已為 `ChatClient` 實作了此邏輯；任何其他整合則必須自行實作。

## 對話還是配置？ {#_conversation_or_configuration}

對話是參與者之間互動交流的記錄，包括：使用者、助手以及助手呼叫的工具。
每一筆記錄都是參與者在特定時間點所說的話或所執行的操作，而且其先後順序至關重要。
該記錄正是工作階段所儲存、篩選和壓實的內容。

系統訊息通常是由其他人編寫的：即部署 Agent 的開發人員。
有幾個特徵將其標記為配置：

- **不同的作者。** 沒有任何對話參與者會說出這段話；它來自於程式碼或範本。
- **不同的生命週期。** 它會隨著應用程式進行版本控制與部署，並同時套用至所有工作階段；而對話記錄條目屬於單一工作階段，且永遠不會變更。
- **沒有具實質意義的順序位置。** 「一律用法語回答」在第 1 輪與在第 50 輪時代表著相同的含義。
- **模型 API 將其視為獨立的輸入。** Anthropic 的 `system` 參數、Gemini 的 `system_instruction` 以及 OpenAI 的 `instructions` 均獨立於訊息清單之外。

在記憶體架構中，將配置當作對話儲存會導致眾所皆知的問題：當應用程式變更提示詞後，舊提示詞就會過期失效；若每次請求也同時傳送提示詞，就會產生重複；提示詞可能會在修剪或摘要時被清除；而在歷程記錄內重寫提示詞則會破壞提示詞快取（Prompt Caching）。
因此，大多數對話記憶體架構會在每次請求時重新傳送系統提示詞，並將其排除在已儲存的歷程記錄之外；工作階段也是針對相同的做法而設計的。

然而，並非所有指示都屬於配置。
有些指示發生在特定的時間點，其先後順序非常重要：例如「使用者剛剛升級為高級會員」、「你現在已被轉接給計費專員」。
這些都屬於對話內容：請將它們作為使用者訊息傳送，或是作為應用程式本身的事件傳送，並讓它們與其所屬的輪次一起進行壓實。

## 程式庫負責的工作 {#_what_the_library_does}

這些規則適用於所有整合，因為 `SessionService`、各個存儲庫以及壓實策略均實作了這些規則。

**它只儲存你附加的內容，且預設不儲存系統訊息。**
此程式庫絕不會自行建立或插入系統訊息：記錄中僅包含整合層傳遞給 `appendEvent` 或 `appendMessage` 的訊息。
`DefaultSessionService` 會拒絕包裝了 `SystemMessage` 的事件，並擲出 `IllegalArgumentException` 以說明替代方案。
這能攔截自訂整合中常見的錯誤：在每一輪中附加完整的提示詞（包括系統提示詞）。
只有 `DefaultSessionService` 會強制執行此規則；自訂的 `SessionService` 或直接存取 `SessionRepository` 則不會進行此項檢查。

**它傳回的是檢視，而非記錄本身。**
`getActiveMessages(id)` 與 `getEvents(id, EventFilter.active())` 會在第一次壓實之前依照記錄順序傳回檢視；壓實之後，檢視會以固定置頂的最新系統訊息為開頭，接著是摘要，最後是保留的事件及後續事件。
讀取操作不會對系統訊息進行重複資料刪除；該工作由整合層負責。

**壓實：以最後儲存的系統訊息為準。**
若有儲存系統訊息，則最新的系統訊息即為該工作階段的系統提示詞；儲存新的系統訊息將會取代前一個，因此它必須包含完整的預期內容。
壓實作業會將其固定在檢視的首位，絕不會遮蔽或摘要它，也不會佔用事件或輪次視窗的槽位；由於它是連同對話一起傳送的，因此 Token 預算會扣除其所佔用的 Token。
先前的系統訊息將被取代：下一次進行切割的壓實作業會將它們覆蓋（無論它們位於何處，即使在保留的視窗內），且絕不會對它們進行摘要。
最多只會有一個儲存的系統訊息處於作用中狀態，因此即使整合層每輪都儲存一個系統訊息，檢視的大小也不會因而膨脹。

## 整合層負責的工作 {#_what_the_integration_does}

負責建置傳送給模型的提示詞之元件，必須承擔以下步驟：

1. **在每次請求時提供系統提示詞**，可透過程式碼提供或從 `Session.metadata` 呈現；請勿將其附加至工作階段中。
2. **僅載入作用中的檢視**：使用 `getActiveMessages(id)` 或 `getEvents(id, EventFilter.active())`。
3. **僅使用從載入的歷程記錄中最後儲存的系統訊息**，並將系統訊息置於最前面：若系統訊息不在開頭，許多模型會拒絕或忽略它。
4. **捨棄完全重複的項目**，例如同時隨請求提供的已儲存系統訊息；請勿合併或重寫文字，以便提示詞在位元組層級保持穩定，以利提示詞快取。
5. **僅持久化對話內容**：使用者訊息、模型的回覆，以及工具呼叫與結果。
6. **在工具呼叫迴圈中**，請勿將已儲存的歷程記錄重複新增至已經包含該歷程記錄的提示詞中。
7. 當觸發條件滿足時，在對話輪次結束後**執行壓實**。

`SessionMemoryAdvisor` 已為 `ChatClient` 實作了上述所有步驟。

![記憶體 Advisor 如何建置提示詞](/spring-ai/session/session-prompt-assembly-activity.svg)

系統提示詞來自 `defaultSystem` 或 `.system(…)`，且永遠不會被持久化儲存；在已儲存的系統訊息中，Advisor 僅會傳送最新的一筆、將所有 `SystemMessage` 置於首位、完全重複的內容僅傳送一次，並且在工具迴圈內僅會在該輪提示詞尚未包含歷程記錄時才於開頭附加歷程記錄。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultSystem("You are a helpful travel assistant. Answer concisely in {language}.")
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

// 在每次請求時從 Session.metadata 呈現工作階段設定；
// 每個請求的 .system(s -> s.text(...)) 會取代預設的系統文字，因此只需傳遞參數
String answer = chatClient.prompt()
    .system(s -> s.param("language", session.metadata().get("language")))
    .user(question)
    .advisors(SessionAdvisors.session(session.id()))
    .call()
    .content();
```

直接基於工作階段服務建置的 Agent（無論是使用自己的迴圈還是其他架構），都需要自行實作這些步驟：讀取 `getEvents(id, EventFilter.active())`、若存在非合成的 `SYSTEM` 事件則取最新的一筆作為已儲存的提示詞、將系統訊息置於開頭並依文字去除重複項目、附加對話訊息、呼叫模型，最後僅持久化使用者訊息與回覆。

## 何時適合儲存系統訊息 {#_when_storing_a_system_message_is_acceptable}

針對無法在每次請求時由程式碼提供指示的情況（例如工作階段由某個服務建立，但由另一個不知道其設定的服務繼續執行），本系統支援儲存系統訊息。
由於預設為停用，因此必須先予以啟用：

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(sessionRepository)
    .allowSystemMessages(true)
    .build();
```

或者，使用自動配置：`spring.ai.session.allow-system-messages=true`。
接著儲存該工作階段的系統提示詞；在儲存新的提示詞之前，它將一直保持作用狀態並受到保護而不被壓實：

```java
sessionService.appendMessage(session.id(), new SystemMessage("Answer in French."));
// 稍後：以最後一個為準，前一個將被取代
sessionService.appendMessage(session.id(), new SystemMessage("Answer in German."));
```

請注意其權衡取捨：當你的程式碼變更時，它不會隨之變更；其 Token 會在每次請求時傳送並計入 Token 預算中；此外，自訂迴圈仍必須自行選取最新的系統訊息、將其置於首位並捨棄重複項。