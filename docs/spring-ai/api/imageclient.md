# 图像模型 API

`Spring Image Model API` 旨在作为一个简单且可移植的接口，用于与专用于图像生成的各种 [AI 模型](../concepts.md#_models) 进行交互，允许开发者以最少的代码更改在不同的图像相关模型之间进行切换。
这一设计符合 Spring 的模块化与可互换性理念，确保开发者能够快速使其应用程序适应与图像处理相关的不同 AI 能力。

此外，在诸如用于封装输入的 `ImagePrompt` 和用于处理输出的 `ImageResponse` 等配套类的支持下，Image Model API 统一了与专用于图像生成的 AI 模型之间的通信。
它管理了请求准备与响应解析的复杂性，为图像生成功能提供了直接且简化的 API 交互。

Spring Image Model API 构建于 Spring AI 的 `Generic Model API` 之上，提供了特定于图像的抽象与实现。

## API 概览 {#_api_overview}

本节提供了 Spring Image Model API 接口及相关类的指南。

## 图像模型 {#_image_model}

以下是 [ImageModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageModel.java) 接口的定义：

```java
@FunctionalInterface
public interface ImageModel extends Model<ImagePrompt, ImageResponse> {

	ImageResponse call(ImagePrompt request);

}
```

### ImagePrompt {#_imageprompt}

[ImagePrompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImagePrompt.java) 是一个 `ModelRequest`，它封装了 [ImageMessage](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageMessage.java) 对象的列表以及可选的模型请求选项。
以下清单展示了 `ImagePrompt` 类的精简版本，省略了构造函数和其他实用方法：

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

`ImageMessage` 类封装了要使用的文本以及该文本在影响生成图像时应具备的权重。对于支持权重的模型，权重可以为正数或负数。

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

表示可以传递给图像生成模型的选项。`ImageOptions` 接口扩展了 `ModelOptions` 接口，用于定义几个可以传递给 AI 模型的可移植选项。

`ImageOptions` 接口定义如下：

```java
public interface ImageOptions extends ModelOptions {

	Integer getN();

	String getModel();

	Integer getWidth();

	Integer getHeight();

	String getResponseFormat(); // openai - url or base64 : stability ai byte[] or base64

}
```

此外，每个特定于模型的 ImageModel 实现都可以拥有自己的、可传递给 AI 模型的选项。例如，OpenAI 图像生成模型拥有自己的选项，如 `quality`、`style` 等。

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

[ImageResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageResponse.java) 类保存了 AI 模型的输出，每个 `ImageGeneration` 实例包含单个提示可能生成的多个输出之一。

`ImageResponse` 类还携带一个 `ImageResponseMetadata` 对象，其中包含有关 AI 模型响应的元数据。

### ImageGeneration {#_imagegeneration}

最后，[ImageGeneration](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageGeneration.java) 类继承自 `ModelResult`，用于表示输出响应以及与此结果相关的元数据：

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

为以下模型提供商提供了 `ImageModel` 实现：

- [OpenAI 图像生成](./image/openai-image.md)
- [StabilityAI 图像生成](./image/stabilityai-image.md)
- [Google GenAI 图像生成](./image/google-genai-image.md)