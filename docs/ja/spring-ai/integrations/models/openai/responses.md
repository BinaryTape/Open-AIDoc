# OpenAI Responses API

Spring AIは、[OpenAI Chat](./chat.md)で説明されているChat Completionsのモデルに加えて、2つ目のOpenAI `ChatModel`である`OpenAiResponsesChatModel`を通じてOpenAIのResponses API（`/v1/responses`）をサポートしています。

Responses APIは、OpenAIの新しい機能が投入されるエンドポイントです。
これを選択する理由は2つあります：

- ***ツール呼び出し（tool calling）と推論（reasoning）の併用。*** GPT-5.4以降、Chat Completionsではreasoning effortが`none`以外の場合のツール呼び出しをサポートしていません。
  Responsesではサポートしています。
  最新のフラグシップモデルでエージェントを構築する場合、これは単なる機能不足ではなく、正確性における決定的な差（gap）となります。
- ***推論の要約とサーバー実行ツール。*** Web検索、ファイル検索、コードインタープリター、リモートMCP、画像生成がOpenAI自身のリクエスト内で実行され、推論の要約は隠蔽されずに返されます。

::: warning
`OpenAiResponsesChatModel`は***ステートレス***です。
すべての呼び出しで`Prompt`全体が送信され、OpenAI側で会話を記憶するよう要求されることはありません。
ここでの「Responses API」は「OpenAIがスレッドを保持してくれる」という意味ではありません。[ステートレス性](#statelessness)を参照してください。
:::

::: warning
チャットメモリリポジトリのうち、推論を含めた完全な会話を保持するのは`InMemoryChatMemoryRepository`のみです。
[セッションメモリ](../../../memory/session/index.md)は各メッセージのパーツを保存するため、[JDBCリポジトリ](../../stores/session-jdbc.md)などのそのリポジトリでも推論が保持されます。

連続性が失われた場合でも会話は機能し、回答の正確性も保たれます。モデルはターンごとに最初から推論を行います。
単一のツールループ内では、チャットメモリがループの外側に位置するため、連続性は常に維持されます。
:::

## 前提条件 {#_prerequisites}

[OpenAI Chat](./chat.md)と同様です。`spring.ai.openai.api-key`経由でAPIキーが設定されており、クラスパスに`spring-ai-starter-model-openai`スターターが存在することです。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

## エンドポイントの選択 {#_selecting_the_endpoint}

OpenAIはSpring AIのデフォルトのチャットプロバイダーであり、`ChatClient`の自動構成には厳密に1つの`ChatModel` Beanが必要です。そのため、2つのOpenAIエンドポイントは両方が構成されるのではなく、排他的に選択されます。
1つのプロパティでどちらを取得するかを選択します：

```properties
# chat-completions (default) | responses
spring.ai.openai.chat.api=responses
```

`responses`を指定すると、自動構成によって単一の`OpenAiResponsesChatModel` Beanが作成され、`OpenAiChatModel` Beanは作成されません。
接続設定は変わらず`spring.ai.openai`の下に配置されます。

もし両方を真に使用したい場合（例えば安価な分類にはChat Completionsを使用し、エージェントにはResponsesを使用するなど）、このプロパティをデフォルトのままにし、2つ目のモデルをご自身で宣言してください：

```java
@Bean
OpenAiResponsesChatModel agentChatModel() {
	return OpenAiResponsesChatModel.builder()
		.options(OpenAiResponsesChatOptions.builder()
			.model("gpt-5.4-mini")
			.reasoningEffort("medium")
			.build())
		.build();
}
```

2つ目の`ChatModel` Beanが存在すると`ChatClient`の自動構成があいまいになるため、一方に`@Primary`を付与するか、`ChatClient`インスタンスを明示的に構築してください。

## チャットプロパティ {#_chat_properties}

`spring.ai.openai.responses`プレフィックスでモデルを構成します。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.responses.model | 使用するモデル。 | `gpt-5.4-mini` |
| spring.ai.openai.responses.max-output-tokens | 生成されるトークンの上限（推論トークンを含む）。 | - |
| spring.ai.openai.responses.temperature | サンプリング温度。 | - |
| spring.ai.openai.responses.top-p | 核サンプリング（Nucleus sampling）。 | - |
| spring.ai.openai.responses.reasoning-effort | `none`、`minimal`、`low`、`medium`、または`high`。 | - |
| spring.ai.openai.responses.reasoning-summary | `auto`、`concise`、または`detailed`。 | - |
| spring.ai.openai.responses.verbosity | `low`、`medium`、または`high`。 | - |
| spring.ai.openai.responses.strict | ツールスキーマを厳格（strict）として送信するかどうか。 | false |
| spring.ai.openai.responses.parallel-tool-calls | モデルが一度に複数のツールを要求できるかどうか。 | - |
| spring.ai.openai.responses.max-tool-calls | 1回のレスポンスにおけるツール呼び出しの上限。 | - |
| spring.ai.openai.responses.tool-choice | `auto`、`none`、`required`、または関数名やホストされたツールタイプを指定するJSONオブジェクト。 | - |
| spring.ai.openai.responses.include | 追加のレスポンスフィールド（例: `web_search_call.results`）。 | - |
| spring.ai.openai.responses.truncation | コンテキストオーバーフロー時にアイテムを破棄する場合は`auto`、失敗させる場合は`disabled`。 | - |
| spring.ai.openai.responses.service-tier | 処理階層（Processing tier）。 | - |
| spring.ai.openai.responses.prompt-cache-key | プロンプトキャッシュ用のキャッシュキー。 | - |
| spring.ai.openai.responses.safety-identifier | 安定した、個人を特定しないエンドユーザーID。 | - |
| spring.ai.openai.responses.metadata | レスポンスに添付される任意のキー/値ペア。 | - |
| spring.ai.openai.responses.extra-body | 追加のリクエストボディプロパティ。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.enabled | サーバー側Web検索を有効にする。 | false |
| spring.ai.openai.responses.hosted-tools.web-search.search-context-size | `low`、`medium`、または`high`。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.allowed-domains | 結果をこれらのドメインに制限する。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.vector-store-ids | 検索対象のベクトルストア。1つ設定するとツールが有効になります。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.max-num-results | 最大結果件数。 | - |
| spring.ai.openai.responses.hosted-tools.code-interpreter.enabled | サーバー側Python実行を有効にする。 | false |
| spring.ai.openai.responses.hosted-tools.image-generation.enabled | サーバー側画像生成を有効にする。 | false |

::: info
デフォルトモデルである`gpt-5.4-mini`は、デフォルトであるreasoning effortが`none`の場合にのみ`temperature`および`top-p`を受け付けます。
:::

接続プロパティ（`api-key`、`base-url`、`timeout`、`max-retries`、`proxy`、`custom-headers`、Microsoft FoundryおよびGitHub Modelsフラグ）は`spring.ai.openai`配下の他のOpenAIモデルと共有され、`spring.ai.openai.responses`の下でモデルごとにオーバーライドできます。

これらはすべて、`OpenAiResponsesChatOptions`を介してリクエストごとに設定することもできます：

```java
ChatResponse response = chatModel.call(new Prompt("Plan a two-day trip to Rome.",
		OpenAiResponsesChatOptions.builder()
			.model("gpt-5.4-mini")
			.reasoningEffort("medium")
			.reasoningSummary("auto")
			.maxOutputTokens(1024)
			.build()));
```

## ステートレス性 {#statelessness}

Spring AIは現在、Responses APIのステートレスモードのみを実装しています。

そのため、すべてのリクエストで`store: false`が送信され、構成することはできません。好みの問題ではなく、正確性の観点から2つの理由があります：

- OpenAI側で保持すべきものが存在しないため。
  会話は`Prompt`内に存在し、`previous_response_id`もサーバー側の会話もサポートされていないため、保存されたレスポンスは誰も読まないコピーにしかなりません。
- これが推論のリプレイ（reasoning replay）を機能させる唯一の方法であるため。
  `store: true`の場合、OpenAIは`previous_response_id`が参照できるように推論をサーバー側に保持し、送り返すための推論を返却しません。そのため`include: ["reasoning.encrypted_content"]`を指定しても何も得られず、連続性が暗黙のうちに失われます。

したがって、レスポンスはSpring AIのためにOpenAI側に保持されることはありません。リクエスト自体には引き続き組織のデータ保持ポリシーが適用されます。

## アシスタントターンのロスレスな再生 {#lossless-replay}

推論モデルは、その思考プロセス（chain of thought）をユーザーが読むことのできない***不透明な暗号化BLOB（opaque encrypted blob）***として返します。
ツール呼び出しや後続のターンをまたいでモデルの思考の連続性を維持するには、次のリクエストでその全く同じBLOBを送り返す必要があります。
これを省いてもエラーは発生しませんが、回答の質の低下、トークンの増加、および重複した処理が発生します。

したがって、アシスタントのターン全体は単一のメッセージではなく、型付きアイテムのトランスクリプト（推論アイテム、それに続いて生成された関数呼び出し、その後のテキストメッセージ）となります。
このトランスクリプトは、アシスタントメッセージの順序付けられた`List<MessagePart>`（アイテムごとに1つのパート）となるため、インターリーブ（交互の配置）が維持され、暗号化BLOBはそれが属する推論とともに伝達されます：

| 出力アイテム | メッセージパート |
| --- | --- |
| `reasoning` | `payload()`が`OpaquePayload("openai.responses", "encrypted_content", <blob>)`である`ReasoningPart` |
| `message` | `TextPart` |
| `function_call` | `ToolCall.id()`が`call_id`である`ToolCallPart` |
| 結果を伴う`image_generation_call` | `MediaPart`（`getMedia()`経由でもアクセス可能） |
| その他（SDKがまだモデル化していないアイテムタイプを含む） | アイテムをそのまま保持する`UnknownPart` |

次のリクエストでは、各パートが順序どおりに元のアイテムへと復元されます。
アイテムID、アイテムのステータス、およびアシスタントメッセージの`phase`は、パートの`attributes()`に付随して伝達されます。これらがないとアイテムを再構築できないためです。

意図的にリプレイされないものが2つあります。1つは前のアシスタントターンの引用`annotations`（生成メタデータ上では読み取り可能ですが、モデルにとっては不要なもの）、もう1つは生成されたメディア（APIに入力アイテムが存在しないため）です。

推論パートは、そのペイロードがこのプロバイダーから提供されたものである場合にのみリプレイされ、これは`ReasoningPart.replayableTo("openai.responses")`によってレポートされます。
Responses APIは独自の暗号化コンテンツを含まない推論を拒否するため、AnthropicやBedrockによって生成された推論パート、または途中でペイロードが失われた推論パートは、送信されて拒否されるのではなく、`DEBUG`ログを出力してスキップされます。
ターンは引き続き処理され、モデルは単に最初から推論を行います。

## ツール呼び出し {#_tool_calling}

アプリケーション側のツールは、`ToolCallingAdvisor`を介して`OpenAiChatModel`とまったく同様に機能します。
モデル自身がツールループを実行することはありません。

```java
String answer = ChatClient.create(chatModel)
	.prompt()
	.advisors(ToolCallingAdvisor.builder().build())
	.tools(new WeatherTools())
	.user("What is the weather in Paris?")
	.call()
	.content();
```

このエンドポイントに固有の動作が2つあります：

- `strict`を設定しない限り、***ツールスキーマは非厳格（non-strict）として送信されます***。
  Responses APIはこのフラグが省略された場合にstrictモードを試行しますが、Spring AIによって生成されたスキーマは多くの場合それを満たしません。そのため、これを明示的に送信することで、両方のOpenAIモデル間でツールの動作を同一に保ちます。
- ***サーバー実行ツールがツール呼び出しとして表示されることはありません***。
  これらは代わりに生成メタデータの`openai.responses.hosted_tool_calls`キーの下にレポートされるため、`ToolCallingAdvisor`が`web_search`という名前のローカルコールバックを探すことはありません。

## サーバー実行ツール {#_server_executed_tools}

これらはOpenAIのリクエスト内で実行されます。アプリケーション側で実行する処理はありません。

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5.4-mini")
	.hostedTools(
			new HostedTool.WebSearch("high", List.of("spring.io")),
			HostedTool.FileSearch.of("vs_abc123"),
			HostedTool.CodeInterpreter.of(),
			HostedTool.Mcp.of("my-server", "https://mcp.example.com"),
			HostedTool.ImageGeneration.of())
	.build();
```

`HostedTool.Raw`は、Spring AIが型を定義する前にOpenAIがリリースしたツールのためのエスケープハッチです：

```java
new HostedTool.Raw(Map.of("type", "local_shell"))
```

Web検索やファイル検索からの引用は、生成メタデータの`annotations`キーの下に格納されます。
生成された画像はアシスタントメッセージ上の`Media`として届き、アイテムがレポートする`output_format`でラベル付けされます。

MCP承認のラウンドトリップは実装されていないため、`HostedTool.Mcp`は構築時に`requireApproval = "always"`を拒否します。`mcp_approval_request`が発生するとツールが実行されずにターンが終了してしまうためです。
`never`を使用してください。

## 推論 {#_reasoning}

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5.4-mini")
	.reasoningEffort("medium")
	.reasoningSummary("auto")
	.build();

ChatResponse response = chatModel.call(new Prompt("...", options));
String summary = response.getResult().getMetadata().get(OpenAiResponsesMetadata.REASONING_CONTENT);
```

OpenAIが生の推論テキストを返すことはありません。要約と暗号化BLOBのみを返します。
推論トークン数は、ネイティブの使用量オブジェクトである`response.getMetadata().getUsage().getNativeUsage()`から取得できます。

Spring AIは常にリクエストに`include: ["reasoning.encrypted_content"]`を追加します。
これはこのモデルにおける2つしかないフレームワークレベルのデフォルト設定の1つであり、正確性のために存在します。BLOBが返されない場合、推論ターンのリプレイは単に劣化するだけでなく不可能になります。
もう1つのデフォルト設定は、前述の非厳格なツールスキーマです。

## 構造化出力 {#_structured_output}

`ChatClient.entity()`はそのまま機能します。
内部的には、`response_format`が`text.format`に変換されます。

```java
ActorFilms films = ChatClient.create(chatModel)
	.prompt("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class);
```

## マルチモーダル入力 {#_multimodal_input}

画像（URLまたはバイト配列）およびPDFがサポートされています。

::: code-group

```java [MediaPart]
var media = Media.builder()
    .mimeType(MimeTypeUtils.IMAGE_PNG)
    .data(new ClassPathResource("/chart.png"))
    .build();

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain this chart."))
    .part(MediaPart.of(media))
    .build();

String description = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();
```

```java [media(…)]
var media = Media.builder()
    .mimeType(MimeTypeUtils.IMAGE_PNG)
    .data(new ClassPathResource("/chart.png"))
    .build();

String description = ChatClient.create(chatModel)
    .prompt()
    .user(user -> user.text("Explain this chart.").media(media))
    .call()
    .content();
```

:::

音声の入力および出力はこのエンドポイントではサポートされておらず、明確なメッセージとともに拒否されます。音声には`OpenAiChatModel`を使用してください。

## ターントランスクリプトへの型安全なアクセス {#_typed_access_to_the_turn_transcript}

フラット化されたメッセージではなくトランスクリプトを取得したい場合は、パーツを読み取ります：

```java
ChatResponse response = chatModel.call(new Prompt("..."));
AssistantMessage message = response.getResult().getOutput();

for (MessagePart part : message.getParts()) {
	if (part instanceof ReasoningPart reasoning) {
		System.out.println("thought: " + reasoning.summary());
	}
	else if (part instanceof ToolCallPart toolCall) {
		System.out.println("calls: " + toolCall.toolCall().name());
	}
	else if (part instanceof UnknownPart hostedTool) {
		System.out.println("ran server-side: " + hostedTool.kind());
	}
}
```

`getReasoning()`、`getToolCalls()`、`getMedia()`、および`getText()`は同じリストに対するビューであるため、使い慣れたアクセサーも引き続き機能します。
OpenAI固有の`AssistantMessage`サブクラスは存在しません。パーツはプロバイダー非依存であり、これによりストリーミング集約後やチャットメモリのラウンドトリップ後でもリプレイが機能し続けます。

## メタデータリファレンス {#metadata-reference}

アシスタントメッセージにはメタデータが含まれません。
ターンがそのパーツ以外にレポートするすべての情報は、メッセージではなく1つのレスポンスを記述するものであるため、生成およびレスポンスのメタデータ上に存在します。メッセージのメタデータは一部のチャットメモリリポジトリで永続化され、他のリポジトリでは破棄されるため、重要な情報を配置する場所としては適していません。
これは、メッセージ上に`id`、`role`、`finishReason`、`refusal`、`annotations`、および`reasoningContent`を公開する`OpenAiChatModel`とは異なります。
以下のキーは適用可能な箇所でそれらの名前を維持しているため、Beanを交換しても読み取り場所が変わるだけです。

生成メタデータ（`response.getResult().getMetadata()`で読み取り）：

| キー | 意味 |
| --- | --- |
| `getFinishReason()` | キー経由ではなく型付きアクセサーによる`STOP`、`TOOL_CALLS`、`LENGTH`、または`CONTENT_FILTER` |
| `openai.responses.status` | `completed`、`incomplete`、`failed`、… |
| `openai.responses.incomplete_reason` | `max_output_tokens`または`content_filter` |
| `openai.responses.hosted_tool_calls` | `{type, id, status}`エントリとしてのサーバー実行ツール呼び出し |
| `refusal` | モデルの拒絶テキスト、または空文字列 |
| `annotations` | 生成されたテキストに添付された引用 |
| `reasoningContent` | 推論の要約（推論アイテム間は改行、1つのアイテムの要約エントリ間は空行で区切られます） |

`reasoningContent`はフラット化されたビューであり、`OpenAiChatModel`およびDeepSeekが使用するキーの下で公開されます。
正式な形式は`ReasoningPart`であり、各推論アイテムを個別に分離し、それが正当化したツール呼び出しの間の適切な位置に保持し、リプレイに必要な暗号化コンテンツを保持します。

`openai.responses.hosted_tool_calls`は単一リクエスト内のアクティビティを要約するため、次のターンでリプレイするものはありません。各アイテムの信頼できるコピーは、マッピング先となった`UnknownPart`であり、アイテムをそのまま保持しています。

`annotations`キーは`OpenAiChatModel`と名前のみが一致しています。
このモデルは`List<Map<String, Object>>`を公開しますが、`OpenAiChatModel`はOpenAI SDK独自のannotationオブジェクトを公開します。Beanを切り替える際には、エントリをキャストするコードの調整が必要です。

レスポンスメタデータ（`response.getMetadata()`で読み取り）：

| キー | 意味 |
| --- | --- |
| `getId()` | 型付きアクセサーによるレスポンスの`resp_…` ID |
| `openai.responses.created_at` | エポックからの秒数で表されるレスポンス作成時刻 |
| `openai.responses.status` | `completed`、`incomplete`、`failed`、… |
| `openai.responses.incomplete_reason` | `max_output_tokens`または`content_filter` |

`response.getMetadata()`はストリーミング集約中に固定フィールドセットから再構築されるため、`openai.responses.*`キーはストリーミングされる各チャンクには存在しますが、集約されたレスポンスには存在しないことに注意してください。
`getId()`、`getModel()`、および`getUsage()`は集約後も残ります。

終了理由（Finish reasons）：
`STOP`、`TOOL_CALLS`、`LENGTH`（`max_output_tokens`による不完全）、および`CONTENT_FILTER`。
`failed`レスポンスは、空の回答を返すのではなく`OpenAiResponsesException`をスローします。

## 制限事項 {#_limitations}

| 項目 | 動作 |
| --- | --- |
| `n`、stopシーケンス、frequency/presenceペナルティ、`seed`、`logit_bias`、`topK` | Responsesに対応する機能はありません。オプションごとに一度警告が出力され、無視されます。 |
| 音声入力および出力 | エンドポイントでサポートされていません。明確なメッセージとともに拒否されます。 |
| サーバー側の会話状態 | 実装されていません。[ステートレス性](#statelessness)を参照してください。 |
| `store` | 保存されたレスポンスはリプレイするための推論を返さないため、常に`false`として送信され、構成できません。[ステートレス性](#statelessness)を参照してください。 |
| バックグラウンド実行、コンテキスト圧縮、MCP承認、WebSocketモード | 実装されていません。 |
| ターン間の推論の連続性 | メッセージパーツを永続化しないため、`InMemoryChatMemoryRepository`以外のチャットメモリリポジトリでは失われます。`InMemoryChatMemoryRepository`、[セッションメモリ](../../../memory/session/index.md)リポジトリ、およびツールループ内では維持されます。[ロスレスな再生](#lossless-replay)を参照してください。 |
| OpenAI互換バックエンド（vLLM、Ollama、LiteLLM、ゲートウェイ） | 多くの場合`/v1/chat/completions`は実装していますが、`/v1/responses`は実装していません。そのため、Chat Completionsがデフォルトのまま維持されています。 |
| GitHub Models | GitHub ModelsはResponses APIをサポートしていません。 |

## Chat Completionsからの移行 {#_migrating_from_chat_completions}

1. `spring.ai.openai.chat.api=responses`を設定します。
2. オプションプロパティを`spring.ai.openai.chat.**`から`spring.ai.openai.responses.**`に移動します。
   ほとんどの名前はそのまま引き継がれます。`max-tokens`は`max-output-tokens`になり、`response-format`/`verbosity`は利用者の視点からは変わりません。
3. `n`、stopシーケンス、ペナルティ、`seed`、または`logit_bias`の設定はここでは無視されるため削除します。
4. アシスタントメッセージのメタデータからの`id`、`role`、`finishReason`、`refusal`、`annotations`、または`reasoningContent`の読み取りを、`response.getResult().getMetadata()`からの読み取りに移行します。
   このモデルはメッセージ上には何も公開しません。[メタデータリファレンス](#metadata-reference)を参照してください。
5. ターン間で推論の連続性に依存している場合は、`InMemoryChatMemoryRepository`または[セッションメモリ](../../../memory/session/index.md)を使用してください。
   他のチャットメモリリポジトリはメッセージパーツを永続化しないため、連続性が失われます。
6. `store`の設定を削除します。
   このエンドポイントは常に`store=false`を送信します。Chat Completionsの出力をOpenAIが保持することに依存していた場合、ここではそれが機能しなくなります。
7. リクエスト時の`OpenAiChatOptions`を`OpenAiResponsesChatOptions`に置き換えます。
   `OpenAiChatOptions`ビルダーは他のプロバイダーのオプションと同様にこのモデルにマージされます。`model`、`temperature`、`top-p`、`max-tokens`、およびツールは引き継がれますが、`reasoningEffort`、`responseFormat`、`toolChoice`などのOpenAI固有の設定は引き継がれません。
8. `ChatClient`のコード、advisor、`.tools()`、および`.entity()`を変更する必要はありません。