# OpenAI 图像生成

Spring AI 支持来自 OpenAI 的图像生成模型，例如 GPT Image 模型。

::: info
Spring AI 针对所有 OpenAI 模型均使用官方的 `openai-java` SDK。
如果您是从使用 Spring AI OpenAI 客户端的版本进行升级，请参阅 [OpenAI Java SDK 过渡](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)。
如遇到任何问题，请提交至 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)。
:::

## 前提条件 {#_prerequisites}

您需要创建一个 OpenAI API 密钥以访问 ChatGPT 模型。

在 [OpenAI 注册页面](https://platform.openai.com/signup)创建账号，并在 [API Keys 页面](https://platform.openai.com/account/api-keys)生成令牌。

Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应将其设置为从 openai.com 获取的 `API Key` 值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

为了在处理 API 密钥等敏感信息时增强安全性，您可以使用 Spring 表达式语言（SpEL）来引用自定义环境变量：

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
// 从安全来源或环境变量中获取 API 密钥
String apiKey = System.getenv("OPENAI_API_KEY");
```

## 自动配置 {#_auto_configuration}

Spring AI 为 OpenAI 图像生成客户端提供了 Spring Boot 自动配置。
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
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)章节，以将 Spring AI BOM 添加到您的构建文件中。
:::

### 图像生成属性 {#_image_generation_properties}

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作连接到 OpenAI 的属性前缀。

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

可选，指定用于 API 请求的组织。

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

60 秒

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

要添加到 OpenAI 客户端请求中的自定义 HTTP 请求头。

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
对于属于多个组织的用户（或通过其旧版用户 API 密钥访问其项目的用户），您可以选择性地指定用于 API 请求的组织和项目。
来自这些 API 请求的使用量将计入指定组织和项目的使用量中。
:::

#### 重试属性 {#_retry_properties}

OpenAI 模块不使用 `spring.ai.retry` 属性。
OpenAI Java SDK 本身会重试失败的请求：为所有 OpenAI 模型设置 `spring.ai.openai.max-retries`（默认值为 `3`），或仅为此模型设置 `spring.ai.openai.image.max-retries`。
关于使用 Spring AI 重试机制的提供商，请参阅[重试](../../../resilience/retry.md)。

#### 配置属性 {#_configuration_properties}

::: info
图像自动配置的启用和禁用现在通过前缀为 `spring.ai.model.image` 的顶层属性进行配置。

要启用：spring.ai.model.image=openai（默认已启用）

要禁用：spring.ai.model.image=none（或任何不匹配 openai 的值）

做出此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.openai.image` 是用于配置 OpenAI 的 `ImageModel` 实现的属性前缀。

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

可选，覆盖 spring.ai.openai.base-url 以提供特定于 chat 的 URL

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

可选，覆盖 spring.ai.openai.api-key 以提供特定于 chat 的 API 密钥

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

可选，指定用于 API 请求的组织。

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

要生成的图像数量。必须介于 1 和 10 之间。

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

`gpt-image-2.6-flare`

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.quality

</td>
<td>

将要生成的图像质量：针对 GPT Image 模型，可选 `auto`（API 默认值）、`low`、`medium` 或 `high`。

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

已退役 DALL-E 模型的遗留参数：`url` 或 `b64_json`。GPT Image 模型不支持该参数，始终返回 Base64 编码的图像。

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

生成图像的尺寸，例如 `1024x1024`、`1536x1024`、`1024x1536` 或 `auto`。支持的尺寸取决于模型。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.width`

</td>
<td>

生成图像的宽度。与 `height` 一起设置 `size`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.height`

</td>
<td>

生成图像的高度。与 `width` 一起设置 `size`。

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

已退役 DALL-E 模型的遗留参数：`vivid` 或 `natural`。GPT Image 模型不支持该参数：请在提示词（prompt）中描述风格。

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

代表最终用户的唯一标识符，有助于 OpenAI 监控和检测滥用行为。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
您可以覆盖通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 属性。
如果设置了 `spring.ai.openai.image.base-url`、`spring.ai.openai.image.api-key` 和 `spring.ai.openai.image.organization-id` 属性，它们将优先于通用属性生效。
如果您希望针对不同的模型和不同的模型端点使用不同的 OpenAI 账号，这会非常有用。
:::

::: tip
所有前缀为 `spring.ai.openai.image` 的属性均可在运行时被覆盖。
:::

## 运行时选项 {#image-options}

[OpenAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) 提供了模型配置，例如要使用的模型、质量、尺寸等。

在启动时，可以通过将 `OpenAiImageOptions` 传递给 `OpenAiImageModel.builder().options(…)` 来配置默认选项。
或者，使用前文所述的 `spring.ai.openai.image.*` 属性。

在运行时，您可以通过向 `ImagePrompt` 调用中添加新的、特定于请求的选项来覆盖默认选项。
例如，若要覆盖 OpenAI 特有的选项（如质量和要生成的图像数量），请使用以下代码示例：

```java
ImageResponse response = openaiImageModel.call(
        new ImagePrompt("A light cream colored mini golden doodle",
        OpenAiImageOptions.builder()
                .quality("high")
                .n(4)
                .height(1024)
                .width(1024).build())

);
```

::: tip
除了特定于模型的 [OpenAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) 之外，您还可以使用通用的 [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) 实例，该实例可以通过 [ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java) 创建。
:::

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 底层使用官方的 `openai-java` SDK，并通过 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
您可以通过公开一个或多个 `OpenAiHttpClientBuilderCustomizer` Bean，在底层 `OkHttpClient` 创建之前拦截该 Builder。
每个 Customizer 都会接收与每个 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的相同 Builder，因此自定义设置会统一生效。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播请求头、自定义日志记录）；
- 替换调度器 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置 Builder 公开的代理、SSL、主机名验证或连接池大小。

当存在多个 Customizer 时，它们会在 Spring AI 自身的默认设置之后按照 `@Order` / `Ordered` 顺序应用，因此用户代码优先。

通过 `OpenAi*Model.Builder` 手动装配模型时也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```