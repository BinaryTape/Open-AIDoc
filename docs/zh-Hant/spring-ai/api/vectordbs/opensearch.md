# OpenSearch

本節將引導你設定 `OpenSearchVectorStore`，以儲存文件嵌入 (document embeddings) 並執行相似度搜尋。

[OpenSearch](https://opensearch.org) 是一個開源的搜尋與分析引擎，最初是從 Elasticsearch 分支 (fork) 出來的，採用 Apache 2.0 授權條款散布。它透過簡化 AI 生成資產的整合與管理，增強了 AI 應用程式的開發。OpenSearch 支援向量搜尋、詞法搜尋與混合搜尋功能，並利用進階的向量資料庫功能來實現低延遲查詢與相似度搜尋，詳情請參閱 [向量資料庫頁面](https://opensearch.org/platform/search/vector-database.html)。

[OpenSearch k-NN](https://opensearch.org/docs/latest/search-plugins/knn/index/) 功能允許使用者從大型資料集中查詢向量嵌入。嵌入是資料物件（如文字、圖片、音訊或文件）的數值表示法。嵌入可以儲存在索引中，並使用各種相似度函式進行查詢。

## 先決條件 {#_prerequisites}

- 一個正在執行的 OpenSearch 執行個體。提供以下選項：

  - [自行受管的 OpenSearch](https://opensearch.org/docs/latest/opensearch/install/index/)
  - [Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/)

- 若有需要，需準備用於 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `OpenSearchVectorStore` 儲存的嵌入。

## 自動設定 {#_auto_configuration}

::: info
Spring AI 的自動設定、starter 模組的構件名稱有重大變更。
詳情請參閱 [升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 OpenSearch 向量儲存庫提供了 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-opensearch</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-opensearch'
}
```

::: tip
無論是自行代管還是 Amazon OpenSearch Service，都使用相同的相依性。
請參閱 [相依性管理](../../getting-started.md#dependency-management) 章節，將 Spring AI BOM 新增至建置檔案中。
:::

請查看向量儲存庫的 [設定屬性](#_configuration_properties) 清單，以了解預設值與設定選項。

此外，你還需要一個已設定好的 `EmbeddingModel` Bean。詳情請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 章節。

現在你可以在應用程式中自動裝配 (auto-wire) `OpenSearchVectorStore` 作為向量儲存庫：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 OpenSearch
vectorStore.add(documents);

// 擷取與查詢相似的文件
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 設定屬性 {#_configuration_properties}

若要連線至 OpenSearch 並使用 `OpenSearchVectorStore`，你需要提供該執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡易的設定：

```yaml
spring:
  ai:
    vectorstore:
      opensearch:
        uris: <opensearch instance URIs>
        username: <opensearch username>
        password: <opensearch password>
        index-name: spring-ai-document-index
        initialize-schema: true
        similarity-function: cosinesimil
        read-timeout: <time to wait for response>
        connect-timeout: <time to wait until connection established>
        path-prefix: <custom path prefix>
        ssl-bundle: <name of SSL bundle>
        aws:  # 僅適用於 Amazon OpenSearch Service
          host: <aws opensearch host>
          service-name: <aws service name>
          access-key: <aws access key>
          secret-key: <aws secret key>
          region: <aws region>
```

開頭為 `spring.ai.vectorstore.opensearch.*` 的屬性用於設定 `OpenSearchVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.opensearch.uris` | OpenSearch 叢集端點的 URI | - |
| `spring.ai.vectorstore.opensearch.username` | 存取 OpenSearch 叢集的使用者名稱 | - |
| `spring.ai.vectorstore.opensearch.password` | 指定使用者名稱的密碼 | - |
| `spring.ai.vectorstore.opensearch.index-name` | 用於儲存向量的索引名稱 | `spring-ai-document-index` |
| `spring.ai.vectorstore.opensearch.initialize-schema` | 是否初始化所需的架構 | `false` |
| `spring.ai.vectorstore.opensearch.similarity-function` | 要使用的相似度函式 (cosinesimil, l1, l2, linf, innerproduct) | `cosinesimil` |
| `spring.ai.vectorstore.opensearch.use-approximate-knn` | 是否使用近似 k-NN 進行更快速的搜尋。若為 true，使用基於 HNSW 的近似搜尋；若為 false，使用精確的暴力破解 k-NN。請參閱 [近似 k-NN](https://opensearch.org/docs/latest/search-plugins/knn/approximate-knn/) 與 [精確 k-NN](https://opensearch.org/docs/latest/search-plugins/knn/knn-score-script/) | `false` |
| `spring.ai.vectorstore.opensearch.dimensions` | 用於驗證、內建索引對應以及自訂對應中維度占位符號的向量大小。未設定時，新的內建近似對應使用 1536；精確對應與自訂對應占位符號則使用嵌入模型的大小。自訂對應中的硬編碼維度會被保留。對於現有索引，未設定的大小將從其對應中讀取。 | - |
| `spring.ai.vectorstore.opensearch.mapping-json` | 索引的自訂 JSON 對應。會覆寫預設的對應產生。 | - |
| `spring.ai.vectorstore.opensearch.read-timeout` | 等待對端回應的時間。0 表示無限大。 | - |
| `spring.ai.vectorstore.opensearch.connect-timeout` | 等待連線建立的時間。0 表示無限大。 | - |
| `spring.ai.vectorstore.opensearch.path-prefix` | OpenSearch API 端點的路徑前綴。當 OpenSearch 位於使用非根路徑的反向代理之後時特別有用。 | - |
| `spring.ai.vectorstore.opensearch.ssl-bundle` | 在使用 SSL 連線時所使用的 SSL Bundle 名稱 | - |
| `spring.ai.vectorstore.opensearch.aws.host` | OpenSearch 執行個體的主機名稱 | - |
| `spring.ai.vectorstore.opensearch.aws.service-name` | AWS 服務名稱 | - |
| `spring.ai.vectorstore.opensearch.aws.access-key` | AWS 存取金鑰 | - |
| `spring.ai.vectorstore.opensearch.aws.secret-key` | AWS 秘密金鑰 | - |
| `spring.ai.vectorstore.opensearch.aws.region` | AWS 區域 | - |

::: info
你可以使用 `spring.ai.vectorstore.opensearch.aws.enabled` 屬性來控制是否啟用 AWS 特定的 OpenSearch 自動設定。

- 若此屬性設定為 `false`，即使類別路徑中存在 AWS SDK 類別，也會啟用非 AWS 的 OpenSearch 設定。這可讓你在為其他服務引入 AWS SDK 的環境中，使用自行受管或第三方的 OpenSearch 叢集。
- 若不存在 AWS SDK 類別，則一律使用非 AWS 設定。
- 若存在 AWS SDK 類別且未設定該屬性或設定為 `true`，預設會使用 AWS 特定的設定。

這種備援邏輯確保了使用者對 OpenSearch 整合類型擁有明確的控制權，防止在不需要時意外啟用 AWS 特定的邏輯。
:::

::: info
`path-prefix` 屬性可讓你在 OpenSearch 執行於使用非根路徑的反向代理之後時，指定自訂路徑前綴。
例如，若你的 OpenSearch 執行個體存取路徑為 `https://example.com/opensearch/` 而非 `https://example.com/`，則應設定 `path-prefix: /opensearch`。
:::

提供以下相似度函式：

- `cosinesimil` - 預設值，適用於大多數使用案例。測量向量之間的餘弦相似度。
- `l1` - 向量之間的曼哈頓距離。
- `l2` - 向量之間的歐幾里得距離。
- `linf` - 向量之間的柴比雪夫距離。

## Upsert 支援 {#_upsert_support}

`OpenSearchVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以將文件與你在其他地方計算好的嵌入一同寫入，而不是讓儲存庫進行嵌入計算。
再次寫入相同的 ID 會取代現有文件，因此使用穩定的 ID 重新執行不會產生重複項目。
Upsert 需要將 `manageDocumentIds` 設為 `true`（預設值），因為若關閉該選項，OpenSearch 會自行產生 ID，且無法依據 ID 取代文件。
詳情請參閱 [寫入使用者提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

## 手動設定 {#_manual_configuration}

你可以手動設定 OpenSearch 向量儲存庫，而不使用 Spring Boot 自動設定。為此，你需要將 `spring-ai-opensearch-store` 新增至專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-opensearch-store</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-opensearch-store'
}
```

::: tip
請參閱 [相依性管理](../../getting-started.md#dependency-management) 章節，將 Spring AI BOM 新增至建置檔案中。
:::

建立一個 OpenSearch 用戶端 Bean：

```java
@Bean
public OpenSearchClient openSearchClient() {
    RestClient restClient = RestClient.builder(
        HttpHost.create("http://localhost:9200"))
        .build();

    return new OpenSearchClient(new RestClientTransport(
        restClient, new JacksonJsonpMapper()));
}
```

接著使用建造者模式 (builder pattern) 建立 `OpenSearchVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(OpenSearchClient openSearchClient, EmbeddingModel embeddingModel) {
    return OpenSearchVectorStore.builder(openSearchClient, embeddingModel)
        .index("custom-index")                // 選填：預設為 "spring-ai-document-index"
        .similarityFunction("l2")             // 選填：預設為 "cosinesimil"
        .useApproximateKnn(true)              // 選填：預設為 false (精確 k-NN)
        .dimensions(1536)                     // 選填：明確指定向量大小，請參閱上述預設值
        .initializeSchema(true)               // 選填：預設為 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 選填：預設為 TokenCountBatchingStrategy
        .build();
}

// 這可以是任何 EmbeddingModel 實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

### 自訂對應 {#_custom_mappings}

透過 `mappingJson` 或 `spring.ai.vectorstore.opensearch.mapping-json` 設定的自訂對應，僅在儲存庫建立索引時使用；它不會變更現有的索引。
在對應中指定固定大小（例如 `"dimension": 4`），會建立一個接受四維向量的欄位。
若你同時設定了 `dimensions`，請將其設為相同的值：它控制驗證流程，但不會重寫對應中的固定大小。
若要讓儲存庫填入大小，請寫入 `"dimension": %s`，該值將變為所設定的 `dimensions`，若未設定則為嵌入模型的大小。
若要在不呼叫嵌入模型的情況下建立索引，請明確設定 `dimensions`。

## 元資料篩選 {#_metadata_filtering}

你也可以在 OpenSearch 中利用通用的、可移植的 [元資料篩選器](./vectordbs.md#metadata-filters)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

或者透過程式設計方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression(b.and(
        b.in("author", "john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
這些（可移植的）篩選運算式會自動轉換為 OpenSearch 專有的 [Query string query](https://opensearch.org/docs/latest/query-dsl/full-text/query-string/)。
:::

例如，這個可移植的篩選運算式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

會轉換為 OpenSearch 專有的篩選格式：

```text
(metadata.author:john OR jill) AND metadata.article_type:blog
```

## 存取原生用戶端 {#_accessing_the_native_client}

OpenSearch 向量儲存庫實作透過 `getNativeClient()` 方法提供了對底層原生 OpenSearch 用戶端 (`OpenSearchClient`) 的存取：

```java
OpenSearchVectorStore vectorStore = context.getBean(OpenSearchVectorStore.class);
Optional<OpenSearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OpenSearchClient client = nativeClient.get();
    // 使用原生用戶端進行 OpenSearch 特定的操作
}
```

原生用戶端可讓你有權存取可能未透過 `VectorStore` 介面公開的 OpenSearch 特定功能與操作。