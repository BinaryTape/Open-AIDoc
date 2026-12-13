---
title: "벡터 데이터베이스"
---

# 벡터 데이터베이스 (Vector Databases) {#_title}

벡터 데이터베이스는 AI 애플리케이션에서 핵심적인 역할을 수행하는 특화된 유형의 데이터베이스입니다.

벡터 데이터베이스의 쿼리는 기존의 관계형 데이터베이스와 다릅니다.
정확한 일치(exact match)를 찾는 대신, 유사도 검색(similarity search)을 수행합니다.
쿼리로 벡터가 주어지면 벡터 데이터베이스는 쿼리 벡터와 "유사한" 벡터들을 반환합니다.
이러한 유사도가 고수준에서 어떻게 계산되는지에 대한 자세한 내용은 [벡터 유사도(Vector Similarity)](./vectordbs/understand-vectordbs.md#vectordbs-similarity)에서 확인할 수 있습니다.

벡터 데이터베이스는 사용자의 데이터를 AI 모델과 통합하는 데 사용됩니다.
이를 사용하는 첫 번째 단계는 데이터를 벡터 데이터베이스에 로드하는 것입니다.
그 후 사용자 쿼리를 AI 모델에 보낼 때, 먼저 유사한 문서 집합을 검색합니다.
검색된 문서들은 사용자의 질문에 대한 컨텍스트 역할을 하며, 사용자의 쿼리와 함께 AI 모델로 전송됩니다.
이 기법을 [검색 증강 생성(RAG, Retrieval Augmented Generation)](../concepts.md#concept-rag)이라고 합니다.

다음 섹션에서는 여러 벡터 데이터베이스 구현체를 사용하기 위한 Spring AI 인터페이스와 몇 가지 상위 수준의 사용 예제를 설명합니다.

마지막 섹션에서는 벡터 데이터베이스의 유사도 검색에 사용되는 기본 접근 방식을 명확히 이해할 수 있도록 설명합니다.

## API 개요 {#api-overview}

이 섹션은 Spring AI 프레임워크 내의 `VectorStore` 인터페이스 및 관련 클래스에 대한 가이드를 제공합니다.

Spring AI는 `VectorStore` 인터페이스와 읽기 전용 대응 인터페이스인 `VectorStoreRetriever`를 통해 벡터 데이터베이스와 상호 작용하기 위한 추상화된 API를 제공합니다.

### VectorStoreRetriever 인터페이스 {#_vectorstoreretriever_interface}

Spring AI는 문서 검색 기능만 노출하는 읽기 전용 인터페이스인 `VectorStoreRetriever`를 제공합니다.

```java
@FunctionalInterface
public interface VectorStoreRetriever {

    List<Document> similaritySearch(SearchRequest request);

    default List<Document> similaritySearch(String query) {
        return this.similaritySearch(SearchRequest.builder().query(query).build());
    }

    default List<Document> similaritySearch(float[] queryEmbedding, SearchRequest request) { ... }
}
```

이 함수형 인터페이스는 변경(mutation) 작업 없이 벡터 저장소에서 문서를 검색하기만 하면 되는 유스케이스를 위해 설계되었습니다. 문서 검색에 필요한 기능만 노출함으로써 최소 권한의 원칙을 따릅니다.

### VectorStore 인터페이스 {#_vectorstore_interface}

`VectorStore` 인터페이스는 `VectorStoreRetriever`를 확장하고 데이터 변경 기능을 추가합니다.

```java
public interface VectorStore extends DocumentWriter, VectorStoreRetriever {

    default String getName() {
		return this.getClass().getSimpleName();
	}

    void add(List<Document> documents);

    default void upsert(List<EmbeddedDocument> entries) { ... }

    void delete(List<String> idList);

    void delete(Filter.Expression filterExpression);

    default void delete(String filterExpression) { ... }

    default <T> Optional<T> getNativeClient() {
		return Optional.empty();
	}
}
```

`VectorStore` 인터페이스는 읽기 및 쓰기 작업을 모두 결합하여 벡터 데이터베이스에서 문서를 추가, 삭제 및 검색할 수 있도록 지원합니다.
`add`가 임베딩을 직접 계산해 주는 반면, `upsert`는 사용자가 직접 제공한 임베딩을 작성합니다. 자세한 내용은 [사용자 제공 임베딩 작성하기](#writing-precomputed-embeddings)를 참고하세요.

### SearchRequest 빌더 {#_searchrequest_builder}

```java
public class SearchRequest {

	public static final double SIMILARITY_THRESHOLD_ACCEPT_ALL = 0.0;

	public static final int DEFAULT_TOP_K = 4;

	private String query = "";

	private int topK = DEFAULT_TOP_K;

	private double similarityThreshold = SIMILARITY_THRESHOLD_ACCEPT_ALL;

	@Nullable
	private Filter.Expression filterExpression;

    public static Builder from(SearchRequest originalSearchRequest) {
		return builder().query(originalSearchRequest.getQuery())
			.topK(originalSearchRequest.getTopK())
			.similarityThreshold(originalSearchRequest.getSimilarityThreshold())
			.filterExpression(originalSearchRequest.getFilterExpression());
	}

	public static class Builder {

		private final SearchRequest searchRequest = new SearchRequest();

		public Builder query(String query) {
			Assert.notNull(query, "Query can not be null.");
			this.searchRequest.query = query;
			return this;
		}

		public Builder topK(int topK) {
			Assert.isTrue(topK >= 0, "TopK should be positive.");
			this.searchRequest.topK = topK;
			return this;
		}

		public Builder similarityThreshold(double threshold) {
			Assert.isTrue(threshold >= 0 && threshold <= 1, "Similarity threshold must be in [0,1] range.");
			this.searchRequest.similarityThreshold = threshold;
			return this;
		}

		public Builder similarityThresholdAll() {
			this.searchRequest.similarityThreshold = 0.0;
			return this;
		}

		public Builder filterExpression(@Nullable Filter.Expression expression) {
			this.searchRequest.filterExpression = expression;
			return this;
		}

		public Builder filterExpression(@Nullable String textExpression) {
			this.searchRequest.filterExpression = (textExpression != null)
					? new FilterExpressionTextParser().parse(textExpression) : null;
			return this;
		}

		public SearchRequest build() {
			return this.searchRequest;
		}

	}

	public String getQuery() {...}
	public int getTopK() {...}
	public double getSimilarityThreshold() {...}
	public Filter.Expression getFilterExpression() {...}
}

```

벡터 데이터베이스에 데이터를 삽입하려면 해당 데이터를 `Document` 객체로 캡슐화해야 합니다.
`Document` 클래스는 PDF나 Word 문서와 같은 데이터 소스의 콘텐츠를 캡슐화하며, 문자열로 표현된 텍스트를 포함합니다.
또한 파일 이름과 같은 세부 정보를 포함하는 키-값 쌍 형태의 메타데이터도 포함합니다.

벡터 데이터베이스에 삽입될 때, 텍스트 콘텐츠는 임베딩 모델을 사용하여 벡터 임베딩이라 불리는 숫자 배열(`float[]`)로 변환됩니다. [Word2Vec](https://en.wikipedia.org/wiki/Word2vec), [GLoVE](https://en.wikipedia.org/wiki/GloVe_(machine_learning)), [BERT](https://en.wikipedia.org/wiki/BERT_(language_model)) 또는 OpenAI의 `text-embedding-ada-002`와 같은 임베딩 모델을 사용하여 단어, 문장 또는 문단을 이러한 벡터 임베딩으로 변환합니다.

벡터 데이터베이스의 역할은 이러한 임베딩을 저장하고 유사도 검색을 용이하게 하는 것입니다. 임베딩 자체를 직접 생성하지는 않습니다. 벡터 임베딩 생성을 위해서는 `EmbeddingModel`을 사용해야 합니다.

인터페이스의 `similaritySearch` 메서드를 사용하면 주어진 쿼리 문자열과 유사한 문서를 검색할 수 있습니다. 이러한 메서드는 다음 파라미터를 사용하여 세부적으로 조정할 수 있습니다:

- `k`: 반환할 유사 문서의 최대 개수를 지정하는 정수입니다. 이는 종종 'top K' 검색 또는 'K-최근접 이웃(KNN, K-nearest neighbors)' 검색이라고 불립니다.
- `threshold`: 0에서 1 사이의 double 값으로, 1에 가까울수록 유사도가 높음을 나타냅니다. 기본적으로 임계값을 0.75로 설정하면 이 값 이상의 유사도를 가진 문서만 반환됩니다.
- `Filter.Expression`: SQL의 'where' 절과 유사하게 동작하는 플루언트 DSL(Domain-Specific Language) 표현식을 전달하는 데 사용되는 클래스이지만, `Document`의 메타데이터 키-값 쌍에만 독점적으로 적용됩니다.
- `filterExpression`: 문자열 형태의 필터 표현식을 허용하는 ANTLR4 기반의 외부 DSL입니다. 예를 들어 country, year, `isActive`와 같은 메타데이터 키가 있는 경우 `country == 'UK' && year >= 2020 && isActive == true`와 같은 표현식을 사용할 수 있습니다.

`Filter.Expression`에 대한 자세한 내용은 [메타데이터 필터](#metadata-filters) 섹션을 참고하세요.

## 스키마 초기화 {#_schema_initialization}

일부 벡터 저장소는 사용하기 전에 백엔드 스키마를 초기화해야 합니다.
기본적으로 스키마가 자동으로 초기화되지 않습니다.
해당 생성자 인수에 `boolean` 값을 전달하거나, Spring Boot를 사용하는 경우 `application.properties` 또는 `application.yml`에서 해당 `initialize-schema` 속성을 `true`로 설정하여 명시적으로 선택(opt-in)해야 합니다.
사용 중인 벡터 저장소의 문서를 확인하여 특정 프로퍼티 이름을 확인하세요.

## 배치 전략 {#_batching_strategy}

벡터 저장소를 다룰 때는 대량의 문서를 임베딩해야 하는 경우가 많습니다.
단 한 번의 호출로 모든 문서를 동시에 임베딩하는 것이 간단해 보일 수 있지만, 이러한 접근 방식은 문제를 일으킬 수 있습니다.
임베딩 모델은 텍스트를 토큰 단위로 처리하며, 흔히 컨텍스트 윈도우 크기(context window size)라고 하는 최대 토큰 제한을 갖습니다.
이 제한으로 인해 단일 임베딩 요청에서 처리할 수 있는 텍스트 양이 제한됩니다.
단일 호출에서 너무 많은 토큰을 임베딩하려고 하면 오류가 발생하거나 임베딩이 잘릴(truncated) 수 있습니다.

이러한 토큰 제한 문제를 해결하기 위해 Spring AI는 배치(batching) 전략을 구현합니다.
이 접근 방식은 대규모 문서 집합을 임베딩 모델의 최대 컨텍스트 윈도우 내에 들어맞는 더 작은 배치로 분할합니다.
배치 처리는 토큰 제한 문제를 해결할 뿐만 아니라 성능을 개선하고 API 속도 제한(rate limits)을 보다 효율적으로 사용할 수 있도록 돕습니다.

Spring AI는 토큰 수에 따라 문서를 하위 배치로 처리할 수 있도록 지원하는 `BatchingStrategy` 인터페이스를 통해 이 기능을 제공합니다.

핵심 `BatchingStrategy` 인터페이스는 다음과 같이 정의됩니다:

```java
public interface BatchingStrategy {
    List<List<Document>> batch(List<Document> documents);
}
```

이 인터페이스는 문서 목록을 받아 문서 배치 목록을 반환하는 단일 메서드 `batch`를 정의합니다.

### 기본 구현체 {#_default_implementation}

Spring AI는 `TokenCountBatchingStrategy`라는 기본 구현체를 제공합니다.
이 전략은 문서의 토큰 수를 기준으로 문서를 배치 처리하여 각 배치가 계산된 최대 입력 토큰 수를 초과하지 않도록 보장합니다.

`TokenCountBatchingStrategy`의 주요 특징:

1. [OpenAI의 최대 입력 토큰 수](https://platform.openai.com/docs/guides/embeddings/embedding-models)(8191)를 기본 상한선으로 사용합니다.
2. 잠재적인 오버헤드에 대한 버퍼를 제공하기 위해 예비 비율(기본값 10%)을 포함합니다.
3. 실제 최대 입력 토큰 수는 다음과 같이 계산됩니다: `actualMaxInputTokenCount = originalMaxInputTokenCount * (1 - RESERVE_PERCENTAGE)`

이 전략은 각 문서의 토큰 수를 추정하고, 최대 입력 토큰 수를 초과하지 않도록 그룹화하여 배치로 묶으며, 단일 문서가 이 제한을 초과하면 예외를 던집니다.

특정 요구 사항에 맞게 `TokenCountBatchingStrategy`를 커스터마이즈할 수도 있습니다. Spring Boot `@Configuration` 클래스에서 커스텀 파라미터로 새 인스턴스를 생성하면 됩니다.

다음은 커스텀 `TokenCountBatchingStrategy` 빈을 생성하는 방법의 예입니다:

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customTokenCountBatchingStrategy() {
        return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,  // 인코딩 타입 지정
            8000,                      // 최대 입력 토큰 수 설정
            0.1                        // 예비 비율(reserve percentage) 설정
        );
    }
}
```

이 설정에서:

1. `EncodingType.CL100K_BASE`: 토큰화에 사용되는 인코딩 타입을 지정합니다. 이 인코딩 타입은 토큰 수를 정확하게 추정하기 위해 `JTokkitTokenCountEstimator`에서 사용됩니다.
2. `8000`: 최대 입력 토큰 수를 설정합니다. 이 값은 사용 중인 임베딩 모델의 최대 컨텍스트 윈도우 크기 이하이어야 합니다.
3. `0.1`: 예비 비율을 설정합니다. 최대 입력 토큰 수에서 예비로 남겨둘 토큰의 비율입니다. 이는 처리 중 발생할 수 있는 토큰 수 증가에 대비한 버퍼를 형성합니다.

기본적으로 이 생성자는 콘텐츠 포맷팅을 위해 `Document.DEFAULT_CONTENT_FORMATTER`를 사용하고, 메타데이터 처리를 위해 `MetadataMode.NONE`을 사용합니다. 이러한 파라미터를 커스터마이즈해야 하는 경우 추가 파라미터가 포함된 전체 생성자를 사용할 수 있습니다.

정의된 커스텀 `TokenCountBatchingStrategy` 빈은 애플리케이션의 `EmbeddingModel` 구현체에서 기본 전략을 대체하여 자동으로 사용됩니다.

`TokenCountBatchingStrategy`는 효율적인 배치를 위해 토큰 수를 계산할 때 내부적으로 `TokenCountEstimator`(구체적으로는 `JTokkitTokenCountEstimator`)를 사용합니다. 이를 통해 지정된 인코딩 유형에 기반한 정확한 토큰 추정이 보장됩니다.

또한 `TokenCountBatchingStrategy`는 `TokenCountEstimator` 인터페이스의 자체 구현체를 전달할 수 있도록 하여 유연성을 제공합니다. 이 기능을 사용하면 특정 요구 사항에 맞춘 커스텀 토큰 카운팅 전략을 사용할 수 있습니다. 예를 들면 다음과 같습니다:

```java
TokenCountEstimator customEstimator = new YourCustomTokenCountEstimator();
TokenCountBatchingStrategy strategy = new TokenCountBatchingStrategy(
		this.customEstimator,
    8000,  // maxInputTokenCount
    0.1,   // reservePercentage
    Document.DEFAULT_CONTENT_FORMATTER,
    MetadataMode.NONE
);
```

### 자동 자르기(Auto-Truncation) 활용하기 {#_working_with_auto_truncation}

Vertex AI 텍스트 임베딩과 같은 일부 임베딩 모델은 `auto_truncate` 기능을 지원합니다. 활성화하면 모델은 최대 크기를 초과하는 텍스트 입력을 조용히 자르고 처리를 계속하며, 비활성화하면 너무 큰 입력에 대해 명시적인 오류를 던집니다.

배치 전략과 함께 자동 자르기를 사용할 때는 배치 전략의 입력 토큰 수를 모델의 실제 최댓값보다 훨씬 높게 구성해야 합니다. 이렇게 하면 배치 전략이 큰 문서에 대해 예외를 발생시키는 것을 방지하여 임베딩 모델이 내부적으로 자르기를 처리하도록 할 수 있습니다.

#### 자동 자르기 설정 {#_configuration_for_auto_truncation}

자동 자르기를 활성화할 때는 배치 전략의 최대 입력 토큰 수를 모델의 실제 제한보다 훨씬 높게 설정하세요. 이렇게 하면 배치 전략이 큰 문서에 대해 예외를 발생시키는 것을 방지하여 임베딩 모델이 내부적으로 자르기를 처리하도록 할 수 있습니다.

다음은 자동 자르기 및 커스텀 `BatchingStrategy`와 함께 Vertex AI를 사용한 후 PgVectorStore에서 이를 사용하는 설정 예제입니다:

```java
@Configuration
public class AutoTruncationEmbeddingConfig {

    @Bean
    public VertexAiTextEmbeddingModel vertexAiEmbeddingModel(
            VertexAiEmbeddingConnectionDetails connectionDetails) {

        VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
                .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
                .autoTruncate(true)  // 자동 자르기 활성화
                .build();

        return new VertexAiTextEmbeddingModel(connectionDetails, options);
    }

    @Bean
    public BatchingStrategy batchingStrategy() {
        // 임베딩 모델에서 자동 자르기가 활성화된 경우에만 높은 토큰 제한을 사용하세요.
        // 모델이 실제로 지원하는 것보다 훨씬 높은 토큰 수를 설정합니다.
        // (예: Vertex AI가 최대 20,000까지만 지원할 때 132,900으로 설정)
        return new TokenCountBatchingStrategy(
                EncodingType.CL100K_BASE,
                132900,  // 인위적으로 높게 설정한 제한값
                0.1      // 10% 예비
        );
    }

    @Bean
    public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel, BatchingStrategy batchingStrategy) {
        return PgVectorStore.builder(jdbcTemplate, embeddingModel)
            // 기타 프로퍼티는 생략됨
            .build();
    }
}
```

이 설정에서:

1. 임베딩 모델에 자동 자르기가 활성화되어 크기를 초과한 입력을 유연하게 처리할 수 있습니다.
2. 배치 전략은 실제 모델 제한(20,000)보다 훨씬 큰 인위적으로 높은 토큰 제한(132,900)을 사용합니다.
3. 벡터 저장소는 구성된 임베딩 모델과 커스텀 `BatchingStrategy` 빈을 사용합니다.

#### 동작 원리 {#_why_this_works}

이 접근 방식이 동작하는 이유는 다음과 같습니다:

1. `TokenCountBatchingStrategy`는 단일 문서가 구성된 최댓값을 초과하는지 확인하고, 초과하면 `IllegalArgumentException`을 던집니다.
2. 배치 전략에 매우 높은 제한을 설정함으로써 이 유효성 검사가 실패하지 않도록 보장합니다.
3. 모델의 제한을 초과하는 문서나 배치는 임베딩 모델의 자동 자르기 기능을 통해 조용히 잘려 처리됩니다.

#### 모범 사례 {#_best_practices}

자동 자르기를 사용할 때:

- 배치 전략에서 조기 예외가 발생하는 것을 방지하려면 배치 전략의 최대 입력 토큰 수를 모델의 실제 제한보다 최소 5~10배 크게 설정하세요.
- 임베딩 모델의 자르기 경고 로그를 모니터링하세요(참고: 모든 모델이 자르기 이벤트를 로깅하는 것은 아닙니다).
- 조용한 자르기(silent truncation)가 임베딩 품질에 미치는 영향을 고려하세요.
- 잘린 임베딩이 여전히 요구 사항을 충족하는지 샘플 문서를 통해 테스트하세요.
- 표준적인 구성이 아니므로 향후 유지보수 담당자를 위해 이 설정을 문서화해 두세요.

::: danger
자동 자르기는 오류를 방지하지만 불완전한 임베딩을 초래할 수 있습니다. 긴 문서의 끝부분에 있는 중요한 정보가 손실될 수 있습니다. 애플리케이션에서 모든 콘텐츠를 임베딩해야 하는 경우, 임베딩하기 전에 문서를 더 작은 청크로 분할하세요.
:::

#### Spring Boot 자동 구성 {#_spring_boot_auto_configuration}

Spring Boot 자동 구성을 사용하는 경우 Spring AI와 함께 제공되는 기본 빈을 재정의하려면 커스텀 `BatchingStrategy` 빈을 제공해야 합니다:

```java
@Bean
public BatchingStrategy customBatchingStrategy() {
    // 이 빈이 기본 BatchingStrategy를 재정의합니다.
    return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,
            132900,  // 모델의 실제 제한보다 훨씬 높음
            0.1
    );
}
```

애플리케이션 컨텍스트에 이 빈이 존재하면 모든 벡터 저장소에서 사용되는 기본 배치 전략이 자동으로 대체됩니다.

### 커스텀 구현 {#_custom_implementation}

`TokenCountBatchingStrategy`는 견고한 기본 구현체를 제공하지만, 특정 요구 사항에 맞게 배치 전략을 커스터마이즈할 수 있습니다.
이는 Spring Boot의 자동 구성을 통해 수행할 수 있습니다.

배치 전략을 커스터마이즈하려면 Spring Boot 애플리케이션에서 `BatchingStrategy` 빈을 정의하세요:

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customBatchingStrategy() {
        return new CustomBatchingStrategy();
    }
}
```

그러면 애플리케이션의 `EmbeddingModel` 구현체에서 이 커스텀 `BatchingStrategy`를 자동으로 사용하게 됩니다.

::: info
Spring AI에서 지원하는 벡터 저장소는 기본적으로 `TokenCountBatchingStrategy`를 사용하도록 구성되어 있습니다.
:::

## VectorStore 구현체 {#_vectorstore_implementations}

사용 가능한 `VectorStore` 인터페이스 구현체는 다음과 같습니다:

- [Azure Vector Search](./vectordbs/azure.md) - [Azure](https://learn.microsoft.com/en-us/azure/search/vector-search-overview) 벡터 저장소.
- [Apache Cassandra](./vectordbs/apache-cassandra.md) - [Apache Cassandra](https://cassandra.apache.org/doc/latest/cassandra/vector-search/overview.html) 벡터 저장소.
- [Chroma Vector Store](./vectordbs/chroma.md) - [Chroma](https://www.trychroma.com/) 벡터 저장소.
- [Elasticsearch Vector Store](./vectordbs/elasticsearch.md) - [Elasticsearch](https://www.elastic.co/) 벡터 저장소.
- [GemFire Vector Store](./vectordbs/gemfire.md) - [GemFire](https://tanzu.vmware.com/content/blog/vmware-gemfire-vector-database-extension) 벡터 저장소.
- [MariaDB Vector Store](./vectordbs/mariadb.md) - [MariaDB](https://mariadb.com/) 벡터 저장소.
- [Milvus Vector Store](./vectordbs/milvus.md) - [Milvus](https://milvus.io/) 벡터 저장소.
- [MongoDB Atlas Vector Store](./vectordbs/mongodb.md) - [MongoDB Atlas](https://www.mongodb.com/atlas/database) 벡터 저장소.
- [Neo4j Vector Store](./vectordbs/neo4j.md) - [Neo4j](https://neo4j.com/) 벡터 저장소.
- [OpenSearch Vector Store](./vectordbs/opensearch.md) - [OpenSearch](https://opensearch.org/platform/search/vector-database.html) 벡터 저장소.
- [Oracle Vector Store](./vectordbs/oracle.md) - [Oracle Database](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 벡터 저장소.
- [PgVector Store](./vectordbs/pgvector.md) - [PostgreSQL/PGVector](https://github.com/pgvector/pgvector) 벡터 저장소.
- [Pinecone Vector Store](./vectordbs/pinecone.md) - [Pinecone](https://www.pinecone.io/) 벡터 저장소.
- [Qdrant Vector Store](./vectordbs/qdrant.md) - [Qdrant](https://www.qdrant.tech/) 벡터 저장소.
- [Redis Vector Store](./vectordbs/redis.md) - [Redis](https://redis.io/) 벡터 저장소.
- [Typesense Vector Store](./vectordbs/typesense.md) - [Typesense](https://typesense.org/docs/0.24.0/api/vector-search.html) 벡터 저장소.
- [Weaviate Vector Store](./vectordbs/weaviate.md) - [Weaviate](https://weaviate.io/) 벡터 저장소.
- [S3 Vector Store](./vectordbs/s3-vector-store.md) - [AWS S3](https://aws.amazon.com/s3/features/vectors/) 벡터 저장소.
- [SimpleVectorStore](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-vector-store/src/main/java/org/springframework/ai/vectorstore/SimpleVectorStore.java) - 테스트 목적으로만 적합한 간단한 벡터 저장소 구현체.

::: info
Azure Cosmos DB 벡터 저장소 지원은 Azure Cosmos DB 팀에서 관리하는 외부 모듈로 제공됩니다.
자세한 내용은 [azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html)을 참조하세요.
:::

::: warning
`SimpleVectorStore` 구현체는 프로덕션용으로 설계되지 않았으며 테스트 또는 시연 목적으로만 사용해야 합니다.
:::

향후 릴리스에서 더 많은 구현체가 지원될 수 있습니다.

Spring AI에서 지원이 필요한 벡터 데이터베이스가 있는 경우, GitHub에 이슈를 열거나 구현체를 포함한 Pull Request를 제출해 주시기 바랍니다.

각 `VectorStore` 구현체에 대한 정보는 이 챕터의 하위 섹션에서 확인할 수 있습니다.

## 사용 예제 {#_example_usage}

벡터 데이터베이스를 위한 임베딩을 계산하려면 사용 중인 상위 수준 AI 모델과 일치하는 임베딩 모델을 선택해야 합니다.

예를 들어 OpenAI의 ChatGPT를 사용하는 경우 `OpenAiEmbeddingModel`과 `text-embedding-ada-002`라는 이름의 모델을 사용합니다.

OpenAI용 Spring Boot 스타터의 자동 구성은 의존성 주입을 위해 Spring 애플리케이션 컨텍스트에서 `EmbeddingModel` 구현체를 사용할 수 있도록 제공합니다.

### 벡터 저장소에 쓰기 {#_writing_to_a_vector_store}

벡터 저장소에 데이터를 로드하는 일반적인 작업은 배치 형태의 작업으로 수행됩니다. 먼저 Spring AI의 `Document` 클래스에 데이터를 로드한 다음 `VectorStore` 인터페이스의 `add` 메서드를 호출합니다.

벡터 데이터베이스에 로드하려는 데이터가 포함된 JSON 파일을 가리키는 `String` 참조가 주어지면, Spring AI의 `JsonReader`를 사용하여 JSON의 특정 필드를 로드합니다. 이는 데이터를 작은 조각으로 분할한 다음 벡터 저장소 구현체에 전달합니다.
`VectorStore` 구현체는 임베딩을 계산하고 JSON과 임베딩을 벡터 데이터베이스에 저장합니다:

```java
@Autowired
VectorStore vectorStore;

void load(String sourceFile) {
    JsonReader jsonReader = new JsonReader(new FileSystemResource(sourceFile),
            "price", "name", "shortDescription", "description", "tags");
    List<Document> documents = jsonReader.get();
    this.vectorStore.add(documents);
}
```

`add`는 임베딩을 자동으로 계산합니다.
이미 벡터가 준비되어 있다면 `upsert`를 사용하여 있는 그대로 작성하세요. 자세한 내용은 [사용자 제공 임베딩 작성하기](#writing-precomputed-embeddings)를 참고하세요.

### 사용자 제공 임베딩 작성하기 {#writing-precomputed-embeddings}

`add`는 저장소의 임베딩 모델을 사용하여 저장소 내부의 모든 문서에 대한 임베딩을 계산합니다.
때로는 이미 벡터를 보유하고 있어 추가로 임베딩을 생성하지 않고 바로 작성하려는 경우가 있습니다. 예를 들어 제공자의 배치 API를 통해 야간에 절반 가격으로 계산해 두었거나, 다른 팀이 임베딩 파이프라인을 소유하고 있거나, 텍스트와 벡터를 함께 내보내는 시스템에서 마이그레이션하는 경우입니다.
이러한 경우를 위해 `VectorStore` 인터페이스는 `upsert`를 제공합니다. 이는 `EmbeddedDocument` 내에 문서와 해당 벡터를 쌍으로 묶어 전달받으며, 자체적으로 임베딩을 전혀 생성하지 않습니다:

```java
public record EmbeddedDocument(Document document, float[] embedding) {
}
```

이름에서 알 수 있듯이 `upsert`는 ID를 기준으로 대체합니다. 동일한 ID를 다시 작성하면 중복 항목이 추가되는 대신 기존 행을 덮어씁니다.
따라서 고정된(stable) ID를 사용한 재실행이 안전하므로, 실패 후 재시도할 수 있는 수집(ingestion) 작업에 유용합니다.

```java
@Autowired
VectorStore vectorStore;

// 다른 곳에서 계산된 벡터
float[] embedding = ...;
Document document = new Document("8f14e45f-ceea-467a-9a3e-5b1c2d6f7a90", "some text",
        Map.of("source", "manual"));

this.vectorStore.upsert(List.of(new EmbeddedDocument(document, embedding)));
```

::: info
일부 저장소는 문서 ID에 제약을 둡니다.
Qdrant는 UUID를 요구하며, `PgVectorStore`는 `idType`을 별도로 구성하지 않는 한 ID를 UUID 컬럼에 저장하므로 이러한 저장소에서는 임의의 문자열을 사용하면 실패합니다.
`UUID.nameUUIDFromBytes(key.getBytes(UTF_8))`와 같이 자체 키에서 UUID를 파생시키면 실행 전반에 걸쳐 ID가 일정하게 유지되며, 재실행 시 두 번째 행을 추가하는 대신 해당 행을 대체하게 됩니다.
:::

`upsert`를 통해 일반 텍스트를 작성하려면 먼저 임베딩을 생성한 후 결과를 전달하세요:

```java
@Autowired
EmbeddingModel embeddingModel;

float[] vector = this.embeddingModel.embed(document);
this.vectorStore.upsert(List.of(new EmbeddedDocument(document, vector)));
```

`upsert`는 저장소별로 선택(opt-in)하여 지원됩니다. 기본 구현체는 `UnsupportedOperationException`을 던지므로 저장소에서 이를 구현해야만 지원됩니다.
이 기능은 pgvector, Redis, Elasticsearch, Qdrant, OpenSearch, Chroma, MariaDB, MongoDB Atlas, Typesense, Neo4j, Couchbase에서 사용할 수 있으며 향후 더 많은 저장소가 지원될 예정입니다.
`AbstractObservationVectorStore`를 확장하는 커스텀 저장소는 `doUpsert`를 구현하고 `supportsUpsert()`를 오버라이드하여 `true`를 반환함으로써 지원을 활성화합니다. 쿼리 임베딩을 사용한 검색의 경우 `doSimilaritySearch(float[], SearchRequest)` 및 `supportsQueryEmbeddingSearch()` 쌍으로 구성됩니다.
`EmbeddedDocument`는 비어 있거나 `NaN` 또는 무한대(infinity)를 포함하는 벡터를 거부합니다. 이는 제어할 수 없는 파이프라인에서 벡터가 제공될 때 알아둘 가치가 있습니다. 그렇지 않으면 `NaN`으로 인해 오류 발생 대신 거리 계산 결과가 손상될 수 있습니다.
일부 저장소(Redis, Qdrant 등)는 코사인 유사도를 위해 벡터를 정규화하므로, 저장소가 유지하는 벡터의 길이는 방향은 동일하더라도 작성한 값과 다를 수 있습니다.
검색에는 영향이 없지만, 저장소의 네이티브 클라이언트에서 원본 벡터를 그대로 다시 읽어올 수 있다고 신뢰해서는 안 됩니다.
저장소가 자체 인덱스 차원을 알고 있는 경우, 쓰기 전에 배치의 모든 벡터를 해당 차원과 대조하여 검사하므로 잘못된 크기의 벡터는 빠르게 실패(fail-fast)하며 부분 쓰기가 발생하지 않습니다.
저장소는 사용자가 설정한 `dimensions` 값에서 해당 차원을 파악하거나, 그렇지 않은 경우 기존 인덱스, 테이블 또는 컬렉션에서 이를 읽어옵니다.
인덱스를 직접 생성해야 할 때만 임베딩 모델에 크기(width)를 요청하며, 이미 존재하는 인덱스에 대해 벡터를 검사하기 위해 모델에 묻지는 않습니다. 모델의 크기가 기존 인덱스의 크기에 대해 아무것도 알려주지 않기 때문입니다.
따라서 기존 인덱스로 upsert만 수행하거나 `dimensions`를 구성한 애플리케이션은 임베딩 모델에 접속하지 않으며 접속할 필요도 없습니다.
현재 인덱스를 읽을 수 없는 등의 이유로 차원을 확인할 수 없는 경우, 검사는 데이터베이스에 위임되며 데이터베이스는 자체 오류와 함께 벡터를 거부합니다.
저장소는 다음 호출 시 차원 읽기를 다시 시도합니다.
크기 지정 없이 일반 `vector`로 선언된 pgvector 컬럼은 모든 크기를 수용하므로 이 경우에도 별도의 검사가 수행되지 않습니다.
Redis는 데이터베이스에 검사를 위임할 수 없습니다. 크기가 잘못된 벡터를 오류 없이 저장하지만 이후 다시 찾지 못하므로 `RedisVectorStore`는 대신 쓰기를 거부합니다.
차원이 확인되면 저장소는 이를 기억하므로, 다른 크기로 인덱스를 재생성한 후에는 새 저장소 인스턴스를 생성해야 합니다.

벡터가 저장소 외부에서 유입되므로 인덱스와 벡터의 일치 여부는 사용자가 직접 관리해야 합니다.
세 가지 요소가 일치해야 하며, 이 중 첫 번째 항목만 자동으로 검사됩니다:

- **크기(Width)**

  임베딩 모델이 크기를 결정하며, 인덱스는 동일한 크기로 생성되어야 합니다(예: 저장소 빌더의 `dimensions(1024)` 또는 매핑에 1024로 지정된 사전 생성 인덱스).
  불일치할 경우 첫 번째 쓰기 시 실패합니다.

- **벡터 공간(Vector space)**

  어떤 모델이 행을 생성했는지는 기록되지 않으므로, 한 모델이 작성한 벡터를 다른 임베딩 공간의 모델로 검색하면 오류 없이 그럴듯하지만 무의미한 결과가 반환됩니다.
  메타데이터에 모델 이름과 버전을 기록해 두면 비용이 들지 않으면서도 나중에 해당 행이 실제로 무엇을 담고 있는지 확인할 수 있습니다.

- **쿼리 측(The query side)**

  쿼리 텍스트를 사용한 `similaritySearch`는 저장소 자체의 `EmbeddingModel`로 쿼리를 임베딩하므로, 해당 모델은 사용자가 upsert한 벡터와 동일한 공간 및 크기의 벡터를 생성해야 합니다.
  저장소의 모델을 관여시키지 않으려면 동일한 모델로 쿼리를 직접 임베딩한 후 해당 벡터로 검색하세요. 자세한 내용은 [사용자 제공 쿼리 임베딩으로 검색하기](#searching-with-precomputed-embeddings)를 참고하세요.

### 비텍스트 또는 대용량 콘텐츠 인덱싱 {#_indexing_non_text_or_oversized_content}

텍스트의 경우 저장소는 문서와 해당 벡터를 한 행에 함께 유지합니다. 검색은 벡터를 기준으로 일치 항목을 찾고 텍스트를 반환합니다.
멀티모달 모델은 이러한 가정을 깨뜨립니다. 멀티모달 모델은 이미지, 비디오 세그먼트 또는 오디오 클립에 대해 검색 가능한 벡터를 제공하지만, 콘텐츠 자체는 S3, CDN 또는 데이터베이스에 저장되며 행에 넣을 텍스트가 없습니다.
청크 단위로 인덱싱된 전체 기사와 같이 행에 담기에는 너무 큰 텍스트의 경우에도 마찬가지입니다.

이 경우 행에는 콘텐츠를 제외한 모든 것(ID, 메타데이터, 벡터, 콘텐츠가 위치한 위치를 가리키는 포인터)이 유지됩니다.
포인터는 `DocumentMetadata.CONTENT_REF` 아래의 메타데이터에 들어가며, 저장소는 이를 해석하지 않습니다. 이는 애플리케이션에서만 확인(resolve)하는 S3 URI, CDN URL 또는 데이터베이스 키입니다.
멀티모달 모델의 벡터를 직접 제공하므로 이러한 행은 `upsert`로 작성됩니다:

```java
byte[] frame = ...;                                 // 이미지/비디오/오디오 바이트
float[] embedding = multimodalModel.embed(frame);   // 사용자의 멀티모달 모델

String key = "video-42/frame-4711";

Document reference = Document.builder()
    // 재실행 시 이 행을 대체할 수 있도록 고정된 UUID 형태 유지
    .id(UUID.nameUUIDFromBytes(key.getBytes(UTF_8)).toString())
    .text("")                                       // 비어 있음: 콘텐츠는 다른 곳에 존재함
    .metadata(DocumentMetadata.CONTENT_REF.value(), "s3://media/video-42.mp4#t=4711")
    .metadata("camera", "north-gate")               // 일반 행과 마찬가지로 필터링 가능
    .build();

this.vectorStore.upsert(List.of(new EmbeddedDocument(reference, embedding)));
```

::: info
문서가 유효해지는 것은 빈 텍스트 때문이며, 이것이 실제 콘텐츠인 것은 아닙니다. `CONTENT_REF`를 포함하는 문서는 `isText()`가 true를 반환하더라도 참조 행(reference row)입니다. `upsert`가 텍스트를 요구하는 이유도 여기에 있습니다. 어떤 저장소도 텍스트가 없는 행을 영속화할 수 없으므로 미디어 문서는 부분 작성되는 대신 거부됩니다.
:::

포인터는 일반적인 메타데이터 항목입니다.
프레임워크 내부에서 이를 읽거나 유효성을 검사하지 않으므로 비어 있지 않게 유지하는 것은 사용자의 몫입니다.
자체적인 실제 텍스트가 여전히 남아 있는 행은 `add`로 작성할 수 있으며, 요약본이나 청크가 전체 기사를 다시 가리키는 포인터를 유지하는 방식이 이에 해당합니다:

```java
Document chunk = Document.builder()
    .text(chunkText)                                                  // 실제 텍스트이므로 add가 이를 임베딩할 수 있음
    .metadata(DocumentMetadata.CONTENT_REF.value(), "articles/1042")  // 전체 기사가 존재하는 위치
    .build();

this.vectorStore.add(List.of(chunk));
```

빈 텍스트를 가진 행만 `upsert`를 거쳐야 합니다. `add`는 텍스트를 임베딩하려고 하는데 임베딩할 대상이 없기 때문입니다.

검색 방식은 동일합니다. `similaritySearch`는 벡터를 매칭하고 평소처럼 `Document`를 반환하며, 이러한 참조 행의 경우 호출자가 포인터를 추적하여 데이터를 가져옵니다:

```java
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder()
    .query("a truck at the north gate after dark")   // 동일한 멀티모달 모델로 임베딩됨
    .filterExpression("camera == 'north-gate'")
    .build());

for (Document doc : results) {
    String ref = (String) doc.getMetadata().get(DocumentMetadata.CONTENT_REF.value());
    byte[] frame = mediaStorage.fetch(ref);           // S3, CDN 등 포인터가 가리키는 위치
}
```

::: warning
여기서는 두 개의 모델이 사용되며 두 모델은 동일한 공간과 크기의 벡터를 생성해야 합니다. 즉, 콘텐츠를 임베딩하는 데 사용한 모델과 `similaritySearch` 내부에서 쿼리를 임베딩하는 저장소 자체의 `EmbeddingModel`입니다.
Spring AI의 `VertexAiMultimodalEmbeddingModel`은 텍스트와 이미지를 단일 1408차원 공간에 배치하지만, `EmbeddingModel`이 아닌 `DocumentEmbeddingModel`을 구현하므로 양쪽에서 모두 사용하려면 저장소를 위해 래핑해야 합니다.
대신 일반 텍스트 모델을 연결하면 쿼리가 완전히 엉뚱한 공간에 도달하게 됩니다. 크기가 다르면 오류가 발생하고, 우연히 크기가 일치하면 조용히 무의미한 결과가 반환됩니다.
:::

::: info
Redis는 저장소가 빌드될 때 선언된 메타데이터 필드만 반환하므로, 조회를 거친 후에도 포인터가 유지되려면 `content_ref`가 다음과 같이 선언되어 있어야 합니다: `.metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))`.
위 예제의 `camera`와 같이 필터링 기준으로 사용하는 모든 필드도 마찬가지입니다.
이미 인덱스가 존재하는 저장소에 필드를 추가하려면 인덱스를 다시 생성해야 합니다.
:::

### 벡터 저장소에서 읽기 {#_reading_from_a_vector_store}

이후 사용자 질문이 AI 모델로 전달되면, 유사도 검색을 수행하여 유사한 문서를 검색한 다음 사용자의 질문에 대한 컨텍스트로서 프롬프트에 채워 넣습니다("stuffing").

읽기 전용 작업의 경우 `VectorStore` 인터페이스나 더 집중된 `VectorStoreRetriever` 인터페이스를 사용할 수 있습니다:

```java
@Autowired
VectorStoreRetriever retriever; // 여기서 VectorStore를 사용할 수도 있습니다.

String question = "<사용자의 질문>";
List<Document> similarDocuments = retriever.similaritySearch(question);

// 또는 보다 구체적인 검색 파라미터 사용
SearchRequest request = SearchRequest.builder()
    .query(question)
    .topK(5)                       // 상위 5개 결과 반환
    .similarityThreshold(0.7)      // 유사도 점수 >= 0.7인 결과만 반환
    .build();

List<Document> filteredDocuments = retriever.similaritySearch(request);
```

검색할 문서의 수와 유사도 검색의 임계값을 정의하기 위해 추가 옵션을 `similaritySearch` 메서드에 전달할 수 있습니다.

### 사용자 제공 쿼리 임베딩으로 검색하기 {#searching-with-precomputed-embeddings}

텍스트로 검색하면 저장소 자체의 `EmbeddingModel`로 쿼리를 임베딩합니다.
예를 들어 `upsert`로 벡터를 작성하여 애플리케이션이 임베딩을 직접 계산하는 경우, 쿼리도 동일한 방식으로 임베딩하고 벡터로 검색할 수 있습니다:

```java
float[] queryEmbedding = myEmbeddingPipeline.embed(question);

SearchRequest request = SearchRequest.builder()
    .topK(5)
    .similarityThreshold(0.7)
    .filterExpression("tenant == 'acme'")
    .build();

List<Document> documents = retriever.similaritySearch(queryEmbedding, request);
```

요청 객체는 쿼리 텍스트를 제외한 모든 것(`topK`, 유사도 임계값, 필터 표현식)을 제공합니다.
설정된 쿼리 텍스트가 있더라도 무시됩니다.
저장소의 `EmbeddingModel`은 전혀 사용되지 않으므로, `upsert`로 작성하고 이 방식으로 검색하는 애플리케이션은 모델에 접속할 필요가 없습니다.

쿼리 임베딩은 비교 대상이 되는 벡터와 동일한 임베딩 공간에 있는 호환 가능한 인코더에서 생성되어야 합니다.
일반적으로 동일한 모델이지만, 일부 제공자는 문서용과 쿼리용으로 서로 다른 설정(예: 각각에 대한 별도의 입력 타입)을 요구하므로 쿼리용 설정을 사용해야 합니다.
다른 임베딩 공간의 쿼리 벡터라도 크기가 우연히 일치하면 거부되지 않으며, 검색 결과는 그럴듯해 보이지만 의미 없는 결과를 반환하게 됩니다.
자동으로 검사되는 항목: 벡터가 비어 있거나 `NaN` 또는 무한대를 포함하지 않아야 하며, 저장소가 차원을 알고 있는 경우 그 차원과 벡터의 크기가 일치해야 합니다.

쿼리 임베딩을 사용한 검색은 `upsert`와 마찬가지로 저장소별로 선택(opt-in)하여 지원됩니다. 기본 구현체는 `UnsupportedOperationException`을 던집니다.
이 기능은 pgvector, Redis, Elasticsearch, Qdrant, OpenSearch, Chroma, MariaDB, MongoDB Atlas, Typesense, Neo4j, Couchbase에서 지원됩니다.

### 읽기 및 쓰기 작업의 분리 {#_separation_of_read_and_write_operations}

분리된 인터페이스를 사용하면 어떤 컴포넌트에 쓰기 접근 권한이 필요하고 어떤 컴포넌트에 읽기 접근 권한만 필요한지 명확하게 정의할 수 있습니다:

```java
// 전체 접근 권한이 필요한 서비스에서의 쓰기 작업
@Service
class DocumentIndexer {
    private final VectorStore vectorStore;

    DocumentIndexer(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    public void indexDocuments(List<Document> documents) {
        vectorStore.add(documents);
    }
}

// 검색만 필요한 서비스에서의 읽기 전용 작업
@Service
class DocumentRetriever {
    private final VectorStoreRetriever retriever;

    DocumentRetriever(VectorStoreRetriever retriever) {
        this.retriever = retriever;
    }

    public List<Document> findSimilar(String query) {
        return retriever.similaritySearch(query);
    }
}
```

이러한 관심사 분리는 데이터 변경 작업에 대한 접근을 실제로 필요한 컴포넌트로만 제한함으로써 유지보수성이 높고 안전한 애플리케이션을 구축하는 데 도움이 됩니다.

## VectorStoreRetriever를 활용한 검색 작업 {#_retrieval_operations_with_vectorstoreretriever}

`VectorStoreRetriever` 인터페이스는 벡터 저장소의 읽기 전용 뷰를 제공하여 유사도 검색 기능만 노출합니다. 이는 최소 권한의 원칙을 따르며, 기본 데이터를 수정하지 않고 문서만 검색하면 되는 RAG(Retrieval-Augmented Generation) 애플리케이션에서 특히 유용합니다.

### VectorStoreRetriever 사용의 이점 {#_benefits_of_using_vectorstoreretriever}

1. ***관심사 분리(Separation of Concerns)***: 읽기 작업과 쓰기 작업을 명확하게 분리합니다.
2. ***인터페이스 분리(Interface Segregation)***: 검색 기능만 필요한 클라이언트는 변경 메서드에 노출되지 않습니다.
3. ***함수형 인터페이스(Functional Interface)***: 간단한 유스케이스의 경우 람다 표현식이나 메서드 참조로 구현할 수 있습니다.
4. ***의존성 감소(Reduced Dependencies)***: 검색 작업만 수행하면 되는 컴포넌트는 전체 `VectorStore` 인터페이스에 의존할 필요가 없습니다.

### 사용 예제 {#_example_usage_2}

유사도 검색만 수행하면 되는 경우 `VectorStoreRetriever`를 직접 사용할 수 있습니다:

```java
@Service
public class DocumentRetrievalService {

    private final VectorStoreRetriever retriever;

    public DocumentRetrievalService(VectorStoreRetriever retriever) {
        this.retriever = retriever;
    }

    public List<Document> findSimilarDocuments(String query) {
        return retriever.similaritySearch(query);
    }

    public List<Document> findSimilarDocumentsWithFilters(String query, String country) {
        SearchRequest request = SearchRequest.builder()
            .query(query)
            .topK(5)
            .filterExpression("country == '" + country + "'")
            .build();

        return retriever.similaritySearch(request);
    }
}
```

이 예제에서 서비스는 `VectorStoreRetriever` 인터페이스에만 의존하므로 검색 작업만 수행하고 벡터 저장소를 수정하지 않는다는 점이 명확히 드러납니다.

### RAG 애플리케이션과의 통합 {#_integration_with_rag_applications}

`VectorStoreRetriever` 인터페이스는 AI 모델에 컨텍스트를 제공하기 위해 관련 문서를 검색해야 하는 RAG 애플리케이션에서 특히 유용합니다:

```java
@Service
public class RagService {

    private final VectorStoreRetriever retriever;
    private final ChatModel chatModel;

    public RagService(VectorStoreRetriever retriever, ChatModel chatModel) {
        this.retriever = retriever;
        this.chatModel = chatModel;
    }

    public String generateResponse(String userQuery) {
        // 관련 문서 검색
        List<Document> relevantDocs = retriever.similaritySearch(userQuery);

        // 컨텍스트로 사용할 콘텐츠를 문서에서 추출
        String context = relevantDocs.stream()
            .map(Document::getContent)
            .collect(Collectors.joining("\n\n"));

        // 검색된 컨텍스트를 사용하여 응답 생성
        String prompt = "Context information:\n" + context + "\n\nUser query: " + userQuery;
        return chatModel.generate(prompt);
    }
}
```

이 패턴을 통해 RAG 애플리케이션에서 검색 컴포넌트와 생성 컴포넌트를 깔끔하게 분리할 수 있습니다.

## 메타데이터 필터 {#metadata-filters}

이 섹션에서는 쿼리 결과에 적용할 수 있는 다양한 필터에 대해 설명합니다.

### 필터 문자열 {#_filter_string}

`similaritySearch` 오버로드 메서드 중 하나에 SQL 형태의 필터 표현식을 `String`으로 전달할 수 있습니다.

다음 예제를 참고하세요:

- `"country == 'BG'"`
- `"genre == 'drama' && year >= 2020"`
- `"genre in ['comedy', 'documentary', 'drama']"`

### Filter.Expression {#_filter_expression}

플루언트 API를 제공하는 `FilterExpressionBuilder`를 사용하여 `Filter.Expression` 인스턴스를 생성할 수 있습니다.
간단한 예는 다음과 같습니다:

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();
Expression expression = this.b.eq("country", "BG").build();
```

다음 연산자를 사용하여 정교한 표현식을 작성할 수 있습니다:

```text
EQUALS: '=='
MINUS : '-'
PLUS: '+'
GT: '>'
GE: '>='
LT: '<'
LE: '<='
NE: '!='
```

다음 연산자를 사용하여 표현식을 결합할 수 있습니다:

```text
AND: 'AND' | 'and' | '&&';
OR: 'OR' | 'or' | '||';
```

다음 예제를 참고하세요:

```java
Expression exp = b.and(b.eq("genre", "drama"), b.gte("year", 2020)).build();
```

또한 다음 연산자도 사용할 수 있습니다:

```text
IN: 'IN' | 'in';
NIN: 'NIN' | 'nin';
NOT: 'NOT' | 'not';
```

다음 예제를 참고하세요:

```java
Expression exp = b.and(b.in("genre", "drama", "documentary"), b.not(b.lt("year", 2020))).build();
```

또한 다음 연산자도 사용할 수 있습니다:

```text
IS: 'IS' | 'is';
NULL: 'NULL' | 'null';
NOT NULL: 'NOT NULL' | 'not null';
```

다음 예제를 참고하세요:

```java
Expression exp = b.and(b.isNull("year")).build();
Expression exp = b.and(b.isNotNull("year")).build();
```

::: info
`IS NULL` 및 `IS NOT NULL`은 아직 모든 벡터 저장소에서 구현되지 않았습니다.
:::

### 공유 인덱스 파티셔닝 {#_partitioning_a_shared_index}

단일 벡터 저장소는 여러 논리적 문서 그룹(예: 여러 고객, 프로젝트 또는 지식 기반의 콘텐츠를 보관하는 단일 인덱스)에 의해 공유되는 경우가 많습니다.
`VectorStore`는 전체 인덱스를 대상으로 작동하며 유사도 및 제공된 필터를 기반으로 문서를 반환하거나 제거하므로, 필터 표현식이 작업하려는 그룹을 선택하는 기준이 됩니다.

이 접근 방식은 각 문서를 작성할 때 해당 그룹을 식별하는 메타데이터로 태깅한 다음, 검색 및 삭제 시 일치하는 필터를 적용하는 것입니다:

```java
// 작성 시 문서가 속한 그룹을 기록합니다.
Document document = new Document(content, Map.of("group", groupId));
vectorStore.add(List.of(document));

// 검색 시 해당 그룹의 문서를 선택합니다.
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query(query)
    .filterExpression("group == '" + groupId + "'")
    .build());

// 필터로 삭제 시 동일한 그룹을 대상으로 지정합니다.
Filter.Expression scoped = new FilterExpressionBuilder().eq("group", groupId).build();
vectorStore.delete(scoped);
```

그룹을 깔끔하게 분리 상태로 유지하기 위한 몇 가지 권장 사례:

- 쓰기 시점에 모든 문서에 식별 메타데이터를 추가하여 나중에 항상 필터링할 수 있도록 합니다.
- 검색 및 삭제 시 해당 필터를 일관되게 적용하여 작업이 대상 그룹에만 영향을 미치도록 합니다.

## 벡터 저장소에서 문서 삭제하기 {#_deleting_documents_from_vector_store}

Vector Store 인터페이스는 문서 삭제를 위한 여러 메서드를 제공하여 특정 문서 ID를 사용하거나 필터 표현식을 사용하여 데이터를 제거할 수 있도록 지원합니다.

### 문서 ID로 삭제 {#_delete_by_document_ids}

문서를 삭제하는 가장 간단한 방법은 문서 ID 목록을 제공하는 것입니다:

```java
void delete(List<String> idList);
```

이 메서드는 제공된 목록의 ID와 일치하는 모든 문서를 제거합니다.
목록의 ID가 저장소에 존재하지 않는 경우 무시됩니다.

**사용 예제**

```java
// 문서 생성 및 추가
Document document = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(document));

// ID로 문서 삭제
vectorStore.delete(List.of(document.getId()));
```

### 필터 표현식으로 삭제 {#_delete_by_filter_expression}

더 복잡한 삭제 조건의 경우 필터 표현식을 사용할 수 있습니다:

```java
void delete(Filter.Expression filterExpression);
```

이 메서드는 어떤 문서를 삭제해야 하는지에 대한 기준을 정의하는 `Filter.Expression` 객체를 허용합니다.
메타데이터 프로퍼티를 기반으로 문서를 삭제해야 할 때 특히 유용합니다.

**사용 예제**

```java
// 서로 다른 메타데이터를 가진 테스트 문서 생성
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));

// 저장소에 문서 추가
vectorStore.add(List.of(bgDocument, nlDocument));

// 필터 표현식을 사용하여 불가리아 문서 삭제
Filter.Expression filterExpression = new Filter.Expression(
    Filter.ExpressionType.EQ,
    new Filter.Key("country"),
    new Filter.Value("Bulgaria")
);
vectorStore.delete(filterExpression);

// 검색을 통해 삭제 확인
SearchRequest request = SearchRequest.builder()
    .query("World")
    .filterExpression("country == 'Bulgaria'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 불가리아 문서가 삭제되었으므로 결과는 비어 있습니다.
```

### 문자열 필터 표현식으로 삭제 {#_delete_by_string_filter_expression}

편의를 위해 문자열 기반 필터 표현식을 사용하여 문서를 삭제할 수도 있습니다:

```java
void delete(String filterExpression);
```

이 메서드는 제공된 문자열 필터를 내부적으로 `Filter.Expression` 객체로 변환합니다.
필터 조건이 문자열 형식으로 되어 있을 때 유용합니다.

**사용 예제**

```java
// 문서 생성 및 추가
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(bgDocument, nlDocument));

// 문자열 필터를 사용하여 불가리아 문서 삭제
vectorStore.delete("country == 'Bulgaria'");

// 남아 있는 문서 확인
SearchRequest request = SearchRequest.builder()
    .query("World")
    .topK(5)
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 결과에는 네덜란드 문서만 포함됩니다.
```

### 삭제 API 호출 시 오류 처리 {#_error_handling_when_calling_the_delete_api}

모든 삭제 메서드는 오류 발생 시 예외를 던질 수 있습니다:

가장 좋은 방법은 삭제 작업을 try-catch 블록으로 감싸는 것입니다:

**사용 예제**

```java
try {
    vectorStore.delete("country == 'Bulgaria'");
}
catch (Exception  e) {
    logger.error("Invalid filter expression", e);
}
```

### 문서 버전 관리 유스케이스 {#_document_versioning_use_case}

일반적인 시나리오는 이전 버전을 제거하면서 새 버전의 문서를 업로드해야 하는 문서 버전 관리입니다. 필터 표현식을 사용하여 이를 처리하는 방법은 다음과 같습니다:

**사용 예제**

```java
// 버전 메타데이터를 포함한 초기 문서(v1) 생성
Document documentV1 = new Document(
    "AI and Machine Learning Best Practices",
    Map.of(
        "docId", "AIML-001",
        "version", "1.0",
        "lastUpdated", "2024-01-01"
    )
);

// v1을 벡터 저장소에 추가
vectorStore.add(List.of(documentV1));

// 동일한 문서의 업데이트된 버전(v2) 생성
Document documentV2 = new Document(
    "AI and Machine Learning Best Practices - Updated",
    Map.of(
        "docId", "AIML-001",
        "version", "2.0",
        "lastUpdated", "2024-02-01"
    )
);

// 먼저 필터 표현식을 사용하여 이전 버전 삭제
Filter.Expression deleteOldVersion = new Filter.Expression(
    Filter.ExpressionType.AND,
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("docId"),
        new Filter.Value("AIML-001")
    ),
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("version"),
        new Filter.Value("1.0")
    )
);
vectorStore.delete(deleteOldVersion);

// 새 버전 추가
vectorStore.add(List.of(documentV2));

// v2만 존재하는지 확인
SearchRequest request = SearchRequest.builder()
    .query("AI and Machine Learning")
    .filterExpression("docId == 'AIML-001'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 결과에는 문서의 v2만 포함됩니다.
```

문자열 필터 표현식을 사용하여 동일한 작업을 수행할 수도 있습니다:

**사용 예제**

```java
// 문자열 필터를 사용하여 이전 버전 삭제
vectorStore.delete("docId == 'AIML-001' AND version == '1.0'");

// 새 버전 추가
vectorStore.add(List.of(documentV2));
```

### 문서 삭제 시 성능 고려 사항 {#_performance_considerations_while_deleting_documents}

- 제거할 문서를 정확히 알고 있는 경우 ID 목록으로 삭제하는 것이 일반적으로 더 빠릅니다.
- 필터 기반 삭제의 경우 일치하는 문서를 찾기 위해 인덱스를 스캔해야 할 수 있습니다(단, 이는 벡터 저장소 구현체에 따라 다릅니다).
- 시스템에 가해지는 부하를 방지하기 위해 대규모 삭제 작업은 배치 단위로 처리해야 합니다.
- ID를 먼저 수집하기보다는 문서 프로퍼티를 기반으로 삭제할 때 필터 표현식을 사용하는 것을 고려하세요.

## 벡터의 이해 {#_understanding_vectors}

[벡터의 이해](./vectordbs/understand-vectordbs.md)