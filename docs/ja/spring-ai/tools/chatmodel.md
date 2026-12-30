# ChatModel を使用したツール呼び出し

`ChatModel` は、チャットプロバイダーに対する低レベルインターフェースです。
ツール定義をモデルに送信し、モデルのレスポンスを返しますが、そのレスポンス内のツール呼び出しは実行しません。ツールの実行は呼び出し元の役割です。

ほとんどのアプリケーションでは、[`ChatClient`](./index.md) のほうが適したエントリポイントです。
その [`ToolCallingAdvisor`](./tool-calling-advisor.md) がツール呼び出しループを実行し、メモリ、検索（Retrieval）、およびその他の [Advisor](../advisors/index.md) と連携して動作します。
このページは、低レベル API を意図的に使用するコードを対象としています。

## `ChatModel` を直接使用するケース {#when-to-use}

以下のような場合に `ChatModel` を直接使用します。

- 独自のループを実行するワークフローエンジンや他のエージェントフレームワークなど、独自のオーケストレーターにツール呼び出しを統合する場合。
- 独自の高レベル API を備えたライブラリなど、Spring AI の上にインフラストラクチャを構築する場合。

チャットアプリケーション、検索、エージェント、アシスタントを作成する場合は、`ChatClient` を使用してください。

## 内部でのツール実行は行われない {#no-internal-tool-execution}

`ChatModel.call(prompt)` および `ChatModel.stream(prompt)` は、ツール呼び出しリクエストが含まれていてもそれを実行せずに、モデルのレスポンスを返します。
ツールを実行して再度モデルを呼び出す方法については、[手動でループを実行する](#driving-the-loop-manually) を参照してください。

::: info
Spring AI 1.x では、各 `ChatModel` が独自のツール実行ループを実行していました。
変更内容については、[1.x から 2.0 へのツール呼び出しのアップグレード](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x) を参照してください。
:::

## `ChatModel` へのツールの受け渡し {#passing-tools}

ツールは、すべて `ToolCallingChatOptions` を実装しているプロバイダーのチャットオプションで渡されます。
`OpenAiChatOptions`、`AnthropicChatOptions`、`OllamaChatOptions` など、使用しているプロバイダーのオプションクラスを使用してください。
チャットモデルは固有のオプション型を想定しており、他の型を拒否または無視することがあります。

`ToolCallbacks.from(…)` は、`@Tool` メソッドを持つオブジェクトをコールバックに変換します。

### リクエストごとのツール {#per-request-tools}

```java
ToolCallback[] tools = ToolCallbacks.from(new DateTimeTools());

OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(tools)
	.build();

ChatResponse response = chatModel.call(new Prompt("What day is tomorrow?", options));
```

モデルがツールの呼び出しを決定した場合、レスポンスには呼び出しリクエストが含まれるため、開発者自身でそれを実行します。

### デフォルトツール {#default-tools}

チャットモデルのオプションに設定されたツールは、独自のオプションを持たないすべてのリクエストで送信されます。

```java
ChatModel chatModel = OpenAiChatModel.builder()
	.options(OpenAiChatOptions.builder()
		.model("gpt-5.4-mini")
		.toolCallbacks(ToolCallbacks.from(new DateTimeTools()))
		.build())
	.build();
```

::: warning
デフォルトツールは、リクエストごとにモデルに提示されます。
データを変更するツールやその他のリスクがあるツールは、代わりにリクエストごとに追加してください。
:::

### リクエストオプションはデフォルトオプションを置き換える {#override-semantics}

`Prompt` にオプションが指定されている場合、チャットモデルはデフォルトオプションの代わりにそれらを全体として使用します。
マージされることはありません。モデル名、temperature、ツール、およびツールコンテキストはすべてリクエストオプションから取得されます。
デフォルトオプションは、オプションが指定されていない `Prompt` にのみ適用されます。

デフォルトツールに加えてもう 1 つのツールを使用するには、デフォルトからリクエストオプションを構築します。

```java
OpenAiChatOptions defaults = (OpenAiChatOptions) chatModel.getOptions();

List<ToolCallback> tools = new ArrayList<>();
if (defaults.getToolCallbacks() != null) {
	tools.addAll(defaults.getToolCallbacks());
}
tools.add(otherTool);

OpenAiChatOptions options = defaults.mutate()
	.toolCallbacks(tools)
	.build();
```

::: info
OpenAI Responses API モデルは例外です。リクエストオプションが `OpenAiResponsesChatOptions` でない場合、デフォルトオプションと結合されます。
`ChatClient` も異なり、呼び出しごとの `.tools(…)` は `.defaultTools(…)` に追加されます。[ツールの定義](./defining.md) を参照してください。
:::

## 手動でループを実行する {#driving-the-loop-manually}

レスポンスにツール呼び出しが含まれている場合は、それらを実行し、その結果を用いてモデルがツール呼び出しなしで回答するまで再度モデルを呼び出します。
これは `ToolCallingAdvisor` が `ChatClient` のために実行するループと同じです。

### ブロッキング {#blocking-loop}

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(ToolCallbacks.from(new WeatherTools()))
	.build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", options);
ChatResponse response = chatModel.call(prompt);

while (response.hasToolCalls()) {
	ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
	if (result.returnDirect()) {
		break; // ツールの結果がそのまま回答となる。Return Direct を参照
	}
	prompt = new Prompt(result.conversationHistory(), options);
	response = chatModel.call(prompt);
}
```

- `ToolCallingManager` がツール呼び出しを実行します。
  Spring Boot は `DefaultToolCallingManager` を自動構成します。Spring Boot を使用しない場合は、`ToolCallingManager.builder().build()` で構築します。
- `executeToolCalls(prompt, response)` は、モデルが要求したツールを実行し、`ToolExecutionResult` を返します。
- `result.conversationHistory()` には、プロンプトのメッセージ、モデルのツール呼び出しリクエスト、およびツールの実行結果が保持されます。
  これを次のプロンプトのメッセージとして使用します。
- `result.returnDirect()` は、呼び出されたすべてのツールが結果を直接返す場合に `true` になります。[Return Direct](#return-direct) を参照してください。

### ストリーミング {#streaming-loop}

`stream()` の場合、ツール呼び出しをチェックする前に、`MessageAggregator` を使用して各ラウンドのチャンクを集約します。
集約中も、チャンクを Server-Sent Events（SSE）エンドポイントなどに転送できます。

```java
Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", options);

while (true) {
	AtomicReference<ChatResponse> aggregated = new AtomicReference<>();
	new MessageAggregator()
		.aggregate(chatModel.stream(prompt).doOnNext(chunk -> forwardToClient(chunk)), aggregated::set)
		.blockLast();

	ChatResponse response = aggregated.get();
	if (!response.hasToolCalls()) {
		break;
	}
	ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
	if (result.returnDirect()) {
		break;
	}
	prompt = new Prompt(result.conversationHistory(), options);
}
```

`ChatClient` とその Advisor を使用した同様のパターンについては、[ToolCallingAdvisor: ユーザー制御のストリーミング](./tool-calling-advisor.md#user-controlled-streaming) を参照してください。

## ツールコンテキスト {#tool-context}

ツールコンテキストは、テナント ID など、モデル向けではないデータをツールに渡します。
オプションで設定します。

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(ToolCallbacks.from(new CustomerTools()))
	.toolContext(Map.of("tenantId", "acme"))
	.build();

chatModel.call(new Prompt("Tell me about customer 42", options));
```

ツールと同様に、リクエストオプションのツールコンテキストはデフォルトのものを置き換えます。
ツールがそれを読み取る方法については、[ツールコンテキスト](./reference.md#tool-context) を参照してください。

## Return Direct {#return-direct}

`executeToolCalls(…)` は、ツールの `returnDirect` フラグを尊重します。
`ToolExecutionResult.returnDirect()` は、そのラウンドで呼び出されたすべてのツールで `returnDirect = true` に設定されている場合にのみ `true` になります。
その場合、ツールの結果がそのまま回答となり、次のモデル呼び出しをスキップします。
ツールにこのフラグを設定する方法については、[Return Direct](./reference.md#return-direct) を参照してください。

## 関連項目 {#see-also}

- [ツール呼び出し](./index.md)（`ChatClient` によるアプローチ）
- [`ToolCallingAdvisor`](./tool-calling-advisor.md)（`ChatClient` のループを実行）
- [1.x から 2.0 へのツール呼び出しのアップグレード](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x)