# JSONおよびテキストドキュメントリーダー

## JSON {#_json}

`JsonReader` はJSONドキュメントを処理し、`Document` オブジェクトのリストに変換します。

### 例 {#_example}

```java
@Component
class MyJsonReader {

	private final Resource resource;

    MyJsonReader(@Value("classpath:bikes.json") Resource resource) {
        this.resource = resource;
    }

	List<Document> loadJsonAsDocuments() {
        JsonReader jsonReader = new JsonReader(this.resource, "description", "content");
        return jsonReader.get();
	}
}
```

### コンストラクターのオプション {#_constructor_options}

`JsonReader` はいくつかのコンストラクターオプションを提供します。

1. `JsonReader(Resource resource)`
2. `JsonReader(Resource resource, String… jsonKeysToUse)`
3. `JsonReader(Resource resource, JsonMetadataGenerator jsonMetadataGenerator, String… jsonKeysToUse)`

### パラメーター {#_parameters}

- `resource`: JSONファイルを指すSpringの `Resource` オブジェクト。
- `jsonKeysToUse`: 結果として生成される `Document` オブジェクトのテキストコンテンツとして使用する、JSONのキーの配列。
- `jsonMetadataGenerator`: 各 `Document` のメタデータを生成するためのオプションの `JsonMetadataGenerator`。

### 動作 {#_behavior}

`JsonReader` はJSONコンテンツを以下のように処理します。

- JSON配列と単一のJSONオブジェクトの両方を処理できます。
- 各JSONオブジェクト（配列内のもの、または単一のオブジェクト）について:

  - オブジェクトに含まれる `jsonKeysToUse` の各キーに対して、`key: value` の行をコンテンツに追加します。
  - キーが指定されていない場合、またはオブジェクトにそれらのキーが1つも含まれていない場合、コンテンツはJavaの `Map` 文字列（`{id=1, brand=Trek, description=…}` など）としてレンダリングされたオブジェクト全体になります。
  - 指定された `JsonMetadataGenerator` を使用してメタデータを生成します（指定されていない場合は空のメタデータ）。
  - 抽出されたコンテンツとメタデータを持つ `Document` オブジェクトを作成します。

### JSON Pointerの使用 {#_using_json_pointers}

`JsonReader` は、JSON Pointerを使用したJSONドキュメントの特定部分の取得をサポートするようになりました。
この機能により、複雑なJSON構造からネストされたデータを簡単に抽出できます。

#### `get(String pointer)` メソッド {#_the_getstring_pointer_method}

```java
public List<Document> get(String pointer)
```

このメソッドを使用すると、JSON Pointerを使ってJSONドキュメントの特定の部分を取得できます。

##### パラメーター {#_parameters_2}

- `pointer`: JSON構造内の目的の要素を指定するためのJSON Pointer文字列（RFC 6901で定義）。

##### 戻り値 {#_return_value}

- ポインターによって特定されたJSON要素からパースされたドキュメントを含む `List<Document>` を返します。

##### 動作 {#_behavior_2}

- このメソッドは、指定されたJSON Pointerを使用してJSON構造内の特定の場所にアクセスします。
- ポインターが有効で、既存の要素を指している場合:

  - JSONオブジェクトの場合: 単一のDocumentを含むリストを返します。
  - JSON配列の場合: 配列内の各要素につき1つのDocumentを含む、Documentのリストを返します。

- ポインターが無効であるか、存在しない要素を指している場合は、`IllegalArgumentException` をスローします。

##### 例 {#_example_2}

```java
JsonReader jsonReader = new JsonReader(resource, "description");
List<Document> documents = this.jsonReader.get("/store/books/0");
```

### JSON構造の例 {#_example_json_structure}

```json
[
  {
    "id": 1,
    "brand": "Trek",
    "description": "A high-performance mountain bike for trail riding."
  },
  {
    "id": 2,
    "brand": "Cannondale",
    "description": "An aerodynamic road bike for racing enthusiasts."
  }
]
```

この例では、`JsonReader` に `jsonKeysToUse` として `"description"` が設定されている場合、配列内のバイクごとに1つの `Document` を作成します。
最初のドキュメントのコンテンツは `description: A high-performance mountain bike for trail riding.` となり、その後に改行が続きます。

### 補足事項 {#_notes}

- `JsonReader` はJSONのパースにJacksonを使用します。
- ドキュメントを作成する前に、JSONリソース全体をメモリに読み込みます。
- `jsonKeysToUse` に複数のキーが指定されている場合、コンテンツには `jsonKeysToUse` の順序でキーごとに1行の `key: value` が含まれます。
- このリーダーは柔軟であり、`jsonKeysToUse` と `JsonMetadataGenerator` をカスタマイズすることで、さまざまなJSON構造に対応させることができます。

## テキスト {#_text}

`TextReader` はプレーンテキストドキュメントを処理し、`Document` オブジェクトのリストに変換します。

### 例 {#_example_3}

```java
@Component
class MyTextReader {

    private final Resource resource;

    MyTextReader(@Value("classpath:text-source.txt") Resource resource) {
        this.resource = resource;
    }

	List<Document> loadText() {
		TextReader textReader = new TextReader(this.resource);
		textReader.getCustomMetadata().put("filename", "text-source.txt");

		return textReader.read();
    }
}
```

### コンストラクターのオプション {#_constructor_options_2}

`TextReader` は2つのコンストラクターオプションを提供します。

1. `TextReader(String resourceUrl)`
2. `TextReader(Resource resource)`

### パラメーター {#_parameters_3}

- `resourceUrl`: 読み込むリソースのURLを表す文字列。
- `resource`: テキストファイルを指すSpringの `Resource` オブジェクト。

### 設定 {#_configuration}

- `setCharset(Charset charset)`: テキストファイルの読み込みに使用する文字セットを設定します。デフォルトはUTF-8です。
- `getCustomMetadata()`: ドキュメントのカスタムメタデータを追加できる変更可能なマップを返します。

### 動作 {#_behavior_3}

`TextReader` はテキストコンテンツを以下のように処理します。

- テキストファイルの内容全体を単一の `Document` オブジェクトに読み込みます。
- ファイルの内容が `Document` のコンテンツになります。
- メタデータは `Document` に自動的に追加されます。

  - `charset`: ファイルの読み込みに使用された文字セット（デフォルト: "UTF-8"）。
  - `source`: ソーステキストファイルのファイル名。

- `getCustomMetadata()` 経由で追加されたカスタムメタデータはすべて `Document` に含まれます。

### 補足事項 {#_notes_2}

- `TextReader` はファイル内容全体をメモリに読み込むため、非常に大きなファイルには適さない場合があります。
- テキストをより小さなチャンクに分割する必要がある場合は、ドキュメントを読み込んだ後に `TokenTextSplitter` などのテキストスプリッターを使用できます。

```java
List<Document> documents = textReader.get();
List<Document> splitDocuments = TokenTextSplitter.builder().build().apply(this.documents);
```

- このリーダーはSpringの `Resource` 抽象化を使用しているため、さまざまなソース（クラスパス、ファイルシステム、URLなど）から読み込むことができます。
- `getCustomMetadata()` メソッドを使用することで、リーダーによって作成されるすべてのドキュメントにカスタムメタデータを追加できます。