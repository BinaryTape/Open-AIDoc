# Chroma

本節將引導你設定 Chroma VectorStore，以儲存文件嵌入向量 (document embeddings) 並執行相似度搜尋。

[Chroma](https://docs.trychroma.com/) 是一個開源的嵌入向量資料庫。它提供你用來儲存文件嵌入向量、內容和元資料的工具，並能在這些嵌入向量中進行搜尋，包括元資料篩選。

## 先決條件 {#_prerequisites}

1. 存取 ChromaDB 的權限。與 [Chroma Cloud](https://trychroma.com/signup) 相容，或者附錄中的 [在本地端執行 ChromaDB](#run Chroma Locally) 展示了如何使用 Docker 容器在本地端設定資料庫。

   - 對於 Chroma Cloud：你需要從 Chroma Cloud 儀表板取得你的 API 金鑰、租戶名稱 (tenant name) 以及資料庫名稱。
   - 對於本機 ChromaDB：除了啟動容器之外，不需要其他額外配置。

2. 用於計算文件嵌入向量的 `EmbeddingModel` 執行個體。有幾種可用的選項：

   - 如果需要，提供 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `ChromaVectorStore` 儲存的嵌入向量。

在啟動時，如果尚未佈建必要的 collection，`ChromaVectorStore` 會自動建立它。

## 自動設定 {#_auto_configuration}

::: info
Spring AI 的自動設定以及 starter 模組的產物名稱 (artifact names) 發生了重大變更。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Chroma 向量存儲庫提供了 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-chroma</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-chroma'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案中。
:::

::: tip
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)小節，將 Maven Central 和/或 Snapshot 儲存庫新增至你的建置檔案中。
:::

向量存儲庫實作可以為你初始化必要的架構，但你必須透過在適當的建構函式中指定 `initializeSchema` 布林值，或在 `application.properties` 檔案中設定 `…initialize-schema=true` 來主動啟用。

::: info
這是一個重大變更 (breaking change)！在 Spring AI 的早期版本中，此架構初始化預設會自動執行。
:::

此外，你還需要一個已配置好的 `EmbeddingModel` Bean。如需更多資訊，請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 小節。

以下是所需 Bean 的範例：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 也可以是任何其他 EmbeddingModel 實作。
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

若要連線至 Chroma，你需要提供執行個體的存取詳細資訊。
可以透過 Spring Boot 的 *application.properties* 提供簡單的配置：

```properties
# Chroma Vector Store 連線屬性
spring.ai.vectorstore.chroma.client.host=<your Chroma instance host>  // Chroma Cloud 請填: api.trychroma.com
spring.ai.vectorstore.chroma.client.port=<your Chroma instance port> // Chroma Cloud 請填: 443
spring.ai.vectorstore.chroma.client.key-token=<your access token (if configure)> // Chroma Cloud 請填: 使用 API 金鑰
spring.ai.vectorstore.chroma.client.username=<your username (if configure)>
spring.ai.vectorstore.chroma.client.password=<your password (if configure)>

# Chroma Vector Store 租戶與資料庫屬性（Chroma Cloud 必填）
spring.ai.vectorstore.chroma.tenant-name=<your tenant name> // 預設值: SpringAiTenant
spring.ai.vectorstore.chroma.database-name=<your database name> // 預設值: SpringAiDatabase

# Chroma Vector Store collection 屬性
spring.ai.vectorstore.chroma.initialize-schema=<true or false>
spring.ai.vectorstore.chroma.collection-name=<your collection name>

# Chroma Vector Store 配置屬性

# 如果使用 OpenAI 自動設定，則為 OpenAI API 金鑰。
spring.ai.openai.api.key=<OpenAI Api-key>
```

請查看向量存儲庫的[配置屬性](#_configuration_properties)清單，以了解預設值和配置選項。

現在你可以在應用程式中自動裝配 (auto-wire) Chroma Vector Store 並使用它：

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

你可以在 Spring Boot 配置中使用下列屬性來自訂向量存儲庫。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.chroma.client.host` | 伺服器連線主機 | [http://localhost](http://localhost) |
| `spring.ai.vectorstore.chroma.client.port` | 伺服器連線連接埠 | `8000` |
| `spring.ai.vectorstore.chroma.client.key-token` | 存取權杖（若有配置） | - |
| `spring.ai.vectorstore.chroma.client.username` | 存取使用者名稱（若有配置） | - |
| `spring.ai.vectorstore.chroma.client.password` | 存取密碼（若有配置） | - |
| `spring.ai.vectorstore.chroma.tenant-name` | 租戶（Chroma Cloud 必填） | `SpringAiTenant` |
| `spring.ai.vectorstore.chroma.database-name` | 資料庫名稱（Chroma Cloud 必填） | `SpringAiDatabase` |
| `spring.ai.vectorstore.chroma.collection-name` | Collection 名稱 | `SpringAiCollection` |
| `spring.ai.vectorstore.chroma.initialize-schema` | 是否初始化所需架構（若不存在則建立租戶／資料庫／collection） | `false` |

::: info
對於使用[靜態 API 權杖驗證](https://docs.trychroma.com/usage-guide#static-api-token-authentication)保護的 ChromaDB，請使用 `ChromaApi#withKeyToken(<Your Token Credentials>)` 方法來設定你的憑證。可參考 `ChromaWhereIT` 中的範例。

對於使用[基本驗證](https://docs.trychroma.com/usage-guide#basic-authentication)保護的 ChromaDB，請使用 `ChromaApi#withBasicAuth(<your user>, <your password>)` 方法來設定你的憑證。可參考 `BasicAuthChromaWhereIT` 中的範例。
:::

### Chroma Cloud 配置 {#_chroma_cloud_configuration}

對於 Chroma Cloud，你需要提供來自 Chroma Cloud 執行個體的租戶和資料庫名稱。以下是配置範例：

```properties
# Chroma Cloud 連線
spring.ai.vectorstore.chroma.client.host=api.trychroma.com
spring.ai.vectorstore.chroma.client.port=443
spring.ai.vectorstore.chroma.client.key-token=<your-chroma-cloud-api-key>

# Chroma Cloud 租戶與資料庫（必填）
spring.ai.vectorstore.chroma.tenant-name=<your-tenant-id>
spring.ai.vectorstore.chroma.database-name=<your-database-name>

# Collection 配置
spring.ai.vectorstore.chroma.collection-name=my-collection
spring.ai.vectorstore.chroma.initialize-schema=true
```

::: info
對於 Chroma Cloud：
- 主機應為 `api.trychroma.com`
- 連接埠應為 `443` (HTTPS)
- 你必須透過 `key-token` 提供你的 API 金鑰
- 租戶和資料庫名稱必須與你的 Chroma Cloud 配置相符
- 設定 `initialize-schema=true` 以在 collection 不存在時自動建立（不會重新建立已存在的租戶／資料庫）
:::

## 元資料篩選 {#_metadata_filtering}

你也可以在 ChromaVector 存儲庫中使用通用、可移植的[元資料篩選器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
                    SearchRequest.builder()
                            .query("The World")
                            .topK(TOP_K)
                            .similarityThreshold(SIMILARITY_THRESHOLD)
                            .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或者以程式化方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
                    .query("The World")
                    .topK(TOP_K)
                    .similarityThreshold(SIMILARITY_THRESHOLD)
                    .filterExpression(b.and(
                            b.in("john", "jill"),
                            b.eq("article_type", "blog")).build()).build());
```

::: info
這些（可移植的）篩選運算式會自動轉換為 Chroma 專有的 `where` [篩選運算式](https://docs.trychroma.com/usage-guide#using-where-filters)。
:::

例如，這個可移植的篩選運算式：

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

會轉換為 Chroma 專有格式：

```json
{"$and":[
	{"author": {"$in": ["john", "jill"]}},
	{"article_type":{"$eq":"blog"}}]
}
```

## Upsert 支援 {#_upsert_support}

`ChromaVectorStore` 實作了 `upsert(List<EmbeddedDocument>)`，因此你可以將文件與在其他位置計算好的嵌入向量一起寫入，而不需要由存儲庫來為它們計算嵌入向量。
再次寫入相同的 id 會取代現有的文件，因此使用穩定 id 重新執行不會產生重複項目。
Chroma 會根據它所看到的第一個嵌入向量（無論是寫入的還是作為搜尋查詢使用的）來固定新 collection 的向量維度大小。
存儲庫會從 collection 讀取該維度大小，因此只有在第一次寫入或搜尋之後才能檢查向量維度大小。
請確保傳送到空 collection 的第一個向量具有正確的維度大小，因為 Chroma 會保留該大小並在之後拒絕其他大小的向量。
詳細資訊請參閱[寫入使用者提供的嵌入向量](./vectordbs.md#writing-precomputed-embeddings)。

Chroma 無法在單次寫入中取代文件的元資料。
存儲庫會先讀取每個 id 已儲存的鍵值，然後作為寫入操作的一部分，移除新元資料中省略的鍵值。
如果兩個寫入程式同時對相同的 id 執行 upsert，最後一次寫入會在文字和嵌入向量上勝出，但另一個寫入程式新增的元資料鍵值可能會保留下來。
對不同 id 的 upsert 則不受影響。

## 手動配置 {#_manual_configuration}

如果你偏好手動配置 Chroma Vector Store，可以透過在 Spring Boot 應用程式中建立 `ChromaVectorStore` Bean 來達成。

將以下相依性新增至你的專案：
* Chroma VectorStore。

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-chroma-store</artifactId>
</dependency>
```

- OpenAI：計算嵌入向量所需。你也可以使用任何其他嵌入模型實作。

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### 範例程式碼 {#_sample_code}

建立具有適當 ChromaDB 授權配置的 `RestClient.Builder` 執行個體，並用它來建立 `ChromaApi` 執行個體：

```java
@Bean
public RestClient.Builder builder() {
    return RestClient.builder().requestFactory(new SimpleClientHttpRequestFactory());
}

@Bean
public ChromaApi chromaApi(RestClient.Builder restClientBuilder) {
   String chromaUrl = "http://localhost:8000";
   ChromaApi chromaApi = new ChromaApi(chromaUrl, restClientBuilder);
   return chromaApi;
}
```

透過將 Spring Boot OpenAI starter 新增至專案中來與 OpenAI 的嵌入向量整合。這會為你提供一個 Embeddings 用戶端的實作：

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

在主程式碼中，建立一些文件：

```java
List<Document> documents = List.of(
 new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
 new Document("The World is Big and Salvation Lurks Around the Corner"),
 new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));
```

將文件新增至你的向量存儲庫：

```java
vectorStore.add(documents);
```

最後，檢索與查詢相似的文件：

```java
List<Document> results = vectorStore.similaritySearch("Spring");
```

如果一切順利，你應該會檢索到包含文字 "Spring AI rocks!!" 的文件。

### 在本機執行 Chroma {#_run_chroma_locally}

```shell
docker run -it --rm --name chroma -p 8000:8000 ghcr.io/chroma-core/chroma:1.0.0
```

這會在 [localhost:8000/api/v1](http://localhost:8000/api/v1) 啟動一個 chroma 存儲庫。