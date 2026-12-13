---
title: "ChatModelのツール呼び出し"
---

# ChatModelのツール呼び出し {#_title}

`ChatModel` は、チャットプロバイダーに対する低レベルのリクエスト/レスポンスインターフェースです。ツールの定義を受け取り、それをモデルに送信して、モデルのレスポンスを返します。そのレスポンスに含まれるツール呼び出しは自動的には実行***されません***。実行は呼び出し側の責任となります。

ほとんどのアプリケーションでは、[`ChatClient`](./tools.md) が推奨されるエントリーポイントです。[`ToolCallingAdvisor`](./tool-calling-advisor.md) を介してツール呼び出しループを処理し、メモリやオブザーバビリティのアドバイザーと連携し、自動設定（auto-configuration）の拡張ポイントをサポートします。このページは、意図的により低レベルなアプローチを採用したいユーザー向けです。

## `ChatModel` を直接使用するケース {#when-to-use}

以下のような場合、`ChatModel` が適切な選択肢となります。

- アドバイザーチェーンが不要な場合（メモリアドバイザー、オブザーバビリティアドバイザー、`ToolCallingAdvisor` を使用しない）。
- ツール呼び出しを、独自のループを持つカスタムオーケストレーター（ドメイン固有のワークフローエンジン、Spring以外のエージェントフレームワーク）に統合する場合。
- Spring AIの上にインフラストラクチャを構築する場合（例えば、カスタムの `ChatClient` 実装や、独自の上位APIを公開するライブラリなど）。

それ以外のすべて（チャットアプリケーション、RAG、エージェント型ワークフロー、ツールを多用するアシスタントなど）については、`ChatClient` を使用してください。

## ツールは内部で自動実行されない {#no-internal-tool-execution}

`ChatModel` はツール呼び出しを実行しません。`ChatModel.call(prompt)` および `ChatModel.stream(prompt)` は、ツール呼び出しリクエストが含まれていてもそれを実行せず、モデルの生のレスポンスをそのまま返します。リクエストされたツールを実行し、モデルを再度呼び出すのは呼び出し側の責任です — [手動でのループ制御](#driving-the-loop-manually) を参照してください。

::: info
各 `ChatModel` が独自の内部ツール実行ループを実行していた Spring AI 1.x から移行する場合は、変更点および移行方法について [1.xから2.0へのツール呼び出しのアップグレード](../../upgrade-notes.md#tool-calling-1x-to-2x) を参照してください。
:::

## `ChatModel` へのツールの渡し方 {#passing-tools}

ツールは `ToolCallingChatOptions.toolCallbacks(…)` 経由で渡されます。オプションには `List<ToolCallback>` または `ToolCallback[]` を指定できます。`@Tool` アノテーションが付いたオブジェクトをコールバックに変換するには、`ToolCallbacks.from(…)` を使用します。

### リクエストごとのツール {#per-request-tools}

```java
ChatModel chatModel = ...
ToolCallback[] tools = ToolCallbacks.from(new DateTimeTools());

ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What day is tomorrow?", chatOptions);
ChatResponse response = chatModel.call(prompt);
```

これにより、ツールの定義がモデルに送信されます。モデルがツールの呼び出しを決定した場合、レスポンスには呼び出しリクエストが含まれます。その実行は自身で行います（[手動でのループ制御](#driving-the-loop-manually) を参照）。

### デフォルトツール（モデルに設定） {#default-tools}

一部の `ChatModel` ビルダーはデフォルトオプションを受け入れます。デフォルトオプションで設定されたツールは、オーバーライドされない限りすべてのリクエストに適用されます。

```java
ToolCallback[] dateTimeTools = ToolCallbacks.from(new DateTimeTools());

ChatModel chatModel = OllamaChatModel.builder()
    .ollamaApi(OllamaApi.builder().build())
    .options(ToolCallingChatOptions.builder()
        .toolCallbacks(dateTimeTools)
        .build())
    .build();
```

::: warning
デフォルトツールは、この `ChatModel` インスタンスを通じて発行されるすべてのリクエストでモデルに送信されます。これは常に利用可能であるべきツールには便利ですが、危険を伴う可能性もあります。リスクの高いツールや破壊的な操作を行うツールは、通常、デフォルトとしてではなくリクエストごとに追加する必要があります。
:::

### 上書きのセマンティクス {#override-semantics}

ツールが `ChatModel` のデフォルトオプションとリクエストごとのオプションの両方で設定されている場合、***リクエストごとのツールリストがデフォルトを完全に置き換えます***。

```java
ChatModel chatModel = OllamaChatModel.builder()
    .options(ToolCallingChatOptions.builder()
        .toolCallbacks(defaultTools)  // 5つのデフォルトツール
        .build())
    .build();

ChatOptions runtimeOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(otherTool)          // 1つのツール
    .build();

ChatResponse response = chatModel.call(new Prompt("...", runtimeOptions));
// モデルには otherTool のみが渡されます — defaultTools は追加されるのではなく、置き換えられます。
```

単一のリクエストでデフォルトツールに加えて別のツールを使用するには、ランタイムオプションに明示的にデフォルトを含めます。

```java
List<ToolCallback> combined = new ArrayList<>(Arrays.asList(defaultTools));
combined.add(otherTool);

ChatOptions runtimeOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(combined)
    .build();
```

::: info
この上書きの挙動は `ChatModel` API に特有のものです。`ChatClient` を使用する場合、呼び出しごとの `.tools(…)` は `.defaultTools(…)` に***追加***され、2つのレイヤーが自然に構成されます。[ChatClient へのツールの渡し方](./tools.md#passing-tools) を参照してください。
:::

## 手動でのループ制御 {#driving-the-loop-manually}

モデルがツール呼び出しを含むレスポンスを返した場合、ツールを実行し、その結果を使ってモデルを再度呼び出します。これは、`ChatClient` に対して `ToolCallingAdvisor` が自動的に実行するループです。`ChatModel` では、これを自身で実装します。

### ブロッキング（同期処理） {#blocking-loop}

```java
ChatModel chatModel = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", chatOptions);
ChatResponse response = chatModel.call(prompt);

while (response.hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);

    if (result.returnDirect()) {
        // ツールの returnDirect=true — モデルに送り返さずにループを抜ける
        return result.conversationHistory();
    }

    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatModel.call(prompt);
}

String finalAnswer = response.getResult().getOutput().getText();
```

主要なコンポーネント:

- `ToolCallingManager` — ツール呼び出しを実行します。デフォルトの `DefaultToolCallingManager` は Spring Boot によって自動設定されます。自動設定を使用しない場合は、`ToolCallingManager.builder().build()` を使って手動で構築します。
- `response.hasToolCalls()` — モデルが少なくとも1つのツールを要求した場合は `true` になります。
- `toolCallingManager.executeToolCalls(prompt, response)` — 要求された各ツールを検索して実行し、更新された会話履歴を含む `ToolExecutionResult` を返します。
- `result.returnDirect()` — 呼び出された***すべて***のツールの `returnDirect` が `true` の場合に `true` になります。[Return Direct](#return-direct) を参照してください。
- `result.conversationHistory()` — 元のメッセージに、アシスタントのツール呼び出しリクエストとツールのレスポンスを加えたものです。これを次のプロンプトのメッセージとして使用します。

### ストリーミング {#streaming-loop}

ストリーミングのバリアントでは、ツール呼び出しをチェックする前に `ChatClientMessageAggregator` を介して各イテレーションのチャンクを集約します。集約を行いながら、生のチャンクストリームを下流のサブスクライバー（例: SSE エンドポイント）に転送できます。

```java
ChatModel chatModel = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", chatOptions);

while (true) {
    AtomicReference<ChatResponse> aggregated = new AtomicReference<>();

    new MessageAggregator().aggregate(
        chatModel.stream(prompt).doOnNext(chunk -> forwardToSse(chunk)),
        aggregated::set
    ).blockLast();

    ChatResponse response = aggregated.get();
    if (!response.hasToolCalls()) {
        break;
    }

    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
    if (result.returnDirect()) {
        break;
    }
    prompt = new Prompt(result.conversationHistory(), chatOptions);
}
```

完全なアドバイザー構成を備えた `ChatClient` 主導のストリーミングについては、[ToolCallingAdvisor: ユーザー制御のストリーミング](./tool-calling-advisor.md#user-controlled-streaming) を参照してください。

## ツールコンテキスト {#tool-context}

ツールコンテキスト（ツールメソッドに渡されるモデル以外のデータ）は、`ChatModel` でも `ChatClient` と同様に機能します。`ToolCallingChatOptions` 経由で設定します。

```java
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new CustomerTools()))
    .toolContext(Map.of("tenantId", "acme"))
    .build();

Prompt prompt = new Prompt("Tell me about customer 42", chatOptions);
chatModel.call(prompt);
```

デフォルトとランタイムの両方で `toolContext` が設定されている場合、結果として得られるコンテキストは2つの***マージ***になります（置き換えられる `toolCallbacks` とは異なります）。一致するキーについては、ランタイムのエントリがデフォルトよりも優先されます。

ツール側のAPIについては、[ツールコンテキスト](./tools.md#tool-context) を参照してください。

## Return Direct {#return-direct}

`returnDirect` フラグは `ToolCallingManager.executeToolCalls(…)` によって考慮されます。実行後、`ToolExecutionResult.returnDirect()` を確認します。

```java
ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);

if (result.returnDirect()) {
    // 次のモデル呼び出しをスキップ — ツールの結果を呼び出し元に返す
    return result.conversationHistory();
}
```

モデルが1回のイテレーションで複数のツール呼び出しを要求した場合、呼び出された***すべて***のツールの `returnDirect` が `true` の場合にのみ、`returnDirect()` は `true` になります。ツールでこのフラグを宣言する方法については、[Return Direct](./tools.md#return-direct) を参照してください。

## 関連情報 {#see-also}

- [ツール呼び出し](./tools.md) — 推奨される `ChatClient` ベースのアプローチ
- [`ToolCallingAdvisor`](./tool-calling-advisor.md) — `ChatClient` のループを実行するアドバイザー
- [ChatClient によるユーザー制御のストリーミング](./tool-calling-advisor.md#user-controlled-streaming) — アドバイザーチェーンを維持した類似のパターン
- [1.xから2.0へのツール呼び出しのアップグレード](../../upgrade-notes.md#tool-calling-1x-to-2x)