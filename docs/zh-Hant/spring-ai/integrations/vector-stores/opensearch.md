# OpenSearch

本節將引導你設定 `OpenSearchVectorStore`，以儲存文件嵌入 (embeddings) 並執行相似度搜尋。

[OpenSearch](https://opensearch.org) 是一個開源的搜尋與分析引擎，最初自 Elasticsearch 分支 (fork) 而來，基於 Apache License 2.0 授權條款散布。
它透過簡化 AI 生成資產的整合與管理，增強 AI 應用程式的開發。
OpenSearch 支援向量、詞法與混合搜尋功能，利用先進的向量資料庫功能來實現低延遲查詢與相似度搜尋，詳情請參閱 [向量資料庫頁面](https://opensearch.org/platform/search/vector-database.html)。

[OpenSearch k-NN](https://opensearch.org/docs/latest/search-plugins/knn/index/) 功能允許使用者自大型資料集中查詢向量嵌入。
嵌入 (embedding) 是資料物件（例如文字、影像、音訊或文件）的數值表示形式。
嵌入可以儲存在索引中，並使用各種相似度函數進行查詢。

## 先決條件 {#_prerequisites}

- 執行中的 OpenSearch 執行個體。
  提供以下選項：

  - [自行管理的 OpenSearch (Self-Managed OpenSearch)](https://opensearch.org/docs/latest/opensearch/install/index/)
  - [Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/)

- 若有需要，準備用於 `OpenSearchVectorStore` 所儲存之嵌入生成的 [EmbeddingModel](../../models/embeddings.md#available-implementations) API 金鑰。

## 自動配置 {#_auto_configuration}

Spring AI 為 OpenSearch 向量存放庫提供 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-opensearch</artifactId>
</dependency>
```

或新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-opensearch'
}
```

::: tip
請參閱 [相依性管理](../../get-started/project-setup.md#dependency-management) 一節，將 Spring AI BOM 新增至你的建置檔案中。
:::

該 starter 會引入 AWS SDK 模組 `apache-client`、`auth` 和 `regions`，因此預設會啟用 Amazon OpenSearch Service 設定。
若要連線至自行管理的 OpenSearch 叢集，請將其關閉並設定叢集 URI：

```properties
spring.ai.vectorstore.opensearch.aws.enabled=false
spring.ai.vectorstore.opensearch.uris=http://localhost:9200
```

若沒有設定 `aws.enabled=false`，自動配置會依據 `aws.**` 屬性建置 AWS 用戶端，並忽略 `uris`、`username` 和 `password`。
如果未設定 `aws.**` 屬性，應用程式將無法啟動。

::: info
`spring-ai-starter-vector-store-aws-opensearch` starter 僅新增 AWS SDK 的 `apache-client` 模組，不包含 `auth` 與 `regions`。
因此，單獨使用它不會啟用 Amazon OpenSearch Service 設定，存放庫會透過 `uris` 進行連線。
針對 Amazon OpenSearch Service，請使用 `spring-ai-starter-vector-store-opensearch`，或在該 AWS starter 旁額外新增 `software.amazon.awssdk:auth` 模組（會一併引入 `regions`）。
:::

請查看向量存放庫的 [設定屬性](#_configuration_properties) 清單，以了解預設值與設定選項。

此外，你還需要一個配置好的 `EmbeddingModel` Bean。
詳情請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 一節。

現在你可以在應用程式中自動裝配 (auto-wire) `OpenSearchVectorStore` 作為向量存放庫：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 OpenSearch
vectorStore.add(documents);

// 檢索與查詢相似的文件
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 設定屬性 {#_configuration_properties}

若要連線至 OpenSearch 並使用 `OpenSearchVectorStore`，你需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡易設定：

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
        similarity: cosinesimil
        read-timeout: <time to wait for response>
        connection-timeout: <time to wait until connection established>
        path-prefix: <custom path prefix>
        ssl-bundle: <name of SSL bundle>
        aws:  # 僅適用於 Amazon OpenSearch Service；自行管理的叢集請設定 enabled: false
          enabled: true
          domain-name: <optional domain name, prepended to the host>
          host: <aws opensearch host>
          service-name: <aws service name>
          access-key: <aws access key>
          secret-key: <aws secret key>
          region: <aws region>
```

以 `spring.ai.vectorstore.opensearch.*` 開頭的屬性用於設定 `OpenSearchVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.opensearch.uris` | OpenSearch 叢集端點的 URI | - |
| `spring.ai.vectorstore.opensearch.username` | 存取 OpenSearch 叢集的使用者名稱 | - |
| `spring.ai.vectorstore.opensearch.password` | 指定使用者名稱的密碼 | - |
| `spring.ai.vectorstore.opensearch.index-name` | 儲存向量的索引名稱 | `spring-ai-document-index` |
| `spring.ai.vectorstore.opensearch.initialize-schema` | 是否初始化所需的架構 | `false` |
| `spring.ai.vectorstore.opensearch.similarity` | 要使用的相似度函數（k-NN 空間類型）（cosinesimil、l1、l2、linf、innerproduct） | `cosinesimil` |
| `spring.ai.vectorstore.opensearch.use-approximate-knn` | 是否使用近似 k-NN 進行更快速的搜尋。若為 true，使用基於 HNSW 的近似搜尋；若為 false，使用精確的暴力法 k-NN。請參閱 [Approximate k-NN](https://opensearch.org/docs/latest/search-plugins/knn/approximate-knn/) 與 [Exact k-NN](https://opensearch.org/docs/latest/search-plugins/knn/knn-score-script/) | `false` |
| `spring.ai.vectorstore.opensearch.dimensions` | 用於驗證、內建索引映射以及自訂映射中維度占位符號的向量大小。未設定時，新的內建近似映射會使用 1536；精確映射與自訂映射占位符號則使用嵌入模型的大小。自訂映射中的硬編碼維度將予以保留。對於現有索引，未設定的大小將從其映射中讀取。 | - |
| `spring.ai.vectorstore.opensearch.mapping-json` | 索引的自訂 JSON 映射。將會覆寫預設的映射產生。 | - |
| `spring.ai.vectorstore.opensearch.read-timeout` | 等待對端端點回應的時間。0 表示無限。 | - |
| `spring.ai.vectorstore.opensearch.connection-timeout` | 等待連線建立的時間。0 表示無限。 | - |
| `spring.ai.vectorstore.opensearch.path-prefix` | OpenSearch API 端點的路徑前綴。當 OpenSearch 位於使用非根路徑的反向代理後方時非常有用。 | - |
| `spring.ai.vectorstore.opensearch.ssl-bundle` | SSL 連線時使用的 SSL Bundle 名稱 | - |
| `spring.ai.vectorstore.opensearch.aws.enabled` | 當 AWS SDK 位於類別路徑時，是否使用 Amazon OpenSearch Service 用戶端。對於自行管理的叢集請設為 `false`。 | `true` |
| `spring.ai.vectorstore.opensearch.aws.domain-name` | 可選的網域名稱。設定後，用戶端將連線至 `<domain-name>.<host>`。 | - |
| `spring.ai.vectorstore.opensearch.aws.host` | Amazon OpenSearch Service 端點的主機名稱 | - |
| `spring.ai.vectorstore.opensearch.aws.service-name` | 用於對請求進行簽名的 AWS 服務名稱，例如託管網域使用 `es`，或 OpenSearch Serverless 使用 `aoss` | - |
| `spring.ai.vectorstore.opensearch.aws.access-key` | AWS 存取金鑰 | - |
| `spring.ai.vectorstore.opensearch.aws.secret-key` | AWS 秘密金鑰 | - |
| `spring.ai.vectorstore.opensearch.aws.region` | AWS 區域 | - |

::: info
自動配置會建立一個 `OpenSearchClient`，並由 `spring.ai.vectorstore.opensearch.aws.enabled` 決定建立哪一個。
此屬性僅由自動配置條件讀取，因此沒有設定元資料，IDE 也無法自動補全。

- 若 AWS SDK 的 `auth`、`regions` 與 `apache-client` 模組位於類別路徑上，且 `aws.enabled` 未設為 `false`，用戶端會為 Amazon OpenSearch Service 對請求進行簽名，並使用 `aws.*` 屬性。
  `spring-ai-starter-vector-store-opensearch` starter 會將這些模組引入至類別路徑中。
- 若 `aws.enabled` 為 `false`，或缺少其中任一模組，用戶端將使用 `username`、`password` 和 `path-prefix` 連線至 `uris`。

在這兩種情況下，`connection-timeout`、`read-timeout` 和 `ssl-bundle` 均適用。
因此，當你使用 `spring-ai-starter-vector-store-opensearch` starter，或 AWS SDK 因其他服務已存在於類別路徑中時，自行管理的叢集需要設定 `aws.enabled=false`。
:::

::: info
`path-prefix` 屬性允許你在 OpenSearch 執行於使用非根路徑的反向代理後方時，指定自訂路徑前綴。
例如，若你的 OpenSearch 執行個體可透過 `https://example.com/opensearch/` 而非 `https://example.com/` 存取，則應設定 `path-prefix: /opensearch`。
:::

提供以下相似度函數：

- `cosinesimil` - 預設值，適用於大多數使用案例。測量向量之間的餘弦相似度。
- `l1` - 向量之間的曼哈頓距離。
- `l2` - 向量之間的歐幾里得距離。
- `linf` - 向量之間的柴比雪夫距離。

## Upsert 支援 {#_upsert_support}

`OpenSearchVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以寫入文件及其在其他地方計算好的嵌入，而無需由存放庫來進行嵌入運算。
再次寫入相同的 id 會取代現有文件，因此使用固定 id 重新執行不會產生重複資料。
Upsert 要求 `manageDocumentIds` 必須為 `true`（預設值），因為若將其關閉，OpenSearch 會自行產生 id，便無法依據 id 取代文件。
詳情請參閱 [寫入使用者提供的嵌入](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

## 手動配置 {#_manual_configuration}

你可以手動配置 OpenSearch 向量存放庫，而不使用 Spring Boot 自動配置。
為此，你需要將 `spring-ai-opensearch-store` 新增至專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-opensearch-store</artifactId>
</dependency>
```

或新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-opensearch-store'
}
```

::: tip
請參閱 [相依性管理](../../get-started/project-setup.md#dependency-management) 一節，將 Spring AI BOM 新增至你的建置檔案中。
:::

建立 OpenSearch 用戶端 Bean：

```java
// org.apache.hc.core5.http.HttpHost
// org.opensearch.client.transport.httpclient5.ApacheHttpClient5TransportBuilder
@Bean
public OpenSearchClient openSearchClient() throws URISyntaxException {
    HttpHost host = HttpHost.create("http://localhost:9200");
    OpenSearchTransport transport = ApacheHttpClient5TransportBuilder.builder(host).build();
    return new OpenSearchClient(transport);
}
```

接著使用建造者模式 (Builder pattern) 建立 `OpenSearchVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(OpenSearchClient openSearchClient, EmbeddingModel embeddingModel) {
    return OpenSearchVectorStore.builder(openSearchClient, embeddingModel)
        .index("custom-index")                // 可選：預設為 "spring-ai-document-index"
        .similarityFunction("l2")             // 可選：預設為 "cosinesimil"
        .useApproximateKnn(true)              // 可選：預設為 false (精確 k-NN)
        .dimensions(1536)                     // 可選：明確指定向量大小，請參見上方的預設值
        .initializeSchema(true)               // 可選：預設為 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 可選：預設為 TokenCountBatchingStrategy
        .build();
}

// 這可以是任何 EmbeddingModel 實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

### 自訂映射 {#_custom_mappings}

透過 `mappingJson` 或 `spring.ai.vectorstore.opensearch.mapping-json` 設定的自訂映射，僅在存放庫建立索引時使用；它不會修改現有索引。
映射中的固定大小（例如 `"dimension": 4`）會建立一個接受四維向量的欄位。
如果你同時配置了 `dimensions`，請將其設為相同的值：它控制驗證流程，但不會改寫映射中的固定大小。
若要讓存放庫自動填入大小，請寫入 `"dimension": %s`，該占位符號會被替換為配置的 `dimensions`，若未配置則替換為嵌入模型的大小。
若要在不呼叫嵌入模型的情況下建立索引，請明確配置 `dimensions`。

## 元資料篩選 {#_metadata_filtering}

你也可以在 OpenSearch 中使用通用且可攜的 [元資料篩選器](../../rag/vector-store/filters.md)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

或透過程式化方式使用 `Filter.Expression` DSL：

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
這些（可攜的）篩選運算式會自動轉換為 OpenSearch 專有的 [Query string query](https://opensearch.org/docs/latest/query-dsl/full-text/query-string/)。
:::

例如，此可攜式篩選運算式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

會轉換為 OpenSearch 專有的篩選格式：

```text
metadata.author:(john OR jill) AND metadata.article_type:blog
```

## 存取原生用戶端 {#_accessing_the_native_client}

OpenSearch 向量存放庫實作透過 `getNativeClient()` 方法提供了對底層原生 OpenSearch 用戶端 (`OpenSearchClient`) 的存取：

```java
OpenSearchVectorStore vectorStore = context.getBean(OpenSearchVectorStore.class);
Optional<OpenSearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OpenSearchClient client = nativeClient.get();
    // 使用原生用戶端執行 OpenSearch 特定的操作
}
```

原生用戶端讓你能存取可能未透過 `VectorStore` 介面公開的 OpenSearch 特定功能與操作。