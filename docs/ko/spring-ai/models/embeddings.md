# Embeddings Model API

임베딩(Embeddings)은 입력값 간의 관계를 캡처하는 텍스트, 이미지 또는 비디오의 수치적 표현입니다.

임베딩은 텍스트, 이미지, 비디오를 벡터(vector)라고 불리는 부동 소수점 숫자 배열로 변환하는 방식으로 작동합니다.
이러한 벡터는 텍스트, 이미지, 비디오의 의미를 포착하도록 설계되었습니다.
임베딩 배열의 길이를 벡터의 차원 수(dimensionality)라고 합니다.

두 텍스트 조각의 벡터 표현 간 수치적 거리를 계산함으로써, 애플리케이션은 임베딩 벡터를 생성하는 데 사용된 객체 간의 유사도를 확인할 수 있습니다.

`EmbeddingModel` 인터페이스는 AI 및 머신러닝의 임베딩 모델과 간단하게 연동할 수 있도록 설계되었습니다.
이 인터페이스의 주 기능은 텍스트를 일반적으로 임베딩이라 부르는 수치형 벡터로 변환하는 것입니다.
이러한 임베딩은 시맨틱 분석(semantic analysis) 및 텍스트 분류와 같은 다양한 작업에 매우 중요합니다.

EmbeddingModel 인터페이스의 설계는 두 가지 주요 목표를 중심으로 이루어집니다.

- **이식성(Portability)**: 이 인터페이스는 다양한 임베딩 모델 전반에서 쉽게 적응할 수 있도록 보장합니다.
  개발자는 최소한의 코드 변경만으로 서로 다른 임베딩 기술이나 모델 간에 전환할 수 있습니다.
  이러한 설계는 모듈성과 상호 교환성이라는 Spring의 철학과 일치합니다.
- **단순성(Simplicity)**: EmbeddingModel은 텍스트를 임베딩으로 변환하는 과정을 단순화합니다.
  `embed(String text)` 및 `embed(Document document)`와 같이 직관적인 메서드를 제공함으로써 원시(raw) 텍스트 데이터와 임베딩 알고리즘을 다루는 복잡성을 제거합니다.
  이러한 설계 선택을 통해 특히 AI를 처음 접하는 개발자도 기본 메커니즘을 깊이 파고들지 않고 애플리케이션에서 임베딩을 보다 쉽게 활용할 수 있습니다.

## API 개요 {#_api_overview}

Embedding Model API는 Spring AI 라이브러리의 일부인 일반 [Spring AI Model API](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-model/src/main/java/org/springframework/ai/model)를 기반으로 구축되었습니다.
따라서 EmbeddingModel 인터페이스는 AI 모델과 상호작용하기 위한 표준 메서드 세트를 제공하는 `Model` 인터페이스를 확장(extend)합니다.
`ModelRequest` 및 `ModelResponse`를 상속하는 `EmbeddingRequest` 및 `EmbeddingResponse` 클래스는 각각 임베딩 모델의 입력과 출력을 캡슐화하는 데 사용됩니다.

이어서 Embedding API는 OpenAI, Amazon Bedrock Titan, Ollama 등과 같은 특정 임베딩 모델을 위한 임베딩 모델을 구현하는 상위 레벨 컴포넌트에서 사용됩니다.

다음 다이어그램은 Embedding API와 Spring AI Model API 및 임베딩 모델 간의 관계를 보여줍니다.

![The Embedding Model API and the generic Model API](/spring-ai/spring-ai-embedding-api.svg)

### EmbeddingModel {#_embeddingmodel}

이 섹션에서는 `EmbeddingModel` 인터페이스 및 관련 클래스에 대한 가이드를 제공합니다.

```java
public interface EmbeddingModel extends Model<EmbeddingRequest, EmbeddingResponse> {

	@Override
	EmbeddingResponse call(EmbeddingRequest request);

	/**
	 * Embeds the given document's content into a vector.
	 * @param document the document to embed.
	 * @return the embedded vector.
	 */
	float[] embed(Document document);

	/**
	 * Extracts the text content from a Document to be used for embedding.
	 * By default, returns Document.getText(). Implementations that support
	 * MetadataMode should override this to return
	 * Document.getFormattedContent(MetadataMode) so that metadata is
	 * included in the text sent to the embedding API.
	 */
	default @Nullable String getEmbeddingContent(Document document) {
		return document.getText();
	}

	/**
	 * Embeds the given text into a vector.
	 * @param text the text to embed.
	 * @return the embedded vector.
	 */
	default float[] embed(String text) {
		Assert.notNull(text, "Text must not be null");
		return this.embed(List.of(text)).iterator().next();
	}

	/**
	 * Embeds a batch of texts into vectors.
	 * @param texts list of texts to embed.
	 * @return list of list of embedded vectors.
	 */
	default List<float[]> embed(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.builder().build()))
			.getResults()
			.stream()
			.map(Embedding::getOutput)
			.toList();
	}

	/**
	 * Embeds a batch of texts into vectors and returns the {@link EmbeddingResponse}.
	 * @param texts list of texts to embed.
	 * @return the embedding response.
	 */
	default EmbeddingResponse embedForResponse(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.builder().build()));
	}

	/**
	 * Embeds a batch of documents into vectors, in batches chosen by the batching strategy.
	 */
	default List<float[]> embed(List<Document> documents, @Nullable EmbeddingOptions options,
			BatchingStrategy batchingStrategy) {...}

	/**
	 * @return the number of dimensions of the embedded vectors.
	 */
	default int dimensions() {
		return embed("Test String").length;
	}

}
```

embed 메서드는 단일 문자열, 정형화된 `Document` 객체 또는 텍스트 배치를 수용하여 텍스트를 임베딩으로 변환하기 위한 다양한 옵션을 제공합니다.

단일 문자열을 받아 해당 임베딩 벡터를 반환하는 `embed(String text)` 메서드를 비롯하여 텍스트 임베딩을 위한 여러 편의(shortcut) 메서드가 제공됩니다.
모든 편의 메서드는 임베딩 모델을 호출하는 주요 메서드인 `call` 메서드를 중심으로 구현됩니다.

`getEmbeddingContent(Document)` 메서드는 임베딩 전에 `Document`에서 텍스트를 추출하는 방식을 제어합니다.
기본적으로 `Document.getText()`를 반환하지만, `MetadataMode`를 지원하는 임베딩 모델 구현체(예: OpenAI 또는 Mistral AI)는 이 메서드를 재정의하여 `Document.getFormattedContent(MetadataMode)`를 반환함으로써 설정 시 임베딩 API로 전송되는 텍스트에 문서 메타데이터가 포함되도록 합니다.
이 메서드는 벡터 저장소(vector store)가 사용하는 배치 임베딩 경로에서 활용됩니다.

임베딩은 수치 벡터인 `float[]` 형태로 반환됩니다.

`embedForResponse` 메서드는 잠재적으로 임베딩에 대한 추가 정보를 포함하여 보다 포괄적인 출력을 제공합니다.

`embed(List<Document>, EmbeddingOptions, BatchingStrategy)` 메서드는 벡터 저장소가 사용하는 배치 처리 경로입니다. `BatchingStrategy`는 임베딩 API의 제한 한도에 맞게 문서를 여러 배치로 분할합니다.

`dimensions()` 메서드는 임베딩 벡터의 크기를 반환합니다.
기본적으로 테스트 문자열을 임베딩하므로 임베딩 모델을 호출하지만, 자체 차원 수를 알고 있는 구현체는 이를 재정의합니다.

#### EmbeddingRequest {#_embeddingrequest}

`EmbeddingRequest`는 텍스트 객체 목록과 선택적 임베딩 요청 옵션을 받는 `ModelRequest`입니다.
다음 목록은 생성자 및 기타 유틸리티 메서드를 제외한 EmbeddingRequest 클래스의 일부를 보여줍니다.

```java
public class EmbeddingRequest implements ModelRequest<List<String>> {
	private final List<String> inputs;
	private final EmbeddingOptions options;
	// other methods omitted
}
```

#### EmbeddingResponse {#_embeddingresponse}

`EmbeddingResponse` 클래스의 구조는 다음과 같습니다.

```java
public class EmbeddingResponse implements ModelResponse<Embedding> {

	private List<Embedding> embeddings;
	private EmbeddingResponseMetadata metadata = new EmbeddingResponseMetadata();
	// other methods omitted
}
```

`EmbeddingResponse` 클래스는 AI 모델의 출력을 보관하며, 각 `Embedding` 인스턴스에는 단일 텍스트 입력의 결과 벡터 데이터가 포함됩니다.

또한 `EmbeddingResponse` 클래스는 AI 모델 응답에 대한 메타데이터인 `EmbeddingResponseMetadata`를 전달합니다.

#### Embedding {#_embedding}

`Embedding`은 단일 임베딩 벡터를 나타냅니다.

```java
public class Embedding implements ModelResult<float[]> {
	private float[] embedding;
	private Integer index;
	private EmbeddingResultMetadata metadata;
	// other methods omitted
}
```

## 사용 가능한 구현체 {#available-implementations}

[Model Providers](../integrations/models/index.md) 페이지에는 임베딩 모델을 구현하는 프로바이더 목록이 나와 있습니다.
이들 중 일부는 호스팅 서비스 없이 실행할 수 있습니다. [Transformers (ONNX)](../integrations/models/transformers.md) 및 커뮤니티에서 유지 관리하는 [Quixotic AI Jinfer](../integrations/models/jinfer/embeddings.md)는 JVM 내부에서 임베딩을 계산하며, [Ollama](../integrations/models/ollama/embeddings.md)는 로컬 머신에서 직접 임베딩을 계산합니다.