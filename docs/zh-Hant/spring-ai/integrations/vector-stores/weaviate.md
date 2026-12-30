# Weaviate

本節將逐步引導你設定 Weaviate VectorStore，以儲存文件嵌入（embeddings）並執行相似度搜尋。

[Weaviate](https://weaviate.io/) 是一個開源向量資料庫，可讓你儲存來自喜愛 ML 模型的資料物件和向量嵌入，並無縫擴展至數十億個資料物件。
它提供了儲存文件嵌入、內容和元資料的工具，並能對這些嵌入進行搜尋（包含元資料篩選）。

## 先決條件 {#_prerequisites}

- 一個正在執行的 Weaviate 執行個體。
  可選擇以下方式：

  - [Weaviate Cloud Service](https://console.weaviate.cloud/)（需要建立帳戶與 API 金鑰）
  - [Docker 容器](https://weaviate.io/developers/weaviate/installation/docker)

- 若有需要，準備 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 金鑰，用於產生由 `WeaviateVectorStore` 儲存的嵌入。

## 相依性 {#_dependencies}

將 Weaviate Vector Store 相依性新增至你的專案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-weaviate-store</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-weaviate-store'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案。
:::

## 配置 {#_configuration}

若要連線至 Weaviate 並使用 `WeaviateVectorStore`，你需要提供執行個體的存取詳細資訊。
配置可以透過 Spring Boot 的 *application.properties* 提供：

```properties
spring.ai.vectorstore.weaviate.host=<host_of_your_weaviate_instance>
spring.ai.vectorstore.weaviate.scheme=<http_or_https>
spring.ai.vectorstore.weaviate.api-key=<your_api_key>
# API key if needed, e.g. OpenAI
spring.ai.openai.api-key=<api-key>
```

若你偏好針對 API 金鑰等機密資訊使用環境變數，有以下幾種選擇：

### 選項 1：使用 Spring 運算式語言 (SpEL) {#_option_1_using_spring_expression_language_spel}

你可以使用自訂的環境變數名稱，並在應用程式配置中參照它們：

```yaml
# In application.yml
spring:
  ai:
    vectorstore:
      weaviate:
        host: ${WEAVIATE_HOST}
        scheme: ${WEAVIATE_SCHEME}
        api-key: ${WEAVIATE_API_KEY}
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# In your environment or .env file
export WEAVIATE_HOST=<host_of_your_weaviate_instance>
export WEAVIATE_SCHEME=<http_or_https>
export WEAVIATE_API_KEY=<your_api_key>
export OPENAI_API_KEY=<api-key>
```

### 選項 2：以程式化方式存取環境變數 {#_option_2_accessing_environment_variables_programmatically}

或者，你也可以在 Java 程式碼中存取環境變數：

```java
String weaviateApiKey = System.getenv("WEAVIATE_API_KEY");
String openAiApiKey = System.getenv("OPENAI_API_KEY");
```

::: info
若你選擇建立 Shell 指令碼來管理環境變數，請務必在啟動應用程式之前透過「source」該檔案來執行它，例如 `source <your_script_name>.sh`。
:::

## 自動配置 {#_auto_configuration}

Spring AI 為 Weaviate Vector Store 提供了 Spring Boot 自動配置功能。
若要啟用此功能，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-weaviate</artifactId>
</dependency>
```

或是新增至你的 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-weaviate'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案。
:::

請檢視向量存放庫的[設定參數](#_weaviatevectorstore_properties)清單，以了解預設值和設定選項。

::: tip
請參閱[構件倉庫](../../get-started/project-setup.md#artifact-repositories)小節，將 Maven Central 和/或 Snapshot 儲存庫新增至你的建置檔案。
:::

此外，你還需要一個配置好的 `EmbeddingModel` Bean。
更多資訊請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 小節。

以下是所需 Bean 的範例：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // Retrieve API key from a secure source or environment variable
    String apiKey = System.getenv("OPENAI_API_KEY");

    // Can be any other EmbeddingModel implementation
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(apiKey).build());
}
```

現在你可以在應用程式中將 `WeaviateVectorStore` 作為向量存放庫進行自動裝配（auto-wire）。

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，你也可以使用 Builder 模式手動配置 `WeaviateVectorStore`：

```java
@Bean
public WeaviateClient weaviateClient() {
    return new WeaviateClient(new Config("http", "localhost:8080"));
}

@Bean
public VectorStore vectorStore(WeaviateClient weaviateClient, EmbeddingModel embeddingModel) {
    return WeaviateVectorStore.builder(weaviateClient, embeddingModel)
        .options(options)                              // Optional: use custom options
        .consistencyLevel(ConsistentLevel.QUORUM)      // Optional: defaults to ConsistentLevel.ONE
        .filterMetadataFields(List.of(                 // Optional: fields that can be used in filters
            MetadataField.text("country"),
            MetadataField.number("year")))
        .build();
}
```

## 元資料篩選 {#_metadata_filtering}

你也可以在 Weaviate 存放庫中使用通用且具可攜性的[元資料篩選器](../../rag/vector-store/filters.md)。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或是透過程式設計方式使用 `Filter.Expression` DSL：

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
這些（具可攜性的）篩選運算式會自動轉換為 Weaviate 專屬的 [where 篩選器](https://weaviate.io/developers/weaviate/api/graphql/filters)。
:::

例如，這個具可攜性的篩選運算式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

會轉換為 Weaviate 專屬的 GraphQL 篩選格式：

```graphql
operator: And
operands:
    [{
        operator: Or
        operands:
            [{
                path: ["meta_country"]
                operator: Equal
                valueText: "UK"
            },
            {
                path: ["meta_country"]
                operator: Equal
                valueText: "NL"
            }]
    },
    {
        path: ["meta_year"]
        operator: GreaterThanEqual
        valueNumber: 2020
    }]
```

## 在 Docker 中執行 Weaviate {#_run_weaviate_in_docker}

若要快速開始使用本機 Weaviate 執行個體，可以在 Docker 中執行它：

```bash
docker run -it --rm --name weaviate \
    -e AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true \
    -e PERSISTENCE_DATA_PATH=/var/lib/weaviate \
    -e QUERY_DEFAULTS_LIMIT=25 \
    -e DEFAULT_VECTORIZER_MODULE=none \
    -e CLUSTER_HOSTNAME=node1 \
    -p 8080:8080 \
    semitechnologies/weaviate:1.31.22
```

這將會啟動一個可透過 [localhost:8080](http://localhost:8080) 存取的 Weaviate 執行個體。

## WeaviateVectorStore 屬性 {#_weaviatevectorstore_properties}

你可以在 Spring Boot 配置中使用以下屬性來自訂 Weaviate 向量存放庫。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.weaviate.host` | Weaviate 伺服器的主機 | localhost:8080 |
| `spring.ai.vectorstore.weaviate.scheme` | 連線結構（Schema） | http |
| `spring.ai.vectorstore.weaviate.api-key` | 用於驗證的 API 金鑰 |  |
| `spring.ai.vectorstore.weaviate.object-class` | 用於儲存文件的類別名稱。 | SpringAiWeaviate |
| `spring.ai.vectorstore.weaviate.content-field-name` | 內容的欄位名稱 | content |
| `spring.ai.vectorstore.weaviate.meta-field-prefix` | 元資料的欄位前綴 | meta_ |
| `spring.ai.vectorstore.weaviate.consistency-level` | 一致性與速度之間所需的權衡 | ConsistentLevel.ONE |
| `spring.ai.vectorstore.weaviate.filter-field` | 配置可用於篩選器的元資料欄位。格式：spring.ai.vectorstore.weaviate.filter-field.&lt;field-name&gt;=&lt;field-type&gt; |  |

::: tip
物件類別名稱應以大寫字母開頭，欄位名稱應以小寫字母開頭。
請參閱 [data-object-concepts](https://weaviate.io/developers/weaviate/concepts/data#data-object-concepts)
:::

## 存取原生用戶端 {#_accessing_the_native_client}

Weaviate Vector Store 實作透過 `getNativeClient()` 方法提供了對底層原生 Weaviate 用戶端（`WeaviateClient`）的存取：

```java
WeaviateVectorStore vectorStore = context.getBean(WeaviateVectorStore.class);
Optional<WeaviateClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    WeaviateClient client = nativeClient.get();
    // Use the native client for Weaviate-specific operations
}
```

原生用戶端可讓你存取特定於 Weaviate 的功能與操作，這些功能可能未透過 `VectorStore` 介面公開。