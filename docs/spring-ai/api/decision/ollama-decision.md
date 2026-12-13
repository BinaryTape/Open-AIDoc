# Ollama 决策模型 (Decision Models)

借助 [Ollama](https://ollama.com/)，你可以在自己的计算机上运行决策模型，并通过 [Decision Models](./decision.md) API 来使用它们。
决策模型从已知的可能结果集合中挑选出一个结果（例如“是”或“否”、少数几个类别之一或量表上的某个等级），并给出每个结果的可能性大小。

`OllamaDecisionModel` 通过 [`spring-ai-systemone`](./systemone-decision.md) 模块的 `SystemOneClient` 使用 Ollama [decision](https://docs.ollama.com/capabilities/decision) 端点 `/v1/systemone`。
该端点与聊天端点相互独立，且仅具有 `decision` 能力的模型才能使用它。

## 先决条件 {#_prerequisites}

你需要能够访问 Ollama 实例，例如：

- 在你的计算机上[下载并安装 Ollama](https://ollama.com/download)。
- [使用 Testcontainers 运行 Ollama](../testcontainers.md)。

decision 端点需要较新版本的 Ollama。
我们推荐使用 Ollama 0.40.4 或更高版本。

从 Ollama 模型库中拉取你想要使用的决策模型：

```shellscript
ollama pull d1-omni:600m
```

要检查某个模型是否支持决策功能，请运行 `ollama show <model-name>`：其功能列表中应包含 `decision`。

Spring AI 还可以在启动时自动为你拉取模型，具体请参阅[自动拉取模型](#auto-pulling-models)。

## 自动配置 {#_auto_configuration}

Spring AI 为 Ollama 决策模型提供了 Spring Boot 自动配置。
若要启用该功能，请将以下依赖项添加到 Maven 的 `pom.xml` 或 Gradle 的 `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```

:::

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)章节，了解如何将 Spring AI BOM 添加到你的构建文件中。
:::

该 starter 包含决策模型所需的 `spring-ai-systemone` 模块。
如果你的应用程序不使用决策模型，可以通过设置 `spring.ai.model.decision=none` 关闭其自动配置，具体请参阅[决策属性](#decision-properties)。

### 连接属性 {#_connection_properties}

前缀 `spring.ai.ollama` 用于配置与 Ollama 的连接属性。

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

spring.ai.ollama.base-url

</td>
<td>

Ollama 服务器的基本 URL。

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

决策模型向与聊天模型和嵌入模型相同的 Ollama 服务器发送请求。
Ollama 不需要 API 密钥，因此自动配置会为 `SystemOneClient` 提供一个占位符密钥。

以下属性用于配置 Ollama 的初始化以及[模型的自动拉取](#auto-pulling-models)。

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

spring.ai.ollama.init.pull-model-strategy

</td>
<td>

是否在启动时拉取模型，以及拉取方式。

</td>
<td>

`never`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.timeout

</td>
<td>

等待模型拉取完成的超时时间。

</td>
<td>

`5m`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.max-retries

</td>
<td>

拉取模型时的最大重试次数。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.decision.include

</td>
<td>

是否在初始化中包含决策模型。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.decision.additional-models

</td>
<td>

除通过 `spring.ai.ollama.decision.model` 设置的模型外，还需要拉取的其他决策模型。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 决策属性 {#decision-properties}

::: info
`spring.ai.model.decision` 属性用于启用和禁用决策自动配置。

若要启用，请设置 `spring.ai.model.decision=ollama`（此为默认值）。

若要禁用，请设置 `spring.ai.model.decision=none`，或除 `ollama` 之外的任意值。
:::

前缀 `spring.ai.ollama.decision` 用于配置 Ollama 决策模型。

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

启用 Ollama 决策模型。

</td>
<td>

`ollama`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.decision.model

</td>
<td>

要使用的决策模型名称。

</td>
<td>

`d1-omni:600m`

</td>
</tr>
</tbody>
</table>

::: tip
你可以通过 `DecisionPrompt` 的[运行时选项](#decision-options)为单次调用覆盖 `spring.ai.ollama.decision.model` 属性。
:::

## 运行时选项 {#decision-options}

`OllamaDecisionOptions` 包含决策调用的设置。
在启动时，模型会使用 `spring.ai.ollama.decision` 属性中的配置。
你可以在提示词 (prompt) 上设置选项，从而针对单次调用修改这些配置：

```java
DecisionResponse response = ollamaDecisionModel.call(DecisionPrompt.builder()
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
    .options(OllamaDecisionOptions.builder()
        .model("d1-omni:2b")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

由于模型名称是唯一的设置项，通用的 `DecisionOptions` 同样适用。

::: tip
小型决策模型（例如 `d1-omni:600m`）在很大程度上依赖选项的描述信息。
请像 `topic` 选项那样，根据选项所涵盖的具体场景对其进行详细描述。
:::

## 自动拉取模型 {#auto-pulling-models}

当 Ollama 实例中不存在所需模型时，Spring AI 可以自动拉取它们。
拉取策略、超时时间以及最大重试次数与[聊天模型](../chat/ollama-chat.md#auto-pulling-models)相同。

你可以在启动时拉取更多决策模型，例如在运行时需要动态选择的模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: when_missing
        decision:
          additional-models:
            - d1-omni:2b
```

若要将拉取策略仅应用于其他类型的模型，可以在初始化中排除决策模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        decision:
          include: false
```

::: danger
下载模型可能会耗费较长时间，因此我们不建议在生产环境中启用自动拉取。
建议提前手动下载所需模型。
:::

## 支持的功能 {#_supported_features}

| 功能 | 是否支持 | 说明 |
| --- | --- | --- |
| 文本输入 | 是 |  |
| 包含图像的文本 | 否 | Ollama 仅对文本做决策，输入中包含图像会导致调用失败。 |
| 字段输入 | 是 | 当字段顺序改变时模型的回答可能不同，因此请使用 `LinkedHashMap`。 |
| 对话输入 | 是 | 会发送工具调用 (tool calls) 和工具结果，但不会发送推理过程 (reasoning)。 |
| 概率 (Probabilities) | 是 | 适用于所有三种类型的问题。 |
| 置信度 (Confidence) | 是 | 适用于选择题和评分题的答案。置信度为 `0` 可能表示服务器未返回该值。 |
| 拒绝响应 (Refusals) | 否 |  |
| 响应 ID | 否 | `response.getMetadata().getId()` 为 `null`。 |

## 请求与响应映射 {#_request_and_response_mapping}

Ollama 支持 System One 协议，`OllamaDecisionModel` 映射请求和响应的方式与 System One 集成相同。
请参阅 System One 页面上的[请求映射](./systemone-decision.md#request-mapping)和[响应映射](./systemone-decision.md#response-mapping)。

## 可观测性 {#_observability}

Spring AI 将相关调用观测记录为 `decision` 操作，并将 `gen_ai.system` 键设置为 `ollama`。
请参阅[决策模型可观测性](../../observability/index.md#_decision_model)。

## 示例控制器 {#_sample_controller}

该 starter 会创建一个可以注入到类中的 `DecisionModel` Bean。
以下是一个使用它对客户消息进行会诊分流分类的简单 `@RestController`：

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

如果不使用 Spring Boot，你可以自行配置 `OllamaDecisionModel`。
将 `spring-ai-ollama` 依赖项添加到 Maven 的 `pom.xml` 或 Gradle 的 `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-ollama'
}
```

:::

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)章节，了解如何将 Spring AI BOM 添加到你的构建文件中。
:::

该模型针对同一台 Ollama 服务器需要两个客户端：

- 一个 `OllamaApi`，用于拉取模型；
- 一个 `SystemOneClient`，用于发送决策请求。

Ollama 本身不需要 API 密钥，但 `SystemOneClient` 要求必须提供一个密钥，因此可以为其提供任意非空值。

```java
OllamaApi ollamaApi = OllamaApi.builder().build();

SystemOneClient systemOneClient = SystemOneClient.builder()
    .baseUrl("http://localhost:11434")
    .apiKey("ollama")
    .build();

OllamaDecisionModel decisionModel = OllamaDecisionModel.builder()
    .ollamaApi(ollamaApi)
    .systemOneClient(systemOneClient)
    .decisionOptions(OllamaDecisionOptions.builder()
        .model("d1-omni:600m")
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

当选项中未配置模型时，该模型将默认使用 `d1-omni:600m`。

## 示例代码 {#_example_code}

`OllamaDecisionModelIT` 测试中包含更多关于如何使用 Ollama 决策模型的示例。