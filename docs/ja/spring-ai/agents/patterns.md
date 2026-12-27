# ワークフローパターンの例

::: info
これらの例では `ChatClient` を使用しています。
インキュベーション段階の [`Agent<I, O>`](./foundations.md) API を基盤とし、`GraphAgent` で構築されたバージョンも近日公開予定です。
:::

最近公開されたリサーチ記事 [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) において、Anthropic は効果的な大規模言語モデル（LLM）エージェントの構築に関する貴重な知見を共有しました。
このリサーチで特に興味深い点は、複雑なフレームワークよりもシンプルさと構成可能性（composability）を重視している点です。
これらの原則が [Spring AI](../index.md) を使用してどのように実践的な実装へと落とし込まれるのかを見ていきましょう。

![Agent Systems](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/spring-ai-agentic-systems.jpg)

パターンの説明や図は Anthropic の元の記事から引用されていますが、ここではモデルの移植性（portability）や構造化出力のための Spring AI の機能を使って、これらのパターンをどのように実装するかに焦点を当てます。
事前に元の記事を読んでおくことをお勧めします。

spring-ai-examples リポジトリの [agentic-patterns](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) ディレクトリには、以降で紹介する例のすべてのコードが含まれています。

::: info
これらはパターンを適用する方法を示す例であり、アプリケーションに追加するためのライブラリではありません。
現在の Spring AI アプリケーションですぐに使える構築済みエージェントブロックについては、[Spring AI Agent Utils](./agent-utils.md)（コミュニティ版）を参照してください。
:::

## エージェントシステム {#_agentic_systems}

このリサーチ記事では、2 種類のエージェントシステムについて重要なアーキテクチャ上の区別を行っています。

1. **ワークフロー（Workflows）**: 事前に定義されたコードパスによって LLM とツールがオーケストレーションされるシステム（例: 規範的システム）
2. **エージェント（Agents）**: LLM が自身のプロセスやツールの使用を動的に指揮するシステム

重要な洞察は、自律型エージェントは魅力的に思えるかもしれませんが、明確に定義されたタスクに対しては、多くの場合ワークフローの方が優れた予測可能性と一貫性を提供するという点です。
これは、信頼性と保守性が不可欠であるエンタープライズの要件と見事に合致しています。

Spring AI がこれらのコンセプトをどのように実装しているかを、それぞれのユースケースに対応する 5 つの基本パターンを通じて見ていきましょう。

### 1. [チェーンワークフロー（Chain Workflow）](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/chain-workflow) {#_1_chain_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternschain_workflow}

チェーンワークフローパターンは、複雑なタスクをよりシンプルで扱いやすいステップに分解するという原則を具現化しています。

![Prompt Chaining Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F7418719e3dab222dccb379b8879e1dc08ad34c78-2401x1000.png&w=3840&q=75)

**使用するタイミング:**
- 明確なシーケンシャル（順次）ステップがあるタスク
- レイテンシーを犠牲にしてでも高い精度を得たい場合
- 各ステップが前のステップの出力に基づいて構築される場合

Spring AI による実装の実例を以下に示します。

```java
public class ChainWorkflow {
    private final ChatClient chatClient;
    private final String[] systemPrompts;

    public String chain(String userInput) {
        String response = userInput;
        for (String prompt : systemPrompts) {
            String input = String.format("{%s}\n {%s}", prompt, response);
            response = chatClient.prompt(input).call().content();
        }
        return response;
    }
}
```

この実装は、いくつかの重要な原則を示しています。

- 各ステップが明確に焦点を絞った責務を持つ
- 1 つのステップの出力が次のステップの入力になる
- チェーンの拡張と保守が容易である

### 2. [並列化ワークフロー（Parallelization Workflow）](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/parallelization-workflow) {#_2_parallelization_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsparallelization_workflow}

LLM が複数のタスクに同時に取り組み、その出力をプログラムによって集約できます。

![Parallelization Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F406bb032ca007fd1624f261af717d70e6ca86286-2401x1000.png&w=3840&q=75)

**使用するタイミング:**
- 類似しているが独立した大量のアイテムを処理する場合
- 複数の独立した視点を必要とするタスク
- 処理時間が重要であり、タスクが並列化可能な場合

```java
List<String> parallelResponse = new ParallelizationWorkflow(chatClient)
    .parallel(
        "Analyze how market changes will impact this stakeholder group.",
        List.of(
            "Customers: ...",
            "Employees: ...",
            "Investors: ...",
            "Suppliers: ..."
        ),
        4
    );
```

### 3. [ルーティングワークフロー（Routing Workflow）](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/routing-workflow) {#_3_routing_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsrouting_workflow}

ルーティングパターンはインテリジェントなタスク分散を実装し、さまざまなタイプの入力に対して特化した処理を可能にします。

![Routing Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F5c0c0e9fe4def0b584c04d37849941da55e5e71c-2401x1000.png&w=3840&q=75)

**使用するタイミング:**
- 入力の明確なカテゴリが存在する複雑なタスク
- 異なる入力に対して特化した処理が必要な場合
- 分類が正確に行える場合

```java
@Autowired
private ChatClient chatClient;

RoutingWorkflow workflow = new RoutingWorkflow(chatClient);

Map<String, String> routes = Map.of(
    "billing", "You are a billing specialist. Help resolve billing issues...",
    "technical", "You are a technical support engineer. Help solve technical problems...",
    "general", "You are a customer service representative. Help with general inquiries..."
);

String input = "My account was charged twice last week";
String response = workflow.route(input, routes);
```

### 4. [オーケストレーター・ワーカー（Orchestrator-Workers）](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/orchestrator-workers) {#_4_orchestrator_workershttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsorchestrator_workers}

![Orchestration Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F8985fc683fae4780fb34eab1365ab78c7e51bc8e-2401x1000.png&w=3840&q=75)

**使用するタイミング:**
- サブタスクを事前に予測できない複雑なタスク
- 異なるアプローチや視点を必要とするタスク
- 適応的な問題解決が求められる状況

```java
public class OrchestratorWorkersWorkflow {
    public WorkerResponse process(String taskDescription) {
        // 1. オーケストレーターがタスクを分析し、サブタスクを決定する
        OrchestratorResponse orchestratorResponse = // ...

        // 2. ワーカーがサブタスクを並列で処理する
        List<String> workerResponses = // ...

        // 3. 結果が結合されて最終レスポンスになる
        return new WorkerResponse(/*...*/);
    }
}
```

使用例:

```java
ChatClient chatClient = // ... チャットクライアントの初期化
OrchestratorWorkersWorkflow workflow = new OrchestratorWorkersWorkflow(chatClient);

WorkerResponse response = workflow.process(
    "Generate both technical and user-friendly documentation for a REST API endpoint"
);

System.out.println("Analysis: " + response.analysis());
System.out.println("Worker Outputs: " + response.workerResponses());
```

### 5. [エバリュエーター・オプティマイザー（Evaluator-Optimizer）](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/evaluator-optimizer) {#_5_evaluator_optimizerhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsevaluator_optimizer}

![Evaluator-Optimizer Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F14f51e6406ccb29e695da48b17017e899a6119c7-2401x1000.png&w=3840&q=75)

**使用するタイミング:**
- 明確な評価基準が存在する場合
- 反復的な改善（Iterative refinement）が測定可能な価値をもたらす場合
- 複数回の批評（クリティーク）を行うことで効果が得られるタスク

```java
public class EvaluatorOptimizerWorkflow {
    public RefinedResponse loop(String task) {
        Generation generation = generate(task, context);
        EvaluationResponse evaluation = evaluate(generation.response(), task);
        return new RefinedResponse(finalSolution, chainOfThought);
    }
}
```

使用例:

```java
ChatClient chatClient = // ... チャットクライアントの初期化
EvaluatorOptimizerWorkflow workflow = new EvaluatorOptimizerWorkflow(chatClient);

RefinedResponse response = workflow.loop(
    "Create a Java class implementing a thread-safe counter"
);

System.out.println("Final Solution: " + response.solution());
System.out.println("Evolution: " + response.chainOfThought());
```

## Spring AI による実装の利点 {#_spring_ais_implementation_advantages}

Spring AI によるこれらのパターンの実装は、Anthropic の推奨事項に沿ったいくつかの利点を提供します。

### [モデルの移植性（Model Portability）](../integrations/models/comparison.md) {#_model_portability_integrationsmodelscomparison_md}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

### [構造化出力（Structured Output）](../structured-output/index.md) {#_structured_output_structured_outputindex_md}

```java
EvaluationResponse response = chatClient.prompt(prompt)
    .call()
    .entity(EvaluationResponse.class);
```

### [一貫した API（Consistent API）](../chatclient/index.md) {#_consistent_api_chatclientindex_md}

- 異なる LLM プロバイダー間での統一されたインターフェース
- モデル統合機能における失敗したモデル呼び出しのリトライ（[リトライ](../resilience/retry.md) を参照）
- 柔軟なプロンプト管理

## ベストプラクティスと推奨事項 {#_best_practices_and_recommendations}

- **シンプルに始める**
- 複雑さを加える前に、基本的なワークフローから始める
- 要件を満たす最もシンプルなパターンを採用する
- 高度な仕組みは必要な場合にのみ追加する
- **信頼性を考慮した設計**
- 明確なエラーハンドリングを実装する
- 可能な限りタイプセーフなレスポンスを使用する
- 各ステップに検証を組み込む
- **トレードオフを検討する**
- レイテンシーと精度のバランスを取る
- 並列処理をいつ使用すべきかを評価する
- 固定ワークフローと動的エージェントのどちらを選択するか検討する

## さらに先へ {#_future_work}

これらのパターンを他の Spring AI 機能と組み合わせることで、より高機能なエージェントを構築できます。

- [Spring AI Agent Utils](./agent-utils.md)（コミュニティ版）は、`ChatClient` に追加できる構築済みエージェントブロック（ツール、Agent Skills、長期記憶、サブエージェント、ループ制御など）を提供します。
- [セッションメモリ](../memory/session/index.md) は、ツール呼び出しを含む会話履歴をリクエスト間で保持し、会話が長くなった場合にはコンパクトに圧縮します。
- [ツール呼び出し](../tools/index.md) と [MCP](../mcp/index.md) は、Java メソッドとして定義された、または MCP サーバーから提供された、エージェントが実行すべきアクションを提供します。
- [ツール呼び出しの確認](../tools/confirmation.md) は、ツール呼び出しが実行される前にユーザー（人間）に承認を求めます。
- [再帰的アドバイザー（Recursive advisors）](../advisors/recursive.md) を使用すると、エバリュエーター・オプティマイザーループなどの独自のループをアドバイザーとして記述できます。
- [エージェント](./index.md) では、エージェントの構成要素と、それらに基づいて構築されたコミュニティライブラリを一覧で紹介しています。

## まとめ {#_conclusion}

Anthropic によるリサーチの知見と Spring AI の実践的な実装を組み合わせることで、LLM ベースの効果的なシステムを構築するための強力なフレームワークが実現します。

これらのパターンと原則に従うことで、開発者は不必要な複雑さを回避しながら、確かな価値をもたらす堅牢で保守性が高く、効果的な AI アプリケーションを作成できます。

重要なのは、最もシンプルなソリューションが最も効果的である場合もあるという点を覚えておくことです。
まずは基本的なパターンから始め、ユースケースを徹底的に理解し、システムのパフォーマンスや機能が明らかに向上する場合にのみ複雑さを追加するようにしてください。