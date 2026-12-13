# OpenAIディシジョンモデル

Spring AIは、[Decision Models](./decision.md) APIを通じて[OpenAI Decisions API](https://developers.openai.com/api/reference/resources/decisions/methods/create)をサポートしています。
ディシジョンモデルは、yes/no、少数のカテゴリのうちの1つ、またはスケール上のレベルなど、既知の候補結果のセットから1つの結果を選択し、各結果の確からしさ（確率）を示します。

`OpenAiDecisionModel` は、チャット補完（chat completions）とは別のエンドポイントであるDecisions APIを使用します。
デフォルトでは、`gpt-6-luna` モデルを使用します。

## 前提条件 {#_prerequisites}

1. OpenAIアカウントを作成し、APIキーを取得します。
   [OpenAIのサインアップページ](https://platform.openai.com/signup)で登録し、[API Keysページ](https://platform.openai.com/account/api-keys)でAPIキーを作成できます。
2. [自動設定](#auto-configuration)の説明に従って、Spring AI OpenAIスターターをプロジェクトに追加します。

## 自動設定 {#auto-configuration}

Spring AIは、OpenAIディシジョンモデル向けのSpring Boot自動設定（auto-configuration）を提供します。
有効にするには、Mavenの `pom.xml` またはGradleの `build.gradle` ビルドファイルに次の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

::: tip
ビルドファイルにSpring AI BOMを追加する方法については、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

アプリケーションでディシジョンモデルを使用しない場合は、[ディシジョンプロパティ](#decision-properties)で説明されているように、`spring.ai.model.decision=none` を設定して自動設定をオフにしてください。

### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.openai` は、OpenAIへの接続を設定するためのプロパティプレフィックスです。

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

spring.ai.openai.base-url

</td>
<td>

接続先のURL。

</td>
<td>

`https://api.openai.com`

</td>
</tr>
<tr>
<td>

spring.ai.openai.api-key

</td>
<td>

APIキー。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.organization-id

</td>
<td>

リクエストに使用する組織（存在する場合）。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.timeout

</td>
<td>

OpenAIクライアントのリクエストタイムアウト。

</td>
<td>

`60s`

</td>
</tr>
<tr>
<td>

spring.ai.openai.max-retries

</td>
<td>

OpenAIクライアントの最大リトライ回数。

</td>
<td>

`3`

</td>
</tr>
<tr>
<td>

spring.ai.openai.proxy

</td>
<td>

OpenAIクライアントのプロキシ設定。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.custom-headers

</td>
<td>

OpenAIクライアントのリクエストに追加するカスタムHTTPヘッダー。

</td>
<td>

empty

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

OkHttpクライアントの接続プールメトリクスを有効にするかどうか。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

### ディシジョンプロパティ {#decision-properties}

::: info
`spring.ai.model.decision` プロパティは、ディシジョンの自動設定を有効化および無効化します。

有効にするには、`spring.ai.model.decision=openai` を設定します（これがデフォルトです）。

無効にするには、`spring.ai.model.decision=none`、または `openai` 以外の任意の値を設定します。
:::

プレフィックス `spring.ai.openai.decision` は、OpenAIディシジョンモデルを設定するためのプロパティプレフィックスです。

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

OpenAIディシジョンモデルを有効にします。

</td>
<td>

`openai`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.base-url

</td>
<td>

接続先のURL。

</td>
<td>

`https://api.openai.com`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.api-key

</td>
<td>

APIキー。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.organization-id

</td>
<td>

リクエストに使用する組織（存在する場合）。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.model

</td>
<td>

使用するディシジョンモデルの名前。

</td>
<td>

`gpt-6-luna`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.safety-identifier

</td>
<td>

不正利用の検出を支援するためにOpenAIに送信される、エンドユーザーの安定した識別子。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
`spring.ai.openai.decision.base-url`、`spring.ai.openai.decision.api-key`、および `spring.ai.openai.decision.organization-id` プロパティが設定されている場合、共通の `spring.ai.openai` プロパティよりも優先されます。
これは、モデルごとに異なるOpenAIアカウントを使用する場合に便利です。
:::

::: tip
`DecisionPrompt` の[ランタイムオプション](#decision-options)を使用すると、1回の呼び出しに対して `spring.ai.openai.decision.model` および `spring.ai.openai.decision.safety-identifier` プロパティを変更できます。
:::

## ランタイムオプション {#decision-options}

`OpenAiDecisionOptions` は、ディシジョン呼び出しの設定を保持します。
起動時、モデルは `spring.ai.openai.decision` プロパティの設定を使用します。
プロンプトにオプションを設定することで、1回の呼び出しに対して一部の設定を変更できます。

```java
DecisionResponse response = openAiDecisionModel.call(DecisionPrompt.builder()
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
    .options(OpenAiDecisionOptions.builder()
        .model("gpt-6-luna")
        .safetyIdentifier("user-12345")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

モデルのみを変更する場合は、ポータブルな `DecisionOptions` も機能します。

プロンプトでは、`model`、`safetyIdentifier`、`timeout`、`customHeaders`、および `deploymentName` を設定できます。
`baseUrl`、`apiKey`、`organizationId`、`maxRetries`、`proxy` などの他の設定はモデル構築時にクライアントを設定するため、プロンプトには影響しません。

::: info
`deploymentName` ならびにMicrosoft FoundryおよびGitHub Modelsの設定は、他のOpenAIモデルとの一貫性のために存在します。
これらのプラットフォームがDecisions APIを提供しているかどうかについては、各プラットフォームのドキュメントを確認してください。
:::

## サポートされている機能 {#_supported_features}

| 機能 | サポート | 備考 |
| --- | --- | --- |
| テキスト入力 | はい |  |
| 画像付きテキスト | はい | 画像のみ、かつホストされたURLではなくインラインデータとしてのみ。[リクエストマッピング](#request-mapping)を参照。 |
| フィールド入力 | はい |  |
| 会話入力 | はい | ツール呼び出しとツール結果はテキストとして送信され、推論（reasoning）は送信されません。 |
| 確率（Probabilities） | はい | 3種類の質問すべてに対応。 |
| 確信度（Confidence） | はい | 選択式（choice）およびスコア（score）の回答に対応。 |
| 拒否（Refusals） | はい | OpenAIは、一部の質問への回答を拒否しながら、他の質問に回答することができます。 |
| レスポンスID | はい | `x-request-id` ヘッダーのリクエストID。 |

## リクエストマッピング {#request-mapping}

各質問は、質問の名前の下で、リクエストの `questions` の1つのエントリになります。

| Spring AIの質問 | OpenAIの質問タイプ | 備考 |
| --- | --- | --- |
| `YesNoQuestion` | `predicate` | APIには基準（criteria）用のフィールドがありません。設定されている場合、`whenYes` と `whenNo` は `Answer "yes" if: …` および `Answer "no" if: …` の行としてインストラクションに追加されます。 |
| `ChoiceQuestion` | `choice` | 各オプションは、値と説明を持つ選択肢（choice）になります。OpenAIは、オプションがすべての入力をカバーしていない場合に備えて、`other` などのフォールバックオプションを推奨しています。 |
| `ScoreQuestion` | `score` | 各レベルは、ラベルと説明を持つレベルになります。 |

テキストのみで構成される入力は、文字列として送信されます。
それ以外の入力は、以下のパーツで順に構成された1つのユーザーメッセージとして送信されます。

- `DecisionInput.content(…)` の場合: そのコンテンツパーツ。
- `DecisionInput.fields(…)` の場合: 各フィールドに対して `name: value` 形式の1つのテキストパーツ（マップおよびリストはJSONとして扱われます）。
  コンテンツパーツを保持するフィールドは、`name:` テキストパーツとなり、その後にそれらのパーツが続きます。
- `DecisionInput.conversation(…)` の場合: メッセージのロールの後に続く、各メッセージのパーツ。
  ツール呼び出しとツール結果は追加のテキスト行になり、画像は出現した場所に画像パーツとして配置されます。

推論パーツ（Reasoning parts）は送信されません。
サポートされているコンテンツパーツは `TextPart` と `MediaPart` であり、サポートされているメディアは画像のみです。

Decisions APIは、画像をホストされたURLとしてではなく、インラインのBase64データURLとしてのみ受け入れます。
画像はバイト配列または `Resource` として指定してください（例: `MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("photo.png")))`）。
ホストされたURLを保持する `Media` は拒否されます。

## レスポンスマッピング {#response-mapping}

`predicate` の回答は `YesNoAnswer` に、`choice` の回答は `ChoiceAnswer` に、`score` の回答は `ScoreAnswer` に変換されます。
拒否された質問には `RefusalAnswer` が設定されます。

回答したモデルとトークン使用量はレスポンスボディから取得されます。
使用量には、キャッシュされた入力トークンおよびキャッシュ書き込み入力トークンが含まれます。

Decisions APIは、レスポンスボディにIDを返しません。
代わりに、Spring AIは `x-request-id` ヘッダーのリクエストIDをレスポンスのIDとして記録します。
これは `response.getMetadata().getId()` および `gen_ai.response.id` オブザーバビリティキーから取得できます。
OpenAIにディシジョンについて問い合わせる際には、このIDを使用してください。

## オブザーバビリティ {#_observability}

Spring AIは、呼び出しを `decision` 操作として監視し、`gen_ai.system` キーには `openai` を設定します。
[ディシジョンモデルのオブザーバビリティ](../../observability/index.md#_decision_model)を参照してください。

## コントローラーのサンプル {#_sample_controller}

スターターは、クラスにインジェクションできる `DecisionModel` Beanを作成します。
以下は、顧客メッセージの分類（トリアージ）にこれを使用するシンプルな `@RestController` の例です。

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

## 手動設定 {#_manual_configuration}

Spring Bootを使用しない場合は、`OpenAiDecisionModel` を手動で設定できます。
Mavenの `pom.xml` またはGradleの `build.gradle` ビルドファイルに `spring-ai-openai` 依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

:::

::: tip
ビルドファイルにSpring AI BOMを追加する方法については、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

その後、`OpenAiDecisionModel` を作成し、顧客メッセージの分類に使用します。

```java
OpenAiDecisionModel decisionModel = OpenAiDecisionModel.builder()
    .options(OpenAiDecisionOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-6-luna")
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

## HTTPクライアントのカスタマイズ {#_customizing_the_http_client}

Spring AIは内部で公式の `openai-java` SDKを使用し、`SpringAiOpenAiHttpClient.Builder` によって構築されたカスタムOkHttpクライアントでHTTPトランスポートを設定します。
1つ以上の `OpenAiHttpClientBuilderCustomizer` Beanを公開することで、基盤となる `OkHttpClient` が作成される前にそのビルダーをインターセプトできます。
各カスタマイザーは、すべてのOpenAIモデル（チャット、埋め込み、画像、音声、モデレーション）で使用されるのと同じビルダーを受け取るため、カスタマイズが一律に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

一般的なユースケースは以下のとおりです。

- OkHttpの `Interceptor` インスタンスの登録（認証、プロパゲーションヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の差し替え（例: 仮想スレッドを介して非同期I/Oをルーティングするため）
- ビルダーによって公開されるプロキシ、SSL、ホスト名検証、または接続プールサイズの構成

複数のカスタマイザーが存在する場合、それらはSpring AI独自のデフォルト値の後に `@Order` / `Ordered` の順序で適用されるため、ユーザーのコードが優先されます。

この同じフックは、`OpenAi*Model.Builder` を介してモデルを手動で構成する場合にも使用できます。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## サンプルコード {#_example_code}

`OpenAiDecisionModelIT` テストには、OpenAIディシジョンモデルの使用方法に関する詳細な例が含まれています。