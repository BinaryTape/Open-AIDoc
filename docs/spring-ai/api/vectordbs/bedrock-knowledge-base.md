# Amazon Bedrock 知识库

本节将向你介绍如何设置 Amazon Bedrock 知识库 `VectorStore`，以针对预配置的知识库执行相似度搜索。

[Amazon Bedrock 知识库](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html) 是一项完全托管的 RAG（检索增强生成）功能，可让你将基础模型连接到数据源。与其他向量存储不同，Bedrock 知识库在内部处理文档摄取、分块和嵌入。

## 前置条件 {#_prerequisites}

1. 已启用 Bedrock 访问权限的 AWS 账户
2. 已配置且至少同步了一个数据源的 Bedrock 知识库
3. 已配置 AWS 凭据（通过环境变量、AWS 配置文件或 IAM 角色）

::: info
此向量存储是只读的。文档是通过知识库的数据源同步过程进行管理的，而不是通过 `add()` 或 `delete()` 方法。
:::

## 自动配置 {#_auto_configuration}

Spring AI 为 Bedrock 知识库向量存储提供了 Spring Boot 自动配置。
如需启用，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-bedrock-knowledgebase</artifactId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-bedrock-knowledgebase'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建文件中。
:::

::: info
与其他向量存储不同，Bedrock 知识库不需要 `EmbeddingModel` Bean。知识库会在数据源同步期间在内部处理嵌入。
:::

要连接到你的知识库，请通过 Spring Boot 的 `application.properties` 提供知识库 ID：

```properties
spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id=YOUR_KNOWLEDGE_BASE_ID
spring.ai.vectorstore.bedrock-knowledge-base.region=us-east-1
```

或者通过环境变量提供：

```bash
export SPRING_AI_VECTORSTORE_BEDROCK_KNOWLEDGE_BASE_KNOWLEDGE_BASE_ID=YOUR_KNOWLEDGE_BASE_ID
```

现在你可以在应用程序中自动装配向量存储：

```java
@Autowired VectorStore vectorStore;

// ...

// 检索与查询相似的文档
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("What is the return policy?")
        .topK(5)
        .build());
```

### 配置属性 {#_configuration_properties}

你可以在 Spring Boot 配置中使用以下属性来自定义 Bedrock 知识库向量存储。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id` | 要查询的 Bedrock 知识库 ID | - |
| `spring.ai.vectorstore.bedrock-knowledge-base.region` | Bedrock 服务的 AWS 区域 | SDK 默认值 |
| `spring.ai.vectorstore.bedrock-knowledge-base.top-k` | 要返回的结果数量 | 5 |
| `spring.ai.vectorstore.bedrock-knowledge-base.similarity-threshold` | 最小相似度分数（0.0 到 1.0） | 0.0 |
| `spring.ai.vectorstore.bedrock-knowledge-base.search-type` | 搜索类型：SEMANTIC 或 HYBRID | null（知识库默认值） |
| `spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn` | Bedrock 重排序模型的 ARN | null（已禁用） |

## 搜索类型 {#_search_types}

Bedrock 知识库支持两种搜索类型：

- `SEMANTIC` - 仅向量相似度搜索（默认）
- `HYBRID` - 结合语义搜索与关键字搜索

::: info
HYBRID 搜索仅适用于基于 OpenSearch 的向量存储。S3 Vectors、Aurora PostgreSQL 和其他向量存储类型仅支持 SEMANTIC 搜索。
:::

```properties
spring.ai.vectorstore.bedrock-knowledge-base.search-type=HYBRID
```

## 重排序 {#_reranking}

你可以通过启用 Bedrock 重排序模型来提高搜索相关性：

```properties
spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn=arn:aws:bedrock:us-west-2::foundation-model/amazon.rerank-v1:0
```

可用的重排序模型：

- Amazon Rerank 1.0 - 适用于 us-west-2、ap-northeast-1、ca-central-1、eu-central-1
- Cohere Rerank 3.5 - 需要订阅 AWS Marketplace

## 元数据过滤 {#_metadata_filtering}

你可以在 Bedrock 知识库存储中使用通用且可移植的[元数据过滤器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("travel policy")
        .topK(5)
        .similarityThreshold(0.5)
        .filterExpression("department == 'HR' && year >= 2024")
        .build());
```

或者通过程序化方式使用 `Filter.Expression` DSL：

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

### 支持的过滤运算符 {#_supported_filter_operators}

| Spring AI | Bedrock | 描述 |
| --- | --- | --- |
| EQ | equals | 等于 |
| NE | notEquals | 不等于 |
| GT | greaterThan | 大于 |
| GTE | greaterThanOrEquals | 大于或等于 |
| LT | lessThan | 小于 |
| LTE | lessThanOrEquals | 小于或等于 |
| IN | in | 值在列表中 |
| NIN | notIn | 值不在列表中 |
| AND | andAll | 逻辑与 |
| OR | orAll | 逻辑或 |
| NOT | (negation) | 逻辑非 |

::: info
元数据过滤要求知识库中的文档包含元数据特性。对于 S3 数据源，请在文档旁边创建 `.metadata.json` 文件。
:::

## 手动配置 {#_manual_configuration}

如果你倾向于手动配置向量存储，可以通过直接创建 Bean 来实现。

将以下依赖项添加到你的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock-knowledgebase-store</artifactId>
</dependency>
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建文件中。
:::

### 示例代码 {#_sample_code}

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

然后使用该向量存储：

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

## 访问原生客户端 {#_accessing_the_native_client}

Bedrock 知识库向量存储提供了通过 `getNativeClient()` 方法访问底层原生客户端的途径：

```java
BedrockKnowledgeBaseVectorStore vectorStore = context.getBean(BedrockKnowledgeBaseVectorStore.class);
Optional<BedrockAgentRuntimeClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    BedrockAgentRuntimeClient client = nativeClient.get();
    // 使用原生客户端执行 Bedrock 特定的操作
}
```

## 限制 {#_limitations}

- ***只读***：`add()` 和 `delete()` 方法会抛出 `UnsupportedOperationException`。文档通过知识库的数据源同步过程进行管理。
- ***HYBRID 搜索***：仅适用于基于 OpenSearch 的向量存储。
- ***重排序可用性***：模型可用性因 AWS 区域而异。

## 支持的数据源 {#_supported_data_sources}

Bedrock 知识库支持多种数据源类型。源位置包含在文档元数据中：

| 数据源 | 元数据字段 | 示例 |
| --- | --- | --- |
| S3 | `source` | `s3://bucket/path/document.pdf` |
| Confluence | `source` | `https://confluence.example.com/page/123` |
| SharePoint | `source` | `https://sharepoint.example.com/doc/456` |
| Salesforce | `source` | `https://salesforce.example.com/record/789` |
| Web Crawler | `source` | `https://example.com/page` |
| Custom | `source` | 自定义文档 ID |