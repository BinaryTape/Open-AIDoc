# Anthropic Citations

Anthropic의 [Citations API](https://docs.anthropic.com/en/docs/build-with-claude/citations)를 사용하면 Claude가 응답을 생성할 때 제공된 문서의 특정 부분을 참조할 수 있습니다.
프롬프트에 인용 문서가 포함되어 있으면 Claude는 출처 자료를 인용할 수 있으며, 인용 메타데이터(문자 범위, 페이지 번호 또는 콘텐츠 블록)가 응답 메타데이터로 반환됩니다.

인용(Citation) 기능은 다음과 같은 측면을 개선하는 데 도움이 됩니다.

- ***정확도 검증***: 사용자가 출처 자료를 바탕으로 Claude의 응답을 검증할 수 있습니다.
- ***투명성***: 응답을 생성하는 데 문서의 어느 부분이 구체적으로 활용되었는지 확인할 수 있습니다.
- ***규정 준수***: 규제가 엄격한 산업군에서 요구하는 출처 명시 요건을 충족합니다.
- ***신뢰성***: 정보의 출처를 명확히 보여줌으로써 신뢰도를 높입니다.

::: info
**지원 모델**

모든 활성 Claude 모델에서 인용 기능을 지원합니다.

**문서 유형**

다음 세 가지 유형의 인용 문서가 지원됩니다.

- ***일반 텍스트(Plain Text)***: 문자 단위 인용을 지원하는 텍스트 콘텐츠
- ***PDF***: 페이지 단위 인용을 지원하는 PDF 문서
- ***커스텀 콘텐츠(Custom Content)***: 블록 단위 인용을 지원하는 사용자 정의 콘텐츠 블록
:::

## 인용 문서 생성 {#_creating_citation_documents}

`AnthropicCitationDocument` 빌더를 사용하여 인용 가능한 문서를 생성합니다.

### 일반 텍스트 문서 {#_plain_text_documents}

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889 in Paris, France. " +
               "It stands 330 meters tall and was designed by Gustave Eiffel.")
    .title("Eiffel Tower Facts")
    .citationsEnabled(true)
    .build();
```

### PDF 문서 {#_pdf_documents}

```java
// 파일 경로로부터 생성
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdfFile("path/to/document.pdf")
    .title("Technical Specification")
    .citationsEnabled(true)
    .build();

// 바이트 배열로부터 생성
byte[] pdfBytes = loadPdfBytes();
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Product Manual")
    .citationsEnabled(true)
    .build();
```

### 커스텀 콘텐츠 블록 {#_custom_content_blocks}

더 세밀한 단위로 인용을 제어하려면 커스텀 콘텐츠 블록을 사용합니다.

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .customContent(
        "The Great Wall of China is approximately 21,196 kilometers long.",
        "It was built over many centuries, starting in the 7th century BC.",
        "The wall was constructed to protect Chinese states from invasions."
    )
    .title("Great Wall Facts")
    .citationsEnabled(true)
    .build();
```

## 요청에서 인용 사용 {#_using_citations_in_requests}

채팅 옵션에 인용 문서를 포함합니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "When was the Eiffel Tower built and how tall is it?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);
```

### 여러 문서 사용 {#_multiple_documents}

Claude가 참조할 수 있도록 여러 문서를 제공할 수 있습니다.

```java
AnthropicCitationDocument parisDoc = AnthropicCitationDocument.builder()
    .plainText("Paris is the capital city of France with a population of 2.1 million.")
    .title("Paris Information")
    .citationsEnabled(true)
    .build();

AnthropicCitationDocument eiffelDoc = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was designed by Gustave Eiffel for the 1889 World's Fair.")
    .title("Eiffel Tower History")
    .citationsEnabled(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "What is the capital of France and who designed the Eiffel Tower?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .citationDocuments(parisDoc, eiffelDoc)
            .build()
    )
);
```

## 인용 문서 캐싱 {#_caching_citation_documents}

인용 문서는 첫 번째 사용자 메시지의 일부로 전송되며, 보통 크기가 크고 요청 간에 동일하게 유지되므로 [프롬프트 캐싱](./prompt-caching.md)에 매우 적합합니다.
`NONE` 또는 `TOOLS_ONLY` 이외의 캐시 전략이 활성화되면 마지막 인용 문서 블록에 캐시 중단점(cache breakpoint)이 설정됩니다.
이 중단점은 요청의 모든 문서를 포함하며, Anthropic은 동일한 문서를 전송하는 후속 요청에서 해당 문서들을 캐시로부터 읽어옵니다.

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Annual Report")
    .citationsEnabled(true)
    .build();

AnthropicChatOptions options = AnthropicChatOptions.builder()
    .citationDocuments(document)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();
```

문서 중단점은 `MessageType.SYSTEM` TTL을 사용하며, 요청당 허용되는 4개의 캐시 중단점 중 하나를 사용합니다.
`TOOLS_ONLY`는 문서를 캐시하지 않는데, 문서 블록에 중단점을 설정하면 그 앞에 오는 시스템 프롬프트도 함께 캐시되기 때문입니다.

멀티턴 대화에서는 문서가 첫 번째 사용자 메시지에만 첨부되므로 대화가 진행되어도 캐시된 접두사(cached prefix)가 안정적으로 유지됩니다.

## 인용 정보 접근 {#_accessing_citations}

인용 정보는 응답 메타데이터에 포함되어 반환됩니다.

```java
ChatResponse response = chatModel.call(prompt);

// 메타데이터에서 인용 목록 가져오기
@SuppressWarnings("unchecked")
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

// 선택 사항: 메타데이터에서 인용 개수를 직접 가져오기
Integer citationCount = (Integer) response.getMetadata().get("citationCount");
System.out.println("Total citations: " + citationCount);

// 각 인용 정보 처리
for (Citation citation : citations) {
    System.out.println("Document: " + citation.getDocumentTitle());
    System.out.println("Location: " + citation.getLocationDescription());
    System.out.println("Cited text: " + citation.getCitedText());
    System.out.println("Document index: " + citation.getDocumentIndex());
    System.out.println();
}
```

## 인용 유형 {#_citation_types}

인용 정보에는 문서 유형에 따라 서로 다른 위치 정보가 포함됩니다.

### 문자 위치(일반 텍스트) {#_character_location_plain_text}

일반 텍스트 문서의 경우 인용 정보에 문자 인덱스가 포함됩니다.

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CHAR_LOCATION) {
    int start = citation.getStartCharIndex();
    int end = citation.getEndCharIndex();
    String text = citation.getCitedText();
    System.out.println("Characters " + start + "-" + end + ": " + text);
}
```

### 페이지 위치(PDF) {#_page_location_pdf}

PDF 문서의 경우 인용 정보에 페이지 번호가 포함됩니다.

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.PAGE_LOCATION) {
    int startPage = citation.getStartPageNumber();
    int endPage = citation.getEndPageNumber();
    System.out.println("Pages " + startPage + "-" + endPage);
}
```

### 콘텐츠 블록 위치(커스텀 콘텐츠) {#_content_block_location_custom_content}

커스텀 콘텐츠의 경우 특정 콘텐츠 블록을 참조합니다.

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CONTENT_BLOCK_LOCATION) {
    int startBlock = citation.getStartBlockIndex();
    int endBlock = citation.getEndBlockIndex();
    System.out.println("Content blocks " + startBlock + "-" + endBlock);
}
```

## 전체 예제 {#_complete_example}

다음은 인용 기능 사용 방법을 보여주는 전체 예제입니다.

```java
// 인용 문서 생성
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("Spring AI is an application framework for AI engineering. " +
               "It provides a Spring-friendly API for developing AI applications. " +
               "The framework includes abstractions for chat models, embedding models, " +
               "and vector databases.")
    .title("Spring AI Overview")
    .citationsEnabled(true)
    .build();

// 문서와 함께 모델 호출
ChatResponse response = chatModel.call(
    new Prompt(
        "What is Spring AI?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);

// 응답 출력
System.out.println("Response: " + response.getResult().getOutput().getText());
System.out.println("\nCitations:");

// 인용 정보 처리
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

if (citations != null && !citations.isEmpty()) {
    for (int i = 0; i < citations.size(); i++) {
        Citation citation = citations.get(i);
        System.out.println("\n[" + (i + 1) + "] " + citation.getDocumentTitle());
        System.out.println("    Location: " + citation.getLocationDescription());
        System.out.println("    Text: " + citation.getCitedText());
    }
} else {
    System.out.println("No citations were provided in the response.");
}
```

## 모범 사례 {#_best_practices}

1. ***설명적인 제목 사용***: 사용자가 인용에서 출처를 쉽게 식별할 수 있도록 인용 문서에 의미 있는 제목을 지정하세요.
2. ***null 인용 검사***: 모든 응답에 인용이 포함되는 것은 아니므로, 인용 메타데이터에 접근하기 전에 항상 해당 메타데이터가 존재하는지 확인하세요.
3. ***문서 크기 고려***: 문서가 클수록 더 많은 컨텍스트를 제공하지만 입력 토큰을 더 많이 소모하며 응답 시간에 영향을 줄 수 있습니다.
4. ***여러 문서 활용***: 여러 출처에 걸친 질문에 답변할 때는 여러 번 호출하지 말고 단일 요청에 관련된 모든 문서를 함께 제공하세요.
5. ***적절한 문서 유형 선택***: 단순한 콘텐츠에는 일반 텍스트를, 기존 문서에는 PDF를, 인용 단위를 세밀하게 제어해야 하는 경우에는 커스텀 콘텐츠 블록을 선택하세요.

## 인용 문서 옵션 {#_citation_document_options}

### Context 필드 {#_context_field}

선택적으로 인용되지는 않지만 Claude의 이해를 돕기 위한 문서 컨텍스트를 제공할 수 있습니다.

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("...")
    .title("Legal Contract")
    .context("This is a merger agreement dated January 2024 between Company A and Company B")
    .build();
```

### 인용 제어 {#_controlling_citations}

기본적으로 모든 문서에서 인용 기능이 비활성화되어 있습니다(옵트인 방식).
인용을 활성화하려면 명시적으로 `citationsEnabled(true)`를 설정하세요.

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889...")
    .title("Historical Facts")
    .citationsEnabled(true)  // 이 문서에 대한 인용을 명시적으로 활성화
    .build();
```

배경 컨텍스트용으로 인용 없이 문서를 제공할 수도 있습니다.

```java
AnthropicCitationDocument backgroundDoc = AnthropicCitationDocument.builder()
    .plainText("Background information about the industry...")
    .title("Context Document")
    // citationsEnabled의 기본값은 false - Claude가 이를 활용하지만 인용하지는 않음
    .build();
```

::: info
Anthropic은 단일 요청 내의 모든 문서에 대해 일관된 인용 설정을 요구합니다.
동일한 요청 내에서 인용이 활성화된 문서와 비활성화된 문서를 혼합하여 사용할 수 없습니다.
:::