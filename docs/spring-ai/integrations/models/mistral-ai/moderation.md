# 审查 (Moderation)

## 简介 {#_introduction}

Spring AI 支持由 Mistral AI 推出并由 Mistral Moderation 模型提供支持的全新审查服务。
它能够根据多个政策维度检测有害的文本内容。
访问此[链接](https://docs.mistral.ai/capabilities/guardrailing/)以了解有关 Mistral AI 审查模型的更多信息。

## 先决条件 {#_prerequisites}

1. 创建 Mistral AI 帐户并获取 API 密钥。
   你可以在 [Mistral AI 注册页面](https://auth.mistral.ai/ui/registration)注册，并在 [API Keys 页面](https://console.mistral.ai/api-keys/)生成 API 密钥。
2. 将 `spring-ai-mistral-ai` 依赖项添加到项目的构建文件中。
   有关更多信息，请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分。

## 自动配置 {#_auto_configuration}

Spring AI 为 Mistral AI 审查模型提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分以将 Spring AI BOM 添加到你的构建文件中。
:::

## 审查属性 {#_moderation_properties}

### 连接属性 {#_connection_properties}

前缀 `spring.ai.mistralai` 用作连接到 Mistral AI 的属性前缀。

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

spring.ai.mistralai.base-url

</td>
<td>

连接的目标 URL

</td>
<td>

[api.mistral.ai](https://api.mistral.ai)

</td>
</tr>
<tr>
<td>

spring.ai.mistralai.api-key

</td>
<td>

API 密钥

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 配置属性 {#_configuration_properties}

::: info
审查自动配置的启用和禁用现已通过带有前缀 `spring.ai.model.moderation` 的顶层属性进行配置。

要启用：spring.ai.model.moderation=mistral（默认已启用）

要禁用：spring.ai.model.moderation=none（或任何不匹配 mistral 的值）

进行此项更改是为了支持多模型的配置。
:::

前缀 `spring.ai.mistralai.moderation` 用作配置 Mistral AI 审查模型的属性前缀。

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

spring.ai.model.moderation

</td>
<td>

启用审查模型

</td>
<td>

mistral

</td>
</tr>
<tr>
<td>

spring.ai.mistralai.moderation.base-url

</td>
<td>

连接的目标 URL

</td>
<td>

[api.mistral.ai](https://api.mistral.ai)

</td>
</tr>
<tr>
<td>

spring.ai.mistralai.moderation.api-key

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

spring.ai.mistralai.moderation.model

</td>
<td>

用于审查的模型 ID。

</td>
<td>

mistral-moderation-latest

</td>
</tr>
</tbody>
</table>

::: info
你可以重写通用的 `spring.ai.mistralai.base-url` 和 `spring.ai.mistralai.api-key` 属性。
若设置了 `spring.ai.mistralai.moderation.base-url` 和 `spring.ai.mistralai.moderation.api-key` 属性，它们将优先于通用属性生效。
如果你想针对不同的模型和不同的模型端点使用不同的 Mistral AI 账户，这会非常有用。
:::

::: tip
所有带有 `spring.ai.mistralai.moderation` 前缀的属性都可以在运行时重写。
:::

## 运行时选项 {#_runtime_options}

`MistralAiModerationOptions` 类提供了在发起审查请求时可使用的选项。
启动时，会使用通过 `spring.ai.mistralai.moderation` 指定的选项，但你可以在运行时重写这些选项。

例如：

```java
MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = mistralAiModerationModel.call(this.moderationPrompt);

// 获取审查结果
Moderation moderation = response.getResult().getOutput();

// 打印常规信息
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// 获取审查结果（通常只有一个，但返回的是一个列表）
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // 获取分类
    Categories categories = result.getCategories();
    System.out.println("\nCategories:");
    System.out.println("Law: " + categories.isLaw());
    System.out.println("Financial: " + categories.isFinancial());
    System.out.println("PII: " + categories.isPii());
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

    // 获取分类评分
    CategoryScores scores = result.getCategoryScores();
    System.out.println("\nCategory Scores:");
    System.out.println("Law: " + scores.getLaw());
    System.out.println("Financial: " + scores.getFinancial());
    System.out.println("PII: " + scores.getPii());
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

将 `spring-ai-mistral-ai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分以将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建 `MistralAiModerationModel`：

```java
MistralAiModerationApi mistralAiModerationApi = MistralAiModerationApi.builder()
    .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
    .build();

MistralAiModerationModel mistralAiModerationModel = MistralAiModerationModel.builder()
    .mistralAiModerationApi(mistralAiModerationApi)
    .build();

MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = this.mistralAiModerationModel.call(this.moderationPrompt);
```

## 示例代码 {#_example_code}

`MistralAiModerationModelIT` 测试提供了一些关于如何使用该库的通用示例。
你可以参考该测试以获取更详细的使用示例。