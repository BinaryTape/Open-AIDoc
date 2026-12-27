# System One デシジョンモデル

Spring AI は、[デシジョンモデル（Decision Models）](../../models/decision.md) API を通じて System One プロトコルをサポートしています。
デシジョンモデルは、yes/no、少数のカテゴリのいずれか、またはスケール上のレベルなど、既知の可能な結果のセットから 1 つの結果を選択し、各結果がどれくらい尤もらしいかを示します。

System One は、[TypeSafe](https://www.typesafe.ai) のデシジョンモデルの `POST /v1/systemone` プロトコルです。
[Laya](https://github.com/NandhaKishorM/laya)、[llmman](https://llmmanorg.github.io/)、および [Ollama](https://ollama.com) もこれを提供しているため、1 つの実装でこれら 4 つすべてに対応できます。
`SystemOneDecisionModel` は、`spring-ai-systemone` モジュールで提供されるプロトコルのクライアントである `SystemOneClient` 上に構築されています。

## 前提条件 {#_prerequisites}

1. 以下のような System One サーバー：

   - TypeSafe: [typesafe.ai](https://www.typesafe.ai) でアカウントと API キーを作成します。
   - Ollama 0.35 以降（`d1-omni:600m` などのデシジョンモデルを含む）。
     Ollama 0.40.4 以降を推奨します。
   - Laya（`laya-serve` を使用）。
   - llmman 0.1.497 以降（`llmman serve` を使用）。

2. [自動設定](#auto-configuration)で説明されている `spring-ai-starter-model-systemone` 依存関係、または[手動設定](#manual-configuration)用の `spring-ai-systemone` 依存関係。

## 自動設定 {#auto-configuration}

Spring AI は、System One デシジョンモデル向けの Spring Boot 自動設定（Auto-configuration）を提供します。
これを有効にするには、Maven の `pom.xml` または Gradle の `build.gradle` ビルドファイルに以下の依存関係を追加します。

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
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

この自動設定により、`SystemOneClient` とそれをラップする `SystemOneDecisionModel` が作成されます。
どちらも通常の Bean です。`listModels()` を呼び出すためにクライアントをインジェクションしたり、自動設定されたものを置き換えるためにいずれかのタイプの独自の Bean を定義したりできます。

アプリケーションでデシジョンモデルを使用しない場合は、[デシジョンプロパティ](#decision-properties)で説明されているように、`spring.ai.model.decision=none` を設定してその自動設定を無効にします。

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
自動設定されるクライアントには必須であり、これがないと作成されません。
独自の `SystemOneClient` Bean、または独自のクライアントを使用する `SystemOneDecisionModel` Bean を定義する場合は不要です。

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
Laya、llmman、またはこのプロトコルに対応する別のサーバーを指定します。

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

各試行の読み取りタイムアウト（Read timeout）。
設定しない場合、アプリケーションの `spring.http.clients.read-timeout` が適用されるか、クライアントが独自のトランスポートを構築する場合は `10s` が適用されます。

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

最初の試行後のリトライ回数。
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

最初の待機時間。以降のリトライごとに 2 倍になります。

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

1 回の待機時間の上限。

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

最初の試行からこの時間が経過した後は、それ以上の試行は開始されません。

</td>
<td>

`30s`

</td>
</tr>
</tbody>
</table>

クライアントは、アプリケーションに `RestClient.Builder` が存在する場合、それを通じてリクエストを送信するため、`RestClientCustomizer` Bean や、接続タイムアウト、リダイレクト、SSL バンドルなどの `spring.http.clients` 設定が適用されます。
`spring.ai.systemone.timeout` を設定すると、クライアントのリクエストファクトリは、その読み取りタイムアウトを使用して、アプリケーションの `ClientHttpRequestFactoryBuilder` および `spring.http.clients` 設定から再構築されます。
これにより、`RestClientCustomizer` が設定したリクエストファクトリが置き換えられるため、その場合はこのプロパティを設定せず、独自のファクトリでタイムアウトを設定してください。
リトライは、接続エラー、リクエストタイムアウト、レート制限、サーバーエラーを対象とし、レート制限が発生した場合はサーバーが要求する時間だけ待機します。
他のモデルの `spring.ai.retry` プロパティは、このクライアントには適用されません。

### デシジョンプロパティ {#decision-properties}

::: info
`spring.ai.model.decision` プロパティは、デシジョンの自動設定を有効または無効にします。

有効にするには、`spring.ai.model.decision=systemone` を設定します（これがデフォルトです）。

無効にするには、`spring.ai.model.decision=none`、または `systemone` 以外の値を設定します。
:::

プレフィックス `spring.ai.systemone.decision` は、System One デシジョンモデルを設定するためのプロパティプレフィックスです。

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

System One デシジョンモデルを有効にします。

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
設定しない場合、`SystemOneClient` のデフォルトモデルが適用されます。自動設定されたクライアントの場合は `jev-latest`、定義したクライアント Bean の場合は `defaultModel(…)` となります。
Ollama、Laya、llmman には `jev-latest` がないため、それらのいずれかを指定する場合はこれを設定してください。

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

オブザーバビリティ（Observations）に記録されるプロバイダー名（`laya` や `llmman` など）。

</td>
<td>

`systemone`

</td>
</tr>
</tbody>
</table>

::: info
クラスパス上に Ollama または OpenAI のスターターも存在する場合、それぞれがデフォルトで独自のデシジョンモデルを自動設定します。
`spring.ai.model.decision` でいずれかを選択するか、インジェクションポイントを修飾（Qualify）してください。
:::

::: tip
`DecisionPrompt` の[ランタイムオプション](#decision-options)を使用して、1 回の呼び出しに対してモデルを変更できます。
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
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

`SystemOneClient` は接続設定（ベース URL、API キー、デフォルトモデル、構築するトランスポートのタイムアウト、リトライポリシー）を保持します。
モデルはクライアントを受け取り、オプションでデフォルトオプションとオブザーバビリティ用のプロバイダー名を受け取ります。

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
ベース URL のデフォルトは `https://api.typesafe.ai`、デフォルトモデルは `jev-latest` です。

| ビルダーメソッド | 説明 | デフォルト値 |
| --- | --- | --- |
| `options(SystemOneDecisionOptions)` | デフォルトオプション。モデルが設定されていない場合、クライアントのデフォルトモデルが使用されます。 | クライアントのデフォルトモデル |
| `provider(String)` | オブザーバビリティ用のプロバイダー名（クライアントがそれらを指定している場合は `ollama`、`laya`、`llmman` など）。 | `systemone` |
| `observationRegistry(ObservationRegistry)` | 呼び出しを監視するレジストリ。 | `ObservationRegistry.NOOP` |
| `observationConvention(DecisionModelObservationConvention)` | オブザーバビリティが従う規約。 | デフォルトの規約 |

## バックエンド {#backends}

すべてのバックエンドは同じプロトコルを使用します。
違いは、クライアントがどこを指しているか、およびレスポンスから何が除外されるかという点です。

| バックエンド | クライアント | モデル | 相違点 |
| --- | --- | --- | --- |
| TypeSafe Jev | `baseUrl` は `https://api.typesafe.ai`（デフォルト）、およびご自身の API キー | `jev-latest`（デフォルト）、または別の `SystemOneModel` エイリアス | リファレンス実装。リクエスト ID を返し、それがレスポンス ID になります。 |
| Ollama 0.35+ | `baseUrl` は `http://localhost:11434`、および空ではない任意の API キー（`ollama` など） | プルしたモデル（`d1-omni:600m` など）。Ollama には `jev-latest` がないため、`defaultModel(…)` を設定してください。 | リクエスト ID はありません。テキストのない yes/no 質問は拒否されます。フィールドの順序が変わると回答が異なる場合があります。初回呼び出し時にモデルをロードするため、その呼び出しには長めのタイムアウトを設定してください。 |
| Laya 0.3.7+ | `laya-serve` の `baseUrl`（`http://localhost:8002` など）、および設定されている場合はその `LAYA_API_KEY` | Laya のチェックポイント名（`english` など）。Laya は他の名前を自動的にルーティングします。 | リクエスト ID はありません。出力トークンは常に `0` です。一度に 1 つのリクエストを処理します。 |
| llmman 0.1.497+ | `baseUrl` は `http://127.0.0.1:17434`（`llmman serve` のデフォルト）、および設定されている場合はその `LLMMAN_API_KEYS` の 1 つ。設定されていない場合は空ではない任意の API キー（`llmman` など） | ローカルの GGUF モデル（`gemma4` など）。llmman には `jev-latest` がないため、`defaultModel(…)` を設定してください。 | リクエスト ID はありません。出力トークンは常に `0` です。 |

::: tip
Ollama の場合、[`OllamaDecisionModel`](./ollama/decision.md) は同じプロトコルを使用し、Spring Boot の自動設定とモデルのプル機能を追加します。
:::

バックエンドは異なるモデルを使用するため、その回答も異なります。
バックエンドを変更する場合は、しきい値を再度確認してください。

オブザーバビリティでバックエンドを区別できるように、プロバイダー名を設定します。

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

`SystemOneDecisionOptions` はモデル名を保持します。これは、プロトコルがリクエストごとに受け取る唯一の設定です。
プロンプトにオプションを設定することで、1 回の呼び出しに対してモデルを変更できます。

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

移植性のある `DecisionOptions` も機能します。
タイムアウト、リトライポリシー、およびヘッダーは `SystemOneClient` の設定であり、すべての呼び出しに適用されます。

## サポートされる機能 {#_supported_features}

| 機能 | サポート状況 | 備考 |
| --- | --- | --- |
| テキスト入力 | はい |  |
| 画像付きテキスト | いいえ | System One はテキストのみを判定するため、入力に画像が含まれていると呼び出しが失敗します。 |
| フィールド入力 | はい | フィールドの順序を維持するには `LinkedHashMap` を使用してください。 |
| 会話入力 | はい | ツール呼び出しとツール結果は送信されますが、推論（Reasoning）は送信されません。 |
| 確率（Probabilities） | はい | 3 種類すべての質問に対応しています。 |
| 確信度（Confidence） | はい | choice および score の回答に対応しています。確信度が `0` の場合、サーバーが確信度を返さなかったことを意味する場合があります。 |
| 拒否（Refusals） | いいえ |  |
| レスポンス ID | バックエンドに依存 | TypeSafe Jev のみが返します。[バックエンド](#backends)を参照してください。 |

## リクエストマッピング {#request-mapping}

各質問は、質問の名前の下で、リクエストの `questions` の 1 つのエントリになります。

| Spring AI の質問 | System One の質問 | 備考 |
| --- | --- | --- |
| `YesNoQuestion` | `noul` | 設定されている場合、`whenYes` と `whenNo` が `true` および `false` の基準（Criteria）として送信されます。 |
| `ChoiceQuestion` | `choice` | 各選択肢は、オプション名とその説明または `null` を持つ基準になります。 |
| `ScoreQuestion` | `score` | 各レベルが、最低から最高までの基準になります（ラベル、または説明がある場合は `{"label", "description"}` オブジェクト）。 |

入力はリクエストの `state` になります。

- `DecisionInput.text(…)`、またはテキストパートのみで構成された入力の場合：文字列としてのテキスト。
- `DecisionInput.fields(…)` の場合：マップの順序どおりのフィールドを持つ JSON オブジェクト。コンテンツパートを保持するフィールドは、そのテキストになります。
- `DecisionInput.conversation(…)` の場合：送信すべき内容がある各メッセージのエントリを持つ `{"messages": […]}` オブジェクト。各エントリには、メッセージの `role`、`content` としてのテキスト、`tool_calls` としてのツール呼び出し、および `tool_results` としてのツール結果が含まれます。ツール呼び出しの引数が JSON の場合、ネストされたオブジェクトとして送信されます。

System One はテキストのみを判定します。
入力のどこかに `MediaPart` が含まれていると、呼び出しは失敗します。
会話において、メッセージの推論パートおよび未知のパートは送信されません。
推論のみのメッセージなど、送信するものが残っていないメッセージは除外されます。

## レスポンスマッピング {#response-mapping}

`noul` の回答は `YesNoAnswer` になります。
`choice` の回答は、各選択肢の確率と確信度を含む `ChoiceAnswer` になります。
`score` の回答は、各レベルの確率と確信度を含む `ScoreAnswer` になります。

Spring AI は、プロンプトに照らし合わせて回答を検証します。
プロンプトが尋ねていない質問に対する回答や、誤った種類の回答がある場合、呼び出しは失敗します。
クライアントが認識しない種類の回答がある場合も、呼び出しは失敗します。

サーバーが確信度を送信しない場合、クライアントは確信度を `0` として報告するため、確信度 `0` は確信度が存在しないことを意味する場合があります。

応答したモデルとトークン使用量はレスポンスボディから取得されます。
サーバーが `x-typesafe-request-id` ヘッダーでリクエスト ID を送信すると、Spring AI はそれをレスポンスの ID として記録します。
これは `response.getMetadata().getId()` および `gen_ai.response.id` オブザーバビリティキーから取得できます。
Ollama、Laya、llmman はリクエスト ID を送信しないため、ID は `null` になり、オブザーバビリティにそのようなキーは含まれません。

エラーは、[低レベル SystemOneClient](#low-level-api) にリストされている `SystemOneBadRequestException` や `SystemOneRateLimitException` などの `SystemOneException` 階層の例外として発生します。
これらはクライアントの `RetryTemplate` によるリトライの後にスローされます。このテンプレートはデフォルトで接続エラー、リクエストタイムアウト、レート制限、およびサーバーエラーを 2 回リトライし、レート制限が発生した場合はサーバーが要求する時間だけ待機します。
デフォルトのポリシー、および独自のポリシーで使用すべき述語（Predicate）やラッパーについては、`SystemOneRetryUtils` を参照してください。

## 低レベル SystemOneClient {#low-level-api}

`SystemOneClient` は、デシジョンモデルが構築されているベースとなる `/v1/systemone` プロトコルのクライアントです。
スターターを使用する場合、これは通常の Bean であり、これを使用する推奨される方法は `SystemOneDecisionModel` です。
サーバーのモデル一覧を取得したり、プロトコルのリクエストをそのまま送信したりする場合は、クライアント自体を直接利用してください。

### ビルダー {#_builder}

| ビルダーメソッド | 説明 | デフォルト値 |
| --- | --- | --- |
| `apiKey(String)` | ベアラートークンとして送信される API キー。`systemOneApi` がトランスポートを提供する場合を除き、必須です。 | - |
| `apiKey(Supplier<String>)` | リクエストごとに参照されるため、クライアントを再構築することなく、ローテーションされたキーを反映できます。 | - |
| `baseUrl(String)` | API ルート。 | `https://api.typesafe.ai` |
| `defaultModel(String)` | モデル名が指定されていないリクエストに適用されるモデル。 | `jev-latest` |
| `timeout(Duration)` | クライアントが構築するトランスポートの読み取りタイムアウト。トランスポートを自身で指定する場合は適用されません。 | `10s` |
| `retryTemplate(RetryTemplate)` | 一時的なエラーがどのようにリトライされるか。デフォルトのポリシーおよび独自のポリシーの構成要素については、`SystemOneRetryUtils` を参照してください。 | `SystemOneRetryUtils.defaultRetryTemplate()` |
| `headers(HttpHeaders)` | すべてのリクエストで送信されるヘッダー。2 回呼び出すと、両方のセットが送信されます。`Authorization`、`Content-Type`、および `Accept` は、カスタムヘッダーの後にクライアントによって設定されます。 | なし |
| `restClientBuilder(RestClient.Builder)` | HTTP クライアントの派生元となるビルダー。変更されるのではなく複製されるため、インターセプターやオブザーバビリティの制御を維持できます。 | クライアントが独自に構築 |
| `systemOneApi(SystemOneApi)` | 他のすべてのトランスポート設定の代わりとなる、完全に組み立てられたトランスポート。 | - |

クライアントはイミュータブル（不変）であり、スレッド間で安全に共有できます。

### リクエストの送信 {#_sending_a_request}

`systemOne` メソッドは、状態（state）をテキスト、マップ、リスト、または `JsonContent` として受け取り、質問をマップとして受け取ります。
`SystemOneRequest.builder()` で構築されたリクエストでは、1 回の呼び出しに対してモデルを指定することもできます。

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

サーバーは、状態、質問、および基準を送信された順序で読み取るため、順序が異なると回答が変わる可能性があります。
`Map.of(…)` には順序がないため、複数のキーを持つコンテンツを構築する場合は、`JsonContent.object(…)`、ビルダーの `question(…)` 呼び出し、または `LinkedHashMap` を使用してください。

### 回答の読み取り {#_reading_the_answers}

```java
double urgency = response.noulValue("is_urgent");
String department = response.choiceValue("department");

ChoiceAnswer choice = response.choice("department");
choice.confidence();
choice.probabilityOf("billing");
choice.optionsAbove(0.1); // しきい値を超えている選択肢（可能性の高い順）

response.usage().inputTokens();
response.requestId(); // 問題を報告する際に引用してください
```

別の種類の回答を要求すると `SystemOneAnswerTypeException` がスローされ、レスポンスに含まれていない名前を要求すると `SystemOneMissingAnswerException` がスローされます。
どちらの例外も、要求した名前とレスポンスに含まれていた内容を示します。

### モデルの一覧取得 {#_listing_the_models}

```java
for (ModelMetadata model : client.listModels()) {
    System.out.printf("%s: %s (%s)%n", model.name(), model.description(), model.releaseDate());
}
```

ホスト型サービスのエイリアスは `SystemOneModel` にあります。
レスポンスはエイリアスが解決されたモデルを報告するため、`jev-latest` に対するリクエストは固定されたバージョンを返します。

### エラー {#_errors}

クライアントのすべてのエラーは `SystemOneException` であり、リトライの後にスローされます。

| 例外 | 発生タイミング |
| --- | --- |
| `SystemOneApiException` | HTTP エラーレスポンス。`status()`、未加工の `body()`、`requestId()`、および解析された `errorDetail()` を保持します。 |
| `SystemOneBadRequestException`, `SystemOneAuthenticationException`, `SystemOnePermissionDeniedException`, `SystemOneNotFoundException`, `SystemOneUnprocessableEntityException` | 400、401、403、404、または 422 レスポンス。 |
| `SystemOneRateLimitException` | 429 レスポンス。`retryAfter()` はサーバーが要求する待機時間を保持し、デフォルトのリトライポリシーはこれに従います。 |
| `SystemOneInternalServerException` | 5xx レスポンス。`SystemOneOverloadedException` は、ホスト型サービスの非標準の 529 です。 |
| `SystemOneApiConnectionException` | HTTP レスポンスがまったく返されない場合。試行がタイムアウトした場合は `SystemOneApiTimeoutException`。 |
| `SystemOneApiResponseValidationException` | 空のボディや回答がないなど、クライアントが必要とする情報が不足している成功レスポンス。 |
| `SystemOneAnswerTypeException`, `SystemOneMissingAnswerException` | 別の種類の回答を読み取ろうとした場合、またはレスポンスに含まれていない回答を読み取ろうとした場合にクライアント側で発生します。 |

## オブザーバビリティ {#_observability}

Spring AI は、呼び出しを `decision` 操作として監視し、設定されたプロバイダー名を `gen_ai.system` キーとして記録します。
[デシジョンモデルのオブザーバビリティ](../../observability/index.md#_decision_model)を参照してください。

## サンプルコード {#_example_code}

`SystemOneDecisionModelIT` テストは、環境変数 `SYSTEMONE_BASE_URL`、`SYSTEMONE_API_KEY`、および `SYSTEMONE_MODEL` が指すサーバーに対して実行されます。
このテストでは、3 種類の質問と、フィールドおよび会話の入力方法を示しています。