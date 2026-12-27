# HTML (JSoup)

`JsoupDocumentReader` は HTML ドキュメントを処理し、JSoup ライブラリを使用して `Document` オブジェクトのリストに変換します。

## 依存関係 {#_dependencies}

Maven または Gradle を使用してプロジェクトに依存関係を追加します。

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

## 例 {#_example}

```java
@Component
class MyHtmlReader {

    private final Resource resource;

    MyHtmlReader(@Value("classpath:/my-page.html") Resource resource) {
        this.resource = resource;
    }

    List<Document> loadHtml() {
        JsoupDocumentReaderConfig config = JsoupDocumentReaderConfig.builder()
            .selector("article p") // <article> タグ内の段落を抽出
            .charset("ISO-8859-1")  // ISO-8859-1 エンコーディングを使用
            .includeLinkUrls(true) // メタデータにリンク URL を含める
            .metadataTags(List.of("author", "date")) // author および date メタタグを抽出
            .additionalMetadata("source", "my-page.html") // カスタムメタデータを追加
            .build();

        JsoupDocumentReader reader = new JsoupDocumentReader(this.resource, config);
        return reader.get();
    }
}
```

`JsoupDocumentReaderConfig` を使用すると、`JsoupDocumentReader` の動作をカスタマイズできます。

- `charset`: HTML ドキュメントの文字エンコーディングを指定します（デフォルトは "UTF-8"）。
- `selector`: テキストを抽出する要素を指定するための JSoup CSS セレクター（デフォルトは "body"）。
- `separator`: 選択された複数の要素からテキストを結合する際に使用される文字列（デフォルトは "\n"）。
- `allElements`: `true` の場合、`selector` を無視して `<body>` 要素からすべてのテキストを抽出します（デフォルトは `false`）。
- `groupByElement`: `true` の場合、`selector` に一致する要素ごとに個別の `Document` を作成します（デフォルトは `false`）。
- `includeLinkUrls`: `true` の場合、絶対リンク URL を抽出してメタデータに追加します（デフォルトは `false`）。
- `metadataTags`: コンテンツを抽出する `<meta>` タグ名のリスト（デフォルトは `["description", "keywords"]`）。
- `additionalMetadata`: 作成されたすべての `Document` オブジェクトにカスタムメタデータを追加できます。

## サンプルドキュメント: my-page.html {#_sample_document_my_page_html}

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

動作:

`JsoupDocumentReader` は HTML コンテンツを処理し、設定に基づいて `Document` オブジェクトを作成します。

- `selector` は、テキスト抽出に使用する要素を決定します。
- `allElements` が `true` の場合、`<body>` 内のすべてのテキストが単一の `Document` に抽出されます。
- `groupByElement` が `true` の場合、`selector` に一致する各要素に対して個別の `Document` が作成されます。
- `allElements` と `groupByElement` のいずれも `true` でない場合、`selector` に一致するすべての要素のテキストが `separator` を使用して結合されます。
- ドキュメントのタイトル、指定された `<meta>` タグのコンテンツ、および（オプションで）リンク URL が `Document` のメタデータに追加されます。
- 相対リンクを解決するためのベース URI は、URL リソースから抽出されます。

リーダーは選択された要素のテキストコンテンツを保持しますが、その内部に含まれるすべての HTML タグは削除されます。