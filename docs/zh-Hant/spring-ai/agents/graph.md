---
title: "將 Agent 作為圖形"
---

# 將 Agent 作為圖形 {#_title}

::: warning 孵化中
`Agent<I, O>` 以及以其為基礎建置的 Agent 目前在 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 存儲庫中進行孵化，並計劃成為 Spring AI 3.0 的一部分。
在此之前，它們會依照自己的排程發布，使用的 group id 為 `org.springframework.experimental.ai`，請參閱[相依性](./foundations.md#dependencies)。
它們的 API 仍可能變更，歡迎透過 [issues](https://github.com/spring-projects-experimental/spring-ai-agent/issues) 回饋對其設計的意見。
:::

`ModelGraphAgent` 是一個以圖形作為控制架構 (harness) 的 [`Agent<I, O>`](./foundations.md)。
本頁將循序漸進地建構一個 Agent，從單一型別化節點開始，一直到能夠在當機後復原並能等待人員回覆數天的執行程序。

此範例為行程助理：給定一個 `Trip`，它會借助工具預測天氣、詢問人員是否繼續進行，然後撰寫一份 `PackingList`：

::: code-group

```java [Java]
record Trip(String city, int days) {}
record Forecast(String summary, boolean rainExpected) {}
record Approval(boolean approved, String comment) {}
record PackingList(List<String> items) {}
```

```kotlin [Kotlin]
data class Trip(val city: String, val days: Int)
data class Forecast(val summary: String, val rainExpected: Boolean)
data class Approval(val approved: Boolean, val comment: String)
data class PackingList(val items: List<String>)
```

:::

## 為什麼要使用圖形 {#why-a-graph}

最簡單的 Agent 是迴圈中的模型。
模型給出回答或請求工具，工具執行並將結果回傳給模型，迴圈重新開始，直到模型不再請求任何工具並回答為止。
這種方式功能十分強大，對於沒有人能預測步驟的開放式問題，這正是你所需要的。

![迴圈中的模型與圖形的比較](/spring-ai/agents/control-vs-autonomy.svg)

當應用程式需要比這更多的控制權時，問題就隨之而來：

- 第一步應該始終是特定的工具呼叫，因為跳過它絕對是不對的。
- 最終答案在離開系統前應該經過檢查。
- 在發生任何具有副作用的操作前，應該經過人員核准。
- 某個階段應使用成本較低的模型，而另一個階段則應使用更嚴格的提示詞 (prompt)。

在單純的迴圈中，上述每項都是向模型發出的請求，期望它能遵循。
圖形將工作的結構轉變為具體寫出的程式碼。
節點負責執行工作：模型呼叫、工具執行、純 Java 函式，甚至是另一個完整的 Agent。
邊決定接下來要發生的事情，並且可以透過檢視前一個節點的輸出來決定。
允許存在循環（因為工具呼叫迴圈本身就是包含一個循環的圖形），並受迭代預算限制。
模型仍會在您邀請它參與的節點中，發揮它擅長的事情。

圖形帶來了幾項在其他情況下難以實現的優勢：

- 由編譯器檢查的連線：由於節點與邊都具有型別，連接兩個不相容的事物會在編譯期報錯，而不是在上線環境中出現意外。
- 自然的進度單位：兩個節點之間的邊界是明確定義的位置，可用於儲存狀態、暫停以等待人員操作、發送事件或在失敗後恢復執行。
- 可視化的結構：圖形既是程式碼也是資料，因此可以繪製、審查與討論。

::: tip
圖形並不總是最佳解答。
若控制流程不是您問題的困難之處，那麼使用迴圈由模型驅動的 [搭配 `ChatClient` 的 Agent](./chat-client.md) 會更簡單，且應該優先考慮。
:::

## 在各種規模下使用同一模型 {#one-model-at-every-scale}

圖形在兩種截然不同的規模下都能發揮作用。

在大規模下，工作流程編排多個 Agent：對請求進行分流分類、預測、預訂。
每個步驟都是具有專屬模型與工具的 Agent，圖形決定順序、分支以及並行執行的項目。
`GraphAgent` 是負責此項工作的 Agent：它本身沒有模型，只有節點，請參閱 [GraphAgent](./subagents.md#graph-agent)。

在小規模下，圖形是圍繞單一模型的控制架構：工具呼叫迴圈、回答驗證、向人員提出問題。
這就是 `ModelGraphAgent` 的本質：它擁有模型及其工具，其圖形決定每次模型呼叫與每次工具執行。

![三種規模下的相同圖形模型](/spring-ai/agents/big-and-small.svg)

這並非兩種不同的技術：它們使用相同的 `Node`、`Graph`、執行上下文與功能特性。
工作流程中的步驟可以是一個子 Agent，其本身也是一個圖形，其內部步驟又可包含子圖形（也是圖形），例如工具呼叫迴圈。
你在某一階層學到的知識同樣適用於另一階層。
本頁後續內容將透過涵蓋所有概念的 `ModelGraphAgent` 來探討底層概念。

## ModelGraphAgent {#model-graph-agent}

Agent 即 `Agent<I, O>`：它接收輸入 `I` 並產生輸出 `O`，兩者通常應為豐富的領域型別。
不是字串或聊天訊息清單，而是 `Trip` 與 `Forecast`。

`ModelGraphAgent` 擁有模型、工具與指示詞，圖形會透過需要這些資源的節點來使用它們。
`ToolCallLoop` 是一個現成的圖形，用於執行工具呼叫迴圈，並以轉換為輸出型別的模型回答作為結束：

::: code-group

```java [Java]
Graph<Trip, Forecast> forecast = ToolCallLoop.builder()
    .inputType(Trip.class, trip -> "Forecast the weather in %s for %d days".formatted(trip.city(), trip.days()))
    .outputType(Forecast.class)
    .build();

Agent<Trip, Forecast> forecaster = ModelGraphAgent.builder(forecast, chatModel)
    .instructions("You are a weather forecaster")
    .tools(new WeatherTools())
    .build();
```

```kotlin [Kotlin]
val forecast = toolCallLoop<Trip, Forecast> { "Forecast the weather in ${it.city} for ${it.days} days" }

val forecaster = modelGraphAgent<Trip, Forecast>(chatModel) {
    instructions("You are a weather forecaster")
    tools(WeatherTools())
    start then subgraph("forecast", forecast) then end
}
```

:::

`forecaster` 的呼叫者永遠看不到提示詞。
與模型的對話依然存在，但它被保存在執行過程的旁路通道中：`ExecutionContext.getConversation()`。
與模型通訊的節點會讀取並擴充該對話，而沿著邊流動的資料則保持為您自訂的型別。
圖形的邊傳遞您可以測試、序列化與推演的商務資料，而對話則是模型的工作記憶體。

## 圖形的結構剖析 {#anatomy-of-a-graph}

圖形由節點以及連線節點的邊所組成，從 `start` 起始到 `end` 結束。
`Node<I, O>` 將 `I` 轉換為 `O`，而 `Graph<I, O>` 本身則根據從 `start` 進入與從 `end` 輸出的內容來定義型別。

![型別化圖形的結構剖析](/spring-ai/agents/graph-anatomy.svg)

邊同樣具有型別：僅當型別相符時，一個節點的輸出才能連接到另一個節點的輸入。
直接將 `forecast` 連接到 `pack` 無法通過編譯，因為 `Forecast` 並非 `Approval`。
當兩個節點不完全相符時，轉換邊可以在傳遞過程中轉換該值。

節點會宣告其所需的上下文，而執行圖形的 Agent 會提供該上下文：

- 一般節點不需要任何上下文。
- 讀取或寫入執行資料的節點會要求 `ExecutionContext`。
- 與模型通訊的節點會要求 `ModelExecutionContext`。

沒有模型的 `GraphAgent`，若其節點之一需要 `ModelExecutionContext`，就會拒絕建置；因此錯誤會在建置 Agent 時顯現，而不是在執行到一半時才出錯。

## 連接節點 {#wiring-nodes}

若為直線流程，使用 `Graph.sequence(..)` 即可。
行程助理的圖形將工具呼叫迴圈作為子圖形執行，接著是記住天氣預報的節點、審批步驟，最後是打包清單：

::: code-group

```java [Java]
Graph<Trip, PackingList> graph = Graph.sequence(AgentNodes.subgraph("forecast", forecast))
    .then(remember)
    .then(approve)
    .then(pack)
    .build();
```

```kotlin [Kotlin]
val graph = graph<Trip, PackingList> {
    start then AgentNodes.subgraph("forecast", forecast) then remember then approve then pack then end
}
```

:::

對於任何包含分支或循環的流程，可透過 `Graph.builder()` 明確新增每條邊。
一般邊總是會被執行，條件邊僅在節點的輸出相符時才會被執行，且節點的傳出邊會按照新增順序進行測試。
這足以表達「若答案被拒絕，則返回重新草擬」，而 `ToolCallLoop` 正是依此方式建置。

循環受迭代預算限制：預設情況下，Agent 在執行 100 次節點（包含子圖形與子 Agent）後會停止，因此失控的迴圈會以錯誤結束，而不是帶來龐大的帳單。
可以為 Agent 調整該預算，或為子 Agent 調低預算。

## 傳遞資料 {#passing-data}

多數情況下，資料會從一個節點流向下一節點，前一個的輸出作為後一個的輸入。
這是偏好的方式：具有明確型別、在圖形中清晰可見且易於測試。

有時後續步驟需要某個值，但中途經過了幾個與其無關的節點；例如天氣預報在經過審批步驟後，撰寫打包清單時又會再次需要它。
為此，每個上下文都具有一個型別化的存儲空間 (storage)，由型別化的鍵進行索引：

::: code-group

```java [Java]
static final Key<Forecast> FORECAST = Key.of("forecast", Forecast.class);

Node<Forecast, Forecast> remember = AgentNodes.builder("remember")
    .inputType(Forecast.class)
    .outputType(Forecast.class)
    .action((weather, ctx) -> {
        ctx.getStorage().set(FORECAST, weather);
        return weather;
    })
    .build();
```

```kotlin [Kotlin]
val FORECAST = storageKey<Forecast>("forecast")

val remember = AgentNodes.builder("remember")
    .inputType<Forecast>()
    .outputType<Forecast>()
    .action { weather, ctx ->
        ctx.storage.set(FORECAST, weather)
        weather
    }
    .build()
```

:::

存儲空間保存執行過程本身產生的內容，是執行狀態的一部分：它會隨檢查點儲存並在復原時還原，這也是為什麼其值必須可序列化為 JSON。

與其對應的是屬性 (attributes)：提供給執行程序的物件，例如租戶、已驗證的呼叫者或追蹤 ID。
屬性會被巢狀上下文繼承，一旦設定便不可變更，且不會被序列化（因為在復原時會重新設定），因此它們可以持有活躍物件 (live objects)。
經驗法則是：如果是節點產生的，放入存儲空間；如果是傳遞給執行程序的，則屬於屬性。

## 與模型通訊 {#talking-to-the-model}

`ModelGraphAgent` 為圖形增添的主要特色是一件事：其節點可以請求 `ModelExecutionContext`，這讓它們能夠呼叫模型並執行工具，而無需直接暴露模型或工具本身：

::: code-group

```java [Java]
Node<Approval, PackingList> pack = AgentNodes.builder("pack")
    .inputType(Approval.class)
    .outputType(PackingList.class)
    .actionWithModel((approval, ctx) -> ctx.callStructured(
            new UserMessage("Packing list for " + ctx.getStorage().get(FORECAST)), PackingList.class).value())
    .build();
```

```kotlin [Kotlin]
val pack = AgentNodes.builder("pack")
    .inputType<Approval>()
    .outputType<PackingList>()
    .actionWithModel { _, ctx ->
        ctx.callStructured<PackingList>(UserMessage("Packing list for ${ctx.storage.get(FORECAST)}")).value()
    }
    .build()
```

:::

模型呼叫會將 Agent 的指示詞作為系統訊息發送，後續跟著對話的快照。
此呼叫在對話鎖定之外發生，當模型回答時，請求與回覆會在單次更新中一併附加。
這能確保對話的一致性，即使圖形的多個分支同時對其進行操作也是如此。

同一上下文提供用於一般模型呼叫的 `call(..)`、用於獲取型別化回答的 `callStructured(..)`，以及用於執行模型所請求之工具呼叫的 `executeToolCalls(..)`。
工具若因執行期例外 (runtime exception) 而失敗，並不會導致整個執行程序失敗：其訊息會作為呼叫結果回傳給模型，以便模型進行復原或修正。

`AgentNodes` 提供現成的節點，大多數圖形會將其與自身的邏輯結合：

- `builder(..)` 從函式建立節點，例如 `remember` 與 `pack`。
- `callModel(..)`、`callModelStructured(..)` 與 `executeToolCalls(..)` 是建構自訂迴圈的基礎組件。
- `subgraph(..)` 嵌入一個圖形，該圖形共用 Agent 的模型、工具與對話。
- `interrupt(..)` 暫停執行直到人員回覆為止，請參閱[持久性與人工介入 (Human in the Loop)](#durability)。
- `subAgent(..)` 與 `parallel(..)` 執行其他 Agent 與分支，請參閱[三種組合方式](#composition)與[並行分支](#parallel)。

## 工具呼叫迴圈本質上是個圖形 {#tool-call-loop}

上面使用的 `ToolCallLoop` 並非 Agent 內部的特殊機制：它是一般圖形，由三個現成的節點建構而成。

![作為圖形的工具呼叫迴圈](/spring-ai/agents/tool-loop-graph.svg)

`nodeSendInput` 攜帶輸入呼叫模型。
若模型請求工具，`nodeExecuteTool` 會執行工具，而 `nodeSendToolResult` 則回傳其結果，這可能會觸發請求更多工具，依此類推。
當模型在未請求工具的情況下回答時，圖形結束並將該回答轉換為輸出型別。

正因為它是一個圖形，它便是一個基礎建構組件：

- 作為 Agent 的圖形使用時，它提供經典的迴圈。
- 作為子圖形嵌入時（如行程助理中），它是眾多步驟中的一步。
- 由於下一個節點能看到前一個節點的完整輸出，因此迴圈後的防護機制 (guardrail) 是一個在最終回答成為執行輸出之前對其進行檢查的節點。
  在模型串流 (streaming) 的情況下，事件取用者已經接收到了其增量內容 (deltas)，這些內容作為預覽。

若您需要該迴圈未涵蓋的功能，可在包含 `call(..)` 與 `executeToolCalls(..)` 的節點中自行編寫，並以相同的方式進行組合。

## 執行上下文 {#execution-context}

`ExecutionContext` 在嘗試執行 Agent 時建立，並隨該次嘗試結束。
它保存執行程序所共用的所有內容：執行識別碼 (run identification)、對話、存儲空間、屬性，以及發布事件與執行[功能特性](#durability)的管線。

上下文構成一棵樹：

![執行上下文樹狀結構](/spring-ai/agents/context-tree.svg)

- 根上下文屬於頂層 Agent。
- 子圖形會取得一個巢狀上下文：作為同一 Agent 的一部分，它共用父層的對話，並擁有獨立的存儲空間。
- 子 Agent 也會取得一個巢狀上下文，但其對話是獨立的，根據其[傳播規則](./subagents.md#subagent-conversation)從父層對話衍生而來。
- 每個並行分支都在各自的執行緒上的巢狀上下文中執行，其對話預設自父層對話分叉 (fork) 或保持隔離，且永不合併回父層。

每個上下文都知道其父層以及從根節點開始的路徑，例如 `forecast/` 或 `reviews[security]/`。
事件會攜帶該路徑，因此您隨時可以辨認出事情發生在樹狀結構的哪個位置。

## 三種組合方式 {#composition}

圖形與其他圖形及 Agent 的組合方式正好有三種。

![三種組合方式](/spring-ai/agents/composition.svg)

- 將圖形作為子圖形：`AgentNodes.subgraph(name, graph)` 將 `Graph<A, B>` 作為節點嵌入到另一個圖形中。
  它是同一個 Agent 的一部分，並使用其模型、工具、指示詞與對話，例如行程助理的工具呼叫迴圈。
- 將 Agent 作為子 Agent：`AgentNodes.subAgent(name, agent)` 將 `Agent<A, B>` 作為節點嵌入。
  它是另一個 Agent，擁有獨立的模型、工具與指示詞，其對話由其傳播規則設定，請參閱 [GraphAgent](./subagents.md#graph-agent)。
- 將 Agent 作為工具：`AgentTools.asToolCallback(agent)` 將 `Agent<A, B>` 公開給模型，模型決定是否以及何時呼叫它，並使用其選取的引數，請參閱[將 Agent 作為工具](./subagents.md#subagents-as-tools)。

::: code-group

```java [Java]
Node<Trip, Forecast> viaSubgraph = AgentNodes.subgraph("forecast", forecast);
Node<Trip, Forecast> viaSubagent = AgentNodes.subAgent("forecast", forecaster);
ToolCallback asTool = AgentTools.asToolCallback(forecaster);
```

```kotlin [Kotlin]
val viaSubgraph: Node<Trip, Forecast> = AgentNodes.subgraph("forecast", forecast)
val viaSubagent: Node<Trip, Forecast> = AgentNodes.subAgent("forecast", forecaster)
val asTool: ToolCallback = AgentTools.asToolCallback(forecaster)
```

:::

## 並行分支 {#parallel}

圖形只有單一游標，因此並行處理就如同其他節點一樣也是一個節點。
`AgentNodes.parallel(..)` 同時執行多個節點，並在其所有分支完成時回傳。
分支可以是任何節點，包括子圖形或子 Agent。

何謂「完成」由 `SelectionPolicy` 決定：等待所有分支、採用第一個成功的結果並取消其他分支、在逾時時間內要求達到法定人數 (quorum)，或是自訂原則。
結合器 (combiner) 接著可以將各分支的輸出（即使型別不同）轉換為該節點的單一輸出。

每個分支都在自己的執行緒（Java 21 及更高版本中為虛擬執行緒）上的巢狀上下文中執行，對話預設為分叉對話或隔離對話。
就持久性而言，並行節點是不可分割的 (atomic)：在並行節點執行中途中斷的執行程序，在復原時會將其作為一個整體重新執行。

## 持久性與人工介入 {#durability}

所有不屬於圖形核心業務的邏輯，都會透過[功能特性](./foundations.md#features)進入上下文的管線：掛鉤 (hooks)、攔截器 (interceptors) 與接聽程式 (listeners)。
圖形對它們一無所知，而在頂層 Agent 上啟用的功能特性也會監看其子 Agent。

`CheckpointFeature` 在節點上安裝攔截器：在每個節點完成後，它會儲存一個檢查點，其中包含執行當前位置、其對話與存儲空間。
這正是使執行程序具備持久性的關鍵。
若處理程序當機，使用相同的執行識別碼再次執行 Agent 即可在最後完成的節點之後繼續執行，無需重新執行已完成節點的模型呼叫與工具。
它在任何深度（子圖形與子 Agent 內部）都能正常運作，且執行程序的檢查點會在完成後被刪除。

![利用檢查點進行當機復原](/spring-ai/agents/crash-recovery.svg)

這也是讓人工介入 (human in the loop) 得以實現的原因，無需額外機制。
`AgentNodes.interrupt(..)` 會提出問題並暫停執行程序。
在等待問題回覆期間不會執行任何操作，這可能需要幾分鐘或數天，即使使用像是 `FileCheckpointStore` 這類持久化存儲在庫在應用程式重啟後依然有效。
提供回覆後，執行程序將從中斷處繼續執行。

![人工介入 (Human in the loop)](/spring-ai/agents/human-in-the-loop.svg)

完整的行程助理，包含審批步驟與 `CheckpointFeature`：

::: code-group

```java [Java]
static final Key<Forecast> FORECAST = Key.of("forecast", Forecast.class);

Graph<Trip, Forecast> forecast = ToolCallLoop.builder()
    .inputType(Trip.class, trip -> "Forecast the weather in %s for %d days".formatted(trip.city(), trip.days()))
    .outputType(Forecast.class)
    .build();

Node<Forecast, Forecast> remember = AgentNodes.builder("remember")
    .inputType(Forecast.class)
    .outputType(Forecast.class)
    .action((weather, ctx) -> {
        ctx.getStorage().set(FORECAST, weather);
        return weather;
    })
    .build();

Node<Forecast, Approval> approve = AgentNodes.interrupt("approve", Forecast.class, Approval.class,
        weather -> "Go ahead with this forecast: %s?".formatted(weather.summary()));

Node<Approval, PackingList> pack = AgentNodes.builder("pack")
    .inputType(Approval.class)
    .outputType(PackingList.class)
    .actionWithModel((approval, ctx) -> ctx.callStructured(
            new UserMessage("Packing list for " + ctx.getStorage().get(FORECAST)), PackingList.class).value())
    .build();

Graph<Trip, PackingList> graph = Graph.sequence(AgentNodes.subgraph("forecast", forecast))
    .then(remember)
    .then(approve)
    .then(pack)
    .build();

Agent<Trip, PackingList> agent = ModelGraphAgent.builder(graph, chatModel)
    .instructions("You help travelers plan trips")
    .tools(new WeatherTools())
    .enable(new CheckpointFeature(checkpointStore))
    .build();

try {
    agent.result(new Trip("Lisbon", 4));
}
catch (InteractionRequiredException ex) {
    // ex.getPayload() 為問題內容，可在合適時機展示給人員
    PackingList packingList = agent.resumeResult(ex.getRunId(), new Approval(true, "Looks good")).output();
}
```

```kotlin [Kotlin]
val FORECAST = storageKey<Forecast>("forecast")

val agent = modelGraphAgent<Trip, PackingList>(chatModel) {
    instructions("You help travelers plan trips")
    tools(WeatherTools())
    enable(CheckpointFeature(checkpointStore))
    val forecast = subgraph("forecast", toolCallLoop<Trip, Forecast> { "Forecast the weather in ${it.city} for ${it.days} days" })
    val remember = node<Forecast, Forecast>("remember") { weather, ctx ->
        ctx.storage.set(FORECAST, weather)
        weather
    }
    val approve = interrupt<Forecast, Approval>("approve") { weather -> "Go ahead with this forecast: ${weather.summary}?" }
    val pack = node<Approval, PackingList>("pack") { _, ctx ->
        ctx.callStructured<PackingList>(UserMessage("Packing list for ${ctx.storage.get(FORECAST)}")).value()
    }
    start then forecast then remember then approve then pack then end
}

try {
    agent.result(Trip("Lisbon", 4))
}
catch (ex: InteractionRequiredException) {
    // ex.payload 為問題內容，可在合適時機展示給人員
    val packingList = agent.resumeResult(ex.runId, Approval(true, "Looks good")).output()
}
```

:::

當執行程序復原時，不會針對天氣預報再次呼叫模型：執行程序會從最後一個檢查點繼續，再次執行 `approve` 步驟，而這次它將接收到回答。
由於圖形在復原時會從最後一個完成節點的輸出重新沿著邊進行，因此其邊的條件必須是該輸出的純函式 (pure function)。

## 了解更多 {#learn-more}

- [深入探索 ModelGraphAgent：以圖形呈現您的 Agent](https://spring.io/blog/2026/12/09/spring-ai-modelgraphagent)，本頁所根據的部落格文章。
- `Agent<I, O>` 的[設計文件](https://github.com/spring-projects-experimental/spring-ai-agent/blob/main/DESIGN.md)。
- [存儲庫](https://github.com/spring-projects-experimental/spring-ai-agent)的整合測試，全部都使用腳本模型離線執行，例如 `HumanInTheLoopTests`、`ParallelTests` 和 `TripPlannerTests`。