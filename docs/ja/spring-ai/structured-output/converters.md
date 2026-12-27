# 出力コンバーター (Output Converters)

[高レベルな `.entity(…)` API](./index.md) は、`StructuredOutputConverter` の抽象化の上に構築されています。
ほとんどのアプリケーションでは、これを直接使用することはありません。
次のような場合に、この低レベル API を使用します:

- 説明文に囲まれた JSON など、組み込みのコンバーターが拒否する回答をパースする場合
- YAML や CSV など、JSON 以外のフォーマットを生成する場合
- 低レベルの [`ChatModel`](../models/chat.md) API でコンバーターを使用する場合

コンバーターは、モデルの呼び出し前後に機能します。
呼び出し前には、プロンプトに追加されるフォーマット指示を提供します。
呼び出し後には、回答のテキストをターゲット型のインスタンスに変換します:

![Structured output with format instructions](/spring-ai/spring-ai-structured-output.svg)

::: tip
フォーマット指示はモデルにフォーマットを要求しますが、それを強制することはできません。
コンバーターを[スキーマ検証](./validation.md)と組み合わせるか、モデルがサポートしている場合は[プロバイダーネイティブの構造化出力](./native.md)を使用してください。
:::

引数がすでに構造化されている[ツール呼び出し](../tools/index.md)では、コンバーターは使用されません。

## 構造化出力 API {#_structured_output_api}

`StructuredOutputConverter` インターフェースは、Spring の [`Converter<String, T>`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/converter/Converter.html) インターフェースと `FormatProvider` を組み合わせています:

```java
public interface StructuredOutputConverter<T> extends Converter<String, T>, FormatProvider {

	String NO_JSON_SCHEMA = "";

	default String getJsonSchema() {
		return NO_JSON_SCHEMA;
	}
}

public interface FormatProvider {

	String getFormat();
}
```

- `getFormat()` はモデル向けのフォーマット指示を返します。
- `convert(String)` は回答のテキストをターゲット型 `T` に変換します。
- `getJsonSchema()` は、コンバーターが持つターゲット型の JSON スキーマを返します（存在する場合）。

例えば、`MapOutputConverter` は次のようなフォーマット指示を返します:

```text
Your response should be in JSON format.
The data structure for the JSON should match this Java class: java.util.HashMap
Do not include any explanations, only provide a RFC8259 compliant JSON response following this format without deviation.
Remove the ```json markdown surrounding the output including the trailing "```".
```

低レベルの `ChatModel` API では、通常、`{format}` プレースホルダーを含む [PromptTemplate](../prompts/index.md#_prompttemplate) を使用して、フォーマット指示をご自身でプロンプトに追加します:

![How a converter takes part in a ChatModel call](/spring-ai/spring-ai-converter-flow.svg)

```java
StructuredOutputConverter<ActorsFilms> converter = new BeanOutputConverter<>(ActorsFilms.class);

Prompt prompt = PromptTemplate.builder()
	.template("""
		Generate the filmography of 5 movies for {actor}.
		{format}
		""")
	.variables(Map.of("actor", "Tom Hanks", "format", converter.getFormat()))
	.build()
	.create();

String text = chatModel.call(prompt).getResult().getOutput().getText();
ActorsFilms actorsFilms = converter.convert(text);
```

`.entity(…)` を呼び出すと、`ChatClient` がこれらすべてを自動的に処理します。

### `getJsonSchema()` の役割 {#_getjsonschema}

2.0 で `StructuredOutputConverter` のデフォルトメソッドとして追加された `getJsonSchema()` により、コンバーターは [`useProviderStructuredOutput()`](./native.md) および [`validateSchema()`](./validation.md) に参加できるようになります。
通常は `BeanOutputConverter` に委任することでターゲット型のスキーマを返すと、両方のオプションが機能します。
スキーマを返さないデフォルトのままにした場合、`useProviderStructuredOutput()` はフォーマット指示にフォールバックし、`validateSchema()` は `IllegalArgumentException` をスローします。

### 利用可能なコンバーター {#_available_converters}

![The structured output converters](/spring-ai/spring-ai-converter-hierarchy.svg)

- `BeanOutputConverter<T>` は、回答を Java クラス、レコード、または [`ParameterizedTypeReference`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html) として指定されたジェネリック型に変換します。
  そのフォーマット指示には、JSON Schema draft 2020-12 に従って生成された型の JSON スキーマが含まれています。
  回答のテキストをクレンジング（[レスポンスのクレンジング](#cleaning-the-response)を参照）し、Jackson の `JsonMapper` を使用してパースします。
  これは `.entity(Class)` および `.entity(ParameterizedTypeReference)` が使用するコンバーターです。
- `MapOutputConverter` は、回答を `Map<String, Object>` に変換します。
  Spring の [`MessageConverter`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/messaging/converter/MessageConverter.html) でテキストをパースする `AbstractMessageOutputConverter` を拡張しています。
- `ListOutputConverter` は、カンマ区切りの回答を `List<String>` に変換します。
  Spring の [`ConversionService`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/ConversionService.html) でテキストを変換する `AbstractConversionServiceOutputConverter` を拡張しています。

## レスポンスのクレンジング {#cleaning-the-response}

モデルは要求された JSON の周囲に何かしらを付加することがよくあります。例えば、Markdown のコードフェンスや、推論（Thinking）モデルの思考プロセスなどです。
`BeanOutputConverter` は回答をパースする前に、テキストを `ResponseTextCleaner` に渡します。
デフォルトのクリーナーは、次の順序で適用されます:

1. `WhitespaceCleaner` が先頭および末尾の空白をトリムします。
2. `ThinkingTagCleaner` が `<thinking>…</thinking>` (Amazon Nova)、`<think>…</think>` (Qwen)、`<reasoning>…</reasoning>` などの推論ブロックを削除します。
3. `MarkdownCodeBlockCleaner` が回答全体を囲む ` ```json ` などのコードフェンスを削除します。
4. `WhitespaceCleaner` が再度結果をトリムします。

クレンジング処理を変更するには、任意の `JsonMapper` とともに、独自のクリーナーを `BeanOutputConverter` のコンストラクターに渡します。
`ResponseTextCleaner` は `clean(String)` という単一のメソッドを持つためラムダ式で記述でき、`CompositeResponseTextCleaner` を使用して複数のクリーナーを連結できます。
カスタムクリーナーはデフォルトのクリーナーを置き換えるため、引き続き必要なデフォルトのステップは追加してください。

## コンバーターの使用 {#_using_converters}

以降のセクションでは、`ChatClient` API および低レベルの `ChatModel` API を使用した各コンバーターの例を示します。
各サンプルでは次のレコードを使用します:

```java
record ActorsFilms(String actor, List<String> movies) {
}
```

### Bean Output Converter {#_bean_output_converter}

`ChatClient` の場合:

```java
ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
	.user(u -> u.text("Generate the filmography of 5 movies for {actor}.")
		.param("actor", "Tom Hanks"))
	.call()
	.entity(ActorsFilms.class);
```

`ChatModel` の場合:

```java
BeanOutputConverter<ActorsFilms> converter = new BeanOutputConverter<>(ActorsFilms.class);

Prompt prompt = PromptTemplate.builder()
	.template("""
		Generate the filmography of 5 movies for {actor}.
		{format}
		""")
	.variables(Map.of("actor", "Tom Hanks", "format", converter.getFormat()))
	.build()
	.create();

ActorsFilms actorsFilms = converter.convert(chatModel.call(prompt).getResult().getOutput().getText());
```

#### 生成されるスキーマでのプロパティの順序付け {#_property_ordering_in_the_generated_schema}

`BeanOutputConverter` は、レコードおよびクラスのスキーマを生成する際に、Jackson の `@JsonPropertyOrder` アノテーションを尊重します:

```java
@JsonPropertyOrder({"actor", "movies"})
record ActorsFilms(String actor, List<String> movies) {
}
```

#### ジェネリック型 {#_generic_types}

レコードのリストなど、ジェネリックなターゲット型には `ParameterizedTypeReference` を使用します。
`ChatClient` の場合:

```java
List<ActorsFilms> actorsFilms = ChatClient.create(chatModel).prompt()
	.user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
	.call()
	.entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

`ChatModel` の場合は、同じ型をコンバーターに渡します:

```java
BeanOutputConverter<List<ActorsFilms>> converter =
	new BeanOutputConverter<>(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

以降の処理は前の例と同様です。

### Map Output Converter {#_map_output_converter}

`ChatClient` の場合:

```java
Map<String, Object> result = ChatClient.create(chatModel).prompt()
	.user("Provide an array of the numbers from 1 to 9 under the key 'numbers'.")
	.call()
	.entity(new MapOutputConverter());
```

`ChatModel` の場合:

```java
MapOutputConverter converter = new MapOutputConverter();

Prompt prompt = PromptTemplate.builder()
	.template("""
		Provide an array of the numbers from 1 to 9 under the key 'numbers'.
		{format}
		""")
	.variables(Map.of("format", converter.getFormat()))
	.build()
	.create();

Map<String, Object> result = converter.convert(chatModel.call(prompt).getResult().getOutput().getText());
```

`.entity(new ParameterizedTypeReference<Map<String, Object>>() {})` も Map を返しますが、これは `BeanOutputConverter` を介しており、フォーマット指示に JSON スキーマが含まれます。

### List Output Converter {#_list_output_converter}

`ChatClient` の場合:

```java
List<String> flavors = ChatClient.create(chatModel).prompt()
	.user(u -> u.text("List five {subject}.")
		.param("subject", "ice cream flavors"))
	.call()
	.entity(new ListOutputConverter());
```

`ChatModel` の場合:

```java
ListOutputConverter converter = new ListOutputConverter();

Prompt prompt = PromptTemplate.builder()
	.template("""
		List five {subject}.
		{format}
		""")
	.variables(Map.of("subject", "ice cream flavors", "format", converter.getFormat()))
	.build()
	.create();

List<String> flavors = converter.convert(chatModel.call(prompt).getResult().getOutput().getText());
```

## カスタムクレンジングとカスタムコンバーター {#_custom_cleaning_and_custom_converters}

### 文章から JSON を抽出する {#_extracting_json_from_prose}

デフォルトのクリーナーは、コードフェンスが回答全体を囲んでいる場合にのみ削除します。
モデルが JSON の前後に説明文を出力した場合、依然として回答のパースに失敗します:

````text
Here's the filmography:
```json
{ "actor": "Tom Hanks", "movies": ["Forrest Gump", "Cast Away"] }
```
````

カスタムクリーナーを使用すると、JSON オブジェクトを切り出すことができます。
この例では、推論ブロックの削除を維持しつつ、最初の `{` から最後の `}` までのテキストを取得します:

```java
ResponseTextCleaner extractJson = text -> {
	if (text == null) {
		return null;
	}
	int start = text.indexOf('{');
	int end = text.lastIndexOf('}');
	return (start >= 0 && end > start) ? text.substring(start, end + 1) : text;
};

BeanOutputConverter<ActorsFilms> converter = new BeanOutputConverter<>(ActorsFilms.class, null,
		CompositeResponseTextCleaner.builder()
			.addCleaner(new ThinkingTagCleaner())
			.addCleaner(extractJson)
			.build());

ActorsFilms films = chatClient.prompt()
	.user("Generate the filmography for a random actor.")
	.call()
	.entity(converter);
```

コンバーターは依然として `BeanOutputConverter` であるため、JSON スキーマを保持しており、[`validateSchema()`](./validation.md) および [`useProviderStructuredOutput()`](./native.md) は `.entity(ActorsFilms.class)` と同様に機能します。

### コンバーターの作成 {#_writing_a_converter}

クレンジング以上の変更を行うには、`StructuredOutputConverter` を実装し、そのまま保持する部分については `BeanOutputConverter` に処理を委任します。
両方のオプションを引き続き機能させるために、`getJsonSchema()` も委任してください（[`getJsonSchema()` の役割](#_getjsonschema)を参照）:

```java
public class AuditingOutputConverter<T> implements StructuredOutputConverter<T> {

	private static final Logger logger = LoggerFactory.getLogger(AuditingOutputConverter.class);

	private final BeanOutputConverter<T> delegate;

	public AuditingOutputConverter(Class<T> type) {
		this.delegate = new BeanOutputConverter<>(type);
	}

	@Override
	public String getFormat() {
		return this.delegate.getFormat();
	}

	@Override
	public String getJsonSchema() {
		return this.delegate.getJsonSchema();
	}

	@Override
	public T convert(String text) {
		logger.debug("Model answer: {}", text);
		return this.delegate.convert(text);
	}
}
```

### JSON 以外のフォーマット {#_non_json_formats}

設定ファイル向けの YAML や抽出データ向けの CSV など、JSON 以外のフォーマットの場合は、`StructuredOutputConverter` をゼロから実装します。つまり、独自の `getFormat()` 指示と独自の `convert(…)` パーサーを作成します。
`getJsonSchema()` はデフォルトのままにしてください。`useProviderStructuredOutput()` を呼び出す場合でも、フォーマット指示のみがモデルをガイドします。
このようなコンバーターで `validateSchema()` を呼び出さないでください。スキーマが存在しないため `IllegalArgumentException` がスローされます。