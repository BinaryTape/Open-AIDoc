# 輸出轉換器 (Output Converters)

[高階 `.entity(…)` API](./index.md) 是建構在 `StructuredOutputConverter` 抽象之上。
大部分應用程式從不需要直接使用它。
當你需要執行以下操作時，請使用此低階 API：

- 剖析內建轉換器拒絕的回答，例如被解釋文字包圍的 JSON；
- 產生 JSON 以外的格式，例如 YAML 或 CSV；
- 將轉換器與低階 [`ChatModel`](../models/chat.md) API 搭配使用。

轉換器在模型呼叫之前和之後發揮作用。
在呼叫之前，它會提供新增到 prompt 中的格式指示。
在呼叫之後，它將回答的文字轉換為目標型別的執行個體：

![包含格式指示的結構化輸出](/spring-ai/spring-ai-structured-output.svg)

::: tip
格式指示要求模型遵循某種格式，但無法強制執行。
請將轉換器與 [schema 驗證](./validation.md)結合使用，或者在模型支援時使用[提供者原生結構化輸出](./native.md)。
:::

轉換器不用於[工具呼叫](../tools/index.md)，因為工具呼叫的引數已經是結構化的。

## 結構化輸出 API {#_structured_output_api}

`StructuredOutputConverter` 介面結合了 Spring [`Converter<String, T>`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/converter/Converter.html) 介面與 `FormatProvider`：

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

- `getFormat()` 回傳給模型的格式指示。
- `convert(String)` 將回答的文字轉換為目標型別 `T`。
- `getJsonSchema()` 回傳目標型別的 JSON schema（如果轉換器具備的話）。

例如，`MapOutputConverter` 回傳以下格式指示：

```text
Your response should be in JSON format.
The data structure for the JSON should match this Java class: java.util.HashMap
Do not include any explanations, only provide a RFC8259 compliant JSON response following this format without deviation.
Remove the ```json markdown surrounding the output including the trailing "```".
```

在低階 `ChatModel` API 中，你需要自行將格式指示新增到 prompt 中，通常是透過帶有 `{format}` 占位符號的 [PromptTemplate](../prompts/index.md#_prompttemplate)：

![轉換器如何在 ChatModel 呼叫中發揮作用](/spring-ai/spring-ai-converter-flow.svg)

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

當你呼叫 `.entity(…)` 時，`ChatClient` 會為你處理所有這些操作。

### `getJsonSchema()` 的角色 {#_getjsonschema}

作為 `StructuredOutputConverter` 的預設方法在 2.0 中新增，`getJsonSchema()` 允許轉換器參與 [`useProviderStructuredOutput()`](./native.md) 和 [`validateSchema()`](./validation.md)。
回傳目標型別的 schema（通常透過委派給 `BeanOutputConverter`），這兩種選項都可以正常運作。
如果保留回傳無 schema 的預設實作，`useProviderStructuredOutput()` 會備援回格式指示，而 `validateSchema()` 則會擲出 `IllegalArgumentException`。

### 可用的轉換器 {#_available_converters}

![結構化輸出轉換器](/spring-ai/spring-ai-converter-hierarchy.svg)

- `BeanOutputConverter<T>` 將回答轉換為 Java 類別、record 或以 [`ParameterizedTypeReference`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html) 給定的泛型型別。
  其格式指示包含根據 JSON Schema 草案 2020-12 產生的該型別的 JSON schema。
  它會清理回答的文字，請參閱[清理回應](#cleaning-the-response)，並使用 Jackson `JsonMapper` 對其進行剖析。
  這就是 `.entity(Class)` 與 `.entity(ParameterizedTypeReference)` 所使用的轉換器。
- `MapOutputConverter` 將回答轉換為 `Map<String, Object>`。
  它繼承了 `AbstractMessageOutputConverter`，該類別使用 Spring [`MessageConverter`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/messaging/converter/MessageConverter.html) 剖析文字。
- `ListOutputConverter` 將以逗號分隔的回答轉換為 `List<String>`。
  它繼承了 `AbstractConversionServiceOutputConverter`，該類別使用 Spring [`ConversionService`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/ConversionService.html) 轉換文字。

## 清理回應 {#cleaning-the-response}

模型通常會在所要求的 JSON 周圍新增一些額外內容：Markdown 程式碼圍欄，或是思考模型的推論過程。
在 `BeanOutputConverter` 剖析回答之前，它會將文字傳遞給 `ResponseTextCleaner`。
預設清理器會依照以下順序套用：

1. `WhitespaceCleaner` 修剪開頭和結尾的空白字元。
2. `ThinkingTagCleaner` 移除推論區塊，例如 `<thinking>…</thinking>` (Amazon Nova)、`<think>…</think>` (Qwen) 和 `<reasoning>…</reasoning>`。
3. `MarkdownCodeBlockCleaner` 移除包圍整個回答的程式碼圍欄，例如 ` ```json `。
4. `WhitespaceCleaner` 再次修剪結果。

若要變更清理行為，請將你自己的清理器連同選用的 `JsonMapper` 傳遞給 `BeanOutputConverter` 建構函式。
`ResponseTextCleaner` 只有單一方法 `clean(String)`，因此可以使用 Lambda 運算式，而 `CompositeResponseTextCleaner` 則可以串聯多個清理器。
自訂清理器會取代預設清理器，因此請記得重新加入你仍想保留的預設步驟。

## 使用轉換器 {#_using_converters}

以下章節展示了搭配 `ChatClient` API 以及搭配低階 `ChatModel` API 的各個轉換器。
這些範例使用以下 record：

```java
record ActorsFilms(String actor, List<String> movies) {
}
```

### Bean 輸出轉換器 {#_bean_output_converter}

搭配 `ChatClient`：

```java
ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
	.user(u -> u.text("Generate the filmography of 5 movies for {actor}.")
		.param("actor", "Tom Hanks"))
	.call()
	.entity(ActorsFilms.class);
```

搭配 `ChatModel`：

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

#### 產生的 Schema 中的屬性順序 {#_property_ordering_in_the_generated_schema}

`BeanOutputConverter` 在產生 schema 時會遵循 Jackson 的 `@JsonPropertyOrder` 註解，適用於 record 與類別：

```java
@JsonPropertyOrder({"actor", "movies"})
record ActorsFilms(String actor, List<String> movies) {
}
```

#### 泛型型別 {#_generic_types}

對於泛型目標型別（例如 record 清單），請使用 `ParameterizedTypeReference`。
搭配 `ChatClient`：

```java
List<ActorsFilms> actorsFilms = ChatClient.create(chatModel).prompt()
	.user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
	.call()
	.entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

搭配 `ChatModel`，將相同的型別傳遞給轉換器：

```java
BeanOutputConverter<List<ActorsFilms>> converter =
	new BeanOutputConverter<>(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

其餘部分與前面的範例相同。

### Map 輸出轉換器 {#_map_output_converter}

搭配 `ChatClient`：

```java
Map<String, Object> result = ChatClient.create(chatModel).prompt()
	.user("Provide an array of the numbers from 1 to 9 under the key 'numbers'.")
	.call()
	.entity(new MapOutputConverter());
```

搭配 `ChatModel`：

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

`.entity(new ParameterizedTypeReference<Map<String, Object>>() {})` 也會回傳 Map，但是透過 `BeanOutputConverter`，並在格式指示中包含 JSON schema。

### List 輸出轉換器 {#_list_output_converter}

搭配 `ChatClient`：

```java
List<String> flavors = ChatClient.create(chatModel).prompt()
	.user(u -> u.text("List five {subject}.")
		.param("subject", "ice cream flavors"))
	.call()
	.entity(new ListOutputConverter());
```

搭配 `ChatModel`：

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

## 自訂清理與自訂轉換器 {#_custom_cleaning_and_custom_converters}

### 從散文中擷取 JSON {#_extracting_json_from_prose}

預設清理器僅在程式碼圍欄包圍整個回答時才會將其移除。
當模型在 JSON 前後撰寫解釋文字時，回答仍然會剖析失敗：

````text
Here's the filmography:
```json
{ "actor": "Tom Hanks", "movies": ["Forrest Gump", "Cast Away"] }
```
````

自訂清理器可以切出 JSON 物件。
此清理器保留了移除推論區塊的功能，然後擷取從第一個 `{` 到最後一個 `}` 的文字：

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

該轉換器仍然是 `BeanOutputConverter`，因此它仍具有 JSON schema，且 [`validateSchema()`](./validation.md) 和 [`useProviderStructuredOutput()`](./native.md) 都能像使用 `.entity(ActorsFilms.class)` 一樣正常運作。

### 撰寫轉換器 {#_writing_a_converter}

若要修改的不僅僅是清理邏輯，請實作 `StructuredOutputConverter`，並針對你要保留的部分委派給 `BeanOutputConverter`。
同時也委派 `getJsonSchema()`，以便讓這兩個選項繼續運作，請參閱 [`getJsonSchema()` 的角色](#_getjsonschema)：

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

### 非 JSON 格式 {#_non_json_formats}

對於 JSON 以外的格式（例如用於配置的 YAML 或用於擷取資料的 CSV），請從頭開始實作 `StructuredOutputConverter`：撰寫你自己的 `getFormat()` 指示和自己的 `convert(…)` 剖析器。
將 `getJsonSchema()` 保留為其預設值：僅靠格式指示引導模型，在呼叫 `useProviderStructuredOutput()` 時也是如此。
不要對此類轉換器呼叫 `validateSchema()`，因為沒有 schema 的情況下它會擲出 `IllegalArgumentException`。