---
title: "ディシジョンモデル"
---

# ディシジョンモデル {#_title}

アプリケーションにおける多くの決定には、「はい/いいえ（yes/no）」、いくつかのカテゴリのうちの1つ、または評価尺度上のレベルといった、あらかじめ分かっている少数の結果セットが存在します。
チャットモデルに尋ねることも可能ですが、自由形式のテキストで返答されるため、そのテキストを信頼性の高い yes/no に自前で変換しなければなりません。
ディシジョンモデル（決定モデル）は、まさにこのような決定のために作られています。
想定される結果を定義すると、モデルがその中から1つを選択し、各結果の確率（確からしさ）を提示します。

これにより、ディシジョンモデルは、顧客メッセージをトピックごとに分類して適切なチームに転送するといった分類処理に最適です。
また、ガードレールとしても機能し、例えばプロンプトインジェクションがチャットモデルに到達する前にブロックしたり、取得したドキュメントによって裏付けられていないチャットの回答を検出したりするのにも適しています。
さらに、顧客が製品の不具合を報告しているかどうかの判定や顧客満足度の把握など、日常的なビジネスロジックにも役立ちます。

ディシジョンモデルは通常、チャットモデルに同じことを尋ねるよりも高速かつ低コストです。
各結果の確率をレポートするため、アプリケーション側でモデルの確信度をどの程度求めてから回答に応じたアクションを実行するかを決定できます。

ただし、ディシジョンモデルは依然として機械学習モデルであり、ルールエンジンではありません。回答は決定論的ではなく、間違えることもあります。
それぞれの決定において、回答が間違っていた場合に何が起こるかを考慮してください。
誤りが許されないような重要な処理では、人間が回答をチェックできるようにするか、安全なデフォルト値を使用してください。

## クイックスタート {#_quick_start}

[利用可能な実装](#available-implementations)から1つ選択し、その Spring Boot スターターを追加します。
ディシジョンモデルを試す最も迅速な方法は Ollama です。
ローカルマシン上で実行でき、API キーも不要です。
Ollama 0.40.4 以降をインストールして起動し、Spring AI Ollama スターターをプロジェクトに追加します。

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
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理](../getting-started.md#dependency-management) セクションを参照してください。
:::

次に、Ollama 統合のデフォルトのディシジョンモデルである `d1-omni:600m` を pull します。

```shellscript
ollama pull d1-omni:600m
```

Spring AI は、`spring.ai.ollama.init.pull-model-strategy=when_missing` を設定することで、起動時にモデルを自動的に pull することもできます。
詳細については、[モデルの自動 pull](./decision/ollama-decision.md#auto-pulling-models) を参照してください。

スターターによって `DecisionModel` の Bean が作成されます。
これをインジェクトして、質問を投げかけます。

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

上記のプロンプトでは、顧客メッセージに対して、3種類それぞれの名前付きの質問を投げかけています。
レスポンスには、各質問に対する回答が1つずつ含まれます。
このページの以降では各構成要素について説明します。各プロバイダーのドキュメントページでも同じ例が使用されています。

## 質問を行う {#_asking_questions}

`DecisionPrompt` は、入力データ、それに対して尋ねる質問、およびオプションの呼び出し設定を保持します。

![プロンプト](/spring-ai/decision/decision-request-classes.svg)

テキストと1〜2個の質問しかない場合は、プロンプトを明示的に構築する必要がないため、`call(String, Map)` を使用する方が簡潔です。

```java
DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

### 質問の種類 {#_questions}

質問には3種類あり、すべてのプロバイダーが3つすべてをサポートしています。

| 質問 | 尋ねる内容 | 回答 |
| --- | --- | --- |
| `YesNoQuestion` | 何かが真（true）であるかどうか。オプションの `whenYes` および `whenNo` の基準により、何をもって yes とみなし、何をもって no とみなすかを定義します。 | `YesNoAnswer`。yes の確率を含みます。 |
| `ChoiceQuestion` | 提示された選択肢のうち、どれが入力に当てはまるか。各選択肢には名前があり、オプションで説明文を持たせることができます。 | `ChoiceAnswer`。選択されたオプションを含み、プロバイダーから提供される場合は各選択肢の確率も含みます。 |
| `ScoreQuestion` | 順序付けられた尺度（`unhappy`、`neutral`、`happy` など）のどのレベルが入力に当てはまるか。各レベルにはラベルがあり、オプションで説明文を持たせることができます。 | `ScoreAnswer`。期待されるレベルを含み、プロバイダーから提供される場合は各レベルの確率も含みます。 |

`DecisionQuestion` と `DecisionAnswer` は sealed interface（封印されたインターフェース）です。
質問や回答に対する `switch` 文ですべての型を網羅でき、不足しているものがないかをコンパイラがチェックします。

より信頼性の高い回答を得るためのヒントを以下に示します。

- コードが次に何を実行するかに基づいて質問の種類を選択します。
  コードの分岐が2つの場合は `YesNoQuestion`、複数の場合は `ChoiceQuestion`、優先度などのレベルが必要な場合は `ScoreQuestion` を使用します。
- 名前だけでは複数の解釈が可能な場合は、説明文（description）を追加します。
  前述の例では、`product` という選択肢だけでは製品に関するあらゆる質問を意味してしまう可能性があるため、その説明文として「顧客が受け取った商品に関する問題」と記述しています。
  `whenYes` および `whenNo` の基準も、yes/no の質問に対して同様の役割を果たします。
- 1つの大まかな質問をするよりも、狭い範囲の質問を複数行います。
  プロバイダーは1回の呼び出しに含まれるすべての質問を同一の入力に対して回答するため、3つ目の質問を追加しても、3回目の呼び出しを行うよりはるかに低コストで済み、各回答は個別のしきい値を維持できます。
- 決定に必要な情報のみを送信します。
  顧客レコード全体や長い会話履歴を送信するよりも、短いメッセージや関連する少数のフィールドを渡す方が、明確な回答が得られます。
- 本番で依存する前に、判断が難しい入力も含め、実際のデータを使って質問をテストします。
  確率が `0.5` 付近にとどまる場合や、複数の選択肢に分散している場合は、表現を見直して再試行してください。

回答は質問と同じ順序で返されます。
`Map.of(…)` は順序を保証しないため、順序が重要な場合はビルダーに質問を1つずつ追加するか、`LinkedHashMap` を使用してください。

### 入力データ {#_inputs}

入力データは、質問の対象となるコンテンツです。
`DecisionInput` は3種類の入力を提供し、`DecisionPrompt` ビルダーにはそれぞれに対応するメソッドが用意されています。

| 入力 | 用途 |
| --- | --- |
| `text(String)` | 顧客メッセージなどのプレーンテキスト。画像付きテキストの場合は `content(MessagePart…)` を使用します。これは、`TextPart` に続く `MediaPart` など、チャットメッセージと同じコンテンツパーツを受け取ります。 |
| `fields(Map)` | 顧客メッセージと注文数に関する数値を組み合わせたような、名前付きフィールドで構成される入力。モデルは各値をそのフィールド名とともに受け取るため、各値が何を意味するのかを理解できます。値には文字列、数値、真偽値、null、マップ、リストを使用できます。トップレベルのフィールドには、画像などのコンテンツパーツを保持することも可能です。フィールドの順序を保持したい場合は `LinkedHashMap` を使用します。 |
| `conversation(List<Message>)` | `ChatModel` が受け取るのと同じ `Message` 型で構成された会話。例えば、直前のアシスタントの回答が正しいかどうかなど、やり取りの内容を検証するために使用します。 |

どの種類の入力であっても、`call(DecisionInput, Map)` は `call(String, Map)` と同様に機能します。

```java
Map<String, Object> customer = new LinkedHashMap<>();
customer.put("message", "This is the third time my order arrives late.");
customer.put("orders", 12);
customer.put("late_deliveries", 3);

DecisionResponse repeated = decisionModel.call(DecisionInput.fields(customer),
        Map.of("repeated", YesNoQuestion.of("Does the customer say that the problem happened before?")));

// 期待値: no（アシスタントは返品ではなく配達日について話しているため）
DecisionResponse answered = decisionModel.call(
        DecisionInput.conversation(List.of(
            new UserMessage("Can I return the headphones?"),
            new AssistantMessage("Your order will arrive on Friday."))),
        Map.of("answered", YesNoQuestion.of("Does the last assistant message answer the user's question?")));
```

すべてのプロバイダーが、画像などのすべての種類の入力やコンテンツパーツをサポートしているわけではありません。
詳細については、各プロバイダーのページを参照してください。

### オプション {#_options}

`DecisionOptions` は、使用するモデルなど、呼び出しの設定を保持します。
プロンプトにこれを設定することで、1回の呼び出しに限り、モデルのデフォルト設定を変更できます。
例えば、Ollama を使用する場合、1回の呼び出しでより大きなモデルを指定できます。

```java
DecisionPrompt prompt = DecisionPrompt.builder()
    .text("Where is my order? I ordered it two weeks ago.")
    .question("topic", ChoiceQuestion.of("What is the message about?",
            "delivery", "product", "account", "other"))
    .options(DecisionOptions.builder().model("d1-omni:2b").build())
    .build();
```

オプションは不変（immutable）です。
`mutate()` はそれらの値から始まるビルダーを返し、`combineWith(…)` は別のビルダーで設定された値を自身のビルダーに反映します。
モデルはこれを使用して、自身のデフォルト設定とプロンプトの設定を結合します。つまり、プロンプトの設定で指定されたもののみが上書きされ、残りはモデルのデフォルト設定が適用されます。
各プロバイダーには、さらに多くの設定を持つ独自のオプションクラスがあり、それぞれのページで説明されています。

## 回答の読み取り {#_reading_answers}

`DecisionResponse` は、各質問に対する回答と、呼び出しのメタデータを保持します。

![レスポンス](/spring-ai/decision/decision-response-classes.svg)

質問に対する回答は、その種類に応じたメソッド（`getYesNo(name)`、`getChoice(name)`、または `getScore(name)`）を使用して、質問の名前で取得します。
`getAnswer(name, Class)` を使用すると、どの種類の回答でも同様に取得できます。
`hasAnswer(name)` は、拒否（refusal）された場合を含め、レスポンスにその質問に対する回答が含まれているかどうかを返します。

### Yes/No の回答 {#_yesno_answers}

`YesNoAnswer` は、`getProbability()` として yes の確率を保持します。
`isYes()` は、その確率が `0.5` 以上である場合に yes を返します。
`isYes(double)` を使用すると、しきい値を任意に指定できます。

```java
// モデルの確信度が非常に高い場合にのみ、修理チケットを自動的に発行する
boolean defect = response.getYesNo("defect").isYes(0.9);
```

### 選択肢の回答 {#_choice_answers}

`ChoiceAnswer` は、選択されたオプションを `getValue()` として保持します。
プロバイダーから提供される場合は、各オプションの確率も保持します。

- `getProbability()`: 選択されたオプションの確率
- `getProbability(option)`: 任意のオプションの確率
- `getRankedOptions()`: 最も可能性の高いものから順に並べたすべてのオプション

選択されたオプションの確率が2番目の候補と僅差である場合、メッセージが曖昧であることを意味します。
その場合は、人間が処理した方が適切である可能性があります。

`ChoiceAnswer` は、どの選択肢にも当てはまらない場合であっても、常にいずれかのオプションを指定します。
「該当なし（どれにも当てはまらない）」が実際に起こり得る結果である場合は、選択肢の質問の横に `YesNoQuestion` として確認する質問を設けてください。

### スコアの回答 {#_score_answers}

`ScoreAnswer` には、結果を読み取るための3つの方法があります。

- `getNearestLevel()`: 最も可能性の高いレベルの位置（`0` から始まります）。
  アクションを実行するトリガーにはこれを使用します。
  2つのレベルが同じ確率である場合は、期待されるレベル（expected level）に近い方を返します。
- `getValue()`: 期待されるレベル（確率で重み付けされた平均レベル）。
  `0` から「レベルの数 - 1」までの間の小数値になります。
  例えば、`1.5` は、モデルが2番目のレベルと3番目のレベルの間で判断が分かれていることを意味します。
- `getRoundedLevel()`: 期待されるレベルを最も近いレベルに四捨五入した値。

プロバイダーから提供される場合は、`getProbabilities()` に各レベルの確率も含まれます。
確率が提供されない場合や、どのレベルも確率がゼロより大きくない場合は、`getNearestLevel()` は `getRoundedLevel()` と同じレベルを返します。

期待されるレベルは、モデル自身が可能性が低いと考えているレベルになる場合があります。

```java
// unhappy, neutral, happy の各レベルに対する確率がそれぞれ 0.5, 0, 0.5 の場合
ScoreAnswer satisfaction = response.getScore("satisfaction");
satisfaction.getNearestLevel();  // 0 (unhappy): happy と同じ確率であり、1.0 に最も近いため、最初のものが選択される
satisfaction.getValue();         // 1.0: 確率で重み付けされた平均レベル
satisfaction.getRoundedLevel();  // 1 (neutral): 確率自体はまったくゼロであるレベル
```

### 確率と確信度 {#_probabilities_and_confidence}

確率とは、モデルが各結果に対して割り当てた数値です。
これらは回答が正しいことを保証するものではありません。
また、異なるモデル間や、表現の異なる質問間で確率を単純比較することはできません。
アプリケーションの実際の例を用いてモデルをテストすることでしきい値を決定し、モデルを変更した際には再度テストを行ってください。

`ChoiceAnswer` と `ScoreAnswer` には `getConfidence()` も用意されています。
これは、回答全体に対してモデルがどの程度確信を持っているかを示すプロバイダー独自の推定値（`0` から `1` の間）です。
プロバイダーから報告されない場合は `null` になります。

### 拒否（Refusals） {#_refusals}

プロバイダーは、他の質問には答えつつ、特定の1つの質問への回答を拒否（refuse）することができます。
その質問には `RefusalAnswer` が割り当てられ、`response.isRefused(name)` は `true` を返します。
`getYesNo(name)` などの各型に応じたメソッドは、拒否された質問に対して `IllegalStateException` をスローします。
質問が拒否されても、呼び出し全体が失敗するわけではありません。

### メタデータ {#_metadata}

`response.getMetadata()` には、呼び出しのトークン使用量が含まれます。
プロバイダーから提供される場合は、レスポンス ID や回答したモデル名も含まれます。

## 利用可能な実装 {#available-implementations}

- [Ollama ディシジョンモデル](./decision/ollama-decision.md)
- [OpenAI ディシジョンモデル](./decision/openai-decision.md)
- [System One ディシジョンモデル](./decision/systemone-decision.md)（TypeSafe、Laya、llmman、Ollama 向け）

## オブザーバビリティ {#_observability}

Spring AI は、他のモデルの呼び出しと同様の方法でディシジョンモデルの呼び出しを監視します。
`decision` 操作名を持つ `gen_ai.client.operation` オブザベーション（observation）を使用します。
詳細については、[ディシジョンモデルのオブザーバビリティ](../observability/index.md#_decision_model) を参照してください。

## Spring AI での利用 {#_usage_in_spring_ai}

ディシジョンモデルは、他の Spring AI 機能でも活用されています。

- [RAG パイプライン](./retrieval-augmented-generation.md) では、[`DecisionDocumentReranker`](./retrieval-augmented-generation.md#_decisiondocumentreranker) が各ドキュメントがクエリに答えているかどうかを判定することで、取得したドキュメントを並べ替えます。
  また、[`DecisionDocumentFilter`](./retrieval-augmented-generation.md#_decisiondocumentfilter) は、ドキュメントがプロンプトに組み込まれる前に、プロンプトインジェクション、矛盾、関連性のチェックを行います。
- [ツール検索](./tools/tool-search-tool.md) では、[`DecisionToolIndex`](./tools/tool-search-tool.md#decision-tool-index) がリクエストを処理できるツールを選択するか、処理できるツールが存在しないことを報告します。