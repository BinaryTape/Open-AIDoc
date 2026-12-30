# PDF ドキュメントリーダー

## PDF ページ {#_pdf_page}

`PagePdfDocumentReader` は、Apache PdfBox ライブラリを使用して PDF ドキュメントを解析します。

### 依存関係 {#_dependencies}

Maven または Gradle を使用して、プロジェクトに依存関係を追加します。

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

### 例 {#_example}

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

### 設定 {#pdf-reader-config}

`PdfDocumentReaderConfig.builder()` は以下のオプションを提供します。

- `withPagesPerDocument(int)`: 1 つの `Document` に含めるページ数（デフォルトは `1`）。
  `0`（`PdfDocumentReaderConfig.ALL_PAGES`）を指定すると、すべてのページが単一の `Document` にまとめられます。
- `withPageTopMargin(int)` および `withPageBottomMargin(int)`: 各ページの上部および下部から除外する高さ（ポイント単位、1/72 インチ）。例えば、ヘッダーやフッターを除外する場合に使用します（デフォルトは `0`）。
- `addPageRange(int startPage, int endPage)`: 1 から始まる指定範囲（開始ページと終了ページを含む）のページのみを読み取ります。
  複数の範囲を読み取る場合は複数回呼び出します。範囲を指定しない場合は、ドキュメント全体が読み取られます。
  最終ページを超える終了ページが指定された場合は、最終ページにクランプ（制限）されます。
  `Document` が指定範囲外のページにまたがることはないため、連続していない範囲の場合、`pagesPerDocument` は最大値として扱われます。
- `withPageExtractedTextFormatter(ExtractedTextFormatter)`: 各ページのテキストを後処理します。
  `ExtractedTextFormatter.builder()` を使用すると、ページ上部および下部のテキスト行の削除（`withNumberOfTopTextLinesToDelete`、`withNumberOfBottomTextLinesToDelete`、`withNumberOfTopPagesToSkipBeforeDelete`）、テキストの左揃え（`withLeftAlignment`）、改行文字の設定（`overrideLineSeparator`）が行えます。
- `withReversedParagraphPosition(boolean)`: 設定項目として残されていますが、どちらのリーダーでも使用されません。

```java
PagePdfDocumentReader pdfReader = new PagePdfDocumentReader("classpath:/sample1.pdf",
        PdfDocumentReaderConfig.builder()
            .addPageRange(3, 10)       // 表紙と目次をスキップ
            .addPageRange(15, 20)
            .withPageBottomMargin(50)  // フッターを除外
            .build());
```

## PDF パラグラフ {#_pdf_paragraph}

`ParagraphPdfDocumentReader` は、PDF のカタログ（目次/TOC など）情報を使用して入力 PDF をテキストのパラグラフに分割し、パラグラフごとに 1 つの `Document` を出力します。

::: info
すべての PDF ドキュメントに PDF カタログが含まれているわけではありません。
:::

`ParagraphPdfDocumentReader` は、[設定](./pdf.md#pdf-reader-config)のテキストフォーマッターのみを使用します。
マージンと `pagesPerDocument` は無視され、ページ範囲を含む設定が渡された場合は `IllegalArgumentException` をスローして拒否します。

### 依存関係 {#_dependencies_2}

Maven または Gradle を使用して、プロジェクトに依存関係を追加します。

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

### 例 {#_example_2}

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