# Mistral AI チャット

Spring AI は、Mistral AI のさまざまな AI 言語モデルをサポートしています。Mistral AI 言語モデルとやり取りし、Mistral モデルに基づいた多言語対応の会話型アシスタントを作成できます。

::: tip
Mistral AI は、OpenAI API 互換のエンドポイントも提供しています。
[Spring AI OpenAI](./openai-chat.md) 統合を使用して Mistral エンドポイントと通信する方法については、[OpenAI API 互換性](#_openai_api_compatibility)セクションを参照してください。
:::

## 前提条件 {#_prerequisites}

Mistral AI 言語モデルにアクセスするには、Mistral AI で API キーを作成する必要があります。

[Mistral AI 登録ページ](https://auth.mistral.ai/ui/registration)でアカウントを作成し、[API Keys ページ](https://console.mistral.ai/api-keys/)でトークンを生成します。

Spring AI プロジェクトでは `spring.ai.mistralai.api-key` という名前の設定プロパティが定義されており、console.mistral.ai から取得した `API Key` の値を設定する必要があります。

この設定プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

API キーのような機密情報を処理する際のセキュリティを強化するために、Spring Expression Language (SpEL) を使用してカスタム環境変数を参照できます。

```yaml
# application.yml 内
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# 環境内または .env ファイル内
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

アプリケーションコード内でプログラムによってこの設定を行うこともできます。

```java
// 安全なソースまたは環境変数から API キーを取得
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI アーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするために、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM (bill of materials) を提供しています。ビルドシステムに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大きな変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Mistral AI Chat Client 用の Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

または Gradle `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

#### リトライプロパティ {#_retry_properties}

`spring.ai.retry` プレフィックスは、Mistral AI チャットモデルのリトライメカニズムを設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | リトライ試行の最大回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期スリープ時間。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ時間。 | 3 分 |
| spring.ai.retry.on-client-errors | false の場合、NonTransientAiException をスローし、`4xx` クライアントエラーコードに対してリトライを試行しません。 | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではない HTTP ステータスコードのリスト（例: NonTransientAiException をスローするため）。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーすべき HTTP ステータスコードのリスト（例: TransientAiException をスローするため）。 | 空 |

#### 接続プロパティ {#_connection_properties}

`spring.ai.mistralai` プレフィックスは、Mistral AI に接続するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 接続先 URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API キー | - |

#### 設定プロパティ {#_configuration_properties}

::: info
チャット自動設定の有効化と無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルプロパティを介して設定されるようになりました。

有効にする場合: `spring.ai.model.chat=mistral`（デフォルトで有効）

無効にする場合: `spring.ai.model.chat=none`（または mistral に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

`spring.ai.mistralai.chat` プレフィックスは、Mistral AI のチャットモデル実装を設定するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.mistralai.chat.enabled（削除され、無効になりました） | Mistral AI チャットモデルを有効にします。 | true |
| spring.ai.model.chat | Mistral AI チャットモデルを有効にします。 | mistral |
| spring.ai.mistralai.chat.base-url | チャット固有の URL を指定するための、`spring.ai.mistralai.base-url` プロパティのオプションの上書き。 | - |
| spring.ai.mistralai.chat.api-key | チャット固有の API キーを指定するための、`spring.ai.mistralai.api-key` のオプションの上書き。 | - |
| spring.ai.mistralai.chat.model | 使用する Mistral AI チャットモデル | `open-mistral-7b`, `open-mixtral-8x7b`, `open-mixtral-8x22b`, `mistral-small-latest`, `mistral-large-latest` |
| spring.ai.mistralai.chat.temperature | 生成される補完の見かけ上の創造性を制御するサンプリング温度。値が高いほど出力がランダムになり、値が低いほど結果がより集中的かつ決定的になります。これら2つの設定の相互作用は予測が難しいため、同じ補完リクエストで `temperature` と `top_p` の両方を変更することは推奨されません。 | 0.8 |
| spring.ai.mistralai.chat.max-tokens | チャット補完で生成するトークンの最大数。入力トークンと生成トークンの合計長は、モデルのコンテキスト長によって制限されます。 | - |
| spring.ai.mistralai.chat.safe-prompt | すべての会話の前にセキュリティプロンプトを注入するかどうかを示します。 | false |
| spring.ai.mistralai.chat.random-seed | この機能はベータ版です。指定された場合、システムは決定論的にサンプリングするよう最善を尽くし、同じシードとパラメーターを使用した繰り返しのリクエストが同じ結果を返すようにします。 | - |
| spring.ai.mistralai.chat.stop | このトークンが検出された場合に生成を停止します。配列を指定した場合は、これらのトークンのいずれかが検出された場合に停止します。 | - |
| spring.ai.mistralai.chat.top-p | 温度によるサンプリングの代替手段（核サンプリング）。モデルは top_p の確率質量を持つトークンの結果を考慮します。したがって、0.1 は上位 10% の確率質量を構成するトークンのみが考慮されることを意味します。通常、これか `temperature` のどちらか一方のみを変更することを推奨します。 | - |
| spring.ai.mistralai.chat.response-format | モデルが出力しなければならないフォーマットを指定するオブジェクト。`{ "type": "json_object" }` に設定すると JSON モードが有効になり、モデルが生成するメッセージが有効な JSON であることが保証されます。指定されたスキーマとともに `{ "type": "json_schema" }` に設定すると、ネイティブの構造化出力が有効になり、モデルが指定された JSON スキーマと一致することが保証されます。詳細については、[構造化出力](#structured-output)セクションを参照してください。 | - |
| spring.ai.mistralai.chat.reasoning-effort | 調整可能な推論モデルの推論エフォートレベルを制御します。有効な値には `high` または `none` が含まれます。 | - |
| spring.ai.mistralai.chat.tools | モデルが呼び出す可能性のあるツールのリスト。現在、ツールとしては関数のみがサポートされています。モデルが JSON 入力を生成できる関数のリストを提供するために使用します。 | - |
| spring.ai.mistralai.chat.tool-choice | モデルによって呼び出される関数（存在する場合）を制御します。`none` はモデルが関数を呼び出さず、代わりにメッセージを生成することを意味します。`auto` はモデルがメッセージの生成または関数の呼び出しを選択できることを意味します。`{"type: "function", "function": {"name": "my_function"}}` 経由で特定の関数を指定すると、モデルはその関数を強制的に呼び出します。関数が存在しない場合のデフォルトは `none` です。関数が存在する場合のデフォルトは `auto` です。 | - |
| spring.ai.mistralai.chat.tool-callbacks | ChatModel に登録するツールコールバック。 | - |

::: info
`ChatModel` および `EmbeddingModel` 実装用の共通の `spring.ai.mistralai.base-url` と `spring.ai.mistralai.api-key` を上書きできます。
`spring.ai.mistralai.chat.base-url` および `spring.ai.mistralai.chat.api-key` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、異なるモデルや異なるモデルエンドポイントに対して異なる Mistral AI アカウントを使用する場合に便利です。
:::

::: tip
`spring.ai.mistralai.chat` プレフィックスが付いたすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の[ランタイムオプション](#chat-options)を追加することで、実行時に上書きできます。
:::

## ランタイムオプション {#chat-options}

[MistralAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) は、使用するモデル、温度、頻度ペナルティなどのモデル設定を提供します。

起動時に、デフォルトのオプションは `MistralAiChatModel(api, options)` コンストラクタまたは `spring.ai.mistralai.chat.*` プロパティで設定できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトオプションを上書きできます。
たとえば、特定のリクエストに対してデフォルトのモデルと温度を上書きするには、次のようにします。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        MistralAiChatOptions.builder()
            .model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue())
            .temperature(0.5)
        .build()
    ));
```

::: tip
モデル固有の [MistralAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成されたポータブルな [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## ツール呼び出し（Tool Calling） {#_tool_calling}

`MistralAiChatModel` はツール呼び出しをサポートしています。モデルはツールの実行をリクエストできますが、ツール自体を実行することはありません — Spring AI が実行を処理します。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します。詳細については[ツール呼び出し](../tools.md)を参照してください。ループを自身で駆動する低レベルの制御については、[ChatModel ツール呼び出し](../tools/chatmodel-tool-calling.md)を参照してください。

## 構造化出力（Structured Output） {#structured-output}

Mistral AI は JSON Schema によるネイティブの構造化出力をサポートしており、モデルが指定した構造に厳密に準拠したレスポンスを生成することを保証します。
この機能は、Mistral Small 以降のモデルで利用できます。

### ネイティブ構造化出力を備えた ChatClient の使用 {#_using_chatclient_with_native_structured_output}

構造化出力を使用する最も簡単な方法は、`ChatClient` 高レベル API と `ENABLE_NATIVE_STRUCTURED_OUTPUT` アドバイザーを使用することです。

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography of 5 movies for Tom Hanks.")
    .call()
    .entity(ActorsFilms.class);
```

このアプローチにより、自動的に以下が行われます。
- Java クラスから JSON スキーマを生成
- ネイティブの構造化出力を使用するようにモデルを設定
- レスポンスを指定した型にパース

### ResponseFormat を直接使用する {#_using_responseformat_directly}

より詳細に制御するために、`MistralAiChatOptions` とともに `ResponseFormat` クラスを使用できます。

```java
record MovieRecommendation(String title, String director, int year, String plotSummary) {}

var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue())
    .responseFormat(ResponseFormat.jsonSchema(MovieRecommendation.class))
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Recommend a classic science fiction movie.", options));
```

`ResponseFormat` クラスはいくつかのファクトリメソッドを提供します。

- `ResponseFormat.text()` - プレーンテキスト出力を返します（デフォルト）
- `ResponseFormat.jsonObject()` - 有効な JSON を返します（スキーマの強制なし）
- `ResponseFormat.jsonSchema(Class<?>)` - Java クラスからスキーマを生成します
- `ResponseFormat.jsonSchema(String)` - JSON スキーマ文字列を使用します
- `ResponseFormat.jsonSchema(Map)` - JSON スキーママップを使用します

### JSON モード vs 構造化出力 {#_json_mode_vs_structured_output}

Mistral AI は、2つの JSON 関連モードをサポートしています。

- ***JSON モード*** (`json_object`): 有効な JSON 出力を保証しますが、特定の構造は強制しません
- ***構造化出力*** (`json_schema`): JSON スキーマに一致する出力を保証します

```java
// JSON モード - 任意の有効な JSON
var jsonMode = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonObject())
    .build();

// 構造化出力 - 特定のスキーマを強制
var structuredOutput = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonSchema(MyClass.class))
    .build();
```

構造化出力の詳細については、[構造化出力](../structured-output.md)のドキュメントを参照してください。

## 推論モデル（Reasoning Models） {#_reasoning_models}

Mistral は推論に対して2つのアプローチを提供しています。

- 調整可能（Adjustable）: `reasoning_effort` パラメーターを介して Mistral Small 4 および Mistral Medium 3.5 で利用可能。モデルがさまざまな度合いで思考できるようにします。
- ネイティブ（Native）: Magistral モデルファミリーで利用可能。これらのモデルは常に推論トレースを生成し、高度な推論タスク専用に構築されています。

### 推論エフォート {#_reasoning_effort}

`MistralAiChatOptions` の `reasoningEffort` プロパティを使用して、推論エフォートを設定できます。
これにより、レスポンスを生成する前にモデルが推論に費やす計算労力の量を調整できます。

```java
var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue()) // または調整可能な任意の推論モデル
    .reasoningEffort(MistralAiApi.ChatCompletionRequest.ReasoningEffort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Solve this complex math problem...", options));
```

### 推論コンテンツ {#_reasoning_content}

Mistral は回答のコンテンツをチャンクの順序付きリストとして返します。チャンクには、推論モデルの思考、テキスト、および引用の参照が含まれます。
Spring AI は、チャンクの順序で各チャンクを `AssistantMessage` の1つの `MessagePart` にマッピングします。

- 思考チャンクは `ReasoningPart` になり、`getReasoning()` を介して読み取ることができます。
  その `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`）は `mistral_ai` に設定され、Mistral が思考に付加するシグネチャはそのペイロードに保持されます。
- テキストチャンクは `TextPart` になり、`getText()` でそれらを結合します。
- 引用参照または画像チャンクは、チャンクを JSON として保持する `UnknownPart` になり、その場で再生（リプレイ）されます。
  思考内の参照は `ReasoningPart` には保持されません。それらは `reference_thinking_content` メタデータから読み取ります。
- Mistral が別のフィールドで返すツール呼び出しは、コンテンツに続く `ToolCallPart` になります。

ストリーミング時、思考とテキストの差分（delta）は、`MessageAggregator` によって差分の一連の実行ごとに1つのパートに集約されます。

```java
ChatResponse response = chatModel.call(new Prompt("Solve this complex math problem..."));

AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's thinking process:");
    System.out.println(reasoning.text());
}
```

Mistral は、推論モデルの思考を会話の残りの部分と一緒に送り返すことを推奨しています。
したがって、アシスタントメッセージはパート順のコンテンツチャンクとして、その推論は思考チャンクとして再生され、ツール呼び出しループのラウンド間でも推論が保持されます。
`provider` 属性が示すように、Mistral が生成した推論のみが再生されます。会話履歴がメッセージパートなしで保存または再構築された場合、それは失われ、他のプロバイダーによって生成された推論は送信されません。
以前のバージョンによって構築されたものなど、推論パートのないアシスタントメッセージは、`thinking_content` メタデータキーの下の思考にフォールバックし、テキストの前の思考チャンクとして再生されます。
推論やその他の Mistral チャンクを含まないアシスタントメッセージは、以前と同様にテキストとして送信されます。

`AssistantMessage` では、次のメタデータキーも利用できます。

- `reference_content`: トレーサビリティと引用のために、モデルのレスポンスをソースドキュメントにリンクする一意のキー。
- `reference_thinking_content`: トレーサビリティと引用のために、モデルの推論ステップをソースドキュメントにリンクする一意のキー（推論モデルでのみアクセス可能な場合があります）。
- `thinking_content`: 思考テキスト。`getReasoning()` の採用により非推奨となりました。

## マルチモーダル {#_multimodal}

マルチモーダルとは、テキスト、画像、音声、その他のデータ形式を含むさまざまなソースからの情報を同時に理解し処理するモデルの能力を指します。
Mistral AI はテキストと視覚（Vision）のモダリティをサポートしています。

### Vision {#_vision}

Mistral AI モデルは、Vision マルチモーダルサポートを提供します。
詳細については、[Vision](https://docs.mistral.ai/capabilities/vision/) ガイドを参照してください。

Mistral AI の [User Message API](https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post) では、メッセージに Base64 エンコードされた画像または画像 URL のリストを含めることができます。
Spring AI の [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-client-chat/src/main/java/org/springframework/ai/chat/messages/Message.java) インターフェースは、[Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型を導入することでマルチモーダル AI モデルを促進します。
この型には、メッセージ内のメディア添付ファイルに関するデータと詳細が含まれており、未加工のメディアデータには Spring の `org.springframework.util.MimeType` と `org.springframework.core.io.Resource` を利用します。

以下は、`MistralAiChatModelIT.java` から抜粋したコード例であり、ユーザーテキストと画像の融合を示しています。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue()).build()));
```

または画像 URL に相当するもの:

```java
var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG,
                URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue()).build()));
```

::: tip
複数の画像を渡すこともできます。
:::

この例は、モデルが `multimodal.test.png` 画像を入力として受け取り、

![Multimodal Test Image](/spring-ai/multimodal.test.png)

テキストメッセージ "Explain what do you see on this picture?" とともに、次のようなレスポンスを生成することを示しています。

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

## OpenAI API 互換性 {#_openai_api_compatibility}

Mistral は OpenAI API 互換であり、[Spring AI OpenAI](./openai-chat.md) クライアントを使用して Mistral と通信できます。
このためには、OpenAI のベース URL を Mistral AI プラットフォームに設定し（`spring.ai.openai.chat.base-url=https://api.mistral.ai/v1`）、Mistral モデルを選択し（`spring.ai.openai.chat.model=mistral-small-latest`）、Mistral AI API キーを設定します（`spring.ai.openai.chat.api-key=<YOUR MISTRAL API KEY>`）。

Spring AI OpenAI 経由で Mistral を使用する例については、[MistralWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/MistralWithOpenAiChatModelIT.java) テストを確認してください。

## サンプルコントローラー（自動設定） {#_sample_controller_auto_configuration}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-mistral-ai` を追加します。

Mistral AI チャットモデルを有効にして設定するために、`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加します。

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.chat.model=mistral-small-latest
spring.ai.mistralai.chat.temperature=0.7
```

::: tip
`api-key` を Mistral AI の認証情報に置き換えてください。
:::

これにより、クラスに注入できる `MistralAiChatModel` 実装が作成されます。
以下は、テキスト生成にチャットモデルを使用するシンプルな `@RestController` クラスの例です。

```java
@RestController
public class ChatController {

    private final MistralAiChatModel chatModel;

    @Autowired
    public ChatController(MistralAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        var prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 手動設定 {#_manual_configuration}

[MistralAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatModel.java) は `ChatModel` および `StreamingChatModel` を実装し、Mistral AI サービスに接続するために[低レベル MistralAiApi クライアント](#low-level-api)を使用します。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-mistral-ai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

または Gradle `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、`MistralAiChatModel` を作成し、テキスト生成に使用します。

```java
var mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

var chatModel = new MistralAiChatModel(this.mistralAiApi, MistralAiChatOptions.builder()
                .model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue())
                .temperature(0.4)
                .maxTokens(200)
                .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// またはストリーミングレスポンスの場合
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`MistralAiChatOptions` はチャットリクエストの設定情報を提供します。
`MistralAiChatOptions.Builder` は流暢な（fluent）オプションビルダーです。

### 低レベル MistralAiApi クライアント {#low-level-api}

[MistralAiApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) は、[Mistral AI API](https://docs.mistral.ai/api/) 用の軽量な Java クライアントを提供します。

以下は、API をプログラムで使用する方法を示す簡単なスニペットです。

```java
MistralAiApi mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 同期リクエスト
ResponseEntity<ChatCompletion> response = this.mistralAiApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_LARGE.getValue(), 0.8, false));

// ストリーミングリクエスト
Flux<ChatCompletionChunk> streamResponse = this.mistralAiApi.chatCompletionStream(
        new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_LARGE.getValue(), 0.8, true));
```

詳細については、[MistralAiApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) の JavaDoc を参照してください。

#### MistralAiApi サンプル {#_mistralaiapi_samples}

- [MistralAiApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralAiApiIT.java) テストは、軽量ライブラリの使用方法に関する一般的な例をいくつか提供します。
- [PaymentStatusFunctionCallingIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/tool/PaymentStatusFunctionCallingIT.java) テストは、低レベル API を使用してツール関数を呼び出す方法を示しています。[Mistral AI Function Calling](https://docs.mistral.ai/guides/function-calling/) チュートリアルに基づいています。

## Mistral AI OCR {#_mistral_ai_ocr}

Spring AI は Mistral AI による光学文字認識（OCR）をサポートしています。これにより、ドキュメントからテキストと画像データを抽出できます。

## 前提条件 {#_prerequisites_2}

Mistral AI 言語モデルにアクセスするには、Mistral AI で API キーを作成する必要があります。
[Mistral AI 登録ページ](https://auth.mistral.ai/ui/registration)でアカウントを作成し、[API Keys ページ](https://console.mistral.ai/api-keys/)でトークンを生成します。

### 依存関係の追加 {#_add_dependencies}

Mistral AI OCR API を使用するには、プロジェクトに `spring-ai-mistral-ai` 依存関係を追加する必要があります。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

または Gradle `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

### 低レベル MistralOcrApi クライアント {#_low_level_mistralocrapi_client}

[MistralOcrApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralOcrApi.java) は、[Mistral AI OCR API](https://docs.mistral.ai/api/#tag/OCR) 用の軽量な Java クライアントを提供します。

以下は、API をプログラムで使用する方法を示す簡単なスニペットです。

```java
MistralOcrApi mistralAiApi = new MistralOcrApi(System.getenv("MISTRAL_AI_API_KEY"));

String documentUrl = "https://arxiv.org/pdf/2201.04234";
MistralOcrApi.OCRRequest request = new MistralOcrApi.OCRRequest(
        MistralOcrApi.OCRModel.MISTRAL_OCR_LATEST.getValue(), "test_id",
        new MistralOcrApi.OCRRequest.DocumentURLChunk(documentUrl), List.of(0, 1, 2), true, 5, 50);

ResponseEntity<MistralOcrApi.OCRResponse> response = mistralAiApi.ocr(request);
```

詳細については、[MistralOcrApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralOcrApi.java) の JavaDoc を参照してください。

#### MistralOcrApi サンプル {#_mistralocrapi_sample}

- [MistralOcrApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralOcrApiIT.java) テストは、軽量ライブラリの使用方法に関する一般的な例をいくつか提供します。