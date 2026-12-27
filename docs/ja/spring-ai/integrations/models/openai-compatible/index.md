# OpenAI 互換エンドポイント

vLLM や Ollama などの OpenAI 互換推論サーバーは、OpenAI の標準 API で定義されているものを超えた追加パラメーターをサポートしていることがよくあります。
たとえば、これらのサーバーは、公式の OpenAI API では認識されない `top_k` や `repetition_penalty`、あるいはその他のサンプリング制御などのパラメーターを受け付ける場合があります。

`extraBody` オプションを使用すると、これらのサーバーに任意のパラメーターを渡すことができます。
`extraBody` に渡されたキーと値のペアは JSON リクエストのトップレベルに含まれるため、Spring AI の OpenAI クライアントを使用しながらサーバー固有の機能を活用できます。

::: warning
`extraBody` パラメーターは OpenAI 互換サーバーでの使用を想定しており、公式の OpenAI API 用ではありません。
公式の OpenAI API では厳密なバリデーションが行われるため、認識されないフィールドが含まれていると HTTP 400 エラー（`"Unknown parameter: 'extra_body'"`）が返されます。

公式の OpenAI API と通信する場合は、`extraBody` パラメーターを***絶対に***設定しないでください。

また、シリアライズ時に `extraBody` の Map は意図的に JSON リクエストのトップレベルへフラット化される点にも注意してください。
そのため、`extraBody(Map.of("custom_flag", true))` を設定すると、JSON ペイロードのルートに `{"custom_flag": true}` が配置され、公式 SDK の動作と一致するようになります。
:::

## プロパティによる設定 {#_configuration_with_properties}

Spring Boot プロパティを使用して追加パラメーターを設定できます。
`spring.ai.openai.chat.extra-body` 配下の各プロパティは、リクエスト内のトップレベルパラメーターになります。

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=meta-llama/Llama-3-8B-Instruct
spring.ai.openai.chat.temperature=0.7
spring.ai.openai.chat.extra-body.top_k=50
spring.ai.openai.chat.extra-body.repetition_penalty=1.1
```

この設定により、次のような JSON リクエストが生成されます。

```json
{
  "model": "meta-llama/Llama-3-8B-Instruct",
  "temperature": 0.7,
  "top_k": 50,
  "repetition_penalty": 1.1,
  "messages": [...]
}
```

## Builder による実行時設定 {#_runtime_configuration_with_builder}

オプションの builder を使用して、実行時に追加パラメーターを指定することもできます。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Tell me a creative story",
        OpenAiChatOptions.builder()
            .model("meta-llama/Llama-3-8B-Instruct")
            .temperature(0.7)
            .extraBody(Map.of(
                "top_k", 50,
                "repetition_penalty", 1.1,
                "frequency_penalty", 0.5
            ))
            .build()
    ));
```

## 例: vLLM サーバー {#_example_vllm_server}

Llama モデルで vLLM を実行する場合、vLLM に固有のサンプリングパラメーターを使用したいことがあります。

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=meta-llama/Llama-3-70B-Instruct
spring.ai.openai.chat.extra-body.top_k=40
spring.ai.openai.chat.extra-body.top_p=0.95
spring.ai.openai.chat.extra-body.repetition_penalty=1.05
spring.ai.openai.chat.extra-body.min_p=0.05
```

サポートされているサンプリングパラメーターの完全なリストについては、[vLLM documentation](https://docs.vllm.ai/en/latest/) を参照してください。

## 例: Ollama サーバー {#_example_ollama_server}

OpenAI 互換エンドポイント経由で Ollama を使用する場合、Ollama 固有のパラメーターを渡すことができます。

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .model("llama3.2")
    .extraBody(Map.of(
        "num_predict", 100,
        "top_k", 40,
        "repeat_penalty", 1.1
    ))
    .build();

ChatResponse response = chatModel.call(new Prompt("Generate text", options));
```

利用可能なパラメーターについては、[Ollama API documentation](https://github.com/ollama/ollama/blob/main/docs/api.md) を参照してください。

::: info
`extraBody` パラメーターは任意の `Map<String, Object>` を受け付けるため、対象サーバーがサポートする任意のパラメーターを渡すことができます。
Spring AI はこれらのパラメーターを検証せず、直接サーバーに渡します。
この設計により、多様な OpenAI 互換実装を扱う際の柔軟性が最大限に確保されます。
:::

## 推論モデルからの推論コンテンツ {#_reasoning_content_from_reasoning_models}

推論モデルをサポートする一部の OpenAI 互換サーバー（DeepSeek R1 や、推論パーサーを備えた vLLM など）は、API レスポンス内の `reasoning_content` フィールドを介してモデル内部の思考連鎖（chain of thought）を公開します。
このフィールドには、モデルが最終的な回答に至るまでに使用した段階的な推論プロセスが含まれます。

Spring AI はこのフィールドを `AssistantMessage` の `ReasoningPart` にマッピングし、`getReasoning()` を通じて取得できるようにします。
同じテキストは `AssistantMessage` メタデータの `reasoningContent` キーにも書き込まれます。
このメタデータキーは非推奨（deprecated）となっており、将来のリリースで削除される予定です。新しいコードではパーツ（parts）から読み取る必要があります。

::: warning
***`reasoning_content` の提供状況に関する重要な違い:***

- ***OpenAI 互換サーバー***（DeepSeek、vLLM）: Chat Completions API レスポンスで `reasoning_content` を公開 ✅
- ***公式の OpenAI モデル***（GPT-5 および GPT-6 モデル）: Chat Completions API レスポンスで推論テキストを公開***しない*** ❌

公式の OpenAI 推論モデルは、Chat Completions API の使用時には思考連鎖コンテンツを非表示にします。
利用統計（usage statistics）における `reasoning_tokens` のトークン数のみを公開します。
公式の OpenAI モデルから推論の要約を取得するには、[`OpenAiResponsesChatModel`](../openai/responses.md) 経由で OpenAI の Responses API を使用してください。
また、そのエンドポイントは GPT-5.4 以降で推論とツール呼び出しを同時にサポートする唯一のエンドポイントでもあります。

***フォールバックの動作:*** サーバーから `reasoning_content` が提供されない場合（例: 公式の OpenAI Chat Completions）、`getReasoning()` は空になり、非推奨の `reasoningContent` メタデータフィールドは空文字列になります。
:::

### 推論コンテンツへのアクセス {#_accessing_reasoning_content}

互換サーバーを使用している場合、メッセージパーツから推論コンテンツにアクセスできます。

***ChatModel を直接使用する場合:***

```java
// DeepSeek R1 または推論モデルを使用する vLLM を使用するように設定
ChatResponse response = chatModel.call(
    new Prompt("Which number is larger: 9.11 or 9.8?")
);

// アシスタントメッセージを取得
AssistantMessage message = response.getResult().getOutput();

// パーツから推論コンテンツにアクセス
for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning.text());
}

// 最終的な回答は通常のテキストに含まれる
System.out.println("\nFinal answer:");
System.out.println(message.getText());
```

***ChatClient を使用する場合:***

```java
ChatClient chatClient = ChatClient.create(chatModel);

String result = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse()
    .getResult()
    .getOutput()
    .getText();

// ChatClient で推論コンテンツにアクセスするには、完全なレスポンスを取得します
ChatResponse response = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse();

AssistantMessage message = response.getResult().getOutput();
List<ReasoningPart> reasoning = message.getReasoning();
```

アシスタントメッセージがその後のリクエストの履歴に含まれる場合、その推論パーツは `reasoning_content` として再送されます。これは、思考モードにおけるアシスタントのツール呼び出しメッセージにおいて DeepSeek が要求する仕様です。

### 推論コンテンツのストリーミング {#_streaming_reasoning_content}

ストリーミング時、各チャンクには推論の差分（delta）が部分的な `ReasoningPart` として、テキストの差分が部分的な `TextPart` として含まれるため、到着順にそれらを追加していくことができます。

```java
Flux<ChatResponse> responseFlux = chatModel.stream(
    new Prompt("Solve this logic puzzle...")
);

StringBuilder reasoning = new StringBuilder();
StringBuilder answer = new StringBuilder();

responseFlux.subscribe(chunk -> {
    AssistantMessage message = chunk.getResult().getOutput();

    // 推論の差分を累積
    for (ReasoningPart part : message.getReasoning()) {
        reasoning.append(part.text());
    }

    // 最終的な回答を累積
    answer.append(message.getText());
});
```

`ChatClient` または `MessageAggregator` によって生成される集約されたレスポンスには、完全な `ReasoningPart` と、それに続く完全な `TextPart` が含まれます。

::: info
ストリーミングされたチャンクの非推奨の `reasoningContent` メタデータキーには、差分ではなくそれまでに累積された推論が保持されるため、追加（append）してはいけません。
これは、後勝ち（last-wins）のメタデータ集約によって依然として完全なテキストが得られるよう、1 つのリリース期間のみ残されています。
:::

### 例: DeepSeek R1 {#_example_deepseek_r1}

DeepSeek R1 は、内部の推論プロセスを公開する推論モデルです。

```properties
spring.ai.openai.api-key=${DEEPSEEK_API_KEY}
spring.ai.openai.base-url=https://api.deepseek.com
spring.ai.openai.chat.model=deepseek-reasoner
```

DeepSeek R1 にリクエストを送信すると、レスポンスには推論コンテンツ（モデルの思考プロセス）と最終的な回答の両方が含まれます。

推論モデルの詳細については、[DeepSeek API documentation](https://api-docs.deepseek.com/guides/reasoning_model) を参照してください。

### 例: 推論パーサーを使用した vLLM {#_example_vllm_with_reasoning_parser}

vLLM は、推論パーサーを設定することで推論モデルをサポートします。

```bash
vllm serve deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B \
    --enable-reasoning \
    --reasoning-parser deepseek_r1
```

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B
```

サポートされている推論モデルとパーサーについては、[vLLM reasoning outputs documentation](https://docs.vllm.ai/en/latest/features/reasoning_outputs.html) を参照してください。

::: info
`reasoning_content` が利用可能かどうかは、使用している推論サーバーに完全に依存します。
推論機能を持つモデルを使用している場合でも、すべての OpenAI 互換サーバーが推論コンテンツを公開するわけではありません。
レスポンスでどのフィールドが利用可能であるかを把握するために、常にサーバーの API ドキュメントを参照してください。
:::

### マルチターン会話における推論コンテンツの再生（Replay） {#replay-reasoning-content}

推論を含むアシスタントメッセージが後続のリクエストに含まれる場合、Spring AI はその推論を次のリクエストの `reasoning_content` プロパティとして再生（リプレイ）します（どの推論パーツがリプレイされるかについては、[Message Parts](../openai/chat.md#message-parts) を参照してください）。
DeepSeek の思考モードなど、一部の OpenAI 互換推論エンドポイントではこれが必須とされており、プロパティが存在しない場合は HTTP 400 を返します。
一方、Groq などの他のエンドポイントでは、このプロパティを完全に拒否します。

この動作は `spring.ai.openai.chat.replay-reasoning-content`（または `OpenAiChatOptions.replayReasoningContent`）で制御できます。
設定されていない場合（デフォルト）、コンテンツが存在すれば常にリプレイされます。
リプレイを抑制するには `false` に設定します。

```properties
# 推論コンテンツのリプレイを無効化（例: Groq 向け）
spring.ai.openai.chat.replay-reasoning-content=false
```

または、オプションを介してリクエスト単位で設定します。

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .replayReasoningContent(false)
    .build();

ChatResponse response = chatModel.call(new Prompt(messages, options));
```

## OpenAI 互換プロバイダー向けのツール呼び出し追加プロパティ {#tool-call-additional-properties}

一部の OpenAI 互換プロバイダーは、レスポンス内のツール呼び出し（tool-call）オブジェクトに追加のフィールドを付与します。
代表的な例として Google Gemini の OpenAI 互換エンドポイントがあり、マルチターンのツール呼び出しに必要な `thought_signature` フィールドを返します。

```json
{
  "tool_calls": [
    {
      "id": "call_1",
      "type": "function",
      "function": { "name": "get_weather", "arguments": "{\"location\":\"Seoul\"}" },
      "extra_content": { "google": { "thought_signature": "..." } }
    }
  ]
}
```

後続のリクエストにこれらのプロバイダー固有フィールドが存在しないと、モデルによってはツール呼び出し履歴が拒否される場合があります。

Spring AI は、プロバイダーのレスポンスにあるツール呼び出しオブジェクト上の追加フィールドを自動的にキャプチャし、アシスタントメッセージが後続のリクエストに含まれる際にそれらをそのままリプレイします。
設定は不要で、ブロッキングフローとストリーミングフローのいずれにおいても透過的に動作します。

追加のフィールドは、対応する `ToolCallPart` の `OpaquePayload` に JSON オブジェクト文字列として格納され、プロバイダーは `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`、種類は `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES` となるため、メッセージパーツとともに維持されます。

```java
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ToolCallPart toolCallPart && toolCallPart.payload() != null
            && OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER.equals(toolCallPart.payload().provider())) {
        String extraFields = toolCallPart.payload().data(); // {"extra_content":{"google":{...}}}
    }
}
```

また、1 つのリリース期間のみ、ツール呼び出し ID から同じ JSON 文字列へのマップである `openai.tool_calls.additional_properties` メッセージメタデータキーにも書き込まれます。
このキーは非推奨です。リプレイ時にはパーツのペイロードが優先して使用され、メタデータマップは、以前のバージョンによって書き込まれたチャットメモリから復元された場合など、そのペイロードを持たないツール呼び出しパーツに対してのみ読み取られます。

::: info
これは、ツール呼び出しオブジェクト自体の追加フィールドにのみ適用されます。
ネストされた `function` オブジェクト内の追加フィールドは保持されません。
:::