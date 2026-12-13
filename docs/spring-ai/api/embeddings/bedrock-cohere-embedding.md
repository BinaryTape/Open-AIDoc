# Cohere 嵌入（Embeddings）

提供 Bedrock Cohere Embedding 模型。
将生成式 AI 功能集成到关键应用程序和工作流中，以改善业务成果。

[AWS Bedrock Cohere 模型页面](https://aws.amazon.com/bedrock/cohere-command-embed/) 和 [Amazon Bedrock 用户指南](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html) 包含有关如何使用 AWS 托管模型的详细信息。

## 前提条件 {#_prerequisites}

有关设置 API 访问权限的信息，请参阅 [有关 Amazon Bedrock 的 Spring AI 文档](../bedrock.md)。

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构建工件已发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)小节，将这些仓库添加到你的构建系统中。

为了帮助进行依赖项管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖项管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置、starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

将 `spring-ai-starter-model-bedrock` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-model-bedrock</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建文件中。
:::

### 启用 Cohere Embedding 支持 {#_enable_cohere_embedding_support}

默认情况下，Cohere embedding 模型处于禁用状态。
要启用它，请在应用程序配置中将 `spring.ai.model.embedding` 属性设置为 `bedrock-cohere`：

```properties
spring.ai.model.embedding=bedrock-cohere
```

或者，你可以使用 Spring 表达式语言 (SpEL) 来引用环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    model:
      embedding: ${AI_MODEL_EMBEDDING}
```

```bash
# 在环境或 .env 文件中
export AI_MODEL_EMBEDDING=bedrock-cohere
```

你也可以在启动应用程序时使用 Java 系统属性设置此属性：

```shell
java -Dspring.ai.model.embedding=bedrock-cohere -jar your-application.jar
```

### Embedding 属性 {#_embedding_properties}

前缀 `spring.ai.bedrock.aws` 是用于配置与 AWS Bedrock 连接的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 要使用的 AWS 区域。 | us-east-1 |
| spring.ai.bedrock.aws.access-key | AWS 访问密钥。 | - |
| spring.ai.bedrock.aws.secret-key | AWS 秘密密钥。 | - |
| spring.ai.bedrock.aws.profile.name | AWS 配置文件名称。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 凭据文件路径。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 配置文件路径。 | - |

::: info
现在通过前缀为 `spring.ai.model.embedding` 的顶级属性来配置 embedding 自动配置的启用和禁用。

要启用：spring.ai.model.embedding=bedrock-cohere（默认已启用）

要禁用：spring.ai.model.embedding=none（或任何与 bedrock-cohere 不匹配的值）

进行此项更改是为了支持配置多个模型。
:::

前缀 `spring.ai.bedrock.cohere.embedding`（在 `BedrockCohereEmbeddingProperties` 中定义）是用于为 Cohere 配置 embedding 模型实现的属性前缀。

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

启用或禁用对 Cohere 的支持

</td>
<td>

bedrock-cohere

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.enabled（已移除且不再有效）

</td>
<td>

启用或禁用对 Cohere 的支持

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.model

</td>
<td>

要使用的模型 ID。有关支持的模型，请参阅 [CohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/056b95a00efa5b014a1f488329fbd07a46c02378/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java#L150)。

</td>
<td>

cohere.embed-multilingual-v3

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.input-type

</td>
<td>

在前面添加特殊 token 以区分各个类型。你不应将不同类型混合在一起，除非是用于搜索和检索而混合类型。在这种情况下，请使用 search_document 类型对语料库进行 embedding，并使用 search_query 类型对查询进行 embedding。

</td>
<td>

SEARCH_DOCUMENT

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.truncate

</td>
<td>

指定 API 如何处理长于最大 token 长度的输入。如果指定 LEFT 或 RIGHT，模型将丢弃输入，直到剩余输入恰好为该模型的最大输入 token 长度。

</td>
<td>

NONE

</td>
</tr>
</tbody>
</table>

::: info
通过 Amazon Bedrock 访问 Cohere 时，截断（truncate）功能不可用。这是 Amazon Bedrock 的一个问题。Spring AI 类 `BedrockCohereEmbeddingModel` 将截断为 2048 个字符长度，这是该模型支持的最大长度。
:::

有关其他模型 ID，请参阅 [CohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/056b95a00efa5b014a1f488329fbd07a46c02378/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java#L150)。
支持的值为：`cohere.embed-multilingual-v3` 和 `cohere.embed-english-v3`。
模型 ID 值也可以在 [关于基础模型 ID 的 AWS Bedrock 文档](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html) 中找到。

::: tip
所有以 `spring.ai.bedrock.cohere.embedding` 为前缀的属性都可以在运行时通过向 `EmbeddingRequest` 调用添加特定于请求的[运行时选项](#embedding-options)来重写。
:::

## 运行时选项 {#embedding-options}

[BedrockCohereEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingOptions.java) 提供了模型配置，例如 `input-type` 或 `truncate`。

在启动时，可以使用 `BedrockCohereEmbeddingModel(api, options)` 构造函数或 `spring.ai.bedrock.cohere.embedding.*` 属性来配置默认选项。

在运行时，你可以通过向 `EmbeddingRequest` 调用添加特定于请求的新选项来重写默认选项。
例如，为特定请求重写默认输入类型：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockCohereEmbeddingOptions.builder()
        .inputType(InputType.SEARCH_DOCUMENT)
        .build()));
```

## 控制器示例 {#_sample_controller}

[创建](https://start.spring.io/) 一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-bedrock` 添加到你的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加一个 `application.properties` 文件，以启用和配置 Cohere Embedding 模型：

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-cohere
spring.ai.bedrock.cohere.embedding.input-type=search-document
```

::: tip
请将 `regions`、`access-key` 和 `secret-key` 替换为你的 AWS 凭据。
:::

这将创建一个 `BedrockCohereEmbeddingModel` 实现，你可以将其注入到类中。
以下是一个使用聊天模型进行文本生成的简单 `@Controller` 类示例：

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

[BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java) 实现了 `EmbeddingModel`，并使用[底层 CohereEmbeddingBedrockApi 客户端](#low-level-api)连接到 Bedrock Cohere 服务。

将 `spring-ai-bedrock` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-bedrock'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建一个 [BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java) 并将其用于文本 embedding：

```java
var cohereEmbeddingApi =new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V1.id(),
		EnvironmentVariableCredentialsProvider.create(), Region.US_EAST_1.id(), new JsonMapper());

var embeddingModel = new BedrockCohereEmbeddingModel(this.cohereEmbeddingApi);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

## 底层 CohereEmbeddingBedrockApi 客户端 {#low-level-api}

[CohereEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java) 是基于 AWS Bedrock [Cohere Command 模型](https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-cohere-command.html)的轻量级 Java 客户端。

以下类图说明了 CohereEmbeddingBedrockApi 接口和构建块：

![bedrock cohere embedding low level api](/spring-ai/bedrock/bedrock-cohere-embedding-low-level-api.jpg)

CohereEmbeddingBedrockApi 支持用于单次和批量 embedding 计算的 `cohere.embed-english-v3` 和 `cohere.embed-multilingual-v3` 模型。

以下是以编程方式使用该 API 的简单代码段：

```java
CohereEmbeddingBedrockApi api = new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V1.id(),
		EnvironmentVariableCredentialsProvider.create(),
		Region.US_EAST_1.id(), new JsonMapper());

CohereEmbeddingRequest request = new CohereEmbeddingRequest(
		List.of("I like to eat apples", "I like to eat oranges"),
		CohereEmbeddingRequest.InputType.search_document,
		CohereEmbeddingRequest.Truncate.NONE);

CohereEmbeddingResponse response = this.api.embedding(this.request);
```