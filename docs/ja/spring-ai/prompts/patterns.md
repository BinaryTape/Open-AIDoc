# プロンプトエンジニアリングパターン

包括的な [Prompt Engineering Guide](https://www.kaggle.com/whitepaper-prompt-engineering) に基づく、プロンプトエンジニアリング手法の実践的な実装例です。
このガイドでは効果的なプロンプトエンジニアリングの理論、原則、パターンを解説していますが、本記事ではそれらの概念を Spring AI の流暢な [ChatClient API](../chatclient/index.md) を使用して実際に動作する Java コードに変換する方法を示します。
この記事で使用されているデモのソースコードは、[Prompt Engineering Patterns Examples](https://github.com/spring-projects/spring-ai-examples/tree/main/prompt-engineering/prompt-engineering-patterns) から入手できます。

## 1. 設定 {#_1_configuration}

設定セクションでは、Spring AI を使用して大規模言語モデル（LLM）をセットアップおよび調整する方法について説明します。
ユースケースに適した LLM プロバイダーの選択と、モデル出力の品質、スタイル、フォーマットを制御する重要な生成パラメーターの設定を取り上げます。

### LLM プロバイダーの選択 {#_llm_provider_selection}

プロンプトエンジニアリングでは、まずモデルの選択から始めます。
Spring AI は [複数の LLM プロバイダー](../integrations/models/comparison.md)（OpenAI、Anthropic、Google GenAI、AWS Bedrock、Ollama など）をサポートしているため、アプリケーションコードを変更することなく、設定を更新するだけでプロバイダーを切り替えることができます。
選択したスターター依存関係 `spring-ai-starter-model-<MODEL-PROVIDER-NAME>` を追加するだけです。
たとえば、Anthropic Claude API を有効にする方法は次のとおりです。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

LLM モデル名は次のように指定できます。

```java
.options(ChatOptions.builder()
        .model("claude-sonnet-4-6"))  // Anthropic の Claude モデルを使用
```

各モデルを有効にするための詳細情報は、[リファレンスドキュメント](../models/chat.md) を参照してください。

### LLM 出力の設定 {#_llm_output_configuration}

![chat options flow](https://docs.spring.io/spring-ai/reference/_images/chat-options-flow.jpg)

プロンプトエンジニアリングの手法に入る前に、LLM の出力動作を設定する方法を理解しておくことが不可欠です。
Spring AI は、[ChatOptions](../models/chat.md#_chat_options) ビルダーを介して生成のさまざまな側面を制御できる複数の設定オプションを提供しています。

すべての設定は、以下の例に示すようにプログラムから適用することも、起動時に Spring のアプリケーションプロパティを介して適用することもできます。

#### Temperature（温度） {#_temperature}

Temperature は、モデルの応答のランダム性や「創造性」を制御します。

- **低値（0.0-0.3）**: より確定的で集中した応答になります。
  事実に基づく質問、分類、または一貫性が重要なタスクに適しています。
- **中値（0.4-0.7）**: 決定性と創造性のバランスが取れています。
  一般的なユースケースに適しています。
- **高値（0.8-1.0）**: より創造的で多様性があり、予期しない応答が得られる可能性があります。
  クリエイティブライティング、ブレインストーミング、多様な選択肢の生成に適しています。

```java
.options(ChatOptions.builder()
        .temperature(0.1))  // 非常に決定的な出力
```

手法によって最適な Temperature 設定が異なるため、Temperature を理解することはプロンプトエンジニアリングにおいて極めて重要です。

::: info サンプリングオプションと最新モデル
現在の多くのモデル、特に推論モデル（Reasoning models）は、`temperature`、`topK`、`topP` といったサンプリングオプションを無視するか拒否します。
たとえば、Spring AI の Anthropic 統合では、現在の Anthropic API がこれらを受け付けなくなったため、これらを無視して警告をログに出力します。また、ほとんどの OpenAI 推論モデルはデフォルトの Temperature のみを受け付けます。
お使いのモデルのオプションについては、各 [プロバイダーのページ](../integrations/models/index.md) で確認してください。
このページにある Claude を使用した例では、これらを設定していません。
:::

#### 出力長（MaxTokens） {#_output_length_maxtokens}

`maxTokens` パラメーターは、モデルが応答で生成できるトークン（単語の構成要素）の数を制限します。

- **低値（5-25）**: 単一の単語、短いフレーズ、または分類ラベル用。
- **中値（50-500）**: 段落や短い説明用。
- **高値（1000+）**: 長文コンテンツ、ストーリー、または複雑な説明用。

```java
.options(ChatOptions.builder()
        .maxTokens(250))  // 中程度の長さの応答
```

不必要な冗長さを排除しつつ、完全な応答を確実に取得するには、適切な出力長を設定することが重要です。

#### サンプリング制御（Top-K および Top-P） {#_sampling_controls_top_k_and_top_p}

これらのパラメーターにより、生成中のトークン選択プロセスをきめ細かく制御できます。

- **Top-K**: トークンの選択を、最も確率の高い K 個の次のトークンに制限します。
  高い値（例: 40-50）を設定すると、より多様性が生まれます。
- **Top-P（nucleus sampling）**: 累積確率が P を超える最小のトークンセットから動的に選択します。通常は 0.8-0.95 などの値が使用されます。

```java
.options(ChatOptions.builder()
        .topK(40)      // 上位40個のトークンのみを考慮
        .topP(0.8))     // 確率質量の80%をカバーするトークンからサンプリング
```

これらのサンプリング制御は、Temperature と連携して応答の特性を形成します。

#### 構造化レスポンスフォーマット {#_structured_response_format}

プレーンテキストの応答（`.content()` を使用）に加えて、Spring AI では `.entity()` メソッドを使用して LLM の応答を Java オブジェクトに直接マッピングすることが簡単にできます。

```java
enum Sentiment {
    POSITIVE, NEUTRAL, NEGATIVE
}

Sentiment result = chatClient.prompt("...")
        .call()
        .entity(Sentiment.class);
```

この機能は、構造化データを返すようにモデルに指示するシステムプロンプトと組み合わせると特に強力です。

#### モデル固有のオプション {#_model_specific_options}

ポータブルな `ChatOptions` は異なる LLM プロバイダー間で一貫したインターフェースを提供しますが、Spring AI はプロバイダー固有の機能や設定を公開するモデル固有のオプションクラスも提供しています。
これらのモデル固有のオプションにより、各 LLM プロバイダーの独自の機能を活用できます。

```java
// OpenAI 固有のオプションを使用
OpenAiChatOptions.Builder openAiOptions = OpenAiChatOptions.builder()
        .model("gpt-5.4-mini")
        .reasoningEffort("low")     // OpenAI 固有のパラメーター
        .verbosity("low")           // OpenAI 固有のパラメーター
        .responseFormat(ResponseFormat.builder().type(ResponseFormat.Type.JSON_OBJECT).build());  // OpenAI 固有の JSON モード

String openAiResult = chatClient.prompt("...")
        .options(openAiOptions)
        .call()
        .content();

// Anthropic 固有のオプションを使用
AnthropicChatOptions.Builder anthropicOptions = AnthropicChatOptions.builder()
        .model("claude-sonnet-4-6")
        .maxTokens(4096)
        .thinkingEnabled(2048);     // Anthropic 固有の thinking budget（最低1024、maxTokens 未満）

String anthropicResult = chatClient.prompt("...")
        .options(anthropicOptions)
        .call()
        .content();
```

各モデルプロバイダーには、共通インターフェースを実装しながらプロバイダー固有のパラメーターを公開する独自のチャットオプション実装（例: `OpenAiChatOptions`、`AnthropicChatOptions`、`MistralAiChatOptions`）があります。
`ChatClient` は `options(…)` および `defaultOptions(…)` を通じてビルダーとしてオプションを受け取り、リクエストごとにビルドします。
このアプローチにより、プロバイダー間の互換性のためにポータブルなオプションを使用するか、特定のプロバイダーの固有の機能にアクセスする必要がある場合にモデル固有のオプションを使用するかを柔軟に選択できます。

モデル固有のオプションを使用すると、コードがその特定のプロバイダーに固定され、移植性が低下することに注意してください。これは、プロバイダー固有の高度な機能にアクセスすることと、アプリケーションでのプロバイダーの独立性を維持することとの間のトレードオフです。

## 2. プロンプトエンジニアリング手法 {#_2_prompt_engineering_techniques}

以下の各セクションでは、ガイドに記載されている特定のプロンプトエンジニアリング手法を実装します。
「Prompt Engineering」ガイドとこれらの実装の両方に従うことで、どのようなプロンプトエンジニアリング手法が存在するかだけでなく、それらを本番の Java アプリケーションで効果的に実装する方法について深く理解することができます。

### 2.1 Zero-Shot プロンプティング {#_2_1_zero_shot_prompting}

Zero-Shot プロンプティングでは、例を一切提供せずに AI にタスクの実行を求めます。
このアプローチは、ゼロから指示を理解して実行するモデルの能力をテストします。
大規模言語モデルは膨大なテキストコーパスでトレーニングされているため、明示的な実演がなくても「翻訳」、「要約」、「分類」などのタスクが何を意味するのかを理解できます。

Zero-Shot は、モデルがトレーニング中に同様の例を見ている可能性が高い単純なタスクや、プロンプトの長さを最小限に抑えたい場合に最適です。
ただし、タスクの複雑さや指示がどれだけ適切に作成されているかによって、パフォーマンスが異なる場合があります。

```java
// セクション 2.1 の実装: 一般的なプロンプティング / Zero-shot（15ページ）
public void pt_zero_shot(ChatClient chatClient) {
    enum Sentiment {
        POSITIVE, NEUTRAL, NEGATIVE
    }

    Sentiment reviewSentiment = chatClient.prompt("""
            Classify movie reviews as POSITIVE, NEUTRAL or NEGATIVE.
            Review: "Her" is a disturbing study revealing the direction
            humanity is headed if AI is allowed to keep evolving,
            unchecked. I wish there were more movies like this masterpiece.
            Sentiment:
            """)
            .options(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(5))
            .call()
            .entity(Sentiment.class);

    System.out.println("Output: " + reviewSentiment);
}
```

この例は、例を提供せずに映画レビューの感情を分類する方法を示しています。
Java の enum への直接的な `.entity(Sentiment.class)` マッピングに注目してください。
これをサポートしているモデルでは、`0.1` などの低い Temperature を設定することで、分類がより確定的になります。

**参考文献:** Brown, T. B., et al. (2020).
"Language Models are Few-Shot Learners." arXiv:2005.14165.
[https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.2 One-Shot および Few-Shot プロンプティング {#_2_2_one_shot_few_shot_prompting}

Few-Shot プロンプティングは、モデルに応答の指針となる 1 つまたは複数の例を提供します。特定の出力フォーマットが必要なタスクで特に役立ちます。
期待される入力と出力のペアの例をモデルに示すことで、明示的なパラメーターの更新を行わずにパターンを学習し、新しい入力に適用できます。

One-Shot は単一の例を提供します。これは、例の準備にコストがかかる場合や、パターンが比較的単純な場合に有用です。
Few-Shot は複数の例（通常は 3〜5 個）を使用して、より複雑なタスクのパターンをモデルがより深く理解できるようにしたり、正解となる出力のさまざまなバリエーションを示したりします。

````java
// セクション 2.2 の実装: One-shot および Few-shot（16ページ）
public void pt_one_shot_few_shots(ChatClient chatClient) {
    String pizzaOrder = chatClient.prompt("""
            Parse a customer's pizza order into valid JSON

            EXAMPLE 1:
            I want a small pizza with cheese, tomato sauce, and pepperoni.
            JSON Response:
            ```
            {
                "size": "small",
                "type": "normal",
                "ingredients": ["cheese", "tomato sauce", "pepperoni"]
            }
            ```

            EXAMPLE 2:
            Can I get a large pizza with tomato sauce, basil and mozzarella.
            JSON Response:
            ```
            {
                "size": "large",
                "type": "normal",
                "ingredients": ["tomato sauce", "basil", "mozzarella"]
            }
            ```

            Now, I would like a large pizza, with the first half cheese and mozzarella.
            And the other tomato sauce, ham and pineapple.
            """)
            .options(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(250))
            .call()
            .content();
}
````

Few-Shot プロンプティングは、特定のフォーマットが必要なタスク、エッジケースの処理、または例がないとタスクの定義があいまいになる可能性がある場合に特に効果的です。
例の品質と多様性は、パフォーマンスに大きく影響します。

**参考文献:** Brown, T. B., et al. (2020).
"Language Models are Few-Shot Learners." arXiv:2005.14165.
[https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.3 システム、コンテキスト、ロールプロンプティング {#_2_3_system_contextual_and_role_prompting}

#### システムプロンプティング {#_system_prompting}

システムプロンプティングは、言語モデル全体のコンテキストと目的を設定し、モデルが何をすべきかという「大局（全体像）」を定義します。
個々のユーザーのクエリとは切り離して、モデルの応答に対する行動フレームワーク、制約、および高レベルの目標を確立します。

システムプロンプトは、会話全体を通じて永続的な「ミッションステートメント」として機能し、出力フォーマット、トーン、倫理的境界、ロールの定義などのグローバルパラメーターを設定できます。
特定のタスクに焦点を当てるユーザープロンプトとは異なり、システムプロンプトはすべてのユーザープロンプトがどのように解釈されるべきかを規定します。

```java
// セクション 2.3.1 の実装: システムプロンプティング
public void pt_system_prompting_1(ChatClient chatClient) {
    String movieReview = chatClient
            .prompt()
            .system("Classify movie reviews as positive, neutral or negative. Only return the label in uppercase.")
            .user("""
                    Review: "Her" is a disturbing study revealing the direction
                    humanity is headed if AI is allowed to keep evolving,
                    unchecked. It's so disturbing I couldn't watch it.

                    Sentiment:
                    """)
            .options(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(5))
            .call()
            .content();
}
```

システムプロンプティングは、Spring AI のエンティティマッピング機能と組み合わせると特に強力です。

```java
// セクション 2.3.1 の実装: JSON 出力を伴うシステムプロンプティング
record MovieReviews(Movie[] movie_reviews) {
    enum Sentiment {
        POSITIVE, NEUTRAL, NEGATIVE
    }

    record Movie(Sentiment sentiment, String name) {
    }
}

MovieReviews movieReviews = chatClient
        .prompt()
        .system("""
                Classify movie reviews as positive, neutral or negative. Return
                valid JSON.
                """)
        .user("""
                Review: "Her" is a disturbing study revealing the direction
                humanity is headed if AI is allowed to keep evolving,
                unchecked. It's so disturbing I couldn't watch it.

                JSON Response:
                """)
        .call()
        .entity(MovieReviews.class);
```

システムプロンプトは、マルチターンの会話で複数のクエリにわたって一貫した動作を保証する場合や、すべての応答に適用すべき JSON 出力などのフォーマット制約を確立する場合に特に役立ちます。

**参考文献:** OpenAI.
(2022).
"System Message." [https://platform.openai.com/docs/guides/chat/introduction](https://platform.openai.com/docs/guides/chat/introduction)

#### ロールプロンプティング {#_role_prompting}

ロールプロンプティングは、特定のロール（役割）やペルソナを採用するようモデルに指示し、コンテンツの生成方法に影響を与えます。
モデルに特定のアイデンティティ、専門知識、または視点を割り当てることで、応答のスタイル、トーン、深さ、構成に影響を与えることができます。

ロールプロンプティングは、さまざまな専門分野やコミュニケーションスタイルをシミュレートするモデルの能力を活用します。
一般的なロールには、専門家（例: 「あなたは経験豊富なデータサイエンティストです」）、プロフェッショナル（例: 「ツアーガイドとして行動してください」）、文体的なキャラクター（例: 「シェイクスピアのように説明してください」）などがあります。

```java
// セクション 2.3.2 の実装: ロールプロンプティング
public void pt_role_prompting_1(ChatClient chatClient) {
    String travelSuggestions = chatClient
            .prompt()
            .system("""
                    I want you to act as a travel guide. I will write to you
                    about my location and you will suggest 3 places to visit near
                    me. In some cases, I will also give you the type of places I
                    will visit.
                    """)
            .user("""
                    My suggestion: "I am in Amsterdam and I want to visit only museums."
                    Travel Suggestions:
                    """)
            .call()
            .content();
}
```

ロールプロンプティングは、スタイルの指示を追加することで強化できます。

```java
// セクション 2.3.2 の実装: スタイル指示を伴うロールプロンプティング
public void pt_role_prompting_2(ChatClient chatClient) {
    String humorousTravelSuggestions = chatClient
            .prompt()
            .system("""
                    I want you to act as a travel guide. I will write to you about
                    my location and you will suggest 3 places to visit near me in
                    a humorous style.
                    """)
            .user("""
                    My suggestion: "I am in Amsterdam and I want to visit only museums."
                    Travel Suggestions:
                    """)
            .call()
            .content();
}
```

この手法は、専門分野の知識の活用、応答全体での一貫したトーンの維持、ユーザーとのより魅力的でパーソナライズされた対話の作成に特に効果的です。

**参考文献:** Shanahan, M., et al. (2023).
"Role-Play with Large Language Models." arXiv:2305.16367.
[https://arxiv.org/abs/2305.16367](https://arxiv.org/abs/2305.16367)

#### コンテキストプロンプティング {#_contextual_prompting}

コンテキストプロンプティングは、コンテキストパラメーターを渡すことで、モデルに追加の背景情報を提供します。
この手法により、主要な指示を煩雑にすることなく、特定の状況に対するモデルの理解を深め、より適切でカスタマイズされた応答を得ることができます。

コンテキスト情報を提供することで、現在のクエリに関連する特定のドメイン、対象読者、制約、または背景となる事実をモデルが理解するのに役立ちます。
これにより、より正確で関連性が高く、適切に構成された応答が得られます。

```java
// セクション 2.3.3 の実装: コンテキストプロンプティング
public void pt_contextual_prompting(ChatClient chatClient) {
    String articleSuggestions = chatClient
            .prompt()
            .user(u -> u.text("""
                    Suggest 3 topics to write an article about with a few lines of
                    description of what this article should contain.

                    Context: {context}
                    """)
                    .param("context", "You are writing for a blog about retro 80's arcade video games."))
            .call()
            .content();
}
```

Spring AI では、コンテキスト変数を注入するための param() メソッドにより、コンテキストプロンプティングをクリーンに記述できます。
この手法は、モデルに特定のドメイン知識が必要な場合、特定のオーディエンスやシナリオに応答を適応させる場合、および応答が特定の制約や要件に沿っていることを確認する場合に特に役立ちます。

**参考文献:** Liu, P., et al. (2021).
"What Makes Good In-Context Examples for GPT-3?" arXiv:2101.06804.
[https://arxiv.org/abs/2101.06804](https://arxiv.org/abs/2101.06804)

### 2.4 Step-Back プロンプティング {#_2_4_step_back_prompting}

Step-Back プロンプティングは、まず背景知識を取得することで、複雑な要求をより単純なステップに分解します。
この手法は、特定のクエリに対処する前に、まず目の前の質問から「一歩引いて（step back）」、問題に関連するより広いコンテキスト、基本原則、または一般的な知識を考慮することをモデルに促します。

複雑な問題を管理しやすい構成要素に分解し、最初に基礎的な知識を確立することで、モデルは難しい質問に対してより正確な応答を提供できます。

```java
// セクション 2.4 の実装: Step-back プロンプティング
public void pt_step_back_prompting(ChatClient.Builder chatClientBuilder) {
    // チャットクライアントの共通オプションを設定
    var chatClient = chatClientBuilder
            .defaultOptions(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(1024))
            .build();

    // まず高レベルの概念を取得
    String stepBack = chatClient
            .prompt("""
                    Based on popular first-person shooter action games, what are
                    5 fictional key settings that contribute to a challenging and
                    engaging level storyline in a first-person shooter video game?
                    """)
            .call()
            .content();

    // 次にそれらの概念をメインのタスクで使用
    String story = chatClient
            .prompt()
            .user(u -> u.text("""
                    Write a one paragraph storyline for a new level of a first-
                    person shooter video game that is challenging and engaging.

                    Context: {step-back}
                    """)
                    .param("step-back", stepBack))
            .call()
            .content();
}
```

Step-Back プロンプティングは、複雑な推論タスク、専門的なドメイン知識を必要とする問題、および即座の回答ではなく、より包括的で熟考された応答が必要な場合に特に効果的です。

**参考文献:** Zheng, Z., et al. (2023).
"Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models." arXiv:2310.06117.
[https://arxiv.org/abs/2310.06117](https://arxiv.org/abs/2310.06117)

### 2.5 Chain of Thought (CoT) {#_2_5_chain_of_thought_cot}

Chain of Thought（思考の連鎖）プロンプティングは、モデルに問題について段階的に推論することを促し、複雑な推論タスクの精度を向上させます。
作業過程を示したり論理的なステップで問題を考えたりするようモデルに明示的に求めることで、複数ステップの推論を必要とするタスクのパフォーマンスを劇的に向上させることができます。

CoT は、人間が複雑な問題を解決する方法と同様に、最終的な答えを出す前に中間的な推論ステップを生成するようモデルに促すことで機能します。
これにより、モデルの思考プロセスが明示的になり、より正確な結論に到達しやすくなります。

```java
// セクション 2.5 の実装: Chain of Thought (CoT) - Zero-shot アプローチ
public void pt_chain_of_thought_zero_shot(ChatClient chatClient) {
    String output = chatClient
            .prompt("""
                    When I was 3 years old, my partner was 3 times my age. Now,
                    I am 20 years old. How old is my partner?

                    Let's think step by step.
                    """)
            .call()
            .content();
}

// セクション 2.5 の実装: Chain of Thought (CoT) - Few-shot アプローチ
public void pt_chain_of_thought_singleshot_fewshots(ChatClient chatClient) {
    String output = chatClient
            .prompt("""
                    Q: When my brother was 2 years old, I was double his age. Now
                    I am 40 years old. How old is my brother? Let's think step
                    by step.
                    A: When my brother was 2 years, I was 2 * 2 = 4 years old.
                    That's an age difference of 2 years and I am older. Now I am 40
                    years old, so my brother is 40 - 2 = 38 years old. The answer
                    is 38.
                    Q: When I was 3 years old, my partner was 3 times my age. Now,
                    I am 20 years old. How old is my partner? Let's think step
                    by step.
                    A:
                    """)
            .call()
            .content();
}
```

キーフレーズである「Let’s think step by step（ステップ・バイ・ステップで考えましょう）」が、モデルに推論プロセスを示すよう促すトリガーとなります。
CoT は、数学的な問題、論理的推論タスク、および多段階の推論を必要とするあらゆる質問に特に有効です。
中間推論を明示化することでエラーを減らすのに役立ちます。

**参考文献:** Wei, J., et al. (2022).
"Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." arXiv:2201.11903.
[https://arxiv.org/abs/2201.11903](https://arxiv.org/abs/2201.11903)

### 2.6 自己無撞着性（Self-Consistency） {#_2_6_self_consistency}

自己無撞着性（Self-Consistency）は、モデルを複数回実行し、結果を集約してより信頼性の高い回答を得る手法です。
この手法は、同じ問題に対して多様な推論パスをサンプリングし、多数決によって最も一貫性のある回答を選択することで、LLM 出力のばらつきに対処します。

異なる Temperature やサンプリング設定で複数の推論パスを生成し、最終的な回答を集約することで、複雑な推論タスクの精度を向上させます。
これは実質的に、LLM 出力に対するアンサンブル手法です。

```java
// セクション 2.6 の実装: 自己無撞着性（Self-consistency）
public void pt_self_consistency(ChatClient chatClient) {
    String email = """
            Hi,
            I have seen you use Wordpress for your website. A great open
            source content management system. I have used it in the past
            too. It comes with lots of great user plugins. And it's pretty
            easy to set up.
            I did notice a bug in the contact form, which happens when
            you select the name field. See the attached screenshot of me
            entering text in the name field. Notice the JavaScript alert
            box that I inv0k3d.
            But for the rest it's a great website. I enjoy reading it. Feel
            free to leave the bug in the website, because it gives me more
            interesting things to read.
            Cheers,
            Harry the Hacker.
            """;

    record EmailClassification(Classification classification, String reasoning) {
        enum Classification {
            IMPORTANT, NOT_IMPORTANT
        }
    }

    int importantCount = 0;
    int notImportantCount = 0;

    // 同じ入力でモデルを5回実行
    for (int i = 0; i < 5; i++) {
        EmailClassification output = chatClient
                .prompt()
                .user(u -> u.text("""
                        Email: {email}
                        Classify the above email as IMPORTANT or NOT IMPORTANT. Let's
                        think step by step and explain why.
                        """)
                        .param("email", email))
                .options(ChatOptions.builder()
                        .temperature(1.0))  // より多くのバリエーションを得るために高めの Temperature を設定
                .call()
                .entity(EmailClassification.class);

        // 結果をカウント
        if (output.classification() == EmailClassification.Classification.IMPORTANT) {
            importantCount++;
        } else {
            notImportantCount++;
        }
    }

    // 多数決で最終的な分類を決定
    String finalClassification = importantCount > notImportantCount ?
            "IMPORTANT" : "NOT IMPORTANT";
}
```

自己無撞着性は、重大な決定、複雑な推論タスク、および単一の応答が提供できる以上の確信度の高い回答が必要な場合に特に役立ちます。
トレードオフとして、複数の API 呼び出しが発生するため、計算コストとレイテンシーが増加します。

**参考文献:** Wang, X., et al. (2022).
"Self-Consistency Improves Chain of Thought Reasoning in Language Models." arXiv:2203.11171.
[https://arxiv.org/abs/2203.11171](https://arxiv.org/abs/2203.11171)

### 2.7 Tree of Thoughts (ToT) {#_2_7_tree_of_thoughts_tot}

Tree of Thoughts（思考の木 / ToT）は、複数の推論パスを同時に探索することで Chain of Thought を拡張する高度な推論フレームワークです。
問題解決を探索プロセスとして扱い、モデルがさまざまな中間ステップを生成し、その見込みを評価し、最も有望なパスを探索します。

この手法は、複数のアプローチが考えられる複雑な問題や、最適なパスを見つける前にさまざまな代替案を探索する必要がある解決策に対して特に強力です。

::: info
元の「Prompt Engineering」ガイドには、おそらくその複雑さのために ToT の実装例が記載されていません。
以下は、そのコアコンセプトを示す簡略化された例です。
:::

ゲーム解決の ToT の例:

```java
// セクション 2.7 の実装: Tree of Thoughts (ToT) - ゲーム解決の例
public void pt_tree_of_thoughts_game(ChatClient chatClient) {
    // ステップ 1: 複数の最初の手を生成
    String initialMoves = chatClient
            .prompt("""
                    You are playing a game of chess. The board is in the starting position.
                    Generate 3 different possible opening moves. For each move:
                    1. Describe the move in algebraic notation
                    2. Explain the strategic thinking behind this move
                    3. Rate the move's strength from 1-10
                    """)
            .options(ChatOptions.builder()
                    .temperature(0.7))
            .call()
            .content();

    // ステップ 2: 最も有望な手を評価して選択
    String bestMove = chatClient
            .prompt()
            .user(u -> u.text("""
                    Analyze these opening moves and select the strongest one:
                    {moves}

                    Explain your reasoning step by step, considering:
                    1. Position control
                    2. Development potential
                    3. Long-term strategic advantage

                    Then select the single best move.
                    """).param("moves", initialMoves))
            .call()
            .content();

    // ステップ 3: 最善手から将来のゲーム状態を探索
    String gameProjection = chatClient
            .prompt()
            .user(u -> u.text("""
                    Based on this selected opening move:
                    {best_move}

                    Project the next 3 moves for both players. For each potential branch:
                    1. Describe the move and counter-move
                    2. Evaluate the resulting position
                    3. Identify the most promising continuation

                    Finally, determine the most advantageous sequence of moves.
                    """).param("best_move", bestMove))
            .call()
            .content();
}
```

**参考文献:** Yao, S., et al. (2023).
"Tree of Thoughts: Deliberate Problem Solving with Large Language Models." arXiv:2305.10601.
[https://arxiv.org/abs/2305.10601](https://arxiv.org/abs/2305.10601)

### 2.8 自動プロンプトエンジニアリング（Automatic Prompt Engineering） {#_2_8_automatic_prompt_engineering}

自動プロンプトエンジニアリング（APE）は、AI を使用して代替プロンプトを生成および評価します。
このメタ手法は、言語モデル自体を活用してさまざまなプロンプトのバリエーションを作成、洗練、ベンチマークし、特定のタスクに最適な定式化を見つけ出します。

プロンプトのバリエーションを体系的に生成および評価することで、APE は特に複雑なタスクにおいて、手動でのエンジニアリングよりも効果的なプロンプトを見つけることができます。これは、AI を使用して自身のパフォーマンスを向上させる方法です。

```java
// セクション 2.8 の実装: 自動プロンプトエンジニアリング（Automatic Prompt Engineering）
public void pt_automatic_prompt_engineering(ChatClient chatClient) {
    // 同じリクエストのバリアントを生成
    String orderVariants = chatClient
            .prompt("""
                    We have a band merchandise t-shirt webshop, and to train a
                    chatbot we need various ways to order: "One Metallica t-shirt
                    size S". Generate 10 variants, with the same semantics but keep
                    the same meaning.
                    """)
            .options(ChatOptions.builder()
                    .temperature(1.0))  // 創造性を高めるために高い Temperature を設定
            .call()
            .content();

    // 最良のバリアントを評価して選択
    String output = chatClient
            .prompt()
            .user(u -> u.text("""
                    Please perform BLEU (Bilingual Evaluation Understudy) evaluation on the following variants:
                    ----
                    {variants}
                    ----

                    Select the instruction candidate with the highest evaluation score.
                    """).param("variants", orderVariants))
            .call()
            .content();
}
```

APE は、本番システム向けにプロンプトを最適化する場合、手動のプロンプトエンジニアリングが限界に達した困難なタスクに対処する場合、およびプロンプトの品質を大規模に体系的に改善する場合に特に役立ちます。

**参考文献:** Zhou, Y., et al. (2022). "Large Language Models Are Human-Level Prompt Engineers." arXiv:2211.01910. [https://arxiv.org/abs/2211.01910](https://arxiv.org/abs/2211.01910)

### 2.9 コードプロンプティング {#_2_9_code_prompting}

コードプロンプティングとは、コード関連のタスクに特化した手法を指します。
これらの手法は、プログラミング言語を理解して生成する LLM の能力を活用し、新しいコードの記述、既存コードの説明、問題のデバッグ、言語間の翻訳などを可能にします。

効果的なコードプロンプティングには、通常、明確な仕様、適切なコンテキスト（ライブラリ、フレームワーク、スタイルガイドライン）、そして場合によっては類似コードの例が含まれます。
より決定的な出力を得るために、Temperature 設定は低め（0.1-0.3）にする傾向があります。

````java
// セクション 2.9.1 の実装: コード記述用のプロンプト
public void pt_code_prompting_writing_code(ChatClient chatClient) {
    String bashScript = chatClient
            .prompt("""
                    Write a code snippet in Bash, which asks for a folder name.
                    Then it takes the contents of the folder and renames all the
                    files inside by prepending the name draft to the file name.
                    """)
            .options(ChatOptions.builder()
                    .temperature(0.1))  // 決定的なコードのための低い Temperature
            .call()
            .content();
}

// セクション 2.9.2 の実装: コード説明用のプロンプト
public void pt_code_prompting_explaining_code(ChatClient chatClient) {
    String code = """
            #!/bin/bash
            echo "Enter the folder name: "
            read folder_name
            if [ ! -d "$folder_name" ]; then
            echo "Folder does not exist."
            exit 1
            fi
            files=( "$folder_name"/* )
            for file in "${files[@]}"; do
            new_file_name="draft_$(basename "$file")"
            mv "$file" "$new_file_name"
            done
            echo "Files renamed successfully."
            """;

    String explanation = chatClient
            .prompt()
            .user(u -> u.text("""
                    Explain to me the below Bash code:
                    ```
                    {code}
                    ```
                    """).param("code", code))
            .call()
            .content();
}

// セクション 2.9.3 の実装: コード翻訳用のプロンプト
public void pt_code_prompting_translating_code(ChatClient chatClient) {
    String bashCode = """
            #!/bin/bash
            echo "Enter the folder name: "
            read folder_name
            if [ ! -d "$folder_name" ]; then
            echo "Folder does not exist."
            exit 1
            fi
            files=( "$folder_name"/* )
            for file in "${files[@]}"; do
            new_file_name="draft_$(basename "$file")"
            mv "$file" "$new_file_name"
            done
            echo "Files renamed successfully."
            """;

    String pythonCode = chatClient
            .prompt()
            .user(u -> u.text("""
                    Translate the below Bash code to a Python snippet:
                    {code}
                    """).param("code", bashCode))
            .call()
            .content();
}
````

コードプロンプティングは、コードドキュメントの自動生成、プロトタイピング、プログラミング概念の学習、およびプログラミング言語間の翻訳に特に役立ちます。
Few-Shot プロンプティングや Chain of Thought などの手法と組み合わせることで、効果をさらに高めることができます。

**参考文献:** Chen, M., et al. (2021). "Evaluating Large Language Models Trained on Code." arXiv:2107.03374. [https://arxiv.org/abs/2107.03374](https://arxiv.org/abs/2107.03374)

## まとめ {#_conclusion}

Spring AI は、主要なプロンプトエンジニアリング手法をすべて実装するための洗練された Java API を提供します。
これらの手法を Spring の強力なエンティティマッピングおよび流暢な API と組み合わせることで、開発者はクリーンで保守性の高いコードを使用して高度な AI 搭載アプリケーションを構築できます。

最も効果的なアプローチは、多くの場合、複数の手法を組み合わせることです（例: システムプロンプトと Few-Shot 例の併用、または Chain of Thought とロールプロンプティングの併用など）。
Spring AI の柔軟な API により、これらの組み合わせを簡単に実装できます。

本番アプリケーションでは、以下の点に留意してください。

1. さまざまなパラメーター（Temperature、Top-K、Top-P）でプロンプトをテストする
2. 重要な意思決定には自己無撞着性（Self-Consistency）の利用を検討する
3. 型安全な応答を得るために Spring AI のエンティティマッピングを活用する
4. アプリケーション固有の知識を提供するためにコンテキストプロンプティングを使用する

これらの手法と Spring AI の強力な抽象化を活用することで、一貫した高品質な結果を提供する堅牢な AI 搭載アプリケーションを作成できます。

## 参考文献 {#_references}

1. Brown, T. B., et al. (2020). "Language Models are Few-Shot Learners." arXiv:2005.14165.
2. Wei, J., et al. (2022). "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." arXiv:2201.11903.
3. Wang, X., et al. (2022). "Self-Consistency Improves Chain of Thought Reasoning in Language Models." arXiv:2203.11171.
4. Yao, S., et al. (2023). "Tree of Thoughts: Deliberate Problem Solving with Large Language Models." arXiv:2305.10601.
5. Zhou, Y., et al. (2022). "Large Language Models Are Human-Level Prompt Engineers." arXiv:2211.01910.
6. Zheng, Z., et al. (2023). "Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models." arXiv:2310.06117.
7. Liu, P., et al. (2021). "What Makes Good In-Context Examples for GPT-3?" arXiv:2101.06804.
8. Shanahan, M., et al. (2023). "Role-Play with Large Language Models." arXiv:2305.16367.
9. Chen, M., et al. (2021). "Evaluating Large Language Models Trained on Code." arXiv:2107.03374.
10. [Spring AI Documentation](../index.md)
11. [ChatClient API Reference](../chatclient/index.md)
12. [Google’s Prompt Engineering Guide](https://www.kaggle.com/whitepaper-prompt-engineering)