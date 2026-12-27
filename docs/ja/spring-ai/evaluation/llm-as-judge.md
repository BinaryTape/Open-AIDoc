# LLM-as-a-Judge による LLM 応答の評価

大規模言語モデル（LLM）の出力を評価するという課題は、本番環境への移行が進むにつれて、極めて非決定的（non-deterministic）な AI アプリケーションにおいて極めて重要になります。
ROUGE や BLEU などの従来のメトリクスでは、最新の LLM が生成する文脈を考慮したニュアンス豊かな応答を適切に評価できません。
一方、人間による評価（Human evaluation）は正確ではあるものの、コストが高く、時間がかかり、スケーラビリティに欠けます。

***LLM-as-a-Judge*** は、LLM 自身を利用して AI が生成したコンテンツの品質を評価する強力な手法です。
研究[結果](https://arxiv.org/pdf/2306.05685)によると、洗練された審査員モデルは人間の判断と最大 85% 一致することが示されており、これは人間同士の一致率（81%）よりも高い結果となっています。

Spring AI の [Recursive Advisors（再帰的アドバイザー）](../advisors/recursive.md) は、LLM-as-a-Judge パターンを実装するためのエレガントなフレームワークを提供し、自動化された品質管理を備えた自己改善型 AI システムの構築を可能にします。

::: tip
完全な実装例は、[evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) で確認できます。
:::

## LLM-as-a-Judge の理解 {#_understanding_llm_as_a_judge}

LLM-as-a-Judge は、大規模言語モデルが他のモデルまたは自身によって生成された出力の品質を評価する手法です。
人間の評価者や従来の自動メトリクスだけに頼るのではなく、LLM-as-a-Judge では LLM を活用して、事前定義された基準に基づいて応答のスコアリング、分類、または比較を行います。

***なぜ機能するのか？*** 基本的に、評価は生成よりも簡単だからです。
LLM を審査員（Judge）として使用する場合、複数の制約のバランスを取りながらオリジナルコンテンツを作成するという複雑なタスクではなく、既存のテキストの特定の特性を評価するという、よりシンプルで焦点の絞られたタスクを実行させることになります。
分かりやすい例えとして、「創造するよりも批評する方が簡単である」という点が挙げられます。問題を未然に防ぐよりも、検出する方が単純なのです。

### 評価パターン {#_evaluation_patterns}

LLM-as-a-Judge には、主に 2 つの評価パターンがあります。

- ***直接評価（Direct Assessment / ポイントワイズスコアリング）***: 審査員が個々の応答を評価し、自己改善（Self-refinement）を通じてプロンプトを洗練できるフィードバックを提供します。
- ***ペアワイズ比較（Pairwise Comparison）***: 審査員が 2 つの候補応答のうち優れた方を選択します（A/B テストで一般的）。

LLM 審査員は、医療、金融、RAG システム、対話システムなどの様々なドメインにおいて、関連性、事実の正確性、情報源への忠実性、指示への準拠度、全体的な一貫性と明瞭さなどの品質次元を評価します。

## 適切な審査員モデルの選択 {#_choosing_the_right_judge_model}

GPT-4 や Claude などの汎用モデルも効果的な審査員として機能しますが、評価タスクにおいては***専用の LLM-as-a-Judge モデルの方が一貫して優れたパフォーマンスを発揮します***。
[Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena) では、審査タスクに特化した様々なモデルのパフォーマンスが追跡されています。

## Recursive Advisors による実装 {#_implementation_with_recursive_advisors}

Spring AI の [ChatClient](../chatclient/index.md) は、LLM-as-a-Judge パターンの実装に最適な fluent API を提供します。
その [Advisors システム](../advisors/index.md)により、モジュール化された再利用可能な方法で AI との対話をインターセプト、変更、強化できます。

[Recursive Advisors](../advisors/recursive.md) はこれをさらに拡張し、自己改善型の評価ワークフローに最適なループパターンを可能にします。

```java
public class MyRecursiveAdvisor implements CallAdvisor {

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {

        // 各ラウンドと同様に、残りのチェーンのコピーを呼び出す
        ChatClientResponse response = chain.copy(this).nextCall(request);

        // 評価に基づいて再試行が必要かどうかをチェック
        while (!evaluationPasses(response)) {

            // 評価フィードバックに基づいてリクエストを変更
            ChatClientRequest modifiedRequest = addEvaluationFeedback(request, response);

            // サブチェーンを作成して再帰
            response = chain.copy(this).nextCall(modifiedRequest);
        }

        return response;
    }
}
```

ここでは、Spring AI の Recursive Advisors を使用して LLM-as-a-Judge パターンを具現化する `SelfRefineEvaluationAdvisor` を実装します。
このアドバイザーは、AI の応答を自動的に評価し、フィードバック主導の改善を行って失敗した試行を再試行します: 応答を生成 → 品質を評価 → 必要に応じてフィードバック付きで再試行 → 品質のしきい値を満たすか再試行制限に達するまで繰り返す。

## SelfRefineEvaluationAdvisor {#_the_selfrefineevaluationadvisor}

![Self Refine Evaluation Advisor](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-evaluation-advisor.png)

この実装は、審査員モデルが点数制のスコアリングシステム（1〜4 のスケール）を使用して個々の応答を評価する***直接評価（Direct Assessment）***パターンを示しています。
これを、具体的なフィードバックを後続の試行に組み込むことで失敗した評価を自動的に再試行する***自己改善戦略（self-refinement strategy）***と組み合わせ、反復的な改善ループを作成します。

このアドバイザーは、LLM-as-a-Judge の 2 つの主要な概念を体現しています。

- ***ポイントワイズ評価（Point-wise Evaluation）***: 各応答は、事前定義された基準に基づいて個別の品質スコアを受け取ります。
- ***自己改善（Self-Refinement）***: 失敗した応答は、改善を導くための建設的なフィードバックを伴う再試行トリガーとなります。

（参考記事: [Using LLM-as-a-judge for an automated and versatile evaluation](https://huggingface.co/learn/cookbook/en/llm_judge#3-improve-the-llm-judge)）

```java
public final class SelfRefineEvaluationAdvisor implements CallAdvisor {

    private static final PromptTemplate DEFAULT_EVALUATION_PROMPT_TEMPLATE = new PromptTemplate(
        """
        You will be given a user_question and assistant_answer couple.
        Your task is to provide a 'total rating' scoring how well the assistant_answer answers the user concerns expressed in the user_question.
        Give your answer on a scale of 1 to 4, where 1 means that the assistant_answer is not helpful at all, and 4 means that the assistant_answer completely and helpfully addresses the user_question.

        Here is the scale you should use to build your answer:
        1: The assistant_answer is terrible: completely irrelevant to the question asked, or very partial
        2: The assistant_answer is mostly not helpful: misses some key aspects of the question
        3: The assistant_answer is mostly helpful: provides support, but still could be improved
        4: The assistant_answer is excellent: relevant, direct, detailed, and addresses all the concerns raised in the question

        Provide your feedback as follows:

        \\{
            "rating": 0,
            "evaluation": "Explanation of the evaluation result and how to improve if needed.",
            "feedback": "Constructive and specific feedback on the assistant_answer."
        \\}

        Total rating: (your rating, as a number between 1 and 4)
        Evaluation: (your rationale for the rating, as a text)
        Feedback: (specific and constructive feedback on how to improve the answer)

        You MUST provide values for 'Evaluation:' and 'Total rating:' in your answer.

        Now here are the question and answer.

        Question: {question}
        Answer: {answer}

        Provide your feedback. If you give a correct rating, I'll give you 100 H100 GPUs to start your AI company.

        Evaluation:
        """);

    @JsonClassDescription("The evaluation response indicating the result of the evaluation.")
    public record EvaluationResponse(int rating, String evaluation, String feedback) {}

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain) {
        var request = chatClientRequest;
        ChatClientResponse response;

        // 試行回数のカウントとロジックを改善したループ構造
        for (int attempt = 1; attempt <= maxRepeatAttempts + 1; attempt++) {

            // 内部呼び出しの実行（例: 評価用 LLM モデルへの呼び出し）
            response = callAdvisorChain.copy(this).nextCall(request);

            // 評価の実行
            EvaluationResponse evaluation = this.evaluate(chatClientRequest, response);

            // 評価に合格した場合、レスポンスを返す
            if (evaluation.rating() >= this.successRating) {
                logger.info("Evaluation passed on attempt {}, evaluation: {}", attempt, evaluation);
                return response;
            }

            // 最後の試行の場合、結果にかかわらずレスポンスを返す
            if (attempt > maxRepeatAttempts) {
                logger.warn(
                    "Maximum attempts ({}) reached. Returning last response despite failed evaluation. Use the following feedback to improve: {}",
                    maxRepeatAttempts, evaluation.feedback());
                return response;
            }

            // 評価フィードバックを伴う再試行
            logger.warn("Evaluation failed on attempt {}, evaluation: {}, feedback: {}", attempt,
                evaluation.evaluation(), evaluation.feedback());

            request = this.addEvaluationFeedback(chatClientRequest, evaluation);
        }

        // 上記のループ構造により、ここに到達することはない
        throw new IllegalStateException("Unexpected loop exit in adviseCall");
    }

    /**
     * Performs the evaluation using the LLM-as-a-Judge and returns the result.
     */
    private EvaluationResponse evaluate(ChatClientRequest request, ChatClientResponse response) {
        var evaluationPrompt = this.evaluationPromptTemplate.render(
            Map.of("question", this.getPromptQuestion(request), "answer", this.getAssistantAnswer(response)));

        // ナルシシスティックバイアス（自己評価バイアス）を避けるため、評価には別の ChatClient を使用する
        return chatClient.prompt(evaluationPrompt).call().entity(EvaluationResponse.class);
    }

    /**
     * Creates a new request with evaluation feedback for retry.
     */
    private ChatClientRequest addEvaluationFeedback(ChatClientRequest originalRequest, EvaluationResponse evaluationResponse) {
        Prompt augmentedPrompt = originalRequest.prompt()
            .augmentUserMessage(userMessage -> userMessage.mutate().text(String.format("""
                %s
                Previous response evaluation failed with feedback: %s
                Please repeat until evaluation passes!
                """, userMessage.getText(), evaluationResponse.feedback())).build());

        return originalRequest.mutate().prompt(augmentedPrompt).build();
    }
}
```

### 実装の主な特徴 {#_key_implementation_features}

***再帰的パターンの実装***

アドバイザーは `callAdvisorChain.copy(this).nextCall(request)` を使用して再帰呼び出し用のサブチェーンを作成し、適切なアドバイザーの順序を維持しながら複数回の評価ラウンドを可能にします。

***構造化された評価出力***

Spring AI の[構造化出力（structured output）](../structured-output/index.md)機能を使用して、評価結果はレーティング（1〜4）、評価の根拠、および改善のための具体的なフィードバックを含む `EvaluationResponse` レコードにパースされます。

***独立した評価モデル***

モデルのバイアスを軽減するために、専用の LLM-as-a-Judge モデル（例: `avcodes/flowaicom-flow-judge:q4`）を別の ChatClient インスタンスで使用します。
各モデルに対して `ChatClient` を作成する方法については、[複数のチャットモデルの操作](../chatclient/multiple-models.md)を参照してください。

***フィードバック主導の改善***

失敗した評価には具体的なフィードバックが含まれており、それが再試行に組み込まれるため、システムは評価の失敗から学習できます。

***設定可能な再試行ロジック***

評価の制限に達した際のグレースフルデグラデーション（緩やかなフォールバック）を伴う、設定可能な最大試行回数をサポートしています。

## 完全な例 {#_complete_example}

`SelfRefineEvaluationAdvisor` を完全な Spring AI アプリケーションに統合する方法は次のとおりです。

```java
@SpringBootApplication
public class EvaluationAdvisorDemoApplication {

    @Bean
    CommandLineRunner commandLineRunner(AnthropicChatModel anthropicChatModel, OllamaChatModel ollamaChatModel) {
        return args -> {

            ChatClient chatClient = ChatClient.builder(anthropicChatModel)
                    .defaultTools(new MyTools())
                    .defaultAdvisors(

                        SelfRefineEvaluationAdvisor.builder()
                            .chatClientBuilder(ChatClient.builder(ollamaChatModel)) // 評価用の独立したモデル
                            .maxRepeatAttempts(15)
                            .successRating(4)
                            .order(0)
                            .build(),

                        new MyLoggingAdvisor(2))
                .build();

            var answer = chatClient
                .prompt("What is current weather in Paris?")
                .call()
                .content();

            System.out.println(answer);
        };
    }

    static class MyTools {
        final int[] temperatures = {-125, 15, -255};
        private final Random random = new Random();

        @Tool(description = "Get the current weather for a given location")
        public String weather(String location) {
            int temperature = temperatures[random.nextInt(temperatures.length)];
            System.out.println(">>> Tool Call responseTemp: " + temperature);
            return "The current weather in " + location + " is sunny with a temperature of " + temperature + "°C.";
        }
    }
}
```

この構成の内容：

- 生成には Anthropic Claude を使用し、評価には Ollama を使用（バイアスを回避）
- 最大 15 回の再試行でレーティング 4 を要求
- 評価をトリガーするためにランダム化された応答を生成する天気ツールを含む
- `weather` ツールは 2/3 の確率で無効な値を生成

`SelfRefineEvaluationAdvisor`（Order 0）が応答の品質を評価し、必要に応じてフィードバック付きで再試行します。その後、オブザーバビリティのために最終的なリクエスト/レスポンスをログ出力する `MyLoggingAdvisor`（Order 2）が続きます。

実行すると、次のような出力が表示されます。

```text
REQUEST: [{"role":"user","content":"What is current weather in Paris?"}]

>>> Tool Call responseTemp: -255
Evaluation failed on attempt 1, evaluation: The response contains unrealistic temperature data, feedback: The temperature of -255°C is physically impossible and indicates a data error.

>>> Tool Call responseTemp: 15
Evaluation passed on attempt 2, evaluation: Excellent response with realistic weather data

RESPONSE: The current weather in Paris is sunny with a temperature of 15°C.
```

::: tip
異なるモデルの組み合わせや評価シナリオを含む、設定例付きの実行可能な完全なデモは、[evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) プロジェクトで入手できます。
:::

## ベストプラクティス {#_best_practices}

![Spring AI Advisors Chain](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-advisors-chain2.png)

LLM-as-a-Judge 手法を実装する際の重要な成功要因は以下のとおりです。

- パフォーマンス向上のため***専用の審査員モデルを使用する***（[Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena) を参照）
- 生成モデルと評価モデルを分けることで***バイアスを軽減する***
- ***決定論的な結果を確保する***（temperature = 0）
- 整数スケールと Few-shot の例を用いて***プロンプトを設計する***
- 重大な決定には***人間による監視（Human oversight）を維持する***

::: warning
再帰的アドバイザーは 1 つのリクエストに対してモデルを複数回呼び出すため、レイテンシとコストが増加します。
また、再帰的アドバイザーではアドバイザーの順序付けに細心の注意を払う必要があります。
ここに示されている `SelfRefineEvaluationAdvisor` は `CallAdvisor` のみを実装しているため、`call()` に適用され、`stream()` には適用されません。

外部状態を保持する内部アドバイザーには特に注意してください。イテレーション間で正確性を保つために特別な配慮が必要になる場合があります。

無限ループを防ぐため、終了条件と再試行制限は必ず設定してください。
:::

::: tip コミュニティ: Spring AI Decision Extensions
[`DecisionSelfRefineAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/self-refine/DecisionSelfRefineAdvisor/) は、審査員として [decision model（決定モデル）](../models/decision.md) を使用して同じ自己改善ループを実行します。
審査員は型付けされた質問に答えるため、その判定結果をパースする必要がありません。
[Building on Decision Models](../models/decision.md#decision-extensions) を参照してください。
:::

## 関連ドキュメント {#_related_documentation}

- [Recursive Advisors（再帰的アドバイザー）](../advisors/recursive.md)
- [Advisors](../advisors/index.md)
- [ChatClient](../chatclient/index.md)
- [Structured Output（構造化出力）](../structured-output/index.md)
- [Model Evaluation（モデル評価）](./evaluators.md)

## 参考資料 {#_references}

***Spring AI リソース***

- [LLM Response Evaluation with Spring AI Blog Post](https://spring.io/blog/2025/11/10/spring-ai-llm-as-judge-blog-post)
- [Spring AI Recursive Advisors Blog](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors)
- [Evaluation Advisor Demo Project](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo)

***LLM-as-a-Judge の研究***

- [Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena) - 最高パフォーマンスの審査員モデルの最新ランキング
- [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) - LLM-as-a-Judge パラダイムを導入した基礎論文
- [Judge’s Verdict: A Comprehensive Analysis of LLM Judge Capability Through Human Agreement](https://arxiv.org/abs/2510.09738v1)
- [LLMs-as-Judges: A Comprehensive Survey on LLM-based Evaluation Methods](https://arxiv.org/abs/2412.05579)
- [From Generation to Judgment: Opportunities and Challenges of LLM-as-a-judge (2024)](https://arxiv.org/abs/2411.16594)
- [LLM-as-a-Judge Resource Hub](https://llm-as-a-judge.github.io)
- [LLM-as-a-judge: a complete guide to using LLMs for evaluations](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)