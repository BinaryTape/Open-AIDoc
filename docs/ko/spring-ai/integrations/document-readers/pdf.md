# PDF Document Reader

## PDF 페이지 {#_pdf_page}

`PagePdfDocumentReader`는 Apache PdfBox 라이브러리를 사용하여 PDF 문서를 파싱합니다.

### 의존성 {#_dependencies}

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

### 예제 {#_example}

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

### 설정 {#pdf-reader-config}

`PdfDocumentReaderConfig.builder()`는 다음과 같은 옵션을 제공합니다:

- `withPagesPerDocument(int)`: 하나의 `Document`에 포함할 페이지 수입니다 (기본값 `1`).
  `0` (`PdfDocumentReaderConfig.ALL_PAGES`)으로 설정하면 모든 페이지를 단일 `Document`에 담습니다.
- `withPageTopMargin(int)` 및 `withPageBottomMargin(int)`: 각 페이지의 상단과 하단에서 제외할 높이(단위: 포인트, 1/72인치)로, 머리글(header)이나 바닥글(footer)을 제거할 때 유용합니다 (기본값 `0`).
- `addPageRange(int startPage, int endPage)`: 1부터 시작하는 양 끝을 포함하는(inclusive) 범위의 페이지만 읽습니다.
  여러 범위를 읽으려면 여러 번 호출할 수 있으며, 범위를 지정하지 않으면 문서 전체를 읽습니다.
  마지막 페이지를 초과하는 종료 페이지는 마지막 페이지로 제한됩니다.
  `Document`는 지정된 범위를 벗어나는 페이지에 걸쳐 생성되지 않으므로, 서로 분리된 범위의 경우 `pagesPerDocument`는 최댓값으로 동작합니다.
- `withPageExtractedTextFormatter(ExtractedTextFormatter)`: 각 페이지의 텍스트를 후처리합니다.
  `ExtractedTextFormatter.builder()`를 사용하면 페이지 상단 및 하단의 텍스트 줄을 삭제하고(`withNumberOfTopTextLinesToDelete`, `withNumberOfBottomTextLinesToDelete`, `withNumberOfTopPagesToSkipBeforeDelete`), 텍스트를 왼쪽 정렬하며(`withLeftAlignment`), 줄 구분자를 지정할 수 있습니다(`overrideLineSeparator`).
- `withReversedParagraphPosition(boolean)`: 설정 옵션으로 유지되고 있으나, 두 reader 모두 이 옵션을 사용하지 않습니다.

```java
PagePdfDocumentReader pdfReader = new PagePdfDocumentReader("classpath:/sample1.pdf",
        PdfDocumentReaderConfig.builder()
            .addPageRange(3, 10)       // 표지와 목차 제외
            .addPageRange(15, 20)
            .withPageBottomMargin(50)  // 바닥글 제외
            .build());
```

## PDF 단락(Paragraph) {#_pdf_paragraph}

`ParagraphPdfDocumentReader`는 PDF 카탈로그(예: 목차/TOC) 정보를 사용하여 입력된 PDF를 텍스트 단락으로 분할하고 단락당 하나의 `Document`를 출력합니다.

::: info
모든 PDF 문서에 PDF 카탈로그가 포함되어 있는 것은 아닙니다.
:::

`ParagraphPdfDocumentReader`는 [설정](./pdf.md#pdf-reader-config) 중에서 텍스트 포맷터(text formatter)만 사용합니다.
여백 및 `pagesPerDocument` 설정은 무시하며, 페이지 범위(page range)가 포함된 설정이 전달되면 `IllegalArgumentException`을 발생시킵니다.

### 의존성 {#_dependencies_2}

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

### 예제 {#_example_2}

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