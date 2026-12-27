# Image Model API

`Spring Image Model API`는 이미지 생성에 특화된 다양한 [AI 모델(AI Models)](../concepts.md#_models)과 상호작용할 수 있도록 단순하고 이식성 있게 설계된 인터페이스로, 개발자가 최소한의 코드 변경만으로 서로 다른 이미지 관련 모델 간을 전환할 수 있도록 지원합니다.
이러한 설계는 모듈성과 호환성이라는 Spring의 철학과 일치하며, 개발자가 이미지 처리와 관련된 다양한 AI 기능에 애플리케이션을 신속하게 적응시킬 수 있도록 보장합니다.

또한, 입력을 캡슐화하는 `ImagePrompt` 및 출력을 처리하는 `ImageResponse`와 같은 동반 클래스의 지원을 통해, Image Model API는 이미지 생성 전용 AI 모델과의 통신을 일원화합니다.
요청 준비와 응답 파싱의 복잡성을 관리하여 이미지 생성 기능을 위한 직관적이고 단순화된 API 상호작용을 제공합니다.

Spring Image Model API는 Spring AI의 `Generic Model API`를 기반으로 구축되었으며, 이미지에 특화된 추상화 및 구현체를 제공합니다.

## API 개요 {#_api_overview}

이 섹션에서는 Spring Image Model API 인터페이스 및 관련 클래스에 대한 가이드를 제공합니다.

## Image Model {#_image_model}

다음은 [ImageModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageModel.java) 인터페이스 정의입니다.

```java
@FunctionalInterface
public interface ImageModel extends Model<ImagePrompt, ImageResponse> {

	ImageResponse call(ImagePrompt request);

}
```

### ImagePrompt {#_imageprompt}

[ImagePrompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImagePrompt.java)는 [ImageMessage](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageMessage.java) 객체 목록과 선택적 모델 요청 옵션을 캡슐화하는 `ModelRequest`입니다.
다음 코드는 생성자와 기타 유틸리티 메서드를 생략한 `ImagePrompt` 클래스의 요약된 버전입니다.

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

`ImageMessage` 클래스는 사용할 텍스트와 해당 텍스트가 생성되는 이미지에 미치는 가중치(weight)를 캡슐화합니다.
가중치를 지원하는 모델의 경우 양수 또는 음수 값을 가질 수 있습니다.

```java
public class ImageMessage implements MediaContent {

	private final String text;

	private @Nullable Float weight;

	private final List<Media> media;

	private final Map<String, Object> metadata;

	public ImageMessage(String text) {...}

	public ImageMessage(String text, @Nullable Float weight) {...}

	public ImageMessage(String text, @Nullable Float weight, Collection<Media> media,
			Map<String, Object> metadata) {...}

	public String getText() {...}

	public @Nullable Float getWeight() {...}

	public List<Media> getMedia() {...}

	public Map<String, Object> getMetadata() {...}
}
```

`ImageMessage`는 모델이 편집하거나 결합할 수 있도록 참조 이미지와 같은 미디어를 포함할 수도 있습니다.
내장된 이미지 모델 중에서는 Google GenAI 이미지 모델만 미디어를 모델로 전송하며, 다른 모델들은 이를 무시합니다.

#### ImageOptions {#_imageoptions}

이미지 생성 모델에 전달할 수 있는 옵션을 나타냅니다.
`ImageOptions` 인터페이스는 `ModelOptions` 인터페이스를 확장하며, AI 모델에 전달할 수 있는 몇 가지 이식 가능한 옵션을 정의하는 데 사용됩니다.

`ImageOptions` 인터페이스는 다음과 같이 정의되어 있습니다.

```java
public interface ImageOptions extends ModelOptions {

	@Nullable Integer getN();

	@Nullable String getModel();

	@Nullable Integer getWidth();

	@Nullable Integer getHeight();

	@Nullable String getResponseFormat(); // openai - url or base64 : stability ai byte[] or base64

	@Nullable String getStyle();

}
```

또한, 모델별 각 ImageModel 구현체는 AI 모델에 전달할 수 있는 고유한 옵션을 가질 수 있습니다.
예를 들어 OpenAI 이미지 생성 모델에는 `quality`, `style` 등과 같은 자체 옵션이 있습니다.

이는 개발자가 애플리케이션 시작 시 모델별 옵션을 사용한 뒤, 런타임에 `ImagePrompt`를 사용하여 이를 재정의할 수 있게 해주는 강력한 기능입니다.

### ImageResponse {#_imageresponse}

`ImageResponse` 클래스의 구조는 다음과 같습니다.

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

[ImageResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageResponse.java) 클래스는 AI 모델의 출력을 보관하며, 각 `ImageGeneration` 인스턴스에는 단일 프롬프트로 인해 생성될 수 있는 여러 결과 중 하나가 포함됩니다.

`ImageResponse` 클래스는 또한 AI 모델의 응답에 대한 메타데이터를 담고 있는 `ImageResponseMetadata` 객체를 전달합니다.

### ImageGeneration {#_imagegeneration}

마지막으로, [ImageGeneration](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageGeneration.java) 클래스는 `ModelResult`를 상속하여 출력 응답과 해당 결과에 대한 관련 메타데이터를 나타냅니다.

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

다음 모델 제공업체에 대한 `ImageModel` 구현체가 제공됩니다.

- [OpenAI Image Generation](../integrations/models/openai/image.md)
- [StabilityAI Image Generation](../integrations/models/stability-ai.md)
- [Google GenAI Image Generation](../integrations/models/google-genai/image.md)