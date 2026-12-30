# Google GenAI Decision Models

Spring AIは、[Decision Models](../../../models/decision.md) APIを介して [Gemini Decisions API](https://aistudio.google.com/docs/decisions-api) をサポートしています。
Decision Model（決定モデル）は、yes/no、複数のカテゴリのうちの1つ、あるいは段階評価（スケール）上のレベルなど、既知の可能な結果のセットから1つの結果を選択し、各結果の可能性（確率）を示します。

`GoogleGenAiDecisionModel` は、[Google GenAI Java SDK](https://github.com/googleapis/java-genai) を介して、コンテンツ生成とは分離されたエンドポイントである Decisions API を使用します。
デフォルトでは、`gemini-decision-1` モデルが使用されます。
このモデルはテキスト、画像、音声、動画、PDFドキュメントを対象に決定を下し、テキストは生成しないため、入力トークンのみが課金されます。

::: info
Decisions API は Gemini Developer API からのみ提供されています。
Vertex AI 経由では利用できないため、決定モデルは API キーを受け取り、Vertex AI の設定は持ちません。
:::

## 前提条件 {#_prerequisites}

1. [Google AI Studio API Keys ページ](https://aistudio.google.com/app/apikey)で API キーを作成します。
2. [自動設定](#auto-configuration)の説明に従って、Spring AI Google GenAI decision スターターをプロジェクトに追加します。

## 自動設定 {#auto-configuration}

Spring AI は、Google GenAI 決定モデル向けの Spring Boot 自動設定（Auto-configuration）を提供しています。
これを有効にするには、Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに以下の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-decision</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-decision'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### 決定プロパティ {#decision-properties}

::: info
`spring.ai.model.decision` プロパティは、決定モデルの自動設定を有効化または無効化します。

有効にするには、`spring.ai.model.decision=google-genai` に設定します（これがデフォルトです）。

無効にするには、`spring.ai.model.decision=none`、または `google-genai` 以外の値を設定します。
:::

プレフィックス `spring.ai.google.genai.decision` は、Google GenAI 決定モデルとその接続を設定するためのプロパティプレフィックスです。

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト

</td>
</tr>
<tr>
<td>

spring.ai.model.decision

</td>
<td>

Google GenAI 決定モデルを有効にします。

</td>
<td>

`google-genai`

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.api-key

</td>
<td>

Gemini Developer API の API キーです。必須項目です。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.timeout

</td>
<td>

各リクエスト試行のタイムアウト時間です。

</td>
<td>

`120s`

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.model

</td>
<td>

使用する決定モデルの名前です。

</td>
<td>

`gemini-decision-1`

</td>
</tr>
</tbody>
</table>

::: info
決定モデルには独自の接続設定があります。
チャットモデルの `spring.ai.google.genai.api-key` プロパティは使用しません。
:::

::: tip
`DecisionPrompt` の[ランタイムオプション](#decision-options)を使用することで、1回の呼び出しに対して `spring.ai.google.genai.decision.model` プロパティを変更できます。
:::

## ランタイムオプション {#decision-options}

`GoogleGenAiDecisionOptions` は、モデル名などの決定呼び出しの設定を保持します。
起動時、モデルは `spring.ai.google.genai.decision.model` プロパティを使用します。
プロンプトにオプションを設定することで、1回の呼び出しに対してこれを変更できます。

```java
DecisionResponse response = googleGenAiDecisionModel.call(DecisionPrompt.builder()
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
    .options(GoogleGenAiDecisionOptions.builder()
        .model("gemini-decision-1")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

ポータブルな `DecisionOptions` も機能します。

## サポートされている機能 {#_supported_features}

| 機能 | サポート状況 | 備考 |
| --- | --- | --- |
| テキスト入力 | はい |  |
| メディア付きテキスト | はい | 画像、音声、動画、PDFドキュメントをインラインデータまたはURLとしてサポート。[リクエストのマッピング](#request-mapping)を参照。 |
| フィールド入力 | はい | テキストとして送信されます。 |
| 会話入力 | はい | テキストとして送信されます。ツールの呼び出しとツールの結果はテキストとして送信されますが、推論（reasoning）は送信されません。 |
| 確率（Probabilities） | はい | 3種類すべての質問タイプで対応。 |
| 確信度（Confidence） | はい | 選択（choice）およびスコア（score）の回答で対応。 |
| 拒絶（Refusals） | はい | 個々の質問ではなく、リクエスト全体に対して適用されます。[ブロックされたリクエスト](#blocked-requests)を参照。 |
| レスポンスID | いいえ | APIから返されません。 |

## リクエストのマッピング {#request-mapping}

各質問は、リクエストの `questions` の1つのエントリになります。

| Spring AI の質問 | Gemini の質問タイプ | 備考 |
| --- | --- | --- |
| `YesNoQuestion` | `noul` | `whenYes` と `whenNo` はそれぞれ `true_description` と `false_description` の基準として送信されます。 |
| `ChoiceQuestion` | `choice` | 各選択肢はその説明とともに送信されます。API は 2 から 255 個の選択肢を受け入れます。 |
| `ScoreQuestion` | `score` | API にはレベルごとの独立した説明がないため、各レベルは `label: description` という1つのテキストとして送信されます。API は 2 から 255 個のレベルを受け入れます。 |

API は、最大64文字の英数字、アンダースコア、ハイフンで構成されるキーによって質問を識別します。
`is_spam` のように適合する質問名は、そのままキーとして使用されます。
`is it spam?` などそれ以外の名前は、生成されたキーのもとで送信され、回答は指定した名前で返されます。
モデルにはキーが見えないため、名前によって回答が変わることはありません。

テキストのみで構成される入力は文字列として送信されます。
それ以外の入力は、順序付けられたコンテンツブロックのリストとして送信されます。

- `DecisionInput.content(…)` の場合: そのコンテンツパーツ。
- `DecisionInput.fields(…)` の場合: 各フィールドごとに `name: value` の形式で1行ずつ送信され、マップやリストは JSON として扱われます。コンテンツパーツを保持するフィールドは、`name:` 行の後にそれらのパーツが続く形式になります。
- `DecisionInput.conversation(…)` の場合: API は会話履歴を受け取らないため、各メッセージのコンテンツはメッセージのロールから始まる行に配置されます。ツールの呼び出しとツールの結果は追加の行になり、メディアは出現した場所のブロックになります。

推論パーツ（reasoning parts）は送信されません。
サポートされているコンテンツパーツは `TextPart` と `MediaPart` です。

`Media` は、その MIME タイプに応じて `image`、`audio`、`video`、または `document` ブロックになります。
サポートされているドキュメントタイプは `application/pdf` のみです。
バイトデータを保持する `Media` は、Base64 データとしてインラインで送信されます。
URL を保持する `Media` は参照として送信されます。API は Gemini Files API の URI、および公開または署名付きの HTTPS URL を受け入れます。

```java
Media invoice = new Media(Media.Format.DOC_PDF, new ClassPathResource("invoice.pdf"));

DecisionResponse response = decisionModel.call(
        DecisionInput.content(TextPart.of("An invoice from a supplier: "), MediaPart.of(invoice)),
        Map.of("overdue", YesNoQuestion.of("Is the invoice past its due date?")));
```

## レスポンスのマッピング {#response-mapping}

`noul` の回答は `YesNoAnswer` に、`choice` の回答は `ChoiceAnswer` に、`score` の回答は `ScoreAnswer` に変換されます。

API は選択肢の確率をオプション名でソートして返します。
Spring AI は、宣言されたオプションの順序でそれらを返します。

トークン使用量はレスポンスボディから取得されます。
API はテキストを生成しないため、出力トークンは常にゼロになります。
API はレスポンス ID もモデル名も返さないため、メタデータには ID が含まれず、モデルにはリクエストされたモデルが設定されます。

### ブロックされたリクエスト {#blocked-requests}

API のセーフティフィルターは、リクエスト全体をブロックします。
ブロックされたリクエストによって呼び出しが例外で失敗することはありません。
代わりに、プロンプトのすべての質問が `RefusalAnswer` を受け取り、`getReason()` は `safety: Request blocked due to safety violations` など、API が返した理由を返します。

```java
if (response.isRefused("defect")) {
    String reason = response.getAnswer("defect", RefusalAnswer.class).getReason();
}
```

API のその他のエラーは例外としてスローされます。
タイムアウト、レート制限、またはサーバーエラーは `TransientAiException` としてスローされます。
無効なリクエストなど、その他のエラーは API のメッセージとともに `NonTransientAiException` としてスローされます。
接続に失敗した、またはタイムアウトが経過したために応答が得られなかったリクエストも、`TransientAiException` としてスローされます。

## タイムアウトと再試行 {#_timeouts_and_retries}

リクエストの各試行には、デフォルトで120秒のタイムアウトが設定されています。
この値は `spring.ai.google.genai.decision.timeout` プロパティ、または接続詳細の `timeout` で変更できます。
その時間内に応答が得られない試行は失敗し、再試行されません。

`GoogleGenAiDecisionModel` 自体は再試行を行いません。
Google GenAI SDK のクライアントは、API がタイムアウト、レート制限、またはサーバーエラーで応答したリクエストを再試行します（デフォルトでは最大5回試行）。
これを変更するには、[手動設定](#manual-configuration)の説明に従ってクライアントをご自身で構築し、その `HttpOptions` の `retryOptions` を設定してください。

## 可観測性（Observability） {#_observability}

Spring AI は、呼び出しを `decision` 操作として監視し、`gen_ai.system` キーとして `google_genai` を設定します。
[Decision Model 可観測性](../../../observability/index.md#_decision_model)を参照してください。

## コントローラーのサンプル {#_sample_controller}

スターターは、クラスにインジェクト可能な `DecisionModel` Bean を作成します。
以下は、これを使用して顧客メッセージを分類（トリアージ）するシンプルな `@RestController` です。

```java
@RestController
public class DecisionController {

    private final DecisionModel decisionModel;

    public DecisionController(DecisionModel decisionModel) {
        this.decisionModel = decisionModel;
    }

    @GetMapping("/ai/decision")
    public Map<String, Object> triage(@RequestParam(value = "message",
            defaultValue = "Where is my order? I ordered it two weeks ago.") String message) {
        DecisionResponse response = this.decisionModel.call(DecisionPrompt.builder()
            .text(message)
            .question("defect", YesNoQuestion.of("Does the customer report a defect?"))
            .question("topic", ChoiceQuestion.of("What is the message about?",
                    "delivery", "product", "account", "other"))
            .build());
        return Map.of("defect", response.getYesNo("defect").isYes(),
                "topic", response.getChoice("topic").getValue());
    }

}
```

## 手動設定 {#manual-configuration}

Spring Boot を使用しない場合は、`GoogleGenAiDecisionModel` を手動で設定できます。
Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに `spring-ai-google-genai-decision` 依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-decision</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-decision'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

次に、`GoogleGenAiDecisionModel` を作成し、それを使用して顧客メッセージを分類します。

```java
GoogleGenAiDecisionModel decisionModel = GoogleGenAiDecisionModel.builder()
    .connectionDetails(GoogleGenAiDecisionConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

再試行やプロキシなど、接続をさらに細かく制御するには、独自に構築した Google GenAI SDK のクライアントを接続詳細に渡します。
SDK はそのようなクライアントにタイムアウトを設定しないため、明示的に設定してください。

```java
Client client = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .httpOptions(HttpOptions.builder()
        .timeout(30_000)
        .retryOptions(HttpRetryOptions.builder().attempts(2).build())
        .build())
    .build();

GoogleGenAiDecisionModel decisionModel = GoogleGenAiDecisionModel.builder()
    .connectionDetails(GoogleGenAiDecisionConnectionDetails.builder().client(client).build())
    .build();
```

決定モデルは、クライアントが他の呼び出しでどのバージョンを使用しているかに関係なく、API の `v1beta` バージョンを要求します。
接続詳細の `apiVersion` を使用してこれを変更できます。

Spring Boot では、独自の `GoogleGenAiDecisionConnectionDetails` Bean を定義すると、自動設定された接続が置き換えられます。

## サンプルコード {#_example_code}

`GoogleGenAiDecisionModelIT` テストには、Google GenAI 決定モデルの使用方法に関する追加のサンプルが含まれています。