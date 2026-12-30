---
title: "サブエージェント"
---

# サブエージェント {#_title}

::: warning インキュベーション中（Incubating）
`Agent<I, O>` およびこれをベースに構築されたエージェントは、[spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) リポジトリでインキュベーション中であり、Spring AI 3.0 の一部となる予定です。
それまでは、`org.springframework.experimental.ai` グループ ID を使用して独自のスケジュールでリリースされます。詳細は [依存関係](./foundations.md#dependencies) を参照してください。
API は今後も変更される可能性があり、設計に関するフィードバックは [Issue](https://github.com/spring-projects-experimental/spring-ai-agent/issues) にて歓迎しています。
:::

サブエージェント（Subagent）とは、独自のモデル、ツール、指示（Instructions）、会話を持ち、タスクの一部を処理した後にその出力を返す、もう1つの [`Agent<I, O>`](./foundations.md) です。
これにより、各エージェントのコンテキストを集中させ、各エージェントのタスクに必要なツールや権限のみを付与することができます。
エージェントがサブエージェントを実行する方法には、以下の2通りがあります。

|  | ノードとして | ツールとして |
| --- | --- | --- |
| 作成方法 | `AgentNodes.subAgent(name, agent)` | `AgentTools.asToolCallback(agent)` |
| 実行タイミング | 親エージェントのグラフがノードに到達したとき。 | 親エージェントのモデルがツールを呼び出したとき。 |
| 入力と出力 | エージェントの型定義された入力と出力。 | モデルによって選択された引数、および JSON としてシリアライズされた出力。 |
| 会話 | デフォルトでは、親の会話のコピー。 | 空：サブエージェントはモデルから渡された内容のみを認識。 |
| 選択の目安 | トリアージの後に検索を行うなど、事前に判明しているステップ。詳細は [GraphAgent](#graph-agent) を参照。 | 必要に応じてタスクの一部を専門のエージェントに委譲するアシスタントなど、モデルによって決定される委譲。詳細は [ツールとしてのエージェント](#subagents-as-tools) を参照。 |

## GraphAgent {#graph-agent}

`GraphAgent` はモデル、ツール、指示を持ちません。そのノードは `AgentNodes.subAgent(..)` で作成されたサブエージェントを実行し、グラフが次にどれを実行するかを決定します。
ステップの順序が決定的（deterministic）であり、各ステップが型付けされているため、ステップが事前にわかっている場合に適しています。
そのグラフは [`ModelGraphAgent`](./graph.md) と同じノードとエッジで構築され、`ModelGraphAgent` も同様にサブエージェントノードを実行してタスクの一部を委譲できます。
同じエージェントの断片であるサブグラフとは異なり、サブエージェントは独自のモデル、ツール、指示を備えています。

`ChatClientAgent` は、既存の [`ChatClient`](./chat-client.md) を独自のモデル、ツール、Advisor とともにグラフに取り込みます。
以下のエージェントは、キャンセルされたフライトを処理します。`ChatClient` が乗客のメッセージをトリアージして `Disruption` に変換し、その後2つのエージェントが同時に予約変更の選択肢を検索します（それぞれ独自の指示とツールを使用）。そして、最初に見つかった選択肢が採用されます。

![ChatClientAgent を実行する GraphAgent](/spring-ai/agents/graph-agent.svg)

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

`AgentNodes.parallel(..)` は、そのノード群を同時に実行します。各ノードは独自のスレッド（Java 21 以降では仮想スレッド）上で実行されます。
`SelectionPolicy` は、ノードがどの出力を返すか、また他のブランチの待機をいつ停止するか（待機が停止されたブランチはキャンセルされます）を決定します。ポリシーには、`all()`、最初に成功したものを採用する `first()`、またはクォーラム（定足数）を指定する `atLeast(n, timeout)` などがあります。

::: info
`ChatClientAgent` は実行の会話から履歴を取得するため、その `ChatClient` にメモリ Advisor を持たせるべきではありません。代わりに、トップレベルのエージェントで `SessionFeature` を有効にしてください。詳細は [組み込み機能](./foundations.md#built-in-features) を参照してください。
:::

### サブエージェントの会話 {#subagent-conversation}

`AgentNodes.subAgent(..)` に渡される `ExecutionContextPropagation` は、サブエージェントの会話が何から開始されるかを決定します。

| 伝播（Propagation） | サブエージェントの会話 |
| --- | --- |
| `DELEGATED`（デフォルト） | 親の会話のコピーから開始されます。完了時には、リクエストと最終的な回答のみが親の会話に追加され、ツール呼び出しは追加されません。 |
| `FORKED`（並列ブランチのデフォルト） | 親の会話のコピーから開始されますが、親には何も返されません。 |
| `ISOLATED` | 空の状態で開始されます。 |

`ExecutionContextPropagation.builder()` を使用するとカスタムの伝播を作成でき、サブエージェントの会話を選択したメッセージから開始したり、イテレーションの予算（上限）を減らしたりすることができます。

## ツールとしてのエージェント {#subagents-as-tools}

`AgentTools.asToolCallback(agent)` は、任意の `Agent<I, O>` を [ツール](../tools/index.md) に変換します。このツールにはエージェントの `name(..)` および `description(..)` による名前と説明が設定され、引数はエージェントの入力となります。
他のツールと同様に、親のモデルが呼び出すタイミングを決定するため、`ModelGraphAgent` だけでなく `ChatClient` でも機能します。

以下の `ChatClient` および `ModelGraphAgent` で構築されたアシスタントは、独自のエージェントによって実行される [ModelGraphAgent](./graph.md#model-graph-agent) の予測グラフをツールとして呼び出します。

::: code-group

```java [Java]
Agent<Trip, Forecast> forecaster = ModelGraphAgent.builder(forecast, chatModel)
    .name("forecaster")
    .description("Forecasts the weather of a trip")
    .tools(new WeatherTools())
    .build();

// With a ChatClient
ChatClient chatClientAssistant = chatClientBuilder
    .defaultSystem("You help travelers plan trips")
    .defaultTools(AgentTools.asToolCallback(forecaster))
    .build();

// With a ModelGraphAgent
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

// With a ChatClient
val chatClientAssistant = chatClientBuilder
    .defaultSystem("You help travelers plan trips")
    .defaultTools(AgentTools.asToolCallback(forecaster))
    .build()

// With a ModelGraphAgent
val modelGraphAssistant = modelGraphAgent<String, String>(chatModel) {
    instructions("You help travelers plan trips")
    toolCallbacks(AgentTools.asToolCallback(forecaster))
    start then subgraph("loop", toolCallLoop<String, String>()) then end
}
```

:::

サブエージェントは空の会話から開始され、ツール呼び出しの結果としてその出力のみが親に戻されるため、サブエージェント自身のツール呼び出しが親のコンテキストに混入することはありません。
`Agent<I, O>` から呼び出された場合、サブエージェントは親の実行（Run）の内部に入れ子（ネスト）になって実行されます。認証済み呼び出し元など、モデルからは参照も偽造もできない実行属性を継承し、親の機能（Feature）がサブエージェントのステップを監視します。
通常の `ChatClient` から呼び出された場合は、独自の実行として実行されます。