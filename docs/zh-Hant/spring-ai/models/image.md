# 影像模型 API

`Spring Image Model API` 旨在提供一個簡單且具可移植性的介面，用於與各種專門從事影像生成的 [AI 模型](../concepts.md#_models) 進行互動，讓開發人員只需變更最少量的程式碼即可在不同的影像相關模型之間切換。
此設計符合 Spring 的模組化與可互換性哲學，確保開發人員能夠快速調整其應用程式，以適應與影像處理相關的不同 AI 功能。

此外，在配套類別（例如用於封裝輸入的 `ImagePrompt` 和用於處理輸出的 `ImageResponse`）的支援下，影像模型 API 統一了與專門用於影像生成的 AI 模型之間的通訊。
它管理了請求準備與回應剖析的複雜性，為影像生成功能提供直接且簡化的 API 互動方式。

Spring Image Model API 建立在 Spring AI `Generic Model API` 之上，提供專門針對影像的抽象層與實作。

## API 概觀 {#_api_overview}

本節提供 Spring Image Model API 介面及相關類別的指南。

## 影像模型 {#_image_model}

以下是 [ImageModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageModel.java) 介面的定義：

```java
@FunctionalInterface
public interface ImageModel extends Model<ImagePrompt, ImageResponse> {

	ImageResponse call(ImagePrompt request);

}
```

### ImagePrompt {#_imageprompt}

[ImagePrompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImagePrompt.java) 是一個 `ModelRequest`，封裝了一組 [ImageMessage](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageMessage.java) 物件清單以及選用的模型請求選項。
下列程式代碼清單顯示了 `ImagePrompt` 類別的節錄版本，略過了建構函式與其他公用方法：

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

`ImageMessage` 類別封裝了要使用的文字，以及該文字在影響所生成影像時應具有的權重。
對於支援權重的模型，權重值可以為正數或負數。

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

`ImageMessage` 還可以攜帶媒體，例如供模型編輯或組合的參考影像。
在內建的影像模型中，只有 Google GenAI 影像模型會將媒體發送給模型；其他模型則會忽略它。

#### ImageOptions {#_imageoptions}

表示可以傳遞給影像生成模型的選項。
`ImageOptions` 介面繼承了 `ModelOptions` 介面，用於定義少數可傳遞給 AI 模型的具可攜性選項。

`ImageOptions` 介面的定義如下：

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

此外，每個特定模型的 ImageModel 實作都可以擁有自己可傳遞給 AI 模型的專屬選項。
例如，OpenAI 影像生成模型擁有自己的選項，如 `quality`、`style` 等。

這是一項強大的功能，允許開發人員在啟動應用程式時使用特定於模型的選項，然後在執行階段使用 `ImagePrompt` 來覆寫它們。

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

[ImageResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageResponse.java) 類別保存了 AI 模型的輸出，其中每個 `ImageGeneration` 執行個體都包含單一提示詞可能產生的多個輸出之一。

`ImageResponse` 類別還包含一個 `ImageResponseMetadata` 物件，用於保存有關 AI 模型回應的元資料。

### ImageGeneration {#_imagegeneration}

最後，[ImageGeneration](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageGeneration.java) 類別繼承自 `ModelResult`，用以表示輸出回應及關於此結果的相關元資料：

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

## 可用實作 {#_available_implementations}

已為以下模型提供者提供 `ImageModel` 實作：

- [OpenAI 影像生成](../integrations/models/openai/image.md)
- [StabilityAI 影像生成](../integrations/models/stability-ai.md)
- [Google GenAI 影像生成](../integrations/models/google-genai/image.md)