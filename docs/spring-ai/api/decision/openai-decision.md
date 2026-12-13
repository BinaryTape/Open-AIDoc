# OpenAI 决策模型

Spring AI 通过 [决策模型 (Decision Models)](./decision.md) API 支持 [OpenAI Decisions API](https://developers.openai.com/api/reference/resources/decisions/methods/create)。
决策模型从已知的可能结果集中选择一个结果（例如是或否、几个类别中的一个或等级评分中的一个级别），并告知你每个结果的可能性。

`OpenAiDecisionModel` 使用 Decisions API，这是一个与聊天补全 (chat completions) 相互独立的端点。
默认情况下，它使用 `gpt-6-luna` 模型。

## 前提条件 {#_prerequisites}

1. 创建 OpenAI 账户并获取 API 密钥。
   你可以在 [OpenAI 注册页面](https://platform.openai.com/signup)注册，并在 [API 密钥页面](https://platform.openai.com/account/api-keys)创建 API 密钥。
2. 将 Spring AI OpenAI starter 添加到你的项目中，如[自动配置](#auto-configuration)中所述。

## 自动配置 {#auto-configuration}

Spring AI 为 OpenAI 决策模型提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到你的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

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
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

如果你的应用程序不使用决策模型，请使用 `spring.ai.model.decision=none` 关闭其自动配置，如[决策属性](#decision-properties)中所述。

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

用于请求的组织（如果有）。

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

要启用它，请设置 `spring.ai.model.decision=openai`（这是默认值）。

要禁用它，请设置 `spring.ai.model.decision=none` 或除 `openai` 以外的任何值。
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

用于请求的组织（如果有）。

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

要使用的决策模型的名称。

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

最终用户的稳定标识符，发送给 OpenAI 以帮助检测滥用行为。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
设置后，`spring.ai.openai.decision.base-url`、`spring.ai.openai.decision.api-key` 和 `spring.ai.openai.decision.organization-id` 属性将优先于通用的 `spring.ai.openai` 属性。
当你针对不同模型使用不同的 OpenAI 账户时，这非常有用。
:::

::: tip
你可以通过 `DecisionPrompt` 的[运行时选项](#decision-options)来更改单次调用的 `spring.ai.openai.decision.model` 和 `spring.ai.openai.decision.safety-identifier` 属性。
:::

## 运行时选项 {#decision-options}

`OpenAiDecisionOptions` 保存决策调用的设置。
在启动时，模型使用 `spring.ai.openai.decision` 属性的设置。
你可以在 prompt 上设置选项，从而为单次调用更改其中的某些设置：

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

当你仅更改模型时，可移植的 `DecisionOptions` 同样适用。

在 prompt 上，你可以设置 `model`、`safetyIdentifier`、`timeout`、`customHeaders` 和 `deploymentName`。
其他设置（如 `baseUrl`、`apiKey`、`organizationId`、`maxRetries` 和 `proxy`）在构建模型时配置客户端，因此它们在 prompt 上无效。

::: info
`deploymentName` 以及 Microsoft Foundry 和 GitHub Models 设置的存在是为了与其他 OpenAI 模型保持一致。
请查看这些平台的文档，以确认它们是否提供 Decisions API。
:::

## 支持的功能 {#_supported_features}

| 功能 | 是否支持 | 备注 |
| --- | --- | --- |
| 文本输入 | 是 |  |
| 带图像的文本 | 是 | 仅限图像，且仅作为内联数据，不能作为托管 URL。请参阅[请求映射](#request-mapping)。 |
| 字段输入 | 是 |  |
| 对话输入 | 是 | 工具调用和工具结果作为文本发送，不包含推理过程。 |
| 概率值 | 是 | 适用于所有三种问题类型。 |
| 置信度 | 是 | 适用于选择和评分答案。 |
| 拒绝响应 | 是 | OpenAI 可以拒绝回答某个问题，但仍回答其他问题。 |
| 响应 ID | 是 | 来自 `x-request-id` 请求头的请求 ID。 |

## 请求映射 {#request-mapping}

每个问题都会成为请求中 `questions` 的一个条目，以问题的名称命名。

| Spring AI 问题 | OpenAI 问题类型 | 备注 |
| --- | --- | --- |
| `YesNoQuestion` | `predicate` | 该 API 没有用于条件的字段。设置后，`whenYes` 和 `whenNo` 会作为 `Answer "yes" if: …` 和 `Answer "no" if: …` 行添加到说明中。 |
| `ChoiceQuestion` | `choice` | 每个选项都会成为一个选择分支，包含其值和描述。当选项无法覆盖所有输入时，OpenAI 建议设置后备选项（例如 `other`）。 |
| `ScoreQuestion` | `score` | 每个级别都会成为一个等级，包含其标签和描述。 |

仅由文本组成的输入将作为字符串发送。
任何其他输入都将作为一个用户消息发送，按顺序由以下部分组成：

- 对于 `DecisionInput.content(…)`：其内容部分；
- 对于 `DecisionInput.fields(…)`：每个字段对应一个文本部分，格式为 `name: value`，Map 和 List 以 JSON 形式呈现。包含内容部分的字段将变为一个 `name:` 文本部分，后跟这些内容部分；
- 对于 `DecisionInput.conversation(…)`：每条消息在消息角色之后的部分。工具调用和工具结果将变为额外的文本行，图像将在其出现的位置变为图像部分。

推理部分不会被发送。
支持的内容部分为 `TextPart` 和 `MediaPart`，唯一受支持的媒体类型是图像。

Decisions API 仅接受内联 base64 数据 URL 形式的图像，不接受托管 URL。
以字节或 `Resource` 形式提供图像，例如 `MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("photo.png")))`。
包含托管 URL 的 `Media` 将被拒绝。

## 响应映射 {#response-mapping}

`predicate` 类型的答案会转换为 `YesNoAnswer`，`choice` 类型的答案会转换为 `ChoiceAnswer`，而 `score` 类型的答案会转换为 `ScoreAnswer`。
被拒绝的问题会获得一个 `RefusalAnswer`。

作出响应的模型和令牌使用情况来自响应体。
使用情况包括已缓存和缓存写入的输入令牌。

Decisions API 在响应体中不返回 ID。
相反，Spring AI 将 `x-request-id` 请求头中的请求 ID 记录为响应的 ID。
你可以从 `response.getMetadata().getId()` 以及 `gen_ai.response.id` 观测键中获取它。
在就某次决策联系 OpenAI 时，请使用此 ID。

## 可观测性 {#_observability}

Spring AI 将这些调用作为 `decision` 操作进行观测，并将 `openai` 作为 `gen_ai.system` 键。
请参阅[决策模型可观测性](../../observability/index.md#_decision_model)。

## 控制器示例 {#_sample_controller}

Starter 会创建一个可以注入到类中的 `DecisionModel` Bean。
以下是一个使用它对客户消息进行分类的简单 `@RestController`：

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

如果你不使用 Spring Boot，可以自行配置 `OpenAiDecisionModel`。
将 `spring-ai-openai` 依赖项添加到你的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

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
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

然后创建一个 `OpenAiDecisionModel`，并用它对客户消息进行分类：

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

Spring AI 底层使用官方的 `openai-java` SDK，并通过 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
你可以通过公开一个或多个 `OpenAiHttpClientBuilderCustomizer` Bean，在创建底层 `OkHttpClient` 之前对该 Builder 进行拦截。
每个定制器都会接收到每个 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的同一个 Builder，因此自定义设置将统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播请求头、自定义日志记录）；
- 替换调度程序 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置 Builder 公开的代理、SSL、主机名验证或连接池大小。

当存在多个定制器时，它们会按照 `@Order` / `Ordered` 的顺序在 Spring AI 自带的默认值之后应用，因此用户代码优先。

通过 `OpenAi*Model.Builder` 手动装配模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 示例代码 {#_example_code}

`OpenAiDecisionModelIT` 测试包含更多关于如何使用 OpenAI 决策模型的示例。