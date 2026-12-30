# PDF 文档读取器

## PDF 页面 {#_pdf_page}

`PagePdfDocumentReader` 使用 Apache PdfBox 库来解析 PDF 文档。

### 依赖项 {#_dependencies}

使用 Maven 或 Gradle 向你的项目添加依赖项。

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

### 示例 {#_example}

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

`PdfDocumentReaderConfig.builder()` 提供了以下选项：

- `withPagesPerDocument(int)`：放入一个 `Document` 中的页数（默认为 `1`）。
  `0`（`PdfDocumentReaderConfig.ALL_PAGES`）将所有页面放入单个 `Document` 中。
- `withPageTopMargin(int)` 与 `withPageBottomMargin(int)`：每页顶部和底部需要忽略的高度，单位为点（1/72 英寸），例如用于去除页眉和页脚（默认为 `0`）。
- `addPageRange(int startPage, int endPage)`：仅读取从 1 开始计数的闭区间范围内的页面。
  多次调用可读取多个范围；若未指定范围，则读取整个文档。
  若结束页超出最后一页，将自动限制为最后一页。
  `Document` 绝不会跨越范围之外的页面，因此在不相交的范围中，`pagesPerDocument` 是一个最大值。
- `withPageExtractedTextFormatter(ExtractedTextFormatter)`：对每页的文本进行后处理。
  `ExtractedTextFormatter.builder()` 可以删除页面顶部和底部的文本行（`withNumberOfTopTextLinesToDelete`、`withNumberOfBottomTextLinesToDelete`、`withNumberOfTopPagesToSkipBeforeDelete`），将文本左对齐（`withLeftAlignment`），以及设置行分隔符（`overrideLineSeparator`）。
- `withReversedParagraphPosition(boolean)`：保留在配置中，但两个读取器均未使用它。

```java
PagePdfDocumentReader pdfReader = new PagePdfDocumentReader("classpath:/sample1.pdf",
        PdfDocumentReaderConfig.builder()
            .addPageRange(3, 10)       // 跳过封面和目录
            .addPageRange(15, 20)
            .withPageBottomMargin(50)  // 去除页脚
            .build());
```

## PDF 段落 {#_pdf_paragraph}

`ParagraphPdfDocumentReader` 使用 PDF 目录（例如 TOC）信息将输入的 PDF 拆分为文本段落，并为每个段落输出一个单独的 `Document`。

::: info
并非所有 PDF 文档都包含 PDF 目录。
:::

`ParagraphPdfDocumentReader` 仅使用[配置](./pdf.md#pdf-reader-config)中的文本格式化程序。
它会忽略边距和 `pagesPerDocument`，并且若配置中包含页面范围，将抛出 `IllegalArgumentException` 拒绝该配置。

### 依赖项 {#_dependencies_2}

使用 Maven 或 Gradle 向你的项目添加依赖项。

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

### 示例 {#_example_2}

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