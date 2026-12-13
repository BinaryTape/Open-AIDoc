# Amazon Bedrock

::: info
按照 Bedrock 的建议，Spring AI 已在其所有 Chat 对话实现中过渡到使用 Amazon Bedrock 的 Converse API。
[Bedrock Converse API](./chat/bedrock-converse.md) 具有以下主要优势：

- 统一接口：一次编写代码，即可用于任何受支持的 Amazon Bedrock 模型
- 模型灵活性：在不同对话模型之间无缝切换，无需更改代码
- 扩展功能：通过专用结构支持特定于模型的参数
- 工具支持：原生集成函数调用与工具使用功能
- 多模态功能：内置对视觉及其他多模态特性的支持
- 面向未来：符合 Amazon Bedrock 推荐的最佳做法

Converse API 不支持嵌入操作，因此这些操作将保留在当前 API 中，现有 `InvokeModel API` 中的嵌入模型功能也将继续得到维护
:::

[Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html) 是一项托管服务，通过统一的 API 提供来自各个 AI 提供商的基础模型。

Spring AI 通过实现 Spring `EmbeddingModel` 接口，支持通过 Amazon Bedrock 提供的 [AI 嵌入模型](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)。

此外，Spring AI 还为所有客户端提供了 Spring 自动配置与 Boot Starter，便于快速引导并配置 Bedrock 模型。

## 快速入门 {#_getting_started}

开始使用只需几个步骤：

- 将适用于 Bedrock 的 Spring Boot Starter 添加到你的项目中。
- 获取 AWS 凭据：如果你还没有 AWS 账户和配置好的 AWS CLI，此视频指南可以帮助你完成配置：[AWS CLI &amp; SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。完成后你应该能够获取访问密钥和安全密钥。
- 启用要使用的模型：转到 [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)，并在左侧的 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 菜单中配置对你打算使用的模型的访问权限。

### 项目依赖项 {#_project_dependencies}

然后将 Spring Boot Starter 依赖项添加到项目的 Maven `pom.xml` 构建文件中：

```xml
<dependency>
 <artifactId>spring-ai-starter-model-bedrock</artifactId>
 <groupId>org.springframework.ai</groupId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
请参阅[依赖项管理](../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

### 连接到 AWS Bedrock {#_connect_to_aws_bedrock}

使用 `BedrockAwsConnectionProperties` 配置 AWS 凭据和区域：

```shell
spring.ai.bedrock.aws.region=eu-north-1

spring.ai.bedrock.aws.access-key=YOUR_ACCESS_KEY
spring.ai.bedrock.aws.secret-key=YOUR_SECRET_KEY

spring.ai.bedrock.aws.profile.name=YOUR_PROFILE_NAME
spring.ai.bedrock.aws.profile.credentials-path=YOUR_CREDENTIALS_PATH
spring.ai.bedrock.aws.profile.configuration-path=YOUR_CONFIGURATION_PATH

spring.ai.bedrock.aws.timeout=10m
```

AWS 凭据按以下顺序解析：

1. Spring AI Bedrock `spring.ai.bedrock.aws.access-key` 和 `spring.ai.bedrock.aws.secret-key` 属性。
2. Spring AI Bedrock `spring.ai.bedrock.aws.profile.name`，如果未指定 `spring.ai.bedrock.aws.profile.credentials-path` 和 `spring.ai.bedrock.aws.profile.configuration-path`，Spring AI 将使用标准 AWS 共享文件：凭据使用 `~/.aws/credentials`，配置使用 `~/.aws/config`。
3. Java 系统属性 - `aws.accessKeyId` 和 `aws.secretAccessKey`。
4. 环境变量 - `AWS_ACCESS_KEY_ID` 和 `AWS_SECRET_ACCESS_KEY`。
5. 来自系统属性或环境变量的 Web Identity Token 凭据。
6. 位于所有 AWS SDK 和 AWS CLI 共享的默认位置（`~/.aws/credentials`）的凭据配置文件。
7. 如果设置了 `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` 环境变量并且安全管理器有权访问该变量，则通过 Amazon EC2 容器服务传递凭据。
8. 通过 Amazon EC2 元数据服务传递的实例配置文件凭据，或者设置 `AWS_ACCESS_KEY_ID` 和 `AWS_SECRET_ACCESS_KEY` 环境变量。

AWS 区域按以下顺序解析：

1. Spring AI Bedrock `spring.ai.bedrock.aws.region` 属性。
2. Java 系统属性 - `aws.region`。
3. 环境变量 - `AWS_REGION`。
4. 位于所有 AWS SDK 和 AWS CLI 共享的默认位置（`~/.aws/credentials`）的凭据配置文件。
5. 通过 Amazon EC2 元数据服务传递的实例配置文件区域。
6. 如果未定义区域，则默认为 `US_EAST_1`

除了标准的 Spring AI Bedrock 凭据和区域属性配置外，Spring AI 还支持自定义 `AwsCredentialsProvider` 和 `AwsRegionProvider` Bean。

::: info
例如，同时使用 Spring AI 和 [Spring Cloud for Amazon Web Services](https://spring.io/projects/spring-cloud-aws) 时。Spring AI 与 Spring Cloud for Amazon Web Services 的凭据配置兼容。
:::

### 启用所选的 Bedrock 模型 {#_enable_selected_bedrock_model}

::: info
默认情况下，所有模型均已禁用。你必须使用 `spring.ai.model.embedding=<model-name>` 属性显式启用所选的 Bedrock 模型。
:::

以下是受支持的 `&lt;model-name&gt;`：

<table>
<tbody>
<tr>
<td>

Model

</td>
</tr>
<tr>
<td>

bedrock-cohere

</td>
</tr>
<tr>
<td>

bedrock-titan (no batch support yet)

</td>
</tr>
</tbody>
</table>

例如，要启用 Bedrock Cohere 嵌入模型，你需要设置 `spring.ai.model.embedding=bedrock-cohere`。

接下来，你可以使用 `spring.ai.bedrock.<model>.embedding.*` 属性来配置所提供的各个模型。

有关更多信息，请参阅下面各个受支持模型的文档。

- [Spring AI Bedrock Cohere Embeddings](./embeddings/bedrock-cohere-embedding.md)：`spring.ai.model.embedding=bedrock-cohere`
- [Spring AI Bedrock Titan Embeddings](./embeddings/bedrock-titan-embedding.md)：`spring.ai.model.embedding=bedrock-titan`