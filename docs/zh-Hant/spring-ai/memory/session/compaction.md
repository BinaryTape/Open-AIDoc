# 壓縮

隨著對話增長，它會超出模型的上下文視窗 (context window)。
壓縮會在保持對話連貫性的同時，縮小使用中檢視 (active view) 以符合大小。
它由兩個抽象概念驅動：**觸發器 (trigger)** 決定時機，**策略 (strategy)** 決定哪些內容移出檢視。

## 入口點 {#_entry_point}

`SessionService.compact(id, trigger, strategy)` 會針對使用中檢視評估觸發器，並僅在觸發時才執行策略。
策略的結果會記錄為一個 `COMPACTION` 邊界事件，後續緊接著摘要事件，並以單次帶有版本檢查的附加 (append) 操作寫入；當沒有任何內容需要移出檢視時，則不會寫入任何內容。
記錄 (log) 絕不會被修改：邊界指定了從那時起構成檢視的各個事件。

```java
CompactionResult result = sessionService.compact(sessionId,
        new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

result.isUnchanged();           // 沒有內容移出檢視，未寫入任何內容
result.coveredEvents();         // 移出檢視的事件；它們仍保留在記錄中
result.pinnedEvents();          // 保留在檢視最前端：系統提示詞、前言、先前的摘要
result.preservedEvents();       // 逐字保留的近期事件
result.summary();               // 作為訊息呈現的摘要回合；若為單純視窗則為空
result.tokensEstimatedSaved();  // 估算值，扣除摘要後的淨值

// 無條件壓縮
sessionService.compact(sessionId, request -> true, strategy);
```

配合 `ChatClient` 使用時，[`SessionTurnAdvisor`](./chat-client.md) 會在呼叫返回後立即呼叫 `compact`，因此應用程式本身很少需要手動呼叫它。

![壓縮型別](/spring-ai/session/session-compaction-classes.svg)

![壓縮階段流程](/spring-ai/session/session-compaction-sequence.svg)

## 觸發器 {#_triggers}

`CompactionTrigger` 是一個函式式介面，負責根據 `CompactionRequest` 做出決策：該請求包含工作階段、其使用中檢視以及該檢視的回合數 (turn count)。

```java
// 檢視中超過 20 個回合：僅計算非合成的使用者訊息
new TurnCountTrigger(20);

// 檢視的預估 Token 數達到 4000
TokenCountTrigger.builder().threshold(4000).build();
TokenCountTrigger.builder().threshold(4000).tokenCountEstimator(myEstimator).build();

// 符合多個條件中的任一個
CompositeCompactionTrigger.anyOf(new TurnCountTrigger(20), TokenCountTrigger.builder().threshold(4000).build());
```

`TokenCountTrigger` 會透過 `TokenCountEstimator`（預設為 JTokkit）計算發送給模型的內容——包括最新儲存的系統訊息、摘要與對話內容；這與 Token 預算採用的度量標準相同，因此閾值與預算皆以相同單位表示。

## 視窗策略 {#_the_window_strategy}

`WindowCompactionStrategy` 會將近期的對話保留在檢視中，並將其餘部分覆蓋 (cover)。
`CompactionWindow` 決定保留的範圍：最近的事件、最近的回合，或是符合 Token 預算的大小。

```java
WindowCompactionStrategy.builder().lastEvents(20).build();     // 預設視窗：最近 20 個事件
WindowCompactionStrategy.builder().lastTurns(10).build();      // 最近 10 個回合
WindowCompactionStrategy.builder().tokenBudget(4000).build();  // 容納於 4000 個預估 Token 內的內容

WindowCompactionStrategy.builder()
    .window(CompactionWindow.lastTurns(10))
    .tokenCountEstimator(myEstimator)                           // 用於 Token 預算及節省量估算
    .build();
```

| 視窗 | 保留內容 | 最適合情境 |
| --- | --- | --- |
| `lastEvents(n)` | 最近 `n` 個對話事件 | 可預期且零運算開銷的視窗 |
| `lastTurns(n)` | 最近 `n` 個完整回合，讓視窗順應對話的結構：十個簡短回合與十個繁重工具呼叫的回合皆計算為十個 | 具備回合結構的對話 |
| `tokenBudget(maxTokens)` | 扣除釘選事件的 Token 後，預估 Token 數能容納在預算內作為連續字尾的最新事件 | 嚴格的上下文視窗限制 |

### 單次執行流程 {#_one_pass}

無論採用何種視窗，單次執行 (pass) 的處理步驟皆相同：

![視窗策略如何選擇切割點](/spring-ai/session/session-compaction-activity.svg)

1. 最新儲存的系統訊息會被釘選在檢視的最前端，且絕不會被摘要。
   所有更早儲存的系統訊息都會被取代，並在進行切割的單次執行中移出檢視，無論其位於何處，即使在保留的視窗內部亦同。
2. 第一個回合之前的事件（預先植入的前言）也會被釘選。
3. 若沒有摘要器，先前執行所留下的摘要會被釘選並順延保留；若有摘要器，該摘要會作為先前的摘要傳遞給摘要器，並被新的摘要覆蓋。
4. 視窗會在回合之間給出原始切割點。
   切割點會往前推進到下一個回合的起點，確保回合絕不會被切斷；而當切割點會覆蓋所有內容時，則會退回到最新的回合，使得最新回合即使單獨超出視窗大小也能被保留。
5. 切割點之前的回合會移出檢視（被覆蓋），其餘回合則保留。

釘選事件不佔用事件或回合視窗的名額，並且會優先從 Token 預算中扣除。
配置 Token 預算時，請確保扣除釘選事件後仍能為對話保留空間，或者將系統提示詞排除在工作階段之外。

無論使用何種視窗，皆具備以下兩項保證：

- **保留的視窗必定從某個回合開始。**
  工具結果或助理回覆絕不會在缺少啟動該回合的使用者訊息之情況下單獨被保留。
- **最新的回合始終會被保留。**
  當最新回合單獨超出視窗大小時（例如冗長的工具呼叫迴圈），它依然會被保留，因此壓縮作業絕不會覆蓋進行中的回合。
  當沒有可供切割的回合時，不會覆蓋任何內容，也不會呼叫摘要器。

```text
3 個事件的視窗      [u1, a1, u2, a2a, | a2b, u3, a3]   原始切割點落在第 2 回合內部
保留內容            [u1, a1, u2, a2a, a2b, | u3, a3]   推進至下一個回合的起點
```

### 特殊邊界情況 {#_the_tricky_cases}

`S` 代表已儲存的系統訊息，`U` 與 `A` 分別為使用者與助理訊息，`Σ` 代表摘要回合。

| 情況 | 處理前的檢視 | 視窗 | 處理後的檢視 | 被覆蓋的內容 |
| --- | --- | --- | --- | --- |
| 切割點落在回合中途 | `U1 A1 U2 A2a A2b U3 A3` | `lastEvents(3)` | `U3 A3` | `U1 A1 U2 A2a A2b` |
| 僅最新回合本身就超出視窗大小 | `U1 A1 U2 A2 A3 A4` | `lastEvents(2)` | `U2 A2 A3 A4` | `U1 A1` |
| 整個歷程記錄僅為單一過大回合 | `U1 A1 A2 A3` | `lastEvents(2)` | 不變 | 無 |
| 工作階段中途更新系統訊息，無需切割 | `S:v1 U1 A1 S:v2 U2 A2` | `lastEvents(20)` | 不變 | 無 |
| 系統提示詞儲存於舊回合中 | `U1 S A1 U2 A2 U3 A3` | `lastEvents(2)` | `S U3 A3` | `U1 A1 U2 A2` |
| 包含系統提示詞的 Token 預算（提示詞 11 個 Token，每回合 21 個） | `S U A U A` | `tokenBudget(45)` | `S U A` | 較舊的回合 |
| 包含先前摘要的摘要器處理 | `Σold U1 A1 U2 A2 U3 A3` | `lastEvents(2)` + 摘要器 | `Σnew U3 A3` | `Σold U1 A1 U2 A2` |

在第四種情況中，`S:v1` 會保留在檢視中直到某次切割將其覆蓋；無論如何，advisor 只會使用最新儲存的系統訊息。
在第六種情況中，系統提示詞的 Token 會先從預算中扣除，剩餘 34 個，因此只能容納最新的回合；若無系統提示詞，則兩個回合（42 個 Token）皆能容納。

## 為移出檢視的內容產生摘要 {#session-compaction-summarizer}

`CompactionSummarizer` 會將被覆蓋的回合濃縮為代表它們的摘要回合：包含一個使用者「影子提示詞 (shadow prompt)」與一個助理摘要，使模型能持續維持使用者與助理交替出現的結構。
它是一個函式式介面，接收 `SummaryRequest`（包含工作階段、作為基礎的先前摘要、被覆蓋的事件以及用於維持連續性的保留事件），並傳回摘要回合的訊息。
若摘要器未傳回任何訊息，則視為拒絕執行：檢視維持原狀且不寫入任何內容，確保失敗的模型呼叫絕不會遺失歷程記錄。

`ChatModelSummarizer` 會要求 `ChatModel` 進行滾動式摘要，若希望由較小的模型處理，可以設定專屬的 `ChatOptions`。
先前的摘要會作為上下文回傳，因此每次產生的摘要都會建立在先前的基礎之上，且會引用前 `overlapSize` 個保留事件以確保連貫性；已儲存的系統訊息絕不會包含在內。

```java
CompactionStrategy strategy = WindowCompactionStrategy.builder()
    .lastTurns(10)
    .summarizer(ChatModelSummarizer.builder(chatModel)
        .chatOptions(ChatOptions.builder().model("small-model").build())  // 選用：摘要呼叫的選項
        .overlapSize(2)                             // 引用以維持連貫性的保留事件數；預設為 2
        .systemPrompt("...")                        // 選用：摘要呼叫的系統提示詞
        .shadowPrompt("Fasse unser Gespräch zusammen.")  // 選用：開啟摘要回合的使用者訊息
        .eventFormatter(event -> ...)               // 選用：事件在提示詞中的呈現格式
        .onSummarizationFailure(request -> ...)     // 選用：呼叫失敗或回覆為空白時的回呼函式
        .build())
    .build();
```

摘要呼叫會直接發送至 `ChatModel`：沒有任何 advisor 會接收到它，且它絕不會被作為對話儲存。

失敗的模型呼叫或 `null`／空白的回覆會以 `WARN` 等級記錄，並觸發失敗回呼函式，而檢視保持不變。
摘要器會捕捉失敗模型呼叫所產生的例外狀況，因此不會向外傳播。
單次執行中其他地方拋出的例外狀況（例如來自您自訂的策略或摘要器）則會從 `SessionService.compact` 傳播出去；`SessionTurnAdvisor` 會將其捕捉並記錄，確保使用者的呼叫仍然能夠成功完成。

`EventText.of(event)` 是 Token 估算與預設提示詞所採用的單行事件呈現格式：`User: …`、`Assistant: …`、`Assistant [tool calls: name(args)]`、`Tool [responses: name -> data]`。
因此，工具呼叫與工具結果會計算其完整呈現的文字，而非其呼叫 `getText()` 的結果（兩者的 `getText()` 皆為 `null`）。

## 如何記錄單次執行結果 {#session-compaction-boundary}

策略負責回答一個問題：檢視現在應該長什麼樣子？
儲存庫則面臨另一個問題：我該寫入什麼？
無論採用何種策略，答案的格式都是固定的：一個負載 (payload) 為 `CompactionBoundary` 的 `COMPACTION` 事件，後續緊接著每個摘要訊息對應的一個合成 `MESSAGE` 事件，並透過 `appendEvents(sessionId, events, expectedVersion)` 進行附加寫入。

- **檢視是透過 ID 指定，而非位置。**
  邊界會依檢視順序列出釘選、摘要與保留事件的 ID；在第一個邊界之前儲存的釘選系統訊息，在後續的每個邊界中都會再次被指定。
- **未被指定的內容即為被覆蓋。**
  被覆蓋的事件不會被列出；系統會保留 `coveredEventCount` 與 `tokensEstimatedSaved` 以供報告使用。
- **檢視會在每次讀取時動態投影。**
  `CompactionBoundary.project(log)` 會對照記錄解析最新邊界的 ID，然後附加該邊界之後的所有事件。
  邊界本身以及較舊的邊界都不會出現在檢視中。

```text
處理前的記錄    U1 A1 ⊥1 Σold U2 A2 U3 A3
處理前的檢視    Σold U2 A2 U3 A3                 (⊥1 指定了 Σold；U2 A2 U3 A3 隨後跟進)

採用 lastEvents(2) 的摘要執行：
  covered   = [Σold U2 A2]      pinned = []      preserved = [U3 A3]      summary = [Σnew]

附加寫入        ⊥2 {summary: [Σnew], preserved: [U3, A3]}   Σnew

處理後的記錄    U1 A1 ⊥1 Σold U2 A2 U3 A3 ⊥2 Σnew
處理後的檢視    Σnew U3 A3
```

每個現有事件都會保持其原有位置與內容。
`Σold` 仍保留在記錄中，因此它依然能呈現出在此次執行之前提供給模型的內容。
新的摘要是由動態投影置於 `U3` 之前，而非透過寫入操作調整：寫入只是一次單純的附加 (append)，這既保證了操作的低開銷，也確保記錄能忠實保留歷史。