# プロバイダーネイティブの構造化出力

デフォルトでは、[`.entity(…)`](./structured-output.md) はテキスト指示としてプロンプトに JSON スキーマを追加します。
これは*レスポンス側*のアプローチです。モデルに従うよう要求し、後からレスポンスをパースします。

もう一方の補完的なアプローチは、*リクエスト側*の制約です。API レベルでモデルのプロバイダーに対し、レスポンスがスキーマに準拠しなければならないことを伝えます。
最新のプロバイダーの多くがこれをサポートしています（OpenAI の Structured Outputs、Anthropic の構造化出力拡張、Gemini の `responseSchema`、Mistral の `response_format`）。

Spring AI は、`EntityParamSpec` コンシューマーのスイッチを介して、ポータブルな方法でこれを公開しています。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

通信（ワイヤ）レベルで変わること:

- システムプロンプトに JSON フォーマットの指示を含める必要がなくなります（よりクリーンになり、トークン数を削減できます）。
- スキーマは API レベルのフィールドとしてプロバイダーに送信されます。
- プロバイダーのランタイムが準拠を強制するため、無効なレスポンスが出力されることは一切ありません。

これにより、以下が得られます:

- **信頼性の向上**: モデルはスキーマに準拠した出力を保証します。
- **よりクリーンなプロンプト**: フォーマット指示を追加する必要がありません。
- **パフォーマンスの向上**: モデルは内部で構造化出力向けに最適化を行えます。

## Spring AI によるサポートの検出方法 {#_how_spring_ai_detects_support}

Spring AI は、モデルのチャットオプションが `StructuredOutputChatOptions` インターフェースを実装しているかどうかをチェックすることで、ネイティブサポートを検出します。
実装されていない場合、フラグは暗黙的に無視され、呼び出しはプロンプトベースのデフォルト動作にフォールバックします。

## サポートされているモデル {#_supported_models}

Spring AI 2.0 時点では、以下のプロバイダーがネイティブ構造化出力をサポートしています。
どれが組み込まれているかに関係なく、同じ `.useProviderStructuredOutput()` 呼び出しが機能します。

- **OpenAI**: JSON Schema をサポートする GPT-4o 以降のモデル。
- **Anthropic**: Claude 3.5 Sonnet 以降のモデル。
- **Google GenAI**: Gemini 1.5 Pro 以降のモデル。
- **Mistral AI**: JSON Schema をサポートする Mistral Small 以降のモデル。
- **Ollama**: JSON Schema をサポートするモデル（モデル固有。[既知の制限事項](#_known_limitations)を参照）。
- **Qxotic jinfer**: すべてのチャットモデル。スキーマは文法（グラマー）にコンパイルされ、トークンサンプリング時に強制されます（[jinfer の構造化出力](../chat/jinfer-chat.md#structured-output)を参照）。

## デフォルトでオフになっている理由 {#_why_its_off_by_default}

互換性のためです。
古いモデルや非対応のモデルではリクエストが拒否される可能性がありますが、プロンプトベースのデフォルト方式であればどの環境でも動作します。

::: warning
モデルやプロバイダーによってサポート状況が大きく異なるため、ネイティブ構造化出力は**デフォルトでは有効になっていません**。
API レベルでのより強力なスキーマ強制が必要な場合にのみ有効にし、必ず使用する特定のモデルバージョンでテストしてください。
:::

## 既知の制限事項 {#_known_limitations}

この機能を謳っているプロバイダーであっても、ネイティブ構造化出力のサポートは*部分的*であることが多く、受け入れられる JSON Schema の範囲は様々です。
`$ref`、深くネストされた配列、`allOf`/`anyOf`/`oneOf`、正規表現パターン、再帰型などが一般的な制限事項です。
これによって生じる可能性のある構造のズレは、まさに [`validateSchema()`](./validation.md) の検出が得意とするところです。

### Ollama: モデル固有の不安定性 {#_ollama_model_specific_instability}

すべての Ollama モデルが構造化出力スキーマの制約を確実に遵守するとは限りません。
特に、組み込みの推論や「thinking」モードを備えたモデル（例えば `qwen3:8b`、`qwen3.5:9b`、その他の新しい Qwen バリアント）は、構造化された JSON ではなく内部の推論トレースをプレーンテキストとして返す可能性があり、その結果、`BeanOutputConverter` で以下のようなデシリアライズエラーが発生します。

```text
StreamReadException: Unrecognized token 'The': was expecting (JSON String, Number, Array, Object or token 'null', 'true' or 'false')
```

Ollama でこの問題が発生した場合は、別のモデル（例えば `llama3.1:latest`）を試すか、デフォルトのプロンプトベースのアプローチにフォールバックしてください。
また、`useProviderStructuredOutput()` と `validateSchema()` を組み合わせることで、不正な形式のレスポンスが自動的に再試行されるようにすることも可能です。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

### OpenAI: トップレベル配列の非サポート {#_openai_no_top_level_array_support}

OpenAI の Structured Outputs API は、レスポンススキーマとしてトップレベルの JSON 配列を受け入れません（[OpenAI コミュニティのディスカッション](https://community.openai.com/t/support-top-level-array-in-json-schema/896048)を参照）。
ネイティブ構造化出力を有効にして `List<T>` をリクエストすると、API エラーになります。

```java
// OpenAI のネイティブ構造化出力では動作しません:
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {},
            spec -> spec.useProviderStructuredOutput()); // OpenAI では失敗します
```

代わりに以下のいずれかの代替手段を使用してください。

```java
// オプション 1: リストをコンテナレコードでラップする
record FilmographyList(List<ActorsFilms> films) {}

FilmographyList result = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(FilmographyList.class, spec -> spec.useProviderStructuredOutput());
List<ActorsFilms> films = result.films();

// オプション 2: デフォルトのプロンプトベースのアプローチを使用する（ネイティブ出力は不要）
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

デフォルトのプロンプトベースのフローにはこのような制限はなく、`useProviderStructuredOutput()` を使用しなければトップレベル配列も問題なく動作します。

## グローバルに有効化する {#_enabling_globally}

`useProviderStructuredOutput()` は呼び出しごとのスイッチです。
`ChatClient` 上のすべての呼び出しでネイティブ構造化出力を有効にするには、ビルダーのデフォルトとして、またはリクエストごとに `AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT` アドバイザーパラメーターを設定します。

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

`useProviderStructuredOutput()` とは無関係に、一部の AI モデルには構造化された出力（通常は JSON）を直接生成するための専用設定オプションが用意されています。

- [OpenAI Structured Outputs](../chat/openai-chat.md#_structured_outputs) は、提供された JSON Schema に厳密に準拠したレスポンスをモデルが生成することを保証できます。`JSON_OBJECT`（有効な JSON）か、スキーマを指定する `JSON_SCHEMA`（`spring.ai.openai.chat.response-format` オプション）のいずれかを選択します。
- [Ollama](../chat/ollama-chat.md) には、レスポンスフォーマットを指定するための `spring.ai.ollama.chat.format` オプションが用意されています。現在受け付けられる値は `json` のみです。
- [Qxotic jinfer](../chat/jinfer-chat.md#structured-output) は、応答を任意の [GBNF 文法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)に制約する `JinferChatOptions.grammar(…)` オプションを提供しています。
- [Mistral AI](../chat/mistralai-chat.md) は `spring.ai.mistralai.chat.response-format` オプションを提供しています。`{ "type": "json_object" }` に設定すると JSON モードが有効になり、スキーマを指定して `{ "type": "json_schema" }` に設定すると、スキーマに一致するネイティブ構造化出力が有効になります。