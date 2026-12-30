# Markdown Document Reader

`MarkdownDocumentReader` は、Markdown ドキュメントを処理し、`Document` オブジェクトのリストに変換します。

## 依存関係 {#_dependencies}

Maven または Gradle を使用して、プロジェクトに依存関係を追加します。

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

## 例 {#_example}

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

`MarkdownDocumentReaderConfig` を使用すると、MarkdownDocumentReader の動作をカスタマイズできます。

- `horizontalRuleCreateDocument`: `true` に設定すると、Markdown 内の水平線によって新しい `Document` オブジェクトが作成されます。
- `includeCodeBlock`: `true` に設定すると、コードブロックは前後のテキストと同じ `Document` に含まれます。`false` の場合、コードブロックは個別の `Document` オブジェクトを作成します。
- `includeBlockquote`: `true` に設定すると、引用（blockquote）は前後のテキストと同じ `Document` に含まれます。`false` の場合、引用は個別の `Document` オブジェクトを作成します。
- `additionalMetadata`: 作成されたすべての `Document` オブジェクトにカスタムメタデータを追加できます。

## 複数ファイルの読み込み {#_reading_multiple_files}

`MarkdownDocumentReader` の `String` コンストラクタは、他のドキュメントリーダーと同様に、`DefaultResourceLoader` で解決される単一のリソースを読み込みます。
`classpath:docs/**.md` のような場所パターンや、`classpath**:` で始まる場所は拒否されます。

パターンに一致するすべてのリソースを読み込むには、`ResourcePatternResolver` を使用して解決し、`List<Resource>` を受け取るコンストラクタに渡します。

```java
Resource[] resources = new PathMatchingResourcePatternResolver().getResources("classpath:docs/*.md");
MarkdownDocumentReader reader = new MarkdownDocumentReader(List.of(resources), config);
List<Document> documents = reader.get();
```

Spring アプリケーションでは、`ApplicationContext` が `ResourcePatternResolver` であり、`@Value("classpath:docs/*.md")` でインジェクトされた `Resource[]` も同様に解決されます。

::: info
`MarkdownDocumentReader` に渡す場所（単一の場所かパターンかを問わず）は、信頼できない入力から派生したものではなく、アプリケーションによって定義される必要があります。
:::

## サンプルドキュメント: code.md {#_sample_document_code_md}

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

動作: MarkdownDocumentReader は Markdown コンテンツを処理し、設定に基づいて Document オブジェクトを作成します。

- 見出し（Header）は、Document オブジェクトのメタデータになります。
- 段落（Paragraph）は、Document オブジェクトのコンテンツになります。
- コードブロックは、個別の Document オブジェクトに分離することも、前後のテキストに含めることもできます。
- 引用（Blockquote）は、個別の Document オブジェクトに分離することも、前後のテキストに含めることもできます。
- 水平線を使用して、コンテンツを個別の Document オブジェクトに分割できます。

リーダーは、Document オブジェクトのコンテンツ内でインラインコード、リスト、テキスト装飾などのフォーマットを保持します。