# Embeddings Model API

エンベディング（Embeddings）は、入力間の関係性を捉えるテキスト、画像、または動画の数値表現です。

エンベディングは、テキスト、画像、動画をベクトルと呼ばれる浮動小数点数の配列に変換することで機能します。
これらのベクトルは、テキスト、画像、動画の意味を捉えるように設計されています。
エンベディング配列の長さは、ベクトルの次元数（dimensionality）と呼ばれます。

2つのテキストのベクトル表現間の数値的な距離を計算することで、アプリケーションはエンベディングベクトルの生成に使用されたオブジェクト間の類似度を判定できます。

`EmbeddingModel` インターフェースは、AI および機械学習におけるエンベディングモデルとの容易な統合を実現するように設計されています。
その主な機能は、一般にエンベディングと呼ばれる数値ベクトルにテキストを変換することです。
これらのエンベディングは、セマンティック分析やテキスト分類などのさまざまなタスクにおいて極めて重要です。

EmbeddingModel インターフェースの設計は、主に次の2つの目標を中心としています。

- **ポータビリティ（移植性）**: このインターフェースにより、さまざまなエンベディングモデルへの容易な適応性が確保されます。開発者は最小限のコード変更で、異なるエンベディング手法やモデルを切り替えることができます。この設計は、モジュール性と互換性という Spring の設計思想に合致しています。
- **シンプルさ**: EmbeddingModel は、テキストをエンベディングへ変換するプロセスを簡素化します。`embed(String text)` や `embed(Document document)` などのわかりやすいメソッドを提供することで、生のテキストデータやエンベディングアルゴリズムを扱う複雑さを排除します。この設計方針により、特に AI の初心者である開発者でも、基礎となる仕組みを深く掘り下げることなく、アプリケーションでエンベディングを容易に活用できるようになります。

## API の概要 {#_api_overview}

Embedding Model API は、Spring AI ライブラリの一部である汎用的な [Spring AI Model API](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-model/src/main/java/org/springframework/ai/model) の上に構築されています。
そのため、EmbeddingModel インターフェースは `Model` インターフェースを拡張しており、AI モデルと対話するための標準的なメソッドセットを提供します。
`ModelRequest` と `ModelResponse` を拡張した `EmbeddingRequest` クラスと `EmbeddingResponse` クラスは、それぞれエンベディングモデルの入力と出力をカプセル化するために使用されます。

この Embedding API は、OpenAI、Amazon Bedrock Titan、Ollama などの特定のエンベディングモデル向けの Embedding Model を実装するために、より上位のコンポーネントによって使用されます。

次の図は、Embedding API と Spring AI Model API および Embedding Models との関係を示しています。

![The Embedding Model API and the generic Model API](/spring-ai/spring-ai-embedding-api.svg)

### EmbeddingModel {#_embeddingmodel}

このセクションでは、`EmbeddingModel` インターフェースおよび関連クラスのガイドを提供します。

```java
public interface EmbeddingModel extends Model<EmbeddingRequest, EmbeddingResponse> {

	@Override
	EmbeddingResponse call(EmbeddingRequest request);

	/**
	 * 指定されたドキュメントのコンテンツをベクトルにエンベディングします。
	 * @param document エンベディングするドキュメント。
	 * @return エンベディングされたベクトル。
	 */
	float[] embed(Document document);

	/**
	 * エンベディングに使用するために Document からテキストコンテンツを抽出します。
	 * デフォルトでは Document.getText() を返します。MetadataMode をサポートする
	 * 実装ではこれをオーバーライドして Document.getFormattedContent(MetadataMode) を返し、
	 * エンベディング API に送信されるテキストにメタデータが含まれるようにする必要があります。
	 */
	default @Nullable String getEmbeddingContent(Document document) {
		return document.getText();
	}

	/**
	 * 指定されたテキストをベクトルにエンベディングします。
	 * @param text エンベディングするテキスト。
	 * @return エンベディングされたベクトル。
	 */
	default float[] embed(String text) {
		Assert.notNull(text, "Text must not be null");
		return this.embed(List.of(text)).iterator().next();
	}

	/**
	 * テキストのバッチをベクトルにエンベディングします。
	 * @param texts エンベディングするテキストのリスト。
	 * @return エンベディングされたベクトルのリスト。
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
	 * テキストのバッチをベクトルにエンベディングし、{@link EmbeddingResponse} を返します。
	 * @param texts エンベディングするテキストのリスト。
	 * @return エンベディングレスポンス。
	 */
	default EmbeddingResponse embedForResponse(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.builder().build()));
	}

	/**
	 * バッチ処理戦略によって選択されたバッチ単位で、ドキュメントのバッチをベクトルにエンベディングします。
	 */
	default List<float[]> embed(List<Document> documents, @Nullable EmbeddingOptions options,
			BatchingStrategy batchingStrategy) {...}

	/**
	 * @return エンベディングされたベクトルの次元数。
	 */
	default int dimensions() {
		return embed("Test String").length;
	}

}
```

embed メソッドは、単一の文字列、構造化された `Document` オブジェクト、またはテキストのバッチに対応し、テキストをエンベディングに変換するためのさまざまなオプションを提供します。

テキストをエンベディングするためのショートカットメソッドが複数用意されており、単一の文字列を受け取って対応するエンベディングベクトルを返す `embed(String text)` メソッドなどが含まれます。
すべてのショートカットは、エンベディングモデルを呼び出す主要メソッドである `call` メソッドを中心に実装されています。

`getEmbeddingContent(Document)` メソッドは、エンベディングの前に `Document` からテキストを抽出する方法を制御します。
デフォルトでは `Document.getText()` を返しますが、`MetadataMode` をサポートするエンベディングモデルの実装（OpenAI や Mistral AI など）はこのメソッドをオーバーライドして `Document.getFormattedContent(MetadataMode)` を返すようにし、設定されている場合はエンベディング API に送信されるテキストにドキュメントのメタデータが含まれるようにします。
このメソッドは、ベクターストアが依存するバッチエンベディングの処理パスで使用されます。

エンベディングは数値ベクトルである `float[]` として返されます。

`embedForResponse` メソッドは、エンベディングに関する追加情報を含む可能性のある、より包括的な出力を提供します。

`embed(List<Document>, EmbeddingOptions, BatchingStrategy)` メソッドは、ベクターストアが使用するバッチ処理パスです。`BatchingStrategy` は、エンベディング API の制限に収まるようにドキュメントをバッチに分割します。

`dimensions()` メソッドは、エンベディングベクトルのサイズ（次元数）を返します。
デフォルトではテスト文字列をエンベディングするため、エンベディングモデルを呼び出します。自身の次元数をあらかじめ把握している実装では、このメソッドをオーバーライドします。

#### EmbeddingRequest {#_embeddingrequest}

`EmbeddingRequest` は、テキストオブジェクトのリストと任意のエンベディングリクエストオプションを受け取る `ModelRequest` です。
次のリストは、コンストラクタやその他のユーティリティメソッドを省略した EmbeddingRequest クラスの概要を示しています。

```java
public class EmbeddingRequest implements ModelRequest<List<String>> {
	private final List<String> inputs;
	private final EmbeddingOptions options;
	// other methods omitted
}
```

#### EmbeddingResponse {#_embeddingresponse}

`EmbeddingResponse` クラスの構造は以下のとおりです。

```java
public class EmbeddingResponse implements ModelResponse<Embedding> {

	private List<Embedding> embeddings;
	private EmbeddingResponseMetadata metadata = new EmbeddingResponseMetadata();
	// other methods omitted
}
```

`EmbeddingResponse` クラスは AI モデルの出力を保持し、各 `Embedding` インスタンスには単一のテキスト入力からの結果ベクトルデータが含まれます。

また、`EmbeddingResponse` クラスは、AI モデルのレスポンスに関するメタデータである `EmbeddingResponseMetadata` も保持します。

#### Embedding {#_embedding}

`Embedding` は、単一のエンベディングベクトルを表します。

```java
public class Embedding implements ModelResult<float[]> {
	private float[] embedding;
	private Integer index;
	private EmbeddingResultMetadata metadata;
	// other methods omitted
}
```

## 利用可能な実装 {#available-implementations}

[モデルプロバイダー](../integrations/models/index.md)のページには、エンベディングモデルを実装しているプロバイダーが一覧表示されています。
その中にはホストされたサービスなしで実行できるものもあります。[Transformers (ONNX)](../integrations/models/transformers.md) やコミュニティによってメンテナンスされている [Quixotic AI Jinfer](../integrations/models/jinfer/embeddings.md) は JVM 内でエンベディングを計算し、[Ollama](../integrations/models/ollama/embeddings.md) は自身のマシン上で計算を行います。