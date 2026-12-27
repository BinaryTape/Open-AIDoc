# 工具呼叫確認 (Tool Call Confirmation)

有些工具不應該僅因為模型提出請求就直接執行。
預訂航班、刪除檔案或傳送電子郵件等操作，通常需要先經過人員核准。
Spring AI 允許你將此類工具標記為需要確認。
當模型呼叫此類工具時，工具呼叫迴圈會*暫停*：該次回覆中的所有工具呼叫都不會執行，且該回覆會連同等待決策的呼叫一起返回給你的應用程式。
你的應用程式會向人員展示這些呼叫，依據人員的決定執行該回覆的呼叫，並附帶結果繼續對話。

迴圈在等待期間不會保留任何狀態。
暫停只是一個普通的回應，而恢復也只是一個普通的請求。
這使得該功能在架構端保持無狀態，並且只要你的應用程式保留對話，就能在重啟後繼續運作。

::: info
工具呼叫確認自 Spring AI 2.1.0 起提供。
:::

## 運作原理 {#how-it-works}

確認檢查位於 `ToolCallingManager` 中，該組建負責執行工具呼叫。
該管理器的每個呼叫方都會獲得此功能，包括 `ToolCallingAdvisor` 迴圈、自訂迴圈以及[使用者控制的執行](./loop.md#user-controlled-tool-execution)。

1. 模型回覆一個或多個工具呼叫。
2. 在執行回覆中的任何呼叫之前，管理器會詢問其 `ToolCallConfirmationPolicy` 哪些呼叫需要確認。
3. 如果有任何呼叫需要確認，管理器會拋出 `ToolCallConfirmationRequiredException`，且該回覆中的任何內容都不會執行。
4. `ToolCallingAdvisor` 捕捉該例外狀況，並將回覆傳回給呼叫方，在回應元資料中列出等待決策的呼叫金鑰 (key)。
   金鑰通常是該呼叫的 id。
5. 你的應用程式會為該回覆的每個工具呼叫收集一個 `ToolCallDecision`：允許執行，或附帶訊息予以拒絕。
6. 你的應用程式透過 `ToolCallingManager.executeToolCalls(prompt, reply, decisions)` 並根據這些決策執行該回覆的呼叫。
   獲允許的呼叫會執行，而被拒絕的呼叫則會以決策中的訊息回覆模型，而不會執行。
7. 你的應用程式將工具結果作為下一個請求傳送給模型，對話繼續進行。

## 標記需要確認的工具 {#marking-tools}

使用預設策略時，當工具的元資料如此宣告時，該工具就需要確認。
對於 `@Tool` 方法，設定 `requiresConfirmation`：

```java
class BookingTools {

    @Tool(description = "Book a flight", requiresConfirmation = true)
    String bookFlight(String flightNumber) {
        return bookingService.book(flightNumber);
    }

    @Tool(description = "Get the status of a flight")
    String flightStatus(String flightNumber) {
        return bookingService.status(flightNumber);
    }

}
```

對於以程式設計方式定義的工具，在 `ToolMetadata` 上進行設定：

```java
ToolCallback bookFlight = FunctionToolCallback.builder("bookFlight", bookingService::book)
    .description("Book a flight")
    .inputType(BookingRequest.class)
    .toolMetadata(ToolMetadata.builder().requiresConfirmation(true).build())
    .build();
```

`flightStatus` 的呼叫會如常執行。
如果某次回覆同時請求 `flightStatus` 與 `bookFlight`，則整個回覆都會暫停，以便人員在其中任何呼叫執行前對該回覆做出決定。

## 確認策略 {#confirmation-policy}

`ToolCallConfirmationPolicy` 決定哪些呼叫需要確認。
它會檢視工具呼叫（包含其名稱與引數），以及該呼叫即將執行的工具的元資料。

| 策略 | 需要確認的呼叫 |
| --- | --- |
| `ToolCallConfirmationPolicy.fromToolMetadata()` | 標記為 `requiresConfirmation` 的工具呼叫。這是預設值。 |
| `ToolCallConfirmationPolicy.forTools("bookFlight", "cancelBooking")` | 指定名稱工具的呼叫，無論其元資料如何宣告。適用於你未擁有的工具（例如 MCP 工具）。 |
| `ToolCallConfirmationPolicy.none()` | 無任何呼叫需要確認。 |
| `policy.or(other)` | 任一策略指定的呼叫。 |

由於該策略是一個函式介面，因此它也可以檢查引數：

```java
ToolCallConfirmationPolicy expensiveTransfers = (toolCall, toolMetadata) ->
        toolCall.name().equals("transferMoney") && amountOf(toolCall.arguments()) > 1_000;
```

在 `ToolCallingManager` 上設定該策略，並將該管理器傳遞給工具呼叫 advisor：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallConfirmationPolicy(ToolCallConfirmationPolicy.fromToolMetadata()
        .or(ToolCallConfirmationPolicy.forTools("deleteFile")))
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(ToolCallingAdvisor.builder().toolCallingManager(toolCallingManager).build())
    .defaultTools(new BookingTools())
    .build();
```

恢復執行時，使用相同的管理器來執行決策。

### Spring Boot {#spring-boot}

自動設定的 `ToolCallingManager` 預設會遵循 `requiresConfirmation` 旗標。
`ChatClient` 與 Tool Search Tool 自動設定都使用該管理器，你的應用程式在恢復執行時也可以透過插入該管理器來使用它。

透過屬性指定其他工具的名稱，例如你無法加入註解的工具（如 MCP 工具）：

```properties
spring.ai.tools.confirmation.tools=deleteFile,transferMoney
```

請使用模型看到的名稱（包含任何前綴），因為不符合任何工具的名稱不會產生任何作用。

對於需要檢查呼叫本身的規則，宣告 `ToolCallConfirmationPolicy` Bean：

```java
@Bean
ToolCallConfirmationPolicy largeTransfers() {
    return (toolCall, toolMetadata) -> toolCall.name().equals("transferMoney")
            && amountOf(toolCall.arguments()) > 1_000;
}
```

自動設定會使用 `or` 結合旗標、屬性與每個策略 Bean：當其中任何一個表示需要確認時，該呼叫就需要確認。
因此，屬性或 Bean 只能增加需要確認的呼叫，而不能移除它們。
停止遵循 `requiresConfirmation` 旗標的唯一方法是明確停用它，這會在啟動時記錄一則警告：

```properties
spring.ai.tools.confirmation.enabled=false
```

請僅在無人能進行確認的場合（例如測試或批次作業）這樣做。
所列出的工具與策略 Bean 仍會生效。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

`spring.ai.tools.confirmation.enabled`

</td>
<td>

標記為 `requiresConfirmation` 的工具呼叫是否需要人員確認。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.confirmation.tools`

</td>
<td>

需要確認的工具名稱，無論其元資料如何宣告。

</td>
<td>

—

</td>
</tr>
</tbody>
</table>

若要完全掌控策略，宣告你自己的 `ToolCallingManager` Bean，這將會取代自動設定的 Bean。

## 識別暫停的回覆 {#pausing}

暫停的回覆是一個常規的 `ChatResponse`，其 assistant 訊息中包含工具呼叫。
`ToolCallDecisions.awaitingDecision(response)` 會傳回等待決策的呼叫金鑰，對於任何其他回應則傳回空清單。
金鑰通常是該呼叫的 id，請參閱[工具呼叫金鑰](#tool-call-keys)。

```java
ChatResponse reply = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .call()
    .chatResponse();

List<String> awaiting = ToolCallDecisions.awaitingDecision(reply);
if (!awaiting.isEmpty()) {
    List<AssistantMessage.ToolCall> toolCalls = reply.getResult().getOutput().getToolCalls();
    // 向人員展示這些呼叫，包含其名稱與引數
}
```

::: warning
請使用 `chatResponse()` 或 `chatClientResponse()` 讀取回覆。
`content()` 會傳回暫停回覆的文字內容，該內容通常是空的，且不會提供迴圈已暫停的任何跡象。
串流形式的 `content()` 則會直接結束。
:::

這些金鑰標明了需要確認的呼叫。
決策仍必須涵蓋該回覆的*每一個*呼叫，請參閱[決策](#decisions)。

使用串流時，回覆的文字會照常串流，最後一個區塊 (chunk) 則會攜帶工具呼叫與等待決策的金鑰。
請檢查最後一個區塊，因為彙總後的回應不會包含這些金鑰：

```java
List<ChatResponse> chunks = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .stream()
    .chatResponse()
    .collectList()
    .block();

ChatResponse last = chunks.get(chunks.size() - 1);
List<String> awaiting = ToolCallDecisions.awaitingDecision(last);
```

最後一個區塊保留了回覆的結束原因 (finish reason)，因此迴圈外的 advisor 可以像平常一樣看到該對話輪次的結束。

### 工具呼叫金鑰 {#tool-call-keys}

決策以金鑰來指定回覆中的呼叫。
呼叫的金鑰即為其 id。
某些模型提供商返回的工具呼叫沒有 id，而且一個回覆可能為兩個呼叫指定相同的 id。
此類呼叫改以其在回覆中的位置來命名：第一個呼叫為 `#0`，第二個為 `#1`，依此類推。

`ToolCallDecisions.toolCallKeys(message)` 依照 `message.getToolCalls()` 的順序傳回該回覆中呼叫的金鑰，以便你可以將每個呼叫與其金鑰並列顯示：

```java
AssistantMessage message = reply.getResult().getOutput();
List<String> keys = ToolCallDecisions.toolCallKeys(message);
for (int i = 0; i < keys.size(); i++) {
    AssistantMessage.ToolCall toolCall = message.getToolCalls().get(i);
    // 針對 keys.get(i) 顯示 toolCall.name() 和 toolCall.arguments()
}
```

回覆本身永遠不會被修改：暫停的回覆與工具結果所攜帶的 id 均保持模型原樣提供。
位置金鑰取決於回覆中工具呼叫的順序，因此恢復時請使用儲存時的回覆，並保持其呼叫的原始順序。

## 決策 {#decisions}

`ToolCallDecisions` 為暫停回覆中的每個工具呼叫保存一個 `ToolCallDecision`：

```java
ToolCallDecisions decisions = ToolCallDecisions.of(
        ToolCallDecision.allow("call_1"),
        ToolCallDecision.deny("call_2"),
        ToolCallDecision.deny("call_3", "The user wants an aisle seat, ask again."));
```

- `allow(key)` 允許呼叫執行。
- `deny(key)` 以 `ToolCallDecision.DEFAULT_DENY_MESSAGE` 作為呼叫結果回應模型。
- `deny(key, message)` 以自訂訊息回應模型，使其能夠做出反應，例如向使用者提問。

在執行任何操作之前，管理器會強制執行三項規則，違反時會拋出 `IllegalArgumentException`：

- **回覆中的每個呼叫都需要一個決策**，包含策略未標記的呼叫。
  恢復時不會再次諮詢策略，因此呼叫不會因為工具或策略在中途發生變更而漏網執行。
- **決策必須指定回覆中的呼叫。**
- **獲允許的呼叫只能透過 prompt 所攜帶的工具執行。**
  恢復執行時絕不會回退為依名稱解析工具。

## 恢復對話 {#resuming}

透過管理器執行決策，傳入模型回覆時所針對的 prompt（攜帶相關工具）以及暫停的回覆。
結果中的對話歷程記錄會以該回覆以及一個包含每個呼叫結果的 `ToolResponseMessage` 結束，順序與模型請求的順序一致。

後續如何繼續取決於誰負責維護對話。

### 由你的應用程式維護對話 {#resuming-application-conversation}

將對話作為 prompt 傳遞，並傳送整個歷程記錄：

```java
ToolCallingChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new BookingTools()))
    .build();

// 模型針對暫停回覆所回應的對話
Prompt prompt = new Prompt(conversation, options);

ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, reply, decisions);

String answer = chatClient.prompt()
    .messages(result.conversationHistory())
    .call()
    .content();
```

prompt 可能以暫停的回覆本身結尾，此時歷程記錄中只會保留它一次。

### 由 Chat Memory Advisor 維護對話 {#resuming-chat-memory}

::: info
`MessageChatMemoryAdvisor` 與 `ChatMemory` API 自 2.1.0 起已棄用，並預計於 3.0.0 中移除，建議改用[工作階段記憶體](../memory/session/index.md)；請參閱[遷移至工作階段記憶體](../upgrading/session-memory.md)。
:::

記憶體中已經包含使用者訊息與暫停的回覆。
僅需傳送工具結果，即歷程記錄中的最後一則訊息：

```java
ToolExecutionResult result = toolCallingManager.executeToolCalls(
        new Prompt(List.of(), options), reply, decisions);

List<Message> history = result.conversationHistory();

String answer = chatClient.prompt()
    .messages(history.get(history.size() - 1))
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

這在記憶體 advisor 位於[迴圈外部](./loop.md#outside-the-loop)（預設）與[迴圈內部](./loop.md#inside-the-loop)時均可運作。
在這兩種情況下，記憶體最終都會保留使用者訊息、包含工具呼叫的回覆、工具結果以及最終答案，這正是模型提供商所預期的順序。

### 包含多個輪次的對話輪 (Turn) {#multi-round-turns}

一個對話輪次在暫停之前可能會先執行某些工具。
例如，模型先使用未設限制的工具查詢航班，接著請求使用受限制的工具進行預訂。
暫停的回應只會包含暫停當次的回覆，而不會包含該輪次中較早的互動：其工具呼叫與工具結果會保留在迴圈內部。

這些早期的互動輪次最終儲存於何處，取決於記憶體 advisor 的放置位置：

- **迴圈外部**（預設）：記憶體永遠不會看到它們。
  恢復後的請求傳送至模型時將不包含先前的結果，因此模型可能會缺少它當初發起暫停呼叫所依據的資訊。
  自行維護對話的應用程式也會面臨相同的空缺，因為它僅收到暫停的回覆。
- **迴圈內部**：記憶體會在每個輪次發生時即時儲存。
  恢復後的請求會攜帶整個對話輪次，包含較早的工具呼叫與結果。

如果你的應用程式中的對話輪次可能會在執行受控工具之前執行其他工具，請將記憶體 advisor 置於迴圈內部：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .order(ToolCallingAdvisor.DEFAULT_ORDER + 100)
        .build())
    .defaultTools(new BookingTools())
    .build();
```

自動註冊的 `ToolCallingAdvisor` 隨後只會轉發系統訊息與每一輪的最新訊息，並將歷程記錄交由記憶體處理。
如果你自行註冊 `ToolCallingAdvisor`，請在其 builder 上呼叫 `disableInternalConversationHistory()`。
恢復方式如[由 Chat Memory Advisor 維護對話](#resuming-chat-memory)所示。
在迴圈內部時，記憶體會儲存工具呼叫與工具結果，因此請檢查你的 `ChatMemoryRepository` 是否支援它們。
請參閱[工具呼叫：迴圈內部](./loop.md#inside-the-loop)。

### 直接傳回 (Return Direct) {#return-direct}

當回覆中的每個呼叫均獲允許，且每個被呼叫的工具都設有 `returnDirect = true` 時，`result.returnDirect()` 為 `true`。
此時工具結果即為最終答案，模型無需再次檢視。
使用 `ToolExecutionResult.buildGenerations(result)` 將它們轉換為給呼叫方的世代結果 (generations)。
被拒絕的呼叫始終會將結果送回給模型。

### 工具呼叫限制 {#limits}

[工具呼叫限制](./reference.md#tool-call-limits)適用於獲允許的呼叫。
在恢復執行時，管理器會計算它在 prompt 中找到的當前對話輪次的呼叫次數，因此缺少該輪次早期互動的 prompt 所計算的呼叫次數會較少。
當超過限制且使用預設的 `onLimitExceeded(THROW)` 時，管理器會向你的應用程式拋出 `ToolCallLimitExceededException`，因為此時沒有迴圈能將其轉換為回覆。
若使用 `RETURN_ERROR_RESPONSE`，超出限制的情況將改為作為工具結果傳回。

## 安全性考量 {#security}

管理器會執行你所提供之回覆中的工具呼叫及其引數。
**請從終端使用者無法修改的儲存空間讀取暫停的回覆**：例如你自己的對話存放區、聊天記憶體或工作階段記錄檔。
切勿直接取自用戶端請求。
能夠編輯回覆的用戶端可以用任意引數執行任何工具，並自行核准呼叫。

架構不負責：

- **驗證核准者身分。**
  檢查做出決定的人員是否有權核准該呼叫是你的應用程式的責任。
- **防止重放攻擊 (Replays)。**
  將相同的決策執行兩次會導致工具執行兩次。
  請確保恢復執行具備等冪性 (idempotent)，或記錄該暫停已被解析處理。
- **清理過濾拒絕訊息。**
  拒絕訊息會作為工具結果傳送給模型。
  請將其視為來自提供決策者的模型輸入。

## 放棄處理的暫停 {#abandoned-pauses}

如果人員始終沒有做出決定，聊天記憶體將會保留一個帶有工具呼叫但沒有工具結果的回覆。
大多數模型提供商在下一次請求時會拒絕此類對話。
在為包含待處理暫停的對話接受新輸入之前，請先解析該暫停，例如透過拒絕其所有呼叫並附帶訊息（如「使用者已離開。」）。

使用[工作階段記憶體](../memory/session/chat-client.md#session-chat-client-integrity)時，`SessionTurnAdvisor` 會在下一個對話輪次開始時，以中立的訊息「No result was recorded for this tool call.」回應待處理暫停的呼叫，因此即使你沒有主動解析暫停，對話仍能保持有效。
若希望模型知道是人員拒絕了呼叫，請自行拒絕這些呼叫。
在接受新輸入後，切勿再恢復該暫停。

::: tip 社群：Spring AI Session Extensions
使用[工作階段記憶體](../memory/session/index.md)時，由社群維護的專案 [Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) 中的 [turn advisors](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/) 可以保留並恢復暫停。
它們會將待處理的呼叫記錄在工作階段記錄中，因此任何執行個體都可以在重啟後向人員展示這些呼叫。
僅攜帶人員決策的呼叫會執行獲允許的工具並繼續該對話輪次。
反之，若收到新的輸入，它們會在接受新輸入之前拒絕待處理的呼叫。
:::

## Tool Search Tool {#tool-search}

工具呼叫確認可與 [Tool Search Tool](./tool-search.md) 搭配使用。
搜尋所公開的工具會攜帶其元資料，因此標記為 `requiresConfirmation` 的公開工具會像其他工具一樣暫停迴圈。
恢復時請使用攜帶完整工具集的 prompt，該工具集應與你在 `ChatClient` 上設定的工具集相同。

與任何[包含多個輪次的對話輪](#multi-round-turns)一樣，迴圈只會傳回暫停的回覆，而不會包含其之前的搜尋輪次。
若將記憶體 advisor 置於[迴圈內部](./loop.md#inside-the-loop)，記憶體會保留這些輪次，且公開的工具在恢復後會再次提供。
否則，模型只會再次看到搜尋工具，並在其需要其他工具時重新進行搜尋。

## 自訂 Tool Calling Managers {#custom-tool-calling-managers}

`ToolCallingManager.executeToolCalls(Prompt, ChatResponse, ToolCallDecisions)` 是一個拋出 `UnsupportedOperationException` 的預設方法。
委派給 `DefaultToolCallingManager` 的自訂管理器也應該委派此方法，如同 `GoogleGenAiToolCallingManager` 的作法。

## 向使用者提問 {#_asking_the_user_a_question}

確認機制是在模型已經決定要呼叫某個工具時，請求人員予以核准。
若要讓模型在運作時向使用者提問（例如在多個選項之間做選擇），請為其提供一個專門用於提問的工具。

::: tip 社群：Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md) 提供了 `AskUserQuestionTool`，可透過你的應用程式所實作的處理常式向使用者提出選擇題。
:::

## 相關參考 {#see-also}

- [工具呼叫：使用者控制的工具執行](./loop.md#user-controlled-tool-execution) — 自行驅動整個迴圈
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 會暫停的迴圈
- [工具呼叫：記憶體與工具迴圈](./loop.md#memory-and-the-tool-loop) — 記憶體 advisor 的放置位置
- [Tool Search Tool](./tool-search.md) — 漸進式工具公開機制