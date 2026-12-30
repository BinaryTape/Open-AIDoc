# Output Converters

[고수준 `.entity(…)` API](./index.md)는 `StructuredOutputConverter` 추상화 위에 구축되어 있습니다.
대부분의 애플리케이션은 이를 직접 사용할 필요가 없습니다.
다음과 같은 경우에 이 저수준 API를 사용하세요:

- 내장 컨버터가 거부하는 응답(예: 설명 문구로 둘러싸인 JSON)을 파싱해야 할 때
- YAML이나 CSV와 같이 JSON 이외의 형식을 생성해야 할 때
- 저수준 [`ChatModel`](../models/chat.md) API와 함께 컨버터를 사용해야 할 때

컨버터는 모델 호출 전후로 관여합니다.
호출 전에는 프롬프트에 추가될 포맷 지침(format instructions)을 제공합니다.
호출 후에는 응답 텍스트를 대상 타입의 인스턴스로 변환합니다:

![Structured output with format instructions](/spring-ai/spring-ai-structured-output.svg)

::: tip
포맷 지침은 모델에 특정 형식을 요청하지만 강제할 수는 없습니다.
컨버터를 [스키마 유효성 검사](./validation.md)와 결합하거나, 모델이 지원하는 경우 [프로바이더 네이티브 정형화된 출력](./native.md)을 사용하세요.
:::

인자가 이미 정형화되어 있는 [툴 호출(tool calling)](../tools/index.md)에는 컨버터가 사용되지 않습니다.

## Structured Output API {#_structured_output_api}

`StructuredOutputConverter` 인터페이스는 Spring의 [`Converter<String, T>`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/converter/Converter.html) 인터페이스와 `FormatProvider`를 결합합니다:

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

- `getFormat()`은 모델에 전달할 포맷 지침을 반환합니다.
- `convert(String)`은 응답 텍스트를 대상 타입 `T`로 변환합니다.
- `getJsonSchema()`는 컨버터에 JSON 스키마가 있는 경우 대상 타입의 JSON 스키마를 반환합니다.

예를 들어, `MapOutputConverter`는 다음과 같은 포맷 지침을 반환합니다:

```text
Your response should be in JSON format.
The data structure for the JSON should match this Java class: java.util.HashMap
Do not include any explanations, only provide a RFC8259 compliant JSON response following this format without deviation.
Remove the ```json markdown surrounding the output including the trailing "```".
```

저수준 `ChatModel` API를 사용할 때는 보통 `{format}` 플레이스홀더가 있는 [PromptTemplate](../prompts/index.md#_prompttemplate)을 통해 프롬프트에 포맷 지침을 직접 추가합니다:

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

`.entity(…)`를 호출하면 `ChatClient`가 이 모든 작업을 대신 처리해 줍니다.

### `getJsonSchema()`의 역할 {#_getjsonschema}

2.0에서 `StructuredOutputConverter`의 기본 메서드로 추가된 `getJsonSchema()`를 통해 컨버터가 [`useProviderStructuredOutput()`](./native.md) 및 [`validateSchema()`](./validation.md)에 참여할 수 있습니다.
일반적으로 `BeanOutputConverter`에 위임하여 대상 타입의 스키마를 반환하면 두 옵션 모두 동작합니다.
스키마를 반환하지 않는 기본 구현 그대로 두면 `useProviderStructuredOutput()`은 포맷 지침으로 폴백하고, `validateSchema()`는 `IllegalArgumentException`을 던집니다.

### 사용 가능한 컨버터 {#_available_converters}

![The structured output converters](/spring-ai/spring-ai-converter-hierarchy.svg)

- `BeanOutputConverter<T>`는 응답을 Java 클래스, 레코드 또는 [`ParameterizedTypeReference`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html)로 지정된 제네릭 타입으로 변환합니다.
  포맷 지침에는 JSON Schema draft 2020-12에 따라 생성된 해당 타입의 JSON 스키마가 포함됩니다.
  응답 텍스트를 정리한 후(참조: [응답 텍스트 정리](#cleaning-the-response)), Jackson `JsonMapper`로 파싱합니다.
  이 컨버터는 `.entity(Class)` 및 `.entity(ParameterizedTypeReference)`에서 사용됩니다.
- `MapOutputConverter`는 응답을 `Map<String, Object>`로 변환합니다.
  텍스트를 Spring [`MessageConverter`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/messaging/converter/MessageConverter.html)로 파싱하는 `AbstractMessageOutputConverter`를 상속합니다.
- `ListOutputConverter`는 쉼표로 구분된 응답을 `List<String>`으로 변환합니다.
  텍스트를 Spring [`ConversionService`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/ConversionService.html)로 변환하는 `AbstractConversionServiceOutputConverter`를 상속합니다.

## 응답 텍스트 정리 {#cleaning-the-response}

모델은 요청받은 JSON 주변에 마크다운 코드 펜스(code fence)나 추론형(thinking) 모델의 사고 과정과 같은 내용을 덧붙이는 경우가 많습니다.
`BeanOutputConverter`는 응답을 파싱하기 전에 텍스트를 `ResponseTextCleaner`로 전달합니다.
기본 클리너는 다음 순서로 적용됩니다:

1. `WhitespaceCleaner`가 앞뒤 공백을 제거합니다.
2. `ThinkingTagCleaner`가 `<thinking>…</thinking>`(Amazon Nova), `<think>…</think>`(Qwen), `<reasoning>…</reasoning>`과 같은 추론 블록을 제거합니다.
3. `MarkdownCodeBlockCleaner`가 전체 응답을 둘러싸고 있는 ` ```json `과 같은 코드 펜스를 제거합니다.
4. `WhitespaceCleaner`가 결과의 공백을 다시 한 번 제거합니다.

정리 방식을 변경하려면 선택 사항인 `JsonMapper`와 함께 커스텀 클리너를 `BeanOutputConverter` 생성자에 전달하세요.
`ResponseTextCleaner`는 단일 메서드인 `clean(String)`을 가지므로 람다식으로 작성할 수 있으며, `CompositeResponseTextCleaner`를 사용해 여러 클리너를 체이닝할 수 있습니다.
커스텀 클리너는 기본 클리너를 대체하므로, 유지하려는 기본 단계는 직접 추가해야 합니다.

## 컨버터 사용하기 {#_using_converters}

다음 섹션에서는 `ChatClient` API 및 저수준 `ChatModel` API와 함께 각 컨버터를 사용하는 방법을 보여줍니다.
예제에서는 다음 레코드를 사용합니다:

```java
record ActorsFilms(String actor, List<String> movies) {
}
```

### Bean Output Converter {#_bean_output_converter}

`ChatClient` 사용 시:

```java
ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
	.user(u -> u.text("Generate the filmography of 5 movies for {actor}.")
		.param("actor", "Tom Hanks"))
	.call()
	.entity(ActorsFilms.class);
```

`ChatModel` 사용 시:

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

#### 생성된 스키마의 프로퍼티 순서 {#_property_ordering_in_the_generated_schema}

`BeanOutputConverter`는 레코드와 클래스 모두에서 스키마를 생성할 때 Jackson의 `@JsonPropertyOrder` 애너테이션을 준수합니다:

```java
@JsonPropertyOrder({"actor", "movies"})
record ActorsFilms(String actor, List<String> movies) {
}
```

#### 제네릭 타입 {#_generic_types}

레코드 목록과 같은 제네릭 대상 타입에는 `ParameterizedTypeReference`를 사용하세요.
`ChatClient` 사용 시:

```java
List<ActorsFilms> actorsFilms = ChatClient.create(chatModel).prompt()
	.user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
	.call()
	.entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

`ChatModel`을 사용할 때는 컨버터에 동일한 타입을 전달합니다:

```java
BeanOutputConverter<List<ActorsFilms>> converter =
	new BeanOutputConverter<>(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

나머지 부분은 이전 예제와 동일합니다.

### Map Output Converter {#_map_output_converter}

`ChatClient` 사용 시:

```java
Map<String, Object> result = ChatClient.create(chatModel).prompt()
	.user("Provide an array of the numbers from 1 to 9 under the key 'numbers'.")
	.call()
	.entity(new MapOutputConverter());
```

`ChatModel` 사용 시:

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

`.entity(new ParameterizedTypeReference<Map<String, Object>>() {})` 또한 맵을 반환하지만, 포맷 지침에 JSON 스키마가 포함된 `BeanOutputConverter`를 통해 처리됩니다.

### List Output Converter {#_list_output_converter}

`ChatClient` 사용 시:

```java
List<String> flavors = ChatClient.create(chatModel).prompt()
	.user(u -> u.text("List five {subject}.")
		.param("subject", "ice cream flavors"))
	.call()
	.entity(new ListOutputConverter());
```

`ChatModel` 사용 시:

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

## 커스텀 정리 및 커스텀 컨버터 {#_custom_cleaning_and_custom_converters}

### 텍스트에서 JSON 추출하기 {#_extracting_json_from_prose}

기본 클리너는 코드 펜스가 전체 응답을 둘러싸고 있는 경우에만 이를 제거합니다.
모델이 JSON 앞뒤로 설명을 작성하면 응답 파싱이 여전히 실패합니다:

````text
Here's the filmography:
```json
{ "actor": "Tom Hanks", "movies": ["Forrest Gump", "Cast Away"] }
```
````

커스텀 클리너를 사용하면 JSON 객체만 잘라낼 수 있습니다.
다음 예제는 추론 블록 제거 기능을 유지하면서 첫 번째 `{`부터 마지막 `}`까지의 텍스트를 추출합니다:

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

이 컨버터는 여전히 `BeanOutputConverter`이므로 JSON 스키마를 가지며, `.entity(ActorsFilms.class)`와 마찬가지로 [`validateSchema()`](./validation.md) 및 [`useProviderStructuredOutput()`](./native.md)이 정상 작동합니다.

### 컨버터 직접 구현하기 {#_writing_a_converter}

텍스트 정리 외에 더 많은 부분을 변경하려면 `StructuredOutputConverter`를 구현하고, 유지하려는 부분은 `BeanOutputConverter`에 위임하세요.
두 옵션이 계속 작동할 수 있도록 `getJsonSchema()`도 위임해야 합니다([`getJsonSchema()`의 역할](#_getjsonschema) 참조):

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

### JSON 이외의 포맷 다루기 {#_non_json_formats}

설정을 위한 YAML이나 추출된 데이터를 위한 CSV와 같이 JSON 이외의 형식을 다루려면 처음부터 `StructuredOutputConverter`를 구현하세요. 즉, 직접 `getFormat()` 지침과 `convert(…)` 파서를 작성해야 합니다.
`getJsonSchema()`는 기본 구현 그대로 두세요. `useProviderStructuredOutput()`을 호출할 때도 포맷 지침만으로 모델을 유도합니다.
이러한 컨버터로는 `validateSchema()`를 호출하지 마세요. 스키마가 없으면 `IllegalArgumentException`을 던집니다.