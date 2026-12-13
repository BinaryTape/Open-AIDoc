# 审核

## 简介 {#_introduction}

Spring AI 支持 OpenAI 的审核模型（Moderation model），允许您检测文本中潜在的有害或敏感内容。
有关 OpenAI 审核模型的更多信息，请遵循此[指南](https://platform.openai.com/docs/guides/moderation)。

::: info
从 `2.0.0-M5` 版本开始，Spring AI 在底层对所有 OpenAI 模型均使用官方的 `openai-java` SDK。该过渡预计是无缝的，对于 OpenAI API 属性和构建器的现有用户而言不存在破坏性变更。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 向我们报告。
:::

## 先决条件 {#_prerequisites}

1. 创建 OpenAI 帐户并获取 API 密钥。您可以在 [OpenAI 注册页面](https://platform.openai.com/signup)注册，并在 [API 密钥页面](https://platform.openai.com/account/api-keys)生成 API 密钥。
2. 将 `spring-ai-openai` 依赖项添加到项目的构建文件中。更多信息请参阅[依赖项管理](../../getting-started.md#dependency-management)部分。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置及 starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 OpenAI 审核模型提供了 Spring Boot 自动配置。
要启用它，请在项目的 Maven `pom.xml` 文件中添加以下依赖项：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

## 审核属性 {#_moderation_properties}

### 连接属性 {#_connection_properties}

前缀 spring.ai.openai 用作让您连接到 OpenAI 的属性前缀。

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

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

连接的目标 URL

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

（可选）您可以指定用于 API 请求的组织。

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

（可选）您可以指定用于 API 请求的项目。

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

添加到 OpenAI 客户端请求中的自定义 HTTP 标头。

</td>
<td>

空

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

是否为底层 OkHttp 客户端启用连接池指标。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
对于属于多个组织（或通过其旧版用户 API 密钥访问其项目）的用户，可以选择指定用于 API 请求的组织和项目。
来自这些 API 请求的用量将计入指定组织和项目的用量中。
:::

### 配置属性 {#_configuration_properties}

::: info
审核自动配置的启用和禁用现在通过前缀为 `spring.ai.model.moderation` 的顶级属性进行配置。

要启用：spring.ai.model.moderation=openai（默认已启用）

要禁用：spring.ai.model.moderation=none（或任何与 openai 不匹配的值）

进行此更改是为了支持配置多个模型。
:::

前缀 spring.ai.openai.moderation 用作配置 OpenAI 审核模型的属性前缀。

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

spring.ai.model.moderation

</td>
<td>

启用审核模型

</td>
<td>

openai

</td>
</tr>
<tr>
<td>

spring.ai.openai.moderation.base-url

</td>
<td>

连接的目标 URL

</td>
<td>

[api.openai.com](https://api.openai.com)

</td>
</tr>
<tr>
<td>

spring.ai.openai.moderation.api-key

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

spring.ai.openai.moderation.organization-id

</td>
<td>

（可选）您可以指定用于 API 请求的组织。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.moderation.project-id

</td>
<td>

（可选）您可以指定用于 API 请求的项目。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.moderation.model

</td>
<td>

用于审核的模型 ID。

</td>
<td>

omni-moderation-latest

</td>
</tr>
</tbody>
</table>

::: info
您可以覆盖通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 和 `spring.ai.openai.project-id` 属性。
若设置了 `spring.ai.openai.moderation.base-url`、`spring.ai.openai.moderation.api-key`、`spring.ai.openai.moderation.organization-id` 和 `spring.ai.openai.moderation.project-id` 属性，它们将优先于通用属性。
如果您想为不同的模型和不同的模型端点使用不同的 OpenAI 帐户，这将非常有用。
:::

::: tip
所有带有 `spring.ai.openai.moderation` 前缀的属性都可以在运行时覆盖。
:::

## 运行时选项 {#_runtime_options}

`OpenAiModerationOptions` 类提供了在发起审核请求时使用的选项。
在启动时，会使用 `spring.ai.openai.moderation` 指定的选项，但您可以在运行时覆盖这些选项。

例如：

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = openAiModerationModel.call(this.moderationPrompt);

// 访问审核结果
Moderation moderation = moderationResponse.getResult().getOutput();

// 打印常规信息
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// 访问审核结果（通常只有一个，但它是一个列表）
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // 访问类别
    Categories categories = this.result.getCategories();
    System.out.println("\nCategories:");
    System.out.println("Sexual: " + categories.isSexual());
    System.out.println("Hate: " + categories.isHate());
    System.out.println("Harassment: " + categories.isHarassment());
    System.out.println("Self-Harm: " + categories.isSelfHarm());
    System.out.println("Sexual/Minors: " + categories.isSexualMinors());
    System.out.println("Hate/Threatening: " + categories.isHateThreatening());
    System.out.println("Violence/Graphic: " + categories.isViolenceGraphic());
    System.out.println("Self-Harm/Intent: " + categories.isSelfHarmIntent());
    System.out.println("Self-Harm/Instructions: " + categories.isSelfHarmInstructions());
    System.out.println("Harassment/Threatening: " + categories.isHarassmentThreatening());
    System.out.println("Violence: " + categories.isViolence());

    // 访问类别分数
    CategoryScores scores = this.result.getCategoryScores();
    System.out.println("\nCategory Scores:");
    System.out.println("Sexual: " + scores.getSexual());
    System.out.println("Hate: " + scores.getHate());
    System.out.println("Harassment: " + scores.getHarassment());
    System.out.println("Self-Harm: " + scores.getSelfHarm());
    System.out.println("Sexual/Minors: " + scores.getSexualMinors());
    System.out.println("Hate/Threatening: " + scores.getHateThreatening());
    System.out.println("Violence/Graphic: " + scores.getViolenceGraphic());
    System.out.println("Self-Harm/Intent: " + scores.getSelfHarmIntent());
    System.out.println("Self-Harm/Instructions: " + scores.getSelfHarmInstructions());
    System.out.println("Harassment/Threatening: " + scores.getHarassmentThreatening());
    System.out.println("Violence: " + scores.getViolence());
}

```

## 手动配置 {#_manual_configuration}

将 `spring-ai-openai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `OpenAiModerationModel`：

```java
OpenAiModerationApi openAiModerationApi = new OpenAiModerationApi(System.getenv("OPENAI_API_KEY"));

OpenAiModerationModel openAiModerationModel = new OpenAiModerationModel(this.openAiModerationApi);

OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = this.openAiModerationModel.call(this.moderationPrompt);
```

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 在底层使用官方的 `openai-java` SDK，并通过由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
您可以通过公开一个或多个 `OpenAiHttpClientBuilderCustomizer` bean，在底层 `OkHttpClient` 创建之前对该构建器进行拦截。
每个定制器都会接收每个 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的相同构建器，因此定制设置会统一生效。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传递标头、自定义日志记录）；
- 替换调度程序 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置构建器公开的代理、SSL、主机名验证或连接池大小。

当存在多个定制器时，它们会按照 `@Order` / `Ordered` 的顺序在 Spring AI 自身的默认设置之后应用，因此用户代码优先级更高。

通过 `OpenAi*Model.Builder` 手动装配模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 示例代码 {#_example_code}

`OpenAiModerationModelIT` 测试提供了一些关于如何使用该库的常规示例。您可以参考该测试以获取更详细的使用示例。