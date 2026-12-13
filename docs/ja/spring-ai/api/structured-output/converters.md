# Output Converters

[高レベルの `.entity(…)` API](./structured-output.md) は、`StructuredOutputConverter` の抽象化の上に構築されています。
ほとんどのアプリケーションでは、これを直接操作することはありません。
以下のような場合に、この低レベル API を直接利用します。

- 組み込みコンバーターが拒否する出力をパースする場合（例: Markdown のコードフェンスで囲まれた JSON など）
- YAML や CSV など、JSON 以外の形式を生成する場合
- 低レベルの [`ChatModel`](../chatmodel.md) API に対してコンバーターを直接使用する場合

Spring AI の `Structured Output Converters` は、LLM の出力を構造化された形式に変換します。
以下の図に示すように、このアプローチは LLM のテキスト補完（text completion）エンドポイントの前後で動作します。

![Structured Output Converter Architecture](/spring-ai/structured-output-architecture.jpg)

構造化出力コンバーターは、LLM の呼び出し前と呼び出し後の両方で役割を果たします。
呼び出し前には、コンバーターがプロンプトにフォーマットの指示を追加し、望ましい出力構造を生成するようモデルを誘導します。
呼び出し後には、コンバーターがモデルのテキスト出力をパースし、構造化された型のインスタンスにマッピングします。

::: tip
`StructuredOutputConverter` は、モデルの出力を構造化出力へ変換するためのベストエフォート（best effort）のアプローチです。
AI モデルが要求どおりの構造化出力を返すことは保証されません。
モデルの出力が期待どおりであることを保証するために、[スキーマ検証（schema validation）](./validation.md) と組み合わせることを検討してください。
:::

::: tip
LLM の [ツール呼び出し（Tool Calling）](../tools.md) では、その機能自体がデフォルトで本質的に構造化出力を提供するため、`StructuredOutputConverter` は使用されません。
:::

## Structured Output API {#_structured_output_api}

`StructuredOutputConverter` インターフェースを使用すると、テキストベースの AI モデルの出力を Java クラスや値の配列へマッピングするなど、構造化された出力を取得できます。
インターフェースの定義は以下のとおりです。

```java
public interface StructuredOutputConverter<T> extends Converter<String, T>, FormatProvider {

    /**
     * Returns the JSON schema for the structured output of an LLM call,
     * or NO_JSON_SCHEMA ("") if not available.
     */
    default String getJsonSchema() {
        return NO_JSON_SCHEMA;
    }

}
```

これは Spring の [Converter&lt;String, T&gt;](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/converter/Converter.html) インターフェースと `FormatProvider` インターフェースを組み合わせたものです。

```java
public interface FormatProvider {
    String getFormat();
}
```

以下の図は、構造化出力 API を使用する際のデータフローを示しています。

![Structured Output API](/spring-ai/structured-output-api.jpg)

`FormatProvider` は AI モデルに具体的なフォーマットガイドラインを提供し、`Converter` を使用して指定されたターゲット型 `T` に変換できるテキスト出力をモデルが生成できるようにします。
このようなフォーマット指示の例を以下に示します。

```text
  Your response should be in JSON format.
  The data structure for the JSON should match this Java class: java.util.HashMap
  Do not include any explanations, only provide a RFC8259 compliant JSON response following this format without deviation.
```

フォーマットの指示は、多くの場合、次のように [PromptTemplate](../prompt.md#_prompttemplate) を使用してユーザー入力の末尾に追加されます。

```java
    StructuredOutputConverter outputConverter = ...
    String userInputTemplate = """
        ... user text input ....
        {format}
        """; // user input with a "format" placeholder.
    Prompt prompt = new Prompt(
            PromptTemplate.builder()
                    .template(this.userInputTemplate)
                    .variables(Map.of(..., "format", this.outputConverter.getFormat())) // replace the "format" placeholder with the converter's format.
                    .build().createMessage()
    );
```

`Converter<String, T>` は、モデルからの出力テキストを指定された型 `T` のインスタンスに変換する役割を担います。

### `getJsonSchema()` の役割 {#_getjsonschema}

2.0 で `StructuredOutputConverter` のデフォルトメソッドとして追加された `getJsonSchema()` は、コンバーターが [`useProviderStructuredOutput()`](./native.md) および [`validateSchema()`](./validation.md) に参加できるようにするための架け橋です。
スキーマを返すように実装する（通常は `BeanOutputConverter` に委任する）ことで両方のスイッチが機能します。デフォルトのままにしておくと、そのコンバーターに対して両方のスイッチは何もしない操作（no-op）になります。

### 利用可能なコンバーター {#_available_converters}

Spring AI は、`AbstractConversionServiceOutputConverter`、`AbstractMessageOutputConverter`、`BeanOutputConverter`、`MapOutputConverter`、および `ListOutputConverter` の実装を提供します。

![Structured Output Class Hierarchy](/spring-ai/structured-output-hierarchy4.jpg)

- `AbstractConversionServiceOutputConverter<T>` - LLM の出力を目的のフォーマットに変換するための事前設定された [GenericConversionService](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/support/GenericConversionService.html) を提供します。デフォルトの `FormatProvider` 実装は提供されません。
- `AbstractMessageOutputConverter<T>` - LLM の出力を目的のフォーマットに変換するための事前設定された [MessageConverter](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/jms/support/converter/MessageConverter.html) を提供します。デフォルトの `FormatProvider` 実装は提供されません。
- `BeanOutputConverter<T>` - 指定された Java クラス（例: Bean）または [ParameterizedTypeReference](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html) で設定されます。このコンバーターは、指定された Java クラスから派生した `DRAFT_2020_12` JSON スキーマに準拠した JSON レスポンスを生成するよう AI モデルに指示する `FormatProvider` 実装を採用しています。その後、`JsonMapper` を使用して JSON 出力をターゲットクラスの Java オブジェクトインスタンスにデシリアライズします。
- `MapOutputConverter` - `AbstractMessageOutputConverter` の機能を拡張し、RFC8259 に準拠した JSON レスポンスを生成するよう AI モデルを誘導する `FormatProvider` 実装を備えています。さらに、提供された `MessageConverter` を使用して JSON ペイロードを `java.util.Map<String, Object>` インスタンスに変換するコンバーター実装を組み込んでいます。
- `ListOutputConverter` - `AbstractConversionServiceOutputConverter` を拡張し、カンマ区切りのリスト出力に合わせてカスタマイズされた `FormatProvider` 実装を含んでいます。このコンバーター実装は、提供された `ConversionService` を使用してモデルのテキスト出力を `java.util.List` に変換します。

## コンバーターの使用 {#_using_converters}

以下のセクションでは、利用可能なコンバーターを使用して構造化出力を生成する方法を示します。
それぞれ、高レベルの `ChatClient` API と低レベルの `ChatModel` API の両方で示されています。

### Bean 出力コンバーター {#_bean_output_converter}

次の例は、`BeanOutputConverter` を使用して俳優のフィルモグラフィを生成する方法を示しています。

俳優のフィルモグラフィを表すターゲットのレコード:

```java
record ActorsFilms(String actor, List<String> movies) {
}
```

高レベルで流暢な `ChatClient` API を使用して `BeanOutputConverter` を適用する方法は以下のとおりです。

```java
ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
        .user(u -> u.text("Generate the filmography of 5 movies for {actor}.")
                    .param("actor", "Tom Hanks"))
        .call()
        .entity(ActorsFilms.class);
```

または、低レベルの `ChatModel` API を直接使用する場合:

```java
BeanOutputConverter<ActorsFilms> beanOutputConverter =
    new BeanOutputConverter<>(ActorsFilms.class);

String format = this.beanOutputConverter.getFormat();

String actor = "Tom Hanks";

String template = """
        Generate the filmography of 5 movies for {actor}.
        {format}
        """;

Generation generation = chatModel.call(
    PromptTemplate.builder().template(this.template).variables(Map.of("actor", this.actor, "format", this.format)).build().create()).getResult();

ActorsFilms actorsFilms = this.beanOutputConverter.convert(this.generation.getOutput().getText());
```

#### 生成されたスキーマにおけるプロパティの順序付け {#_property_ordering_in_generated_schema}

`BeanOutputConverter` は、`@JsonPropertyOrder` アノテーションによる生成された JSON スキーマでのカスタムプロパティ順序付けをサポートしています。
このアノテーションを使用すると、クラスやレコード内での宣言順序に関係なく、スキーマ内にプロパティが表示される正確な順序を指定できます。

例えば、`ActorsFilms` レコードでプロパティの特定の順序を保証するには、次のようにします。

```java
@JsonPropertyOrder({"actor", "movies"})
record ActorsFilms(String actor, List<String> movies) {}
```

このアノテーションは、レコードと通常の Java クラスの両方で機能します。

#### ジェネリックな Bean 型 {#_generic_bean_types}

より複雑なターゲットクラスの構造を指定するには、`ParameterizedTypeReference` コンストラクタを使用します。
例えば、俳優とそのフィルモグラフィのリストを表す場合は以下のようになります。

```java
List<ActorsFilms> actorsFilms = ChatClient.create(chatModel).prompt()
        .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
        .call()
        .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

または、低レベルの `ChatModel` API を直接使用する場合:

```java
BeanOutputConverter<List<ActorsFilms>> outputConverter = new BeanOutputConverter<>(
        new ParameterizedTypeReference<List<ActorsFilms>>() { });

String format = this.outputConverter.getFormat();
String template = """
        Generate the filmography of 5 movies for Tom Hanks and Bill Murray.
        {format}
        """;

Prompt prompt = PromptTemplate.builder().template(this.template).variables(Map.of("format", this.format)).build().create();

Generation generation = chatModel.call(this.prompt).getResult();

List<ActorsFilms> actorsFilms = this.outputConverter.convert(this.generation.getOutput().getText());
```

### Map 出力コンバーター {#_map_output_converter}

次のスニペットは、`MapOutputConverter` を使用してモデルの出力をマップ内の数値リストに変換する方法を示しています。

```java
Map<String, Object> result = ChatClient.create(chatModel).prompt()
        .user(u -> u.text("Provide me a List of {subject}")
                    .param("subject", "an array of numbers from 1 to 9 under they key name 'numbers'"))
        .call()
        .entity(new ParameterizedTypeReference<Map<String, Object>>() {});
```

または、低レベルの `ChatModel` API を直接使用する場合:

```java
MapOutputConverter mapOutputConverter = new MapOutputConverter();

String format = this.mapOutputConverter.getFormat();
String template = """
        Provide me a List of {subject}
        {format}
        """;

Prompt prompt = PromptTemplate.builder().template(this.template)
.variables(Map.of("subject", "an array of numbers from 1 to 9 under they key name 'numbers'", "format", this.format)).build().create();

Generation generation = chatModel.call(this.prompt).getResult();

Map<String, Object> result = this.mapOutputConverter.convert(this.generation.getOutput().getText());
```

### List 出力コンバーター {#_list_output_converter}

次のスニペットは、`ListOutputConverter` を使用してモデルの出力をアイスクリームのフレーバーのリストに変換する方法を示しています。

```java
List<String> flavors = ChatClient.create(chatModel).prompt()
                .user(u -> u.text("List five {subject}")
                            .param("subject", "ice cream flavors"))
                .call()
                .entity(new ListOutputConverter(new DefaultConversionService()));
```

または、低レベルの `ChatModel` API を直接使用する場合:

```java
ListOutputConverter listOutputConverter = new ListOutputConverter(new DefaultConversionService());

String format = this.listOutputConverter.getFormat();
String template = """
        List five {subject}
        {format}
        """;

Prompt prompt = PromptTemplate.builder().template(this.template).variables(Map.of("subject", "ice cream flavors", "format", this.format)).build().create();

Generation generation = this.chatModel.call(this.prompt).getResult();

List<String> list = this.listOutputConverter.convert(this.generation.getOutput().getText());
```

## カスタムコンバーター {#_custom_converters}

組み込みの `BeanOutputConverter` は厳密であり、モデルのレスポンスが完全にパース可能な JSON であることを前提としています。
しかし、モデルは JSON を Markdown のコードフェンスで囲むことがよくあります。

````text
Here's the filmography:
```json
{ "actor": "Tom Hanks", "movies": ["Forrest Gump", "Cast Away"] }
```
````

`BeanOutputConverter` は、「Here’s」の最初の `H` で例外をスローします。
一般的な解決策は、デフォルトのパーサーに委任する前にフェンスを除去して JSON を抽出するカスタムコンバーターを作成することです。

```java
public class LenientJsonOutputConverter<T> implements StructuredOutputConverter<T> {

    private static final Pattern FENCE = Pattern.compile("```(?:json)?\\s*([\\s\\S]*?)```");

    private final BeanOutputConverter<T> delegate;

    public LenientJsonOutputConverter(Class<T> targetType) {
        this.delegate = new BeanOutputConverter<>(targetType);
    }

    @Override public String getFormat()     { return delegate.getFormat(); }
    @Override public String getJsonSchema() { return delegate.getJsonSchema(); }

    @Override
    public T convert(String source) {
        var matcher = FENCE.matcher(source);
        String json = matcher.find() ? matcher.group(1).trim() : source.trim();
        return delegate.convert(json);
    }
}
```

これを `Class` の代わりに `.entity(…)` に渡します。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(new LenientJsonOutputConverter<>(ActorsFilms.class));
```

このコンバーターは `getJsonSchema()` を基盤となる `BeanOutputConverter` に委任するため、信頼性スイッチの両方が引き続き機能します。つまり、[`validateSchema()`](./validation.md) と [`useProviderStructuredOutput()`](./native.md) は、デフォルトのコンバーターが使用するのと同じスキーマに対して動作します。
詳細は [`getJsonSchema()` の役割](#_getjsonschema) を参照してください。

### JSON 以外の形式 {#_non_json_formats}

設定ファイル生成用の YAML やデータ抽出用の CSV など、JSON の対象外となるフォーマットの場合は、`StructuredOutputConverter` をゼロから実装します。独自の `getFormat()` プロンプトと独自の `convert(…)` パーサーを作成してください。
`getJsonSchema()` はデフォルトのままにしておくと、両方の信頼性スイッチは動作から外れ、組み込みコンバーターと同様にプロンプトベースのパスが実行されます。