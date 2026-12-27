# ToolCallingAdvisor

`ToolCallingAdvisor` 是在 Spring AI 2.0 中掌控工具執行生命週期的遞迴 Advisor。
它由 `DefaultChatClient` 自動註冊，並驅動請求/回應迴圈，直到模型產生不包含工具呼叫的回應為止。

本頁面是 Builder API、設定選項、掛鉤方法（hook methods）和擴充模式的參考指南。
關於迴圈的概念性總覽，請參閱[工具呼叫迴圈](./loop.md#the-tool-calling-loop)。
關於更廣泛的遞迴 Advisor 模式，請參閱[遞迴 Advisor](../advisors/recursive.md)。

## 總覽 {#overview}

`ToolCallingAdvisor` 實作了 `CallAdvisor` 與 `StreamAdvisor`，以及 `ToolAdvisor` 標記介面。
`DefaultChatClient` 正是使用此標記介面來強制確保 Advisor 鏈中最多只存在一個工具 Advisor——請參閱[單一 ToolAdvisor 不變性](#single-tooladvisor-invariant)。

預設的 `ToolCallingAdvisor.DEFAULT_ORDER` 為 `Ordered.HIGHEST_PRECEDENCE + 300`。
這高於預設的 `MessageChatMemoryAdvisor` 順序（`HIGHEST_PRECEDENCE + 200`），該設定預設會將記憶體 Advisor 置於工具迴圈***之外***。
請參閱[記憶體與工具迴圈](./loop.md#memory-and-the-tool-loop)。

::: info
自 2.1.0 起，`MessageChatMemoryAdvisor` 和 `ChatMemory` API 已被棄用，並預計於 3.0.0 中移除，改由[工作階段記憶體](../memory/session/index.md)取代；請參閱[遷移至工作階段記憶體](../upgrading/session-memory.md)。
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
大多數應用程式不需要直接建構 `ToolCallingAdvisor`——`DefaultChatClient` 會使用合理的預設值自動註冊一個。
只有在需要非預設設定或使用自訂子類別進行替換時，才需要手動建構它。
:::

### Builder 選項 {#builder-options}

| 選項 | 說明 | 預設值 |
| --- | --- | --- |
| `toolCallingManager(ToolCallingManager)` | 用於執行工具呼叫的 `ToolCallingManager` 執行個體。 | 自動建置的執行個體 |
| `toolExecutionEligibilityChecker(ToolExecutionEligibilityChecker)` | 決定模型回應是否應觸發另一次工具呼叫反覆運算的述詞（Predicate）。預設會檢查 `chatResponse.hasToolCalls()`。可覆寫此選項以套用特定供應商的停止原因邏輯（例如，除了檢查工具呼叫是否存在外，還檢查結束原因欄位）。 | `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()` |
| `advisorOrder(int)` | Advisor 在鏈中套用的順序。必須大於 `BaseAdvisor.HIGHEST_PRECEDENCE` 且小於 `BaseAdvisor.LOWEST_PRECEDENCE`。決定其他哪些 Advisor 在迴圈內部或外部執行。 | `HIGHEST_PRECEDENCE + 300` |
| `conversationHistoryEnabled(boolean)` | Advisor 是否在跨反覆運算時於內部維護對話歷程記錄。當為 `true`（預設值）時，迴圈內部的每次 LLM 呼叫都會收到由 Advisor 本身管理的先前工具呼叫與回應的完整歷程記錄。當為 `false` 時，Advisor 僅轉發最新訊息——當迴圈內部的 `MemoryAdvisor` 接管歷程記錄管理時非常實用。 | `true` |
| `disableInternalConversationHistory()` | `conversationHistoryEnabled(false)` 的捷徑。 | — |

### `ToolExecutionEligibilityChecker` {#checker}

`ToolExecutionEligibilityChecker` 是一個 `Function<ChatResponse, Boolean>`，因此可使用 Lambda 實作其 `apply` 方法：

```java
public interface ToolExecutionEligibilityChecker extends Function<ChatResponse, Boolean> {

    default boolean isToolCallResponse(@Nullable ChatResponse chatResponse) {
        return chatResponse != null && apply(chatResponse);
    }
}
```

對於 `null` 回應，`isToolCallResponse` 會傳回 `false`，因此此函式永遠不會接收到 `null`。

預設的檢查器會在回應帶有工具呼叫時觸發下一次反覆運算。
若需要特定供應商的行為，可以將其覆寫：

```java
ToolExecutionEligibilityChecker strictChecker = response ->
    response.hasToolCalls()
        && response.getResult().getMetadata().getFinishReasonCategory() == FinishReasonCategory.TOOL_CALL;

var advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(strictChecker)
    .build();
```

### 對話歷程記錄行為 {#conversation-history}

預設情況下，`ToolCallingAdvisor` 會在其迴圈內部保留完整的對話歷程記錄（使用者訊息、模型回應、工具呼叫請求、工具回應）。
後續的每次反覆運算都會向模型發送完整的歷程記錄。

當記憶體位於迴圈***外部***時，這是正確的行為，因為外部的記憶體 Advisor 只會看到最終的使用者/助理對話交換——每次反覆運算的歷程記錄屬於 `ToolCallingAdvisor` 的內部私有事務。

在以下情況下設定 `disableInternalConversationHistory()`：

- 你將 `MemoryAdvisor` 置於迴圈***內部***（它將自行管理每次反覆運算的歷程記錄）。
- 你自行驅動迴圈，且只想轉發最新訊息。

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
在使用自動註冊的 `ToolCallingAdvisor` 時，`DefaultChatClient` 會偵測放置在迴圈內部的任何 `MemoryAdvisor` 並自動停用內部歷程記錄——你不需要自行呼叫 `disableInternalConversationHistory()`。
只有在直接建構 `ToolCallingAdvisor` 時才需要手動呼叫。
請參閱[記憶體：迴圈內部](./loop.md#inside-the-loop)。
:::

## 掛鉤方法 {#hooks}

`ToolCallingAdvisor` 在迴圈中定義明確的節點公開了受保護的掛鉤方法（hook methods）。
子類別可以覆寫這些掛鉤來自訂行為，而無需重新實作迴圈本身。

這裡有兩個平行的系列——一個用於呼叫（阻塞）路徑，另一個用於串流（反應式）路徑。
自訂子類別應覆寫對應的組合以同時處理這兩種模式。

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
| `doInitializeLoop` | 僅執行一次，在第一次反覆運算之前。用於設定工作階段範圍的狀態（索引、快取、增強 Prompt）。 |
| `doBeforeCall` | 在每次反覆運算之前。用於插入或移除工具、變更選項，或新增每次反覆運算的上下文。傳回的請求將發送給模型。 |
| `doAfterCall` | 在每次反覆運算的模型回應之後。用於記錄每次反覆運算的觀察結果，或在迴圈決定是否繼續之前轉換回應。 |
| `doFinalizeLoop` | 僅執行一次，在迴圈結束之後。用於發出彙總指標、清理工作階段狀態，或附加最終轉換。 |
| `doGetNextInstructionsForToolCall` | 決定下一次反覆運算要向模型發送哪些訊息。預設行為取決於 `conversationHistoryEnabled`：當為 `true` 時，傳回完整的對話歷程記錄；當為 `false` 時，僅傳回系統訊息和最新的工具回應。這僅影響轉發給鏈中其餘部分的內容——無論此設定為何，[工具呼叫限制](./reference.md#tool-call-limits)一律根據當前回合的完整歷程記錄進行評估。 |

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

串流變體遵循與呼叫變體相同的語意。
`doAfterStream` 會在該反覆運算的所有區塊（chunks）聚合後的回應上運作。
`doFinalizeLoopStream` 僅接收串流區塊之後發出的內容（例如用量校正或暫停的回覆），因為區塊已經被傳遞；當工具直接傳回結果或超出工具呼叫限制時，不會呼叫它。

### 子類別範例 {#subclass-example}

`ToolSearchToolCallingAdvisor` 是 `ToolCallingAdvisor` 子類別的具體範例。
它覆寫了 `doInitializeLoop` 與 `doInitializeLoopStream`，以在工作階段開始時對工具集建立索引並增強系統訊息；並覆寫了 `doBeforeCall` 與 `doBeforeStream`，以便在每次反覆運算時僅注入目前為止探索到的工具。
迴圈的其餘部分則繼承自基底類別。

```java
public class MyAuditingToolCallingAdvisor extends ToolCallingAdvisor {

    private final AuditService audit;

    protected MyAuditingToolCallingAdvisor(ToolCallingManager toolCallingManager,
            ToolExecutionEligibilityChecker toolExecutionEligibilityChecker, int advisorOrder,
            boolean conversationHistoryEnabled, AuditService audit) {
        super(toolCallingManager, toolExecutionEligibilityChecker, advisorOrder, conversationHistoryEnabled);
        this.audit = audit;
    }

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
            // 透過受保護的 Getter 使用來自 ToolCallingAdvisor.Builder 繼承的欄位。
            return new MyAuditingToolCallingAdvisor(
                getToolCallingManager(),
                getToolExecutionEligibilityChecker(),
                getAdvisorOrder(),
                isConversationHistoryEnabled(),
                audit);
        }

        @Override
        protected ToolCallingAdvisor.Builder<?> newCopy() {
            return new Builder<>();
        }

        @Override
        public ToolCallingAdvisor.Builder<?> copy() {
            Builder<?> copy = (Builder<?>) super.copy();
            copy.audit = this.audit;
            return copy;
        }
    }
}
```

自我引用的泛型模式（`Builder<T extends Builder<T>>`）允許子類別的 Builder 鏈結繼承的 Setter，而不會遺失子類別型別。
Builder 覆寫了 `newCopy()` 和 `copy()`，使得其複本仍是具有相同 `audit` 值的 `MyAuditingToolCallingAdvisor.Builder`。
當你註冊 Builder 以進行自動註冊時，這是必需的，請參閱[自動設定整合](./loop.md#custom-tool-advisor-autoconfig)。
`ChatClient` 會在每次請求時對 Builder 呼叫 `copy()`；若未覆寫，複本將會是一般的 `ToolCallingAdvisor.Builder`，而自動註冊的 Advisor 也會是一般的 `ToolCallingAdvisor`。

## 單一 `ToolAdvisor` 不變性 {#single-tooladvisor-invariant}

`ToolAdvisor` 是一個標記介面。
`DefaultChatClient` 使用它來強制確保在任何指定的 Advisor 鏈中最多只存在一個工具 Advisor。
該不變性可防止因堆疊兩個工具呼叫 Advisor 而導致難以察覺的重複執行錯誤。

在實務上：

- 自動註冊的 `ToolCallingAdvisor` 算作這唯一的一個。
- 如果你註冊了一個實作 `ToolAdvisor` 的 Advisor（例如自訂子類別），`DefaultChatClient` 會略過預設註冊並使用你的 Advisor——不變性得以維持。
- 如果你同時註冊了兩個實作 `ToolAdvisor` 的自訂 Advisor，鏈的建構將快速失敗並顯示明確的錯誤。

若要在 Spring Boot 應用程式中替換預設值，請透過自動設定註冊你的子類別——請參閱[自訂 ToolAdvisor：自動設定整合](./loop.md#custom-tool-advisor-autoconfig)。

## 使用者控制的串流 {#user-controlled-streaming}

[使用者控制的工具執行](./loop.md#user-controlled-tool-execution)介紹了阻塞式變體；本節則介紹串流。

當使用 `.stream()` 手動驅動迴圈時，每次反覆運算都會產生一個區塊 `Flux`。
你可以使用 `ChatClientMessageAggregator` 聚合這些區塊以進行工具呼叫偵測，同時仍將原始串流轉發給下游訂閱者（例如 SSE 端點）：

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ToolCallingChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

AtomicReference<ChatClientResponse> ref = new AtomicReference<>();

new ChatClientMessageAggregator().aggregateChatClientResponse(
    chatClient.prompt()
        .messages(prompt.getInstructions())
        .tools(tools)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .stream()
        .chatClientResponse()
        .doOnNext(chunk -> forwardToSse(chunk)),  // 邊路發送 (side-channel emission)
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
            .tools(tools)
            .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
            .stream()
            .chatClientResponse()
            .doOnNext(chunk -> forwardToSse(chunk)),
        nextRef::set
    ).blockLast();

    response = nextRef.get();
}
```

這種模式較為冗長。
在大多數情況下，你應該偏向[在迴圈內部放置自訂 Advisor](#observing-the-tool-calling-loop)——這樣可以保留架構的迴圈，且僅攔截區塊串流。

## 觀察工具呼叫迴圈 {#observing-the-tool-calling-loop}

對於大多數觀察使用案例——將中繼進度串流傳輸到 UI、將工具呼叫事件轉發到稽核日誌、記錄每次反覆運算的指標——無需停用自動註冊或自行驅動迴圈。
只需為自訂 Advisor 指定大於 `ToolCallingAdvisor.DEFAULT_ORDER` 的順序，即可將其放置在迴圈***內部***：

```java
public class ToolCallObservingAdvisor implements CallAdvisor, StreamAdvisor {

    private static final Logger logger = LoggerFactory.getLogger(ToolCallObservingAdvisor.class);

    private final Consumer<ChatClientResponse> observer;

    public ToolCallObservingAdvisor(Consumer<ChatClientResponse> observer) {
        this.observer = observer;
    }

    @Override
    public String getName() {
        return "ToolCallObservingAdvisor";
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 400;  // 位於 ToolCallingAdvisor 內部 (HIGHEST_PRECEDENCE + 300)
    }

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
        // 每次反覆運算的請求都包含來自先前反覆運算的 ToolResponseMessages
        request.prompt().getInstructions().forEach(msg -> logger.debug("Message: {}", msg));
        ChatClientResponse response = chain.nextCall(request);
        observer.accept(response);
        return response;
    }

    @Override
    public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
        // 觀察每個區塊，包括工具呼叫請求區塊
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

`ToolCallObservingAdvisor` 會在每次反覆運算中執行；主要呼叫端不會收到工具呼叫區塊，因為 `ToolCallingAdvisor` 會將它們從傳回的串流中過濾掉，但因[確認](./confirmation.md)而暫停的回覆除外。
串流呼叫端仍會收到工具呼叫引數增量（deltas），這些不屬於工具呼叫（請參閱[串流工具呼叫引數](./loop.md#streaming-tool-call-arguments)）。

## 直接返回 {#return-direct}

當工具的 `ToolMetadata` 具有 `returnDirect = true` 時，`ToolCallingAdvisor` 會：

1. 正常執行工具呼叫。
2. 偵測 `ToolExecutionResult` 中的 `returnDirect` 旗標。
3. 跳出迴圈。
4. 將工具執行結果直接作為 `ChatResponse` 傳回給呼叫端，其生成內容即為工具的輸出。

模型永遠不會看到工具結果——來回往返（round-trip）被略過。
這在工具的輸出即為最終答案（例如 RAG 擷取）或工具應終止 Agent 的推論迴圈時非常實用。

::: info
如果模型在單次反覆運算中請求了多個工具呼叫，則只有在所有被呼叫的工具都具有 `returnDirect = true` 時，才會採用 `returnDirect`。
否則，結果將發送回模型並繼續迴圈。
關於在工具定義上宣告該旗標的詳細資訊，請參閱[直接返回](./reference.md#return-direct)。
:::

## 暫停以等待確認 {#pausing-for-confirmation}

當 `ToolCallingManager` 透過擲出 `ToolCallConfirmationRequiredException` 回報某個工具呼叫需要人員確認時，`ToolCallingAdvisor` 會停止迴圈，而不執行該回覆中的任何呼叫。
它會將回覆傳回給呼叫端，並在回應元資料的 `ToolCallDecisions.AWAITING_DECISION_METADATA_KEY` 下附帶等待決策的呼叫金鑰。
進行串流處理時，最後一個區塊會攜帶工具呼叫與這些金鑰，並保留該回覆的結束原因。

Advisor 在迴圈暫停期間不保留任何狀態。
應用程式透過 `ToolCallingManager` 執行決策，並將工具結果作為下一次請求發送，從而啟動一個新的迴圈。
哪些呼叫需要確認是在管理器上設定的，而非在 Advisor 上設定。
請參閱[工具呼叫確認](./confirmation.md)。

## 退出自動註冊 {#opting-out}

若要全域停用 `ToolCallingAdvisor` 自動註冊（針對來自自動設定的 `ChatClient` 的每次呼叫）：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

若僅針對單次呼叫停用它：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

關閉自動註冊後，透過 `.tools(…)` 傳遞的工具會發送給模型，但回應中的工具呼叫***不會***自動執行。
此時你將進入[使用者控制模式](./loop.md#user-controlled-tool-execution)。

## 相關參閱 {#see-also}

- [工具呼叫：工具呼叫迴圈](./loop.md#the-tool-calling-loop) — 概念性總覽
- [工具呼叫：記憶體與工具迴圈](./loop.md#memory-and-the-tool-loop) — 內部/外部順序設定
- [工具呼叫：擴充迴圈](./loop.md#extending-the-loop) — 適用於自訂子類別的自動設定擴充點
- [工具搜尋工具](./tool-search.md) — `ToolSearchToolCallingAdvisor`，實作漸進式工具揭露的具體子類別
- [工具呼叫確認](./confirmation.md) — 暫停迴圈直到人員允許或拒絕工具呼叫
- [遞迴 Advisor](../advisors/recursive.md) — 底層的遞迴 Advisor 模式
- [Advisor](../advisors/index.md) — 更廣泛的 Advisor 系統