# Chat Model API

Chat Model API は、AI を活用したチャット補完（chat completion）機能をアプリケーションに統合するための機能を開発者に提供します。GPT（Generative Pre-trained Transformer）などの事前学習済み言語モデルを活用し、自然言語によるユーザーの入力に対して人間のような応答を生成します。

この API は通常、プロンプトまたは会話の一部を AI モデルに送信することで動作します。モデルはトレーニングデータと自然言語パターンの理解に基づいて、会話の補完または継続を生成します。生成された応答はアプリケーションに返され、ユーザーに表示したり、さらなる処理に使用したりできます。

`Spring AI Chat Model API` は、さまざまな [AI モデル](../concepts.md#_models) とやり取りするためのシンプルでポータブルなインターフェースとして設計されており、開発者は最小限のコード変更で異なるモデルを切り替えることができます。
この設計は、モジュール性と互換性（interchangeability）という Spring の哲学に合致しています。

また、入力のカプセル化を行う `Prompt` や出力の処理を行う `ChatResponse` などのコンパニオンクラスにより、Chat Model API は AI モデルとの通信を統合します。
リクエストの準備やレスポンスの解析に伴う複雑さを管理し、直接的でシンプルな API インタラクションを提供します。

利用可能な実装の詳細については [利用可能な実装](./chatmodel.md#_available_implementations) セクションを、詳細な比較については [チャットモデルの比較](./chat/comparison.md) セクションを参照してください。

## API の概要 {#_api_overview}

このセクションでは、Spring AI Chat Model API インターフェースおよび関連クラスのガイドを提供します。

### ChatModel {#_chatmodel}

以下は [ChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatModel.java) インターフェースの定義です。

```java
public interface ChatModel extends Model<Prompt, ChatResponse>, StreamingChatModel {

	default String call(String message) {...}

    @Override
	ChatResponse call(Prompt prompt);
}

```

`String` パラメーターを受け取る `call()` メソッドにより、より高度な `Prompt` や `ChatResponse` クラスの複雑さを回避して、初期の利用を簡素化できます。
実際のアプリケーションでは、`Prompt` インスタンスを受け取り `ChatResponse` を返す `call()` メソッドを使用するのが一般的です。

### StreamingChatModel {#_streamingchatmodel}

以下は [StreamingChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/StreamingChatModel.java) インターフェースの定義です。

```java
public interface StreamingChatModel extends StreamingModel<Prompt, ChatResponse> {

    default Flux<String> stream(String message) {...}

    @Override
	Flux<ChatResponse> stream(Prompt prompt);
}
```

`stream()` メソッドは、`ChatModel` と同様に `String` または `Prompt` パラメーターを受け取りますが、リアクティブな Flux API を使用してレスポンスをストリーミングします。

### Prompt {#_prompt}

[Prompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-client-chat/src/main/java/org/springframework/ai/chat/prompt/Prompt.java) は、[Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) オブジェクトのリストとオプションのモデルリクエストオプションをカプセル化する `ModelRequest` です。
次のリストは、コンストラクターやその他のユーティリティメソッドを除いた、`Prompt` クラスの抜粋を示しています。

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions modelOptions;

	@Override
	public ChatOptions getOptions() {...}

	@Override
	public List<Message> getInstructions() {...}

    // constructors and utility methods omitted
}
```

#### Message {#_message}

`Message` インターフェースは、`Prompt` のテキストコンテンツ、メタデータ属性のコレクション、および `MessageType` として知られる分類をカプセル化します。

インターフェースは次のように定義されています。

```java
public interface Content {

	String getText();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

マルチモーダルメッセージタイプは、`Media` コンテンツオブジェクトのリストを提供する `MediaContent` インターフェースも実装します。

```java
public interface MediaContent extends Content {

	Collection<Media> getMedia();

}
```

`Message` インターフェースには、AI モデルが処理できるメッセージのカテゴリに対応するさまざまな実装があります。

![Spring AI Message API](/spring-ai/spring-ai-message-api.jpg)

チャット補完エンドポイントは、会話のロールに基づいてメッセージカテゴリを区別し、これらは `MessageType` によって効果的にマッピングされます。

たとえば、OpenAI は `system`、`user`、`function`、`assistant` などの異なる会話ロールに対するメッセージカテゴリを認識します。

`MessageType` という用語は特定のメッセージ形式を暗示するように思えるかもしれませんが、この文脈ではメッセージが対話で果たすロールを実質的に指定します。

特定のロールを使用しない AI モデルの場合、`UserMessage` の実装が標準カテゴリとして機能し、通常はユーザーによって生成された問い合わせや指示を表します。
`Prompt` と `Message` の実践的な適用と関係、特にこれらのロールやメッセージカテゴリのコンテキストにおける関係を理解するには、[プロンプト](./prompt.md) セクションの詳細な説明を参照してください。

#### Chat Options {#_chat_options}

AI モデルに渡すことができるオプションを表します。`ChatOptions` クラスは `ModelOptions` のサブクラスであり、AI モデルに渡すことができるいくつかのポータブルなオプションを定義するために使用されます。
`ChatOptions` クラスは次のように定義されています。

```java
public interface ChatOptions extends ModelOptions {

	String getModel();
	Double getFrequencyPenalty();
	Integer getMaxTokens();
	Double getPresencePenalty();
	List<String> getStopSequences();
	Double getTemperature();
	Integer getTopK();
	Double getTopP();
	ChatOptions.Builder<?> mutate();

}
```

さらに、モデル固有の各 ChatModel / StreamingChatModel 実装には、AI モデルに渡すことができる独自のオプションを持たせることができます。たとえば、OpenAI Chat Completion モデルには、`logitBias`、`seed`、`user` などの独自のオプションがあります。

Spring AI は、チャットモデルの設定と使用のための高度なシステムを提供します。
起動時にデフォルト設定を指定できると同時に、リクエストごとにこれらの設定をオーバーライドする柔軟性も備えています。
このアプローチにより、開発者は Spring AI フレームワークが提供する一貫したインターフェース内で、さまざまな AI モデルを簡単に操作し、必要に応じてパラメーターを調整できます。

`ChatModel.call() / ChatModel.stream()` を使用する場合、渡されるプロンプトには、モデルで設定されたオプションよりも完全に優先される完全なオプションセットを含める必要があります（または、モデルのデフォルトを使用するために `Prompt` 内で `null` オプションを使用します）。

[ChatClient](./chatclient.md) 抽象化により、ユーザーがリクエストごとにデフォルトオプションをオーバーライドする「差分（delta）」カスタマイザーを提供できる、段階的なアプローチが可能になります。

次のフロー図は、Spring AI がチャットモデルの設定と実行をどのように処理するかを示しています。

![chat model conversions](/spring-ai/chat-model-conversions.png)

1. 起動時設定（Start-up Configuration）- ChatModel/StreamingChatModel は「起動時」チャットオプションで初期化されます。これらのオプションは ChatModel の初期化中に設定され、デフォルト設定を提供することを目的としています。
2. ランタイム設定（Runtime Configuration）- 各リクエストにおいて、Prompt にランタイムチャットオプションを含めることができます。これらは起動時オプションを完全にオーバーライドします。
3. 入力処理（Input Processing）- 「Convert Input」ステップにより、入力指示がモデル固有のネイティブ形式に変換されます。
4. 出力処理（Output Processing）- 「Convert Output」ステップにより、モデルの応答が標準化された `ChatResponse` 形式に変換されます。

### ChatResponse {#ChatResponse}

`ChatResponse` クラスの構造は次のとおりです。

```java
public class ChatResponse implements ModelResponse<Generation> {

    private final ChatResponseMetadata chatResponseMetadata;
	private final List<Generation> generations;

	@Override
	public ChatResponseMetadata getMetadata() {...}

    @Override
	public List<Generation> getResults() {...}

    // other methods omitted
}
```

[ChatResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatResponse.java) クラスは AI モデルの出力を保持し、各 `Generation` インスタンスには、単一のプロンプトから生成された複数の出力の可能性のうちの 1 つが含まれます。

また、`ChatResponse` クラスは、AI モデルの応答に関するメタデータである `ChatResponseMetadata` も保持します。

### Generation {#Generation}

最後に、[Generation](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/Generation.java) クラスは `ModelResult` を拡張して、モデルの出力（アシスタントメッセージ）と関連するメタデータを表します。

```java
public class Generation implements ModelResult<AssistantMessage> {

	private final AssistantMessage assistantMessage;
	private ChatGenerationMetadata chatGenerationMetadata;

	@Override
	public AssistantMessage getOutput() {...}

	@Override
	public ChatGenerationMetadata getMetadata() {...}

    // other methods omitted
}
```

### Message Parts {#message-parts}

`AssistantMessage`、`UserMessage`、`ToolResponseMessage` のコンテンツは、`getParts()` から取得できる `MessagePart` エントリの順序付きリストです。
パートは以下のいずれかのタイプであり、すべて `org.springframework.ai.chat.messages.part` パッケージに含まれています。

| パート | コンテンツ |
| --- | --- |
| `TextPart` | 一連のテキスト。 |
| `ReasoningPart` | モデルの推論：テキスト、オプションの要約、`redacted` フラグ、および変更せずに送り返す必要がある署名などのプロバイダーペイロード。 |
| `ToolCallPart` | `AssistantMessage.ToolCall` をラップするツール呼び出し。プロバイダー固有の追加フィールドはその属性に保持されます。 |
| `ToolResultPart` | コンテンツパーツのリストを含むツールの結果。ツールの結果がテキスト以上のものを運ぶ場合に使用されます。 |
| `MediaPart` | 画像、音声、動画、またはドキュメントの `Media`。 |
| `UnknownPart` | Spring AI がモデル化していないプロバイダーブロック。同じプロバイダーに再生（再送信）できるように未加工の JSON として保持されます。 |

使い慣れたアクセサーは、パーツの順序に従ったビューです。`getText()` は `TextPart` エントリを結合し、`getMedia()` は `MediaPart` エントリを選択し、`AssistantMessage` では `getToolCalls()` が完全な `ToolCallPart` エントリを、`getReasoning()` が `ReasoningPart` エントリを選択します。
パーツはあるもののテキストパーツがないメッセージの場合、テキストは空になります。

コンストラクターや `content(…)`、`text(…)`、`toolCalls(…)`、`media(…)` ビルダーメソッドによって構築されたメッセージは、従来の順序（最初にテキスト、次にツール呼び出し、次にメディア）でパーツを取得するため、既存のコードは変更なしでそのまま動作し続けます。
順序を制御するには、パーツを直接追加します。

```java
UserMessage question = UserMessage.builder()
    .part(TextPart.of("What changed between these two charts?"))
    .part(MediaPart.of(firstChart))
    .part(MediaPart.of(secondChart))
    .build();

ChatResponse response = chatModel.call(new Prompt(question));
AssistantMessage answer = response.getResult().getOutput();
for (ReasoningPart reasoning : answer.getReasoning()) {
    System.out.println("Reasoning: " + reasoning.text());
}
System.out.println(answer.getText());
```

パーツは、`provider`、`kind`、および不透明な `data` を含む `OpaquePayload` を保持できます（例: Anthropic の思考署名や Gemini の思考署名）。
ペイロードを生成したチャットモデルは、次のリクエストでそれを変更せずに再生し、他のチャットモデルはそれをスキップするため、会話履歴をプロバイダー間で移動できます。
プロバイダーのページには、各チャットモデルが生成するペイロードと属性が記載されています。

ストリーミング時、各チャンクには、所属するコンテンツブロックのインデックスと `partial` フラグが付けられたパーツが含まれます（`StreamingParts` を参照）。
`ChatClient` およびアドバイザーによって使用される `MessageAggregator` は、チャンクから完全なパーツを再構築し、ストリーミング属性を取り除きます。これにより、集約されたメッセージはブロッキング呼び出しが返すメッセージと同一になります。
部分的な `ToolCallPart` は、表示のみを目的としてストリーミングされるツール呼び出し引数の差分です。これはツール呼び出しそのものではないためアグリゲーターによってスキップされ、完全な呼び出しが同じインデックスで後から続きます（[Streaming Tool Call Arguments](./tools.md#streaming-tool-call-arguments) を参照）。

## 利用可能な実装 {#_available_implementations}

この図は、統一されたインターフェースである `ChatModel` と `StreamingChatModel` が、さまざまなプロバイダーの多様な AI チャットモデルとのやり取りに使用され、クライアントアプリケーションに対して一貫した API を維持しながら、さまざまな AI サービスの容易な統合と切り替えを可能にしている様子を示しています。

![spring ai chat completions clients](/spring-ai/spring-ai-chat-completions-clients.jpg)

- [OpenAI Chat Completion](./chat/openai-chat.md)（ストリーミング、マルチモーダリティ、ファンクションコーリングをサポート）
- [Ollama Chat Completion](./chat/ollama-chat.md)（ストリーミング、マルチモーダリティ、ファンクションコーリングをサポート）
- [Amazon Bedrock](./bedrock.md)
- [Mistral AI Chat Completion](./chat/mistralai-chat.md)（ストリーミング、ファンクションコーリングをサポート）
- [Anthropic Chat Completion](./chat/anthropic-chat.md)（ストリーミング、ファンクションコーリングをサポート）
- [Qxotic jinfer Chat](./chat/jinfer-chat.md)（JVM 内ローカル推論。ストリーミング、マルチモーダリティ、ファンクションコーリングをサポート）

::: tip
利用可能なチャットモデルの詳細な比較については、[チャットモデルの比較](./chat/comparison.md) セクションを参照してください。
:::

## Chat Model API {#_chat_model_api}

Spring AI Chat Model API は、チャット固有の抽象化と実装を提供する Spring AI `Generic Model API` の上に構築されています。
これにより、クライアントアプリケーションに対して一貫した API を維持しながら、異なる AI サービス間の容易な統合と切り替えが可能になります。
次のクラス図は、Spring AI Chat Model API の主要なクラスとインターフェースを示しています。

![spring ai chat api](/spring-ai/spring-ai-chat-api.jpg)