# Milvus

[Milvus](https://milvus.io/) 是一款開源向量資料庫，在資料科學和機器學習領域備受矚目。其最顯著的特色之一在於對向量索引與查詢的強大支援。Milvus 採用最先進的尖端演算法來加速搜尋過程，即使在處理龐大資料集時，也能極其高效地檢索相似向量。

## 先決條件 {#_prerequisites}

- 正在運行的 Milvus 執行個體。提供以下選項：

  - [Milvus Standalone](https://milvus.io/docs/install_standalone-docker.md)：Docker、Operator、Helm、DEB/RPM、Docker Compose。
  - [Milvus Cluster](https://milvus.io/docs/install_cluster-milvusoperator.md)：Operator、Helm。

- 若有需要，準備用於 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `MilvusVectorStore` 儲存的嵌入向量 (embeddings)。

## 相依性 {#_dependencies}

::: info
Spring AI 的自動配置、starter 模組的構件名稱有重大變更。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

接著將 Milvus VectorStore boot starter 相依性新增至你的專案中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-milvus</artifactId>
</dependency>
```

或新增至你的 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-milvus'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案。
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)小節，將 Maven Central 和/或快照存儲庫 (Snapshot Repositories) 新增至你的建置檔案。
:::

向量存放區實作可以為你初始化必要的架構 (schema)，但你必須主動選擇啟用：可以在適當的建構函式中指定 `initializeSchema` 布林值，或在 `application.properties` 檔案中設定 `…initialize-schema=true`。

::: info
這是一項重大變更（breaking change）！在早期版本的 Spring AI 中，此架構初始化預設會自動執行。
:::

向量存放區還需要一個 `EmbeddingModel` 執行個體來計算文件的嵌入向量。
你可以選取可用的 [EmbeddingModel 實作](../embeddings.md#available-implementations)之一。

若要連接並配置 `MilvusVectorStore`，你需要提供該執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡單的配置：

```text
spring:
	ai:
		vectorstore:
			milvus:
				client:
					host: "localhost"
					port: 19530
					username: "root"
					password: "milvus"
				databaseName: "default"
				collectionName: "vector_store"
				embeddingDimension: 1536
				indexType: IVF_FLAT
				metricType: COSINE
```

::: tip
請查看[配置參數](#milvus-properties)清單，了解預設值與配置選項。
:::

現在你可以在應用程式中自動裝配 (Auto-wire) Milvus 向量存放區並開始使用：

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Milvus Vector Store
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，你也可以手動配置 `MilvusVectorStore`。
將以下相依性新增至你的專案中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-milvus-store</artifactId>
</dependency>
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案。
:::

若要在應用程式中配置 MilvusVectorStore，可以使用以下設定：

```java
	@Bean
	public VectorStore vectorStore(MilvusServiceClient milvusClient, EmbeddingModel embeddingModel) {
		return MilvusVectorStore.builder(milvusClient, embeddingModel)
				.collectionName("test_vector_store")
				.databaseName("default")
				.indexType(IndexType.IVF_FLAT)
				.metricType(MetricType.COSINE)
				.batchingStrategy(new TokenCountBatchingStrategy())
				.initializeSchema(true)
				.build();
	}

	@Bean
	public MilvusServiceClient milvusClient() {
		return new MilvusServiceClient(ConnectParam.newBuilder()
			.withAuthorization("minioadmin", "minioadmin")
			.withUri(milvusContainer.getEndpoint())
			.build());
	}
```

## 元資料篩選 {#_metadata_filtering}

你可以在 Milvus 存放區中使用通用且具可攜性的[元資料篩選器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或者以程式化方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression(b.and(
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
這些篩選運算式會轉換為對等的 Milvus 篩選條件。
:::

::: info
從搜尋結果中讀回元資料時，數值會使用 Gson 進行反序列化。
整數值會以 `Long` 形式傳回，小數值則以 `Double` 形式傳回。
將整數元資料欄位直接轉換 (cast) 為 `Double` 的程式碼，應更新為改用 `Long` 或 `Number` 超型別。
:::

## 使用 MilvusSearchRequest {#_using_milvussearchrequest}

MilvusSearchRequest 繼承自 SearchRequest，允許你使用 Milvus 專屬的搜尋參數，例如原生運算式與搜尋參數 JSON。

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .similarityThreshold(0.7)
    .nativeExpression("metadata[\"age\"] > 30") // Overrides filterExpression if both are set
    .filterExpression("age <= 30") // Ignored if nativeExpression is set
    .searchParamsJson("{\"nprobe\":128}")
    .build();
List results = vectorStore.similaritySearch(request);
```

這在使用 Milvus 專屬的搜尋功能時提供了更大的彈性。

## `MilvusSearchRequest` 中 `nativeExpression` 與 `searchParamsJson` 的重要性 {#_importance_of_nativeexpression_and_searchparamsjson_in_milvussearchrequest}

這兩個參數能增強 Milvus 的搜尋精準度，並確保最佳的查詢效能：

**nativeExpression**：使用 Milvus 的原生篩選運算式提供額外的篩選功能。
[Milvus 篩選](https://milvus.io/docs/boolean.md)

範例：

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .nativeExpression("metadata['category'] == 'science'")
    .build();
```

**searchParamsJson**：在使用 Milvus 預設索引 IVF_FLAT 時，對於調校搜尋行為至關重要。
[Milvus 向量索引](https://milvus.io/docs/index.md?tab=floating)

預設情況下，`IVF_FLAT` 需要設定 `nprobe` 才能獲得準確的結果。如果未指定，`nprobe` 預設為 `1`，這可能導致召回率低落，甚至完全沒有搜尋結果。

範例：

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .searchParamsJson("{\"nprobe\":128}")
    .build();
```

使用 `nativeExpression` 可確保進階篩選功能，而 `searchParamsJson` 則可避免因預設 `nprobe` 值過低而導致搜尋無效。

## Milvus VectorStore 屬性 {#milvus-properties}

你可以在 Spring Boot 配置中使用以下屬性來自訂 Milvus 向量存放區。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.vectorstore.milvus.database-name | 要使用的 Milvus 資料庫名稱。 | default |
| spring.ai.vectorstore.milvus.collection-name | 用於儲存向量的 Milvus collection 名稱 | vector_store |
| spring.ai.vectorstore.milvus.partition-name | 現有的 Milvus partition 名稱，用於界定插入、刪除和搜尋操作的作用域。未設定或為空時，使用 Milvus 預設行為。 | - |
| spring.ai.vectorstore.milvus.initialize-schema | 是否初始化 Milvus 後端架構 | false |
| spring.ai.vectorstore.milvus.embedding-dimension | 儲存在 Milvus collection 中的向量維度。 | 1536 |
| spring.ai.vectorstore.milvus.index-type | 為 Milvus collection 建立的索引類型。 | IVF_FLAT |
| spring.ai.vectorstore.milvus.metric-type | 用於 Milvus collection 的度量類型。 | COSINE |
| spring.ai.vectorstore.milvus.index-parameters | 用於 Milvus collection 的索引參數。 | {"nlist":1024} |
| spring.ai.vectorstore.milvus.id-field-name | collection 的 ID 欄位名稱 | doc_id |
| spring.ai.vectorstore.milvus.auto-id | 指示 ID 欄位是否使用 auto-id 的布林旗標 | false |
| spring.ai.vectorstore.milvus.content-field-name | collection 的內容欄位名稱 | content |
| spring.ai.vectorstore.milvus.metadata-field-name | collection 的元資料欄位名稱 | metadata |
| spring.ai.vectorstore.milvus.embedding-field-name | collection 的嵌入向量欄位名稱 | embedding |
| spring.ai.vectorstore.milvus.client.host | 主機的名稱或位址。 | localhost |
| spring.ai.vectorstore.milvus.client.port | 連線連接埠。 | 19530 |
| spring.ai.vectorstore.milvus.client.uri | Milvus 執行個體的 URI | - |
| spring.ai.vectorstore.milvus.client.token | 用於識別和驗證目的之金鑰權杖 (Token)。 | - |
| spring.ai.vectorstore.milvus.client.connect-timeout-ms | 用戶端通道的連線逾時值。逾時值必須大於零。 | 10000 |
| spring.ai.vectorstore.milvus.client.keep-alive-time-ms | 用戶端通道的 Keep-alive 時間值。Keep-alive 值必須大於零。 | 55000 |
| spring.ai.vectorstore.milvus.client.keep-alive-timeout-ms | 用戶端通道的 Keep-alive 逾時值。逾時值必須大於零。 | 20000 |
| spring.ai.vectorstore.milvus.client.rpc-deadline-ms | 等待伺服器回覆的最長等待時間（截止期限）。透過設定截止期限，用戶端在遇到網路波動造成的快速 RPC 失敗時會進行等待。截止期限值必須大於或等於零。 | 0 |
| spring.ai.vectorstore.milvus.client.client-key-path | TLS 雙向驗證的 client.key 路徑，僅在 "secure" 為 true 時生效 | - |
| spring.ai.vectorstore.milvus.client.client-pem-path | TLS 雙向驗證的 client.pem 路徑，僅在 "secure" 為 true 時生效 | - |
| spring.ai.vectorstore.milvus.client.ca-pem-path | TLS 雙向驗證的 ca.pem 路徑，僅在 "secure" 為 true 時生效 | - |
| spring.ai.vectorstore.milvus.client.server-pem-path | TLS 單向驗證的 server.pem 路徑，僅在 "secure" 為 true 時生效。 | - |
| spring.ai.vectorstore.milvus.client.server-name | 設定 SSL 主機名稱檢查的覆寫目標名稱，僅在 "secure" 為 True 時生效。注意：此值會傳遞給 grpc.ssl_target_name_override | - |
| spring.ai.vectorstore.milvus.client.secure | 保護此連線的授權驗證，設為 True 以啟用 TLS。 | false |
| spring.ai.vectorstore.milvus.client.idle-timeout-ms | 用戶端通道的閒置逾時值。逾時值必須大於零。 | 24h |
| spring.ai.vectorstore.milvus.client.username | 此連線的使用者名稱。 | root |
| spring.ai.vectorstore.milvus.client.password | 此連線的密碼。 | milvus |

## 啟動 Milvus 存放區 {#_starting_milvus_store}

在 `src/test/resources/` 資料夾內執行：

```bash
docker-compose up
```

若要清理環境：

```bash
docker-compose down; rm -Rf ./volumes
```

接著連接到位於 [http://localhost:19530](http://localhost:19530) 的向量存放區，或用於管理介面的 [http://localhost:9001](http://localhost:9001)（帳號：`minioadmin`，密碼：`minioadmin`）

## 疑難排解 {#_troubleshooting}

如果 Docker 出現資源不足的警示，請執行：

```bash
docker system prune --all --force --volumes
```

## 存取原生用戶端 {#_accessing_the_native_client}

Milvus 向量存放區實作透過 `getNativeClient()` 方法提供了對底層原生 Milvus 用戶端 (`MilvusServiceClient`) 的存取：

```java
MilvusVectorStore vectorStore = context.getBean(MilvusVectorStore.class);
Optional<MilvusServiceClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MilvusServiceClient client = nativeClient.get();
    // 使用原生用戶端執行 Milvus 專屬操作
}
```

原生用戶端讓你可以存取可能未透過 `VectorStore` 介面公開的 Milvus 專屬功能與操作。