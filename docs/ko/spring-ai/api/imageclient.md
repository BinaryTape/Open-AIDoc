# Image Model API

`Spring Image Model API`는 이미지 생성에 특화된 다양한 [AI 모델](../concepts.md#_models)과 상호작용하기 위한 간단하고 이식성 있는(portable) 인터페이스로 설계되어, 개발자가 최소한의 코드 변경만으로 서로 다른 이미지 관련 모델 간에 전환할 수 있도록 지원합니다.
이러한 설계는 모듈성과 호환성(interchangeability)이라는 Spring의 철학과 일치하며, 개발자가 이미지 처리와 관련된 다양한 AI 기능에 애플리케이션을 신속하게 적용할 수 있도록 보장합니다.

또한 입력을 캡슐화하는 `ImagePrompt`와 출력을 처리하는 `ImageResponse` 같은 보조 클래스를 지원하여, Image Model API는 이미지 생성 전용 AI 모델과의 통신을 일원화합니다.
요청 준비 및 응답 파싱의 복잡성을 관리하여 이미지 생성 기능에 대한 직관적이고 단순화된 API 상호작용을 제공합니다.

Spring Image Model API는 Spring AI의 `Generic Model API`를 기반으로 구축되어 이미지에 특화된 추상화 및 구현체를 제공합니다.

## API 개요 {#_api_overview}

이 섹션에서는 Spring Image Model API 인터페이스 및 관련 클래스에 대한 안내를 제공합니다.

## Image Model {#_image_model}

다음은 [ImageModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageModel.java) 인터페이스 정의입니다:

```java
@FunctionalInterface
public interface ImageModel extends Model<ImagePrompt, ImageResponse> {

	ImageResponse call(ImagePrompt request);

}
```

### ImagePrompt {#_imageprompt}

[ImagePrompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImagePrompt.java)는 [ImageMessage](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageMessage.java) 객체 목록과 선택적 모델 요청 옵션을 캡슐화하는 `ModelRequest`입니다.
다음 목록은 생성자 및 기타 유틸리티 메서드를 제외하고 축약된 `ImagePrompt` 클래스를 보여줍니다:

```java
public class ImagePrompt implements ModelRequest<List<ImageMessage>> {

    private final List<ImageMessage> messages;

	private ImageOptions imageModelOptions;

    @Override
	public List<ImageMessage> getInstructions() {...}

	@Override
	public ImageOptions getOptions() {...}

    // constructors and utility methods omitted
}
```

#### ImageMessage {#_imagemessage}

`ImageMessage` 클래스는 사용할 텍스트와 해당 텍스트가 생성된 이미지에 미치는 가중치(weight)를 캡슐화합니다. 가중치를 지원하는 모델의 경우 양수 또는 음수가 될 수 있습니다.

```java
public class ImageMessage {

	private String text;

	private Float weight;

    public String getText() {...}

	public Float getWeight() {...}

   // constructors and utility methods omitted
}
```

#### ImageOptions {#_imageoptions}

이미지 생성 모델에 전달할 수 있는 옵션을 나타냅니다. `ImageOptions` 인터페이스는 `ModelOptions` 인터페이스를 확장하며, AI 모델에 전달할 수 있는 몇 가지 이식 가능한 옵션을 정의하는 데 사용됩니다.

`ImageOptions` 인터페이스는 다음과 같이 정의됩니다:

```java
public interface ImageOptions extends ModelOptions {

	Integer getN();

	String getModel();

	Integer getWidth();

	Integer getHeight();

	String getResponseFormat(); // openai - url or base64 : stability ai byte[] or base64

}
```

또한 모델별 ImageModel 구현체마다 AI 모델에 전달할 수 있는 고유한 옵션을 가질 수 있습니다. 예를 들어, OpenAI Image Generation 모델에는 `quality`, `style` 등과 같은 고유한 옵션이 있습니다.

이는 개발자가 애플리케이션 시작 시 모델별 옵션을 지정한 후 런타임에 `ImagePrompt`를 사용하여 이를 재정의(override)할 수 있게 해주는 강력한 기능입니다.

### ImageResponse {#_imageresponse}

`ImageResponse` 클래스의 구조는 다음과 같습니다:

```java
public class ImageResponse implements ModelResponse<ImageGeneration> {

	private final ImageResponseMetadata imageResponseMetadata;

	private final List<ImageGeneration> imageGenerations;

	@Override
	public ImageGeneration getResult() {
		// get the first result
	}

	@Override
	public List<ImageGeneration> getResults() {...}

	@Override
	public ImageResponseMetadata getMetadata() {...}

    // other methods omitted

}
```

[ImageResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageResponse.java) 클래스는 AI 모델의 출력을 담고 있으며, 각 `ImageGeneration` 인스턴스는 단일 프롬프트로 인해 생성될 수 있는 여러 결과물 중 하나를 포함합니다.

또한 `ImageResponse` 클래스는 AI 모델의 응답에 대한 메타데이터를 담고 있는 `ImageResponseMetadata` 객체를 전달합니다.

### ImageGeneration {#_imagegeneration}

마지막으로, [ImageGeneration](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageGeneration.java) 클래스는 `ModelResult`를 상속하여 출력 응답과 해당 결과에 대한 관련 메타데이터를 나타냅니다:

```java
public class ImageGeneration implements ModelResult<Image> {

	private ImageGenerationMetadata imageGenerationMetadata;

	private Image image;

    @Override
	public Image getOutput() {...}

	@Override
	public ImageGenerationMetadata getMetadata() {...}

    // other methods omitted

}
```

## 사용 가능한 구현체 {#_available_implementations}

다음 모델 제공자(Model provider)를 위한 `ImageModel` 구현체가 제공됩니다:

- [OpenAI Image Generation](./image/openai-image.md)
- [StabilityAI Image Generation](./image/stabilityai-image.md)
- [Google GenAI Image Generation](./image/google-genai-image.md)