# Vector Store API

벡터 데이터베이스(Vector database)는 AI 애플리케이션에서 필수적인 역할을 하는 특수한 유형의 데이터베이스입니다.

벡터 데이터베이스의 쿼리는 기존의 관계형 데이터베이스와 다릅니다.
정확한 일치(exact match)를 찾는 대신 유사도 검색(similarity search)을 수행합니다.
벡터 데이터베이스에 벡터를 쿼리로 제공하면, 쿼리 벡터와 "유사한" 벡터들을 반환합니다.
이러한 유사도가 상위 수준에서 어떻게 계산되는지에 대한 자세한 내용은 [벡터 유사도(Vector Similarity)](./vectors.md#vectordbs-similarity)에서 확인할 수 있습니다.

벡터 데이터베이스는 데이터를 AI 모델과 통합하는 데 사용됩니다.
이를 사용하는 첫 번째 단계는 데이터를 벡터 데이터베이스에 로드하는 것입니다.
그 후 사용자 쿼리가 AI 모델로 전송될 때, 먼저 유사한 문서 집합을 검색합니다.
이 문서들은 사용자의 질문에 대한 컨텍스트 역할을 하며 사용자 쿼리와 함께 AI 모델로 전송됩니다.
이 기법을 [검색 증강 생성(Retrieval Augmented Generation, RAG)](../../concepts.md#concept-rag)이라고 합니다.

다음 섹션에서는 여러 벡터 데이터베이스 구현체를 사용하기 위한 Spring AI 인터페이스와 상위 수준의 샘플 사용법을 설명합니다.

마지막 섹션에서는 벡터 데이터베이스의 유사도 검색에 사용되는 기본 접근 방식을 명확히 설명합니다.

## API 개요 {#api-overview}

이 섹션은 Spring AI 프레임워크 내의 `VectorStore` 인터페이스 및 관련 클래스에 대한 가이드 역할을 합니다.

Spring AI는 `VectorStore` 인터페이스와 읽기 전용 대응 인터페이스인 `VectorStoreRetriever`를 통해 벡터 데이터베이스와 상호 작용하기 위한 추상화된 API를 제공합니다.

### VectorStoreRetriever 인터페이스 {#_vectorstoreretriever_interface}

Spring AI는 문서 검색 기능만 노출하는 `VectorStoreRetriever`라는 읽기 전용 인터페이스를 제공합니다.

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

이 함수형 인터페이스는 변경(mutation) 작업을 수행하지 않고 벡터 스토어에서 문서를 검색하기만 하면 되는 사용 사례를 위해 설계되었습니다.
문서 검색에 필요한 기능만 노출함으로써 최소 권한의 원칙을 따릅니다.

### VectorStore 인터페이스 {#_vectorstore_interface}

`VectorStore` 인터페이스는 `VectorStoreRetriever`를 확장하고 변경 기능을 추가합니다.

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

`VectorStore` 인터페이스는 읽기 및 쓰기 작업을 모두 결합하여 벡터 데이터베이스에서 문서를 추가, 삭제 및 검색할 수 있도록 합니다.
`add`는 임베딩을 자동으로 계산하는 반면, `upsert`는 직접 제공한 임베딩을 작성합니다. 자세한 내용은 [사용자가 제공한 임베딩 작성하기](#writing-precomputed-embeddings)를 참조하세요.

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

벡터 데이터베이스에 데이터를 삽입하려면 `Document` 객체 내에 데이터를 캡슐화합니다.
`Document` 클래스는 PDF 또는 Word 문서와 같은 데이터 소스의 콘텐츠를 캡슐화하며 문자열로 표현된 텍스트를 포함합니다.
또한 파일 이름과 같은 세부 정보를 포함하는 키-값 쌍 형태의 메타데이터도 포함합니다.

벡터 데이터베이스에 삽입될 때, 텍스트 콘텐츠는 임베딩 모델을 사용하여 벡터 임베딩이라 불리는 숫자 배열 또는 `float[]`로 변환됩니다.
단어, 문장 또는 문단을 이러한 벡터 임베딩으로 변환하는 데 [Word2Vec](https://en.wikipedia.org/wiki/Word2vec), [GLoVE](https://en.wikipedia.org/wiki/GloVe_(machine_learning)), [BERT](https://en.wikipedia.org/wiki/BERT_(language_model)) 또는 OpenAI의 `text-embedding-ada-002`와 같은 임베딩 모델이 사용됩니다.

벡터 데이터베이스의 역할은 이러한 임베딩을 저장하고 유사도 검색을 용이하게 하는 것입니다.
벡터 데이터베이스 자체가 임베딩을 생성하지는 않습니다.
벡터 임베딩 생성을 위해서는 `EmbeddingModel`을 활용해야 합니다.

인터페이스의 `similaritySearch` 메서드를 사용하면 주어진 쿼리 문자열과 유사한 문서를 검색할 수 있습니다.
이 메서드는 다음 매개변수를 사용하여 세부 조정할 수 있습니다.

- `k`: 반환할 유사 문서의 최대 개수를 지정하는 정수입니다.
  흔히 'Top K' 검색 또는 'K-최근접 이웃(K nearest neighbors, KNN)'이라고 합니다.
- `threshold`: 0에서 1 사이의 double 값으로, 1에 가까울수록 더 높은 유사도를 나타냅니다.
  기본적으로 임계값을 예를 들어 0.75로 설정하면 이 값 이상의 유사도를 가진 문서만 반환됩니다.
- `Filter.Expression`: SQL의 'where' 절과 유사하게 동작하는 유연한 DSL(Domain-Specific Language) 표현식을 전달하는 데 사용되는 클래스이지만, `Document`의 메타데이터 키-값 쌍에만 독점적으로 적용됩니다.
- `filterExpression`: 필터 표현식을 문자열로 허용하는 ANTLR4 기반의 외부 DSL입니다.
  예를 들어 country, year, `isActive`와 같은 메타데이터 키가 있는 경우 `country == 'UK' && year >= 2020 && isActive == true`와 같은 표현식을 사용할 수 있습니다.

`Filter.Expression`에 대한 자세한 내용은 [메타데이터 필터(Metadata Filters)](./filters.md) 섹션을 참조하세요.

## 사용 예제 {#_example_usage}

벡터 데이터베이스의 임베딩을 계산하려면 사용 중인 상위 수준의 AI 모델과 일치하는 임베딩 모델을 선택해야 합니다.

예를 들어 OpenAI의 ChatGPT를 사용하는 경우 `OpenAiEmbeddingModel`과 `text-embedding-ada-002`라는 모델을 사용합니다.

OpenAI용 Spring Boot 스타터의 자동 구성을 사용하면 의존성 주입을 위해 Spring 애플리케이션 컨텍스트에서 `EmbeddingModel`의 구현체를 사용할 수 있습니다.

### 벡터 스토어에 쓰기 {#_writing_to_a_vector_store}

벡터 스토어에 데이터를 로드하는 일반적인 사용법은 배치성 작업에서 수행하는 방식과 유사하며, 먼저 Spring AI의 `Document` 클래스에 데이터를 로드한 다음 `VectorStore` 인터페이스의 `add` 메서드를 호출합니다.

벡터 데이터베이스에 로드하려는 데이터가 포함된 JSON 파일을 나타내는 소스 파일에 대한 `String` 참조가 주어지면, Spring AI의 `JsonReader`를 사용하여 JSON의 특정 필드를 로드합니다. 이는 해당 필드를 작은 단위로 분할한 다음 그 작은 단위들을 벡터 스토어 구현체에 전달합니다.
`VectorStore` 구현체는 임베딩을 계산하고 JSON과 임베딩을 벡터 데이터베이스에 저장합니다.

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

`add`는 사용자를 대신해 임베딩을 계산합니다.
이미 벡터가 있는 경우 `upsert`를 사용하여 그대로 작성할 수 있습니다. 자세한 내용은 [사용자가 제공한 임베딩 작성하기](#writing-precomputed-embeddings)를 참조하세요.

### 사용자가 제공한 임베딩 작성하기 {#writing-precomputed-embeddings}

`add`는 스토어의 임베딩 모델을 사용하여 스토어 내부의 모든 문서에 대한 임베딩을 계산합니다.
공급자의 배치 API가 야간에 절반 가격으로 미리 계산해 두었거나, 다른 팀이 임베딩 파이프라인을 소유하고 있거나, 텍스트와 벡터를 함께 내보내는 시스템에서 마이그레이션하는 경우처럼 이미 벡터가 있어 다시 임베딩하지 않고 그대로 작성하려는 경우가 있습니다.
이러한 경우를 위해 `VectorStore` 인터페이스는 `upsert`를 제공하며, 이는 문서와 해당 벡터가 `EmbeddedDocument`로 쌍을 이루어 전달받고 자체적으로 임베딩을 전혀 수행하지 않습니다.

```java
public record EmbeddedDocument(Document document, float[] embedding) {
}
```

이름에서 알 수 있듯이 `upsert`는 ID를 기준으로 대체(replace)합니다. 동일한 ID를 다시 쓰면 중복 항목이 추가되는 대신 기존 행을 덮어씁니다.
따라서 안정적인(stable) ID를 사용하면 재실행해도 안전하므로, 실패 후 재시도될 수 있는 수집(ingestion) 작업에 유용합니다.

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
일부 스토어는 문서 ID에 제약을 둡니다.
Qdrant는 UUID를 요구하며, `PgVectorStore`는 `idType`을 별도로 구성하지 않는 한 UUID 열에 ID를 저장하므로 임의의 문자열을 사용하면 실패합니다.
예를 들어 `UUID.nameUUIDFromBytes(key.getBytes(UTF_8))`과 같이 자체 키에서 UUID를 파생시키면 실행 전반에 걸쳐 ID가 안정적으로 유지되며, 이를 통해 재실행 시 두 번째 행이 추가되는 대신 해당 행이 대체됩니다.
:::

`upsert`를 통해 일반 텍스트를 작성하려면 먼저 텍스트를 임베딩한 후 그 결과를 전달합니다.

```java
@Autowired
EmbeddingModel embeddingModel;

float[] vector = this.embeddingModel.embed(document);
this.vectorStore.upsert(List.of(new EmbeddedDocument(document, vector)));
```

`upsert`는 스토어별로 선택적(opt-in)으로 적용됩니다. 기본 구현체는 `UnsupportedOperationException`을 던지므로, 스토어에 구현되어 있어야만 지원됩니다.
이 기능은 pgvector, Redis, Elasticsearch, Qdrant, OpenSearch, Chroma, MariaDB, MongoDB Atlas, Typesense, Neo4j, Couchbase에서 사용할 수 있으며, 향후 더 많은 스토어가 지원될 예정입니다.
`AbstractObservationVectorStore`를 확장하는 커스텀 스토어는 `doUpsert`를 구현하고 `supportsUpsert()`를 재정의하여 `true`를 반환함으로써 이를 활성화합니다. 쿼리 임베딩을 사용한 검색의 경우, 대응하는 쌍은 `doSimilaritySearch(float[], SearchRequest)` 및 `supportsQueryEmbeddingSearch()`입니다.
`EmbeddedDocument`는 비어 있거나 `NaN` 또는 무한대(infinity) 값을 포함하는 벡터를 거부합니다. 사용자가 제어하지 않는 파이프라인에서 벡터가 제공될 때 이를 알아두면 유용합니다. 그렇지 않으면 `NaN`이 실패를 발생시키는 대신 거리 연산을 손상시킬 수 있기 때문입니다.
Redis와 Qdrant를 포함한 일부 스토어는 코사인 유사도를 위해 벡터를 정규화하므로, 스토어가 보관하는 벡터는 동일한 방향을 가리키면서도 작성한 벡터와 길이가 다를 수 있습니다.
검색에는 영향이 없지만, 스토어의 네이티브 클라이언트에서 원래의 정확한 벡터를 다시 읽어오는 데 의존해서는 안 됩니다.
스토어가 인덱스 차원(dimension)을 알고 있는 경우, 쓰기 작업을 수행하기 전에 배치 내의 모든 벡터를 해당 차원과 대조하여 검사하므로 잘못된 크기의 벡터는 빠르게 실패하며 부분적으로 작성될 수 없습니다.
스토어는 사용자가 설정한 `dimensions` 값에서 해당 차원을 파악하거나, 그렇지 않은 경우 기존 인덱스, 테이블 또는 컬렉션에서 이를 읽어옵니다.
스토어 자체에서 인덱스를 생성해야 할 때만 임베딩 모델에 크기(width)를 요청하며, 이미 존재하는 인덱스에 대해 벡터를 검사하기 위해 요청하지는 않습니다. 모델의 크기는 기존 인덱스의 크기와 아무 관련이 없기 때문입니다.
따라서 기존 인덱스에 upsert만 수행하거나 `dimensions`를 구성한 애플리케이션은 임베딩 모델에 연결하지 않으며 접근할 수 없어도 무방합니다.
현재 인덱스를 읽을 수 없는 등의 이유로 차원을 결정할 수 없는 경우, 검사는 데이터베이스에 위임되며 데이터베이스는 자체 오류와 함께 벡터를 거부합니다.
스토어는 다음 호출 시 차원 읽기를 다시 시도합니다.
크기 지정 없이 일반 `vector`로 선언된 pgvector 열은 모든 크기를 허용하므로 여기에서도 아무것도 검사되지 않습니다.
Redis는 검사를 데이터베이스에 맡길 수 없습니다. 잘못된 크기의 벡터를 아무런 문제 제기 없이 저장하고 다시는 찾지 못하므로, `RedisVectorStore`는 쓰기 자체를 거부합니다.
차원이 파악되면 스토어가 이를 기억하므로, 다른 크기로 인덱스를 재생성한 후에는 새 스토어 인스턴스를 생성해야 합니다.

벡터가 스토어 외부에서 제공되기 때문에 이를 인덱스와 일치시키는 것은 사용자의 책임입니다.
세 가지가 일치해야 하며, 이 중 첫 번째 항목만 자동으로 검사됩니다.

- **크기(Width)**

  임베딩 모델이 크기를 결정하며, 인덱스도 동일한 크기로 생성되어야 합니다(예: 스토어 빌더의 `dimensions(1024)` 또는 매핑에 1024로 지정되어 사전 생성된 인덱스).
  불일치할 경우 첫 번째 쓰기 시 실패합니다.

- **벡터 공간(Vector space)**

  어떤 모델이 행을 생성했는지 기록되지 않으므로, 한 모델로 작성된 벡터를 다른 임베딩 공간의 모델로 검색하면 오류는 발생하지 않지만 그럴듯해 보여도 무의미한 결과가 반환됩니다.
  메타데이터에 모델 이름과 버전을 기록하는 데는 비용이 거의 들지 않으며, 추후 이를 확인하는 이에게 해당 행이 실제로 무엇을 담고 있는지 알려줄 수 있습니다.

- **쿼리 측(The query side)**

  쿼리 텍스트를 사용한 `similaritySearch`는 스토어 자체의 `EmbeddingModel`로 쿼리를 임베딩하므로, 해당 모델은 사용자가 upsert한 벡터와 동일한 공간 및 크기의 벡터를 생성해야 합니다.
  스토어의 모델을 배제하려면 동일한 모델로 쿼리를 직접 임베딩하고 해당 벡터로 검색하세요. 자세한 내용은 [사용자가 제공한 쿼리 임베딩으로 검색하기](#searching-with-precomputed-embeddings)를 참조하세요.

### 텍스트가 아니거나 크기가 초과된 콘텐츠 인덱싱 {#_indexing_non_text_or_oversized_content}

텍스트의 경우 스토어는 문서와 해당 벡터를 하나의 행에 함께 보관합니다. 검색은 벡터를 기준으로 일치 항목을 찾고 텍스트를 반환합니다.
멀티모달 모델은 이러한 가정을 깨뜨립니다.
이미지, 비디오 세그먼트 또는 오디오 클립에 대해 검색 가능한 벡터를 제공하지만, 콘텐츠 자체는 S3, CDN 또는 데이터베이스에 존재하며 행에 넣을 텍스트가 없습니다.
청크 단위로 인덱싱된 전체 기사와 같이 행에 담기에는 너무 큰 텍스트의 경우에도 동일하게 적용됩니다.

이 경우 행에는 콘텐츠를 제외한 모든 것(ID, 메타데이터, 벡터, 콘텐츠가 있는 위치를 가리키는 포인터)이 유지됩니다.
포인터는 메타데이터의 `DocumentMetadata.CONTENT_REF` 아래에 저장되며 스토어는 이를 절대 해석하지 않습니다. 이는 오직 애플리케이션에서만 해석되는 S3 URI, CDN URL 또는 데이터베이스 키입니다.
멀티모달 모델에서 얻은 벡터를 직접 제공하므로 이러한 행은 `upsert`로 작성됩니다.

```java
byte[] frame = ...;                                 // 이미지/비디오/오디오 바이트
float[] embedding = multimodalModel.embed(frame);   // 멀티모달 모델

String key = "video-42/frame-4711";

Document reference = Document.builder()
    // 안정적이고 UUID 형태이므로 재실행 시 이 행을 대체함
    .id(UUID.nameUUIDFromBytes(key.getBytes(UTF_8)).toString())
    .text("")                                       // 빈 문자열: 콘텐츠는 다른 곳에 존재함
    .metadata(DocumentMetadata.CONTENT_REF.value(), "s3://media/video-42.mp4#t=4711")
    .metadata("camera", "north-gate")               // 일반 행과 마찬가지로 여전히 필터링 가능
    .build();

this.vectorStore.upsert(List.of(new EmbeddedDocument(reference, embedding)));
```

::: info
빈 텍스트는 문서를 유효하게 만드는 요소일 뿐, 실제 콘텐츠가 아닙니다.
`CONTENT_REF`를 포함하는 문서는 `isText()`가 true를 보고하더라도 참조 행(reference row)입니다.
`upsert`가 텍스트를 요구하는 이유가 바로 이것입니다. 텍스트가 전혀 없는 행을 영속화할 수 있는 스토어는 없으므로 미디어 문서는 불완전하게 작성되는 대신 거부됩니다.
:::

포인터는 일반적인 메타데이터 항목입니다.
프레임워크의 어떤 구성 요소도 이를 읽거나 유효성을 검사하지 않으므로, 비어 있지 않게 유지하는 것은 사용자의 몫입니다.
자체적인 실제 텍스트가 남아 있는 행은 `add`로 작성할 수 있으며, 이는 요약본이나 청크가 전체 기사를 다시 가리키는 포인터를 유지하는 방식입니다.

```java
Document chunk = Document.builder()
    .text(chunkText)                                                  // 실제 텍스트이므로 add에서 임베딩 가능
    .metadata(DocumentMetadata.CONTENT_REF.value(), "articles/1042")  // 전체 기사가 위치한 곳
    .build();

this.vectorStore.add(List.of(chunk));
```

빈 텍스트를 가진 행만 `upsert`를 거쳐야 합니다. `add`는 텍스트를 임베딩하는데, 임베딩할 텍스트가 없기 때문입니다.

검색 방식은 동일합니다.
`similaritySearch`는 벡터를 기준으로 일치 항목을 찾고 평소와 같이 `Document` 목록을 반환하며, 이러한 행의 경우 호출자가 포인터를 추적합니다.

```java
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder()
    .query("a truck at the north gate after dark")   // 동일한 멀티모달 모델로 임베딩됨
    .filterExpression("camera == 'north-gate'")
    .build());

for (Document doc : results) {
    String ref = (String) doc.getMetadata().get(DocumentMetadata.CONTENT_REF.value());
    byte[] frame = mediaStorage.fetch(ref);           // S3, CDN 등 포인터가 가리키는 곳
}
```

::: warning
여기에는 두 개의 모델이 작동하며, 콘텐츠를 임베딩하는 모델과 `similaritySearch` 내부에서 쿼리를 임베딩하는 스토어 자체의 `EmbeddingModel`이 동일한 공간과 크기의 벡터를 생성해야 합니다.
Spring AI의 `VertexAiMultimodalEmbeddingModel`은 텍스트와 이미지를 하나의 1408차원 공간에 배치하지만, `EmbeddingModel`이 아닌 `DocumentEmbeddingModel`을 구현하므로 양쪽에서 모두 사용하려면 스토어를 위해 래핑해야 합니다.
대신 일반 텍스트 모델을 연결하면 쿼리가 전혀 다른 공간에 도달하게 됩니다. 크기가 다르면 오류가 발생하고, 우연히 크기가 일치하면 조용히 무의미한 결과가 반환됩니다.
:::

::: info
Redis는 스토어가 빌드될 때 선언된 메타데이터 필드만 반환하므로, 포인터가 조회 후에도 유지되려면 `content_ref`가 선언되어야 합니다: `.metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))`.
위의 `camera`와 같이 필터링 기준으로 사용하는 모든 필드에도 동일하게 적용됩니다.
이미 인덱스가 존재하는 스토어에 필드를 추가하려면 인덱스를 재생성해야 합니다.
:::

### 벡터 스토어에서 읽기 {#_reading_from_a_vector_store}

이후 사용자 질문이 AI 모델에 전달될 때, 유사한 문서를 가져오기 위해 유사도 검색이 수행되며, 가져온 문서는 사용자의 질문에 대한 컨텍스트로 프롬프트에 "주입(stuffed)"됩니다.

읽기 전용 작업의 경우 `VectorStore` 인터페이스 또는 더 특화된 `VectorStoreRetriever` 인터페이스를 사용할 수 있습니다.

```java
@Autowired
VectorStoreRetriever retriever; // 여기서 VectorStore를 사용할 수도 있음

String question = "<question from user>";
List<Document> similarDocuments = retriever.similaritySearch(question);

// 또는 더 구체적인 검색 매개변수 사용
SearchRequest request = SearchRequest.builder()
    .query(question)
    .topK(5)                       // 상위 5개 결과 반환
    .similarityThreshold(0.7)      // 유사도 점수가 0.7 이상인 결과만 반환
    .build();

List<Document> filteredDocuments = retriever.similaritySearch(request);
```

검색할 문서 수와 유사도 검색의 임계값을 정의하기 위해 `similaritySearch` 메서드에 추가 옵션을 전달할 수 있습니다.

### 사용자가 제공한 쿼리 임베딩으로 검색하기 {#searching-with-precomputed-embeddings}

텍스트로 검색하면 스토어 자체의 `EmbeddingModel`을 사용하여 쿼리를 임베딩합니다.
애플리케이션이 예를 들어 `upsert`로 벡터를 작성하여 자체적으로 임베딩을 계산하는 경우, 쿼리를 동일한 방식으로 임베딩하고 벡터로 검색할 수 있습니다.

```java
float[] queryEmbedding = myEmbeddingPipeline.embed(question);

SearchRequest request = SearchRequest.builder()
    .topK(5)
    .similarityThreshold(0.7)
    .filterExpression("tenant == 'acme'")
    .build();

List<Document> documents = retriever.similaritySearch(queryEmbedding, request);
```

요청(request)은 쿼리를 제외한 모든 것(`topK`, 유사도 임계값, 필터 표현식)을 제공합니다.
설정되어 있더라도 쿼리 텍스트는 무시됩니다.
스토어의 `EmbeddingModel`은 전혀 사용되지 않으므로, `upsert`로 작성하고 이 방식으로 검색하는 애플리케이션은 해당 모델에 접근할 수 없어도 무방합니다.

쿼리 임베딩은 비교 대상 벡터와 동일한 임베딩 공간에 있는 호환 가능한 인코더에서 생성되어야 합니다.
보통 동일한 모델이지만, 일부 제공자는 문서용과 쿼리용으로 각각 별도의 입력 유형과 같은 서로 다른 설정을 요구하므로 쿼리용 설정을 사용해야 합니다.
다른 임베딩 공간에서 생성된 쿼리 벡터라도 크기가 우연히 일치하면 거부되지 않으며, 검색 결과는 그럴듯해 보이지만 무의미한 결과를 반환할 뿐입니다.
자동으로 검사되는 항목: 벡터는 비어 있거나 `NaN` 또는 무한대를 포함해서는 안 되며, 스토어가 차원을 알고 있는 경우 그 크기가 스토어의 차원과 일치해야 합니다.

쿼리 임베딩을 사용한 검색은 `upsert`와 마찬가지로 스토어별로 선택적(opt-in)으로 적용되며, 기본 구현체는 `UnsupportedOperationException`을 던집니다.
이 기능은 pgvector, Redis, Elasticsearch, Qdrant, OpenSearch, Chroma, MariaDB, MongoDB Atlas, Typesense, Neo4j, Couchbase에서 사용할 수 있습니다.

### 읽기 및 쓰기 작업의 분리 {#_separation_of_read_and_write_operations}

분리된 인터페이스를 사용하면 어떤 컴포넌트에 쓰기 권한이 필요하고 어떤 컴포넌트에 읽기 권한만 필요한지 명확하게 정의할 수 있습니다.

```java
// 전체 접근 권한이 필요한 서비스의 쓰기 작업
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

// 검색만 필요한 서비스의 읽기 전용 작업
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

이러한 관심사 분리(separation of concerns)는 변경 작업에 대한 접근을 실제로 필요한 컴포넌트로만 제한함으로써 유지보수성이 높고 안전한 애플리케이션을 구축하는 데 도움이 됩니다.

## VectorStoreRetriever를 사용한 검색 작업 {#_retrieval_operations_with_vectorstoreretriever}

`VectorStoreRetriever` 인터페이스는 벡터 스토어의 읽기 전용 뷰를 제공하여 유사도 검색 기능만 노출합니다.
이는 최소 권한의 원칙을 따르며, 기본 데이터를 수정하지 않고 문서를 검색하기만 하면 되는 RAG(검색 증강 생성) 애플리케이션에서 특히 유용합니다.

### VectorStoreRetriever 사용의 이점 {#_benefits_of_using_vectorstoreretriever}

1. ***관심사 분리***: 읽기 작업과 쓰기 작업을 명확하게 분리합니다.
2. ***인터페이스 분리***: 검색 기능만 필요한 클라이언트는 수정 메서드에 노출되지 않습니다.
3. ***함수형 인터페이스***: 단순한 사용 사례의 경우 람다 표현식이나 메서드 참조로 구현할 수 있습니다.
4. ***의존성 감소***: 검색만 수행하면 되는 컴포넌트는 전체 `VectorStore` 인터페이스에 의존할 필요가 없습니다.

### 사용 예제 {#_example_usage_2}

유사도 검색만 수행하면 되는 경우 `VectorStoreRetriever`를 직접 사용할 수 있습니다.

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

이 예제에서 서비스는 `VectorStoreRetriever` 인터페이스에만 의존하므로 검색 작업만 수행하고 벡터 스토어를 수정하지 않음을 명확히 보여줍니다.

### RAG 애플리케이션과의 통합 {#_integration_with_rag_applications}

`VectorStoreRetriever` 인터페이스는 AI 모델에 컨텍스트를 제공하기 위해 관련 문서를 검색해야 하는 RAG 애플리케이션에서 특히 유용합니다.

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
            .map(Document::getText)
            .collect(Collectors.joining("\n\n"));

        // 검색된 컨텍스트를 사용하여 응답 생성
        String prompt = "Context information:\n" + context + "\n\nUser query: " + userQuery;
        return chatModel.call(prompt);
    }
}
```

이 패턴을 통해 RAG 애플리케이션에서 검색 컴포넌트와 생성 컴포넌트를 깔끔하게 분리할 수 있습니다.

## 벡터 이해하기 {#_understanding_vectors}

[벡터 이해하기(Understanding Vectors)](./vectors.md)

## 관련 항목 {#_in_this_section}

- [메타데이터 필터(Metadata Filters)](./filters.md)
- [배치 처리 및 스키마 초기화(Batching and Schema Initialization)](./batching.md)
- [문서 삭제(Deleting Documents)](./delete.md)
- [벡터 이해하기(Understanding Vectors)](./vectors.md)