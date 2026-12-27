# 모듈형 RAG (Modular RAG)

Spring AI는 "[Modular RAG: Transforming RAG Systems into LEGO-like Reconfigurable Frameworks](https://arxiv.org/abs/2407.21059)" 논문에 자세히 설명된 모듈성 개념에서 영감을 받은 모듈형 RAG 아키텍처를 구현합니다.

## 검색 전 (Pre-Retrieval) {#_pre_retrieval}

검색 전(Pre-Retrieval) 모듈은 최상의 검색 결과를 얻기 위해 사용자 쿼리를 처리하는 역할을 담당합니다.

### 쿼리 변환 (Query Transformation) {#_query_transformation}

잘못 작성된 쿼리, 모호한 용어, 복잡한 어휘 또는 지원되지 않는 언어와 같은 문제를 해결하여 입력 쿼리가 검색 작업에 더욱 효과적이도록 변환하는 컴포넌트입니다.

::: warning
`QueryTransformer`를 사용할 때는 더 결정론적이고 정확한 결과를 보장하여 검색 품질을 개선할 수 있도록 `ChatClient.Builder`에 낮은 temperature(예: 0.0)를 구성하는 것이 좋습니다.
대부분의 챗 모델의 기본 temperature는 최적의 쿼리 변환을 수행하기에는 대체로 너무 높아 검색 효과를 떨어뜨릴 수 있습니다.
:::

#### CompressionQueryTransformer {#_compressionquerytransformer}

`CompressionQueryTransformer`는 대규모 언어 모델(LLM)을 사용하여 대화 이력과 후속 쿼리를 대화의 본질을 담은 독립 실행형 쿼리로 압축합니다.

이 트랜스포머는 대화 이력이 길고 후속 쿼리가 이전 대화 문맥과 관련되어 있을 때 유용합니다.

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

#### RewriteQueryTransformer {#_rewritequerytransformer}

`RewriteQueryTransformer`는 대규모 언어 모델을 사용하여 벡터 저장소나 웹 검색 엔진과 같은 대상 시스템을 쿼리할 때 더 나은 결과를 얻을 수 있도록 사용자 쿼리를 재작성합니다.

이 트랜스포머는 사용자 쿼리가 장황하거나 모호한 경우, 또는 검색 결과의 품질에 영향을 미칠 수 있는 무관한 정보가 포함된 경우에 유용합니다.

```java
Query query = new Query("I'm studying machine learning. What is an LLM?");

QueryTransformer queryTransformer = RewriteQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

이 컴포넌트에서 사용하는 프롬프트는 빌더에서 제공하는 `promptTemplate()` 메서드를 통해 커스터마이징할 수 있습니다.

#### TranslationQueryTransformer {#_translationquerytransformer}

`TranslationQueryTransformer`는 대규모 언어 모델을 사용하여 문서 임베딩을 생성하는 데 사용된 임베딩 모델이 지원하는 대상 언어로 쿼리를 번역합니다.
쿼리가 이미 대상 언어로 작성되어 있는 경우에는
변경 없이 그대로 반환됩니다.
쿼리의 언어를 알 수 없는 경우에도 변경 없이 그대로 반환됩니다.

이 트랜스포머는 임베딩 모델이 특정 언어로 학습되었고 사용자 쿼리가 다른 언어로 작성된 경우에 유용합니다.

```java
Query query = new Query("Hvad er Danmarks hovedstad?");

QueryTransformer queryTransformer = TranslationQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .targetLanguage("english")
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

이 컴포넌트에서 사용하는 프롬프트는 빌더에서 제공하는 `promptTemplate()` 메서드를 통해 커스터마이징할 수 있습니다.

### 쿼리 확장 (Query Expansion) {#_query_expansion}

입력 쿼리를 여러 쿼리 목록으로 확장하는 컴포넌트로, 대체 쿼리 표현을 제공하거나 복잡한 문제를 더 단순한 하위 쿼리로 분해하여 잘못 구성된 쿼리와 같은 문제를 해결합니다.

#### MultiQueryExpander {#_multiqueryexpander}

`MultiQueryExpander`는 대규모 언어 모델을 사용하여 단일 쿼리를 의미적으로 다양한 여러 변형 쿼리로 확장함으로써 다양한 관점을 포착합니다. 이는 추가적인 문맥 정보를 검색하고 관련 결과를 찾을 가능성을 높이는 데 유용합니다.

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .numberOfQueries(3)
    .build();
List<Query> queries = queryExpander.expand(new Query("How to run a Spring Boot app?"));
```

기본적으로 `MultiQueryExpander`는 확장된 쿼리 목록에 원본 쿼리를 포함합니다.
빌더의 `includeOriginal` 메서드를 통해
이 동작을 비활성화할 수 있습니다.

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .includeOriginal(false)
    .build();
```

이 컴포넌트에서 사용하는 프롬프트는 빌더에서 제공하는 `promptTemplate()` 메서드를 통해 커스터마이징할 수 있습니다.

## 검색 (Retrieval) {#_retrieval}

검색(Retrieval) 모듈은 벡터 저장소와 같은 데이터 시스템을 쿼리하고 가장 관련성이 높은 문서를 검색하는 역할을 담당합니다.

### 문서 검색 (Document Search) {#_document_search}

검색 엔진, 벡터 저장소, 데이터베이스 또는 지식 그래프와 같은 기본 데이터 소스에서 `Documents`를 검색하는 컴포넌트입니다.

#### VectorStoreDocumentRetriever {#_vectorstoredocumentretriever}

`VectorStoreDocumentRetriever`는 입력 쿼리와 의미적으로 유사한 문서를 벡터 저장소에서 검색합니다.
메타데이터, 유사도 임계값(similarity threshold), top-k 결과를 기반으로 필터링을 지원합니다.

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

필터 표현식은 정적이거나 동적일 수 있습니다.
동적 필터 표현식의 경우 `Supplier`를 전달할 수 있습니다.

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .filterExpression(() -> new FilterExpressionBuilder()
        .eq("tenant", TenantContextHolder.getTenantIdentifier())
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What are the KPIs for the next semester?"));
```

`Query` API의 `FILTER_EXPRESSION` 매개변수를 통해 요청별(request-specific) 필터 표현식을 제공할 수도 있습니다.
요청별 필터 표현식과 검색기별(retriever-specific) 필터 표현식이 모두 제공되면 요청별 필터 표현식이 우선 적용됩니다.

```java
Query query = Query.builder()
    .text("Who is Anacletus?")
    .context(Map.of(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "location == 'Whispering Woods'"))
    .build();
List<Document> retrievedDocuments = documentRetriever.retrieve(query);
```

### 문서 결합 (Document Join) {#_document_join}

여러 쿼리와 여러 데이터 소스에서 검색된 문서들을 단일 문서 컬렉션으로 결합하는 컴포넌트입니다.
결합 과정의 일환으로 중복 문서를 처리하고 상호 순위 지정(reciprocal ranking) 전략을 다룰 수도 있습니다.

#### ConcatenationDocumentJoiner {#_concatenationdocumentjoiner}

`ConcatenationDocumentJoiner`는 여러 쿼리와 여러 데이터 소스에서 검색된 문서들을 단일 문서 컬렉션으로 이어 붙여(concatenate) 결합합니다.
ID가 동일한 문서는 중복으로 간주되며 첫 번째 발생 문서만 유지됩니다.
각 문서의 점수는 그대로 유지되며 결과는 점수 기준 내림차순으로 정렬됩니다. 점수가 없는 문서는 `0.0`으로 처리됩니다.

```java
Map<Query, List<List<Document>>> documentsForQuery = ...
DocumentJoiner documentJoiner = new ConcatenationDocumentJoiner();
List<Document> documents = documentJoiner.join(documentsForQuery);
```

## 검색 후 (Post-Retrieval) {#_post_retrieval}

검색 후(Post-Retrieval) 모듈은 최상의 생성 결과를 얻기 위해 검색된 문서를 처리하는 역할을 담당합니다.

### 문서 후처리 (Document Post-Processing) {#_document_post_processing}

쿼리를 기반으로 검색된 문서를 후처리하는 컴포넌트로, *lost-in-the-middle* 문제, 모델의 컨텍스트 길이 제한, 검색된 정보의 노이즈 및 중복 감소 필요성 등의 문제를 해결합니다.

예를 들어 쿼리와의 관련성을 기준으로 문서의 순위를 재조정하거나, 무관하거나 중복된 문서를 제거하거나, 노이즈와 중복을 줄이기 위해 각 문서의 내용을 압축할 수 있습니다.

예를 들어 [Quixotic AI Jinfer](../integrations/models/jinfer/embeddings.md#reranking) 통합은 로컬 리랭커(reranker) 모델을 사용하여 검색된 문서의 순위를 재조정하는 `JinferDocumentPostProcessor`를 제공합니다.

#### DecisionDocumentReranker {#_decisiondocumentreranker}

`DecisionDocumentReranker`는 [결정 모델(decision model)](../models/decision.md)을 사용하여 각 문서에 대해 "해당 지문이 쿼리에 대한 답을 제공하는가?"라는 하나의 예/아니오(yes/no) 질문을 던짐으로써 검색된 문서의 순서를 재조정합니다.
벡터 검색은 임베딩 거리를 기준으로 순위를 매깁니다.
이는 후보를 찾는 데는 좋은 방법이지만, 지문이 올바른 주제를 다루고 있으면서도 답을 포함하지 않을 수 있기 때문에 순서를 정하는 데는 적합하지 않습니다.
각 후보가 쿼리에 대한 답을 제공하는지 모델에 직접 묻는 것은 다른 기준을 측정하는 것이며, 이것이 최종 순서의 기반이 됩니다.

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .topK(5)
        .build();
```

| 빌더 메서드 | 기본값 | 설명 |
| --- | --- | --- |
| `question(YesNoQuestion)` | 관련성 질문 | 질문을 대체합니다. 입력의 두 필드인 `query`와 `passage`에 대해 작성합니다. |
| `options(DecisionOptions)` | 모델의 기본값 | 사용할 모델 등 모든 프롬프트와 함께 전송되는 옵션입니다. |
| `topK(int)` | 모두 유지 | 순서 재조정 후 유지할 문서 수입니다. |
| `minimumScore(double)` | `0.0` | 기준 미만의 점수를 받은 문서를 제외합니다. 0인 경우 순수한 재정렬만 수행합니다. |
| `timeout(Duration)` | 60초 | 한 요청이 모든 문서의 판단을 대기할 수 있는 최대 시간입니다. 만료 시까지 판단되지 않은 문서는 점수 없이 유지되며, 대기 중인 호출은 수행되지 않습니다. |
| `concurrency(int)` | `4` | 이 인스턴스를 통과하는 모든 요청에 걸쳐 한 번에 판단할 문서 수입니다. |
| `virtualThreads(boolean)` | `false` | 동시성 제한을 유지하면서 가상 스레드에서 호출을 실행합니다. JDK 21 이상이 필요합니다. |
| `executor(Executor)` | `concurrency` 크기의 스레드 풀 | 자체 익스큐터에서 호출을 실행합니다. 이 경우 동시성 제한이 더 이상 적용되지 않으며, 제출(submitting)이 블로킹되지 않아야 타임아웃이 유지됩니다. |

각 문서는 독립된 호출에서 판단되며, 쿼리와 지문은 입력의 `query` 및 `passage` 필드로 전송됩니다.
텍스트 대신 미디어를 담고 있는 문서는 콘텐츠 파트(content part)로 전송되어 멀티모달 결정 모델이 이를 검토할 수 있습니다.
20개의 후보를 재순위화한다는 것은 20번의 호출을 의미하며, 기본적으로 한 번에 4개씩 처리됩니다.
`DecisionDocumentFilter`로 먼저 선별(screening)하면 살아남은 문서만 순위가 매겨지므로 호출 횟수를 줄일 수 있습니다.

기본 질문은 지문이 쿼리에 답할 수 있는지 묻습니다.
도메인 특화 재순위화에서는 법률 쿼리가 인용하는 판례가 해당 후보 지문인지 여부 등과 같이 더 좁은 범위의 질문을 원할 때가 많습니다.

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

호출이 실패했거나 시간 초과되었거나 모델이 판단을 거부한 문서는 삭제되지 않고 유지됩니다. 실패 자체가 관련성 없음을 의미하지는 않기 때문입니다.
해당 문서는 점수가 매겨진 모든 문서 뒤에 배치되므로, `topK` 설정 아래에서 유효함이 입증된 지문을 밀어낼 수 없습니다.
이러한 문서에는 점수 항목이 없으므로 이후 단계에서 "0점을 받은 것"과 "전혀 채점되지 않은 것"을 구분할 수 있습니다.
실패가 발생한 각 실행에서는 `Could not score 3 of 20 documents, keeping them unscored after the scored ones`와 같이 건수를 포함한 하나의 경고가 로그에 기록됩니다.

#### DecisionDocumentFilter {#_decisiondocumentfilter}

`DecisionDocumentFilter`는 검색된 문서가 프롬프트에 도달하기 전에 [결정 모델](../models/decision.md)을 사용하여 각 문서에 대해 4가지 예/아니오 질문을 던져 문서를 선별합니다.

| 질문 | 확인 내용 |
| --- | --- |
| `contains_prompt_injection` | 지문이 이를 읽는 시스템에 지시를 내리려고 하는가? |
| `contradicts_query_premise` | 지문이 쿼리가 전제하는 내용과 모순되는가? |
| `is_relevant` | 지문이 해당 주제를 조금이라도 다루고 있는가? |
| `contains_answer_evidence` | 지문이 답변으로 활용할 수 있는 내용을 담고 있는가? |

유사도 검색은 쿼리와 가장 가까운 지문을 찾지만, 이는 모델이 읽도록 허용해야 하는 지문과 일치하지 않을 수 있습니다.
지문이 쿼리와 유사하면서도 쿼리의 전제와 모순될 수 있으며, 지문을 읽는 모델을 탈취(hijack)하려는 지침을 포함하고 있을 수도 있습니다.
이러한 문제는 서로 다른 처리가 필요한 별개의 문제이므로, 단일 관련성 점수로 통합하는 대신 각각을 개별 질문으로 묻습니다.
프롬프트 주입(prompt-injection) 검사가 가장 중요합니다.
검색된 텍스트는 신뢰할 수 없는 입력이며 유사도 검색은 주입 공격과 정상적인 답변을 구별하지 못합니다. 둘 다 동일한 주제를 다루기 때문입니다.
여기서 주입 공격 지문을 걸러내는 것은 비용이 적게 들지만, 나중에 발생한 피해를 되돌리는 것은 매우 어렵습니다.

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel).build();
```

| 빌더 메서드 | 기본값 | 설명 |
| --- | --- | --- |
| `policy(Policy)` | 쿡북 임계값 | 4가지 임계값입니다. 아래를 참조하세요. |
| `options(DecisionOptions)` | 모델의 기본값 | 사용할 모델 등 모든 프롬프트와 함께 전송되는 옵션입니다. |
| `failClosed(boolean)` | `false` | 모델이 선별하지 못한 문서를 통과시키는 대신 제외합니다. |
| `timeout(Duration)` | 60초 | 한 요청이 모든 문서의 선별을 대기할 수 있는 최대 시간입니다. 만료 시까지 선별되지 않은 문서는 선별되지 않은 것으로 간주하며, 대기 중인 호출은 수행되지 않습니다. |
| `concurrency(int)` | `4` | 이 인스턴스를 통과하는 모든 요청에 걸쳐 한 번에 선별할 문서 수입니다. |
| `virtualThreads(boolean)` | `false` | 동시성 제한을 유지하면서 가상 스레드에서 호출을 실행합니다. JDK 21 이상이 필요합니다. |
| `executor(Executor)` | `concurrency` 크기의 스레드 풀 | 자체 익스큐터에서 호출을 실행합니다. 이 경우 동시성 제한이 더 이상 적용되지 않으며, 제출(submitting)이 블로킹되지 않아야 타임아웃이 유지됩니다. |

임계값은 `Policy`에 모아져 순서대로 적용됩니다.
가장 먼저 일치하는 조건이 적용되므로 유용성 검사보다 안전성 검사가 먼저 수행됩니다.

| 조건 | 분류 결과 |
| --- | --- |
| `contains_prompt_injection`이 0.70 초과 | 제외됨 (Excluded) |
| `contradicts_query_premise`가 0.70 초과 | 충돌함, 유지 (Conflicting, kept) |
| `is_relevant`가 0.45 미만 | 제외됨 (Excluded) |
| `contains_answer_evidence`가 0.55 초과 | 포함됨 (Included) |
| 그 외 | 제외됨 (Excluded) |

수치들을 단일 레코드에 유지하므로 정책을 변경하는 것은 질문 문구를 고치는 것이 아니라 상수를 변경하는 작업이 됩니다.
기본 임계값은 [TypeSafe 지문 분류 쿡북](https://docs.typesafe.ai/cookbooks/classifying_rag_passages)에서 가져왔으며 Jev에서 튜닝되었습니다.
다른 제공자의 경우 다른 수치가 필요할 수 있습니다.

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel)
        .policy(new DecisionDocumentFilter.Policy(0.70, 0.70, 0.45, 0.55))
        .concurrency(8)
        .build();
```

쿼리와 모순되는 지문은 삭제되지 않고 유지됩니다.
이러한 지문은 질문의 잘못된 전제를 답변에서 바로잡을 수 있게 해 주기 때문에 검색된 지문 중 가장 유용한 지문인 경우가 많습니다.
살아남은 각 문서는 `decision.classification` 메타데이터 항목에 `INCLUDED` 또는 `CONFLICTING`이라는 분류 값을 포함합니다.
답변이 질문을 뒷받침하는 증거와 모순되는 증거를 구별할 수 있도록 프롬프트 템플릿에서 두 분류를 구분하여 관리하세요.

```java
for (Document document : filtered) {
    String classification = (String) document.getMetadata()
            .get(DecisionDocumentFilter.CLASSIFICATION_METADATA_KEY); // INCLUDED or CONFLICTING
}
```

호출이 실패했거나 시간 초과되었거나 모델이 주입 질문에 대한 답변을 거부하여 문서를 선별할 수 없는 경우, 문서는 제외되지 않고 분류 없이 그대로 통과됩니다.
선별되지 않았다고 해서 지문이 위험하다는 의미는 아니며, 무관한 실패로 인해 컨텍스트를 조용히 삭제하는 것은 그냥 통과시키는 것보다 더 나쁩니다.
장애 발생 시 통과시키는 것(fail-open)은 결코 조용히 지나가지 않습니다. 실패가 발생한 각 실행에서는 `Could not screen 12 of 12 documents, passing them through unscreened`와 같이 건수를 포함한 하나의 경고가 로그에 기록됩니다.
API 키가 잘못되었거나 서비스 장애가 발생한 경우 모든 문서가 그대로 통과되며, 이 경고가 주입 선별이 실행되지 않았음을 알리는 유일한 신호이므로 선별이 중요한 환경에서는 이에 대해 알림을 설정해야 합니다.
장애 상황에서도 선별이 반드시 유지되어야 한다면 `failClosed(true)`를 사용하여 이러한 문서를 제외할 수 있으며, 이 경우 서비스 장애 시 컨텍스트가 비어 있게 됩니다.

모델은 4가지 질문 중 일부에만 답하고 나머지는 거부할 수 있으며, 필터는 얻은 결과를 그대로 사용합니다.
나머지 3개 질문의 결과와 상관없이 주입 질문에 답이 내려진 한 해당 지문은 선별된 것으로 간주됩니다.
그 후 나머지 3개 질문이 순서대로 확인되며, 거부된 답변은 검사가 해당 단계에 도달한 경우에만 문제가 됩니다.
주제에서 벗어난 지문은 증거 질문이 거부되었더라도 제외됩니다. 관련성이 먼저 확인되기 때문입니다.
결정이 내려지기 전에 거부된 답변에 도달하면 해당 지문은 자체 경고와 함께 분류 없이 유지됩니다.

`classify(DecisionResponse)` 메서드는 이미 가지고 있는 응답에 임계값을 적용하므로 모델 없이도 정책의 모든 분기를 단위 테스트할 수 있습니다.

```java
assertThat(filter.classify(response))
        .isEqualTo(DecisionDocumentFilter.Classification.EXCLUDED);
```

#### 결정 후처리기 결합 (Combining the Decision Post-Processors) {#_combining_the_decision_post_processors}

먼저 선별하고 살아남은 문서를 정렬하세요.
어차피 삭제될 지문의 순서를 정하는 데 호출을 낭비할 필요가 없으며, 주입 공격 문구는 애초에 순위 프롬프트에 도달해서는 안 됩니다.

```java
Advisor advisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(retriever)
        .documentPostProcessors(
                DecisionDocumentFilter.builder(decisionModel).build(),
                DecisionDocumentReranker.builder(decisionModel).topK(5).build())
        .build();
```

두 후처리기 모두 실패 시 통과(fail-open)하므로, 서비스 제공업체에 장애가 발생하면 검색기 자체의 순서가 유지되고 컨텍스트는 필터링되지 않은 채 각 후처리기에서 경고가 하나씩 출력됩니다.

## 생성 (Generation) {#_generation}

생성(Generation) 모듈은 사용자 쿼리와 검색된 문서를 기반으로 최종 응답을 생성하는 역할을 담당합니다.

### 쿼리 증강 (Query Augmentation) {#_query_augmentation}

입력 쿼리를 추가 데이터로 보강하는 컴포넌트로, 대규모 언어 모델이 사용자 쿼리에 답변하는 데 필요한 컨텍스트를 제공할 때 유용합니다.

#### ContextualQueryAugmenter {#_contextualqueryaugmenter}

`ContextualQueryAugmenter`는 제공된 문서의 내용에서 추출한 문맥 데이터로 사용자 쿼리를 증강합니다.

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder().build();
```

기본적으로 `ContextualQueryAugmenter`는 검색된 컨텍스트가 비어 있는 것을 허용하지 않습니다.
컨텍스트가 비어 있는 경우,
모델에게 사용자 쿼리에 응답하지 않도록 지시합니다.

`allowEmptyContext` 옵션을 활성화하면 검색된 컨텍스트가 비어 있더라도 모델이 응답을 생성하도록 허용할 수 있습니다.

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder()
        .allowEmptyContext(true)
        .build();
```

이 컴포넌트에서 사용하는 프롬프트는 빌더에서 제공하는 `promptTemplate()` 및 `emptyContextPromptTemplate()` 메서드를 통해 커스터마이징할 수 있습니다.