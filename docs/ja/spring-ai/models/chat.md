# Chat Model API

Chat Model API は、AI を活用したチャット補完（chat completion）機能をアプリケーションに統合する機能を開発者に提供します。
GPT（Generative Pre-trained Transformer）などの事前学習済み言語モデルを活用し、自然言語によるユーザー入力に対して人間のような応答を生成します。

この API は通常、プロンプトまたは会話の一部を AI モデルに送信することで動作し、モデルはトレーニングデータと自然言語パターンの理解に基づいて、会話の補完または継続を生成します。
生成された応答はアプリケーションに返され、ユーザーに表示したり、後続の処理に使用したりできます。

`Spring AI Chat Model API` は、さまざまな [AI Models](../concepts.md#_models) と対話するためのシンプルで移植性の高いインターフェースとして設計されており、開発者は最小限のコード変更で異なるモデル間を切り替えることができます。
この設計は、モジュール性と交換可能性という Spring の設計思想に沿っています。

また、入力のカプセル化を行う `Prompt` や出力の処理を行う `ChatResponse` などのコンパニオンクラスの助けを借りて、Chat Model API は AI モデルとの通信を統合します。
リクエストの準備やレスポンスの解析に伴う複雑さを管理し、直接的かつ簡素化された API 操作を提供します。

利用可能な実装の詳細については [Available Implementations](./chat.md#_available_implementations) セクションを、詳細な比較については [Chat Models Comparison](../integrations/models/comparison.md) セクションを参照してください。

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

`String` パラメーターを受け取る `call()` メソッドにより、より高機能な `Prompt` クラスや `ChatResponse` クラスの複雑さを回避して、初期の利用を簡素化できます。
実際のアプリケーションでは、`Prompt` インスタンスを受け取って `ChatResponse` を返す `call()` メソッドを使用するのが一般的です。

### StreamingChatModel {#_streamingchatmodel}

以下は [StreamingChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/StreamingChatModel.java) インターフェースの定義です。

```java
public interface StreamingChatModel extends StreamingModel<Prompt, ChatResponse> {

    default Flux<String> stream(String message) {...}

    @Override
	Flux<ChatResponse> stream(Prompt prompt);
}
```

`stream()` メソッドは、`ChatModel` と同様に `String` または `Prompt` パラメーターを受け取りますが、リアクティブな Flux API を使用して応答をストリーミングします。

### Prompt {#_prompt}

[Prompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/Prompt.java) は、[Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) オブジェクトのリストとオプションのモデルリクエストオプションをカプセル化する `ModelRequest` です。
次のリストは、コンストラクターやその他のユーティリティメソッドを省略した `Prompt` クラスの抜粋です。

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

このインターフェースは次のように定義されています。

```java
public interface Content {

	String getText();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

マルチモーダルなメッセージタイプは、`Media` コンテンツオブジェクトのリストを提供する `MediaContent` インターフェースも実装します。

```java
public interface MediaContent extends Content {

	List<Media> getMedia();

}
```

`Message` インターフェースには、AI モデルが処理できるメッセージのカテゴリに対応するさまざまな実装があります。

![The Message API](/spring-ai/spring-ai-message-api.svg)

チャット補完エンドポイントは、会話のロールに基づいてメッセージのカテゴリを区別し、これらは `MessageType` によって効果的にマッピングされます。

たとえば、OpenAI は `system`（または `developer`）、`user`、`assistant`、`tool` というロールを認識します。

`MessageType` という用語は特定のメッセージ形式を暗示するように思えるかもしれませんが、このコンテキストでは、メッセージが対話の中で果たすロールを効果的に指定します。

特定のロールを使用しない AI モデルの場合、`UserMessage` の実装が標準カテゴリとして機能し、通常はユーザーによって生成された問い合わせや指示を表します。
実際の適用方法や、特にこれらのロールやメッセージカテゴリのコンテキストにおける `Prompt` と `Message` の関係を理解するには、[Prompts](../prompts/index.md) セクションの詳細な説明を参照してください。

#### Chat Options {#_chat_options}

AI モデルに渡すことができるオプションを表します。
`ChatOptions` インターフェースは `ModelOptions` を拡張し、すべてのチャットモデルで共通するいくつかのオプションを定義します。
次のように定義されています。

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

さらに、モデル固有の各 ChatModel/StreamingChatModel 実装には、AI モデルに渡すことができる独自のオプションを持たせることができます。
たとえば、OpenAI Chat Completion モデルには、`logitBias`、`seed`、`user` などの独自のオプションがあります。

Spring AI は、チャットモデルの設定と使用のための洗練されたシステムを提供します。
起動時にデフォルト設定を指定できると同時に、リクエストごとにこれらの設定を柔軟にオーバーライドできます。
このアプローチにより、開発者は Spring AI フレームワークが提供する一貫したインターフェース内で、さまざまな AI モデルを簡単に操作し、必要に応じてパラメーターを調整できます。

`ChatModel.call()` または `ChatModel.stream()` を直接呼び出す場合は、`OpenAiChatOptions` など、そのモデルのオプションタイプを渡します。
ほとんどのモデルは、プロンプトのオプションをそのまま使用します。つまり、モデルのデフォルトオプションを置き換えるものであり、デフォルトとマージされるわけではありません。
1 つのオプションを変更しつつ他のデフォルト値を維持するには、モデルのオプションから開始します。たとえば、`chatModel.getOptions().mutate().model("gpt-5.4").build()` とすると、適切なオプションタイプも取得できます。
オプションが `null` のプロンプトでは、モデルのデフォルト値が使用されます。

一方、[ChatClient](../chatclient/index.md) はマージを行います。クライアントまたはリクエストで設定されたオプションがモデルのデフォルトオプションと結合されるため、設定した値のみがオーバーライドされます。
[その他のデフォルト設定](../chatclient/defaults.md#_other_defaults) を参照してください。

以下のフロー図は、Spring AI がチャットモデルの設定と実行をどのように処理するかを示しています。

![chat model conversions](/spring-ai/chat-model-conversions.png)

1. 起動時設定（Start-up Configuration） - ChatModel/StreamingChatModel は「起動時」チャットオプションで初期化されます。これらのオプションは ChatModel の初期化時に設定され、デフォルト設定を提供することを目的としています。
2. ランタイム設定（Runtime Configuration） - 各リクエストにおいて、Prompt にはランタイムのチャットオプションを含めることができます。直接 `ChatModel` を呼び出した場合、ほとんどのモデルは起動時オプションの代わりにこれらを使用します。`ChatClient` は、まずそれらを起動時オプションと結合します。
3. 入力処理（Input Processing） - 「Convert to LLM request」ステップにより、入力指示がモデル固有のネイティブ形式に変換されます。
4. 出力処理（Output Processing） - 「Convert to ChatResponse」ステップにより、モデルの応答が標準化された `ChatResponse` 形式に変換されます。

### ChatResponse {#ChatResponse}

`ChatResponse` クラスの構造は以下のとおりです。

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

[ChatResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatResponse.java) クラスは AI モデルの出力を保持し、各 `Generation` インスタンスには単一のプロンプトから生成された複数の出力のうちの 1 つが含まれます。

また、`ChatResponse` クラスは AI モデルの応答に関するメタデータである `ChatResponseMetadata` も保持します。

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
| `ReasoningPart` | モデルの推論内容。テキスト、任意の要約、`redacted` フラグ、および変更せずに送り返す必要がある署名などのプロバイダーペイロード。 |
| `ToolCallPart` | `AssistantMessage.ToolCall` をラップするツール呼び出し。プロバイダー固有の追加フィールドはその属性に含まれます。 |
| `ToolResultPart` | コンテンツパーツのリストを含むツールの実行結果。ツールの結果がテキスト以外を含む場合に使用されます。 |
| `MediaPart` | 画像、音声、動画、またはドキュメントの `Media`。 |
| `UnknownPart` | Spring AI がモデル化していないプロバイダーブロック。同じプロバイダーに再送できるように生の JSON として保持されます。 |

おなじみのアクセサーは、パーツの順序に基づいたパーツに対するビューとなっています。`getText()` は `TextPart` エントリを結合し、`getMedia()` は `MediaPart` エントリを選択し、`AssistantMessage` では `getToolCalls()` が完全な `ToolCallPart` エントリを選択し、`getReasoning()` が `ReasoningPart` エントリを選択します。
パーツはあるもののテキストパーツがないメッセージの場合、テキストは空になります。

コンストラクターや `content(…)`、`text(…)`、`toolCalls(…)`、`media(…)` ビルダーメソッドを使用して構築されたメッセージは、レガシーな順序（最初にテキスト、次にツール呼び出し、次にメディア）でパーツを取得するため、既存のコードは変更なしでそのまま動作し続けます。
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

パーツは、`provider`、`kind`、不透明な（opaque）`data` を持つ `OpaquePayload` を保持できます（例: Anthropic の thinking 署名や Gemini の thought 署名など）。
ペイロードを生成したチャットモデルは、次のリクエストでそれを変更せずに再送し、他のチャットモデルはそれをスキップするため、会話履歴を異なるプロバイダー間で移行できます。
各チャットモデルが生成するペイロードと属性については、プロバイダーのページでドキュメント化されています。

ストリーミング時、各チャンクには所属するコンテンツブロックのインデックスと `partial` フラグが付与されたパーツが含まれます（`StreamingParts` を参照）。
`ChatClient` やアドバイザー（advisors）で使用される `MessageAggregator` は、チャンクから完全なパーツを再構築し、ストリーミング属性を取り除くため、集約されたメッセージはブロッキング呼び出しが返すものと同等になります。
一部のみの `ToolCallPart`（partial）はツール呼び出し引数の差分（delta）であり、表示専用としてストリーミングされます。これはツール呼び出しそのものではないためアグリゲーターによってスキップされ、完全な呼び出しが同じインデックスで後続します。詳細については [Streaming Tool Call Arguments](../tools/loop.md#streaming-tool-call-arguments) を参照してください。

## 利用可能な実装 {#_available_implementations}

すべてのチャットモデルは `ChatModel` と `StreamingChatModel` の両方を実装しているため、これらのインターフェースに対して記述されたコードは任意のプロバイダーで動作します。
[Model Providers](../integrations/models/index.md) ページにはチャットモデルを実装しているプロバイダーが一覧表示されており、[Chat Model Comparison](../integrations/models/comparison.md) ではツール呼び出し、マルチモーダル、構造化出力などの機能が比較されています。

## Chat Model API {#_chat_model_api}

Spring AI Chat Model API は Spring AI の `Generic Model API` の上に構築されており、チャット固有の抽象化と実装を提供します。
これにより、クライアントアプリケーションに対して一貫した API を維持しながら、異なる AI サービス間の簡単な統合と切り替えが可能になります。
次のクラス図は、Spring AI Chat Model API の主要なクラスとインターフェースを示しています。

![The Chat Model API and the generic Model API](/spring-ai/spring-ai-chat-api.svg)