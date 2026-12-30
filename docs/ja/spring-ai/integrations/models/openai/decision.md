# OpenAI Decision Models

Spring AI は、[Decision Models](../../../models/decision.md) API を通じて [OpenAI Decisions API](https://developers.openai.com/api/reference/resources/decisions/methods/create) をサポートしています。
ディシジョンモデル（決定・判定モデル）は、yes/no、少数のカテゴリのいずれか、評価スケール上のレベルなど、既知の候補結果のセットから 1 つの結果を選択し、各結果の確からしさ（確率）を提示します。

`OpenAiDecisionModel` は、chat completions とは別個のエンドポイントである Decisions API を使用します。
デフォルトでは、`gpt-6-luna` モデルを使用します。

## 前提条件 {#_prerequisites}

1. OpenAI アカウントを作成し、API キーを取得します。
   [OpenAI サインアップページ](https://platform.openai.com/signup)でアカウント登録を行い、[API Keys ページ](https://platform.openai.com/account/api-keys)で API キーを作成できます。
2. [自動設定](#auto-configuration)の説明に従って、プロジェクトに Spring AI OpenAI スターターを追加します。

## 自動設定 {#auto-configuration}

Spring AI は、OpenAI ディシジョンモデル向けの Spring Boot 自動設定（auto-configuration）を提供します。
これを有効にするには、Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに次の依存関係を追加します。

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
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

アプリケーションでディシジョンモデルを使用しない場合は、[ディシジョンプロパティ](#decision-properties)で説明されているように、`spring.ai.model.decision=none` を設定してその自動設定を無効にできます。

### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.openai` は、OpenAI への接続を設定するためのプロパティプレフィックスです。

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

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.openai.base-url

</td>
<td>

接続先の URL。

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

API キー。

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

OpenAI クライアントのリクエストタイムアウト。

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

OpenAI クライアントの最大リトライ回数。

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

OpenAI クライアントのプロキシ設定。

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

OpenAI クライアントのリクエストに追加するカスタム HTTP ヘッダー。

</td>
<td>

空

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

OkHttp クライアントの接続プールメトリクスを有効にするかどうか。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

### ディシジョンプロパティ {#decision-properties}

::: info
`spring.ai.model.decision` プロパティは、ディシジョンの自動設定の有効/無効を切り替えます。

有効にするには、`spring.ai.model.decision=openai` を設定します（これがデフォルトです）。

無効にするには、`spring.ai.model.decision=none`、または `openai` 以外の任意の値を設定します。
:::

プレフィックス `spring.ai.openai.decision` は、OpenAI ディシジョンモデルを設定するためのプロパティプレフィックスです。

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

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.model.decision

</td>
<td>

OpenAI ディシジョンモデルを有効にします。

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

接続先の URL。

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

API キー。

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

不正使用の検出を支援するために OpenAI に送信される、エンドユーザーの安定した識別子。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
`spring.ai.openai.decision.base-url`、`spring.ai.openai.decision.api-key`、および `spring.ai.openai.decision.organization-id` プロパティを設定した場合、共通の `spring.ai.openai` のプロパティよりも優先されます。
これは、モデルごとに異なる OpenAI アカウントを使用する場合に役立ちます。
:::

::: tip
`DecisionPrompt` の [ランタイムオプション](#decision-options) を使用して、単一の呼び出しに対して `spring.ai.openai.decision.model` および `spring.ai.openai.decision.safety-identifier` プロパティを変更できます。
:::

## ランタイムオプション {#decision-options}

`OpenAiDecisionOptions` は、ディシジョン呼び出しの設定を保持します。
起動時、モデルは `spring.ai.openai.decision` プロパティの設定を使用します。
プロンプト側でオプションを設定することで、単一の呼び出しに対してその一部の設定を変更できます。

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

モデルのみを変更する場合は、移植性のある `DecisionOptions` も利用可能です。

プロンプトには、`model`、`safetyIdentifier`、`timeout`、`customHeaders`、`deploymentName` を設定できます。
`baseUrl`、`apiKey`、`organizationId`、`maxRetries`、`proxy` などの他の設定は、モデルのビルド時にクライアントを設定するものなので、プロンプトに設定しても効果はありません。

::: info
`deploymentName` ならびに Microsoft Foundry および GitHub Models の設定は、他の OpenAI モデルとの一貫性のために存在しています。
これらのプラットフォームが Decisions API を提供しているかどうかについては、各プラットフォームのドキュメントを確認してください。
:::

## サポートされている機能 {#_supported_features}

| 機能 | サポート状況 | 備考 |
| --- | --- | --- |
| テキスト入力 | はい |  |
| 画像を含むテキスト | はい | 画像のみ、かつホストされた URL ではなくインラインデータとしてのみサポートされます。[リクエストマッピング](#request-mapping)を参照してください。 |
| フィールド入力 | はい |  |
| 会話入力 | はい | ツール呼び出しとツールの結果はテキストとして送信されますが、推論（reasoning）は送信されません。 |
| 確率 | はい | 3 種類すべての質問に対応しています。 |
| 確信度 (Confidence) | はい | 選択肢（choice）およびスコア（score）の回答に対応しています。 |
| 拒否 (Refusals) | はい | OpenAI は特定の質問への回答を拒絶しつつ、他の質問に回答することができます。 |
| レスポンス ID | はい | `x-request-id` ヘッダーのリクエスト ID。 |

## リクエストマッピング {#request-mapping}

各質問は、質問名をキーとしてリクエストの `questions` の 1 エントリになります。

| Spring AI の質問 | OpenAI の質問タイプ | 備考 |
| --- | --- | --- |
| `YesNoQuestion` | `predicate` | API には判定基準用のフィールドがありません。設定されている場合、`whenYes` と `whenNo` は指示（instructions）に `Answer "yes" if: …` および `Answer "no" if: …` という行として追加されます。 |
| `ChoiceQuestion` | `choice` | 各オプションは、値と説明を持つ選択肢（choice）になります。選択肢がすべての入力を網羅しない場合に備えて、OpenAI は `other` などのフォールバックオプションを設けることを推奨しています。 |
| `ScoreQuestion` | `score` | 各レベルは、ラベルと説明を持つレベルになります。 |

テキストのみで構成された入力は文字列として送信されます。
それ以外の入力は、以下のパーツを順に並べた 1 つのユーザーメッセージとして送信されます。

- `DecisionInput.content(…)` の場合: そのコンテンツパーツ。
- `DecisionInput.fields(…)` の場合: 各フィールドに対して `name: value` 形式の 1 つのテキストパーツ（マップおよびリストは JSON 形式）。コンテンツパーツを保持するフィールドは `name:` テキストパーツとなり、その後にそれらのパーツが続きます。
- `DecisionInput.conversation(…)` の場合: メッセージのロールの後に続く、各メッセージのパーツ。ツール呼び出しとツールの結果は追加のテキスト行になり、画像は出現した位置に画像パーツとして配置されます。

推論パーツ（reasoning parts）は送信されません。
サポートされているコンテンツパーツは `TextPart` と `MediaPart` であり、サポートされているメディアは画像のみです。

Decisions API は、ホストされた URL ではなく、インラインの base64 データ URL としてのみ画像を受け付けます。
バイト配列または `Resource` として画像を指定してください（例: `MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("photo.png")))`）。
ホストされた URL を保持する `Media` は拒否されます。

## レスポンスマッピング {#response-mapping}

`predicate` の回答は `YesNoAnswer` に、`choice` の回答は `ChoiceAnswer` に、`score` の回答は `ScoreAnswer` に変換されます。
回答が拒絶された質問には `RefusalAnswer` が設定されます。

回答したモデルとトークン使用量はレスポンスボディから取得されます。
使用量には、キャッシュされた入力トークンおよびキャッシュ書き込み入力トークンが含まれます。

Decisions API はレスポンスボディに ID を返しません。
代わりに、Spring AI は `x-request-id` ヘッダーのリクエスト ID をレスポンスの ID として記録します。
この ID は `response.getMetadata().getId()` および `gen_ai.response.id` 観察キー（observation key）から取得できます。
決定（ディシジョン）に関して OpenAI に問い合わせる場合は、この ID を使用してください。

## 可観測性 (Observability) {#_observability}

Spring AI は呼び出しを `decision` 操作として観測し、`gen_ai.system` キーとして `openai` を設定します。
詳細については、[ディシジョンモデルの可観測性](../../../observability/index.md#_decision_model)を参照してください。

## サンプルコントローラー {#_sample_controller}

スターターは、クラスにインジェクト可能な `DecisionModel` Bean を作成します。
以下は、これを使用してカスタマーメッセージを分類するシンプルな `@RestController` の例です。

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

Spring Boot を使用しない場合は、`OpenAiDecisionModel` を手動で設定できます。
Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに `spring-ai-openai` 依存関係を追加します。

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
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

その後、`OpenAiDecisionModel` を作成し、それを使用してカスタマーメッセージを分類します。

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

## HTTP クライアントのカスタマイズ {#_customizing_the_http_client}

Spring AI は内部で公式の `openai-java` SDK を使用しており、その HTTP トランスポートを `SpringAiOpenAiHttpClient.Builder` によって構築されたカスタム OkHttp クライアントで構成します。
1 つ以上の `OpenAiHttpClientBuilderCustomizer` Bean を公開することで、基盤となる `OkHttpClient` が作成される前にそのビルダーをインターセプトできます。
各カスタマイザーは、すべての OpenAI モデル（chat、embedding、image、audio、moderation）で使用されるものと同じビルダーを受け取るため、カスタマイズが一律に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

一般的なユースケースには以下が含まれます。

- OkHttp の `Interceptor` インスタンスの登録（認証、プロパゲーションヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の差し替え（例: 仮想スレッド経由で非同期 I/O をルーティングするため）
- ビルダーによって公開されているプロキシ、SSL、ホスト名検証、または接続プールサイズの設定

複数のカスタマイザーが存在する場合、それらは Spring AI 自身のデフォルト設定の後に、`@Order` / `Ordered` の順序で適用されるため、ユーザーコードによる設定が優先されます。

`OpenAi*Model.Builder` を介して手動でモデルを構成する場合も、同じフックを利用できます。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## サンプルコード {#_example_code}

`OpenAiDecisionModelIT` テストには、OpenAI ディシジョンモデルの使用方法に関する詳細な例が含まれています。