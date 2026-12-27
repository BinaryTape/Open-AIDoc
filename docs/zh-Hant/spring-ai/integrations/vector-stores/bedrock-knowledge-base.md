# Amazon Bedrock Knowledge Base

本章節將逐步引導你設定 Amazon Bedrock Knowledge Base `VectorStore`，以針對預先配置的 Knowledge Base 執行相似度搜尋。

[Amazon Bedrock Knowledge Bases](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html) 是一項全受管的 RAG（檢索增強生成，Retrieval-Augmented Generation）功能，可讓你將基礎模型連接至你的資料來源。
與其他向量存儲庫不同的是，Bedrock Knowledge Base 會在內部處理文件的攝取、分塊（chunking）與嵌入（embedding）。

## 必要條件 {#_prerequisites}

1. 已啟用 Bedrock 存取權限的 AWS 帳戶
2. 已配置並至少同步了一個資料來源的 Bedrock Knowledge Base
3. 已設定 AWS 憑據（透過環境變數、AWS 設定檔或 IAM 角色）

::: info
此向量存儲庫為唯讀。
文件是透過 Knowledge Base 的資料來源同步程序進行管理，而不是透過 `add()` 或 `delete()` 方法。
:::

## 自動設定 {#_auto_configuration}

Spring AI 為 Bedrock Knowledge Base Vector Store 提供了 Spring Boot 自動設定。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-bedrock-knowledgebase</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-bedrock-knowledgebase'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

::: info
與其他向量存儲庫不同，Bedrock Knowledge Base 不需要 `EmbeddingModel` Bean。
Knowledge Base 在資料來源同步期間會在內部處理嵌入。
:::

若要連線至你的 Knowledge Base，請透過 Spring Boot 的 `application.properties` 提供 Knowledge Base ID：

```properties
spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id=YOUR_KNOWLEDGE_BASE_ID
spring.ai.vectorstore.bedrock-knowledge-base.region=us-east-1
```

或是透過環境變數提供：

```bash
export SPRING_AI_VECTORSTORE_BEDROCK_KNOWLEDGE_BASE_KNOWLEDGE_BASE_ID=YOUR_KNOWLEDGE_BASE_ID
```

現在你可以在應用程式中自動裝配（auto-wire）Vector Store：

```java
@Autowired VectorStore vectorStore;

// ...

// 檢索與查詢相似的文件
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("What is the return policy?")
        .topK(5)
        .build());
```

### 設定屬性 {#_configuration_properties}

你可以在 Spring Boot 設定中使用以下屬性來自訂 Bedrock Knowledge Base 向量存儲庫。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id` | 要查詢的 Bedrock Knowledge Base 的 ID | - |
| `spring.ai.vectorstore.bedrock-knowledge-base.region` | Bedrock 服務的 AWS 區域 | SDK 預設值 |
| `spring.ai.vectorstore.bedrock-knowledge-base.top-k` | 要傳回的結果數量 | 5 |
| `spring.ai.vectorstore.bedrock-knowledge-base.similarity-threshold` | 最低相似度分數（0.0 至 1.0） | 0.0 |
| `spring.ai.vectorstore.bedrock-knowledge-base.search-type` | 搜尋類型：SEMANTIC 或 HYBRID | null（KB 預設值） |
| `spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn` | Bedrock 重排（reranking）模型的 ARN | null（停用） |

## 搜尋類型 {#_search_types}

Bedrock Knowledge Base 支援兩種搜尋類型：

- `SEMANTIC` - 僅向量相似度搜尋（預設）
- `HYBRID` - 結合語意搜尋與關鍵字搜尋

::: info
HYBRID 搜尋僅適用於基於 OpenSearch 的向量存儲庫。
S3 Vectors、Aurora PostgreSQL 以及其他向量存儲庫類型僅支援 SEMANTIC 搜尋。
:::

```properties
spring.ai.vectorstore.bedrock-knowledge-base.search-type=HYBRID
```

## 重新排序 (Reranking) {#_reranking}

你可以透過啟用 Bedrock 重排模型來提高搜尋關聯性：

```properties
spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn=arn:aws:bedrock:us-west-2::foundation-model/amazon.rerank-v1:0
```

可用的重排模型：

- Amazon Rerank 1.0 - 適用於 us-west-2、ap-northeast-1、ca-central-1、eu-central-1
- Cohere Rerank 3.5 - 需要 AWS Marketplace 訂閱

## 元資料過濾 {#_metadata_filtering}

你可以將通用且可移植的[元資料過濾器](../../rag/vector-store/filters.md)與 Bedrock Knowledge Base 存儲庫搭配使用。

例如，你可以使用文字運算式語言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("travel policy")
        .topK(5)
        .similarityThreshold(0.5)
        .filterExpression("department == 'HR' && year >= 2024")
        .build());
```

或者以程式化方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("travel policy")
        .topK(5)
        .filterExpression(b.and(
            b.eq("department", "HR"),
            b.gte("year", 2024)).build())
        .build());
```

### 支援的過濾運算子 {#_supported_filter_operators}

| Spring AI | Bedrock | 說明 |
| --- | --- | --- |
| EQ | equals | 等於 |
| NE | notEquals | 不等於 |
| GT | greaterThan | 大於 |
| GTE | greaterThanOrEquals | 大於或等於 |
| LT | lessThan | 小於 |
| LTE | lessThanOrEquals | 小於或等於 |
| IN | in | 值在清單中 |
| NIN | notIn | 值不在清單中 |
| AND | andAll | 邏輯 AND |
| OR | orAll | 邏輯 OR |
| NOT | (negation) | 邏輯 NOT |

::: info
元資料過濾要求 Knowledge Base 中的文件必須具備元資料屬性。
對於 S3 資料來源，請在文件旁建立 `.metadata.json` 檔案。
:::

## 手動設定 {#_manual_configuration}

如果你偏好手動設定向量存儲庫，可以直接建立所需的 Bean。

將此相依性新增至你的專案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock-knowledgebase-store</artifactId>
</dependency>
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### 範例程式碼 {#_sample_code}

```java
@Bean
public BedrockAgentRuntimeClient bedrockAgentRuntimeClient() {
    return BedrockAgentRuntimeClient.builder()
        .region(Region.US_EAST_1)
        .build();
}

@Bean
public VectorStore vectorStore(BedrockAgentRuntimeClient client) {
    return BedrockKnowledgeBaseVectorStore.builder(client, "YOUR_KNOWLEDGE_BASE_ID")
        .topK(10)
        .similarityThreshold(0.5)
        .searchType(SearchType.SEMANTIC)
        .build();
}
```

接著使用向量存儲庫：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("What are the company holidays?")
        .topK(3)
        .build());

for (Document doc : results) {
    System.out.println("Content: " + doc.getText());
    System.out.println("Score: " + doc.getScore());
    System.out.println("Source: " + doc.getMetadata().get("source"));
}
```

## 存取原生用戶端 {#_accessing_the_native_client}

Bedrock Knowledge Base Vector Store 透過 `getNativeClient()` 方法提供了存取底層原生用戶端的能力：

```java
BedrockKnowledgeBaseVectorStore vectorStore = context.getBean(BedrockKnowledgeBaseVectorStore.class);
Optional<BedrockAgentRuntimeClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    BedrockAgentRuntimeClient client = nativeClient.get();
    // 使用原生用戶端執行 Bedrock 專屬的操作
}
```

## 限制 {#_limitations}

- ***唯讀***：`add()` 與 `delete()` 方法會擲回 `UnsupportedOperationException`。文件是透過 Knowledge Base 的資料來源同步程序進行管理。
- ***HYBRID 搜尋***：僅適用於基於 OpenSearch 的向量存儲庫。
- ***重排模型可用性***：模型可用性因 AWS 區域而異。

## 支援的資料來源 {#_supported_data_sources}

Bedrock Knowledge Base 支援多種資料來源類型。
來源位置會包含在文件的元資料中：

| 資料來源 | 元資料欄位 | 範例 |
| --- | --- | --- |
| S3 | `source` | `s3://bucket/path/document.pdf` |
| Confluence | `source` | `https://confluence.example.com/page/123` |
| SharePoint | `source` | `https://sharepoint.example.com/doc/456` |
| Salesforce | `source` | `https://salesforce.example.com/record/789` |
| Web Crawler | `source` | `https://example.com/page` |
| Custom | `source` | 自訂文件 ID |