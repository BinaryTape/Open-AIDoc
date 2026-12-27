# PostgresML Embeddings

Spring AI 支持 PostgresML 文本嵌入（text embeddings）模型。

嵌入是文本的数值化表示。
它们用于将单词和句子表示为向量（即一组数字构成的数组）。
嵌入可用于查找相似的文本片段（通过使用距离度量比较数值向量的相似度），也可以用作其他机器学习模型的输入特征，因为大多数算法无法直接使用文本。

在 PostgresML 中，可以使用许多预训练的 LLM 从文本生成嵌入。
你可以浏览 Hugging Face 上所有可用的[模型](https://huggingface.co/models?library=sentence-transformers)，以找到最佳解决方案。

## 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构建工件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)部分，将这些仓库添加到你的构建系统中。

为了协助进行依赖管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建系统中。

## 自动配置 {#_auto_configuration}

Spring AI 为 PostgresML Embedding Model 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-postgresml-embedding</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-postgresml-embedding'
}
```

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

使用 `spring.ai.postgresml.embedding.*` 属性配置你的 `PostgresMlEmbeddingModel`。

### 嵌入属性 {#_embedding_properties}

::: info
嵌入自动配置的启用和禁用现在通过带有前缀 `spring.ai.model.embedding` 的顶级属性进行配置。

若要启用，设置 spring.ai.model.embedding=postgresml（默认启用）

若要禁用，设置 spring.ai.model.embedding=none（或任何不匹配 postgresml 的值）

进行此项更改是为了支持配置多个模型。
:::

前缀 `spring.ai.postgresml.embedding` 是用于为 PostgresML 嵌入配置 `EmbeddingModel` 实现的属性前缀。

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

描述

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

启用 PostgresML 嵌入模型。

</td>
<td>

postgresml

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.create-extension

</td>
<td>

执行 SQL 'CREATE EXTENSION IF NOT EXISTS pgml' 以启用该扩展程序

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.transformer

</td>
<td>

用于嵌入的 Hugging Face transformer 模型。

</td>
<td>

distilbert-base-uncased

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.kwargs

</td>
<td>

额外的 transformer 专用选项。

</td>
<td>

empty map

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.vector-type

</td>
<td>

用于嵌入的 PostgresML 向量类型。支持两种选项：`PG_ARRAY` 和 `PG_VECTOR`。

</td>
<td>

PG_ARRAY

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.metadata-mode

</td>
<td>

文档元数据聚合模式

</td>
<td>

EMBED

</td>
</tr>
</tbody>
</table>

::: tip
所有带有 `spring.ai.postgresml.embedding` 前缀的属性都可以在运行时通过向 `EmbeddingRequest` 调用中添加特定于请求的[运行时选项](#embedding-options)来进行重写。
:::

## 运行时选项 {#embedding-options}

使用 [PostgresMlEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-postgresml/src/main/java/org/springframework/ai/postgresml/PostgresMlEmbeddingOptions.java) 为 `PostgresMlEmbeddingModel` 配置选项，例如要使用的模型等。

在启动时，你可以向 `PostgresMlEmbeddingModel` 构造函数传递一个 `PostgresMlEmbeddingOptions`，以配置用于所有嵌入请求的默认选项。

在运行时，你可以在 `EmbeddingRequest` 中使用 `PostgresMlEmbeddingOptions` 来重写默认选项。

例如，为特定请求重写默认模型名称：

```java

EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
            PostgresMlEmbeddingOptions.builder()
                .transformer("intfloat/e5-small")
                .vectorType(VectorType.PG_ARRAY)
                .kwargs(Map.of("device", "gpu"))
                .build()));
```

## 控制器示例 {#_sample_controller}

这将创建一个可以注入到类中的 `EmbeddingModel` 实现。
以下是一个使用 `EmbeddingModel` 实现的简单 `@Controller` 类示例。

```application.properties
spring.ai.postgresml.embedding.transformer=distilbert-base-uncased
spring.ai.postgresml.embedding.vector-type=PG_ARRAY
spring.ai.postgresml.embedding.metadata-mode=EMBED
spring.ai.postgresml.embedding.kwargs.device=cpu
```

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置之外，你还可以手动创建 `PostgresMlEmbeddingModel`。
为此，请将 `spring-ai-postgresml` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-postgresml</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-postgresml'
}
```

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建一个 `PostgresMlEmbeddingModel` 实例，并使用它来计算两个输入文本之间的相似度：

```java
var jdbcTemplate = new JdbcTemplate(dataSource); // 你的 postgresml 数据源

PostgresMlEmbeddingModel embeddingModel = new PostgresMlEmbeddingModel(this.jdbcTemplate,
        PostgresMlEmbeddingOptions.builder()
            .transformer("distilbert-base-uncased") // Hugging Face transformer 模型名称。
            .vectorType(VectorType.PG_VECTOR) // PostgreSQL 中的向量类型。
            .kwargs(Map.of("device", "cpu")) // 可选参数。
            .metadataMode(MetadataMode.EMBED) // 文档元数据模式。
            .build());

embeddingModel.afterPropertiesSet(); // 初始化 jdbc 模板和数据库。

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

::: info
手动创建时，必须在设置属性后且在使用客户端之前调用 `afterPropertiesSet()`。
更方便（也是推荐的）做法是将 PostgresMlEmbeddingModel 创建为 `@Bean`。
这样你就不需要手动调用 `afterPropertiesSet()`：
:::

```java
@Bean
public EmbeddingModel embeddingModel(JdbcTemplate jdbcTemplate) {
    return new PostgresMlEmbeddingModel(jdbcTemplate,
        PostgresMlEmbeddingOptions.builder()
             ....
            .build());
}
```