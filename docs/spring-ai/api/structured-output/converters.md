# 输出转换器 (Output Converters)

[高级 `.entity(…)` API](./structured-output.md) 构建在 `StructuredOutputConverter` 抽象之上。
大多数应用程序从不需要直接接触它。
当您需要进行以下操作时，请使用此底层 API：

- 解析内置转换器拒绝的输出（例如，包裹在 Markdown 代码块围栏中的 JSON）；
- 生成非 JSON 格式（例如 YAML 或 CSV）；
- 直接针对底层 [`ChatModel`](../chatmodel.md) API 使用转换器。

Spring AI `结构化输出转换器`（Structured Output Converters）将 LLM 输出转换为结构化格式。
如下方架构图所示，该方法围绕 LLM 文本补全端点运行：

![Structured Output Converter Architecture](/spring-ai/structured-output-architecture.jpg)

结构化输出转换器在 LLM 调用前后均发挥作用。
在调用前，转换器会将格式指令附加到 prompt 中，引导模型生成所需的目标输出结构。
在调用后，转换器解析模型的文本输出并将其映射为结构化类型的实例。

::: tip
`StructuredOutputConverter` 尽最大努力将模型输出转换为结构化输出。
并不保证 AI 模型一定会按要求返回结构化输出。
建议将其与[架构验证](./validation.md)结合使用，以确保模型输出符合预期。
:::

::: tip
`StructuredOutputConverter` 不用于 LLM [工具调用](../tools.md)，因为该功能默认原生提供结构化输出。
:::

## 结构化输出 API {#_structured_output_api}

`StructuredOutputConverter` 接口允许您获取结构化输出，例如将基于文本的 AI 模型输出映射为 Java 类或值数组。
该接口定义如下：

```java
public interface StructuredOutputConverter<T> extends Converter<String, T>, FormatProvider {

    /**
     * 返回 LLM 调用结构化输出的 JSON 架构，
     * 如果不可用则返回 NO_JSON_SCHEMA ("")。
     */
    default String getJsonSchema() {
        return NO_JSON_SCHEMA;
    }

}
```

它结合了 Spring 的 [Converter&lt;String, T&gt;](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/converter/Converter.html) 接口与 `FormatProvider` 接口：

```java
public interface FormatProvider {
    String getFormat();
}
```

下图展示了使用结构化输出 API 时的数据流。

![Structured Output API](/spring-ai/structured-output-api.jpg)

`FormatProvider` 向 AI 模型提供具体的格式化准则，使其生成的文本输出能够通过 `Converter` 转换为指定的目标类型 `T`。
以下是此类格式指令的示例：

```text
  Your response should be in JSON format.
  The data structure for the JSON should match this Java class: java.util.HashMap
  Do not include any explanations, only provide a RFC8259 compliant JSON response following this format without deviation.
```

格式指令通常使用 [PromptTemplate](../prompt.md#_prompttemplate) 附加到用户输入的末尾，如下所示：

```java
    StructuredOutputConverter outputConverter = ...
    String userInputTemplate = """
        ... user text input ....
        {format}
        """; // 包含 "format" 占位符的用户输入。
    Prompt prompt = new Prompt(
            PromptTemplate.builder()
                    .template(this.userInputTemplate)
                    .variables(Map.of(..., "format", this.outputConverter.getFormat())) // 将 "format" 占位符替换为转换器的格式。
                    .build().createMessage()
    );
```

`Converter<String, T>` 负责将模型输出的文本转换为指定类型 `T` 的实例。

### `getJsonSchema()` 的作用 {#_getjsonschema}

`getJsonSchema()` 作为 `StructuredOutputConverter` 上的默认方法在 2.0 中新增，是将转换器接入 [`useProviderStructuredOutput()`](./native.md) 和 [`validateSchema()`](./validation.md) 的桥梁。
实现该方法以返回您的架构（通常通过委托给 `BeanOutputConverter`），这两个开关即可生效；若保留为默认实现，这两个开关对该转换器而言均为空操作（no-op）。

### 可用转换器 {#_available_converters}

Spring AI 提供了 `AbstractConversionServiceOutputConverter`、`AbstractMessageOutputConverter`、`BeanOutputConverter`、`MapOutputConverter` 和 `ListOutputConverter` 实现：

![Structured Output Class Hierarchy](/spring-ai/structured-output-hierarchy4.jpg)

- `AbstractConversionServiceOutputConverter<T>` - 提供预配置的 [GenericConversionService](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/support/GenericConversionService.html)，用于将 LLM 输出转换为所需格式。未提供默认的 `FormatProvider` 实现。
- `AbstractMessageOutputConverter<T>` - 提供预配置的 [MessageConverter](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/jms/support/converter/MessageConverter.html)，用于将 LLM 输出转换为所需格式。未提供默认的 `FormatProvider` 实现。
- `BeanOutputConverter<T>` - 配置指定的 Java 类（例如 Bean）或 [ParameterizedTypeReference](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html)，该转换器采用 `FormatProvider` 实现引导 AI 模型生成符合从指定 Java 类派生的 `DRAFT_2020_12` JSON 架构的 JSON 响应。随后，它利用 `JsonMapper` 将 JSON 输出反序列化为目标类的 Java 对象实例。
- `MapOutputConverter` - 扩展了 `AbstractMessageOutputConverter` 的功能，并包含一个引导 AI 模型生成符合 RFC8259 规范的 JSON 响应的 `FormatProvider` 实现。此外，它还包含一个利用所提供的 `MessageConverter` 将 JSON 有效负载转换为 `java.util.Map<String, Object>` 实例的转换器实现。
- `ListOutputConverter` - 扩展了 `AbstractConversionServiceOutputConverter`，并包含专为逗号分隔列表输出定制的 `FormatProvider` 实现。该转换器实现利用所提供的 `ConversionService` 将模型文本输出转换为 `java.util.List`。

## 使用转换器 {#_using_converters}

以下部分展示了如何使用可用的转换器生成结构化输出。
每种转换器均同时展示了高级 `ChatClient` API 与底层 `ChatModel` API 的使用方式。

### Bean 输出转换器 {#_bean_output_converter}

以下示例展示了如何使用 `BeanOutputConverter` 生成演员的参演作品列表。

表示演员参演作品列表的目标 record：

```java
record ActorsFilms(String actor, List<String> movies) {
}
```

以下是使用高级、流畅的 `ChatClient` API 应用 `BeanOutputConverter` 的方法：

```java
ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
        .user(u -> u.text("Generate the filmography of 5 movies for {actor}.")
                    .param("actor", "Tom Hanks"))
        .call()
        .entity(ActorsFilms.class);
```

或者直接使用底层 `ChatModel` API：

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

#### 生成架构中的属性排序 {#_property_ordering_in_generated_schema}

`BeanOutputConverter` 支持通过 `@JsonPropertyOrder` 注解在生成的 JSON 架构中自定义属性排序。
此注解允许您指定属性在架构中应呈现的精确顺序，无论其在类或 record 中的声明顺序为何。

例如，确保 `ActorsFilms` record 中的属性按特定顺序排列：

```java
@JsonPropertyOrder({"actor", "movies"})
record ActorsFilms(String actor, List<String> movies) {}
```

此注解既适用于 record，也适用于常规 Java 类。

#### 泛型 Bean 类型 {#_generic_bean_types}

使用 `ParameterizedTypeReference` 构造函数可以指定更复杂的目标类结构。
例如，表示演员及其参演作品的列表：

```java
List<ActorsFilms> actorsFilms = ChatClient.create(chatModel).prompt()
        .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
        .call()
        .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

或者直接使用底层 `ChatModel` API：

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

### Map 输出转换器 {#_map_output_converter}

以下代码段展示了如何使用 `MapOutputConverter` 将模型输出转换为 map 中的数字列表。

```java
Map<String, Object> result = ChatClient.create(chatModel).prompt()
        .user(u -> u.text("Provide me a List of {subject}")
                    .param("subject", "an array of numbers from 1 to 9 under they key name 'numbers'"))
        .call()
        .entity(new ParameterizedTypeReference<Map<String, Object>>() {});
```

或者直接使用底层 `ChatModel` API：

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

### List 输出转换器 {#_list_output_converter}

以下代码段展示了如何使用 `ListOutputConverter` 将模型输出转换为冰淇淋口味列表。

```java
List<String> flavors = ChatClient.create(chatModel).prompt()
                .user(u -> u.text("List five {subject}")
                            .param("subject", "ice cream flavors"))
                .call()
                .entity(new ListOutputConverter(new DefaultConversionService()));
```

或者直接使用底层 `ChatModel` API：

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

## 自定义转换器 {#_custom_converters}

内置的 `BeanOutputConverter` 非常严格：它完全要求模型的响应必须是可解析的 JSON。
但模型通常会将生成的 JSON 包裹在 Markdown 代码块围栏中：

````text
Here's the filmography:
```json
{ "actor": "Tom Hanks", "movies": ["Forrest Gump", "Cast Away"] }
```
````

`BeanOutputConverter` 会在遇到 "Here’s" 的第一个字母 `H` 时抛出异常。
常见的解决办法是使用自定义转换器，在委托给默认解析器之前去除围栏并提取出 JSON：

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

将其传递给 `.entity(…)` 而不是传入 `Class`：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(new LenientJsonOutputConverter<>(ActorsFilms.class));
```

由于该转换器将 `getJsonSchema()` 委托给底层的 `BeanOutputConverter`，因此两个可靠性开关仍然有效——[`validateSchema()`](./validation.md) 和 [`useProviderStructuredOutput()`](./native.md) 针对的架构与默认转换器所使用的相同。
参见 [`getJsonSchema()` 的作用](#_getjsonschema)。

### 非 JSON 格式 {#_non_json_formats}

对于超出了 JSON 适用范围的格式（例如用于配置生成器的 YAML、用于数据提取的 CSV），请从头实现 `StructuredOutputConverter`：编写自定义的 `getFormat()` prompt 和自定义的 `convert(…)` 解析器。
将 `getJsonSchema()` 保持为默认实现，这两个可靠性开关便不会介入——基于 prompt 的执行路径将像内置转换器一样照常运行。