# ETL 管線

擷取、轉換與載入（Extract, Transform, and Load，簡稱 ETL）架構是檢索增強生成（Retrieval Augmented Generation，簡稱 RAG）使用案例中資料處理的骨幹。

ETL 管線協調整合從原始資料來源到結構化向量存放庫（vector store）的流程，確保資料處於最適合 AI 模型檢索的最佳格式。

RAG 使用案例是透過從資料本體中檢索相關資訊來增強生成模型的能力，進而提升所產生輸出的品質與相關性。

## API 概觀 {#_api_overview}

ETL 管線會建立、轉換並儲存 `Document` 執行個體。

![Spring AI Message API](/spring-ai/spring-ai-document1-api.jpg)

`Document` 類別包含文字、元資料，以及可選的其他媒體類型，例如圖片、音訊與影片。

ETL 管線有三個主要組件：

- 實作了 `Supplier<List<Document>>` 的 `DocumentReader`
- 實作了 `Function<List<Document>, List<Document>>` 的 `DocumentTransformer`
- 實作了 `Consumer<List<Document>>` 的 `DocumentWriter`

`Document` 類別的內容是在 `DocumentReader` 的協助下，從 PDF、文字檔及其他文件類型建立而成。

若要建構一個簡單的 ETL 管線，你可以將各種類型的執行個體鏈結在一起。

![etl pipeline](/spring-ai/etl-pipeline.jpg)

假設我們有以下三種 ETL 型別的執行個體：

- `DocumentReader` 的實作 `PagePdfDocumentReader`
- `DocumentTransformer` 的實作 `TokenTextSplitter`
- `DocumentWriter` 的實作 `VectorStore`

若要執行基本資料載入至向量資料庫以搭配檢索增強生成模式使用，請使用以下 Java 函式樣式的語法：

```java
vectorStore.accept(tokenTextSplitter.apply(pdfReader.get()));
```

或者，你也可以使用在該領域中更具自然表達力的方法名稱：

```java
vectorStore.write(tokenTextSplitter.split(pdfReader.read()));
```

## ETL 介面 {#_etl_interfaces}

ETL 管線由以下介面和實作組成。
詳細的 ETL 類別圖顯示在 [ETL 類別圖](#etl-class-diagram) 章節中。

### DocumentReader {#_documentreader}

提供來自多元來源的文件來源。

```java
public interface DocumentReader extends Supplier<List<Document>> {

    default List<Document> read() {
		return get();
	}
}
```

### DocumentTransformer {#_documenttransformer}

作為處理工作流程的一部分，負責批次轉換文件。

```java
public interface DocumentTransformer extends Function<List<Document>, List<Document>> {

    default List<Document> transform(List<Document> transform) {
		return apply(transform);
	}
}
```

### DocumentWriter {#_documentwriter}

管理 ETL 程序的最後階段，準備要儲存的文件。

```java
public interface DocumentWriter extends Consumer<List<Document>> {

    default void write(List<Document> documents) {
		accept(documents);
	}
}
```

### ETL 類別圖 {#etl-class-diagram}

以下類別圖說明了 ETL 介面及其實作。

![etl class diagram](/spring-ai/etl-class-diagram.jpg)

## DocumentReader {#_documentreaders}

::: warning
下方描述的大多數 `DocumentReader` 與 `DocumentWriter` 實作都是使用 `Resource` 或資源模式建構而成，且內部使用 `DefaultResourceLoader` 或其變體來存取儲存空間。應注意切勿直接使用使用者提供的 URL 來建構此類執行個體，因為這會帶來安全性隱患。
:::

### JSON {#_json}

`JsonReader` 負責處理 JSON 文件，將其轉換為 `Document` 物件清單。

#### 範例 {#_example}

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

#### 建構函式選項 {#_constructor_options}

`JsonReader` 提供數種建構函式選項：

1. `JsonReader(Resource resource)`
2. `JsonReader(Resource resource, String… jsonKeysToUse)`
3. `JsonReader(Resource resource, JsonMetadataGenerator jsonMetadataGenerator, String… jsonKeysToUse)`

#### 參數 {#_parameters}

- `resource`：指向 JSON 檔案的 Spring `Resource` 物件。
- `jsonKeysToUse`：來自 JSON 的鍵陣列，其對應值應作為產生的 `Document` 物件中的文字內容。
- `jsonMetadataGenerator`：選用的 `JsonMetadataGenerator`，用於為每個 `Document` 建立元資料。

#### 行為 {#_behavior}

`JsonReader` 處理 JSON 內容的方式如下：

- 它可以處理 JSON 陣列以及單一 JSON 物件。
- 對於每個 JSON 物件（無論是在陣列中還是單一物件）：

  - 根據指定的 `jsonKeysToUse` 擷取內容。
  - 如果未指定鍵，則使用整個 JSON 物件作為內容。
  - 使用提供的 `JsonMetadataGenerator` 產生元資料（若未提供則產生空的元資料）。
  - 使用擷取的內容和元資料建立 `Document` 物件。

#### 使用 JSON Pointer {#_using_json_pointers}

`JsonReader` 現已支援使用 JSON Pointer 來檢索 JSON 文件的特定部分。此功能讓你能輕鬆地從複雜的 JSON 結構中擷取巢狀資料。

##### `get(String pointer)` 方法 {#_the_getstring_pointer_method}

```java
public List<Document> get(String pointer)
```

此方法允許你使用 JSON Pointer 來檢索 JSON 文件的特定部分。

###### 參數 {#_parameters_2}

- `pointer`：JSON Pointer 字串（如 RFC 6901 所定義），用於定位 JSON 結構中所需的元素。

###### 傳回值 {#_return_value}

- 傳回 `List<Document>`，其中包含從指標所定位的 JSON 元素剖析出的文件。

###### 行為 {#_behavior_2}

- 該方法使用提供的 JSON Pointer 巡覽至 JSON 結構中的特定位置。
- 若指標有效且指向現有元素：

  - 對於 JSON 物件：傳回包含單一 Document 的清單。
  - 對於 JSON 陣列：傳回 Documents 清單，陣列中的每個元素各對應一個 Document。

- 若指標無效或指向不存在的元素，則會擲回 `IllegalArgumentException`。

###### 範例 {#_example_2}

```java
JsonReader jsonReader = new JsonReader(resource, "description");
List<Document> documents = this.jsonReader.get("/store/books/0");
```

#### 範例 JSON 結構 {#_example_json_structure}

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

在此範例中，如果 `JsonReader` 將 `"description"` 設定為 `jsonKeysToUse`，它將建立 `Document` 物件，其中內容為陣列中每輛自行車的 "description" 欄位值。

#### 注意事項 {#_notes}

- `JsonReader` 使用 Jackson 進行 JSON 剖析。
- 透過對陣列使用串流處理，它可以有效率地處理大型 JSON 檔案。
- 如果在 `jsonKeysToUse` 中指定了多個鍵，內容將會是這些鍵對應值的連接字串。
- 此讀取器具有彈性，可透過自訂 `jsonKeysToUse` 和 `JsonMetadataGenerator` 來適應各種 JSON 結構。

### 文字 {#_text}

`TextReader` 負責處理純文字文件，並將其轉換為 `Document` 物件清單。

#### 範例 {#_example_3}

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

#### 建構函式選項 {#_constructor_options_2}

`TextReader` 提供兩種建構函式選項：

1. `TextReader(String resourceUrl)`
2. `TextReader(Resource resource)`

#### 參數 {#_parameters_3}

- `resourceUrl`：表示要讀取資源 URL 的字串。
- `resource`：指向文字檔的 Spring `Resource` 物件。

#### 設定 {#_configuration}

- `setCharset(Charset charset)`：設定用於讀取文字檔的字元集。預設為 UTF-8。
- `getCustomMetadata()`：傳回一個可變的 Map，供你為文件新增自訂元資料。

#### 行為 {#_behavior_3}

`TextReader` 處理文字內容的方式如下：

- 它會將文字檔的全部內容讀取到單一 `Document` 物件中。
- 檔案的內容會成為 `Document` 的內容。
- 元資料會自動新增至 `Document`：

  - `charset`：用於讀取檔案的字元集（預設："UTF-8"）。
  - `source`：來源文字檔的檔案名稱。

- 任何透過 `getCustomMetadata()` 新增的自訂元資料都會包含在 `Document` 中。

#### 注意事項 {#_notes_2}

- `TextReader` 會將整個檔案內容讀入記憶體，因此可能不適合非常大的檔案。
- 如果你需要將文字分割成較小的區塊，可以在讀取文件後使用類似 `TokenTextSplitter` 的文字分割器：

```java
List<Document> documents = textReader.get();
List<Document> splitDocuments = TokenTextSplitter.builder().build().apply(this.documents);
```

- 該讀取器使用 Spring 的 `Resource` 抽象層，使其能夠從各種來源讀取（類別路徑、檔案系統、URL 等）。
- 使用 `getCustomMetadata()` 方法可以為讀取器建立的所有文件新增自訂元資料。

### HTML (JSoup) {#_html_jsoup}

`JsoupDocumentReader` 使用 JSoup 程式庫處理 HTML 文件，並將其轉換為 `Document` 物件清單。

#### 相依性 {#_dependencies}

使用 Maven 或 Gradle 將相依性新增至你的專案中。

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

#### 範例 {#_example_4}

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

`JsoupDocumentReaderConfig` 允許你自訂 `JsoupDocumentReader` 的行為：

- `charset`：指定 HTML 文件的字元編碼（預設為 "UTF-8"）。
- `selector`：用於指定要從哪些元素擷取文字的 JSoup CSS 選擇器（預設為 "body"）。
- `separator`：用於連接來自多個所選元素文字的字串（預設為 "\n"）。
- `allElements`：若為 `true`，則擷取 `<body>` 元素內的所有文字，並忽略 `selector`（預設為 `false`）。
- `groupByElement`：若為 `true`，會針對與 `selector` 相符的每個元素建立個別的 `Document`（預設為 `false`）。
- `includeLinkUrls`：若為 `true`，會擷取絕對連結 URL 並新增至元資料中（預設為 `false`）。
- `metadataTags`：要從中擷取內容的 `<meta>` 標籤名稱清單（預設為 `["description", "keywords"]`）。
- `additionalMetadata`：允許你為所有建立的 `Document` 物件新增自訂元資料。

#### 範例文件：my-page.html {#_sample_document_my_page_html}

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

`JsoupDocumentReader` 處理 HTML 內容，並根據設定建立 `Document` 物件：

- `selector` 決定哪些元素用於文字擷取。
- 若 `allElements` 為 `true`，則 `<body>` 內的所有文字都會擷取到單一 `Document` 中。
- 若 `groupByElement` 為 `true`，每個與 `selector` 相符的元素都會建立個別的 `Document`。
- 若 `allElements` 和 `groupByElement` 皆不為 `true`，則來自所有符合 `selector` 元素的文字將使用 `separator` 連接。
- 文件標題、來自指定 `<meta>` 標籤的內容，以及（可選的）連結 URL 都會新增至 `Document` 元資料中。
- 用於解析相對連結的基準 URI 將從 URL 資源中擷取。

讀取器會保留所選元素的文字內容，但會移除其中的任何 HTML 標籤。

### Markdown {#_markdown}

`MarkdownDocumentReader` 負責處理 Markdown 文件，並將其轉換為 `Document` 物件清單。

#### 相依性 {#_dependencies_2}

使用 Maven 或 Gradle 將相依性新增至你的專案中。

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

#### 範例 {#_example_5}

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

`MarkdownDocumentReaderConfig` 允許你自訂 MarkdownDocumentReader 的行為：

- `horizontalRuleCreateDocument`：當設定為 `true` 時，Markdown 中的水平分隔線將建立新的 `Document` 物件。
- `includeCodeBlock`：當設定為 `true` 時，程式碼區塊將與周圍文字包含在同一個 `Document` 中。當設定為 `false` 時，程式碼區塊會建立獨立的 `Document` 物件。
- `includeBlockquote`：當設定為 `true` 時，引文區塊將與周圍文字包含在同一個 `Document` 中。當設定為 `false` 時，引文區塊會建立獨立的 `Document` 物件。
- `additionalMetadata`：允許你為所有建立的 `Document` 物件新增自訂元資料。

#### 範例文件：code.md {#_sample_document_code_md}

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

行為：MarkdownDocumentReader 處理 Markdown 內容，並根據設定建立 Document 物件：

- 標題會成為 Document 物件中的元資料。
- 段落會成為 Document 物件的內容。
- 程式碼區塊可以分離到獨立的 Document 物件中，也可以與周圍文字包含在一起。
- 引文區塊可以分離到獨立的 Document 物件中，也可以與周圍文字包含在一起。
- 水平分隔線可用於將內容分割成獨立的 Document 物件。

該讀取器在 Document 物件的內容中保留了行內程式碼、清單以及文字樣式等格式。

### PDF 頁面 {#_pdf_page}

`PagePdfDocumentReader` 使用 Apache PdfBox 程式庫來剖析 PDF 文件。

#### 相依性 {#_dependencies_3}

使用 Maven 或 Gradle 將相依性新增至你的專案中。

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

#### 範例 {#_example_6}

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

`ParagraphPdfDocumentReader` 使用 PDF 目錄（例如 TOC）資訊將輸入的 PDF 分割成文字段落，並為每個段落輸出單一 `Document`。
注意：並非所有 PDF 文件都包含 PDF 目錄。

#### 相依性 {#_dependencies_4}

使用 Maven 或 Gradle 將相依性新增至你的專案中。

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

#### 範例 {#_example_7}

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

`TikaDocumentReader` 使用 Apache Tika 從各種文件格式（如 PDF、DOC/DOCX、PPT/PPTX 和 HTML）中擷取文字。有關支援格式的完整清單，請參閱 [Tika 文件](https://tika.apache.org/3.1.0/formats.html)。

#### 相依性 {#_dependencies_5}

使用 Maven 或 Gradle 將相依性新增至你的專案中。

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

#### 範例 {#_example_8}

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

#### 限制擷取的文字量 {#_limiting_the_extracted_text}

擷取的文字會保留在記憶體中，因此該讀取器每份文件最多擷取 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）個字元；若文件超過該限制，則會擲回 `IllegalStateException`。
這可以防止大型文件耗盡 JVM 堆積。

此限制是一個絕對上限，用以補充 Apache Tika 本身套用的防護機制。
Tika 會拒絕擷取文字與輸入大小不成比例的文件，但該防護是相對於輸入的大小，因此夠大的輸入仍可能在不觸發該防護的情況下展開為任意數量的文字。

傳入明確的限制值可讀取較大的文件，或傳入 `-1` 完全停用限制。
由於擷取的文字會保留在記憶體中，因此只有來自受信任來源的文件才能安全地停用限制。

```java
List<Document> loadText() {
    TikaDocumentReader tikaDocumentReader = new TikaDocumentReader(this.resource, 20_000_000,
            ExtractedTextFormatter.defaults());
    return tikaDocumentReader.read();
}
```

此限制約束的是擷取的文字量，而非輸入的大小。
當文件來自不受信任的來源時，也應限制輸入本身的大小，例如針對上傳使用 `spring.servlet.multipart.max-file-size` 屬性。

## Transformer {#_transformers}

### TextSplitter {#_textsplitter}

`TextSplitter` 是一個抽象基底類別，有助於分割文件以符合 AI 模型的上下文視窗（context window）。

### TokenTextSplitter {#_tokentextsplitter}

`TokenTextSplitter` 是 `TextSplitter` 的實作，可根據 Token 數量將文字分割成區塊。它支援可設定的編碼類型（例如 `CL100K_BASE`、`P50K_BASE`、`O200K_BASE`），預設為 `CL100K_BASE`。

#### 使用方式 {#_usage}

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

##### 自訂編碼類型 {#_custom_encoding_type}

你可以設定用於分詞（Tokenization）的編碼類型。當使用的模型採用不同的 Tokenizer 時，這項設定特別實用：

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withEncodingType(EncodingType.O200K_BASE)
    .withChunkSize(1000)
    .build();
```

##### 自訂標點符號 {#_custom_punctuation_marks}

你可以自訂用於將文字分割為具有語意意義區塊的標點符號。這對於國際化特別有幫助：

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

##### 區塊重疊（Chunk Overlap） {#_chunk_overlap}

預設情況下，連續的區塊之間不共享任何文字。
落在區塊邊界上的句子將會被拆分到兩個區塊中，導致兩個區塊都無法完整包含該句子。
設定區塊重疊可以讓每個區塊以前一個區塊末尾的 Token 開頭：

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withChunkSize(800)
    .withChunkOverlap(100)
    .build();
```

透過重疊，靠近邊界的文字（例如「set the timeout to 30 seconds」）將完整出現在至少一個區塊中，以便搜尋能夠找到它。
重疊部分會計入區塊大小，因此區塊絕不會超過 `chunkSize`。
共享的 Token 在其出現的每個區塊中都會被儲存與嵌入（embed）一次，這會增加儲存與嵌入成本。
重疊值必須大於或等於零，且小於 `chunkSize`。

#### 設定 {#_configuration_2}

使用 `TokenTextSplitter.builder()` 建立執行個體。所有建構函式均已棄用，建議改用 Builder。

#### 參數 {#_parameters_4}

- `encodingType`：要使用的 Tokenizer 編碼類型（預設：`CL100K_BASE`）。支援的值包括 `CL100K_BASE`、`P50K_BASE` 和 `O200K_BASE`。
- `chunkSize`：每個文字區塊的目標大小（以 Token 為單位，預設：800）。
- `chunkOverlap`：每個區塊從前一個區塊結尾處重複的 Token 數量（預設：0，無重疊）。
- `minChunkSizeChars`：每個文字區塊的最小字元大小（預設：350）。
- `minChunkLengthToEmbed`：要納入的區塊最小長度（預設：5）。
- `maxNumChunks`：從文字中產生的最大區塊數（預設：10000）。
- `keepSeparator`：是否在區塊中保留分隔符號（如換行符號）（預設：true）。
- `punctuationMarks`：用作分割句子邊界的字元清單（預設：`.`、`?`、`!`、`\n`）。

#### 行為 {#_behavior_4}

`TokenTextSplitter` 處理文字內容的方式如下：

1. 它使用 CL100K_BASE 編碼將輸入文字編碼為 Token。
2. 它根據 `chunkSize` 將編碼後的文字分割成區塊。
3. 對於每個區塊：

   1. 將區塊解碼回文字。
   2. **僅當總 Token 數超過區塊大小時**，它會嘗試在 `minChunkSizeChars` 之後尋找合適的斷點（使用設定的 `punctuationMarks`）。
   3. 如果找到斷點，則會在該點截斷區塊。
   4. 修剪區塊，並根據 `keepSeparator` 設定選擇性地移除換行字元。
   5. 若產生的區塊長度大於 `minChunkLengthToEmbed`，則將其新增至輸出。
   6. 下一個區塊從當前區塊結束處開始；若設定了重疊，則提早 `chunkOverlap` 個 Token 開始。

4. 此程序會持續進行，直到處理完所有 Token 或達到 `maxNumChunks` 為止。
5. 任何剩餘的文字如果長度大於 `minChunkLengthToEmbed`，將作為最後一個區塊新增。

::: warning
基於標點符號的分割僅在 Token 數量超過區塊大小時套用。完全符合或小於區塊大小的文字會直接作為單一區塊傳回，不會進行基於標點符號的截斷。這可以防止對簡短文字進行不必要的分割。
:::

#### 範例 {#_example_9}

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

#### 注意事項 {#_notes_3}

- `TokenTextSplitter` 使用來自 `jtokkit` 程式庫的 CL100K_BASE 編碼，該編碼與較新的 OpenAI 模型相容。
- 分割器會嘗試在可能的情況下於句子邊界中斷，以建立具有語意意義的區塊。
- 來自原始文件的元資料會被保留，並複製到從該文件衍生的所有區塊中。
- 若 `copyContentFormatter` 設定為 `true`（預設行為），原始文件中的內容格式化程式（若有設定）也會複製到衍生的區塊。
- 此分割器在為具有 Token 限制的大型語言模型準備文字時特別實用，可確保每個區塊都在模型的處理能力範圍內。
- **自訂標點符號**：預設的標點符號（`.`、`?`、`!`、`\n`）適用於英文文字。對於其他語言或專業內容，請使用 Builder 的 `withPunctuationMarks()` 方法自訂標點符號。
- **效能考量**：雖然分割器可以處理任意數量的標點符號，但建議將清單保持在適度的大小（20 個字元以內）以獲得最佳效能，因為每個區塊都會檢查所有符號。
- **擴充性**：`getLastPunctuationIndex(String)` 方法為 `protected`，允許子類別針對特殊使用案例覆寫標點符號偵測邏輯。
- **簡短文字處理**：自 2.0 版起，簡短文字（Token 數小於或等於區塊大小）不再於標點符號處分割，從而避免對已符合大小限制的內容造成不必要的零碎分割。

### ContentFormatTransformer {#_contentformattransformer}

確保所有文件之間具有一致的內容格式。

### KeywordMetadataEnricher {#_keywordmetadataenricher}

`KeywordMetadataEnricher` 是一個 `DocumentTransformer`，它使用生成式 AI 模型從文件內容中擷取關鍵字，並將其作為元資料新增。

#### 使用方式 {#_usage_2}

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

#### 建構函式選項 {#_constructor_options_3}

`KeywordMetadataEnricher` 提供兩種建構函式選項：

1. `KeywordMetadataEnricher(ChatModel chatModel, int keywordCount)`：使用預設範本並擷取指定數量的關鍵字。
2. `KeywordMetadataEnricher(ChatModel chatModel, PromptTemplate keywordsTemplate)`：使用自訂範本進行關鍵字擷取。

#### 行為 {#_behavior_5}

`KeywordMetadataEnricher` 處理文件的方式如下：

1. 對於每個輸入文件，它會使用文件內容建立提示詞（Prompt）。
2. 將此提示詞傳送至提供的 `ChatModel` 以產生關鍵字。
3. 產生的關鍵字會以鍵 "excerpt_keywords" 新增至文件的元資料中。
4. 傳回擴充後的文件。

#### 自訂 {#_customization}

你可以使用預設範本，也可以透過 keywordsTemplate 參數自訂範本。
預設範本為：

```java
\{context_str}. Give %s unique keywords for this document. Format as comma separated. Keywords:
```

其中 `{context_str}` 會替換為文件內容，而 `%s` 會替換為指定的關鍵字數量。

#### 範例 {#_example_10}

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

#### 注意事項 {#_notes_4}

- `KeywordMetadataEnricher` 需要正常運作的 `ChatModel` 才能產生關鍵字。
- 關鍵字數量必須大於或等於 1。
- 該擴充器會為每個處理過的文件新增 "excerpt_keywords" 元資料欄位。
- 產生的關鍵字會以逗號分隔的字串傳回。
- 此擴充器對於提升文件可搜尋性以及為文件產生標籤或類別特別實用。
- 在 Builder 模式中，如果設定了 `keywordsTemplate` 參數，則 `keywordCount` 參數將會被忽略。

### SummaryMetadataEnricher {#_summarymetadataenricher}

`SummaryMetadataEnricher` 是一個 `DocumentTransformer`，它使用生成式 AI 模型建立文件摘要並將其作為元資料新增。它可以為當前文件以及相鄰文件（上一篇和下一篇）產生摘要。

#### 使用方式 {#_usage_3}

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

#### 建構函式 {#_constructor}

`SummaryMetadataEnricher` 提供兩種建構函式：

1. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes)`
2. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes, String summaryTemplate, MetadataMode metadataMode)`

#### 參數 {#_parameters_5}

- `chatModel`：用於產生摘要的 AI 模型。
- `summaryTypes`：`SummaryType` 列舉值的清單，指示要產生哪些摘要（PREVIOUS、CURRENT、NEXT）。
- `summaryTemplate`：用於產生摘要的自訂範本（選用）。
- `metadataMode`：指定產生摘要時如何處理文件元資料（選用）。

#### 行為 {#_behavior_6}

`SummaryMetadataEnricher` 處理文件的方式如下：

1. 對於每個輸入文件，它會使用文件內容和指定的摘要範本建立提示詞。
2. 將此提示詞傳送至提供的 `ChatModel` 以產生摘要。
3. 根據指定的 `summaryTypes`，將以下元資料新增至每個文件：

   - `section_summary`：當前文件的摘要。
   - `prev_section_summary`：前一份文件的摘要（如果可用且有要求）。
   - `next_section_summary`：下一份文件的摘要（如果可用且有要求）。

4. 傳回擴充後的文件。

#### 自訂 {#_customization_2}

摘要產生提示詞可透過提供自訂的 `summaryTemplate` 來進行自訂。預設範本為：

```java
"""
Here is the content of the section:
{context_str}

Summarize the key topics and entities of the section.

Summary:
"""
```

#### 範例 {#_example_11}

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

所提供的範例展示了預期的行為：

- 對於包含兩份文件的清單，兩份文件都會收到 `section_summary`。
- 第一份文件會收到 `next_section_summary`，但不會有 `prev_section_summary`。
- 第二份文件會收到 `prev_section_summary`，但不會有 `next_section_summary`。
- 第一份文件的 `section_summary` 與第二份文件的 `prev_section_summary` 相符。
- 第一份文件的 `next_section_summary` 與第二份文件的 `section_summary` 相符。

#### 注意事項 {#_notes_5}

- `SummaryMetadataEnricher` 需要正常運作的 `ChatModel` 才能產生摘要。
- 該擴充器可以處理任何大小的文件清單，並妥善處理第一份和最後一份文件的邊緣情況。
- 此擴充器特別適合用於建立具備上下文感知能力的摘要，從而能更好地理解序列中文件之間的關聯。
- `MetadataMode` 參數允許控制現有元資料如何整合到摘要產生程序中。

## Writer {#_writers}

### 檔案 {#_file}

`FileDocumentWriter` 是一個 `DocumentWriter` 實作，負責將 `Document` 物件清單的內容寫入檔案中。

#### 使用方式 {#_usage_4}

```java
@Component
class MyDocumentWriter {

    public void writeDocuments(List<Document> documents) {
        FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, false);
        writer.accept(documents);
    }
}
```

#### 建構函式 {#_constructors}

`FileDocumentWriter` 提供三種建構函式：

1. `FileDocumentWriter(String fileName)`
2. `FileDocumentWriter(String fileName, boolean withDocumentMarkers)`
3. `FileDocumentWriter(String fileName, boolean withDocumentMarkers, MetadataMode metadataMode, boolean append)`

#### 參數 {#_parameters_6}

- `fileName`：要寫入文件的檔案名稱。
- `withDocumentMarkers`：是否在輸出中包含文件標記（預設：false）。
- `metadataMode`：指定要寫入檔案的文件內容（預設：MetadataMode.NONE）。
- `append`：若為 true，資料將寫入檔案結尾而非開頭（預設：false）。

#### 行為 {#_behavior_7}

`FileDocumentWriter` 處理文件的方式如下：

1. 針對指定的檔案名稱開啟 FileWriter。
2. 對於輸入清單中的每個文件：

   1. 若 `withDocumentMarkers` 為 true，則會寫入包含文件索引和頁碼的文件標記。
   2. 根據指定的 `metadataMode` 寫入格式化後的文件內容。

3. 寫入所有文件後關閉檔案。

#### 文件標記 {#_document_markers}

當 `withDocumentMarkers` 設定為 true 時，Writer 會以下列格式包含每個文件的標記：

```
### Doc: [index], pages:[start_page_number,end_page_number]
```

#### 元資料處理 {#_metadata_handling}

該寫入器使用兩個特定的元資料鍵：

- `page_number`：表示文件的起始頁碼。
- `end_page_number`：表示文件的結束頁碼。

這些鍵會在寫入文件標記時使用。

#### 範例 {#_example_12}

```java
List<Document> documents = // initialize your documents
FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, true);
writer.accept(documents);
```

這會將所有文件寫入 "output.txt"，包含文件標記，使用所有可用的元資料，並在檔案已存在時附加至結尾。

#### 注意事項 {#_notes_6}

- 該寫入器使用 `FileWriter`，因此會使用作業系統的預設字元編碼寫入文字檔。
- 若寫入過程中發生錯誤，將會擲回 `RuntimeException`，並以原始例外狀況作為其原因。
- `metadataMode` 參數允許控制現有元資料如何整合到寫入的內容中。
- 此寫入器特別適用於偵錯或建立文件集合的人類可讀輸出。

### VectorStore {#_vectorstore}

提供與各種向量存放庫的整合。
完整清單請參閱 [向量資料庫文件](./vectordbs.md)。