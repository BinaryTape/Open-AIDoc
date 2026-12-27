# GemFire Vector Store

本節將逐步引導您設定 `GemFireVectorStore`，以儲存文件嵌入向量 (document embeddings) 並執行相似度搜尋。

[GemFire](https://tanzu.vmware.com/gemfire) 是一個分散式記憶體內鍵值存放區，能以極快的速度執行讀寫操作。
它提供高可用性的平行訊息佇列、持續可用性，以及無需停機即可動態擴展的事件驅動架構。
當您的資料量需求隨之增加以支援高效能、即時應用程式時，GemFire 可以輕鬆實現線性擴展。

[GemFire VectorDB](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/overview.html) 擴充了 GemFire 的功能，作為一個通用的向量資料庫，能有效儲存、擷取並執行向量相似度搜尋。

## 先決條件 {#_prerequisites}

1. 啟用 GemFire VectorDB 擴充套件的 GemFire 叢集

   - [安裝 GemFire VectorDB 擴充套件](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/install.html)

2. 用於計算文件嵌入向量的 `EmbeddingModel` Bean。
   如需詳細資訊，請參閱 [EmbeddingModel](../../models/embeddings.md#available-implementations) 一節。
   在您本機電腦上執行的一個選項是 [ONNX](../models/transformers.md) 與 all-MiniLM-L6-v2 Sentence Transformers。

## 自動配置 {#_auto_configuration}

將 GemFire VectorStore Spring Boot starter 新增至專案的 Maven 建置檔案 `pom.xml` 中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-gemfire</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 檔案中：

```xml
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-gemfire'
}
```

### 設定屬性 {#_configuration_properties}

您可以在 Spring Boot 配置中使用下列屬性來進一步設定 `GemFireVectorStore`。

| 屬性 | 預設值 |
| --- | --- |
| `spring.ai.vectorstore.gemfire.host` | localhost |
| `spring.ai.vectorstore.gemfire.port` | 8080 |
| `spring.ai.vectorstore.gemfire.initialize-schema` | `false` |
| `spring.ai.vectorstore.gemfire.index-name` | spring-ai-gemfire-index |
| `spring.ai.vectorstore.gemfire.beam-width` | 100 |
| `spring.ai.vectorstore.gemfire.max-connections` | 16 |
| `spring.ai.vectorstore.gemfire.vector-similarity-function` | COSINE |
| `spring.ai.vectorstore.gemfire.fields` | [] |
| `spring.ai.vectorstore.gemfire.buckets` | 0 |
| `spring.ai.vectorstore.gemfire.username` | null |
| `spring.ai.vectorstore.gemfire.password` | null |
| `spring.ai.vectorstore.gemfire.token` | null |

## 手動配置 {#_manual_configuration}

若僅要使用 `GemFireVectorStore` 而不透過 Spring Boot 的自動配置，請將以下相依性新增至專案的 Maven `pom.xml` 中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-gemfire-store</artifactId>
</dependency>
```

對於 Gradle 使用者，若只要使用 `GemFireVectorStore`，請在 `build.gradle` 檔案的 dependencies 區塊中新增以下內容：

```text
dependencies {
    implementation 'org.springframework.ai:spring-ai-gemfire-store'
}
```

## 使用方式 {#_usage}

以下是建立 `GemFireVectorStore` 執行個體以取代自動配置的範例：

```java
@Bean
public GemFireVectorStore vectorStore(EmbeddingModel embeddingModel) {
    return GemFireVectorStore.builder(embeddingModel)
        .host("localhost")
        .port(7071)
        .username("my-user-name")
        .password("my-password")
        .indexName("my-vector-index")
        .fields(new String[] {"country", "year", "activationDate"}) // 選用：用於元資料篩選的欄位
        .initializeSchema(true)
        .build();
}
```

::: info
預設配置會連線至位於 `localhost:8080` 的 GemFire 叢集
:::

- 在您的應用程式中建立幾份文件：

```java
List<Document> documents = List.of(
   new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("country", "UK", "year", 2020)),
   new Document("The World is Big and Salvation Lurks Around the Corner", Map.of()),
   new Document("You walk forward facing the past and you turn back toward the future.", Map.of("country", "NL", "year", 2023)));
```

- 將文件新增至向量儲存庫：

```java
vectorStore.add(documents);
```

- 接著使用相似度搜尋來擷取文件：

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5).build());
```

您應該會擷取到包含文字 "Spring AI rocks!!" 的文件。

您也可以使用相似度閾值來限制結果數量：

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5)
      .similarityThreshold(0.5d).build());
```

## 元資料篩選 {#_metadata_filtering}

您也可以在 GemFire VectorStore 中運用通用的可移植[元資料篩選器](../../rag/vector-store/filters.md)。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("country == 'BG' && year >= 2020").build());
```

或是以程式設計方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression(b.and(
                b.eq("country", "BG"),
                b.gte("year", 2020)).build()).build());
```

::: info
這些（可移植的）篩選運算式會自動轉換為專有的 GemFire VectorDB 查詢格式。
:::

例如，這個可移植的篩選運算式：

```sql
country == 'BG' && year >= 2020
```

會轉換為專有的 GemFire VectorDB 篩選格式：

```text
country:BG AND year:[2020 TO *]
```

GemFire VectorStore 支援廣泛的篩選操作：

- ***相等 (Equality)***：`country == 'BG'` → `country:BG`
- ***不等 (Inequality)***：`city != 'Sofia'` → `city: NOT Sofia`
- ***大於 (Greater Than)***：`year > 2020` → `year:{2020 TO *]`
- ***大於或等於 (Greater Than or Equal)***：`year >= 2020` → `year:[2020 TO *]`
- ***小於 (Less Than)***：`year < 2025` → `year:[* TO 2025}`
- ***小於或等於 (Less Than or Equal)***：`year <= 2025` → `year:[* TO 2025]`
- ***IN***：`country in ['BG', 'NL']` → `country:(BG OR NL)`
- ***NOT IN***：`country nin ['BG', 'NL']` → `NOT country:(BG OR NL)`
- ***AND/OR***：用於組合條件的邏輯運算子
- ***分組 (Grouping)***：使用圓括號處理複雜運算式
- ***日期篩選 (Date Filtering)***：採用 ISO 8601 格式的日期值（例如 `2024-01-07T14:29:12Z`）

::: warning
若要在 GemFire VectorStore 中使用元資料篩選，您必須在建立向量儲存庫時指定可供篩選的元資料欄位。
這可透過 Builder 中的 `fields` 參數來完成：

```java
GemFireVectorStore.builder(embeddingModel)
    .fields(new String[] {"country", "year", "activationDate"})
    .build();
```

或是透過組態屬性指定：

```properties
spring.ai.vectorstore.gemfire.fields=country,year,activationDate
```
:::