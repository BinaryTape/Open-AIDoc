# GemFire 向量存储

本节将引导你设置 `GemFireVectorStore`，以存储文档嵌入并执行相似度搜索。

[GemFire](https://tanzu.vmware.com/gemfire) 是一个分布式内存键值存储，能够以极快的速度执行读写操作。它提供高可用的并行消息队列、持续可用性以及可在不停机的情况下动态扩展的事件驱动架构。随着支持高性能实时应用的数据规模需求不断增长，GemFire 可以轻松实现线性扩展。

[GemFire VectorDB](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/overview.html) 扩展了 GemFire 的功能，充当一个通用的向量数据库，能够高效地存储、检索并执行向量相似度搜索。

## 前提条件 {#_prerequisites}

1. 启用了 GemFire VectorDB 扩展的 GemFire 集群

   - [安装 GemFire VectorDB 扩展](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/install.html)

2. 用于计算文档嵌入的 `EmbeddingModel` bean。有关详细信息，请参阅 [EmbeddingModel](../embeddings.md#available-implementations) 部分。
   在本地计算机上运行的一个选项是 [ONNX](../embeddings/onnx.md) 和 all-MiniLM-L6-v2 Sentence Transformers。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置以及 starter 模块的构件名称发生了重大变化。
有关详细信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

将 GemFire VectorStore Spring Boot starter 添加到项目的 Maven 构建文件 `pom.xml` 中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-gemfire</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 文件中：

```xml
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-gemfire'
}
```

### 配置属性 {#_configuration_properties}

你可以在 Spring Boot 配置中使用以下属性来进一步配置 `GemFireVectorStore`。

| 属性 | 默认值 |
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

## 手动配置 {#_manual_configuration}

若要仅使用 `GemFireVectorStore` 而不使用 Spring Boot 的自动配置，请将以下依赖项添加到项目的 Maven `pom.xml` 中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-gemfire-store</artifactId>
</dependency>
```

对于 Gradle 用户，将以下内容添加到 `build.gradle` 文件的 dependencies 块中，以仅使用 `GemFireVectorStore`：

```text
dependencies {
    implementation 'org.springframework.ai:spring-ai-gemfire-store'
}
```

## 用法 {#_usage}

下面是一个创建 `GemfireVectorStore` 实例而非使用自动配置的示例：

```java
@Bean
public GemFireVectorStore vectorStore(EmbeddingModel embeddingModel) {
    return GemFireVectorStore.builder(embeddingModel)
        .host("localhost")
        .port(7071)
        .username("my-user-name")
        .password("my-password")
        .indexName("my-vector-index")
        .fields(new String[] {"country", "year", "activationDate"}) // 可选：用于元数据过滤的字段
        .initializeSchema(true)
        .build();
}
```

::: info
默认配置会连接到位于 `localhost:8080` 的 GemFire 集群
:::

- 在你的应用程序中创建几个文档：

```java
List<Document> documents = List.of(
   new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("country", "UK", "year", 2020)),
   new Document("The World is Big and Salvation Lurks Around the Corner", Map.of()),
   new Document("You walk forward facing the past and you turn back toward the future.", Map.of("country", "NL", "year", 2023)));
```

- 将文档添加到向量存储：

```java
vectorStore.add(documents);
```

- 使用相似度搜索检索文档：

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5).build());
```

你应该会检索到包含文本 "Spring AI rocks!!" 的文档。

你还可以使用相似度阈值限制结果数量：

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5)
      .similarityThreshold(0.5d).build());
```

## 元数据过滤 {#_metadata_filtering}

你也可以在 GemFire VectorStore 中使用通用的可移植[元数据筛选器](./vectordbs.md#metadata-filters)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("country == 'BG' && year >= 2020").build());
```

或者通过编程方式使用 `Filter.Expression` DSL：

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
这些（可移植的）过滤表达式会自动转换为 GemFire VectorDB 专有的查询格式。
:::

例如，这个可移植过滤表达式：

```sql
country == 'BG' && year >= 2020
```

会被转换为 GemFire VectorDB 专有的过滤格式：

```text
country:BG AND year:[2020 TO *]
```

GemFire VectorStore 支持丰富的过滤操作：

- ***相等***：`country == 'BG'` → `country:BG`
- ***不等***：`city != 'Sofia'` → `city: NOT Sofia`
- ***大于***：`year > 2020` → `year:{2020 TO *]`
- ***大于或等于***：`year >= 2020` → `year:[2020 TO *]`
- ***小于***：`year < 2025` → `year:[* TO 2025}`
- ***小于或等于***：`year <= 2025` → `year:[* TO 2025]`
- ***IN***：`country in ['BG', 'NL']` → `country:(BG OR NL)`
- ***NOT IN***：`country nin ['BG', 'NL']` → `NOT country:(BG OR NL)`
- ***AND/OR***：用于组合条件的逻辑运算符
- ***分组***：使用圆括号表示复杂表达式
- ***日期过滤***：ISO 8601 格式的日期值（例如 `2024-01-07T14:29:12Z`）

::: warning
若要在 GemFire VectorStore 中使用元数据过滤，必须在创建向量存储时指定可以被过滤的元数据字段。这可以通过构建器中的 `fields` 形参来完成：

```java
GemFireVectorStore.builder(embeddingModel)
    .fields(new String[] {"country", "year", "activationDate"})
    .build();
```

或者通过配置属性指定：

```properties
spring.ai.vectorstore.gemfire.fields=country,year,activationDate
```
:::