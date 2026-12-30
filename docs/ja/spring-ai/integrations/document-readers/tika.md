# Tika (DOCX, PPTX, HTML…)

## 依存関係 {#_dependencies}

Maven または Gradle を使用して、プロジェクトに依存関係を追加します。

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

## 例 {#_example}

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

## 抽出されるテキストの制限 {#_limiting_the_extracted_text}

抽出されたテキストはメモリ上に保持されるため、リーダーはドキュメントごとに最大で `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）文字を抽出し、ドキュメントがその制限を超えた場合は `IllegalStateException` をスローします。
これにより、巨大なドキュメントによって JVM ヒープが枯渇するのを防ぎます。

この制限は絶対的な上限値であり、Apache Tika が独自に適用する保護機構を補完するものです。
Tika は入力に対して抽出テキストが不釣り合いに大きいドキュメントを拒否しますが、その保護機構は入力サイズに対する相対的なものであるため、十分に大きな入力であれば保護に引っかかることなく任意の量のテキストへ展開されてしまう可能性があります。

より大きなドキュメントを読み込むには明示的な制限値を渡すか、`-1` を指定して制限を完全に無効化してください。
抽出されたテキストはメモリ上に保持されるため、制限を無効化しても安全なのは信頼できるソースからのドキュメントのみです。

```java
List<Document> loadText() {
    TikaDocumentReader tikaDocumentReader = new TikaDocumentReader(this.resource, 20_000_000,
            ExtractedTextFormatter.defaults());
    return tikaDocumentReader.read();
}
```

この制限は抽出されるテキストを制限するものであり、入力サイズそのものを制限するものではありません。
信頼できないソースからのドキュメントを扱う場合は、アップロード用の `spring.servlet.multipart.max-file-size` プロパティなどを利用して、入力自体のサイズも制限するようにしてください。