# OpenAI Responses API

Spring AI は、[OpenAI Chat](./openai-chat.md) で説明されている Chat Completions に対応するモデルに加えて、2 つ目の OpenAI `ChatModel` である `OpenAiResponsesChatModel` を通じて OpenAI の Responses API（`/v1/responses`）をサポートしています。

Responses API は、OpenAI の新機能が投入されるエンドポイントです。
これを選択する理由は 2 つあります。

- ***推論（Reasoning）とツール呼び出し（Tool calling）の併用。*** GPT-5.4 以降、Chat Completions では `none` 以外の推論エフォート（reasoning effort）を指定したツール呼び出しがサポートされていません。Responses ではサポートされています。現在のフラッグシップモデルでエージェントを構築する場合、これは単なる機能の不足ではなく、動作の正確性に関わる問題です。
- ***推論サマリーとサーバー実行ツール。*** Web 検索、ファイル検索、コードインタープリター、リモート MCP、画像生成が OpenAI 自身のリクエスト内で実行され、推論サマリーは非表示にされず返却されます。

::: warning
`OpenAiResponsesChatModel` は***ステートレス（stateless）***です。
すべての呼び出しで `Prompt` 全体が送信されます。OpenAI 側に会話を記憶するよう要求することはありません。
ここでの「Responses API」は「OpenAI がスレッドを保存してくれる」という意味ではありません。詳細は [ステートレス性（Statelessness）](#statelessness) を参照してください。
:::

::: warning
メッセージパートを永続化できるチャットメモリリポジトリがまだないため、（推論を含む）完全な会話を保持できるのは `InMemoryChatMemoryRepository` のみです。
メモリの実装は 2.1.0-M2 で予定されています。

連続性が失われた場合でも会話自体は引き続き機能し、回答も正確なままです。モデルは各ターンで最初から推論を行います。
チャットメモリはループの外部に位置するため、単一のツールループ内では連続性が常に保持されます。
:::

## 前提条件 {#_prerequisites}

[OpenAI Chat](./openai-chat.md) と同様に、`spring.ai.openai.api-key` を介して設定された API キーと、クラスパス上の `spring-ai-starter-model-openai` スターターが必要です。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

## エンドポイントの選択 {#_selecting_the_endpoint}

OpenAI は Spring AI のデフォルトのチャットプロバイダーであり、`ChatClient` の自動構成には正確に 1 つの `ChatModel` Bean が必要なため、2 つの OpenAI エンドポイントは両方が構成されるのではなく相互排他的になっています。
どのエンドポイントを使用するかは、1 つのプロパティで選択します。

```properties
# chat-completions (デフォルト) | responses
spring.ai.openai.chat.api=responses
```

`responses` を指定すると、自動構成によって単一の `OpenAiResponsesChatModel` Bean が作成され、`OpenAiChatModel` Bean は作成されません。
接続設定は変わらず `spring.ai.openai` の下に配置されます。

安価な分類処理には Chat Completions を使い、エージェントには Responses を使うなど、両方を真に併用したい場合は、このプロパティをデフォルトのままにして、2 つ目のモデルを手動で宣言してください。

```java
@Bean
OpenAiResponsesChatModel agentChatModel() {
	return OpenAiResponsesChatModel.builder()
		.options(OpenAiResponsesChatOptions.builder()
			.model("gpt-5-mini")
			.reasoningEffort("medium")
			.build())
		.build();
}
```

2 つ目の `ChatModel` Bean が存在すると `ChatClient` の自動構成があいまいになるため、一方に `@Primary` を付与するか、`ChatClient` インスタンスを明示的に構築してください。

## チャットプロパティ {#_chat_properties}

モデルの設定には `spring.ai.openai.responses` プレフィックスを使用します。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.responses.model | 使用するモデル。 | gpt-5-mini |
| spring.ai.openai.responses.max-output-tokens | 生成されるトークンの上限（推論トークンを含む）。 | - |
| spring.ai.openai.responses.temperature | サンプリング温度。 | - |
| spring.ai.openai.responses.top-p | クアッドサンプリング（Nucleus sampling）。 | - |
| spring.ai.openai.responses.reasoning-effort | `none`、`minimal`、`low`、`medium`、または `high`。 | - |
| spring.ai.openai.responses.reasoning-summary | `auto`、`concise`、または `detailed`。 | - |
| spring.ai.openai.responses.verbosity | `low`、`medium`、または `high`。 | - |
| spring.ai.openai.responses.strict | ツールスキーマを厳格（strict）として送信するかどうか。 | false |
| spring.ai.openai.responses.parallel-tool-calls | モデルが一度に複数のツールを要求できるかどうか。 | - |
| spring.ai.openai.responses.max-tool-calls | 1 つのレスポンス内でのツール呼び出しの上限数。 | - |
| spring.ai.openai.responses.tool-choice | `auto`、`none`、`required`、または関数名やホストされたツールタイプを指定する JSON オブジェクト。 | - |
| spring.ai.openai.responses.include | 追加のレスポンスフィールド（例: `web_search_call.results`）。 | - |
| spring.ai.openai.responses.truncation | コンテキストオーバーフロー時にアイテムを破棄する場合は `auto`、エラーにする場合は `disabled`。 | - |
| spring.ai.openai.responses.service-tier | 処理ティア。 | - |
| spring.ai.openai.responses.prompt-cache-key | プロンプトキャッシュ用のキャッシュキー。 | - |
| spring.ai.openai.responses.safety-identifier | 個人を特定しない安定したエンドユーザー ID。 | - |
| spring.ai.openai.responses.metadata | レスポンスに添付される任意のキー/値ペア。 | - |
| spring.ai.openai.responses.extra-body | リクエストボディの追加プロパティ。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.enabled | サーバー側の Web 検索を有効にするかどうか。 | false |
| spring.ai.openai.responses.hosted-tools.web-search.search-context-size | `low`、`medium`、または `high`。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.allowed-domains | 結果をこれらのドメインに制限。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.vector-store-ids | 検索対象のベクターストア。設定するとツールが有効になります。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.max-num-results | 最大結果数。 | - |
| spring.ai.openai.responses.hosted-tools.code-interpreter.enabled | サーバー側の Python 実行を有効にするかどうか。 | false |
| spring.ai.openai.responses.hosted-tools.image-generation.enabled | サーバー側の画像生成を有効にするかどうか。 | false |

接続プロパティ（`api-key`、`base-url`、`timeout`、`max-retries`、`proxy`、`custom-headers`、Microsoft Foundry および GitHub Models のフラグ）は `spring.ai.openai` の下にある他の OpenAI モデルと共有され、`spring.ai.openai.responses` の下でモデルごとにオーバーライドできます。

これらはすべて、`OpenAiResponsesChatOptions` を介してリクエストごとに設定することもできます。

```java
ChatResponse response = chatModel.call(new Prompt("Plan a two-day trip to Rome.",
		OpenAiResponsesChatOptions.builder()
			.model("gpt-5-mini")
			.reasoningEffort("medium")
			.reasoningSummary("auto")
			.maxOutputTokens(1024)
			.build()));
```

## ステートレス性 {#statelessness}

Spring AI は現在、Responses API のステートレスモードのみを実装しています。

そのため、すべてのリクエストで `store: false` が送信され、これを設定で変更することはできません。
これには好みの問題ではなく、正しさを保つための 2 つの理由があります。

- OpenAI 側で保持するものが存在しないため。会話は `Prompt` 内に存在し、`previous_response_id` もサーバー側の会話もサポートされていないため、保存されたレスポンスは誰も読まないコピーにすぎなくなります。
- これが推論のリプレイ（replay）を機能させる唯一の方法であるため。`store: true` を指定すると、OpenAI は `previous_response_id` で参照できるように推論をサーバー側に保持し、送り返すための推論を返却しないため、`include: ["reasoning.encrypted_content"]` は何も返さず、連続性が暗黙的に失われます。

したがって、Spring AI の代理として OpenAI がレスポンスを保持することはありません。リクエスト自体には組織のデータ保持ポリシー設定が引き続き適用されます。

## アシスタントターンの完全なリプレイ {#lossless-replay}

推論モデルは、その思考過程（Chain of Thought）を人間が読むことのできない***不透明な暗号化 blob***として返します。
ツール呼び出しや後続のターンをまたいでモデルの思考の筋道を維持するには、次のリクエストでそのまったく同じ blob をそのまま渡す必要があります。
これを渡さなくてもエラーにはなりませんが、回答の質の低下、トークンの浪費、重複した作業が発生します。

したがって、アシスタントのターン全体は 1 つのメッセージではなく、型付けされたアイテムの記録（トランスクリプト）になります。つまり、推論アイテム、それが生成した関数呼び出し、そしてテキストメッセージという構成です。
このトランスクリプトはアシスタントメッセージの順序付けられた `List<MessagePart>`（アイテムごとに 1 つのパート）となるため、交互配置が維持され、暗号化 blob はそれが属する推論とともに送られます。

| 出力アイテム | メッセージパート |
| --- | --- |
| `reasoning` | `ReasoningPart`。その `payload()` は `OpaquePayload("openai.responses", "encrypted_content", <blob>)` |
| `message` | `TextPart` |
| `function_call` | `ToolCallPart`。その `ToolCall.id()` は `call_id` |
| 結果を伴う `image_generation_call` | `MediaPart`。`getMedia()` からも参照可能 |
| SDK がまだモデル化していないアイテムタイプを含むその他のすべてのもの | アイテムをそのまま保持する `UnknownPart` |

次のリクエストでは、各パートがパートの順序に従って元のアイテムへと復元されます。
アイテムはこれらなしでは再構築できないため、アイテム ID、アイテムステータス、およびアシスタントメッセージの `phase` はパートの `attributes()` に保持されます。

意図的にリプレイされないものが 2 つあります。前回のアシスタントターンの引用 `annotations`（生成メタデータ上では読み取り可能ですが、モデルにとっては不要なため）と、生成されたメディア（API に入力アイテムが存在しないため）です。

推論パートは、そのペイロードがこのプロバイダーから提供された場合にのみリプレイされ、これは `ReasoningPart.replayableTo("openai.responses")` で通知されます。
Responses API は独自の暗号化コンテンツが含まれていない推論を拒否するため、Anthropic や Bedrock によって生成された推論パートや、途中でペイロードが失われた推論パートは、送信して拒否されるのではなく、`DEBUG` ログを出力してスキップされます。
ターンは引き続き処理され、モデルは単に最初から推論を行います。

## ツール呼び出し {#_tool_calling}

アプリケーション側のツールは、`ToolCallingAdvisor` を介して `OpenAiChatModel` とまったく同様に機能します。
モデル自身はツールループを実行しません。

```java
String answer = ChatClient.create(chatModel)
	.prompt()
	.advisors(ToolCallingAdvisor.builder().build())
	.tools(new WeatherTools())
	.user("What is the weather in Paris?")
	.call()
	.content();
```

このエンドポイント固有の動作が 2 つあります。

- `strict` を設定しない限り、***ツールスキーマは非厳格（non-strict）として送信されます***。フラグが省略されると Responses API は厳格モード（strict mode）を試行しますが、Spring AI が生成するスキーマはこれを満たさないことが多いため、明示的に送信することで、両方の OpenAI モデル間でツールの動作を同一に保ちます。
- ***サーバー実行ツールがツール呼び出しとして現れることはありません。***
  これらは生成メタデータの `openai.responses.hosted_tool_calls` キーの下に報告されるため、`ToolCallingAdvisor` が `web_search` という名前のローカルコールバックを探すことはありません。

## サーバー実行ツール {#_server_executed_tools}

これらは OpenAI のリクエスト内で実行されるため、アプリケーション側で実行する処理はありません。

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5-mini")
	.hostedTools(
			new HostedTool.WebSearch("high", List.of("spring.io")),
			HostedTool.FileSearch.of("vs_abc123"),
			HostedTool.CodeInterpreter.of(),
			HostedTool.Mcp.of("my-server", "https://mcp.example.com"),
			HostedTool.ImageGeneration.of())
	.build();
```

`HostedTool.Raw` は、Spring AI で型定義される前に OpenAI から提供されたツールのためのエスケープハッチです。

```java
new HostedTool.Raw(Map.of("type", "local_shell"))
```

Web 検索およびファイル検索からの引用は、生成メタデータの `annotations` キーの下に格納されます。
生成された画像はアシスタントメッセージの `Media` として届き、アイテムが報告する `output_format` でラベル付けされます。

MCP 承認のラウンドトリップは実装されていないため、`HostedTool.Mcp` は構築時に `requireApproval = "always"` を拒否します。`mcp_approval_request` はツールを実行せずにターンを終了させてしまうためです。`never` を使用してください。

## 推論（Reasoning） {#_reasoning}

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5-mini")
	.reasoningEffort("medium")
	.reasoningSummary("auto")
	.build();

ChatResponse response = chatModel.call(new Prompt("...", options));
String summary = response.getResult().getMetadata().get(OpenAiResponsesMetadata.REASONING_CONTENT);
```

OpenAI が推論の生テキストを返すことはなく、サマリーと暗号化 blob のみが返されます。
推論トークン数は、ネイティブの使用状況オブジェクトである `response.getMetadata().getUsage().getNativeUsage()` から取得できます。

Spring AI は常にリクエストに `include: ["reasoning.encrypted_content"]` を追加します。
これはこのモデルにおける 2 つしかないフレームワークレベルのデフォルト設定の 1 つであり、正確性を担保するために存在します。blob が返されない場合、推論ターンのリプレイは性能低下にとどまらず、完全に不可能になります。
もう 1 つのデフォルト設定は、前述の非厳格なツールスキーマです。

## 構造化出力 {#_structured_output}

`ChatClient.entity()` は変更なしでそのまま動作します。
内部では、`response_format` が `text.format` に変換されます。

```java
ActorFilms films = ChatClient.create(chatModel)
	.prompt("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class);
```

## マルチモーダル入力 {#_multimodal_input}

画像（URL またはバイト配列）と PDF がサポートされています。

```java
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

音声の入力および出力はこのエンドポイントではサポートされておらず、明確なメッセージとともに拒否されます。音声には `OpenAiChatModel` を使用してください。

## ターントランスクリプトへの型付けされたアクセス {#_typed_access_to_the_turn_transcript}

フラット化されたメッセージではなくトランスクリプトを取得したい場合は、パーツを読み取ります。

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

`getReasoning()`、`getToolCalls()`、`getMedia()`、`getText()` は同じリストに対するビューであるため、使い慣れたアクセサーを引き続き使用できます。
OpenAI 固有の `AssistantMessage` サブクラスは存在しません。各パーツはプロバイダー非依存であり、これによってストリーミングの集約後やチャットメモリのラウンドトリップ後でもリプレイが機能し続けます。

## メタデータリファレンス {#metadata-reference}

アシスタントメッセージにはメタデータが含まれません。
ターンがそのパーツ以外に報告するすべての内容は、メッセージではなく 1 つのレスポンスを説明するものであるため、生成およびレスポンスのメタデータ上に配置されます。メッセージのメタデータは一部のチャットメモリリポジトリでは永続化され、他のリポジトリでは破棄されるため、重要な情報を格納する場所としては不適切です。
これは、`id`、`role`、`finishReason`、`refusal`、`annotations`、`reasoningContent` をメッセージ上に公開する `OpenAiChatModel` とは異なります。
以下のキーは該当する箇所でそれらの名前を保持しているため、Bean を差し替えても読み取り元が変わるだけです。

生成メタデータ（`response.getResult().getMetadata()` で読み取り）：

| キー | 意味 |
| --- | --- |
| `getFinishReason()` | キー経由ではなく型付きアクセサーによる `STOP`、`TOOL_CALLS`、`LENGTH`、または `CONTENT_FILTER` |
| `openai.responses.status` | `completed`、`incomplete`、`failed` など |
| `openai.responses.incomplete_reason` | `max_output_tokens` または `content_filter` |
| `openai.responses.hosted_tool_calls` | `{type, id, status}` エントリとしてのサーバー実行ツール呼び出し |
| `refusal` | モデルの拒絶テキスト、または空文字列 |
| `annotations` | 生成されたテキストに添付された引用 |
| `reasoningContent` | 推論アイテムごとに 1 行の推論サマリー |

`reasoningContent` はフラット化されたビューであり、`OpenAiChatModel` や DeepSeek が使用するキーの下で公開されます。
正式な形式は `ReasoningPart` であり、各推論アイテムを個別に保持し、それを正当化したツール呼び出しの間の適切な位置に配置し、リプレイに必要な暗号化コンテンツを保持します。

`openai.responses.hosted_tool_calls` は単一のリクエスト内のアクティビティを要約したものであるため、次のターンでリプレイするものはありません。各アイテムの信頼できるコピーは、マッピング先となった `UnknownPart` であり、アイテムをそのまま保持します。

`annotations` キーは、名前のみが `OpenAiChatModel` と一致しています。
本モデルは `List<Map<String, Object>>` を公開しますが、`OpenAiChatModel` は OpenAI SDK 自身のアノテーションオブジェクトを公開します。エントリをキャストするコードは、Bean を入れ替える際に調整が必要です。

レスポンスメタデータ（`response.getMetadata()` で読み取り）：

| キー | 意味 |
| --- | --- |
| `getId()` | 型付きアクセサーによるレスポンスの `resp_…` ID |
| `openai.responses.created_at` | エポックからの秒数によるレスポンス作成時刻 |
| `openai.responses.status` | `completed`、`incomplete`、`failed` など |
| `openai.responses.incomplete_reason` | `max_output_tokens` または `content_filter` |

ストリーミングの集約処理中、`response.getMetadata()` は固定のフィールドセットから再構築されるため、`openai.responses.*` キーは各ストリームチャンクには存在しますが、集約されたレスポンスには存在しないことに注意してください。
`getId()`、`getModel()`、`getUsage()` は集約後も保持されます。

終了理由（Finish reasons）:
`STOP`、`TOOL_CALLS`、`LENGTH`（`max_output_tokens` による不完全）、および `CONTENT_FILTER`。
`failed` レスポンスの場合は、空の回答を返すのではなく `OpenAiResponsesException` がスローされます。

## 制限事項 {#_limitations}

| 項目 | 動作 |
| --- | --- |
| `n`、停止シーケンス（stop sequences）、頻度および存在ペナルティ（frequency and presence penalties）、`seed`、`logit_bias`、`topK` | Responses に同等の機能はありません。オプションごとに一度警告が出力され、無視されます。 |
| 音声の入出力 | エンドポイントでサポートされていません。明確なメッセージとともに拒否されます。 |
| サーバー側の会話状態 | 実装されていません。[ステートレス性（Statelessness）](#statelessness) を参照してください。 |
| `store` | 保存されたレスポンスはリプレイ用の推論を返さないため、常に `false` として送信され、設定変更はできません。[ステートレス性（Statelessness）](#statelessness) を参照してください。 |
| バックグラウンド実行、コンテキスト圧縮、MCP 承認、WebSocket モード | 実装されていません。 |
| ストレージを利用したチャットメモリとの推論の連続性 | メッセージパーツを永続化できるリポジトリがまだないため、失われます。`InMemoryChatMemoryRepository` を使用している場合、およびツールループ内では保持されます。[完全なリプレイ](#lossless-replay) を参照してください。 |
| OpenAI 互換バックエンド（vLLM、Ollama、LiteLLM、ゲートウェイ） | 多くの場合 `/v1/chat/completions` は実装されていますが、`/v1/responses` は実装されていません。そのため、Chat Completions がデフォルトのままになっています。 |
| GitHub Models | GitHub Models は Responses API をサポートしていません。 |

## Chat Completions からの移行 {#_migrating_from_chat_completions}

1. `spring.ai.openai.chat.api=responses` を設定します。
2. オプションのプロパティを `spring.ai.openai.chat.**` から `spring.ai.openai.responses.**` に移行します。ほとんどの名前は引き継がれます。`max-tokens` は `max-output-tokens` に変更されますが、`response-format` や `verbosity` は利用者側から見て変更はありません。
3. `n`、停止シーケンス、ペナルティ、`seed`、`logit_bias` の設定をすべて削除します。これらはここでは無視されます。
4. アシスタントメッセージのメタデータからの `id`、`role`、`finishReason`、`refusal`、`annotations`、`reasoningContent` の読み取り処理を `response.getResult().getMetadata()` からの読み取りに変更します。このモデルはメッセージ上には何も公開しません。[メタデータリファレンス](#metadata-reference) を参照してください。
5. ターンをまたぐ推論の連続性に依存している場合は、[完全なリプレイ](#lossless-replay) の表と照らし合わせて使用中のチャットメモリリポジトリを確認してください。現時点では `InMemoryChatMemoryRepository` のみがこれを保持します。
6. `store` の設定を削除します。このエンドポイントは常に `store=false` を送信します。OpenAI が Chat Completions の出力を保持することに依存していた場合、ここでは保持されなくなります。
7. リクエスト時の `OpenAiChatOptions` を `OpenAiResponsesChatOptions` に置き換えます。`OpenAiChatOptions` ビルダーは、他のプロバイダーのオプションと同様にこのモデルにマージされます。`model`、`temperature`、`top-p`、`max-tokens`、およびツールは引き継がれますが、`reasoningEffort`、`responseFormat`、`toolChoice` などの OpenAI 固有の設定は引き継がれません。
8. `ChatClient` のコード、アドバイザー、`.tools()`、`.entity()` は変更する必要がありません。