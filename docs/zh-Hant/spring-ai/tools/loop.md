---
title: "工具呼叫迴圈"
---

# 工具呼叫迴圈 {#_title}

## 工具呼叫迴圈 {#the-tool-calling-loop}

當你在 `ChatClient` 請求上呼叫 `.call()` 或 `.stream()` 時，該請求會流經 Advisor 鏈。
由 `DefaultChatClient` 自動註冊的 `ToolCallingAdvisor` 負責掌控工具執行的生命週期：

![工具呼叫 Advisor 流程](/spring-ai/tools/spring-ai-tool-calling-advisor-flow.png)

1. Advisor 將請求傳送給模型，其中包含所有已註冊的工具定義。
2. 模型決定是否呼叫任何工具並傳回回應。
3. 如果回應中包含工具呼叫，則 Advisor 會：

   1. 將它們交給 `ToolCallingManager`，由其尋找相符的 `ToolCallback` 並加以執行。
   2. 將工具執行結果附加到對話歷程中。
   3. 將更新後的歷程傳送回模型。

4. 重複步驟 2–3，直到模型產生不包含工具呼叫的回應為止；該回應隨後會傳回給呼叫方。

系統完整支援阻塞式（`.call()`）與串流式（`.stream()`）兩種模式。

`ToolCallingAdvisor` 是一個***遞迴 Advisor (recursive advisor)*** — 它在迴圈的每次反覆運算中都會重新進入下游 Advisor 鏈。
相同的機制也驅動了結構化輸出驗證的重試機制以及任何其他基於迴圈的 Advisor 模式。
關於底層模式，請參閱[遞迴 Advisor](../advisors/recursive.md)。

`DefaultChatClient` 強制要求鏈中***最多只能存在一個 `ToolAdvisor`***。
若嘗試註冊第二個，將會失敗並擲出明確的錯誤。

有關完整的 `ToolCallingAdvisor` 建構器 API、掛鉤方法以及配置選項，請參閱 [ToolCallingAdvisor](./tool-calling-advisor.md)。

### 串流工具呼叫引數 {#streaming-tool-call-arguments}

在進行串流處理時，凡是 API 支援串流工具呼叫引數的聊天模型（Anthropic、OpenAI Chat Completions 和 Responses、Amazon Bedrock Converse、DeepSeek），也會將這些引數串流傳送給呼叫方，以便 UI 在模型仍在產出引數時，就能向使用者顯示模型正在呼叫哪個工具及其引數。
每個引數增量（delta）都會以包含標記為 partial 的 `ToolCallPart`（請參閱 `StreamingParts`）區塊形式送達，其中帶有該呼叫的 ID、名稱，以及最新的引數片段。
一次呼叫的第一個增量可能已經帶有引數，也可能尚未包含引數。
將一次呼叫的所有片段組合在一起即為其完整的引數，而單一碎片通常不是有效的 JSON。
最終完整的工具呼叫仍可能有些微差異：例如 Bedrock 會將沒有引數的呼叫補全為 `{}`。
若呼叫的 ID 與名稱是在不同增量中送達（某些與 OpenAI 相容的伺服器會如此傳送），OpenAI Chat Completions 或 DeepSeek 則不會串流任何增量，僅會送達其完整的工具呼叫。

部分（partial）`ToolCallPart` 並非完整的工具呼叫：`AssistantMessage.getToolCalls()` 與 `hasToolCalls()` 會略過它，因此 `ToolCallingManager` 絕不會執行它，`MessageAggregator` 也不會對其進行聚合，記憶體 Advisor 因而永遠不會將其持久化儲存。
聊天模型稍後會在同一個回應中發出完整的工具呼叫，`ToolCallingAdvisor` 會執行該呼叫，並如常將該區塊排除在串流之外。

```java
chatClient.prompt("Write a hello world script to hello.py")
    .tools(new FileTools())
    .stream()
    .chatResponse()
    .subscribe(response -> response.getResults().forEach(generation -> {
        for (MessagePart part : generation.getOutput().getParts()) {
            if (part instanceof ToolCallPart toolCallPart && StreamingParts.isPartial(part)) {
                ToolCall delta = toolCallPart.toolCall();
                ui.showToolCallProgress(delta.id(), delta.name(), delta.arguments());
            }
        }
    }));
```

`.stream().content()` 不受影響：引數增量區塊不攜帶任何文字內容。

## 記憶體與工具迴圈 {#memory-and-the-tool-loop}

::: info
`MessageChatMemoryAdvisor` 與 `ChatMemory` API 自 2.1.0 起已被棄用，預計於 3.0.0 移除，改用[工作階段記憶體](../memory/session/index.md)；請參閱[遷移至工作階段記憶體](../upgrading/session-memory.md)。
工作階段記憶體 Advisor 預設位於迴圈內部；請參閱 [ChatClient 整合](../memory/session/chat-client.md)。
:::

你將 `MessageChatMemoryAdvisor` 放置在相對於 `ToolCallingAdvisor`（預設順序為 `HIGHEST_PRECEDENCE + 300`）的位置，決定了記憶體存儲區能擷取到多少對話上下文。

### 迴圈外部（預設） {#outside-the-loop}

`MessageChatMemoryAdvisor` 的預設順序為 `HIGHEST_PRECEDENCE + 200` — 優先順序低於 `ToolCallingAdvisor`，這使其位於迴圈***外部***。
該記憶體 Advisor 會：

- 在迴圈開始前載入一次歷程記錄。
- 在迴圈完成後，僅持久化儲存最終的使用者訊息與最終的助理訊息。
- 永遠不會看到工具呼叫請求或工具回應訊息。

這是安全的預設值，且適用於所有 `ChatMemoryRepository` 實作。
這也與 Spring AI 1.x 的行為一致，當時的工具迴圈屬於各個 `ChatModel` 內部，記憶體無法觀察到工具訊息。

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())  // 預設位於迴圈外部
    .build();
```

### 迴圈內部 {#inside-the-loop}

若要為模型提供後續輪次中完整的工具對話抄本 — 使其能夠推理已經嘗試過什麼、呼叫了哪些工具，以及它們傳回了什麼內容 — 可以透過將記憶體 Advisor 的順序設為大於 `ToolCallingAdvisor.DEFAULT_ORDER`，將其放置在迴圈***內部***：

```java
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // 位於 ToolCallingAdvisor 內部（之後）
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor)
    .build();
```

為了避免重複寫入，當記憶體 Advisor 位於迴圈內部時，必須停用 `ToolCallingAdvisor` 的內部對話歷程記錄。
***使用自動註冊的 `ToolCallingAdvisor` 時，這會自動完成*** — `DefaultChatClient` 會偵測迴圈內是否存在任何 `MemoryAdvisor`，並自動停用內部歷程記錄，無需任何額外配置。
如果你是手動建構 `ToolCallingAdvisor`，則需親自在建構器上呼叫 `.disableInternalConversationHistory()`。

::: info
停用內部歷程記錄只會改變每輪轉發給鏈中其餘部分的內容 — [工具呼叫限制](./reference.md#tool-call-limits) 無論如何仍會看到當前對話輪次的完整歷程記錄，因此即使將記憶體 Advisor 巢狀置於迴圈內部，限制功能仍能正常運作。
:::

![位於 ToolCallingAdvisor 迴圈內部的 ChatMemoryAdvisor](/spring-ai/tools/spring-ai-tool-calling-with-inside-memory.png)

### 後端相容性 {#backend-compatibility}

並非所有的 `ChatMemoryRepository` 都能持久化儲存工具訊息。
存儲庫必須知道如何將 `ToolResponseMessage` 和工具呼叫請求訊息與一般的使用者及助理對話輪次一起序列化 — 而目前大多數的實作只為後者建立了模型。

截至 2.0 版為止，支援完整訊息集的內建存儲庫有：

- [InMemoryChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_in_memory_repository)
- [RedisChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_redischatmemoryrepository)
- [Neo4jChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_neo4j_chatmemoryrepository)

其中的任何一個都可以安全地在迴圈內部使用。

::: tip
若需要支援完整工具訊息、具備事件記錄與輪次感知壓縮功能的 JDBC 持久化機制，請使用[工作階段記憶體](../memory/session/index.md)及其 [JDBC 存儲庫](../integrations/stores/session-jdbc.md)。
:::

## 使用者控制的工具執行 {#user-controlled-tool-execution}

自動註冊的迴圈能涵蓋大多數情況，但某些情境確實需要由你親自掌控每次反覆運算：

- 將工具執行門控在外部核准步驟中。
  對於需要人員核准個別工具呼叫的情況，[工具呼叫確認](./confirmation.md) 會保留迴圈並僅將其暫停。
- 將中繼進度轉發給 SSE 或 WebSocket 端點。
- 在各個對話輪次之間套用條件邏輯。
- 根據旁路（side-channel）信號停止迴圈。

你可以透過在請求上設定 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 來按單次呼叫進行停用。
此時你將負責偵測 `ChatResponse` 中的工具呼叫，並透過 `ToolCallingManager` 加以執行：

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ToolCallingChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";

// 停用 ToolCallingAdvisor — 不會自動執行工具迴圈
ChatClientResponse response = chatClient.prompt()
    .user(question)
    .tools(tools)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

// 親自驅動迴圈 — 每次反覆運算都是可觀察且可中斷的
while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .tools(tools)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
```

相同的模式也適用於串流 API，其中每次反覆運算的區塊 `Flux` 都可以在使用 `ChatClientMessageAggregator` 進行聚合的同時轉發給訂閱者。
關於完整的串流變體，請參閱[使用者控制的串流](./tool-calling-advisor.md#user-controlled-streaming)。

若要針對自動設定的 `ChatClient` 全域停用所有呼叫的自動註冊，請設定：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

::: info
在框架外部親自驅動迴圈也會略過對每一輪的觀察，以及本應在迴圈內部執行的 Advisor。
對於大多數需求 — 包括將中繼進度串流傳輸到 UI — 將自訂 Advisor 放置在迴圈***內部***（請參閱[擴充迴圈](#extending-the-loop)）會比完全停用更為簡單且更具組合性。
:::

## 擴充迴圈：自訂 `ToolAdvisor` {#extending-the-loop}

工具迴圈並非黑箱。
`ToolCallingAdvisor` 在明確定義的點公開了掛鉤方法，且 `DefaultChatClient` 的自動設定能透明地接受自訂實作。
這也是 `ToolSearchToolCallingAdvisor` 用來實作工具漸進式揭露的相同擴充點。

`ToolAdvisor` 是一個標記介面：任何自訂工具呼叫 Advisor 都必須實作它，以便 `DefaultChatClient` 識別它、強制執行單一 Advisor 的約束條件，並註冊它以取代預設值。

### 掛鉤方法 {#hook-methods}

基礎 `ToolCallingAdvisor` 公開了五對受保護的掛鉤方法（呼叫路徑與串流路徑各一組）：

| 掛鉤 | 觸發時機 |
| --- | --- |
| `doInitializeLoop` / `doInitializeLoopStream` | 在第一次反覆運算之前執行一次 |
| `doBeforeCall` / `doBeforeStream` | 在每次反覆運算之前執行 |
| `doAfterCall` / `doAfterStream` | 在每次反覆運算之後執行 |
| `doFinalizeLoop` / `doFinalizeLoopStream` | 在迴圈結束之後執行一次 |
| `doGetNextInstructionsForToolCall` / `doGetNextInstructionsForToolCallStream` | 在工具執行完畢後執行，用以建立下一次反覆運算的訊息 |

`ToolSearchToolCallingAdvisor` 使用 `doInitializeLoop` 來為工具集建立索引並增強系統訊息，並使用 `doBeforeCall` 僅注入迄今為止發現的工具。
任何自訂子類別皆遵循相同的模式。

自訂迴圈的常見使用案例：

- ***核准關卡*** — 在執行具破壞性的工具之前暫停並等待人工確認。
- ***可觀察性*** — 針對每次工具呼叫向旁路發出結構化事件。
- ***預算強制執行*** — 計算每個工作階段的權杖數量或 LLM 呼叫次數，並在超出限制時中止。
- ***自訂工具解析*** — 從啟動時無法取得的動態來源解析工具。

### 自動設定整合 {#custom-tool-advisor-autoconfig}

自訂 `ToolAdvisor` 實作可以無縫接入自動設定系統，而不需要任何手動的 `ChatClient` 連線配置。
其擴充點為 `ToolCallingAdvisor.Builder<?>` Bean。

`ChatClientAutoConfiguration` 宣告了一個由 `@ConditionalOnMissingBean` 保護的預設 `ToolCallingAdvisor.Builder<?>` Bean。
若要替換它，請在執行於 `ChatClientAutoConfiguration` ***之前***的自動設定中，註冊你自己的 `ToolCallingAdvisor.Builder<?>` Bean（型別為基礎 `ToolCallingAdvisor.Builder<?>`）：

```java
@AutoConfiguration(beforeName = "org.springframework.ai.model.chat.client.autoconfigure.ChatClientAutoConfiguration")
@ConditionalOnProperty(prefix = "my.advisor", name = "enabled", havingValue = "true")
public class MyToolAdvisorAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager toolCallingManager) {
        return MyCustomToolCallingAdvisor.builder()
            .toolCallingManager(toolCallingManager);
    }
}
```

接著，`ChatClient.Builder` 會使用你的自訂建構器來透明地自動註冊你的 Advisor。
`ToolSearchToolCallingAdvisor` 的自動設定使用的正是此機制。
你的建構器必須覆寫 `newCopy()` 與 `copy()`，如[子類別範例](./tool-calling-advisor.md#subclass-example)中所示。
`ChatClient` 會針對每個請求在建構器上呼叫 `copy()`；若沒有這些覆寫，它將自動註冊普通的 `ToolCallingAdvisor`，而不是你的子類別。

有關完整的 `ToolCallingAdvisor` 建構器 API 與掛鉤簽章，請參閱 [ToolCallingAdvisor](./tool-calling-advisor.md)。

## 停止與觀察迴圈 {#_stopping_and_observing_the_loop}

迴圈會持續執行，直到模型產生最終答案為止。
若要提前結束（例如透過停止按鈕或當預算耗盡時），位於迴圈內部的 Advisor 可以在向模型發送每次請求之前檢查信號。

::: tip 社群：Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md#_stopping_and_observing_the_loop) 提供了具備此功能的 `InterruptAdvisor`，以及用於觀察每次工具呼叫的 `ToolCallListener`。
:::