# レスポンスとストリーミング

## ChatClient レスポンス {#_chatclient_responses}

`ChatClient` API は、fluent API を使用して AI モデルからのレスポンスをフォーマットするためのいくつかの方法を提供します。

### ChatResponse の返却 {#_returning_a_chatresponse}

AI モデルからのレスポンスは、`[ChatResponse](../models/chat.md#ChatResponse)` 型によって定義されるリッチな構造になっています。
これには、レスポンスがどのように生成されたかに関するメタデータが含まれ、それぞれ独自のメタデータを持つ複数のレスポンス（[Generation](../models/chat.md#Generation) と呼ばれます）を含めることもできます。
メタデータには、レスポンスの生成に使用されたトークン数（各トークンは単語の約 3/4 に相当）が含まれます。
ホストされている AI モデルはリクエストごとに使用されたトークン数に基づいて課金されるため、この情報は重要です。

`call()` メソッドの後に `chatResponse()` を呼び出して、メタデータを含む `ChatResponse` オブジェクトを返す例を以下に示します。

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();
```

#### 終了理由のカテゴリ {#finish-reason-categories}

各 `Generation` は、プロバイダーが使用する名前（`stop`、`end_turn`、`STOP`、`content_filter`、`refusal`、`SAFETY` など）でモデルが停止した理由を報告します。
`getFinishReason()` はその生の（raw）名前を返します。
`getFinishReasonCategory()` は、それをすべてのプロバイダーで共通の `FinishReasonCategory` にマッピングします。

| カテゴリ | 意味 |
| --- | --- |
| `COMPLETED` | モデルが回答を完了しました。 |
| `TRUNCATED` | 長さまたはトークンの制限により回答が途中で切り詰められました。 |
| `TOOL_CALL` | モデルがツールの呼び出しを要求しました。 |
| `FILTERED` | セーフティフィルターが回答を停止したか、モデルが回答を拒否しました。 |
| `OTHER` | プロバイダー間で共有される意味を持たない理由、または Spring AI が認識していない理由。 |
| `UNSPECIFIED` | プロバイダーが理由を提供しませんでした。 |

カテゴリは、生の終了理由と併せて読み取ることができます。

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();

ChatGenerationMetadata metadata = chatResponse.getResult().getMetadata();
if (metadata.getFinishReasonCategory() == FinishReasonCategory.FILTERED) {
    // セーフティフィルターが回答を停止したか、モデルが回答を拒否しました。
    String reason = metadata.getFinishReason();
}
```

`ChatResponse.hasFinishReasonCategory(…)` は、レスポンスのいずれかの生成（generation）が特定のカテゴリで終了したかどうかを判定します。

各チャットモデルは、プロバイダー固有の名前の意味を把握しており、プロバイダーのレスポンス全体を参照できるため、独自の終了理由を分類します。
これにより、終了理由だけでは判断できない停止ケースもカバーされます。

- OpenAI は、モデルの拒否（refusal）を通常の `stop` とともに独自のフィールドで報告します。
  この生成は `FILTERED` となり、拒否内容はメッセージの `refusal` メタデータに含まれます。
- Gemini と Ollama は、モデルがツールを要求した際に通常の stop を報告します。
  この生成は `TOOL_CALL` となります。

カスタムの `ChatModel` は、`ChatGenerationMetadata.builder().finishReasonCategory(…)` を使用してカテゴリを設定します。
カテゴリを持たない生成の場合、`stop`、`length`、`content_filter` などの一般的な名前から生の終了理由に基づいて導出されます。

ストリーム上では、各チャンクはそのチャンクが保持している内容に基づいて分類されます。
したがって、OpenAI の拒否や、終了理由を含むチャンクが後続する Gemini のツール呼び出しのように、プロバイダーが複数のチャンクにまたがって停止を通知する場合、最後のチャンクのカテゴリにも、集約されたレスポンスのカテゴリにもなりません。

### エンティティの返却 {#_returning_an_entity}

返された `String` からマッピングされたエンティティクラスを返したい場合がよくあります。
`entity()` メソッドはこの機能を提供します。

例えば、次の Java レコードがあるとします。

```java
record ActorFilms(String actor, List<String> movies) {}
```

以下に示すように、`entity()` メソッドを使用して、AI モデルの出力をこのレコードに簡単にマッピングできます。

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class);
```

ジェネリックな `List` などの型を指定できる、`entity(ParameterizedTypeReference<T> type)` というシグネチャを持つオーバーロードされた `entity` メソッドもあります。

```java
List<ActorFilms> actorFilms = chatClient.prompt()
    .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorFilms>>() {});
```

#### 信頼性スイッチ: EntityParamSpec {#_reliability_switches_entityparamspec}

すべての `entity()` オーバーロードは、独立して組み合わせ可能な 2 つの動作を有効にする任意の `Consumer<EntityParamSpec>` を受け入れます。

- `validateSchema()` — JSON レスポンスをエンティティスキーマと照合して検証し、失敗した場合はエラーフィードバックを伴って自動的に再試行します。
- `useProviderStructuredOutput()` — スキーマをプロンプトテキストとしてではなく、API レベルの制約としてプロバイダーに送信します。

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

これらのスイッチ、サポートされているプロバイダー、制限事項、および低レベルのコンバーター API の詳細については、[構造化出力（Structured Output）](../structured-output/index.md) のリファレンスを参照してください。

#### セーフティフィルターがレスポンスを停止した場合 {#_when_a_safety_filter_stops_the_response}

セーフティフィルターによって停止されたレスポンスや、モデルが回答を拒否したレスポンスは、通常、空であるか、途中で切れているか、または平易な言葉による拒否メッセージになります。
それは要求されたエンティティではないため、パースしようとすると理由のわからないエラーで失敗します。
`entity()` が変換する生成が `FILTERED` [カテゴリ](#finish-reason-categories) で終了し、そのテキストが空であるか変換できない場合、`entity()` は `ContentFilteredException` をスローします。

```java
try {
    ActorFilms actorFilms = chatClient.prompt()
        .user("Generate the filmography for a random actor.")
        .call()
        .entity(ActorFilms.class);
}
catch (ContentFilteredException ex) {
    String reason = ex.getFinishReason(); // プロバイダーが指定した名前（例: "content_filter"）
    String text = ex.getText();           // プロバイダーが返した内容（空の場合もあります）
}
```

パースエラーが発生した場合、それが例外の原因（cause）となります。
フィルターされたレスポンスであっても正常に変換できる場合は、エンティティとして返されます。

ガードレールアドバイザーによる拒否も同様に報告され、`ContentFilteredException` である `GuardrailRefusalException` がスローされます（[アドバイザー（Advisors）](../advisors/index.md) を参照）。

`responseEntity()` は、フィルターされたレスポンスに対して例外をスローしません。
エンティティを `null` としてレスポンスを返し、終了理由はレスポンスから読み取られます。
`content()`、`chatResponse()`、およびストリーミングは、プロバイダーが返した状態のままレスポンスを返します。

### レスポンスのストリーミング {#_streaming_responses}

以下に示すように、`stream()` メソッドを使用すると非同期レスポンスを取得できます。

```java
Flux<String> output = chatClient.prompt()
    .user("Tell me a joke")
    .stream()
    .content();
```

`Flux<ChatResponse> chatResponse()` メソッドを使用して `ChatResponse` をストリーミングすることもできます。

`stream()` メソッドには `entity()` メソッドがありません。
ストリームからエンティティを取得するには、以下に示すようにレスポンスを集約し、[構造化出力コンバーター（Structured Output Converter）](../structured-output/converters.md) を使用して変換します。
これは、ドキュメントの以降のセクションで詳しく説明する fluent API でのパラメーターの使用例でもあります。

```java
var converter = new BeanOutputConverter<>(new ParameterizedTypeReference<List<ActorFilms>>() {});

Flux<String> flux = chatClient.prompt()
    .user(u -> u.text("""
                        Generate the filmography for a random actor.
                        {format}
                      """)
            .param("format", converter.getFormat()))
    .stream()
    .content();

String content = flux.collectList().block().stream().collect(Collectors.joining());

List<ActorFilms> actorFilms = converter.convert(content);
```

## call() の戻り値 {#_call_return_values}

`ChatClient` で `call()` メソッドを指定した後のレスポンスタイプには、いくつかのオプションがあります。

- `String content()`: レスポンスの String コンテンツを返します。
- `ChatResponse chatResponse()`: 複数の生成と、レスポンスのメタデータ（例: レスポンスの作成に使用されたトークン数など）を含む `ChatResponse` オブジェクトを返します。
- `ChatClientResponse chatClientResponse()`: `ChatResponse` オブジェクトと ChatClient の実行コンテキストを含む `ChatClientResponse` オブジェクトを返します。これにより、アドバイザーの実行中に使用された追加データ（例: RAG フローで取得された関連ドキュメントなど）にアクセスできます。
- Java 型を返す `entity()`

  - `entity(ParameterizedTypeReference<T> type)`: エンティティ型の `Collection` を返すために使用されます。
  - `entity(Class<T> type)`: 特定のエンティティ型を返すために使用されます。
  - `entity(StructuredOutputConverter<T> structuredOutputConverter)`: `String` をエンティティ型に変換する `StructuredOutputConverter` のインスタンスを指定するために使用されます。
  - `entity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`: 上記と同様で、任意の [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 構成を指定できます。
  - `entity(Class<T> type, Consumer<EntityParamSpec> spec)`: 上記と同様で、任意の [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 構成を指定できます。
  - `entity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`: 上記と同様で、任意の [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 構成を指定できます。

- `ChatResponse` と Java 型の両方を返す `responseEntity()`。
  これは、1 回の呼び出しで完全な AI モデルのレスポンス（メタデータと生成を含む）と構造化出力エンティティの両方にアクセスする必要がある場合に役立ちます。

  - `responseEntity(Class<T> type)`: 完全な `ChatResponse` オブジェクトと特定のエンティティ型の両方を含む `ResponseEntity` を返すために使用されます。
  - `responseEntity(Class<T> type, Consumer<EntityParamSpec> spec)`: 上記と同様で、任意の [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 構成を指定できます。
  - `responseEntity(ParameterizedTypeReference<T> type)`: 完全な `ChatResponse` オブジェクトとエンティティ型の `Collection` の両方を含む `ResponseEntity` を返すために使用されます。
  - `responseEntity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`: 上記と同様で、任意の [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 構成を指定できます。
  - `responseEntity(StructuredOutputConverter<T> structuredOutputConverter)`: 完全な `ChatResponse` オブジェクトと、指定された `StructuredOutputConverter` を使用して変換されたエンティティの両方を含む `ResponseEntity` を返すために使用されます。
  - `responseEntity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`: 上記と同様で、任意の [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 構成を指定できます。

`call()` の代わりに `stream()` メソッドを呼び出すこともできます。

::: info
`call()` メソッドを呼び出しても、実際には AI モデルの実行はトリガーされません。
代わりに、同期呼び出しを使用するかストリーミング呼び出しを使用するかを Spring AI に指示するだけです。
実際の AI モデルの呼び出しは、`content()`、`chatResponse()`、`responseEntity()` などのメソッドが呼び出されたときに発生します。
:::

## stream() の戻り値 {#_stream_return_values}

`ChatClient` で `stream()` メソッドを指定した後のレスポンスタイプには、いくつかのオプションがあります。

- `Flux<String> content()`: AI モデルによって生成されている文字列の `Flux` を返します。
- `Flux<ChatResponse> chatResponse()`: レスポンスに関する追加のメタデータを含む `ChatResponse` オブジェクトの `Flux` を返します。
- `Flux<ChatClientResponse> chatClientResponse()`: `ChatResponse` オブジェクトと ChatClient の実行コンテキストを含む `ChatClientResponse` オブジェクトの `Flux` を返します。これにより、アドバイザーの実行中に使用された追加データ（例: RAG フローで取得された関連ドキュメントなど）にアクセスできます。