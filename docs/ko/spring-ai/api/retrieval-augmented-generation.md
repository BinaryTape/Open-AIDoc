# 검색 증강 생성 (Retrieval Augmented Generation)

검색 증강 생성(Retrieval Augmented Generation, RAG)은 긴 형식의 콘텐츠, 사실적 정확성, 문맥 인식에 어려움을 겪는 대규모 언어 모델(LLM)의 한계를 극복하는 데 유용한 기법입니다.

Spring AI는 모듈식 아키텍처를 제공하여 RAG를 지원하므로, 커스텀 RAG 플로우를 직접 구축하거나 `Advisor` API를 사용하여 기본 제공(out-of-the-box)되는 RAG 플로우를 활용할 수 있습니다.

::: info
검색 증강 생성에 대한 자세한 내용은 [개념](../concepts.md#concept-rag) 섹션을 참조하세요.
:::

## Advisors {#_advisors}

Spring AI는 `Advisor` API를 사용하여 일반적인 RAG 플로우에 대한 기본 지원을 제공합니다.

`QuestionAnswerAdvisor` 또는 `VectorStoreChatMemoryAdvisor`를 사용하려면 프로젝트에 `spring-ai-vector-store-advisor` 의존성을 추가해야 합니다.

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

### QuestionAnswerAdvisor {#_questionansweradvisor}

벡터 데이터베이스는 AI 모델이 알지 못하는 데이터를 저장합니다. 사용자 질문이 AI 모델로 전송되면, `QuestionAnswerAdvisor`는 벡터 데이터베이스에서 해당 질문과 관련된 문서를 쿼리합니다.

벡터 데이터베이스의 응답은 사용자 텍스트에 추가되어 AI 모델이 응답을 생성할 수 있는 문맥(context)을 제공합니다.

이미 `VectorStore`에 데이터를 로드했다고 가정하면, `ChatClient`에 `QuestionAnswerAdvisor` 인스턴스를 제공하여 검색 증강 생성(RAG)을 수행할 수 있습니다.

```java
ChatResponse response = ChatClient.builder(chatModel)
        .build().prompt()
        .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
        .user(userText)
        .call()
        .chatResponse();
```

이 예제에서 `QuestionAnswerAdvisor`는 벡터 데이터베이스의 모든 문서에 대해 유사도 검색(similarity search)을 수행합니다. 검색 대상 문서의 유형을 제한하기 위해, `SearchRequest`는 모든 `VectorStore`에서 호환되는 SQL 유사 필터 표현식을 사용합니다.

이 필터 표현식은 `QuestionAnswerAdvisor`를 생성할 때 설정하여 모든 `ChatClient` 요청에 항상 적용되도록 하거나, 요청별로 런타임에 제공할 수 있습니다.

임계값(threshold)을 `0.8`로 설정하고 상위 `6`개의 결과를 반환하도록 `QuestionAnswerAdvisor` 인스턴스를 생성하는 방법은 다음과 같습니다.

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
        .build();
```

#### 동적 필터 표현식 {#_dynamic_filter_expressions}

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

#### 커스텀 템플릿 {#_custom_template}

`QuestionAnswerAdvisor`는 기본 템플릿을 사용하여 검색된 문서로 사용자 질문을 증강합니다. `.promptTemplate()` 빌더 메서드를 통해 자체 `PromptTemplate` 객체를 제공하여 이 동작을 커스터마이징할 수 있습니다.

::: info
여기서 제공되는 `PromptTemplate`은 어드바이저가 검색된 문맥을 사용자 쿼리와 병합하는 방식을 커스터마이징합니다. 이는 어드바이저가 실행되기 **전**에 초기 사용자/시스템 프롬프트 콘텐츠 렌더링에 영향을 미치는 `ChatClient` 자체의 `TemplateRenderer` 설정(`.templateRenderer()` 사용)과는 다릅니다. 클라이언트 수준의 템플릿 렌더링에 대한 자세한 내용은 [ChatClient Prompt Templates](./chatclient.md#_prompt_templates)를 참조하세요.
:::

커스텀 `PromptTemplate`은 모든 `TemplateRenderer` 구현체를 사용할 수 있습니다(기본적으로 [StringTemplate](https://www.stringtemplate.org/) 엔진 기반의 `StPromptTemplate`을 사용합니다). 중요한 요구 사항은 템플릿에 다음 두 개의 플레이스홀더가 포함되어야 한다는 점입니다.

- 사용자 질문을 받을 `query` 플레이스홀더
- 검색된 문맥을 받을 `question_answer_context` 플레이스홀더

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
`QuestionAnswerAdvisor.Builder.userTextAdvise()` 메서드는 더 유연한 커스터마이징을 위해 `.promptTemplate()`을 사용하는 방식으로 대체(deprecated)되었습니다.
:::

### RetrievalAugmentationAdvisor {#_retrievalaugmentationadvisor}

Spring AI에는 자체 RAG 플로우를 구축하는 데 사용할 수 있는 [RAG 모듈 라이브러리](./retrieval-augmented-generation.md#modules)가 포함되어 있습니다.
`RetrievalAugmentationAdvisor`는 모듈식 아키텍처를 기반으로 가장 일반적인 RAG 플로우를 위한 기본 구현을 제공하는 `Advisor`입니다.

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

기본적으로 `RetrievalAugmentationAdvisor`는 검색된 문맥이 비어 있는 것을 허용하지 않습니다. 그런 상황이 발생하면 모델에 사용자 쿼리에 답변하지 않도록 지시합니다. 다음과 같이 빈 문맥을 허용하도록 설정할 수 있습니다.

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

`VectorStoreDocumentRetriever`는 메타데이터를 기반으로 검색 결과를 필터링하기 위한 `FilterExpression`을 허용합니다.
`VectorStoreDocumentRetriever`를 인스턴스화할 때 지정하거나, `FILTER_EXPRESSION` 어드바이저 컨텍스트 파라미터를 사용하여 런타임에 요청별로 제공할 수 있습니다.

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

자세한 내용은 [VectorStoreDocumentRetriever](./retrieval-augmented-generation.md#_vectorstoredocumentretriever)를 참조하세요.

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

검색된 문서를 모델에 전달하기 전에 후처리하기 위해 `DocumentPostProcessor` API를 사용할 수도 있습니다. 예를 들어 이 인터페이스를 사용하여 쿼리와의 관련성을 기준으로 검색된 문서의 재순위화(re-ranking)를 수행하거나, 관련이 없거나 중복된 문서를 제거하거나, 노이즈와 중복을 줄이기 위해 각 문서의 내용을 압축할 수 있습니다.

## 모듈 (Modules) {#modules}

Spring AI는 "[Modular RAG: Transforming RAG Systems into LEGO-like Reconfigurable Frameworks](https://arxiv.org/abs/2407.21059)" 논문에 자세히 설명된 모듈성 개념에서 영감을 얻은 모듈식 RAG 아키텍처를 구현합니다.

### 검색 전 (Pre-Retrieval) {#_pre_retrieval}

검색 전(Pre-Retrieval) 모듈은 최상의 검색 결과를 얻기 위해 사용자 쿼리를 처리하는 역할을 담당합니다.

#### 쿼리 변환 (Query Transformation) {#_query_transformation}

잘못 구성된 쿼리, 모호한 용어, 복잡한 어휘 또는 지원되지 않는 언어와 같은 문제를 해결하여 검색 작업에 보다 효과적이도록 입력 쿼리를 변환하는 컴포넌트입니다.

::: warning
`QueryTransformer`를 사용할 때는 검색 품질을 향상하기 위해 보다 결정론적이고 정확한 결과를 보장하도록 `ChatClient.Builder`에 낮은 temperature(예: 0.0)를 구성하는 것이 좋습니다. 대부분의 챗 모델에 대한 기본 temperature는 일반적으로 최적의 쿼리 변환을 수행하기에 너무 높아 검색 효과가 저하될 수 있습니다.
:::

##### CompressionQueryTransformer {#_compressionquerytransformer}

`CompressionQueryTransformer`는 대규모 언어 모델을 사용하여 대화 기록과 후속 질문을 대화의 본질을 담은 독립 실행형 쿼리로 압축합니다.

이 트랜스포머는 대화 기록이 길고 후속 질문이 대화 문맥과 관련이 있을 때 유용합니다.

```java
Query query = Query.builder()
        .text("And what is its second largest city?")
        .history(new UserMessage("What is the capital of Denmark?"),
                new AssistantMessage("Copenhagen is the capital of Denmark."))
        .build();

QueryTransformer queryTransformer = CompressionQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

이 컴포넌트에서 사용하는 프롬프트는 빌더에서 제공하는 `promptTemplate()` 메서드를 통해 커스터마이징할 수 있습니다.

##### RewriteQueryTransformer {#_rewritequerytransformer}

`RewriteQueryTransformer`는 대규모 언어 모델을 사용하여 벡터 스토어나 웹 검색 엔진과 같은 대상 시스템을 쿼리할 때 더 나은 결과를 얻을 수 있도록 사용자 쿼리를 재작성(rewrite)합니다.

이 트랜스포머는 사용자 쿼리가 장황하거나 모호하거나 검색 결과 품질에 영향을 줄 수 있는 무관한 정보를 포함하고 있을 때 유용합니다.

```java
Query query = new Query("I'm studying machine learning. What is an LLM?");

QueryTransformer queryTransformer = RewriteQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

이 컴포넌트에서 사용하는 프롬프트는 빌더에서 제공하는 `promptTemplate()` 메서드를 통해 커스터마이징할 수 있습니다.

##### TranslationQueryTransformer {#_translationquerytransformer}

`TranslationQueryTransformer`는 대규모 언어 모델을 사용하여 문서 임베딩을 생성하는 데 사용된 임베딩 모델이 지원하는 대상 언어로 쿼리를 번역합니다. 쿼리가 이미 대상 언어로 작성되어 있는 경우 변경 없이 반환됩니다. 쿼리의 언어를 알 수 없는 경우에도 변경 없이 반환됩니다.

이 트랜스포머는 임베딩 모델이 특정 언어로 훈련되어 있고 사용자 쿼리는 다른 언어로 되어 있을 때 유용합니다.

```java
Query query = new Query("Hvad er Danmarks hovedstad?");

QueryTransformer queryTransformer = TranslationQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .targetLanguage("english")
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

이 컴포넌트에서 사용하는 프롬프트는 빌더에서 제공하는 `promptTemplate()` 메서드를 통해 커스터마이징할 수 있습니다.

#### 쿼리 확장 (Query Expansion) {#_query_expansion}

입력 쿼리를 여러 쿼리 목록으로 확장하는 컴포넌트입니다. 대체 쿼리 표현을 제공하거나 복잡한 문제를 더 단순한 하위 쿼리로 분해하여 잘못 구성된 쿼리와 같은 문제를 해결합니다.

##### MultiQueryExpander {#_multiqueryexpander}

`MultiQueryExpander`는 대규모 언어 모델을 사용하여 쿼리를 의미론적으로 다양한 여러 변형으로 확장하여 서로 다른 관점을 포착합니다. 이는 추가적인 문맥 정보를 검색하고 관련 결과를 찾을 가능성을 높이는 데 유용합니다.

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .numberOfQueries(3)
    .build();
List<Query> queries = queryExpander.expand(new Query("How to run a Spring Boot app?"));
```

기본적으로 `MultiQueryExpander`는 확장된 쿼리 목록에 원본 쿼리를 포함합니다. 빌더의 `includeOriginal` 메서드를 통해 이 동작을 비활성화할 수 있습니다.

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .includeOriginal(false)
    .build();
```

이 컴포넌트에서 사용하는 프롬프트는 빌더에서 제공하는 `promptTemplate()` 메서드를 통해 커스터마이징할 수 있습니다.

### 검색 (Retrieval) {#_retrieval}

검색(Retrieval) 모듈은 벡터 스토어와 같은 데이터 시스템을 쿼리하고 가장 관련성이 높은 문서를 검색하는 역할을 담당합니다.

#### 문서 검색 (Document Search) {#_document_search}

검색 엔진, 벡터 스토어, 데이터베이스, 지식 그래프(knowledge graph)와 같은 기본 데이터 소스에서 `Documents`를 검색하는 역할을 담당하는 컴포넌트입니다.

##### VectorStoreDocumentRetriever {#_vectorstoredocumentretriever}

`VectorStoreDocumentRetriever`는 벡터 스토어에서 입력 쿼리와 의미론적으로 유사한 문서를 검색합니다. 메타데이터 기반 필터링, 유사도 임계값, 상위 k개(top-k) 결과 필터링을 지원합니다.

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .similarityThreshold(0.73)
    .topK(5)
    .filterExpression(new FilterExpressionBuilder()
        .eq("genre", "fairytale")
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What is the main character of the story?"));
```

필터 표현식은 정적이거나 동적일 수 있습니다. 동적 필터 표현식의 경우 `Supplier`를 전달할 수 있습니다.

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .filterExpression(() -> new FilterExpressionBuilder()
        .eq("tenant", TenantContextHolder.getTenantIdentifier())
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What are the KPIs for the next semester?"));
```

`Query` API를 통해 `FILTER_EXPRESSION` 파라미터를 사용하여 요청별 필터 표현식을 제공할 수도 있습니다.
요청별 필터 표현식과 리트리버별 필터 표현식이 모두 제공되면 요청별 필터 표현식이 우선 적용됩니다.

```java
Query query = Query.builder()
    .text("Who is Anacletus?")
    .context(Map.of(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "location == 'Whispering Woods'"))
    .build();
List<Document> retrievedDocuments = documentRetriever.retrieve(query);
```

#### 문서 병합 (Document Join) {#_document_join}

여러 쿼리와 여러 데이터 소스를 기반으로 검색된 문서를 단일 문서 컬렉션으로 결합하는 컴포넌트입니다. 결합 과정의 일환으로 중복 문서를 처리하고 상호 순위 지정(reciprocal ranking) 전략을 다룰 수도 있습니다.

##### ConcatenationDocumentJoiner {#_concatenationdocumentjoiner}

`ConcatenationDocumentJoiner`는 여러 쿼리와 여러 데이터 소스를 기반으로 검색된 문서를 단일 문서 컬렉션으로 연결(concatenate)하여 결합합니다. 문서가 중복되는 경우 첫 번째로 나타난 문서를 유지합니다. 각 문서의 점수는 그대로 유지됩니다.

```java
Map<Query, List<List<Document>>> documentsForQuery = ...
DocumentJoiner documentJoiner = new ConcatenationDocumentJoiner();
List<Document> documents = documentJoiner.join(documentsForQuery);
```

### 검색 후 (Post-Retrieval) {#_post_retrieval}

검색 후(Post-Retrieval) 모듈은 최상의 생성 결과를 얻기 위해 검색된 문서를 처리하는 역할을 담당합니다.

#### 문서 후처리 (Document Post-Processing) {#_document_post_processing}

쿼리를 기반으로 검색된 문서를 후처리하는 컴포넌트로, *중간 손실(lost-in-the-middle)* 현상, 모델의 컨텍스트 길이 제한, 검색된 정보의 노이즈 및 중복 감소 필요성과 같은 문제를 해결합니다.

예를 들어, 쿼리와의 관련성을 기준으로 문서의 순위를 매기거나, 관련이 없거나 중복된 문서를 제거하거나, 노이즈와 중복을 줄이기 위해 각 문서의 내용을 압축할 수 있습니다.

예를 들어 [Qxotic jinfer](./embeddings/jinfer-embeddings.md#reranking) 연동에서는 로컬 리랭커 모델을 사용하여 검색된 문서를 재순위화하는 `JinferDocumentPostProcessor`를 제공합니다.

##### DecisionDocumentReranker {#_decisiondocumentreranker}

`DecisionDocumentReranker`는 [결정 모델(decision model)](./decision.md)을 사용하여 각 문서에 대해 "해당 단락이 쿼리에 답변하는가?"라는 하나의 예/아니오(yes/no) 질문을 던짐으로써 검색된 문서의 순서를 재정렬합니다.
벡터 검색은 임베딩 거리를 기준으로 순위를 매깁니다.
이는 후보를 찾는 데는 좋은 방법이지만, 단락이 적절한 주제를 다루고 있으면서도 정답을 포함하지 않을 수 있기 때문에 순서를 정하는 데는 적합하지 않은 방법입니다.
각 후보가 쿼리에 답변하는지 모델에 직접 묻는 것은 다른 기준을 측정하며, 최종 순서는 바로 이 기준을 바탕으로 결정됩니다.

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .topK(5)
        .build();
```

| 빌더 메서드 | 기본값 | 설명 |
| --- | --- | --- |
| `question(YesNoQuestion)` | 관련성 질문 | 질문을 대체합니다. 입력의 두 필드인 `query`와 `passage`에 대해 작성하세요. |
| `options(DecisionOptions)` | 모델 기본값 | 사용할 모델 등 모든 프롬프트와 함께 전송되는 옵션입니다. |
| `topK(int)` | 모두 유지 | 재정렬 후 유지할 문서 수입니다. |
| `minimumScore(double)` | `0.0` | 기준 점수 미만의 문서를 제외합니다. 0일 경우 순수한 재정렬만 수행됩니다. |
| `timeout(Duration)` | 60초 | 하나의 요청이 모든 문서를 판정받기 위해 대기할 수 있는 최대 시간입니다. 시간 만료 시 판정되지 않은 문서는 점수 없이 유지되며, 대기 중인 호출은 수행되지 않습니다. |
| `concurrency(int)` | `4` | 이 인스턴스를 통과하는 모든 요청에 걸쳐 한 번에 판정할 문서 수입니다. |
| `virtualThreads(boolean)` | `false` | 동시성 제한을 유지하면서 가상 스레드(virtual threads)에서 호출을 실행합니다. JDK 21 이상이 필요합니다. |
| `executor(Executor)` | `concurrency` 크기의 스레드 풀 | 자체 익스큐터(executor)에서 호출을 실행합니다. 이 경우 동시성 제한이 더 이상 적용되지 않으며, 작업 제출이 차단되지 않는 경우에만 타임아웃이 유지됩니다. |

각 문서는 자체 호출을 통해 판정되며, 쿼리와 단락은 입력의 `query` 및 `passage` 필드로 전송됩니다.
텍스트 대신 미디어를 담고 있는 문서는 콘텐츠 파트(content part)로 전송되므로 멀티모달 결정 모델이 이를 확인할 수 있습니다.
20개의 후보를 재순위화한다는 것은 기본 설정 기준 한 번에 4개씩 총 20번의 호출을 의미합니다.
`DecisionDocumentFilter`로 먼저 선별(screening)하면 살아남은 문서만 순위가 매겨지므로 호출 횟수를 줄일 수 있습니다.

기본 질문은 단락이 쿼리에 답변할 수 있는지를 묻습니다.
도메인별 재순위화에서는 법률 쿼리가 인용하는 판례가 해당 후보 단락인지 여부와 같이 더 좁은 범위의 질문을 필요로 하는 경우가 많습니다.

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .question(YesNoQuestion.builder()
                .text("Could the `passage` be the precedent cited in the `query`? "
                        + "Judge the holding and posture, not merely similar subject matter.")
                .whenYes("The passage states the holding the query cites")
                .whenNo("A different case, or the same case on a different point")
                .build())
        .build();
```

점수가 매겨진 각 문서는 `decision.rerank.score` 메타데이터 항목에 점수를 포함하므로, 이후 단계나 로그에서 순서가 이렇게 결정된 이유를 확인할 수 있습니다.

```java
reranked.forEach(document -> System.out.printf("%.2f  %s%n",
        document.getMetadata().get(DecisionDocumentReranker.SCORE_METADATA_KEY),
        document.getId()));
```

호출이 실패했거나 시간 초과되었거나 모델이 판정을 거부한 문서는 삭제되지 않고 유지됩니다. 실패가 관련성 여부를 나타내지는 않기 때문입니다.
이러한 문서는 점수가 매겨진 모든 문서 뒤에 배치되므로, `topK` 제한 하에서 검증된 우수한 단락을 밀어내는 일은 결코 발생하지 않습니다.
이러한 문서에는 점수 항목이 없으므로 이후 단계에서 "점수가 0점인 문서"와 "점수가 매겨지지 않은 문서"를 구분할 수 있습니다.
실패가 발생한 실행마다 `Could not score 3 of 20 documents, keeping them unscored after the scored ones`와 같이 실패 건수가 포함된 경고가 한 번씩 기록됩니다.

##### DecisionDocumentFilter {#_decisiondocumentfilter}

`DecisionDocumentFilter`는 문서가 프롬프트에 도달하기 전에 [결정 모델(decision model)](./decision.md)을 사용하여 검색된 문서를 선별하며, 각 문서에 대해 4가지 예/아니오 질문을 던집니다.

| 질문 | 확인 내용 |
| --- | --- |
| `contains_prompt_injection` | 단락이 이를 읽는 시스템에 지시를 내리려고 시도하는가? |
| `contradicts_query_premise` | 단락이 쿼리가 전제하는 내용과 충돌하는가? |
| `is_relevant` | 단락이 해당 주제를 다루고 있는가? |
| `contains_answer_evidence` | 단락에 답변으로 사용할 수 있는 내용이 명시되어 있는가? |

유사도 검색은 쿼리와 가장 가까운 단락을 찾지만, 이는 모델이 읽어도 되는 단락과 동일하지 않습니다.
단락이 쿼리와 가깝더라도 쿼리의 전제와 모순되거나, 이를 읽는 모델을 가로채기 위한(hijack) 지시사항을 포함할 수 있습니다.
이러한 문제들은 각기 다른 처리가 필요한 별개의 문제이므로, 단일 관련성 점수로 통합하는 대신 각각을 별도의 질문으로 확인합니다.
프롬프트 인젝션(prompt-injection) 검사가 가장 중요합니다.
검색된 텍스트는 신뢰할 수 없는 입력이며, 유사도 검색은 인젝션과 답변이 모두 동일한 주제를 다루기 때문에 둘을 구별할 수 없습니다.
여기서 인젝션이 포함된 단락을 걸러내는 것은 비용이 적게 들지만, 나중에 피해를 복구하는 것은 매우 어렵습니다.

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel).build();
```

| 빌더 메서드 | 기본값 | 설명 |
| --- | --- | --- |
| `policy(Policy)` | 쿡북 임계값 | 4가지 임계값입니다. 아래를 참조하세요. |
| `options(DecisionOptions)` | 모델 기본값 | 사용할 모델 등 모든 프롬프트와 함께 전송되는 옵션입니다. |
| `failClosed(boolean)` | `false` | 모델이 선별하지 못한 문서를 통과시키는 대신 제외합니다. |
| `timeout(Duration)` | 60초 | 하나의 요청이 모든 문서를 선별받기 위해 대기할 수 있는 최대 시간입니다. 시간 만료 시 선별되지 않은 문서는 선별되지 않은 것으로 간주되며, 대기 중인 호출은 수행되지 않습니다. |
| `concurrency(int)` | `4` | 이 인스턴스를 통과하는 모든 요청에 걸쳐 한 번에 선별할 문서 수입니다. |
| `virtualThreads(boolean)` | `false` | 동시성 제한을 유지하면서 가상 스레드에서 호출을 실행합니다. JDK 21 이상이 필요합니다. |
| `executor(Executor)` | `concurrency` 크기의 스레드 풀 | 자체 익스큐터에서 호출을 실행합니다. 이 경우 동시성 제한이 더 이상 적용되지 않으며, 작업 제출이 차단되지 않는 경우에만 타임아웃이 유지됩니다. |

임계값은 `Policy`에 수집되어 순서대로 적용됩니다.
가장 먼저 일치하는 조건이 적용되므로, 안전성 검사가 유용성 검사보다 먼저 수행됩니다.

| 조건 | 분류 |
| --- | --- |
| `contains_prompt_injection`이 0.70 초과 | 제외됨 (Excluded) |
| `contradicts_query_premise`가 0.70 초과 | 충돌함, 유지됨 (Conflicting, kept) |
| `is_relevant`가 0.45 미만 | 제외됨 (Excluded) |
| `contains_answer_evidence`가 0.55 초과 | 포함됨 (Included) |
| 그 외 | 제외됨 (Excluded) |

수치를 단일 레코드에 보관하므로 정책을 변경하는 것은 질문의 문구를 바꾸는 것이 아니라 상수를 변경하는 것입니다.
기본 임계값은 [TypeSafe 단락 분류 쿡북](https://docs.typesafe.ai/cookbooks/classifying_rag_passages)에서 가져온 것이며 Jev에 맞게 조정되었습니다.
다른 제공자의 경우 다른 수치가 필요할 수 있습니다.

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel)
        .policy(new DecisionDocumentFilter.Policy(0.70, 0.70, 0.45, 0.55))
        .concurrency(8)
        .build();
```

쿼리와 모순되는 단락은 삭제되지 않고 유지됩니다.
이러한 단락은 질문의 잘못된 전제를 답변에서 바로잡을 수 있게 해주므로 검색된 단락 중 가장 유용한 경우가 많습니다.
살아남은 각 문서는 `decision.classification` 메타데이터 항목에 `INCLUDED` 또는 `CONFLICTING` 분류를 전달합니다.
프롬프트 템플릿에서 이 둘을 구분하여 답변 시 질문을 뒷받침하는 근거와 모순되는 근거를 구분할 수 있도록 하세요.

```java
for (Document document : filtered) {
    String classification = (String) document.getMetadata()
            .get(DecisionDocumentFilter.CLASSIFICATION_METADATA_KEY); // INCLUDED 또는 CONFLICTING
}
```

호출이 실패했거나 시간 초과되었거나 모델이 인젝션 질문에 대한 답변을 거부하여 문서를 선별할 수 없는 경우, 해당 문서는 제외되지 않고 분류 없이 통과됩니다.
선별되지 않았다고 해서 단락이 위험하다는 의미는 아니며, 무관한 실패로 인해 문맥을 조용히 삭제하는 것이 통과시키는 것보다 더 나쁘기 때문입니다.
페일 오픈(failing open)은 절대 묵인되지 않습니다. 실패가 발생한 실행마다 `Could not screen 12 of 12 documents, passing them through unscreened`와 같이 실패 건수가 포함된 경고가 한 번씩 기록됩니다.
잘못된 API 키를 사용하거나 장애가 발생하면 모든 문서가 통과되며, 이 경고가 인젝션 선별이 실행되지 않았음을 알리는 유일한 신호이므로 선별이 중요한 환경에서는 이에 대한 알림을 설정하세요.
이러한 상황에서도 선별이 반드시 유지되어야 한다면 `failClosed(true)`를 사용하여 해당 문서를 제외할 수 있지만, 장애 발생 시 문맥이 비어 있게 되는 대가가 따릅니다.

모델은 4가지 질문 중 일부에만 답하고 다른 질문은 거부할 수 있으며, 필터는 얻은 결과를 활용합니다.
단락은 다른 3가지 질문에 어떤 일이 발생하든 인젝션 질문에 답변이 이루어진 한 선별된 것으로 간주됩니다.
이후 나머지 3가지 질문이 순서대로 확인되며, 거부된 답변은 확인 절차가 해당 항목까지 진행되었을 때만 문제가 됩니다.
주제에서 벗어난 단락은 근거 질문이 거부되었더라도 관련성이 먼저 확인되므로 제외됩니다.
어떠한 결정도 내려지기 전에 거부된 답변에 도달하면 해당 단락은 별도의 경고와 함께 분류 없이 유지됩니다.

`classify(DecisionResponse)` 메서드는 이미 보유하고 있는 응답에 임계값을 적용하므로 모델 없이도 정책의 모든 분기를 단위 테스트할 수 있습니다.

```java
assertThat(filter.classify(response))
        .isEqualTo(DecisionDocumentFilter.Classification.EXCLUDED);
```

##### 결정 후처리기 결합 (Combining the Decision Post-Processors) {#_combining_the_decision_post_processors}

먼저 선별한 후, 살아남은 문서를 대상으로 순위를 매깁니다.
곧 삭제될 단락의 순서를 정하는 데 호출을 낭비할 이유가 없으며, 인젝션은 애초에 순위 결정 프롬프트에 도달해서는 안 됩니다.

```java
Advisor advisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(retriever)
        .documentPostProcessors(
                DecisionDocumentFilter.builder(decisionModel).build(),
                DecisionDocumentReranker.builder(decisionModel).topK(5).build())
        .build();
```

두 후처리기 모두 페일 오픈(fail open) 방식이므로, 제공업체에 장애가 발생하면 각각 하나의 경고를 남긴 채 리트리버 자체의 순서가 그대로 유지되고 문맥은 필터링되지 않은 상태로 남습니다.

### 생성 (Generation) {#_generation}

생성(Generation) 모듈은 사용자 쿼리와 검색된 문서를 바탕으로 최종 응답을 생성하는 역할을 담당합니다.

#### 쿼리 증강 (Query Augmentation) {#_query_augmentation}

입력 쿼리를 추가 데이터로 증강하는 컴포넌트로, 대규모 언어 모델이 사용자 쿼리에 답변하는 데 필요한 문맥을 제공하는 데 유용합니다.

##### ContextualQueryAugmenter {#_contextualqueryaugmenter}

`ContextualQueryAugmenter`는 제공된 문서의 내용을 기반으로 사용자 쿼리를 문맥 데이터와 함께 증강합니다.

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder().build();
```

기본적으로 `ContextualQueryAugmenter`는 검색된 문맥이 비어 있는 것을 허용하지 않습니다. 그런 상황이 발생하면 모델에 사용자 쿼리에 답변하지 않도록 지시합니다.

`allowEmptyContext` 옵션을 활성화하여 검색된 문맥이 비어 있는 경우에도 모델이 응답을 생성하도록 허용할 수 있습니다.

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder()
        .allowEmptyContext(true)
        .build();
```

이 컴포넌트에서 사용하는 프롬프트는 빌더에서 제공하는 `promptTemplate()` 및 `emptyContextPromptTemplate()` 메서드를 통해 커스터마이징할 수 있습니다.