# Markdown 文件讀取器

`MarkdownDocumentReader` 負責處理 Markdown 文件，並將其轉換為 `Document` 物件清單。

## 相依性 {#_dependencies}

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

## 範例 {#_example}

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

- `horizontalRuleCreateDocument`：當設為 `true` 時，Markdown 中的分隔線將會建立新的 `Document` 物件。
- `includeCodeBlock`：當設為 `true` 時，程式碼區塊將與周圍的文字包含在同一個 `Document` 中。
  當設為 `false` 時，程式碼區塊會建立獨立的 `Document` 物件。
- `includeBlockquote`：當設為 `true` 時，引文區塊將與周圍的文字包含在同一個 `Document` 中。
  當設為 `false` 時，引文區塊會建立獨立的 `Document` 物件。
- `additionalMetadata`：允許你為所有建立的 `Document` 物件新增自訂元資料。

## 讀取多個檔案 {#_reading_multiple_files}

`MarkdownDocumentReader` 的 `String` 建構函式會讀取單一資源，該資源與其他文件讀取器一樣，是透過 `DefaultResourceLoader` 解析。
它們會拒絕位置模式，例如 `classpath:docs/**.md` 或以 `classpath**:` 開頭的位置。

若要讀取與模式相符的所有資源，請使用 `ResourcePatternResolver` 解析它們，並傳遞給接受 `List<Resource>` 的建構函式：

```java
Resource[] resources = new PathMatchingResourcePatternResolver().getResources("classpath:docs/*.md");
MarkdownDocumentReader reader = new MarkdownDocumentReader(List.of(resources), config);
List<Document> documents = reader.get();
```

在 Spring 應用程式中，`ApplicationContext` 本身即是一個 `ResourcePatternResolver`，透過 `@Value("classpath:docs/*.md")` 插入的 `Resource[]` 也會以相同方式解析。

::: info
傳遞給 `MarkdownDocumentReader` 的位置（無論是單一位置還是模式），都應由你的應用程式定義，而非衍生自不受信任的輸入。
:::

## 範例文件：code.md {#_sample_document_code_md}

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

行為：MarkdownDocumentReader 會處理 Markdown 內容，並根據配置建立 Document 物件：

- 標題會成為 Document 物件中的元資料。
- 段落會成為 Document 物件的內容。
- 程式碼區塊可拆分為獨立的 Document 物件，或與周圍文字包含在一起。
- 引文區塊可拆分為獨立的 Document 物件，或與周圍文字包含在一起。
- 分隔線可用於將內容分割成獨立的 Document 物件。

讀取器會在 Document 物件的內容中保留內嵌程式碼、清單以及文字樣式等格式。