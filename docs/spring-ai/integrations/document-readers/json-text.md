# JSON 与文本文档读取器

## JSON {#_json}

`JsonReader` 处理 JSON 文档，将其转换为 `Document` 对象列表。

### 示例 {#_example}

```java
@Component
class MyJsonReader {

	private final Resource resource;

    MyJsonReader(@Value("classpath:bikes.json") Resource resource) {
        this.resource = resource;
    }

	List<Document> loadJsonAsDocuments() {
        JsonReader jsonReader = new JsonReader(this.resource, "description", "content");
        return jsonReader.get();
	}
}
```

### 构造函数选项 {#_constructor_options}

`JsonReader` 提供了几个构造函数选项：

1. `JsonReader(Resource resource)`
2. `JsonReader(Resource resource, String… jsonKeysToUse)`
3. `JsonReader(Resource resource, JsonMetadataGenerator jsonMetadataGenerator, String… jsonKeysToUse)`

### 形参 {#_parameters}

- `resource`：指向 JSON 文件的 Spring `Resource` 对象。
- `jsonKeysToUse`：JSON 中的键数组，这些键应作为生成的 `Document` 对象中的文本内容使用。
- `jsonMetadataGenerator`：可选的 `JsonMetadataGenerator`，用于为每个 `Document` 创建元数据。

### 行为 {#_behavior}

`JsonReader` 按如下方式处理 JSON 内容：

- 它既可以处理 JSON 数组，也可以处理单个 JSON 对象。
- 对于每个 JSON 对象（无论是位于数组中还是单个对象）：

  - 对于该对象包含的、属于 `jsonKeysToUse` 中的每个键，它都会向内容中添加一行 `key: value`。
  - 如果未指定键，或者对象不包含任何指定的键，则内容为呈现为 Java `Map` 字符串的整个对象，例如 `{id=1, brand=Trek, description=…}`。
  - 它使用提供的 `JsonMetadataGenerator` 生成元数据（如果未提供，则生成空的元数据）。
  - 它使用提取出的内容和元数据创建一个 `Document` 对象。

### 使用 JSON 指针 {#_using_json_pointers}

`JsonReader` 现已支持使用 JSON 指针 (JSON Pointers) 检索 JSON 文档的特定部分。
此功能允许你轻松从复杂的 JSON 结构中提取嵌套数据。

#### `get(String pointer)` 方法 {#_the_getstring_pointer_method}

```java
public List<Document> get(String pointer)
```

此方法允许你使用 JSON 指针来检索 JSON 文档的特定部分。

##### 形参 {#_parameters_2}

- `pointer`：用于在 JSON 结构中定位所需元素的 JSON 指针字符串（按 RFC 6901 定义）。

##### 返回值 {#_return_value}

- 返回一个 `List<Document>`，其中包含从指针定位的 JSON 元素解析出的文档。

##### 行为 {#_behavior_2}

- 该方法使用提供的 JSON 指针导航到 JSON 结构中的特定位置。
- 如果指针有效且指向现有元素：

  - 对于 JSON 对象：返回仅包含单个 Document 的列表。
  - 对于 JSON 数组：返回 Document 列表，数组中的每个元素对应一个 Document。

- 如果指针无效或指向不存在的元素，它将抛出 `IllegalArgumentException`。

##### 示例 {#_example_2}

```java
JsonReader jsonReader = new JsonReader(resource, "description");
List<Document> documents = this.jsonReader.get("/store/books/0");
```

### 示例 JSON 结构 {#_example_json_structure}

```json
[
  {
    "id": 1,
    "brand": "Trek",
    "description": "A high-performance mountain bike for trail riding."
  },
  {
    "id": 2,
    "brand": "Cannondale",
    "description": "An aerodynamic road bike for racing enthusiasts."
  }
]
```

在此示例中，如果将 `JsonReader` 的 `jsonKeysToUse` 配置为 `"description"`，它将为数组中的每辆自行车创建一个 `Document`。
第一个文档的内容为 `description: A high-performance mountain bike for trail riding.`，后跟一个行分隔符。

### 注意事项 {#_notes}

- `JsonReader` 使用 Jackson 进行 JSON 解析。
- 它在创建文档之前会将整个 JSON 资源读取到内存中。
- 如果在 `jsonKeysToUse` 中指定了多个键，则内容中每个键占一行 `key: value`，顺序与 `jsonKeysToUse` 保持一致。
- 该读取器非常灵活，可以通过自定义 `jsonKeysToUse` 和 `JsonMetadataGenerator` 来适应各种 JSON 结构。

## 文本 {#_text}

`TextReader` 处理纯文本文档，将其转换为 `Document` 对象列表。

### 示例 {#_example_3}

```java
@Component
class MyTextReader {

    private final Resource resource;

    MyTextReader(@Value("classpath:text-source.txt") Resource resource) {
        this.resource = resource;
    }

	List<Document> loadText() {
		TextReader textReader = new TextReader(this.resource);
		textReader.getCustomMetadata().put("filename", "text-source.txt");

		return textReader.read();
    }
}
```

### 构造函数选项 {#_constructor_options_2}

`TextReader` 提供了两个构造函数选项：

1. `TextReader(String resourceUrl)`
2. `TextReader(Resource resource)`

### 形参 {#_parameters_3}

- `resourceUrl`：表示要读取的资源 URL 的字符串。
- `resource`：指向文本文件的 Spring `Resource` 对象。

### 配置 {#_configuration}

- `setCharset(Charset charset)`：设置用于读取文本文件的字符集。默认值为 UTF-8。
- `getCustomMetadata()`：返回一个可变映射，你可以在其中为文档添加自定义元数据。

### 行为 {#_behavior_3}

`TextReader` 按如下方式处理文本内容：

- 它将文本文件的全部内容读取到单个 `Document` 对象中。
- 文件的内容将成为 `Document` 的内容。
- 元数据会自动添加到 `Document` 中：

  - `charset`：用于读取文件的字符集（默认值："UTF-8"）。
  - `source`：源文本文件的文件名。

- 通过 `getCustomMetadata()` 添加的任何自定义元数据都会包含在 `Document` 中。

### 注意事项 {#_notes_2}

- `TextReader` 会将整个文件内容读取到内存中，因此可能不适用于非常大的文件。
- 如果需要将文本拆分为更小的块，可以在读取文档后使用诸如 `TokenTextSplitter` 之类的文本拆分器：

```java
List<Document> documents = textReader.get();
List<Document> splitDocuments = TokenTextSplitter.builder().build().apply(this.documents);
```

- 该读取器使用 Spring 的 `Resource` 抽象，允许其从各种源（classpath、文件系统、URL 等）中进行读取。
- 可以使用 `getCustomMetadata()` 方法将自定义元数据添加到该读取器创建的所有文档中。