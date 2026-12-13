# Couchbase

本節將逐步引導您設定 `CouchbaseSearchVectorStore`，以儲存文件嵌入（document embeddings）並使用 Couchbase 執行相似度搜尋。

[Couchbase](https://docs.couchbase.com/server/current/vector-search/vector-search.html) 是一個分散式 JSON 文件資料庫，具備關聯式資料庫管理系統（DBMS）所有所需的功能。除了其他功能之外，它還允許使用者使用基於向量的儲存與檢索來查詢資訊。

## 先決條件 {#_prerequisites}

一個正在執行的 Couchbase 執行個體。提供以下選項：
Couchbase
* [Docker](https://hub.docker.com/_/couchbase/)
* [Capella - Couchbase as a Service](https://cloud.couchbase.com/)
* [在本機安裝 Couchbase](https://www.couchbase.com/downloads/?family=couchbase-server)
* [Couchbase Kubernetes Operator](https://www.couchbase.com/downloads/?family=open-source-kubernetes)

## 自動設定 {#_auto_configuration}

::: info
Spring AI 的自動設定與 starter 模組的構件名稱發生了重大變更。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Couchbase 向量儲存庫提供了 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-couchbase</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-couchbase'
}
```

::: info
Couchbase 向量搜尋需要 Couchbase Server 7.6 或更新版本，以及 Java SDK 3.6.0 或更新版本。
:::

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

::: tip
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)小節，將 Milestone 和／或 Snapshot 儲存庫新增至您的建置檔案中。
:::

向量儲存庫實作可以預設選項為您初始化所設定的 bucket、scope、collection 以及搜尋索引，但您必須在相應的建構函式中指定 `initializeSchema` 布林值以明確啟用。

::: info
這是一項破壞性變更！在舊版 Spring AI 中，此架構初始化預設會執行。
:::

請檢視向量儲存庫的[組態參數](#couchbasevector-properties)清單，以了解預設值和設定選項。

此外，您還需要一個設定好的 `EmbeddingModel` bean。如需更多資訊，請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 小節。

現在，您可以在應用程式中自動裝配（auto-wire）`CouchbaseSearchVectorStore` 作為向量儲存庫。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 Couchbase
vectorStore.add(documents);

// 檢索與查詢相似的文件
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 組態屬性 {#couchbasevector-properties}

若要連線到 Couchbase 並使用 `CouchbaseSearchVectorStore`，您需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.properties` 提供設定：

```properties
spring.ai.openai.api-key=<key>
spring.couchbase.connection-string=<conn_string>
spring.couchbase.username=<username>
spring.couchbase.password=<password>
```

若您傾向於針對密碼或 API 金鑰等敏感資訊使用環境變數，您有多種選擇：

#### 選項 1：使用 Spring 運算式語言 (SpEL) {#_option_1_using_spring_expression_language_spel}

您可以使用自訂環境變數名稱，並使用 SpEL 在應用程式設定中引用它們：

```yaml
# 於 application.yml 中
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
# 於您的環境或 .env 檔案中
export OPENAI_API_KEY=<api-key>
export COUCHBASE_CONN_STRING=<couchbase connection string like couchbase://localhost>
export COUCHBASE_USER=<couchbase username>
export COUCHBASE_PASSWORD=<couchbase password>
```

#### 選項 2：以程式設計方式存取環境變數 {#_option_2_accessing_environment_variables_programmatically}

或者，您可以在 Java 程式碼中存取環境變數：

```java
String apiKey = System.getenv("OPENAI_API_KEY");
```

這種做法讓您在命名環境變數時保有彈性，同時避免將敏感資訊寫入應用程式組態檔案中。

::: info
若您選擇建立 shell 指令碼以便於後續工作，請務必在啟動應用程式前透過「source」檔案來執行它，即 `source <your_script_name>.sh`。
:::

Spring Boot 針對 Couchbase 叢集的自動設定功能將會建立一個 bean 執行個體，供 `CouchbaseSearchVectorStore` 使用。

以 `spring.couchbase.*` 開頭的 Spring Boot 屬性用於設定 Couchbase 叢集執行個體：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.couchbase.connection-string` | Couchbase 連線字串 | `couchbase://localhost` |
| `spring.couchbase.password` | 用於向 Couchbase 進行驗證的密碼。 | - |
| `spring.couchbase.username` | 用於向 Couchbase 進行驗證的使用者名稱。 | - |
| `spring.couchbase.env.io.minEndpoints` | 每個節點的最小通訊端（socket）數量。 | 1 |
| `spring.couchbase.env.io.maxEndpoints` | 每個節點的最大通訊端（socket）數量。 | 12 |
| `spring.couchbase.env.io.idleHttpConnectionTimeout` | HTTP 連線在關閉並從連線池中移除之前，可維持閒置的時間長度。 | 1s |
| `spring.couchbase.env.ssl.enabled` | 是否啟用 SSL 支援。除非另有指定，否則若提供了「bundle」，則會自動啟用。 | - |
| `spring.couchbase.env.ssl.bundle` | SSL bundle 名稱。 | - |
| `spring.couchbase.env.timeouts.connect` | Bucket 連線逾時時間。 | 10s |
| `spring.couchbase.env.timeouts.disconnect` | Bucket 中斷連線逾時時間。 | 10s |
| `spring.couchbase.env.timeouts.key-value` | 特定鍵值操作的逾時時間。 | 2500ms |
| `spring.couchbase.env.timeouts.key-value` | 具備持久性等級的特定鍵值操作逾時時間。 | 10s |
| `spring.couchbase.env.timeouts.key-value-durable` | 具備持久性等級的特定鍵值操作逾時時間。 | 10s |
| `spring.couchbase.env.timeouts.query` | SQL++ 查詢操作逾時時間。 | 75s |
| `spring.couchbase.env.timeouts.view` | 一般與地理空間視圖操作逾時時間。 | 75s |
| `spring.couchbase.env.timeouts.search` | 搜尋服務的逾時時間。 | 75s |
| `spring.couchbase.env.timeouts.analytics` | 分析服務的逾時時間。 | 75s |
| `spring.couchbase.env.timeouts.management` | 管理操作的逾時時間。 | 75s |

以 `spring.ai.vectorstore.couchbase.*` 前綴開頭的屬性用於設定 `CouchbaseSearchVectorStore`。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.couchbase.index-name` | 用於儲存向量的索引名稱。 | spring-ai-document-index |
| `spring.ai.vectorstore.couchbase.bucket-name` | Couchbase Bucket 的名稱，即 scope 的父層級。 | default |
| `spring.ai.vectorstore.couchbase.scope-name` | Couchbase scope 的名稱，即 collection 的父層級。搜尋查詢將在此 scope 上下文中執行。 | *default* |
| `spring.ai.vectorstore.couchbase.collection-name` | 用於儲存文件的 Couchbase collection 名稱。 | *default* |
| `spring.ai.vectorstore.couchbase.dimensions` | 向量的維度數量。若未設定，則會從現有搜尋索引中讀取大小，或者在儲存庫建立索引時從嵌入模型中取得。 | - |
| `spring.ai.vectorstore.couchbase.similarity` | 要使用的相似度函式。 | `dot_product` |
| `spring.ai.vectorstore.couchbase.optimization` | 要使用的索引最佳化方式。 | `recall` |
| `spring.ai.vectorstore.couchbase.initialize-schema` | 是否初始化所需的架構 | `false` |

可用的相似度函式如下：

- l2_norm
- dot_product

可用的索引最佳化方式如下：

- recall
- latency

更多詳細資訊請參閱 [Couchbase 文件](https://docs.couchbase.com/server/current/search/child-field-options-reference.html)中有關向量搜尋的說明。

## Upsert 支援 {#_upsert_support}

`CouchbaseSearchVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此您可以一併寫入文件以及在其他位置計算好的嵌入向量，而不需要讓儲存庫為它們產生嵌入。
再次寫入相同的 ID 將會取代整份文件，因此您省略的元資料鍵將會被移除。
向量大小是從設定的 `dimensions` 取得，或是從搜尋索引中 `embedding` 欄位的 `dims` 讀取，因此不會呼叫嵌入模型。
Couchbase 在儲存錯誤大小的向量時不會報錯，但會將該文件排除在搜尋索引之外；因此儲存庫在寫入任何內容之前會先檢查整個批次，並在大小未設定且無法從索引讀取時拒絕 upsert。
啟用 `initializeSchema` 時，若設定的 `dimensions` 與現有索引的大小不相符，啟動將會失敗。
文件是一次寫入一份，因此若中途發生失敗，較早寫入的文件仍會保留。
詳情請參閱[寫入使用者提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

## 元資料篩選 {#_metadata_filtering}

您可以在 Couchbase 儲存庫中使用通用且可移植的[元資料篩選器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'")
    .build());
```

或者以程式設計方式使用 `Filter.Expression` DSL：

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

## 手動設定 {#_manual_configuration}

您可以手動設定 Couchbase 向量儲存庫，而不使用 Spring Boot 自動設定。為此，您需要將 `spring-ai-couchbase-store` 新增至專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-couchbase-store</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-couchbase-store'
}
```

建立一個 Couchbase `Cluster` bean。
如需關於自訂 Cluster 執行個體設定的更深入資訊，請閱讀 [Couchbase 文件](https://docs.couchbase.com/java-sdk/current/hello-world/start-using-sdk.html)。

```java
@Bean
public Cluster cluster() {
    return Cluster.connect("couchbase://localhost", "username", "password");
}

```

接著使用建造者模式（builder pattern）建立 `CouchbaseSearchVectorStore` bean：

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
必須啟動以下 Couchbase 服務：Data、Query、Index、Search。雖然 Data 與 Search 可能就足夠，但 Query 和 Index 對於支援完整的元資料篩選機制而言是必要的。
:::