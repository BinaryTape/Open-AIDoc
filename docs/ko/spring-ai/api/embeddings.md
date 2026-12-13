# 임베딩 모델 API

임베딩(Embedding)은 입력 간의 관계를 포착하는 텍스트, 이미지 또는 동영상의 수치적 표현(numerical representation)입니다.

임베딩은 텍스트, 이미지, 동영상을 벡터(vector)라고 불리는 부동 소수점 숫자 배열로 변환하는 방식으로 작동합니다.
이러한 벡터는 텍스트, 이미지, 동영상의 의미를 포착하도록 설계되었습니다.
임베딩 배열의 길이를 벡터의 차원(dimensionality)이라고 합니다.

애플리케이션은 두 텍스트의 벡터 표현 간의 수치적 거리를 계산하여 임베딩 벡터 생성에 사용된 객체 간의 유사도를 판별할 수 있습니다.

`EmbeddingModel` 인터페이스는 AI 및 머신러닝의 임베딩 모델과 손쉽게 연동할 수 있도록 설계되었습니다.
주요 기능은 텍스트를 일반적으로 임베딩이라 부르는 수치 벡터로 변환하는 것입니다.
이러한 임베딩은 시맨틱 분석(semantic analysis) 및 텍스트 분류와 같은 다양한 작업에 매우 중요합니다.

`EmbeddingModel` 인터페이스의 설계는 두 가지 주요 목표를 중심으로 이루어졌습니다.

- **이식성(Portability)**: 이 인터페이스는 다양한 임베딩 모델 간의 손쉬운 적응성을 보장합니다. 개발자는 최소한의 코드 변경만으로 서로 다른 임베딩 기법이나 모델로 전환할 수 있습니다. 이러한 설계는 모듈성과 상호 교체 가능성이라는 Spring의 철학과 일치합니다.
- **단순성(Simplicity)**: `EmbeddingModel`은 텍스트를 임베딩으로 변환하는 과정을 단순화합니다. `embed(String text)` 및 `embed(Document document)`와 같은 직관적인 메서드를 제공하여 원시(raw) 텍스트 데이터와 임베딩 알고리즘을 직접 다루는 복잡성을 제거합니다. 이러한 설계를 통해 개발자, 특히 AI를 처음 접하는 개발자도 내부 메커니즘을 깊이 파고들지 않고 애플리케이션에서 임베딩을 쉽게 활용할 수 있습니다.

## API 개요 {#_api_overview}

임베딩 모델 API는 Spring AI 라이브러리의 일부인 범용 [Spring AI Model API](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-model/src/main/java/org/springframework/ai/model)를 기반으로 구축되었습니다.
따라서 `EmbeddingModel` 인터페이스는 AI 모델과 상호작용하기 위한 표준 메서드 세트를 제공하는 `Model` 인터페이스를 확장합니다. `ModelRequest`와 `ModelResponse`를 상속받은 `EmbeddingRequest`와 `EmbeddingResponse` 클래스는 각각 임베딩 모델의 입력과 출력을 캡슐화하는 데 사용됩니다.

임베딩 API는 다시 상위 수준의 컴포넌트에서 OpenAI, Titan, Ollie 등과 같은 특정 임베딩 모델을 구현하는 데 사용됩니다.

다음 다이어그램은 임베딩 API와 Spring AI Model API 및 임베딩 모델 간의 관계를 보여줍니다.

![embeddings api](/spring-ai/embeddings-api.jpg)

### EmbeddingModel {#_embeddingmodel}

이 섹션에서는 `EmbeddingModel` 인터페이스 및 관련 클래스에 대한 가이드를 제공합니다.

```java
public interface EmbeddingModel extends Model<EmbeddingRequest, EmbeddingResponse> {

	@Override
	EmbeddingResponse call(EmbeddingRequest request);

	/**
	 * 주어진 문서(Document)의 내용을 벡터로 임베딩합니다.
	 * @param document 임베딩할 문서.
	 * @return 임베딩된 벡터.
	 */
	float[] embed(Document document);

	/**
	 * 임베딩에 사용할 텍스트 내용을 Document에서 추출합니다.
	 * 기본적으로 Document.getText()를 반환합니다. MetadataMode를 지원하는
	 * 구현체는 이를 오버라이드하여 Document.getFormattedContent(MetadataMode)를
	 * 반환해야 메타데이터가 임베딩 API로 전송되는 텍스트에 포함됩니다.
	 */
	default String getEmbeddingContent(Document document) {
		return document.getText();
	}

	/**
	 * 주어진 텍스트를 벡터로 임베딩합니다.
	 * @param text 임베딩할 텍스트.
	 * @return 임베딩된 벡터.
	 */
	default float[] embed(String text) {
		Assert.notNull(text, "Text must not be null");
		return this.embed(List.of(text)).iterator().next();
	}

	/**
	 * 텍스트 배치를 벡터로 임베딩합니다.
	 * @param texts 임베딩할 텍스트 목록.
	 * @return 임베딩된 벡터 목록.
	 */
	default List<float[]> embed(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.EMPTY))
			.getResults()
			.stream()
			.map(Embedding::getOutput)
			.toList();
	}

	/**
	 * 텍스트 배치를 벡터로 임베딩하고 {@link EmbeddingResponse}를 반환합니다.
	 * @param texts 임베딩할 텍스트 목록.
	 * @return 임베딩 응답.
	 */
	default EmbeddingResponse embedForResponse(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.EMPTY));
	}

	/**
	 * @return 임베딩된 벡터의 차원 수. 생성 모델에 따라 달라집니다.
	 */
	default int dimensions() {
		return embed("Test String").size();
	}

}
```

`embed` 메서드는 단일 문자열, 구조화된 `Document` 객체 또는 텍스트 배치를 지원하여 텍스트를 임베딩으로 변환하는 다양한 옵션을 제공합니다.

단일 문자열을 받아 해당 임베딩 벡터를 반환하는 `embed(String text)` 메서드를 비롯하여 텍스트 임베딩을 위한 여러 편의(shortcut) 메서드가 제공됩니다.
모든 편의 메서드는 임베딩 모델을 호출하는 기본 메서드인 `call` 메서드를 기반으로 구현되어 있습니다.

`getEmbeddingContent(Document)` 메서드는 임베딩 전에 `Document`에서 텍스트를 추출하는 방식을 제어합니다.
기본적으로는 `Document.getText()`를 반환하지만, `MetadataMode`를 지원하는 임베딩 모델 구현체(예: OpenAI 또는 Mistral AI)는 이 메서드를 오버라이드하여 `Document.getFormattedContent(MetadataMode)`를 반환하도록 함으로써, 설정 시 문서 메타데이터가 임베딩 API로 전송되는 텍스트에 포함되도록 보장합니다.
이 메서드는 벡터 저장소(vector store)가 의존하는 배치 임베딩 경로에서 사용됩니다.

일반적으로 임베딩은 수치 벡터 형식의 임베딩을 나타내는 `float` 목록을 반환합니다.

`embedForResponse` 메서드는 임베딩에 대한 추가 정보를 포함할 수 있는 보다 포괄적인 출력을 제공합니다.

`dimensions` 메서드는 개발자가 임베딩 벡터의 크기를 빠르게 확인할 수 있는 유용한 도구로, 임베딩 공간을 이해하고 후속 처리 단계를 수행하는 데 중요합니다.

#### EmbeddingRequest {#_embeddingrequest}

`EmbeddingRequest`는 텍스트 객체 목록과 선택적 임베딩 요청 옵션을 받는 `ModelRequest`입니다.
다음 코드는 생성자 및 기타 유틸리티 메서드를 제외한 `EmbeddingRequest` 클래스의 축약된 버전을 보여줍니다.

```java
public class EmbeddingRequest implements ModelRequest<List<String>> {
	private final List<String> inputs;
	private final EmbeddingOptions options;
	// 기타 메서드 생략
}
```

#### EmbeddingResponse {#_embeddingresponse}

`EmbeddingResponse` 클래스의 구조는 다음과 같습니다.

```java
public class EmbeddingResponse implements ModelResponse<Embedding> {

	private List<Embedding> embeddings;
	private EmbeddingResponseMetadata metadata = new EmbeddingResponseMetadata();
	// 기타 메서드 생략
}
```

`EmbeddingResponse` 클래스는 AI 모델의 출력을 담고 있으며, 각 `Embedding` 인스턴스에는 단일 텍스트 입력에 대한 결과 벡터 데이터가 포함됩니다.

또한 `EmbeddingResponse` 클래스는 AI 모델의 응답에 대한 메타데이터인 `EmbeddingResponseMetadata`를 전달합니다.

#### Embedding {#_embedding}

`Embedding`은 단일 임베딩 벡터를 나타냅니다.

```java
public class Embedding implements ModelResult<float[]> {
	private float[] embedding;
	private Integer index;
	private EmbeddingResultMetadata metadata;
	// 기타 메서드 생략
}
```

## 사용 가능한 구현체 {#available-implementations}

내부적으로 다양한 `EmbeddingModel` 구현체는 서로 다른 하위 수준 라이브러리와 API를 사용하여 임베딩 작업을 수행합니다. 다음은 사용 가능한 몇 가지 `EmbeddingModel` 구현체 목록입니다.

- [Spring AI OpenAI Embeddings](./embeddings/openai-embeddings.md)
- [Spring AI Ollama Embeddings](./embeddings/ollama-embeddings.md)
- [Spring AI Transformers (ONNX) Embeddings](./embeddings/onnx.md)
- [Qxotic jinfer Embeddings](./embeddings/jinfer-embeddings.md) (JVM 내부 로컬 추론)
- [Spring AI PostgresML Embeddings](./embeddings/postgresml-embeddings.md)
- [Spring AI Bedrock Cohere Embeddings](./embeddings/bedrock-cohere-embedding.md)
- [Spring AI Bedrock Titan Embeddings](./embeddings/bedrock-titan-embedding.md)
- [Spring AI VertexAI Embeddings](./embeddings/vertexai-embeddings-text.md)
- [Spring AI Mistral AI Embeddings](./embeddings/mistralai-embeddings.md)