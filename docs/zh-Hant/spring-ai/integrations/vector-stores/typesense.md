# Typesense

本節將逐步引導你設定 `TypesenseVectorStore`，以儲存文件嵌入向量（embeddings）並執行相似度搜尋。

[Typesense](https://typesense.org) 是一個開源的容錯搜尋引擎，專為 50 毫秒以下的即時搜尋進行最佳化，同時提供直覺的開發者體驗。
它提供向量搜尋功能，可讓你在一般搜尋資料旁儲存並查詢高維度向量。

## 先決條件 {#_prerequisites}

- 一個執行中的 Typesense 執行個體。
  提供以下選項：

  - [Typesense Cloud](https://typesense.org/docs/guide/install-typesense.html)（推薦）
  - [Docker](https://hub.docker.com/r/typesense/typesense/) 映像檔 *typesense/typesense:latest*

- 若有需要，準備用於 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 金鑰，以產生由 `TypesenseVectorStore` 儲存的嵌入向量。

## 自動配置 {#_auto_configuration}

Spring AI 為 Typesense Vector Store 提供了 Spring Boot 自動配置功能。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-typesense</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建構檔中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-typesense'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至你的建構檔中。
:::

請檢視向量存放庫的[配置參數](#_configuration_properties)清單，以了解預設值與配置選項。

::: tip
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)小節，將 Maven Central 和／或 Snapshot 存儲庫新增至你的建構檔中。
:::

向量存放庫的實作可為你初始化所需的架構，但你必須在 `application.properties` 檔案中設定 `…initialize-schema=true` 明確啟用。

此外，你還需要一個配置好的 `EmbeddingModel` Bean。
更多資訊請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 小節。

現在你可以在應用程式中將 `TypesenseVectorStore` 自動裝配（auto-wire）為向量存放庫：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Typesense
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#_configuration_properties}

若要連線至 Typesense 並使用 `TypesenseVectorStore`，你需要提供該執行個體的存取詳細資訊。
可透過 Spring Boot 的 `application.yml` 提供簡易的配置：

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
| `spring.ai.vectorstore.typesense.collection-name` | 儲存向量的 collection 名稱 | `vector_store` |
| `spring.ai.vectorstore.typesense.embedding-dimension` | 向量中的維度數量。未設定時，將從 collection 架構讀取；若為全新 collection，則從嵌入模型讀取。若嵌入模型無法回報其大小，全新 collection 將採用大小 `1536`。 | - |
| `spring.ai.vectorstore.typesense.client.protocol` | HTTP 通訊協定 | `http` |
| `spring.ai.vectorstore.typesense.client.host` | 主機名稱 | `localhost` |
| `spring.ai.vectorstore.typesense.client.port` | 連接埠 | `8108` |
| `spring.ai.vectorstore.typesense.client.api-key` | API 金鑰 | `xyz` |

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，你也可以手動配置 Typesense 向量存放庫。
為此，你需要將 `spring-ai-typesense-store` 新增至專案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-typesense-store</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建構檔中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-typesense-store'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至你的建構檔中。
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

接著使用建造者模式（Builder Pattern）建立 `TypesenseVectorStore` Bean：

```java
@Bean
public VectorStore vectorStore(Client client, EmbeddingModel embeddingModel) {
    return TypesenseVectorStore.builder(client, embeddingModel)
        .collectionName("custom_vectors")     // Optional: defaults to "vector_store"
        .embeddingDimension(1536)            // Optional: defaults to the schema or model size
        .initializeSchema(true)              // Optional: defaults to false
        .batchingStrategy(new TokenCountBatchingStrategy()) // Optional: defaults to TokenCountBatchingStrategy
        .build();
}

// This can be any EmbeddingModel implementation
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 支援 {#_upsert_support}

`TypesenseVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以將文件與在其他地方計算好的嵌入向量一起寫入，而不必讓存放庫對其進行嵌入運算。
再次寫入相同的 id 會取代整份文件，因此內容、元資料與嵌入向量都會被替換，且未包含的元資料鍵將會被移除。
向量大小是採用配置的 `embeddingDimension`，或從 collection 架構中 embedding 欄位的 `num_dim` 讀取，因此不會呼叫嵌入模型。
Typesense 採取逐份文件寫入批次的方式，因此某份文件遭到拒絕並不會阻止其他文件被寫入。
當存放庫預先得知向量大小時，會在寫入任何內容前檢查整個批次；否則遭拒絕的文件將在其他文件寫入後導致 upsert 失敗。
Typesense 用戶端會略過無法序列化為 JSON 的文件（例如包含 `java.time.Instant` 元資料值的文件），接著 upsert 會在其他文件寫入後失敗。
詳情請參閱[寫入使用者提供的嵌入向量](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

## 元資料篩選 {#_metadata_filtering}

你也可以在 Typesense 存放庫中使用通用的可攜式[元資料篩選器](../../rag/vector-store/filters.md)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或是以程式設計方式使用 `Filter.Expression` DSL：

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
這些（可攜式）篩選運算式會自動轉換為 [Typesense 搜尋篩選器](https://typesense.org/docs/27.1/api/search.html#filter-parameters)。
:::

例如，這個可攜式篩選運算式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

會轉換為 Typesense 專屬的篩選格式：

```text
metadata.country: ["UK","NL"] && metadata.year: >= 2020
```

::: info
如果你擷取文件的順序不如預期，或是搜尋結果不符合期望，請檢查你所使用的嵌入模型。

嵌入模型對搜尋結果有顯著的影響（例如：若你的資料是西班牙語，請確認使用的是西班牙語或多語言嵌入模型）。
:::

## 存取原生用戶端 {#_accessing_the_native_client}

Typesense Vector Store 實作透過 `getNativeClient()` 方法提供了對底層原生 Typesense 用戶端 (`Client`) 的存取管道：

```java
TypesenseVectorStore vectorStore = context.getBean(TypesenseVectorStore.class);
Optional<Client> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Client client = nativeClient.get();
    // Use the native client for Typesense-specific operations
}
```

原生用戶端可讓你存取 Typesense 專屬的功能與操作，這些可能未透過 `VectorStore` 介面公開。