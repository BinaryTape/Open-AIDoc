---
title: "デシジョンモデル"
---

# デシジョンモデル {#_title}

アプリケーションにおける多くの判断（意思決定）には、「はい」か「いいえ」、いくつかのカテゴリのいずれか、あるいはスケール上のレベルといった、あらかじめ分かっている少数の結果候補が存在します。
チャットモデルに尋ねることもできますが、自由形式のテキストで回答されるため、そのテキストをご自身で信頼性の高い「はい」や「いいえ」に変換する必要があります。
デシジョンモデル（Decision Model）は、このような判断のために作られています。
考えられる結果を記述すると、モデルがそのうちの1つを選択し、各結果の確率（確からしさ）を提示します。

これにより、デシジョンモデルは顧客メッセージをトピック別に分類して適切なチームに転送するなど、分類タスクに最適です。
また、プロンプトインジェクションがチャットモデルに到達する前に阻止したり、検索されたドキュメントによって裏付けられていないチャットの回答を見つけたりするなど、ガードレール（安全策）としても機能します。
さらに、顧客が製品の不具合を報告しているかどうかを判定したり、顧客の満足度を把握したりするなど、日常的なビジネスロジックにも役立ちます。

デシジョンモデルは通常、同じ内容を質問するチャットモデルよりも高速で安価です。
各結果の確率をレポートするため、アプリケーション側でモデルの確信度がどの程度高ければ回答に応じたアクションを起こすかを決定できます。

ただし、デシジョンモデルはルールエンジンではなく、あくまで機械学習モデルです。回答は決定論的ではなく、間違える可能性もあります。
判断ごとに、回答が間違っていた場合に何が起こるかを考慮してください。
誤りの代償が大きい場合は、人間による回答チェックを挟むか、安全なデフォルト値を使用してください。

## クイックスタート {#_quick_start}

[利用可能な実装](#available-implementations)のいずれかを選択し、その Spring Boot スターターを追加します。
デシジョンモデルを試す最も手軽な方法は Ollama です。
自身のマシン上で動作し、API キーは不要です。
Ollama 0.40.4 以降をインストールして起動し、プロジェクトに Spring AI Ollama スターターを追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```

:::

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理](../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

次に、Ollama 統合のデフォルトのデシジョンモデルである `d1-omni:600m` を pull します。

```shellscript
ollama pull d1-omni:600m
```

Spring AI は、`spring.ai.ollama.init.pull-model-strategy=when_missing` を設定することで、起動時にモデルを自動的に pull することもできます。
詳細については、[モデルの自動 pull](../integrations/models/ollama/decision.md#auto-pulling-models) を参照してください。

スターターにより `DecisionModel` Bean が作成されます。
これをインジェクションし、質問を投げます。

```java
@Service
class SupportTriage {

    private final DecisionModel decisionModel;

    SupportTriage(DecisionModel decisionModel) {
        this.decisionModel = decisionModel;
    }

    void triage() {
        DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
            .text("My new headphones arrived yesterday, but the left side doesn't work. Can I get my money back?")
            .question("defect", YesNoQuestion.builder()
                .text("Does the customer report a defect?")
                .whenYes("Part of the item does not work as it should")
                .whenNo("The item works, and the message is about something else")
                .build())
            .question("topic", ChoiceQuestion.builder()
                .text("What is the message about?")
                .option("delivery", "Where an order is, or when it will arrive")
                .option("product", "A problem with an item the customer received")
                .option("account", "Login, address or payment details")
                .option("other", "None of the above")
                .build())
            .question("satisfaction", ScoreQuestion.of("How satisfied is the customer?", "unhappy", "neutral", "happy"))
            .build());

        boolean defect = response.getYesNo("defect").isYes();
        String topic = response.getChoice("topic").getValue();
        int satisfaction = response.getScore("satisfaction").getNearestLevel();
    }

}
```

このプロンプトは、顧客メッセージに対してそれぞれ異なる種類の名付けられた3つの質問を行っています。
レスポンスには、各質問に対する回答が1つずつ含まれます。
このページの残りの部分では各パーツについて解説し、プロバイダーの各ページでも同じ例を使用しています。

以下の図は、例の全体像を示しています。入力と3つの質問を含むプロンプト、モデルが各結果候補についてレポートする確率を含む回答、およびコードが各回答から何を読み取るかを表しています。
なお、確率およびコードが結果に対して行う処理は一例です。

![サポートトリアージの例：1つの入力、3つの質問、デシジョンモデルの1回の呼び出し、確率を伴う3つの回答、およびコードがそれらから読み取る内容](/spring-ai/decision/decision-triage-example.svg)

## 質問を行う {#_asking_questions}

`DecisionPrompt` は、入力、それに関する質問、およびオプションの呼び出し設定を保持します。

![プロンプト](/spring-ai/decision/decision-request-classes.svg)

テキストと1〜2個の質問しかない場合は、プロンプトを構築する必要がないため、`call(String, Map)` を使用する方が簡潔です。

```java
DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

### 質問の種類 {#_questions}

質問には3つの種類があり、すべてのプロバイダーがこれら3つすべてをサポートしています。

| 質問 | 尋ねる内容 | 回答 |
| --- | --- | --- |
| `YesNoQuestion` | 何かが真（true）であるかどうか。オプションの `whenYes` および `whenNo` 条件により、何をもって「はい」と見なし、何をもって「いいえ」と見なすかを指定します。 | `YesNoAnswer`（「はい」の確率を含む）。 |
| `ChoiceQuestion` | 提示された選択肢のうち、どれが入力に適合するか。各選択肢には名前があり、オプションで説明を含めることができます。 | `ChoiceAnswer`（選択された選択肢、およびプロバイダーがレポートする場合は各選択肢の確率を含む）。 |
| `ScoreQuestion` | 順序付けられたスケール（`unhappy`、`neutral`、`happy` など）のどのレベルが入力に適合するか。各レベルにはラベルがあり、オプションで説明を含めることができます。 | `ScoreAnswer`（期待されるレベル、およびプロバイダーがレポートする場合は各レベルの確率を含む）。 |

`DecisionQuestion` と `DecisionAnswer` は sealed インターフェースです。
質問または回答に対する `switch` 文ですべての種類を網羅でき、不足しているものがないかをコンパイラがチェックします。

より信頼性の高い回答を得るためのヒントを以下に示します。

- コードが次に何を行うかに応じて、質問の種類を選択します。
  コードが2つの分岐のいずれかを取る場合は `YesNoQuestion`、複数の分岐のいずれかを取る場合は `ChoiceQuestion`、優先度などのレベルを必要とする場合は `ScoreQuestion` を使用します。
- 名前だけでは複数の解釈が可能な場合は、説明（description）を追加します。
  前述の例では、`product` という選択肢だけでは製品に関するあらゆる質問を意味する可能性があるため、顧客が受け取った商品に関する問題であることを説明に記述しています。
  `whenYes` と `whenNo` の条件も、yes/no 質問に対して同様の役割を果たします。
- 1つの大まかな質問をするのではなく、細かく絞り込んだ質問を複数行います。
  プロバイダーは1回の呼び出しに含まれるすべての質問に対して同じ入力を対象に回答するため、3つ目の質問を追加するコストは3回目の呼び出しを行うよりもはるかに低く、各回答は個別のしきい値を維持できます。
- 判断に必要な情報のみを送信します。
  短いメッセージや関連する少数のフィールドの方が、顧客レコード全体や長い会話履歴よりも明確な回答が得られます。
- 実際に判断を下す前に、判定が難しい入力を含め、実際のデータを使って質問をテストしてください。
  確率が `0.5` 付近に留まる場合や、複数の選択肢に分散している場合は、表現を変更して再度試してください。

回答は質問と同じ順序で返されます。
`Map.of(…)` は順序を保持しないため、順序が重要な場合はビルダーに質問を1つずつ追加するか、`LinkedHashMap` を使用してください。

### 入力 {#_inputs}

入力とは、質問の対象となるデータです。
`DecisionInput` は3種類の入力を提供し、`DecisionPrompt` ビルダーにはそれぞれに対応するメソッドが用意されています。

| 入力 | 用途 |
| --- | --- |
| `text(String)` | 顧客メッセージなどのプレーンテキスト。画像を含むテキストの場合は、`content(MessagePart...)` を使用します。これは、`TextPart` に続いて `MediaPart` を配置するなど、チャットメッセージと同じコンテンツパーツを受け取ります。 |
| `fields(Map)` | 顧客メッセージと顧客の注文数などの数値を組み合わせた、名前付きフィールドで構成される入力。モデルは各値をその名前とともに受け取るため、各値の意味を理解できます。値には文字列、数値、ブール値、null、マップ、リストを使用できます。トップレベルのフィールドには、画像などのコンテンツパーツを保持することも可能です。フィールドの順序を維持するには、`LinkedHashMap` を使用してください。 |
| `conversation(List<Message>)` | `ChatModel` が受け取るのと同じ `Message` タイプで構成される会話。最後の アシスタントの回答が正しいかどうかなど、やり取りをチェックするために使用します。 |

どの種類の入力でも、`call(DecisionInput, Map)` は `call(String, Map)` と同様に動作します。

```java
Map<String, Object> customer = new LinkedHashMap<>();
customer.put("message", "This is the third time my order arrives late.");
customer.put("orders", 12);
customer.put("late_deliveries", 3);

DecisionResponse repeated = decisionModel.call(DecisionInput.fields(customer),
        Map.of("repeated", YesNoQuestion.of("Does the customer say that the problem happened before?")));

// 期待される結果: no（アシスタントは返品ではなく配達日について話しているため）
DecisionResponse answered = decisionModel.call(
        DecisionInput.conversation(List.of(
            new UserMessage("Can I return the headphones?"),
            new AssistantMessage("Your order will arrive on Friday."))),
        Map.of("answered", YesNoQuestion.of("Does the last assistant message answer the user's question?")));
```

すべてのプロバイダーがあらゆる種類の入力やコンテンツパーツ（画像など）をサポートしているわけではありません。
詳細は各プロバイダーのページを参照してください。

### オプション {#_options}

`DecisionOptions` は、使用するモデルなど、呼び出しの設定を保持します。
プロンプトに設定することで、その呼び出し1回に限りモデルのデフォルト設定を変更できます。
例えば Ollama の場合、1回の呼び出しに大規模なモデルを使用できます。

```java
DecisionPrompt prompt = DecisionPrompt.builder()
    .text("Where is my order? I ordered it two weeks ago.")
    .question("topic", ChoiceQuestion.of("What is the message about?",
            "delivery", "product", "account", "other"))
    .options(DecisionOptions.builder().model("d1-omni:2b").build())
    .build();
```

オプションは不変（immutable）です。
`mutate()` は既存の値を起点とするビルダーを返し、`combineWith(…)` は別のビルダーが設定した値を対象のビルダーに設定します。
モデルはこれを利用してデフォルト設定とプロンプトの設定を統合します。プロンプトの設定は明示的に設定された値のみを変更し、それ以外にはモデルのデフォルト設定が適用されます。
各プロバイダーには、より多くの設定を持つ独自のオプションクラスが用意されており、それぞれのページで説明されています。

## 回答の読み取り {#_reading_answers}

`DecisionResponse` は、各質問に対する回答1つと、呼び出しのメタデータを保持します。

![レスポンス](/spring-ai/decision/decision-response-classes.svg)

質問への回答は、その名前に応じたメソッド（`getYesNo(name)`、`getChoice(name)`、または `getScore(name)`）を使用して名前から取得します。
`getAnswer(name, Class)` は、どの種類の回答に対しても同様に機能します。
`hasAnswer(name)` は、拒否（refusal）を含め、レスポンスにその質問への回答が含まれているかどうかを返します。

### Yes/No 回答 {#_yesno_answers}

`YesNoAnswer` は、「はい」の確率を `getProbability()` として保持します。
`isYes()` は、その確率が `0.5` 以上の場合に yes と回答します。
`isYes(double)` を使用すると、しきい値を任意に設定できます。

```java
// モデルの確信度が非常に高い場合にのみ、修理チケットを自動発行する
boolean defect = response.getYesNo("defect").isYes(0.9);
```

### 選択式の回答 {#_choice_answers}

`ChoiceAnswer` は、選択されたオプションを `getValue()` として保持します。
プロバイダーがレポートする場合、各オプションの確率も保持します。

- 選択されたオプションの確率は `getProbability()`
- 任意のオプションの確率は `getProbability(option)`
- 最も可能性の高い順から最も低い順に並んだすべてのオプションは `getRankedOptions()`

選択されたオプションの確率が2番目の候補よりもわずかに高いだけの場合、メッセージの内容は明確ではありません。
そのような場合は、人間が対応した方が適切な場合があります。

`ChoiceAnswer` は、適合するものが存在しない場合でも、常にいずれかのオプションを指定します。
「該当なし」が結果として想定される場合は、選択肢の横に `YesNoQuestion` として質問を追加してください。

### スコア回答 {#_score_answers}

`ScoreAnswer` には、結果を読み取る方法が3つあります。

- `getNearestLevel()`: 最も可能性の高いレベルの位置（`0` から始まります）。
  アクションを実行する基準としてこれを使用します。
  2つのレベルが同等に可能性が高い場合は、期待レベルに近い方のレベルが返されます。
- `getValue()`: 期待レベル、すなわち確率で重み付けされた平均レベル。
  これは `0` から（レベル数 - 1）までの間の小数値になります。
  例えば `1.5` は、モデルが2番目と3番目のレベルの間で判断を迷っていることを意味します。
- `getRoundedLevel()`: 四捨五入された最も近いレベルの期待レベル。

プロバイダーがレポートする場合、`getProbabilities()` には各レベルの確率も含まれます。
確率がレポートされない場合、またはどの確率もゼロより大きくない場合、`getNearestLevel()` は `getRoundedLevel()` と同じレベルを返します。

期待レベルは、モデル自身が可能性が低いと考えているレベルになる場合があります。

```java
// levels: unhappy, neutral, happy に対する確率が 0.5, 0, 0.5 の場合
ScoreAnswer satisfaction = response.getScore("satisfaction");
satisfaction.getNearestLevel();  // 0 (unhappy): happy と同じ確率であり、1.0 からの距離も同じであるため、最初の候補が選ばれる
satisfaction.getValue();         // 1.0 (確率で重み付けされた平均レベル)
satisfaction.getRoundedLevel();  // 1 (neutral): 確率自体はまったくゼロのレベル
```

### 確率と確信度 {#_probabilities_and_confidence}

確率は、モデルが各結果候補に割り当てた値です。
これらは回答が正しいことを保証するものではありません。
また、異なるモデル間や、表現の異なる質問間で確率を単純比較することはできません。
実際のアプリケーションの例を用いてモデルをテストすることでしきい値を決定し、モデルを変更した際には再度テストしてください。

`ChoiceAnswer` と `ScoreAnswer` は `getConfidence()` も備えています。
これは、回答全体に対してどれだけ確信を持っているかを表すプロバイダー独自の推定値であり、`0` から `1` までの値を取ります。
プロバイダーがレポートしない場合は `null` になります。

### 拒否（Refusals） {#_refusals}

プロバイダーは、ある質問への回答を拒否しつつ、他の質問には回答することができます。
その質問には `RefusalAnswer` が設定され、`response.isRefused(name)` は `true` を返します。
`getYesNo(name)` などの各タイプ用メソッドは、拒否された質問に対して呼び出されると `IllegalStateException` をスローします。
拒否が発生しても、呼び出し自体が失敗するわけではありません。

### メタデータ {#_metadata}

`response.getMetadata()` は、呼び出しのトークン使用量を保持します。
プロバイダーがレポートする場合、レスポンス ID や回答したモデルも含まれます。

## 利用可能な実装 {#available-implementations}

- [Google GenAI デシジョンモデル](../integrations/models/google-genai/decision.md)
- [Ollama デシジョンモデル](../integrations/models/ollama/decision.md)
- [OpenAI デシジョンモデル](../integrations/models/openai/decision.md)
- [Quixotic AI デシジョンモデル](../integrations/models/jinfer/decision.md)（ローカル、JVM 内推論用）
- [System One デシジョンモデル](../integrations/models/systemone.md)（TypeSafe、Laya、llmman、Ollama 用）

## 可観測性（Observability） {#_observability}

Spring AI は、他のモデルの呼び出しと同様の方法でデシジョンモデルの呼び出しを監視します。
`decision` 操作名を持つ `gen_ai.client.operation` observation を使用します。
詳細は [デシジョンモデルの可観測性](../observability/index.md#_decision_model) を参照してください。

## Spring AI での利用 {#_usage_in_spring_ai}

他の Spring AI 機能でもデシジョンモデルが使用されています。

- [RAG パイプライン](../rag/index.md) では、[`DecisionDocumentReranker`](../rag/modules.md#_decisiondocumentreranker) が各ドキュメントがクエリに回答しているかを尋ねることで、検索されたドキュメントを並べ替えます。
  [`DecisionDocumentFilter`](../rag/modules.md#_decisiondocumentfilter) は、ドキュメントがプロンプトに到達する前に、プロンプトインジェクション、矛盾、および関連性をチェックします。
- [ツール検索](../tools/tool-search.md) では、[`DecisionToolIndex`](../tools/tool-search.md#decision-tool-index) がリクエストを処理できるツールを選択するか、処理できるツールがないことを報告します。

## デシジョンモデルの拡張ビルディングブロック {#decision-extensions}

::: tip コミュニティ: Spring AI Decision Extensions
[Spring AI Decision Extensions](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/) は、`DecisionModel` API 上に構築されたコミュニティメンテナンスのビルディングブロックライブラリです。
この API にのみ依存しているため、利用可能なすべての実装で動作します。
:::

| ビルディングブロック | 機能 |
| --- | --- |
| [`DecisionJudge`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionJudge/) | それぞれ独自のしきい値を持つ厳密な基準で構成され、すべて1回の呼び出しで判定される Model-as-a-Judge（評価者としてのモデル）。[`DecisionEvaluator`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionEvaluator/) はこれを [`Evaluator`](../evaluation/evaluators.md) インターフェースの背後に配置します。 |
| [`DecisionSelfRefineAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/self-refine/DecisionSelfRefineAdvisor/) | すべてのチャット応答を評価し、基準に達していない場合に問題点をフィードバックとしてモデルを再度呼び出す Advisor。 |
| [`DecisionGuardrailAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/guardrails/DecisionGuardrailAdvisor/) | ユーザーメッセージと返答を一連の危険性に対してスクリーニングする Advisor。テキストごとに1回の判断呼び出しを行います。 |
| [`DecisionConfidenceGate`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionConfidenceGate/), [`DecisionConsistency`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionConsistency/), [`DecisionCompositeScore`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionCompositeScore/) | 回答に基づいて行動するためのパターン：行動、確認、エスカレーションの判断、呼び出し間での回答のばらつき、および複数のスコアを1つに統合する重み付け。 |
| [`DecisionChatModel`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/chat/DecisionChatModel/) | `ChatModel` インターフェースの背後にあるデシジョンモデル。`ChatClient.entity(…)` が型付きの分類を返せるようにします。プロジェクトではこれを実験的機能として位置づけています。 |
| [`StubDecisionModel`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/testing/StubDecisionModel/) | プロバイダーなしでジャッジやガードレールをテストするための、スクリプト化されたデシジョンモデル。 |

次の `ChatClient` の例では、ユーザーメッセージをスクリーニングし、すべての回答を2つの基準で評価し、回答が基準を満たさない場合はモデルを再呼び出しして、最終的な返答をスクリーニングします。

```java
DecisionJudge judge = DecisionJudge.builder(decisionModel)
    .score("helpfulness", ScoreQuestion.builder()
            .text("How well does `assistant_answer` address `user_question`?")
            .level("Terrible: irrelevant or off-topic")
            .level("Mostly unhelpful: misses the main point")
            .level("Mostly helpful: minor gaps")
            .level("Excellent: fully and correctly addressed")
            .build(), 2.0)
    .yesNo("is_plausible", YesNoQuestion.builder()
            .text("Are the values in `assistant_answer` physically plausible?")
            .whenNo("Contains an impossible or absurd value")
            .build(), 0.7)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(
            DecisionGuardrailAdvisor.input(decisionModel),
            DecisionSelfRefineAdvisor.builder().judge(judge).maxRepeatAttempts(3).build(),
            DecisionGuardrailAdvisor.output(decisionModel))
    .build();
```

`helpfulness` 基準は確率の半分以上が3番目のレベル（`2.0`）以上にある場合に合格し、`is_plausible` は yes の確率が少なくとも `0.7` 以上である場合に合格します。
セットアップと構成については、[プロジェクトのドキュメント](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/) を参照してください。