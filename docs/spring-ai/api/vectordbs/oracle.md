# Oracle Database 23ai - AI 向量搜索 (AI Vector Search)

Oracle Database 23ai（23.4+）的 [AI 向量搜索 (AI Vector Search)](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 功能作为 Spring AI 的 `VectorStore` 提供，可帮助你存储文档嵌入并执行相似度搜索。当然，所有其他功能也均可用。

::: tip
[在本地运行 Oracle Database 23ai](#_run_oracle_database_23ai_locally) 附录展示了如何使用轻量级 Docker 容器启动数据库。
:::

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置、starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

首先将 Oracle Vector Store boot starter 依赖项添加到你的项目中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-oracle</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-oracle'
}
```

如果你需要此向量存储为你初始化架构，则需要在相应的构造函数中为 `initializeSchema` 布尔形参传入 true，或者在 `application.properties` 文件中设置 `…initialize-schema=true`。

::: info
这是一项破坏性变更！在 Spring AI 的早期版本中，此架构初始化默认执行。
:::

向量存储还需要一个 `EmbeddingModel` 实例来计算文档的嵌入。
你可以选择可用的 [EmbeddingModel 实现](../embeddings.md#available-implementations)之一。

例如，要使用 [OpenAI EmbeddingModel](../embeddings/openai-embeddings.md)，请将以下依赖项添加到你的项目中：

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
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分以将 Spring AI BOM 添加到你的构建文件中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分以将 Maven Central 和/或快照仓库添加到你的构建文件中。
:::

要连接并配置 `OracleVectorStore`，你需要提供数据库的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供简单的配置：

```text
spring:
  datasource:
    url: jdbc:oracle:thin:@//localhost:1521/freepdb1
    username: mlops
    password: mlops
  ai:
	vectorstore:
	  oracle:
		index-type: IVF
		distance-type: COSINE
		dimensions: 1536
```

::: tip
查看[配置属性](#oracle-properties)列表以了解默认值和配置选项。
:::

现在你可以在应用程序中自动装配 `OracleVectorStore` 并使用它：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 将文档添加到 Oracle Vector Store
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#oracle-properties}

你可以在 Spring Boot 配置中使用以下属性来自定义 `OracleVectorStore`。

<table>
<thead>
<tr>
<th>

属性

</th>
<th>

描述

</th>
<th>

默认值

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`spring.ai.vectorstore.oracle.index-type`

</td>
<td>

最近邻搜索索引类型。选项包括 `NONE` - 精确最近邻搜索；`IVF` - 倒排平坦文件（Inverted Flat File）索引，与 HNSW 相比，它的构建时间更快、内存占用更少，但查询性能较低（就速度与召回率的权衡而言）；`HNSW` - 创建多层图，与 IVF 相比，它的构建时间较慢、内存占用较多，但查询性能更好（就速度与召回率的权衡而言）。

</td>
<td>

NONE

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.distance-type`

</td>
<td>

搜索距离类型，可选值为 `COSINE`（默认）、`DOT`、`EUCLIDEAN`、`EUCLIDEAN_SQUARED` 和 `MANHATTAN`。

注意：如果向量已归一化，可以使用 `DOT` 或 `COSINE` 以获得最佳性能。

</td>
<td>

COSINE

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.forced-normalization`

</td>
<td>

允许在插入前以及相似度搜索时启用向量归一化（若为 true）。

警告：将其设置为 true 是允许使用[搜索请求相似度阈值](./vectordbs.md#api-overview)的前提条件。

注意：如果向量已归一化，可以使用 `DOT` 或 `COSINE` 以获得最佳性能。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.dimensions`

</td>
<td>

嵌入维度。如果未显式指定，`OracleVectorStore` 将允许最大值：65535。维度在建表时设置到嵌入列中。如果更改维度，你还需要重新创建表。

</td>
<td>

65535

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.remove-existing-vector-store-table`

</td>
<td>

在启动时删除已存在的表。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.initialize-schema`

</td>
<td>

是否初始化所需的架构。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.search-accuracy`

</td>
<td>

表示在存在索引时的请求精度目标。默认禁用。你需要提供 [1,100] 范围内的整数以重写默认索引精度（95）。使用较低的精度可以提供近似相似度搜索，从而在速度与精度之间进行权衡。

</td>
<td>

-1 (`DEFAULT_SEARCH_ACCURACY`)

</td>
</tr>
</tbody>
</table>

## 元数据过滤 {#_metadata_filtering}

你可以在 `OracleVectorStore` 中利用通用且可移植的[元数据过滤器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或者通过程序化方式使用 `Filter.Expression` DSL：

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
这些过滤表达式会被转换为等效的 `OracleVectorStore` 过滤器。
:::

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置之外，你还可以手动配置 `OracleVectorStore`。
为此，你需要将 Oracle JDBC 驱动程序和 `JdbcTemplate` 自动配置依赖项添加到项目中：

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
	<groupId>com.oracle.database.jdbc</groupId>
	<artifactId>ojdbc11</artifactId>
	<scope>runtime</scope>
</dependency>

<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-oracle-store</artifactId>
</dependency>
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分以将 Spring AI BOM 添加到你的构建文件中。
:::

要在你的应用程序中配置 `OracleVectorStore`，可以使用以下设置：

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return OracleVectorStore.builder(jdbcTemplate, embeddingModel)
        .tableName("my_vectors")
        .indexType(OracleVectorStoreIndexType.IVF)
        .distanceType(OracleVectorStoreDistanceType.COSINE)
        .dimensions(1536)
        .searchAccuracy(95)
        .initializeSchema(true)
        .build();
}
```

## 在本地运行 Oracle Database 23ai {#_run_oracle_database_23ai_locally}

```text
docker run --rm --name oracle23ai -p 1521:1521 -e APP_USER=mlops -e APP_USER_PASSWORD=mlops -e ORACLE_PASSWORD=mlops gvenzl/oracle-free:23-slim
```

然后，你可以使用以下命令连接到数据库：

```text
sql mlops/mlops@localhost/freepdb1
```

## 访问原生客户端 {#_accessing_the_native_client}

Oracle Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 Oracle 客户端（`OracleConnection`）的访问：

```java
OracleVectorStore vectorStore = context.getBean(OracleVectorStore.class);
Optional<OracleConnection> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OracleConnection connection = nativeClient.get();
    // 将原生客户端用于 Oracle 特定的操作
}
```

原生客户端使你可以访问可能未通过 `VectorStore` 接口公开的 Oracle 特定功能和操作。