# 向量儲存庫 API (Vector Store API)

向量資料庫是一種專門的資料庫類型，在 AI 應用程式中扮演著不可或缺的角色。

在向量資料庫中，查詢方式與傳統關聯式資料庫不同。
它們執行的不是精準比對，而是相似度搜尋。
當給定一個向量作為查詢時，向量資料庫會傳回與該查詢向量「相似」的向量。
關於高層次上如何計算這種相似度的更多詳細資訊，請參閱[向量相似度](./vectors.md#vectordbs-similarity)。

向量資料庫用於將您的資料與 AI 模型整合。
使用的第一步是將資料載入向量資料庫中。
接著，當要將使用者查詢傳送給 AI 模型時，會先擷取一組相似的文件。
這些文件隨後會作為使用者問題的上下文，並與使用者的查詢一起傳送給 AI 模型。
這項技術被稱為[檢索增強生成 (RAG)](../../concepts.md#concept-rag)。

以下各節將介紹用於操作多種向量資料庫實作的 Spring AI 介面，以及一些高層次的範例用法。

最後一節旨在揭開向量資料庫中相似度搜尋底層方法的神秘面紗。

## API 概觀 {#api-overview}

本節將作為 Spring AI 架構中 `VectorStore` 介面及其相關類別的指南。

Spring AI 透過 `VectorStore` 介面及其唯讀對應的 `VectorStoreRetriever` 介面，提供了與向量資料庫互動的抽象 API。

### VectorStoreRetriever 介面 {#_vectorstoreretriever_interface}

Spring AI 提供了一個名為 `VectorStoreRetriever` 的唯讀介面，該介面僅公開文件擷取功能：

```java
@FunctionalInterface
public interface VectorStoreRetriever {

    List<Document> similaritySearch(SearchRequest request);

    default List<Document> similaritySearch(String query) {
        return this.similaritySearch(SearchRequest.builder().query(query).build());
    }

    default List<Document> similaritySearch(float[] queryEmbedding, SearchRequest request) { ... }
}
```

此函式介面專為只需要從向量儲存庫中擷取文件，而無需執行任何變更操作的使用案例所設計。
它遵循最小權限原則，僅公開文件擷取所需的必要功能。

### VectorStore 介面 {#_vectorstore_interface}

`VectorStore` 介面繼承了 `VectorStoreRetriever` 並增加了變更功能：

```java
public interface VectorStore extends DocumentWriter, VectorStoreRetriever {

    default String getName() {
		return this.getClass().getSimpleName();
	}

    void add(List<Document> documents);

    default void upsert(List<EmbeddedDocument> entries) { ... }

    void delete(List<String> idList);

    void delete(Filter.Expression filterExpression);

    default void delete(String filterExpression) { ... }

    default <T> Optional<T> getNativeClient() {
		return Optional.empty();
	}
}
```

`VectorStore` 介面結合了讀取與寫入操作，讓您能夠在向量資料庫中新增、刪除以及搜尋文件。
`add` 會為您計算嵌入向量，而 `upsert` 則會寫入您自行提供的嵌入向量；請參閱[寫入使用者提供的嵌入向量](#writing-precomputed-embeddings)。

### SearchRequest 建構器 {#_searchrequest_builder}

```java
public class SearchRequest {

	public static final double SIMILARITY_THRESHOLD_ACCEPT_ALL = 0.0;

	public static final int DEFAULT_TOP_K = 4;

	private String query = "";

	private int topK = DEFAULT_TOP_K;

	private double similarityThreshold = SIMILARITY_THRESHOLD_ACCEPT_ALL;

	@Nullable
	private Filter.Expression filterExpression;

    public static Builder from(SearchRequest originalSearchRequest) {
		return builder().query(originalSearchRequest.getQuery())
			.topK(originalSearchRequest.getTopK())
			.similarityThreshold(originalSearchRequest.getSimilarityThreshold())
			.filterExpression(originalSearchRequest.getFilterExpression());
	}

	public static class Builder {

		private final SearchRequest searchRequest = new SearchRequest();

		public Builder query(String query) {
			Assert.notNull(query, "Query can not be null.");
			this.searchRequest.query = query;
			return this;
		}

		public Builder topK(int topK) {
			Assert.isTrue(topK >= 0, "TopK should be positive.");
			this.searchRequest.topK = topK;
			return this;
		}

		public Builder similarityThreshold(double threshold) {
			Assert.isTrue(threshold >= 0 && threshold <= 1, "Similarity threshold must be in [0,1] range.");
			this.searchRequest.similarityThreshold = threshold;
			return this;
		}

		public Builder similarityThresholdAll() {
			this.searchRequest.similarityThreshold = 0.0;
			return this;
		}

		public Builder filterExpression(@Nullable Filter.Expression expression) {
			this.searchRequest.filterExpression = expression;
			return this;
		}

		public Builder filterExpression(@Nullable String textExpression) {
			this.searchRequest.filterExpression = (textExpression != null)
					? new FilterExpressionTextParser().parse(textExpression) : null;
			return this;
		}

		public SearchRequest build() {
			return this.searchRequest;
		}

	}

	public String getQuery() {...}
	public int getTopK() {...}
	public double getSimilarityThreshold() {...}
	public Filter.Expression getFilterExpression() {...}
}

```

若要將資料插入向量資料庫，請將其封裝在 `Document` 物件中。
`Document` 類別封裝了來自資料來源（例如 PDF 或 Word 文件）的內容，並包含以字串表示的文字。
它還包含鍵值組形式的元資料，其中包括檔案名稱等詳細資訊。

插入向量資料庫後，文字內容會透過嵌入模型轉換為數值陣列，即 `float[]`，稱為向量嵌入。
嵌入模型（例如 [Word2Vec](https://en.wikipedia.org/wiki/Word2vec)、[GLoVE](https://en.wikipedia.org/wiki/GloVe_(machine_learning)) 和 [BERT](https://en.wikipedia.org/wiki/BERT_(language_model))，或 OpenAI 的 `text-embedding-ada-002`）可用於將單字、句子或段落轉換為這些向量嵌入。

向量資料庫的作用是儲存這些嵌入並促進其相似度搜尋。
它本身並不產生嵌入。
若要建立向量嵌入，應當使用 `EmbeddingModel`。

介面中的 `similaritySearch` 方法允許擷取與給定查詢字串相似的文件。
這些方法可以透過使用以下參數進行微調：

- `k`：指定要傳回之相似文件最大數量的整數。
  這通常被稱為「top K」搜尋或「K 最近鄰」（KNN）。
- `threshold`：介於 0 到 1 之間的雙精度浮點數值，數值越接近 1 表示相似度越高。
  預設情況下，例如若您將閾值設定為 0.75，則僅會傳回相似度高於該值的文件。
- `Filter.Expression`：用於傳遞流式 DSL（領域特定語言）運算式的類別，其功能類似於 SQL 中的「where」子句，但它專門套用於 `Document` 的元資料鍵值組。
- `filterExpression`：基於 ANTLR4 的外部 DSL，接受以字串表示的篩選運算式。
  例如，對於 country、year 和 `isActive` 等元資料鍵，您可以使用類似這樣的運算式：`country == 'UK' && year >= 2020 && isActive == true.`。

有關 `Filter.Expression` 的更多資訊，請參閱[元資料篩選器](./filters.md)一節。

## 使用範例 {#_example_usage}

若要為向量資料庫計算嵌入向量，您需要挑選一個與所使用的上層 AI 模型相符的嵌入模型。

例如，對於 OpenAI 的 ChatGPT，我們會使用 `OpenAiEmbeddingModel` 以及名為 `text-embedding-ada-002` 的模型。

Spring Boot starter 的 OpenAI 自動配置會在 Spring 應用程式上下文提供一個 `EmbeddingModel` 的實作，以供相依注入使用。

### 寫入向量儲存庫 {#_writing_to_a_vector_store}

將資料載入向量儲存庫的一般做法類似於批次作業：首先將資料載入 Spring AI 的 `Document` 類別，然後呼叫 `VectorStore` 介面上的 `add` 方法。

給定一個代表欲載入向量資料庫之 JSON 檔案來源的 `String` 參照，我們可以使用 Spring AI 的 `JsonReader` 來載入 JSON 中的特定欄位，它會將這些欄位分割成小區塊，然後將這些小區塊傳遞給向量儲存庫實作。
`VectorStore` 實作會計算嵌入向量，並將 JSON 及嵌入向量儲存在向量資料庫中：

```java
@Autowired
VectorStore vectorStore;

void load(String sourceFile) {
    JsonReader jsonReader = new JsonReader(new FileSystemResource(sourceFile),
            "price", "name", "shortDescription", "description", "tags");
    List<Document> documents = jsonReader.get();
    this.vectorStore.add(documents);
}
```

`add` 會為您計算嵌入向量。
如果您已經擁有這些向量，則可以改用 `upsert` 原樣寫入它們；請參閱[寫入使用者提供的嵌入向量](#writing-precomputed-embeddings)。

### 寫入使用者提供的嵌入向量 {#writing-precomputed-embeddings}

`add` 會使用儲存庫的嵌入模型，為儲存庫中的每個文件計算嵌入向量。
有時您已經擁有了這些向量，並希望直接寫入而不重新進行任何嵌入運算：可能是某個提供商的批次 API 在夜間以半價計算完成、另一個團隊負責維護嵌入管線，或是您正在從同時匯出文字與向量的系統進行移轉。
針對這些情況，`VectorStore` 介面提供了 `upsert`，它接受成對封裝在 `EmbeddedDocument` 中的文件與其向量，且本身永遠不會執行任何嵌入運算：

```java
public record EmbeddedDocument(Document document, float[] embedding) {
}
```

顧名思義，`upsert` 會依據 id 進行替換：再次寫入相同的 id 會覆寫現有資料列，而不是新增重複項。
這使得使用穩定 id 進行重複執行變得安全，這對於可能在失敗後重試的匯入工作非常有用。

```java
@Autowired
VectorStore vectorStore;

// a vector you computed elsewhere
float[] embedding = ...;
Document document = new Document("8f14e45f-ceea-467a-9a3e-5b1c2d6f7a90", "some text",
        Map.of("source", "manual"));

this.vectorStore.upsert(List.of(new EmbeddedDocument(document, embedding)));
```

::: info
某些儲存庫對文件 id 有所限制。
Qdrant 需要 UUID，而 `PgVectorStore` 除非您配置了 `idType`，否則會將 id 儲存在 UUID 欄位中，因此任意字串在這些儲存庫中將會失敗。
從您自己的金鑰衍生 UUID（例如 `UUID.nameUUIDFromBytes(key.getBytes(UTF_8))`）可在多次執行之間保持 id 穩定，這正是使得重新執行能夠替換資料列而非新增第二筆資料的原因。
:::

若要透過 `upsert` 寫入純文字，請先對其進行嵌入處理並傳遞結果：

```java
@Autowired
EmbeddingModel embeddingModel;

float[] vector = this.embeddingModel.embed(document);
this.vectorStore.upsert(List.of(new EmbeddedDocument(document, vector)));
```

`upsert` 是由各個儲存庫選擇性啟用的：預設實作會拋出 `UnsupportedOperationException`，因此儲存庫僅在實作完成後才支援該操作。
目前支援的儲存庫包括 pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j 和 Couchbase，未來還會支援更多儲存庫。
繼承 `AbstractObservationVectorStore` 的自訂儲存庫可透過實作 `doUpsert` 並覆寫 `supportsUpsert()` 傳回 `true` 來啟用此功能；對於使用查詢嵌入向量進行的搜尋，對應的方法對則是 `doSimilaritySearch(float[], SearchRequest)` 與 `supportsQueryEmbeddingSearch()`。
`EmbeddedDocument` 會拒絕空向量、包含 `NaN` 或無限大值的向量，當向量來自您無法控制的管線時，這點非常值得注意：否則 `NaN` 將會損壞距離計算而非直接失敗。
某些儲存庫（包括 Redis 和 Qdrant）會針對餘弦相似度對向量進行正規化，因此儲存庫所保留的向量長度可能與您寫入時不同，但指向相同方向。
搜尋作業不會受到影響，但請不要依賴從儲存庫的原生客戶端讀回完全相同的原始向量。
當儲存庫已知其索引維度時，它會在寫入任何內容之前比對該批次中的每個向量，因此維度錯誤的向量會快速失敗，無法進行部分寫入。
儲存庫會根據您配置的 `dimensions` 值來確定該維度，或者從現有的索引、資料表或集合中讀取該維度。
它僅在必須自行建立索引時才會向嵌入模型詢問寬度，而絕不會為了與現有索引比對向量而詢問模型，因為模型的寬度並不能說明現有索引的寬度。
因此，僅對現有索引執行 upsert 操作、或已配置 `dimensions` 的應用程式，永遠不會與嵌入模型聯繫，也無需能夠連線至該模型。
若無法確定維度（例如目前無法讀取索引），則檢查將交由資料庫處理，資料庫將以自身的錯誤拒絕該向量。
儲存庫會在下一次呼叫時嘗試重新讀取維度。
宣告為普通 `vector`（無大小）的 pgvector 欄位接受任何寬度，因此在那裡也不會檢查任何內容。
Redis 則無法將檢查交由資料庫：它會毫無怨言地儲存維度錯誤的向量，但再也無法找到它，因此 `RedisVectorStore` 會改為拒絕寫入。
一旦維度已知，儲存庫就會記住它，因此在以不同的寬度重新建立索引後，請建立一個新的儲存庫執行個體。

由於向量來自儲存庫外部，確保它們與索引一致完全是您的責任。
有三件事必須保持一致，而系統只會替您檢查第一項：

- **寬度 (Width)**

  您的嵌入模型決定寬度，並且索引必須以相同的寬度建立，例如儲存庫建構器上的 `dimensions(1024)`，或是其對應設定為 1024 的預先建立索引。
  不符的情況將在第一次寫入時失敗。

- **向量空間 (Vector space)**

  沒有任何機制會記錄是哪個模型產生了某個資料列，因此由某個模型寫入、並使用來自不同嵌入空間的模型進行搜尋的向量，傳回的結果看起來看似合理但毫無意義，且全程不會出現任何錯誤。
  將模型名稱和版本寫入元資料不需要任何成本，並且能告訴後續的讀取者該資料列實際包含的內容。

- **查詢端 (The query side)**

  使用查詢文字的 `similaritySearch` 會使用儲存庫自有的 `EmbeddingModel` 對查詢進行嵌入處理，因此該模型必須產生與您 upsert 的向量處於相同空間且寬度相同的向量。
  若不想讓儲存庫的模型介入，請使用相同的模型自行對查詢進行嵌入處理，並使用向量進行搜尋；請參閱[使用使用者提供的查詢嵌入向量進行搜尋](#searching-with-precomputed-embeddings)。

### 索引非文字或超大內容 {#_indexing_non_text_or_oversized_content}

對於文字，儲存庫會將文件及其向量一起保存在同一列中：搜尋根據向量進行比對並傳回文字。
多模態模型打破了這個假設。
它為影像、影片片段或音訊剪輯提供了可搜尋的向量，但內容本身存放在 S3、CDN 或資料庫中，並且沒有文字可以放入該列中。
這同樣適用於對於資料列而言過大的文字，例如已將切塊建立索引的完整文章。

此時資料列會保留除了內容以外的所有資訊：id、元資料、向量，以及指向內容所在位置的指標。
該指標放置在 `DocumentMetadata.CONTENT_REF` 下的元資料中，儲存庫永遠不會對其進行解讀：它是一個僅由您的應用程式解析的 S3 URI、CDN URL 或資料庫索引鍵。
這樣的資料列會透過 `upsert` 寫入，因為您自行提供了來自多模態模型的向量：

```java
byte[] frame = ...;                                 // the image/video/audio bytes
float[] embedding = multimodalModel.embed(frame);   // your multimodal model

String key = "video-42/frame-4711";

Document reference = Document.builder()
    // Stable and UUID-shaped, so a re-run replaces this row
    .id(UUID.nameUUIDFromBytes(key.getBytes(UTF_8)).toString())
    .text("")                                       // empty: the content lives elsewhere
    .metadata(DocumentMetadata.CONTENT_REF.value(), "s3://media/video-42.mp4#t=4711")
    .metadata("camera", "north-gate")               // still filterable like any row
    .build();

this.vectorStore.upsert(List.of(new EmbeddedDocument(reference, embedding)));
```

::: info
空文字是使文件有效的原因；它不是內容。
即使 `isText()` 回報為 true，攜帶 `CONTENT_REF` 的文件也是一個參照列。
`upsert` 出於這個原因需要文字：沒有任何儲存庫可以持久化不包含文字的資料列，因此媒體文件會被拒絕而不是只寫入一半。
:::

該指標是一筆普通的元資料項目。
架構中沒有任何組件會讀取或驗證它，因此保持其非空是您的責任。
本身仍具有真實文字的資料列可以透過 `add` 寫入，這正是摘要或切塊保留指向完整文章之指標的方式：

```java
Document chunk = Document.builder()
    .text(chunkText)                                                  // real text, so add can embed it
    .metadata(DocumentMetadata.CONTENT_REF.value(), "articles/1042")  // where the full article lives
    .build();

this.vectorStore.add(List.of(chunk));
```

只有包含空文字的資料列才必須透過 `upsert` 處理，因為 `add` 會對文字進行嵌入運算，而此時將沒有任何文字可供嵌入。

搜尋操作維持不變。
`similaritySearch` 一如既往地比對向量並傳回 `Document`，針對這些資料列，呼叫方會追隨該指標：

```java
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder()
    .query("a truck at the north gate after dark")   // embedded by the same multimodal model
    .filterExpression("camera == 'north-gate'")
    .build());

for (Document doc : results) {
    String ref = (String) doc.getMetadata().get(DocumentMetadata.CONTENT_REF.value());
    byte[] frame = mediaStorage.fetch(ref);           // S3, CDN, wherever the pointer leads
}
```

::: warning
這裡牽涉到兩個模型，它們必須產生處於相同空間且寬度相同的向量：一個是您用來嵌入內容的模型，另一個是儲存庫自有的 `EmbeddingModel`，它會在 `similaritySearch` 內部對查詢進行嵌入運算。
Spring AI 的 `VertexAiMultimodalEmbeddingModel` 將文字和影像放置在一個 1408 維的空間中，但它實作的是 `DocumentEmbeddingModel` 而非 `EmbeddingModel`，因此若要在兩端皆使用它，意味著必須為儲存庫進行包裝。
如果改為綁定普通的文字模型，您的查詢將會完全偏離目標：如果寬度不同則會報錯，如果碰巧相符則會產生毫無意義的靜默結果。
:::

::: info
Redis 僅會傳回建立儲存庫時宣告的元資料欄位，因此必須宣告 `content_ref`，該指標才能在讀取後保留：`.metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))`。
這同樣適用於您作為篩選條件的任何欄位，例如上述的 `camera`。
在已有索引的儲存庫中新增欄位意味著必須重新建立索引。
:::

### 從向量儲存庫讀取 {#_reading_from_a_vector_store}

稍後，當使用者問題傳入 AI 模型時，會執行相似度搜尋以擷取相似的文件，然後將這些文件「填入」提示詞中，作為使用者問題的上下文。

對於唯讀操作，您可以使用 `VectorStore` 介面，也可以使用更具針對性的 `VectorStoreRetriever` 介面：

```java
@Autowired
VectorStoreRetriever retriever; // Could also use VectorStore here

String question = "<question from user>";
List<Document> similarDocuments = retriever.similaritySearch(question);

// Or with more specific search parameters
SearchRequest request = SearchRequest.builder()
    .query(question)
    .topK(5)                       // Return top 5 results
    .similarityThreshold(0.7)      // Only return results with similarity score >= 0.7
    .build();

List<Document> filteredDocuments = retriever.similaritySearch(request);
```

可以將其他選項傳遞給 `similaritySearch` 方法，以定義要擷取的文件數量以及相似度搜尋的閾值。

### 使用使用者提供的查詢嵌入向量進行搜尋 {#searching-with-precomputed-embeddings}

使用文字搜尋時，會使用儲存庫本身的 `EmbeddingModel` 對查詢進行嵌入處理。
如果您的應用程式自行計算其嵌入向量（例如因為向量是透過 `upsert` 寫入的），則可以用相同的方式對查詢進行嵌入運算，並使用向量進行搜尋：

```java
float[] queryEmbedding = myEmbeddingPipeline.embed(question);

SearchRequest request = SearchRequest.builder()
    .topK(5)
    .similarityThreshold(0.7)
    .filterExpression("tenant == 'acme'")
    .build();

List<Document> documents = retriever.similaritySearch(queryEmbedding, request);
```

該請求提供了除查詢以外的所有內容：`topK`、相似度閾值和篩選運算式。
其查詢文字（若有設定）將會被忽略。
儲存庫的 `EmbeddingModel` 永遠不會被使用，因此以 `upsert` 寫入並以此方式搜尋的應用程式無需能夠連線至該模型。

查詢嵌入向量必須來自相容的編碼器，且處於與被比對向量相同的嵌入空間中。
這通常是相同的模型，但某些提供商對文件和查詢會有不同的設定（例如為兩者分別提供不同的輸入類型），因此請使用專為查詢設計的設定。
當寬度碰巧相符時，來自不同嵌入空間的查詢向量不會被拒絕；搜尋只會傳回看起來合理但毫無意義的結果。
為您檢查的項目包括：向量不得為空或包含 `NaN` 或無限大值，且當儲存庫已知其維度時，其寬度必須與儲存庫的維度相符。

使用查詢嵌入向量進行搜尋與 `upsert` 一樣，是由各個儲存庫選擇性啟用的：預設實作會拋出 `UnsupportedOperationException`。
目前支援的儲存庫包括 pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j 和 Couchbase。

### 讀寫操作分離 {#_separation_of_read_and_write_operations}

使用獨立的介面可讓您清楚定義哪些組件需要寫入存取權限，哪些組件只需要讀取存取權限：

```java
// Write operations in a service that needs full access
@Service
class DocumentIndexer {
    private final VectorStore vectorStore;

    DocumentIndexer(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    public void indexDocuments(List<Document> documents) {
        vectorStore.add(documents);
    }
}

// Read-only operations in a service that only needs retrieval
@Service
class DocumentRetriever {
    private final VectorStoreRetriever retriever;

    DocumentRetriever(VectorStoreRetriever retriever) {
        this.retriever = retriever;
    }

    public List<Document> findSimilar(String query) {
        return retriever.similaritySearch(query);
    }
}
```

這種關注點分離的做法透過僅將變更操作的存取權限限制在確實需要它們的組件上，有助於建立更易於維護且更安全的應用程式。

## 使用 VectorStoreRetriever 執行擷取操作 {#_retrieval_operations_with_vectorstoreretriever}

`VectorStoreRetriever` 介面提供了向量儲存庫的唯讀檢視，僅公開相似度搜尋功能。
這遵循了最小權限原則，特別適用於僅需要擷取文件而無需修改底層資料的 RAG（檢索增強生成）應用程式。

### 使用 VectorStoreRetriever 的優點 {#_benefits_of_using_vectorstoreretriever}

1. ***關注點分離 (Separation of Concerns)***：明確區分讀取操作與寫入操作。
2. ***介面隔離 (Interface Segregation)***：僅需要擷取功能的客戶端不會暴露於變更方法之中。
3. ***函式介面 (Functional Interface)***：對於簡單的使用案例，可以使用 Lambda 運算式或方法參照來實作。
4. ***減少相依性 (Reduced Dependencies)***：僅需要執行搜尋的組件不需要依賴完整的 `VectorStore` 介面。

### 使用範例 {#_example_usage_2}

當您只需要執行相似度搜尋時，可以直接使用 `VectorStoreRetriever`：

```java
@Service
public class DocumentRetrievalService {

    private final VectorStoreRetriever retriever;

    public DocumentRetrievalService(VectorStoreRetriever retriever) {
        this.retriever = retriever;
    }

    public List<Document> findSimilarDocuments(String query) {
        return retriever.similaritySearch(query);
    }

    public List<Document> findSimilarDocumentsWithFilters(String query, String country) {
        SearchRequest request = SearchRequest.builder()
            .query(query)
            .topK(5)
            .filterExpression("country == '" + country + "'")
            .build();

        return retriever.similaritySearch(request);
    }
}
```

在此範例中，該服務僅相依於 `VectorStoreRetriever` 介面，清楚表明它僅執行擷取操作且不修改向量儲存庫。

### 與 RAG 應用程式整合 {#_integration_with_rag_applications}

`VectorStoreRetriever` 介面在 RAG 應用程式中特別有用，您需要擷取相關文件以為 AI 模型提供上下文：

```java
@Service
public class RagService {

    private final VectorStoreRetriever retriever;
    private final ChatModel chatModel;

    public RagService(VectorStoreRetriever retriever, ChatModel chatModel) {
        this.retriever = retriever;
        this.chatModel = chatModel;
    }

    public String generateResponse(String userQuery) {
        // Retrieve relevant documents
        List<Document> relevantDocs = retriever.similaritySearch(userQuery);

        // Extract content from documents to use as context
        String context = relevantDocs.stream()
            .map(Document::getText)
            .collect(Collectors.joining("\n\n"));

        // Generate response using the retrieved context
        String prompt = "Context information:\n" + context + "\n\nUser query: " + userQuery;
        return chatModel.call(prompt);
    }
}
```

此模式可在 RAG 應用程式中將擷取組件與生成組件清晰分離。

## 了解向量 {#_understanding_vectors}

[了解向量](./vectors.md)

## 本節內容 {#_in_this_section}

- [元資料篩選器](./filters.md)
- [批次處理與結構定義初始化](./batching.md)
- [刪除文件](./delete.md)
- [了解向量](./vectors.md)