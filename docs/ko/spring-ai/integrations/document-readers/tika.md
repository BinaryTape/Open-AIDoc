# Tika (DOCX, PPTX, HTML…)

## 의존성 {#_dependencies}

Maven 또는 Gradle을 사용하여 프로젝트에 의존성을 추가합니다.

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

## 예제 {#_example}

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

## 추출 텍스트 제한하기 {#_limiting_the_extracted_text}

추출된 텍스트는 메모리에 유지되므로, 리더는 문서당 최대 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`(10,000,000) 글자까지만 추출하며 문서가 해당 제한을 초과하면 `IllegalStateException`을 발생시킵니다.
이를 통해 대용량 문서로 인해 JVM 힙 메모리가 소진되는 것을 방지합니다.

이 제한은 절대적인 상한선 역할을 하며 Apache Tika 자체적으로 적용하는 보호 장치를 보완합니다.
Tika는 추출된 텍스트가 입력 크기에 비해 지나치게 많은 문서를 거부하지만, 이 보호 장치는 입력 크기에 비례하여 동작하므로 입력 크기가 충분히 크다면 보호 장치에 걸리지 않고도 임의의 방대한 텍스트로 확장될 수 있습니다.

더 큰 문서를 읽으려면 명시적인 제한값을 전달하거나, 제한을 완전히 비활성화하려면 `-1`을 전달합니다.
추출된 텍스트는 메모리에 유지되기 때문에, 제한을 비활성화하는 것은 신뢰할 수 있는 소스의 문서에 대해서만 안전합니다.

```java
List<Document> loadText() {
    TikaDocumentReader tikaDocumentReader = new TikaDocumentReader(this.resource, 20_000_000,
            ExtractedTextFormatter.defaults());
    return tikaDocumentReader.read();
}
```

이 제한은 입력 크기가 아니라 추출되는 텍스트를 제한합니다.
신뢰할 수 없는 소스에서 전달된 문서인 경우, 업로드 시 `spring.servlet.multipart.max-file-size` 속성을 사용하는 등의 방식을 통해 입력 자체의 크기도 함께 제한해야 합니다.