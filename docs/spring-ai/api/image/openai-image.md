# OpenAI 图像生成

Spring AI 支持 DALL-E，即 OpenAI 的图像生成模型。

::: info
从版本 `2.0.0-M5` 开始，Spring AI 在底层对所有 OpenAI 模型使用官方的 `openai-java` SDK。这一过渡预计是无缝的，现有 OpenAI API 属性和构建器的使用者不会受到任何破坏性变更的影响。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 报告给我们。
:::

## 先决条件 {#_prerequisites}

您需要通过 OpenAI 创建一个 API 密钥以访问 ChatGPT 模型。

在 [OpenAI 注册页面](https://platform.openai.com/signup)创建帐户，并在 [API Keys 页面](https://platform.openai.com/account/api-keys)生成令牌。

Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应该将其设置为从 openai.com 获取的 `API Key` 的值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

为了在处理 API 密钥等敏感信息时增强安全性，您可以使用 Spring 表达式语言（SpEL）来引用自定义环境变量：

```yaml
# In application.yml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# In your environment or .env file
export OPENAI_API_KEY=<your-openai-api-key>
```

您也可以在应用程序代码中以编程方式设置此配置：

```java
// 从安全源或环境变量中检索 API 密钥
String apiKey = System.getenv("OPENAI_API_KEY");
```

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置以及 starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 OpenAI 图像生成客户端提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 图像生成属性 {#_image_generation_properties}

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作允许您连接到 OpenAI 的属性前缀。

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

spring.ai.openai.base-url

</td>
<td>

要连接的 URL

</td>
<td>

[api.openai.com](https://api.openai.com)

</td>
</tr>
<tr>
<td>

spring.ai.openai.api-key

</td>
<td>

API 密钥

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.organization-id

</td>
<td>

可选项，您可以指定用于 API 请求的组织。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.project-id

</td>
<td>

可选项，您可以指定用于 API 请求的项目。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.timeout

</td>
<td>

OpenAI 客户端的请求超时时间。

</td>
<td>

60 sec.

</td>
</tr>
<tr>
<td>

spring.ai.openai.max-retries

</td>
<td>

OpenAI 客户端的最大重试次数。

</td>
<td>

3

</td>
</tr>
<tr>
<td>

spring.ai.openai.proxy

</td>
<td>

OpenAI 客户端的代理设置。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.custom-headers

</td>
<td>

添加到 OpenAI 客户端请求中的自定义 HTTP 请求头。

</td>
<td>

empty

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

是否为底层的 OkHttp 客户端启用连接池指标。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
对于属于多个组织的用户（或通过其旧版用户 API 密钥访问其项目的用户），可选择指定 API 请求所使用的组织和项目。
来自这些 API 请求的使用量将计入指定组织和项目的使用量中。
:::

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作允许您为 OpenAI 图像客户端配置重试机制的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试尝试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时长。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时长。 | 3 min. |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，且不对 `4xx` 客户端错误代码尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | empty |
| spring.ai.retry.on-http-codes | 应触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | empty |

#### 配置属性 {#_configuration_properties}

::: info
图像自动配置的启用和禁用现在通过前缀为 `spring.ai.model.image` 的顶级属性进行配置。

要启用，配置 `spring.ai.model.image=openai`（默认已启用）

要禁用，配置 `spring.ai.model.image=none`（或任何不匹配 openai 的值）

做出此更改是为了支持多模型的配置。
:::

前缀 `spring.ai.openai.image` 是允许您为 OpenAI 配置 `ImageModel` 实现的属性前缀。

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

spring.ai.openai.image.enabled (Removed and no longer valid)

</td>
<td>

启用 OpenAI 图像模型。

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.model.image

</td>
<td>

启用 OpenAI 图像模型。

</td>
<td>

openai

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.base-url

</td>
<td>

可选，覆盖 spring.ai.openai.base-url 以提供聊天特定的 URL

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.api-key

</td>
<td>

可选，覆盖 spring.ai.openai.api-key 以提供聊天特定的 API 密钥

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.organization-id

</td>
<td>

可选项，您可以指定用于 API 请求的组织。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.project-id

</td>
<td>

可选项，您可以指定用于 API 请求的项目。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.n

</td>
<td>

要生成的图像数量。必须在 1 到 10 之间。对于 dall-e-3，仅支持 n=1。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.model

</td>
<td>

用于图像生成的模型。

</td>
<td>

ImageModel.GPT_IMAGE_1_MINI.toString()

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.quality

</td>
<td>

将生成的图像质量。HD 会创建细节更精细且整幅图像一致性更高的图像。此形参仅支持 dall-e-3。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.response_format

</td>
<td>

生成图像的返回格式。必须为 URL 或 b64_json 之一。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.size`

</td>
<td>

生成图像的尺寸。对于 dall-e-2，必须为 256x256、512x512 或 1024x1024 之一。对于 dall-e-3 模型，必须为 1024x1024、1792x1024 或 1024x1792 之一。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.size_width`

</td>
<td>

生成图像的宽度。对于 dall-e-2，必须为 256、512 或 1024 之一。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.size_height`

</td>
<td>

生成图像的高度。对于 dall-e-2，必须为 256、512 或 1024 之一。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.style`

</td>
<td>

生成图像的风格。必须为 vivid 或 natural 之一。Vivid 会使模型倾向于生成超写实且戏剧化的图像。Natural 会使模型生成更自然、视觉上不那么超写实的图像。此形参仅支持 dall-e-3。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.user`

</td>
<td>

代表最终用户的唯一标识符，这有助于 OpenAI 监控和检测滥用行为。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
您可以覆盖通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 和 `spring.ai.openai.project-id` 属性。
如果设置了 `spring.ai.openai.image.base-url`、`spring.ai.openai.image.api-key`、`spring.ai.openai.image.organization-id` 和 `spring.ai.openai.image.project-id` 属性，它们将优先于通用属性。
如果您希望针对不同的模型和不同的模型端点使用不同的 OpenAI 帐户，这将非常有用。
:::

::: tip
所有以 `spring.ai.openai.image.options` 为前缀的属性都可以在运行时被覆盖。
:::

## 运行时选项 {#image-options}

[OpenAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) 提供了模型配置，例如要使用的模型、质量、尺寸等。

在启动时，可以通过向 `OpenAiImageModel` 构造函数传递 `OpenAiImageOptions` 来配置默认选项。或者，使用前面描述的 `spring.ai.openai.image.*` 属性。

在运行时，您可以通过向 `ImagePrompt` 调用添加新的、特定于请求的选项来覆盖默认选项。
例如，要覆盖质量和创建图像数量等 OpenAI 特定选项，请使用以下代码示例：

```java
ImageResponse response = openaiImageModel.call(
        new ImagePrompt("A light cream colored mini golden doodle",
        OpenAiImageOptions.builder()
                .quality("hd")
                .n(4)
                .height(1024)
                .width(1024).build())

);
```

::: tip
除了特定于模型的 [OpenAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) 之外，您还可以使用通过 [ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java) 创建的可移植 [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) 实例。
:::

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 在底层使用官方的 `openai-java` SDK，并通过由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
您可以通过暴露一个或多个 `OpenAiHttpClientBuilderCustomizer` Bean，在创建底层 `OkHttpClient` 之前对该构建器进行拦截。
每个自定义器都会接收到所有 OpenAI 模型（聊天、嵌入、图像、音频、审查）所使用的相同构建器，因此该自定义设置将统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播请求头、自定义日志记录）；
- 替换调度器 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置由构建器公开的代理、SSL、主机名验证或连接池大小。

当存在多个自定义器时，它们会按照 `@Order` / `Ordered` 顺序在 Spring AI 自身默认设置之后应用，因此以用户代码为准。

通过 `OpenAi*Model.Builder` 手动装配模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```