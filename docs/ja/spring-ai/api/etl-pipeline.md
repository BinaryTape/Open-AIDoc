# ETLパイプライン

Extract、Transform、Load（ETL）フレームワークは、検索拡張生成（RAG: Retrieval Augmented Generation）のユースケースにおけるデータ処理のバックボーンとして機能します。

ETLパイプラインは、生データソースから構造化されたベクターストアへのフローを調整し、AIモデルによる検索に最適な形式でデータが保持されるようにします。

RAGのユースケースでは、データ群から関連情報を取得して生成モデルの機能を拡張し、生成される出力の品質と関連性を向上させます。

## API概要 {#_api_overview}

ETLパイプラインは、`Document`インスタンスを作成、変換、および保存します。

![Spring AI Message API](/spring-ai/spring-ai-document1-api.jpg)

`Document`クラスには、テキスト、メタデータ、およびオプションで画像、音声、動画などの追加メディアタイプが含まれます。

ETLパイプラインには、主に次の3つのコンポーネントがあります。

- `Supplier<List<Document>>`を実装する`DocumentReader`
- `Function<List<Document>, List<Document>>`を実装する`DocumentTransformer`
- `Consumer<List<Document>>`を実装する`DocumentWriter`

`Document`クラスのコンテンツは、`DocumentReader`によってPDFやテキストファイル、その他のドキュメントタイプから作成されます。

シンプルなETLパイプラインを構築するには、各タイプのインスタンスを連結します。

![etl pipeline](/spring-ai/etl-pipeline.jpg)

これら3つのETLタイプのインスタンスが以下のように存在するとします。

- `DocumentReader`の実装である`PagePdfDocumentReader`
- `DocumentTransformer`の実装である`TokenTextSplitter`
- `DocumentWriter`の実装である`VectorStore`

検索拡張生成パターンで使用するために、ベクターデータベースへデータをロードする基本的な処理を行うには、Javaの関数型スタイルの構文で次のコードを使用します。

```java
vectorStore.accept(tokenTextSplitter.apply(pdfReader.get()));
```

あるいは、ドメインにとってより自然で表現力のあるメソッド名を使用することもできます。

```java
vectorStore.write(tokenTextSplitter.split(pdfReader.read()));
```

## ETLインターフェース {#_etl_interfaces}

ETLパイプラインは、以下のインターフェースと実装で構成されています。
詳細なETLクラス図は、[ETLクラス図](#etl-class-diagram)セクションに示されています。

### DocumentReader {#_documentreader}

さまざまなソースからドキュメントの供給元を提供します。

```java
public interface DocumentReader extends Supplier<List<Document>> {

    default List<Document> read() {
		return get();
	}
}
```

### DocumentTransformer {#_documenttransformer}

処理ワークフローの一環として、ドキュメントのバッチを変換します。

```java
public interface DocumentTransformer extends Function<List<Document>, List<Document>> {

    default List<Document> transform(List<Document> transform) {
		return apply(transform);
	}
}
```

### DocumentWriter {#_documentwriter}

ETLプロセスの最終段階を管理し、ドキュメントを保存できるように準備します。

```java
public interface DocumentWriter extends Consumer<List<Document>> {

    default void write(List<Document> documents) {
		accept(documents);
	}
}
```

### ETLクラス図 {#etl-class-diagram}

次のクラス図は、ETLのインターフェースと実装を示しています。

![etl class diagram](/spring-ai/etl-class-diagram.jpg)

## DocumentReader {#_documentreaders}

::: warning
以下で説明するほとんどの`DocumentReader`および`DocumentWriter`の実装は、`Resource`またはリソースパターンを使用して構築され、内部的にストレージへのアクセスに`DefaultResourceLoader`またはその派生を使用します。ユーザーが直接指定したURLを使用してこれらのインスタンスを構築すると、セキュリティ上のリスクが生じる可能性があるため、注意が必要です。
:::

### JSON {#_json}

`JsonReader`はJSONドキュメントを処理し、`Document`オブジェクトのリストに変換します。

#### 例 {#_example}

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

#### コンストラクタオプション {#_constructor_options}

`JsonReader`にはいくつかのコンストラクタオプションが用意されています。

1. `JsonReader(Resource resource)`
2. `JsonReader(Resource resource, String… jsonKeysToUse)`
3. `JsonReader(Resource resource, JsonMetadataGenerator jsonMetadataGenerator, String… jsonKeysToUse)`

#### パラメータ {#_parameters}

- `resource`: JSONファイルを指すSpringの`Resource`オブジェクト。
- `jsonKeysToUse`: 生成される`Document`オブジェクトのテキストコンテンツとして使用する、JSON内のキーの配列。
- `jsonMetadataGenerator`: 各`Document`のメタデータを生成するためのオプションの`JsonMetadataGenerator`。

#### 動作 {#_behavior}

`JsonReader`はJSONコンテンツを次のように処理します。

- JSON配列と単一のJSONオブジェクトの両方を処理できます。
- （配列内または単一のオブジェクト内の）各JSONオブジェクトに対して：

  - 指定された`jsonKeysToUse`に基づいてコンテンツを抽出します。
  - キーが指定されていない場合は、JSONオブジェクト全体をコンテンツとして使用します。
  - 提供された`JsonMetadataGenerator`を使用してメタデータを生成します（提供されていない場合は空のメタデータを生成）。
  - 抽出されたコンテンツとメタデータを含む`Document`オブジェクトを作成します。

#### JSON Pointerの使用 {#_using_json_pointers}

`JsonReader`は、JSON Pointerを使用したJSONドキュメントの特定部分の取得をサポートするようになりました。この機能により、複雑なJSON構造からネストされたデータを簡単に抽出できます。

##### `get(String pointer)`メソッド {#_the_getstring_pointer_method}

```java
public List<Document> get(String pointer)
```

このメソッドを使用すると、JSON Pointerを使用してJSONドキュメントの特定の部分を取得できます。

###### パラメータ {#_parameters_2}

- `pointer`: JSON構造内の対象要素を特定するためのJSON Pointer文字列（RFC 6901で定義）。

###### 戻り値 {#_return_value}

- ポインタによって特定されたJSON要素から解析されたドキュメントを含む`List<Document>`を返します。

###### 動作 {#_behavior_2}

- 指定されたJSON Pointerを使用して、JSON構造内の特定の場所に移動します。
- ポインタが有効で既存の要素を指している場合：

  - JSONオブジェクトの場合: 単一のDocumentを含むリストを返します。
  - JSON配列の場合: 配列の各要素に対して1つずつのDocumentsリストを返します。

- ポインタが無効であるか、存在しない要素を指している場合、`IllegalArgumentException`をスローします。

###### 例 {#_example_2}

```java
JsonReader jsonReader = new JsonReader(resource, "description");
List<Document> documents = this.jsonReader.get("/store/books/0");
```

#### JSON構造の例 {#_example_json_structure}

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

この例で、`JsonReader`の`jsonKeysToUse`に`"description"`を設定した場合、配列内の各自転車の"description"フィールドの値をコンテンツとする`Document`オブジェクトが作成されます。

#### 注意事項 {#_notes}

- `JsonReader`はJSONの解析にJacksonを使用します。
- 配列に対してストリーミングを使用することで、大きなJSONファイルを効率的に処理できます。
- `jsonKeysToUse`に複数のキーが指定されている場合、コンテンツはそれらのキーの値が連結されたものになります。
- このリーダーは柔軟であり、`jsonKeysToUse`や`JsonMetadataGenerator`をカスタマイズすることで、さまざまなJSON構造に対応できます。

### Text {#_text}

`TextReader`はプレーンテキストドキュメントを処理し、`Document`オブジェクトのリストに変換します。

#### 例 {#_example_3}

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

#### コンストラクタオプション {#_constructor_options_2}

`TextReader`には2つのコンストラクタオプションが用意されています。

1. `TextReader(String resourceUrl)`
2. `TextReader(Resource resource)`

#### パラメータ {#_parameters_3}

- `resourceUrl`: 読み込むリソースのURLを表す文字列。
- `resource`: テキストファイルを指すSpringの`Resource`オブジェクト。

#### 設定 {#_configuration}

- `setCharset(Charset charset)`: テキストファイルの読み込みに使用する文字セットを設定します。デフォルトはUTF-8です。
- `getCustomMetadata()`: ドキュメントのカスタムメタデータを追加できるミュータブルなマップを返します。

#### 動作 {#_behavior_3}

`TextReader`はテキストコンテンツを次のように処理します。

- テキストファイルの内容全体を単一の`Document`オブジェクトに読み込みます。
- ファイルの内容が`Document`のコンテンツになります。
- メタデータが自動的に`Document`に追加されます：

  - `charset`: ファイルの読み込みに使用された文字セット（デフォルト: "UTF-8"）。
  - `source`: ソーステキストファイルのファイル名。

- `getCustomMetadata()`経由で追加されたカスタムメタデータはすべて`Document`に含まれます。

#### 注意事項 {#_notes_2}

- `TextReader`はファイルの内容全体をメモリに読み込むため、非常に大きなファイルには適さない場合があります。
- テキストをより小さなチャンクに分割する必要がある場合は、ドキュメントの読み込み後に`TokenTextSplitter`などのテキストスプリッターを使用できます。

```java
List<Document> documents = textReader.get();
List<Document> splitDocuments = TokenTextSplitter.builder().build().apply(this.documents);
```

- リーダーはSpringの`Resource`抽象化を使用しているため、さまざまなソース（クラスパス、ファイルシステム、URLなど）から読み込むことができます。
- `getCustomMetadata()`メソッドを使用すると、リーダーによって作成されたすべてのドキュメントにカスタムメタデータを追加できます。

### HTML (JSoup) {#_html_jsoup}

`JsoupDocumentReader`はHTMLドキュメントを処理し、JSoupライブラリを使用して`Document`オブジェクトのリストに変換します。

#### 依存関係 {#_dependencies}

MavenまたはGradleを使用してプロジェクトに依存関係を追加します。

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

#### 例 {#_example_4}

```java
@Component
class MyHtmlReader {

    private final Resource resource;

    MyHtmlReader(@Value("classpath:/my-page.html") Resource resource) {
        this.resource = resource;
    }

    List<Document> loadHtml() {
        JsoupDocumentReaderConfig config = JsoupDocumentReaderConfig.builder()
            .selector("article p") // <article>タグ内の段落を抽出
            .charset("ISO-8859-1")  // ISO-8859-1エンコーディングを使用
            .includeLinkUrls(true) // メタデータにリンクURLを含める
            .metadataTags(List.of("author", "date")) // authorおよびdateメタタグを抽出
            .additionalMetadata("source", "my-page.html") // カスタムメタデータを追加
            .build();

        JsoupDocumentReader reader = new JsoupDocumentReader(this.resource, config);
        return reader.get();
    }
}
```

`JsoupDocumentReaderConfig`を使用すると、`JsoupDocumentReader`の動作をカスタマイズできます。

- `charset`: HTMLドキュメントの文字エンコーディングを指定します（デフォルトは "UTF-8"）。
- `selector`: テキストを抽出する要素を指定するJSoup CSSセレクター（デフォルトは "body"）。
- `separator`: 選択された複数の要素からのテキストを結合するために使用される文字列（デフォルトは "\n"）。
- `allElements`: `true`の場合、`selector`を無視して`<body>`要素からすべてのテキストを抽出します（デフォルトは `false`）。
- `groupByElement`: `true`の場合、`selector`に一致する要素ごとに個別の`Document`を作成します（デフォルトは `false`）。
- `includeLinkUrls`: `true`の場合、絶対リンクURLを抽出してメタデータに追加します（デフォルトは `false`）。
- `metadataTags`: コンテンツを抽出する`<meta>`タグ名のリスト（デフォルトは `["description", "keywords"]`）。
- `additionalMetadata`: 作成されたすべての`Document`オブジェクトにカスタムメタデータを追加できるようにします。

#### サンプルドキュメント: my-page.html {#_sample_document_my_page_html}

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

`JsoupDocumentReader`はHTMLコンテンツを処理し、設定に基づいて`Document`オブジェクトを作成します。

- `selector`は、テキスト抽出に使用される要素を決定します。
- `allElements`が`true`の場合、`<body>`内のすべてのテキストが単一の`Document`に抽出されます。
- `groupByElement`が`true`の場合、`selector`に一致する各要素が個別の`Document`を作成します。
- `allElements`と`groupByElement`のいずれも`true`でない場合、`selector`に一致するすべての要素のテキストが`separator`を使用して結合されます。
- ドキュメントのタイトル、指定された`<meta>`タグの内容、および（オプションで）リンクURLが`Document`のメタデータに追加されます。
- 相対リンクを解決するためのベースURIは、URLリソースから抽出されます。

リーダーは選択された要素のテキストコンテンツを保持しますが、その中のHTMLタグはすべて削除します。

### Markdown {#_markdown}

`MarkdownDocumentReader`はMarkdownドキュメントを処理し、`Document`オブジェクトのリストに変換します。

#### 依存関係 {#_dependencies_2}

MavenまたはGradleを使用してプロジェクトに依存関係を追加します。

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

#### 例 {#_example_5}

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

`MarkdownDocumentReaderConfig`を使用すると、MarkdownDocumentReaderの動作をカスタマイズできます。

- `horizontalRuleCreateDocument`: `true`に設定すると、Markdown内の水平線（水平罫線）によって新しい`Document`オブジェクトが作成されます。
- `includeCodeBlock`: `true`に設定すると、コードブロックが周囲のテキストと同じ`Document`に含まれます。`false`の場合、コードブロックは個別の`Document`オブジェクトを作成します。
- `includeBlockquote`: `true`に設定すると、引用ブロックが周囲のテキストと同じ`Document`に含まれます。`false`の場合、引用ブロックは個別の`Document`オブジェクトを作成します。
- `additionalMetadata`: 作成されたすべての`Document`オブジェクトにカスタムメタデータを追加できるようにします。

#### サンプルドキュメント: code.md {#_sample_document_code_md}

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

動作: MarkdownDocumentReaderはMarkdownコンテンツを処理し、設定に基づいてDocumentオブジェクトを作成します。

- 見出しはDocumentオブジェクトのメタデータになります。
- 段落はDocumentオブジェクトのコンテンツになります。
- コードブロックは、独自のDocumentオブジェクトに分割することも、周囲のテキストと含めることもできます。
- 引用ブロックは、独自のDocumentオブジェクトに分割することも、周囲のテキストと含めることもできます。
- 水平線を使用して、コンテンツを個別のDocumentオブジェクトに分割できます。

リーダーは、インラインコード、リスト、テキストスタイルなどのフォーマットをDocumentオブジェクトのコンテンツ内に保持します。

### PDF Page {#_pdf_page}

`PagePdfDocumentReader`は、Apache PdfBoxライブラリを使用してPDFドキュメントを解析します。

#### 依存関係 {#_dependencies_3}

MavenまたはGradleを使用してプロジェクトに依存関係を追加します。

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

#### 例 {#_example_6}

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

### PDF Paragraph {#_pdf_paragraph}

`ParagraphPdfDocumentReader`は、PDFのカタログ情報（目次など）を使用して入力PDFをテキストの段落に分割し、段落ごとに単一の`Document`を出力します。
注: すべてのPDFドキュメントにPDFカタログが含まれているわけではありません。

#### 依存関係 {#_dependencies_4}

MavenまたはGradleを使用してプロジェクトに依存関係を追加します。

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

#### 例 {#_example_7}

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

`TikaDocumentReader`はApache Tikaを使用して、PDF、DOC/DOCX、PPT/PPTX、HTMLなどのさまざまなドキュメント形式からテキストを抽出します。サポートされている形式の完全なリストについては、[Tikaのドキュメント](https://tika.apache.org/3.1.0/formats.html)を参照してください。

#### 依存関係 {#_dependencies_5}

MavenまたはGradleを使用してプロジェクトに依存関係を追加します。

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

#### 例 {#_example_8}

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

#### 抽出テキストの制限 {#_limiting_the_extracted_text}

抽出されたテキストはメモリ内に保持されるため、リーダーはドキュメントごとに最大で`TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）文字を抽出し、ドキュメントがその制限を超えた場合は`IllegalStateException`をスローします。
これにより、大きなドキュメントによってJVMヒープが枯渇するのを防ぎます。

この制限は絶対的な上限であり、Apache Tikaが独自に適用する保護策を補完するものです。
Tikaは入力に対して抽出テキストが不釣り合いに大きいドキュメントを拒否しますが、その保護は入力サイズに相対的であるため、十分に入力が大きい場合は制限に引っかかることなく任意の量のテキストに展開される可能性があります。

より大きなドキュメントを読み込むには明示的な制限値を渡すか、制限を完全に無効にするには`-1`を渡します。
抽出されたテキストはメモリ内に保持されるため、制限の無効化は信頼できるソースからのドキュメントに対してのみ安全です。

```java
List<Document> loadText() {
    TikaDocumentReader tikaDocumentReader = new TikaDocumentReader(this.resource, 20_000_000,
            ExtractedTextFormatter.defaults());
    return tikaDocumentReader.read();
}
```

この制限は抽出されるテキストを制限するものであり、入力自体のサイズを制限するものではありません。
信頼できないソースからのドキュメントを扱う場合は、アップロード用の`spring.servlet.multipart.max-file-size`プロパティなどを利用して、入力自体のサイズも制限してください。

## Transformer {#_transformers}

### TextSplitter {#_textsplitter}

`TextSplitter`は、AIモデルのコンテキストウィンドウに収まるようにドキュメントを分割するのに役立つ抽象基底クラスです。

### TokenTextSplitter {#_tokentextsplitter}

`TokenTextSplitter`は、トークン数に基づいてテキストをチャンクに分割する`TextSplitter`の実装です。設定可能なエンコーディングタイプ（例: `CL100K_BASE`、`P50K_BASE`、`O200K_BASE`）をサポートし、デフォルトは`CL100K_BASE`です。

#### 使用方法 {#_usage}

##### 基本的な使用方法 {#_basic_usage}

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

##### カスタムエンコーディングタイプ {#_custom_encoding_type}

トークン化に使用されるエンコーディングタイプを設定できます。これは、異なるトークナイザーを使用するモデルを扱う場合に役立ちます。

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withEncodingType(EncodingType.O200K_BASE)
    .withChunkSize(1000)
    .build();
```

##### カスタム句読点マーク {#_custom_punctuation_marks}

テキストを意味のあるチャンクに分割するために使用される句読点マークをカスタマイズできます。これは特に国際化に役立ちます。

```java
@Component
class MyInternationalTextSplitter {

    public List<Document> splitChineseText(List<Document> documents) {
        // 中国語の句読点を使用
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withMinChunkSizeChars(350)
            .withPunctuationMarks(List.of('。', '？', '！', '；'))  // 中国語の句読点
            .build();

        return splitter.apply(documents);
    }

    public List<Document> splitWithCustomMarks(List<Document> documents) {
        // 英語とその他の句読点を混在
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withPunctuationMarks(List.of('.', '?', '!', '\n', ';', ':', '。'))
            .build();

        return splitter.apply(documents);
    }
}
```

##### チャンクのオーバーラップ {#_chunk_overlap}

デフォルトでは、連続するチャンク間でテキストは共有されません。
そのため、チャンクの境界にかかる文は2つのチャンクにまたがって分割され、どちらのチャンクにも完全な文としては保持されません。
チャンクのオーバーラップを設定すると、各チャンクを直前のチャンクの末尾のトークンから開始させることができます。

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withChunkSize(800)
    .withChunkOverlap(100)
    .build();
```

オーバーラップを設定すると、「set the timeout to 30 seconds（タイムアウトを30秒に設定）」のような境界付近のテキストが少なくとも1つのチャンクに完全に現れるため、検索で見つけられるようになります。
オーバーラップはチャンクサイズにカウントされるため、チャンクが`chunkSize`より大きくなることはありません。
共有されたトークンは出現するチャンクごとに保存および埋め込み（エンベディング）が行われるため、ストレージと埋め込みのコストが増加します。
オーバーラップは0以上、かつ`chunkSize`未満でなければなりません。

#### 設定 {#_configuration_2}

インスタンスを作成するには`TokenTextSplitter.builder()`を使用してください。ビルダーへの移行に伴い、すべてのコンストラクタは非推奨となりました。

#### パラメータ {#_parameters_4}

- `encodingType`: 使用するトークナイザーのエンコーディングタイプ（デフォルト: `CL100K_BASE`）。サポートされている値には`CL100K_BASE`、`P50K_BASE`、`O200K_BASE`が含まれます。
- `chunkSize`: 各テキストチャンクの目標サイズ（トークン単位、デフォルト: 800）。
- `chunkOverlap`: 各チャンクが直前のチャンクの末尾から繰り返すトークン数（デフォルト: 0、オーバーラップなし）。
- `minChunkSizeChars`: 各テキストチャンクの最小サイズ（文字数単位、デフォルト: 350）。
- `minChunkLengthToEmbed`: 含めるチャンクの最小長（デフォルト: 5）。
- `maxNumChunks`: テキストから生成するチャンクの最大数（デフォルト: 10000）。
- `keepSeparator`: チャンク内に区切り文字（改行など）を保持するかどうか（デフォルト: true）。
- `punctuationMarks`: 分割用の文の境界として使用する文字のリスト（デフォルト: `.`, `?`, `!`, `\n`）。

#### 動作 {#_behavior_4}

`TokenTextSplitter`はテキストコンテンツを次のように処理します。

1. CL100K_BASEエンコーディングを使用して、入力テキストをトークンにエンコードします。
2. エンコードされたテキストを`chunkSize`に基づいてチャンクに分割します。
3. 各チャンクに対して：

   1. チャンクをテキストにデコードして戻します。
   2. **合計トークン数がチャンクサイズを超えている場合に限り**、`minChunkSizeChars`以降で適切なブレークポイント（設定された`punctuationMarks`を使用）を見つけようとします。
   3. ブレークポイントが見つかった場合、そのポイントでチャンクを切り詰めます。
   4. チャンクをトリミングし、`keepSeparator`設定に基づいてオプションで改行文字を削除します。
   5. 結果のチャンクが`minChunkLengthToEmbed`より長い場合、出力に追加されます。
   6. 次のチャンクは、このチャンクが終了した場所から開始するか、オーバーラップが設定されている場合は`chunkOverlap`トークン前部から開始します。

4. このプロセスは、すべてのトークンが処理されるか、`maxNumChunks`に達するまで続きます。
5. 残りのテキストがある場合、それが`minChunkLengthToEmbed`より長ければ最後のチャンクとして追加されます。

::: warning
句読点ベースの分割は、トークン数がチャンクサイズを超えている場合にのみ適用されます。チャンクサイズと完全に一致するか、それより小さいテキストは、句読点に基づく切り詰めが行われずに単一のチャンクとして返されます。これにより、小さなテキストの不要な分割を防ぎます。
:::

#### 例 {#_example_9}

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

- `TokenTextSplitter`は`jtokkit`ライブラリのCL100K_BASEエンコーディングを使用しており、これは新しいOpenAIモデルと互換性があります。
- スプリッターは、可能な限り文の境界で区切ることにより、意味のあるチャンクを作成しようとします。
- 元のドキュメントのメタデータは保持され、そのドキュメントから派生したすべてのチャンクにコピーされます。
- 元のドキュメントのコンテンツフォーマッター（設定されている場合）も、`copyContentFormatter`が`true`（デフォルトの動作）に設定されている場合、派生チャンクにコピーされます。
- このスプリッターは、トークン制限のある大規模言語モデル向けにテキストを準備するのに特に役立ち、各チャンクがモデルの処理能力内に収まるようにします。
- **カスタム句読点マーク**: デフォルトの句読点マーク（`.`, `?`, `!`, `\n`）は英文テキストに適しています。他の言語や特殊なコンテンツの場合は、ビルダーの`withPunctuationMarks()`メソッドを使用して句読点マークをカスタマイズしてください。
- **パフォーマンスに関する考慮事項**: スプリッターは任意の数の句読点マークを処理できますが、チャンクごとに各マークがチェックされるため、最適なパフォーマンスを得るにはリストを適度に小さく（20文字未満）保つことをお勧めします。
- **拡張性**: `getLastPunctuationIndex(String)`メソッドは`protected`であるため、サブクラスで句読点の検出ロジックをオーバーライドして特殊なユースケースに対応できます。
- **小さなテキストの処理**: バージョン2.0以降、小さなテキスト（トークン数がチャンクサイズ以下）は句読点マークで分割されなくなり、サイズ制限にすでに収まっているコンテンツの不必要な断片化が防止されます。

### ContentFormatTransformer {#_contentformattransformer}

すべてのドキュメントにわたって統一されたコンテンツ形式を保証します。

### KeywordMetadataEnricher {#_keywordmetadataenricher}

`KeywordMetadataEnricher`は、生成AIモデルを使用してドキュメントのコンテンツからキーワードを抽出し、メタデータとして追加する`DocumentTransformer`です。

#### 使用方法 {#_usage_2}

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

        // またはカスタムテンプレートを使用
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
               .keywordsTemplate(YOUR_CUSTOM_TEMPLATE)
               .build();

        return enricher.apply(documents);
    }
}
```

#### コンストラクタオプション {#_constructor_options_3}

`KeywordMetadataEnricher`には2つのコンストラクタオプションが用意されています。

1. `KeywordMetadataEnricher(ChatModel chatModel, int keywordCount)`: デフォルトのテンプレートを使用して、指定された数のキーワードを抽出します。
2. `KeywordMetadataEnricher(ChatModel chatModel, PromptTemplate keywordsTemplate)`: キーワード抽出にカスタムテンプレートを使用します。

#### 動作 {#_behavior_5}

`KeywordMetadataEnricher`はドキュメントを次のように処理します。

1. 入力ドキュメントごとに、ドキュメントのコンテンツを使用してプロンプトを作成します。
2. このプロンプトを指定された`ChatModel`に送信してキーワードを生成します。
3. 生成されたキーワードは、"excerpt_keywords"というキーでドキュメントのメタデータに追加されます。
4. エンリッチされたドキュメントが返されます。

#### カスタマイズ {#_customization}

デフォルトのテンプレートを使用することも、`keywordsTemplate`パラメータを介してテンプレートをカスタマイズすることもできます。
デフォルトのテンプレートは以下の通りです。

```java
\{context_str}. Give %s unique keywords for this document. Format as comma separated. Keywords:
```

ここで、`{context_str}`はドキュメントのコンテンツに置き換えられ、`%s`は指定されたキーワード数に置き換えられます。

#### 例 {#_example_10}

```java
ChatModel chatModel = // チャットモデルを初期化
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

// またはカスタムテンプレートを使用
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

- `KeywordMetadataEnricher`がキーワードを生成するには、機能する`ChatModel`が必要です。
- キーワード数は1以上である必要があります。
- このエンリッチャーは、処理された各ドキュメントに"excerpt_keywords"メタデータフィールドを追加します。
- 生成されたキーワードはカンマ区切りの文字列として返されます。
- このエンリッチャーは、ドキュメントの検索性を向上させたり、ドキュメントのタグやカテゴリを生成したりするのに特に役立ちます。
- Builderパターンでは、`keywordsTemplate`パラメータが設定されている場合、`keywordCount`パラメータは無視されます。

### SummaryMetadataEnricher {#_summarymetadataenricher}

`SummaryMetadataEnricher`は、生成AIモデルを使用してドキュメントの要約を作成し、メタデータとして追加する`DocumentTransformer`です。現在のドキュメントだけでなく、隣接するドキュメント（前後のドキュメント）の要約も生成できます。

#### 使用方法 {#_usage_3}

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

#### コンストラクタ {#_constructor}

`SummaryMetadataEnricher`には2つのコンストラクタが用意されています。

1. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes)`
2. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes, String summaryTemplate, MetadataMode metadataMode)`

#### パラメータ {#_parameters_5}

- `chatModel`: 要約の生成に使用されるAIモデル。
- `summaryTypes`: 生成する要約を示す`SummaryType`列挙型の値のリスト（PREVIOUS、CURRENT、NEXT）。
- `summaryTemplate`: 要約生成用のカスタムテンプレート（オプション）。
- `metadataMode`: 要約を生成する際にドキュメントのメタデータをどのように処理するかを指定（オプション）。

#### 動作 {#_behavior_6}

`SummaryMetadataEnricher`はドキュメントを次のように処理します。

1. 入力ドキュメントごとに、ドキュメントのコンテンツと指定された要約テンプレートを使用してプロンプトを作成します。
2. このプロンプトを指定された`ChatModel`に送信して要約を生成します。
3. 指定された`summaryTypes`に応じて、各ドキュメントに次のメタデータを追加します。

   - `section_summary`: 現在のドキュメントの要約。
   - `prev_section_summary`: 前のドキュメントの要約（利用可能で要求された場合）。
   - `next_section_summary`: 次のドキュメントの要約（利用可能で要求された場合）。

4. エンリッチされたドキュメントが返されます。

#### カスタマイズ {#_customization_2}

カスタムの`summaryTemplate`を指定することで、要約生成プロンプトをカスタマイズできます。デフォルトのテンプレートは以下の通りです。

```java
"""
Here is the content of the section:
{context_str}

Summarize the key topics and entities of the section.

Summary:
"""
```

#### 例 {#_example_11}

```java
ChatModel chatModel = // チャットモデルを初期化
SummaryMetadataEnricher enricher = new SummaryMetadataEnricher(chatModel,
    List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));

Document doc1 = new Document("Content of document 1");
Document doc2 = new Document("Content of document 2");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc1, this.doc2));

// エンリッチされたドキュメントのメタデータを確認
for (Document doc : enrichedDocs) {
    System.out.println("Current summary: " + doc.getMetadata().get("section_summary"));
    System.out.println("Previous summary: " + doc.getMetadata().get("prev_section_summary"));
    System.out.println("Next summary: " + doc.getMetadata().get("next_section_summary"));
}
```

提供された例は、期待される動作を示しています。

- 2つのドキュメントのリストの場合、両方のドキュメントが`section_summary`を受け取ります。
- 最初のドキュメントは`next_section_summary`を受け取りますが、`prev_section_summary`は受け取りません。
- 2番目のドキュメントは`prev_section_summary`を受け取りますが、`next_section_summary`は受け取りません。
- 最初のドキュメントの`section_summary`は、2番目のドキュメントの`prev_section_summary`と一致します。
- 最初のドキュメントの`next_section_summary`は、2番目のドキュメントの`section_summary`と一致します。

#### 注意事項 {#_notes_5}

- `SummaryMetadataEnricher`が要約を生成するには、機能する`ChatModel`が必要です。
- エンリッチャーは任意のサイズのドキュメントリストを処理でき、最初と最後のドキュメントのエッジケースも適切に処理します。
- このエンリッチャーは、コンテキストを考慮した要約を作成するのに特に役立ち、一連のドキュメントにおける関係性をより深く理解できるようにします。
- `MetadataMode`パラメータを使用すると、既存のメタデータを要約生成プロセスにどのように組み込むかを制御できます。

## Writer {#_writers}

### File {#_file}

`FileDocumentWriter`は、`Document`オブジェクトのリストのコンテンツをファイルに書き込む`DocumentWriter`の実装です。

#### 使用方法 {#_usage_4}

```java
@Component
class MyDocumentWriter {

    public void writeDocuments(List<Document> documents) {
        FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, false);
        writer.accept(documents);
    }
}
```

#### コンストラクタ {#_constructors}

`FileDocumentWriter`には3つのコンストラクタが用意されています。

1. `FileDocumentWriter(String fileName)`
2. `FileDocumentWriter(String fileName, boolean withDocumentMarkers)`
3. `FileDocumentWriter(String fileName, boolean withDocumentMarkers, MetadataMode metadataMode, boolean append)`

#### パラメータ {#_parameters_6}

- `fileName`: ドキュメントを書き込むファイルの名前。
- `withDocumentMarkers`: 出力にドキュメントマーカーを含めるかどうか（デフォルト: false）。
- `metadataMode`: ファイルに書き込むドキュメントのコンテンツを指定（デフォルト: MetadataMode.NONE）。
- `append`: trueの場合、データはファイルの先頭ではなく末尾に書き込まれます（デフォルト: false）。

#### 動作 {#_behavior_7}

`FileDocumentWriter`はドキュメントを次のように処理します。

1. 指定されたファイル名でFileWriterを開きます。
2. 入力リスト内の各ドキュメントに対して：

   1. `withDocumentMarkers`がtrueの場合、ドキュメントのインデックスとページ番号を含むドキュメントマーカーを書き込みます。
   2. 指定された`metadataMode`に基づいて、フォーマットされたドキュメントのコンテンツを書き込みます。

3. すべてのドキュメントが書き込まれた後、ファイルが閉じられます。

#### ドキュメントマーカー {#_document_markers}

`withDocumentMarkers`がtrueに設定されている場合、ライターは次の形式で各ドキュメントのマーカーを含めます。

```
### Doc: [index], pages:[start_page_number,end_page_number]
```

#### メタデータの処理 {#_metadata_handling}

ライターは2つの特定のメタデータキーを使用します。

- `page_number`: ドキュメントの開始ページ番号を表します。
- `end_page_number`: ドキュメントの終了ページ番号を表します。

これらはドキュメントマーカーを書き込む際に使用されます。

#### 例 {#_example_12}

```java
List<Document> documents = // ドキュメントを初期化
FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, true);
writer.accept(documents);
```

これにより、ドキュメントマーカーを含め、利用可能なすべてのメタデータを使用して、すべてのドキュメントが"output.txt"に書き込まれ、ファイルが既に存在する場合は追記されます。

#### 注意事項 {#_notes_6}

- ライターは`FileWriter`を使用するため、オペレーティングシステムのデフォルトの文字エンコーディングでテキストファイルを書き込みます。
- 書き込み中にエラーが発生した場合、元の例外を原因とする`RuntimeException`がスローされます。
- `metadataMode`パラメータを使用すると、書き込まれるコンテンツに既存のメタデータをどのように組み込むかを制御できます。
- このライターは、ドキュメントコレクションのデバッグや、人間が読める形式の出力を作成するのに特に役立ちます。

### VectorStore {#_vectorstore}

さまざまなベクターストアとの統合を提供します。
完全な一覧については、[ベクターDBのドキュメント](./vectordbs.md)を参照してください。