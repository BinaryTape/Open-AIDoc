# GemFire Vector Store

本节将向你介绍如何设置 `GemFireVectorStore` 来存储文档嵌入并执行相似度搜索。

[GemFire](https://tanzu.vmware.com/gemfire) 是一个分布式、内存中键值存储，能够以极快的速度执行读写操作。
它提供高可用的并行消息队列、持续可用性以及无需停机即可动态扩展的事件驱动架构。
随着支持高性能、实时应用的数据量需求增长，GemFire 可以轻松实现线性扩展。

[GemFire VectorDB](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/overview.html) 扩展了 GemFire 的能力，作为功能多样的向量数据库，能够高效存储、检索并执行向量相似度搜索。

## 前提条件 {#_prerequisites}

1. 启用了 GemFire VectorDB 扩展程序的 GemFire 集群

   - [安装 GemFire VectorDB 扩展程序](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/install.html)

2. 用于计算文档嵌入的 `EmbeddingModel` Bean。
   更多信息请参阅 [EmbeddingModel](../../models/embeddings.md#available-implementations) 章节。
   可以在本地计算机上运行的一个选项是 [ONNX](../models/transformers.md) 以及 all-MiniLM-L6-v2 Sentence Transformers。

## 自动配置 {#_auto_configuration}

将 GemFire VectorStore Spring Boot starter 添加到项目的 Maven 构建文件 `pom.xml` 中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-gemfire</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 文件中：

```xml
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-gemfire'
}
```

### 配置属性 {#_configuration_properties}

可以在 Spring Boot 配置中使用以下属性进一步配置 `GemFireVectorStore`。

| 属性 | 默认值 |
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

## 手动配置 {#_manual_configuration}

若要在不使用 Spring Boot 自动配置的情况下单独使用 `GemFireVectorStore`，请将以下依赖项添加到项目的 Maven `pom.xml` 中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-gemfire-store</artifactId>
</dependency>
```

对于 Gradle 用户，请在 `build.gradle` 文件的 dependencies 块中添加以下内容以单独使用 `GemFireVectorStore`：

```text
dependencies {
    implementation 'org.springframework.ai:spring-ai-gemfire-store'
}
```

## 用法 {#_usage}

以下是一个创建 `GemFireVectorStore` 实例而非使用自动配置的示例：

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
默认配置连接到位于 `localhost:8080` 的 GemFire 集群
:::

- 在应用程序中创建一些文档：

```java
List<Document> documents = List.of(
   new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("country", "UK", "year", 2020)),
   new Document("The World is Big and Salvation Lurks Around the Corner", Map.of()),
   new Document("You walk forward facing the past and you turn back toward the future.", Map.of("country", "NL", "year", 2023)));
```

- 将文档添加到向量存储中：

```java
vectorStore.add(documents);
```

- 使用相似度搜索检索文档：

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5).build());
```

此时应该检索到包含文本 "Spring AI rocks!!" 的文档。

还可以使用相似度阈值来限制结果数量：

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5)
      .similarityThreshold(0.5d).build());
```

## 元数据过滤 {#_metadata_filtering}

也可以在 GemFire VectorStore 中使用通用的、可移植的[元数据过滤器](../../rag/vector-store/filters.md)。

例如，可以使用文本表达式语言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("country == 'BG' && year >= 2020").build());
```

或者以编程方式使用 `Filter.Expression` DSL：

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
这些（可移植的）过滤表达式会自动转换为 GemFire VectorDB 专属的查询格式。
:::

例如，这个可移植的过滤表达式：

```sql
country == 'BG' && year >= 2020
```

会被转换为 GemFire VectorDB 专属的过滤格式：

```text
country:BG AND year:[2020 TO *]
```

GemFire VectorStore 支持广泛的过滤操作：

- ***相等***: `country == 'BG'` → `country:BG`
- ***不等***: `city != 'Sofia'` → `city: NOT Sofia`
- ***大于***: `year > 2020` → `year:{2020 TO *]`
- ***大于或等于***: `year >= 2020` → `year:[2020 TO *]`
- ***小于***: `year < 2025` → `year:[* TO 2025}`
- ***小于或等于***: `year <= 2025` → `year:[* TO 2025]`
- ***IN***: `country in ['BG', 'NL']` → `country:(BG OR NL)`
- ***NOT IN***: `country nin ['BG', 'NL']` → `NOT country:(BG OR NL)`
- ***AND/OR***: 用于组合条件的逻辑运算符
- ***分组***: 对于复杂表达式使用圆括号
- ***日期过滤***: ISO 8601 格式的日期值（例如 `2024-01-07T14:29:12Z`）

::: warning
要在 GemFire VectorStore 中使用元数据过滤，必须在创建向量存储时指定可被过滤的元数据字段。
可以通过 Builder 中的 `fields` 形参来完成设置：

```java
GemFireVectorStore.builder(embeddingModel)
    .fields(new String[] {"country", "year", "activationDate"})
    .build();
```

或通过配置属性设置：

```properties
spring.ai.vectorstore.gemfire.fields=country,year,activationDate
```
:::