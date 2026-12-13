# Elasticsearch

本節將引導你設定 Elasticsearch `VectorStore`，以儲存文件嵌入向量並執行相似度搜尋。

[Elasticsearch](https://www.elastic.co/elasticsearch) 是一個基於 Apache Lucene 程式庫的開源搜尋與分析引擎。

## 先決條件 {#_prerequisites}

一個正在執行的 Elasticsearch 執行個體。可使用以下選項：

- [Docker](https://hub.docker.com/_/elasticsearch/)
- [自行管理的 Elasticsearch](https://www.elastic.co/guide/en/elasticsearch/reference/current/install-elasticsearch.html#elasticsearch-install-packages)
- [Elastic Cloud](https://www.elastic.co/cloud/elasticsearch-service/signup?page=docs&amp;placement=docs-body)

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置、starter 模組的構件名稱發生了重大變更。
若要了解更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Elasticsearch 向量存儲提供 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-elasticsearch</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-elasticsearch'
}
```

:::

:::: info
對於 3.3.0 之前的 spring-boot 版本，必須明確新增版本大於 8.13.3 的 elasticsearch-java 相依性，否則使用的舊版本將與執行的查詢不相容：

::: code-group

```xml [Maven]
<dependency>
    <groupId>co.elastic.clients</groupId>
    <artifactId>elasticsearch-java</artifactId>
    <version>8.13.3</version>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'co.elastic.clients:elasticsearch-java:8.13.3'
}
```

:::
::::

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案。
:::

::: tip
請參閱[構件儲存庫](../../getting-started.md#artifact-repositories)小節，將 Maven Central 和/或 Snapshot 儲存庫新增至你的建置檔案。
:::

向量存儲實作可以為你初始化所需的架構，但你必須透過在適當的建構函式中指定 `initializeSchema` 布林值，或在 `application.properties` 檔案中設定 `…initialize-schema=true` 來選擇啟用。
或者，你可以選擇停用初始化，並使用 Elasticsearch 客戶端手動建立索引；若索引需要進階對應或額外配置，這將會非常實用。

::: info
這是一項重大變更（breaking change）！在 Spring AI 的早期版本中，此架構初始化預設會自動執行。
:::

請查看向量存儲的[配置參數](#elasticsearchvector-properties)清單，以了解預設值和配置選項。
這些屬性也可以透過配置 `ElasticsearchVectorStoreOptions` Bean 來設定。

此外，你還需要一個已配置的 `EmbeddingModel` Bean。若要了解更多資訊，請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 小節。

現在你可以在應用程式中將 `ElasticsearchVectorStore` 自動裝配（auto-wire）為向量存儲。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 Elasticsearch
vectorStore.add(documents);

// 擷取與查詢相似的文件
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#elasticsearchvector-properties}

若要連線至 Elasticsearch 並使用 `ElasticsearchVectorStore`，你需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡易的配置，

```yaml
spring:
  elasticsearch:
    uris: <elasticsearch instance URIs>
    username: <elasticsearch username>
    password: <elasticsearch password>
  ai:
    vectorstore:
      elasticsearch:
        initialize-schema: true
        index-name: custom-index
        dimensions: 1536
        similarity: cosine
```

以 `spring.elasticsearch.*` 開頭的 Spring Boot 屬性用於配置 Elasticsearch 客戶端：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.elasticsearch.connection-timeout` | 與 Elasticsearch 通訊時使用的連線逾時。 | `1s` |
| `spring.elasticsearch.password` | 用於向 Elasticsearch 進行驗證的密碼。 | - |
| `spring.elasticsearch.username` | 用於向 Elasticsearch 進行驗證的使用者名稱。 | - |
| `spring.elasticsearch.uris` | 要使用的 Elasticsearch 執行個體以逗號分隔的清單。 | `http://localhost:9200` |
| `spring.elasticsearch.path-prefix` | 新增至傳送給 Elasticsearch 之每個請求路徑的前綴。 | - |
| `spring.elasticsearch.restclient.sniffer.delay-after-failure` | 失敗後排程的 sniff 執行延遲。 | `1m` |
| `spring.elasticsearch.restclient.sniffer.interval` | 連續常規 sniff 執行之間的間隔。 | `5m` |
| `spring.elasticsearch.restclient.ssl.bundle` | SSL bundle 名稱。 | - |
| `spring.elasticsearch.socket-keep-alive` | 是否在客戶端與 Elasticsearch 之間啟用通訊端保持連線（socket keep alive）。 | `false` |
| `spring.elasticsearch.socket-timeout` | 與 Elasticsearch 通訊時使用的通訊端逾時（socket timeout）。 | `30s` |

以 `spring.ai.vectorstore.elasticsearch.*` 開頭的屬性用於配置 `ElasticsearchVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.elasticsearch.initialize-schema` | 是否初始化所需的架構 | `false` |
| `spring.ai.vectorstore.elasticsearch.index-name` | 用於儲存向量的索引名稱 | `spring-ai-document-index` |
| `spring.ai.vectorstore.elasticsearch.dimensions` | 向量的維度數量 | `1536` |
| `spring.ai.vectorstore.elasticsearch.similarity` | 要使用的相似度函式 | `cosine` |
| `spring.ai.vectorstore.elasticsearch.embedding-field-name` | 要進行搜尋的向量欄位名稱 | `embedding` |

可用的相似度函式如下：

- `cosine` - 預設值，適用於大多數使用案例。測量向量之間的餘弦相似度。
- `l2_norm` - 向量之間的歐幾里得距離。值越低表示相似度越高。
- `dot_product` - 正規化向量的最佳效能（例如 OpenAI 嵌入向量）。

更多詳細資訊請參閱密集向量（dense vector）的 [Elasticsearch 文件](https://www.elastic.co/guide/en/elasticsearch/reference/master/dense-vector.html#dense-vector-params)。

## 元資料篩選 {#_metadata_filtering}

你也可以在 Elasticsearch 中利用通用且可移植的[元資料篩選器](./vectordbs.md#metadata-filters)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

或是透過程式化方式使用 `Filter.Expression` DSL：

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
這些（可移植的）篩選運算式會自動轉換為 Elasticsearch 專屬的[查詢字串查詢（Query string query）](https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-query-string-query.html)。
:::

例如，這個可移植的篩選運算式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

會轉換為 Elasticsearch 專屬的篩選格式：

```text
(metadata.author:john OR jill) AND metadata.article_type:blog
```

## Upsert 支援 {#_upsert_support}

`ElasticsearchVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以將文件與在其他地方計算出的嵌入向量一起寫入，而無需由存儲庫來進行嵌入。
再次寫入相同的 ID 會取代現有的列，因此使用固定 ID 重新執行不會產生重複資料。
詳細資訊請參閱[寫入使用者提供的嵌入向量](./vectordbs.md#writing-precomputed-embeddings)。

## 手動配置 {#_manual_configuration}

你可以手動配置 Elasticsearch 向量存儲，而不是使用 Spring Boot 自動配置。為此，你需要將 `spring-ai-elasticsearch-store` 新增至你的專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elasticsearch-store</artifactId>
</dependency>
```

或新增至你的 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elasticsearch-store'
}
```

建立 Elasticsearch `Rest5Client` Bean。
請閱讀 [Elasticsearch 文件](https://www.elastic.co/guide/en/elasticsearch/client/java-api-client/current/java-rest-low-usage-initialization.html)，以深入了解自訂 `Rest5Client` 的配置。

```java
@Bean
public Rest5Client restClient() {
    return Rest5Client.builder(new HttpHost("<host>", 9200, "http"))
        .setDefaultHeaders(new Header[]{
            new BasicHeader("Authorization", "Basic <encoded username and password>")
        })
        .build();
}
```

接著使用 Builder 模式建立 `ElasticsearchVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(Rest5Client restClient, EmbeddingModel embeddingModel) {
    ElasticsearchVectorStoreOptions options = new ElasticsearchVectorStoreOptions();
    options.setIndexName("custom-index");    // 選用：預設為 "spring-ai-document-index"
    options.setSimilarity(COSINE);           // 選用：預設為 COSINE
    options.setDimensions(1536);             // 選用：預設為模型維度或 1536

    return ElasticsearchVectorStore.builder(restClient, embeddingModel)
        .options(options)                     // 選用：使用自訂選項
        .initializeSchema(true)               // 選用：預設為 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 選用：預設為 TokenCountBatchingStrategy
        .build();
}

// 這可以是任何 EmbeddingModel 實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 存取原生客戶端 {#_accessing_the_native_client}

Elasticsearch 向量存儲實作透過 `getNativeClient()` 方法提供對底層原生 Elasticsearch 客戶端（`ElasticsearchClient`）的存取：

```java
ElasticsearchVectorStore vectorStore = context.getBean(ElasticsearchVectorStore.class);
Optional<ElasticsearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    ElasticsearchClient client = nativeClient.get();
    // 使用原生客戶端執行 Elasticsearch 特定的操作
}
```

原生客戶端可讓你存取可能未透過 `VectorStore` 介面公開的 Elasticsearch 特定功能與操作。