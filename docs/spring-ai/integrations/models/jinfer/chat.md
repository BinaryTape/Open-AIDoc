# Quixotic AI Chat

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)（“JVM 推理”）是来自 [Quixotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
它在应用程序的 JVM 内部运行 GGUF 模型。
它不使用单独的推理服务器、Docker 容器、Python 运行时、ONNX 运行时或 HTTP 调用。
模型只需从 Hugging Face 或其他托管服务下载一次，并缓存在本地。
在此之后，推理将完全在您的计算机上运行。

Spring AI 应用程序通过 `JinferChatModel` 使用 jinfer，该类实现了 Spring AI 的 `ChatModel` 和 `StreamingChatModel` 接口。

::: info
jinfer 与 Spring AI 的集成是由 Quixotic AI 项目维护的外部模块，不属于 Spring AI 仓库的一部分。
其构件发布在 Maven Central 的 `com.qxotic` 分组下。
有关最新详情，请参阅 [jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)。
:::

## 前提条件 {#_prerequisites}

- **Java 25 或更高版本。** jinfer 使用了外部函数与内存 API（Foreign Function &amp; Memory API）以及处于孵化阶段的 Vector API。
- **JVM 标志。** 运行 jinfer 的每个 JVM 都需要以下选项：

  ```text
  --add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED
  ```

- **Spring Boot 4.2 与 Spring AI 2.1。** jinfer `0.4.0` 基于 Spring Boot `4.2.0` 与 Spring AI `2.1.0` 构建和测试。

无需 API 密钥或外部服务。

### 支持的模型系列 {#_supported_model_families}

jinfer 支持加载 GGUF 检查点。
每种模型架构都是一个独立的构件，而 `jinfer-models-all` 打包了所有这些构件。
这些构件仅包含架构代码，不包含模型权重。

<table>
<tbody>
<tr>
<td>

系列

</td>
<td>

能力

</td>
<td>

构件

</td>
</tr>
<tr>
<td>

Google Gemma 4

</td>
<td>

对话、视觉（图像与视频）、音频、投机解码 (MTP)

</td>
<td>

`jinfer-gemma4`

</td>
</tr>
<tr>
<td>

Liquid AI LFM 2.5

</td>
<td>

对话、视觉、嵌入、重排序

</td>
<td>

`jinfer-lfm2`

</td>
</tr>
<tr>
<td>

Liquid AI LFM3

</td>
<td>

对话 (LFM3)；视觉 (LFM3-VL)；视觉、音频输入与语音回复 (LFM3-Omni)

</td>
<td>

`jinfer-lfm3`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3.5+

</td>
<td>

对话、视觉、投机解码 (MTP)

</td>
<td>

`jinfer-qwen35`

</td>
</tr>
<tr>
<td>

PrismML Ternary Bonsai 2

</td>
<td>

对话、视觉，支持 2 位与三元权重（`Q2_0`、`PQ2_0`、`PTQ1_0`）

</td>
<td>

`jinfer-qwen35`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3

</td>
<td>

嵌入、重排序

</td>
<td>

`jinfer-qwen3`

</td>
</tr>
<tr>
<td>

Google EmbeddingGemma 2

</td>
<td>

文本、图像、音频与视频的嵌入

</td>
<td>

`jinfer-gemma-embedding2`

</td>
</tr>
<tr>
<td>

Liquid AI d1、vLLM Semantic Router d3

</td>
<td>

决策

</td>
<td>

`jinfer-lfm3` (d1)、`jinfer-qwen35` (d3)

</td>
</tr>
<tr>
<td>

OpenAI gpt-oss

</td>
<td>

对话

</td>
<td>

`jinfer-gptoss`

</td>
</tr>
<tr>
<td>

Meta Llama 3+、IBM Granite 4.1+、Mistral Ministral 3、Hugging Face SmolLM3、OpenBMB MiniCPM5

</td>
<td>

对话

</td>
<td>

`jinfer-llama`

</td>
</tr>
<tr>
<td>

NVIDIA Nemotron-H

</td>
<td>

对话

</td>
<td>

`jinfer-nemotronh`

</td>
</tr>
<tr>
<td>

Poolside Laguna XS 2.1

</td>
<td>

对话

</td>
<td>

`jinfer-laguna`

</td>
</tr>
<tr>
<td>

JetBrains Mellum 2

</td>
<td>

对话

</td>
<td>

`jinfer-mellum`

</td>
</tr>
<tr>
<td>

inclusionAI Ling 3

</td>
<td>

对话

</td>
<td>

`jinfer-bailingmoe3`

</td>
</tr>
</tbody>
</table>

支持的量化包括 `Q4_0`、`Q4_1`、`Q5_0`、`Q5_1`、`Q4_K`、`Q5_K`、`Q6_K`、`Q8_0`、`MXFP4`、`NVFP4`、`Q1_0`、`Q2_0`、`PQ2_0`、`PTQ1_0`、`TQ1_0` 和 `TQ2_0`，以及稠密格式 `F32`、`F16` 和 `BF16`。
jinfer 推荐使用 `Q8_0`，以在质量与速度之间取得平衡。

### 模型引用 {#_model_references}

模型可以通过本地 `.gguf` 路径或模型引用进行配置：

```text
[host/]owner/repository[@revision][/path][:quant]
```

例如：

- `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0` 从 Hugging Face 仓库中选择 `Q8_0` 文件。
- `unsloth/gemma-4-E2B-it-GGUF/mmproj-F32.gguf` 选择仓库中的一个特定文件。
- `modelscope.cn/Qwen/Qwen3-0.6B-GGUF:Q8_0` 从其他托管服务中选择文件。

应用程序上下文启动时，会解析远程引用，并在尚未缓存时进行下载。
因此，模型名称中的拼写错误会在启动时引发 `ModelNotFoundException`（属于 `IllegalArgumentException`）而失败，而不是在第一次请求时。
来自 Hugging Face 的模型存储在共享的 Hugging Face 缓存（`$HF_HUB_CACHE`、`$HF_HOME/hub`、`$XDG_CACHE_HOME/huggingface/hub` 或 `~/.cache/huggingface/hub`）中，因此 llama.cpp 与 `hf` CLI 可以看到相同的文件。
其他模型则缓存在 `~/Library/Caches/jinfer`（macOS）、`$XDG_CACHE_HOME/jinfer` 或 `~/.cache/jinfer`（Linux）或 `%LOCALAPPDATA%\jinfer`（Windows）中。

<table>
<tbody>
<tr>
<td>

环境变量

</td>
<td>

描述

</td>
</tr>
<tr>
<td>

`JINFER_MODELS`

</td>
<td>

覆盖模型缓存目录。所有下载（包括来自 Hugging Face 的下载）随后都将保存到该目录下。

</td>
</tr>
<tr>
<td>

`JINFER_OFFLINE=1`

</td>
<td>

仅使用已缓存的模型，从不进行下载。

</td>
</tr>
<tr>
<td>

`HF_TOKEN`

</td>
<td>

受限访问或私有 Hugging Face 仓库的令牌。

</td>
</tr>
</tbody>
</table>

## 自动配置 {#_auto_configuration}

jinfer Spring Boot starter 为对话、嵌入、重排序、决策、文本转语音及转录模型提供自动配置。
导入 Spring AI 与 jinfer 的 BOM，然后添加该 starter 以及至少一个模型系列：

::: code-group

```xml [Maven]
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.1.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
        <dependency>
            <groupId>com.qxotic</groupId>
            <artifactId>jinfer-bom</artifactId>
            <version>0.4.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
    </dependency>
    <!-- 或单个系列，例如 jinfer-lfm2、jinfer-qwen35、jinfer-gemma4 -->
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-models-all</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.1.0')
    implementation platform('com.qxotic:jinfer-bom:0.4.0')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-models-all'
}
```

:::

该 starter 还引入了 `spring-ai-client-chat`、`spring-ai-rag`，以及针对 `ChatClient.Builder`、工具调用和[会话内存](../../../memory/session/index.md)的自动配置。
`SessionService` 默认使用内存型 `SessionRepository`，除非应用程序定义了其他实现（如 JDBC 仓库）。

::: tip
对于从 [start.spring.io](https://start.spring.io) 生成的 Spring Boot 项目，请选择 Java 25 和 Spring Boot 4.2，且不要添加 Spring AI 模型 starter。
jinfer 未列在该网站中，因此你需要手动添加上述依赖项。
:::

### 可选的矩阵乘法后端 {#_optional_matrix_multiplication_backends}

两个可选的运行时构件可加速推理：

- `jam-native` 提供经手动调优的原生 SIMD 内核。
- `jam-vector` 提供基于 Vector API 的纯 Java 实现。

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jam-native</artifactId>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jam-vector</artifactId>
    <scope>runtime</scope>
</dependency>
```

当两者同时存在时，jinfer 优先使用原生后端，并回退到 Vector API 后端。
若两者均未提供，则使用其内置内核。

### JVM 选项 {#_jvm_options}

将 jinfer 的 JVM 标志传递给 `spring-boot:run`。
同时禁用优化启动（optimized launch），因为它会限制 JIT 编译器，从而显著降低推理速度：

```xml
<plugin>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-maven-plugin</artifactId>
    <configuration>
        <optimizedLaunch>false</optimizedLaunch>
        <jvmArguments>--add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED</jvmArguments>
    </configuration>
</plugin>
```

将相同的标志传递给 `java -jar`、用于测试的 `maven-surefire-plugin` `<argLine>` 以及 IDE 的运行配置。

### 对话属性 {#_chat_properties}

::: info
在以下两种情况下都会启用对话自动配置：

- 设置了 `spring.ai.model.chat=jinfer`。此时若缺少 `spring.ai.jinfer.chat.model`，将被报告为启动错误。
- 完全未设置 `spring.ai.model.chat`，且设置了 `spring.ai.jinfer.chat.model`。

要禁用它，请将 `spring.ai.model.chat` 设置为任何其他值，例如 `none`。
:::

前缀 `spring.ai.jinfer.chat` 是 jinfer 对话模型的属性前缀。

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

spring.ai.model.chat

</td>
<td>

选择对话提供者。请将其设置为 `jinfer`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.model

</td>
<td>

**必填。** 本地 GGUF 路径或模型引用，例如 `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`。不支持 URL：请先下载文件并配置其本地路径。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.companions.&lt;capability&gt;

</td>
<td>

某项能力的辅助文件，以路径或模型引用形式给出。多模态投影器（`mmproj`）请使用 `media`，草稿头（draft head）请使用 `speculation`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.context-capacity

</td>
<td>

对话上下文的上限，以 token 计。`0` 选择默认值，`-1` 选择模型的最大上下文长度。高于模型最大限制的值将在启动时报错失败。

</td>
<td>

`0`（4096，或者在模型最大长度更小时采用模型最大长度）

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.retained-sessions

</td>
<td>

保留在内存中的已完成对话状态数量。扩展其中某个状态的后续请求将复用其状态，而无需重新处理整个历史记录。`0` 表示不保留。

</td>
<td>

`1`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.prompt-cache

</td>
<td>

在启动时以只读方式加载的提示词缓存文件（`.jkv`）路径。请参阅[提示词缓存](#prompt-caching)。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.temperature

</td>
<td>

采样温度。`0` 表示贪婪解码（greedy decoding）。

</td>
<td>

模型的推荐值，否则为 `0.8`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-p

</td>
<td>

核采样概率质量，取值范围在 `(0, 1]` 之间。

</td>
<td>

模型的推荐值，否则为 `0.95`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-k

</td>
<td>

Top-k 截断值。`0` 表示禁用。

</td>
<td>

模型的推荐值，否则为 `40`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.min-p

</td>
<td>

相对于最可能 token 的最小 token 概率，取值范围在 `[0, 1]` 之间。

</td>
<td>

模型的推荐值，否则为 `0.05`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.max-tokens

</td>
<td>

生成的最大补全 token 数量。未设置时，回复仅受上下文限制。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.seed

</td>
<td>

采样随机种子。设置它可使采样具有可复现性。

</td>
<td>

每个请求生成一个新的随机种子

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.thinking

</td>
<td>

开启或关闭模型的推理功能。不支持推理的模板会忽略此选项。始终进行推理的模型会拒绝 `false` 设置。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.max-reasoning-tokens

</td>
<td>

用于推理的最大 token 数量。`-1` 表示解除限制。

</td>
<td>

模型系列的策略

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.reasoning-cutoff-message

</td>
<td>

达到推理限制时插入的文本，以模型自身口吻表述。

</td>
<td>

分段符（A paragraph break）

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.timeout

</td>
<td>

单次生成的实际流逝时间限制，例如 `30s`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.output-modalities

</td>
<td>

回复的构成模态。`text,audio` 使具有语音功能的模型以带有转录文本的语音进行回复，而 `audio` 使其仅回复语音而不带转录。允许 `audio` 会关闭推理。请参阅[语音回复](#spoken-replies)。

</td>
<td>

仅文本

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.speculation-depth

</td>
<td>

投机解码中每个验证步骤的草稿 token 数量，范围为 `0` 到 `8`。`0` 表示禁用。它仅对带有草稿头的模型生效：配置了 `speculation` 伴随文件的 Gemma 4，或内置 MTP 头的 Qwen 3.5 GGUF。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

::: tip
所有以 `spring.ai.jinfer.chat` 为前缀的生成属性（如采样属性、`max-tokens`、`thinking`、`timeout` 和 `output-modalities`）都可以在运行时通过向 `Prompt` 调用添加特定于请求的[运行时选项](#chat-options)来覆盖。
:::

最小配置如下所示：

```yaml
spring:
  ai:
    model:
      chat: jinfer
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0
        context-capacity: 8192
        max-tokens: 512
```

Spring 会创建 `JinferChatModel` bean 并在应用程序关闭时将其关闭，从而释放模型权重。

## 运行时选项 {#chat-options}

`JinferChatOptions` 类保存请求的生成选项。
启动时，从 `spring.ai.jinfer.chat` 属性构建的选项将成为默认值。
随请求传入的选项会覆盖它们。

<table>
<tbody>
<tr>
<td>

选项

</td>
<td>

描述

</td>
</tr>
<tr>
<td>

`temperature`、`topP`、`topK`、`maxTokens`、`stopSequences`

</td>
<td>

标准的 Spring AI `ChatOptions`。

</td>
</tr>
<tr>
<td>

`toolCallbacks`、`toolContext`

</td>
<td>

标准的 Spring AI 工具调用选项。

</td>
</tr>
<tr>
<td>

`seed`

</td>
<td>

采样种子。

</td>
</tr>
<tr>
<td>

`minP`

</td>
<td>

Min-p 截断值。

</td>
</tr>
<tr>
<td>

`thinking`

</td>
<td>

开启或关闭推理。

</td>
</tr>
<tr>
<td>

`maxReasoningTokens`

</td>
<td>

最大推理 token 数量。`-1` 表示解除限制。

</td>
</tr>
<tr>
<td>

`reasoningCutoffMessage`

</td>
<td>

达到推理限制时插入的文本。

</td>
</tr>
<tr>
<td>

`timeout`

</td>
<td>

生成时间限制。

</td>
</tr>
<tr>
<td>

`outputSchema`

</td>
<td>

回复必须遵循的 JSON 模式（JSON schema）。jinfer 在采样 token 时强制执行此规则。请参阅[结构化输出](#structured-output)。

</td>
</tr>
<tr>
<td>

`grammar`

</td>
<td>

回复必须遵循的原始 [GBNF 语法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)。不能与 `outputSchema` 结合使用。

</td>
</tr>
<tr>
<td>

`outputModalities`

</td>
<td>

回复可能包含的模态，表现形式为 `Modality.TEXT` 和 `Modality.AUDIO`。请参阅[语音回复](#spoken-replies)。

</td>
</tr>
</tbody>
</table>

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates.",
        JinferChatOptions.builder()
            .temperature(0.4)
            .maxTokens(256)
            .seed(42L)
            .build()));
```

某些选项会被拒绝而不是被静默忽略：

- 不支持 `frequencyPenalty` 和 `presencePenalty`。
- 每个请求中与已加载模型不同的 `model` 会导致失败。每个 `JinferChatModel` 实例都绑定到一个 GGUF 文件。
- 超出范围的采样值会失败并返回指出该选项名称的消息。

## 工具调用 {#_tool_calling}

`JinferChatModel` 支持工具调用，包括阻塞式和流式。
模型发起工具调用请求，Spring AI 的 `ToolCallingAdvisor` 执行它们并将结果发送回模型。
jinfer 已通过 Spring AI 可复用工具调用顾问测试套件的验证。

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a city")
    String weather(@ToolParam(description = "City name, for example Paris") String city) {
        return "18C, sunny in " + city;
    }
}

String answer = ChatClient.create(chatModel)
    .prompt("What's the weather in Paris?")
    .tools(new WeatherTools())
    .call()
    .content();
```

请求中的每个工具必须具有唯一名称，且每个工具结果必须严格对应对话中先前的某一次工具调用。
当您截断对话历史时，请将工具调用及其结果保留在一起。

::: tip
小型模型在工具调用可靠性方面差异很大。
在多步工具循环中，`LiquidAI/LFM2.5-8B-A1B-GGUF:Q8_0`（包含约 10 亿激活参数的混合专家模型）表现良好。
将 temperature 设置为 `0.0` 可使循环更具可重复性。
:::

对于大多数应用程序，建议按照[工具调用](../../../tools/index.md)中所述，将 `ChatClient` 与自动注册的 `ToolCallingAdvisor` 配合使用。
若要自行驱动循环，请参阅 [ChatModel 工具调用](../../../tools/chatmodel.md)。

## 结构化输出 {#structured-output}

`JinferChatOptions` 实现了 `StructuredOutputChatOptions`，因此 jinfer 支持[原生结构化输出](../../../structured-output/native.md)。
jinfer 将 JSON 模式编译为语法规则，并在采样期间屏蔽所有会破坏该规则的 token。
因此，除非 token 限制、超时或取消提前终止了回复，否则输出始终能够成功解析并完全匹配该模式。
如果模式使用了语法无法强制执行的约束，例如对 `number` 的范围限制（支持对 `integer` 的范围限制）、`pattern`、`allOf`、`uniqueItems` 或除 `false` 以外的 `additionalProperties`，则会直接拒绝并返回包含该关键字名称的错误消息。

```java
record Incident(String severity, String summary, boolean pageOnCall) {}

Incident incident = ChatClient.create(chatModel)
    .prompt("""
        Extract this incident as a JSON object with severity (low, medium or high),
        summary (one short sentence) and pageOnCall (a boolean).
        Checkout has returned HTTP 503 for ten minutes. Page the on-call engineer.
        """)
    .call()
    .entity(Incident.class, ChatClient.EntityParamSpec::useProviderStructuredOutput);
```

::: info
jinfer 不会在提示词中重复包含模式。
使用 `useProviderStructuredOutput` 时，请自行描述任务和预期的字段。
若不使用 `useProviderStructuredOutput`，Spring AI 默认的 `BeanOutputConverter` 会转而向提示词中添加格式说明，且输出不受语法约束。
:::

要将回复约束为任意结构而不是 JSON 模式，可以传递 GBNF 语法：

```java
String grammar = """
    root ::= "yes" | "no"
    """;

String answer = ChatClient.create(chatModel)
    .prompt("Is Paris the capital of France? Answer yes or no.")
    .options(JinferChatOptions.builder().grammar(grammar))
    .call()
    .content();
```

## 推理 (Thinking) {#_reasoning_thinking}

对于在回答前进行推理的模型（如 Qwen 3.5、gpt-oss 和 Nemotron-H），jinfer 将推理内容与回答内容分开：

- 推理内容是 `AssistantMessage` 的一个 `ReasoningPart`，位于文本和工具调用之前，可通过 `getReasoning()` 获取。
  `getText()` 仅返回回答。
  当该消息作为对话历史发回时，推理内容会再次被包含在内。
- 在流式传输中，推理内容作为独立的 `ReasoningPart` 块到达，与文本块分离，因此 `ChatClient` 和 `MessageAggregator` 不会将其混入正文内容中。
- 原生使用情况会报告有多少补全 token 用于推理。
  请参阅[使用情况与响应元数据](#usage-metadata)。

```java
ChatResponse response = chatModel.call(new Prompt("How many r's are in strawberry?",
    JinferChatOptions.builder().maxReasoningTokens(512).build()));

AssistantMessage message = response.getResult().getOutput();
String reasoning = message.getReasoning().stream()
    .map(ReasoningPart::text)
    .collect(Collectors.joining());
String answer = message.getText();
```

使用 `thinking(false)` 可以针对支持该功能的模板关闭推理；使用 `maxReasoningTokens` 可以对始终进行推理的模型限制推理 token 数。

`ChatClient.stream().content()` 仅返回回答文本。
若要在流式传输时展示推理过程，可从每个数据块中读取 `getReasoning()`：

```java
Flux<String> reasoning = chatClient.prompt("How many r's are in strawberry?")
    .stream()
    .chatResponse()
    .filter(r -> r.getResult() != null)
    .flatMapIterable(r -> r.getResult().getOutput().getReasoning())
    .map(ReasoningPart::text);
```

## 对话内存 {#_conversation_memory}

该 starter 配置了 Spring AI 的[会话内存](../../../memory/session/index.md)。
使用自动配置的 `SessionService` bean 注册一次会话顾问，并在每次调用时指定会话名称：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt("My name is Ada.")
    .advisors(SessionAdvisors.session("s1"))
    .call()
    .content();

String name = chatClient.prompt("What is my name?")
    .advisors(SessionAdvisors.session("s1"))
    .call()
    .content();
```

回复会按原样保存在会话中，包括推理内容和工具调用。
因此，后续轮次会复用保留的对话状态，并且只要该状态仍保留在内存中的 `spring.ai.jinfer.chat.retained-sessions` 个状态之内，就只需处理新的消息。
[压缩](../../../memory/session/compaction.md)会重写对话的开头，因此压缩之后的轮次不会复用保留的状态。

## 多模态 {#_multimodal}

当加载的模型支持对应输入类型时，jinfer 通过 Spring AI 的 `Media` 类型接收图像、音频和视频。
遵循 llama.cpp 的 `mmproj` 约定，多模态模型需要将其投影器配置为 `media` 伴随文件：

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-VL-3B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM2.5-VL-3B-GGUF/mmproj-LFM2.5-VL-3B-Q8_0.gguf
```

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Describe this image in one sentence."))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png"))))
    .build();

String description = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();
```

```java [media(…)]
String description = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Describe this image in one sentence.")
                .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
    .call()
    .content();
```

:::

媒体在本地进行解码并转换为模型嵌入。
在推理过程中，jinfer 从不通过网络获取媒体。
当系统 `PATH` 中存在 `ffmpeg` 时，使用 `ffmpeg` 解码图像和音频；否则使用 JDK 的 ImageIO 和 `javax.sound`，后者支持的格式较少：例如 MP3 需要 `ffmpeg`。
音频始终解码为 16 kHz 单声道 PCM。
视频必须以带有 `file:` URI 的 `new Media(mimeType, uri)` 形式传入：内联视频字节和远程 URL 会被拒绝。
视频帧通过 `ffmpeg` 采样。
默认在整个视频中均匀采样 32 帧。
要更改帧的选择方式，请声明一个 `VideoSampler` bean。

Gemma 4 支持图像、音频和视频输入。
LFM3-Omni 支持图像和音频输入。
LFM2.5-VL、LFM3-VL、Qwen 3.5 和 Ternary Bonsai 2 支持图像输入。

## 语音回复 {#spoken-replies}

LFM3-Omni 在将其投影器配置为 `media` 伴随文件时，可以用语音进行回复。
`outputModalities` 选项对此进行控制：未设置时仅输出文本，`TEXT` 和 `AUDIO` 会输出带文字转录的语音回复，而仅指定 `AUDIO` 则输出不带转录的纯语音。
决定权完全在该选项，而非提示词。
语音是以 `audio/wav` 类型的 `MediaPart` 形式与转录并列呈现的，`call` 会完整返回，而 `stream` 则针对每段语音输出为一个独立部分。

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM3-Omni-2B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM3-Omni-2B-GGUF/mmproj-LFM3-Omni-2B-F16.gguf
        output-modalities: text,audio
```

```java
ChatResponse response = chatModel.call(new Prompt(List.of(
    new SystemMessage("Respond with interleaved text and audio."),
    new UserMessage("What is the capital of France?"))));

AssistantMessage reply = response.getResult().getOutput();
String transcript = reply.getText();
for (MessagePart part : reply.getParts()) {
    if (part instanceof MediaPart speech) {
        Files.write(Path.of("reply.wav"), speech.media().getDataAsByteArray());
    }
}
```

系统消息是 LiquidAI 的语音对话提示词，用于塑造简短的语音回答。
它本身不会开启语音功能，且在启用语音对话提示词下仅输出文本的回复可能会在句子中间停止，因此请仅在需要语音的请求中发送它。

`Modality` 指 `com.qxotic.jinfer.chat.Modality`。
在单个请求的 `JinferChatOptions` 上设置相同选项仅对该请求开启或关闭语音。
语音回复不进行推理，因此允许音频会自动关闭 `thinking`。
语音回复无法使用工具或语法约束，此类请求会失败并抛出 `IllegalArgumentException`。
不具备语音功能的模型在收到 `TEXT` 和 `AUDIO` 时将以纯文本回复，并在仅收到 `AUDIO` 时报错拒绝。
在流中，音频分块不会被聚合：`ChatClient.stream().content()` 返回转录文本，而 `ChatModel.stream` 的订阅者可收集各音频部分，每个部分都是独立的 WAV 音频片段。

## 提示词缓存 {#prompt-caching}

jinfer 通过三种方式复用先前计算的模型状态（KV 缓存）：

- **共享前缀。** `withCachedPrompt(messages, tools)` 返回具有固定前缀（例如长系统提示词、工具定义或少样本示例）的模型视图。前缀仅处理一次，通过该视图发起的每个请求都从该保存的状态开始。
- **对话复用。** `spring.ai.jinfer.chat.retained-sessions` 将已完成的对话保留在内存中，因此后续轮次仅需处理新消息。
- **持久化缓存。** `saveCachedPrompts(path)` 将定义的前缀写入 `.jkv` 文件。另一个进程可以使用 `spring.ai.jinfer.chat.prompt-cache`（或构建器上的 `promptCache(path)`）加载该文件，完全跳过前缀的处理。

```java
List<Message> instructions = List.of(new SystemMessage(
    "You are a support assistant for AcmeCloud. Answer in one sentence."));

JinferChatModel support = jinferChatModel.withCachedPrompt(instructions, List.of());
support.call("How do I reset my password?"); // the instructions are already in the cache

jinferChatModel.saveCachedPrompts(Path.of("personas.jkv"));
```

缓存从不改变输出：缓存的请求生成的 token 与未缓存的请求完全相同。
视图与其基础模型共享生命周期，因此请关闭基础模型，而不是视图。
使用缓存时，复用的 token 数量会在 `Usage.getCacheReadInputTokens()` 中报告。

## 投机解码 {#_speculative_decoding}

配备草稿头的模型（如 Gemma 4 和 Qwen 3.5）可以将其用于投机解码。
投机解码默认处于关闭状态：设置 `spring.ai.jinfer.chat.speculation-depth` 可将其开启。
对于 Gemma 4，还需要将草稿头配置为 `speculation` 伴随文件：

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: unsloth/gemma-4-E2B-it-GGUF:Q8_0
        companions:
          speculation: unsloth/gemma-4-E2B-it-GGUF/MTP/mtp-gemma-4-E2B-it-Q8_0.gguf
        speculation-depth: 4
```

加速效果取决于草稿头对文本预测的准确程度。
jinfer 在 16 核 CPU 上对 Gemma 4 E2B 进行的测试显示，列表生成的加速比约为 2.0 倍，代码生成约为 1.7 倍，而对于散文类文本约为 0.9 倍（即变慢）。
请在您自己的工作负载上验证性能提升。
原生使用情况中会报告起草和接受的 token 数量。

## 使用情况与响应元数据 {#usage-metadata}

`ChatResponse` 元数据包含：

- `Usage.getPromptTokens()` 与 `getCompletionTokens()`，由模型的实际分词器统计，而非估算。
- `Usage.getCacheReadInputTokens()`，从缓存中恢复的提示词 token 数量。对于未使用缓存的请求，该值为 `null`。
- `Usage.getNativeUsage()`，一个 `JinferChatModel.JinferUsage` 记录，包含提示词与解码耗时（`promptNanos`、`predictedNanos`）、推理 token 数量（`reasoningTokens`）、为提示词提供服务的缓存层级（`servedFrom`）以及投机解码计数器（`speculatedDrafted`、`speculatedAccepted`、`speculatedForwards`）。
- `prompt-eval-duration` 和 `eval-duration` 元数据条目。
- 完成原因（finish reason），取值为 `stop`、`length`、`tool_calls` 或 `other`。

## 可观测性 {#_observability}

`JinferChatModel` 使用 `jinfer` 作为提供者名称记录 Spring AI 的标准对话模型观测指标。
自动配置使用应用程序的 `ObservationRegistry` 和可选的 `ChatModelObservationConvention` bean。
请参阅[对话模型可观测性](../../../observability/index.md#_chat_model)。

## 并发与资源 {#_concurrency_and_resources}

一个 `JinferChatModel` 实例一次处理一个请求：并发请求会在公平队列中排队等待。
如需并行处理，请使用 `com.qxotic.jinfer.chat.Models.load(path, arena)` 将权重一次性加载到代码管理的 arena 中，并使用 `model(loaded)` 为每个流水线构建一个 `JinferChatModel`。
各个模型共享权重，不共享其他内容，且每个模型额外占用一个上下文的开销。
在关闭 arena 之前，请务必先关闭模型。

模型在内存中保存其权重、最多 `retained-sessions` 个对话状态以及最多 2 GiB 的 KV 块缓存。
请相应地调整 JVM 宿主机的大小。
`close()` 会一直阻塞直到正在执行的请求完成，然后释放原生内存。

## 示例控制器 {#_sample_controller}

使用 Java 25 和 Spring Boot 4.2 [创建](https://start.spring.io/)一个新的 Spring Boot 项目，添加[自动配置](#_auto_configuration)中描述的依赖项，传递 [JVM 选项](#_jvm_options)中描述的标志，并按照[对话属性](#_chat_properties)在 `application.yaml` 中配置模型。

```java
@RestController
class ChatController {

    private final ChatClient chatClient;

    ChatController(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @GetMapping("/ai/generate")
    String generate(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).call().content();
    }

    @GetMapping(value = "/ai/generateStream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    Flux<String> generateStream(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```

## 手动配置 {#_manual_configuration}

要在不使用 Spring Boot 自动配置的情况下使用 jinfer，请将 starter 替换为核心集成模块和 `ChatClient` API：

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-client-chat</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai'
    implementation 'org.springframework.ai:spring-ai-client-chat'
}
```

:::

保留[自动配置](#_auto_configuration)中描述的 BOM 和模型系列依赖项。

```java
try (var chatModel = JinferChatModel.builder()
        .model("LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0")   // or .modelPath(Path.of("model.gguf"))
        .contextCapacity(8192)
        .options(JinferChatOptions.builder().maxTokens(512).build())
        .build()) {

    ChatResponse response = chatModel.call(new Prompt("What is the capital of France?"));

    // Or with streaming responses
    chatModel.stream(new Prompt("Write a haiku about rivers."))
        .doOnNext(r -> System.out.print(r.getResult().getOutput().getText()))
        .blockLast();
}
```

自行构建模型时，应用程序对该模型拥有所有权：请使用 try-with-resources 或在停机时将其关闭。
使用 `companion(capability, ref)` 或 `companionPath(capability, path)` 配置伴随文件。

## 相关页面 {#_related_pages}

- [Quixotic AI 嵌入与重排序](./embeddings.md)
- [Quixotic AI 决策模型](./decision.md)
- [Quixotic AI 文本转语音](./speech.md)
- [Quixotic AI 转录](./transcription.md)
- [Chat Model API](../../../models/chat.md)
- [示例：单 JVM 中的本地 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)
- [示例：自我微调顾问中的本地语法约束评判器](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-judge-advisor)