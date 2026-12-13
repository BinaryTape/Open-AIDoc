# 効果的なエージェントの構築

Anthropic は最近の研究記事 [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) において、効果的な大規模言語モデル（LLM）エージェントの構築に関する貴重な知見を共有しました。この研究で特に興味深いのは、複雑なフレームワークよりもシンプルさと構成可能性（composability）を重視している点です。これらの原則が [Spring AI](https://docs.spring.io/spring-ai/reference/index.html) を使用した実践的な実装にどのように落とし込まれるのかを探っていきましょう。

![Agent Systems](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/spring-ai-agentic-systems.jpg)

パターンの説明と図は Anthropic の元の記事から引用されていますが、ここではモデルのポータビリティと構造化出力を実現する Spring AI の機能を使用して、これらのパターンを実装する方法に焦点を当てます。まずは元の論文を読むことをお勧めします。

spring-ai-examples リポジトリの [agentic-patterns](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) ディレクトリに、以降の例で使用するすべてのコードが含まれています。

## エージェントシステム {#_agentic_systems}

この研究記事では、エージェントシステムを以下の2つのタイプに明確に分類しており、重要なアーキテクチャ上の区別を行っています。

1. **ワークフロー（Workflows）**: 事前に定義されたコードパスを通じて LLM とツールがオーケストレーションされるシステム（例：規範的システム）
2. **エージェント（Agents）**: LLM が自らのプロセスやツールの使用を動的に指示するシステム

重要な知見は、完全自律型のエージェントは魅力的に思えるかもしれませんが、明確に定義されたタスクに対しては、多くの場合ワークフローのほうが高い予測可能性と一貫性を提供するという点です。これは、信頼性と保守性が極めて重要となるエンタープライズの要件と完璧に合致します。

Spring AI がこれらの概念を特定のユースケースに応じた5つの基本パターンを通じてどのように実装しているかを見ていきましょう。

### 1. [チェーンワークフロー（Chain Workflow）](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/chain-workflow) {#_1_chain_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternschain_workflow}

チェーンワークフローパターンは、複雑なタスクをよりシンプルで管理しやすいステップに分解するという原則を具現化したものです。

![Prompt Chaining Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F7418719e3dab222dccb379b8879e1dc08ad34c78-2401x1000.png&w=3840&q=75)

**使用すべき場面:**
- 明確な順次ステップを持つタスク
- レイテンシを犠牲にしてでも高い精度を得たい場合
- 各ステップが前のステップの出力を基盤とする場合

以下は Spring AI による実装の実践的な例です。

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

この実装はいくつかの重要な原則を示しています。

- 各ステップが単一の役割に集中している
- あるステップの出力が次のステップの入力になる
- チェーンの拡張と保守が容易である

### 2. [並列化ワークフロー（Parallelization Workflow）](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/parallelization-workflow) {#_2_parallelization_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsparallelization_workflow}

LLM はタスクを同時に並行処理し、その出力をプログラムによって集約することができます。

![Parallelization Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F406bb032ca007fd1624f261af717d70e6ca86286-2401x1000.png&w=3840&q=75)

**使用すべき場面:**
- 類似しているが独立した大量のアイテムを処理する場合
- 複数の独立した視点を必要とするタスク
- 処理時間が重要で、タスクが並列化可能な場合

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

ルーティングパターンはインテリジェントなタスクの振り分けを実装し、入力のタイプに応じた専門的な処理を可能にします。

![Routing Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F5c0c0e9fe4def0b584c04d37849941da55e5e71c-2401x1000.png&w=3840&q=75)

**使用すべき場面:**
- 入力のカテゴリが明確に分かれている複雑なタスク
- 入力ごとに専用の処理が必要な場合
- 分類を高い精度で実行できる場合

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

**使用すべき場面:**
- サブタスクを事前に予測できない複雑なタスク
- 異なるアプローチや視点を必要とするタスク
- 適応的な問題解決が求められる状況

```java
public class OrchestratorWorkersWorkflow {
    public WorkerResponse process(String taskDescription) {
        // 1. オーケストレーターがタスクを分析し、サブタスクを決定する
        OrchestratorResponse orchestratorResponse = // ...

        // 2. ワーカーがサブタスクを並列処理する
        List<String> workerResponses = // ...

        // 3. 結果が最終レスポンスに統合される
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

**使用すべき場面:**
- 明確な評価基準が存在する場合
- 反復的な改善によって測定可能な価値が得られる場合
- 複数回の批評（クリティーク）を行うことが有効なタスク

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

## Spring AI による実装のメリット {#_spring_ais_implementation_advantages}

これらのパターンに対する Spring AI の実装には、Anthropic の推奨事項に合致するいくつかの利点があります。

### [モデルのポータビリティ](https://docs.spring.io/spring-ai/reference/api/chat/comparison.html) {#_model_portabilityhttpsdocs_spring_iospring_aireferenceapichatcomparison_html}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

### [構造化出力](https://docs.spring.io/spring-ai/reference/api/structured-output.html) {#_structured_outputhttpsdocs_spring_iospring_aireferenceapistructured_output_html}

```java
EvaluationResponse response = chatClient.prompt(prompt)
    .call()
    .entity(EvaluationResponse.class);
```

### [一貫した API](https://docs.spring.io/spring-ai/reference/api/chatclient.html) {#_consistent_apihttpsdocs_spring_iospring_aireferenceapichatclient_html}

- さまざまな LLM プロバイダーに対応する統一されたインターフェース
- 組み込みのエラーハンドリングとリトライ機能
- 柔軟なプロンプト管理

## ベストプラクティスと推奨事項 {#_best_practices_and_recommendations}

- **シンプルに始める**
  - 複雑さを導入する前に、基本的なワークフローから始める
  - 要件を満たす最もシンプルなパターンを採用する
  - 高度な仕組みは必要になった段階でのみ追加する
- **信頼性を考慮した設計**
  - 明確なエラーハンドリングを実装する
  - 可能な限り型安全なレスポンスを使用する
  - 各ステップにバリデーションを組み込む
- **トレードオフの検討**
  - レイテンシと精度のバランスを取る
  - 並列処理をいつ使用すべきかを評価する
  - 固定のワークフローと動的なエージェントのどちらを採用するかを選択する

## 今後の展望 {#_future_work}

今後は、これらの基礎的なパターンと高度な機能を組み合わせた、より高度なエージェントの構築方法を探究するために、これらのガイドが更新される予定です。

**パターンの合成**
- 複数のパターンを組み合わせて、より強力なワークフローを作成する
- 各パターンの強みを活かしたハイブリッドシステムを構築する
- 変化する要件に適応できる柔軟なアーキテクチャを作成する

**高度なエージェントメモリ管理**
- 会話をまたいだ永続メモリの実装
- コンテキストウィンドウの効率的な管理
- 長期的な知識保持のための戦略開発

**ツールと Model-Context Protocol (MCP) の統合**
- 標準化されたインターフェースによる外部ツールの活用
- モデルのインタラクションを強化するための MCP の実装
- 拡張可能なエージェントアーキテクチャの構築

## まとめ {#_conclusion}

Anthropic の研究における洞察と Spring AI の実践的な実装を組み合わせることで、効果的な LLM ベースのシステムを構築するための強力なフレームワークが提供されます。

これらのパターンと原則に従うことで、開発者は不要な複雑さを避けつつ、真の価値を提供する堅牢で保守性が高く、効果的な AI アプリケーションを作成できます。

重要なのは、最もシンプルなソリューションが最も効果的である場合もあるということです。まずは基本的なパターンから始め、ユースケースを徹底的に理解し、システムのパフォーマンスや機能が明らかに向上する場合にのみ複雑さを追加するようにしてください。