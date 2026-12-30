# Markdown 文档读取器

`MarkdownDocumentReader` 用于处理 Markdown 文档，并将其转换为 `Document` 对象列表。

## 依赖项 {#_dependencies}

使用 Maven 或 Gradle 将依赖项添加到项目中。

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

## 示例 {#_example}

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

`MarkdownDocumentReaderConfig` 允许你自定义 MarkdownDocumentReader 的行为：

- `horizontalRuleCreateDocument`：设置为 `true` 时，Markdown 中的分隔线将创建新的 `Document` 对象。
- `includeCodeBlock`：设置为 `true` 时，代码块将与周围的文本包含在同一个 `Document` 中。设置为 `false` 时，代码块会创建独立的 `Document` 对象。
- `includeBlockquote`：设置为 `true` 时，引用块将与周围的文本包含在同一个 `Document` 中。设置为 `false` 时，引用块会创建独立的 `Document` 对象。
- `additionalMetadata`：允许你向所有创建的 `Document` 对象添加自定义元数据。

## 读取多个文件 {#_reading_multiple_files}

与其他文档读取器类似，`MarkdownDocumentReader` 的 `String` 构造函数读取单个资源，并使用 `DefaultResourceLoader` 进行解析。
它们不支持位置模式（例如 `classpath:docs/**.md`）或以 `classpath**:` 开头的位置。

要读取与模式匹配的所有资源，请使用 `ResourcePatternResolver` 进行解析，并将它们传递给接受 `List<Resource>` 的构造函数：

```java
Resource[] resources = new PathMatchingResourcePatternResolver().getResources("classpath:docs/*.md");
MarkdownDocumentReader reader = new MarkdownDocumentReader(List.of(resources), config);
List<Document> documents = reader.get();
```

在 Spring 应用程序中，`ApplicationContext` 就是一个 `ResourcePatternResolver`，通过 `@Value("classpath:docs/*.md")` 注入的 `Resource[]` 也是以相同方式进行解析的。

::: info
传递给 `MarkdownDocumentReader` 的位置（无论是单个位置还是模式）都应由你的应用程序定义，而不应派生自不受信任的输入。
:::

## 示例文件：code.md {#_sample_document_code_md}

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

行为：MarkdownDocumentReader 处理 Markdown 内容，并根据配置创建 Document 对象：

- 标题会转换为 Document 对象中的元数据。
- 段落会成为 Document 对象的内容。
- 代码块可以拆分为独立的 Document 对象，也可以与周围的文本包含在一起。
- 引用块可以拆分为独立的 Document 对象，也可以与周围的文本包含在一起。
- 分隔线可用于将内容拆分为独立的 Document 对象。

该读取器会在 Document 对象的内容中保留内联代码、列表和文本样式等格式设置。