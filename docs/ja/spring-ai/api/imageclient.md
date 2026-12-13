# Image Model API

`Spring Image Model API` は、画像生成に特化したさまざまな [AI モデル](../concepts.md#_models) とやり取りするための、シンプルでポータブルなインターフェースとして設計されており、開発者は最小限のコード変更で異なる画像関連モデルを切り替えることができます。
この設計は、モジュール性と交換可能性という Spring の哲学に沿っており、開発者が画像処理に関連するさまざまな AI 機能へ迅速にアプリケーションを適合できるようにします。

さらに、入力のカプセル化を行う `ImagePrompt` や出力のハンドリングを行う `ImageResponse` などのコンパニオンクラスのサポートにより、Image Model API は画像生成専用の AI モデルとの通信を統合します。
リクエストの準備やレスポンスの解析に伴う複雑さを管理し、画像生成機能に対する直接的でシンプルな API インタラクションを提供します。

Spring Image Model API は Spring AI の `Generic Model API` 上に構築されており、画像に特化した抽象化と実装を提供します。

## API の概要 {#_api_overview}

このセクションでは、Spring Image Model API インターフェースおよび関連クラスのガイドを提供します。

## Image Model {#_image_model}

以下は [ImageModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageModel.java) インターフェースの定義です。

```java
@FunctionalInterface
public interface ImageModel extends Model<ImagePrompt, ImageResponse> {

	ImageResponse call(ImagePrompt request);

}
```

### ImagePrompt {#_imageprompt}

[ImagePrompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImagePrompt.java) は、[ImageMessage](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageMessage.java) オブジェクトのリストと任意のモデルリクエストオプションをカプセル化する `ModelRequest` です。
次のリストは、コンストラクタやその他のユーティリティメソッドを省略した `ImagePrompt` クラスの抜粋を示しています。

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

`ImageMessage` クラスは、使用するテキストと、生成される画像に影響を与えるそのテキストの重み（ウェイト）をカプセル化します。重みをサポートしているモデルでは、正または負の値を指定できます。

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

画像生成モデルに渡すことができるオプションを表します。`ImageOptions` インターフェースは `ModelOptions` インターフェースを拡張しており、AI モデルに渡すことができるいくつかのポータブルなオプションを定義するために使用されます。

`ImageOptions` インターフェースは次のように定義されています。

```java
public interface ImageOptions extends ModelOptions {

	Integer getN();

	String getModel();

	Integer getWidth();

	Integer getHeight();

	String getResponseFormat(); // openai - url or base64 : stability ai byte[] or base64

}
```

さらに、モデル固有の各 ImageModel 実装は、AI モデルに渡すことができる独自のオプションを持つことができます。たとえば、OpenAI Image Generation モデルには `quality` や `style` などの独自のオプションがあります。

これは強力な機能であり、開発者はアプリケーション起動時にモデル固有のオプションを使用し、実行時に `ImagePrompt` を使用してそれらをオーバーライドすることができます。

### ImageResponse {#_imageresponse}

`ImageResponse` クラスの構造は次のとおりです。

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

[ImageResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageResponse.java) クラスは AI モデルの出力を保持し、各 `ImageGeneration` インスタンスには、単一のプロンプトから生成される可能性のある複数の出力のうちの1つが含まれます。

また、`ImageResponse` クラスは、AI モデルのレスポンスに関するメタデータを保持する `ImageResponseMetadata` オブジェクトも含みます。

### ImageGeneration {#_imagegeneration}

最後に、[ImageGeneration](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageGeneration.java) クラスは `ModelResult` を拡張し、出力レスポンスおよびこの結果に関する関連メタデータを表します。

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

## 利用可能な実装 {#_available_implementations}

次のモデルプロバイダー向けに `ImageModel` の実装が提供されています。

- [OpenAI Image Generation](./image/openai-image.md)
- [StabilityAI Image Generation](./image/stabilityai-image.md)
- [Google GenAI Image Generation](./image/google-genai-image.md)