# Chroma

本節將引導您設定 Chroma VectorStore，以儲存文件嵌入 (document embeddings) 並執行相似度搜尋。

[Chroma](https://docs.trychroma.com/) 是一個開源的嵌入資料庫。
它為您提供了儲存文件嵌入、內容和元資料的工具，並可在這些嵌入中進行搜尋（包含元資料篩選）。

## 先決條件 {#_prerequisites}

1. 存取 ChromaDB 的權限。
   相容於 [Chroma Cloud](https://trychroma.com/signup)，或者附錄中的[在本地設定 ChromaDB](#_run_chroma_locally) 展示了如何使用 Docker 容器在本地端設定資料庫。

   - 對於 Chroma Cloud：您需要從 Chroma Cloud 儀表板取得您的 API 金鑰、租戶名稱 (tenant name) 與資料庫名稱。
   - 對於本機 ChromaDB：除了啟動容器之外，不需要額外的配置。

2. 用於計算文件嵌入的 `EmbeddingModel` 執行個體。
   有多種選項可供使用：

   - 若有需要，提供 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 金鑰，以產生由 `ChromaVectorStore` 儲存的嵌入。

啟動時，`ChromaVectorStore` 會查詢其集合 (collection)。
當 `initialize-schema` 設定為 `true` 時，若缺少租戶、資料庫和集合，它將會自動建立。
否則，缺少集合將會導致啟動失敗。

## 自動配置 {#_auto_configuration}

Spring AI 為 Chroma Vector Store 提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-chroma</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-chroma'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

::: tip
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)小節，將 Maven Central 和／或 Snapshot 存儲庫新增至您的建置檔案中。
:::

Vector store 實作可以為您初始化所需的架構 (schema)，但您必須主動啟用 (opt-in)，方法是在適當的建構函式中指定 `initializeSchema` 布林值，或是在 `application.properties` 檔案中設定 `…initialize-schema=true`。

::: info
架構初始化為選擇性啟用 (opt-in)。
`initialize-schema` 屬性和 `initializeSchema` 建構器選項預設皆為 `false`。
:::

此外，您還需要一個配置好的 `EmbeddingModel` Bean。
更多資訊請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 小節。

以下是所需 Bean 的範例：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // Can be any other EmbeddingModel implementation.
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

若要連線至 Chroma，您需要提供執行個體的存取詳細資訊。
您可以透過 Spring Boot 的 *application.properties* 提供簡單的配置：

```properties
# Chroma Vector Store connection properties
spring.ai.vectorstore.chroma.client.host=<your Chroma instance host>  // 適用於 Chroma Cloud: api.trychroma.com
spring.ai.vectorstore.chroma.client.port=<your Chroma instance port> // 適用於 Chroma Cloud: 443
spring.ai.vectorstore.chroma.client.key-token=<your access token (if configure)> // 適用於 Chroma Cloud: 使用 API 金鑰
spring.ai.vectorstore.chroma.client.username=<your username (if configure)>
spring.ai.vectorstore.chroma.client.password=<your password (if configure)>

# Chroma Vector Store tenant and database properties (required for Chroma Cloud)
spring.ai.vectorstore.chroma.tenant-name=<your tenant name> // 預設值: SpringAiTenant
spring.ai.vectorstore.chroma.database-name=<your database name> // 預設值: SpringAiDatabase

# Chroma Vector Store collection properties
spring.ai.vectorstore.chroma.initialize-schema=<true or false>
spring.ai.vectorstore.chroma.collection-name=<your collection name>

# Chroma Vector Store configuration properties

# 若使用 OpenAI 自動配置，則需提供 OpenAI API 金鑰。
spring.ai.openai.api-key=<OpenAI Api-key>
```

請檢視 vector store 的[配置參數](#_configuration_properties)清單，以了解預設值和配置選項。

現在您可以在應用程式中自動裝配 (auto-wire) Chroma Vector Store 並使用它：

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 新增文件
vectorStore.add(documents);

// 檢索與查詢相似的文件
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置屬性 {#_configuration_properties}

您可以在 Spring Boot 配置中使用以下屬性來自訂 vector store。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.chroma.client.host` | 伺服器連線主機 | [http://localhost](http://localhost) |
| `spring.ai.vectorstore.chroma.client.port` | 伺服器連線連接埠 | `8000` |
| `spring.ai.vectorstore.chroma.client.key-token` | 存取權杖（若已配置） | - |
| `spring.ai.vectorstore.chroma.client.username` | 存取使用者名稱（若已配置） | - |
| `spring.ai.vectorstore.chroma.client.password` | 存取密碼（若已配置） | - |
| `spring.ai.vectorstore.chroma.tenant-name` | 租戶（Chroma Cloud 必填） | `SpringAiTenant` |
| `spring.ai.vectorstore.chroma.database-name` | 資料庫名稱（Chroma Cloud 必填） | `SpringAiDatabase` |
| `spring.ai.vectorstore.chroma.collection-name` | 集合名稱 | `SpringAiCollection` |
| `spring.ai.vectorstore.chroma.initialize-schema` | 是否初始化所需的架構（若租戶／資料庫／集合不存在則會自動建立） | `false` |

::: info
對於使用靜態 API 權杖驗證保護的 ChromaDB，請使用 `ChromaApi#withKeyToken(<Your Token Credentials>)` 方法來設定您的認證資訊。
範例請參閱 `TokenSecuredChromaWhereIT`。

對於使用基本驗證 (Basic Authentication) 保護的 ChromaDB，請使用 `ChromaApi#withBasicAuthCredentials(<your user>, <your password>)` 方法來設定您的認證資訊。
範例請參閱 `BasicAuthChromaWhereIT`。
:::

### Chroma Cloud 配置 {#_chroma_cloud_configuration}

對於 Chroma Cloud，您需要提供 Chroma Cloud 執行個體的租戶與資料庫名稱。
以下是配置範例：

```properties
# Chroma Cloud connection
spring.ai.vectorstore.chroma.client.host=api.trychroma.com
spring.ai.vectorstore.chroma.client.port=443
spring.ai.vectorstore.chroma.client.key-token=<your-chroma-cloud-api-key>

# Chroma Cloud tenant and database (required)
spring.ai.vectorstore.chroma.tenant-name=<your-tenant-id>
spring.ai.vectorstore.chroma.database-name=<your-database-name>

# Collection configuration
spring.ai.vectorstore.chroma.collection-name=my-collection
spring.ai.vectorstore.chroma.initialize-schema=true
```

::: info
對於 Chroma Cloud：
- 主機應為 `api.trychroma.com`
- 連接埠應為 `443` (HTTPS)
- 必須透過 `key-token` 提供您的 API 金鑰
- 租戶與資料庫名稱必須與您的 Chroma Cloud 配置相符
- 設定 `initialize-schema=true` 可以在集合不存在時自動建立（不會重新建立現有的租戶／資料庫）
:::

## 元資料篩選 {#_metadata_filtering}

您也可以在 ChromaVector store 中使用通用且具可攜性的[元資料篩選器](../../rag/vector-store/filters.md)。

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
                            b.in("author", "john", "jill"),
                            b.eq("article_type", "blog")).build()).build());
```

::: info
這些（具可攜性的）篩選運算式會自動轉換為 Chroma 專屬的 `where` [篩選運算式](https://docs.trychroma.com/docs/querying-collections/metadata-filtering)。
:::

例如，這個可攜式篩選運算式：

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

會轉換為專屬的 Chroma 格式：

```json
{"$and":[
	{"author": {"$in": ["john", "jill"]}},
	{"article_type":{"$eq":"blog"}}]
}
```

## Upsert 支援 {#_upsert_support}

`ChromaVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此您可以連同在其他地方計算好的嵌入一起寫入文件，而無需讓 store 來計算嵌入。
再次寫入相同識別碼 (id) 時會取代現有的文件，因此使用固定 id 重新執行不會產生重複項目。
Chroma 會根據其看到的第一個嵌入（無論是寫入還是作為搜尋查詢使用）來固定新集合的向量維度大小。
Store 會從集合中讀取該大小，因此它只能在首次寫入或搜尋之後檢查向量大小。
請確保傳送至空集合的第一個向量具有正確的大小，因為 Chroma 會保留該設定並在此之後拒絕其他大小。
詳細資訊請參閱[寫入使用者提供的嵌入](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

Chroma 無法在單次寫入中取代文件的元資料。
Store 會先讀取每個 id 已儲存的鍵 (key)，然後在寫入時移除新元資料中未包含的鍵。
如果兩個寫入器同時 upsert 相同的 id，文字和嵌入會以最後一次寫入為準，但另一個寫入器新增的元資料鍵可能會被保留。
不同 id 的 upsert 則不受影響。

## 手動配置 {#_manual_configuration}

如果您傾向手動配置 Chroma Vector Store，可以透過在 Spring Boot 應用程式中建立 `ChromaVectorStore` Bean 來達成。

將以下相依性新增至您的專案：
* Chroma VectorStore。

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-chroma-store</artifactId>
</dependency>
```

- OpenAI：計算嵌入所需。您也可以使用任何其他嵌入模型實作。

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 範例程式碼 {#_sample_code}

建立具有正確 ChromaDB 授權配置的 `RestClient.Builder` 執行個體，並使用它來建立 `ChromaApi` 執行個體：

```java
@Bean
public RestClient.Builder builder() {
    return RestClient.builder().requestFactory(new SimpleClientHttpRequestFactory());
}

@Bean
public ChromaApi chromaApi(RestClient.Builder restClientBuilder) {
   return ChromaApi.builder()
       .baseUrl("http://localhost:8000")
       .restClientBuilder(restClientBuilder)
       .build();
}
```

透過將 Spring Boot OpenAI starter 新增至專案中來與 OpenAI 的嵌入整合。這會為您提供 Embeddings 用戶端的實作：

```java
@Bean
public VectorStore chromaVectorStore(EmbeddingModel embeddingModel, ChromaApi chromaApi) {
 return ChromaVectorStore.builder(chromaApi, embeddingModel)
    .tenantName("your-tenant-name") // 預設值: SpringAiTenant
    .databaseName("your-database-name") // 預設值: SpringAiDatabase
    .collectionName("TestCollection")
    .initializeSchema(true)
    .build();
}
```

在您的主程式碼中建立一些文件：

```java
List<Document> documents = List.of(
 new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
 new Document("The World is Big and Salvation Lurks Around the Corner"),
 new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));
```

將文件新增至您的 vector store：

```java
vectorStore.add(documents);
```

最後，檢索與查詢相似的文件：

```java
List<Document> results = vectorStore.similaritySearch("Spring");
```

如果一切順利，您應該會檢索到包含文字「Spring AI rocks!!」的文件。

### 在本機執行 Chroma {#_run_chroma_locally}

```shell
docker run -it --rm --name chroma -p 8000:8000 ghcr.io/chroma-core/chroma:1.0.0
```

這將在 [localhost:8000](http://localhost:8000) 啟動 Chroma 伺服器。
`ChromaApi` 會呼叫其 `/api/v2` 端點。