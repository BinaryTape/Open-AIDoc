# PGvector

本节将指导你设置 PGvector `VectorStore`，以存储文档嵌入并执行相似度搜索。

[PGvector](https://github.com/pgvector/pgvector) 是 PostgreSQL 的一个开源扩展程序，支持存储和搜索由机器学习生成的嵌入。
它提供了多种功能，让用户能够识别精确及近似的最近邻。
其设计旨在与 PostgreSQL 的其他功能（包括索引和查询）无缝协作。

## 前提条件 {#_prerequisites}

首先，你需要访问一个启用了 `vector`、`hstore` 和 `uuid-ossp` 扩展程序的 PostgreSQL 实例。

::: tip
你可以通过 [Docker Compose](../../evaluation/docker-compose.md) 或 [Testcontainers](../../evaluation/testcontainers.md) 将 PGvector 数据库作为 Spring Boot 开发服务运行。
或者，[本地运行 Postgres/PGVector](#_run_postgres_pgvector_db_locally) 附录展示了如何使用 Docker 容器在本地设置数据库。
:::

在启动并显式启用架构初始化功能时，如果所需的数据库扩展程序和 `vector_store` 表（包含索引）不存在，`PgVectorStore` 将尝试安装扩展程序并创建该表。

（可选）你也可以手动执行此操作，如下所示：

```text
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS hstore;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS vector_store (
	id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
	content text,
	metadata json,
	embedding vector(1536) // 1536 is the default embedding dimension
);

CREATE INDEX ON vector_store USING HNSW (embedding vector_cosine_ops);
```

::: tip
如果你使用的是其他维度，请将 `1536` 替换为实际的嵌入维度。
对于 HNSW 索引，PGvector 最多支持 2000 个维度。
:::

接下来，如有需要，获取用于 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 密钥，以生成由 `PgVectorStore` 存储的嵌入。

## 自动配置 {#_auto_configuration}

然后将 PgVectorStore boot starter 依赖项添加到你的项目中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-pgvector</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pgvector'
}
```

向量存储实现可以为你初始化所需的架构，但你必须通过在相应的构造函数中指定 `initializeSchema` 布尔值，或者在 `application.properties` 文件中设置 `…initialize-schema=true` 来选择启用。

::: info
架构初始化为可选启用项。
`initialize-schema` 属性和 `initializeSchema` 构建器选项均默认为 `false`。
:::

Vector Store 还需要一个 `EmbeddingModel` 实例来计算文档的嵌入。
你可以选择可用的 [EmbeddingModel 实现](../../models/embeddings.md#available-implementations) 之一。

例如，若要使用 [OpenAI EmbeddingModel](../models/openai/embeddings.md)，请将以下依赖项添加到你的项目中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)章节将 Spring AI BOM 添加到你的构建文件中。
请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)章节将 Maven Central 和/或快照仓库添加到你的构建文件中。
:::

为了连接并配置 `PgVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供简单的配置。

```text
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/postgres
    username: postgres
    password: postgres
  ai:
	vectorstore:
	  pgvector:
		index-type: HNSW
		distance-type: COSINE_DISTANCE
		dimensions: 1536
		max-document-batch-size: 10000 # Optional: Maximum number of documents per batch
```

::: tip
如果你通过 [Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose)
或 [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers) 将 PGvector 作为 Spring Boot 开发服务运行，
则无需配置 URL、用户名和密码，因为它们由 Spring Boot 自动配置。
:::

::: tip
查看[配置形参](#pgvector-properties)列表以了解默认值和配置选项。
:::

现在你可以在应用程序中自动装配 `VectorStore` 并使用它：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to PGVector
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#pgvector-properties}

你可以在 Spring Boot 配置中使用以下属性来自定义 PGVector 向量存储。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.pgvector.index-type` | 最近邻搜索索引类型。选项包括 `NONE` - 精确最近邻搜索；`IVFFlat` - 索引将向量划分为多个列表，然后搜索其中与查询向量最接近的列表子集。它的构建时间比 HNSW 更快，占用的内存更少，但在查询性能（就速度与召回率的权衡而言）方面较低。`HNSW` - 创建多层图。它的构建时间比 IVFFlat 慢，使用的内存更多，但具有更好的查询性能（就速度与召回率的权衡而言）。它没有类似 IVFFlat 的训练步骤，因此即使表中没有任何数据也可以创建索引。 | HNSW |
| `spring.ai.vectorstore.pgvector.distance-type` | 搜索距离类型。默认为 `COSINE_DISTANCE`。但如果向量已归一化为长度 1，你可以使用 `EUCLIDEAN_DISTANCE` 或 `NEGATIVE_INNER_PRODUCT` 以获得最佳性能。 | COSINE_DISTANCE |
| `spring.ai.vectorstore.pgvector.dimensions` | 嵌入维度。如果未显式指定，PgVectorStore 将从提供的 `EmbeddingModel` 获取维度。维度在表创建时设置给嵌入列。如果你更改了维度，还需要重新创建 vector_store 表。 | - |
| `spring.ai.vectorstore.pgvector.remove-existing-vector-store-table` | 启动时删除现有的 `vector_store` 表。 | false |
| `spring.ai.vectorstore.pgvector.initialize-schema` | 是否初始化所需的架构 | false |
| `spring.ai.vectorstore.pgvector.schema-name` | 向量存储架构名称 | `public` |
| `spring.ai.vectorstore.pgvector.table-name` | 向量存储表名 | `vector_store` |
| `spring.ai.vectorstore.pgvector.schema-validation` | 启用架构和表名验证，以确保它们是有效的且已存在的对象。 | false |
| `spring.ai.vectorstore.pgvector.max-document-batch-size` | 单个批次中要处理的最大文档数。 | 10000 |
| `spring.ai.vectorstore.pgvector.content-field-name` | 存储文档文本的列名称。 | `content` |
| `spring.ai.vectorstore.pgvector.metadata-field-name` | 存储文档元数据的列名称。 | `metadata` |
| `spring.ai.vectorstore.pgvector.embedding-field-name` | 存储嵌入向量的列名称。 | `embedding` |

::: tip
如果配置了自定义架构和/或表名，请考虑通过设置 `spring.ai.vectorstore.pgvector.schema-validation=true` 来启用架构验证。
这可以确保名称的正确性，并降低 SQL 注入攻击的风险。
:::

::: tip
若要使用列名不同的现有表，请设置 `content-field-name`、`metadata-field-name` 和 `embedding-field-name`。
`id` 列名无法更改。
列名不带引号，因此 PostgreSQL 会将其视为小写，并且不支持使用带引号的大小写混合名称创建的列。
:::

## 元数据过滤 {#_metadata_filtering}

你可以在 PgVector 存储中使用通用的、可移植的[元数据筛选器](../../rag/vector-store/filters.md)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或者通过编程方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression(b.and(
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
这些筛选表达式会被转换为 PostgreSQL JSON 路径表达式，以实现高效的元数据过滤。
:::

## Upsert 支持 {#_upsert_support}

`PgVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以写入文档以及在其他地方计算好的嵌入，而无需让存储对其进行嵌入。
再次写入相同的 ID 会替换现有行，因此使用稳定 ID 重新运行不会产生重复项。
详情请参阅[写入用户提供的嵌入](../../rag/vector-store/index.md#writing-precomputed-embeddings)。

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置之外，你还可以手动配置 `PgVectorStore`。
为此，你需要将 PostgreSQL 连接和 `JdbcTemplate` 自动配置依赖项添加到你的项目中：

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
	<groupId>org.postgresql</groupId>
	<artifactId>postgresql</artifactId>
	<scope>runtime</scope>
</dependency>

<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-pgvector-store</artifactId>
</dependency>
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)章节将 Spring AI BOM 添加到你的构建文件中。
:::

若要在应用程序中配置 PgVector，可以使用以下设置：

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return PgVectorStore.builder(jdbcTemplate, embeddingModel)
        .dimensions(1536)                    // Optional: defaults to model dimensions or 1536
        .distanceType(COSINE_DISTANCE)       // Optional: defaults to COSINE_DISTANCE
        .indexType(HNSW)                     // Optional: defaults to HNSW
        .initializeSchema(true)              // Optional: defaults to false
        .schemaName("public")                // Optional: defaults to "public"
        .vectorTableName("vector_store")     // Optional: defaults to "vector_store"
        .maxDocumentBatchSize(10000)         // Optional: defaults to 10000
        .contentFieldName("content")       // Optional: defaults to "content"
        .metadataFieldName("metadata")     // Optional: defaults to "metadata"
        .embeddingFieldName("embedding")   // Optional: defaults to "embedding"
        .build();
}
```

## 本地运行 Postgres 和 PGVector 数据库 {#_run_postgres_pgvector_db_locally}

```text
docker run -it --rm --name postgres -p 5432:5432 -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres pgvector/pgvector
```

你可以像这样连接到此服务器：

```text
psql -U postgres -h localhost -p 5432
```

## 访问原生客户端 {#_accessing_the_native_client}

PGVector Store 实现通过 `getNativeClient()` 方法提供对底层原生 JDBC 客户端（`JdbcTemplate`）的访问：

```java
PgVectorStore vectorStore = context.getBean(PgVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // Use the native client for PostgreSQL-specific operations
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的 PostgreSQL 特定功能和操作。