# Ollama ディシジョンモデル (Decision Models)

[Ollama](https://ollama.com/) を使用すると、自身のマシン上でディシジョンモデルを実行し、[Decision Models](../../../models/decision.md) API 経由で使用できます。
ディシジョンモデルは、「はい/いいえ」、いくつかのカテゴリのいずれか、または評価スケール上のレベルといった、既知の候補結果セットから1つの結果を選択し、各結果の確からしさ（確率）を返します。

`OllamaDecisionModel` は、[`spring-ai-systemone`](../systemone.md) モジュールの `SystemOneClient` を介して、Ollama の [decision](https://docs.ollama.com/capabilities/decision) エンドポイント `/v1/systemone` を使用します。
このエンドポイントはチャットとは別になっており、`decision` 機能を備えたモデルのみが使用できます。

## 前提条件 {#_prerequisites}

以下のように、Ollama インスタンスへのアクセスが必要です。

- マシンに [Ollama をダウンロードしてインストール](https://ollama.com/download) する。
- [Testcontainers で Ollama を実行](../../../evaluation/testcontainers.md) する。

decision エンドポイントには最新バージョンの Ollama が必要です。
Ollama 0.40.4 以降を推奨します。

Ollama モデルライブラリから使用するディシジョンモデルを pull します。

```shellscript
ollama pull d1-omni:600m
```

モデルが decision をサポートしているか確認するには、`ollama show <model-name>` を実行します。機能（capabilities）に `decision` が含まれているはずです。

Spring AI は、[モデルの自動 pull](#auto-pulling-models) で説明されているように、起動時にモデルを自動で pull することもできます。

## 自動設定 {#_auto_configuration}

Spring AI は、Ollama ディシジョンモデル向けの Spring Boot 自動設定（Auto-configuration）を提供します。
これを有効にするには、Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに以下の依存関係を追加します。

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
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

スターターには、ディシジョンモデルが必要とする `spring-ai-systemone` モジュールが含まれています。
アプリケーションでディシジョンモデルを使用しない場合は、[ディシジョンプロパティ](#decision-properties) で説明されているように、`spring.ai.model.decision=none` を設定して自動設定を無効化してください。

### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.ollama` は、Ollama への接続を設定するためのプロパティプレフィックスです。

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

spring.ai.ollama.base-url

</td>
<td>

Ollama サーバーのベース URL。

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

ディシジョンモデルは、チャットモデルや埋め込み（embedding）モデルと同じ Ollama サーバーにリクエストを送信します。
Ollama は API キーを必要としないため、自動設定によって `SystemOneClient` にはプレースホルダーのキーが設定されます。

以下のプロパティは、Ollama の初期化と[モデルの自動 pull](#auto-pulling-models) を設定します。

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

spring.ai.ollama.init.pull-model-strategy

</td>
<td>

起動時にモデルを pull するかどうか、およびその方法。

</td>
<td>

`never`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.timeout

</td>
<td>

モデルの pull を待機する時間。

</td>
<td>

`5m`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.max-retries

</td>
<td>

モデル pull の最大リトライ回数。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.decision.include

</td>
<td>

初期化にディシジョンモデルを含めるかどうか。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.decision.additional-models

</td>
<td>

`spring.ai.ollama.decision.model` で設定されたモデルのほかに pull する追加のディシジョンモデル。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### ディシジョンプロパティ {#decision-properties}

::: info
`spring.ai.model.decision` プロパティは、ディシジョンの自動設定を有効または無効にします。

有効にするには、`spring.ai.model.decision=ollama` を設定します（これがデフォルトです）。

無効にするには、`spring.ai.model.decision=none`、または `ollama` 以外の値を設定します。
:::

プレフィックス `spring.ai.ollama.decision` は、Ollama ディシジョンモデルを設定するためのプロパティプレフィックスです。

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

Ollama ディシジョンモデルを有効にします。

</td>
<td>

`ollama`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.decision.model

</td>
<td>

使用するディシジョンモデルの名前。

</td>
<td>

`d1-omni:600m`

</td>
</tr>
</tbody>
</table>

::: tip
`DecisionPrompt` の [ランタイムオプション](#decision-options) を使用して、1 回の呼び出しごとに `spring.ai.ollama.decision.model` プロパティを変更できます。
:::

## ランタイムオプション {#decision-options}

`OllamaDecisionOptions` は、ディシジョン呼び出しの設定を保持します。
起動時、モデルは `spring.ai.ollama.decision` プロパティの設定を使用します。
プロンプトにオプションを設定することで、呼び出しごとにこれらを変更できます。

```java
DecisionResponse response = ollamaDecisionModel.call(DecisionPrompt.builder()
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
    .options(OllamaDecisionOptions.builder()
        .model("d1-omni:2b")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

設定項目はモデル名のみであるため、ポータブルな `DecisionOptions` も同様に機能します。

::: tip
`d1-omni:600m` などの小規模なディシジョンモデルは、選択肢の説明文に大きく依存します。
`topic` の各選択肢のように、想定される状況によって各オプションを説明するようにしてください。
:::

## モデルの自動 pull {#auto-pulling-models}

Spring AI は、Ollama インスタンスでモデルが利用できない場合に自動的に pull できます。
ストラテジー、タイムアウト、および最大リトライ回数は、[チャットモデル](./chat.md#auto-pulling-models) と同じです。

起動時に追加のディシジョンモデル（実行時に選択するモデルなど）を pull できます。

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: when_missing
        decision:
          additional-models:
            - d1-omni:2b
```

pull ストラテジーを他のタイプのモデルにのみ適用するには、初期化からディシジョンモデルを除外します。

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        decision:
          include: false
```

::: danger
モデルのダウンロードには時間がかかる場合があるため、本番環境での自動 pull は推奨されません。
代わりに、必要なモデルを事前にダウンロードしておくことをお勧めします。
:::

## サポートされている機能 {#_supported_features}

| 機能 | サポート | 備考 |
| --- | --- | --- |
| テキスト入力 | はい |  |
| 画像を含むテキスト | いいえ | Ollama はテキストのみに基づいて判定を行うため、入力に画像が含まれていると呼び出しが失敗します。 |
| フィールド入力 | はい | フィールドの順序が変わるとモデルの回答が異なる場合があるため、`LinkedHashMap` を使用してください。 |
| 会話入力 | はい | ツール呼び出しとツールの結果は送信されますが、推論（reasoning）は送信されません。 |
| 確率（Probabilities） | はい | 3 種類すべての質問に対応しています。 |
| 信頼度（Confidence） | はい | 選択式（choice）およびスコア（score）の回答に対応。信頼度が `0` の場合、サーバーから返されなかったことを意味することがあります。 |
| 拒絶（Refusals） | いいえ |  |
| レスポンス ID | いいえ | `response.getMetadata().getId()` は `null` になります。 |

## リクエストとレスポンスのマッピング {#_request_and_response_mapping}

Ollama は System One プロトコルを提供しており、`OllamaDecisionModel` は System One 統合と同じ方法でリクエストとレスポンスをマッピングします。
System One ページの [リクエストマッピング](../systemone.md#request-mapping) および [レスポンスマッピング](../systemone.md#response-mapping) を参照してください。

## オブザーバビリティ {#_observability}

Spring AI は、呼び出しを `decision` 操作として監視し、`gen_ai.system` キーとして `ollama` を設定します。
[ディシジョンモデルのオブザーバビリティ](../../../observability/index.md#_decision_model) を参照してください。

## サンプルコントローラー {#_sample_controller}

スターターは、クラスにインジェクトできる `DecisionModel` Bean を作成します。
以下は、これを使用して顧客メッセージを分類（トリアージ）するシンプルな `@RestController` の例です。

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

Spring Boot を使用しない場合は、`OllamaDecisionModel` を独自に設定できます。
Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに `spring-ai-ollama` 依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-ollama'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

このモデルには、同一の Ollama サーバーに対する 2 つのクライアントが必要です。

- モデルを pull するための `OllamaApi`
- ディシジョンを送信するための `SystemOneClient`

Ollama は API キーを必要としませんが、`SystemOneClient` はキーを要求するため、空でない任意の値を設定してください。

```java
OllamaApi ollamaApi = OllamaApi.builder().build();

SystemOneClient systemOneClient = SystemOneClient.builder()
    .baseUrl("http://localhost:11434")
    .apiKey("ollama")
    .build();

OllamaDecisionModel decisionModel = OllamaDecisionModel.builder()
    .ollamaApi(ollamaApi)
    .systemOneClient(systemOneClient)
    .decisionOptions(OllamaDecisionOptions.builder()
        .model("d1-omni:600m")
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

オプションでモデルが設定されていない場合、モデルは `d1-omni:600m` を使用します。

## サンプルコード {#_example_code}

`OllamaDecisionModelIT` テストには、Ollama ディシジョンモデルの使用方法に関する詳細な例が含まれています。