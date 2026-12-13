# プロンプトエンジニアリングパターン

包括的な [Prompt Engineering Guide](https://www.kaggle.com/whitepaper-prompt-engineering) に基づく、プロンプトエンジニアリング（Prompt Engineering）技術の実践的な実装ガイドです。
このガイドでは、効果的なプロンプトエンジニアリングの理論、原則、パターンを網羅しています。本ドキュメントでは、Spring AI の流暢な [ChatClient API](../chatclient.md) を使用して、それらの概念を動作する Java コードへと落とし込む方法を解説します。
この記事で使用されているデモのソースコードは、[Prompt Engineering Patterns Examples](https://github.com/spring-projects/spring-ai-examples/tree/main/prompt-engineering/prompt-engineering-patterns) から入手できます。

## 1. 設定 {#_1_configuration}

設定セクションでは、Spring AI を使用して大規模言語モデル（LLM）をセットアップおよび調整する方法について説明します。
ユースケースに応じた適切な LLM プロバイダーの選択や、モデルの出力品質、スタイル、フォーマットを制御する重要な生成パラメータの設定について取り上げます。

### LLM プロバイダーの選択 {#_llm_provider_selection}

プロンプトエンジニアリングを始めるには、まずモデルの選択から行います。
Spring AI は [複数の LLM プロバイダー](./comparison.md)（OpenAI、Anthropic、Google GenAI、AWS Bedrock、Ollama など）をサポートしており、アプリケーションコードを変更することなく、設定を更新するだけでプロバイダーを切り替えることができます。
選択したスターター依存関係 `spring-ai-starter-model-<MODEL-PROVIDER-NAME>` を追加するだけです。
たとえば、Anthropic Claude API を有効にする方法は以下のとおりです。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

次のようにして LLM モデル名を指定できます。

```java
.options(ChatOptions.builder()
        .model("claude-sonnet-4-6")  // Use Anthropic's Claude model
        .build())
```

各モデルを有効にするための詳細な情報については、[リファレンスドキュメント](../chatmodel.md) を参照してください。

### LLM 出力設定 {#_llm_output_configuration}

![chat options flow](https://docs.spring.io/spring-ai/reference/_images/chat-options-flow.jpg)

プロンプトエンジニアリングの手法に入る前に、LLM の出力動作を設定する方法を理解しておくことが不可欠です。Spring AI は、[ChatOptions](../chatmodel.md#_chat_options) ビルダーを介して生成のさまざまな側面を制御できる複数の設定オプションを提供しています。

すべての設定は、後述の例のようにプログラムから適用することも、起動時に Spring のアプリケーションプロパティを介して適用することもできます。

#### Temperature {#_temperature}

Temperature（温度）は、モデルの応答のランダム性や「創造性」を制御します。

- **低い値 (0.0 - 0.3)**: より決定論的で、焦点を絞った応答になります。事実に基づく質問、分類、または一貫性が重要となるタスクに適しています。
- **中程度の値 (0.4 - 0.7)**: 決定論と創造性のバランスが取れた応答になります。一般的なユースケースに適しています。
- **高い値 (0.8 - 1.0)**: より創造的で多様性があり、予期せぬ応答が得られる可能性があります。クリエイティブライティング、ブレインストーミング、多様な選択肢の生成に適しています。

```java
.options(ChatOptions.builder()
        .temperature(0.1)  // Very deterministic output
        .build())
```

プロンプトエンジニアリングにおいて Temperature の理解は不可欠です。手法によって最適な設定が異なるためです。

#### 出力長 (MaxTokens) {#_output_length_maxtokens}

`maxTokens` パラメータは、モデルが応答で生成できるトークン数（単語の構成要素）の上限を制限します。

- **低い値 (5 - 25)**: 単一の単語、短いフレーズ、分類ラベル向け。
- **中程度の値 (50 - 500)**: 段落や短い説明向け。
- **高い値 (1000+)**: 長文コンテンツ、ストーリー、複雑な説明向け。

```java
.options(ChatOptions.builder()
        .maxTokens(250)  // Medium-length response
        .build())
```

不要な冗長さを避けつつ完全な応答を得るために、適切な出力長を設定することが重要です。

#### サンプリング制御 (Top-K および Top-P) {#_sampling_controls_top_k_and_top_p}

これらのパラメータを使用すると、生成時のトークン選択プロセスをきめ細かく制御できます。

- **Top-K**: 次のトークンの選択肢を、確率が最も高い K 個のトークンに制限します。値が大きいほど（例: 40 - 50）、多様性が増します。
- **Top-P (nucleus sampling)**: 累積確率が P を超える最小のトークンセットから動的に選択します。一般的には 0.8 - 0.95 などの値が使われます。

```java
.options(ChatOptions.builder()
        .topK(40)      // Consider only the top 40 tokens
        .topP(0.8)     // Sample from tokens that cover 80% of probability mass
        .build())
```

これらのサンプリング制御は、Temperature と組み合わせて応答の特性を形成します。

#### 構造化レスポンスフォーマット {#_structured_response_format}

Spring AI では、プレーンテキストの応答（`.content()` を使用）だけでなく、`.entity()` メソッドを使用して LLM の応答を直接 Java オブジェクトにマッピングすることが容易に行えます。

```java
enum Sentiment {
    POSITIVE, NEUTRAL, NEGATIVE
}

Sentiment result = chatClient.prompt("...")
        .call()
        .entity(Sentiment.class);
```

この機能は、モデルに構造化データを返すよう指示するシステムプロンプトと組み合わせると特に強力です。

#### モデル固有のオプション {#_model_specific_options}

ポータブルな `ChatOptions` は異なる LLM プロバイダー間で一貫したインターフェースを提供しますが、Spring AI はプロバイダー固有の機能や設定を公開するモデル固有のオプションクラスも提供しています。これらのモデル固有のオプションにより、各 LLM プロバイダーの独自の機能を活用できます。

```java
// Using OpenAI-specific options
OpenAiChatOptions openAiOptions = OpenAiChatOptions.builder()
        .model("gpt-4o")
        .temperature(0.2)
        .frequencyPenalty(0.5)      // OpenAI-specific parameter
        .presencePenalty(0.3)       // OpenAI-specific parameter
        .responseFormat(new ResponseFormat("json_object"))  // OpenAI-specific JSON mode
        .seed(42)                   // OpenAI-specific deterministic generation
        .build();

String result = chatClient.prompt("...")
        .options(openAiOptions)
        .call()
        .content();

// Using Anthropic-specific options
AnthropicChatOptions anthropicOptions = AnthropicChatOptions.builder()
        .model("claude-sonnet-4-6")
        .thinkingEnabled(1000)                              // Anthropic-specific thinking configuration
        .build();

String result = chatClient.prompt("...")
        .options(anthropicOptions)
        .call()
        .content();
```

各モデルプロバイダーは、共通のインターフェースを実装しつつプロバイダー固有のパラメータを公開する独自のチャットオプション実装（`OpenAiChatOptions`、`AnthropicChatOptions`、`MistralAiChatOptions` など）を持っています。このアプローチにより、プロバイダー間の互換性のためにポータブルなオプションを使用することも、特定プロバイダーの独自機能にアクセスする必要がある場合にモデル固有のオプションを使用することもできる柔軟性が得られます。

モデル固有のオプションを使用すると、コードがその特定のプロバイダーに依存することになり、移植性が低下することに注意してください。これは、高度なプロバイダー固有の機能へのアクセスと、アプリケーションでのプロバイダー非依存性の維持との間のトレードオフです。

## 2. プロンプトエンジニアリングの手法 {#_2_prompt_engineering_techniques}

以下の各セクションでは、ガイドに記載されている特定のプロンプトエンジニアリング手法を実装します。
「Prompt Engineering」ガイドとこれらの実装の両方を追うことで、どのようなプロンプトエンジニアリング手法が存在するのかだけでなく、それらを本番環境の Java アプリケーションに効果的に実装する方法について深い理解を得ることができます。

### 2.1 ゼロショットプロンプティング (Zero-Shot Prompting) {#_2_1_zero_shot_prompting}

ゼロショットプロンプティングとは、例を一切提供せずに AI にタスクの実行を依頼する手法です。このアプローチは、ゼロから指示を理解し実行するモデルの能力をテストします。大規模言語モデルは膨大なテキストコーパスでトレーニングされているため、明示的な例示がなくても「翻訳」「要約」「分類」などのタスクが何を意味するかを理解できます。

ゼロショットは、モデルがトレーニング中に同様の例を見ている可能性が高い単純なタスクや、プロンプトの長さを最小限に抑えたい場合に最適です。ただし、タスクの複雑さや指示の明確さによってパフォーマンスが異なる場合があります。

```java
// Implementation of Section 2.1: General prompting / zero shot (page 15)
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
                    .temperature(0.1)
                    .maxTokens(5)
                    .build())
            .call()
            .entity(Sentiment.class);

    System.out.println("Output: " + reviewSentiment);
}
```

この例は、例示なしで映画レビューの感情を分類する方法を示しています。より決定論的な結果を得るための低い Temperature（0.1）と、`.entity(Sentiment.class)` による Java enum への直接マッピングに注目してください。

**参考文献:** Brown, T. B., et al. (2020). "Language Models are Few-Shot Learners." arXiv:2005.14165. [https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.2 ワンショット＆フューショットプロンプティング (One-Shot &amp; Few-Shot Prompting) {#_2_2_one_shot_few_shot_prompting}

フューショットプロンプティングは、モデルに応答の指針となる 1 つ以上の例を提供します。特定の出力フォーマットが要求されるタスクにおいて特に有効です。望ましい入力と出力のペアの例をモデルに示すことで、明示的なパラメータ更新を行うことなく、モデルはパターンを学習して新しい入力に適用できます。

ワンショットは単一の例を提供するもので、例の作成コストが高い場合やパターンが比較的単純な場合に有用です。フューショットは複数の例（通常 3 〜 5 個）を使用して、より複雑なタスクのパターンをモデルが理解しやすくしたり、正しい出力のさまざまなバリエーションを示したりします。

````java
// Implementation of Section 2.2: One-shot & few-shot (page 16)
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
                    .temperature(0.1)
                    .maxTokens(250)
                    .build())
            .call()
            .content();
}
````

フューショットプロンプティングは、特定のフォーマットが必要なタスク、エッジケースの処理、または例示がないとタスクの定義があいまいになる場合に特に効果的です。例の品質と多様性はパフォーマンスに大きく影響します。

**参考文献:** Brown, T. B., et al. (2020). "Language Models are Few-Shot Learners." arXiv:2005.14165. [https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.3 システム、コンテキスト、ロールプロンプティング {#_2_3_system_contextual_and_role_prompting}

#### システムプロンプティング (System Prompting) {#_system_prompting}

システムプロンプティングは、言語モデル全体のコンテキストと目的を設定し、モデルが何をすべきかという「大局（big picture）」を定義します。個別のユーザープロンプトとは切り離して、モデルの応答に対する振る舞いの枠組み、制約、高レベルの目的を確立します。

システムプロンプトは会話全体を通じて永続的な「ミッションステートメント」として機能し、出力形式、トーン、倫理的境界、ロール定義などのグローバルなパラメータを設定できます。特定のタスクに焦点を当てるユーザープロンプトとは異なり、システムプロンプトはすべてのユーザープロンプトがどのように解釈されるべきかを枠付けします。

```java
// Implementation of Section 2.3.1: System prompting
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
                    .temperature(1.0)
                    .topK(40)
                    .topP(0.8)
                    .maxTokens(5)
                    .build())
            .call()
            .content();
}
```

システムプロンプティングは、Spring AI のエンティティマッピング機能と組み合わせると特に強力です。

```java
// Implementation of Section 2.3.1: System prompting with JSON output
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

システムプロンプトは、複数ターンの会話において複数のクエリにわたって一貫した振る舞いを保証する場合や、すべての応答に適用すべき JSON 出力などのフォーマット制約を確立する場合に特に役立ちます。

**参考文献:** OpenAI. (2022). "System Message." [https://platform.openai.com/docs/guides/chat/introduction](https://platform.openai.com/docs/guides/chat/introduction)

#### ロールプロンプティング (Role Prompting) {#_role_prompting}

ロールプロンプティングは、モデルに特定の役割やペルソナ（キャラクター）を割り当て、コンテンツの生成方法に影響を与える手法です。特定のアイデンティティ、専門知識、または視点をモデルに与えることで、応答のスタイル、トーン、深さ、およびフレーミングを制御できます。

ロールプロンプティングは、さまざまな専門分野やコミュニケーションスタイルをシミュレートするモデルの能力を活用します。一般的な役割には、専門家（例: 「あなたは経験豊富なデータサイエンティストです」）、プロフェッショナル（例: 「ツアーガイドとして行動してください」）、文体上のキャラクター（例: 「シェイクスピアのように説明してください」）などがあります。

```java
// Implementation of Section 2.3.2: Role prompting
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

ロールプロンプティングには、スタイルの指示を追加することもできます。

```java
// Implementation of Section 2.3.2: Role prompting with style instructions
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

この手法は、専門分野の知識の活用、応答全体での一貫したトーンの実現、およびユーザーとのより魅力的でパーソナライズされたインタラクションの作成に特に効果的です。

**参考文献:** Shanahan, M., et al. (2023). "Role-Play with Large Language Models." arXiv:2305.16367. [https://arxiv.org/abs/2305.16367](https://arxiv.org/abs/2305.16367)

#### コンテキストプロンプティング (Contextual Prompting) {#_contextual_prompting}

コンテキストプロンプティングは、コンテキストパラメータを渡すことで、モデルに追加の背景情報を提供します。この手法は特定の状況に対するモデルの理解を深め、主要な指示を煩雑にすることなく、より適切でカスタマイズされた応答を可能にします。

コンテキスト情報を提供することで、現在のクエリに関連する特定のドメイン、オーディエンス、制約、または背景の事実をモデルが理解できるようになります。これにより、より正確で関連性が高く、適切に構成された応答が得られます。

```java
// Implementation of Section 2.3.3: Contextual prompting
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

Spring AI では、コンテキスト変数を挿入するための `param()` メソッドを使用して、コンテキストプロンプティングを簡潔に記述できます。この手法は、モデルに特定のドメイン知識が必要な場合、特定のオーディエンスやシナリオに応答を適応させる場合、および特定の制約や要件に応答を適合させる場合に特に有用です。

**参考文献:** Liu, P., et al. (2021). "What Makes Good In-Context Examples for GPT-3?" arXiv:2101.06804. [https://arxiv.org/abs/2101.06804](https://arxiv.org/abs/2101.06804)

### 2.4 ステップバックプロンプティング (Step-Back Prompting) {#_2_4_step_back_prompting}

ステップバックプロンプティングは、最初に背景知識を取得することによって、複雑な要求をより単純なステップに分解します。この手法では、具体的な質問に直接答える前に、まず目の前の質問から「一歩下がって（step back）」、問題に関連するより広範なコンテキスト、基本原則、または一般的な知識を考慮することをモデルに促します。

複雑な問題を管理しやすい構成要素に分解し、最初に基礎知識を確立することで、モデルは難しい質問に対してもより正確な応答を提供できるようになります。

```java
// Implementation of Section 2.4: Step-back prompting
public void pt_step_back_prompting(ChatClient.Builder chatClientBuilder) {
    // Set common options for the chat client
    var chatClient = chatClientBuilder
            .defaultOptions(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .temperature(1.0)
                    .topK(40)
                    .topP(0.8)
                    .maxTokens(1024)
                    .build())
            .build();

    // First get high-level concepts
    String stepBack = chatClient
            .prompt("""
                    Based on popular first-person shooter action games, what are
                    5 fictional key settings that contribute to a challenging and
                    engaging level storyline in a first-person shooter video game?
                    """)
            .call()
            .content();

    // Then use those concepts in the main task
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

ステップバックプロンプティングは、複雑な推論タスク、専門的なドメイン知識を必要とする問題、および即座の回答ではなく、より包括的で思慮深い応答を求める場合に特に効果的です。

**参考文献:** Zheng, Z., et al. (2023). "Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models." arXiv:2310.06117. [https://arxiv.org/abs/2310.06117](https://arxiv.org/abs/2310.06117)

### 2.5 思考の連鎖 (Chain of Thought: CoT) {#_2_5_chain_of_thought_cot}

Chain of Thought (CoT) プロンプティングは、モデルに問題について段階的に推論するよう促す手法であり、複雑な推論タスクの精度を向上させます。モデルに対して思考プロセスを明示的に示したり論理的なステップで問題を考えたりするように求めることで、複数ステップの推論が必要なタスクのパフォーマンスを劇的に改善できます。

CoT は、人間が複雑な問題を解決する方法と同様に、最終的な回答を出す前に中間推論ステップを生成するようモデルに促すことで機能します。これによりモデルの思考プロセスが明確になり、より正確な結論に至るのを助けます。

```java
// Implementation of Section 2.5: Chain of Thought (CoT) - Zero-shot approach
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

// Implementation of Section 2.5: Chain of Thought (CoT) - Few-shot approach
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

「Let’s think step by step（ステップ・バイ・ステップで考えましょう）」というキーフレーズにより、モデルが推論プロセスを出力するよう誘導されます。CoT は、数学的問題、論理的推論タスク、および多段階の推論を必要とするあらゆる質問に特に有用です。中間推論を明示化することでエラーを減らすのに役立ちます。

**参考文献:** Wei, J., et al. (2022). "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." arXiv:2201.11903. [https://arxiv.org/abs/2201.11903](https://arxiv.org/abs/2201.11903)

### 2.6 自己整合性 (Self-Consistency) {#_2_6_self_consistency}

自己整合性（Self-Consistency）は、モデルを複数回実行し、結果を集約することで、より信頼性の高い回答を得る手法です。同じ問題に対して多様な推論パスをサンプリングし、多数決によって最も一貫性のある回答を選択することで、LLM 出力のばらつきに対処します。

異なる Temperature やサンプリング設定で複数の推論パスを生成し、最終的な回答を集約することで、複雑な推論タスクでの精度を向上させます。これは実質的に LLM 出力に対するアンサンブル手法です。

```java
// Implementation of Section 2.6: Self-consistency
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

    // Run the model 5 times with the same input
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
                        .temperature(1.0)  // Higher temperature for more variation
                        .build())
                .call()
                .entity(EmailClassification.class);

        // Count results
        if (output.classification() == EmailClassification.Classification.IMPORTANT) {
            importantCount++;
        } else {
            notImportantCount++;
        }
    }

    // Determine the final classification by majority vote
    String finalClassification = importantCount > notImportantCount ?
            "IMPORTANT" : "NOT IMPORTANT";
}
```

自己整合性は、重要な意思決定、複雑な推論タスク、および単一の応答では十分な確信が得られない場合に特に有用です。トレードオフとして、API 呼び出しが複数回発生するため、計算コストとレイテンシが増加します。

**参考文献:** Wang, X., et al. (2022). "Self-Consistency Improves Chain of Thought Reasoning in Language Models." arXiv:2203.11171. [https://arxiv.org/abs/2203.11171](https://arxiv.org/abs/2203.11171)

### 2.7 思考の木 (Tree of Thoughts: ToT) {#_2_7_tree_of_thoughts_tot}

Tree of Thoughts (ToT) は、複数の推論パスを同時に探索することにより、Chain of Thought を拡張した高度な推論フレームワークです。問題解決を探索プロセスとして扱い、モデルがさまざまな中間ステップを生成し、その有望性を評価して、最も有望なパスを探索します。

この手法は、複数のアプローチが考えられる複雑な問題や、最適なパスを見つけるためにさまざまな選択肢を探索する必要があるタスクに対して特に威力を発揮します。

::: info
元の「Prompt Engineering」ガイドには、その複雑さゆえに ToT の実装例が含まれていません。以下は、そのコアコンセプトを示す簡略化した例です。
:::

ゲーム解決の ToT 例:

```java
// Implementation of Section 2.7: Tree of Thoughts (ToT) - Game solving example
public void pt_tree_of_thoughts_game(ChatClient chatClient) {
    // Step 1: Generate multiple initial moves
    String initialMoves = chatClient
            .prompt("""
                    You are playing a game of chess. The board is in the starting position.
                    Generate 3 different possible opening moves. For each move:
                    1. Describe the move in algebraic notation
                    2. Explain the strategic thinking behind this move
                    3. Rate the move's strength from 1-10
                    """)
            .options(ChatOptions.builder()
                    .temperature(0.7)
                    .build())
            .call()
            .content();

    // Step 2: Evaluate and select the most promising move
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

    // Step 3: Explore future game states from the best move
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

**参考文献:** Yao, S., et al. (2023). "Tree of Thoughts: Deliberate Problem Solving with Large Language Models." arXiv:2305.10601. [https://arxiv.org/abs/2305.10601](https://arxiv.org/abs/2305.10601)

### 2.8 自動プロンプトエンジニアリング (Automatic Prompt Engineering: APE) {#_2_8_automatic_prompt_engineering}

自動プロンプトエンジニアリング（APE）は、AI を使用して代替プロンプトを生成および評価する手法です。このメタ技術は、言語モデル自体を活用してさまざまなプロンプトのバリエーションを作成、改善、ベンチマークテストし、特定のタスクに最適な表現を見つけ出します。

プロンプトのバリエーションを体系的に生成して評価することにより、APE は特に複雑なタスクにおいて、手動での設計よりも効果的なプロンプトを発見できます。これは、AI を使用して AI 自身のパフォーマンスを向上させるアプローチです。

```java
// Implementation of Section 2.8: Automatic Prompt Engineering
public void pt_automatic_prompt_engineering(ChatClient chatClient) {
    // Generate variants of the same request
    String orderVariants = chatClient
            .prompt("""
                    We have a band merchandise t-shirt webshop, and to train a
                    chatbot we need various ways to order: "One Metallica t-shirt
                    size S". Generate 10 variants, with the same semantics but keep
                    the same meaning.
                    """)
            .options(ChatOptions.builder()
                    .temperature(1.0)  // High temperature for creativity
                    .build())
            .call()
            .content();

    // Evaluate and select the best variant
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

APE は、本番システム向けにプロンプトを最適化する場合、手動のプロンプトエンジニアリングが限界に達した難しいタスクに対処する場合、およびプロンプトの品質を大規模に体系的改善する場合に特に有用です。

**参考文献:** Zhou, Y., et al. (2022). "Large Language Models Are Human-Level Prompt Engineers." arXiv:2211.01910. [https://arxiv.org/abs/2211.01910](https://arxiv.org/abs/2211.01910)

### 2.9 コードプロンプティング (Code Prompting) {#_2_9_code_prompting}

コードプロンプティングとは、コード関連のタスクに特化したプロンプト技術を指します。プログラミング言語を理解して生成する LLM の能力を活用し、新しいコードの作成、既存のコードの説明、問題のデバッグ、言語間の翻訳などを行うことができます。

効果的なコードプロンプティングには、通常、明確な仕様、適切なコンテキスト（ライブラリ、フレームワーク、スタイルガイドライン）、および場合によっては類似コードの例が必要です。決定論的な出力を得るために、Temperature の設定は低め（0.1 - 0.3）にする傾向があります。

````java
// Implementation of Section 2.9.1: Prompts for writing code
public void pt_code_prompting_writing_code(ChatClient chatClient) {
    String bashScript = chatClient
            .prompt("""
                    Write a code snippet in Bash, which asks for a folder name.
                    Then it takes the contents of the folder and renames all the
                    files inside by prepending the name draft to the file name.
                    """)
            .options(ChatOptions.builder()
                    .temperature(0.1)  // Low temperature for deterministic code
                    .build())
            .call()
            .content();
}

// Implementation of Section 2.9.2: Prompts for explaining code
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

// Implementation of Section 2.9.3: Prompts for translating code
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

コードプロンプティングは、コードドキュメントの自動化、プロトタイピング、プログラミング概念の学習、プログラミング言語間のコード変換に特に役立ちます。フューショットプロンプティングや思考の連鎖（CoT）などの手法と組み合わせることで、その効果をさらに高めることができます。

**参考文献:** Chen, M., et al. (2021). "Evaluating Large Language Models Trained on Code." arXiv:2107.03374. [https://arxiv.org/abs/2107.03374](https://arxiv.org/abs/2107.03374)

## まとめ {#_conclusion}

Spring AI は、主要なプロンプトエンジニアリング手法を実装するための洗練された Java API を提供します。これらの手法を Spring の強力なエンティティマッピングおよび流暢な API と組み合わせることで、開発者はクリーンで保守性の高いコードを用いて高度な AI アプリケーションを構築できます。

最も効果的なアプローチは、多くの場合、複数の手法を組み合わせることです。たとえば、システムプロンプトとフューショットの例を併用したり、思考の連鎖とロールプロンプティングを組み合わせたりします。Spring AI の柔軟な API により、これらの組み合わせを簡単に実装できます。

本番環境のアプリケーションでは、以下の点に留意してください。

1. さまざまなパラメータ（temperature、top-k、top-p）でプロンプトをテストする
2. 重要な意思決定には自己整合性（self-consistency）の活用を検討する
3. 型安全な応答を得るために Spring AI のエンティティマッピングを活用する
4. アプリケーション固有の知識を提供するためにコンテキストプロンプティングを利用する

これらの技術と Spring AI の強力な抽象化を活用することで、一貫した高品質な結果を提供する堅牢な AI アプリケーションを作成できます。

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
10. [Spring AI Documentation](https://docs.spring.io/spring-ai/reference/index.html)
11. [ChatClient API Reference](https://docs.spring.io/spring-ai/reference/api/chatclient.html)
12. [Google’s Prompt Engineering Guide](https://www.kaggle.com/whitepaper-prompt-engineering)