# LLM-as-a-Judge による LLM レスポンスの評価

大規模言語モデル（LLM）の出力を評価するという課題は、本質的に非決定論的な AI アプリケーションにおいて極めて重要であり、特に本番環境へ移行する際には欠かせません。
従来の指標である ROUGE や BLEU では、現代の LLM が生成するニュアンスに富んだ文脈依存のレスポンスを適切に評価できません。
人間による評価は高精度であるものの、コストが高く、時間がかかり、スケーラビリティに欠けています。

***LLM-as-a-Judge*** は、AI が生成したコンテンツの品質を LLM 自身を使用して評価する強力な手法です。
研究に[よると](https://arxiv.org/pdf/2306.05685)、高度なジャッジモデルは人間の判断と最大 85% 一致することが示されており、これは人間同士の一致率（81%）よりも高い値です。

Spring AI の [Recursive Advisors](../api/advisors-recursive.md) は、LLM-as-a-Judge パターンを実装するためのエレガントなフレームワークを提供し、自動化された品質管理を備えた自己改善型 AI システムの構築を可能にします。

::: tip
完全なサンプル実装は [evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) で確認できます。
:::

## LLM-as-a-Judge の理解 {#_understanding_llm_as_a_judge}

LLM-as-a-Judge は、他のモデルまたは自身が生成した出力の品質を大規模言語モデルが評価する評価手法です。
人間の評価者や従来の自動評価指標だけに頼るのではなく、LLM-as-a-Judge は LLM を活用して、事前定義された基準に基づいてレスポンスのスコアリング、分類、または比較を行います。

***なぜ機能するのか？*** 根本的に、評価は生成よりも容易です。
LLM をジャッジ（評価者）として使用する場合、複数の制約のバランスを取りながらオリジナルのコンテンツを作成するという複雑なタスクではなく、既存のテキストの特定の特性を評価するという、よりシンプルで焦点の絞られたタスクの実行を求めていることになります。
「作成するよりも批評する方が簡単である」という例えが分かりやすいでしょう。問題を防ぐことよりも、問題を検出することの方が容易なのです。

### 評価パターン {#_evaluation_patterns}

LLM-as-a-judge には主に2つの評価パターンがあります：

- ***直接評価（Direct Assessment / ポイント単位のスコアリング）***: ジャッジが個々のレスポンスを評価し、自己改善（Self-Refinement）を通じてプロンプトを洗練するためのフィードバックを提供します
- ***ペアワイズ比較（Pairwise Comparison）***: ジャッジが2つの候補レスポンスからより優れた方を選択します（A/B テストで一般的）

LLM ジャッジは、ヘルスケア、金融、RAG システム、対話システムなどのドメインにおいて、関連性、事実の正確性、情報源への忠実性、指示への準拠度、全体的な一貫性と明瞭さといった品質基準を評価します。

## 適切なジャッジモデルの選定 {#_choosing_the_right_judge_model}

GPT-4 や Claude などの汎用モデルも効果的なジャッジとして機能しますが、評価タスクにおいては***専用の LLM-as-a-Judge モデルの方が一貫して優れたパフォーマンスを発揮***します。
[Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena) では、特にジャッジタスク向けのさまざまなモデルのパフォーマンスが追跡されています。

## Recursive Advisors による実装 {#_implementation_with_recursive_advisors}

Spring AI の [ChatClient](../api/chatclient.md) は、LLM-as-a-Judge パターンの実装に最適な fluent API を提供します。
その [Advisors システム](../api/advisors.md) により、モジュール化され再利用可能な方法で AI のインタラクションをインターセプト、変更、拡張できます。

[Recursive Advisors](../api/advisors-recursive.md) はこれをさらに推し進め、自己改善型の評価ワークフローに最適なループパターンを実現します：

```java
public class MyRecursiveAdvisor implements CallAdvisor {

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {

        // 初回チェーン呼び出し
        ChatClientResponse response = chain.nextCall(request);

        // 評価に基づいて再試行が必要かどうかを確認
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
このアドバイザーは、AI のレスポンスを自動的に評価し、失敗した試行をフィードバックに基づく改善によって再試行します：レスポンス生成 → 品質の評価 → 必要に応じてフィードバックを伴う再試行 → 品質しきい値を満たすか再試行制限に達するまで繰り返す。

## SelfRefineEvaluationAdvisor {#_the_selfrefineevaluationadvisor}

![Self Refine Evaluation Advisor](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-evaluation-advisor.png)

この実装は、ジャッジモデルがポイント単位のスコアリングシステム（1〜4のスケール）を使用して個々のレスポンスを評価する***直接評価（Direct Assessment）***パターンを示しています。
これを、具体的なフィードバックを以降の試行に組み込むことで失敗した評価を自動的に再試行する***自己改善戦略（Self-Refinement Strategy）***と組み合わせ、反復的な改善ループを作成します。

このアドバイザーは、2つの重要な LLM-as-a-Judge コンセプトを具現化しています：

- ***ポイント単位の評価（Point-wise Evaluation）***: 各レスポンスは、事前定義された基準に基づいて個別の品質スコアを受け取ります
- ***自己改善（Self-Refinement）***: 不合格となったレスポンスは、改善を導く建設的なフィードバックを伴う再試行のトリガーとなります

（元記事: [Using LLM-as-a-judge for an automated and versatile evaluation](https://huggingface.co/learn/cookbook/en/llm_judge#3-improve-the-llm-judge) に基づく）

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

            // 内部呼び出しの実行（例：評価用 LLM モデルへの呼び出し）
            response = callAdvisorChain.copy(this).nextCall(request);

            // 評価の実行
            EvaluationResponse evaluation = this.evaluate(chatClientRequest, response);

            // 評価に合格した場合はレスポンスを返す
            if (evaluation.rating() >= this.successRating) {
                logger.info("Evaluation passed on attempt {}, evaluation: {}", attempt, evaluation);
                return response;
            }

            // 最後の試行である場合は、結果にかかわらずレスポンスを返す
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
     * LLM-as-a-Judge を使用して評価を実行し、結果を返す。
     */
    private EvaluationResponse evaluate(ChatClientRequest request, ChatClientResponse response) {
        var evaluationPrompt = this.evaluationPromptTemplate.render(
            Map.of("question", this.getPromptQuestion(request), "answer", this.getAssistantAnswer(response)));

        // ナルシシズムバイアスを避けるため、評価には別の ChatClient を使用する
        return chatClient.prompt(evaluationPrompt).call().entity(EvaluationResponse.class);
    }

    /**
     * 再試行のために評価フィードバックを含んだ新しいリクエストを作成する。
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

### 主な実装機能 {#_key_implementation_features}

***再帰パターンの実装***

このアドバイザーは、`callAdvisorChain.copy(this).nextCall(request)` を使用して再帰呼び出し用のサブチェーンを作成し、適切なアドバイザー順序を維持しながら複数回の評価ラウンドを可能にします。

***構造化された評価出力***

Spring AI の[構造化出力（Structured Output）](../api/structured-output.md)機能を使用して、評価結果はレーティング（1〜4）、評価理由、および改善のための具体的なフィードバックを含む `EvaluationResponse` レコードにパースされます。

***独立した評価モデル***

モデルのバイアスを軽減するために、別の ChatClient インスタンスで特化型の LLM-as-a-Judge モデル（例：`avcodes/flowaicom-flow-judge:q4`）を使用します。
[複数のチャットモデルの操作](../api/chatclient.md#_working_with_multiple_chat_models)を有効にするには、`spring.ai.chat.client.enabled=false` を設定します。

***フィードバック主導の改善***

不合格となった評価には具体的なフィードバックが含まれ、これが再試行に組み込まれることで、システムが評価の失敗から学習できるようになります。

***設定可能な再試行ロジック***

評価上限に達した際のエレガントなデグラデーション（性能低下時の安全なフォールバック）を伴う、設定可能な最大試行回数をサポートしています。

## 完全な例 {#_complete_example}

以下は、`SelfRefineEvaluationAdvisor` を完全な Spring AI アプリケーションに統合する方法です：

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

この設定では：

- 生成には Anthropic Claude を、評価には Ollama を使用します（バイアスを防止）
- スコア 4 を要求し、最大 15 回の再試行を許可します
- 評価をトリガーするためにランダム化されたレスポンスを生成する気象ツールを含みます
- `weather` ツールは、3分の2の確率で無効な値を生成します

`SelfRefineEvaluationAdvisor`（Order 0）はレスポンスの品質を評価し、必要に応じてフィードバック付きで再試行します。それに続いて `MyLoggingAdvisor`（Order 2）が実行され、可観測性のために最終的なリクエスト/レスポンスをログに記録します。

実行すると、以下のような出力が表示されます：

```text
REQUEST: [{"role":"user","content":"What is current weather in Paris?"}]

>>> Tool Call responseTemp: -255
Evaluation failed on attempt 1, evaluation: The response contains unrealistic temperature data, feedback: The temperature of -255°C is physically impossible and indicates a data error.

>>> Tool Call responseTemp: 15
Evaluation passed on attempt 2, evaluation: Excellent response with realistic weather data

RESPONSE: The current weather in Paris is sunny with a temperature of 15°C.
```

::: tip
異なるモデルの組み合わせや評価シナリオを含む、設定例付きの完全に実行可能なデモは、[evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) プロジェクトで入手できます。
:::

## ベストプラクティス {#_best_practices}

![Spring AI Advisors Chain](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-advisors-chain2.png)

LLM-as-a-Judge 手法を実装する際の重要な成功要因は以下のとおりです：

- パフォーマンス向上のため***専用のジャッジモデルを使用する***（[Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena) を参照）
- 生成モデルと評価モデルを分離して***バイアスを軽減する***
- ***決定論的な結果を確保する***（temperature = 0）
- 整数スケールと Few-shot 例を使用して***プロンプトを設計する***
- 重大な決定に対しては***人間による監視（ヒューマンオーバーサイト）を維持する***

::: warning
***Recursive Advisors は、Spring AI 1.1.0-M4+ における新しい実験的機能です。***
現時点では非ストリーミングのみに対応しており、アドバイザーの順序付けに注意が必要で、LLM の複数回呼び出しによりコストが増加する可能性があります。

外部状態を保持する内部アドバイザーには特に注意してください。イテレーション間で正確性を維持するために特別な配慮が必要となる場合があります。

無限ループを防ぐため、常に終了条件と再試行制限を設定してください。
:::

## 関連ドキュメント {#_related_documentation}

- [Recursive Advisors](../api/advisors-recursive.md)
- [Advisors](../api/advisors.md)
- [ChatClient](../api/chatclient.md)
- [Structured Output](../api/structured-output.md)
- [Model Evaluation](../api/testing.md)

## 参考資料 {#_references}

***Spring AI リソース***

- [LLM Response Evaluation with Spring AI Blog Post](https://spring.io/blog/2025/11/10/spring-ai-llm-as-judge)
- [Spring AI Recursive Advisors Blog](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors)
- [Evaluation Advisor Demo Project](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo)

***LLM-as-a-Judge 研究資料***

- [Judge Arena Leaderboard](https://huggingface.co/spaces/AtlaAI/judge-arena) - パフォーマンスの高いジャッジモデルの最新ランキング
- [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) - LLM-as-a-Judge パラダイムを提唱した基礎的論文
- [Judge’s Verdict: A Comprehensive Analysis of LLM Judge Capability Through Human Agreement](https://arxiv.org/abs/2510.09738v1)
- [LLMs-as-Judges: A Comprehensive Survey on LLM-based Evaluation Methods](https://arxiv.org/abs/2412.05579)
- [From Generation to Judgment: Opportunities and Challenges of LLM-as-a-judge (2024)](https://arxiv.org/abs/2411.16594)
- [LLM-as-a-Judge Resource Hub](https://llm-as-a-judge.github.io)
- [LLM-as-a-judge: a complete guide to using LLMs for evaluations](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)