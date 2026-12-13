# Weaviate

本节将指导你设置 Weaviate VectorStore，以存储文档嵌入 (document embeddings) 并执行相似度搜索。

[Weaviate](https://weaviate.io/) 是一个开源的向量数据库，允许你存储来自常用机器学习模型的数据对象和向量嵌入，并能够无缝扩展至数十亿个数据对象。
它提供了存储文档嵌入、内容和元数据以及检索这些嵌入（包括元数据过滤）的工具。

## 前提条件 {#_prerequisites}

- 一个正在运行的 Weaviate 实例。支持以下选项：

  - [Weaviate Cloud Service](https://console.weaviate.cloud/)（需要创建账号并获取 API 密钥）
  - [Docker 容器](https://weaviate.io/developers/weaviate/installation/docker)

- 如有需要，获取用于 [EmbeddingModel](../embeddings.md#available-implementations) 的 API 密钥，以便生成由 `WeaviateVectorStore` 存储的嵌入。

## 依赖项 {#_dependencies}

::: info
Spring AI 的自动配置、starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

将 Weaviate Vector Store 依赖项添加到你的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-weaviate-store</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-weaviate-store'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建文件中。
:::

## 配置 {#_configuration}

要连接到 Weaviate 并使用 `WeaviateVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 *application.properties* 提供配置：

```properties
spring.ai.vectorstore.weaviate.host=<host_of_your_weaviate_instance>
spring.ai.vectorstore.weaviate.scheme=<http_or_https>
spring.ai.vectorstore.weaviate.api-key=<your_api_key>
# 如果需要 API 密钥，例如 OpenAI
spring.ai.openai.api-key=<api-key>
```

如果你希望对 API 密钥等敏感信息使用环境变量，有以下几种选择：

### 选项 1：使用 Spring 表达式语言 (SpEL) {#_option_1_using_spring_expression_language_spel}

你可以使用自定义环境变量名称并在应用程序配置中引用它们：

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
# 在环境或 .env 文件中
export WEAVIATE_HOST=<host_of_your_weaviate_instance>
export WEAVIATE_SCHEME=<http_or_https>
export WEAVIATE_API_KEY=<your_api_key>
export OPENAI_API_KEY=<api-key>
```

### 选项 2：通过代码访问环境变量 {#_option_2_accessing_environment_variables_programmatically}

此外，你也可以在 Java 代码中直接访问环境变量：

```java
String weaviateApiKey = System.getenv("WEAVIATE_API_KEY");
String openAiApiKey = System.getenv("OPENAI_API_KEY");
```

::: info
如果你选择通过创建 Shell 脚本来管理环境变量，请确保在启动应用程序之前通过 “source” 该文件来运行它，即 `source <your_script_name>.sh`。
:::

## 自动配置 {#_auto_configuration}

Spring AI 为 Weaviate Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-weaviate</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-weaviate'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建文件中。
:::

请查看向量存储的[配置参数](#_weaviatevectorstore_properties)列表，以了解默认值和配置选项。

::: tip
请参阅[构件仓库](../../getting-started.md#artifact-repositories)小节，将 Maven Central 和/或 Snapshot 仓库添加到你的构建文件中。
:::

此外，你还需要一个配置好的 `EmbeddingModel` Bean。
有关更多信息，请参阅 [EmbeddingModel](../embeddings.md#available-implementations) 小节。

以下是所需 Bean 的示例：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 从安全来源或环境变量检索 API 密钥
    String apiKey = System.getenv("OPENAI_API_KEY");

    // 可以是任何其他 EmbeddingModel 实现
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(apiKey).build());
}
```

现在，你可以在应用程序中将 `WeaviateVectorStore` 作为向量存储进行自动装配 (auto-wire)。

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置，你还可以使用构建器模式手动配置 `WeaviateVectorStore`：

```java
@Bean
public WeaviateClient weaviateClient() {
    return new WeaviateClient(new Config("http", "localhost:8080"));
}

@Bean
public VectorStore vectorStore(WeaviateClient weaviateClient, EmbeddingModel embeddingModel) {
    return WeaviateVectorStore.builder(weaviateClient, embeddingModel)
        .options(options)                              // 可选：使用自定义选项
        .consistencyLevel(ConsistentLevel.QUORUM)      // 可选：默认为 ConsistentLevel.ONE
        .filterMetadataFields(List.of(                 // 可选：可在筛选器中使用的字段
            MetadataField.text("country"),
            MetadataField.number("year")))
        .build();
}
```

## 元数据过滤 {#_metadata_filtering}

你也可以在 Weaviate 存储中使用通用的、可移植的[元数据筛选器](./vectordbs.md#metadata-filters)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或者通过代码使用 `Filter.Expression` DSL：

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
这些（可移植的）过滤表达式会自动转换为 Weaviate 专有的 [where 筛选器](https://weaviate.io/developers/weaviate/api/graphql/filters)。
:::

例如，以下可移植过滤表达式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

会被转换为 Weaviate 专有的 GraphQL 筛选器格式：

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

## 在 Docker 中运行 Weaviate {#_run_weaviate_in_docker}

若要快速上手本地 Weaviate 实例，可以在 Docker 中运行它：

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

这将启动一个可通过 [localhost:8080](http://localhost:8080) 访问的 Weaviate 实例。

## WeaviateVectorStore 属性 {#_weaviatevectorstore_properties}

你可以在 Spring Boot 配置中使用以下属性来自定义 Weaviate 向量存储。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.weaviate.host` | Weaviate 服务器的主机 | localhost:8080 |
| `spring.ai.vectorstore.weaviate.scheme` | 连接架构 (scheme) | http |
| `spring.ai.vectorstore.weaviate.api-key` | 用于身份验证的 API 密钥 |  |
| `spring.ai.vectorstore.weaviate.object-class` | 用于存储文档的类名。 | SpringAiWeaviate |
| `spring.ai.vectorstore.weaviate.content-field-name` | 内容的字段名称 | content |
| `spring.ai.vectorstore.weaviate.meta-field-prefix` | 元数据的字段前缀 | meta_ |
| `spring.ai.vectorstore.weaviate.consistency-level` | 一致性与速度之间的期望权衡 | ConsistentLevel.ONE |
| `spring.ai.vectorstore.weaviate.filter-field` | 配置可在筛选器中使用的元数据字段。格式：spring.ai.vectorstore.weaviate.filter-field.&lt;field-name&gt;=&lt;field-type&gt; |  |

::: tip
对象类名应以大写字母开头，而字段名称应以小写字母开头。
请参阅 [data-object-concepts](https://weaviate.io/developers/weaviate/concepts/data#data-object-concepts)
:::

## 访问原生客户端 {#_accessing_the_native_client}

Weaviate Vector Store 实现通过 `getNativeClient()` 方法提供了对底层原生 Weaviate 客户端 (`WeaviateClient`) 的访问：

```java
WeaviateVectorStore vectorStore = context.getBean(WeaviateVectorStore.class);
Optional<WeaviateClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    WeaviateClient client = nativeClient.get();
    // 使用原生客户端执行 Weaviate 特定的操作
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的 Weaviate 特定功能与操作。