# 輸出轉換器 (Output Converters)

[高階 `.entity(…)` API](./structured-output.md) 建構在 `StructuredOutputConverter` 抽象層之上。
大多數應用程式永遠不需要直接接觸它。
只有在需要滿足以下情況時，才使用這個較低階的 API：

- 剖析內建轉換器拒絕的輸出（例如包裝在 Markdown 程式碼區塊中的 JSON）；
- 產生非 JSON 格式，例如 YAML 或 CSV；
- 直接針對低階 [`ChatModel`](../chatmodel.md) API 使用轉換器。

Spring AI `Structured Output Converters` 將大型語言模型 (LLM) 的輸出轉換為結構化格式。
如下圖所示，此方法圍繞著 LLM 的文字補全端點運作：

![Structured Output Converter Architecture](/spring-ai/structured-output-architecture.jpg)

結構化輸出轉換器在呼叫 LLM 之前和之後均發揮作用。
在呼叫之前，轉換器會將格式指示附加到 prompt 中，引導模型產生所需的輸出結構。
在呼叫之後，轉換器會剖析模型的文字輸出，並將其對應至結構化型別的執行個體。

::: tip
`StructuredOutputConverter` 是盡最大努力將模型輸出轉換為結構化輸出。
並不保證 AI 模型一定會如要求傳回結構化輸出。
請考慮將其與[結構描述驗證 (schema validation)](./validation.md) 結合使用，以確保模型輸出符合預期。
:::

::: tip
`StructuredOutputConverter` 不用於 LLM [工具呼叫 (Tool Calling)](../tools.md)，因為此功能本身在預設情況下就提供結構化輸出。
:::

## 結構化輸出 API {#_structured_output_api}

`StructuredOutputConverter` 介面允許你取得結構化輸出，例如將文字型別的 AI 模型輸出對應至 Java 類別或值陣列。
該介面定義如下：

```java
public interface StructuredOutputConverter<T> extends Converter<String, T>, FormatProvider {

    /**
     * 傳回 LLM 呼叫的結構化輸出的 JSON 架構，
     * 若不可用則傳回 NO_JSON_SCHEMA ("")。
     */
    default String getJsonSchema() {
        return NO_JSON_SCHEMA;
    }

}
```

它結合了 Spring 的 [Converter&lt;String, T&gt;](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/converter/Converter.html) 介面與 `FormatProvider` 介面：

```java
public interface FormatProvider {
    String getFormat();
}
```

下圖顯示了使用結構化輸出 API 時的資料流。

![Structured Output API](/spring-ai/structured-output-api.jpg)

`FormatProvider` 為 AI 模型提供具體的格式設定指引，使其能夠產生可透過 `Converter` 轉換為指定目標型別 `T` 的文字輸出。
以下是此類格式指示的範例：

```text
  Your response should be in JSON format.
  The data structure for the JSON should match this Java class: java.util.HashMap
  Do not include any explanations, only provide a RFC8259 compliant JSON response following this format without deviation.
```

格式指示最常透過 [PromptTemplate](../prompt.md#_prompttemplate) 附加到使用者輸入的末尾，如下所示：

```java
    StructuredOutputConverter outputConverter = ...
    String userInputTemplate = """
        ... user text input ....
        {format}
        """; // 包含 "format" 占位符號的使用者輸入。
    Prompt prompt = new Prompt(
            PromptTemplate.builder()
                    .template(this.userInputTemplate)
                    .variables(Map.of(..., "format", this.outputConverter.getFormat())) // 將 "format" 占位符號替換為轉換器的格式。
                    .build().createMessage()
    );
```

`Converter<String, T>` 負責將模型的輸出文字轉換為指定型別 `T` 的執行個體。

### `getJsonSchema()` 的角色 {#_getjsonschema}

在 2.0 中作為 `StructuredOutputConverter` 的 default 方法加入，`getJsonSchema()` 是讓轉換器能參與 [`useProviderStructuredOutput()`](./native.md) 和 [`validateSchema()`](./validation.md) 的橋樑。
實作它以傳回你的結構描述（通常透過委派給 `BeanOutputConverter`），兩個開關就會生效；若保留預設實作，兩個開關對該轉換器來說都將不執行任何操作。

### 可用的轉換器 {#_available_converters}

Spring AI 提供了 `AbstractConversionServiceOutputConverter`、`AbstractMessageOutputConverter`、`BeanOutputConverter`、`MapOutputConverter` 和 `ListOutputConverter` 實作：

![Structured Output Class Hierarchy](/spring-ai/structured-output-hierarchy4.jpg)

- `AbstractConversionServiceOutputConverter<T>` - 提供預先設定的 [GenericConversionService](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/support/GenericConversionService.html)，用於將 LLM 輸出轉換為所需格式。未提供預設的 `FormatProvider` 實作。
- `AbstractMessageOutputConverter<T>` - 提供預先設定的 [MessageConverter](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/jms/support/converter/MessageConverter.html)，用於將 LLM 輸出轉換為所需格式。未提供預設的 `FormatProvider` 實作。
- `BeanOutputConverter<T>` - 使用指定的 Java 類別（例如 Bean）或 [ParameterizedTypeReference](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html) 進行設定，此轉換器採用 `FormatProvider` 實作，指示 AI 模型產生符合從指定 Java 類別衍生的 `DRAFT_2020_12` JSON 架構的回應。隨後，它利用 `JsonMapper` 將 JSON 輸出反序列化為目標類別的 Java 物件執行個體。
- `MapOutputConverter` - 擴充 `AbstractMessageOutputConverter` 的功能，帶有引導 AI 模型產生符合 RFC8259 規範的 JSON 回應的 `FormatProvider` 實作。此外，它還包含一個轉換器實作，利用提供的 `MessageConverter` 將 JSON 承載轉譯為 `java.util.Map<String, Object>` 執行個體。
- `ListOutputConverter` - 擴充 `AbstractConversionServiceOutputConverter`，並包含專為逗點分隔清單輸出客製的 `FormatProvider` 實作。該轉換器實作使用提供的 `ConversionService` 將模型文字輸出轉換為 `java.util.List`。

## 使用轉換器 {#_using_converters}

以下各節展示如何使用可用的轉換器產生結構化輸出。
每個範例都同時展示了高階 `ChatClient` API 和低階 `ChatModel` API 的用法。

### Bean Output Converter {#_bean_output_converter}

以下範例展示如何使用 `BeanOutputConverter` 產生演員的作品年表 (filmography)。

表示演員作品年表的目標 record：

```java
record ActorsFilms(String actor, List<String> movies) {
}
```

以下是如何使用高階、流暢風格的 `ChatClient` API 來套用 `BeanOutputConverter`：

```java
ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
        .user(u -> u.text("Generate the filmography of 5 movies for {actor}.")
                    .param("actor", "Tom Hanks"))
        .call()
        .entity(ActorsFilms.class);
```

或是直接使用低階 `ChatModel` API：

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

#### 產生的結構描述中的屬性順序 {#_property_ordering_in_generated_schema}

`BeanOutputConverter` 支援透過 `@JsonPropertyOrder` 註解在產生的 JSON 架構中自訂屬性順序。
無論屬性在類別或 record 中的宣告順序為何，此註解都允許你指定屬性在結構描述中出現的確切順序。

例如，為了確保 `ActorsFilms` record 中屬性的特定順序：

```java
@JsonPropertyOrder({"actor", "movies"})
record ActorsFilms(String actor, List<String> movies) {}
```

此註解適用於 record 和一般的 Java 類別。

#### 泛型 Bean 型別 {#_generic_bean_types}

使用 `ParameterizedTypeReference` 建構函式來指定更複雜的目標類別結構。
例如，表示演員及其作品年表的清單：

```java
List<ActorsFilms> actorsFilms = ChatClient.create(chatModel).prompt()
        .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
        .call()
        .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

或是直接使用低階 `ChatModel` API：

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

以下程式碼片段展示如何使用 `MapOutputConverter` 將模型輸出轉換為 map 中的數字清單。

```java
Map<String, Object> result = ChatClient.create(chatModel).prompt()
        .user(u -> u.text("Provide me a List of {subject}")
                    .param("subject", "an array of numbers from 1 to 9 under they key name 'numbers'"))
        .call()
        .entity(new ParameterizedTypeReference<Map<String, Object>>() {});
```

或是直接使用低階 `ChatModel` API：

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

以下程式碼片段展示如何使用 `ListOutputConverter` 將模型輸出轉換為冰淇淋口味清單。

```java
List<String> flavors = ChatClient.create(chatModel).prompt()
                .user(u -> u.text("List five {subject}")
                            .param("subject", "ice cream flavors"))
                .call()
                .entity(new ListOutputConverter(new DefaultConversionService()));
```

或是直接使用低階 `ChatModel` API：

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

## 自訂轉換器 {#_custom_converters}

內建的 `BeanOutputConverter` 非常嚴格：它要求模型的完整回應都必須是可剖析的 JSON。
但模型經常將 JSON 包裝在 Markdown 程式碼區塊標記中：

````text
Here's the filmography:
```json
{ "actor": "Tom Hanks", "movies": ["Forrest Gump", "Cast Away"] }
```
````

`BeanOutputConverter` 在遇到 "Here's" 的第一個字母 `H` 時就會擲出例外。
常見的解決方案是自訂轉換器，先去除程式碼標記並擷取 JSON，然後再委派給預設剖析器：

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

將其傳遞給 `.entity(…)`，而非直接傳遞 `Class`：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(new LenientJsonOutputConverter<>(ActorsFilms.class));
```

由於此轉換器將 `getJsonSchema()` 委派給底層的 `BeanOutputConverter`，因此兩個可靠性開關仍然有效 — [`validateSchema()`](./validation.md) 與 [`useProviderStructuredOutput()`](./native.md) 將使用與預設轉換器相同的架構來運作。
請參閱 [`getJsonSchema()` 的角色](#_getjsonschema)。

### 非 JSON 格式 {#_non_json_formats}

對於 JSON 範圍之外的格式 — 例如用於設定檔產生器的 YAML，或用於資料擷取的 CSV — 請從頭實作 `StructuredOutputConverter`：撰寫自訂的 `getFormat()` prompt 以及自訂的 `convert(…)` 剖析器。
將 `getJsonSchema()` 保留為預設值，此時兩個可靠性開關皆不作用 — 其基於 prompt 的路徑將如同內建轉換器一樣運作。