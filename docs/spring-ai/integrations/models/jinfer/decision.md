# Quixotic AI 决策模型

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) 是来自 [Quixotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
它通过 [Decision Models](../../../models/decision.md) API 在应用程序的 JVM 内部运行 GGUF 决策模型，无需 API 密钥或外部服务。
决策模型会从一组已知的可能结果中选择一个（例如是或否、几个类别之一、或某一评分等级），并告知每个结果的可能性大小。

`JinferDecisionModel` 在模型的一次前向传播中回答调用中的所有问题，无需生成文本。

::: info
jinfer Spring AI 集成是由 Quixotic AI 项目维护的外部模块，不属于 Spring AI 仓库。
其构件发布到 Maven Central 的 `com.qxotic` 组下。
有关最新详细信息，请参阅 [jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)。
:::

## 前提条件 {#_prerequisites}

- 与 [Quixotic AI Chat](./chat.md#_prerequisites) 相同的 Java 25、JVM 标志以及 Spring Boot 要求。
- 类路径上的决策模型系列：

  <table>
  <tbody>
  <tr>
  <td>

  模型

  </td>
  <td>

  输入

  </td>
  <td>

  构件

  </td>
  </tr>
  <tr>
  <td>

  [Liquid AI d1](https://huggingface.co/LiquidAI/d1-2B-GGUF)

  </td>
  <td>

  文本、图像和视频

  </td>
  <td>

  `jinfer-lfm3`

  </td>
  </tr>
  <tr>
  <td>

  [Liquid AI d1-Omni](https://huggingface.co/LiquidAI/d1-Omni-2B-GGUF)

  </td>
  <td>

  文本、图像、视频和音频

  </td>
  <td>

  `jinfer-lfm3`

  </td>
  </tr>
  <tr>
  <td>

  [vLLM Semantic Router d3](https://huggingface.co/ggml-org/vllm-d3-mini-GGUF)（edge、lite、nano 和 mini）

  </td>
  <td>

  文本和图像

  </td>
  <td>

  `jinfer-qwen35`

  </td>
  </tr>
  </tbody>
  </table>

模型可以配置为本地 `.gguf` 路径，或配置为[模型引用](./chat.md#_model_references)，例如 `LiquidAI/d1-2B-GGUF:Q8_0`。
模型引用会在应用程序启动时或自行构建模型时下载，并进行缓存。
无需 API 密钥或外部服务。

## 自动配置 {#_auto_configuration}

添加 jinfer Spring Boot starter 以及决策模型系列。
按照 [Quixotic AI Chat](./chat.md#_auto_configuration) 中所示导入两个 BOM。

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-lfm3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-lfm3'
}
```

:::

### 决策属性 {#decision-properties}

::: info
`spring.ai.model.decision` 属性用于启用和禁用决策自动配置。

若要启用，请设置 `spring.ai.model.decision=jinfer`。
与嵌入类似，仅设置 `spring.ai.jinfer.decision.model` 并不会启用它。

若要禁用，请保持未设置 `spring.ai.model.decision`，或将其设置为任何其他值，例如 `none`。
:::

前缀 `spring.ai.jinfer.decision` 是用于配置 jinfer 决策模型的属性前缀。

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

启用 jinfer 决策模型。将其设置为 `jinfer`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.model

</td>
<td>

**必需。** 决策模型的本地 GGUF 路径或模型引用。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.companions.media

</td>
<td>

模型的模态投影器（`mmproj`），以路径或模型引用形式提供。图像、视频和音频输入时必需。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.context-capacity

</td>
<td>

输入与其问题总和的上限（以 token 计），其中每行媒体嵌入计为一个 token。`0` 表示使用 4096，若模型的最大上下文长度小于该值则取较小者。`-1` 表示使用模型的最大上下文长度。高于模型最大值的值将在启动时失败。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.independent

</td>
<td>

回答调用中的每个问题，就如同单独提问一样。参见[单次调用中的多个问题](#independent-questions)。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

针对 Liquid AI d1 的配置（包含用于图像和视频输入的投影器）如下所示：

```yaml
spring:
  ai:
    model:
      decision: jinfer
    jinfer:
      decision:
        model: LiquidAI/d1-2B-GGUF:Q8_0
        companions:
          media: LiquidAI/d1-2B-GGUF/mmproj-d1-2B-F16.gguf
```

自动配置会创建一个 `JinferDecisionModel` bean，除非应用程序定义了自己的 `DecisionModel` bean。
Spring 会在应用程序关闭时关闭该 bean，从而释放模型权重。
若要更改视频帧的采样方式，请声明一个 `VideoSampler` bean。

## 运行时选项 {#_runtime_options}

`JinferDecisionModel` 没有 options 类。
模型、上下文容量以及 `independent` 设置在构建模型时即已固定。

可接受通用的 `DecisionOptions`，但若指定的 `model` 选项与已加载的模型不同，则会因 `UnsupportedOperationException` 抛出失败，因为每个 `JinferDecisionModel` 都绑定到一个 GGUF 文件。
已加载模型的名称为其文件名，例如 `d1-2B-Q8_0.gguf`。

## 单次调用中的多个问题 {#independent-questions}

默认情况下，调用的问题处理方式与模型训练处理多个问题的方式一致。
d1 和 d1-Omni 为一次调用中的所有问题仅读取一次输入，这比每个问题单独调用一次要快数倍。
作为权衡，各个问题之间不是相互隔离的，因此某个答案可能会受到调用中其他问题的影响而发生偏移。

设置 `spring.ai.jinfer.decision.independent=true`，或在构建器上调用 `independent(true)`，即可让模型像单独提问一样分别回答每个问题。
d3 未经过联合读取多个问题的训练，因此无论如何它都会单独回答每个问题。

## 支持的功能 {#_supported_features}

| 功能 | 支持情况 | 备注 |
| --- | --- | --- |
| 文本输入 | 是 |  |
| 带媒体的文本 | 是 | d1 读取图像和视频，d1-Omni 还可读取音频，d3 读取图像。必须配置 `media` 伴随文件。以本地文件形式提供视频，并在 `new Media(mimeType, uri)` 中使用 `file:` URI：内联视频字节和远程 URL 均会失败。视频帧使用 `ffmpeg` 进行采样，必须位于 `PATH` 中。 |
| 字段输入 | 是 | 字段作为 JSON 发送到模型（即 d1 训练时使用的格式），因此请使用 `LinkedHashMap` 保持其顺序。包含内容部分的字段将作为其文本发送，并且其媒体将添加到输入中。仅包含媒体的字段将作为其媒体种类（例如 `image`）发送。 |
| 对话输入 | 是 | 对话作为 `{"messages": […]}` 抄本发送，方式与 System One 集成发送一致。工具调用和工具结果会被发送，推理过程则不会。包含媒体的消息会失败并抛出 `UnsupportedOperationException`，因此请改用 `content(…)` 传递媒体。 |
| 概率 | 是 | 适用于所有三种类型的问题。 |
| 置信度 | 是 | 适用于选择和评分回答：最可能选项或等级的概率。 |
| 拒绝 | 否 |  |
| 响应 ID | 否 | `response.getMetadata().getId()` 为 `null`。 |
| 模型名称 | 是 | 已加载 GGUF 的文件名，对于从你的代码加载的权重构建的模型则为 `null`。 |
| Token 用量 | 是 | 输入 token 是调用读取的 token，其中每行媒体嵌入计为一个 token。决策不会生成文本，因此输出 token 为 `0`。 |

`ChoiceAnswer` 会选择最可能的选项；当多个选项概率相同时，选择列出的第一个选项。
`ScoreAnswer` 的 `getValue()` 是期望等级，即按概率加权的平均等级。

例如，询问有关客户随消息发送的照片：

```java
Media photo = new Media(MimeTypeUtils.IMAGE_JPEG, new FileSystemResource("parcel.jpg"));

DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
    .content(TextPart.of("The parcel arrived like this. Can I get a refund?"),
            MediaPart.of(photo))
    .question("damaged", YesNoQuestion.of("Is the parcel damaged?"))
    .build());
```

## 可观测性 {#_observability}

Spring AI 将调用观测为 `decision` 操作，其中以 `jinfer` 作为 `gen_ai.system` 键，已加载 GGUF 的文件名作为 `gen_ai.request.model` 键。
自动配置使用应用程序的 `ObservationRegistry` 以及可选的 `DecisionModelObservationConvention` bean。
自行构建模型时，请通过构建器上的 `observationRegistry(…)` 和 `observationConvention(…)` 进行传递。
请参阅[决策模型可观测性](../../../observability/index.md#_decision_model)。

## 并发与资源 {#_concurrency_and_resources}

`JinferDecisionModel` 一次处理一个调用：并发调用会在公平队列中等待。
对于并行调用，请构建多个实例。
若要在它们之间共享权重，可使用 `Models.loadDecisionModel(path, arena, companions)` 将模型一次性加载到由你的代码管理的 arena 中，并使用 `model(loaded)` 构建各个实例。
在关闭 arena 之前，请先关闭这些实例。

`close()` 会等待进行中的调用完成，然后释放模型状态以及该实例加载的权重。
后续调用将失败并抛出 `IllegalStateException`。

## 示例控制器 {#_sample_controller}

该 starter 创建一个可以注入到类中的 `DecisionModel` bean。
以下是使用它对客户消息进行分类的简单 `@RestController`：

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

若要在不使用 Spring Boot 自动配置的情况下使用 jinfer，请将 starter 替换为 `com.qxotic:jinfer-spring-ai`，并保留 BOM 和模型系列：

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-lfm3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai'
    implementation 'com.qxotic:jinfer-lfm3'
}
```

:::

然后构建模型：

```java
try (var decisionModel = JinferDecisionModel.builder()
        // or .modelPath(Path.of("d1-2B-Q8_0.gguf"))
        .model("LiquidAI/d1-2B-GGUF:Q8_0")
        // the projector, for images and video
        .companion("media", "LiquidAI/d1-2B-GGUF/mmproj-d1-2B-F16.gguf")
        .build()) {

    DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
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
        .build());

    boolean defect = response.getYesNo("defect").isYes();
    String topic = response.getChoice("topic").getValue();
    int satisfaction = response.getScore("satisfaction").getNearestLevel();
}
```

当自行构建模型时，应用程序拥有该模型：请使用 try-with-resources 或在关闭时将其关闭。
通过 `companionPath(capability, path)` 配置本地伴随文件。

## 相关页面 {#_related_pages}

- [Quixotic AI 聊天](./chat.md)
- [Quixotic AI 嵌入与重排](./embeddings.md)
- [决策模型 API](../../../models/decision.md)