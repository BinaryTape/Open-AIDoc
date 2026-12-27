# Milvus

[Milvus](https://milvus.io/) 是一個開源的向量資料庫，在資料科學和機器學習領域獲得了廣泛關注。
其最顯著的特色之一在於對向量索引與查詢的強大支援。
Milvus 採用最先進的尖端演算法來加速搜尋流程，使其在擷取相似向量時極為高效，即便處理大規模資料集時也是如此。

## 先決條件 {#_prerequisites}

- 一個執行中的 Milvus 執行個體。
  提供以下選項：

  - [Milvus Standalone](https://milvus.io/docs/install_standalone-docker.md)：Docker、Operator、Helm、DEB/RPM、Docker Compose。
  - [Milvus Cluster](https://milvus.io/docs/install_cluster-milvusoperator.md)：Operator、Helm。

- 若有需要，需準備 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 金鑰，以產生由 `MilvusVectorStore` 儲存的嵌入向量。

## 相依性 {#_dependencies}

接著將 Milvus VectorStore boot starter 相依性加入至專案中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-milvus</artifactId>
</dependency>
```

或加入至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-milvus'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 加入至您的建置檔案中。
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)章節，將 Maven Central 和／或 Snapshot 存儲庫加入至您的建置檔案中。
:::

此向量存放庫實作可為您初始化所需的架構，但您必須主動啟用：在適當的建構函式中指定 `initializeSchema` 布林值，或在 `application.properties` 檔案中設定 `…initialize-schema=true`。

::: info
架構初始化為可選啟用（opt-in）項目。
`initialize-schema` 屬性與 `initializeSchema` 建構器（builder）選項預設皆為 `false`。
:::

Vector Store 亦需要 `EmbeddingModel` 執行個體以計算文件的嵌入向量。
您可以從現有的 [EmbeddingModel 實作](../../models/embeddings.md#available-implementations)中挑選一個使用。

若要連接並設定 `MilvusVectorStore`，您需要提供執行個體的存取詳細資訊。
可直接透過 Spring Boot 的 `application.yml` 提供簡易設定：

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
請查閱[設定參數](#milvus-properties)清單，以了解預設值與設定選項。
:::

現在您可以在應用程式中自動裝配（Auto-wire）Milvus Vector Store 並開始使用：

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 Milvus Vector Store
vectorStore.add(documents);

// 擷取與查詢相似的文件
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 手動設定 {#_manual_configuration}

除了使用 Spring Boot 的自動配置，您也可以手動設定 `MilvusVectorStore`。
將以下相依性加入至您的專案中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-milvus-store</artifactId>
</dependency>
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 加入至您的建置檔案中。
:::

若要在應用程式中設定 MilvusVectorStore，您可以使用以下配置：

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

## 中繼資料篩選 {#_metadata_filtering}

您可以在 Milvus 存放庫中使用通用且具可攜性的[中繼資料篩選器](../../rag/vector-store/filters.md)。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或是透過程式設計方式使用 `Filter.Expression` DSL：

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
從搜尋結果讀回中繼資料時，數值會使用 Gson 進行反序列化。
整數值會以 `Long` 回傳，小數值則以 `Double` 回傳。
直接將整數中繼資料欄位轉型為 `Double` 的程式碼，應更新為改用 `Long` 或 `Number` 超型別。
:::

## 使用 MilvusSearchRequest {#_using_milvussearchrequest}

MilvusSearchRequest 繼承了 SearchRequest，讓您能夠使用 Milvus 專屬的搜尋參數，例如原生運算式與搜尋參數 JSON。

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .similarityThreshold(0.7)
    .nativeExpression("metadata[\"age\"] > 30") // 若兩者皆有設定，會覆寫 filterExpression
    .filterExpression("age <= 30") // 若已設定 nativeExpression 則會被忽略
    .searchParamsJson("{\"nprobe\":128}")
    .build();
List results = vectorStore.similaritySearch(request);
```

這在使用 Milvus 專屬的搜尋功能時提供了更高的彈性。

## `MilvusSearchRequest` 中 `nativeExpression` 與 `searchParamsJson` 的重要性 {#_importance_of_nativeexpression_and_searchparamsjson_in_milvussearchrequest}

這兩個參數可提升 Milvus 的搜尋精準度，並確保最佳的查詢效能：

**nativeExpression**：啟用使用 Milvus 原生篩選運算式的額外篩選功能。
[Milvus 篩選](https://milvus.io/docs/boolean.md)

範例：

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .nativeExpression("metadata['category'] == 'science'")
    .build();
```

**searchParamsJson**：在使用 Milvus 預設索引 IVF_FLAT 時，對於調整搜尋行為至關重要。
[Milvus 向量索引](https://milvus.io/docs/index.md?tab=floating)

預設情況下，`IVF_FLAT` 需要設定 `nprobe` 才能獲得準確的結果。
若未指定，`nprobe` 預設為 `1`，這可能會導致召回率偏低，甚至搜尋結果為零。

範例：

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .searchParamsJson("{\"nprobe\":128}")
    .build();
```

使用 `nativeExpression` 可確保進階篩選功能，而 `searchParamsJson` 則可避免因預設 `nprobe` 值過低而導致無效的搜尋。

## Milvus VectorStore 屬性 {#milvus-properties}

您可以在 Spring Boot 設定中使用以下屬性自訂 Milvus 向量存放庫。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.vectorstore.milvus.database-name | 要使用的 Milvus 資料庫名稱。 | default |
| spring.ai.vectorstore.milvus.collection-name | 用於儲存向量的 Milvus 集合名稱 | vector_store |
| spring.ai.vectorstore.milvus.partition-name | 用於限定插入、刪除和搜尋操作範圍的現有 Milvus 分割區名稱。未設定或為空白時，使用 Milvus 預設行為。 | - |
| spring.ai.vectorstore.milvus.initialize-schema | 是否初始化 Milvus 後端 | false |
| spring.ai.vectorstore.milvus.embedding-dimension | 儲存在 Milvus 集合中的向量維度。 | 1536 |
| spring.ai.vectorstore.milvus.index-type | 為 Milvus 集合建立的索引類型。 | IVF_FLAT |
| spring.ai.vectorstore.milvus.metric-type | 用於 Milvus 集合的度量類型。 | COSINE |
| spring.ai.vectorstore.milvus.index-parameters | 用於 Milvus 集合的索引參數。 | {"nlist":1024} |
| spring.ai.vectorstore.milvus.id-field-name | 集合的 ID 欄位名稱 | doc_id |
| spring.ai.vectorstore.milvus.auto-id | 指示是否對 ID 欄位使用 auto-id 的布林旗標 | false |
| spring.ai.vectorstore.milvus.content-field-name | 集合的內容欄位名稱 | content |
| spring.ai.vectorstore.milvus.metadata-field-name | 集合的中繼資料欄位名稱 | metadata |
| spring.ai.vectorstore.milvus.embedding-field-name | 集合的嵌入向量欄位名稱 | embedding |
| spring.ai.vectorstore.milvus.client.host | 主機名稱或位址。 | localhost |
| spring.ai.vectorstore.milvus.client.port | 連線連接埠。 | 19530 |
| spring.ai.vectorstore.milvus.client.uri | Milvus 執行個體的 URI | - |
| spring.ai.vectorstore.milvus.client.token | 用於識別和身分驗證的權杖金鑰。 | - |
| spring.ai.vectorstore.milvus.client.connect-timeout-ms | 用戶端通道的連線逾時值。逾時值必須大於零。 | 10000 |
| spring.ai.vectorstore.milvus.client.keep-alive-time-ms | 用戶端通道的 Keep-alive 時間值。Keep-alive 值必須大於零。 | 55000 |
| spring.ai.vectorstore.milvus.client.keep-alive-timeout-ms | 用戶端通道的 Keep-alive 逾時值。逾時值必須大於零。 | 20000 |
| spring.ai.vectorstore.milvus.client.rpc-deadline-ms | 等待伺服器回覆的最長等待時間。設定 deadline 後，用戶端在遇到因網路波動導致的快速 RPC 失敗時會進行等待。期限值必須大於或等於零。 | 0 |
| spring.ai.vectorstore.milvus.client.client-key-path | TLS 雙向驗證的 client.key 路徑，僅在 "secure" 為 true 時生效 | - |
| spring.ai.vectorstore.milvus.client.client-pem-path | TLS 雙向驗證的 client.pem 路徑，僅在 "secure" 為 true 時生效 | - |
| spring.ai.vectorstore.milvus.client.ca-pem-path | TLS 雙向驗證的 ca.pem 路徑，僅在 "secure" 為 true 時生效 | - |
| spring.ai.vectorstore.milvus.client.server-pem-path | TLS 單向驗證的 server.pem 路徑，僅在 "secure" 為 true 時生效。 | - |
| spring.ai.vectorstore.milvus.client.server-name | 設定 SSL 主機名稱檢查的目標名稱覆寫，僅在 "secure" 為 True 時生效。注意：此值會傳遞給 grpc.ssl_target_name_override | - |
| spring.ai.vectorstore.milvus.client.secure | 保護此連線的授權安全，設為 True 以啟用 TLS。 | false |
| spring.ai.vectorstore.milvus.client.idle-timeout-ms | 用戶端通道的閒置逾時值。逾時值必須大於零。 | 24h |
| spring.ai.vectorstore.milvus.client.username | 此連線的使用者名稱。 | root |
| spring.ai.vectorstore.milvus.client.password | 此連線的密碼。 | milvus |

## 啟動 Milvus 儲存庫 {#_starting_milvus_store}

若要在本機執行 Milvus，請依照 Milvus 文件中的 [使用 Docker Compose 執行 Milvus](https://milvus.io/docs/install_standalone-docker-compose.md) 指南進行。
Milvus 接著會監聽連接埠 `19530`，這也是 `spring.ai.vectorstore.milvus.client.port` 的預設值。

## 疑難排解 {#_troubleshooting}

若 Docker 出現資源相關警告或錯誤，請執行：

```bash
docker system prune --all --force --volumes
```

## 存取原生用戶端 {#_accessing_the_native_client}

Milvus Vector Store 實作透過 `getNativeClient()` 方法提供了對底層原生 Milvus 用戶端（`MilvusServiceClient`）的存取支援：

```java
MilvusVectorStore vectorStore = context.getBean(MilvusVectorStore.class);
Optional<MilvusServiceClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MilvusServiceClient client = nativeClient.get();
    // 使用原生用戶端進行 Milvus 專屬操作
}
```

原生用戶端可讓您存取未透過 `VectorStore` 介面公開的 Milvus 專屬功能與操作。