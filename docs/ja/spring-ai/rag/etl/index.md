# ETL パイプライン

抽出（Extract）、変換（Transform）、読み込み（Load）を行う ETL フレームワークは、検索拡張生成（Retrieval Augmented Generation: RAG）のユースケースにおけるデータ処理のバックボーンとして機能します。

ETL パイプラインは、未加工のデータソースから構造化されたベクトルストアへのフローをオーケストレーションし、AI モデルによる検索に最適な形式でデータが準備されるようにします。

RAG のユースケースでは、データ群から関連情報を検索することで生成モデルの能力を拡張し、生成される出力の品質と関連性を向上させます。

## API の概要 {#_api_overview}

ETL パイプラインは、`Document` インスタンスの作成、変換、保存を行います。

![Spring AI Message API](/spring-ai/spring-ai-document1-api.jpg)

`Document` クラスには、テキスト、メタデータ、およびオプションで画像、音声、動画などの追加メディアタイプが含まれます。

ETL パイプラインには、主に3つのコンポーネントがあります。

- `Supplier<List<Document>>` を実装する `DocumentReader`
- `Function<List<Document>, List<Document>>` を実装する `DocumentTransformer`
- `Consumer<List<Document>>` を実装する `DocumentWriter`

`Document` クラスのコンテンツは、`DocumentReader` を利用して PDF やテキストファイル、その他のドキュメントタイプから作成されます。

シンプルな ETL パイプラインを構築するには、各タイプのインスタンスをチェーン接続します。

![etl pipeline](/spring-ai/etl-pipeline.jpg)

これら3つの ETL タイプのインスタンスが以下のように存在するとします。

- `DocumentReader` の実装である `PagePdfDocumentReader`
- `DocumentTransformer` の実装である `TokenTextSplitter`
- `DocumentWriter` の実装である `VectorStore`

検索拡張生成パターンで使用するためにベクトルデータベースへ基本的なデータ読み込みを実行するには、Java 関数スタイルの構文で以下のコードを使用します。

```java
vectorStore.accept(tokenTextSplitter.apply(pdfReader.get()));
```

あるいは、ドメインにおいてより自然に表現できるメソッド名を使用することもできます。

```java
vectorStore.write(tokenTextSplitter.split(pdfReader.read()));
```

## ETL インターフェース {#_etl_interfaces}

ETL パイプラインは、以下のインターフェースと実装で構成されています。
詳細な ETL クラス図は、[ETL クラス図](#etl-class-diagram) セクションに記載されています。

### DocumentReader {#_documentreader}

多様なソース元からドキュメントを提供します。

```java
public interface DocumentReader extends Supplier<List<Document>> {

    default List<Document> read() {
		return get();
	}
}
```

### DocumentTransformer {#_documenttransformer}

処理ワークフローの一環として、ドキュメントのバッチを変換します。

```java
public interface DocumentTransformer extends Function<List<Document>, List<Document>> {

    default List<Document> transform(List<Document> transform) {
		return apply(transform);
	}
}
```

### DocumentWriter {#_documentwriter}

ETL プロセスの最終段階を管理し、ストレージに保存するためのドキュメントを準備します。

```java
public interface DocumentWriter extends Consumer<List<Document>> {

    default void write(List<Document> documents) {
		accept(documents);
	}
}
```

### ETL クラス図 {#etl-class-diagram}

以下のクラス図は、ETL インターフェースと実装を示しています。

![etl class diagram](/spring-ai/etl-class-diagram.jpg)

## 本セクションの内容 {#_in_this_section}

- [Transformers](./transformers.md)
- [Writers](./writers.md)