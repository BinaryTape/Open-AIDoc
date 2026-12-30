# Cohere Embeddings

提供 Bedrock Cohere 嵌入模型。
将生成式 AI 功能集成到关键应用与工作流中，从而提升业务成效。

[AWS Bedrock Cohere 模型页面](https://aws.amazon.com/bedrock/cohere-command-embed/)和 [Amazon Bedrock 用户指南](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)包含了有关如何使用该 AWS 托管模型的详细信息。

## 前提条件 {#_prerequisites}

有关设置 API 访问权限的信息，请参阅 [Amazon Bedrock 上的 Spring AI 文档](./index.md)。

### 添加仓库与 BOM {#_add_repositories_and_bom}

Spring AI 构建工件已发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[工件仓库](../../../get-started/project-setup.md#artifact-repositories)部分，将这些仓库添加到您的构建系统中。

为了协助进行依赖项管理，Spring AI 提供了一个 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

将 `spring-ai-starter-model-bedrock` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-model-bedrock</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 启用 Cohere 嵌入支持 {#_enable_cohere_embedding_support}

Cohere 嵌入模型默认已启用，同属该 starter 的 Titan 嵌入模型也一同启用。
若要仅使用 Cohere 模型，请在应用程序配置中将 `spring.ai.model.embedding` 属性设置为 `bedrock-cohere`：

```properties
spring.ai.model.embedding=bedrock-cohere
```

或者，您可以使用 Spring 表达式语言（SpEL）来引用环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    model:
      embedding: ${AI_MODEL_EMBEDDING}
```

```bash
# 在您的环境或 .env 文件中
export AI_MODEL_EMBEDDING=bedrock-cohere
```

您还可以在启动应用程序时使用 Java 系统属性来设置此属性：

```shell
java -Dspring.ai.model.embedding=bedrock-cohere -jar your-application.jar
```

### 嵌入属性 {#_embedding_properties}

前缀 `spring.ai.bedrock.aws` 是用于配置与 AWS Bedrock 连接的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 要使用的 AWS 区域。 | us-east-1 |
| spring.ai.bedrock.aws.access-key | AWS 访问密钥。 | - |
| spring.ai.bedrock.aws.secret-key | AWS 私有密钥。 | - |
| spring.ai.bedrock.aws.profile.name | AWS 配置文件名称。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 凭据文件路径。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 配置文件路径。 | - |

::: info
现在通过前缀为 `spring.ai.model.embedding` 的顶级属性来配置嵌入自动配置的启用与禁用。

启用方式：`spring.ai.model.embedding=bedrock-cohere`（默认已启用）

禁用方式：`spring.ai.model.embedding=none`（或任何不匹配 `bedrock-cohere` 的值）

进行此项更改是为了支持多模型的配置。
:::

前缀 `spring.ai.bedrock.cohere.embedding`（定义在 `BedrockCohereEmbeddingProperties` 中）是为 Cohere 配置嵌入模型实现的属性前缀。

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

在开头添加特殊令牌以区分各个类型。除用于搜索与检索的混合类型外，不应将不同类型混合在一起。在这种情况下，请使用 search_document 类型嵌入语料库，并使用 search_query 类型嵌入查询。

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

指定 API 如何处理超出最大令牌长度的输入。可选值为 `NONE`（输入过长则报错）、`START`（丢弃输入的开头部分）或 `END`（丢弃输入的结尾部分）。

</td>
<td>

NONE

</td>
</tr>
</tbody>
</table>

::: info
通过 Amazon Bedrock 访问 Cohere 时，截断功能不可用。
这是 Amazon Bedrock 本身的问题。
Spring AI 的 `BedrockCohereEmbeddingModel` 类将截断至 2048 个字符长度，这是该模型支持的最大长度。
:::

有关其他模型 ID，请参阅 [CohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/056b95a00efa5b014a1f488329fbd07a46c02378/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java#L150)。
支持的值包括：`cohere.embed-multilingual-v3` 和 `cohere.embed-english-v3`。
模型 ID 的取值也可以在 [AWS Bedrock 基础模型 ID 文档](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)中找到。

::: tip
所有带有 `spring.ai.bedrock.cohere.embedding` 前缀的属性都可以在运行时通过向 `EmbeddingRequest` 调用添加特定于请求的[运行时选项](#embedding-options)来进行重写。
:::

## 运行时选项 {#embedding-options}

[BedrockCohereEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingOptions.java) 提供了模型配置项，例如 `input-type` 或 `truncate`。

在启动时，可以通过 `BedrockCohereEmbeddingModel(api, options)` 构造函数或 `spring.ai.bedrock.cohere.embedding.*` 属性来配置默认选项。

在运行时，您可以通过向 `EmbeddingRequest` 调用添加新的、特定于请求的选项来重写默认选项。
例如，针对特定请求重写默认输入类型：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockCohereEmbeddingOptions.builder()
        .inputType(InputType.SEARCH_DOCUMENT)
        .build()));
```

## 控制器示例 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-bedrock` 添加到您的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用和配置 Cohere 嵌入模型：

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-cohere
spring.ai.bedrock.cohere.embedding.input-type=search-document
```

::: tip
请将 `regions`、`access-key` 和 `secret-key` 替换为您的 AWS 凭据。
:::

这将创建一个可以注入到类中的 `BedrockCohereEmbeddingModel` 实现。
以下是一个使用该聊天模型进行文本生成的简单 `@Controller` 类示例：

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

[BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java) 实现了 `EmbeddingModel` 接口，并使用[底层 CohereEmbeddingBedrockApi 客户端](#low-level-api)连接到 Bedrock Cohere 服务。

将 `spring-ai-bedrock` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-bedrock'
}
```

::: tip
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 [BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java) 并将其用于文本嵌入：

```java
var cohereEmbeddingApi = new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V3.id(),
		EnvironmentVariableCredentialsProvider.create(), Region.US_EAST_1.id(), new JsonMapper());

var embeddingModel = new BedrockCohereEmbeddingModel(cohereEmbeddingApi);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

## 底层 CohereEmbeddingBedrockApi 客户端 {#low-level-api}

[CohereEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java) 提供了构建在 AWS Bedrock [Cohere Command 模型](https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-cohere-command.html)之上的轻量级 Java 客户端。

以下类图说明了 CohereEmbeddingBedrockApi 接口及其组成结构：

![bedrock cohere embedding low level api](/spring-ai/bedrock/bedrock-cohere-embedding-low-level-api.jpg)

CohereEmbeddingBedrockApi 支持使用 `cohere.embed-english-v3` 和 `cohere.embed-multilingual-v3` 模型进行单次及批量嵌入计算。

以下是一个以编程方式使用该 API 的简单代码段：

```java
CohereEmbeddingBedrockApi api = new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V3.id(),
		EnvironmentVariableCredentialsProvider.create(),
		Region.US_EAST_1.id(), new JsonMapper());

CohereEmbeddingRequest request = new CohereEmbeddingRequest(
		List.of("I like to eat apples", "I like to eat oranges"),
		CohereEmbeddingRequest.InputType.SEARCH_DOCUMENT,
		CohereEmbeddingRequest.Truncate.NONE);

CohereEmbeddingResponse response = api.embedding(request);
```