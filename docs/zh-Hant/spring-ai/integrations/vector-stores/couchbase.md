# Couchbase

本節將逐步引導你設定 `CouchbaseSearchVectorStore`，以儲存文件嵌入向量 (embeddings)，並使用 Couchbase 執行相似度搜尋。

[Couchbase](https://docs.couchbase.com/server/current/vector-search/vector-search.html) 是一個分散式 JSON 文件資料庫，具備關聯式 DBMS 的所有必備功能。
除了其他功能外，它還允許使用者透過基於向量的儲存與檢索來查詢資訊。

## 先決條件 {#_prerequisites}

一個執行中的 Couchbase 執行個體。
提供以下選項：
Couchbase
* [Docker](https://hub.docker.com/_/couchbase/)
* [Capella - Couchbase as a Service](https://cloud.couchbase.com/)
* [在本機安裝 Couchbase](https://www.couchbase.com/downloads/?family=couchbase-server)
* [Couchbase Kubernetes Operator](https://www.couchbase.com/downloads/?family=open-source-kubernetes)

## 自動配置 {#_auto_configuration}

Spring AI 為 Couchbase 向量存放區提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-couchbase</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-couchbase'
}
```

::: info
Couchbase 向量搜尋需要 Couchbase Server 7.6 或更新版本，以及 Java SDK 3.6.0 或更新版本。
:::

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案。
:::

::: tip
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)章節，將里程碑 (Milestone) 和/或快照 (Snapshot) 儲存庫新增至你的建置檔案。
:::

此向量存放區實作可以使用預設選項為你初始化所配置的 bucket、scope、collection 以及搜尋索引，但你必須在相應的建構函式中指定 `initializeSchema` 布林值來明確選擇啟用。

::: info
架構初始化需要明確選擇啟用。
`initialize-schema` 屬性與 `initializeSchema` builder 選項預設值均為 `false`。
:::

請檢視向量存放區的[配置參數](#couchbasevector-properties)清單，以了解預設值和配置選項。

此外，你還需要一個配置好的 `EmbeddingModel` bean。
如需更多資訊，請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 章節。

現在你可以在應用程式中將 `CouchbaseSearchVectorStore` 自動注入為向量存放區：

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Couchbase
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#couchbasevector-properties}

若要連線至 Couchbase 並使用 `CouchbaseSearchVectorStore`，你需要提供執行個體的存取詳細資訊。
配置可以透過 Spring Boot 的 `application.properties` 提供：

```properties
spring.ai.openai.api-key=<key>
spring.couchbase.connection-string=<conn_string>
spring.couchbase.username=<username>
spring.couchbase.password=<password>
```

如果你偏好針對密碼或 API 金鑰等敏感資訊使用環境變數，有以下幾種選擇：

#### 選項 1：使用 Spring 運算式語言 (SpEL) {#_option_1_using_spring_expression_language_spel}

你可以使用自訂環境變數名稱，並使用 SpEL 在應用程式配置中參照它們：

```yaml
# In application.yml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
  couchbase:
    connection-string: ${COUCHBASE_CONN_STRING}
    username: ${COUCHBASE_USER}
    password: ${COUCHBASE_PASSWORD}
```

```bash
# In your environment or .env file
export OPENAI_API_KEY=<api-key>
export COUCHBASE_CONN_STRING=<couchbase connection string like couchbase://localhost>
export COUCHBASE_USER=<couchbase username>
export COUCHBASE_PASSWORD=<couchbase password>
```

#### 選項 2：以程式化方式存取環境變數 {#_option_2_accessing_environment_variables_programmatically}

或者，你可以在 Java 程式碼中存取環境變數：

```java
String apiKey = System.getenv("OPENAI_API_KEY");
```

這種做法讓你在命名環境變數時具有彈性，同時避免將敏感資訊留在應用程式設定檔中。

::: info
如果你選擇建立 Shell 指令碼以便於未來作業，請務必在啟動應用程式之前透過「sourcing」檔案來執行它，即 `source <your_script_name>.sh`。
:::

Spring Boot 針對 Couchbase 叢集的自動配置功能將會建立一個 bean 執行個體，供 `CouchbaseSearchVectorStore` 使用。

以 `spring.couchbase.*` 開頭的 Spring Boot 屬性用於配置 Couchbase 叢集執行個體：

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `spring.couchbase.connection-string` | Couchbase 連線字串 | `couchbase://localhost` |
| `spring.couchbase.password` | 用於向 Couchbase 進行驗證的密碼。 | - |
| `spring.couchbase.username` | 用於向 Couchbase 進行驗證的使用者名稱。 | - |
| `spring.couchbase.env.io.minEndpoints` | 每個節點的最小通訊端數量。 | 1 |
| `spring.couchbase.env.io.maxEndpoints` | 每個節點的最大通訊端數量。 | 12 |
| `spring.couchbase.env.io.idleHttpConnectionTimeout` | HTTP 連線在關閉並從連線池中移除之前，可以保持閒置的時間長度。 | 1s |
| `spring.couchbase.env.ssl.enabled` | 是否啟用 SSL 支援。除非另有指定，否則如果提供了「bundle」則會自動啟用。 | - |
| `spring.couchbase.env.ssl.bundle` | SSL bundle 名稱。 | - |
| `spring.couchbase.env.timeouts.connect` | Bucket 連線逾時時間。 | 10s |
| `spring.couchbase.env.timeouts.disconnect` | Bucket 中斷連線逾時時間。 | 10s |
| `spring.couchbase.env.timeouts.key-value` | 對特定索引鍵值進行操作的逾時時間。 | 2500ms |
| `spring.couchbase.env.timeouts.key-value` | 對具有持久性層級的特定索引鍵值進行操作的逾時時間。 | 10s |
| `spring.couchbase.env.timeouts.key-value-durable` | 對具有持久性層級的特定索引鍵值進行操作的逾時時間。 | 10s |
| `spring.couchbase.env.timeouts.query` | SQL++ 查詢操作逾時時間。 | 75s |
| `spring.couchbase.env.timeouts.view` | 常規與地理空間檢視操作逾時時間。 | 75s |
| `spring.couchbase.env.timeouts.search` | 搜尋服務逾時時間。 | 75s |
| `spring.couchbase.env.timeouts.analytics` | 分析服務逾時時間。 | 75s |
| `spring.couchbase.env.timeouts.management` | 管理操作逾時時間。 | 75s |

以 `spring.ai.vectorstore.couchbase.*` 前綴開頭的屬性用於配置 `CouchbaseSearchVectorStore`。

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.couchbase.index-name` | 儲存向量的索引名稱。 | spring-ai-document-index |
| `spring.ai.vectorstore.couchbase.bucket-name` | Couchbase Bucket 的名稱，即 scope 的父層級。 | default |
| `spring.ai.vectorstore.couchbase.scope-name` | Couchbase scope 的名稱，即 collection 的父層級。搜尋查詢將在該 scope 上下文中執行。 | *default* |
| `spring.ai.vectorstore.couchbase.collection-name` | 用於儲存文件的 Couchbase collection 名稱。 | *default* |
| `spring.ai.vectorstore.couchbase.dimensions` | 向量的維度大小。如果未設定，大小會從現有的搜尋索引中讀取，或者在存放區建立索引時從嵌入模型中獲取。 | - |
| `spring.ai.vectorstore.couchbase.similarity` | 要使用的相似度函式。 | `dot_product` |
| `spring.ai.vectorstore.couchbase.optimization` | 要使用的索引最佳化策略。 | `recall` |
| `spring.ai.vectorstore.couchbase.initialize-schema` | 是否初始化所需的架構 | `false` |

可用的相似度函式如下：

- l2_norm
- dot_product

可用的索引最佳化策略如下：

- recall
- latency

更多詳細資訊請參閱有關向量搜尋的 [Couchbase 文件](https://docs.couchbase.com/server/current/search/child-field-options-reference.html)。

## Upsert 支援 {#_upsert_support}

`CouchbaseSearchVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以將文件與在其他位置計算好的嵌入向量一起寫入，而無需由存放區為它們產生嵌入。
寫入相同的 ID 將會取代整份文件，因此你未包含的元資料索引鍵將會被移除。
向量大小是從配置的 `dimensions` 中取得，或是從搜尋索引中 `embedding` 欄位的 `dims` 讀取，因此不會呼叫嵌入模型。
Couchbase 會在不報錯的情況下儲存大小錯誤的向量，但會將該文件排除在搜尋索引之外，因此存放區會在寫入任何內容之前檢查整批資料，並在維度既未配置也無法從索引讀取時拒絕 upsert 操作。
啟用 `initializeSchema` 時，如果配置的 `dimensions` 與現有索引的大小不相符，啟動將會失敗。
文件是一次寫入一個，因此中途發生失敗時，先前已寫入的文件將會保留。
詳情請參閱[寫入使用者提供的嵌入向量](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

## 元資料篩選 {#_metadata_filtering}

你可以搭配 Couchbase 存放區使用通用且具可攜性的[元資料篩選器](../../rag/vector-store/filters.md)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'")
    .build());
```

或者使用 `Filter.Expression` DSL 以程式化方式處理：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .filterExpression(b.and(
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build())
    .build());
```

::: info
這些篩選運算式會轉換為等效的 Couchbase SQL++ 篩選條件。
:::

## 手動配置 {#_manual_configuration}

你可以手動配置 Couchbase 向量存放區，而不用 Spring Boot 自動配置。
為此，你需要在專案中新增 `spring-ai-couchbase-store`：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-couchbase-store</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-couchbase-store'
}
```

建立一個 Couchbase `Cluster` bean。
閱讀 [Couchbase 文件](https://docs.couchbase.com/java-sdk/current/hello-world/start-using-sdk.html)以取得關於配置自訂 Cluster 執行個體的更深入資訊。

```java
@Bean
public Cluster cluster() {
    return Cluster.connect("couchbase://localhost", "username", "password");
}

```

然後使用 Builder 模式建立 `CouchbaseSearchVectorStore` bean：

```java
@Bean
public VectorStore couchbaseSearchVectorStore(Cluster cluster,
                                              EmbeddingModel embeddingModel,
                                              Boolean initializeSchema) {
    return CouchbaseSearchVectorStore
            .builder(cluster, embeddingModel)
            .bucketName("test")
            .scopeName("test")
            .collectionName("test")
            .initializeSchema(initializeSchema)
            .build();
}

// 這可以是任何 EmbeddingModel 實作。
@Bean
public EmbeddingModel embeddingModel() {
    return OpenAiEmbeddingModel.builder()
            .options(OpenAiEmbeddingOptions.builder().apiKey(this.openaiKey).build())
            .build();
}
```

## 限制 {#_limitations}

::: info
必須啟用以下 Couchbase 服務：Data、Query、Index、Search。
雖然 Data 和 Search 可能就已足夠，但 Query 和 Index 是支援完整元資料篩選機制所必需的。
:::