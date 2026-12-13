# Ollamaディシジョンモデル

[Ollama](https://ollama.com/)を使用すると、自身のマシン上でディシジョンモデル（決定モデル）を実行し、[Decision Models](./decision.md) APIを介して利用できます。
ディシジョンモデルは、yes/no、少数のカテゴリのいずれか、または評価尺度上のレベルなど、既知の可能な結果のセットから1つの結果を選択し、各結果の確からしさを返します。

`OllamaDecisionModel`は、[`spring-ai-systemone`](./systemone-decision.md)モジュールの`SystemOneClient`を介して、Ollamaの[decision](https://docs.ollama.com/capabilities/decision)エンドポイントである`/v1/systemone`を使用します。
このエンドポイントはチャットとは分離されており、`decision`機能を備えたモデルのみが使用できます。

## 前提条件 {#_prerequisites}

以下のように、Ollamaインスタンスへのアクセスが必要です。

- 自身のマシンに[Ollamaをダウンロードしてインストール](https://ollama.com/download)する。
- [TestcontainersでOllamaを実行](../testcontainers.md)する。

decisionエンドポイントには、最近のバージョンのOllamaが必要です。
Ollama 0.40.4以降を推奨します。

使用するディシジョンモデルをOllamaモデルライブラリからプルします。

```shellscript
ollama pull d1-omni:600m
```

モデルがディシジョンをサポートしていることを確認するには、`ollama show <model-name>`を実行します。capabilitiesに`decision`が含まれているはずです。

Spring AIは、[モデルの自動プル](#auto-pulling-models)で説明されているように、起動時にモデルを自動的にプルすることもできます。

## 自動設定 {#_auto_configuration}

Spring AIは、Ollamaディシジョンモデル向けのSpring Boot自動設定（Auto-configuration）を提供します。
有効にするには、Mavenの`pom.xml`またはGradleの`build.gradle`ビルドファイルに以下の依存関係を追加します。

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
ビルドファイルへのSpring AI BOMの追加については、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

スターターには、ディシジョンモデルが必要とする`spring-ai-systemone`モジュールが含まれています。
アプリケーションでディシジョンモデルを使用しない場合は、[ディシジョンプロパティ](#decision-properties)で説明されているように、`spring.ai.model.decision=none`を設定して自動設定を無効化してください。

### 接続プロパティ {#_connection_properties}

プレフィックス`spring.ai.ollama`は、Ollamaへの接続を設定するためのプロパティプレフィックスです。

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

OllamaサーバーのベースURL。

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

ディシジョンモデルは、チャットモデルや埋め込みモデルと同じOllamaサーバーにリクエストを送信します。
OllamaはAPIキーを必要としないため、自動設定によって`SystemOneClient`にプレースホルダーのキーが設定されます。

以下のプロパティは、Ollamaの初期化および[モデルの自動プル](#auto-pulling-models)を設定します。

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

起動時にモデルをプルするかどうか、およびその方法。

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

モデルがプルされるのを待機する時間。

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

モデルをプルする際の最大リトライ回数。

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

初期化処理にディシジョンモデルを含めるかどうか。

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

`spring.ai.ollama.decision.model`で設定されたモデルに加えて、追加でプルするディシジョンモデル。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### ディシジョンプロパティ {#decision-properties}

::: info
`spring.ai.model.decision`プロパティは、ディシジョンの自動設定を有効化および無効化します。

有効にするには、`spring.ai.model.decision=ollama`を設定します（これがデフォルトです）。

無効にするには、`spring.ai.model.decision=none`、または`ollama`以外の値を設定します。
:::

プレフィックス`spring.ai.ollama.decision`は、Ollamaディシジョンモデルを設定するためのプロパティプレフィックスです。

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

Ollamaディシジョンモデルを有効にします。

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
`DecisionPrompt`の[ランタイムオプション](#decision-options)を使用することで、1回の呼び出しに対して`spring.ai.ollama.decision.model`プロパティを変更できます。
:::

## ランタイムオプション {#decision-options}

`OllamaDecisionOptions`は、ディシジョン呼び出しの設定を保持します。
起動時、モデルは`spring.ai.ollama.decision`プロパティの設定を使用します。
プロンプトにオプションを設定することで、1回の呼び出しに対してそれらを変更できます。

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

設定項目はモデル名のみであるため、ポータブルな`DecisionOptions`も利用可能です。

::: tip
`d1-omni:600m`などの小規模なディシジョンモデルは、選択肢の説明に大きく依存します。
`topic`の選択肢のように、各選択肢が対応する状況を記述してください。
:::

## モデルの自動プル {#auto-pulling-models}

Spring AIは、Ollamaインスタンスにモデルが存在しない場合に、モデルを自動的にプルできます。
ストラテジー、タイムアウト、最大リトライ回数は、[チャットモデル](../chat/ollama-chat.md#auto-pulling-models)と同じです。

ランタイムで選択するモデルなど、起動時に追加のディシジョンモデルをプルできます。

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

プルストラテジーを他の種類のモデルにのみ適用するには、初期化処理からディシジョンモデルを除外します。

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
モデルのダウンロードには長い時間がかかる場合があるため、本番環境での自動プルは推奨されません。
代わりに、必要なモデルを事前にダウンロードしてください。
:::

## サポートされている機能 {#_supported_features}

| 機能 | サポート状況 | 備考 |
| --- | --- | --- |
| テキスト入力 | Yes |  |
| 画像付きテキスト | No | Ollamaはテキストのみを判定するため、入力に画像が含まれていると呼び出しは失敗します。 |
| フィールド入力 | Yes | フィールドの順序が変わるとモデルの回答が変わる可能性があるため、`LinkedHashMap`を使用してください。 |
| 会話入力 | Yes | ツール呼び出しとツール結果は送信されますが、reasoning（推論）は送信されません。 |
| 確率（Probabilities） | Yes | 3種類すべての質問で対応しています。 |
| 信頼度（Confidence） | Yes | choiceおよびscoreの回答に対応しています。信頼度が`0`の場合、サーバーが何も返さなかったことを意味する場合があります。 |
| 拒絶（Refusals） | No |  |
| レスポンスID | No | `response.getMetadata().getId()`は`null`になります。 |

## リクエストとレスポンスのマッピング {#_request_and_response_mapping}

OllamaはSystem Oneプロトコルを提供しており、`OllamaDecisionModel`はSystem One統合と同じ方法でリクエストとレスポンスをマッピングします。
System Oneのドキュメントの[リクエストのマッピング](./systemone-decision.md#request-mapping)および[レスポンスのマッピング](./systemone-decision.md#response-mapping)を参照してください。

## オブザーバビリティ {#_observability}

Spring AIは、呼び出しを`gen_ai.system`キーが`ollama`である`decision`操作として監視します。
[ディシジョンモデルのオブザーバビリティ](../../observability/index.md#_decision_model)を参照してください。

## コントローラーのサンプル {#_sample_controller}

スターターは、クラスにインジェクションできる`DecisionModel` Beanを作成します。
以下は、これを使用して顧客メッセージを分類するシンプルな`@RestController`です。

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

Spring Bootを使用しない場合は、`OllamaDecisionModel`を独自に構成できます。
Mavenの`pom.xml`またはGradleの`build.gradle`ビルドファイルに`spring-ai-ollama`依存関係を追加します。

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
ビルドファイルへのSpring AI BOMの追加については、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

モデルには、同じOllamaサーバーに対する2つのクライアントが必要です。

- モデルをプルするための`OllamaApi`
- ディシジョンを送信するための`SystemOneClient`

OllamaはAPIキーを必要としませんが、`SystemOneClient`にはキーが必要となるため、空ではない任意の値を設定してください。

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

オプションでモデルが設定されていない場合、モデルは`d1-omni:600m`を使用します。

## サンプルコード {#_example_code}

`OllamaDecisionModelIT`テストには、Ollamaディシジョンモデルの使用方法に関する追加のサンプルが含まれています。