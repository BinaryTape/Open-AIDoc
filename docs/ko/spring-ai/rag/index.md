# 검색 증강 생성 (Retrieval Augmented Generation)

검색 증강 생성(Retrieval Augmented Generation, RAG)은 긴 형식의 콘텐츠 처리, 사실적 정확성 및 맥락 인식에 어려움을 겪는 대규모 언어 모델(LLM)의 한계를 극복하는 데 유용한 기법입니다.

Spring AI는 직접 커스텀 RAG 플로우를 구축하거나 `Advisor` API를 사용하여 기본 제공(out-of-the-box) RAG 플로우를 활용할 수 있는 모듈식 아키텍처를 제공함으로써 RAG를 지원합니다.

::: info
검색 증강 생성에 대한 자세한 내용은 [개념](../concepts.md#concept-rag) 섹션에서 확인할 수 있습니다.
:::

## Advisors {#_advisors}

Spring AI는 `Advisor` API를 통해 일반적인 RAG 플로우를 위한 기본 지원을 제공합니다.

`QuestionAnswerAdvisor` 또는 `VectorStoreChatMemoryAdvisor`를 사용하려면 프로젝트에 `spring-ai-vector-store-advisor` 의존성을 추가해야 합니다.

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

### QuestionAnswerAdvisor {#_questionansweradvisor}

벡터 데이터베이스는 AI 모델이 알지 못하는 데이터를 저장합니다.
사용자의 질문이 AI 모델로 전송되면, `QuestionAnswerAdvisor`는 벡터 데이터베이스에서 사용자 질문과 관련된 문서를 쿼리합니다.

벡터 데이터베이스로부터 받은 응답은 사용자 텍스트에 추가되어 AI 모델이 응답을 생성하는 데 필요한 컨텍스트를 제공합니다.

이미 `VectorStore`에 데이터를 로드했다고 가정하면, `ChatClient`에 `QuestionAnswerAdvisor` 인스턴스를 제공하여 검색 증강 생성(RAG)을 수행할 수 있습니다.

```java
ChatResponse response = ChatClient.builder(chatModel)
        .build().prompt()
        .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
        .user(userText)
        .call()
        .chatResponse();
```

이 예제에서 `QuestionAnswerAdvisor`는 벡터 데이터베이스의 모든 문서에 대해 유사도 검색(similarity search)을 수행합니다.
검색 대상 문서 유형을 제한하기 위해 `SearchRequest`는 모든 `VectorStore`에서 이식 가능한 SQL 형태의 필터 표현식을 사용할 수 있습니다.

이 필터 표현식은 `QuestionAnswerAdvisor`를 생성할 때 구성하여 모든 `ChatClient` 요청에 항상 적용되도록 하거나, 요청별 런타임에 제공할 수도 있습니다.

다음은 임계값(threshold)이 `0.8`이고 상위 `6`개의 결과를 반환하도록 `QuestionAnswerAdvisor` 인스턴스를 생성하는 방법입니다.

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
        .build();
```

#### 동적 필터 표현식 (Dynamic Filter Expressions) {#_dynamic_filter_expressions}

`FILTER_EXPRESSION` 어드바이저 컨텍스트 파라미터를 사용하여 런타임에 `SearchRequest` 필터 표현식을 업데이트합니다.

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().build())
        .build())
    .build();

// 런타임에 필터 표현식 업데이트
String content = this.chatClient.prompt()
    .user("Please answer my question XYZ")
    .advisors(a -> a.param(QuestionAnswerAdvisor.FILTER_EXPRESSION, "type == 'Spring'"))
    .call()
    .content();
```

`FILTER_EXPRESSION` 파라미터를 사용하면 제공된 표현식을 기반으로 검색 결과를 동적으로 필터링할 수 있습니다.

#### 커스텀 템플릿 (Custom Template) {#_custom_template}

`QuestionAnswerAdvisor`는 기본 템플릿을 사용하여 검색된 문서로 사용자 질문을 증강합니다.
`.promptTemplate()` 빌더 메서드를 통해 직접 만든 `PromptTemplate` 객체를 제공하여 이 동작을 커스터마이징할 수 있습니다.

::: info
여기에서 제공되는 `PromptTemplate`은 어드바이저가 검색된 컨텍스트를 사용자 쿼리와 병합하는 방식을 커스터마이징합니다.
이는 어드바이저가 실행되기 **전**에 초기 사용자/시스템 프롬프트 콘텐츠의 렌더링에 영향을 미치는 `ChatClient` 자체의 `TemplateRenderer` 설정(`.templateRenderer()` 사용)과는 다릅니다.
클라이언트 수준의 템플릿 렌더링에 대한 자세한 내용은 [ChatClient 프롬프트 템플릿](../chatclient/basics.md#_prompt_templates)을 참조하세요.
:::

커스텀 `PromptTemplate`은 모든 `TemplateRenderer` 구현체를 사용할 수 있습니다.
기본적으로는 [StringTemplate](https://www.stringtemplate.org/) 엔진 기반의 `StTemplateRenderer`를 사용합니다.
템플릿에는 다음 두 개의 플레이스홀더가 반드시 포함되어야 합니다.

- 사용자 질문을 받기 위한 `query` 플레이스홀더
- 검색된 컨텍스트를 받기 위한 `question_answer_context` 플레이스홀더

```java
PromptTemplate customPromptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            <query>

            Context information is below.

			---------------------
			<question_answer_context>
			---------------------

			Given the context information and no prior knowledge, answer the query.

			Follow these rules:

			1. If the answer is not in the context, just say that you don't know.
			2. Avoid statements like "Based on the context..." or "The provided information...".
            """)
    .build();

    String question = "Where does the adventure of Anacletus and Birba take place?";

    QuestionAnswerAdvisor qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .promptTemplate(customPromptTemplate)
        .build();

    String response = ChatClient.builder(chatModel).build()
        .prompt(question)
        .advisors(qaAdvisor)
        .call()
        .content();
```

::: info
`QuestionAnswerAdvisor.Builder.userTextAdvise()` 메서드는 제거되었습니다.
대신 `.promptTemplate()`을 사용하세요.
:::

### RetrievalAugmentationAdvisor {#_retrievalaugmentationadvisor}

Spring AI에는 자체 RAG 플로우를 구축하는 데 사용할 수 있는 [RAG 모듈 라이브러리](./modules.md)가 포함되어 있습니다.
`RetrievalAugmentationAdvisor`는 모듈식 아키텍처를 기반으로 가장 일반적인 RAG 플로우에 대한 즉시 사용 가능한 구현을 제공하는 `Advisor`입니다.

`RetrievalAugmentationAdvisor`를 사용하려면 프로젝트에 `spring-ai-rag` 의존성을 추가해야 합니다.

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-rag</artifactId>
</dependency>
```

#### 순차적 RAG 플로우 (Sequential RAG Flows) {#_sequential_rag_flows}

##### 단순 RAG (Naive RAG) {#_naive_rag}

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .user(question)
        .call()
        .content();
```

기본적으로 `RetrievalAugmentationAdvisor`는 검색된 컨텍스트가 비어 있는 것을 허용하지 않습니다.
컨텍스트가 비어 있으면 모델이 사용자 쿼리에 답변하지 않도록 지시합니다.
다음과 같이 빈 컨텍스트를 허용하도록 설정할 수 있습니다.

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .queryAugmenter(ContextualQueryAugmenter.builder()
                .allowEmptyContext(true)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .user(question)
        .call()
        .content();
```

`VectorStoreDocumentRetriever`는 메타데이터를 기반으로 검색 결과를 필터링하기 위한 `Filter.Expression`을 받습니다.
`VectorStoreDocumentRetriever`를 인스턴스화할 때 지정하거나, `FILTER_EXPRESSION` 어드바이저 컨텍스트 파라미터를 사용하여 요청별 런타임에 제공할 수 있습니다.

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .advisors(a -> a.param(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "type == 'Spring'"))
        .user(question)
        .call()
        .content();
```

자세한 내용은 [VectorStoreDocumentRetriever](./modules.md#_vectorstoredocumentretriever)를 참조하세요.

##### 고급 RAG (Advanced RAG) {#_advanced_rag}

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .queryTransformers(RewriteQueryTransformer.builder()
                .chatClientBuilder(chatClientBuilder.build().mutate())
                .build())
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .user(question)
        .call()
        .content();
```

`QueryExpander`는 하나의 쿼리를 여러 개의 쿼리로 확장합니다.
어드바이저는 자체 `TaskExecutor`에서 각 쿼리에 대한 문서를 병렬로 검색하고, `DocumentJoiner`는 그 결과를 단일 목록으로 병합합니다.

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .queryExpander(MultiQueryExpander.builder()
                .chatClientBuilder(chatClientBuilder.build().mutate())
                .numberOfQueries(3)
                .build())
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .documentJoiner(new ConcatenationDocumentJoiner())
        .taskExecutor(taskExecutor)
        .build();
```

쿼리 확장기가 없으면 어드바이저는 단일 쿼리만 실행합니다.
기본 조이너는 중복을 제거하고 점수별로 문서를 정렬하는 `ConcatenationDocumentJoiner`입니다.
기본 태스크 실행기는 현재 관찰(observation)과 같은 호출 스레드의 스레드 로컬(thread-local) 컨텍스트를 검색 태스크로 전파하는 4~16개 스레드 규모의 `ThreadPoolTaskExecutor`입니다.
사용 가능한 모듈에 대해서는 [쿼리 확장 (Query Expansion)](./modules.md#_query_expansion) 및 [문서 조인 (Document Join)](./modules.md#_document_join)을 참조하세요.

또한 `DocumentPostProcessor` API를 사용하여 검색된 문서를 모델에 전달하기 전에 후처리할 수도 있습니다.
예를 들어, 이러한 인터페이스를 사용하여 쿼리와의 관련성을 기반으로 검색된 문서의 재순위화(re-ranking)를 수행하거나, 관련이 없거나 중복된 문서를 제거하거나, 각 문서의 내용을 압축하여 노이즈와 중복성을 줄일 수 있습니다.

### 어드바이저 순서 및 툴 호출 루프 {#rag-advisor-order}

`QuestionAnswerAdvisor`와 `RetrievalAugmentationAdvisor`의 기본 순서(order)는 모두 `0`입니다.
`ToolCallingAdvisor`의 순서는 `Ordered.HIGHEST_PRECEDENCE + 300`(`ToolCallingAdvisor.DEFAULT_ORDER`)이므로, 기본적으로 두 RAG 어드바이저 모두 [툴 호출 루프](../tools/loop.md#the-tool-calling-loop) 내부에서 실행됩니다.
모델이 툴을 호출할 때 루프는 각 툴 호출 라운드가 끝난 후 어드바이저 체인을 따라 새 요청을 보냅니다.
그런 다음 RAG 어드바이저는 이러한 각 요청의 사용자 메시지에 대해 다시 검색하고 증강합니다.
툴 호출이 없으면 루프는 단 한 번만 돌고 어드바이저도 한 번만 실행됩니다.

`ChatClient` 호출당 한 번만 검색하도록 하려면 두 빌더 중 하나의 `order()` 메서드를 사용하여 `ToolCallingAdvisor.DEFAULT_ORDER`보다 낮은 순서로 설정합니다. 이렇게 하면 어드바이저가 루프 외부에 배치됩니다.

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .order(ToolCallingAdvisor.DEFAULT_ORDER - 50)
        .build();
```

세션 메모리 어드바이저(`Ordered.HIGHEST_PRECEDENCE + 1000`)와 같이 더 높은 순서를 가진 어드바이저는 증강된 사용자 메시지를 받게 됩니다.
순서가 메모리에 미치는 영향에 대한 자세한 내용은 [메모리와 툴 루프](../tools/loop.md#memory-and-the-tool-loop)를 참조하세요.

### 응답에 포함된 검색 문서 {#rag-retrieved-documents}

두 어드바이저 모두 사용한 문서를 `ChatResponse`의 메타데이터에 추가합니다.

| 어드바이저 | 메타데이터 키 | 값 |
| --- | --- | --- |
| `QuestionAnswerAdvisor` | `QuestionAnswerAdvisor.RETRIEVED_DOCUMENTS` (`"qa_retrieved_documents"`) | 벡터 스토어 검색에서 반환된 `List<Document>`입니다. |
| `RetrievalAugmentationAdvisor` | `RetrievalAugmentationAdvisor.DOCUMENT_CONTEXT` (`"rag_document_context"`) | 조인 및 후처리 후 쿼리 증강기(query augmenter)로 전달된 `List<Document>`입니다. |

```java
ChatResponse response = chatClient.prompt()
        .advisors(qaAdvisor)
        .user(question)
        .call()
        .chatResponse();

List<Document> documents = response.getMetadata().get(QuestionAnswerAdvisor.RETRIEVED_DOCUMENTS);
```

`ChatClientResponse`의 어드바이저 컨텍스트(`.call().chatClientResponse().context()`)도 동일한 키 아래에 동일한 목록을 보관합니다.
스트리밍 시에는 종료 이유(finish reason)를 전달하는 응답에만 메타데이터가 포함됩니다.

## 이 섹션의 내용 {#_in_this_section}

- [모듈식 RAG (Modular RAG)](./modules.md)
- [ETL 파이프라인 (ETL Pipeline)](./etl/index.md)
- [벡터 스토어 API (Vector Store API)](./vector-store/index.md)
- [시맨틱 캐싱 (Semantic Caching)](./semantic-cache.md)