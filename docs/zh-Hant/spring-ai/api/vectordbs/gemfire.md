# GemFire Vector Store

本節將引導您設定 `GemFireVectorStore`，以儲存文件嵌入向量 (document embeddings) 並執行相似度搜尋。

[GemFire](https://tanzu.vmware.com/gemfire) 是一個分散式、記憶體內 (in-memory) 的鍵值儲存庫，能以極快的速度執行讀寫操作。它提供高可用性的平行訊息佇列、持續可用性，以及無需停機即可動態擴展的事件驅動架構。隨著支援高效能、即時應用程式的資料量需求增長，GemFire 可以輕鬆進行線性擴展。

[GemFire VectorDB](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/overview.html) 擴展了 GemFire 的功能，作為一個功能多樣的向量資料庫，能高效率地儲存、檢索並執行向量相似度搜尋。

## 先決條件 {#_prerequisites}

1. 已啟用 GemFire VectorDB 擴充套件的 GemFire 叢集

   - [安裝 GemFire VectorDB 擴充套件](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/install.html)

2. 用於計算文件嵌入向量的 `EmbeddingModel` Bean。若要了解更多，請參閱 [EmbeddingModel](../embeddings.md#available-implementations) 一節。
   在您的本機電腦上執行的選項之一為 [ONNX](../embeddings/onnx.md) 與 all-MiniLM-L6-v2 Sentence Transformers。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置、starter 模組的構件名稱有重大變更。
若要了解更多，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

將 GemFire VectorStore Spring Boot starter 新增至您專案的 Maven 建置檔案 `pom.xml`：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-gemfire</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 檔案：

```xml
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-gemfire'
}
```

### 配置屬性 {#_configuration_properties}

您可以在 Spring Boot 配置中使用下列屬性，以進一步設定 `GemFireVectorStore`。

| 屬性 | 預設值 |
| --- | --- |
| `spring.ai.vectorstore.gemfire.host` | localhost |
| `spring.ai.vectorstore.gemfire.port` | 8080 |
| `spring.ai.vectorstore.gemfire.initialize-schema` | `false` |
| `spring.ai.vectorstore.gemfire.index-name` | spring-ai-gemfire-store |
| `spring.ai.vectorstore.gemfire.beam-width` | 100 |
| `spring.ai.vectorstore.gemfire.max-connections` | 16 |
| `spring.ai.vectorstore.gemfire.vector-similarity-function` | COSINE |
| `spring.ai.vectorstore.gemfire.fields` | [] |
| `spring.ai.vectorstore.gemfire.buckets` | 0 |
| `spring.ai.vectorstore.gemfire.username` | null |
| `spring.ai.vectorstore.gemfire.password` | null |
| `spring.ai.vectorstore.gemfire.token` | null |

## 手動配置 {#_manual_configuration}

若僅使用 `GemFireVectorStore` 而不使用 Spring Boot 的自動配置，請將以下相依性新增至您專案的 Maven `pom.xml`：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-gemfire-store</artifactId>
</dependency>
```

對於 Gradle 使用者，若僅使用 `GemFireVectorStore`，請在 `build.gradle` 檔案中的 dependencies 區塊新增下列內容：

```text
dependencies {
    implementation 'org.springframework.ai:spring-ai-gemfire-store'
}
```

## 使用方式 {#_usage}

以下範例展示建立 `GemFireVectorStore` 執行個體而非使用自動配置：

```java
@Bean
public GemFireVectorStore vectorStore(EmbeddingModel embeddingModel) {
    return GemFireVectorStore.builder(embeddingModel)
        .host("localhost")
        .port(7071)
        .username("my-user-name")
        .password("my-password")
        .indexName("my-vector-index")
        .fields(new String[] {"country", "year", "activationDate"}) // 選填：用於中繼資料篩選的欄位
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

- 使用相似度搜尋檢索文件：

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5).build());
```

您應該會檢索到包含文字「Spring AI rocks!!」的文件。

您也可以使用相似度門檻值來限制結果數量：

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5)
      .similarityThreshold(0.5d).build());
```

## 中繼資料篩選 {#_metadata_filtering}

您也可以在 GemFire VectorStore 中運用通用且可移植的[中繼資料篩選器](./vectordbs.md#metadata-filters)。

例如，您可以使用文字運算式語言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("country == 'BG' && year >= 2020").build());
```

或是透過程式設計方式使用 `Filter.Expression` DSL：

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
這些（可移植的）篩選運算式會自動轉換為 GemFire VectorDB 專屬的查詢格式。
:::

例如，這個可移植的篩選運算式：

```sql
country == 'BG' && year >= 2020
```

會被轉換為 GemFire VectorDB 專屬的篩選格式：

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
若要在 GemFire VectorStore 中使用中繼資料篩選，您必須在建立向量儲存庫時指定可被篩選的中繼資料欄位。這可透過 builder 中的 `fields` 參數來完成：

```java
GemFireVectorStore.builder(embeddingModel)
    .fields(new String[] {"country", "year", "activationDate"})
    .build();
```

或透過配置屬性設定：

```properties
spring.ai.vectorstore.gemfire.fields=country,year,activationDate
```
:::