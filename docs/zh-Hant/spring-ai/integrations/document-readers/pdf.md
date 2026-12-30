# PDF 文件讀取器

## PDF 頁面 {#_pdf_page}

`PagePdfDocumentReader` 使用 Apache PdfBox 程式庫來剖析 PDF 文件。

### 相依性 {#_dependencies}

使用 Maven 或 Gradle 將相依性新增至專案中。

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

### 範例 {#_example}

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

### 配置 {#pdf-reader-config}

`PdfDocumentReaderConfig.builder()` 提供以下選項：

- `withPagesPerDocument(int)`：放入單一 `Document` 中的頁數（預設為 `1`）。
  `0` (`PdfDocumentReaderConfig.ALL_PAGES`) 會將所有頁面放入單一 `Document` 中。
- `withPageTopMargin(int)` 與 `withPageBottomMargin(int)`：每頁頂部和底部要忽略的高度，單位為點（1/72 英寸），例如用來去除頁首和頁尾（預設為 `0`）。
- `addPageRange(int startPage, int endPage)`：僅讀取包含端點、以 1 為起始基數的範圍內的頁面。
  可多次呼叫以讀取多個範圍；若未設定範圍，則會讀取整份文件。
  若結束頁超過最後一頁，則會限制為最後一頁。
  `Document` 絕不會跨越範圍之外的頁面，因此在不連續的範圍中，`pagesPerDocument` 為最大上限。
- `withPageExtractedTextFormatter(ExtractedTextFormatter)`：對每頁的文字進行後處理。
  `ExtractedTextFormatter.builder()` 可以刪除頁面頂部和底部的文字行（`withNumberOfTopTextLinesToDelete`、`withNumberOfBottomTextLinesToDelete`、`withNumberOfTopPagesToSkipBeforeDelete`）、將文字靠左對齊（`withLeftAlignment`）以及設定行分隔符（`overrideLineSeparator`）。
- `withReversedParagraphPosition(boolean)`：保留在配置中，但兩個讀取器均未使用它。

```java
PagePdfDocumentReader pdfReader = new PagePdfDocumentReader("classpath:/sample1.pdf",
        PdfDocumentReaderConfig.builder()
            .addPageRange(3, 10)       // 跳過封面與目錄
            .addPageRange(15, 20)
            .withPageBottomMargin(50)  // 略過頁尾
            .build());
```

## PDF 段落 {#_pdf_paragraph}

`ParagraphPdfDocumentReader` 使用 PDF 目錄（例如 TOC）資訊將輸入的 PDF 切分為文字段落，並為每個段落輸出單一 `Document`。

::: info
並非所有 PDF 文件都包含 PDF 目錄 (PDF catalog)。
:::

`ParagraphPdfDocumentReader` 僅使用[配置](./pdf.md#pdf-reader-config)中的文字格式化程序。
它會忽略邊界與 `pagesPerDocument`，若配置中指定了頁面範圍，則會擲出 `IllegalArgumentException` 予以拒絕。

### 相依性 {#_dependencies_2}

使用 Maven 或 Gradle 將相依性新增至專案中。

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

### 範例 {#_example_2}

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