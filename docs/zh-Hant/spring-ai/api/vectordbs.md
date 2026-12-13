---
title: "向量資料庫"
---

# 向量資料庫 {#_title}

向量資料庫是一種專門類型的資料庫，在 AI 應用程式中扮演著至關重要的角色。

在向量資料庫中，查詢方式與傳統的關聯式資料庫不同。
它們執行的不是完全比對，而是相似度搜尋。
當給定一個向量作為查詢時，向量資料庫會傳回與查詢向量「相似」的向量。
關於如何在概括層面上計算這種相似度的更多詳細資訊，請參閱[向量相似度](./vectordbs/understand-vectordbs.md#vectordbs-similarity)。

向量資料庫用於將你的資料與 AI 模型進行整合。
使用它們的第一步是將你的資料載入向量資料庫中。
接著，當需要將使用者查詢傳送給 AI 模型時，會先擷取一組相似的文件。
然後，這些文件會作為使用者問題的上下文，與使用者的查詢一起傳送給 AI 模型。
這項技術稱為[檢索增強生成（Retrieval Augmented Generation，簡稱 RAG）](../concepts.md#concept-rag)。

以下各節將介紹用於操作多種向量資料庫實作的 Spring AI 介面，以及一些高階的使用範例。

最後一節旨在揭示向量資料庫中相似度搜尋的底層方法。

## API 概觀 {#api-overview}

本節為 Spring AI 架構中的 `VectorStore` 介面及其相關類別的指南。

Spring AI 透過 `VectorStore` 介面及其唯讀對應項 `VectorStoreRetriever` 介面，提供了與向量資料庫互動的抽象化 API。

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

這個函式介面專為只需要從向量存放庫擷取文件、而不需要執行任何變更操作的使用案例而設計。它遵循最小權限原則，僅公開文件擷取所需的必要功能。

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

`VectorStore` 介面結合了讀取和寫入操作，允許你在向量資料庫中新增、刪除以及搜尋文件。
`add` 會替你計算向量嵌入，而 `upsert` 則會寫入你自己提供的嵌入；請參閱[寫入使用者提供的嵌入](#writing-precomputed-embeddings)。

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
它還包含以鍵值組形式存在的元資料，包括檔案名稱等詳細資訊。

插入向量資料庫後，文字內容會透過嵌入模型轉換為數值陣列，即 `float[]`，稱為向量嵌入（vector embeddings）。嵌入模型（例如 [Word2Vec](https://en.wikipedia.org/wiki/Word2vec)、[GLoVE](https://en.wikipedia.org/wiki/GloVe_(machine_learning)) 和 [BERT](https://en.wikipedia.org/wiki/BERT_(language_model))，或 OpenAI 的 `text-embedding-ada-002`）用於將單字、句子或段落轉換為這些向量嵌入。

向量資料庫的角色是儲存這些嵌入並促進其相似度搜尋。它本身並不產生嵌入。若要建立向量嵌入，應使用 `EmbeddingModel`。

介面中的 `similaritySearch` 方法允許擷取與給定查詢字串相似的文件。可以使用以下參數對這些方法進行微調：

- `k`：指定要傳回的相似文件最大數量的整數。這通常被稱為「top K」搜尋或「K 最近鄰」（KNN）。
- `threshold`：介於 0 到 1 之間的 double 值，數值越接近 1 表示相似度越高。預設情況下，例如若將閾值設為 0.75，則僅會傳回相似度高於該值的文件。
- `Filter.Expression`：用於傳入流式 DSL（領域特定語言）運算式的類別，其功能類似於 SQL 中的「where」子句，但它僅適用於 `Document` 的元資料鍵值組。
- `filterExpression`：基於 ANTLR4 的外部 DSL，接受字串形式的篩選運算式。例如，對於 country、year 和 `isActive` 等元資料鍵，你可以使用如下運算式：`country == 'UK' && year >= 2020 && isActive == true.`。

有關 `Filter.Expression` 的更多資訊，請參閱[元資料篩選器](#metadata-filters)一節。

## 架構初始化 {#_schema_initialization}

某些向量存放庫要求在使用前先初始化其後端架構（schema）。
預設情況下系統不會替你初始化。
你必須主動啟用，方法是為相應的建構函式引數傳入 `boolean` 值，或者若使用 Spring Boot，則在 `application.properties` 或 `application.yml` 中將相應的 `initialize-schema` 屬性設定為 `true`。
請查看你所使用的向量存放庫文件以獲取具體的屬性名稱。

## 批次處理策略 {#_batching_strategy}

在使用向量存放庫時，通常需要嵌入大量文件。
雖然單次呼叫同時嵌入所有文件看似簡單直接，但這種方法可能會引發問題。
嵌入模型將文字處理為 Token，並且有最大 Token 限制，這通常稱為上下文視窗大小。
此限制約束了在單個嵌入請求中可處理的文字量。
嘗試在一次呼叫中嵌入過多的 Token 可能會導致錯誤或嵌入被截斷。

為了解決這個 Token 限制問題，Spring AI 實作了批次處理策略。
此方法將大型文件集分解為適合嵌入模型最大上下文視窗的較小批次。
批次處理不僅解決了 Token 限制問題，還能提高效能並更有效地利用 API 速率限制。

Spring AI 透過 `BatchingStrategy` 介面提供此功能，該介面允許根據文件的 Token 數量分批處理文件。

核心 `BatchingStrategy` 介面定義如下：

```java
public interface BatchingStrategy {
    List<List<Document>> batch(List<Document> documents);
}
```

該介面定義了一個單一方法 `batch`，它接受一個文件清單並傳回一個文件批次清單。

### 預設實作 {#_default_implementation}

Spring AI 提供了一個名為 `TokenCountBatchingStrategy` 的預設實作。
此策略根據文件的 Token 數量對文件進行批次處理，確保每個批次不超過計算出的最大輸入 Token 數。

`TokenCountBatchingStrategy` 的主要特點：

1. 使用 [OpenAI 的最大輸入 Token 數](https://platform.openai.com/docs/guides/embeddings/embedding-models)（8191）作為預設上限。
2. 納入保留百分比（預設 10%），為潛在的額外開銷提供緩衝。
3. 實際最大輸入 Token 數的計算方式為：`actualMaxInputTokenCount = originalMaxInputTokenCount * (1 - RESERVE_PERCENTAGE)`

該策略會估算每個文件的 Token 數，在不超過最大輸入 Token 數的前提下將它們分組為批次，並在單個文件超過此限制時擲出例外。

你也可以自訂 `TokenCountBatchingStrategy` 以更好地滿足你的特定需求。這可以透過在 Spring Boot 的 `@Configuration` 類別中建立帶有自訂參數的新執行個體來完成。

以下是如何建立自訂 `TokenCountBatchingStrategy` Bean 的範例：

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customTokenCountBatchingStrategy() {
        return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,  // 指定編碼類型
            8000,                      // 設定最大輸入 Token 數
            0.1                        // 設定保留百分比
        );
    }
}
```

在此設定中：

1. `EncodingType.CL100K_BASE`：指定用於權杖化（tokenization）的編碼類型。`JTokkitTokenCountEstimator` 使用此編碼類型來準確估算 Token 數量。
2. `8000`：設定最大輸入 Token 數。此值應小於或等於嵌入模型的最大上下文視窗大小。
3. `0.1`：設定保留百分比。從最大輸入 Token 數中保留的 Token 百分比。這為處理過程中潛在的 Token 數增加提供了緩衝。

預設情況下，此建構函式使用 `Document.DEFAULT_CONTENT_FORMATTER` 進行內容格式化，並使用 `MetadataMode.NONE` 進行元資料處理。如果需要自訂這些參數，可以使用帶有額外參數的完整建構函式。

定義完成後，此自訂 `TokenCountBatchingStrategy` Bean 將自動被應用程式中的 `EmbeddingModel` 實作所使用，並取代預設策略。

`TokenCountBatchingStrategy` 內部使用 `TokenCountEstimator`（具體而言是 `JTokkitTokenCountEstimator`）來計算 Token 數量以實現高效批次處理。這確保了基於指定編碼類型的準確 Token 估算。

此外，`TokenCountBatchingStrategy` 提供了極大的靈活性，允許你傳入自訂的 `TokenCountEstimator` 介面實作。此功能使你能夠使用針對特定需求量身打造的自訂 Token 計數策略。例如：

```java
TokenCountEstimator customEstimator = new YourCustomTokenCountEstimator();
TokenCountBatchingStrategy strategy = new TokenCountBatchingStrategy(
		this.customEstimator,
    8000,  // maxInputTokenCount
    0.1,   // reservePercentage
    Document.DEFAULT_CONTENT_FORMATTER,
    MetadataMode.NONE
);
```

### 使用自動截斷 {#_working_with_auto_truncation}

某些嵌入模型（例如 Vertex AI 文字嵌入）支援 `auto_truncate` 功能。啟用後，模型會靜默截斷超過最大長度的文字輸入並繼續處理；停用時，它會針對過大的輸入擲出明確的錯誤。

將自動截斷與批次處理策略結合使用時，必須為批次處理策略配置遠高於模型實際最大值的輸入 Token 數。這可防止批次處理策略針對大型文件擲出例外，從而允許嵌入模型在內部處理截斷。

#### 自動截斷配置 {#_configuration_for_auto_truncation}

啟用自動截斷時，請將批次處理策略的最大輸入 Token 數設定為遠高於模型的實際限制。這可以防止批次處理策略對大型文件擲出例外，從而允許嵌入模型在內部處理截斷。

以下是在 Vertex AI 中使用自動截斷和自訂 `BatchingStrategy` 並在 PgVectorStore 中使用它們的配置範例：

```java
@Configuration
public class AutoTruncationEmbeddingConfig {

    @Bean
    public VertexAiTextEmbeddingModel vertexAiEmbeddingModel(
            VertexAiEmbeddingConnectionDetails connectionDetails) {

        VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
                .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
                .autoTruncate(true)  // 啟用自動截斷
                .build();

        return new VertexAiTextEmbeddingModel(connectionDetails, options);
    }

    @Bean
    public BatchingStrategy batchingStrategy() {
        // 僅在嵌入模型啟用了自動截斷時才使用高 Token 限制。
        // 設定遠高於模型實際支援的 Token 數
        //（例如，當 Vertex AI 僅支援最多 20,000 時，設定為 132,900）
        return new TokenCountBatchingStrategy(
                EncodingType.CL100K_BASE,
                132900,  // 人為調高的限制
                0.1      // 10% 保留
        );
    }

    @Bean
    public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel, BatchingStrategy batchingStrategy) {
        return PgVectorStore.builder(jdbcTemplate, embeddingModel)
            // 此處省略其他屬性
            .build();
    }
}
```

在此設定中：

1. 嵌入模型啟用了自動截斷，使其能夠順暢地處理超長輸入。
2. 批次處理策略使用了人為設定的高 Token 限制（132,900），該限制遠大於實際的模型限制（20,000）。
3. 向量存放庫使用已配置的嵌入模型和自訂的 `BatchingStrategy` Bean。

#### 運作原理 {#_why_this_works}

這種方法之所以有效，是因為：

1. `TokenCountBatchingStrategy` 會檢查是否有任何單一文件超過了設定的最大值，如果超過則會擲出 `IllegalArgumentException`。
2. 透過在批次處理策略中設定非常高的限制，我們確保了此檢查永遠不會失敗。
3. 超過模型限制的文件或批次會被靜默截斷，並由嵌入模型的自動截斷功能進行處理。

#### 最佳實務 {#_best_practices}

使用自動截斷時：

- 將批次處理策略的最大輸入 Token 數設定為至少比模型實際限制大 5-10 倍，以避免批次處理策略過早引發例外。
- 監控日誌以查找來自嵌入模型的截斷警告（請注意：並非所有模型都會記錄截斷事件）。
- 考量靜默截斷對嵌入品質的影響。
- 使用範例文件進行測試，確保截斷後的嵌入仍符合你的需求。
- 為後續維護人員記錄此配置，因為這屬於非標準配置。

::: danger
雖然自動截斷可以防止錯誤，但它可能會導致嵌入不完整。長文件結尾處的重要資訊可能會遺失。如果你的應用程式要求嵌入所有內容，請在嵌入前將文件分割成較小的區塊。
:::

#### Spring Boot 自動配置 {#_spring_boot_auto_configuration}

如果你正在使用 Spring Boot 自動配置，則必須提供一個自訂的 `BatchingStrategy` Bean 來覆寫 Spring AI 隨附的預設 Bean：

```java
@Bean
public BatchingStrategy customBatchingStrategy() {
    // 此 Bean 將覆寫預設的 BatchingStrategy
    return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,
            132900,  // 遠高於模型的實際限制
            0.1
    );
}
```

應用程式上下文中存在此 Bean 將自動取代所有向量存放庫使用的預設批次處理策略。

### 自訂實作 {#_custom_implementation}

雖然 `TokenCountBatchingStrategy` 提供了強大的預設實作，但你可以自訂批次處理策略以符合特定需求。
這可以透過 Spring Boot 的自動配置來完成。

若要自訂批次處理策略，請在 Spring Boot 應用程式中定義一個 `BatchingStrategy` Bean：

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customBatchingStrategy() {
        return new CustomBatchingStrategy();
    }
}
```

然後，應用程式中的 `EmbeddingModel` 實作將自動使用此自訂 `BatchingStrategy`。

::: info
Spring AI 支援的向量存放庫已配置為使用預設的 `TokenCountBatchingStrategy`。
:::

## VectorStore 實作 {#_vectorstore_implementations}

以下是 `VectorStore` 介面的可用實作：

- [Azure Vector Search](./vectordbs/azure.md) - [Azure](https://learn.microsoft.com/en-us/azure/search/vector-search-overview) 向量存放庫。
- [Apache Cassandra](./vectordbs/apache-cassandra.md) - [Apache Cassandra](https://cassandra.apache.org/doc/latest/cassandra/vector-search/overview.html) 向量存放庫。
- [Chroma Vector Store](./vectordbs/chroma.md) - [Chroma](https://www.trychroma.com/) 向量存放庫。
- [Elasticsearch Vector Store](./vectordbs/elasticsearch.md) - [Elasticsearch](https://www.elastic.co/) 向量存放庫。
- [GemFire Vector Store](./vectordbs/gemfire.md) - [GemFire](https://tanzu.vmware.com/content/blog/vmware-gemfire-vector-database-extension) 向量存放庫。
- [MariaDB Vector Store](./vectordbs/mariadb.md) - [MariaDB](https://mariadb.com/) 向量存放庫。
- [Milvus Vector Store](./vectordbs/milvus.md) - [Milvus](https://milvus.io/) 向量存放庫。
- [MongoDB Atlas Vector Store](./vectordbs/mongodb.md) - [MongoDB Atlas](https://www.mongodb.com/atlas/database) 向量存放庫。
- [Neo4j Vector Store](./vectordbs/neo4j.md) - [Neo4j](https://neo4j.com/) 向量存放庫。
- [OpenSearch Vector Store](./vectordbs/opensearch.md) - [OpenSearch](https://opensearch.org/platform/search/vector-database.html) 向量存放庫。
- [Oracle Vector Store](./vectordbs/oracle.md) - [Oracle Database](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 向量存放庫。
- [PgVector Store](./vectordbs/pgvector.md) - [PostgreSQL/PGVector](https://github.com/pgvector/pgvector) 向量存放庫。
- [Pinecone Vector Store](./vectordbs/pinecone.md) - [Pinecone](https://www.pinecone.io/) 向量存放庫。
- [Qdrant Vector Store](./vectordbs/qdrant.md) - [Qdrant](https://www.qdrant.tech/) 向量存放庫。
- [Redis Vector Store](./vectordbs/redis.md) - [Redis](https://redis.io/) 向量存放庫。
- [Typesense Vector Store](./vectordbs/typesense.md) - [Typesense](https://typesense.org/docs/0.24.0/api/vector-search.html) 向量存放庫。
- [Weaviate Vector Store](./vectordbs/weaviate.md) - [Weaviate](https://weaviate.io/) 向量存放庫。
- [S3 Vector Store](./vectordbs/s3-vector-store.md) - [AWS S3](https://aws.amazon.com/s3/features/vectors/) 向量存放庫。
- [SimpleVectorStore](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-vector-store/src/main/java/org/springframework/ai/vectorstore/SimpleVectorStore.java) - 向量儲存的簡易實作，僅適用於測試目的。

::: info
Azure Cosmos DB 向量存放庫支援以外部模組形式提供，由 Azure Cosmos DB 團隊維護。
更多資訊請參閱 [azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html)。
:::

::: warning
`SimpleVectorStore` 實作並非為生產環境所設計，僅應用於測試或示範目的。
:::

未來的版本中可能會支援更多實作。

如果你有需要 Spring AI 支援的向量資料庫，請在 GitHub 上提出 issue，或者更好的是，提交帶有實作的 pull request。

有關每個 `VectorStore` 實作的資訊可以在本章的子章節中找到。

## 使用範例 {#_example_usage}

若要為向量資料庫計算嵌入，你需要選擇一個與所使用的高階 AI 模型相匹配的嵌入模型。

例如，對於 OpenAI 的 ChatGPT，我們使用 `OpenAiEmbeddingModel` 以及名為 `text-embedding-ada-002` 的模型。

Spring Boot Starter 針對 OpenAI 的自動配置使得 `EmbeddingModel` 的實作可以在 Spring 應用程式上下文中用於相依注入。

### 寫入向量存放庫 {#_writing_to_a_vector_store}

將資料載入向量存放庫的常規用法通常類似於批次作業：首先將資料載入 Spring AI 的 `Document` 類別中，然後呼叫 `VectorStore` 介面上的 `add` 方法。

給定一個代表 JSON 檔案的 `String` 來源檔案參照（其中包含我們要載入向量資料庫的資料），我們使用 Spring AI 的 `JsonReader` 載入 JSON 中的特定欄位，它會將這些欄位分割成小區塊，然後將這些小區塊傳遞給向量存放庫實作。
`VectorStore` 實作會計算嵌入並將 JSON 和嵌入儲存在向量資料庫中：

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

`add` 會替你計算嵌入。
如果你已經擁有向量，請改用 `upsert` 按原樣寫入；請參閱[寫入使用者提供的嵌入](#writing-precomputed-embeddings)。

### 寫入使用者提供的嵌入 {#writing-precomputed-embeddings}

`add` 會在存放庫內部使用該存放庫的嵌入模型為每個文件計算嵌入。
有時你已經擁有向量，並希望直接寫入而不重新嵌入任何內容：例如某個提供者的批次 API 在夜間以半價計算了它們、另一個團隊負責嵌入管線，或者你正在從一個同時匯出文字和向量的系統中遷移。
針對這些情況，`VectorStore` 介面提供了 `upsert`，它接受成對組合在 `EmbeddedDocument` 中的文件及其向量，且本身絕不會嵌入任何內容：

```java
public record EmbeddedDocument(Document document, float[] embedding) {
}
```

顧名思義，`upsert` 會依 ID 進行取代：再次寫入相同的 ID 將覆寫現有資料列，而不是新增重複項。
這使得使用穩定 ID 進行重新執行變得安全，這對於可能在失敗後重試的攝取作業非常有用。

```java
@Autowired
VectorStore vectorStore;

// 你在其他地方計算好的向量
float[] embedding = ...;
Document document = new Document("8f14e45f-ceea-467a-9a3e-5b1c2d6f7a90", "some text",
        Map.of("source", "manual"));

this.vectorStore.upsert(List.of(new EmbeddedDocument(document, embedding)));
```

::: info
某些存放庫會對文件 ID 進行限制。
Qdrant 要求使用 UUID，而 `PgVectorStore` 除非你配置了 `idType`，否則會將 ID 儲存在 UUID 欄位中，因此任意字串在這些存放庫上都會失敗。
從你自己的金鑰衍生出 UUID（例如 `UUID.nameUUIDFromBytes(key.getBytes(UTF_8))`）可以使 ID 在多次執行之間保持穩定，從而使重新執行時會取代該列而不是新增第二列。
:::

若要透過 `upsert` 寫入純文字，請先對其進行嵌入並傳入結果：

```java
@Autowired
EmbeddingModel embeddingModel;

float[] vector = this.embeddingModel.embed(document);
this.vectorStore.upsert(List.of(new EmbeddedDocument(document, vector)));
```

`upsert` 是由各存放庫自由選擇啟用的功能：預設實作會擲出 `UnsupportedOperationException`，因此存放庫只有在實作該功能後才支援它。
它適用於 pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j 和 Couchbase，未來還會支援更多存放庫。
繼承 `AbstractObservationVectorStore` 的自訂存放庫可透過實作 `doUpsert` 並覆寫 `supportsUpsert()` 傳回 `true` 來啟用；對於使用查詢嵌入進行搜尋，對應的方法配對是 `doSimilaritySearch(float[], SearchRequest)` 和 `supportsQueryEmbeddingSearch()`。
`EmbeddedDocument` 會拒絕為空、包含 `NaN` 或無窮大的向量，當向量來自不受你控制的管線時，這一點值得注意：否則 `NaN` 會破壞距離計算而不是報錯失敗。
某些存放庫會針對餘弦相似度對向量進行正規化（Redis 和 Qdrant 也在其中），因此存放庫所保留的向量長度可能與你寫入的長度不同，但方向保持一致。
搜尋不受影響，但請不要依賴從存放庫的原生用戶端讀取回完全相同的原始向量。
當存放庫知道其索引維度時，它會在寫入任何內容之前比對批次中的每個向量，因此大小錯誤的向量會提早報錯（fail fast），無法進行部分寫入。
存放庫會從你配置的 `dimensions` 值推算出該維度，或者從現有索引、資料表或集合中讀取該維度。
它只有在必須自行建立索引時才會向嵌入模型詢問維度大小，而絕不會針對已存在的索引去比對向量，因為模型的維度大小並不能代表現有索引的維度大小。
因此，僅對現有索引執行 upsert 或配置了 `dimensions` 的應用程式絕不會聯絡嵌入模型，也不需要能夠連線至該模型。
如果無法確定維度（例如因為目前無法讀取索引），則檢查會交由資料庫處理，資料庫會拒絕該向量並傳回自己的錯誤。
存放庫會在下一次呼叫時再次嘗試讀取維度。
宣告為普通 `vector`（未指定大小）的 pgvector 欄位接受任何維度，因此那裡也不會進行任何檢查。
Redis 無法將檢查交由資料庫處理：它會毫無怨言地儲存大小錯誤的向量，但再也無法找到它，因此 `RedisVectorStore` 會直接拒絕寫入。
一旦知道維度，存放庫就會記住它，因此在以不同維度重建索引後，請建立新的存放庫執行個體。

由於向量來自存放庫外部，因此將它們與索引對齊是你的責任。
必須在以下三點保持一致，且系統只會替你檢查第一點：

- **維度（Width）**

  你的嵌入模型決定了維度大小，並且索引必須使用相同的維度建立，例如在存放庫建構器上設定 `dimensions(1024)`，或使用其映射標明為 1024 的預先建立索引。
  不符的情況將在第一次寫入時失敗。

- **向量空間（Vector space）**

  沒有任何機制會記錄是哪個模型產生了某個資料列，因此由某個模型寫入並使用來自不同嵌入空間的模型搜尋的向量，傳回的結果看起來合情合理但毫無意義，且全程不會出現任何錯誤。
  將模型名稱和版本寫入元資料不需要任何成本，並且可以告訴後續讀取者某個資料列實際包含的內容。

- **查詢端（The query side）**

  使用查詢文字呼叫 `similaritySearch` 會使用存放庫本身的 `EmbeddingModel` 嵌入查詢，因此該模型產生的向量必須與你 upsert 的向量位於相同的空間並具有相同的維度。
  若要將存放庫的模型排除在外，請使用相同的模型自行嵌入查詢並使用向量進行搜尋；請參閱[使用使用者提供的查詢嵌入進行搜尋](#searching-with-precomputed-embeddings)。

### 為非文字或超大內容建立索引 {#_indexing_non_text_or_oversized_content}

對於文字，存放庫會將文件及其向量一起保存在同一資料列中：搜尋依向量進行配對並傳回文字。
多模態模型打破了這個假設。它為圖像、視訊片段或音訊剪輯提供了可搜尋的向量，但內容本身存儲在 S3、CDN 或資料庫中，並且沒有文字可以放入資料列中。
這同樣適用於對於資料列來說過於龐大的文字，例如已將區塊建立索引的整篇文章。

此時資料列會保留除內容之外的所有內容：ID、元資料、向量以及指向內容所在位置的指標。
指標儲存在元資料中的 `DocumentMetadata.CONTENT_REF` 下，存放庫絕不會對其進行解釋：它是一個 S3 URI、CDN URL 或資料庫索引鍵，僅由你的應用程式進行解析。
這樣的資料列是透過 `upsert` 寫入的，因為你自己提供了來自多模態模型的向量：

```java
byte[] frame = ...;                                 // 影像/視訊/音訊位元組
float[] embedding = multimodalModel.embed(frame);   // 你的多模態模型

String key = "video-42/frame-4711";

Document reference = Document.builder()
    // 穩定且符合 UUID 格式，因此重新執行會取代此資料列
    .id(UUID.nameUUIDFromBytes(key.getBytes(UTF_8)).toString())
    .text("")                                       // 空：內容存儲在別處
    .metadata(DocumentMetadata.CONTENT_REF.value(), "s3://media/video-42.mp4#t=4711")
    .metadata("camera", "north-gate")               // 仍像任何資料列一樣可供篩選
    .build();

this.vectorStore.upsert(List.of(new EmbeddedDocument(reference, embedding)));
```

::: info
空白文字是使文件有效的要素；它不是內容。攜帶 `CONTENT_REF` 的文件即使 `isText()` 回報為 true，它也是一個參照列。`upsert` 出於這個原因要求必須有文字：沒有任何存放庫可以保存不帶文字的資料列，因此媒體文件會被直接拒絕，而不是僅部分寫入。
:::

該指標是一個普通的元資料項目。
架構中沒有任何內容會讀取或驗證它，因此保持其非空取決於你。
仍然擁有自己真實文字的資料列可以使用 `add` 寫入，這也是摘要或區塊保留指向整篇文章的指標的方式：

```java
Document chunk = Document.builder()
    .text(chunkText)                                                  // 真實文字，因此 add 可以對其進行嵌入
    .metadata(DocumentMetadata.CONTENT_REF.value(), "articles/1042")  // 完整文章所在的位置
    .build();

this.vectorStore.add(List.of(chunk));
```

只有文字為空的資料列才必須透過 `upsert` 處理，因為 `add` 會對文字進行嵌入，而此時沒有任何內容可供嵌入。

搜尋操作維持不變。`similaritySearch` 與向量進行配對並一如既往地傳回 `Document`，針對這些資料列，呼叫方會順著指標獲取內容：

```java
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder()
    .query("a truck at the north gate after dark")   // 由相同的多模態模型嵌入
    .filterExpression("camera == 'north-gate'")
    .build());

for (Document doc : results) {
    String ref = (String) doc.getMetadata().get(DocumentMetadata.CONTENT_REF.value());
    byte[] frame = mediaStorage.fetch(ref);           // S3、CDN 或指標所指向的任何地方
}
```

::: warning
此處涉及兩個模型，它們必須產生處於相同空間且具有相同維度的向量：一個是你用來嵌入內容的模型，另一個是存放庫本身的 `EmbeddingModel`，它在 `similaritySearch` 內部對查詢進行嵌入。
Spring AI 的 `VertexAiMultimodalEmbeddingModel` 將文字和圖像放置在一個 1408 維度的空間中，但它實作的是 `DocumentEmbeddingModel` 而非 `EmbeddingModel`，因此在兩端都使用它意味著需要為存放庫對其進行封裝。
如果改為連接普通的文字模型，你的查詢將會落入完全不同的地方：如果維度不同則會報錯；如果它們剛好相符，則會產生靜默且毫無意義的結果。
:::

::: info
Redis 僅傳回建立存放庫時宣告的元資料欄位，因此必須宣告 `content_ref` 才能使指標在讀取後保留：`.metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))`。
你所篩選的任何欄位也是如此，例如上面的 `camera`。
將欄位新增到已有索引的存放庫意味著必須重建索引。
:::

### 從向量存放庫讀取 {#_reading_from_a_vector_store}

隨後，當使用者問題傳入 AI 模型時，系統會進行相似度搜尋以擷取相似文件，然後將這些文件作為使用者問題的上下文「填充（stuffed）」到提示詞中。

對於唯讀操作，你可以使用 `VectorStore` 介面或更專注的 `VectorStoreRetriever` 介面：

```java
@Autowired
VectorStoreRetriever retriever; // 此處也可以使用 VectorStore

String question = "<來自使用者的問題>";
List<Document> similarDocuments = retriever.similaritySearch(question);

// 或者使用更具體的搜尋參數
SearchRequest request = SearchRequest.builder()
    .query(question)
    .topK(5)                       // 傳回前 5 筆結果
    .similarityThreshold(0.7)      // 僅傳回相似度分數 >= 0.7 的結果
    .build();

List<Document> filteredDocuments = retriever.similaritySearch(request);
```

可以將其他選項傳遞給 `similaritySearch` 方法，以定義要擷取的文件數量以及相似度搜尋的閾值。

### 使用使用者提供的查詢嵌入進行搜尋 {#searching-with-precomputed-embeddings}

使用文字搜尋時，會使用存放庫本身的 `EmbeddingModel` 對查詢進行嵌入。
如果你的應用程式自行計算其嵌入（例如因為向量是透過 `upsert` 寫入的），它可以用相同的方式對查詢進行嵌入並使用向量進行搜尋：

```java
float[] queryEmbedding = myEmbeddingPipeline.embed(question);

SearchRequest request = SearchRequest.builder()
    .topK(5)
    .similarityThreshold(0.7)
    .filterExpression("tenant == 'acme'")
    .build();

List<Document> documents = retriever.similaritySearch(queryEmbedding, request);
```

該請求提供了除查詢之外的所有內容：`topK`、相似度閾值和篩選運算式。
其查詢文字（如果設定）將被忽略。
存放庫的 `EmbeddingModel` 絕不會被使用，因此透過 `upsert` 寫入並以此方式搜尋的應用程式不需要能夠連線至該模型。

查詢嵌入必須來自同一個嵌入空間中相容的編碼器，該空間與其進行比對的向量空間相同。
這通常是同一個模型，但某些提供者對文件和查詢期望不同的設定（例如為兩者提供單獨的輸入類型），因此請使用專門用於查詢的設定。
來自不同嵌入空間的查詢向量在維度剛好相符時不會被拒絕；搜尋只會傳回看似合理但毫無意義的結果。
系統替你進行的檢查包括：向量不得為空或包含 `NaN` 或無窮大，並且當存放庫知道維度時，其維度必須與存放庫相符。

使用查詢嵌入進行搜尋與 `upsert` 一樣是各存放庫自由選擇啟用的：預設實作會擲出 `UnsupportedOperationException`。
它適用於 pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j 和 Couchbase。

### 讀寫操作分離 {#_separation_of_read_and_write_operations}

使用獨立的介面可以讓你明確定義哪些組件需要寫入存取權限，哪些僅需要讀取存取權限：

```java
// 在需要完整存取權限的服務中進行寫入操作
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

// 在僅需要擷取的服務中進行唯讀操作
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

這種職責分離將變更操作的存取權限僅限制給真正需要它們的組件，有助於建立更易於維護且更安全的應用程式。

## 使用 VectorStoreRetriever 進行擷取操作 {#_retrieval_operations_with_vectorstoreretriever}

`VectorStoreRetriever` 介面提供了向量存放庫的唯讀檢視，僅公開相似度搜尋功能。這遵循最小權限原則，在僅需要擷取文件而無需修改底層資料的 RAG（檢索增強生成）應用程式中特別有用。

### 使用 VectorStoreRetriever 的優點 {#_benefits_of_using_vectorstoreretriever}

1. ***職責分離***：明確區分讀取操作與寫入操作。
2. ***介面隔離***：僅需要擷取功能的用戶端不會接觸到變更方法。
3. ***函式介面***：對於簡單的使用案例，可以使用 Lambda 運算式或方法參照來實作。
4. ***減少依賴性***：僅需要執行搜尋的組件不需要依賴完整的 `VectorStore` 介面。

### 使用範例 {#_example_usage_2}

當你只需要執行相似度搜尋時，可以直接使用 `VectorStoreRetriever`：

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

在此範例中，該服務僅依賴 `VectorStoreRetriever` 介面，這明確表明它僅執行擷取操作，不會修改向量存放庫。

### 與 RAG 應用程式整合 {#_integration_with_rag_applications}

`VectorStoreRetriever` 介面在 RAG 應用程式中特別有用，你需要擷取相關文件以提供 AI 模型的上下文：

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
        // 擷取相關文件
        List<Document> relevantDocs = retriever.similaritySearch(userQuery);

        // 從文件中擷取內容以作為上下文
        String context = relevantDocs.stream()
            .map(Document::getContent)
            .collect(Collectors.joining("\n\n"));

        // 使用擷取的上下文生成回應
        String prompt = "Context information:\n" + context + "\n\nUser query: " + userQuery;
        return chatModel.generate(prompt);
    }
}
```

此模式允許在 RAG 應用程式中乾淨俐落地分離擷取組件與生成組件。

## 元資料篩選器 {#metadata-filters}

本節介紹可用於查詢結果的多種篩選器。

### 篩選字串 {#_filter_string}

你可以將類似 SQL 的篩選運算式作為 `String` 傳遞給 `similaritySearch` 的其中一個多載方法。

請考慮以下範例：

- `"country == 'BG'"`
- `"genre == 'drama' && year >= 2020"`
- `"genre in ['comedy', 'documentary', 'drama']"`

### Filter.Expression {#_filter_expression}

你可以使用公開流式 API 的 `FilterExpressionBuilder` 來建立 `Filter.Expression` 的執行個體。
簡單範例如下：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();
Expression expression = this.b.eq("country", "BG").build();
```

你可以使用以下運算子建立複雜的運算式：

```text
EQUALS: '=='
MINUS : '-'
PLUS: '+'
GT: '>'
GE: '>='
LT: '<'
LE: '<='
NE: '!='
```

你可以使用以下運算子結合運算式：

```text
AND: 'AND' | 'and' | '&&';
OR: 'OR' | 'or' | '||';
```

請考慮以下範例：

```java
Expression exp = b.and(b.eq("genre", "drama"), b.gte("year", 2020)).build();
```

你也可以使用以下運算子：

```text
IN: 'IN' | 'in';
NIN: 'NIN' | 'nin';
NOT: 'NOT' | 'not';
```

請考慮以下範例：

```java
Expression exp = b.and(b.in("genre", "drama", "documentary"), b.not(b.lt("year", 2020))).build();
```

你也可以使用以下運算子：

```text
IS: 'IS' | 'is';
NULL: 'NULL' | 'null';
NOT NULL: 'NOT NULL' | 'not null';
```

請考慮以下範例：

```java
Expression exp = b.and(b.isNull("year")).build();
Expression exp = b.and(b.isNotNull("year")).build();
```

::: info
`IS NULL` 和 `IS NOT NULL` 尚未在所有向量存放庫中實作。
:::

### 分割共用索引 {#_partitioning_a_shared_index}

單個向量存放庫通常由多個邏輯文件群組共用——例如一個索引保存多個客戶、專案或知識庫的內容。
`VectorStore` 在整個索引上執行，並根據相似度以及你提供的篩選器傳回或移除文件，因此篩選運算式就是用來選取你想操作的群組。

該方法是在寫入文件時為每個文件標記識別其群組的元資料，然後在搜尋和刪除時套用相符的篩選器：

```java
// 寫入時，記錄文件所屬的群組。
Document document = new Document(content, Map.of("group", groupId));
vectorStore.add(List.of(document));

// 搜尋時，選取來自該群組的文件。
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query(query)
    .filterExpression("group == '" + groupId + "'")
    .build());

// 依篩選器刪除時，鎖定相同的群組。
Filter.Expression scoped = new FilterExpressionBuilder().eq("group", groupId).build();
vectorStore.delete(scoped);
```

幾項實務做法可以讓群組保持乾淨俐落的分離：

- 在寫入時將識別元資料新增到每個文件中，以便日後始終可用於篩選。
- 在搜尋和刪除時一致地套用相應的篩選器，使操作僅影響預期的群組。

## 從向量存放庫刪除文件 {#_deleting_documents_from_vector_store}

Vector Store 介面提供了多種刪除文件的方法，允許你透過特定的文件 ID 或使用篩選運算式來移除資料。

### 依文件 ID 刪除 {#_delete_by_document_ids}

刪除文件最簡單的方法是提供文件 ID 清單：

```java
void delete(List<String> idList);
```

此方法會移除其 ID 與所提供清單中的 ID 相符的所有文件。
如果清單中的任何 ID 在存放庫中不存在，它將被忽略。

**使用範例**

```java
// 建立並新增文件
Document document = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(document));

// 依 ID 刪除文件
vectorStore.delete(List.of(document.getId()));
```

### 依篩選運算式刪除 {#_delete_by_filter_expression}

對於更複雜的刪除條件，可以使用篩選運算式：

```java
void delete(Filter.Expression filterExpression);
```

此方法接受一個 `Filter.Expression` 物件，該物件定義了應刪除哪些文件的條件。
當你需要根據文件的元資料屬性刪除文件時，它特別有用。

**使用範例**

```java
// 建立具有不同元資料的測試文件
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));

// 將文件新增至存放庫
vectorStore.add(List.of(bgDocument, nlDocument));

// 使用篩選運算式刪除來自保加利亞的文件
Filter.Expression filterExpression = new Filter.Expression(
    Filter.ExpressionType.EQ,
    new Filter.Key("country"),
    new Filter.Value("Bulgaria")
);
vectorStore.delete(filterExpression);

// 透過搜尋驗證刪除結果
SearchRequest request = SearchRequest.builder()
    .query("World")
    .filterExpression("country == 'Bulgaria'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 由於保加利亞的文件已被刪除，結果將為空
```

### 依字串篩選運算式刪除 {#_delete_by_string_filter_expression}

為了方便起見，你也可以使用基於字串的篩選運算式來刪除文件：

```java
void delete(String filterExpression);
```

此方法在內部將提供的字串篩選器轉換為 `Filter.Expression` 物件。
當你擁有字串格式的篩選條件時，它非常有用。

**使用範例**

```java
// 建立並新增文件
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(bgDocument, nlDocument));

// 使用字串篩選器刪除保加利亞的文件
vectorStore.delete("country == 'Bulgaria'");

// 驗證剩餘的文件
SearchRequest request = SearchRequest.builder()
    .query("World")
    .topK(5)
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 結果將僅包含荷蘭的文件
```

### 呼叫刪除 API 時的錯誤處理 {#_error_handling_when_calling_the_delete_api}

所有刪除方法在發生錯誤時都可能擲出例外：

最佳實務是將刪除操作包裹在 try-catch 區塊中：

**使用範例**

```java
try {
    vectorStore.delete("country == 'Bulgaria'");
}
catch (Exception  e) {
    logger.error("Invalid filter expression", e);
}
```

### 文件版本控制使用案例 {#_document_versioning_use_case}

常見的情境是管理文件版本，此時你需要上傳文件的新版本並同時移除舊版本。以下是如何使用篩選運算式處理此情況的範例：

**使用範例**

```java
// 建立帶有版本元資料的初始文件 (v1)
Document documentV1 = new Document(
    "AI and Machine Learning Best Practices",
    Map.of(
        "docId", "AIML-001",
        "version", "1.0",
        "lastUpdated", "2024-01-01"
    )
);

// 將 v1 新增至向量存放庫
vectorStore.add(List.of(documentV1));

// 建立相同文件的更新版本 (v2)
Document documentV2 = new Document(
    "AI and Machine Learning Best Practices - Updated",
    Map.of(
        "docId", "AIML-001",
        "version", "2.0",
        "lastUpdated", "2024-02-01"
    )
);

// 首先，使用篩選運算式刪除舊版本
Filter.Expression deleteOldVersion = new Filter.Expression(
    Filter.ExpressionType.AND,
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("docId"),
        new Filter.Value("AIML-001")
    ),
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("version"),
        new Filter.Value("1.0")
    )
);
vectorStore.delete(deleteOldVersion);

// 新增新版本
vectorStore.add(List.of(documentV2));

// 驗證僅存在 v2
SearchRequest request = SearchRequest.builder()
    .query("AI and Machine Learning")
    .filterExpression("docId == 'AIML-001'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 結果將僅包含該文件的 v2 版本
```

你也可以使用字串篩選運算式完成相同的操作：

**使用範例**

```java
// 使用字串篩選器刪除舊版本
vectorStore.delete("docId == 'AIML-001' AND version == '1.0'");

// 新增新版本
vectorStore.add(List.of(documentV2));
```

### 刪除文件時的效能考量 {#_performance_considerations_while_deleting_documents}

- 當你確切知道要移除哪些文件時，依 ID 清單刪除通常更快。
- 基於篩選器的刪除可能需要掃描索引以查找相符的文件；但是，這取決於具體的向量存放庫實作。
- 大規模的刪除操作應進行批次處理，以避免系統不堪重負。
- 根據文件屬性進行刪除時，請考慮直接使用篩選運算式，而不是先收集 ID。

## 了解向量 {#_understanding_vectors}

[了解向量](./vectordbs/understand-vectordbs.md)