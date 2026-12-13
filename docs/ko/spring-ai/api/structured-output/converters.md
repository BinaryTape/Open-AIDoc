# Output Converters

[고수준 `.entity(…)` API](./structured-output.md)는 `StructuredOutputConverter` 추상화를 기반으로 구축되었습니다.
대부분의 애플리케이션에서는 이를 직접 다룰 일이 없습니다.
다음과 같은 상황에서 이 저수준 API를 활용하세요:

- 내장 변환기에서 거부하는 출력을 파싱해야 할 때 (예: 마크다운 코드 블록으로 감싸진 JSON)
- YAML이나 CSV와 같은 비 JSON(non-JSON) 형식을 생성해야 할 때
- 저수준 [`ChatModel`](../chatmodel.md) API에서 변환기를 직접 사용해야 할 때

Spring AI의 `Structured Output Converters`(구조화된 출력 변환기)는 LLM 출력을 구조화된 형식으로 변환합니다.
다음 다이어그램에 표시된 것처럼, 이 방식은 LLM 텍스트 완성 엔드포인트를 중심으로 동작합니다:

![Structured Output Converter Architecture](/spring-ai/structured-output-architecture.jpg)

구조화된 출력 변환기는 LLM 호출 전후로 역할을 수행합니다.
호출 전에는 프롬프트에 형식 지침(format instructions)을 추가하여 모델이 원하는 출력 구조를 생성하도록 안내합니다.
호출 후에는 모델의 텍스트 출력을 파싱하여 구조화된 타입의 인스턴스로 매핑합니다.

::: tip
`StructuredOutputConverter`는 모델 출력을 구조화된 출력으로 변환하기 위한 최선의 노력(best effort) 방식입니다.
AI 모델이 요청받은 구조화된 출력을 반환한다는 보장은 없습니다.
모델 출력이 기대한 대로 생성되도록 보장하려면 [스키마 유효성 검사(schema validation)](./validation.md)와 함께 사용하는 것을 고려해 보세요.
:::

::: tip
LLM [도구 호출(Tool Calling)](../tools.md)에는 `StructuredOutputConverter`가 사용되지 않습니다. 해당 기능은 본질적으로 구조화된 출력을 기본 제공하기 때문입니다.
:::

## Structured Output API {#_structured_output_api}

`StructuredOutputConverter` 인터페이스를 사용하면 텍스트 기반 AI 모델 출력으로부터 Java 클래스나 값의 배열로 매핑하는 등 구조화된 출력을 얻을 수 있습니다.
인터페이스 정의는 다음과 같습니다:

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

이 인터페이스는 Spring의 [Converter&lt;String, T&gt;](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/converter/Converter.html) 인터페이스와 `FormatProvider` 인터페이스를 결합합니다:

```java
public interface FormatProvider {
    String getFormat();
}
```

다음 다이어그램은 구조화된 출력 API를 사용할 때의 데이터 흐름을 보여줍니다.

![Structured Output API](/spring-ai/structured-output-api.jpg)

`FormatProvider`는 AI 모델에 특정 포맷 가이드라인을 제공하여 모델이 `Converter`를 통해 지정된 대상 타입 `T`로 변환할 수 있는 텍스트 출력을 생성하도록 돕습니다.
이러한 포맷 지침의 예는 다음과 같습니다:

```text
  Your response should be in JSON format.
  The data structure for the JSON should match this Java class: java.util.HashMap
  Do not include any explanations, only provide a RFC8259 compliant JSON response following this format without deviation.
```

포맷 지침은 보통 다음과 같이 [PromptTemplate](../prompt.md#_prompttemplate)을 사용하여 사용자 입력 끝에 추가됩니다:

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

`Converter<String, T>`는 모델의 출력 텍스트를 지정된 타입 `T`의 인스턴스로 변환하는 역할을 담당합니다.

### `getJsonSchema()`의 역할 {#_getjsonschema}

2.0에서 `StructuredOutputConverter`의 기본 메서드(default method)로 추가된 `getJsonSchema()`는 변환기가 [`useProviderStructuredOutput()`](./native.md) 및 [`validateSchema()`](./validation.md)에 참여할 수 있도록 이어주는 가교 역할을 합니다.
스키마를 반환하도록 이를 구현하면(일반적으로 `BeanOutputConverter`에 위임) 두 기능 스위치가 모두 작동합니다. 기본값 그대로 두면 해당 변환기에서 두 스위치는 아무 동작도 하지 않는 no-op 상태가 됩니다.

### 사용 가능한 변환기 {#_available_converters}

Spring AI는 `AbstractConversionServiceOutputConverter`, `AbstractMessageOutputConverter`, `BeanOutputConverter`, `MapOutputConverter`, `ListOutputConverter` 구현체를 제공합니다:

![Structured Output Class Hierarchy](/spring-ai/structured-output-hierarchy4.jpg)

- `AbstractConversionServiceOutputConverter<T>` - LLM 출력을 원하는 포맷으로 변환하기 위한 사전 구성된 [GenericConversionService](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/support/GenericConversionService.html)를 제공합니다. 기본 `FormatProvider` 구현체는 제공되지 않습니다.
- `AbstractMessageOutputConverter<T>` - LLM 출력을 원하는 포맷으로 변환하기 위한 사전 구성된 [MessageConverter](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/jms/support/converter/MessageConverter.html)를 제공합니다. 기본 `FormatProvider` 구현체는 제공되지 않습니다.
- `BeanOutputConverter<T>` - 지정된 Java 클래스(예: Bean) 또는 [ParameterizedTypeReference](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html)로 구성되는 이 변환기는 지정된 Java 클래스에서 파생된 `DRAFT_2020_12` JSON Schema를 준수하는 JSON 응답을 생성하도록 AI 모델을 안내하는 `FormatProvider` 구현체를 사용합니다. 이후 `JsonMapper`를 사용하여 JSON 출력을 대상 클래스의 Java 객체 인스턴스로 역직렬화합니다.
- `MapOutputConverter` - `AbstractMessageOutputConverter`의 기능을 확장하며, RFC8259를 준수하는 JSON 응답을 생성하도록 AI 모델을 안내하는 `FormatProvider` 구현체를 포함합니다. 또한 제공된 `MessageConverter`를 활용하여 JSON 페이로드를 `java.util.Map<String, Object>` 인스턴스로 변환하는 변환기 구현체를 통합합니다.
- `ListOutputConverter` - `AbstractConversionServiceOutputConverter`를 확장하며, 쉼표로 구분된 목록 출력에 맞춘 `FormatProvider` 구현체를 포함합니다. 변환기 구현체는 제공된 `ConversionService`를 사용하여 모델 텍스트 출력을 `java.util.List`로 변환합니다.

## 변환기 사용하기 {#_using_converters}

다음 섹션에서는 사용 가능한 변환기를 사용하여 구조화된 출력을 생성하는 방법을 보여줍니다.
각 예제는 고수준 `ChatClient` API와 저수준 `ChatModel` API 모두를 사용하여 설명합니다.

### Bean Output Converter {#_bean_output_converter}

다음 예제는 `BeanOutputConverter`를 사용하여 배우의 필모그래피를 생성하는 방법을 보여줍니다.

배우의 필모그래피를 나타내는 대상 record:

```java
record ActorsFilms(String actor, List<String> movies) {
}
```

고수준의 유연한(fluent) `ChatClient` API를 사용하여 `BeanOutputConverter`를 적용하는 방법은 다음과 같습니다:

```java
ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
        .user(u -> u.text("Generate the filmography of 5 movies for {actor}.")
                    .param("actor", "Tom Hanks"))
        .call()
        .entity(ActorsFilms.class);
```

또는 저수준 `ChatModel` API를 직접 사용하는 방법입니다:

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

#### 생성된 스키마의 속성 순서 지정 {#_property_ordering_in_generated_schema}

`BeanOutputConverter`는 `@JsonPropertyOrder` 애너테이션을 통해 생성된 JSON 스키마에서 커스텀 속성 순서 지정을 지원합니다.
이 애너테이션을 사용하면 클래스나 레코드 내의 선언 순서와 관계없이 스키마에 속성이 표시될 정확한 순서를 지정할 수 있습니다.

예를 들어, `ActorsFilms` 레코드에서 속성의 특정 순서를 보장하려면 다음과 같이 작성합니다:

```java
@JsonPropertyOrder({"actor", "movies"})
record ActorsFilms(String actor, List<String> movies) {}
```

이 애너테이션은 레코드와 일반 Java 클래스 모두에서 동작합니다.

#### 제네릭 Bean 타입 {#_generic_bean_types}

더 복잡한 대상 클래스 구조를 지정하려면 `ParameterizedTypeReference` 생성자를 사용하세요.
예를 들어, 배우 목록과 그들의 필모그래피를 나타내는 경우는 다음과 같습니다:

```java
List<ActorsFilms> actorsFilms = ChatClient.create(chatModel).prompt()
        .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
        .call()
        .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

또는 저수준 `ChatModel` API를 직접 사용하는 방법입니다:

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

### Map Output Converter {#_map_output_converter}

다음 스니펫은 `MapOutputConverter`를 사용하여 모델 출력을 맵 내부의 숫자 목록으로 변환하는 방법을 보여줍니다.

```java
Map<String, Object> result = ChatClient.create(chatModel).prompt()
        .user(u -> u.text("Provide me a List of {subject}")
                    .param("subject", "an array of numbers from 1 to 9 under they key name 'numbers'"))
        .call()
        .entity(new ParameterizedTypeReference<Map<String, Object>>() {});
```

또는 저수준 `ChatModel` API를 직접 사용하는 방법입니다:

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

### List Output Converter {#_list_output_converter}

다음 스니펫은 `ListOutputConverter`를 사용하여 모델 출력을 아이스크림 맛 목록으로 변환하는 방법을 보여줍니다.

```java
List<String> flavors = ChatClient.create(chatModel).prompt()
                .user(u -> u.text("List five {subject}")
                            .param("subject", "ice cream flavors"))
                .call()
                .entity(new ListOutputConverter(new DefaultConversionService()));
```

또는 저수준 `ChatModel` API를 직접 사용하는 방법입니다:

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

## 커스텀 변환기 {#_custom_converters}

내장된 `BeanOutputConverter`는 엄격합니다. 모델의 응답이 온전하게 파싱 가능한 JSON이어야만 합니다.
하지만 모델은 종종 JSON을 마크다운 코드 블록으로 감싸서 반환하곤 합니다:

````text
Here's the filmography:
```json
{ "actor": "Tom Hanks", "movies": ["Forrest Gump", "Cast Away"] }
```
````

이 경우 `BeanOutputConverter`는 "Here’s"의 첫 글자인 `H`에서 예외를 발생시킵니다.
일반적인 해결 방법은 기본 파서에 위임하기 전에 코드 블록을 제거하고 JSON만 추출하는 커스텀 변환기를 구현하는 것입니다:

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

이 변환기를 `Class` 대신 `.entity(…)`에 전달합니다:

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(new LenientJsonOutputConverter<>(ActorsFilms.class));
```

이 변환기는 `getJsonSchema()`를 내부의 `BeanOutputConverter`에 위임하므로, 두 신뢰성 스위치가 여전히 정상 작동합니다. 즉, [`validateSchema()`](./validation.md) 및 [`useProviderStructuredOutput()`](./native.md)는 기본 변환기가 사용할 것과 동일한 스키마를 대상으로 동작합니다.
자세한 내용은 [`getJsonSchema()`의 역할](#_getjsonschema)을 참조하세요.

### 비 JSON 형식 {#_non_json_formats}

설정 생성기를 위한 YAML이나 데이터 추출을 위한 CSV처럼 JSON 범위를 벗어나는 형식의 경우 `StructuredOutputConverter`를 처음부터 직접 구현하세요. 자체적인 `getFormat()` 프롬프트와 `convert(…)` 파서를 작성하면 됩니다.
`getJsonSchema()`를 기본 상태로 두면 두 신뢰성 스위치는 관여하지 않으며, 내장 변환기와 마찬가지로 프롬프트 기반 경로가 실행됩니다.