# Image Model API

`Spring Image Model API` は、画像生成に特化したさまざまな [AI モデル](../concepts.md#_models) とやり取りするためのシンプルかつ移植性の高いインターフェースとして設計されており、開発者は最小限のコード変更で異なる画像関連モデルを切り替えることができます。
この設計は、モジュール性と交換可能性という Spring の哲学に沿ったものであり、開発者が画像処理に関連するさまざまな AI 機能にアプリケーションを迅速に適応できるようにします。

さらに、入力をカプセル化する `ImagePrompt` や出力を処理する `ImageResponse` などのコンパニオンクラスのサポートにより、Image Model API は画像生成に特化した AI モデルとの通信を統合します。
リクエストの準備やレスポンスのパースに伴う複雑さを管理し、画像生成機能に対する直接的でシンプルな API インタラクションを提供します。

Spring Image Model API は、Spring AI の `Generic Model API` 上に構築されており、画像に特化した抽象化と実装を提供します。

## API の概要 {#_api_overview}

このセクションでは、Spring Image Model API のインターフェースおよび関連クラスのガイドを提供します。

## Image Model {#_image_model}

以下は、[ImageModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageModel.java) インターフェースの定義です。

```java
@FunctionalInterface
public interface ImageModel extends Model<ImagePrompt, ImageResponse> {

	ImageResponse call(ImagePrompt request);

}
```

### ImagePrompt {#_imageprompt}

[ImagePrompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImagePrompt.java) は、[ImageMessage](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageMessage.java) オブジェクトのリストと、オプションのモデルリクエストオプションをカプセル化する `ModelRequest` です。
以下のリストは、コンストラクタやその他のユーティリティメソッドを省略した `ImagePrompt` クラスの抜粋です。

```java
public class ImagePrompt implements ModelRequest<List<ImageMessage>> {

    private final List<ImageMessage> messages;

	private ImageOptions imageModelOptions;

    @Override
	public List<ImageMessage> getInstructions() {...}

	@Override
	public ImageOptions getOptions() {...}

    // コンストラクタおよびユーティリティメソッドは省略
}
```

#### ImageMessage {#_imagemessage}

`ImageMessage` クラスは、使用するテキストと、生成される画像に影響を与えるそのテキストの重み（weight）をカプセル化します。
重みをサポートするモデルの場合、正の値または負の値を指定できます。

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

`ImageMessage` は、モデルが編集または結合するための参照画像などのメディアを保持することもできます。
組み込みの画像モデルのうち、メディアをモデルに送信するのは Google GenAI 画像モデルのみであり、それ以外のモデルでは無視されます。

#### ImageOptions {#_imageoptions}

画像生成モデルに渡すことができるオプションを表します。
`ImageOptions` インターフェースは `ModelOptions` インターフェースを拡張し、AI モデルに渡すことができるいくつかのポータブルなオプションを定義するために使用されます。

`ImageOptions` インターフェースは次のように定義されています。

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

さらに、モデル固有の各 ImageModel 実装は、AI モデルに渡すことができる独自のオプションを持つことができます。
たとえば、OpenAI の画像生成モデルには `quality` や `style` などの独自のオプションがあります。

これは強力な機能であり、開発者はアプリケーションの起動時にモデル固有のオプションを使用し、実行時に `ImagePrompt` を使用してそれらをオーバーライドすることができます。

### ImageResponse {#_imageresponse}

`ImageResponse` クラスの構造は次のとおりです。

```java
public class ImageResponse implements ModelResponse<ImageGeneration> {

	private final ImageResponseMetadata imageResponseMetadata;

	private final List<ImageGeneration> imageGenerations;

	@Override
	public ImageGeneration getResult() {
		// 最初の結果を取得
	}

	@Override
	public List<ImageGeneration> getResults() {...}

	@Override
	public ImageResponseMetadata getMetadata() {...}

    // その他のメソッドは省略

}
```

[ImageResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageResponse.java) クラスは AI モデルの出力を保持し、各 `ImageGeneration` インスタンスには単一のプロンプトから生成された（複数になり得る）出力の 1 つが含まれます。

また、`ImageResponse` クラスは AI モデルのレスポンスに関するメタデータを保持する `ImageResponseMetadata` オブジェクトも持ちます。

### ImageGeneration {#_imagegeneration}

最後に、[ImageGeneration](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageGeneration.java) クラスは `ModelResult` を拡張して、出力レスポンスおよびこの結果に関する関連メタデータを表します。

```java
public class ImageGeneration implements ModelResult<Image> {

	private ImageGenerationMetadata imageGenerationMetadata;

	private Image image;

    @Override
	public Image getOutput() {...}

	@Override
	public ImageGenerationMetadata getMetadata() {...}

    // その他のメソッドは省略

}
```

## 利用可能な実装 {#_available_implementations}

以下のモデルプロバイダー向けに `ImageModel` の実装が提供されています。

- [OpenAI Image Generation](../integrations/models/openai/image.md)
- [StabilityAI Image Generation](../integrations/models/stability-ai.md)
- [Google GenAI Image Generation](../integrations/models/google-genai/image.md)