# JSON 與文字文件讀取器

## JSON {#_json}

`JsonReader` 負責處理 JSON 文件，並將其轉換為 `Document` 物件清單。

### 範例 {#_example}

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

### 建構函式選項 {#_constructor_options}

`JsonReader` 提供數種建構函式選項：

1. `JsonReader(Resource resource)`
2. `JsonReader(Resource resource, String… jsonKeysToUse)`
3. `JsonReader(Resource resource, JsonMetadataGenerator jsonMetadataGenerator, String… jsonKeysToUse)`

### 參數 {#_parameters}

- `resource`：指向 JSON 檔案的 Spring `Resource` 物件。
- `jsonKeysToUse`：來自 JSON 的鍵陣列，這些鍵的值將作為產生的 `Document` 物件中的文字內容。
- `jsonMetadataGenerator`：選用的 `JsonMetadataGenerator`，用於為每個 `Document` 建立元資料。

### 行為 {#_behavior}

`JsonReader` 依下列方式處理 JSON 內容：

- 它可以處理 JSON 陣列以及單一 JSON 物件。
- 對於每個 JSON 物件（無論是在陣列中或是單一物件）：

  - 針對物件中包含的每個存在於 `jsonKeysToUse` 中的鍵，它會在內容中新增一行 `key: value`。
  - 如果未指定任何鍵，或是物件不包含其中的任何鍵，則內容會是整個物件呈現為 Java `Map` 字串，例如 `{id=1, brand=Trek, description=…}`。
  - 它會使用提供的 `JsonMetadataGenerator` 產生元資料（若未提供則為空的元資料）。
  - 它會使用擷取出的內容與元資料建立一個 `Document` 物件。

### 使用 JSON 指標 {#_using_json_pointers}

`JsonReader` 現在支援使用 JSON 指標 (JSON Pointers) 擷取 JSON 文件的特定部分。
此功能可讓您輕鬆地從複雜的 JSON 結構中擷取巢狀資料。

#### `get(String pointer)` 方法 {#_the_getstring_pointer_method}

```java
public List<Document> get(String pointer)
```

此方法允許您使用 JSON 指標來擷取 JSON 文件的特定部分。

##### 參數 {#_parameters_2}

- `pointer`：用於定位 JSON 結構內所需元素的 JSON 指標字串（定義於 RFC 6901）。

##### 傳回值 {#_return_value}

- 傳回包含從指標所定位的 JSON 元素中剖析出的文件 `List<Document>`。

##### 行為 {#_behavior_2}

- 該方法使用提供的 JSON 指標巡覽至 JSON 結構中的特定位置。
- 若指標有效且指向現有元素：

  - 針對 JSON 物件：傳回僅包含單一 Document 的清單。
  - 針對 JSON 陣列：傳回 Documents 清單，陣列中的每個元素各對應一個 Document。

- 若指標無效或指向不存在的元素，則會擲出 `IllegalArgumentException`。

##### 範例 {#_example_2}

```java
JsonReader jsonReader = new JsonReader(resource, "description");
List<Document> documents = this.jsonReader.get("/store/books/0");
```

### 範例 JSON 結構 {#_example_json_structure}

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

在此範例中，若 `JsonReader` 將 `jsonKeysToUse` 設定為 `"description"`，它會為陣列中的每輛自行車建立一個 `Document`。
第一個文件的內容為 `description: A high-performance mountain bike for trail riding.`，後面接著一個行分隔符。

### 注意事項 {#_notes}

- `JsonReader` 使用 Jackson 進行 JSON 剖析。
- 它會在建立文件之前將整個 JSON 資源讀入記憶體中。
- 若在 `jsonKeysToUse` 中指定了多個鍵，內容會依 `jsonKeysToUse` 的順序，每個鍵各有一行 `key: value`。
- 該讀取器具有高度彈性，可透過自訂 `jsonKeysToUse` 和 `JsonMetadataGenerator` 來適應各種 JSON 結構。

## 文字 {#_text}

`TextReader` 負責處理純文字文件，並將其轉換為 `Document` 物件清單。

### 範例 {#_example_3}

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

### 建構函式選項 {#_constructor_options_2}

`TextReader` 提供兩種建構函式選項：

1. `TextReader(String resourceUrl)`
2. `TextReader(Resource resource)`

### 參數 {#_parameters_3}

- `resourceUrl`：表示要讀取之資源 URL 的字串。
- `resource`：指向文字檔案的 Spring `Resource` 物件。

### 配置 {#_configuration}

- `setCharset(Charset charset)`：設定用於讀取文字檔案的字元集。預設為 UTF-8。
- `getCustomMetadata()`：傳回一個可變 Map，您可以在其中為文件新增自訂元資料。

### 行為 {#_behavior_3}

`TextReader` 依下列方式處理文字內容：

- 它會將文字檔案的全部內容讀入單一 `Document` 物件中。
- 檔案的內容即成為 `Document` 的內容。
- 元資料會自動新增至 `Document` 中：

  - `charset`：用於讀取檔案的字元集（預設："UTF-8"）。
  - `source`：來源文字檔案的檔案名稱。

- 透過 `getCustomMetadata()` 新增的任何自訂元資料都會包含在 `Document` 中。

### 注意事項 {#_notes_2}

- `TextReader` 會將整個檔案內容讀入記憶體中，因此可能不適用於非常大的檔案。
- 若需要將文字分割成較小的區塊，可以在讀取文件後使用像 `TokenTextSplitter` 這樣的文字分割器：

```java
List<Document> documents = textReader.get();
List<Document> splitDocuments = TokenTextSplitter.builder().build().apply(this.documents);
```

- 該讀取器使用 Spring 的 `Resource` 抽象層，使其能夠從各種來源（classpath、檔案系統、URL 等）讀取。
- 可以使用 `getCustomMetadata()` 方法為讀取器建立的所有文件新增自訂元資料。