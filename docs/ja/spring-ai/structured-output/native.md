# プロバイダーネイティブの構造化出力

デフォルトでは、[`.entity(…)` ](./index.md) は JSON スキーマをテキストの指示としてプロンプトに追加します。
これは*レスポンス側*のアプローチです。モデルに従うよう要求し、その後レスポンスをパースします。

それに対するアプローチが、*リクエスト側*の制約です。API レベルでモデルのプロバイダーに対し、レスポンスがスキーマに準拠しなければならないことを伝えます。
最新のほとんどのプロバイダーがこれをサポートしています（OpenAI の Structured Outputs、Anthropic の構造化出力拡張、Gemini の `responseSchema`、Mistral の `response_format` など）。

Spring AI は、`EntityParamSpec` コンシューマーのスイッチを使用して、これをポータブルな形で提供します。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

通信（ワイヤ）レベルで変わる点：

- ユーザーメッセージに JSON 形式の指示が含まれなくなります（よりクリーンになり、トークン数を削減できます）。
- スキーマは API レベルのフィールドとしてプロバイダーに送信されます。
- プロバイダーのランタイムが準拠を強制します — 無効なレスポンスは一切出力されません。

これにより以下がもたらされます：

- **高い信頼性**: モデルはスキーマに準拠した出力を保証します。
- **よりクリーンなプロンプト**: フォーマットの指示を追加する必要がありません。
- **パフォーマンスの向上**: モデルは内部的に構造化出力向けに最適化できます。

## Spring AI によるサポートの検出方法 {#_how_spring_ai_detects_support}

Spring AI は、モデルのチャットオプションが `StructuredOutputChatOptions` インターフェースを実装しているかどうかを確認することで、ネイティブサポートを検出します。
実装されていない場合、フラグは通知なく無視され、呼び出しはプロンプトベースのデフォルトにフォールバックします。

## サポートされているモデル {#_supported_models}

Spring AI 2.1 の時点で、以下のプロバイダーがネイティブ構造化出力をサポートしています。
いずれが組み込まれている場合でも、同じ `.useProviderStructuredOutput()` 呼び出しが動作します。

- **OpenAI**: Chat Completions API および [Responses API](../integrations/models/openai/responses.md) の両方を介した、JSON スキーマをサポートする GPT-4o 以降のモデル。
- **Anthropic**: Claude 3.5 Sonnet 以降のモデル。
- **Amazon Bedrock Converse**: Converse API を通じて構造化出力をサポートするモデル（[Bedrock Converse Structured Output](../integrations/models/bedrock/converse.md#structured-output) を参照）。
- **Google GenAI**: Gemini 1.5 Pro 以降のモデル。
- **Mistral AI**: JSON スキーマをサポートする Mistral Small 以降のモデル。
- **Ollama**: JSON スキーマをサポートするモデル（モデル依存。[既知の制限事項](#_known_limitations) を参照）。
- **Quixotic AI Jinfer**: すべてのチャットモデル。
  スキーマは文法（grammar）にコンパイルされ、トークンサンプリング中に強制されます（[jinfer Structured Output](../integrations/models/jinfer/chat.md#structured-output) を参照）。

## デフォルトで無効になっている理由 {#_why_its_off_by_default}

互換性のためです。
古いモデルやサポートしていないモデルではリクエストが拒否される可能性がありますが、プロンプトベースのデフォルトアプローチであればどこでも動作します。

::: warning
ネイティブ構造化出力は、モデルやプロバイダーによってサポート状況が大きく異なるため、**デフォルトでは有効になっていません**。
これが提供するより強力な API レベルのスキーマ強制が必要な場合にのみ有効にし、必ず特定のモデルバージョンでテストしてください。
:::

## 既知の制限事項 {#_known_limitations}

この機能を謳っているプロバイダーであっても、ネイティブ構造化出力のサポートは*部分的*であることが多く、受け付けられる JSON スキーマの範囲は様々です。
`$ref`、深くネストされた配列、`allOf`/`anyOf`/`oneOf`、正規表現パターン、再帰型などが一般的な制限事項です。
これによって生じる可能性のある形状のズレ（shape drift）は、まさに [`validateSchema()`](./validation.md) が検知するのを得意としているものです。

### Ollama: モデル固有の不安定性 {#_ollama_model_specific_instability}

すべての Ollama モデルが構造化出力スキーマの制約を確実に遵守するわけではありません。
特に、推論または「思考」モードが組み込まれているモデル（たとえば `qwen3:8b`、`qwen3.5:9b`、およびその他の新しい Qwen バリアントなど）は、構造化された JSON ではなくプレーンテキストとして内部の推論トレースを返すことがあり、以下のような `BeanOutputConverter` でのデシリアライズエラーが発生します。

```text
StreamReadException: Unrecognized token 'The': was expecting (JSON String, Number, Array, Object or token 'null', 'true' or 'false')
```

Ollama でこの問題が発生した場合は、別のモデル（たとえば `llama3.1:latest`）を試すか、デフォルトのプロンプトベースのアプローチにフォールバックしてください。
また、`useProviderStructuredOutput()` と `validateSchema()` を組み合わせて、不正な形式のレスポンスに対して自動的に再試行するように設定することも可能です。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

### OpenAI: トップレベルの配列は非サポート {#_openai_no_top_level_array_support}

OpenAI の Structured Outputs API は、レスポンススキーマとしてトップレベルの JSON 配列を受け付けません（[OpenAI コミュニティのディスカッション](https://community.openai.com/t/support-top-level-array-in-json-schema/896048) を参照）。
ネイティブ構造化出力を有効にして `List<T>` をリクエストすると、API エラーが発生します。

```java
// OpenAI のネイティブ構造化出力では動作しません:
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {},
            spec -> spec.useProviderStructuredOutput()); // OpenAI では失敗します
```

代わりに以下のいずれかの方法を使用してください。

```java
// 選択肢 1: リストをコンテナレコードでラップする
record FilmographyList(List<ActorsFilms> films) {}

FilmographyList result = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(FilmographyList.class, spec -> spec.useProviderStructuredOutput());
List<ActorsFilms> films = result.films();

// 選択肢 2: デフォルトのプロンプトベースのアプローチを使用する（ネイティブ出力は不要）
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

デフォルトのプロンプトベースのフローにはこのような制限はありません — `useProviderStructuredOutput()` を使用しなければ、トップレベルの配列も問題なく動作します。

## グローバルに有効化する {#_enabling_globally}

`useProviderStructuredOutput()` は呼び出しごとのスイッチです。
`ChatClient` でのすべての呼び出しに対してネイティブ構造化出力を有効にするには、ビルダーのデフォルトとして、またはリクエストごとに `AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT` アドバイザーパラメーターを設定します。

```java
// リクエストごと
ActorsFilms films = chatClient.prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);

// ビルダー上でグローバルに設定
@Bean
ChatClient chatClient(ChatClient.Builder builder) {
    return builder
        .defaultAdvisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
        .build();
}
```

## プロバイダー組み込みの JSON モード {#_provider_built_in_json_mode}

`useProviderStructuredOutput()` とは無関係に、一部の AI モデルは構造化（通常は JSON）出力を直接生成するための専用設定オプションを提供しています。

- [OpenAI Structured Outputs](../integrations/models/openai/chat.md#_structured_outputs): モデルが指定された JSON スキーマに厳密に準拠したレスポンスを生成することを保証できます。
  `JSON_OBJECT`（有効な JSON）またはスキーマを指定する `JSON_SCHEMA`（`spring.ai.openai.chat.response-format` オプション）のいずれかを選択します。
- [Ollama](../integrations/models/ollama/chat.md): レスポンス形式を指定するための `spring.ai.ollama.chat.format` オプションを提供しています。任意の JSON 構造に対する `json`、またはレスポンスが従うべき JSON スキーマを指定します。
- [Quixotic AI Jinfer](../integrations/models/jinfer/chat.md#structured-output): 任意の [GBNF 文法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md) に応答を制約する `JinferChatOptions.grammar(…)` オプションを提供しています。
- [Mistral AI](../integrations/models/mistral-ai/chat.md): `spring.ai.mistralai.chat.response-format` オプションを提供しています。
  `{ "type": "json_object" }` に設定すると JSON モードが有効になり、スキーマを指定して `{ "type": "json_schema" }` に設定すると、そのスキーマに一致するネイティブ構造化出力が有効になります。