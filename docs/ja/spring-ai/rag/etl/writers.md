# Document Writers

## File {#_file}

`FileDocumentWriter` は、`Document` オブジェクトのリストの内容をファイルに書き込む `DocumentWriter` 実装です。

### 使用方法 {#_usage}

```java
@Component
class MyDocumentWriter {

    public void writeDocuments(List<Document> documents) {
        FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, false);
        writer.accept(documents);
    }
}
```

### コンストラクタ {#_constructors}

`FileDocumentWriter` は3つのコンストラクタを提供します：

1. `FileDocumentWriter(String fileName)`
2. `FileDocumentWriter(String fileName, boolean withDocumentMarkers)`
3. `FileDocumentWriter(String fileName, boolean withDocumentMarkers, MetadataMode metadataMode, boolean append)`

### パラメータ {#_parameters}

- `fileName`: ドキュメントを書き込むファイルの名前。
- `withDocumentMarkers`: 出力にドキュメントマーカーを含めるかどうか（デフォルト: false）。
- `metadataMode`: ファイルに書き込むドキュメントの内容を指定（デフォルト: MetadataMode.NONE）。
- `append`: true の場合、ファイルの先頭からではなく末尾にデータが追記されます（デフォルト: false）。

### 動作 {#_behavior}

`FileDocumentWriter` はドキュメントを以下のように処理します：

1. 指定されたファイル名で FileWriter を開きます。
2. 入力リスト内の各ドキュメントについて：

   1. `withDocumentMarkers` が true の場合、ドキュメントのインデックスとページ番号を含むドキュメントマーカーを書き込みます。
   2. 指定された `metadataMode` に基づいて、フォーマットされたドキュメントの内容を書き込みます。

3. すべてのドキュメントの書き込みが完了すると、ファイルが閉じられます。

### ドキュメントマーカー {#_document_markers}

`withDocumentMarkers` が true に設定されている場合、ライターは各ドキュメントに対して次の形式でマーカーを含めます：

```
### Doc: [index], pages:[start_page_number,end_page_number]
```

### メタデータの処理 {#_metadata_handling}

ライターは、特定の2つのメタデータキーを使用します：

- `page_number`: ドキュメントの開始ページ番号を表します。
- `end_page_number`: ドキュメントの終了ページ番号を表します。

これらはドキュメントマーカーを書き込む際に使用されます。

### 例 {#_example}

```java
List<Document> documents = // initialize your documents
FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, true);
writer.accept(documents);
```

これにより、すべてのドキュメントがドキュメントマーカーを含み、利用可能なすべてのメタデータを使用して "output.txt" に書き込まれます。ファイルが既に存在する場合は末尾に追記されます。

### 注意事項 {#_notes}

- このライターは `FileWriter` を使用するため、オペレーティングシステムのデフォルトの文字エンコーディングでテキストファイルを書き込みます。
- 書き込み中にエラーが発生した場合、元の例外を原因（cause）とする `RuntimeException` がスローされます。
- `metadataMode` パラメータを使用することで、既存のメタデータが書き込まれる内容にどのように組み込まれるかを制御できます。
- このライターは、デバッグ時や、ドキュメントコレクションの人間が読める出力を生成する際に特に役立ちます。

## VectorStore {#_vectorstore}

さまざまなベクターストアとの統合を提供します。
完全な一覧については、[Vector DB Documentation](../vector-store/index.md) を参照してください。