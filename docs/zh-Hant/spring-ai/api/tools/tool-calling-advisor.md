# ToolCallingAdvisor

`ToolCallingAdvisor` 是在 Spring AI 2.0 中掌管工具執行生命週期的遞迴 Advisor。它由 `DefaultChatClient` 自動註冊，並推動請求／回應迴圈，直到模型產生不包含工具呼叫的回應為止。

本頁是 Builder API、設定選項、掛鉤（hook）方法以及擴充模式的參考指南。有關迴圈的概念性概述，請參閱[工具呼叫迴圈](./tools.md#the-tool-calling-loop)。有關更廣泛的遞迴 Advisor 模式，請參閱[遞迴 Advisor](../advisors-recursive.md)。

## 概述 {#overview}

`ToolCallingAdvisor` 同時實作了 `CallAdvisor` 與 `StreamAdvisor`，加上 `ToolAdvisor` 標記介面。`DefaultChatClient` 正是使用此標記介面來強制確保 Advisor 鏈中恰好只存在一個工具 Advisor——請參閱[單一 ToolAdvisor 不變性](#single-tooladvisor-invariant)。

預設的 `ToolCallingAdvisor.DEFAULT_ORDER` 為 `Ordered.HIGHEST_PRECEDENCE + 300`。這高於預設的 `MessageChatMemoryAdvisor` 順序（`HIGHEST_PRECEDENCE + 200`），該設定預設會將記憶體 Advisor 置於工具迴圈的***外部***。請參閱[記憶體與工具迴圈](./tools.md#memory-and-the-tool-loop)。

::: info
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 起已棄用，並預計於 3.0.0 中移除，改用[工作階段記憶體](../session.md)；請參閱[遷移至工作階段記憶體](../chat-memory.md#chat-memory-migration)。
:::

## Builder {#builder}

透過 `ToolCallingAdvisor.builder()` 建構 `ToolCallingAdvisor`：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .toolCallingManager(toolCallingManager)
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(toolCallingAdvisor)
    .build();
```

::: info
多數應用程式不需要直接建構 `ToolCallingAdvisor`——`DefaultChatClient` 會以合理的預設值自動註冊一個。僅在您需要非預設設定或要將其替換為自訂子類別時，才需手動建構。
:::

### Builder 選項 {#builder-options}

| 選項 | 說明 | 預設值 |
| --- | --- | --- |
| `toolCallingManager(ToolCallingManager)` | 用於執行工具呼叫的 `ToolCallingManager` 執行個體。 | 自動建構的執行個體 |
| `toolExecutionEligibilityChecker(ToolExecutionEligibilityChecker)` | 決定模型回應是否應觸發另一次工具呼叫反覆運算的述詞（Predicate）。預設會檢查 `chatResponse.hasToolCalls()`。覆寫此項以套用特定提供者的停止原因邏輯（例如，除了檢查是否存在工具呼叫外，還檢查 finish-reason 欄位）。 | `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()` |
| `advisorOrder(int)` | Advisor 在鏈中套用的順序。必須介於 `BaseAdvisor.HIGHEST_PRECEDENCE` 與 `BaseAdvisor.LOWEST_PRECEDENCE` 之間。決定其他 Advisor 是在迴圈內部還是外部執行。 | `HIGHEST_PRECEDENCE + 300` |
| `conversationHistoryEnabled(boolean)` | Advisor 是否在跨反覆運算中於內部維護對話歷程記錄。當為 `true`（預設值）時，迴圈內的每次 LLM 呼叫都會收到由 Advisor 本身管理的先前工具呼叫與回應的完整歷程記錄。當為 `false` 時，Advisor 僅轉發最新訊息——當迴圈內部的 `MemoryAdvisor` 接管歷程記錄管理時非常實用。 | `true` |
| `disableInternalConversationHistory()` | `conversationHistoryEnabled(false)` 的捷徑。 | — |

### `ToolExecutionEligibilityChecker` {#checker}

`ToolExecutionEligibilityChecker` 是一個函式介面（Functional Interface）：

```java
@FunctionalInterface
public interface ToolExecutionEligibilityChecker {
    boolean isToolCallResponse(@Nullable ChatResponse chatResponse);
}
```

預設的檢查器只要回應中帶有工具呼叫，就會觸發下一次反覆運算。您可以針對特定提供者的行為對其進行覆寫：

```java
ToolExecutionEligibilityChecker strictChecker = response ->
    response != null
        && response.hasToolCalls()
        && "tool_calls".equals(response.getMetadata().getFinishReason());

var advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(strictChecker)
    .build();
```

### 對話歷程記錄行為 {#conversation-history}

預設情況下，`ToolCallingAdvisor` 會在其迴圈內部保留完整的對話歷程記錄（使用者訊息、模型回應、工具呼叫請求、工具回應）。每次後續的反覆運算都會向模型發送完整的歷程記錄。

當記憶體位於迴圈***外部***時，這是正確的行為，因為外部的記憶體 Advisor 只會看到最終的使用者／助手交流——每次反覆運算的歷程記錄屬於 `ToolCallingAdvisor` 內部的私有職責。

在以下情況下呼叫 `disableInternalConversationHistory()`：

- 您將 `MemoryAdvisor` 置於迴圈***內部***（它將自行管理每次反覆運算的歷程記錄）。
- 您正在自行驅動迴圈，且只想轉發最新的訊息。

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()  // 由迴圈內部的記憶體 Advisor 處理歷程記錄
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // 位於迴圈內部
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor, toolCallingAdvisor)
    .build();
```

::: tip
對於自動註冊的 `ToolCallingAdvisor`，`DefaultChatClient` 會偵測任何置於迴圈內部的 `MemoryAdvisor`，並自動停用內部歷程記錄——您不需要親自呼叫 `disableInternalConversationHistory()`。只有在直接建構 `ToolCallingAdvisor` 時才需要手動呼叫。請參閱[記憶體：迴圈內部](./tools.md#inside-the-loop)。
:::

## 掛鉤方法 {#hooks}

`ToolCallingAdvisor` 在迴圈中定義明確的時間點公開了 protected 掛鉤（hook）方法。子類別可以覆寫這些掛鉤來自訂行為，而無需重新實作迴圈本身。

共有兩個平行的系列——一個用於呼叫（blocking）路徑，另一個用於串流（reactive）路徑。自訂子類別應覆寫對應的成對方法以處理這兩種模式。

### 呼叫路徑掛鉤 {#call-hooks}

```java
protected ChatClientRequest doInitializeLoop(
        ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

protected ChatClientRequest doBeforeCall(
        ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

protected ChatClientResponse doAfterCall(
        ChatClientResponse chatClientResponse, CallAdvisorChain callAdvisorChain);

protected ChatClientResponse doFinalizeLoop(
        ChatClientResponse chatClientResponse, CallAdvisorChain callAdvisorChain);

protected List<Message> doGetNextInstructionsForToolCall(
        ChatClientRequest chatClientRequest,
        ChatClientResponse chatClientResponse,
        ToolExecutionResult toolExecutionResult);
```

| 掛鉤 | 觸發時機與用途 |
| --- | --- |
| `doInitializeLoop` | 僅一次，在第一次反覆運算之前。用於設定工作階段範圍的狀態（索引、快取、擴增提示詞）。 |
| `doBeforeCall` | 每次反覆運算之前。用於插入或移除工具、變更選項或新增每次反覆運算的上下文。傳回的請求將發送給模型。 |
| `doAfterCall` | 每次反覆運算的模型回應之後。用於記錄每次反覆運算的觀察結果，或在迴圈決定是否繼續之前轉換回應。 |
| `doFinalizeLoop` | 僅一次，在迴圈結束之後。用於發送彙總指標、清理工作階段狀態或附加最終轉換。 |
| `doGetNextInstructionsForToolCall` | 決定下一次反覆運算向模型發送哪些訊息。預設行為取決於 `conversationHistoryEnabled`：當為 `true` 時，傳回完整的對話歷程記錄；當為 `false` 時，僅傳回系統訊息和最新的工具回應。這僅影響轉發給鏈其餘部分的內容——無論此設定為何，[工具呼叫限制](./tools.md#tool-call-limits)一律針對當前回合的完整歷程記錄進行評估。 |

### 串流路徑掛鉤 {#stream-hooks}

```java
protected ChatClientRequest doInitializeLoopStream(
        ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

protected ChatClientRequest doBeforeStream(
        ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

protected ChatClientResponse doAfterStream(
        ChatClientResponse chatClientResponse, StreamAdvisorChain streamAdvisorChain);

protected Flux<ChatClientResponse> doFinalizeLoopStream(
        Flux<ChatClientResponse> chatClientResponseFlux, StreamAdvisorChain streamAdvisorChain);

protected List<Message> doGetNextInstructionsForToolCallStream(
        ChatClientRequest chatClientRequest,
        ChatClientResponse chatClientResponse,
        ToolExecutionResult toolExecutionResult);
```

串流變體遵循與呼叫變體相同的語意。`doAfterStream` 作用於反覆運算資料區塊（chunk）聚合後的回應；`doFinalizeLoopStream` 則可以轉換整個輸出 `Flux`。

### 子類別範例 {#subclass-example}

`ToolSearchToolCallingAdvisor` 是 `ToolCallingAdvisor` 子類別的具體範例。它覆寫了 `doInitializeLoop` 和 `doInitializeLoopStream`，以便在工作階段開始時建立工具集的索引並擴充系統訊息，並覆寫了 `doBeforeCall` 和 `doBeforeStream`，在每次反覆運算時僅插入目前為止發現的工具。迴圈的其餘部分則繼承自基底類別。

```java
public class MyAuditingToolCallingAdvisor extends ToolCallingAdvisor {

    private final AuditService audit;

    @Override
    protected ChatClientResponse doAfterCall(
            ChatClientResponse response, CallAdvisorChain chain) {
        var toolCalls = response.chatResponse().getResult().getOutput().getToolCalls();
        for (var call : toolCalls) {
            audit.recordIntent(call.name(), call.arguments());
        }
        return response;
    }

    public static Builder<?> builder() {
        return new Builder<>();
    }

    public static class Builder<T extends Builder<T>> extends ToolCallingAdvisor.Builder<T> {

        private AuditService audit;

        public T audit(AuditService audit) {
            this.audit = audit;
            return self();
        }

        @Override
        public MyAuditingToolCallingAdvisor build() {
            // 透過 protected getter 使用繼承自 ToolCallingAdvisor.Builder 的欄位。
            return new MyAuditingToolCallingAdvisor(
                getToolCallingManager(),
                getToolExecutionEligibilityChecker(),
                getAdvisorOrder(),
                isConversationHistoryEnabled(),
                audit);
        }
    }
}
```

自引用泛型模式（`Builder<T extends Builder<T>>`）允許子類別 Builder 串聯繼承的 setter 而不會丟失子類別型別。如果您需要支援 `DefaultChatClient` 用於每次呼叫調整的複製語意，請覆寫 `newCopy()` 和 `copy()`。

## 單一 `ToolAdvisor` 不變性 {#single-tooladvisor-invariant}

`ToolAdvisor` 是一個標記介面。`DefaultChatClient` 使用它來確保任何給定的 Advisor 鏈中恰好只存在一個工具 Advisor。此不變性可防止因堆疊兩個工具呼叫 Advisor 而導致微妙的重複執行錯誤。

實際上：

- 自動註冊的 `ToolCallingAdvisor` 計為這唯一的代表。
- 如果您註冊了第二個實作 `ToolAdvisor` 的 Advisor（例如自訂子類別），`DefaultChatClient` 會略過預設註冊並使用您的 Advisor——從而維持了不變性。
- 如果您同時註冊了兩個實作 `ToolAdvisor` 的自訂 Advisor，鏈的建構將迅速失敗並拋出明確的錯誤。

若要在 Spring Boot 應用程式中替換預設值，請透過自動配置註冊您的子類別——請參閱[自訂 ToolAdvisor：自動配置整合](./tools.md#custom-tool-advisor-autoconfig)。

## 使用者控制的串流 {#user-controlled-streaming}

[使用者控制的工具執行](./tools.md#user-controlled-tool-execution)涵蓋了 blocking 變體；本節則涵蓋串流。

當手動使用 `.stream()` 驅動迴圈時，每次反覆運算都會產生一個資料區塊 `Flux`。您可以使用 `ChatClientMessageAggregator` 聚合資料區塊以進行工具呼叫偵測，同時仍將原始串流轉發給下游訂閱者（例如 SSE 端點）：

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

AtomicReference<ChatClientResponse> ref = new AtomicReference<>();

new ChatClientMessageAggregator().aggregateChatClientResponse(
    chatClient.prompt()
        .messages(prompt.getInstructions())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .stream()
        .chatClientResponse()
        .doOnNext(chunk -> forwardToSse(chunk)),  // 側邊通道發射
    ref::set
).blockLast();

ChatClientResponse response = ref.get();

while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);

    AtomicReference<ChatClientResponse> nextRef = new AtomicReference<>();
    new ChatClientMessageAggregator().aggregateChatClientResponse(
        chatClient.prompt()
            .messages(result.conversationHistory())
            .options(chatOptions)
            .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
            .stream()
            .chatClientResponse()
            .doOnNext(chunk -> forwardToSse(chunk)),
        nextRef::set
    ).blockLast();

    response = nextRef.get();
}
```

這種模式較為冗長。在大多數情況下，您應該優先考慮[在迴圈內部放置自訂 Advisor](#observing-the-tool-calling-loop)——保留架構的迴圈，僅攔截資料區塊串流。

## 觀察工具呼叫迴圈 {#observing-the-tool-calling-loop}

對於大多數觀察使用案例——將中繼進度串流傳輸到 UI、將工具呼叫事件轉發到稽核記錄、記錄每次反覆運算的指標——無需停用自動註冊或自行驅動迴圈。只需為自訂 Advisor 指定大於 `ToolCallingAdvisor.DEFAULT_ORDER` 的順序，將其置於迴圈***內部***即可：

```java
public class ToolCallObservingAdvisor implements CallAdvisor, StreamAdvisor {

    private final Consumer<ChatClientResponse> observer;

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 400;  // 位於 ToolCallingAdvisor 內部（順序 300）
    }

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
        // 每次反覆運算的請求都包含來自先前反覆運算的 ToolResponseMessage
        request.prompt().getInstructions().forEach(msg -> log.debug("Message: {}", msg));
        ChatClientResponse response = chain.nextCall(request);
        observer.accept(response);
        return response;
    }

    @Override
    public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
        // 觀察包含工具呼叫請求區塊在內的每個區塊
        return chain.nextStream(request).doOnNext(observer);
    }
}
```

將觀察 Advisor 與自動註冊的 `ToolCallingAdvisor` 一起註冊：

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(new ToolCallObservingAdvisor(chunk -> forwardToSse(chunk)))
    .build();

String response = chatClient.prompt()
    .user("What is the weather in Amsterdam and Paris?")
    .tools(new WeatherTools())
    .call()
    .content();
```

`ToolCallObservingAdvisor` 會在每次反覆運算時執行；主呼叫方不會收到工具呼叫資料區塊，因為 `ToolCallingAdvisor` 會從其傳回的串流中將它們過濾掉。
串流呼叫方仍會收到工具呼叫引數差異（delta），這些不是工具呼叫（請參閱[串流工具呼叫引數](./tools.md#streaming-tool-call-arguments)）。

## 直接返回 {#return-direct}

當工具的 `ToolMetadata` 設定了 `returnDirect = true` 時，`ToolCallingAdvisor` 會：

1. 正常執行工具呼叫。
2. 偵測 `ToolExecutionResult` 中的 `returnDirect` 旗標。
3. 跳出迴圈。
4. 將工具執行結果直接作為 `ChatResponse` 傳回給呼叫方，其生成內容即為該工具的輸出。

模型永遠不會看到工具的結果——往返過程被略過了。這在工具的輸出即為最終答案（例如 RAG 檢索），或者當工具應終止代理（agent）的推論迴圈時非常實用。

::: info
如果模型在單次反覆運算中請求了多個工具呼叫，則只有當呼叫的***所有***工具都設定了 `returnDirect = true` 時，才會採用 `returnDirect`。否則，結果將被送回模型並繼續迴圈。關於在工具定義上宣告該旗標的詳細資訊，請參閱[直接返回](./tools.md#return-direct)。
:::

## 暫停以等待確認 {#pausing-for-confirmation}

當 `ToolCallingManager` 透過擲出 `ToolCallConfirmationRequiredException` 報告某個工具呼叫需要人工確認時，`ToolCallingAdvisor` 會停止迴圈，而不執行回覆中的任何呼叫。
它將回覆傳回給呼叫方，並在回應元資料中的 `ToolCallDecisions.AWAITING_DECISION_METADATA_KEY` 下附帶等待決定的呼叫金鑰。
進行串流傳輸時，最後一個資料區塊會攜帶工具呼叫和金鑰，並保留回覆的 finish reason。

迴圈暫停期間，Advisor 不會保留任何狀態。
應用程式透過 `ToolCallingManager` 執行這些決定，並在下一次請求中發送工具結果，這將開啟一個新的迴圈。
哪些呼叫需要確認是在管理員上設定的，而不是在 Advisor 上。
請參閱[工具呼叫確認](./tool-call-confirmation.md)。

## 退出自動註冊 {#opting-out}

若要全域停用 `ToolCallingAdvisor` 自動註冊（針對來自自動配置的 `ChatClient` 的每次呼叫）：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

若僅針對單次呼叫停用：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

關閉自動註冊後，透過 `.tools(…)` 傳遞的工具仍會發送給模型，但回應中的工具呼叫***不會***自動執行。此時您將處於[使用者控制模式](./tools.md#user-controlled-tool-execution)。

## 另請參閱 {#see-also}

- [工具呼叫：工具呼叫迴圈](./tools.md#the-tool-calling-loop) — 概念性概述
- [工具呼叫：記憶體與工具迴圈](./tools.md#memory-and-the-tool-loop) — 內部／外部順序
- [工具呼叫：擴充迴圈](./tools.md#extending-the-loop) — 自訂子類別的自動配置擴充點
- [工具搜尋工具](./tool-search-tool.md) — `ToolSearchToolCallingAdvisor`，實作漸進式工具揭露的具體子類別
- [工具呼叫確認](./tool-call-confirmation.md) — 暫停迴圈直到人工允許或拒絕工具呼叫
- [遞迴 Advisor](../advisors-recursive.md) — 底層遞迴 Advisor 模式
- [Advisors](../advisors.md) — 更廣泛的 Advisor 系統