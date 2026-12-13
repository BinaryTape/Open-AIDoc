# System One 決定モデル

Spring AI は、[決定モデル（Decision Models）](./decision.md) API を通じて System One プロトコルをサポートしています。
決定モデルは、yes/no、少数のカテゴリのいずれか、尺度上のレベルなど、既知の候補結果のセットから1つの結果を選択し、各結果の確からしさを提示します。

System One は、[TypeSafe](https://www.typesafe.ai) の決定モデルの `POST /v1/systemone` プロトコルです。
[Laya](https://github.com/NandhaKishorM/laya)、[llmman](https://llmmanorg.github.io/)、および [Ollama](https://ollama.com) もこれをサポートしているため、1つの実装でこれら4つすべてと連携できます。
`SystemOneDecisionModel` は、`spring-ai-systemone` モジュールに含まれるプロトコルのクライアントである `SystemOneClient` をベースに構築されています。

## 前提条件 {#_prerequisites}

1. System One サーバー。例:

   - TypeSafe: [typesafe.ai](https://www.typesafe.ai) でアカウントと API キーを作成します。
   - `d1-omni:600m` などの決定モデルを備えた Ollama 0.35 以降。
     Ollama 0.40.4 以降を推奨します。
   - `laya-serve` を備えた Laya。
   - `llmman serve` を備えた llmman 0.1.497 以降。

2. [自動設定](#auto-configuration)で説明されている `spring-ai-starter-model-systemone` 依存関係、または[手動設定](#manual-configuration)用の `spring-ai-systemone` 依存関係。

## 自動設定 {#auto-configuration}

Spring AI は、System One 決定モデル向けの Spring Boot 自動設定（Auto-configuration）を提供します。
有効にするには、Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに以下の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-systemone</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-systemone'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

自動設定により、`SystemOneClient` と、その上位にある `SystemOneDecisionModel` が作成されます。
どちらも通常の Bean です。`listModels()` を呼び出すにはクライアントをインジェクションし、いずれかの型の独自の Bean を定義して自動設定されたものを置き換えることができます。

アプリケーションで決定モデルを使用しない場合は、[決定プロパティ](#decision-properties)で説明されているように、`spring.ai.model.decision=none` を設定してその自動設定を無効にします。

### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.systemone` は、System One サーバーへの接続を設定するためのプロパティプレフィックスです。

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

spring.ai.systemone.api-key

</td>
<td>

API キー。
自動設定されるクライアントに必須であり、これがないとクライアントは作成されません。
独自の `SystemOneClient` Bean、または独自のクライアントを持つ `SystemOneDecisionModel` Bean を定義する場合は不要です。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.base-url

</td>
<td>

API ルート。
Laya、llmman、またはプロトコルの他のサーバーを指定します。

</td>
<td>

`https://api.typesafe.ai`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.timeout

</td>
<td>

各試行の読み取りタイムアウト。
未設定の場合、アプリケーションの `spring.http.clients.read-timeout` が適用されるか、クライアントが独自のトランスポートを構築する場合は `10s` が適用されます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.max-retries

</td>
<td>

初回試行後のリトライ回数。
`0` を指定するとリトライが無効になります。

</td>
<td>

`2`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.initial-backoff

</td>
<td>

初回の待機時間。以降のリトライごとに2倍になります。

</td>
<td>

`500ms`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.max-backoff

</td>
<td>

単一の待機時間の上限。

</td>
<td>

`5s`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.timeout

</td>
<td>

初回試行からこの時間が経過した後は、それ以降の試行は開始されません。

</td>
<td>

`30s`

</td>
</tr>
</tbody>
</table>

クライアントは、アプリケーションに `RestClient.Builder` が存在する場合、それを通じてリクエストを送信するため、`RestClientCustomizer` Bean や、接続タイムアウト、リダイレクト、SSL バンドルなどの `spring.http.clients` の設定が適用されます。
`spring.ai.systemone.timeout` を設定すると、クライアントのリクエストファクトリは、その読み取りタイムアウトを使用して、アプリケーションの `ClientHttpRequestFactoryBuilder` および `spring.http.clients` の設定から再構築されます。
これにより、`RestClientCustomizer` が設定したリクエストファクトリが置き換えられるため、その場合はこのプロパティを設定せずに、独自のファクトリでタイムアウトを設定してください。
リトライは、接続障害、リクエストタイムアウト、レート制限、サーバーエラーに対応し、レート制限時にはサーバーが要求する時間だけ待機します。
他のモデルの `spring.ai.retry` プロパティは、このクライアントには適用されません。

### 決定プロパティ {#decision-properties}

::: info
`spring.ai.model.decision` プロパティは、決定モデルの自動設定を有効化および無効化します。

有効にするには、`spring.ai.model.decision=systemone` を設定します（これがデフォルトです）。

無効にするには、`spring.ai.model.decision=none`、または `systemone` 以外の値を設定します。
:::

プレフィックス `spring.ai.systemone.decision` は、System One 決定モデルを設定するためのプロパティプレフィックスです。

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

System One 決定モデルを有効にします。

</td>
<td>

`systemone`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.decision.model

</td>
<td>

モデル名またはエイリアス。
未設定の場合、`SystemOneClient` のデフォルトモデルが適用されます。自動設定されたクライアントの場合は `jev-latest`、独自に定義したクライアント Bean の場合は `defaultModel(…)` となります。
Ollama、Laya、llmman には `jev-latest` が存在しないため、これらを指定する場合は設定してください。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.decision.provider

</td>
<td>

オブザベーション（observation）に記録されるプロバイダー名（`laya` や `llmman` など）。

</td>
<td>

`systemone`

</td>
</tr>
</tbody>
</table>

::: info
Ollama または OpenAI のスターターもクラスパス上にある場合、デフォルトでそれぞれが独自の決定モデルを自動設定します。
`spring.ai.model.decision` で1つを選択するか、インジェクションポイントを修飾（qualify）してください。
:::

::: tip
`DecisionPrompt` の[ランタイムオプション](#decision-options)を使用して、1回の呼び出しごとにモデルを変更できます。
:::

## 手動設定 {#manual-configuration}

スターターを使用しない場合は、`SystemOneDecisionModel` を手動で設定します。
Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに `spring-ai-systemone` 依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-systemone</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-systemone'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

`SystemOneClient` は接続設定（ベース URL、API キー、デフォルトモデル、構築するトランスポートのタイムアウト、リトライポリシー）を保持します。
モデルはクライアントを受け取り、オプションでデフォルトのオプションやオブザベーション用のプロバイダー名を受け取ります。

```java
SystemOneClient client = SystemOneClient.builder()
    .apiKey(System.getenv("SYSTEMONE_API_KEY"))
    .defaultModel("jev-latest")
    .timeout(Duration.ofSeconds(10))
    .build();

SystemOneDecisionModel decisionModel = SystemOneDecisionModel.builder(client).build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

API キーは必須です。
ベース URL のデフォルトは `https://api.typesafe.ai` であり、デフォルトモデルは `jev-latest` です。

| ビルダーメソッド | 説明 | デフォルト値 |
| --- | --- | --- |
| `options(SystemOneDecisionOptions)` | デフォルトのオプション。モデルが設定されていない場合、クライアントのデフォルトモデルが使用されます。 | クライアントのデフォルトモデル |
| `provider(String)` | オブザベーション用のプロバイダー名。クライアントが Ollama、Laya、llmman のいずれかを指している場合は、`ollama`、`laya`、`llmman` などになります。 | `systemone` |
| `observationRegistry(ObservationRegistry)` | 呼び出しをオブザーブするレジストリ。 | `ObservationRegistry.NOOP` |
| `observationConvention(DecisionModelObservationConvention)` | オブザベーションが従う規約。 | デフォルトの規約 |

## バックエンド {#backends}

すべてのバックエンドは同じプロトコルを使用します。
違いは、クライアントが指す接続先と、レスポンスから省略される情報にあります。

| バックエンド | クライアント | モデル | 相違点 |
| --- | --- | --- | --- |
| TypeSafe Jev | `baseUrl`: `https://api.typesafe.ai`（デフォルト）、および独自の API キー | `jev-latest`（デフォルト）、または別の `SystemOneModel` エイリアス | リファレンス実装。リクエスト ID をレポートし、それがレスポンス ID になります。 |
| Ollama 0.35+ | `baseUrl`: `http://localhost:11434`、および空でない任意の API キー（`ollama` など） | プルしたモデル（`d1-omni:600m` など）。Ollama には `jev-latest` がないため、`defaultModel(…)` を設定してください。 | リクエスト ID はありません。テキストのない yes/no 質問を拒否します。フィールドの順序が変わると異なる回答をする場合があります。初回呼び出し時にモデルをロードするため、その呼び出しには長めのタイムアウトを設定してください。 |
| Laya 0.3.7+ | `laya-serve` の `baseUrl`（`http://localhost:8002` など）、および設定されている場合はその `LAYA_API_KEY` | Laya のチェックポイント名（`english` など）。Laya は他の名前を自動的にルーティングします。 | リクエスト ID はありません。出力トークンは常に `0` です。一度に1つのリクエストを処理します。 |
| llmman 0.1.497+ | `baseUrl`: `http://127.0.0.1:17434`（`llmman serve` のデフォルト）、および設定されている場合はその `LLMMAN_API_KEYS` のいずれか。それ以外の場合は空でない任意の API キー（`llmman` など） | ローカルの GGUF モデル（`gemma4` など）。llmman には `jev-latest` がないため、`defaultModel(…)` を設定してください。 | リクエスト ID はありません。出力トークンは常に `0` です。 |

::: tip
Ollama の場合、[`OllamaDecisionModel`](./ollama-decision.md) は同じプロトコルを使用し、Spring Boot 自動設定とモデルのプル機能を追加します。
:::

バックエンドごとに異なるモデルが使用されるため、回答も異なります。
あるバックエンドから別のバックエンドに移行する場合は、閾値を再度確認してください。

オブザベーションでバックエンドを区別できるように、プロバイダー名を設定します。

```java
SystemOneClient ollama = SystemOneClient.builder()
    .baseUrl("http://localhost:11434")
    .apiKey("ollama")
    .defaultModel("d1-omni:600m")
    .timeout(Duration.ofSeconds(60))
    .retryTemplate(SystemOneRetryUtils.noRetryTemplate())
    .build();

SystemOneDecisionModel decisionModel = SystemOneDecisionModel.builder(ollama)
    .provider("ollama")
    .build();
```

## ランタイムオプション {#decision-options}

`SystemOneDecisionOptions` はモデル名を保持します。これは、プロトコルが各リクエストで受け取る唯一の設定です。
プロンプトにオプションを設定することで、1回の呼び出しごとにこれを変更できます。

```java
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
    .options(SystemOneDecisionOptions.builder()
        .model("jev-preview")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

ポータブルな `DecisionOptions` も機能します。
タイムアウト、リトライポリシー、ヘッダーは `SystemOneClient` の設定であり、すべての呼び出しに適用されます。

## サポートされている機能 {#_supported_features}

| 機能 | サポート状況 | 備考 |
| --- | --- | --- |
| テキスト入力 | はい |  |
| 画像を含むテキスト | いいえ | System One はテキストのみを判定するため、入力に画像が含まれていると呼び出しは失敗します。 |
| フィールド入力 | はい | フィールドの順序を保持するために `LinkedHashMap` を使用してください。 |
| 会話入力 | はい | ツール呼び出しとツール結果は送信されますが、推論（reasoning）は送信されません。 |
| 確率 | はい | 3種類の質問すべてに対応しています。 |
| 信頼度 (Confidence) | はい | choice および score の回答に対応。信頼度 `0` は、サーバーが何もレポートしなかったことを意味する場合があります。 |
| 拒否 (Refusals) | いいえ |  |
| レスポンス ID | バックエンドに依存 | TypeSafe Jev のみがレポートします。[バックエンド](#backends)を参照してください。 |

## リクエストのマッピング {#request-mapping}

各質問は、質問の名前の下で、リクエストの `questions` の1つのエントリになります。

| Spring AI の質問 | System One の質問 | 備考 |
| --- | --- | --- |
| `YesNoQuestion` | `noul` | 設定されている場合、`whenYes` と `whenNo` は `true` および `false` の基準として送信されます。 |
| `ChoiceQuestion` | `choice` | 各選択肢は、オプションの名前とその説明（または `null`）を持つ基準になります。 |
| `ScoreQuestion` | `score` | 最低から最高まで、各レベルが基準になります。ラベル、または説明がある場合は `{"label", "description"}` オブジェクトになります。 |

入力はリクエストの `state` になります。

- `DecisionInput.text(…)`、またはテキストパートのみで構成される入力の場合: 文字列としてのテキスト。
- `DecisionInput.fields(…)` の場合: マップの順序通りのフィールドを持つ JSON オブジェクト。
  コンテンツパートを保持するフィールドは、そのテキストになります。
- `DecisionInput.conversation(…)` の場合: 送信するコンテンツを持つメッセージごとに1つのエントリを含む `{"messages": […]}` オブジェクト。
  各エントリには、メッセージの `role`、`content` としてのテキスト、`tool_calls` としてのツール呼び出し、`tool_results` としてのツール結果が含まれます。
  ツール呼び出しの引数が JSON の場合は、ネストされたオブジェクトとして送信されます。

System One はテキストのみを判定します。
入力内のどこかに `MediaPart` があると、呼び出しは失敗します。
会話では、メッセージの推論パートと不明なパートは送信されません。
推論のみのメッセージなど、送信するものが残っていないメッセージは除外されます。

## レスポンスのマッピング {#response-mapping}

`noul` の回答は `YesNoAnswer` になります。
`choice` の回答は、各オプションの確率と信頼度を含む `ChoiceAnswer` になります。
`score` の回答は、各レベルの確率と信頼度を含む `ScoreAnswer` になります。

Spring AI は、プロンプトと照らし合わせて回答を検証します。
プロンプトで尋ねられていない質問に対する回答や、誤った種類の回答があると、呼び出しは失敗します。
クライアントが認識しない種類の回答があっても、呼び出しは失敗します。

サーバーが信頼度を送信しない場合、クライアントは信頼度 `0` をレポートするため、信頼度 `0` は信頼度情報がないことを意味する場合があります。

回答したモデルとトークン使用量は、レスポンスボディから取得されます。
サーバーが `x-typesafe-request-id` ヘッダーでリクエスト ID を送信すると、Spring AI はそれをレスポンスの ID として記録します。
これは `response.getMetadata().getId()` および `gen_ai.response.id` オブザベーションキーから取得できます。
Ollama、Laya、llmman はリクエスト ID を送信しないため、ID は `null` になり、オブザベーションにそのようなキーは含まれません。

エラーは、[低レベル SystemOneClient](#low-level-api) にリストされている `SystemOneBadRequestException` や `SystemOneRateLimitException` など、`SystemOneException` 階層の例外として発生します。
これらはクライアントの `RetryTemplate` のリトライ後にスローされます。デフォルトでは接続障害、リクエストタイムアウト、レート制限、サーバーエラーを2回リトライし、レート制限時にはサーバーが要求する時間だけ待機します。
デフォルトのポリシー、および独自のポリシーで使用すべき述語（predicate）とラッパーについては、`SystemOneRetryUtils` を参照してください。

## 低レベル SystemOneClient {#low-level-api}

`SystemOneClient` は、決定モデルが構築されている基盤となる `/v1/systemone` プロトコルのクライアントです。
スターターを使用すると通常の Bean になり、通常は `SystemOneDecisionModel` 経由で使用することが推奨されます。
サーバーのモデル一覧を取得したい場合や、プロトコルのリクエストをそのまま送信したい場合に、クライアント自体を直接利用してください。

### ビルダー {#_builder}

| ビルダーメソッド | 説明 | デフォルト値 |
| --- | --- | --- |
| `apiKey(String)` | ベアラートークンとして送信される API キー。`systemOneApi` がトランスポートを提供しない限り必須です。 | - |
| `apiKey(Supplier<String>)` | リクエストごとに参照されるため、クライアントを再構築することなく、ローテーションされたキーを反映できます。 | - |
| `baseUrl(String)` | API ルート。 | `https://api.typesafe.ai` |
| `defaultModel(String)` | モデルが指定されていないリクエストに適用されるモデル。 | `jev-latest` |
| `timeout(Duration)` | クライアントが構築するトランスポートの読み取りタイムアウト。トランスポートを独自に提供する場合は適用されません。 | `10s` |
| `retryTemplate(RetryTemplate)` | 一時的な障害をどのようにリトライするか。デフォルトのポリシーおよび独自のポリシーを構成する要素については、`SystemOneRetryUtils` を参照してください。 | `SystemOneRetryUtils.defaultRetryTemplate()` |
| `headers(HttpHeaders)` | すべてのリクエストで送信されるヘッダー。2回呼び出すと両方のセットが送信されます。`Authorization`、`Content-Type`、および `Accept` は、カスタムヘッダーの後にクライアントによって設定されます。 | なし |
| `restClientBuilder(RestClient.Builder)` | HTTP クライアントの派生元となるビルダー。変更されるのではなく複製（クローン）されるため、インターセプターやオブザーバビリティの制御を維持できます。 | クライアントが独自に構築 |
| `systemOneApi(SystemOneApi)` | 他のすべてのトランスポート設定に代わる、完全に組み立てられたトランスポート。 | - |

クライアントはイミュータブル（不変）であり、スレッド間で安全に共有できます。

### リクエストの送信 {#_sending_a_request}

`systemOne` メソッドは、状態（state）をテキスト、マップ、リスト、または `JsonContent` として受け取り、質問をマップとして受け取ります。
`SystemOneRequest.builder()` で構築されたリクエストでは、1回の呼び出しに対してモデルを指定することもできます。

```java
SystemOneResponse response = client.systemOne(SystemOneRequest.builder()
    .state(JsonContent.object("message", "Help! My payouts have been failing for 3 days."))
    .model("jev-preview")
    .question("is_urgent", Noul.of("Does this convey urgency?"))
    .question("department", Choice.builder()
        .instructions("Which team should handle this?")
        .option("billing", "Payments, invoicing, refunds")
        .option("technical", "Bugs, outages, integrations")
        .build())
    .build());
```

サーバーは送信された順序で状態、質問、基準を読み取ります。順序が異なると回答が変わる可能性があります。
`Map.of(…)` には順序がないため、複数のキーを持つコンテンツを構築する場合は、`JsonContent.object(…)`、ビルダーの `question(…)` 呼び出し、または `LinkedHashMap` を使用してください。

### 回答の読み取り {#_reading_the_answers}

```java
double urgency = response.noulValue("is_urgent");
String department = response.choiceValue("department");

ChoiceAnswer choice = response.choice("department");
choice.confidence();
choice.probabilityOf("billing");
choice.optionsAbove(0.1); // 閾値を超えるオプション（可能性の高い順）

response.usage().inputTokens();
response.requestId(); // 問題を報告する際に引用してください
```

別の種類の回答を要求すると `SystemOneAnswerTypeException` がスローされ、レスポンスに含まれていない名前を要求すると `SystemOneMissingAnswerException` がスローされます。
どちらの例外にも、要求した名前とレスポンスに含まれている内容が示されます。

### モデルの一覧表示 {#_listing_the_models}

```java
for (ModelMetadata model : client.listModels()) {
    System.out.printf("%s: %s (%s)%n", model.name(), model.description(), model.releaseDate());
}
```

ホスト型サービスのエイリアスは `SystemOneModel` にあります。
レスポンスにはエイリアスが解決されたモデルがレポートされるため、`jev-latest` に対するリクエストには固定バージョンが返されます。

### エラー {#_errors}

クライアントのすべての障害は、リトライ後にスローされる `SystemOneException` です。

| 例外 | 発生条件 |
| --- | --- |
| `SystemOneApiException` | HTTP エラーレスポンス。`status()`、生の `body()`、`requestId()`、およびパースされた `errorDetail()` を保持します。 |
| `SystemOneBadRequestException`, `SystemOneAuthenticationException`, `SystemOnePermissionDeniedException`, `SystemOneNotFoundException`, `SystemOneUnprocessableEntityException` | 400、401、403、404、または 422 レスポンス。 |
| `SystemOneRateLimitException` | 429 レスポンス。`retryAfter()` はサーバーが要求する待機時間を保持し、デフォルトのリトライポリシーはこれを尊重します。 |
| `SystemOneInternalServerException` | 5xx レスポンス。`SystemOneOverloadedException` は、ホスト型サービスの非標準の 529 です。 |
| `SystemOneApiConnectionException` | HTTP レスポンスがまったく返されない場合。試行がタイムアウトした場合は `SystemOneApiTimeoutException`。 |
| `SystemOneApiResponseValidationException` | 空のボディや回答がないなど、クライアントが必要とする情報が欠落している正常レスポンス。 |
| `SystemOneAnswerTypeException`, `SystemOneMissingAnswerException` | 別の種類の回答を読み取ろうとした場合、またはレスポンスに含まれていない回答を読み取ろうとした場合にクライアント側で発生します。 |

## オブザーバビリティ {#_observability}

Spring AI は、設定されたプロバイダー名を `gen_ai.system` キーとして、呼び出しを `decision` 操作としてオブザーブします。
[決定モデルのオブザーバビリティ](../../observability/index.md#_decision_model)を参照してください。

## サンプルコード {#_example_code}

`SystemOneDecisionModelIT` テストは、環境変数 `SYSTEMONE_BASE_URL`、`SYSTEMONE_API_KEY`、`SYSTEMONE_MODEL` が指すサーバーに対して実行されます。
このテストでは、3種類の質問、ならびにフィールドおよび会話の入力方法を示しています。