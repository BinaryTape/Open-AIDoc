# Redis

本節將引導你設定 `RedisVectorStore`，以儲存文件嵌入 (document embeddings) 並執行相似度搜尋。

[Redis](https://redis.io) 是一個開源（採用 BSD 授權）的記憶體內資料結構存放區，可用作資料庫、快取、訊息代理器 (message broker) 和串流引擎。Redis 提供了多種資料結構，例如字串 (strings)、雜湊 (hashes)、清單 (lists)、集合 (sets)、具有範圍查詢的排序集合 (sorted sets)、位元圖 (bitmaps)、超日誌 (hyperloglogs)、地理空間索引 (geospatial indexes) 以及串流 (streams)。

[Redis 搜尋與查詢 (Redis Search and Query)](https://redis.io/docs/interact/search-and-query/) 擴充了 Redis OSS 的核心功能，使你能將 Redis 用作向量資料庫：

- 在雜湊或 JSON 文件中儲存向量及相關的元資料
- 擷取向量
- 執行向量相似度搜尋 (KNN)
- 透過半徑閾值執行基於範圍的向量搜尋
- 在 TEXT 欄位上執行全文搜尋
- 支援多種距離度量標準（COSINE、L2、IP）和向量演算法（HNSW、FLAT）

## 先決條件 {#_prerequisites}

1. 一個 Redis Stack 執行個體

   - [Redis Cloud](https://app.redislabs.com/#/)（推薦）
   - [Docker](https://hub.docker.com/r/redis/redis-stack) 映像 *redis/redis-stack:latest*

2. 用於計算文件嵌入的 `EmbeddingModel` 執行個體。有幾種可用的選項：

   - 如有需要，提供 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `RedisVectorStore` 儲存的嵌入。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置與 starter 模組的構件名稱發生了重大變更。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Redis 向量存放區提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至建置檔案中。
:::

::: tip
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)章節，將 Maven Central 和/或 Snapshot 存放庫新增至建置檔案中。
:::

向量存放區實作可以為你初始化必要的架構，但你必須透過在適當的建構函式中指定 `initializeSchema` 布林值，或在 `application.properties` 檔案中設定 `…initialize-schema=true` 來選擇啟用。

::: info
這是一項破壞性變更！在舊版 Spring AI 中，此架構初始化預設是啟用的。
:::

請檢視向量存放區的[配置參數](#redisvector-properties)清單，以了解預設值和配置選項。

此外，你還需要一個配置好的 `EmbeddingModel` Bean。如需更多資訊，請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 章節。

現在你可以在應用程式中將 `RedisVectorStore` 自動裝配 (auto-wire) 為向量存放區。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 Redis
vectorStore.add(documents);

// 擷取與查詢相似的文件
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

若要在自動配置的 Redis 架構中包含自訂元資料欄位，請定義一個 `List<RedisVectorStore.MetadataField>` Bean：

```java
@Bean
List<RedisVectorStore.MetadataField> redisMetadataFields() {
    return List.of(RedisVectorStore.MetadataField.tag("conversationId"));
}
```

### 配置屬性 {#redisvector-properties}

若要連線至 Redis 並使用 `RedisVectorStore`，你需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡易的配置：

```yaml
spring:
  data:
    redis:
      url: <redis instance url>
  ai:
    vectorstore:
      redis:
        initialize-schema: true
        index-name: custom-index
        prefix: custom-prefix
```

或者，針對 Redis 連線配置，也可以透過 Spring Boot 的 *application.properties* 提供簡易配置：

```properties
spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.data.redis.username=default
spring.data.redis.password=

```

以 `spring.ai.vectorstore.redis.*` 開頭的屬性用於配置 `RedisVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.initialize-schema` | 是否初始化必要的架構 | `false` |
| `spring.ai.vectorstore.redis.index-name` | 儲存向量的索引名稱 | `spring-ai-index` |
| `spring.ai.vectorstore.redis.prefix` | Redis 索引鍵的前綴 | `embedding:` |
| `spring.ai.vectorstore.redis.dimensions` | 索引的向量大小。決定由 `initialize-schema` 建立的索引大小，同時也是 `upsert` 檢查向量時所依據的大小。若未設定，則會從現有索引讀取，或取自 `EmbeddingModel`。 | - |
| `spring.ai.vectorstore.redis.distance-metric` | 向量相似度的距離度量標準（COSINE、L2、IP） | `COSINE` |
| `spring.ai.vectorstore.redis.vector-algorithm` | 向量索引演算法（HNSW、FLAT） | `HNSW` |
| `spring.ai.vectorstore.redis.hnsw-m` | HNSW：最大傳出連線數 | `16` |
| `spring.ai.vectorstore.redis.hnsw-ef-construction` | HNSW：索引建置期間的最大連線數 | `200` |
| `spring.ai.vectorstore.redis.hnsw-ef-runtime` | HNSW：搜尋期間要考慮的連線數 | `10` |
| `spring.ai.vectorstore.redis.default-range-threshold` | 範圍搜尋的預設半徑閾值 | `0.8` |
| `spring.ai.vectorstore.redis.text-scorer` | 文字評分演算法（BM25、TFIDF、BM25STD、DISMAX、DOCSCORE） | `BM25` |

## 元資料篩選 {#_metadata_filtering}

你也可以在 Redis 中利用通用且具可移植性的[元資料篩選器](./vectordbs.md#metadata-filters)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或者透過程式設計方式使用 `Filter.Expression` DSL：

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
這些（可移植的）篩選運算式會自動轉換為 [Redis 搜尋查詢](https://redis.io/docs/interact/search-and-query/query/)。
:::

例如，這個可移植的篩選運算式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

會轉換為專屬的 Redis 篩選格式：

```text
@country:{UK | NL} @year:[2020 inf]
```

## Upsert 支援 {#_upsert_support}

`RedisVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以將文件連同在其他位置計算好的嵌入一起寫入，而無需由存放區來進行嵌入。
再次寫入相同的 ID 會取代現有的列，因此使用穩定的 ID 重新執行不會產生重複項目。
詳情請參閱[寫入使用者提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

Redis 會儲存你寫入的每個元資料索引鍵，但搜尋僅會傳回透過 `metadataFields` 宣告的欄位，其他欄位則會遺失。
請務必宣告需要傳回的索引鍵，而不僅僅是作為篩選條件的索引鍵：

```java
RedisVectorStore.builder(jedisClient, embeddingModel)
    .metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))
    .initializeSchema(true)
    .build();
```

當存放區首次寫入包含未宣告欄位的文件時，會記錄一則警告。

::: danger
寬度與索引不符的向量仍會寫入成功，但永遠不會被建立索引，因此該列雖存在但不會被任何搜尋傳回。
唯一的線索是 `FT.INFO` 中的 `hash_indexing_failures` 計數器。
若要向已有索引的存放區新增欄位，代表必須重新建立該索引。
:::

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，你也可以手動配置 Redis 向量存放區。為此，你需要將 `spring-ai-redis-store` 新增至你的專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-redis-store</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中：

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

然後使用 Builder 模式建立 `RedisVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(RedisClient jedisClient, EmbeddingModel embeddingModel) {
    return RedisVectorStore.builder(jedisClient, embeddingModel)
        .indexName("custom-index")                // 選用：預設為 "spring-ai-index"
        .prefix("custom-prefix")                  // 選用：預設為 "embedding:"
        .contentFieldName("content")              // 選用：文件內容欄位
        .embeddingFieldName("embedding")          // 選用：向量嵌入欄位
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

// 這可以是任何 EmbeddingModel 實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

::: info
對於篩選運算式中使用的任何元資料欄位，你必須明確列出所有元資料欄位名稱及其型別（`TAG`、`TEXT` 或 `NUMERIC`）。
上述的 `metadataFields` 註冊了可篩選的元資料欄位：型別為 `TAG` 的 `country`，以及型別為 `NUMERIC` 的 `year`。
:::

## 存取原生客戶端 {#_accessing_the_native_client}

Redis 向量存放區實作可透過 `getNativeClient()` 方法存取底層的原生 Redis 客戶端 (`RedisClient`)：

```java
RedisVectorStore vectorStore = context.getBean(RedisVectorStore.class);
Optional<RedisClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    RedisClient jedisClient = nativeClient.get();
    // 使用原生客戶端執行 Redis 專屬操作
}
```

原生客戶端可讓你存取可能未透過 `VectorStore` 介面公開的 Redis 專屬功能和操作。

## 距離度量標準 {#_distance_metrics}

Redis 向量存放區支援三種向量相似度的距離度量標準：

- ***COSINE***：餘弦相似度（預設）- 測量向量之間夾角的餘弦值
- ***L2***：歐氏距離 - 測量向量之間的直線距離
- ***IP***：內積 (Inner Product) - 測量向量之間的點積

每個度量標準都會自動正規化為 0 到 1 的相似度分數，其中 1 代表最相似。

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .distanceMetric(DistanceMetric.COSINE)  // 或 L2, IP
    .build();
```

## HNSW 演算法配置 {#_hnsw_algorithm_configuration}

Redis 向量存放區預設使用 HNSW (Hierarchical Navigable Small World) 演算法進行高效的近似最近鄰搜尋。你可以針對特定使用案例微調 HNSW 參數：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.HNSW)
    .hnswM(32)                    // 每個節點的最大傳出連線數（預設：16）
    .hnswEfConstruction(100)      // 索引建置期間的連線數（預設：200）
    .hnswEfRuntime(50)            // 搜尋期間的連線數（預設：10）
    .build();
```

參數指引：

- ***M***：較高的值可提高召回率 (recall)，但會增加記憶體使用量與索引時間。典型值：12-48。
- ***EF_CONSTRUCTION***：較高的值可提高索引品質，但會增加建置時間。典型值：100-500。
- ***EF_RUNTIME***：較高的值可提高搜尋精確度，但會增加延遲。典型值：10-100。

對於較小的資料集或需要精確結果的情況，請改用 FLAT 演算法：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.FLAT)
    .build();
```

## 文字搜尋 {#_text_search}

Redis 向量存放區利用 Redis 查詢引擎的全文搜尋功能提供文字搜尋能力。這使你能夠根據 TEXT 欄位中的關鍵字和詞組尋找文件：

```java
// 搜尋包含特定文字的文件
List<Document> textResults = vectorStore.searchByText(
    "machine learning",   // 搜尋查詢
    "content",            // 要搜尋的欄位（必須為 TEXT 型別）
    10,                   // 數量上限
    "category == 'AI'"    // 選用的篩選運算式
);
```

文字搜尋支援：

- 單字搜尋
- 當 `inOrder` 為 true 時進行精準配對的詞組搜尋
- 當 `inOrder` 為 false 時具有 OR 語意的詞彙搜尋
- 停用詞篩選以忽略常見字詞
- 多種文字評分演算法

在建構時配置文字搜尋行為：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .textScorer(TextScorer.TFIDF)                    // 文字評分演算法
    .inOrder(true)                                   // 依序配對詞彙
    .stopwords(Set.of("is", "a", "the", "and"))      // 忽略常見字詞
    .metadataFields(MetadataField.text("description")) // 定義 TEXT 欄位
    .build();
```

### 文字評分演算法 {#_text_scoring_algorithms}

提供多種文字評分演算法：

- ***BM25***：具有詞頻飽和度的現代 TF-IDF 版本（預設）
- ***TFIDF***：經典的詞頻-逆文件頻率 (term frequency-inverse document frequency)
- ***BM25STD***：標準化 BM25
- ***DISMAX***：析取最大化 (Disjunction max)
- ***DOCSCORE***：文件評分

分數會正規化為 0 到 1 的範圍，以與向量相似度分數保持一致。

## 範圍搜尋 {#_range_search}

範圍搜尋會傳回指定半徑閾值內的所有文件，而非固定數量的最近鄰：

```java
// 使用明確半徑進行搜尋
List<Document> rangeResults = vectorStore.searchByRange(
    "AI and machine learning",  // 查詢
    0.8,                        // 半徑（相似度閾值）
    "category == 'AI'"          // 選用的篩選運算式
);
```

你也可以在建構時設定預設的範圍閾值：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .defaultRangeThreshold(0.8)  // 設定預設閾值
    .build();

// 使用預設閾值
List<Document> results = vectorStore.searchByRange("query");
```

當你想要擷取高於相似度閾值的所有相關文件，而不是限制特定數量時，範圍搜尋非常實用。

## 語意快取 {#_semantic_caching}

語意快取 (Semantic caching) 是一項強大的最佳化技術，它利用 Redis 向量搜尋功能，根據使用者查詢的**語意相似度**而非精確的字串配對來快取與擷取 AI 對話回應。
即使使用者以不同的方式表達相似的問題，這也能實現智慧型的回應重用。

### 為什麼需要語意快取？ {#_why_semantic_caching}

傳統快取依賴精確的索引鍵配對，當使用者用不同措辭提出語意相同的問題時，傳統快取就會失效：

- "What is the capital of France?"（法國的首都是哪裡？）
- "Tell me France’s capital city"（告訴我法國的首都城市）
- "Which city is the capital of France?"（哪座城市是法國的首都？）

這三個查詢都有相同的答案，但傳統快取會將它們視為不同的請求，從而導致多餘的 LLM API 呼叫。
語意快取透過使用向量嵌入比較查詢的**含義**來解決這個問題。

***優勢：***

- ***降低 API 成本***：避免對昂貴的 LLM API 進行多餘的呼叫
- ***降低延遲***：立即傳回快取的回應，而無需等待模型推論
- ***提高擴充性***：處理更高的查詢量，而不會造成 API 成本成比例增加
- ***一致的回應***：針對語意相似的問題傳回完全相同的答案

### 自動配置 {#_auto_configuration_2}

Spring AI 為 Redis 語意快取提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis-semantic-cache</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis-semantic-cache'
}
```

::: tip
自動配置提供了一個針對語意快取進行最佳化的預設嵌入模型 (`redis/langcache-embed-v1`)。
你可以透過提供自己的 `EmbeddingModel` Bean 來覆寫此設定。
:::

### 配置屬性 {#semantic-cache-properties}

以 `spring.ai.vectorstore.redis.semantic-cache.*` 開頭的屬性用於配置語意快取：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.semantic-cache.enabled` | 啟用或停用語意快取 | `true` |
| `spring.ai.vectorstore.redis.semantic-cache.host` | Redis 伺服器主機 | `localhost` |
| `spring.ai.vectorstore.redis.semantic-cache.port` | Redis 伺服器連接埠 | `6379` |
| `spring.ai.vectorstore.redis.semantic-cache.similarity-threshold` | 快取命中的相似度閾值 (0.0-1.0)。較高的值需要更相近的語意配對。 | `0.95` |
| `spring.ai.vectorstore.redis.semantic-cache.index-name` | 快取項目的 Redis 搜尋索引名稱 | `semantic-cache-index` |
| `spring.ai.vectorstore.redis.semantic-cache.prefix` | Redis 中快取項目的索引鍵前綴 | `semantic-cache:` |
| `spring.ai.vectorstore.redis.semantic-cache.ttl` | 自動配置的 `SemanticCacheAdvisor` 所快取的回應存活時間 (TTL)，例如 `1h`。未設定時，快取的回應永不過期。 | - |

`application.yml` 中的配置範例：

```yaml
spring:
  ai:
    vectorstore:
      redis:
        semantic-cache:
          enabled: true
          host: localhost
          port: 6379
          similarity-threshold: 0.85
          index-name: my-app-cache
          prefix: "my-app:semantic-cache:"
```

### 使用 SemanticCacheAdvisor {#_using_the_semanticcacheadvisor}

`SemanticCacheAdvisor` 與 Spring AI 的 `ChatClient` Advisor 模式無縫整合。
它會自動快取回應，並針對相似的查詢傳回快取結果。
該 Advisor 需要一個 `SemanticCacheScopeResolver` 來決定哪些請求可以共用快取回應，請參閱[快取作用域](#semantic-cache-scope)：

```java
@Autowired
private SemanticCache semanticCache;

@Autowired
private ChatModel chatModel;

public void example() {
    // 建立快取 Advisor，在所有使用者之間共用快取回應
    SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
        .cache(semanticCache)
        .scopeResolver(request -> "shared")
        .build();

    // 第一次查詢 - 呼叫 LLM 並快取回應
    ChatResponse response1 = ChatClient.builder(chatModel)
        .build()
        .prompt("What is the capital of France?")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // 相似查詢 - 傳回快取回應（不呼叫 LLM）
    ChatResponse response2 = ChatClient.builder(chatModel)
        .build()
        .prompt("Tell me the capital city of France")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // response1 與 response2 包含相同的快取答案
}
```

此 Advisor 會自動：

1. 在呼叫 LLM 之前檢查快取中是否存在語意相似的查詢
2. 當找到高於相似度閾值的配對時傳回快取回應
3. 在 LLM 成功呼叫後快取新回應
4. 同時支援同步與串流對話操作

::: info
僅當應用程式定義了 `SemanticCacheScopeResolver` Bean 時，自動配置才會註冊 `SemanticCacheAdvisor` Bean。
:::

### 快取作用域 {#semantic-cache-scope}

語意快取會將為某個請求產生的回應傳回給任何其他語意相似的請求。
在多使用者應用程式中，與其他使用者提出相似問題的使用者可能會存取到該使用者的資料。

為防止這種情況，`SemanticCacheAdvisor` 需要一個 `SemanticCacheScopeResolver`。
該解析器可以存取 `ChatClientRequest` 並傳回請求的作用域（例如租戶或使用者識別碼）。
快取回應僅在解析為相同作用域的請求之間共用。
當解析器傳回 `null` 或空白字串時，請求將繞過快取：不會從快取讀取或寫入任何內容。

一種方法是將作用域作為 Advisor 參數傳遞，該參數最終會進入請求上下文 (request context)：

```java
@Bean
public SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}

// 針對每個請求
ChatResponse response = chatClient.prompt()
    .user("What is my account balance?")
    .advisors(a -> a.param("tenantId", tenantId))
    .call()
    .chatResponse();
```

::: warning
作用域必須來自受信任的來源（例如經過驗證的主體），而不是終端使用者可以自訂的值。
對於串流請求，解析器可能會在與發出請求不同的執行緒上叫用，因此請優先選擇請求上下文，而不是綁定執行緒的狀態（例如 SpringSecurity 的 `SecurityContextHolder`）。
:::

僅當所有使用者都應共用相同的快取回應時，才傳回常數。

### 直接使用快取 {#_direct_cache_usage}

你也可以直接與 `SemanticCache` 互動以進行精細控制：

```java
@Autowired
private SemanticCache semanticCache;

// 儲存包含查詢的回應
semanticCache.set("What is the capital of France?", chatResponse);

// 儲存帶有 TTL（存活時間）的回應以實現自動過期
semanticCache.set("What's the weather today?", weatherResponse, Duration.ofHours(1));

// 擷取語意相似的回應
Optional<ChatResponse> cached = semanticCache.get("Tell me France's capital");

if (cached.isPresent()) {
    // 使用快取的回應
    String answer = cached.get().getResult().getOutput().getText();
}

// 清除所有快取項目
semanticCache.clear();
```

### 手動配置 {#_manual_configuration_2}

如需更多控制權，你可以手動配置語意快取組件：

```java
@Configuration
public class SemanticCacheConfig {

    @Bean
    public RedisClient jedisClient() {
        return RedisClient.builder().hostAndPort("localhost", 6379).build();
    }

    @Bean
    public SemanticCache semanticCache(RedisClient jedisClient, EmbeddingModel embeddingModel) {
        return DefaultSemanticCache.builder()
            .jedisClient(jedisClient)
            .embeddingModel(embeddingModel)
            .distanceThreshold(0.3)           // 越低 = 配對越嚴格
            .indexName("my-semantic-cache")
            .prefix("cache:")
            .build();
    }

    @Bean
    public SemanticCacheAdvisor semanticCacheAdvisor(SemanticCache cache) {
        return SemanticCacheAdvisor.builder()
            .cache(cache)
            .scopeResolver(request -> (String) request.context().get("tenantId"))
            .build();
    }
}
```

### 使用命名空間隔離快取 {#_cache_isolation_with_namespaces}

對於多租戶應用程式或需要獨立快取空間的情況，請使用不同的索引名稱來隔離快取項目：

```java
// 為不同使用者或上下文建立隔離的快取
SemanticCache user1Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-1-cache")
    .build();

SemanticCache user2Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-2-cache")
    .build();

// 每個使用者獲得各自獨立的快取空間
SemanticCacheAdvisor user1Advisor = SemanticCacheAdvisor.builder()
    .cache(user1Cache)
    .scopeResolver(request -> "user-1")
    .build();
```

### 系統提示詞隔離 {#_system_prompt_isolation}

作用域是 `SemanticCacheAdvisor` 唯一的隔離界限：在同一作用域內，具有不同系統提示詞 (system prompts) 的請求仍會共用快取回應。
具有多個 AI 角色或上下文相依行為的應用程式，可以透過在作用域中包含系統提示詞來進行隔離，這樣即使相同的 user 查詢搭配不同的系統提示詞，也會傳回不同的快取回應。

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> {
        String tenantId = (String) request.context().get("tenantId");
        // 無租戶則無作用域：繞過快取，而不是共用 "null" 作用域
        return (tenantId != null) ? tenantId + "|" + request.prompt().getSystemMessage().getText() : null;
    })
    .build();

// 使用技術支援角色的查詢
ChatResponse technicalResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 使用客戶服務角色的相同查詢 - 快取未命中（不同上下文）
ChatResponse serviceResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a friendly customer service agent. Keep responses brief and helpful.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 再次使用技術支援角色的相同查詢 - 快取命中
ChatResponse technicalAgain = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();
// 傳回快取的技術回應
```

***運作原理：***

Advisor 會計算作用域的確定性雜湊，並在儲存與擷取快取回應時將其用作元資料篩選器：

- 相同作用域 + 語意相似的 user 問題 → 快取命中
- 不同作用域 → 快取未命中（無論 user 問題為何）
- 透過上述的作用域解析器，不同的系統提示詞會產生不同的作用域，進而導致快取未命中

### 上下文感知快取 API {#_context_aware_cache_api}

對於進階使用案例，你可以直接使用上下文感知快取方法：

```java
// 儲存帶有明確上下文雜湊的回應
String contextHash = "technical-support-context";
semanticCache.set("How do I reset my password?", response, contextHash);

// 透過上下文篩選進行擷取
Optional<ChatResponse> cached = semanticCache.get("How do I reset my password?", contextHash);

// 不同的上下文雜湊會傳回空值（未配對）
Optional<ChatResponse> otherContext = semanticCache.get("How do I reset my password?", "billing-context");
```

### 微調相似度閾值 {#_tuning_the_similarity_threshold}

相似度閾值決定了查詢必須與快取項目的配對緊密程度才算命中。
閾值以介於 0.0 到 1.0 之間的值表示：

- ***較高閾值（例如 0.95）***：需要非常嚴謹的語意配對。
  減少誤判 (false positives)，但可能會錯過有效的快取命中。
- ***較低閾值（例如 0.70）***：允許更廣泛的語意配對。
  提高快取命中率，但可能會傳回關聯度較低的快取回應。

```java
// 嚴格配對 - 只有非常相似的查詢才會命中快取
SemanticCache strictCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.2)  // 嚴格（基於距離，越低 = 越嚴格）
    .build();

// 寬鬆配對 - 接受更廣泛的語意相似度
SemanticCache lenientCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.5)  // 寬鬆
    .build();
```

::: tip
建議先從較高的閾值（較嚴格的配對）開始，然後根據應用程式對語意差異的容忍度逐漸降低。
:::

### TTL 與快取過期 {#_ttl_and_cache_expiration}

快取回應可以配置存活時間 (TTL) 以實現自動過期。
這對於具有時效性的資料至關重要：

```java
// 快取天氣資料 1 小時
semanticCache.set("What's the weather in New York?", weatherResponse, Duration.ofHours(1));

// 無限期快取一般常識（無 TTL）
semanticCache.set("What is photosynthesis?", scienceResponse);

// Redis 會自動移除過期的項目
```

`SemanticCacheAdvisor` 預設在儲存快取回應時不帶 TTL，因此它們永不過期。
可以在 Advisor 上配置 TTL，或者透過自動配置 Advisor 的 `spring.ai.vectorstore.redis.semantic-cache.ttl` 屬性來配置 TTL 以使其過期。
這也能限制為某個請求產生的回應可供相同作用域的其他請求存取的時間長度：

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .ttl(Duration.ofHours(1))
    .build();
```

::: info
設定 TTL 需要 `DefaultSemanticCache` 由 `RedisVectorStore` 支援，否則儲存回應時將失敗並拋出 `UnsupportedOperationException`，而不是儲存一個永不過期的項目。
:::

### 運作原理 {#_how_it_works}

語意快取依循以下流程運作：

1. ***查詢嵌入***：當查詢傳入時，會使用配置的 `EmbeddingModel` 將其轉換為向量嵌入
2. ***向量搜尋***：Redis 執行基於範圍的向量搜尋 (`VECTOR_RANGE`)，以尋找相似度閾值內的快取項目
3. ***快取命中***：如果找到語意相似的查詢，則立即傳回快取的 `ChatResponse`
4. ***快取未命中***：如果未找到配對，查詢將繼續傳送給 LLM，並將回應快取以供日後使用

該實作利用 Redis 高效的向量索引（HNSW 演算法），即使在快取規模較大時也能進行快速的相似度搜尋。