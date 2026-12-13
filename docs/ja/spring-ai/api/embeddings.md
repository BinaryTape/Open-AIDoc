# Embeddings Model API

埋め込み（Embeddings）は、テキスト、画像、または動画の数値表現であり、入力間の関係性を捉えます。

埋め込みは、テキスト、画像、動画をベクトルと呼ばれる浮動小数点数の配列に変換することで機能します。
これらのベクトルは、テキスト、画像、動画の意味を捉えるように設計されています。
埋め込み配列の長さは、ベクトルの次元数（dimensionality）と呼ばれます。

2つのテキストのベクトル表現間の数値的な距離を計算することで、アプリケーションは埋め込みベクトルの生成に使用されたオブジェクト間の類似性を判定できます。

`EmbeddingModel` インターフェースは、AIおよび機械学習における埋め込みモデルとの容易な統合を目的として設計されています。
その主な機能は、テキストを一般に埋め込みと呼ばれる数値ベクトルに変換することです。
これらの埋め込みは、セマンティック分析（意味解析）やテキスト分類などのさまざまなタスクにおいて不可欠です。

EmbeddingModel インターフェースの設計は、主に2つの目標を中心としています。

- **ポータビリティ（Portability）**: このインターフェースにより、さまざまな埋め込みモデル間で容易な適応性が確保されます。
  開発者は最小限のコード変更で、異なる埋め込み手法やモデルを切り替えることができます。
  この設計は、モジュール性と互換性というSpringの哲学に沿っています。
- **シンプルさ（Simplicity）**: EmbeddingModel はテキストから埋め込みへの変換プロセスを簡素化します。
  `embed(String text)` や `embed(Document document)` のようなわかりやすいメソッドを提供することで、生のテキストデータや埋め込みアルゴリズムを扱う複雑さを排除します。この設計上の選択により、開発者、特にAIに不慣れな開発者が、基礎となる仕組みを深く掘り下げることなく、アプリケーションで埋め込みを容易に利用できるようになります。

## API の概要 {#_api_overview}

Embedding Model APIは、Spring AIライブラリの一部である汎用的な [Spring AI Model API](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-model/src/main/java/org/springframework/ai/model) の上に構築されています。
そのため、EmbeddingModel インターフェースは、AIモデルと対話するための標準メソッドセットを提供する `Model` インターフェースを拡張しています。`EmbeddingRequest` クラスと `EmbeddingResponse` クラスはそれぞれ `ModelRequest` と `ModelResponse` を拡張し、埋め込みモデルの入力と出力をカプセル化するために使用されます。

Embedding APIは、OpenAI、Titan、Ollieなどの特定の埋め込みモデルに対応する埋め込みモデルを実装するために、上位レベルのコンポーネントによって使用されます。

次の図は、Embedding APIと、Spring AI Model APIおよび埋め込みモデルとの関係を示しています。

![embeddings api](/spring-ai/embeddings-api.jpg)

### EmbeddingModel {#_embeddingmodel}

このセクションでは、`EmbeddingModel` インターフェースおよび関連クラスのガイドを提供します。

```java
public interface EmbeddingModel extends Model<EmbeddingRequest, EmbeddingResponse> {

	@Override
	EmbeddingResponse call(EmbeddingRequest request);

	/**
	 * 指定されたドキュメントのコンテンツをベクトルに埋め込みます。
	 * @param document 埋め込むドキュメント。
	 * @return 埋め込まれたベクトル。
	 */
	float[] embed(Document document);

	/**
	 * 埋め込みに使用するテキストコンテンツを Document から抽出します。
	 * デフォルトでは Document.getText() を返します。MetadataMode を
	 * サポートする実装では、これをオーバーライドして
	 * Document.getFormattedContent(MetadataMode) を返すようにし、
	 * 埋め込み API に送信されるテキストにメタデータが含まれるようにする必要があります。
	 */
	default String getEmbeddingContent(Document document) {
		return document.getText();
	}

	/**
	 * 指定されたテキストをベクトルに埋め込みます。
	 * @param text 埋め込むテキスト。
	 * @return 埋め込まれたベクトル。
	 */
	default float[] embed(String text) {
		Assert.notNull(text, "Text must not be null");
		return this.embed(List.of(text)).iterator().next();
	}

	/**
	 * テキストのバッチをベクトルに埋め込みます。
	 * @param texts 埋め込むテキストのリスト。
	 * @return 埋め込まれたベクトルのリストのリスト。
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
	 * テキストのバッチをベクトルに埋め込み、{@link EmbeddingResponse} を返します。
	 * @param texts 埋め込むテキストのリスト。
	 * @return 埋め込みレスポンス。
	 */
	default EmbeddingResponse embedForResponse(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.EMPTY));
	}

	/**
	 * @return 埋め込まれたベクトルの次元数。生成モデルに固有です。
	 */
	default int dimensions() {
		return embed("Test String").size();
	}

}
```

embed メソッドは、単一の文字列、構造化された `Document` オブジェクト、またはテキストのバッチに対応し、テキストを埋め込みに変換するためのさまざまなオプションを提供します。

単一の文字列を受け取って対応する埋め込みベクトルを返す `embed(String text)` メソッドなど、テキストを埋め込むための複数のショートカットメソッドが提供されています。
すべてのショートカットは、埋め込みモデルを呼び出す主要なメソッドである `call` メソッドを中心に実装されています。

`getEmbeddingContent(Document)` メソッドは、埋め込みを行う前に `Document` からテキストを抽出する方法を制御します。
デフォルトでは `Document.getText()` を返しますが、`MetadataMode` をサポートする埋め込みモデルの実装（OpenAI や Mistral AI など）はこのメソッドをオーバーライドして `Document.getFormattedContent(MetadataMode)` を返すようにし、設定されている場合はドキュメントのメタデータが埋め込み API に送信されるテキストに含まれるようにします。
このメソッドは、ベクターストアが依存するバッチ埋め込みパスによって使用されます。

通常、埋め込みは数値ベクトル形式の埋め込みを表す float のリストを返します。

`embedForResponse` メソッドは、埋め込みに関する追加情報を含む可能性のある、より包括的な出力を提供します。

dimensions メソッドは、開発者が埋め込みベクトルのサイズをすばやく確認するための便利なツールであり、埋め込み空間の理解やその後の処理ステップにおいて重要となります。

#### EmbeddingRequest {#_embeddingrequest}

`EmbeddingRequest` は、テキストオブジェクトのリストと、オプションの埋め込みリクエストオプションを受け取る `ModelRequest` です。
次のリストは、コンストラクタやその他のユーティリティメソッドを除外した、EmbeddingRequest クラスの抜粋を示しています。

```java
public class EmbeddingRequest implements ModelRequest<List<String>> {
	private final List<String> inputs;
	private final EmbeddingOptions options;
	// その他のメソッドは省略
}
```

#### EmbeddingResponse {#_embeddingresponse}

`EmbeddingResponse` クラスの構造は以下のとおりです。

```java
public class EmbeddingResponse implements ModelResponse<Embedding> {

	private List<Embedding> embeddings;
	private EmbeddingResponseMetadata metadata = new EmbeddingResponseMetadata();
	// その他のメソッドは省略
}
```

`EmbeddingResponse` クラスは AI モデルの出力を保持し、各 `Embedding` インスタンスには単一のテキスト入力からの結果ベクトルデータが含まれます。

また、`EmbeddingResponse` クラスは AI モデルのレスポンスに関するメタデータである `EmbeddingResponseMetadata` も保持します。

#### Embedding {#_embedding}

`Embedding` は単一の埋め込みベクトルを表します。

```java
public class Embedding implements ModelResult<float[]> {
	private float[] embedding;
	private Integer index;
	private EmbeddingResultMetadata metadata;
	// その他のメソッドは省略
}
```

## 利用可能な実装 {#available-implementations}

内部的には、さまざまな `EmbeddingModel` 実装が、埋め込みタスクを実行するために異なる低レベルのライブラリや API を使用しています。利用可能な `EmbeddingModel` 実装の一部は以下のとおりです。

- [Spring AI OpenAI Embeddings](./embeddings/openai-embeddings.md)
- [Spring AI Ollama Embeddings](./embeddings/ollama-embeddings.md)
- [Spring AI Transformers (ONNX) Embeddings](./embeddings/onnx.md)
- [Qxotic jinfer Embeddings](./embeddings/jinfer-embeddings.md) (in-JVM local inference)
- [Spring AI PostgresML Embeddings](./embeddings/postgresml-embeddings.md)
- [Spring AI Bedrock Cohere Embeddings](./embeddings/bedrock-cohere-embedding.md)
- [Spring AI Bedrock Titan Embeddings](./embeddings/bedrock-titan-embedding.md)
- [Spring AI VertexAI Embeddings](./embeddings/vertexai-embeddings-text.md)
- [Spring AI Mistral AI Embeddings](./embeddings/mistralai-embeddings.md)