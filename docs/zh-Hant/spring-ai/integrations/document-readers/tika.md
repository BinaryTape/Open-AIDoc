# Tika (DOCX, PPTX, HTML…)

## 相依性 {#_dependencies}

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

## 範例 {#_example}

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

## 限制擷取的文字 {#_limiting_the_extracted_text}

擷取的文字會保留在記憶體中，因此讀取器每份文件最多擷取 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）個字元，如果文件超過該限制，則會擲回 `IllegalStateException`。
這可防止大型文件耗盡 JVM 堆積。

該限制為絕對上限，並對 Apache Tika 本身套用的防護機制進行補充。
Tika 會拒絕擷取文字與其輸入不成比例的文件，但該防護是相對於輸入的大小而言的，因此足夠大的輸入仍可能會展開成任意數量的文字而不會觸發該防護。

傳入明確的限制以讀取較大的文件，或傳入 `-1` 完全停用該限制。
因為擷取的文字會保留在記憶體中，所以停用限制僅適用於來自受信任來源的文件。

```java
List<Document> loadText() {
    TikaDocumentReader tikaDocumentReader = new TikaDocumentReader(this.resource, 20_000_000,
            ExtractedTextFormatter.defaults());
    return tikaDocumentReader.read();
}
```

該限制僅約束擷取的文字，而非輸入的大小。
當文件來自不受信任的來源時，也請限制輸入本身的大小，例如針對上傳使用 `spring.servlet.multipart.max-file-size` 屬性。