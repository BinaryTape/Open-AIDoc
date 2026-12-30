# Quixotic AI Decision Models

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) は、[Quixotic AI](https://qxotic.ai) プロジェクトによるピュア JVM 推論エンジンです。
API キーや外部サービスを必要とせず、[Decision Models](../../../models/decision.md) API を介して、アプリケーションの JVM 内で GGUF 決定モデル（Decision Model）を実行します。
決定モデルは、yes/no、いくつかのカテゴリのいずれか、またはスケール上のレベルなど、既知の候補結果セットから1つの結果を選択し、各結果の確からしさを提示します。

`JinferDecisionModel` は、テキストを生成することなく、モデルの1回のフォワードパス（forward pass）で呼び出しに含まれるすべての質問に回答します。

::: info
jinfer の Spring AI 統合は Quixotic AI プロジェクトによって管理されている外部モジュールであり、Spring AI リポジトリの一部ではありません。
そのアーティファクトは、`com.qxotic` グループ配下の Maven Central に公開されています。
最新の詳細については、[jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai) を参照してください。
:::

## 前提条件 {#_prerequisites}

- [Quixotic AI Chat](./chat.md#_prerequisites) と同じ Java 25、JVM フラグ、および Spring Boot の要件。
- クラスパス上の決定モデルファミリ：

  <table>
  <tbody>
  <tr>
  <td>

  モデル

  </td>
  <td>

  入力

  </td>
  <td>

  アーティファクト

  </td>
  </tr>
  <tr>
  <td>

  [Liquid AI d1](https://huggingface.co/LiquidAI/d1-2B-GGUF)

  </td>
  <td>

  テキスト、画像、動画

  </td>
  <td>

  `jinfer-lfm3`

  </td>
  </tr>
  <tr>
  <td>

  [Liquid AI d1-Omni](https://huggingface.co/LiquidAI/d1-Omni-2B-GGUF)

  </td>
  <td>

  テキスト、画像、動画、音声

  </td>
  <td>

  `jinfer-lfm3`

  </td>
  </tr>
  <tr>
  <td>

  [vLLM Semantic Router d3](https://huggingface.co/ggml-org/vllm-d3-mini-GGUF) (edge、lite、nano、mini)

  </td>
  <td>

  テキスト、画像

  </td>
  <td>

  `jinfer-qwen35`

  </td>
  </tr>
  </tbody>
  </table>

モデルは、ローカルの `.gguf` パス、または `LiquidAI/d1-2B-GGUF:Q8_0` などの[モデル参照](./chat.md#_model_references)として設定します。
モデル参照は、アプリケーションの起動時、またはモデルを手動でビルドする際にダウンロードされ、キャッシュされます。
API キーや外部サービスは不要です。

## 自動構成 {#_auto_configuration}

jinfer Spring Boot スターターと決定モデルファミリを追加します。
[Quixotic AI Chat](./chat.md#_auto_configuration) に示されているように、両方の BOM をインポートしてください。

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-lfm3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-lfm3'
}
```

:::

### 決定プロパティ {#decision-properties}

::: info
`spring.ai.model.decision` プロパティは、決定の自動構成を有効化および無効化します。

有効にするには、`spring.ai.model.decision=jinfer` を設定します。
埋め込み（embeddings）と同様に、`spring.ai.jinfer.decision.model` を設定するだけでは有効になりません。

無効にするには、`spring.ai.model.decision` を未設定のままにするか、`none` などの他の値に設定します。
:::

プレフィックス `spring.ai.jinfer.decision` は、jinfer 決定モデルを構成するためのプロパティプレフィックスです。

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

jinfer 決定モデルを有効にします。`jinfer` に設定します。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.model

</td>
<td>

**必須。** 決定モデルのローカル GGUF パスまたはモデル参照。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.companions.media

</td>
<td>

パスまたはモデル参照として指定された、モデルのマルチモーダルプロジェクター（`mmproj`）。画像、動画、および音声入力に必要です。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.context-capacity

</td>
<td>

入力とその質問を合わせた上限トークン数。メディア埋め込みの各行が1トークンとしてカウントされます。`0` を指定すると、4096、またはモデルの最大コンテキスト長の方が小さい場合はその長さが使用されます。`-1` を指定すると、モデルの最大コンテキスト長が使用されます。モデルの最大値を超える値を指定すると、起動時に失敗します。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.independent

</td>
<td>

呼び出しの各質問に対して、単独で質問されたかのように回答します。[1回の呼び出しでの複数の質問](#independent-questions) を参照してください。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

Liquid AI の d1 と画像・動画入力用プロジェクターの設定例は以下のようになります。

```yaml
spring:
  ai:
    model:
      decision: jinfer
    jinfer:
      decision:
        model: LiquidAI/d1-2B-GGUF:Q8_0
        companions:
          media: LiquidAI/d1-2B-GGUF/mmproj-d1-2B-F16.gguf
```

自動構成により、アプリケーションが独自の `DecisionModel` Bean を定義していない限り、`JinferDecisionModel` Bean が作成されます。
Spring はアプリケーションのシャットダウン時にこの Bean をクローズし、モデルの重みを解放します。
動画フレームのサンプリング方法を変更するには、`VideoSampler` Bean を宣言します。

## ランタイムオプション {#_runtime_options}

`JinferDecisionModel` にはオプションクラスがありません。
モデル、コンテキスト容量、および `independent` の設定は、モデルのビルド時に固定されます。

ポータブルな `DecisionOptions` は受け入れられますが、各 `JinferDecisionModel` は1つの GGUF ファイルにバインドされているため、ロードされたモデルと異なる `model` オプションを指定すると `UnsupportedOperationException` で失敗します。
ロードされたモデルの名前は、`d1-2B-Q8_0.gguf` のようなファイル名になります。

## 1回の呼び出しでの複数の質問 {#independent-questions}

デフォルトでは、呼び出しの質問は、モデルが複数の質問を受け取るようにトレーニングされた方法で処理されます。
d1 と d1-Omni は、呼び出しのすべての質問に対して入力を1回だけ読み取るため、質問ごとに1回呼び出すよりも数倍高速です。
その代わり、質問同士が互いに独立していないため、呼び出し内の他の質問によって回答が変動する可能性があります。

各質問に単独で質問されたかのように回答させるには、`spring.ai.jinfer.decision.independent=true` を設定するか、ビルダーで `independent(true)` を設定します。
d3 は複数の質問をまとめて読み取るようにはトレーニングされていないため、いずれの場合でも各質問に単独で回答します。

## サポートされている機能 {#_supported_features}

| 機能 | サポート状況 | 備考 |
| --- | --- | --- |
| テキスト入力 | はい |  |
| メディア付きテキスト | はい | d1 は画像と動画、d1-Omni はさらに音声、d3 は画像を読み取ります。`media` コンパニオンの設定が必要です。動画は `new Media(mimeType, uri)` 内で `file:` URI を使用してローカルファイルとして渡してください。インラインの動画バイト配列やリモート URL は失敗します。動画フレームは `ffmpeg` を使用してサンプリングされるため、`PATH` に含まれている必要があります。 |
| フィールド入力 | はい | フィールドは d1 がトレーニングされた形式である JSON としてモデルに送信されるため、順序を維持するために `LinkedHashMap` を使用してください。コンテンツパーツを保持するフィールドはそのテキストとして送信され、そのメディアが入力に追加されます。メディアのみを保持するフィールドは、`image` などのメディアの種類として送信されます。 |
| 会話入力 | はい | 会話は System One 統合の送信方法と同様に、`{"messages": […]}` トランスクリプトとして送信されます。ツール呼び出しとツール結果は送信されますが、推論（reasoning）は送信されません。メディアを保持するメッセージは `UnsupportedOperationException` で失敗するため、代わりに `content(…)` を使用してメディアを渡してください。 |
| 確率（Probabilities） | はい | 3種類の質問すべてに対応しています。 |
| 確信度（Confidence） | はい | 選択式（choice）およびスコア（score）回答用：最も可能性の高い選択肢またはレベルの確率。 |
| 拒絶（Refusals） | いいえ |  |
| レスポンス ID | いいえ | `response.getMetadata().getId()` は `null` になります。 |
| モデル名 | はい | ロードされた GGUF のファイル名。コードでロードした重みからビルドされたモデルの場合は `null`。 |
| トークン使用量 | はい | 入力トークンは呼び出しによって読み取られたトークンであり、メディア埋め込みの各行が1トークンとしてカウントされます。決定モデルはテキストを生成しないため、出力トークンは `0` になります。 |

`ChoiceAnswer` は最も可能性の高い選択肢を選択し、複数の選択肢が同等に確からしい場合は最初にリストされたものを選択します。
`ScoreAnswer` の `getValue()` は期待されるレベルであり、確率によって重み付けされた平均レベルです。

たとえば、顧客がメッセージと一緒に送信した写真について質問するには、次のようにします。

```java
Media photo = new Media(MimeTypeUtils.IMAGE_JPEG, new FileSystemResource("parcel.jpg"));

DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
    .content(TextPart.of("The parcel arrived like this. Can I get a refund?"),
            MediaPart.of(photo))
    .question("damaged", YesNoQuestion.of("Is the parcel damaged?"))
    .build());
```

## オブザーバビリティ {#_observability}

Spring AI は、呼び出しを `decision` 操作として観測し、`gen_ai.system` キーとして `jinfer` を、`gen_ai.request.model` キーとしてロードされた GGUF のファイル名を使用します。
自動構成では、アプリケーションの `ObservationRegistry` とオプションの `DecisionModelObservationConvention` Bean が使用されます。
モデルをご自身でビルドする場合は、ビルダーで `observationRegistry(…)` および `observationConvention(…)` を使用してこれらを渡します。
[決定モデルのオブザーバビリティ](../../../observability/index.md#_decision_model) を参照してください。

## 並行性とリソース {#_concurrency_and_resources}

`JinferDecisionModel` は一度に1つの呼び出しを処理します。並行呼び出しは公平なキュー（fair queue）で待機します。
並列で呼び出す場合は、複数のインスタンスをビルドしてください。
インスタンス間で重みを共有するには、`Models.loadDecisionModel(path, arena, companions)` を使用してコード側で管理するアリーナ（arena）にモデルを一度ロードし、各インスタンスを `model(loaded)` でビルドします。
アリーナをクローズする前にインスタンスをクローズしてください。

`close()` は進行中の呼び出しが終了するのを待ってから、モデルの状態とインスタンスがロードした重みを解放します。
クローズ後の呼び出しは `IllegalStateException` で失敗します。

## サンプルコントローラー {#_sample_controller}

スターターは、クラスにインジェクトできる `DecisionModel` Bean を作成します。
以下は、顧客のメッセージを分類するためにそれを使用するシンプルな `@RestController` です。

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

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用せずに jinfer を使用するには、スターターを `com.qxotic:jinfer-spring-ai` に置き換え、BOM とモデルファミリを維持します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-lfm3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai'
    implementation 'com.qxotic:jinfer-lfm3'
}
```

:::

次に、モデルをビルドします。

```java
try (var decisionModel = JinferDecisionModel.builder()
        // または .modelPath(Path.of("d1-2B-Q8_0.gguf"))
        .model("LiquidAI/d1-2B-GGUF:Q8_0")
        // 画像および動画用のプロジェクター
        .companion("media", "LiquidAI/d1-2B-GGUF/mmproj-d1-2B-F16.gguf")
        .build()) {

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
```

モデルを手動でビルドする場合、そのライフサイクルはアプリケーションが所有します。try-with-resources を使用するか、シャットダウン時にクローズしてください。
ローカルのコンパニオンファイルは、`companionPath(capability, path)` で設定します。

## 関連ページ {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI Embeddings and Reranking](./embeddings.md)
- [Decision Model API](../../../models/decision.md)