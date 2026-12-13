# ETL 파이프라인

ETL(Extract, Transform, and Load) 프레임워크는 검색 증강 생성(Retrieval Augmented Generation, RAG) 유스케이스에서 데이터 처리의 근간 역할을 합니다.

ETL 파이프라인은 원시 데이터 소스에서 구조화된 벡터 저장소(vector store)로의 흐름을 조율하여, AI 모델이 검색하기에 최적화된 형식으로 데이터를 유지하도록 보장합니다.

RAG 유스케이스는 대규모 데이터 세트에서 관련 정보를 검색하여 생성 모델의 역량을 강화하고, 생성된 결과물의 품질과 관련성을 높이는 데 목적이 있습니다.

## API 개요 {#_api_overview}

ETL 파이프라인은 `Document` 인스턴스를 생성, 변환 및 저장합니다.

![Spring AI Message API](/spring-ai/spring-ai-document1-api.jpg)

`Document` 클래스는 텍스트, 메타데이터 및 이미지, 오디오, 비디오와 같은 추가 미디어 유형(선택 사항)을 포함합니다.

ETL 파이프라인의 세 가지 주요 컴포넌트는 다음과 같습니다.

- `Supplier<List<Document>>`를 구현하는 `DocumentReader`
- `Function<List<Document>, List<Document>>`를 구현하는 `DocumentTransformer`
- `Consumer<List<Document>>`를 구현하는 `DocumentWriter`

`Document` 클래스의 콘텐츠는 `DocumentReader`를 통해 PDF, 텍스트 파일 및 기타 문서 유형으로부터 생성됩니다.

간단한 ETL 파이프라인을 구축하려면 각 유형의 인스턴스를 함께 연결하면 됩니다.

![etl pipeline](/spring-ai/etl-pipeline.jpg)

이 세 가지 ETL 유형의 인스턴스가 다음과 같이 준비되어 있다고 가정해 보겠습니다.

- `DocumentReader` 구현체인 `PagePdfDocumentReader`
- `DocumentTransformer` 구현체인 `TokenTextSplitter`
- `DocumentWriter` 구현체인 `VectorStore`

검색 증강 생성(RAG) 패턴에서 사용할 수 있도록 벡터 데이터베이스에 데이터를 적재하는 기본 작업을 수행하려면 자바 함수형 스타일 구문으로 다음 코드를 사용합니다.

```java
vectorStore.accept(tokenTextSplitter.apply(pdfReader.get()));
```

또는 해당 도메인의 표현에 더 자연스러운 메서드 이름을 사용할 수도 있습니다.

```java
vectorStore.write(tokenTextSplitter.split(pdfReader.read()));
```

## ETL 인터페이스 {#_etl_interfaces}

ETL 파이프라인은 다음 인터페이스 및 구현체로 구성됩니다.
자세한 ETL 클래스 다이어그램은 [ETL 클래스 다이어그램](#etl-class-diagram) 섹션을 참조하세요.

### DocumentReader {#_documentreader}

다양한 소스로부터 문서를 가져오는 소스를 제공합니다.

```java
public interface DocumentReader extends Supplier<List<Document>> {

    default List<Document> read() {
		return get();
	}
}
```

### DocumentTransformer {#_documenttransformer}

처리 워크플로의 일부로 문서 배치를 변환합니다.

```java
public interface DocumentTransformer extends Function<List<Document>, List<Document>> {

    default List<Document> transform(List<Document> transform) {
		return apply(transform);
	}
}
```

### DocumentWriter {#_documentwriter}

ETL 프로세스의 마지막 단계를 관리하며, 저장을 위한 문서를 준비합니다.

```java
public interface DocumentWriter extends Consumer<List<Document>> {

    default void write(List<Document> documents) {
		accept(documents);
	}
}
```

### ETL 클래스 다이어그램 {#etl-class-diagram}

다음 클래스 다이어그램은 ETL 인터페이스와 구현체를 보여줍니다.

![etl class diagram](/spring-ai/etl-class-diagram.jpg)

## DocumentReader {#_documentreaders}

::: warning
아래에 설명된 대부분의 `DocumentReader` 및 `DocumentWriter` 구현체는 `Resource` 또는 리소스 패턴을 사용하여 구성되며 내부적으로 스토리지 접근을 위해 `DefaultResourceLoader` 또는 그 변형을 사용합니다. 사용자가 직접 제공한 URL을 사용하여 이러한 인스턴스를 구성하면 보안상 문제가 발생할 수 있으므로 주의해야 합니다.
:::

### JSON {#_json}

`JsonReader`는 JSON 문서를 처리하여 `Document` 객체 목록으로 변환합니다.

#### 예제 {#_example}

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

#### 생성자 옵션 {#_constructor_options}

`JsonReader`는 몇 가지 생성자 옵션을 제공합니다.

1. `JsonReader(Resource resource)`
2. `JsonReader(Resource resource, String… jsonKeysToUse)`
3. `JsonReader(Resource resource, JsonMetadataGenerator jsonMetadataGenerator, String… jsonKeysToUse)`

#### 파라미터 {#_parameters}

- `resource`: JSON 파일을 가리키는 스프링 `Resource` 객체입니다.
- `jsonKeysToUse`: 결과 `Document` 객체에서 텍스트 콘텐츠로 사용될 JSON의 키 배열입니다.
- `jsonMetadataGenerator`: 각 `Document`의 메타데이터를 생성하기 위한 선택적 `JsonMetadataGenerator`입니다.

#### 동작 방식 {#_behavior}

`JsonReader`는 JSON 콘텐츠를 다음과 같이 처리합니다.

- JSON 배열과 단일 JSON 객체를 모두 처리할 수 있습니다.
- 각 JSON 객체(배열 내 객체 또는 단일 객체)에 대해:

  - 지정된 `jsonKeysToUse`를 기반으로 콘텐츠를 추출합니다.
  - 키를 지정하지 않으면 JSON 객체 전체를 콘텐츠로 사용합니다.
  - 제공된 `JsonMetadataGenerator`를 사용하여 메타데이터를 생성합니다(제공되지 않은 경우 빈 메타데이터 생성).
  - 추출된 콘텐츠와 메타데이터로 `Document` 객체를 생성합니다.

#### JSON Pointer 사용 {#_using_json_pointers}

`JsonReader`는 이제 JSON Pointer를 사용하여 JSON 문서의 특정 부분을 조회하는 기능을 지원합니다. 이 기능을 사용하면 복잡한 JSON 구조에서 중첩된 데이터를 쉽게 추출할 수 있습니다.

##### `get(String pointer)` 메서드 {#_the_getstring_pointer_method}

```java
public List<Document> get(String pointer)
```

이 메서드를 사용하면 JSON Pointer를 사용하여 JSON 문서의 특정 부분을 가져올 수 있습니다.

###### 파라미터 {#_parameters_2}

- `pointer`: JSON 구조 내에서 원하는 요소를 찾기 위한 JSON Pointer 문자열(RFC 6901에 정의됨)입니다.

###### 반환값 {#_return_value}

- 포인터로 찾은 JSON 요소에서 파싱된 문서가 포함된 `List<Document>`를 반환합니다.

###### 동작 방식 {#_behavior_2}

- 이 메서드는 제공된 JSON Pointer를 사용하여 JSON 구조의 특정 위치로 이동합니다.
- 포인터가 유효하고 기존 요소를 가리키는 경우:

  - JSON 객체의 경우: 단일 Document를 포함하는 목록을 반환합니다.
  - JSON 배열의 경우: 배열의 각 요소에 대해 하나씩 매핑된 Documents 목록을 반환합니다.

- 포인터가 유효하지 않거나 존재하지 않는 요소를 가리키는 경우 `IllegalArgumentException`을 던집니다.

###### 예제 {#_example_2}

```java
JsonReader jsonReader = new JsonReader(resource, "description");
List<Document> documents = this.jsonReader.get("/store/books/0");
```

#### JSON 구조 예시 {#_example_json_structure}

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

이 예제에서 `JsonReader`가 `jsonKeysToUse`로 `"description"`을 사용하도록 구성된 경우, 배열에 있는 각 자전거의 "description" 필드 값을 콘텐츠로 하는 `Document` 객체를 생성합니다.

#### 참고 사항 {#_notes}

- `JsonReader`는 JSON 파싱을 위해 Jackson을 사용합니다.
- 배열에 대해 스트리밍 방식을 사용하여 대용량 JSON 파일을 효율적으로 처리할 수 있습니다.
- `jsonKeysToUse`에 여러 키를 지정하면 콘텐츠는 해당 키의 값들이 연결(concatenation)된 문자열이 됩니다.
- 리더는 유연하며 `jsonKeysToUse` 및 `JsonMetadataGenerator`를 커스터마이징하여 다양한 JSON 구조에 맞출 수 있습니다.

### 텍스트 {#_text}

`TextReader`는 일반 텍스트 문서를 처리하여 `Document` 객체 목록으로 변환합니다.

#### 예제 {#_example_3}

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

#### 생성자 옵션 {#_constructor_options_2}

`TextReader`는 두 가지 생성자 옵션을 제공합니다.

1. `TextReader(String resourceUrl)`
2. `TextReader(Resource resource)`

#### 파라미터 {#_parameters_3}

- `resourceUrl`: 읽을 리소스의 URL을 나타내는 문자열입니다.
- `resource`: 텍스트 파일을 가리키는 스프링 `Resource` 객체입니다.

#### 설정 {#_configuration}

- `setCharset(Charset charset)`: 텍스트 파일을 읽을 때 사용할 문자 집합을 설정합니다. 기본값은 UTF-8입니다.
- `getCustomMetadata()`: 문서에 커스텀 메타데이터를 추가할 수 있는 변경 가능한 맵을 반환합니다.

#### 동작 방식 {#_behavior_3}

`TextReader`는 텍스트 콘텐츠를 다음과 같이 처리합니다.

- 텍스트 파일의 전체 내용을 단일 `Document` 객체로 읽어옵니다.
- 파일의 내용이 `Document`의 콘텐츠가 됩니다.
- 메타데이터가 `Document`에 자동으로 추가됩니다:

  - `charset`: 파일을 읽는 데 사용된 문자 집합(기본값: "UTF-8").
  - `source`: 소스 텍스트 파일의 파일명.

- `getCustomMetadata()`를 통해 추가된 커스텀 메타데이터는 `Document`에 포함됩니다.

#### 참고 사항 {#_notes_2}

- `TextReader`는 전체 파일 내용을 메모리로 읽어들이므로 초대용량 파일에는 적합하지 않을 수 있습니다.
- 텍스트를 더 작은 청크로 분할해야 하는 경우 문서를 읽은 후 `TokenTextSplitter`와 같은 텍스트 분할기를 사용할 수 있습니다:

```java
List<Document> documents = textReader.get();
List<Document> splitDocuments = TokenTextSplitter.builder().build().apply(this.documents);
```

- 리더는 스프링의 `Resource` 추상화를 사용하므로 다양한 소스(클래스패스, 파일 시스템, URL 등)로부터 읽어올 수 있습니다.
- `getCustomMetadata()` 메서드를 사용하여 리더가 생성한 모든 문서에 커스텀 메타데이터를 추가할 수 있습니다.

### HTML (JSoup) {#_html_jsoup}

`JsoupDocumentReader`는 JSoup 라이브러리를 사용하여 HTML 문서를 처리하고 `Document` 객체 목록으로 변환합니다.

#### 의존성 {#_dependencies}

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

#### 예제 {#_example_4}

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

`JsoupDocumentReaderConfig`를 사용하면 `JsoupDocumentReader`의 동작을 커스터마이징할 수 있습니다:

- `charset`: HTML 문서의 문자 인코딩을 지정합니다(기본값: "UTF-8").
- `selector`: 텍스트를 추출할 요소를 지정하는 JSoup CSS 셀렉터입니다(기본값: "body").
- `separator`: 선택된 여러 요소의 텍스트를 결합할 때 사용할 문자열입니다(기본값: "\n").
- `allElements`: `true`인 경우 `selector`를 무시하고 `<body>` 요소의 모든 텍스트를 추출합니다(기본값: `false`).
- `groupByElement`: `true`인 경우 `selector`와 일치하는 각 요소에 대해 별도의 `Document`를 생성합니다(기본값: `false`).
- `includeLinkUrls`: `true`인 경우 절대 링크 URL을 추출하여 메타데이터에 추가합니다(기본값: `false`).
- `metadataTags`: 내용을 추출할 `<meta>` 태그 이름 목록입니다(기본값: `["description", "keywords"]`).
- `additionalMetadata`: 생성된 모든 `Document` 객체에 커스텀 메타데이터를 추가할 수 있습니다.

#### 샘플 문서: my-page.html {#_sample_document_my_page_html}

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

`JsoupDocumentReader`는 HTML 콘텐츠를 처리하고 설정에 따라 `Document` 객체를 생성합니다:

- `selector`는 텍스트 추출에 사용될 요소를 결정합니다.
- `allElements`가 `true`이면 `<body>` 내의 모든 텍스트가 단일 `Document`로 추출됩니다.
- `groupByElement`가 `true`이면 `selector`와 일치하는 각 요소마다 별도의 `Document`가 생성됩니다.
- `allElements`와 `groupByElement`가 모두 `true`가 아니면 `selector`와 일치하는 모든 요소의 텍스트가 `separator`를 사용하여 결합됩니다.
- 문서 제목, 지정된 `<meta>` 태그의 콘텐츠, (선택적으로) 링크 URL이 `Document` 메타데이터에 추가됩니다.
- 상대 링크를 확인하기 위한 기본 URI(Base URI)는 URL 리소스에서 추출됩니다.

리더는 선택된 요소의 텍스트 내용을 유지하지만 내부의 모든 HTML 태그는 제거합니다.

### 마크다운 {#_markdown}

`MarkdownDocumentReader`는 마크다운 문서를 처리하여 `Document` 객체 목록으로 변환합니다.

#### 의존성 {#_dependencies_2}

Maven 또는 Gradle을 사용하여 프로젝트에 의존성을 추가합니다.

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

#### 예제 {#_example_5}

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

`MarkdownDocumentReaderConfig`를 사용하면 MarkdownDocumentReader의 동작을 커스터마이징할 수 있습니다:

- `horizontalRuleCreateDocument`: `true`로 설정하면 마크다운의 가로 구분선(horizontal rule)을 만날 때 새로운 `Document` 객체를 생성합니다.
- `includeCodeBlock`: `true`로 설정하면 코드 블록이 주변 텍스트와 동일한 `Document`에 포함됩니다. `false`인 경우 코드 블록은 별도의 `Document` 객체로 생성됩니다.
- `includeBlockquote`: `true`로 설정하면 인용문(blockquote)이 주변 텍스트와 동일한 `Document`에 포함됩니다. `false`인 경우 인용문은 별도의 `Document` 객체로 생성됩니다.
- `additionalMetadata`: 생성된 모든 `Document` 객체에 커스텀 메타데이터를 추가할 수 있습니다.

#### 샘플 문서: code.md {#_sample_document_code_md}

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

동작 방식: MarkdownDocumentReader는 마크다운 콘텐츠를 처리하고 설정에 따라 Document 객체를 생성합니다:

- 헤더는 Document 객체의 메타데이터가 됩니다.
- 단락(Paragraph)은 Document 객체의 콘텐츠가 됩니다.
- 코드 블록은 별도의 Document 객체로 분리하거나 주변 텍스트와 함께 포함할 수 있습니다.
- 인용문은 별도의 Document 객체로 분리하거나 주변 텍스트와 함께 포함할 수 있습니다.
- 가로 구분선을 사용하여 콘텐츠를 별도의 Document 객체로 분할할 수 있습니다.

리더는 Document 객체의 콘텐츠 내에서 인라인 코드, 목록, 텍스트 스타일과 같은 서식을 유지합니다.

### PDF 페이지 {#_pdf_page}

`PagePdfDocumentReader`는 Apache PdfBox 라이브러리를 사용하여 PDF 문서를 파싱합니다.

#### 의존성 {#_dependencies_3}

Maven 또는 Gradle을 사용하여 프로젝트에 의존성을 추가합니다.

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

#### 예제 {#_example_6}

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

### PDF 단락 {#_pdf_paragraph}

`ParagraphPdfDocumentReader`는 PDF 카탈로그(예: 목차/TOC) 정보를 사용하여 입력 PDF를 텍스트 단락으로 분할하고 단락당 하나의 `Document`를 출력합니다.
참고: 모든 PDF 문서에 PDF 카탈로그가 포함되어 있는 것은 아닙니다.

#### 의존성 {#_dependencies_4}

Maven 또는 Gradle을 사용하여 프로젝트에 의존성을 추가합니다.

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

#### 예제 {#_example_7}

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

`TikaDocumentReader`는 Apache Tika를 사용하여 PDF, DOC/DOCX, PPT/PPTX, HTML과 같은 다양한 문서 형식에서 텍스트를 추출합니다. 지원되는 전체 형식 목록은 [Tika 문서](https://tika.apache.org/3.1.0/formats.html)를 참조하세요.

#### 의존성 {#_dependencies_5}

Maven 또는 Gradle을 사용하여 프로젝트에 의존성을 추가합니다.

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

#### 예제 {#_example_8}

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

#### 추출되는 텍스트 제한하기 {#_limiting_the_extracted_text}

추출된 텍스트는 메모리에 보관되므로 리더는 문서당 최대 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS` (10,000,000) 자까지만 추출하며 문서가 해당 제한을 초과하면 `IllegalStateException`을 발생시킵니다.
이를 통해 대용량 문서로 인해 JVM 힙이 고갈되는 것을 방지합니다.

이 제한은 절대적인 상한선이며, Apache Tika 자체가 적용하는 보호 장치를 보완합니다.
Tika는 추출된 텍스트가 입력 크기에 비해 지나치게 비례하지 않는 문서를 거부하지만, 이 보호 장치는 입력 크기에 비례하므로 충분히 큰 입력은 해당 제한에 걸리지 않고도 임의의 양의 텍스트로 확장될 수 있습니다.

더 큰 문서를 읽으려면 명시적인 제한 값을 전달하거나, 제한을 완전히 비활성화하려면 `-1`을 전달하세요.
추출된 텍스트는 메모리에 유지되므로 제한을 비활성화하는 것은 신뢰할 수 있는 소스의 문서에 대해서만 안전합니다.

```java
List<Document> loadText() {
    TikaDocumentReader tikaDocumentReader = new TikaDocumentReader(this.resource, 20_000_000,
            ExtractedTextFormatter.defaults());
    return tikaDocumentReader.read();
}
```

이 제한은 입력 크기가 아니라 추출된 텍스트의 크기를 제한합니다.
신뢰할 수 없는 소스에서 온 문서인 경우 업로드에 대한 `spring.servlet.multipart.max-file-size` 속성 등을 사용하여 입력 자체의 크기도 제한해야 합니다.

## Transformer {#_transformers}

### TextSplitter {#_textsplitter}

`TextSplitter`는 AI 모델의 컨텍스트 윈도우에 맞게 문서를 분할하는 데 도움을 주는 추상 베이스 클래스입니다.

### TokenTextSplitter {#_tokentextsplitter}

`TokenTextSplitter`는 토큰 수를 기반으로 텍스트를 청크 단위로 분할하는 `TextSplitter` 구현체입니다. 구성 가능한 인코딩 유형(예: `CL100K_BASE`, `P50K_BASE`, `O200K_BASE`)을 지원하며 기본값은 `CL100K_BASE`입니다.

#### 사용법 {#_usage}

##### 기본 사용법 {#_basic_usage}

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

##### 커스텀 인코딩 유형 {#_custom_encoding_type}

토큰화에 사용되는 인코딩 유형을 설정할 수 있습니다. 이는 서로 다른 토크나이저를 사용하는 모델을 다룰 때 유용합니다:

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withEncodingType(EncodingType.O200K_BASE)
    .withChunkSize(1000)
    .build();
```

##### 커스텀 문장 부호 {#_custom_punctuation_marks}

의미론적으로 유의미한 청크로 텍스트를 분할하는 데 사용되는 문장 부호를 커스터마이징할 수 있습니다. 이는 국제화(i18n) 작업에 특히 유용합니다:

```java
@Component
class MyInternationalTextSplitter {

    public List<Document> splitChineseText(List<Document> documents) {
        // Use Chinese punctuation marks
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withMinChunkSizeChars(350)
            .withPunctuationMarks(List.of('。', '？', '！', '；'))  // Chinese punctuation
            .build();

        return splitter.apply(documents);
    }

    public List<Document> splitWithCustomMarks(List<Document> documents) {
        // Mix of English and other punctuation marks
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withPunctuationMarks(List.of('.', '?', '!', '\n', ';', ':', '。'))
            .build();

        return splitter.apply(documents);
    }
}
```

##### 청크 오버랩 (Chunk Overlap) {#_chunk_overlap}

기본적으로 연속된 청크는 텍스트를 공유하지 않습니다.
따라서 청크 경계에 걸친 문장은 두 청크로 나뉘게 되며 어느 청크에도 온전한 형태로 포함되지 않습니다.
각 청크가 이전 청크의 마지막 토큰들로 시작하도록 청크 오버랩을 설정할 수 있습니다:

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withChunkSize(800)
    .withChunkOverlap(100)
    .build();
```

오버랩을 사용하면 경계 부근의 텍스트(예: "set the timeout to 30 seconds")가 적어도 하나의 청크에 온전하게 나타나므로 검색을 통해 찾을 수 있습니다.
오버랩은 청크 크기에 포함되므로 청크는 절대로 `chunkSize`보다 커지지 않습니다.
공유된 토큰은 나타나는 청크마다 한 번씩 저장되고 임베딩되므로 저장 공간과 임베딩 비용이 증가합니다.
오버랩은 0 이상이어야 하며 `chunkSize`보다 작아야 합니다.

#### 설정 {#_configuration_2}

인스턴스를 생성할 때는 `TokenTextSplitter.builder()`를 사용하세요. 모든 생성자는 빌더를 사용하는 방식으로 변경되면서 deprecated되었습니다.

#### 파라미터 {#_parameters_4}

- `encodingType`: 사용할 토크나이저 인코딩 유형입니다(기본값: `CL100K_BASE`). 지원되는 값에는 `CL100K_BASE`, `P50K_BASE`, `O200K_BASE`가 있습니다.
- `chunkSize`: 각 텍스트 청크의 목표 크기(토큰 단위)입니다(기본값: 800).
- `chunkOverlap`: 각 청크가 이전 청크의 끝에서부터 반복할 토큰 수입니다(기본값: 0, 오버랩 없음).
- `minChunkSizeChars`: 각 텍스트 청크의 최소 크기(문자 단위)입니다(기본값: 350).
- `minChunkLengthToEmbed`: 포함될 청크의 최소 길이입니다(기본값: 5).
- `maxNumChunks`: 텍스트에서 생성할 청크의 최대 개수입니다(기본값: 10000).
- `keepSeparator`: 청크 내에 구분 기호(예: 줄바꿈)를 유지할지 여부입니다(기본값: true).
- `punctuationMarks`: 분할을 위한 문장 경계로 사용할 문자 목록입니다(기본값: `.`, `?`, `!`, `\n`).

#### 동작 방식 {#_behavior_4}

`TokenTextSplitter`는 텍스트 콘텐츠를 다음과 같이 처리합니다:

1. CL100K_BASE 인코딩을 사용하여 입력 텍스트를 토큰으로 인코딩합니다.
2. `chunkSize`를 기준으로 인코딩된 텍스트를 청크로 분할합니다.
3. 각 청크에 대해:

   1. 청크를 다시 텍스트로 디코딩합니다.
   2. **총 토큰 수가 청크 크기를 초과하는 경우에만**, `minChunkSizeChars` 이후 적절한 분할 지점(설정된 `punctuationMarks` 사용)을 찾으려고 시도합니다.
   3. 분할 지점을 찾으면 해당 지점에서 청크를 자릅니다.
   4. 청크의 공백을 다듬고(trim), `keepSeparator` 설정에 따라 줄바꿈 문자를 선택적으로 제거합니다.
   5. 결과 청크가 `minChunkLengthToEmbed`보다 길면 출력 목록에 추가합니다.
   6. 다음 청크는 이전 청크가 끝난 지점에서 시작하거나, 오버랩이 설정된 경우 `chunkOverlap` 토큰만큼 앞선 위치에서 시작합니다.

4. 모든 토큰이 처리되거나 `maxNumChunks`에 도달할 때까지 이 과정이 계속됩니다.
5. 남은 텍스트가 `minChunkLengthToEmbed`보다 긴 경우 마지막 청크로 추가됩니다.

::: warning
문장 부호 기반 분할은 토큰 수가 청크 크기를 초과할 때만 적용됩니다. 청크 크기와 정확히 일치하거나 더 작은 텍스트는 문장 부호 기반 절단 없이 단일 청크로 반환됩니다. 이렇게 하면 짧은 텍스트가 불필요하게 분할되는 것을 방지할 수 있습니다.
:::

#### 예제 {#_example_9}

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

#### 참고 사항 {#_notes_3}

- `TokenTextSplitter`는 최신 OpenAI 모델과 호환되는 `jtokkit` 라이브러리의 CL100K_BASE 인코딩을 사용합니다.
- 분할기는 가능한 경우 문장 경계에서 끊어 의미론적으로 유의미한 청크를 생성하려고 시도합니다.
- 원본 문서의 메타데이터는 보존되어 해당 문서에서 파생된 모든 청크에 복사됩니다.
- `copyContentFormatter`가 `true`(기본 동작)로 설정된 경우 원본 문서의 콘텐츠 포매터(설정된 경우)도 파생된 청크에 복사됩니다.
- 이 분할기는 토큰 제한이 있는 대규모 언어 모델(LLM)용 텍스트를 준비할 때 특히 유용하며 각 청크가 모델의 처리 용량 내에 있도록 보장합니다.
- **커스텀 문장 부호**: 기본 문장 부호(`.`, `?`, `!`, `\n`)는 영어 텍스트에 적합합니다. 다른 언어나 특수한 콘텐츠의 경우 빌더의 `withPunctuationMarks()` 메서드를 사용하여 문장 부호를 커스터마이징하세요.
- **성능 고려 사항**: 분할기는 문장 부호를 제한 없이 처리할 수 있지만 청크마다 각 부호를 확인하므로 최적의 성능을 위해 목록을 적절한 크기(20자 미만)로 유지하는 것이 좋습니다.
- **확장성**: `getLastPunctuationIndex(String)` 메서드는 `protected`이므로 하위 클래스에서 특정 유스케이스에 맞게 문장 부호 감지 로직을 재정의(override)할 수 있습니다.
- **짧은 텍스트 처리**: 버전 2.0부터는 청크 크기 이하의 짧은 텍스트(토큰 수가 청크 크기 이하)는 문장 부호에서 더 이상 분할되지 않아 크기 제한에 이미 부합하는 콘텐츠의 불필요한 단편화를 방지합니다.

### ContentFormatTransformer {#_contentformattransformer}

모든 문서에 걸쳐 균일한 콘텐츠 포맷을 보장합니다.

### KeywordMetadataEnricher {#_keywordmetadataenricher}

`KeywordMetadataEnricher`는 생성형 AI 모델을 사용하여 문서 콘텐츠에서 키워드를 추출하고 이를 메타데이터로 추가하는 `DocumentTransformer`입니다.

#### 사용법 {#_usage_2}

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

        // Or use custom templates
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
               .keywordsTemplate(YOUR_CUSTOM_TEMPLATE)
               .build();

        return enricher.apply(documents);
    }
}
```

#### 생성자 옵션 {#_constructor_options_3}

`KeywordMetadataEnricher`는 두 가지 생성자 옵션을 제공합니다:

1. `KeywordMetadataEnricher(ChatModel chatModel, int keywordCount)`: 기본 템플릿을 사용하고 지정된 개수의 키워드를 추출합니다.
2. `KeywordMetadataEnricher(ChatModel chatModel, PromptTemplate keywordsTemplate)`: 키워드 추출을 위해 커스텀 템플릿을 사용합니다.

#### 동작 방식 {#_behavior_5}

`KeywordMetadataEnricher`는 문서를 다음과 같이 처리합니다:

1. 각 입력 문서에 대해 문서의 콘텐츠를 사용하여 프롬프트를 생성합니다.
2. 이 프롬프트를 제공된 `ChatModel`로 전송하여 키워드를 생성합니다.
3. 생성된 키워드는 "excerpt_keywords" 키 아래에 문서의 메타데이터로 추가됩니다.
4. 강화된(enriched) 문서가 반환됩니다.

#### 커스터마이징 {#_customization}

기본 템플릿을 사용하거나 `keywordsTemplate` 파라미터를 통해 템플릿을 커스터마이징할 수 있습니다.
기본 템플릿은 다음과 같습니다:

```java
\{context_str}. Give %s unique keywords for this document. Format as comma separated. Keywords:
```

여기서 `{context_str}`은 문서 콘텐츠로 대체되고, `%s`는 지정된 키워드 개수로 대체됩니다.

#### 예제 {#_example_10}

```java
ChatModel chatModel = // initialize your chat model
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

// Or use custom templates
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordsTemplate(new PromptTemplate("Extract 5 important keywords from the following text and separate them with commas:\n{context_str}"))
                .build();

Document doc = new Document("This is a document about artificial intelligence and its applications in modern technology.");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc));

Document enrichedDoc = this.enrichedDocs.get(0);
String keywords = (String) this.enrichedDoc.getMetadata().get("excerpt_keywords");
System.out.println("Extracted keywords: " + keywords);
```

#### 참고 사항 {#_notes_4}

- `KeywordMetadataEnricher`가 키워드를 생성하려면 정상 작동하는 `ChatModel`이 필요합니다.
- 키워드 수는 1 이상이어야 합니다.
- 인리처(enricher)는 처리된 각 문서에 "excerpt_keywords" 메타데이터 필드를 추가합니다.
- 생성된 키워드는 쉼표로 구분된 문자열로 반환됩니다.
- 이 인리처는 문서 검색 가능성을 개선하고 문서에 대한 태그나 카테고리를 생성하는 데 특히 유용합니다.
- 빌더 패턴에서 `keywordsTemplate` 파라미터가 설정된 경우 `keywordCount` 파라미터는 무시됩니다.

### SummaryMetadataEnricher {#_summarymetadataenricher}

`SummaryMetadataEnricher`는 생성형 AI 모델을 사용하여 문서에 대한 요약을 생성하고 이를 메타데이터로 추가하는 `DocumentTransformer`입니다. 현재 문서뿐만 아니라 인접한 문서(이전 및 다음 문서)에 대한 요약도 생성할 수 있습니다.

#### 사용법 {#_usage_3}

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

#### 생성자 {#_constructor}

`SummaryMetadataEnricher`는 두 가지 생성자를 제공합니다:

1. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes)`
2. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes, String summaryTemplate, MetadataMode metadataMode)`

#### 파라미터 {#_parameters_5}

- `chatModel`: 요약 생성을 위해 사용되는 AI 모델입니다.
- `summaryTypes`: 생성할 요약을 나타내는 `SummaryType` enum 값의 목록입니다(PREVIOUS, CURRENT, NEXT).
- `summaryTemplate`: 요약 생성을 위한 커스텀 템플릿입니다(선택 사항).
- `metadataMode`: 요약 생성 시 문서 메타데이터를 처리하는 방법을 지정합니다(선택 사항).

#### 동작 방식 {#_behavior_6}

`SummaryMetadataEnricher`는 문서를 다음과 같이 처리합니다:

1. 각 입력 문서에 대해 문서의 콘텐츠와 지정된 요약 템플릿을 사용하여 프롬프트를 생성합니다.
2. 이 프롬프트를 제공된 `ChatModel`로 전송하여 요약을 생성합니다.
3. 지정된 `summaryTypes`에 따라 각 문서에 다음 메타데이터를 추가합니다:

   - `section_summary`: 현재 문서의 요약입니다.
   - `prev_section_summary`: 이전 문서의 요약입니다(사용 가능한 경우 및 요청된 경우).
   - `next_section_summary`: 다음 문서의 요약입니다(사용 가능한 경우 및 요청된 경우).

4. 강화된 문서가 반환됩니다.

#### 커스터마이징 {#_customization_2}

커스텀 `summaryTemplate`을 제공하여 요약 생성 프롬프트를 커스터마이징할 수 있습니다. 기본 템플릿은 다음과 같습니다:

```java
"""
Here is the content of the section:
{context_str}

Summarize the key topics and entities of the section.

Summary:
"""
```

#### 예제 {#_example_11}

```java
ChatModel chatModel = // initialize your chat model
SummaryMetadataEnricher enricher = new SummaryMetadataEnricher(chatModel,
    List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));

Document doc1 = new Document("Content of document 1");
Document doc2 = new Document("Content of document 2");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc1, this.doc2));

// Check the metadata of the enriched documents
for (Document doc : enrichedDocs) {
    System.out.println("Current summary: " + doc.getMetadata().get("section_summary"));
    System.out.println("Previous summary: " + doc.getMetadata().get("prev_section_summary"));
    System.out.println("Next summary: " + doc.getMetadata().get("next_section_summary"));
}
```

제공된 예제는 예상되는 동작 방식을 보여줍니다:

- 두 개의 문서 목록에 대해 두 문서 모두 `section_summary`를 받습니다.
- 첫 번째 문서는 `next_section_summary`를 받지만 `prev_section_summary`는 받지 않습니다.
- 두 번째 문서는 `prev_section_summary`를 받지만 `next_section_summary`는 받지 않습니다.
- 첫 번째 문서의 `section_summary`는 두 번째 문서의 `prev_section_summary`와 일치합니다.
- 첫 번째 문서의 `next_section_summary`는 두 번째 문서의 `section_summary`와 일치합니다.

#### 참고 사항 {#_notes_5}

- `SummaryMetadataEnricher`가 요약을 생성하려면 정상 작동하는 `ChatModel`이 필요합니다.
- 이 인리처는 모든 크기의 문서 목록을 처리할 수 있으며 첫 번째 및 마지막 문서에 대한 엣지 케이스도 올바르게 처리합니다.
- 이 인리처는 컨텍스트를 인지하는 요약을 생성하는 데 특히 유용하며, 일련의 문서 간 관계를 더 잘 이해할 수 있게 해줍니다.
- `MetadataMode` 파라미터를 사용하면 요약 생성 프로세스에 기존 메타데이터가 통합되는 방식을 제어할 수 있습니다.

## Writer {#_writers}

### 파일 {#_file}

`FileDocumentWriter`는 `Document` 객체 목록의 콘텐츠를 파일에 쓰는 `DocumentWriter` 구현체입니다.

#### 사용법 {#_usage_4}

```java
@Component
class MyDocumentWriter {

    public void writeDocuments(List<Document> documents) {
        FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, false);
        writer.accept(documents);
    }
}
```

#### 생성자 {#_constructors}

`FileDocumentWriter`는 세 가지 생성자를 제공합니다:

1. `FileDocumentWriter(String fileName)`
2. `FileDocumentWriter(String fileName, boolean withDocumentMarkers)`
3. `FileDocumentWriter(String fileName, boolean withDocumentMarkers, MetadataMode metadataMode, boolean append)`

#### 파라미터 {#_parameters_6}

- `fileName`: 문서를 작성할 파일의 이름입니다.
- `withDocumentMarkers`: 출력에 문서 마커를 포함할지 여부입니다(기본값: false).
- `metadataMode`: 파일에 기록할 문서 콘텐츠를 지정합니다(기본값: MetadataMode.NONE).
- `append`: true인 경우 데이터를 파일의 처음이 아닌 끝에 덧붙여 씁니다(기본값: false).

#### 동작 방식 {#_behavior_7}

`FileDocumentWriter`는 문서를 다음과 같이 처리합니다:

1. 지정된 파일 이름에 대해 FileWriter를 엽니다.
2. 입력 목록의 각 문서에 대해:

   1. `withDocumentMarkers`가 true이면 문서 인덱스와 페이지 번호를 포함하는 문서 마커를 작성합니다.
   2. 지정된 `metadataMode`를 기반으로 문서의 포맷팅된 콘텐츠를 작성합니다.

3. 모든 문서를 작성한 후 파일을 닫습니다.

#### 문서 마커 (Document Markers) {#_document_markers}

`withDocumentMarkers`가 true로 설정되면 라이터는 각 문서에 대해 다음과 같은 형식의 마커를 포함합니다:

```
### Doc: [index], pages:[start_page_number,end_page_number]
```

#### 메타데이터 처리 {#_metadata_handling}

라이터는 두 가지 특정 메타데이터 키를 사용합니다:

- `page_number`: 문서의 시작 페이지 번호를 나타냅니다.
- `end_page_number`: 문서의 끝 페이지 번호를 나타냅니다.

이 값들은 문서 마커를 작성할 때 사용됩니다.

#### 예제 {#_example_12}

```java
List<Document> documents = // initialize your documents
FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, true);
writer.accept(documents);
```

이 코드는 모든 문서를 "output.txt"에 기록하며, 문서 마커를 포함하고, 사용 가능한 모든 메타데이터를 활용하며, 파일이 이미 존재하는 경우 끝에 내용을 추가합니다.

#### 참고 사항 {#_notes_6}

- 이 라이터는 `FileWriter`를 사용하므로 운영체제의 기본 문자 인코딩을 사용하여 텍스트 파일을 작성합니다.
- 작성 중에 오류가 발생하면 원본 예외를 원인(cause)으로 갖는 `RuntimeException`이 발생합니다.
- `metadataMode` 파라미터를 사용하면 기존 메타데이터가 작성된 콘텐츠에 통합되는 방식을 제어할 수 있습니다.
- 이 라이터는 디버깅이나 문서 모음을 사람이 읽을 수 있는 형태로 출력할 때 특히 유용합니다.

### VectorStore {#_vectorstore}

다양한 벡터 저장소와의 통합을 제공합니다.
전체 목록은 [벡터 DB 문서](./vectordbs.md)를 참조하세요.