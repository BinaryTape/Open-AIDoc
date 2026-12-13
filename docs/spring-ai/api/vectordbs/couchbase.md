# Couchbase

本节将引导你完成设置 `CouchbaseSearchVectorStore` 的过程，以存储文档嵌入并使用 Couchbase 执行相似度搜索。

[Couchbase](https://docs.couchbase.com/server/current/vector-search/vector-search.html) 是一个分布式 JSON 文档数据库，具备关系型 DBMS 的所有所需功能。除其他功能外，它还允许用户利用基于向量的存储和检索来查询信息。

## 先决条件 {#_prerequisites}

一个正在运行的 Couchbase 实例。支持以下选项：
Couchbase
* [Docker](https://hub.docker.com/_/couchbase/)
* [Capella - Couchbase as a Service](https://cloud.couchbase.com/)
* [在本地安装 Couchbase](https://www.couchbase.com/downloads/?family=couchbase-server)
* [Couchbase Kubernetes Operator](https://www.couchbase.com/downloads/?family=open-source-kubernetes)

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置及 Starter 模块的构件名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Couchbase 向量存储提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-couchbase</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-couchbase'
}
```

::: info
Couchbase 向量搜索需要 Couchbase Server 7.6 或更高版本，以及 Java SDK 3.6.0 或更高版本。
:::

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

::: tip
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，将 Milestone 和/或 Snapshot 仓库添加到你的构建文件中。
:::

向量存储实现可以使用默认选项为你初始化配置的 Bucket、Scope、Collection 和搜索索引，但你必须通过在相应的构造函数中指定 `initializeSchema` 布尔值来明确选择启用。

::: info
这是一项重大变更（breaking change）！在 Spring AI 的早期版本中，这种架构初始化是默认执行的。
:::

请查阅向量存储的[配置参数](#couchbasevector-properties)列表，以了解默认值和配置选项。

此外，你还需要一个已配置的 `EmbeddingModel` Bean。有关更多信息，请参阅 [EmbeddingModel](../embeddings.md#available-implementations) 部分。

现在，你可以在应用程序中将 `CouchbaseSearchVectorStore` 作为向量存储进行自动装配。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// 将文档添加到 Couchbase
vectorStore.add(documents);

// 检索与查询相似的文档
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#couchbasevector-properties}

要连接到 Couchbase 并使用 `CouchbaseSearchVectorStore`，你需要为实例提供访问详细信息。
可以通过 Spring Boot 的 `application.properties` 提供配置：

```properties
spring.ai.openai.api-key=<key>
spring.couchbase.connection-string=<conn_string>
spring.couchbase.username=<username>
spring.couchbase.password=<password>
```

如果你更倾向于针对密码或 API 密钥等敏感信息使用环境变量，可以使用以下几种方式：

#### 选项 1：使用 Spring 表达式语言 (SpEL) {#_option_1_using_spring_expression_language_spel}

你可以使用自定义环境变量名称，并在应用程序配置中使用 SpEL 引用它们：

```yaml
# 在 application.yml 中
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
  couchbase:
    connection-string: ${COUCHBASE_CONN_STRING}
    username: ${COUCHBASE_USER}
    password: ${COUCHBASE_PASSWORD}
```

```bash
# 在你的环境或 .env 文件中
export OPENAI_API_KEY=<api-key>
export COUCHBASE_CONN_STRING=<couchbase connection string like couchbase://localhost>
export COUCHBASE_USER=<couchbase username>
export COUCHBASE_PASSWORD=<couchbase password>
```

#### 选项 2：以编程方式访问环境变量 {#_option_2_accessing_environment_variables_programmatically}

或者，你可以在 Java 代码中访问环境变量：

```java
String apiKey = System.getenv("OPENAI_API_KEY");
```

这种方法使你可以灵活地命名环境变量，同时避免将敏感信息保留在应用程序配置文件中。

::: info
如果你选择创建 Shell 脚本以便于后续工作，请确保在启动应用程序之前通过 "source" 该文件来运行它，即 `source <your_script_name>.sh`。
:::

Spring Boot 针对 Couchbase 集群的自动配置功能将创建一个 Bean 实例，供 `CouchbaseSearchVectorStore` 使用。

以 `spring.couchbase.*` 开头的 Spring Boot 属性用于配置 Couchbase 集群实例：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.couchbase.connection-string` | Couchbase 连接字符串 | `couchbase://localhost` |
| `spring.couchbase.password` | 用于通过 Couchbase 身份验证的密码。 | - |
| `spring.couchbase.username` | 用于通过 Couchbase 身份验证的用户名。 | - |
| `spring.couchbase.env.io.minEndpoints` | 每个节点的最小套接字数。 | 1 |
| `spring.couchbase.env.io.maxEndpoints` | 每个节点的最大套接字数。 | 12 |
| `spring.couchbase.env.io.idleHttpConnectionTimeout` | HTTP 连接在关闭并从连接池中移除之前可以保持空闲的时间长度。 | 1s |
| `spring.couchbase.env.ssl.enabled` | 是否启用 SSL 支持。除非另有说明，如果提供了 "bundle" 则会自动启用。 | - |
| `spring.couchbase.env.ssl.bundle` | SSL bundle 名称。 | - |
| `spring.couchbase.env.timeouts.connect` | Bucket 连接超时时间。 | 10s |
| `spring.couchbase.env.timeouts.disconnect` | Bucket 断开连接超时时间。 | 10s |
| `spring.couchbase.env.timeouts.key-value` | 针对特定键值操作的超时时间。 | 2500ms |
| `spring.couchbase.env.timeouts.key-value` | 针对具有持久性级别的特定键值操作的超时时间。 | 10s |
| `spring.couchbase.env.timeouts.key-value-durable` | 针对具有持久性级别的特定键值操作的超时时间。 | 10s |
| `spring.couchbase.env.timeouts.query` | SQL++ 查询操作超时时间。 | 75s |
| `spring.couchbase.env.timeouts.view` | 常规及地理空间视图操作超时时间。 | 75s |
| `spring.couchbase.env.timeouts.search` | 搜索服务的超时时间。 | 75s |
| `spring.couchbase.env.timeouts.analytics` | 分析服务的超时时间。 | 75s |
| `spring.couchbase.env.timeouts.management` | 管理操作的超时时间。 | 75s |

以 `spring.ai.vectorstore.couchbase.*` 为前缀的属性用于配置 `CouchbaseSearchVectorStore`。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.couchbase.index-name` | 用于存储向量的索引名称。 | spring-ai-document-index |
| `spring.ai.vectorstore.couchbase.bucket-name` | Couchbase Bucket 的名称，即 Scope 的父级。 | default |
| `spring.ai.vectorstore.couchbase.scope-name` | Couchbase Scope 的名称，即 Collection 的父级。搜索查询将在该 Scope 上下文中执行。 | *default* |
| `spring.ai.vectorstore.couchbase.collection-name` | 用于存储文档的 Couchbase Collection 名称。 | *default* |
| `spring.ai.vectorstore.couchbase.dimensions` | 向量的维度数。如果未设置，则从现有的搜索索引中读取大小，或者在存储创建索引时从嵌入模型中获取。 | - |
| `spring.ai.vectorstore.couchbase.similarity` | 要使用的相似度函数。 | `dot_product` |
| `spring.ai.vectorstore.couchbase.optimization` | 要使用的相似度函数。 | `recall` |
| `spring.ai.vectorstore.couchbase.initialize-schema` | 是否初始化所需的架构 | `false` |

支持以下相似度函数：

- l2_norm
- dot_product

支持以下索引优化：

- recall
- latency

有关各项的更多详细信息，请参阅关于向量搜索的 [Couchbase 文档](https://docs.couchbase.com/server/current/search/child-field-options-reference.html)。

## Upsert 支持 {#_upsert_support}

`CouchbaseSearchVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此你可以将文档与在其他位置计算出的嵌入一同写入，而无需由存储对其进行嵌入。
再次写入相同的 ID 会替换整个文档，因此遗漏的元数据键将被移除。
向量大小取自配置的 `dimensions` 或从搜索索引中 `embedding` 字段的 `dims` 读取，因此不会调用嵌入模型。
Couchbase 在存储尺寸错误的向量时不会报错，但会将其排除在搜索索引之外；因此，该存储在写入任何内容之前都会检查整个批次，并在尺寸既未配置也无法从索引中读取时拒绝 upsert。
启用 `initializeSchema` 时，如果配置的 `dimensions` 与现有索引的大小不匹配，启动将会失败。
文档是逐个写入的，因此若中途发生故障，先前已写入的文档将保留。
有关详细信息，请参阅[写入用户提供的嵌入](./vectordbs.md#writing-precomputed-embeddings)。

## 元数据过滤 {#_metadata_filtering}

你可以在 Couchbase 存储中使用通用且可移植的[元数据过滤器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'")
    .build());
```

或者通过编程方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .filterExpression(b.and(
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build())
    .build());
```

::: info
这些过滤表达式会被转换为等效的 Couchbase SQL++ 过滤器。
:::

## 手动配置 {#_manual_configuration}

除使用 Spring Boot 自动配置外，你也可以手动配置 Couchbase 向量存储。为此，你需要将 `spring-ai-couchbase-store` 添加到你的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-couchbase-store</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-couchbase-store'
}
```

创建一个 Couchbase `Cluster` Bean。
有关自定义 Cluster 实例配置的更深入信息，请阅读 [Couchbase 文档](https://docs.couchbase.com/java-sdk/current/hello-world/start-using-sdk.html)。

```java
@Bean
public Cluster cluster() {
    return Cluster.connect("couchbase://localhost", "username", "password");
}

```

然后使用 Builder 模式创建 `CouchbaseSearchVectorStore` Bean：

```java
@Bean
public VectorStore couchbaseSearchVectorStore(Cluster cluster,
                                              EmbeddingModel embeddingModel,
                                              Boolean initializeSchema) {
    return CouchbaseSearchVectorStore
            .builder(cluster, embeddingModel)
            .bucketName("test")
            .scopeName("test")
            .collectionName("test")
            .initializeSchema(initializeSchema)
            .build();
}

// 这可以是任何 EmbeddingModel 实现。
@Bean
public EmbeddingModel embeddingModel() {
    return OpenAiEmbeddingModel.builder()
            .options(OpenAiEmbeddingOptions.builder().apiKey(this.openaiKey).build())
            .build();
}
```

## 限制 {#_limitations}

::: info
必须激活以下 Couchbase 服务：Data、Query、Index、Search。虽然 Data 和 Search 就足以满足基本需求，但 Query 和 Index 对于支持完整的元数据过滤机制是必不可少的。
:::