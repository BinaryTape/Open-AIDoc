# ETL 流水线

抽取、转换和加载（ETL）框架是检索增强生成（RAG）用例中数据处理的核心支柱。

ETL 流水线负责协调从原始数据源到结构化向量存储的数据流，确保数据以最佳格式供 AI 模型检索。

RAG 用例通过从数据集中检索相关信息来增强生成模型的能力，从而提高生成输出的质量和相关性。

## API 概述 {#_api_overview}

ETL 流水线创建、转换并存储 `Document` 实例。

![Spring AI Message API](/spring-ai/spring-ai-document1-api.jpg)

`Document` 类包含文本、元数据，以及可选的其他媒体类型（如图像、音频和视频）。

ETL 流水线包含三个主要组件：

- 实现 `Supplier<List<Document>>` 的 `DocumentReader`
- 实现 `Function<List<Document>, List<Document>>` 的 `DocumentTransformer`
- 实现 `Consumer<List<Document>>` 的 `DocumentWriter`

借助 `DocumentReader`，可以从 PDF、文本文件及其他文档类型中创建 `Document` 类的内容。

要构建一个简单的 ETL 流水线，您可以将每种类型的实例链接在一起。

![etl pipeline](/spring-ai/etl-pipeline.jpg)

假设我们拥有以下这三种 ETL 类型的实例：

- `PagePdfDocumentReader`：`DocumentReader` 的一个实现
- `TokenTextSplitter`：`DocumentTransformer` 的一个实现
- `VectorStore`：`DocumentWriter` 的一个实现

要将数据执行基本加载到向量数据库以配合检索增强生成模式使用，请使用以下 Java 函数风格语法的代码：

```java
vectorStore.accept(tokenTextSplitter.apply(pdfReader.get()));
```

或者，您也可以使用在该领域中表达更自然的方法名：

```java
vectorStore.write(tokenTextSplitter.split(pdfReader.read()));
```

## ETL 接口 {#_etl_interfaces}

ETL 流水线由以下接口和实现组成。
详细的 ETL 类图请参阅 [ETL 类图](#etl-class-diagram) 部分。

### DocumentReader {#_documentreader}

提供来自不同来源的文档源。

```java
public interface DocumentReader extends Supplier<List<Document>> {

    default List<Document> read() {
		return get();
	}
}
```

### DocumentTransformer {#_documenttransformer}

作为处理工作流的一部分转换一批文档。

```java
public interface DocumentTransformer extends Function<List<Document>, List<Document>> {

    default List<Document> transform(List<Document> transform) {
		return apply(transform);
	}
}
```

### DocumentWriter {#_documentwriter}

管理 ETL 过程的最后阶段，准备用于存储的文档。

```java
public interface DocumentWriter extends Consumer<List<Document>> {

    default void write(List<Document> documents) {
		accept(documents);
	}
}
```

### ETL 类图 {#etl-class-diagram}

以下类图说明了 ETL 接口和实现。

![etl class diagram](/spring-ai/etl-class-diagram.jpg)

## DocumentReader {#_documentreaders}

::: warning
下面描述的大多数 `DocumentReader` 和 `DocumentWriter` 实现都是使用 `Resource` 或资源模式构建的，并在内部使用 `DefaultResourceLoader` 或其变体来访问存储。应注意不要直接使用用户提供的 URL 构建此类实例，因为这会带来安全隐患。
:::

### JSON {#_json}

`JsonReader` 处理 JSON 文档，将其转换为 `Document` 对象列表。

#### 示例 {#_example}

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

#### 构造函数选项 {#_constructor_options}

`JsonReader` 提供了几个构造函数选项：

1. `JsonReader(Resource resource)`
2. `JsonReader(Resource resource, String… jsonKeysToUse)`
3. `JsonReader(Resource resource, JsonMetadataGenerator jsonMetadataGenerator, String… jsonKeysToUse)`

#### 形参 {#_parameters}

- `resource`：指向 JSON 文件的 Spring `Resource` 对象。
- `jsonKeysToUse`：JSON 中的键数组，应作为生成的 `Document` 对象中的文本内容。
- `jsonMetadataGenerator`：可选的 `JsonMetadataGenerator`，用于为每个 `Document` 创建元数据。

#### 行为 {#_behavior}

`JsonReader` 按如下方式处理 JSON 内容：

- 它可以处理 JSON 数组和单个 JSON 对象。
- 对于每个 JSON 对象（无论是数组中还是单个对象）：

  - 它根据指定的 `jsonKeysToUse` 提取内容。
  - 如果未指定键，则将整个 JSON 对象用作内容。
  - 它使用提供的 `JsonMetadataGenerator` 生成元数据（若未提供，则生成空元数据）。
  - 它使用提取的内容和元数据创建一个 `Document` 对象。

#### 使用 JSON 指针 {#_using_json_pointers}

`JsonReader` 现已支持使用 JSON 指针（JSON Pointers）检索 JSON 文档的特定部分。该功能使您可以轻松从复杂的 JSON 结构中提取嵌套数据。

##### `get(String pointer)` 方法 {#_the_getstring_pointer_method}

```java
public List<Document> get(String pointer)
```

该方法允许您使用 JSON 指针来检索 JSON 文档的特定部分。

###### 形参 {#_parameters_2}

- `pointer`：JSON 指针字符串（按 RFC 6901 定义），用于在 JSON 结构中定位所需元素。

###### 返回值 {#_return_value}

- 返回一个 `List<Document>`，其中包含从指针定位的 JSON 元素解析出的文档。

###### 行为 {#_behavior_2}

- 该方法使用提供的 JSON 指针导航到 JSON 结构中的特定位置。
- 如果指针有效且指向现有元素：

  - 对于 JSON 对象：返回包含单个 Document 的列表。
  - 对于 JSON 数组：返回 Documents 列表，数组中的每个元素对应一个 Document。

- 如果指针无效或指向不存在的元素，则抛出 `IllegalArgumentException`。

###### 示例 {#_example_2}

```java
JsonReader jsonReader = new JsonReader(resource, "description");
List<Document> documents = this.jsonReader.get("/store/books/0");
```

#### 示例 JSON 结构 {#_example_json_structure}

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

在此示例中，如果 `JsonReader` 将 `"description"` 配置为 `jsonKeysToUse`，它将创建 `Document` 对象，其中内容为数组中每辆自行车的 "description" 字段值。

#### 注意事项 {#_notes}

- `JsonReader` 使用 Jackson 进行 JSON 解析。
- 它通过对数组使用流式处理来高效处理大型 JSON 文件。
- 如果在 `jsonKeysToUse` 中指定了多个键，内容将是这些键的值的串联。
- 该读取器非常灵活，可以通过自定义 `jsonKeysToUse` 和 `JsonMetadataGenerator` 来适应各种 JSON 结构。

### 文本 {#_text}

`TextReader` 处理纯文本文件，将其转换为 `Document` 对象列表。

#### 示例 {#_example_3}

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

#### 构造函数选项 {#_constructor_options_2}

`TextReader` 提供了两个构造函数选项：

1. `TextReader(String resourceUrl)`
2. `TextReader(Resource resource)`

#### 形参 {#_parameters_3}

- `resourceUrl`：表示要读取的资源 URL 的字符串。
- `resource`：指向文本文件的 Spring `Resource` 对象。

#### 配置 {#_configuration}

- `setCharset(Charset charset)`：设置用于读取文本文件的字符集。默认为 UTF-8。
- `getCustomMetadata()`：返回一个可变映射，您可以在其中为文档添加自定义元数据。

#### 行为 {#_behavior_3}

`TextReader` 按如下方式处理文本内容：

- 它将文本文件的全部内容读取到单个 `Document` 对象中。
- 文件的内容成为 `Document` 的内容。
- 元数据会自动添加到 `Document` 中：

  - `charset`：用于读取文件的字符集（默认："UTF-8"）。
  - `source`：源文本文件的文件名。

- 通过 `getCustomMetadata()` 添加的任何自定义元数据都会包含在 `Document` 中。

#### 注意事项 {#_notes_2}

- `TextReader` 将整个文件内容读取到内存中，因此可能不适用于非常大的文件。
- 如果需要将文本拆分为更小的块，可以在读取文档后使用文本分块器（如 `TokenTextSplitter`）：

```java
List<Document> documents = textReader.get();
List<Document> splitDocuments = TokenTextSplitter.builder().build().apply(this.documents);
```

- 该读取器使用 Spring 的 `Resource` 抽象，允许其从各种来源（类路径、文件系统、URL 等）读取。
- 可以使用 `getCustomMetadata()` 方法为读取器创建的所有文档添加自定义元数据。

### HTML (JSoup) {#_html_jsoup}

`JsoupDocumentReader` 处理 HTML 文档，使用 JSoup 库将其转换为 `Document` 对象列表。

#### 依赖项 {#_dependencies}

使用 Maven 或 Gradle 将依赖项添加到您的项目中。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-jsoup-document-reader</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-jsoup-document-reader'
}
```

:::

#### 示例 {#_example_4}

```java
@Component
class MyHtmlReader {

    private final Resource resource;

    MyHtmlReader(@Value("classpath:/my-page.html") Resource resource) {
        this.resource = resource;
    }

    List<Document> loadHtml() {
        JsoupDocumentReaderConfig config = JsoupDocumentReaderConfig.builder()
            .selector("article p") // 提取 <article> 标签内的段落
            .charset("ISO-8859-1")  // 使用 ISO-8859-1 编码
            .includeLinkUrls(true) // 在元数据中包含链接 URL
            .metadataTags(List.of("author", "date")) // 提取 author 和 date 元标记
            .additionalMetadata("source", "my-page.html") // 添加自定义元数据
            .build();

        JsoupDocumentReader reader = new JsoupDocumentReader(this.resource, config);
        return reader.get();
    }
}
```

`JsoupDocumentReaderConfig` 允许您自定义 `JsoupDocumentReader` 的行为：

- `charset`：指定 HTML 文档的字符编码（默认为 "UTF-8"）。
- `selector`：JSoup CSS 选择器，用于指定从哪些元素中提取文本（默认为 "body"）。
- `separator`：用于连接来自多个选定元素的文本的字符串（默认为 "\n"）。
- `allElements`：若为 `true`，则提取 `<body>` 元素内的所有文本，忽略 `selector`（默认为 `false`）。
- `groupByElement`：若为 `true`，则为与 `selector` 匹配的每个元素创建一个单独的 `Document`（默认为 `false`）。
- `includeLinkUrls`：若为 `true`，则提取绝对链接 URL 并将其添加到元数据中（默认为 `false`）。
- `metadataTags`：要从中提取内容的 `<meta>` 标签名称列表（默认为 `["description", "keywords"]`）。
- `additionalMetadata`：允许您向所有创建的 `Document` 对象添加自定义元数据。

#### 示例文件：my-page.html {#_sample_document_my_page_html}

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My Web Page</title>
    <meta name="description" content="A sample web page for Spring AI">
    <meta name="keywords" content="spring, ai, html, example">
    <meta name="author" content="John Doe">
    <meta name="date" content="2024-01-15">
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <header>
        <h1>Welcome to My Page</h1>
    </header>
    <nav>
        <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/about">About</a></li>
        </ul>
    </nav>
    <article>
        <h2>Main Content</h2>
        <p>This is the main content of my web page.</p>
        <p>It contains multiple paragraphs.</p>
        <a href="https://www.example.com">External Link</a>
    </article>
    <footer>
        <p>&copy; 2024 John Doe</p>
    </footer>
</body>
</html>
```

行为：

`JsoupDocumentReader` 处理 HTML 内容，并根据配置创建 `Document` 对象：

- `selector` 决定用于文本提取的元素。
- 如果 `allElements` 为 `true`，`<body>` 内的所有文本都将被提取到单个 `Document` 中。
- 如果 `groupByElement` 为 `true`，与 `selector` 匹配的每个元素都会创建一个单独的 `Document`。
- 如果 `allElements` 和 `groupByElement` 都不为 `true`，则使用 `separator` 连接与 `selector` 匹配的所有元素的文本。
- 文档标题、指定 `<meta>` 标签的内容以及（可选的）链接 URL 将添加到 `Document` 元数据中。
- 用于解析相对链接的基础 URI 将从 URL 资源中提取。

读取器会保留所选元素的文本内容，但会移除其中的所有 HTML 标签。

### Markdown {#_markdown}

`MarkdownDocumentReader` 处理 Markdown 文档，将其转换为 `Document` 对象列表。

#### 依赖项 {#_dependencies_2}

使用 Maven 或 Gradle 将依赖项添加到您的项目中。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-markdown-document-reader</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-markdown-document-reader'
}
```

:::

#### 示例 {#_example_5}

```java
@Component
class MyMarkdownReader {

    private final Resource resource;

    MyMarkdownReader(@Value("classpath:code.md") Resource resource) {
        this.resource = resource;
    }

    List<Document> loadMarkdown() {
        MarkdownDocumentReaderConfig config = MarkdownDocumentReaderConfig.builder()
            .withHorizontalRuleCreateDocument(true)
            .withIncludeCodeBlock(false)
            .withIncludeBlockquote(false)
            .withAdditionalMetadata("filename", "code.md")
            .build();

        MarkdownDocumentReader reader = new MarkdownDocumentReader(this.resource, config);
        return reader.get();
    }
}
```

`MarkdownDocumentReaderConfig` 允许您自定义 MarkdownDocumentReader 的行为：

- `horizontalRuleCreateDocument`：设置为 `true` 时，Markdown 中的水平分割线将创建新的 `Document` 对象。
- `includeCodeBlock`：设置为 `true` 时，代码块将与周围文本包含在同一个 `Document` 中。为 `false` 时，代码块会创建单独的 `Document` 对象。
- `includeBlockquote`：设置为 `true` 时，引用块将与周围文本包含在同一个 `Document` 中。为 `false` 时，引用块会创建单独的 `Document` 对象。
- `additionalMetadata`：允许您向所有创建的 `Document` 对象添加自定义元数据。

#### 示例文件：code.md {#_sample_document_code_md}

````markdown
This is a Java sample application:

```java
package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}
```

Markdown also provides the possibility to `use inline code formatting throughout` the entire sentence.

---

Another possibility is to set block code without specific highlighting:

```
./mvnw spring-javaformat:apply
```
````

行为：MarkdownDocumentReader 处理 Markdown 内容并根据配置创建 Document 对象：

- 标题成为 Document 对象中的元数据。
- 段落成为 Document 对象的内容。
- 代码块可以拆分为各自独立的 Document 对象，也可以与周围文本包含在一起。
- 引用块可以拆分为各自独立的 Document 对象，也可以与周围文本包含在一起。
- 水平分割线可用于将内容拆分为单独的 Document 对象。

读取器会在 Document 对象的内容中保留内联代码、列表和文本样式等格式。

### PDF 页面 {#_pdf_page}

`PagePdfDocumentReader` 使用 Apache PdfBox 库来解析 PDF 文档。

#### 依赖项 {#_dependencies_3}

使用 Maven 或 Gradle 将依赖项添加到您的项目中。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-pdf-document-reader</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-pdf-document-reader'
}
```

:::

#### 示例 {#_example_6}

```java
@Component
public class MyPagePdfDocumentReader {

	List<Document> getDocsFromPdf() {

		PagePdfDocumentReader pdfReader = new PagePdfDocumentReader("classpath:/sample1.pdf",
				PdfDocumentReaderConfig.builder()
					.withPageTopMargin(0)
					.withPageExtractedTextFormatter(ExtractedTextFormatter.builder()
						.withNumberOfTopTextLinesToDelete(0)
						.build())
					.withPagesPerDocument(1)
					.build());

		return pdfReader.read();
    }

}

```

### PDF 段落 {#_pdf_paragraph}

`ParagraphPdfDocumentReader` 使用 PDF 编目（例如目录 TOC）信息将输入的 PDF 拆分为文本段落，并为每个段落输出一个单独的 `Document`。
注意：并非所有 PDF 文档都包含 PDF 编目。

#### 依赖项 {#_dependencies_4}

使用 Maven 或 Gradle 将依赖项添加到您的项目中。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-pdf-document-reader</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-pdf-document-reader'
}
```

:::

#### 示例 {#_example_7}

```java
@Component
public class MyPagePdfDocumentReader {

	List<Document> getDocsFromPdfWithCatalog() {

        ParagraphPdfDocumentReader pdfReader = new ParagraphPdfDocumentReader("classpath:/sample1.pdf",
                PdfDocumentReaderConfig.builder()
                    .withPageTopMargin(0)
                    .withPageExtractedTextFormatter(ExtractedTextFormatter.builder()
                        .withNumberOfTopTextLinesToDelete(0)
                        .build())
                    .withPagesPerDocument(1)
                    .build());

	    return pdfReader.read();
    }
}
```

### Tika (DOCX, PPTX, HTML…) {#_tika_docx_pptx_html}

`TikaDocumentReader` 使用 Apache Tika 从各种文档格式（如 PDF、DOC/DOCX、PPT/PPTX 和 HTML）中提取文本。有关受支持格式的完整列表，请参阅 [Tika 文档](https://tika.apache.org/3.1.0/formats.html)。

#### 依赖项 {#_dependencies_5}

使用 Maven 或 Gradle 将依赖项添加到您的项目中。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tika-document-reader</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-tika-document-reader'
}
```

:::

#### 示例 {#_example_8}

```java
@Component
class MyTikaDocumentReader {

    private final Resource resource;

    MyTikaDocumentReader(@Value("classpath:/word-sample.docx")
                            Resource resource) {
        this.resource = resource;
    }

    List<Document> loadText() {
        TikaDocumentReader tikaDocumentReader = new TikaDocumentReader(this.resource);
        return tikaDocumentReader.read();
    }
}
```

#### 限制提取的文本 {#_limiting_the_extracted_text}

提取的文本保存在内存中，因此读取器每个文档最多提取 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）个字符，如果文档超出该限制，则抛出 `IllegalStateException`。
这可以防止大型文档耗尽 JVM 堆。

该限制是一个绝对上限，是对 Apache Tika 自身防护措施的补充。
Tika 会拒绝提取文本与其输入不成比例的文档，但该防护是相对于输入大小而言的，因此足够大的输入仍可能扩展为任意数量的文本而不会触发该限制。

传递显式限制以读取更大的文档，或传递 `-1` 完全禁用该限制。
由于提取的文本保存在内存中，因此仅对于来自受信任来源的文档禁用此限制才是安全的。

```java
List<Document> loadText() {
    TikaDocumentReader tikaDocumentReader = new TikaDocumentReader(this.resource, 20_000_000,
            ExtractedTextFormatter.defaults());
    return tikaDocumentReader.read();
}
```

该限制约束的是提取的文本，而不是输入的大小。
当文档来自不受信任的来源时，还应限制输入本身的大小，例如通过上传的 `spring.servlet.multipart.max-file-size` 属性。

## 转换器 {#_transformers}

### TextSplitter {#_textsplitter}

`TextSplitter` 是一个抽象基类，有助于分割文档以适应 AI 模型的上下文窗口。

### TokenTextSplitter {#_tokentextsplitter}

`TokenTextSplitter` 是 `TextSplitter` 的一个实现，它根据 token 数量将文本拆分为块。它支持可配置的编码类型（例如 `CL100K_BASE`、`P50K_BASE`、`O200K_BASE`），默认采用 `CL100K_BASE`。

#### 用法 {#_usage}

##### 基本用法 {#_basic_usage}

```java
@Component
class MyTokenTextSplitter {

    public List<Document> splitDocuments(List<Document> documents) {
        TokenTextSplitter splitter = TokenTextSplitter.builder().build();
        return splitter.apply(documents);
    }

    public List<Document> splitCustomized(List<Document> documents) {
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(1000)
            .withMinChunkSizeChars(400)
            .withMinChunkLengthToEmbed(10)
            .withMaxNumChunks(5000)
            .withKeepSeparator(true)
            .build();
        return splitter.apply(documents);
    }
}
```

##### 自定义编码类型 {#_custom_encoding_type}

您可以配置用于分词（tokenization）的编码类型。这在处理使用不同分词器的模型时非常有用：

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withEncodingType(EncodingType.O200K_BASE)
    .withChunkSize(1000)
    .build();
```

##### 自定义标点符号 {#_custom_punctuation_marks}

您可以自定义用于将文本拆分为具有语义意义的块的标点符号。这对于国际化特别有用：

```java
@Component
class MyInternationalTextSplitter {

    public List<Document> splitChineseText(List<Document> documents) {
        // 使用中文标点符号
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withMinChunkSizeChars(350)
            .withPunctuationMarks(List.of('。', '？', '！', '；'))  // 中文标点
            .build();

        return splitter.apply(documents);
    }

    public List<Document> splitWithCustomMarks(List<Document> documents) {
        // 混合使用英文和其他标点符号
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withPunctuationMarks(List.of('.', '?', '!', '\n', ';', ':', '。'))
            .build();

        return splitter.apply(documents);
    }
}
```

##### 块重叠 (Chunk Overlap) {#_chunk_overlap}

默认情况下，连续的块之间不共享任何文本。
落在块边界上的句子会被分割在两个块之间，两个块都无法完整保留该句子。
设置块重叠可以让每个块以前一个块末尾的最后几个 token 开始：

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withChunkSize(800)
    .withChunkOverlap(100)
    .build();
```

通过重叠，边界附近的文本（例如“set the timeout to 30 seconds”）将完整出现在至少一个块中，以便搜索能够找到它。
重叠部分计入块大小，因此块绝不会超过 `chunkSize`。
共享的 token 在它们出现的每个块中都会被存储并嵌入一次，这会增加存储和嵌入成本。
重叠大小必须大于或等于零，且小于 `chunkSize`。

#### 配置 {#_configuration_2}

使用 `TokenTextSplitter.builder()` 创建实例。所有构造函数已被弃用，推荐使用构建器。

#### 形参 {#_parameters_4}

- `encodingType`：要使用的分词器编码类型（默认：`CL100K_BASE`）。受支持的值包括 `CL100K_BASE`、`P50K_BASE` 和 `O200K_BASE`。
- `chunkSize`：每个文本块的目标大小（按 token 计数，默认：800）。
- `chunkOverlap`：每个块从其前一个块末尾重复的 token 数量（默认：0，无重叠）。
- `minChunkSizeChars`：每个文本块的最小字符数大小（默认：350）。
- `minChunkLengthToEmbed`：要包含的块的最小长度（默认：5）。
- `maxNumChunks`：从文本生成的最大块数（默认：10000）。
- `keepSeparator`：是否在块中保留分隔符（如换行符）（默认：true）。
- `punctuationMarks`：用作拆分句子边界的字符列表（默认：`.`、`?`、`!`、`\n`）。

#### 行为 {#_behavior_4}

`TokenTextSplitter` 按如下方式处理文本内容：

1. 它使用 CL100K_BASE 编码将输入文本编码为 token。
2. 它根据 `chunkSize` 将编码后的文本拆分为块。
3. 对于每个块：

   1. 它将块解码回文本。
   2. **仅当总 token 数量超过块大小时**，它才会尝试在 `minChunkSizeChars` 之后找到合适的断点（使用配置的 `punctuationMarks`）。
   3. 如果找到断点，它会在该断点处截断块。
   4. 它会修剪块，并根据 `keepSeparator` 设置选择性地移除换行符。
   5. 如果生成的块长度大于 `minChunkLengthToEmbed`，则将其添加到输出中。
   6. 下一个块将从当前块结束的位置开始，或者在设置了重叠时提前 `chunkOverlap` 个 token 开始。

4. 此过程持续进行，直到所有 token 都处理完毕或达到 `maxNumChunks`。
5. 如果剩余文本长度大于 `minChunkLengthToEmbed`，则将其作为最后一个块添加。

::: warning
基于标点的拆分仅在 token 数量超过块大小时应用。与块大小完全匹配或小于块大小的文本将作为单个块返回，而不进行基于标点的截断。这可以防止对小型文本进行不必要的拆分。
:::

#### 示例 {#_example_9}

```java
Document doc1 = new Document("This is a long piece of text that needs to be split into smaller chunks for processing.",
        Map.of("source", "example.txt"));
Document doc2 = new Document("Another document with content that will be split based on token count.",
        Map.of("source", "example2.txt"));

TokenTextSplitter splitter = TokenTextSplitter.builder().build();
List<Document> splitDocuments = splitter.apply(List.of(doc1, doc2));

for (Document doc : splitDocuments) {
    System.out.println("Chunk: " + doc.getContent());
    System.out.println("Metadata: " + doc.getMetadata());
}
```

#### 注意事项 {#_notes_3}

- `TokenTextSplitter` 使用来自 `jtokkit` 库的 CL100K_BASE 编码，该编码与较新的 OpenAI 模型兼容。
- 拆分器尝试尽可能在句子边界处打断，以创建具有语义意义的块。
- 来自原始文档的元数据会被保留，并复制到源自该文档的所有块中。
- 如果 `copyContentFormatter` 设置为 `true`（默认行为），原始文档的内容格式化程序（如果已设置）也会复制到派生的块中。
- 该拆分器对于为具有 token 限制的大型语言模型准备文本特别有用，可确保每个块都在模型的处理能力范围内。
- **自定义标点符号**：默认标点符号（`.`、`?`、`!`、`\n`）非常适合英文文本。对于其他语言或专用内容，可以使用构建器的 `withPunctuationMarks()` 方法自定义标点符号。
- **性能考量**：虽然拆分器可以处理任意数量的标点符号，但为了获得最佳性能，建议将列表保持在合理较小的范围内（20 个字符以下），因为每个块都会检查每个标点。
- **可扩展性**：`getLastPunctuationIndex(String)` 方法是 `protected` 的，允许子类重写标点检测逻辑以用于专门用例。
- **小型文本处理**：自 2.0 版本起，小型文本（token 数量等于或低于块大小）不再在标点符号处拆分，从而避免对已符合大小限制的内容进行不必要的碎片化。

### ContentFormatTransformer {#_contentformattransformer}

确保所有文档的内容格式统一。

### KeywordMetadataEnricher {#_keywordmetadataenricher}

`KeywordMetadataEnricher` 是一个 `DocumentTransformer`，它使用生成式 AI 模型从文档内容中提取关键字并将其添加为元数据。

#### 用法 {#_usage_2}

```java
@Component
class MyKeywordEnricher {

    private final ChatModel chatModel;

    MyKeywordEnricher(ChatModel chatModel) {
        this.chatModel = chatModel;
    }

    List<Document> enrichDocuments(List<Document> documents) {
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

        // 或者使用自定义模板
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
               .keywordsTemplate(YOUR_CUSTOM_TEMPLATE)
               .build();

        return enricher.apply(documents);
    }
}
```

#### 构造函数选项 {#_constructor_options_3}

`KeywordMetadataEnricher` 提供了两个构造函数选项：

1. `KeywordMetadataEnricher(ChatModel chatModel, int keywordCount)`：使用默认模板并提取指定数量的关键字。
2. `KeywordMetadataEnricher(ChatModel chatModel, PromptTemplate keywordsTemplate)`：使用自定义模板进行关键字提取。

#### 行为 {#_behavior_5}

`KeywordMetadataEnricher` 按如下方式处理文档：

1. 对于每个输入文档，它使用文档的内容创建一个提示词（prompt）。
2. 它将该提示词发送到提供的 `ChatModel` 以生成关键字。
3. 生成的关键字将以键名 "excerpt_keywords" 添加到文档的元数据中。
4. 返回丰富后的文档。

#### 自定义 {#_customization}

您可以使用默认模板，也可以通过 keywordsTemplate 形参自定义模板。
默认模板为：

```java
\{context_str}. Give %s unique keywords for this document. Format as comma separated. Keywords:
```

其中 `{context_str}` 会替换为文档内容，`%s` 会替换为指定的关键字数量。

#### 示例 {#_example_10}

```java
ChatModel chatModel = // 初始化您的聊天模型
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

// 或者使用自定义模板
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordsTemplate(new PromptTemplate("Extract 5 important keywords from the following text and separate them with commas:\n{context_str}"))
                .build();

Document doc = new Document("This is a document about artificial intelligence and its applications in modern technology.");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc));

Document enrichedDoc = this.enrichedDocs.get(0);
String keywords = (String) this.enrichedDoc.getMetadata().get("excerpt_keywords");
System.out.println("Extracted keywords: " + keywords);
```

#### 注意事项 {#_notes_4}

- `KeywordMetadataEnricher` 需要一个正常工作的 `ChatModel` 来生成关键字。
- 关键字数量必须大于或等于 1。
- 丰富器向每个处理过的文档添加 "excerpt_keywords" 元数据字段。
- 生成的关键字作为逗号分隔的字符串返回。
- 该丰富器对于提高文档可搜索性以及为文档生成标签或类别特别有用。
- 在 Builder 模式中，如果设置了 `keywordsTemplate` 参数，则 `keywordCount` 参数将被忽略。

### SummaryMetadataEnricher {#_summarymetadataenricher}

`SummaryMetadataEnricher` 是一个 `DocumentTransformer`，它使用生成式 AI 模型为文档创建摘要并将其添加为元数据。它可以为当前文档以及相邻文档（上一篇和下一篇）生成摘要。

#### 用法 {#_usage_3}

```java
@Configuration
class EnricherConfig {

    @Bean
    public SummaryMetadataEnricher summaryMetadata(OpenAiChatModel aiClient) {
        return new SummaryMetadataEnricher(aiClient,
            List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));
    }
}

@Component
class MySummaryEnricher {

    private final SummaryMetadataEnricher enricher;

    MySummaryEnricher(SummaryMetadataEnricher enricher) {
        this.enricher = enricher;
    }

    List<Document> enrichDocuments(List<Document> documents) {
        return this.enricher.apply(documents);
    }
}
```

#### 构造函数 {#_constructor}

`SummaryMetadataEnricher` 提供了两个构造函数：

1. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes)`
2. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes, String summaryTemplate, MetadataMode metadataMode)`

#### 形参 {#_parameters_5}

- `chatModel`：用于生成摘要的 AI 模型。
- `summaryTypes`：表示要生成哪些摘要的 `SummaryType` 枚举值列表（PREVIOUS、CURRENT、NEXT）。
- `summaryTemplate`：用于摘要生成的自定义模板（可选）。
- `metadataMode`：指定在生成摘要时如何处理文档元数据（可选）。

#### 行为 {#_behavior_6}

`SummaryMetadataEnricher` 按如下方式处理文档：

1. 对于每个输入文档，它使用文档的内容和指定的摘要模板创建提示词。
2. 它将该提示词发送到提供的 `ChatModel` 以生成摘要。
3. 根据指定的 `summaryTypes`，它向每个文档添加以下元数据：

   - `section_summary`：当前文档的摘要。
   - `prev_section_summary`：上一篇文档的摘要（如果可用且已请求）。
   - `next_section_summary`：下一篇文档的摘要（如果可用且已请求）。

4. 返回丰富后的文档。

#### 自定义 {#_customization_2}

摘要生成提示词可以通过提供自定义 `summaryTemplate` 进行定制。默认模板为：

```java
"""
Here is the content of the section:
{context_str}

Summarize the key topics and entities of the section.

Summary:
"""
```

#### 示例 {#_example_11}

```java
ChatModel chatModel = // 初始化您的聊天模型
SummaryMetadataEnricher enricher = new SummaryMetadataEnricher(chatModel,
    List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));

Document doc1 = new Document("Content of document 1");
Document doc2 = new Document("Content of document 2");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc1, this.doc2));

// 检查丰富后文档的元数据
for (Document doc : enrichedDocs) {
    System.out.println("Current summary: " + doc.getMetadata().get("section_summary"));
    System.out.println("Previous summary: " + doc.getMetadata().get("prev_section_summary"));
    System.out.println("Next summary: " + doc.getMetadata().get("next_section_summary"));
}
```

所提供的示例演示了预期行为：

- 对于包含两个文档的列表，两个文档都会获得 `section_summary`。
- 第一个文档获得 `next_section_summary`，但没有 `prev_section_summary`。
- 第二个文档获得 `prev_section_summary`，但没有 `next_section_summary`。
- 第一个文档的 `section_summary` 与第二个文档的 `prev_section_summary` 相匹配。
- 第一个文档的 `next_section_summary` 与第二个文档的 `section_summary` 相匹配。

#### 注意事项 {#_notes_5}

- `SummaryMetadataEnricher` 需要一个正常工作的 `ChatModel` 来生成摘要。
- 该丰富器可以处理任意大小的文档列表，妥善处理第一个和最后一个文档的边缘情况。
- 该丰富器对于创建上下文感知摘要特别有用，从而能够更好地理解序列中文档之间的关系。
- `MetadataMode` 形参允许控制如何将现有元数据整合到摘要生成过程中。

## Writer {#_writers}

### 文件 {#_file}

`FileDocumentWriter` 是一个 `DocumentWriter` 实现，它将 `Document` 对象列表的内容写入文件。

#### 用法 {#_usage_4}

```java
@Component
class MyDocumentWriter {

    public void writeDocuments(List<Document> documents) {
        FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, false);
        writer.accept(documents);
    }
}
```

#### 构造函数 {#_constructors}

`FileDocumentWriter` 提供了三个构造函数：

1. `FileDocumentWriter(String fileName)`
2. `FileDocumentWriter(String fileName, boolean withDocumentMarkers)`
3. `FileDocumentWriter(String fileName, boolean withDocumentMarkers, MetadataMode metadataMode, boolean append)`

#### 形参 {#_parameters_6}

- `fileName`：要写入文档的文件名。
- `withDocumentMarkers`：是否在输出中包含文档标记（默认：false）。
- `metadataMode`：指定要写入文件的文档内容（默认：MetadataMode.NONE）。
- `append`：如果为 true，数据将写入文件末尾而不是开头（默认：false）。

#### 行为 {#_behavior_7}

`FileDocumentWriter` 按如下方式处理文档：

1. 它为指定的文件名打开一个 FileWriter。
2. 对于输入列表中的每个文档：

   1. 如果 `withDocumentMarkers` 为 true，它会写入包含文档索引和页码的文档标记。
   2. 它根据指定的 `metadataMode` 写入文档的格式化内容。

3. 写入所有文档后关闭文件。

#### 文档标记 {#_document_markers}

当 `withDocumentMarkers` 设置为 true 时，写入器会按以下格式包含每个文档的标记：

```
### Doc: [index], pages:[start_page_number,end_page_number]
```

#### 元数据处理 {#_metadata_handling}

写入器使用两个特定的元数据键：

- `page_number`：表示文档的起始页码。
- `end_page_number`：表示文档的结束页码。

这些在写入文档标记时使用。

#### 示例 {#_example_12}

```java
List<Document> documents = // 初始化您的文档
FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, true);
writer.accept(documents);
```

这会将所有文档写入 "output.txt"，包括文档标记，使用所有可用的元数据，并在文件已存在时追加到文件末尾。

#### 注意事项 {#_notes_6}

- 写入器使用 `FileWriter`，因此它以操作系统的默认字符编码写入文本文件。
- 如果在写入过程中发生错误，将抛出 `RuntimeException`，并将原始异常作为其原因。
- `metadataMode` 形参允许控制如何将现有元数据整合到写入的内容中。
- 该写入器对于调试或创建文档集合的人类可读输出特别有用。

### VectorStore {#_vectorstore}

提供与各种向量存储的集成。
有关完整列表，请参阅 [向量数据库文档](./vectordbs.md)。