# 内容审核 (Moderation)

## 简介 {#_introduction}

Spring AI 支持 OpenAI 的审核模型 (Moderation model)，使你能够检测文本中潜在的有害或敏感内容。
请关注此[指南](https://platform.openai.com/docs/guides/moderation)以了解关于 OpenAI 审核模型的更多信息。

::: info
Spring AI 对所有 OpenAI 模型均使用官方的 `openai-java` SDK。
如果你是从使用 Spring AI OpenAI 客户端的版本进行升级，请参阅 [OpenAI Java SDK 迁移](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)。
如有任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 中提交反馈。
:::

## 前提条件 {#_prerequisites}

1. 创建一个 OpenAI 帐户并获取 API 密钥。
   你可以在 [OpenAI 注册页面](https://platform.openai.com/signup)注册，并在 [API 密钥页面](https://platform.openai.com/account/api-keys)生成 API 密钥。
2. 将 `spring-ai-openai` 依赖项添加到项目的构建文件中。
   有关详细信息，请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)章节。

## 自动配置 {#_auto_configuration}

Spring AI 为 OpenAI 审核模型提供 Spring Boot 自动配置。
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
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到你的构建文件中。
:::

## 审核属性 {#_moderation_properties}

### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作允许你连接到 OpenAI 的属性前缀。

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

（可选）你可以指定 API 请求所使用的组织。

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

是否为底层 OkHttp 客户端启用连接池指标。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
对于属于多个组织的用户（或通过旧版用户 API 密钥访问其项目的用户），你可以选择指定用于 API 请求的组织和项目。
来自这些 API 请求的用量将计入指定组织和项目的用量中。
:::

### 配置属性 {#_configuration_properties}

::: info
现在，嵌入（embedding）自动配置的启用和禁用是通过前缀为 `spring.ai.model.moderation` 的顶级属性来配置的。

要启用：spring.ai.model.moderation=openai（默认已启用）

要禁用：spring.ai.model.moderation=none（或任何不匹配 openai 的值）

引入此项更改是为了支持多模型的配置。
:::

前缀 `spring.ai.openai.moderation` 用作配置 OpenAI 审核模型的属性前缀。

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

要连接的 URL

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

（可选）你可以指定 API 请求所使用的组织。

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
你可以覆盖通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 属性。
如果设置了 `spring.ai.openai.moderation.base-url`、`spring.ai.openai.moderation.api-key` 和 `spring.ai.openai.moderation.organization-id` 属性，它们将优先于通用属性。
如果你希望针对不同模型和不同模型端点使用不同的 OpenAI 帐户，这将非常有用。
:::

::: tip
所有以 `spring.ai.openai.moderation` 为前缀的属性均可在运行时覆盖。
:::

## 运行时选项 {#_runtime_options}

`OpenAiModerationOptions` 类提供了发起审核请求时要使用的选项。
启动时，将使用 `spring.ai.openai.moderation` 指定的选项，但你可以在运行时覆盖它们。

例如：

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", moderationOptions);
ModerationResponse response = openAiModerationModel.call(moderationPrompt);

// 访问审核结果
Moderation moderation = response.getResult().getOutput();

// 打印基本信息
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// 访问审核结果（通常只有一个，但它是一个列表）
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // 访问类别
    Categories categories = result.getCategories();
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

    // 访问类别评分
    CategoryScores scores = result.getCategoryScores();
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

或添加到 Gradle 的 `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建一个 `OpenAiModerationModel`：

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .model("omni-moderation-latest")
    .build();

OpenAiModerationModel openAiModerationModel = OpenAiModerationModel.builder()
    .options(moderationOptions)
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", moderationOptions);
ModerationResponse response = openAiModerationModel.call(moderationPrompt);
```

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 底层使用官方的 `openai-java` SDK，并通过由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
你可以在底层创建 `OkHttpClient` 之前，通过暴露一个或多个 `OpenAiHttpClientBuilderCustomizer` bean 来拦截该构建器。
每个定制器都会接收每个 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的同一构建器，因此该自定义会统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播请求头、自定义日志记录）；
- 替换调度程序 `ExecutorService`（例如，将异步 I/O 路由通过虚拟线程）；
- 配置由构建器公开的代理、SSL、主机名验证或连接池大小。

当存在多个定制器时，它们会按照 `@Order` / `Ordered` 的顺序，在 Spring AI 自身的默认设置之后应用，因此以用户代码为准。

通过 `OpenAi*Model.Builder` 手动装配模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 示例代码 {#_example_code}

`OpenAiModerationModelIT` 测试提供了如何使用该库的一些通用示例。
你可以参考此测试获取更详细的用法示例。