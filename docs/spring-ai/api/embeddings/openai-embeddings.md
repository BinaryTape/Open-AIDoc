# OpenAI Embeddings

Spring AI 支持 OpenAI 的文本嵌入（embeddings）模型。
OpenAI 的文本嵌入用于衡量文本字符串的相关性。
嵌入是一个由浮点数组成的向量（列表）。两个向量之间的距离用于衡量它们的相关性。距离越小表示相关性越高，距离越大表示相关性越低。

::: info
从 `2.0.0-M5` 版本开始，Spring AI 底层对所有 OpenAI 模型统一使用官方的 `openai-java` SDK。此过渡旨在实现无缝切换，对于 OpenAI API 属性和构建器（builder）的现有用户而言，不存在破坏性变更。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 上向我们提交问题。
:::

## 先决条件 {#_prerequisites}

您需要创建一个 OpenAI API 密钥以访问 OpenAI 嵌入模型。

在 [OpenAI 注册页面](https://platform.openai.com/signup) 创建帐户，并在 [API 密钥页面](https://platform.openai.com/account/api-keys) 生成令牌。

Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应将其设置为从 openai.com 获取的 `API Key` 值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

为了在处理 API 密钥等敏感信息时增强安全性，您可以使用 Spring 表达式语言（SpEL）来引用环境变量：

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

您还可以在应用程序代码中以编程方式设置此配置：

```java
// 从安全来源或环境变量中检索 API 密钥
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 添加仓库与 BOM {#_add_repositories_and_bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅 [构件仓库](../../getting-started.md#artifact-repositories) 部分，以将这些仓库添加到您的构建系统中。

为了辅助依赖管理，Spring AI 提供了一个 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅 [依赖管理](../../getting-started.md#dependency-management) 部分，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置以及 Starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 OpenAI 嵌入模型提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
请参阅 [依赖管理](../../getting-started.md#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 嵌入属性 {#_embedding_properties}

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作属性前缀，供您配置 OpenAI 嵌入模型的重试机制。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试尝试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时长。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时长。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，且不对 `4xx` 客户端错误码尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作属性前缀，供您配置与 OpenAI 的连接。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要连接的 URL | https://api.openai.com |
| spring.ai.openai.api-key | API 密钥 | - |
| spring.ai.openai.organization-id | （可选）指定用于 API 请求的组织。 | - |
| spring.ai.openai.project-id | （可选）指定用于 API 请求的项目。 | - |
| spring.ai.openai.timeout | OpenAI 客户端的请求超时时间。 | 60 秒 |
| spring.ai.openai.max-retries | OpenAI 客户端的最大重试次数。 | 3 |
| spring.ai.openai.proxy | OpenAI 客户端的代理设置。 | - |
| spring.ai.openai.custom-headers | 要添加到 OpenAI 客户端请求中的自定义 HTTP 标头。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否为底层 OkHttp 客户端启用连接池指标。 | false |

::: tip
对于属于多个组织的用户（或通过其旧版用户 API 密钥访问其项目的用户），可选择性地指定用于 API 请求的组织和项目。
来自这些 API 请求的使用量将计入所指定的组织和项目。
:::

#### 配置属性 {#_configuration_properties}

::: info
嵌入自动配置的启用与禁用现在通过带有 `spring.ai.model.embedding` 前缀的顶级属性进行配置。

要启用，请设置 `spring.ai.model.embedding=openai`（默认启用）

要禁用，请设置 `spring.ai.model.embedding=none`（或任何不匹配 openai 的值）

引入此变更旨在支持多个模型的配置。
:::

前缀 `spring.ai.openai.embedding` 是用于配置 OpenAI 的 `EmbeddingModel` 实现的属性前缀。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.model.embedding | 启用 OpenAI 嵌入模型。 | openai |
| spring.ai.openai.embedding.base-url | （可选）覆盖 spring.ai.openai.base-url 以提供嵌入专用的 URL | - |
| spring.ai.openai.embedding.api-key | （可选）覆盖 spring.ai.openai.api-key 以提供嵌入专用的 API 密钥 | - |
| spring.ai.openai.embedding.organization-id | （可选）指定用于 API 请求的组织。 | - |
| spring.ai.openai.embedding.project-id | （可选）指定用于 API 请求的项目。 | - |
| spring.ai.openai.embedding.metadata-mode | 文档内容提取模式。 | EMBED |
| spring.ai.openai.embedding.model | 要使用的模型 | text-embedding-ada-002（其他选项：text-embedding-3-large、text-embedding-3-small） |
| spring.ai.openai.embedding.encoding-format | 返回嵌入的格式。可以是 float 或 base64。 | - |
| spring.ai.openai.embedding.user | 代表最终用户的唯一标识符，可帮助 OpenAI 监控和检测滥用行为。 | - |
| spring.ai.openai.embedding.dimensions | 生成的输出嵌入应具有的维度数。仅在 `text-embedding-3` 及更高版本的模型中受支持。 | - |
| spring.ai.openai.embedding.extra-body | 发送给 OpenAI 兼容提供商的附加请求体（body）属性。 | - |

::: info
您可以为 `ChatModel` 和 `EmbeddingModel` 的实现分别覆盖通用的 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key`。
如果设置了 `spring.ai.openai.embedding.base-url` 和 `spring.ai.openai.embedding.api-key` 属性，它们将优先于通用属性生效。
类似地，如果设置了 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key` 属性，它们也将优先于通用属性生效。
如果您想为不同的模型和不同的模型端点使用不同的 OpenAI 帐户，这将非常有用。
:::

::: tip
所有以 `spring.ai.openai.embedding` 为前缀的属性均可在运行时通过向 `EmbeddingRequest` 调用添加特定于请求的[运行时选项](#embedding-options)来进行覆盖。
:::

## 运行时选项 {#embedding-options}

[OpenAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiEmbeddingOptions.java) 提供了 OpenAI 配置，例如要使用的模型等。

默认选项也可以使用 `spring.ai.openai.embedding.options` 属性进行配置。

在启动时，可以使用 `OpenAiEmbeddingModel` 构造函数来设置用于所有嵌入请求的默认选项。
在运行时，可以使用 `OpenAiEmbeddingOptions` 实例作为 `EmbeddingRequest` 的一部分来覆盖默认选项。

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
为此，请将 `spring-ai-openai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
请参阅 [依赖管理](../../getting-started.md#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

::: info
`spring-ai-openai` 依赖项同时提供了对 `OpenAiChatModel` 的访问支持。
有关 `OpenAiChatModel` 的更多信息，请参阅 [OpenAI Chat Client](../chat/openai-chat.html) 部分。
:::

接下来，创建一个 `OpenAiEmbeddingModel` 实例，并使用它来计算两个输入文本之间的相似度：

```java
var embeddingModel = new OpenAiEmbeddingModel(
        MetadataMode.EMBED,
        OpenAiEmbeddingOptions.builder()
                .apiKey(System.getenv("OPENAI_API_KEY"))
                .model("text-embedding-ada-002")
                .user("user-6")
                .build());

EmbeddingResponse embeddingResponse = this.embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`OpenAiEmbeddingOptions` 为嵌入请求提供配置信息。
API 和选项类提供了 `builder()`，以便于创建选项。

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 底层使用官方的 `openai-java` SDK，并通过 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
您可以在创建底层 `OkHttpClient` 之前，通过暴露一个或多个 `OpenAiHttpClientBuilderCustomizer` Bean 来拦截该构建器。
每个定制器都会接收由每个 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的同一个构建器，因此定制设置会统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播标头、自定义日志记录）；
- 替换调度程序 `ExecutorService`（例如，将异步 I/O 路由通过虚拟线程执行）；
- 配置代理、SSL、主机名验证或构建器暴露的连接池大小。

当存在多个定制器时，它们将按照 `@Order` / `Ordered` 的顺序，在 Spring AI 自身的默认配置之后依次应用，因此用户代码具有更高优先级。

通过 `OpenAi*Model.Builder` 手动装配模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```