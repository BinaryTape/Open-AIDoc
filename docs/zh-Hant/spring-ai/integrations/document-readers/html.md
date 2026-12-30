# HTML (JSoup)

`JsoupDocumentReader` 處理 HTML 文件，並使用 JSoup 程式庫將其轉換為 `Document` 物件清單。

## 相依性 {#_dependencies}

使用 Maven 或 Gradle 將相依性新增至您的專案中。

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

## 範例 {#_example}

```java
@Component
class MyHtmlReader {

    private final Resource resource;

    MyHtmlReader(@Value("classpath:/my-page.html") Resource resource) {
        this.resource = resource;
    }

    List<Document> loadHtml() {
        JsoupDocumentReaderConfig config = JsoupDocumentReaderConfig.builder()
            .selector("article p") // 擷取 <article> 標籤內的段落
            .charset("ISO-8859-1")  // 使用 ISO-8859-1 編碼
            .includeLinkUrls(true) // 在元資料中包含連結 URL
            .metadataTags(List.of("author", "date")) // 擷取 author 與 date meta 標籤
            .additionalMetadata("source", "my-page.html") // 新增自訂元資料
            .build();

        JsoupDocumentReader reader = new JsoupDocumentReader(this.resource, config);
        return reader.get();
    }
}
```

`JsoupDocumentReaderConfig` 允許您自訂 `JsoupDocumentReader` 的行為：

- `charset`：指定 HTML 文件的字元編碼（預設為 "UTF-8"）。
- `selector`：JSoup CSS 選擇器，用來指定要從哪些元素擷取文字（預設為 "body"）。
- `separator`：用來連接多個所選元素文字的字串（預設為 "\n"）。
- `allElements`：若為 `true`，則擷取 `<body>` 元素中的所有文字，忽略 `selector`（預設為 `false`）。
- `groupByElement`：若為 `true`，則為 `selector` 配對到的每個元素建立個別的 `Document`（預設為 `false`）。
- `includeLinkUrls`：若為 `true`，則擷取絕對連結 URL 並將其新增至元資料中（預設為 `false`）。
- `metadataTags`：要從中擷取內容的 `<meta>` 標籤名稱清單（預設為 `["description", "keywords"]`）。
- `additionalMetadata`：允許您為所有建立的 `Document` 物件新增自訂元資料。

## 範例文件：my-page.html {#_sample_document_my_page_html}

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

行為：

`JsoupDocumentReader` 會根據配置處理 HTML 內容並建立 `Document` 物件：

- `selector` 決定要使用哪些元素進行文字擷取。
- 若 `allElements` 為 `true`，則 `<body>` 內的所有文字都會被擷取至單一 `Document` 中。
- 若 `groupByElement` 為 `true`，則與 `selector` 配對的每個元素都會建立個別的 `Document`。
- 若 `allElements` 與 `groupByElement` 皆不為 `true`，則會使用 `separator` 連接所有與 `selector` 配對的元素文字。
- 文件標題、來自指定 `<meta>` 標籤的內容，以及（可選的）連結 URL 都會被新增至 `Document` 元資料中。
- 用來解析相對連結的基準 URI（base URI）將從 URL 資源中擷取。

讀取器會保留所選元素的文字內容，但會移除其中的任何 HTML 標籤。