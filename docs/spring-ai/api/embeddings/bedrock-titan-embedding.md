# Titan Embeddings

提供 Bedrock Titan 嵌入模型。
[Amazon Titan](https://aws.amazon.com/bedrock/titan/) 基础模型 (FM) 通过完全托管的 API 为客户提供丰富的高性能图像、多模态嵌入和文本模型选择。
Amazon Titan 模型由 AWS 创建并在大型数据集上进行了预训练，使其成为功能强大的通用模型，专为支持各种用例而构建，同时也支持负责任地使用 AI。
您可以直接使用它们，也可以使用您自己的数据对其进行私有定制。

::: info
Bedrock Titan 嵌入支持文本和图像嵌入。
:::

::: info
Bedrock Titan 嵌入**不**支持批量嵌入。
:::

[AWS Bedrock Titan 模型页面](https://aws.amazon.com/bedrock/titan/)和 [Amazon Bedrock 用户指南](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)包含有关如何使用该 AWS 托管模型的详细信息。

## 前提条件 {#_prerequisites}

有关设置 API 访问权限的说明，请参阅[有关 Amazon Bedrock 的 Spring AI 文档](../bedrock.md)。

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构建工件已发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)章节，将这些仓库添加到您的构建系统中。

为了协助依赖管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中统一使用相同版本的 Spring AI。请参阅[依赖管理](../../getting-started.md#dependency-management)章节，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置、Starter 模块的构件名称发生了重大变更。
详情请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

将 `spring-ai-starter-model-bedrock` 依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-model-bedrock</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)章节，将 Spring AI BOM 添加到您的构建文件中。
:::

### 启用 Titan 嵌入支持 {#_enable_titan_embedding_support}

默认情况下，Titan 嵌入模型是禁用的。
要启用它，请在应用程序配置中将 `spring.ai.model.embedding` 属性设置为 `bedrock-titan`：

```properties
spring.ai.model.embedding=bedrock-titan
```

或者，您可以使用 Spring 表达式语言 (SpEL) 来引用环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    model:
      embedding: ${AI_MODEL_EMBEDDING}
```

```bash
# 在您的环境或 .env 文件中
export AI_MODEL_EMBEDDING=bedrock-titan
```

您也可以在启动应用程序时使用 Java 系统属性来设置此属性：

```shell
java -Dspring.ai.model.embedding=bedrock-titan -jar your-application.jar
```

### 嵌入属性 {#_embedding_properties}

前缀 `spring.ai.bedrock.aws` 是用于配置与 AWS Bedrock 连接的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 要使用的 AWS 区域。 | us-east-1 |
| spring.ai.bedrock.aws.access-key | AWS 访问密钥。 | - |
| spring.ai.bedrock.aws.secret-key | AWS 私密密钥。 | - |
| spring.ai.bedrock.aws.profile.name | AWS 配置文件名称。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 凭据文件路径。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 配置文件路径。 | - |

::: info
嵌入自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

要启用：spring.ai.model.embedding=bedrock-titan（默认启用）

要禁用：spring.ai.model.embedding=none（或任何不匹配 bedrock-titan 的值）

此项变更是为了支持配置多个模型。
:::

前缀 `spring.ai.bedrock.titan.embedding`（定义在 `BedrockTitanEmbeddingProperties` 中）是用于配置 Titan 嵌入模型实现的属性前缀。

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

spring.ai.bedrock.titan.embedding.enabled（已移除且不再有效）

</td>
<td>

启用或禁用对 Titan 嵌入的支持

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

启用或禁用对 Titan 嵌入的支持

</td>
<td>

bedrock-titan

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.titan.embedding.model

</td>
<td>

要使用的模型 ID。有关受支持的模型，请参阅 `TitanEmbeddingModel`。

</td>
<td>

amazon.titan-embed-image-v1

</td>
</tr>
</tbody>
</table>

受支持的值包括：`amazon.titan-embed-image-v1`、`amazon.titan-embed-text-v1` 和 `amazon.titan-embed-text-v2:0`。
模型 ID 值也可以在 [AWS Bedrock 基础模型 ID 文档](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)中找到。

## 运行时选项 {#embedding-options}

[BedrockTitanEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingOptions.java) 提供了模型配置，例如 `input-type`。
在启动时，可以使用 `BedrockTitanEmbeddingOptions.builder().inputType(type).build()` 方法或 `spring.ai.bedrock.titan.embedding.input-type` 属性配置默认选项。

在运行时，您可以通过向 `EmbeddingRequest` 调用添加特定于请求的新选项来重写默认选项。
例如，针对特定请求重写默认 temperature：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockTitanEmbeddingOptions.builder()
        .inputType(InputType.TEXT)
        .build()));
```

## 控制器示例 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-bedrock` 添加到您的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用并配置 Titan 嵌入模型：

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-titan
```

::: tip
将 `regions`、`access-key` 和 `secret-key` 替换为您的 AWS 凭据。
:::

这将创建一个可以注入到类中的 `EmbeddingController` 实现。
以下是一个使用聊天模型进行文本生成的简单 `@Controller` 类示例。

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

[BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java) 实现了 `EmbeddingModel`，并使用[底层 TitanEmbeddingBedrockApi 客户端](#low-level-api)连接到 Bedrock Titan 服务。

将 `spring-ai-bedrock` 依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-bedrock'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)章节，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 [BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java) 并将其用于文本嵌入：

```java
var titanEmbeddingApi = new TitanEmbeddingBedrockApi(
	TitanEmbeddingModel.TITAN_EMBED_IMAGE_V1.id(), Region.US_EAST_1.id());

var embeddingModel = new BedrockTitanEmbeddingModel(this.titanEmbeddingApi);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World")); // 注意：titan 不支持批量嵌入。
```

## 底层 TitanEmbeddingBedrockApi 客户端 {#low-level-api}

[TitanEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/api/TitanEmbeddingBedrockApi.java) 是基于 AWS Bedrock [Titan 嵌入模型](https://docs.aws.amazon.com/bedrock/latest/userguide/titan-multiemb-models.html)构建的轻量级 Java 客户端。

下面的类图展示了 TitanEmbeddingBedrockApi 接口及其构建块：

![bedrock titan embedding low level api](/spring-ai/bedrock/bedrock-titan-embedding-low-level-api.jpg)

TitanEmbeddingBedrockApi 支持用于单次和批量嵌入计算的 `amazon.titan-embed-image-v1` 与 `amazon.titan-embed-image-v1` 模型。

以下是以编程方式使用该 API 的简单代码段：

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_TEXT_V1.id(), Region.US_EAST_1.id());

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.withInputText("I like to eat apples.")
	.build();

TitanEmbeddingResponse response = this.titanEmbedApi.embedding(this.request);
```

要嵌入图像，您需要将其转换为 `base64` 格式：

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_IMAGE_V1.id(), Region.US_EAST_1.id());

byte[] image = new DefaultResourceLoader()
	.getResource("classpath:/spring_framework.png")
	.getContentAsByteArray();

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.withInputImage(Base64.getEncoder().encodeToString(this.image))
	.build();

TitanEmbeddingResponse response = this.titanEmbedApi.embedding(this.request);
```