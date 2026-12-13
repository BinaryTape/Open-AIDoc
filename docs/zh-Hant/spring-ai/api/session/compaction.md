# 壓縮 (Compaction)

當對話增長時，它會超出模型的上下文視窗 (context window)。
壓縮會在保持對話連貫性的同時縮小現用檢視 (active view) 以符合大小限制。
兩個抽象概念驅動了此機制：**觸發器 (trigger)** 決定何時進行，**策略 (strategy)** 決定哪些內容移出現用檢視。

## 進入點 {#_entry_point}

`SessionService.compact(id, trigger, strategy)` 會評估現用檢視上的觸發器，且僅在觸發時才執行策略。
策略的結果會記錄為一個 `COMPACTION` 邊界事件，隨後是摘要事件，並在單次經過版本檢查的附加操作 (append) 中完成；當檢視中沒有任何內容需要移出時，不會寫入任何內容。
記錄 (log) 絕不會被修改：邊界事件會指定從那時起構成檢視的事件。

```java
CompactionResult result = sessionService.compact(sessionId,
        new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

result.isUnchanged();           // 檢視中沒有任何內容移出，未寫入任何內容
result.coveredEvents();         // 移出檢視的事件；它們仍保留在記錄中
result.pinnedEvents();          // 保留在檢視最前方的內容：系統提示詞、前導內容、先前的摘要
result.preservedEvents();       // 逐字保留的近期事件
result.summary();               // 作為訊息的摘要輪次；純視窗模式下為空
result.tokensEstimatedSaved();  // 預估值，已扣除摘要

// 無條件壓縮
sessionService.compact(sessionId, request -> true, strategy);
```

搭配 `ChatClient` 使用時，[`SessionTurnAdvisor`](./chat-client.md) 會在呼叫返回後呼叫 `compact`，因此應用程式本身很少需要手動呼叫它。

![壓縮型別](/spring-ai/session/session-compaction-classes.svg)

![壓縮傳遞流程](/spring-ai/session/session-compaction-sequence.svg)

## 觸發器 {#_triggers}

`CompactionTrigger` 是一個函式介面 (functional interface)，負責根據 `CompactionRequest` 做出決定：該請求包含工作階段、其現用檢視以及檢視的輪次計數。

```java
// 檢視中超過 20 個輪次：計算非合成的使用者訊息
new TurnCountTrigger(20);

// 檢視的預估 Token 達到 4000
TokenCountTrigger.builder().threshold(4000).build();
TokenCountTrigger.builder().threshold(4000).tokenCountEstimator(myEstimator).build();

// 符合多個條件中的任一個
CompositeCompactionTrigger.anyOf(new TurnCountTrigger(20), TokenCountTrigger.builder().threshold(4000).build());
```

`TokenCountTrigger` 使用 `TokenCountEstimator`（預設為 JTokkit）來計算傳送給模型的內容——最新儲存的系統訊息、摘要與對話內容，這與 Token 預算採用的計量方式相同，因此閾值與預算皆以相同的單位表示。

## 視窗策略 {#_the_window_strategy}

`WindowCompactionStrategy` 會將最近的對話保留在檢視中，並涵蓋 (cover) 其餘內容。
`CompactionWindow` 決定保留多少內容：最後幾個事件、最後幾個輪次，或是符合 Token 預算的內容。

```java
WindowCompactionStrategy.builder().lastEvents(20).build();     // 預設視窗：最後 20 個事件
WindowCompactionStrategy.builder().lastTurns(10).build();      // 最後 10 個輪次
WindowCompactionStrategy.builder().tokenBudget(4000).build();  // 容納於 4000 個預估 Token 內的內容

WindowCompactionStrategy.builder()
    .window(CompactionWindow.lastTurns(10))
    .tokenCountEstimator(myEstimator)                           // 用於 Token 預算與節省量的預估
    .build();
```

| 視窗 | 保留內容 | 最佳適用情境 |
| --- | --- | --- |
| `lastEvents(n)` | 最後 `n` 個對話事件 | 可預測、無額外開銷的視窗 |
| `lastTurns(n)` | 最後 `n` 個完整輪次，因此視窗遵循對話的結構：十個簡短輪次與十個重度依賴工具的輪次皆計算為十個 | 具備輪次結構的對話 |
| `tokenBudget(maxTokens)` | 扣除釘選事件的 Token 後，預估 Token 符合預算的最新事件（作為連續後綴） | 硬性上下文視窗限制 |

### 單次傳遞處理 {#_one_pass}

無論使用何種視窗，單次傳遞處理執行的操作都相同：

![視窗策略如何選擇切割點](/spring-ai/session/session-compaction-activity.svg)

1. 最新儲存的系統訊息會釘選在檢視的最前端，且絕不會被摘要。
   所有較早儲存的系統訊息都會被取代，並在進行切割的傳遞處理中移出檢視，無論其位於何處，即使在保留的視窗內部亦同。
2. 第一個輪次之前的事件（預先植入的前導內容）也會被釘選。
3. 若沒有摘要器，先前傳遞處理留下的摘要會被釘選並向前傳遞；若有摘要器，該摘要會作為先前的摘要交給摘要器，並被新摘要所涵蓋。
4. 視窗會在各輪次之間給出原始切割點。
   切割點會向前移動到下一個輪次的起點，因此輪次絕不會被分割；當切割點會涵蓋所有內容時，它會向後移回最新的輪次，因此最新輪次即使單獨超出視窗也會被保留。
5. 切割點之前的輪次會移出檢視（被涵蓋），其餘則保留。

釘選的事件不佔用事件或輪次視窗的名額，並會優先從 Token 預算中扣除。
請合理規劃 Token 預算大小，使釘選事件能為對話預留空間，或將系統提示詞保留在工作階段之外。

無論視窗為何，都會提供以下兩項保證：

- **保留的視窗始於某個輪次的起點。**
  工具結果或助理回覆絕不會在缺少啟動該輪次的使用者訊息的情況下單獨保留。
- **最新的輪次一律會被保留。**
  當最新輪次單獨超出視窗時（例如冗長的工具呼叫迴圈），它仍然會被保留，因此壓縮絕不會涵蓋進行中的輪次。
  當沒有輪次可供切割時，不會涵蓋任何內容，也不會呼叫摘要器。

```text
3 個事件的視窗        [u1, a1, u2, a2a, | a2b, u3, a3]   原始切割點落在輪次 2 內部
保留內容              [u1, a1, u2, a2a, a2b, | u3, a3]   已移動至下一個輪次的起點
```

### 特殊邊界情況 {#_the_tricky_cases}

`S` 代表儲存的系統訊息，`U` 與 `A` 代表使用者與助理訊息，`Σ` 代表摘要輪次。

| 情況 | 處理前的檢視 | 視窗 | 處理後的檢視 | 被涵蓋的內容 |
| --- | --- | --- | --- | --- |
| 切割點落在輪次中間 | `U1 A1 U2 A2a A2b U3 A3` | `lastEvents(3)` | `U3 A3` | `U1 A1 U2 A2a A2b` |
| 僅最新輪次就已超出視窗 | `U1 A1 U2 A2 A3 A4` | `lastEvents(2)` | `U2 A2 A3 A4` | `U1 A1` |
| 整個歷史記錄就是一個超大輪次 | `U1 A1 A2 A3` | `lastEvents(2)` | 未變更 | 無 |
| 工作階段中途更新系統訊息，無需切割 | `S:v1 U1 A1 S:v2 U2 A2` | `lastEvents(20)` | 未變更 | 無 |
| 系統提示詞儲存在舊輪次中 | `U1 S A1 U2 A2 U3 A3` | `lastEvents(2)` | `S U3 A3` | `U1 A1 U2 A2` |
| 包含系統提示詞的 Token 預算（提示詞 11 個 Token，每個輪次 21 個） | `S U A U A` | `tokenBudget(45)` | `S U A` | 較舊的輪次 |
| 摘要器搭配先前的摘要 | `Σold U1 A1 U2 A2 U3 A3` | `lastEvents(2)` + 摘要器 | `Σnew U3 A3` | `Σold U1 A1 U2 A2` |

在第四種情況中，`S:v1` 會保留在檢視中直到切割涵蓋它為止；無論如何，Advisor 只會使用最新儲存的系統訊息。
在第六種情況中，系統提示詞的 Token 會先從預算中扣除，剩下 34 個，因此只能容納最新的輪次；若沒有系統提示詞，則兩個輪次 (42) 都能容納。

## 摘要移出檢視的內容 {#session-compaction-summarizer}

`CompactionSummarizer` 會將被涵蓋的輪次濃縮為一個代表它們的摘要輪次：包含一個使用者「影子提示詞 (shadow prompt)」與一個助理摘要，使模型能持續看到使用者／助理交替的結構。
它是一個函式介面，接收 `SummaryRequest`、工作階段、用於進一步建構的先前摘要、被涵蓋的事件以及用於維持連貫性的保留事件，並傳回摘要輪次的訊息。
若摘要器未傳回任何訊息則表示拒絕操作：檢視保持原樣且不寫入任何內容，因此失敗的模型呼叫絕不會遺失歷史記錄。

`ChatModelSummarizer` 會向 `ChatModel` 請求滾動摘要，若需使用較小的模型執行，可傳入自訂的 `ChatOptions`。
先前的摘要會作為上下文回傳，使每個摘要都建立在前次摘要的基礎上，並且會引用前 `overlapSize` 個保留事件以確保連貫性；儲存的系統訊息絕不會包含在內。

```java
CompactionStrategy strategy = WindowCompactionStrategy.builder()
    .lastTurns(10)
    .summarizer(ChatModelSummarizer.builder(chatModel)
        .chatOptions(ChatOptions.builder().model("small-model").build())  // 選用：摘要呼叫的選項
        .overlapSize(2)                             // 為維持連貫性而引用的保留事件數量；預設為 2
        .systemPrompt("...")                        // 選用：摘要呼叫的系統提示詞
        .shadowPrompt("Fasse unser Gespräch zusammen.")  // 選用：開啟摘要輪次的使用者訊息
        .eventFormatter(event -> ...)               // 選用：事件在提示詞中的呈現方式
        .onSummarizationFailure(request -> ...)     // 選用：呼叫失敗或收到空白回覆時呼叫
        .build())
    .build();
```

摘要呼叫會直接發送至 `ChatModel`：沒有任何 Advisor 會接收到它，且它絕不會作為對話內容儲存。

失敗的模型呼叫或 `null` 或空白回覆會以 `WARN` 層級記錄，觸發失敗回呼函式，且檢視保持不變。
模型呼叫所產生的例外狀況會向外傳遞至 `SessionService.compact` 之外；`SessionTurnAdvisor` 會攔截並記錄該例外狀況，因此使用者的呼叫仍然會成功執行。

`EventText.of(event)` 是 Token 預估與預設提示詞所使用的單行事件呈現方式：`User: …`、`Assistant: …`、`Assistant [tool calls: name(args)]`、`Tool [responses: name -> data]`。
因此，工具呼叫與工具結果會計算其完整的呈現內容，而非兩者皆為 `null` 的 `getText()`。

## 如何記錄一次傳遞處理 {#session-compaction-boundary}

策略回答了一個問題：檢視現在應該呈現什麼樣子？
儲存庫則面臨另一個問題：我該寫入什麼？
無論策略為何，答案都具有相同的形式：一個負載 (payload) 為 `CompactionBoundary` 的 `COMPACTION` 事件，後隨每個摘要訊息對應的一個合成 `MESSAGE` 事件，並透過 `appendEvents(sessionId, events, expectedVersion)` 進行附加。

- **檢視是依 ID 而非位置來指定的。**
  邊界事件會按檢視順序列出釘選事件、摘要事件及保留事件的 ID；在第一個邊界事件之前儲存的釘選系統訊息，後續每個邊界事件都會再次指定它。
- **未被指定的內容即為被涵蓋。**
  被涵蓋的事件不會被列出；`coveredEventCount` 與 `tokensEstimatedSaved` 會被保留用於回報。
- **檢視在每次讀取時進行投影 (projected)。**
  `CompactionBoundary.project(log)` 會對照記錄解析最新邊界的 ID，然後附加該邊界之後的所有事件。
  邊界本身或較舊的邊界都不會出現在檢視中。

```text
處理前的記錄      U1 A1 ⊥1 Σold U2 A2 U3 A3
處理前的檢視      Σold U2 A2 U3 A3                 (⊥1 指定了 Σold；U2 A2 U3 A3 接續其後)

使用 lastEvents(2) 的摘要傳遞處理：
  covered   = [Σold U2 A2]      pinned = []      preserved = [U3 A3]      summary = [Σnew]

附加內容          ⊥2 {summary: [Σnew], preserved: [U3, A3]}   Σnew

處理後的記錄      U1 A1 ⊥1 Σold U2 A2 U3 A3 ⊥2 Σnew
處理後的檢視      Σnew U3 A3
```

所有現有事件都會保留其位置與內容。
`Σold` 仍保留在記錄中，因此它依然能呈現此傳遞處理之前提供給模型的內容。
新摘要是由投影放置在 `U3` 之前，而非透過寫入操作定位：寫入操作僅是單純的附加 (append)，這確保了低開銷，並使記錄保持忠實的記載。