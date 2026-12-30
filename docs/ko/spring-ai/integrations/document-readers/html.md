# HTML (JSoup)

`JsoupDocumentReader`는 HTML 문서를 처리하여 JSoup 라이브러리를 통해 `Document` 객체 목록으로 변환합니다.

## 의존성 {#_dependencies}

Maven 또는 Gradle을 사용하여 프로젝트에 의존성을 추가합니다.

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

## 예제 {#_example}

```java
@Component
class MyHtmlReader {

    private final Resource resource;

    MyHtmlReader(@Value("classpath:/my-page.html") Resource resource) {
        this.resource = resource;
    }

    List<Document> loadHtml() {
        JsoupDocumentReaderConfig config = JsoupDocumentReaderConfig.builder()
            .selector("article p") // Extract paragraphs within <article> tags
            .charset("ISO-8859-1")  // Use ISO-8859-1 encoding
            .includeLinkUrls(true) // Include link URLs in metadata
            .metadataTags(List.of("author", "date")) // Extract author and date meta tags
            .additionalMetadata("source", "my-page.html") // Add custom metadata
            .build();

        JsoupDocumentReader reader = new JsoupDocumentReader(this.resource, config);
        return reader.get();
    }
}
```

`JsoupDocumentReaderConfig`를 사용하면 `JsoupDocumentReader`의 동작을 커스터마이즈할 수 있습니다.

- `charset`: HTML 문서의 문자 인코딩을 지정합니다 (기본값: "UTF-8").
- `selector`: 텍스트를 추출할 요소를 지정하는 JSoup CSS 선택자입니다 (기본값: "body").
- `separator`: 선택된 여러 요소의 텍스트를 결합할 때 사용할 문자열입니다 (기본값: "\n").
- `allElements`: `true`인 경우, `selector`를 무시하고 `<body>` 요소의 모든 텍스트를 추출합니다 (기본값: `false`).
- `groupByElement`: `true`인 경우, `selector`와 일치하는 각 요소마다 별도의 `Document`를 생성합니다 (기본값: `false`).
- `includeLinkUrls`: `true`인 경우, 절대 링크 URL을 추출하여 메타데이터에 추가합니다 (기본값: `false`).
- `metadataTags`: 콘텐츠를 추출할 `<meta>` 태그 이름 목록입니다 (기본값: `["description", "keywords"]`).
- `additionalMetadata`: 생성된 모든 `Document` 객체에 커스텀 메타데이터를 추가할 수 있도록 합니다.

## 샘플 문서: my-page.html {#_sample_document_my_page_html}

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

동작 방식:

`JsoupDocumentReader`는 HTML 콘텐츠를 처리하고 설정에 따라 `Document` 객체를 생성합니다.

- `selector`는 텍스트 추출에 사용될 요소를 결정합니다.
- `allElements`가 `true`이면, `<body>` 내의 모든 텍스트가 단일 `Document`로 추출됩니다.
- `groupByElement`가 `true`이면, `selector`와 일치하는 각 요소가 개별 `Document`를 생성합니다.
- `allElements`와 `groupByElement`가 모두 `true`가 아닌 경우, `selector`와 일치하는 모든 요소의 텍스트가 `separator`를 사용하여 결합됩니다.
- 문서 제목, 지정된 `<meta>` 태그의 콘텐츠, 그리고 (선택적으로) 링크 URL이 `Document` 메타데이터에 추가됩니다.
- 상대 링크를 확인(resolve)하기 위한 기본 URI(base URI)는 URL 리소스에서 추출됩니다.

리더는 선택된 요소의 텍스트 콘텐츠를 보존하지만, 그 안에 포함된 모든 HTML 태그는 제거합니다.