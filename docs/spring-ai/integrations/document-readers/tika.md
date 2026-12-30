# Tika (DOCX, PPTX, HTML…)

## 依赖项 {#_dependencies}

使用 Maven 或 Gradle 将依赖项添加到您的项目中。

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

## 示例 {#_example}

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

## 限制提取的文本 {#_limiting_the_extracted_text}

提取的文本保存在内存中，因此读取器每个文档最多提取 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS` (10,000,000) 个字符；如果文档超过该限制，则会抛出 `IllegalStateException`。
这可以防止大型文档耗尽 JVM 堆。

该限制是一个绝对上限，是对 Apache Tika 自身所应用的防护机制的补充。
Tika 会拒绝提取出的文本与其输入不成比例的文档，但该防护是相对于输入大小的，因此足够大的输入仍可能会膨胀为任意数量的文本而不会触发该防护。

传入显式限制以读取更大的文档，或传入 `-1` 完全禁用该限制。
由于提取的文本保存在内存中，因此仅对于来自受信任来源的文档，禁用限制才是安全的。

```java
List<Document> loadText() {
    TikaDocumentReader tikaDocumentReader = new TikaDocumentReader(this.resource, 20_000_000,
            ExtractedTextFormatter.defaults());
    return tikaDocumentReader.read();
}
```

该限制约束的是提取的文本，而不是输入的大小。
当文档来自不受信任的来源时，还应限制输入本身的大小，例如通过用于上传的 `spring.servlet.multipart.max-file-size` 属性。