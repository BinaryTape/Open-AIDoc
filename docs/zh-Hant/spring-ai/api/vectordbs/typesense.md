# Typesense

本節將逐步引導你設定 `TypesenseVectorStore`，以儲存文件嵌入 (embeddings) 並執行相似度搜尋。

[Typesense](https://typesense.org) 是一個開源且具備拼寫容錯能力的搜尋引擎，針對低於 50 毫秒的即時搜尋進行了最佳化，同時提供直覺的開發者體驗。它提供向量搜尋功能，可讓你在儲存與查詢一般搜尋資料的同時，一併處理高維度向量。

## 先決條件 {#_prerequisites}

- 正在運行的 Typesense 執行個體。可選擇以下方式：

  - [Typesense Cloud](https://typesense.org/docs/guide/install-typesense.html)（建議）
  - [Docker](https://hub.docker.com/r/typesense/typesense/) 映像 *typesense/typesense:latest*

- 如有需要，準備用於 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `TypesenseVectorStore` 儲存的嵌入向量。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置以及 Starter 模組的構件名稱有重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Typesense Vector Store 提供 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-typesense</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-typesense'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)一節，將 Spring AI BOM 新增至你的建置檔案中。
:::

請檢視向量存儲的[配置屬性](#_configuration_properties)清單，以了解預設值與配置選項。

::: tip
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)一節，將 Maven Central 和／或 Snapshot 存儲庫新增至你的建置檔案中。
:::

向量存儲實作可以為你初始化必要的架構，但你必須在 `application.properties` 檔案中設定 `…initialize-schema=true` 明確啟用。

此外，你還需要一個配置好的 `EmbeddingModel` Bean。詳情請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 一節。

現在你可以在應用程式中將 `TypesenseVectorStore` 作為向量存儲自動裝配 (auto-wire)：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 將文件新增至 Typesense
vectorStore.add(documents);

// 擷取與查詢相似的文件
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#_configuration_properties}

若要連線至 Typesense 並使用 `TypesenseVectorStore`，你需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 `application.yml` 提供簡易配置：

```yaml
spring:
  ai:
    vectorstore:
      typesense:
        initialize-schema: true
        collection-name: vector_store
        embedding-dimension: 1536
        client:
          protocol: http
          host: localhost
          port: 8108
          api-key: xyz
```

以 `spring.ai.vectorstore.typesense.*` 開頭的屬性用於配置 `TypesenseVectorStore`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.typesense.initialize-schema` | 是否初始化所需的架構 | `false` |
| `spring.ai.vectorstore.typesense.collection-name` | 儲存向量的集合名稱 | `vector_store` |
| `spring.ai.vectorstore.typesense.embedding-dimension` | 向量的維度數量。未設定時，會從集合架構中讀取；若是新集合，則從嵌入模型中讀取。如果嵌入模型無法回報其大小，新集合的大小將設為 `1536`。 | - |
| `spring.ai.vectorstore.typesense.client.protocol` | HTTP 通訊協定 | `http` |
| `spring.ai.vectorstore.typesense.client.host` | 主機名稱 | `localhost` |
| `spring.ai.vectorstore.typesense.client.port` | 連接埠 | `8108` |
| `spring.ai.vectorstore.typesense.client.api-key` | API 金鑰 | `xyz` |

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，你也可以手動配置 Typesense 向量存儲。為此，你需要將 `spring-ai-typesense-store` 新增至專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-typesense-store</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-typesense-store'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)一節，將 Spring AI BOM 新增至你的建置檔案中。
:::

建立 Typesense `Client` Bean：

```java
@Bean
public Client typesenseClient() {
    List<Node> nodes = new ArrayList<>();
    nodes.add(new Node("http", "localhost", "8108"));
    Configuration configuration = new Configuration(nodes, Duration.ofSeconds(5), "xyz");
    return new Client(configuration);
}
```

接著使用 Builder 模式建立 `TypesenseVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(Client client, EmbeddingModel embeddingModel) {
    return TypesenseVectorStore.builder(client, embeddingModel)
        .collectionName("custom_vectors")     // 選填：預設為 "vector_store"
        .embeddingDimension(1536)            // 選填：預設為架構或模型的大小
        .initializeSchema(true)              // 選填：預設為 false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 選填：預設為 TokenCountBatchingStrategy
        .build();
}

// 這可以是任何 EmbeddingModel 的實作
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 支援 {#_upsert_support}

`TypesenseVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以將文件連同在其他地方計算好的嵌入向量一起寫入，而不需要由存儲庫來產生嵌入。
再次寫入相同的 ID 會取代整份文件，因此內容、元資料與嵌入向量都會被取代，未包含的元資料鍵則會被移除。
向量大小取自配置的 `embeddingDimension`，或從集合架構中嵌入欄位的 `num_dim` 讀取，因此不會呼叫嵌入模型。
Typesense 每次寫入批次中的一份文件，因此被拒絕的文件不會阻止其他文件的寫入。
當存儲庫得知向量大小時，會在寫入任何內容之前先檢查整個批次；否則，被拒絕的文件會在其他文件寫入後導致 upsert 失敗。
Typesense 用戶端會略過無法序列化為 JSON 的文件（例如具有 `java.time.Instant` 元資料值的文件），隨後 upsert 會在其他文件寫入後失敗。
詳情請參閱[寫入使用者提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

## 元資料篩選 {#_metadata_filtering}

你也可以在 Typesense 存儲中使用通用的可攜式[元資料篩選器](./vectordbs.md#metadata-filters)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或透過程式化方式使用 `Filter.Expression` DSL：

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
這些（可攜式）篩選運算式會自動轉換為 [Typesense 搜尋篩選器](https://typesense.org/docs/0.24.0/api/search.html#filter-parameters)。
:::

例如，這個可攜式篩選運算式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

會轉換為 Typesense 專屬的篩選格式：

```text
country: ['UK', 'NL'] && year: >=2020
```

::: info
如果你擷取到的文件順序不符預期，或搜尋結果不如預期，請檢查你所使用的嵌入模型。

嵌入模型對搜尋結果有重大影響（例如：請確保若資料為西班牙文，應使用西班牙文或多語言嵌入模型）。
:::

## 存取原生用戶端 {#_accessing_the_native_client}

Typesense Vector Store 實作透過 `getNativeClient()` 方法提供對底層原生 Typesense 用戶端 (`Client`) 的存取：

```java
TypesenseVectorStore vectorStore = context.getBean(TypesenseVectorStore.class);
Optional<Client> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Client client = nativeClient.get();
    // 使用原生用戶端執行 Typesense 專屬的操作
}
```

原生用戶端可讓你存取可能未透過 `VectorStore` 介面公開的 Typesense 專屬功能與操作。