# Google GenAI 决策模型

Spring AI 通过 [决策模型 (Decision Models)](../../../models/decision.md) API 支持 [Gemini Decisions API](https://aistudio.google.com/docs/decisions-api)。
决策模型从已知的一组可能结果中挑选出一个结果（例如“是”或“否”、少数几个类别之一，或量表上的某个等级），并告知你每个结果的可能性。

`GoogleGenAiDecisionModel` 通过 [Google GenAI Java SDK](https://github.com/googleapis/java-genai) 使用 Decisions API，这是一个独立于内容生成的端点。
默认情况下，它使用 `gemini-decision-1` 模型。
该模型可对文本、图像、音频、视频和 PDF 文档做出决策，并且它不生成任何文本，因此仅对输入 token 计费。

::: info
Decisions API 仅由 Gemini Developer API 提供。
它无法通过 Vertex AI 使用，因此该决策模型接收 API 密钥，且没有 Vertex AI 相关设置。
:::

## 前提条件 {#_prerequisites}

1. 在 [Google AI Studio API 密钥页面](https://aistudio.google.com/app/apikey)创建 API 密钥。
2. 按照[自动配置](#auto-configuration)中的说明，将 Spring AI Google GenAI decision starter 添加到你的项目中。

## 自动配置 {#auto-configuration}

Spring AI 为 Google GenAI 决策模型提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到 Maven 的 `pom.xml` 或 Gradle 的 `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-decision</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-decision'
}
```

:::

::: tip
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到你的构建文件中。
:::

### 决策属性 {#decision-properties}

::: info
`spring.ai.model.decision` 属性用于启用和禁用决策自动配置。

要启用它，请设置 `spring.ai.model.decision=google-genai`（此为默认值）。

要禁用它，请设置 `spring.ai.model.decision=none`，或除 `google-genai` 以外的任何值。
:::

前缀 `spring.ai.google.genai.decision` 是用于配置 Google GenAI 决策模型及其连接的属性前缀。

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

spring.ai.model.decision

</td>
<td>

启用 Google GenAI 决策模型。

</td>
<td>

`google-genai`

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.api-key

</td>
<td>

Gemini Developer API 的 API 密钥。必填。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.timeout

</td>
<td>

每次请求尝试的超时时间。

</td>
<td>

`120s`

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.model

</td>
<td>

要使用的决策模型名称。

</td>
<td>

`gemini-decision-1`

</td>
</tr>
</tbody>
</table>

::: info
决策模型拥有独立的连接。
它不使用聊天模型的 `spring.ai.google.genai.api-key` 属性。
:::

::: tip
你可以通过 `DecisionPrompt` 的[运行时选项](#decision-options)，针对单次调用更改 `spring.ai.google.genai.decision.model` 属性。
:::

## 运行时选项 {#decision-options}

`GoogleGenAiDecisionOptions` 保存决策调用的设置（即模型的名称）。
在启动时，模型会使用 `spring.ai.google.genai.decision.model` 属性。
你可以通过在 prompt 上设置选项，针对单次调用进行更改：

```java
DecisionResponse response = googleGenAiDecisionModel.call(DecisionPrompt.builder()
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
    .options(GoogleGenAiDecisionOptions.builder()
        .model("gemini-decision-1")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

通用的 `DecisionOptions` 也同样适用。

## 支持的功能 {#_supported_features}

| 功能 | 支持 | 说明 |
| --- | --- | --- |
| 文本输入 | 是 |  |
| 带媒体的文本 | 是 | 图像、音频、视频和 PDF 文档，以内联数据或 URL 形式提供。参见[请求映射](#request-mapping)。 |
| 字段输入 | 是 | 作为文本发送。 |
| 对话输入 | 是 | 作为文本发送。工具调用与工具结果作为文本发送，推理内容则不发送。 |
| 概率 | 是 | 适用于所有三种类型的问题。 |
| 置信度 | 是 | 适用于选择题和打分题的回答。 |
| 拒绝 | 是 | 针对整个请求，而非单个问题。参见[被拦截的请求](#blocked-requests)。 |
| 响应 ID | 否 | API 不返回任何响应 ID。 |

## 请求映射 {#request-mapping}

每个问题都会成为请求中 `questions` 的一个条目。

| Spring AI 问题 | Gemini 问题类型 | 说明 |
| --- | --- | --- |
| `YesNoQuestion` | `noul` | `whenYes` 和 `whenNo` 作为 `true_description` 和 `false_description` 条件发送。 |
| `ChoiceQuestion` | `choice` | 每个选项都会与其描述一同发送。API 接受 2 到 255 个选项。 |
| `ScoreQuestion` | `score` | 每个等级作为一条 `label: description` 格式的文本发送，因为 API 没有为等级提供单独的描述字段。API 接受 2 到 255 个等级。 |

API 通过由最多 64 个字母、数字、下划线和连字符组成的键（key）来标识问题。
符合该格式的问题名称（例如 `is_spam`）将直接用作键。
任何其他名称（例如 `is it spam?`）将在生成的键下发送，而返回的答案将对应于你给出的名称。
模型永远不会看到这些键，因此名称不会改变答案。

仅由文本组成的输入作为字符串发送。
任何其他输入均按顺序作为内容块列表发送：

- 对于 `DecisionInput.content(…)`：其包含的内容部分；
- 对于 `DecisionInput.fields(…)`：每个字段占一行，格式为 `name: value`，其中的 Map 和 List 序列化为 JSON。包含内容部分的字段将变为 `name:` 行，紧随其后的是这些内容部分；
- 对于 `DecisionInput.conversation(…)`：每条消息的内容位于以该消息的角色开头的一行中，因为 API 不接收对话历史。工具调用和工具结果将变成额外的行，媒体则在其出现的位置变为一个块。

推理部分不会被发送。
支持的内容部分为 `TextPart` 和 `MediaPart`。

`Media` 会根据其 MIME 类型转换为 `image`、`audio`、`video` 或 `document` 块。
唯一受支持的文档类型是 `application/pdf`。
包含字节的 `Media` 将以内联形式作为 base64 数据发送。
包含 URL 的 `Media` 作为引用发送，API 接受 Gemini Files API 的 URI 以及公开或带签名的 HTTPS URL。

```java
Media invoice = new Media(Media.Format.DOC_PDF, new ClassPathResource("invoice.pdf"));

DecisionResponse response = decisionModel.call(
        DecisionInput.content(TextPart.of("An invoice from a supplier: "), MediaPart.of(invoice)),
        Map.of("overdue", YesNoQuestion.of("Is the invoice past its due date?")));
```

## 响应映射 {#response-mapping}

`noul` 答案映射为 `YesNoAnswer`，`choice` 答案映射为 `ChoiceAnswer`，`score` 答案映射为 `ScoreAnswer`。

API 会按选项名称排序报告选项的概率。
Spring AI 则会按照你声明选项时的顺序将它们返回。

token 使用量来自响应体。
API 不生成任何文本，因此输出 token 始终为零。
API 不返回响应 ID 和模型名称，因此元数据中没有 ID，且其模型名称即为请求时指定的模型。

### 被拦截的请求 {#blocked-requests}

API 的安全过滤器会将请求整体拦截。
被拦截的请求不会导致调用失败。
相反，prompt 中的每个问题都会收到一个 `RefusalAnswer`，且 `getReason()` 会返回 API 给出的原因，例如 `safety: Request blocked due to safety violations`。

```java
if (response.isRefused("defect")) {
    String reason = response.getAnswer("defect", RefusalAnswer.class).getReason();
}
```

API 的任何其他错误都会被抛出。
超时、速率限制或服务器错误将作为 `TransientAiException` 抛出。
任何其他错误（例如无效请求）将作为 `NonTransientAiException` 抛出，并附带 API 的错误消息。
由于连接失败或超过超时时间而未收到答案的请求，也会作为 `TransientAiException` 抛出。

## 超时与重试 {#_timeouts_and_retries}

每次请求尝试的超时时间默认均为 120 秒。
你可以通过 `spring.ai.google.genai.decision.timeout` 属性或连接详情中的 `timeout` 来更改它。
在此时间内未收到响应的尝试将会失败，并且不会再次重试。

`GoogleGenAiDecisionModel` 本身不会进行重试。
Google GenAI SDK 的客户端会对 API 返回超时、速率限制或服务器错误的请求进行重试，默认最多重试 5 次。
要更改此行为，请按照[手动配置](#manual-configuration)中的说明自行构建客户端，并设置其 `HttpOptions` 的 `retryOptions`。

## 可观测性 {#_observability}

Spring AI 将这些调用作为 `decision` 操作进行观测，并将 `google_genai` 作为 `gen_ai.system` 键。
参见[决策模型可观测性](../../../observability/index.md#_decision_model)。

## 示例控制器 {#_sample_controller}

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

## 手动配置 {#manual-configuration}

如果你不使用 Spring Boot，可以自行配置 `GoogleGenAiDecisionModel`。
将 `spring-ai-google-genai-decision` 依赖项添加到 Maven 的 `pom.xml` 或 Gradle 的 `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-decision</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-decision'
}
```

:::

::: tip
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到你的构建文件中。
:::

然后创建一个 `GoogleGenAiDecisionModel`，并使用它对客户消息进行分类：

```java
GoogleGenAiDecisionModel decisionModel = GoogleGenAiDecisionModel.builder()
    .connectionDetails(GoogleGenAiDecisionConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

若要进一步控制连接（例如其重试机制或代理），请为连接详情提供一个自行构建的 Google GenAI SDK 客户端。
SDK 不会在此类客户端上设置超时，因此请自行设置一个：

```java
Client client = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .httpOptions(HttpOptions.builder()
        .timeout(30_000)
        .retryOptions(HttpRetryOptions.builder().attempts(2).build())
        .build())
    .build();

GoogleGenAiDecisionModel decisionModel = GoogleGenAiDecisionModel.builder()
    .connectionDetails(GoogleGenAiDecisionConnectionDetails.builder().client(client).build())
    .build();
```

无论客户端在其他调用中使用何种版本，决策模型都会请求 API 的 `v1beta` 版本。
你可以通过连接详情中的 `apiVersion` 对其进行更改。

在 Spring Boot 中，自定义的 `GoogleGenAiDecisionConnectionDetails` Bean 将替换自动配置的连接。

## 示例代码 {#_example_code}

`GoogleGenAiDecisionModelIT` 测试包含更多关于如何使用 Google GenAI 决策模型的示例。