# Markdown Document Reader

`MarkdownDocumentReader`는 Markdown 문서를 처리하여 `Document` 객체 목록으로 변환합니다.

## 의존성 {#_dependencies}

Maven 또는 Gradle을 사용하여 프로젝트에 의존성을 추가합니다.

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

## 예제 {#_example}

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

`MarkdownDocumentReaderConfig`를 사용하면 `MarkdownDocumentReader`의 동작을 커스터마이즈할 수 있습니다:

- `horizontalRuleCreateDocument`: `true`로 설정하면 Markdown의 수평선(가로줄)이 새로운 `Document` 객체를 생성합니다.
- `includeCodeBlock`: `true`로 설정하면 코드 블록이 주변 텍스트와 동일한 `Document`에 포함됩니다.
  `false`인 경우, 코드 블록은 별도의 `Document` 객체를 생성합니다.
- `includeBlockquote`: `true`로 설정하면 인용문(blockquote)이 주변 텍스트와 동일한 `Document`에 포함됩니다.
  `false`인 경우, 인용문은 별도의 `Document` 객체를 생성합니다.
- `additionalMetadata`: 생성된 모든 `Document` 객체에 커스텀 메타데이터를 추가할 수 있습니다.

## 여러 파일 읽기 {#_reading_multiple_files}

`MarkdownDocumentReader`의 `String` 생성자는 다른 문서 리더와 마찬가지로 `DefaultResourceLoader`로 해석되는 단일 리소스를 읽습니다.
이 생성자는 `classpath:docs/**.md`와 같은 위치 패턴이나 `classpath**:`로 시작하는 위치를 지원하지 않습니다.

패턴과 일치하는 모든 리소스를 읽으려면, `ResourcePatternResolver`를 사용하여 리소스를 해석한 후 `List<Resource>`를 받는 생성자에 전달하세요:

```java
Resource[] resources = new PathMatchingResourcePatternResolver().getResources("classpath:docs/*.md");
MarkdownDocumentReader reader = new MarkdownDocumentReader(List.of(resources), config);
List<Document> documents = reader.get();
```

Spring 애플리케이션에서 `ApplicationContext`는 `ResourcePatternResolver`이며, `@Value("classpath:docs/*.md")`로 주입된 `Resource[]`도 동일한 방식으로 해석됩니다.

::: info
단일 위치이든 패턴이든 관계없이 `MarkdownDocumentReader`에 전달되는 위치는 애플리케이션에서 직접 정의해야 하며, 신뢰할 수 없는 입력으로부터 파생되어서는 안 됩니다.
:::

## 샘플 문서: code.md {#_sample_document_code_md}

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

동작 방식: `MarkdownDocumentReader`는 Markdown 콘텐츠를 처리하고 설정에 따라 `Document` 객체를 생성합니다:

- 헤더는 `Document` 객체의 메타데이터가 됩니다.
- 본문 단락(paragraph)은 `Document` 객체의 콘텐츠가 됩니다.
- 코드 블록은 별도의 `Document` 객체로 분리하거나 주변 텍스트와 함께 포함할 수 있습니다.
- 인용문(blockquote)은 별도의 `Document` 객체로 분리하거나 주변 텍스트와 함께 포함할 수 있습니다.
- 수평선을 사용하여 콘텐츠를 별도의 `Document` 객체로 분할할 수 있습니다.

리더는 `Document` 객체의 콘텐츠 내에서 인라인 코드, 목록, 텍스트 스타일과 같은 서식을 그대로 유지합니다.