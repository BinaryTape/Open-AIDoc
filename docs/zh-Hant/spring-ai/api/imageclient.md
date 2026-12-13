# Image Model API

`Spring Image Model API` 旨在提供一個簡單且具可移植性的介面，用於與專精於影像生成的各種 [AI 模型](../concepts.md#_models)進行互動，讓開發人員只需修改極少量的程式碼，即可在不同的影像相關模型之間切換。
這種設計符合 Spring 的模組化與可互換性哲學，確保開發人員能快速調整其應用程式，以適應與影像處理相關的不同 AI 功能。

此外，在伴隨類別（如用於輸入封裝的 `ImagePrompt` 與用於輸出處理的 `ImageResponse`）的支援下，Image Model API 統一了與專門用於影像生成的 AI 模型的通訊。
它管理了請求準備與回應剖析的複雜性，為影像生成功能提供直接且簡化的 API 互動。

Spring Image Model API 建置於 Spring AI 的 `Generic Model API` 之上，提供專門針對影像的抽象概念與實作。

## API 概覽 {#_api_overview}

本節提供 Spring Image Model API 介面及其相關類別的指南。

## Image Model {#_image_model}

以下是 [ImageModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageModel.java) 介面的定義：

```java
@FunctionalInterface
public interface ImageModel extends Model<ImagePrompt, ImageResponse> {

	ImageResponse call(ImagePrompt request);

}
```

### ImagePrompt {#_imageprompt}

[ImagePrompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImagePrompt.java) 是一個 `ModelRequest`，它封裝了 [ImageMessage](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageMessage.java) 物件清單以及選用的模型請求選項。
以下程式清單顯示了 `ImagePrompt` 類別的精簡版本，已排除建構函式和其他工具方法：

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

`ImageMessage` 類別封裝了要使用的文字，以及該文字對生成影像所具有的影響權重。對於支援權重的模型，權重值可以為正數或負數。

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

表示可傳遞給影像生成模型的選項。`ImageOptions` 介面繼承了 `ModelOptions` 介面，用於定義少數可傳遞給 AI 模型的具可移植性選項。

`ImageOptions` 介面定義如下：

```java
public interface ImageOptions extends ModelOptions {

	Integer getN();

	String getModel();

	Integer getWidth();

	Integer getHeight();

	String getResponseFormat(); // openai - url or base64 : stability ai byte[] or base64

}
```

此外，每個特定模型的 ImageModel 實作都可以有專屬可傳遞給 AI 模型的選項。例如，OpenAI Image Generation 模型擁有如 `quality`、`style` 等專屬選項。

這是一項強大的功能，允許開發人員在啟動應用程式時使用特定於模型的選項，隨後在執行時期使用 `ImagePrompt` 加以覆寫。

### ImageResponse {#_imageresponse}

`ImageResponse` 類別的結構如下：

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

[ImageResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageResponse.java) 類別保存 AI 模型的輸出，其中每個 `ImageGeneration` 執行個體都包含單一提示詞可能產生的多個輸出之一。

`ImageResponse` 類別還包含一個 `ImageResponseMetadata` 物件，用以保存有關 AI 模型回應的元資料。

### ImageGeneration {#_imagegeneration}

最後，[ImageGeneration](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageGeneration.java) 類別繼承自 `ModelResult`，用以表示輸出回應以及該結果的相關元資料：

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

## 可用的實作 {#_available_implementations}

以下模型提供者皆提供對應的 `ImageModel` 實作：

- [OpenAI 影像生成](./image/openai-image.md)
- [StabilityAI 影像生成](./image/stabilityai-image.md)
- [Google GenAI 影像生成](./image/google-genai-image.md)