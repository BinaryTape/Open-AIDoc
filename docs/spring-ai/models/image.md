# Image Model API

`Spring Image Model API` 旨在提供一个简单且可移植的接口，用于与专注于图像生成的各种 [AI 模型](../concepts.md#_models) 进行交互，允许开发者以最少的代码更改在不同的图像相关模型之间进行切换。
这种设计符合 Spring 的模块化和可互换性理念，确保开发者可以快速使其应用程序适应与图像处理相关的不同 AI 能力。

此外，在诸如用于输入封装的 `ImagePrompt` 和用于输出处理的 `ImageResponse` 等配套类的支持下，Image Model API 统一了与专用于图像生成的 AI 模型的通信。
它管理了请求准备和响应解析的复杂性，为图像生成功能提供了直接且简化的 API 交互。

Spring Image Model API 构建在 Spring AI `Generic Model API` 之上，提供了针对图像的特定抽象和实现。

## API 概述 {#_api_overview}

本节提供了 Spring Image Model API 接口及相关类的指南。

## Image Model {#_image_model}

以下是 [ImageModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageModel.java) 接口定义：

```java
@FunctionalInterface
public interface ImageModel extends Model<ImagePrompt, ImageResponse> {

	ImageResponse call(ImagePrompt request);

}
```

### ImagePrompt {#_imageprompt}

[ImagePrompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImagePrompt.java) 是一个 `ModelRequest`，它封装了 [ImageMessage](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageMessage.java) 对象列表以及可选的模型请求选项。
以下清单展示了 `ImagePrompt` 类的截断版本，排除了构造函数和其他实用方法：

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

`ImageMessage` 类封装了要使用的文本，以及该文本在影响生成图像时应具有的权重。
对于支持权重的模型，权重可以为正值或负值。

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

`ImageMessage` 还可以携带媒体（如供模型编辑或组合的参考图像）。
在内置的图像模型中，仅 Google GenAI 图像模型会将媒体发送给模型；其他模型会将其忽略。

#### ImageOptions {#_imageoptions}

表示可以传递给图像生成模型的选项。
`ImageOptions` 接口扩展了 `ModelOptions` 接口，用于定义可传递给 AI 模型的少量可移植选项。

`ImageOptions` 接口定义如下：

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

此外，每个特定于模型的 ImageModel 实现都可以拥有自己的、可传递给 AI 模型的选项。
例如，OpenAI 图像生成模型拥有自己的选项，如 `quality`、`style` 等。

这是一项强大的功能，允许开发者在启动应用程序时使用特定于模型的选项，随后在运行时使用 `ImagePrompt` 对其进行重写。

### ImageResponse {#_imageresponse}

`ImageResponse` 类的结构如下：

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

[ImageResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageResponse.java) 类保存了 AI 模型的输出，其中每个 `ImageGeneration` 实例包含单个提示可能生成的多个输出之一。

`ImageResponse` 类还携带一个 `ImageResponseMetadata` 对象，其中包含有关 AI 模型响应的元数据。

### ImageGeneration {#_imagegeneration}

最后，[ImageGeneration](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageGeneration.java) 类继承自 `ModelResult`，用于表示输出响应以及关于该结果的相关元数据：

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

## 可用实现 {#_available_implementations}

针对以下模型提供商提供了 `ImageModel` 实现：

- [OpenAI 图像生成](../integrations/models/openai/image.md)
- [StabilityAI 图像生成](../integrations/models/stability-ai.md)
- [Google GenAI 图像生成](../integrations/models/google-genai/image.md)