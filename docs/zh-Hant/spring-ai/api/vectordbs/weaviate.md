# Weaviate

本節將引導您設定 Weaviate VectorStore，以儲存文件嵌入 (document embeddings) 並執行相似度搜尋。

[Weaviate](https://weaviate.io/) 是一個開源向量資料庫，可讓您儲存來自喜愛的機器學習模型 (ML-models) 的資料物件與向量嵌入，並能順暢擴充至數十億個資料物件。
它提供了用於儲存文件嵌入、內容和元資料的工具，並可在這些嵌入中進行搜尋（包含元資料篩選）。

## 先決條件 {#_prerequisites}

- 正在執行的 Weaviate 執行個體。提供以下選項：

  - [Weaviate Cloud Service](https://console.weaviate.cloud/)（需要建立帳戶與 API 金鑰）
  - [Docker 容器](https://weaviate.io/developers/weaviate/installation/docker)

- 若有需要，準備用於 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 金鑰，以產生由 `WeaviateVectorStore` 儲存的嵌入。

## 相依性 {#_dependencies}

::: info
Spring AI 自動設定、Starter 模組的構件名稱發生了重大變更。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

將 Weaviate 向量存放庫相依性新增至您的專案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-weaviate-store</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-weaviate-store'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

## 設定 {#_configuration}

若要連線至 Weaviate 並使用 `WeaviateVectorStore`，您需要提供執行個體的存取詳細資訊。
設定可透過 Spring Boot 的 *application.properties* 提供：

```properties
spring.ai.vectorstore.weaviate.host=<host_of_your_weaviate_instance>
spring.ai.vectorstore.weaviate.scheme=<http_or_https>
spring.ai.vectorstore.weaviate.api-key=<your_api_key>
# API key if needed, e.g. OpenAI
spring.ai.openai.api-key=<api-key>
```

若您偏好針對 API 金鑰等敏感資訊使用環境變數，有以下幾種選項：

### 選項 1：使用 Spring 運算式語言 (SpEL) {#_option_1_using_spring_expression_language_spel}

您可以使用自訂的環境變數名稱，並在應用程式設定中引用它們：

```yaml
# 在 application.yml 中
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
# 在您的環境或 .env 檔案中
export WEAVIATE_HOST=<host_of_your_weaviate_instance>
export WEAVIATE_SCHEME=<http_or_https>
export WEAVIATE_API_KEY=<your_api_key>
export OPENAI_API_KEY=<api-key>
```

### 選項 2：以程式化方式存取環境變數 {#_option_2_accessing_environment_variables_programmatically}

或者，您可以在 Java 程式碼中存取環境變數：

```java
String weaviateApiKey = System.getenv("WEAVIATE_API_KEY");
String openAiApiKey = System.getenv("OPENAI_API_KEY");
```

::: info
如果您選擇建立 shell 指令碼來管理環境變數，請務必在啟動應用程式之前透過「source」該檔案來執行它，即 `source <your_script_name>.sh`。
:::

## 自動設定 {#_auto_configuration}

Spring AI 為 Weaviate 向量存放庫提供了 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-weaviate</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-weaviate'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

請查看向量存放庫的[設定參數](#_weaviatevectorstore_properties)清單，以了解預設值與設定選項。

::: tip
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)章節，將 Maven Central 和/或 Snapshot 存放庫新增至您的建置檔案中。
:::

此外，您還需要一個已設定好的 `EmbeddingModel` bean。
如需更多資訊，請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 章節。

以下是所需 bean 的範例：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 從安全來源或環境變數取得 API 金鑰
    String apiKey = System.getenv("OPENAI_API_KEY");

    // 可以是任何其他 EmbeddingModel 實作
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(apiKey).build());
}
```

現在您可以在應用程式中自動裝配 (auto-wire) `WeaviateVectorStore` 作為向量存放庫。

## 手動設定 {#_manual_configuration}

除了使用 Spring Boot 自動設定之外，您也可以使用建造者模式 (builder pattern) 手動設定 `WeaviateVectorStore`：

```java
@Bean
public WeaviateClient weaviateClient() {
    return new WeaviateClient(new Config("http", "localhost:8080"));
}

@Bean
public VectorStore vectorStore(WeaviateClient weaviateClient, EmbeddingModel embeddingModel) {
    return WeaviateVectorStore.builder(weaviateClient, embeddingModel)
        .options(options)                              // 選用：使用自訂選項
        .consistencyLevel(ConsistentLevel.QUORUM)      // 選用：預設為 ConsistentLevel.ONE
        .filterMetadataFields(List.of(                 // 選用：可用於篩選條件的欄位
            MetadataField.text("country"),
            MetadataField.number("year")))
        .build();
}
```

## 元資料篩選 {#_metadata_filtering}

您也可以在 Weaviate 存放庫中使用通用且具可攜性的[元資料篩選器](./vectordbs.md#metadata-filters)。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或是以程式化方式使用 `Filter.Expression` DSL：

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

例如，此可攜式篩選運算式：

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

若要快速上手本機 Weaviate 執行個體，可以在 Docker 中執行：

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

這將啟動一個可透過 [localhost:8080](http://localhost:8080) 存取的 Weaviate 執行個體。

## WeaviateVectorStore 屬性 {#_weaviatevectorstore_properties}

您可以在 Spring Boot 設定中使用以下屬性來自訂 Weaviate 向量存放庫。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.weaviate.host` | Weaviate 伺服器的主機 | localhost:8080 |
| `spring.ai.vectorstore.weaviate.scheme` | 連線結構描述 (scheme) | http |
| `spring.ai.vectorstore.weaviate.api-key` | 用於驗證的 API 金鑰 |  |
| `spring.ai.vectorstore.weaviate.object-class` | 用於儲存文件的類別名稱。 | SpringAiWeaviate |
| `spring.ai.vectorstore.weaviate.content-field-name` | 內容的欄位名稱 | content |
| `spring.ai.vectorstore.weaviate.meta-field-prefix` | 元資料的欄位前綴 | meta_ |
| `spring.ai.vectorstore.weaviate.consistency-level` | 一致性與速度之間期望的權衡取捨 | ConsistentLevel.ONE |
| `spring.ai.vectorstore.weaviate.filter-field` | 設定可用於篩選條件的元資料欄位。格式：spring.ai.vectorstore.weaviate.filter-field.&lt;field-name&gt;=&lt;field-type&gt; |  |

::: tip
物件類別名稱應以大寫字母開頭，欄位名稱應以小寫字母開頭。
請參閱 [data-object-concepts](https://weaviate.io/developers/weaviate/concepts/data#data-object-concepts)。
:::

## 存取原生用戶端 {#_accessing_the_native_client}

Weaviate 向量存放庫實作透過 `getNativeClient()` 方法提供對底層原生 Weaviate 用戶端 (`WeaviateClient`) 的存取：

```java
WeaviateVectorStore vectorStore = context.getBean(WeaviateVectorStore.class);
Optional<WeaviateClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    WeaviateClient client = nativeClient.get();
    // 使用原生用戶端執行 Weaviate 特定的操作
}
```

原生用戶端可讓您存取可能未透過 `VectorStore` 介面公開的 Weaviate 特定功能與操作。