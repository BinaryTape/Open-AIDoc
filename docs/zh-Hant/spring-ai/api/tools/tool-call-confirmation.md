# 工具呼叫確認 (Tool Call Confirmation)

有些工具不應該僅僅因為模型請求就執行。
預訂航班、刪除檔案或傳送電子郵件，都是使用者可能希望預先核准的操作。
Spring AI 允許你將此類工具標記為需要確認。
當模型呼叫其中一個工具時，工具呼叫循環會*暫停*：該回覆中的所有工具呼叫都不會執行，且回覆會連同等待決定的呼叫一起傳回給你的應用程式。
你的應用程式會向使用者展示這些呼叫，依據使用者的決定執行該回覆的呼叫，並附帶結果繼續對話。

循環在等待期間不會保留任何內容。
暫停是一次回覆，而恢復則是一次請求。
這使該功能在架構端保持無狀態，並且只要你的應用程式保留對話，就能在重啟後繼續運作。

::: info
工具呼叫確認自 Spring AI 2.1.0 起提供。
:::

## 運作方式 {#how-it-works}

確認檢查位於執行工具呼叫的元件 `ToolCallingManager` 中。
該管理器的每個呼叫者都會獲得此功能，包括 `ToolCallingAdvisor` 循環、自訂循環以及[使用者控制的執行](./tools.md#user-controlled-tool-execution)。

1. 模型回覆一個或多個工具呼叫。
2. 在執行該回覆的任何呼叫之前，管理器會詢問其 `ToolCallConfirmationPolicy` 哪些呼叫需要確認。
3. 如果有任何呼叫需要確認，管理器會擲出 `ToolCallConfirmationRequiredException`，且該回覆中的任何內容都不會執行。
4. `ToolCallingAdvisor` 會擷取該例外狀況並將回覆傳回給呼叫者，在回應元資料中列出等待決定的呼叫鍵。鍵通常是該呼叫的 id。
5. 你的應用程式會針對該回覆的每個工具呼叫收集一個 `ToolCallDecision`：允許執行，或是附帶訊息予以拒絕。
6. 你的應用程式透過 `ToolCallingManager.executeToolCalls(prompt, reply, decisions)` 並根據這些決定來執行回覆的呼叫。
   獲允許的呼叫會執行，而被拒絕的呼叫則不會執行，而是以決定的訊息回覆模型。
7. 你的應用程式將工具結果作為下一次請求傳送給模型，對話繼續進行。

## 標記需要確認的工具 {#marking-tools}

在預設政策下，當工具的元資料如此宣告時，該工具就需要確認。
對於 `@Tool` 方法，請設定 `requiresConfirmation`：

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

對於以程式碼方式建立的工具，請在 `ToolMetadata` 上進行設定：

```java
ToolCallback bookFlight = FunctionToolCallback.builder("bookFlight", bookingService::book)
    .description("Book a flight")
    .inputType(BookingRequest.class)
    .toolMetadata(ToolMetadata.builder().requiresConfirmation(true).build())
    .build();
```

`flightStatus` 的呼叫會如常執行。
同時請求 `flightStatus` 和 `bookFlight` 的回覆會整體暫停，以便使用者在其中任何呼叫執行前對該回覆做出決定。

## 確認政策 {#confirmation-policy}

`ToolCallConfirmationPolicy` 決定哪些呼叫需要確認。
它可以查看工具呼叫及其名稱與引數，以及該呼叫將使用的工具元資料。

| 政策 | 需要確認的呼叫 |
| --- | --- |
| `ToolCallConfirmationPolicy.fromToolMetadata()` | 標記為 `requiresConfirmation` 的工具呼叫。這是預設值。 |
| `ToolCallConfirmationPolicy.forTools("bookFlight", "cancelBooking")` | 指定名稱工具的呼叫，無論其元資料為何。適用於你未擁有原始碼的工具，例如 MCP 工具。 |
| `ToolCallConfirmationPolicy.none()` | 無任何呼叫。 |
| `policy.or(other)` | 任一政策所指定的呼叫。 |

由於該政策是一個函式介面，它也可以檢查引數：

```java
ToolCallConfirmationPolicy expensiveTransfers = (toolCall, toolMetadata) ->
        toolCall.name().equals("transferMoney") && amountOf(toolCall.arguments()) > 1_000;
```

在 `ToolCallingManager` 上設定政策，並將該管理器傳遞給工具呼叫 Advisor：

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

恢復執行時，使用同一個管理器來執行這些決定。

### Spring Boot {#spring-boot}

自動設定的 `ToolCallingManager` 預設會遵循 `requiresConfirmation` 旗標。
`ChatClient` 和 Tool Search Tool 的自動設定都會使用該管理器，你的應用程式在恢復執行時也可以透過插入該管理器來使用它。

透過屬性指定更多工具名稱，例如你無法加入註解的工具（如 MCP 工具）：

```properties
spring.ai.tools.confirmation.tools=deleteFile,transferMoney
```

請使用模型所看到的名稱（包含任何前綴），因為不符合任何工具的名稱將不會生效。

對於需要檢查呼叫本身的規則，請宣告 `ToolCallConfirmationPolicy` Bean：

```java
@Bean
ToolCallConfirmationPolicy largeTransfers() {
    return (toolCall, toolMetadata) -> toolCall.name().equals("transferMoney")
            && amountOf(toolCall.arguments()) > 1_000;
}
```

自動設定會使用 `or` 結合該旗標、屬性以及每個政策 Bean：只要其中任何一項指示需要確認，該呼叫就需要確認。
因此，屬性或 Bean 只能增加需要確認的呼叫，絕不能將其移除。
停止遵循 `requiresConfirmation` 旗標的唯一方法是明確停用它，這會在啟動時記錄一則警告：

```properties
spring.ai.tools.confirmation.enabled=false
```

請僅在無人能進行確認的場合（例如測試或批次作業）才這樣做。
所列出的工具和政策 Bean 仍然適用。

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

無論其元資料為何，呼叫皆需要確認的工具名稱清單。

</td>
<td>

—

</td>
</tr>
</tbody>
</table>

若要完全控制該政策，請宣告你自己的 `ToolCallingManager` Bean，這將取代自動設定的 Bean。

## 識別暫停的回覆 {#pausing}

暫停的回覆是一個常規的 `ChatResponse`，其助手訊息包含工具呼叫。
`ToolCallDecisions.awaitingDecision(response)` 會傳回等待決定的呼叫鍵清單，對於任何其他回應則傳回空清單。
鍵通常是該呼叫的 id，請參閱[工具呼叫鍵](#tool-call-keys)。

```java
ChatResponse reply = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .call()
    .chatResponse();

List<String> awaiting = ToolCallDecisions.awaitingDecision(reply);
if (!awaiting.isEmpty()) {
    List<AssistantMessage.ToolCall> toolCalls = reply.getResult().getOutput().getToolCalls();
    // 向人員展示這些呼叫及其名稱與引數
}
```

::: warning
請使用 `chatResponse()` 或 `chatClientResponse()` 讀取回覆。
`content()` 會傳回暫停回覆的文字內容（通常為空），且不會發出循環已暫停的信號。
串流形式的 `content()` 則會直接結束。
:::

這些鍵指明了需要確認的呼叫。
決定仍必須涵蓋該回覆的*每個*呼叫，請參閱[決定](#decisions)。

進行串流傳輸時，回覆的文字會如常串流傳輸，最後一個區塊則攜帶工具呼叫和等待處理的鍵。
請檢查最後一個區塊，因為聚合後的回應不會攜帶這些鍵：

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

最後一個區塊會保留回覆的結束原因，因此循環外的 Advisor 可以如常察覺該回合的結束。

### 工具呼叫鍵 {#tool-call-keys}

決定透過鍵來指定回覆中的呼叫。
呼叫的鍵即為其 id。
有些模型提供者傳回的工具呼叫沒有 id，而且一個回覆可能會為兩個呼叫指定相同的 id。
此類呼叫改以其在回覆中的位置命名：第一個呼叫為 `#0`，第二個為 `#1`，依此類推。

`ToolCallDecisions.toolCallKeys(message)` 會按照 `message.getToolCalls()` 的順序傳回回覆呼叫的鍵，因此你可以將每個呼叫與其鍵並列顯示：

```java
AssistantMessage message = reply.getResult().getOutput();
List<String> keys = ToolCallDecisions.toolCallKeys(message);
for (int i = 0; i < keys.size(); i++) {
    AssistantMessage.ToolCall toolCall = message.getToolCalls().get(i);
    // 針對 keys.get(i) 顯示 toolCall.name() 和 toolCall.arguments()
}
```

回覆本身絕不會被修改：暫停的回覆與工具結果所攜帶的 id 與模型所提供的完全一致。
位置鍵取決於回覆中工具呼叫的順序，因此請以儲存時的回覆來恢復執行，確保其呼叫維持原始順序。

## 決定 {#decisions}

`ToolCallDecisions` 為暫停回覆中的每個工具呼叫持有一個 `ToolCallDecision`：

```java
ToolCallDecisions decisions = ToolCallDecisions.of(
        ToolCallDecision.allow("call_1"),
        ToolCallDecision.deny("call_2"),
        ToolCallDecision.deny("call_3", "The user wants an aisle seat, ask again."));
```

- `allow(key)` 允許該呼叫執行。
- `deny(key)` 以 `ToolCallDecision.DEFAULT_DENY_MESSAGE` 作為該呼叫的結果回覆模型。
- `deny(key, message)` 以自訂訊息回覆模型，使其能夠做出反應，例如向使用者提問。

管理器在執行任何操作之前會強制執行三項規則，若違反任一規則將擲出 `IllegalArgumentException`：

- **回覆中的每個呼叫都需要一個決定**，包含政策未標記的呼叫。
  在恢復執行時不會再次諮詢該政策，因此呼叫不會因為工具或政策在過渡期間發生變更而僥倖通過。
- **決定必須指定回覆中的呼叫。**
- **獲允許的呼叫只能使用 Prompt 所攜帶的工具執行。**
  恢復執行時絕不會回退為透過名稱解析工具。

## 恢復對話 {#resuming}

透過管理器執行這些決定，並附帶模型已回應的 Prompt（攜帶各項工具）以及暫停的回覆。
結果中的對話歷程記錄會以該回覆以及一個包含每個呼叫結果的 `ToolResponseMessage` 作為結尾，順序與模型請求的順序一致。

後續如何繼續取決於誰負責保留對話。

### 由你的應用程式保留對話 {#resuming-application-conversation}

將對話作為 Prompt 傳入，並傳送完整的歷程記錄：

```java
ToolCallingChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new BookingTools()))
    .build();

// 模型以暫停回覆回應的對話
Prompt prompt = new Prompt(conversation, options);

ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, reply, decisions);

String answer = chatClient.prompt()
    .messages(result.conversationHistory())
    .call()
    .content();
```

Prompt 可以以暫停的回覆本身結尾，此時歷程記錄中只會保留它一次。

### 由 Chat Memory Advisor 保留對話 {#resuming-chat-memory}

::: info
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 起已棄用，並將在 3.0.0 中移除，改用[工作階段記憶體](../session.md)；請參閱[遷移至工作階段記憶體](../chat-memory.md#chat-memory-migration)。
:::

記憶體中已經包含使用者訊息和暫停的回覆。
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

這適用於記憶體 Advisor 位於[循環外](./tools.md#outside-the-loop)（預設）和[循環內](./tools.md#inside-the-loop)的兩種情況。
在這兩種情況下，記憶體最終都會保留使用者訊息、包含工具呼叫的回覆、工具結果以及最終答案，這正是模型提供者所預期的順序。

### 包含多輪的回合 {#multi-round-turns}

一個回合在暫停前可以執行工具。
例如，模型先使用未設限制的工具查詢航班，然後請求使用設有限制的工具預訂該航班。
暫停的回應只攜帶觸發暫停的回覆，而不包含該回合較早的輪次：其工具呼叫和工具結果會保留在循環內部。

這些輪次最終保存在哪裡取決於記憶體 Advisor 的放置位置：

- **循環外**（預設）：記憶體永遠不會看到它們。
  恢復後的請求傳遞給模型時將不包含較早的結果，因此模型可能會遺失暫停呼叫所依據的資訊。
  自行保留對話的應用程式也會面臨同樣的缺口，因為它只會接收到暫停的回覆。
- **循環內**：記憶體會在每個輪次發生時儲存它。
  恢復後的請求會攜帶整個回合，包含較早的工具呼叫與結果。

如果應用程式的回合可能會在受控工具之前執行其他工具，請將記憶體 Advisor 置於循環內：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .order(ToolCallingAdvisor.DEFAULT_ORDER + 100)
        .build())
    .defaultTools(new BookingTools())
    .build();
```

隨後，自動註冊的 `ToolCallingAdvisor` 僅會轉發每個輪次的最新訊息，並將歷程記錄留給記憶體處理。
如果你自行註冊 `ToolCallingAdvisor`，請在其 Builder 上呼叫 `disableInternalConversationHistory()`。
請按照[由 Chat Memory Advisor 保留對話](#resuming-chat-memory)所示進行恢復。
在循環內，記憶體會儲存工具呼叫與工具結果，因此請檢查你的 `ChatMemoryRepository` 是否支援它們。
請參閱[工具呼叫：循環內](./tools.md#inside-the-loop)。

### 直接傳回 (Return Direct) {#return-direct}

當回覆的每個呼叫皆獲允許，且每個被呼叫的工具都設定了 `returnDirect = true` 時，`result.returnDirect()` 為 `true`。
此時工具結果即為最終答案，模型無需檢視它們。
使用 `ToolExecutionResult.buildGenerations(result)` 將它們轉換為給呼叫者的生成結果。
被拒絕的呼叫一律會將結果傳回給模型。

### 工具呼叫限制 {#limits}

[工具呼叫限制](./tools.md#tool-call-limits)適用於獲得允許的呼叫。
在恢復執行時，管理器會計算其在 Prompt 中找到的當前回合呼叫次數，因此未包含該回合較早輪次的 Prompt 計算出的呼叫次數會較少。
當超出限制時，管理器會對你的應用程式擲出 `ToolCallLimitExceededException`，因為此時已沒有循環可將其轉換為回覆。

## 安全性考量 {#security}

管理器會執行你所提供回覆中的工具呼叫及其引數。
**請從終端使用者無法修改的儲存空間讀取暫停的回覆**：你自己的對話存放區、聊天記憶體或工作階段日誌。
切勿從用戶端請求中直接取得它。
能夠編輯回覆的用戶端可以隨意使用任何引數執行任何工具，並自行核准該呼叫。

架構本身不會：

- **驗證核准者身分。**
  檢查做出決定的人員是否有權核准該呼叫是你的應用程式的責任。
- **防止重播攻擊。**
  將相同的決定執行兩次將會使工具執行兩次。
  請確保恢復執行具備等冪性，或記錄該暫停已被解析處理。
- **清理過濾拒絕訊息。**
  拒絕訊息會作為工具結果傳遞給模型。
  請將其視為來自提供決定者的模型輸入。

## 遭遺棄的暫停 {#abandoned-pauses}

如果使用者始終未做出決定，聊天記憶體中將持有一個包含工具呼叫卻沒有工具結果的回覆。
大多數模型提供者在下次請求時會拒絕此類對話。
在為具有待處理暫停的對話接受新輸入之前，請先解析該暫停，例如透過帶有如「The user moved on.」等訊息來拒絕其所有呼叫。

在使用[工作階段記憶體](../session/chat-client.md#session-chat-client-integrity)時，`SessionTurnAdvisor` 會在下一個回合開始時，以中立的「No result was recorded for this tool call.」訊息回覆待處理暫停的呼叫，因此即使你沒有主動解析暫停，對話仍能保持有效狀態。
若希望模型得知使用者已拒絕，請自行拒絕這些呼叫。
接受新輸入後，切勿再恢復該暫停。

## Tool Search Tool {#tool-search}

工具呼叫確認可與 [Tool Search Tool](./tool-search-tool.md) 搭配使用。
搜尋揭露的工具會攜帶其元資料，因此標記為 `requiresConfirmation` 的已揭露工具會像其他任何工具一樣暫停循環。
恢復執行時，使用的 Prompt 需攜帶完整的工具集，與你在 `ChatClient` 上設定的工具集相同。

該循環僅會傳回暫停的回覆，而不包含其前面的搜尋輪次，這與任何[包含多輪的回合](#multi-round-turns)相同。
當記憶體 Advisor 位於[循環內](./tools.md#inside-the-loop)時，記憶體會保留這些輪次，且揭露的工具會在恢復後再次提供。
否則，模型只會再次看到搜尋工具，並在需要其他工具時重新進行搜尋。

## 自訂 Tool Calling Manager {#custom-tool-calling-managers}

`ToolCallingManager.executeToolCalls(Prompt, ChatResponse, ToolCallDecisions)` 是一個預設方法，會擲出 `UnsupportedOperationException`。
委派給 `DefaultToolCallingManager` 的自訂管理器也應該委派此方法，如同 `GoogleGenAiToolCallingManager` 的做法。

## 相關內容 {#see-also}

- [工具呼叫：使用者控制的工具執行](./tools.md#user-controlled-tool-execution) — 自行驅動整個循環
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 執行暫停的循環
- [工具呼叫：記憶體與工具循環](./tools.md#memory-and-the-tool-loop) — 記憶體 Advisor 放置位置
- [Tool Search Tool](./tool-search-tool.md) — 漸進式工具揭露