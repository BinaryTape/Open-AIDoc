# HTML (JSoup)

`JsoupDocumentReader` 处理 HTML 文档，使用 JSoup 库将其转换为 `Document` 对象列表。

## 依赖项 {#_dependencies}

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

## 示例 {#_example}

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
            .metadataTags(List.of("author", "date")) // 提取 author 和 date meta 标签
            .additionalMetadata("source", "my-page.html") // 添加自定义元数据
            .build();

        JsoupDocumentReader reader = new JsoupDocumentReader(this.resource, config);
        return reader.get();
    }
}
```

`JsoupDocumentReaderConfig` 允许您自定义 `JsoupDocumentReader` 的行为：

- `charset`：指定 HTML 文档的字符编码（默认为 "UTF-8"）。
- `selector`：用于指定从哪些元素中提取文本的 JSoup CSS 选择器（默认为 "body"）。
- `separator`：用于连接多个选定元素中文本的字符串（默认为 "\n"）。
- `allElements`：若为 `true`，则提取 `<body>` 元素中的所有文本，忽略 `selector`（默认为 `false`）。
- `groupByElement`：若为 `true`，则为 `selector` 匹配的每个元素创建一个单独的 `Document`（默认为 `false`）。
- `includeLinkUrls`：若为 `true`，则提取绝对链接 URL 并将其添加到元数据中（默认为 `false`）。
- `metadataTags`：用于从中提取内容的 `<meta>` 标签名称列表（默认为 `["description", "keywords"]`）。
- `additionalMetadata`：允许您向所有创建的 `Document` 对象添加自定义元数据。

## 示例文档：my-page.html {#_sample_document_my_page_html}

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

- `selector` 决定哪些元素用于提取文本。
- 若 `allElements` 为 `true`，则将 `<body>` 内的所有文本提取到一个单独的 `Document` 中。
- 若 `groupByElement` 为 `true`，则与 `selector` 匹配的每个元素都会创建一个单独的 `Document`。
- 若 `allElements` 和 `groupByElement` 均不为 `true`，则使用 `separator` 连接与 `selector` 匹配的所有元素中的文本。
- 文档标题、来自指定 `<meta>` 标签的内容以及（可选）链接 URL 将添加到 `Document` 元数据中。
- 用于解析相对链接的基准 URI 将从 URL 资源中提取。

读取器会保留所选元素的文本内容，但会移除其中的所有 HTML 标签。