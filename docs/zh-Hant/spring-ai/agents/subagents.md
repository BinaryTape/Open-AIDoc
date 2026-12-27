---
title: "子代理"
---

# 子代理 {#_title}

::: warning 孵化中
`Agent<I, O>` 以及建構於其上的代理目前在 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 存儲庫中進行孵化，並預計將成為 Spring AI 3.0 的一部分。
在此之前，它們會依照自己的排程發布，使用 `org.springframework.experimental.ai` group id，請參閱[相依性](./foundations.md#dependencies)。
其 API 仍可能變更，歡迎透過 [問題](https://github.com/spring-projects-experimental/spring-ai-agent/issues) 回饋對其設計的意見。
:::

子代理是另一個 [`Agent<I, O>`](./foundations.md)，它使用自己的模型、工具、指示和對話來處理任務的一部分，然後傳回其輸出。
這能讓每個代理的上下文保持聚焦，並且只賦予每個代理其任務所需的工具與權限。
代理可以透過兩種方式執行子代理：

|  | 作為節點 | 作為工具 |
| --- | --- | --- |
| 建立方式 | `AgentNodes.subAgent(name, agent)` | `AgentTools.asToolCallback(agent)` |
| 執行時機 | 父代理的圖到達該節點時。 | 父代理的模型呼叫該工具時。 |
| 輸入與輸出 | 代理的具型別輸入與輸出。 | 由模型選擇的引數，輸出則序列化為 JSON。 |
| 對話 | 預設為父代理對話的複本。 | 空白：子代理只知道模型傳遞給它的內容。 |
| 適用情境 | 事先已知的步驟，例如分流後進行搜尋，請參閱 [GraphAgent](#graph-agent)。 | 由模型決定的委派，例如助手在需要時將部分任務交給專門的代理，請參閱[作為工具的代理](#subagents-as-tools)。 |

## GraphAgent {#graph-agent}

`GraphAgent` 沒有模型、工具或指示：其節點執行使用 `AgentNodes.subAgent(..)` 建立的子代理，並由其圖決定下一個要執行的節點。
它適用於步驟事先已知的情境，因為步驟的順序是確定性的，且每個步驟都具有型別。
其圖是使用與 [`ModelGraphAgent`](./graph.md) 相同的節點和邊建構而成，`ModelGraphAgent` 也可以執行子代理節點以委派其部分任務。
不同於作為同一個代理片段的子圖（subgraph），子代理自帶專屬的模型、工具和指示。

`ChatClientAgent` 將現有的 [`ChatClient`](./chat-client.md) 帶入圖中，並具備專屬的模型、工具和顧問（advisors）。
以下代理負責處理取消的航班：`ChatClient` 將乘客的訊息分流為 `Disruption`，接著兩個代理同時搜尋改簽選項，各自擁有專屬的指示與工具，並以最先找到的選項為準：

![執行 ChatClientAgent 的 GraphAgent](/spring-ai/agents/graph-agent.svg)

::: code-group

```java [Java]
Agent<String, Disruption> triage = ChatClientAgent.of(triageClient, Disruption.class);

Graph<Disruption, Option> search = ToolCallLoop.builder()
    .inputType(Disruption.class)
    .outputType(Option.class)
    .build();
Agent<Disruption, Option> flights = ModelGraphAgent.builder(search, chatModel)
    .instructions("Find a seat on another flight of our airline")
    .tools(flightTools)
    .build();
Agent<Disruption, Option> rail = ModelGraphAgent.builder(search, chatModel)
    .instructions("Find a train to the destination")
    .tools(railTools)
    .build();

Node<Disruption, List<Option>> rebook = AgentNodes.parallel("rebook",
        List.of(AgentNodes.subAgent("flights", flights), AgentNodes.subAgent("rail", rail)),
        SelectionPolicy.<Option>first().withTimeout(Duration.ofSeconds(30)));

Graph<String, List<Option>> graph = Graph.sequence(AgentNodes.subAgent("triage", triage))
    .then(rebook)
    .build();
Agent<String, List<Option>> agent = GraphAgent.builder(graph).build();

List<Option> options = agent.result("My flight to Lyon is cancelled").output();
```

```kotlin [Kotlin]
val triage = ChatClientAgent.of(triageClient, Disruption::class.java)

val search = toolCallLoop<Disruption, Option>()
val flights = modelGraphAgent<Disruption, Option>(chatModel) {
    instructions("Find a seat on another flight of our airline")
    tools(flightTools)
    start then subgraph("search", search) then end
}
val rail = modelGraphAgent<Disruption, Option>(chatModel) {
    instructions("Find a train to the destination")
    tools(railTools)
    start then subgraph("search", search) then end
}

val agent = graphAgent<String, List<Option>> {
    val rebook = parallel("rebook", SelectionPolicy.first<Option>().withTimeout(Duration.ofSeconds(30)),
            subAgent("flights", flights), subAgent("rail", rail))
    start then subAgent("triage", triage) then rebook then end
}

val options = agent.result("My flight to Lyon is cancelled").output()
```

:::

`AgentNodes.parallel(..)` 同時執行其節點，各自運行在獨立的執行緒上（在 Java 21 及更新版本中為虛擬執行緒）。
`SelectionPolicy` 決定該節點傳回哪些輸出，以及何時停止等待其他分支（這些分支隨後會被取消）：`all()`、最先成功的 `first()`，或是達到法定人數（quorum）的 `atLeast(n, timeout)`。

::: info
`ChatClientAgent` 會從該次執行的對話中取得歷程記錄，因此其 `ChatClient` 不應包含記憶體顧問（memory advisor）：請改在頂層代理上啟用 `SessionFeature`，請參閱[內建功能](./foundations.md#built-in-features)。
:::

### 子代理的對話 {#subagent-conversation}

傳遞給 `AgentNodes.subAgent(..)` 的 `ExecutionContextPropagation` 決定子代理對話的起始內容：

| 傳遞方式 | 子代理的對話 |
| --- | --- |
| `DELEGATED`（預設） | 從父代理對話的複本開始。完成時，僅將其請求與最終回答附加到父代理的對話中，而不包含其工具呼叫。 |
| `FORKED`（平行分支的預設） | 從父代理對話的複本開始，且不會有任何內容傳回給父代理。 |
| `ISOLATED` | 從空白開始。 |

`ExecutionContextPropagation.builder()` 可建立自訂傳遞方式，藉此使用選定的訊息開始子代理的對話，或降低其反覆運算預算。

## 作為工具的代理 {#subagents-as-tools}

`AgentTools.asToolCallback(agent)` 將任何 `Agent<I, O>` 轉換為[工具](../tools/index.md)，以代理的 `name(..)` 和 `description(..)` 命名與描述，其引數即為代理的輸入。
父代理的模型會決定何時呼叫它（如同呼叫任何其他工具一樣），因此它適用於 `ChatClient` 以及 `ModelGraphAgent`。

以下分別使用 `ChatClient` 和 `ModelGraphAgent` 建構的助手，將 [ModelGraphAgent](./graph.md#model-graph-agent) 的預測圖（由其專屬的代理執行）作為工具進行呼叫：

::: code-group

```java [Java]
Agent<Trip, Forecast> forecaster = ModelGraphAgent.builder(forecast, chatModel)
    .name("forecaster")
    .description("Forecasts the weather of a trip")
    .tools(new WeatherTools())
    .build();

// 搭配 ChatClient
ChatClient chatClientAssistant = chatClientBuilder
    .defaultSystem("You help travelers plan trips")
    .defaultTools(AgentTools.asToolCallback(forecaster))
    .build();

// 搭配 ModelGraphAgent
Agent<String, String> modelGraphAssistant = ModelGraphAgent.builder(ToolCallLoop.create(), chatModel)
    .instructions("You help travelers plan trips")
    .toolCallbacks(AgentTools.asToolCallback(forecaster))
    .build();
```

```kotlin [Kotlin]
val forecaster = modelGraphAgent<Trip, Forecast>(chatModel) {
    name("forecaster")
    description("Forecasts the weather of a trip")
    tools(WeatherTools())
    start then subgraph("forecast", forecast) then end
}

// 搭配 ChatClient
val chatClientAssistant = chatClientBuilder
    .defaultSystem("You help travelers plan trips")
    .defaultTools(AgentTools.asToolCallback(forecaster))
    .build()

// 搭配 ModelGraphAgent
val modelGraphAssistant = modelGraphAgent<String, String>(chatModel) {
    instructions("You help travelers plan trips")
    toolCallbacks(AgentTools.asToolCallback(forecaster))
    start then subgraph("loop", toolCallLoop<String, String>()) then end
}
```

:::

子代理以空白對話開始，且僅將其輸出作為工具呼叫的結果傳回給父代理，這能使其專屬的工具呼叫不會進入父代理的上下文。
當被 `Agent<I, O>` 呼叫時，子代理會巢狀執行於其父代理的執行中：它會繼承該次執行的屬性（例如已驗證的呼叫者，模型既無法看到也無法偽造），且父代理的功能會觀察其步驟。
當被單純的 `ChatClient` 呼叫時，它則會在其專屬的執行中運行。