# Agent&lt;I, O&gt;（孵化中）

::: warning 孵化中
`Agent<I, O>` 以及基於其建置的代理在 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 存儲庫中進行孵化，並計畫成為 Spring AI 3.0 的一部分。
在此之前，它們會依照自己的排程發佈，群組識別碼為 `org.springframework.experimental.ai`，請參閱[相依性](./foundations.md#dependencies)。
其 API 仍可能變更，歡迎透過 [issues](https://github.com/spring-projects-experimental/spring-ai-agent/issues) 對其設計提供回饋。
:::

`Agent<I, O>` 是一個適用於 Java 與 Kotlin 的型別安全抽象層，適用於各種類型的代理，並由其輸入與輸出型別進行具型化，例如 Java record、Kotlin 資料類別或 `String`：

::: code-group

```java [Java]
AgentRunResult<O> result(I input);                                      // 同步執行
AgentRun<O> run(I input);                                               // 非同步執行
<R> AgentRunResult<O> resumeResult(RunIdentification runId, R value);   // 繼續中斷的執行
<R> AgentRun<O> resumeRun(RunIdentification runId, R value);
```

```kotlin [Kotlin]
fun result(input: I): AgentRunResult<O>                                             // 同步執行
fun run(input: I): AgentRun<O>                                                      // 非同步執行
fun <R : Any> resumeResult(runId: RunIdentification, value: R): AgentRunResult<O>   // 繼續中斷的執行
fun <R : Any> resumeRun(runId: RunIdentification, value: R): AgentRun<O>
```

:::

由於每個代理都是一個 `Agent<I, O>`，因此代理可以互相組合：[圖 (graph)](./subagents.md#graph-agent) 將代理作為節點執行、模型可以將它們作為[工具](./subagents.md#subagents-as-tools)呼叫，而透過 [A2A](./protocols.md#a2a) 呼叫的遠端代理也與其他代理無異。
[`ChatClient`](./chat-client.md) 仍然是建置代理的穩定方式，`Agent<I, O>` 是與其協同運作而非取代它。

以下代理實作了 `Agent<I, O>`：

| 代理 | 使用目的 |
| --- | --- |
| `ModelGraphAgent` | 將代理建置為擁有模型和工具的圖，請參閱 [ModelGraphAgent](./graph.md#model-graph-agent)。 |
| `GraphAgent` | 使用圖來協調其他代理，其本身沒有模型，請參閱 [GraphAgent](./subagents.md#graph-agent)。 |
| `ChatClientAgent` | 將 `ChatClient` 及其工具和顧問公開為 `Agent<String, O>`，其中 `O` 為其結構化輸出型別，若為文字則為 `String`。 |
| `A2ARemoteAgent` | 透過 A2A 協定呼叫遠端代理，請參閱 [A2A](./protocols.md#a2a)。 |

每個代理的行為都可以透過[功能 (Features)](#features) 進行擴充，例如對話記憶、持久化執行或人工介入 (Human in the Loop)。
請參閱[發佈公告部落格文章](https://spring.io/blog/2026/12/03/spring-ai-agent-announcement)以取得概述，並參閱[設計文件](https://github.com/spring-projects-experimental/spring-ai-agent/blob/main/DESIGN.md)以了解各項功能的詳細資訊。

## 相依性 {#dependencies}

開始專案最簡單的方式是透過 [start.spring.io](https://start.spring.io/#!jvmVersion=25&amp;dependencies=spring-ai-agent)。
或者，將 `spring-ai-agent` 相依性新增至 Spring AI 2.1 專案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.experimental.ai</groupId>
    <artifactId>spring-ai-agent</artifactId>
    <version>{spring-ai-agent-version}</version>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.experimental.ai:spring-ai-agent:{spring-ai-agent-version}'
}
```

:::

具有相同群組識別碼的其他模組，提供了額外功能與 A2A 支援：

| 模組 | 內容 |
| --- | --- |
| `spring-ai-agent` | 代理、圖、執行上下文、事件與功能，適用於同步與非同步執行。 |
| `spring-ai-agent-checkpoint` | `CheckpointFeature`，用於在當機或中斷後恢復執行。 |
| `spring-ai-agent-session` | `SessionFeature`，用於將對話保留在[工作階段](../memory/session/index.md)中。 |
| `spring-ai-agent-a2a-client` | `A2ARemoteAgent`，用於將遠端 A2A 代理作為 `Agent<I, O>` 呼叫。 |
| `spring-ai-agent-a2a-server` | `ConvertingAgent` 與 `AgentExecutorAdapter`，用於將 `Agent<I, O>` 公開為 A2A 代理。 |

## 執行代理 {#running-an-agent}

`result(..)` 會在呼叫端的執行緒上執行代理並傳回其輸出，同時包含該次執行的訊息與權杖使用量。
`run(..)` 則會在專屬的執行緒上執行相同的代理（在 Java 21 及更新版本上為虛擬執行緒），並傳回 `AgentRun`，其事件（例如模型串流傳輸的文字增量）可在迴圈中讀取：

::: code-group

```java [Java]
try (AgentRun<String> run = agent.run("Weather in Paris?")) {
    Source<AgentEvent> events = run.events();
    while (events.receiveNext()) {
        if (events.next() instanceof ModelFrameEvent event && event.frame() instanceof TextDelta delta) {
            System.out.print(delta.text());
        }
    }
}
```

```kotlin [Kotlin]
agent.run("Weather in Paris?").use { run ->
    val events = run.events()
    while (events.receiveNext()) {
        val frame = (events.next() as? ModelFrameEvent)?.frame()
        if (frame is TextDelta) {
            print(frame.text())
        }
    }
}
```

:::

`Source` 來自 [stream-source](https://github.com/spring-projects-experimental/stream-source) 程式庫：讀取它會阻塞取用者執行緒，因此建議使用虛擬執行緒；若取用者停止讀取，最終會暫停代理。
文字增量僅是預覽：它們是在模型寫入時發佈的，早於攔截器或後續節點處理回應的時間點。
經過護欄檢查的內容才是該次執行的最終輸出，而非其文字增量。

`resumeResult(..)` 與 `resumeRun(..)` 可恢復因等待人員介入而暫停的執行，請參閱[人工介入 (Human in the Loop)](#human-in-the-loop)。

## 功能 (Features) {#features}

`Feature` 可為代理的執行新增橫切關注點（例如持久性、對話記憶、稽核記錄或護欄），而無需修改其圖結構。
它可以透過代理建構器上的 `enable(..)` 來啟用，並藉由三種機制參與執行：

| 機制 | 目的 | 執行方式 |
| --- | --- | --- |
| 掛鉤 (Hooks) | 參與執行或代理的邊界階段：啟動、完成、失敗與中斷。 | 同步，且可以變更執行的上下文。 |
| 攔截器 (Interceptors) | 包裝模型呼叫、工具呼叫、節點與對話更新，以變更其引數或結果、重試或略過它們。 | 同步。 |
| 監聽器 (Listeners) | 觀察執行的具型化事件，用於記錄、執行緒、指標或使用者介面。 | 非同步，且不會干擾執行過程。 |

頂層代理的功能也會套用至其[子代理](./subagents.md)。
建構器的 `hook(..)`、`interceptor(..)` 與 `listener(..)` 方法可安裝單一掛鉤、攔截器或監聽器：

::: code-group

```java [Java]
Agent<String, List<Option>> agent = GraphAgent.builder(graph)
    .enable(new SessionFeature(sessionService))
    .enable(new CheckpointFeature(checkpointStore))
    .interceptor(piiRedaction)
    .listener(auditTrail)
    .build();
```

```kotlin [Kotlin]
val agent = GraphAgent.builder(graph)
    .enable(SessionFeature(sessionService))
    .enable(CheckpointFeature(checkpointStore))
    .interceptor(piiRedaction)
    .listener(auditTrail)
    .build()
```

:::

### 內建功能 {#built-in-features}

提供了兩項功能：

- `SessionFeature`（位於 `spring-ai-agent-session` 模組中）：將對話保留在[工作階段](../memory/session/index.md)中，以該次執行的工作階段識別碼作為索引鍵，若已設定則會進行[壓縮](../memory/session/compaction.md)。
- `CheckpointFeature`（位於 `spring-ai-agent-checkpoint` 模組中）：在每個節點之後，以及在 `ChatClientAgent` 的每個工具輪次之後（無論深度為何），將檢查點儲存在 `InMemoryCheckpointStore` 或 `FileCheckpointStore` 中。
  當機後若以相同的 `RunIdentification` 再次執行代理，會從其最後完成的步驟之後恢復執行，而不會重新呼叫已完成步驟的模型或工具。

### 人工介入 (Human in the Loop) {#human-in-the-loop}

`AgentNodes.interrupt(..)` 會向人員提出問題並暫停執行，例如在執行某項操作之前先取得批准。
此時 `result(..)` 會擲出 `InteractionRequiredException`，其有效負載即為該問題，而 `resumeResult(..)` 則可攜帶答案以恢復執行。
在代理等待期間不會執行任何程式碼，若搭配像 `FileCheckpointStore` 這樣的持久化存儲，即使應用程式重新啟動後，執行仍可繼續：

::: code-group

```java [Java]
record Approval(boolean approved, String comment) {}

Node<String, AssistantMessage> draft = AgentNodes.callModel("draft");
Node<String, Approval> approve = AgentNodes.interrupt("approve", String.class, Approval.class,
        text -> "Publish '%s'?".formatted(text));

Graph<String, Approval> graph = Graph.sequence()
    .inputType(String.class)
    .transform(topic -> "Write a short poem about " + topic)
    .then(draft)
    .transform(AssistantMessage::getText)
    .then(approve)
    .build();

Agent<String, Approval> agent = ModelGraphAgent.builder(graph, chatModel)
    .enable(new CheckpointFeature(new FileCheckpointStore(checkpointDirectory)))
    .build();

try {
    agent.result("spring");
}
catch (InteractionRequiredException ex) {
    Object question = ex.getPayload();    // "Publish '...'?"
    Approval approval = agent.resumeResult(ex.getRunId(), new Approval(true, "Lovely")).output();
}
```

```kotlin [Kotlin]
data class Approval(val approved: Boolean, val comment: String)

val agent = modelGraphAgent<String, Approval>(chatModel) {
    enable(CheckpointFeature(FileCheckpointStore(checkpointDirectory)))
    val draft = callModel("draft")
    val approve = interrupt<String, Approval>("approve") { text -> "Publish '$text'?" }
    transformingEdge(start, draft) { topic -> "Write a short poem about $topic" }
    transformingEdge(draft, approve) { it.text.orEmpty() }
    approve then end
}

try {
    agent.result("spring")
}
catch (ex: InteractionRequiredException) {
    val question = ex.payload    // "Publish '...'?"
    val approval = agent.resumeResult(ex.runId, Approval(true, "Lovely")).output()
}
```

:::

執行會從最後一個檢查點恢復，因此不需要重新撰寫詩句草稿。
工具也可以透過擲出 `InteractionRequiredException` 來暫停執行。
在使用 `ChatClient` 時，[工具呼叫確認](../tools/confirmation.md)會暫停迴圈，以便人員批准工具呼叫。