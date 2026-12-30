# Document Transformers

## TextSplitter {#_textsplitter}

`TextSplitter`는 AI 모델의 컨텍스트 윈도우(context window) 크기에 맞게 문서를 분할할 수 있도록 도와주는 추상 기반 클래스입니다.

## TokenTextSplitter {#_tokentextsplitter}

`TokenTextSplitter`는 토큰 수를 기반으로 텍스트를 청크(chunk)로 분할하는 `TextSplitter`의 구현체입니다.
설정 가능한 인코딩 타입(예: `CL100K_BASE`, `P50K_BASE`, `O200K_BASE`)을 지원하며, 기본값은 `CL100K_BASE`입니다.

### 사용법 {#_usage}

#### 기본 사용법 {#_basic_usage}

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

#### 커스텀 인코딩 타입 {#_custom_encoding_type}

토큰화에 사용되는 인코딩 타입을 설정할 수 있습니다.
이는 서로 다른 토크나이저를 사용하는 모델을 다룰 때 유용합니다:

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withEncodingType(EncodingType.O200K_BASE)
    .withChunkSize(1000)
    .build();
```

#### 커스텀 문장 부호 {#_custom_punctuation_marks}

텍스트를 의미 있는 청크로 분할하는 데 사용되는 문장 부호를 커스터마이징할 수 있습니다.
이 기능은 국제화(i18n) 작업에 특히 유용합니다:

```java
@Component
class MyInternationalTextSplitter {

    public List<Document> splitChineseText(List<Document> documents) {
        // 중국어 문장 부호 사용
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withMinChunkSizeChars(350)
            .withPunctuationMarks(List.of('。', '？', '！', '；'))  // 중국어 문장 부호
            .build();

        return splitter.apply(documents);
    }

    public List<Document> splitWithCustomMarks(List<Document> documents) {
        // 영어 및 기타 문장 부호 혼합
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withPunctuationMarks(List.of('.', '?', '!', '\n', ';', ':', '。'))
            .build();

        return splitter.apply(documents);
    }
}
```

#### 청크 오버랩 {#_chunk_overlap}

기본적으로 연속된 청크는 텍스트를 공유하지 않습니다.
따라서 청크 경계에 걸쳐 있는 문장은 두 청크로 쪼개져 어느 쪽 청크에도 온전한 형태로 남지 않게 됩니다.
청크 오버랩(chunk overlap)을 설정하면 각 청크가 이전 청크의 마지막 토큰들로 시작하도록 만들 수 있습니다:

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withChunkSize(800)
    .withChunkOverlap(100)
    .build();
```

오버랩을 사용하면 경계 부근의 텍스트(예: "set the timeout to 30 seconds")가 최소 하나의 청크에는 온전한 형태로 포함되어 검색 시 찾아낼 수 있습니다.
오버랩은 청크 크기에 포함되므로, 청크의 크기가 `chunkSize`보다 커지는 일은 없습니다.
공유된 토큰은 해당 토큰이 포함된 청크마다 한 번씩 저장되고 임베딩되므로, 스토리지 및 임베딩 비용이 증가할 수 있습니다.
오버랩 값은 0 이상이어야 하며 `chunkSize`보다 작아야 합니다.

### 설정 {#_configuration}

인스턴스를 생성할 때는 `TokenTextSplitter.builder()`를 사용합니다.
모든 생성자는 빌더 방식의 도입으로 인해 지원 중단(deprecated)되었습니다.

### 파라미터 {#_parameters}

- `encodingType`: 사용할 토크나이저 인코딩 타입 (기본값: `CL100K_BASE`).
  지원되는 값으로는 `CL100K_BASE`, `P50K_BASE`, `O200K_BASE` 등이 있습니다.
- `chunkSize`: 각 텍스트 청크의 목표 크기(토큰 단위) (기본값: 800).
- `chunkOverlap`: 각 청크가 이전 청크의 끝에서부터 반복하여 가져올 토큰 수 (기본값: 0, 오버랩 없음).
- `minChunkSizeChars`: 각 텍스트 청크의 최소 크기(문자 수 단위) (기본값: 350).
- `minChunkLengthToEmbed`: 포함할 청크의 최소 길이 (기본값: 5).
- `maxNumChunks`: 하나의 텍스트로부터 생성할 수 있는 최대 청크 수 (기본값: 10000).
- `keepSeparator`: 청크 내에 구분 기호(예: 줄바꿈)를 유지할지 여부 (기본값: true).
- `punctuationMarks`: 분할을 위한 문장 경계로 사용할 문자 목록 (기본값: `.`, `?`, `!`, `\n`).

### 동작 방식 {#_behavior}

`TokenTextSplitter`는 텍스트 콘텐츠를 다음과 같이 처리합니다:

1. 설정된 `encodingType`(기본값: `CL100K_BASE`)을 사용하여 입력 텍스트를 토큰으로 인코딩합니다.
2. 인코딩된 텍스트를 `chunkSize`를 기준으로 청크로 분할합니다.
3. 각 청크에 대해 다음을 수행합니다:

   1. 청크를 다시 텍스트로 디코딩합니다.
   2. **전체 토큰 수가 청크 크기를 초과하는 경우에만**, `minChunkSizeChars` 이후에서 설정된 `punctuationMarks`를 사용하여 적절한 분할 지점을 찾으려고 시도합니다.
   3. 분할 지점을 찾으면 해당 지점에서 청크를 자릅니다.
   4. 청크를 트림(trim)하고, `keepSeparator` 설정에 따라 줄바꿈 문자를 선택적으로 제거합니다.
   5. 결과 청크가 `minChunkLengthToEmbed`보다 길면 출력 결과에 추가합니다.
   6. 다음 청크는 현재 청크가 끝난 지점부터 시작하거나, 오버랩이 설정되어 있다면 `chunkOverlap` 토큰만큼 앞선 지점부터 시작합니다.

4. 이 과정은 모든 토큰이 처리되거나 `maxNumChunks`에 도달할 때까지 계속됩니다.
5. 남은 텍스트가 `minChunkLengthToEmbed`보다 긴 경우 최종 청크로 추가됩니다.

::: warning
문장 부호 기반 분할은 토큰 수가 청크 크기를 초과할 때만 적용됩니다.
청크 크기와 정확히 일치하거나 그보다 작은 텍스트는 문장 부호 기반의 분할 없이 단일 청크로 반환됩니다.
이를 통해 작은 텍스트가 불필요하게 분할되는 것을 방지합니다.
:::

### 예제 {#_example}

```java
Document doc1 = new Document("This is a long piece of text that needs to be split into smaller chunks for processing.",
        Map.of("source", "example.txt"));
Document doc2 = new Document("Another document with content that will be split based on token count.",
        Map.of("source", "example2.txt"));

TokenTextSplitter splitter = TokenTextSplitter.builder().build();
List<Document> splitDocuments = splitter.apply(List.of(doc1, doc2));

for (Document doc : splitDocuments) {
    System.out.println("Chunk: " + doc.getText());
    System.out.println("Metadata: " + doc.getMetadata());
}
```

### 참고 사항 {#_notes}

- `TokenTextSplitter`는 `jtokkit` 라이브러리와 설정된 인코딩(기본값: `CL100K_BASE`)을 사용하여 토큰을 계산합니다. 다른 인코딩을 사용하려면 빌더의 `withEncodingType()` 메서드로 설정할 수 있습니다.
- 스플리터는 가능한 한 문장 경계에서 분할하여 의미적으로 완결성 있는 청크를 생성하려고 시도합니다.
- 원본 문서의 메타데이터는 보존되며, 해당 문서에서 파생된 모든 청크에 복사됩니다.
- 원본 문서의 콘텐츠 포맷터(설정된 경우)는 `copyContentFormatter`가 `true`(기본 동작)로 설정되어 있으면 파생된 청크에도 복사됩니다.
- 이 스플리터는 토큰 제한이 있는 대형 언어 모델(LLM)에 입력할 텍스트를 준비할 때 특히 유용하며, 각 청크가 모델의 처리 용량 내에 머물도록 보장합니다.
- **커스텀 문장 부호**: 기본 문장 부호(`.`, `?`, `!`, `\n`)는 영어 텍스트에 적합합니다. 다른 언어나 특수한 콘텐츠의 경우 빌더의 `withPunctuationMarks()` 메서드를 사용하여 문장 부호를 커스터마이징하세요.
- **성능 고려 사항**: 스플리터는 개수에 제한 없이 문장 부호를 처리할 수 있지만, 모든 청크마다 각 문장 부호를 확인하므로 최적의 성능을 위해 목록을 적절한 수준(20자 미만)으로 유지하는 것이 좋습니다.
- **확장성**: `getLastPunctuationIndex(String)` 메서드는 `protected`로 선언되어 있어, 서브클래스에서 특수한 사용 사례에 맞게 문장 부호 감지 로직을 오버라이드할 수 있습니다.
- **작은 텍스트 처리**: 버전 2.0부터는 작은 텍스트(토큰 수가 청크 크기 이하인 경우)를 문장 부호에서 더 이상 분할하지 않으므로, 이미 크기 제한에 부합하는 콘텐츠가 불필요하게 단편화되는 것을 방지합니다.

## ContentFormatTransformer {#_contentformattransformer}

모든 문서에서 일관된 콘텐츠 형식을 보장합니다.

## KeywordMetadataEnricher {#_keywordmetadataenricher}

`KeywordMetadataEnricher`는 생성형 AI 모델을 사용하여 문서 콘텐츠에서 키워드를 추출하고 이를 메타데이터로 추가하는 `DocumentTransformer`입니다.

### 사용법 {#_usage_2}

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

        // 또는 커스텀 템플릿 사용
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
               .keywordsTemplate(YOUR_CUSTOM_TEMPLATE)
               .build();

        return enricher.apply(documents);
    }
}
```

### 생성자 옵션 {#_constructor_options}

`KeywordMetadataEnricher`는 두 가지 생성자 옵션을 제공합니다:

1. `KeywordMetadataEnricher(ChatModel chatModel, int keywordCount)`: 기본 템플릿을 사용하여 지정된 수의 키워드를 추출합니다.
2. `KeywordMetadataEnricher(ChatModel chatModel, PromptTemplate keywordsTemplate)`: 키워드 추출에 커스텀 템플릿을 사용합니다.

### 동작 방식 {#_behavior_2}

`KeywordMetadataEnricher`는 문서를 다음과 같이 처리합니다:

1. 각 입력 문서에 대해 문서의 콘텐츠를 사용하여 프롬프트를 생성합니다.
2. 이 프롬프트를 제공된 `ChatModel`로 전송하여 키워드를 생성합니다.
3. 생성된 키워드는 "excerpt_keywords" 키 아래의 문서 메타데이터에 추가됩니다.
4. 정보가 보강된(enriched) 문서들이 반환됩니다.

### 커스터마이징 {#_customization}

기본 템플릿을 사용하거나 `keywordsTemplate` 파라미터를 통해 템플릿을 커스터마이징할 수 있습니다.
기본 템플릿은 다음과 같습니다:

```java
\{context_str}. Give %s unique keywords for this document. Format as comma separated. Keywords:
```

여기서 `{context_str}`은 문서 콘텐츠로 대체되고, `%s`는 지정된 키워드 개수로 대체됩니다.

### 예제 {#_example_2}

```java
ChatModel chatModel = // chat model 초기화
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

// 또는 커스텀 템플릿 사용
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordsTemplate(new PromptTemplate("Extract 5 important keywords from the following text and separate them with commas:\n{context_str}"))
                .build();

Document doc = new Document("This is a document about artificial intelligence and its applications in modern technology.");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc));

Document enrichedDoc = this.enrichedDocs.get(0);
String keywords = (String) this.enrichedDoc.getMetadata().get("excerpt_keywords");
System.out.println("Extracted keywords: " + keywords);
```

### 참고 사항 {#_notes_2}

- `KeywordMetadataEnricher`가 키워드를 생성하려면 정상 작동하는 `ChatModel`이 필요합니다.
- 키워드 수는 1 이상이어야 합니다.
- 이 enricher는 처리된 각 문서에 "excerpt_keywords" 메타데이터 필드를 추가합니다.
- 생성된 키워드는 쉼표로 구분된 문자열로 반환됩니다.
- 이 enricher는 문서의 검색 가능성을 향상시키고 문서의 태그나 카테고리를 생성할 때 특히 유용합니다.
- 빌더 패턴에서 `keywordsTemplate` 파라미터가 설정되면 `keywordCount` 파라미터는 무시됩니다.

## SummaryMetadataEnricher {#_summarymetadataenricher}

`SummaryMetadataEnricher`는 생성형 AI 모델을 사용하여 문서의 요약을 생성하고 이를 메타데이터로 추가하는 `DocumentTransformer`입니다.
현재 문서뿐만 아니라 인접한 문서(이전 및 다음 문서)에 대한 요약도 생성할 수 있습니다.

### 사용법 {#_usage_3}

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

### 생성자 {#_constructor}

`SummaryMetadataEnricher`는 두 가지 생성자를 제공합니다:

1. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes)`
2. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes, String summaryTemplate, MetadataMode metadataMode)`

### 파라미터 {#_parameters_2}

- `chatModel`: 요약 생성에 사용되는 AI 모델.
- `summaryTypes`: 생성할 요약 유형(PREVIOUS, CURRENT, NEXT)을 지정하는 `SummaryType` 열거형 값 목록.
- `summaryTemplate`: 요약 생성을 위한 커스텀 템플릿 (선택 사항).
- `metadataMode`: 요약 생성 시 문서 메타데이터를 처리하는 방식을 지정 (선택 사항).

### 동작 방식 {#_behavior_3}

`SummaryMetadataEnricher`는 문서를 다음과 같이 처리합니다:

1. 각 입력 문서에 대해 문서 콘텐츠와 지정된 요약 템플릿을 사용하여 프롬프트를 생성합니다.
2. 이 프롬프트를 제공된 `ChatModel`로 전송하여 요약을 생성합니다.
3. 지정된 `summaryTypes`에 따라 각 문서에 다음 메타데이터를 추가합니다:

   - `section_summary`: 현재 문서의 요약.
   - `prev_section_summary`: 이전 문서의 요약 (가능하고 요청된 경우).
   - `next_section_summary`: 다음 문서의 요약 (가능하고 요청된 경우).

4. 정보가 보강된 문서들이 반환됩니다.

### 커스터마이징 {#_customization_2}

커스텀 `summaryTemplate`을 제공하여 요약 생성 프롬프트를 커스터마이징할 수 있습니다.
기본 템플릿은 다음과 같습니다:

```java
"""
Here is the content of the section:
{context_str}

Summarize the key topics and entities of the section.

Summary:
"""
```

### 예제 {#_example_3}

```java
ChatModel chatModel = // chat model 초기화
SummaryMetadataEnricher enricher = new SummaryMetadataEnricher(chatModel,
    List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));

Document doc1 = new Document("Content of document 1");
Document doc2 = new Document("Content of document 2");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc1, this.doc2));

// 보강된 문서의 메타데이터 확인
for (Document doc : enrichedDocs) {
    System.out.println("Current summary: " + doc.getMetadata().get("section_summary"));
    System.out.println("Previous summary: " + doc.getMetadata().get("prev_section_summary"));
    System.out.println("Next summary: " + doc.getMetadata().get("next_section_summary"));
}
```

제공된 예제는 다음과 같은 기대 동작을 보여줍니다:

- 두 개의 문서 목록에 대해 두 문서 모두 `section_summary`를 받습니다.
- 첫 번째 문서는 `next_section_summary`를 받지만 `prev_section_summary`는 받지 않습니다.
- 두 번째 문서는 `prev_section_summary`를 받지만 `next_section_summary`는 받지 않습니다.
- 첫 번째 문서의 `section_summary`는 두 번째 문서의 `prev_section_summary`와 일치합니다.
- 첫 번째 문서의 `next_section_summary`는 두 번째 문서의 `section_summary`와 일치합니다.

### 참고 사항 {#_notes_3}

- `SummaryMetadataEnricher`가 요약을 생성하려면 정상 작동하는 `ChatModel`이 필요합니다.
- 이 enricher는 첫 번째 및 마지막 문서에 대한 엣지 케이스를 올바르게 처리하면서 어떤 크기의 문서 목록도 다룰 수 있습니다.
- 이 enricher는 컨텍스트를 인지하는 요약을 생성하는 데 특히 유용하며, 일련의 시퀀스 내에서 문서 간의 관계를 더 잘 이해할 수 있도록 돕습니다.
- `MetadataMode` 파라미터를 사용하면 기존 메타데이터가 요약 생성 프로세스에 어떻게 반영될지를 제어할 수 있습니다.