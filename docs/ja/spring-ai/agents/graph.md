---
title: "グラフとしてのエージェント"
---

# グラフとしてのエージェント {#_title}

::: warning インキュベーティング
`Agent<I, O>` およびそれに基づいて構築されたエージェントは、[spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) リポジトリでインキュベートされており、Spring AI 3.0 の一部となる予定です。
それまでは独自のスケジュールでリリースされ、グループ ID は `org.springframework.experimental.ai` となります。[Dependencies](./foundations.md#dependencies) を参照してください。
API はまだ変更される可能性があり、設計に関するフィードバックは [issues](https://github.com/spring-projects-experimental/spring-ai-agent/issues) で歓迎しています。
:::

`ModelGraphAgent` は、ハーネス（実行制御の枠組み）がグラフである [`Agent<I, O>`](./foundations.md) です。
このページでは、単一の型付けされたノードから、クラッシュを乗り越えて人間の応答を何日も待つことができる実行まで、段階的に構築していきます。

例として取り上げるのは旅行アシスタントです。`Trip` を受け取ると、ツールを利用して天気を予測し、人間に対して続行するかどうかを尋ね、その後に `PackingList` を作成します。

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

## なぜグラフなのか {#why-a-graph}

最も単純なエージェントは、ループ内のモデルです。
モデルが回答するかツールの実行を要求し、ツールが実行されてその結果がモデルに戻り、モデルがツールを要求せずに回答するまでループが繰り返されます。
これは非常に強力であり、誰も手順を予測できないようなオープンエンドな問題に対しては、まさに求められているものです。

![ループ内のモデルとグラフの比較](/spring-ai/agents/control-vs-autonomy.svg)

しかし、アプリケーションがそれ以上の制御を必要とするときに問題が発生します。

- 最初のステップは常に特定のツール呼び出しでなければならない（それをスキップすることは決して正しくないため）。
- 最終的な回答は、システムから出力される前に検証されなければならない。
- 副作用のある処理が実行される前に、人間が承認しなければならない。
- ある段階ではより安価なモデルを使用し、別の段階ではより厳格なプロンプトを使用しなければならない。

単純なループでは、これらはすべてモデルが従うことを期待してモデルに行うリクエストにすぎません。
グラフは、作業の形状をコードとして明示的に記述できるものに変えます。
ノードが作業を行います。モデルの呼び出し、ツールの実行、プレーンな Java 関数、あるいはまったく別のエージェント全体などです。
エッジは何を次に実行するかを決定し、その判断のために前のノードの出力を調べることができます。
ツール呼び出しループ自体が 1 つのサイクルを持つグラフであるため、サイクルは許可されており、反復バジェット（iteration budget）によって上限が設定されます。
モデルは、招待されたノードの内部で、自身が得意とすることを引き続き行います。

グラフは、他の方法では実現が難しいいくつかのメリットをもたらします。

- コンパイラによってチェックされる配線: ノードとエッジが型付けされているため、適合しない 2 つを接続すると、本番環境での予期せぬエラーではなく、コンパイルエラーになります。
- 自然な進捗単位: 2 つのノードの境界は、状態の保存、人間のための待機（一時停止）、イベントの発行、あるいは障害後の再開を行うための明確に定義された場所になります。
- 目に見える構造: グラフはコードであると同時にデータでもあるため、図示したり、レビューしたり、議論したりできます。

::: tip
グラフが常に答えであるとは限りません。
制御フローが問題の難しい部分でない場合は、ループがモデルによって駆動される [ChatClient を備えたエージェント](./chat-client.md) のほうがシンプルであり、そちらを選択することをお勧めします。
:::

## あらゆるスケールでの単一モデル {#one-model-at-every-scale}

グラフは、まったく異なる 2 つのスケールで役立ちます。

大きなスケールでは、ワークフローが複数のエージェントをオーケストレーションします。リクエストのトリアージ、予測、予約などです。
各ステップは独自のモデルとツールを持つエージェントであり、グラフが順序、分岐、並列実行するものを決定します。
`GraphAgent` はこの作業のためのエージェントです。これ自身はモデルを持たず、ノードのみを持ちます。[GraphAgent](./subagents.md#graph-agent) を参照してください。

小さなスケールでは、グラフは単一のモデルを取り囲むハーネスです。ツール呼び出しループ、回答の検証、人間への質問などです。
これが `ModelGraphAgent` の役割です。モデルとそのツールを保持し、そのグラフがすべてのモデル呼び出しとツール実行を決定します。

![3 つのスケールにおける同じグラフモデル](/spring-ai/agents/big-and-small.svg)

これらは異なる 2 つの技術ではありません。同じ `Node`、`Graph`、実行コンテキスト、および機能を使用します。
ワークフローのステップはサブエージェントにすることができ、それ自体がグラフであり、そのステップにはサブグラフ（これもツール呼び出しループのようなグラフ）を含めることができます。
あるレベルで学んだことは、他のレベルにも適用されます。
このページの残りの部分では、それらすべてを使用する `ModelGraphAgent` を通じて、根底にある概念について説明します。

## ModelGraphAgent {#model-graph-agent}

エージェントは `Agent<I, O>` です。`I` を受け取り `O` を生成します。これらは通常、リッチなドメイン型である必要があります。
文字列やチャットメッセージのリストではなく、`Trip` や `Forecast` です。

`ModelGraphAgent` はモデル、ツール、およびインストラクション（指示）を保持し、そのグラフはそれらを必要とするノードを通じて使用します。
`ToolCallLoop` はツール呼び出しループを実行し、モデルの回答を出力型に変換して終了する既成のグラフです。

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

`forecaster` の呼び出し元には、プロンプトが一切見えません。
モデルとの会話は依然として存在しますが、実行のサイドチャネルである `ExecutionContext.getConversation()` に保持されます。
モデルと対話するノードはそれを読み取って拡張しますが、エッジに沿って流れるデータは独自の型のままです。
グラフのエッジはテストやシリアライズが可能で推論しやすいビジネスデータを運び、会話はモデルのワーキングメモリとして機能します。

## グラフの構造 {#anatomy-of-a-graph}

グラフは、ノードとそれらを結ぶエッジで構成され、`start` から `end` まで伸びています。
`Node<I, O>` は `I` を `O` に変換し、`Graph<I, O>` 自体も `start` に入力されるものと `end` から出力されるものによって型付けされます。

![型付けされたグラフの構造](/spring-ai/agents/graph-anatomy.svg)

エッジも型付けされています。あるノードの出力は、型が適合する場合にのみ別のノードの入力に接続されます。
`Forecast` は `Approval` ではないため、`forecast` を `pack` に直接接続してもコンパイルされません。
2 つのノードがうまく適合しない場合、変換エッジが途中で値を変換します。

ノードは必要なコンテキストを宣言し、グラフを実行するエージェントがそれを提供します。

- プレーンなノードは何も必要としません。
- 実行データを読み書きするノードは `ExecutionContext` を要求します。
- モデルと対話するノードは `ModelExecutionContext` を要求します。

モデルを持たない `GraphAgent` は、ノードの 1 つが `ModelExecutionContext` を必要としている場合、ビルドを拒否します。そのため、実行の途中ではなく、エージェントをビルドする時点で間違いが判明します。

## ノードの配線 {#wiring-nodes}

一直線の接続であれば、`Graph.sequence(..)` だけで十分です。
旅行アシスタントのグラフは、サブグラフとしてツール呼び出しループを実行し、天気予報を記憶するノード、承認ステップ、そしてパッキングリストの順序で実行します。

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

分岐やサイクルがある場合は、`Graph.builder()` を使用して各エッジを明示的に追加します。
プレーンなエッジは常に選択され、条件付きエッジはそのノードの出力が一致した場合にのみ選択され、ノードの発信エッジは追加された順序で評価されます。
これだけで「回答が拒否された場合は、戻って再度ドラフトを作成する」という表現が可能になり、`ToolCallLoop` もまったく同じように構築されています。

サイクルは反復バジェットによって制限されます。デフォルトでは、サブグラフやサブエージェントを含め、ノードの実行が 100 回に達するとエージェントは停止するため、暴走したループは高額な請求ではなくエラーで終了します。
バジェットはエージェントごとに調整したり、サブエージェント向けに下げたりすることができます。

## データの受け渡し {#passing-data}

ほとんどの場合、データはあるノードから次のノードへと流れ、一方の出力がもう一方の入力になります。
これは推奨される方法です。型付けされており、グラフ上で可視化され、テストも容易だからです。

承認ステップの後にパッキングリストを作成するために再び必要となる天気予報のように、関係のないいくつかのノードを通り越して、後続のノードで値が必要になることがあります。
このために、すべてのコンテキストには型付けされたキーによってインデックス付けされた型付きストレージが備わっています。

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

ストレージは実行自体が生成したものを保持し、実行状態の一部となります。チェックポイントとともに保存され、再開時に復元されるため、その値は JSON にシリアライズ可能である必要があります。

これに対する概念がアトリビュート（属性）です。テナント、認証された呼び出し元、トレース ID など、実行に渡されるオブジェクトです。
アトリビュートはネストされたコンテキストに継承され、一度設定されると不変であり、再開時に再度設定されるためシリアライズされません。したがって、ライブオブジェクトを保持できます。
経験則として、ノードが生成したものはストレージに入り、実行に渡されたものはアトリビュートになります。

## モデルとの対話 {#talking-to-the-model}

`ModelGraphAgent` がグラフに追加する主な機能は 1 つです。ノードが `ModelExecutionContext` を要求できる点です。これにより、モデルやツール自体を公開することなく、モデルを呼び出してツールを実行できます。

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

モデル呼び出しでは、エージェントのインストラクションがシステムメッセージとして送信され、その後に会話のスナップショットが続きます。
呼び出しは会話に対するロックの外側で行われ、モデルが回答すると、リクエストと応答が 1 回の更新で一緒に追加されます。
これにより、グラフの複数のブランチが同時に会話を操作している場合でも、会話の一貫性が保たれます。

同じコンテキストで、プレーンなモデル呼び出しを行う `call(..)`、型付けされた回答を取得する `callStructured(..)`、モデルが要求したツール呼び出しを実行する `executeToolCalls(..)` が提供されます。
ツールがランタイム例外で失敗しても実行は失敗しません。モデルが回復できるように、そのメッセージが呼び出し結果としてモデルに返されます。

`AgentNodes` は既成のノードを提供しており、ほとんどのグラフはこれらを独自のロジックと組み合わせます。

- `builder(..)` は、`remember` や `pack` のように関数からノードを作成します。
- `callModel(..)`、`callModelStructured(..)`、および `executeToolCalls(..)` は、カスタムループを構築するための構成要素です。
- `subgraph(..)` は、エージェントのモデル、ツール、会話を共有するグラフを埋め込みます。
- `interrupt(..)` は、人間が応答するまで実行を一時停止します。[耐久性とヒューマン・イン・ザ・ループ](#durability) を参照してください。
- `subAgent(..)` および `parallel(..)` は、他のエージェントやブランチを実行します。[構成の 3 つの方法](#composition) および [並列ブランチ](#parallel) を参照してください。

## ツール呼び出しループはグラフである {#tool-call-loop}

上記で使用した `ToolCallLoop` は、エージェント内部の特別な仕組みではありません。3 つの既成ノードから構築されたプレーンなグラフです。

![グラフとしてのツール呼び出しループ](/spring-ai/agents/tool-loop-graph.svg)

`nodeSendInput` は、入力とともにモデルを呼び出します。
モデルがツールを要求した場合、`nodeExecuteTool` がそれらを実行し、`nodeSendToolResult` がその結果を送り返します。これによりさらにツールが要求される場合があり、これが繰り返されます。
モデルがツールを要求せずに回答すると、グラフはその回答を出力型に変換して終了します。

これはグラフであるため、構成要素として機能します。

- エージェントのグラフとして使用すると、クラシックなループになります。
- 旅行アシスタントのようにサブグラフとして埋め込むと、他のステップと並ぶ 1 つのステップになります。
- 次のノードは前のノードの完全な出力を参照できるため、ループの後のガードレールは、最終的な回答が実行の出力になる前にそれをチェックするノードになります。
  モデルストリーミングを使用する場合、イベントのコンシューマーはすでにプレビューである差分を受信しています。

ループが提供していない処理が必要な場合は、`call(..)` と `executeToolCalls(..)` を使用してノード内に記述し、同じ方法で構成します。

## 実行コンテキスト {#execution-context}

`ExecutionContext` はエージェントを実行する試みが開始されたときに作成され、その試みの終了とともに破棄されます。
これは、実行の識別情報、会話、ストレージ、アトリビュート、およびイベントを発行して [フィーチャー](#durability) を実行するパイプラインなど、実行が共有するすべてを保持します。

コンテキストはツリーを形成します。

![実行コンテキストのツリー](/spring-ai/agents/context-tree.svg)

- ルートコンテキストは、最上位のエージェントに属します。
- サブグラフはネストされたコンテキストを取得します。同じエージェントのフラグメントとして、独自のストレージを持ちつつ、親の会話を共有します。
- サブエージェントもネストされたコンテキストを取得しますが、その会話は独自のものであり、[伝播（propagation）](./subagents.md#subagent-conversation) に従って親の会話から派生します。
- 各並列ブランチは、独自のスレッド上のネストされたコンテキストで実行され、デフォルトでは親からフォークされた会話、または分離された会話を持ち、親にマージされることはありません。

各コンテキストは、自身の親と、`forecast/` や `reviews[security]/` のようなルートからのパスを認識しています。
イベントはこのパスを保持しているため、ツリー内のどこで何が起こったかを常に判別できます。

## 構成の 3 つの方法 {#composition}

グラフは、他のグラフやエージェントと正確に 3 つの方法で構成されます。

![構成の 3 つの方法](/spring-ai/agents/composition.svg)

- サブグラフとしてのグラフ: `AgentNodes.subgraph(name, graph)` は、`Graph<A, B>` を別のグラフのノードとして埋め込みます。
  これは同じエージェントの一部であり、旅行アシスタントのツール呼び出しループのように、そのモデル、ツール、インストラクション、会話を使用します。
- サブエージェントとしてのエージェント: `AgentNodes.subAgent(name, agent)` は、`Agent<A, B>` をノードとして埋め込みます。
  これは独自モデル、ツール、インストラクションを持つ別のエージェントであり、その会話は伝播によって設定されます。[GraphAgent](./subagents.md#graph-agent) を参照してください。
- ツールとしてのエージェント: `AgentTools.asToolCallback(agent)` は、`Agent<A, B>` をモデルに公開します。モデルは、選択した引数を使用して、呼び出すかどうか、いつ呼び出すかを決定します。[ツールとしてのエージェント](./subagents.md#subagents-as-tools) を参照してください。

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

## 並列ブランチ {#parallel}

グラフは単一のカーソルを持つため、並列処理は他のノードと同様の単なるノードです。
`AgentNodes.parallel(..)` は複数のノードを一度に実行し、そのブランチが完了したときに復帰します。
ブランチには、サブグラフやサブエージェントを含む任意のノードを指定できます。

何をもって完了とするかは `SelectionPolicy` によって決定されます。すべてのブランチを待つ、最初の成功を採用して他をキャンセルする、タイムアウト内にクォーラム（定足数）を要求する、あるいは独自のポリシーを適用することができます。
その後、コンバイナー（結合器）によって、異なる型のブランチの出力であっても、ノードの単一の出力に変換できます。

各ブランチは、Java 21 以降では仮想スレッドとなる独自のスレッド上で、ネストされたコンテキストで実行され、デフォルトではフォークされた会話、または分離された会話を使用します。
耐久性の観点から、並列ノードはアトミックです。途中で中断された実行は、全体を再度実行することによって再開されます。

## 耐久性とヒューマン・イン・ザ・ループ {#durability}

グラフのビジネスロジックではないものはすべて、[フィーチャー](./foundations.md#features)（フック、インターセプター、リスナー）を通じてコンテキストのパイプラインに渡されます。
グラフはそれらについて関知せず、最上位のエージェントで有効化されたフィーチャーはそのサブエージェントも監視します。

`CheckpointFeature` は、ノードにインターセプターをインストールします。各ノードの完了後、実行の現在地、会話、ストレージを含むチェックポイントを保存します。
これが実行を耐久性のあるものにする仕組みです。
プロセスがクラッシュした場合でも、同じ実行識別子でエージェントを再度実行すれば、完了したノードのモデル呼び出しやツールを再実行することなく、最後に完了したノードの後から再開されます。
これは、サブグラフやサブエージェントの内部を含むあらゆる深さで機能し、実行が完了するとそのチェックポイントは削除されます。

![チェックポイントによるクラッシュリカバリ](/spring-ai/agents/crash-recovery.svg)

また、これが追加の仕組みを必要とせずにヒューマン・イン・ザ・ループ（人間による介在）を可能にする理由でもあります。
`AgentNodes.interrupt(..)` は、質問を提示して実行を一時停止します。
質問に対する回答を待っている間は何も実行されません。回答には数分あるいは数日かかる場合があり、`FileCheckpointStore` のような耐久性のあるストアを使用していれば、アプリケーションの再起動をまたぐことも可能です。
回答が行われると、中断された箇所から実行が再開されます。

![ヒューマン・イン・ザ・ループ](/spring-ai/agents/human-in-the-loop.svg)

承認ステップと `CheckpointFeature` を備えた旅行アシスタントの全体像は次のようになります。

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
    // ex.getPayload() は質問であり、人間の都合のよいタイミングで表示されます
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
    // ex.payload は質問であり、人間の都合のよいタイミングで表示されます
    val packingList = agent.resumeResult(ex.runId, Approval(true, "Looks good")).output()
}
```

:::

実行が再開される際、天気予報のためにモデルが再度呼び出されることはありません。実行は最後のチェックポイントから継続され、今回は回答を受け取って `approve` ステップが再実行されます。
再開時にグラフは最後に完了したノードの出力から再びエッジをたどるため、エッジの条件はその出力に対する純粋関数（pure functions）である必要があります。

## 詳細情報 {#learn-more}

- [Inside ModelGraphAgent: your agent as a graph](https://spring.io/blog/2026/12/09/spring-ai-modelgraphagent): このページのベースとなったブログ記事。
- `Agent<I, O>` の [設計ドキュメント](https://github.com/spring-projects-experimental/spring-ai-agent/blob/main/DESIGN.md)。
- [リポジトリ](https://github.com/spring-projects-experimental/spring-ai-agent) の統合テスト: `HumanInTheLoopTests`、`ParallelTests`、`TripPlannerTests` など、すべてスクリプト化されたモデルを使用してオフラインで実行されます。