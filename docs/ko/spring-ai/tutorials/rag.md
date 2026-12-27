# 내 문서와 대화하기

이 튜토리얼에서는 검색 증강 생성(RAG, Retrieval Augmented Generation)을 사용하여 보유한 문서를 바탕으로 질문에 답변하는 애플리케이션을 빌드합니다.
문서를 벡터 스토어(vector store)에 한 번 로드해 두면, 질문이 들어올 때마다 Spring AI가 관련 단락을 검색하여 프롬프트에 추가합니다.

이 튜토리얼은 [빠른 시작(Quickstart)](../get-started/quickstart.md)의 애플리케이션을 기반으로 빌드됩니다.

## 의존성 추가하기 {#_add_the_dependencies}

빠른 시작의 OpenAI 스타터는 챗 모델과 임베딩 모델을 모두 제공합니다.
`QuestionAnswerAdvisor`가 포함된 모듈을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

## 벡터 스토어 생성하기 {#_create_a_vector_store}

벡터 스토어는 문서의 임베딩을 보관하고 질문과 가장 유사한 임베딩을 찾아냅니다.
이 튜토리얼에서는 별도의 인프라가 필요 없는 인메모리 `SimpleVectorStore`를 사용합니다:

```java
@Configuration
class RagConfiguration {

    @Bean
    VectorStore vectorStore(EmbeddingModel embeddingModel) {
        return SimpleVectorStore.builder(embeddingModel).build();
    }
}
```

::: warning
`SimpleVectorStore`는 테스트 및 데모용으로 제작되었습니다.
그 외의 용도로는 [벡터 스토어 연동](../integrations/vector-stores/index.md) 중 하나를 선택하세요.
이 튜토리얼의 나머지 코드는 변경되지 않습니다.
:::

## 문서 로드하기 {#_load_a_document}

예를 들어 `handbook.txt`와 같은 텍스트 파일을 `src/main/resources`에 배치합니다.
그런 다음 애플리케이션이 시작될 때 이 파일을 읽고, 청크(chunk) 단위로 분할하여 벡터 스토어에 추가합니다:

```java
@Bean
ApplicationRunner loadDocuments(VectorStore vectorStore,
        @Value("classpath:handbook.txt") Resource handbook) {
    return args -> {
        List<Document> documents = new TextReader(handbook).read();
        List<Document> chunks = TokenTextSplitter.builder().build().apply(documents);
        vectorStore.add(chunks);
    };
}
```

`add` 메서드는 각 청크의 임베딩을 계산하여 저장합니다.
질문은 청크와 대조되어 일치 여부를 판별하고 청크가 프롬프트 크기에 맞아야 하므로 분할 작업이 중요합니다.

PDF나 Markdown 등 다른 형식을 읽으려면 [문서 리더(Document Readers)](../integrations/document-readers/index.md)를 참고하세요.

## 문서 기반 질문에 답변하기 {#_answer_questions_from_the_document}

`ChatClient`에 `QuestionAnswerAdvisor`를 추가합니다.
각 요청마다 벡터 스토어에서 질문과 관련된 청크를 검색하여 사용자 텍스트에 추가합니다:

```java
@RestController
class HandbookController {

    private final ChatClient chatClient;

    HandbookController(ChatClient.Builder chatClientBuilder, VectorStore vectorStore) {
        this.chatClient = chatClientBuilder
            .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore).build())
            .build();
    }

    @GetMapping("/ask")
    String ask(@RequestParam String question) {
        return this.chatClient.prompt()
            .user(question)
            .call()
            .content();
    }
}
```

## 실행 및 테스트 {#_run_and_test}

애플리케이션을 시작하고 사용자의 문서로만 답변할 수 있는 내용을 질문해 보세요:

```shell
curl 'http://localhost:8080/ask?question=How+many+vacation+days+do+I+get'
```

## 검색 조정하기 {#_tune_the_retrieval}

어드바이저는 검색할 청크 수와 유사도 기준을 제어하는 `SearchRequest`를 전달받을 수 있습니다:

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
    .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
    .build();
```

## 다음 단계 {#_next_steps}

- [검색 증강 생성(Retrieval Augmented Generation)](../rag/index.md)에서는 메타데이터 기반 필터링을 포함하여 어드바이저에 대해 자세히 설명합니다.
- [모듈형 RAG(Modular RAG)](../rag/modules.md)에서는 쿼리 재작성, 검색기(retriever) 결합, 결과 후처리 방법을 다룹니다.
- [ETL 파이프라인](../rag/etl/index.md)에서는 문서를 읽고, 변환하고, 저장하는 과정을 다룹니다.
- [메타데이터 필터](../rag/vector-store/filters.md)를 통해 데이터의 특정 부분으로 검색 범위를 제한할 수 있습니다.