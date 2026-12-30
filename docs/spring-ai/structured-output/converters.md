# 输出转换器

[高级 `.entity(…)` API](./index.md) 构建在 `StructuredOutputConverter` 抽象之上。
大多数应用程序永远不需要直接使用它。
在需要执行以下操作时，可以使用这个更低级别的 API：

- 解析内置转换器拒绝的回答，例如被解释性说明包围的 JSON；
- 生成非 JSON 格式，例如 YAML 或 CSV；
- 配合底层的 [`ChatModel`](../models/chat.md) API 使用转换器。

转换器会在模型调用之前和之后发挥作用。
在调用前，它提供格式指令并将其添加到提示中。
在调用后，它将回答的文本转换为目标类型的实例：

![包含格式指令的结构化输出](/spring-ai/spring-ai-structured-output.svg)

::: tip
格式指令会向模型要求某种格式，但无法强制执行。
可以将转换器与[架构验证](./validation.md)结合使用，或者在模型支持的情况下使用[提供商原生的结构化输出](./native.md)。
:::

转换器不用于[工具调用](../tools/index.md)，后者的实参已经是结构化的。

## 结构化输出 API {#_structured_output_api}

`StructuredOutputConverter` 接口结合了 Spring 的 [`Converter<String, T>`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/converter/Converter.html) 接口与 `FormatProvider`：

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

- `getFormat()` 返回给模型的格式指令。
- `convert(String)` 将回答的文本转换为目标类型 `T`。
- `getJsonSchema()` 返回目标类型的 JSON 架构（如果转换器具备）。

例如，`MapOutputConverter` 返回以下格式指令：

```text
Your response should be in JSON format.
The data structure for the JSON should match this Java class: java.util.HashMap
Do not include any explanations, only provide a RFC8259 compliant JSON response following this format without deviation.
Remove the ```json markdown surrounding the output including the trailing "```".
```

使用底层 `ChatModel` API 时，你需要自行将格式指令添加到提示中，通常通过带有 `{format}` 占位符的 [PromptTemplate](../prompts/index.md#_prompttemplate) 来实现：

![转换器如何参与 ChatModel 调用](/spring-ai/spring-ai-converter-flow.svg)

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

当你调用 `.entity(…)` 时，`ChatClient` 会为你自动处理所有这些操作。

### `getJsonSchema()` 的作用 {#_getjsonschema}

`getJsonSchema()` 在 2.0 中作为 `StructuredOutputConverter` 的默认方法添加，它允许转换器参与 [`useProviderStructuredOutput()`](./native.md) 和 [`validateSchema()`](./validation.md)。
返回目标类型的架构（通常通过委托给 `BeanOutputConverter` 实现），这两个选项即可正常工作。
如果保留默认设置（不返回架构），`useProviderStructuredOutput()` 将回退到格式指令，而 `validateSchema()` 则会抛出 `IllegalArgumentException`。

### 可用的转换器 {#_available_converters}

![结构化输出转换器](/spring-ai/spring-ai-converter-hierarchy.svg)

- `BeanOutputConverter<T>` 将回答转换为 Java 类、记录（record）或作为 [`ParameterizedTypeReference`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html) 给出的泛型类型。
  它的格式指令包含该类型的 JSON 架构，根据 JSON Schema draft 2020-12 生成。
  它会对回答文本进行清理，请参见[清理响应](#cleaning-the-response)，并使用 Jackson `JsonMapper` 进行解析。
  这是 `.entity(Class)` 和 `.entity(ParameterizedTypeReference)` 所使用的转换器。
- `MapOutputConverter` 将回答转换为 `Map<String, Object>`。
  它继承自 `AbstractMessageOutputConverter`，后者使用 Spring 的 [`MessageConverter`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/messaging/converter/MessageConverter.html) 来解析文本。
- `ListOutputConverter` 将逗号分隔的回答转换为 `List<String>`。
  它继承自 `AbstractConversionServiceOutputConverter`，后者使用 Spring 的 [`ConversionService`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/ConversionService.html) 来转换文本。

## 清理响应 {#cleaning-the-response}

模型通常会在所要求的 JSON 周围附加一些内容：例如 Markdown 代码围栏，或是思考模型的推理内容。
在 `BeanOutputConverter` 解析回答之前，它会将文本传递给 `ResponseTextCleaner`。
默认清理程序会按以下顺序应用：

1. `WhitespaceCleaner` 修剪前导和尾随空格。
2. `ThinkingTagCleaner` 移除推理代码块，例如 `<thinking>…</thinking>`（Amazon Nova）、`<think>…</think>`（Qwen）和 `<reasoning>…</reasoning>`。
3. `MarkdownCodeBlockCleaner` 移除包裹整个回答的代码围栏，例如 ` ```json `。
4. `WhitespaceCleaner` 再次修剪结果。

要更改清理行为，请向 `BeanOutputConverter` 构造函数传递自定义清理程序，并可附带可选的 `JsonMapper`。
`ResponseTextCleaner` 只有一个方法 `clean(String)`，因此使用 lambda 即可，而 `CompositeResponseTextCleaner` 则可以串联多个清理程序。
自定义清理程序会替换默认清理程序，因此请保留并添加你仍需要的默认步骤。

## 使用转换器 {#_using_converters}

以下各节演示了在 `ChatClient` API 和底层 `ChatModel` API 中使用各个转换器的方式。
示例使用了以下记录（record）：

```java
record ActorsFilms(String actor, List<String> movies) {
}
```

### Bean 输出转换器 {#_bean_output_converter}

使用 `ChatClient`：

```java
ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
	.user(u -> u.text("Generate the filmography of 5 movies for {actor}.")
		.param("actor", "Tom Hanks"))
	.call()
	.entity(ActorsFilms.class);
```

使用 `ChatModel`：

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

#### 生成的架构中的属性顺序 {#_property_ordering_in_the_generated_schema}

`BeanOutputConverter` 在为记录（record）和类生成架构时，会遵循 Jackson 的 `@JsonPropertyOrder` 注解：

```java
@JsonPropertyOrder({"actor", "movies"})
record ActorsFilms(String actor, List<String> movies) {
}
```

#### 泛型类型 {#_generic_types}

对于泛型目标类型（例如记录列表），请使用 `ParameterizedTypeReference`。
使用 `ChatClient`：

```java
List<ActorsFilms> actorsFilms = ChatClient.create(chatModel).prompt()
	.user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
	.call()
	.entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

使用 `ChatModel` 时，向转换器传入相同的类型：

```java
BeanOutputConverter<List<ActorsFilms>> converter =
	new BeanOutputConverter<>(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

其余部分与前面的示例相同。

### Map 输出转换器 {#_map_output_converter}

使用 `ChatClient`：

```java
Map<String, Object> result = ChatClient.create(chatModel).prompt()
	.user("Provide an array of the numbers from 1 to 9 under the key 'numbers'.")
	.call()
	.entity(new MapOutputConverter());
```

使用 `ChatModel`：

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

`.entity(new ParameterizedTypeReference<Map<String, Object>>() {})` 同样会返回一个 Map，但它是通过 `BeanOutputConverter` 实现的，并在格式指令中包含 JSON 架构。

### List 输出转换器 {#_list_output_converter}

使用 `ChatClient`：

```java
List<String> flavors = ChatClient.create(chatModel).prompt()
	.user(u -> u.text("List five {subject}.")
		.param("subject", "ice cream flavors"))
	.call()
	.entity(new ListOutputConverter());
```

使用 `ChatModel`：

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

## 自定义清理与自定义转换器 {#_custom_cleaning_and_custom_converters}

### 从自然文本中提取 JSON {#_extracting_json_from_prose}

默认清理程序仅在代码围栏包裹整个回答时才会将其移除。
当模型在 JSON 之前或之后添加解释时，回答仍然会解析失败：

````text
Here's the filmography:
```json
{ "actor": "Tom Hanks", "movies": ["Forrest Gump", "Cast Away"] }
```
````

自定义清理程序可以截取并提取出 JSON 对象。
以下清理程序保留了对推理块的移除，然后提取从第一个 `{` 到最后一个 `}` 之间的文本：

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

该转换器仍然是一个 `BeanOutputConverter`，因此它依然包含 JSON 架构，并且 [`validateSchema()`](./validation.md) 和 [`useProviderStructuredOutput()`](./native.md) 的运行方式与 `.entity(ActorsFilms.class)` 相同。

### 编写转换器 {#_writing_a_converter}

如果需要修改清理之外的更多内容，可以实现 `StructuredOutputConverter`，并将保留的部分委托给 `BeanOutputConverter`。
同时委托 `getJsonSchema()`，以使两个选项继续正常工作，请参阅 [`getJsonSchema()` 的作用](#_getjsonschema)：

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

对于非 JSON 格式（例如用于配置的 YAML 或用于提取数据的 CSV），需要从头实现 `StructuredOutputConverter`：编写自定义的 `getFormat()` 指令以及自定义的 `convert(…)` 解析器。
保持 `getJsonSchema()` 为默认值：仅凭格式指令即可引导模型，在调用 `useProviderStructuredOutput()` 时也是如此。
请勿对此类转换器调用 `validateSchema()`，因为缺少架构时它会抛出 `IllegalArgumentException`。