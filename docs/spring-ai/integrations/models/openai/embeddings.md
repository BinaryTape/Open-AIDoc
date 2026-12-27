# OpenAI 嵌入 (Embeddings)

Spring AI 支持 OpenAI 的文本嵌入（Text Embeddings）模型。
OpenAI 的文本嵌入用于衡量文本字符串之间的相关性。
嵌入是一个由浮点数构成的向量（列表）。
两个向量之间的距离可以衡量它们的相关性。
距离小表示相关性高，距离大则表示相关性低。

::: info
Spring AI 对所有 OpenAI 模型均使用官方的 `openai-java` SDK。
如果您是从使用 Spring AI OpenAI 客户端的旧版本升级而来，请参阅 [OpenAI Java SDK 迁移](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)。
如有任何问题，请提交至 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)。
:::

## 前提条件 {#_prerequisites}

您需要创建一个 OpenAI API 才能访问 OpenAI 嵌入模型。

请在 [OpenAI 注册页面](https://platform.openai.com/signup) 创建帐户，并在 [API Keys 页面](https://platform.openai.com/account/api-keys) 生成 Token。

Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应将其设置为从 openai.com 获取的 `API Key` 值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

为了在处理诸如 API 密钥等敏感信息时提高安全性，您可以使用 Spring 表达式语言 (SpEL) 引用环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 在您的环境或 .env 文件中
export OPENAI_API_KEY=<your-openai-api-key>
```

您也可以在应用程序代码中以编程方式设置此配置：

```java
// 从安全来源或环境变量中检索 API 密钥
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构建工件已发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[工件仓库](../../../get-started/project-setup.md#artifact-repositories)小节，将这些仓库添加到您的构建系统中。

为了帮助进行依赖管理，Spring AI 提供了一个 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

Spring AI 为 OpenAI 嵌入模型提供了 Spring Boot 自动配置。
要启用它，请在项目的 Maven `pom.xml` 文件中添加以下依赖项：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或者添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建文件中。
:::

### 嵌入属性 {#_embedding_properties}

#### 重试属性 {#_retry_properties}

OpenAI 模块不使用 `spring.ai.retry` 属性。
OpenAI Java SDK 会自行重试失败的请求：为所有 OpenAI 模型设置 `spring.ai.openai.max-retries`（默认值为 `3`），或者仅为该模型设置 `spring.ai.openai.embedding.max-retries`。
关于使用 Spring AI 重试的提供商，请参阅[重试](../../../resilience/retry.md)。

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作允许您连接到 OpenAI 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要连接的 URL | https://api.openai.com |
| spring.ai.openai.api-key | API 密钥 | - |
| spring.ai.openai.organization-id | （可选）指定用于 API 请求的组织。 | - |
| spring.ai.openai.timeout | OpenAI 客户端的请求超时时间。 | 60 sec. |
| spring.ai.openai.max-retries | OpenAI 客户端的最大重试次数。 | 3 |
| spring.ai.openai.proxy | OpenAI 客户端的代理设置。 | - |
| spring.ai.openai.custom-headers | 要添加到 OpenAI 客户端请求中的自定义 HTTP 请求头。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否为底层的 OkHttp 客户端启用连接池指标。 | false |

::: tip
对于属于多个组织（或通过其旧版用户 API 密钥访问其项目）的用户，可以选择指定用于 API 请求的组织和项目。
这些 API 请求产生的使用量将计入指定的组织和项目。
:::

#### 配置属性 {#_configuration_properties}

::: info
嵌入自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

要启用：spring.ai.model.embedding=openai（默认已启用）

要禁用：spring.ai.model.embedding=none（或任何与 openai 不匹配的值）

此项变更旨在支持多个模型的配置。
:::

前缀 `spring.ai.openai.embedding` 是配置 OpenAI 的 `EmbeddingModel` 实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.embedding | 启用 OpenAI 嵌入模型。 | openai |
| spring.ai.openai.embedding.base-url | （可选）覆盖 spring.ai.openai.base-url 以提供嵌入专用的 URL | - |
| spring.ai.openai.embedding.api-key | （可选）覆盖 spring.ai.openai.api-key 以提供嵌入专用的 api-key | - |
| spring.ai.openai.embedding.organization-id | （可选）指定用于 API 请求的组织。 | - |
| spring.ai.openai.embedding.metadata-mode | 文档内容提取模式。 | EMBED |
| spring.ai.openai.embedding.model | 要使用的模型 | text-embedding-ada-002（其他选项：text-embedding-3-large、text-embedding-3-small） |
| spring.ai.openai.embedding.encoding-format | 返回嵌入的格式。可以是 float 或 base64。 | - |
| spring.ai.openai.embedding.user | 代表您的最终用户的唯一标识符，可帮助 OpenAI 监控和检测滥用行为。 | - |
| spring.ai.openai.embedding.dimensions | 生成的输出嵌入应具有的维度数。仅在 `text-embedding-3` 及更新的模型中受支持。 | - |
| spring.ai.openai.embedding.extra-body | 发送到兼容 OpenAI 的提供商的额外主体属性。 | - |

::: info
您可以为 `ChatModel` 和 `EmbeddingModel` 的实现覆盖通用的 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key`。
如果设置了 `spring.ai.openai.embedding.base-url` 和 `spring.ai.openai.embedding.api-key` 属性，它们将优先于通用属性。
类似地，如果设置了 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key` 属性，它们也将优先于通用属性。
如果您想针对不同的模型和不同的模型端点使用不同的 OpenAI 帐户，这将非常有用。
:::

::: tip
所有以前缀 `spring.ai.openai.embedding` 开头的属性，都可以在运行时通过向 `EmbeddingRequest` 调用添加特定于请求的[运行时选项](#embedding-options)来进行覆盖。
:::

## 运行时选项 {#embedding-options}

[OpenAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiEmbeddingOptions.java) 提供了 OpenAI 配置，例如要使用的模型等。

默认选项也可以使用 `spring.ai.openai.embedding.*` 属性进行配置。

在启动时，使用 `OpenAiEmbeddingModel.builder().options(…)` 来设置所有嵌入请求所使用的默认选项。
在运行时，您可以将 `OpenAiEmbeddingOptions` 实例作为 `EmbeddingRequest` 的一部分来覆盖默认选项。

例如，针对特定请求覆盖默认模型名称：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OpenAiEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name")
        .build()));
```

## 示例控制器 {#_sample_controller}

这将创建一个可以注入到类中的 `EmbeddingModel` 实现。
以下是一个使用 `EmbeddingModel` 实现的简单 `@Controller` 类示例。

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.embedding.model=text-embedding-ada-002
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

如果您没有使用 Spring Boot，可以手动配置 OpenAI 嵌入模型。
为此，请在项目的 Maven `pom.xml` 文件中添加 `spring-ai-openai` 依赖项：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或者添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建文件中。
:::

::: info
`spring-ai-openai` 依赖项还提供了对 `OpenAiChatModel` 的访问。
有关 `OpenAiChatModel` 的更多信息，请参阅 [OpenAI Chat 客户端](./chat.md)小节。
:::

接下来，创建一个 `OpenAiEmbeddingModel` 实例并用它来计算两个输入文本之间的相似度：

```java
var embeddingModel = OpenAiEmbeddingModel.builder()
        .metadataMode(MetadataMode.EMBED)
        .options(OpenAiEmbeddingOptions.builder()
                .apiKey(System.getenv("OPENAI_API_KEY"))
                .model("text-embedding-ada-002")
                .user("user-6")
                .build())
        .build();

EmbeddingResponse embeddingResponse = embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`OpenAiEmbeddingOptions` 提供了嵌入请求的配置信息。
API 和 options 类提供了 `builder()`，以便于创建选项。

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 底层使用官方的 `openai-java` SDK，并通过由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
在创建底层 `OkHttpClient` 之前，您可以通过公开一个或多个 `OpenAiHttpClientBuilderCustomizer` Bean 来拦截该构建器。
每个定制器都会接收到每个 OpenAI 模型（聊天、嵌入、图像、音频、审查）所使用的相同构建器，因此该定制将统一生效。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传递头、自定义日志记录）；
- 替换调度器 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置代理、SSL、主机名验证或构建器公开的连接池大小。

当存在多个定制器时，它们将按照 `@Order` / `Ordered` 的顺序，在 Spring AI 自身的默认设置之后应用，因此用户代码具有更高优先级。

通过 `OpenAi*Model.Builder` 手动装配模型时也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```