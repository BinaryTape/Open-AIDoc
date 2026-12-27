# Mistral AI Chat

Spring AI は、Mistral AI のさまざまな AI 言語モデルをサポートしています。
Mistral AI 言語モデルとやり取りし、Mistral モデルに基づいた多言語対応の会話アシスタントを作成できます。

::: tip
Mistral AI は、OpenAI API 互換のエンドポイントも提供しています。
[Spring AI OpenAI](../openai/chat.md) 連携を使用して Mistral エンドポイントと通信する方法については、[OpenAI API 互換性](#_openai_api_compatibility)セクションを参照してください。
:::

## 前提条件 {#_prerequisites}

Mistral AI 言語モデルにアクセスするには、Mistral AI で API キーを作成する必要があります。

[Mistral AI 登録ページ](https://auth.mistral.ai/ui/registration)でアカウントを作成し、[API Keys ページ](https://console.mistral.ai/api-keys/)でトークンを生成します。

Spring AI プロジェクトでは `spring.ai.mistralai.api-key` という構成プロパティが定義されており、console.mistral.ai から取得した `API Key` の値に設定する必要があります。

この構成プロパティは、`application.properties` ファイルで設定できます。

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

アプリケーションコード内でプログラムによってこの構成を設定することもできます。

```java
// セキュアなソースまたは環境変数から API キーを取得
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリに公開されています。
これらのリポジトリをビルドシステムに追加するには、[アーティファクトリポジトリ](../../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM (bill of materials) を提供しています。
Spring AI BOM をビルドシステムに追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring AI は、Mistral AI Chat Client 向けの Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

#### リトライプロパティ {#_retry_properties}

プレフィックス `spring.ai.retry` は、Mistral AI チャットモデルのリトライメカニズムを構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大リトライ試行回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期スリープ期間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ期間。 | 3 min. |
| spring.ai.retry.on-client-errors | false の場合、NonTransientAiException をスローし、`4xx` クライアントエラーコードに対してリトライを試行しません。 | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではない HTTP ステータスコードのリスト（例: NonTransientAiException をスローする場合）。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーすべき HTTP ステータスコードのリスト（例: TransientAiException をスローする場合）。 | 空 |

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.mistralai` は、Mistral AI への接続を構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 接続先 URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API キー | - |

#### 構成プロパティ {#_configuration_properties}

::: info
チャット自動構成の有効化および無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルプロパティを介して構成されるようになりました。

有効化する場合: spring.ai.model.chat=mistral (デフォルトで有効)

無効化する場合: spring.ai.model.chat=none (または mistral と一致しない任意の値)

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.mistralai.chat` は、Mistral AI 向けのチャットモデル実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.chat | Mistral AI チャットモデルを有効化します。 | mistral |
| spring.ai.mistralai.chat.base-url | チャット固有の URL を提供するための、`spring.ai.mistralai.base-url` プロパティのオプションの上書き。 | - |
| spring.ai.mistralai.chat.api-key | チャット固有の API キーを提供するための、`spring.ai.mistralai.api-key` のオプションの上書き。 | - |
| spring.ai.mistralai.chat.model | 使用する Mistral AI チャットモデル。 | `mistral-small-2603` |
| spring.ai.mistralai.chat.temperature | 生成される補完の見かけ上の創造性を制御するサンプリング温度。高い値を指定すると出力がよりランダムになり、低い値を指定すると結果がより焦点を絞った決定論的なものになります。これら2つの設定の相互作用を予測するのは難しいため、同じ補完リクエストで `temperature` と `top_p` の両方を変更することは推奨されません。 | 0.7 |
| spring.ai.mistralai.chat.max-tokens | チャット補完で生成するトークンの最大数。入力トークンと生成トークンの合計長は、モデルのコンテキスト長によって制限されます。 | - |
| spring.ai.mistralai.chat.safe-prompt | すべての会話の前にセキュリティプロンプトを挿入するかどうかを示します。 | false |
| spring.ai.mistralai.chat.random-seed | この機能はベータ版です。指定された場合、システムは決定論的にサンプリングするよう最大限の努力を払い、同じシードとパラメーターを使用した繰り返しのリクエストが同じ結果を返すようにします。 | - |
| spring.ai.mistralai.chat.stop | このトークンが検出された場合、生成を停止します。配列を指定した場合は、これらのトークンのいずれかが検出されたときに停止します。 | - |
| spring.ai.mistralai.chat.top-p | 核サンプリング（nucleus sampling）と呼ばれる、温度サンプリングの代替手段。モデルは top_p の確率質量を持つトークンの結果を考慮します。したがって、0.1 は上位 10% の確率質量を構成するトークンのみが考慮されることを意味します。一般的には、これか `temperature` のどちらか一方のみを変更することを推奨します。 | - |
| spring.ai.mistralai.chat.response-format | モデルが出力しなければならない形式を指定するオブジェクト。`{ "type": "json_object" }` に設定すると JSON モードが有効になり、モデルが生成するメッセージが有効な JSON であることが保証されます。スキーマを指定して `{ "type": "json_schema" }` に設定すると、ネイティブな構造化出力が有効になり、指定した JSON スキーマにモデルが一致することが保証されます。詳細については、[構造化出力](#structured-output)セクションを参照してください。 | - |
| spring.ai.mistralai.chat.reasoning-effort | 調整可能な推論モデルの推論エフォートレベルを制御します。有効な値には `high` または `none` があります。 | - |
| spring.ai.mistralai.chat.tools | モデルが呼び出す可能性のあるツールのリスト。現在、ツールとしては関数のみがサポートされています。モデルが JSON 入力を生成できる関数のリストを提供するためにこれを使用します。 | - |
| spring.ai.mistralai.chat.tool-choice | モデルによってどの関数が呼び出されるか（呼び出される場合）を制御します。`none` は、モデルが関数を呼び出さず、代わりにメッセージを生成することを意味します。`auto` は、モデルがメッセージの生成と関数の呼び出しのいずれかを選択できることを意味します。`{"type: "function", "function": {"name": "my_function"}}` 経由で特定の関数を指定すると、モデルにその関数を強制的に呼び出させます。関数が存在しない場合、デフォルトは `none` です。関数が存在する場合、デフォルトは `auto` です。 | - |

::: info
`ChatModel` および `EmbeddingModel` 実装向けに、共通の `spring.ai.mistralai.base-url` および `spring.ai.mistralai.api-key` を上書きできます。
`spring.ai.mistralai.chat.base-url` および `spring.ai.mistralai.chat.api-key` プロパティが設定されている場合、これらは共通プロパティよりも優先されます。
これは、異なるモデルや異なるモデルエンドポイントに対して異なる Mistral AI アカウントを使用したい場合に便利です。
:::

::: tip
`spring.ai.mistralai.chat` をプレフィックスに持つすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の[ランタイムオプション](#chat-options)を追加することで、実行時に上書きできます。
:::

## ランタイムオプション {#chat-options}

[MistralAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) は、使用するモデル、温度（temperature）、frequency penalty などのモデル構成を提供します。

起動時に、デフォルトのオプションは `MistralAiChatModel.builder().options(…)` ビルダーメソッドまたは `spring.ai.mistralai.chat.*` プロパティを使用して構成できます。

実行時には、`Prompt` 呼び出しに新しいリクエスト固有のオプションを追加することで、デフォルトのオプションを上書きできます。
例えば、特定のリクエストに対してデフォルトのモデルと温度を上書きするには、以下のようにします。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        MistralAiChatOptions.builder()
            .model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue())
            .temperature(0.5)
        .build()
    ));
```

::: tip
モデル固有の [MistralAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成された移植性の高い [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## ツール呼び出し {#_tool_calling}

`MistralAiChatModel` はツール呼び出しをサポートしています。
モデルはツールの実行をリクエストできますが、ツール自体を実行することはありません — Spring AI が実行を処理します。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します — [ツール呼び出し](../../../tools/index.md)を参照してください。
ループ処理を自身で制御する低レベルな制御については、[ChatModel ツール呼び出し](../../../tools/chatmodel.md)を参照してください。

## 構造化出力 {#structured-output}

Mistral AI は JSON Schema を介したネイティブな構造化出力をサポートしており、モデルが指定された構造に厳密に準拠したレスポンスを生成することを保証します。
この機能は、Mistral Small 以降のモデルで利用可能です。

### ネイティブな構造化出力を備えた ChatClient の使用 {#_using_chatclient_with_native_structured_output}

構造化出力を使用する最も簡単な方法は、`ChatClient` 高レベル API と `ENABLE_NATIVE_STRUCTURED_OUTPUT` アドバイザーを使用することです。

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography of 5 movies for Tom Hanks.")
    .call()
    .entity(ActorsFilms.class);
```

このアプローチは以下を自動的に行います。
- Java クラスから JSON スキーマを生成
- ネイティブな構造化出力を使用するようにモデルを構成
- レスポンスを指定された型にパース

### ResponseFormat を直接使用する {#_using_responseformat_directly}

より細かく制御するには、`MistralAiChatOptions` で `ResponseFormat` クラスを使用できます。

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
- ***構造化出力*** (`json_schema`): 指定した JSON スキーマに一致する出力を保証します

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

構造化出力の詳細については、[構造化出力](../../../structured-output/index.md)のドキュメントを参照してください。

## 推論モデル {#_reasoning_models}

Mistral は推論に対して2つのアプローチを提供します。

- 調整可能（Adjustable）: `reasoning_effort` パラメーターを介して Mistral Small 4 および Mistral Medium 3.5 で利用可能。モデルが思考する度合いを調整できます。
- ネイティブ（Native）: Magistral モデルファミリで利用可能。これらのモデルは常に推論の痕跡を生成し、高度な推論タスク専用に構築されています。

### 推論エフォート {#_reasoning_effort}

`MistralAiChatOptions` の `reasoningEffort` プロパティを使用して、推論エフォートを構成できます。
これにより、モデルがレスポンスを生成する前に推論に費やす計算エフォートの量を調整できます。

```java
var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue()) // または調整可能な任意の推論モデル
    .reasoningEffort(MistralAiApi.ChatCompletionRequest.ReasoningEffort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Solve this complex math problem...", options));
```

### 推論コンテンツ {#_reasoning_content}

Mistral は回答のコンテンツを順序付けられたチャンクのリストとして返します。これには、推論モデルの思考、テキスト、および引用の参照が含まれます。
Spring AI は、チャンクの順序に従って各チャンクを `AssistantMessage` の1つの `MessagePart` にマッピングします。

- 思考チャンクは `ReasoningPart` になり、`getReasoning()` を介して読み取ることができます。その `provider` 属性 (`MessagePart.PROVIDER_ATTRIBUTE`) は `mistral_ai` に設定され、Mistral が思考に付加するシグネチャはそのペイロードに保持されます。
- テキストチャンクは `TextPart` になり、`getText()` でそれらを結合します。
- 引用参照または画像チャンクは、チャンクを JSON として保持する `UnknownPart` になり、その場で再生されます。思考内の参照は `ReasoningPart` には保持されません。`reference_thinking_content` メタデータから読み取ってください。
- Mistral が別のフィールドで返すツール呼び出しは、コンテンツの後に続く `ToolCallPart` になります。

ストリーミング時、思考とテキストのデルタは、`MessageAggregator` によってデルタの一連のまとまりごとに1つのパーツに集約されます。

```java
ChatResponse response = chatModel.call(new Prompt("Solve this complex math problem..."));

AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's thinking process:");
    System.out.println(reasoning.text());
}
```

Mistral では、推論モデルの思考を残りの会話と一緒に送り返すことを推奨しています。
したがって、アシスタントメッセージはパーツ順にコンテンツチャンクとして、その推論は思考チャンクとして再生されるため、ツール呼び出しループのラウンド間でも推論が保持されます。
その `provider` 属性によって示される、Mistral が生成した推論のみが再生されます。会話履歴がそのメッセージパーツなしで保存または再構築された場合、推論は失われ、他のプロバイダーによって生成された推論は送信されません。
以前のバージョンによって構築されたものなど、推論パーツを持たないアシスタントメッセージは、`thinking_content` メタデータキーの下にある思考にフォールバックし、テキストの前に思考チャンクとして再生されます。
推論やその他の Mistral チャンクを持たないアシスタントメッセージは、以前と同様にテキストとして送信されます。

`AssistantMessage` では以下のメタデータキーも利用可能です。

- `reference_content`: 追跡可能性と引用のために、モデルのレスポンスをそのソースドキュメントにリンクする一意のキー。
- `reference_thinking_content`: 追跡可能性と引用のために、モデルの推論ステップをそのソースドキュメントにリンクする一意のキー（推論モデルでのみアクセス可能な場合があります）。
- `thinking_content`: 思考テキスト。`getReasoning()` の推奨に伴い非推奨となりました。

## マルチモーダル {#_multimodal}

マルチモーダルとは、テキスト、画像、音声、その他のデータ形式を含むさまざまなソースからの情報をモデルが同時に理解し、処理する能力を指します。
Mistral AI はテキストおよびビジョンのモダリティをサポートしています。

### ビジョン {#_vision}

Mistral AI モデルはビジョンマルチモーダルサポートを提供します。
詳細については、[Vision](https://docs.mistral.ai/capabilities/vision/) ガイドを参照してください。

Mistral AI の [User Message API](https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post) では、Base64 でエンコードされた画像または画像の URL のリストをメッセージに含めることができます。
Spring AI の [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) インターフェースは、[Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型を導入することでマルチモーダル AI モデルを促進します。
この型には、メッセージ内のメディア添付ファイルに関するデータと詳細が含まれており、Spring の `org.springframework.util.MimeType` と生のメディアデータ用の `org.springframework.core.io.Resource` を利用します。

以下は、`MistralAiChatModelIT.java` から抜粋したコード例で、ユーザーテキストと画像の融合を示しています。

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

:::

または、画像 URL を使用した同等の例です。

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png"))))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

:::

::: tip
複数の画像を渡すことも可能です。
:::

この例は、モデルが入リテして `multimodal.test.png` 画像を受け取り、

![Multimodal Test Image](/spring-ai/multimodal.test.png)

"Explain what do you see on this picture?" というテキストメッセージとともに、以下のようなレスポンスを生成する様子を示しています。

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

## OpenAI API 互換性 {#_openai_api_compatibility}

Mistral は OpenAI API と互換性があり、[Spring AI OpenAI](../openai/chat.md) クライアントを使用して Mistral と通信できます。
このためには、OpenAI のベース URL を Mistral AI プラットフォームに設定し (`spring.ai.openai.chat.base-url=https://api.mistral.ai/v1`)、Mistral モデルを選択して (`spring.ai.openai.chat.model=mistral-small-latest`)、Mistral AI の API キーを設定します (`spring.ai.openai.chat.api-key=<YOUR MISTRAL API KEY>`)。

Spring AI OpenAI 経由で Mistral を使用する例については、[MistralWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/MistralWithOpenAiChatModelIT.java) テストを確認してください。

## サンプルコントローラー（自動構成） {#_sample_controller_auto_configuration}

新規の Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-mistral-ai` を追加します。

Mistral AI チャットモデルを有効化および構成するために、`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加します。

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.chat.model=mistral-small-latest
spring.ai.mistralai.chat.temperature=0.7
```

::: tip
`api-key` をご自身の Mistral AI 認証情報に置き換えてください。
:::

これにより、クラスにインジェクション可能な `MistralAiChatModel` 実装が作成されます。
以下は、テキスト生成のためにチャットモデルを使用するシンプルな `@RestController` クラスの例です。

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

## 手動構成 {#_manual_configuration}

[MistralAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatModel.java) は `ChatModel` および `StreamingChatModel` を実装しており、[低レベル MistralAiApi クライアント](#low-level-api)を使用して Mistral AI サービスに接続します。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-mistral-ai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

次に、`MistralAiChatModel` を作成し、テキスト生成に使用します。

```java
var mistralAiApi = MistralAiApi.builder()
    .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
    .build();

var chatModel = MistralAiChatModel.builder()
    .mistralAiApi(mistralAiApi)
    .options(MistralAiChatOptions.builder()
        .model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue())
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// またはストリーミングレスポンスを使用
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`MistralAiChatOptions` は、チャットリクエストの構成情報を提供します。
`MistralAiChatOptions.Builder` は流暢な（fluent）オプションビルダーです。

### 低レベル MistralAiApi クライアント {#low-level-api}

[MistralAiApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) は、[Mistral AI API](https://docs.mistral.ai/api/) 向けの軽量な Java クライアントを提供します。

プログラムから API を使用する方法を示すシンプルなスニペットを以下に示します。

```java
MistralAiApi mistralAiApi = MistralAiApi.builder()
    .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
    .build();

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 同期リクエスト
ResponseEntity<ChatCompletion> response = this.mistralAiApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue(), 0.8, false));

// ストリーミングリクエスト
Flux<ChatCompletionChunk> streamResponse = this.mistralAiApi.chatCompletionStream(
        new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue(), 0.8, true));
```

詳細については、[MistralAiApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) の JavaDoc を参照してください。

#### MistralAiApi サンプル {#_mistralaiapi_samples}

- [MistralAiApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralAiApiIT.java) テストは、この軽量ライブラリの使用方法に関する一般的な例をいくつか提供します。
- [PaymentStatusFunctionCallingIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/tool/PaymentStatusFunctionCallingIT.java) テストは、低レベル API を使用してツール関数を呼び出す方法を示しています。[Mistral AI Function Calling](https://docs.mistral.ai/guides/function-calling/) チュートリアルに基づいています。

## Mistral AI OCR {#_mistral_ai_ocr}

Spring AI は、Mistral AI による光学式文字認識（OCR: Optical Character Recognition）をサポートしています。
これにより、ドキュメントからテキストや画像データを抽出できます。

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

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

### 自動構成 {#_auto_configuration_2}

`spring-ai-starter-model-mistral-ai` スターターは、`MistralOcrApi` ビーン (`MistralAiOcrAutoConfiguration`) も自動構成します。
他の Mistral AI モデルと同様に、デフォルトで有効になっています。
Spring AI にはポータブルな OCR モデルはありません。`MistralOcrApi` をインジェクションし、以下のように呼び出します。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.ocr | Mistral AI OCR クライアントを有効にします。無効にするには `none` に設定します。 | mistral |
| spring.ai.mistralai.ocr.api-key | OCR 用の `spring.ai.mistralai.api-key` のオプションの上書き。 | - |
| spring.ai.mistralai.ocr.base-url | OCR API のベース URL。 | [api.mistral.ai](https://api.mistral.ai) |

### 低レベル MistralOcrApi クライアント {#_low_level_mistralocrapi_client}

[MistralOcrApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/ocr/MistralOcrApi.java) は、[Mistral AI OCR API](https://docs.mistral.ai/api/#tag/OCR) 向けの軽量な Java クライアントを提供します。

プログラムから API を使用する方法を示すシンプルなスニペットを以下に示します。

```java
MistralOcrApi mistralAiApi = new MistralOcrApi(System.getenv("MISTRAL_AI_API_KEY"));

String documentUrl = "https://arxiv.org/pdf/2201.04234";
MistralOcrApi.OCRRequest request = new MistralOcrApi.OCRRequest(
        MistralOcrApi.OCRModel.MISTRAL_OCR_LATEST.getValue(), "test_id",
        new MistralOcrApi.OCRRequest.DocumentURLChunk(documentUrl), List.of(0, 1, 2), true, 5, 50);

ResponseEntity<MistralOcrApi.OCRResponse> response = mistralAiApi.ocr(request);
```

詳細については、[MistralOcrApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/ocr/MistralOcrApi.java) の JavaDoc を参照してください。

#### MistralOcrApi サンプル {#_mistralocrapi_sample}

- [MistralOcrApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/ocr/MistralOcrApiIT.java) テストは、この軽量ライブラリの使用方法に関する一般的な例をいくつか提供します。