# OpenAI 决策模型

Spring AI 通过[决策模型 (Decision Models)](../../../models/decision.md) API 支持 [OpenAI Decisions API](https://developers.openai.com/api/reference/resources/decisions/methods/create)。
决策模型从已知的一组可能结果中挑选一个结果（例如“是”或“否”、少数几个类别之一，或量表上的某个等级），并告知每个结果的可能性大小。

`OpenAiDecisionModel` 使用 Decisions API，这是一个独立于聊天补全（chat completions）的端点。
默认情况下，它使用 `gpt-6-luna` 模型。

## 前提条件 {#_prerequisites}

1. 创建 OpenAI 帐户并获取 API 密钥。
   你可以在 [OpenAI 注册页面](https://platform.openai.com/signup)注册，并在 [API 密钥页面](https://platform.openai.com/account/api-keys)创建 API 密钥。
2. 将 Spring AI OpenAI starter 添加到项目中，如[自动配置](#auto-configuration)中所述。

## 自动配置 {#auto-configuration}

Spring AI 为 OpenAI 决策模型提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到 Maven 的 `pom.xml` 或 Gradle 的 `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)章节，了解如何将 Spring AI BOM 添加到构建文件中。
:::

如果你的应用程序不使用决策模型，可以通过 `spring.ai.model.decision=none` 关闭其自动配置，具体请参阅[决策属性](#decision-properties)。

### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 是用于配置与 OpenAI 连接的属性前缀。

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

要连接的 URL。

</td>
<td>

`https://api.openai.com`

</td>
</tr>
<tr>
<td>

spring.ai.openai.api-key

</td>
<td>

API 密钥。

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

请求所使用的组织（若有）。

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

`60s`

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

`3`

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

要添加到 OpenAI 客户端请求中的自定义 HTTP 头。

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

是否为 OkHttp 客户端启用连接池指标。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

### 决策属性 {#decision-properties}

::: info
`spring.ai.model.decision` 属性用于启用和禁用决策自动配置。

若要启用，请设置 `spring.ai.model.decision=openai`（这是默认设置）。

若要禁用，请设置 `spring.ai.model.decision=none`，或除 `openai` 之外的任意值。
:::

前缀 `spring.ai.openai.decision` 是用于配置 OpenAI 决策模型的属性前缀。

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

spring.ai.model.decision

</td>
<td>

启用 OpenAI 决策模型。

</td>
<td>

`openai`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.base-url

</td>
<td>

要连接的 URL。

</td>
<td>

`https://api.openai.com`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.api-key

</td>
<td>

API 密钥。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.organization-id

</td>
<td>

请求所使用的组织（若有）。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.model

</td>
<td>

要使用的决策模型名称。

</td>
<td>

`gpt-6-luna`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.safety-identifier

</td>
<td>

最终用户的稳定标识符，发送给 OpenAI 以协助检测滥用行为。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
一旦设置了 `spring.ai.openai.decision.base-url`、`spring.ai.openai.decision.api-key` 和 `spring.ai.openai.decision.organization-id` 属性，它们的优先级将高于通用的 `spring.ai.openai` 属性。
当针对不同模型使用不同的 OpenAI 帐户时，这会非常有用。
:::

::: tip
你可以通过 `DecisionPrompt` 的[运行时选项](#decision-options)，针对单次调用更改 `spring.ai.openai.decision.model` 和 `spring.ai.openai.decision.safety-identifier` 属性。
:::

## 运行时选项 {#decision-options}

`OpenAiDecisionOptions` 保存决策调用的设置。
在启动时，模型会使用 `spring.ai.openai.decision` 属性的设置。
你可以通过在 prompt 上设置选项来覆盖单次调用的部分设置：

```java
DecisionResponse response = openAiDecisionModel.call(DecisionPrompt.builder()
    .text("My new headphones arrived yesterday, but the left side doesn't work. Can I get my money back?")
    .question("defect", YesNoQuestion.builder()
        .text("Does the customer report a defect?")
        .whenYes("Part of the item does not work as it should")
        .whenNo("The item works, and the message is about something else")
        .build())
    .question("topic", ChoiceQuestion.builder()
        .text("What is the message about?")
        .option("delivery", "Where an order is, or when it will arrive")
        .option("product", "A problem with an item the customer received")
        .option("account", "Login, address or payment details")
        .option("other", "None of the above")
        .build())
    .question("satisfaction", ScoreQuestion.of("How satisfied is the customer?", "unhappy", "neutral", "happy"))
    .options(OpenAiDecisionOptions.builder()
        .model("gpt-6-luna")
        .safetyIdentifier("user-12345")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

如果仅需更改模型，使用通用的 `DecisionOptions` 也同样生效。

在 prompt 上，你可以设置 `model`、`safetyIdentifier`、`timeout`、`customHeaders` 和 `deploymentName`。
其他设置（如 `baseUrl`、`apiKey`、`organizationId`、`maxRetries` 和 `proxy`）是在构建模型时用于配置客户端的，因此对 prompt 无效。

::: info
`deploymentName` 以及 Microsoft Foundry 和 GitHub Models 设置的存在是为了与其他 OpenAI 模型保持一致。
请查看这些平台的文档，以确认它们是否提供 Decisions API。
:::

## 支持的功能 {#_supported_features}

| 功能 | 是否支持 | 说明 |
| --- | --- | --- |
| 文本输入 | 是 |  |
| 包含图像的文本 | 是 | 仅支持图像，且仅作为内联数据，不支持托管 URL。请参阅[请求映射](#request-mapping)。 |
| 字段输入 | 是 |  |
| 对话输入 | 是 | 工具调用和工具结果作为文本发送，不发送推理内容。 |
| 概率 | 是 | 适用于所有三种类型的问题。 |
| 置信度 | 是 | 适用于选择题和评分题答案。 |
| 拒绝 | 是 | OpenAI 可以拒绝回答某个问题，但仍会回答其他问题。 |
| 响应 ID | 是 | 来自 `x-request-id` 头的请求 ID。 |

## 请求映射 {#request-mapping}

每个问题都会作为请求中 `questions` 的一个条目，并以问题的名称作为键。

| Spring AI 问题 | OpenAI 问题类型 | 说明 |
| --- | --- | --- |
| `YesNoQuestion` | `predicate` | 该 API 没有设置准则（criteria）的字段。当设置了 `whenYes` 和 `whenNo` 时，它们会作为 `Answer "yes" if: …` 和 `Answer "no" if: …` 行添加到指令中。 |
| `ChoiceQuestion` | `choice` | 每个选项都会转变为一个 choice，包含其值和描述。当选项无法覆盖所有输入情况时，OpenAI 建议提供一个回退选项（例如 `other`）。 |
| `ScoreQuestion` | `score` | 每个等级都会转变为一个 level，包含其标签和描述。 |

仅由文本构成的输入将作为字符串发送。
其他任何输入都将作为一条用户消息发送，按顺序由以下部分组成：

- 针对 `DecisionInput.content(…)`：其内容部分；
- 针对 `DecisionInput.fields(…)`：每个字段对应一个文本部分，格式为 `name: value`，Map 和 List 格式化为 JSON。包含内容部分的字段将转为一个 `name:` 文本部分，后跟这些内容部分；
- 针对 `DecisionInput.conversation(…)`：在消息角色之后，包含每条消息的各个部分。工具调用和工具结果将转换为额外的文本行，图像则在其出现的位置转换为图像部分。

推理部分不会被发送。
支持的内容部分为 `TextPart` 和 `MediaPart`，且唯一支持的媒体类型为图像。

Decisions API 仅接受内联 base64 数据 URL 形式的图像，不接受托管 URL。
请以字节数组或 `Resource` 形式提供图像，例如 `MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("photo.png")))`。
包含托管 URL 的 `Media` 将会被拒绝。

## 响应映射 {#response-mapping}

`predicate` 类型的回答会转换为 `YesNoAnswer`，`choice` 类型的回答会转换为 `ChoiceAnswer`，`score` 类型的回答会转换为 `ScoreAnswer`。
被拒绝的问题会获得一个 `RefusalAnswer`。

作出回答的模型和令牌使用情况来自响应体。
使用量包含已缓存和写入缓存的输入令牌。

Decisions API 在响应体中不返回 ID。
相反，Spring AI 会将 `x-request-id` 头中的请求 ID 记录为响应的 ID。
你可以通过 `response.getMetadata().getId()` 以及 `gen_ai.response.id` 观测键获取它。
当你就某次决策与 OpenAI 联系时，请使用该 ID。

## 可观测性 {#_observability}

Spring AI 将这些调用观测为 `decision` 操作，并将 `openai` 记录为 `gen_ai.system` 键。
请参阅[决策模型可观测性](../../../observability/index.md#_decision_model)。

## 示例控制器 {#_sample_controller}

该 starter 会创建一个可以注入到类中的 `DecisionModel` Bean。
以下是一个使用它对客户消息进行会话分流的简单 `@RestController`：

```java
@RestController
public class DecisionController {

    private final DecisionModel decisionModel;

    public DecisionController(DecisionModel decisionModel) {
        this.decisionModel = decisionModel;
    }

    @GetMapping("/ai/decision")
    public Map<String, Object> triage(@RequestParam(value = "message",
            defaultValue = "Where is my order? I ordered it two weeks ago.") String message) {
        DecisionResponse response = this.decisionModel.call(DecisionPrompt.builder()
            .text(message)
            .question("defect", YesNoQuestion.of("Does the customer report a defect?"))
            .question("topic", ChoiceQuestion.of("What is the message about?",
                    "delivery", "product", "account", "other"))
            .build());
        return Map.of("defect", response.getYesNo("defect").isYes(),
                "topic", response.getChoice("topic").getValue());
    }

}
```

## 手动配置 {#_manual_configuration}

如果不使用 Spring Boot，你可以自行配置 `OpenAiDecisionModel`。
将 `spring-ai-openai` 依赖项添加到 Maven 的 `pom.xml` 或 Gradle 的 `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

:::

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)章节，了解如何将 Spring AI BOM 添加到构建文件中。
:::

然后创建 `OpenAiDecisionModel`，并用它来对客户消息进行分类：

```java
OpenAiDecisionModel decisionModel = OpenAiDecisionModel.builder()
    .options(OpenAiDecisionOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-6-luna")
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 在底层使用官方的 `openai-java` SDK，并通过由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
你可以通过公开一个或多个 `OpenAiHttpClientBuilderCustomizer` Bean，在创建底层 `OkHttpClient` 之前拦截该构建器。
每个定制器都会接收到所有 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的同一个构建器，因此该定制会统一部署生效。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传递头信息、自定义日志记录）；
- 替换分发器 `ExecutorService`（例如，将异步 I/O 路由到虚拟线程）；
- 配置代理、SSL、主机名验证或构建器公开的连接池大小。

当存在多个定制器时，它们将按照 `@Order` / `Ordered` 的顺序应用，并在 Spring AI 自身的默认设置之后执行，因此用户代码优先。

通过 `OpenAi*Model.Builder` 手动组装模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 示例代码 {#_example_code}

`OpenAiDecisionModelIT` 测试中包含更多关于如何使用 OpenAI 决策模型的示例。