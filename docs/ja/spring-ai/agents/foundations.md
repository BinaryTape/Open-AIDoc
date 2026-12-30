# Agent&lt;I, O&gt; (Incubating)

::: warning Incubating
`Agent<I, O>` およびそれに基づいて構築されたエージェントは、[spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) リポジトリでインキュベート（試験開発）されており、Spring AI 3.0 の一部となる予定です。
それまでは、`org.springframework.experimental.ai` グループ ID を使用して独自のスケジュールでリリースされます。詳細は [依存関係](./foundations.md#dependencies) を参照してください。
これらの API は今後も変更される可能性があり、設計に対するフィードバックは [issues](https://github.com/spring-projects-experimental/spring-ai-agent/issues) で歓迎しています。
:::

`Agent<I, O>` は、Java レコード、Kotlin のデータクラス、または `String` のような、入力と出力によって型付けされた、Java および Kotlin 向けのあらゆる種類のエージェントに対する型安全な抽象化です。

::: code-group

```java [Java]
AgentRunResult<O> result(I input);                                      // 同期実行
AgentRun<O> run(I input);                                               // 非同期実行
<R> AgentRunResult<O> resumeResult(RunIdentification runId, R value);   // 中断された実行を再開
<R> AgentRun<O> resumeRun(RunIdentification runId, R value);
```

```kotlin [Kotlin]
fun result(input: I): AgentRunResult<O>                                             // 同期実行
fun run(input: I): AgentRun<O>                                                      // 非同期実行
fun <R : Any> resumeResult(runId: RunIdentification, value: R): AgentRunResult<O>   // 中断された実行を再開
fun <R : Any> resumeRun(runId: RunIdentification, value: R): AgentRun<O>
```

:::

すべてのエージェントが `Agent<I, O>` であるため、エージェント同士を合成できます。[グラフ](./subagents.md#graph-agent) はエージェントをノードとして実行し、モデルはそれらを [ツール](./subagents.md#subagents-as-tools) として呼び出し、[A2A](./protocols.md#a2a) 経由で呼び出されるリモートエージェントも他のエージェントと同様に扱えます。
[`ChatClient`](./chat-client.md) は依然としてエージェントを構築するための安定した手段であり、`Agent<I, O>` はこれを置き換えるのではなく、連携して動作します。

以下のエージェントが `Agent<I, O>` を実装しています。

| エージェント | 用途 |
| --- | --- |
| `ModelGraphAgent` | モデルとツールを保持するグラフとしてエージェントを構築する。[ModelGraphAgent](./graph.md#model-graph-agent) を参照。 |
| `GraphAgent` | 独自のモデルを持たずに、グラフを使用して他のエージェントをオーケストレーションする。[GraphAgent](./subagents.md#graph-agent) を参照。 |
| `ChatClientAgent` | ツールとアドバイザーを備えた `ChatClient` を `Agent<String, O>` として公開する（`O` は構造化出力の型、またはテキストの場合は `String`）。 |
| `A2ARemoteAgent` | A2A プロトコル経由でリモートエージェントを呼び出す。[A2A](./protocols.md#a2a) を参照。 |

各エージェントの動作は、会話メモリ、永続的な実行（durable execution）、ヒューマンインザループ（human-in-the-loop）などの [フィーチャー](#features) によって拡張されます。
概要については [アナウンスのブログ記事](https://spring.io/blog/2026/12/03/spring-ai-agent-announcement) を、各フィーチャーの詳細については [設計ドキュメント](https://github.com/spring-projects-experimental/spring-ai-agent/blob/main/DESIGN.md) を参照してください。

## Dependencies {#dependencies}

プロジェクトを開始する最も簡単な方法は [start.spring.io](https://start.spring.io/#!jvmVersion=25&amp;dependencies=spring-ai-agent) を使用することです。
それ以外の場合は、Spring AI 2.1 プロジェクトに `spring-ai-agent` の依存関係を追加します。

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

同じグループ ID を持つ他のモジュールにより、フィーチャーや A2A サポートが追加されます。

| モジュール | 内容 |
| --- | --- |
| `spring-ai-agent` | 同期および非同期実行向けのエージェント、グラフ、実行コンテキスト、イベント、フィーチャー。 |
| `spring-ai-agent-checkpoint` | クラッシュや中断の後に実行を再開するための `CheckpointFeature`。 |
| `spring-ai-agent-session` | 会話を [セッション](../memory/session/index.md) 内に保持するための `SessionFeature`。 |
| `spring-ai-agent-a2a-client` | リモート A2A エージェントを `Agent<I, O>` として呼び出すための `A2ARemoteAgent`。 |
| `spring-ai-agent-a2a-server` | `Agent<I, O>` を A2A エージェントとして公開するための `ConvertingAgent` および `AgentExecutorAdapter`。 |

## Running an Agent {#running-an-agent}

`result(..)` は呼び出し元のスレッドでエージェントを実行し、実行時のメッセージやトークン使用量とともに出力を返します。
`run(..)` は独自のスレッド（Java 21 以降では仮想スレッド）で同じエージェントを実行し、`AgentRun` を返します。そのイベント（モデルによってストリーミングされるテキストの差分など）はループ内で読み取ることができます。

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

`Source` は [stream-source](https://github.com/spring-projects-experimental/stream-source) ライブラリから提供されています。これを読み取るとコンシューマースレッドがブロックされるため、仮想スレッドの使用を推奨します。また、コンシューマーが読み取りを停止すると、最終的にエージェントも一時停止します。
差分（delta）はプレビューです。これらは、インターセプターや後続のノードが応答を処理する前に、モデルが書き込むと同時に発行されます。
ガードレールによってチェックされたコンテンツは、差分ではなく実行結果の出力となります。

`resumeResult(..)` および `resumeRun(..)` は、人間の介入のために一時停止した実行を再開します。詳細は [Human in the Loop](#human-in-the-loop) を参照してください。

## Features {#features}

`Feature` は、グラフを変更することなく、耐久性、会話メモリ、監査、ガードレールなどの横断的関心事をエージェントの実行に追加します。
エージェントのビルダーで `enable(..)` を呼び出すことで有効化され、次の 3 つのメカニズムによって実行に関与します。

| メカニズム | 目的 | 実行 |
| --- | --- | --- |
| フック（Hooks） | 実行またはエージェントの境界（開始、完了、失敗、中断）に関与する。 | 同期。実行コンテキストを変更可能。 |
| インターセプター（Interceptors） | モデル呼び出し、ツール呼び出し、ノード、会話の更新をラップし、引数や結果の変更、再試行、スキップを行う。 | 同期。 |
| リスナー（Listeners） | ロギング、トレーシング、メトリクス、ユーザーインターフェースのために、実行の型付きイベントを監視する。 | 非同期。実行を妨害することはない。 |

トップレベルエージェントのフィーチャーは、その [サブエージェント](./subagents.md) にも適用されます。
ビルダーの `hook(..)`, `interceptor(..)`, `listener(..)` メソッドは、単一のフック、インターセプター、またはリスナーを登録します。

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

### Built-in Features {#built-in-features}

2 つのフィーチャーが提供されています。

- `spring-ai-agent-session` モジュールの `SessionFeature` は、実行のセッション ID をキーとして会話を [セッション](../memory/session/index.md) 内に保持し、設定されている場合はそれを [コンパクト化](../memory/session/compaction.md) します。
- `spring-ai-agent-checkpoint` モジュールの `CheckpointFeature` は、各ノードの後、および任意の深さの `ChatClientAgent` の各ツールラウンドの後に、`InMemoryCheckpointStore` または `FileCheckpointStore` にチェックポイントを保存します。
  クラッシュ後に同じ `RunIdentification` でエージェントを再度実行すると、完了済みのステップのモデルやツールを再呼び出しすることなく、最後に完了したステップの直後から実行が再開されます。

### Human in the Loop {#human-in-the-loop}

`AgentNodes.interrupt(..)` は、アクションを実行する前に承認を求めるなど、人に対する質問によって実行を一時停止します。
このとき `result(..)` はペイロードとしてその質問を含む `InteractionRequiredException` をスローし、`resumeResult(..)` はその回答を受け取って実行を再開します。
エージェントが待機している間は何も実行されず、`FileCheckpointStore` のような永続化ストアを使用していれば、アプリケーションの再起動後であっても実行を再開できます。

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

実行は最後のチェックポイントから再開されるため、詩が再び起草されることはありません。
ツールも `InteractionRequiredException` をスローすることで実行を一時停止できます。
`ChatClient` を使用している場合、[ツール呼び出しの確認](../tools/confirmation.md) によりループが一時停止し、人がツール呼び出しを承認できるようになります。