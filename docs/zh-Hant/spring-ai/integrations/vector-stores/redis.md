# Redis

本節將逐步引導您設定 `RedisVectorStore`，以儲存文件嵌入向量 (document embeddings) 並執行相似度搜尋。

[Redis](https://redis.io) 是一個開源（採用 BSD 授權）的記憶體內資料結構存放區，可用作資料庫、快取、訊息代理 (message broker) 以及串流引擎。
Redis 提供多種資料結構，例如字串 (strings)、雜湊 (hashes)、清單 (lists)、集合 (sets)、支援範圍查詢的排序集合 (sorted sets)、位元圖 (bitmaps)、超日誌 (hyperloglogs)、地理空間索引 (geospatial indexes) 以及串流 (streams)。

[Redis Search and Query](https://redis.io/docs/interact/search-and-query/) 擴充了 Redis OSS 的核心功能，讓您可以將 Redis 當作向量資料庫使用：

- 在雜湊或 JSON 文件中儲存向量以及相關聯的元資料
- 擷取向量
- 執行向量相似度搜尋 (KNN)
- 依據半徑閾值執行以範圍為基準的向量搜尋
- 在 TEXT 欄位上執行全文搜尋
- 支援多種距離度量（COSINE、L2、IP）與向量演算法（HNSW、FLAT）

## 先決條件 {#_prerequisites}

1. 一個 Redis Stack 執行個體

   - [Redis Cloud](https://app.redislabs.com/#/)（推薦）
   - [Docker](https://hub.docker.com/r/redis/redis-stack) 映像 *redis/redis-stack:latest*

2. 用於計算文件嵌入向量的 `EmbeddingModel` 執行個體。
   有幾種可用選項：

   - 若有需要，提供用於 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 金鑰，以產生由 `RedisVectorStore` 儲存的嵌入向量。

## 自動配置 {#_auto_configuration}

Spring AI 為 Redis 向量儲存提供 Spring Boot 自動配置。
若要啟用此功能，請將以下相依性新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
}
```

::: warning
自動配置的 `RedisVectorStore` 從 `JedisConnectionFactory` 讀取其連線。
Starter 會同時引入 Jedis 與 Lettuce，且當兩者皆存在時，Spring Boot 會建立 Lettuce 連線工廠。
請設定 `spring.data.redis.client-type=jedis`，否則無法建立 `RedisVectorStore` Bean。
:::

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

::: tip
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)章節，將 Maven Central 及/或 Snapshot 存儲庫新增至您的建置檔案中。
:::

向量儲存實作可以為您初始化所需的架構，但您必須主動啟用：在適當的建構函式中指定 `initializeSchema` 布林值，或是在 `application.properties` 檔案中設定 `…initialize-schema=true`。

::: info
架構初始化為選擇性加入 (opt-in)。
`initialize-schema` 屬性與 `initializeSchema` 建立器選項預設皆為 `false`。
:::

請檢視向量儲存的[設定參數](#redisvector-properties)清單，以了解預設值與設定選項。

此外，您還需要一個已配置好的 `EmbeddingModel` Bean。
詳細資訊請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 章節。

現在您可以在應用程式中將 `RedisVectorStore` 作為向量儲存自動裝配 (auto-wire)：

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Redis
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

若要在自動配置的 Redis 架構中包含自訂元資料欄位，請定義一個 `List<RedisVectorStore.MetadataField>` Bean：

```java
@Bean
List<RedisVectorStore.MetadataField> redisMetadataFields() {
    return List.of(RedisVectorStore.MetadataField.tag("conversationId"));
}
```

### 設定屬性 {#redisvector-properties}

若要連線至 Redis 並使用 `RedisVectorStore`，您需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡易設定：

```yaml
spring:
  data:
    redis:
      client-type: jedis
      url: <redis instance url>
  ai:
    vectorstore:
      redis:
        initialize-schema: true
        index-name: custom-index
        prefix: custom-prefix
```

或者，針對 Redis 連線設定，也可以透過 Spring Boot 的 *application.properties* 提供簡易設定：

```properties
spring.data.redis.client-type=jedis
spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.data.redis.username=default
spring.data.redis.password=

```

以 `spring.ai.vectorstore.redis.*` 開頭的屬性用於設定 `RedisVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.initialize-schema` | 是否初始化所需的架構 | `false` |
| `spring.ai.vectorstore.redis.index-name` | 用於儲存向量的索引名稱 | `default-index` |
| `spring.ai.vectorstore.redis.prefix` | Redis 索引鍵的前綴 | `default:` |
| `spring.ai.vectorstore.redis.dimensions` | 索引的向量大小。用於設定由 `initialize-schema` 建立的索引大小，同時也是 `upsert` 檢查向量的大小時所依據的標準。若未設定，則會從現有索引中讀取，或取自 `EmbeddingModel`。 | - |
| `spring.ai.vectorstore.redis.hnsw.m` | HNSW：最大外向連線數 | `16` |
| `spring.ai.vectorstore.redis.hnsw.ef-construction` | HNSW：索引建置期間的最大連線數 | `200` |
| `spring.ai.vectorstore.redis.hnsw.ef-runtime` | HNSW：搜尋期間考慮的連線數 | `10` |

距離度量、向量演算法、文字評分器以及預設範圍閾值沒有對應的屬性。
若要變更它們，請定義您自己的 `RedisVectorStore` Bean 並在 `RedisVectorStore.builder()` 上進行設定，如手動配置章節所述。

## 元資料篩選 {#_metadata_filtering}

您也可以在 Redis 中使用通用且具可攜性的[元資料篩選器](../../rag/vector-store/filters.md)。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或者透過程式化的方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression(b.and(
                b.in("country", "UK", "NL"),
                b.gte("year", 2020)).build()).build());
```

::: info
這些（可攜式）篩選運算式會自動轉換為 [Redis 搜尋查詢](https://redis.io/docs/interact/search-and-query/query/)。
:::

例如，以下可攜式篩選運算式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

會轉換為專屬的 Redis 篩選格式：

```text
@country:{UK | NL} @year:[2020 inf]
```

## Upsert 支援 {#_upsert_support}

`RedisVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此您可以一併寫入文件以及在其他位置計算好的嵌入向量，而不需要讓儲存區自行嵌入。
再次寫入相同的 ID 會取代現有資料列，因此使用穩定 ID 重新執行不會產生重複項目。
詳情請參閱[寫入使用者提供的嵌入向量](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

Redis 會儲存您寫入的每個元資料索引鍵，但搜尋時僅會傳回透過 `metadataFields` 宣告的欄位，其他欄位則不會傳回。
請宣告您需要傳回的索引鍵，而不僅僅是用於篩選的索引鍵：

```java
RedisVectorStore.builder(jedisClient, embeddingModel)
    .metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))
    .initializeSchema(true)
    .build();
```

儲存區在第一次寫入帶有未宣告欄位的文件時會記錄一則警告。

::: danger
維度寬度與索引不符的向量可以成功寫入，但永遠不會被索引，因此資料列雖然存在，卻沒有任何搜尋能傳回它。
唯一的跡象是 `FT.INFO` 中的 `hash_indexing_failures` 計數器。
向已有索引的儲存區新增欄位意味著必須重新建立索引。
:::

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，您也可以手動配置 Redis 向量儲存。
為此，您需要將 `spring-ai-redis-store` 新增至專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-redis-store</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-redis-store'
}
```

建立一個 `RedisClient` Bean：

```java
@Bean
public RedisClient jedisClient() {
    return RedisClient.builder().hostAndPort("<host>", 6379).build();
}
```

接著使用建造者模式 (Builder Pattern) 建立 `RedisVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(RedisClient jedisClient, EmbeddingModel embeddingModel) {
    return RedisVectorStore.builder(jedisClient, embeddingModel)
        .indexName("custom-index")                // 選用：預設為 "spring-ai-index"
        .prefix("custom-prefix")                  // 選用：預設為 "embedding:"
        .contentFieldName("content")              // 選用：用於文件內容的欄位
        .embeddingFieldName("embedding")          // 選用：用於向量嵌入的欄位
        .vectorAlgorithm(Algorithm.HNSW)          // 選用：HNSW 或 FLAT（預設為 HNSW）
        .distanceMetric(DistanceMetric.COSINE)    // 選用：COSINE、L2 或 IP（預設為 COSINE）
        .hnswM(16)                                // 選用：HNSW 連線數（預設為 16）
        .hnswEfConstruction(200)                  // 選用：HNSW 建置參數（預設為 200）
        .hnswEfRuntime(10)                        // 選用：HNSW 搜尋參數（預設為 10）
        .defaultRangeThreshold(0.8)               // 選用：範圍搜尋的預設半徑
        .textScorer(TextScorer.BM25)              // 選用：文字評分演算法（預設為 BM25）
        .metadataFields(                          // 選用：定義用於篩選的元資料欄位
            MetadataField.tag("country"),
            MetadataField.numeric("year"),
            MetadataField.text("description"))
        .initializeSchema(true)                   // 選用：預設為 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 選用：預設為 TokenCountBatchingStrategy
        .build();
}

// 這可以是任何 EmbeddingModel 的實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

::: info
對於篩選運算式中使用的任何元資料欄位，您必須明確列出所有元資料欄位名稱與型別（`TAG`、`TEXT` 或 `NUMERIC`）。
上述的 `metadataFields` 註冊了可用於篩選的元資料欄位：`TAG` 型別的 `country`，以及 `NUMERIC` 型別的 `year`。
:::

## 存取原生用戶端 {#_accessing_the_native_client}

Redis 向量儲存實作透過 `getNativeClient()` 方法提供了對底層原生 Redis 用戶端 (`RedisClient`) 的存取：

```java
RedisVectorStore vectorStore = context.getBean(RedisVectorStore.class);
Optional<RedisClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    RedisClient jedisClient = nativeClient.get();
    // 使用原生用戶端執行 Redis 專屬操作
}
```

原生用戶端可讓您存取可能未透過 `VectorStore` 介面公開的 Redis 專屬功能與操作。

## 距離度量 {#_distance_metrics}

Redis 向量儲存支援三種用於向量相似度的距離度量：

- ***COSINE***：餘弦相似度（預設）- 衡量向量之間夾角的餘弦值
- ***L2***：歐幾里得距離 - 衡量向量之間的直線距離
- ***IP***：內積 - 衡量向量之間的點積

每個度量都會自動標準化為 0-1 的相似度分數，其中 1 表示最相似。

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .distanceMetric(DistanceMetric.COSINE)  // 或 L2、IP
    .build();
```

## HNSW 演算法設定 {#_hnsw_algorithm_configuration}

Redis 向量儲存預設使用 HNSW (Hierarchical Navigable Small World) 演算法來執行高效的近似最近鄰搜尋。
您可以針對特定的使用案例微調 HNSW 參數：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.HNSW)
    .hnswM(32)                    // 每個節點的最大外向連線數（預設：16）
    .hnswEfConstruction(100)      // 索引建置期間的連線數（預設：200）
    .hnswEfRuntime(50)            // 搜尋期間的連線數（預設：10）
    .build();
```

參數指引：

- ***M***：較高的值可提高召回率 (recall)，但會增加記憶體使用量與索引時間。
  典型值：12-48。
- ***EF_CONSTRUCTION***：較高的值可提高索引品質，但會增加建置時間。
  典型值：100-500。
- ***EF_RUNTIME***：較高的值可提高搜尋準確度，但會增加延遲。
  典型值：10-100。

對於較小的資料集或需要精準結果時，請改用 FLAT 演算法：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.FLAT)
    .build();
```

## 文字搜尋 {#_text_search}

Redis 向量儲存利用 Redis 查詢引擎的全文搜尋功能提供文字搜尋能力。
這讓您可以根據 TEXT 欄位中的關鍵字和片語尋找文件：

```java
// 搜尋包含特定文字的文件
List<Document> textResults = vectorStore.searchByText(
    "machine learning",   // 搜尋查詢
    "content",            // 要搜尋的欄位（必須為 TEXT 型別）
    10,                   // 限制筆數
    "category == 'AI'"    // 選用的篩選運算式
);
```

文字搜尋支援：

- 單詞搜尋
- 當 `inOrder` 為 true 時具有完全相符的片語搜尋
- 當 `inOrder` 為 false 時具有 OR 語意的詞項搜尋
- 忽略常見字詞的停用詞 (stopword) 篩選
- 多種文字評分演算法

在建構時設定文字搜尋行為：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .textScorer(TextScorer.TFIDF)                    // 文字評分演算法
    .inOrder(true)                                   // 依序比對詞項
    .stopwords(Set.of("is", "a", "the", "and"))      // 忽略常見字詞
    .metadataFields(MetadataField.text("description")) // 定義 TEXT 欄位
    .build();
```

### 文字評分演算法 {#_text_scoring_algorithms}

提供數種文字評分演算法：

- ***BM25***：具有詞項飽和度 (term saturation) 的現代 TF-IDF 版本（預設）
- ***TFIDF***：經典的詞頻-逆向文件頻率 (term frequency-inverse document frequency)
- ***BM25STD***：標準化 BM25
- ***DISMAX***：最大分離度 (Disjunction max)
- ***DOCSCORE***：文件分數

分數會標準化至 0-1 範圍，以保持與向量相似度分數的一致性。

## 範圍搜尋 {#_range_search}

範圍搜尋會傳回指定半徑閾值內的所有文件，而不是固定數量的最近鄰：

```java
// 透過明確的半徑進行搜尋
List<Document> rangeResults = vectorStore.searchByRange(
    "AI and machine learning",  // 查詢
    0.8,                        // 半徑（相似度閾值）
    "category == 'AI'"          // 選用的篩選運算式
);
```

您也可以在建構時設定預設的範圍閾值：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .defaultRangeThreshold(0.8)  // 設定預設閾值
    .build();

// 使用預設閾值
List<Document> results = vectorStore.searchByRange("query");
```

當您希望擷取高於相似度閾值的所有相關文件，而不是限制在特定數量時，範圍搜尋非常有用。