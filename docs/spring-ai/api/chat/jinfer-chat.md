# Qxotic jinfer 聊天

[jinfer](https://qxotic.ai/jinfer)（即“JVM inference”）是来自 [Qxotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
它在应用程序的 JVM 内部运行 GGUF 模型。
它不需要单独的推理服务器、Docker 容器、Python 运行时、ONNX 运行时或 HTTP 调用。
模型在首次使用时从 Hugging Face 下载并缓存在本地。
此后，推理完全在您的计算机上运行。

Spring AI 应用程序通过 `JinferChatModel` 使用 jinfer，该模型实现了 Spring AI 的 `ChatModel` 和 `StreamingChatModel` 接口。

::: info
jinfer Spring AI 集成是由 Qxotic AI 项目维护的外部模块，不属于 Spring AI 仓库。
其构件以 `com.qxotic` 组名发布到 Maven Central。
有关最新详细信息，请参阅 [jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)。
:::

## 先决条件 {#_prerequisites}

- **Java 25 或更高版本。** jinfer 使用了 Foreign Function &amp; Memory API 以及孵化阶段的 Vector API。
- **JVM 标志。** 每个运行 jinfer 的 JVM 都需要以下选项：

  ```text
  --add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED
  ```

- **Spring Boot 4.1 与 Spring AI 2.0。** jinfer `0.3.1` 针对 Spring Boot `4.1.1` 和 Spring AI `2.0.1` 进行构建与测试。

无需 API 密钥或外部服务。

### 支持的模型系列 {#_supported_model_families}

jinfer 加载 GGUF 检查点。每个模型架构都是一个独立的构件，而 `jinfer-models-all` 打包了所有这些构件。
这些构件仅包含架构代码，不包含模型权重。

<table>
<tbody>
<tr>
<td>

系列

</td>
<td>

功能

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

聊天、视觉（图像和视频）、音频、推测解码 (MTP)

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

聊天、视觉、嵌入 (embeddings)、重排 (reranking)

</td>
<td>

`jinfer-lfm2`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3.5+

</td>
<td>

聊天、视觉、推测解码 (MTP)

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

嵌入 (embeddings)、重排 (reranking)

</td>
<td>

`jinfer-qwen3`

</td>
</tr>
<tr>
<td>

OpenAI gpt-oss

</td>
<td>

聊天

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

聊天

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

聊天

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

聊天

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

聊天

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

聊天

</td>
<td>

`jinfer-bailingmoe3`

</td>
</tr>
</tbody>
</table>

支持的量化格式包括 `Q4_0`、`Q4_1`、`Q5_0`、`Q5_1`、`Q4_K`、`Q5_K`、`Q6_K`、`Q8_0`、`MXFP4`、`NVFP4`、`Q1_0`、`TQ1_0` 和 `TQ2_0`，以及稠密格式 `F32`、`F16` 和 `BF16`。
jinfer 推荐使用 `Q8_0`，以在质量和速度之间取得平衡。

### 模型引用 {#_model_references}

模型可以通过本地 `.gguf` 路径或模型引用进行配置：

```text
[provider.com/]owner/repository[@revision][/path][:quant]
```

例如：

- `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0` 从 Hugging Face 仓库中选择 `Q8_0` 文件。
- `unsloth/gemma-4-E2B-it-GGUF/mmproj-F32.gguf` 选择仓库中的一个特定文件。
- `modelscope.cn/Qwen/Qwen3-0.6B-GGUF:Q8_0` 从其他提供商选择文件。

当应用程序上下文启动时，远程引用会被解析；如果尚未缓存，则会进行下载。
因此，模型名称中的拼写错误会在启动时失败，而不是在收到第一个请求时才报错。
下载的模型会缓存在 `~/Library/Caches/jinfer` (macOS)、`~/.cache/jinfer` (Linux) 或 `%LOCALAPPDATA%\jinfer` (Windows) 中。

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

覆盖模型缓存目录。

</td>
</tr>
<tr>
<td>

`JINFER_OFFLINE=1`

</td>
<td>

仅使用已缓存的模型，绝不进行下载。

</td>
</tr>
</tbody>
</table>

## 自动配置 {#_auto_configuration}

jinfer Spring Boot starter 为聊天、嵌入、重排、文本转语音和转录模型提供自动配置。
导入 Spring AI 和 jinfer BOM，然后添加 starter 以及至少一个模型系列：

::: code-group

```xml [Maven]
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.0.1</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
        <dependency>
            <groupId>com.qxotic</groupId>
            <artifactId>jinfer-bom</artifactId>
            <version>0.3.1</version>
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
    implementation platform('org.springframework.ai:spring-ai-bom:2.0.1')
    implementation platform('com.qxotic:jinfer-bom:0.3.1')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-models-all'
}
```

:::

该 starter 还会引入 `spring-ai-client-chat`、`spring-ai-rag`，以及针对 `ChatClient.Builder`、工具调用和 `ChatMemory` 的自动配置。

::: tip
对于从 [start.spring.io](https://start.spring.io) 生成的 Spring Boot 项目，请选择 Java 25，且不要添加任何 Spring AI 模型 starter。jinfer 未在其中列出，因此您需要手动添加上述依赖项。
:::

### 可选的矩阵乘法后端 {#_optional_matrix_multiplication_backends}

两个可选的运行时构件可加速推理：

- `jam-native` 提供手工调优的原生 SIMD 内核。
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

当两者都存在时，jinfer 会优先使用原生后端，并在不可用时回退到 Vector API 后端。
若两者均未提供，则使用其内置内核。

### JVM 选项 {#_jvm_options}

将 jinfer JVM 标志传递给 `spring-boot:run`。
同时禁用优化启动 (optimized launch)，因为它会限制 JIT 编译器并显著降低推理速度：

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

将相同的标志传递给 `java -jar`、测试用的 `maven-surefire-plugin` `<argLine>` 以及您的 IDE 运行配置中。

### 聊天属性 {#_chat_properties}

::: info
聊天自动配置会在以下两种情况下之一启用：

- 设置了 `spring.ai.model.chat=jinfer`。若缺少 `spring.ai.jinfer.chat.model`，则会在启动时报告错误。
- 完全未设置 `spring.ai.model.chat`，但设置了 `spring.ai.jinfer.chat.model`。

如需禁用它，请将 `spring.ai.model.chat` 设置为任何其他值，例如 `none`。
:::

前缀 `spring.ai.jinfer.chat` 是 jinfer 聊天模型的属性前缀。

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

选择聊天提供商。将其设置为 `jinfer`。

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

**必需。** 本地 GGUF 路径或模型引用，例如 `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`。不支持 URL：请先下载文件并配置其本地路径。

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

用于特定功能的辅助文件，以路径或模型引用形式提供。对于多模态投影器（`mmproj`）使用 `media`，对于草稿头（draft head）使用 `speculation`。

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

对话上下文的上限，以 token 为单位。`0` 表示使用模型的最大上下文长度。高于模型最大值的值将在启动时失败。

</td>
<td>

`4096`（若模型最大值更小，则采用模型最大值）

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.retained-sessions

</td>
<td>

保留在内存中已完成对话状态的数量。扩展其中之一的后续请求将重用其状态，而无需重新处理整个历史记录。`0` 表示不保留。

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

启动时以只读方式加载的缓存 prompt 文件（`.jkv`）路径。参见 [Prompt 缓存](#prompt-caching)。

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

采样温度。`0` 表示贪婪解码。

</td>
<td>

模型的推荐值

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-p

</td>
<td>

核采样概率质量，位于 `(0, 1]` 之间。

</td>
<td>

模型的推荐值

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-k

</td>
<td>

top-k 截断值。`0` 表示禁用。

</td>
<td>

模型的推荐值

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.min-p

</td>
<td>

相对于最可能 token 的最小 token 概率，位于 `[0, 1]` 之间。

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

生成的最大补全 token 数量。未设置时，仅受上下文大小限制。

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

采样随机种子。设置此项可使采样可复现。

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

开启或关闭模型的推理功能。不支持推理的模板会忽略此选项。始终开启推理的模型会拒绝 `false`。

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

用于推理的最大 token 数量。`-1` 表示取消限制。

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

达到推理限制时插入的文本，拟作模型自身的表达。

</td>
<td>

分段换行符

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.timeout

</td>
<td>

单次生成的墙上时钟时间限制，例如 `30s`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.speculation-depth

</td>
<td>

用于推测解码的每个验证步骤的草稿 token 数量。`0` 表示禁用。仅在配置了 `speculation` companion 时生效。

</td>
<td>

引擎默认值

</td>
</tr>
</tbody>
</table>

::: tip
所有以 `spring.ai.jinfer.chat` 为前缀的采样属性都可以通过在 `Prompt` 调用中添加特定于请求的[运行时选项](#chat-options)在运行时进行重写。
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

Spring 会创建 `JinferChatModel` Bean，并在应用程序关闭时将其关闭，从而释放模型权重。

## 运行时选项 {#chat-options}

`JinferChatOptions` 类保存请求的生成选项。
启动时，由 `spring.ai.jinfer.chat` 属性构建的选项将成为默认值。
随请求传递的选项会重写它们。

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

采样随机种子。

</td>
</tr>
<tr>
<td>

`minP`

</td>
<td>

min-p 截断值。

</td>
</tr>
<tr>
<td>

`thinking`

</td>
<td>

开启或关闭推理功能。

</td>
</tr>
<tr>
<td>

`maxReasoningTokens`

</td>
<td>

最大推理 token 数量。`-1` 表示取消限制。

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

回复必须遵循的 JSON schema。jinfer 在采样 token 时强制执行该 schema。参见[结构化输出](#structured-output)。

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
- 如果单次请求的 `model` 与已加载的模型不同，则会失败。每个 `JinferChatModel` 实例都绑定到一个 GGUF 文件。
- 超出范围的采样值会失败并返回指明该选项的消息。

## 工具调用 {#_tool_calling}

`JinferChatModel` 支持工具调用，包括阻塞式和流式。
模型发起工具调用请求，Spring AI 的 `ToolCallingAdvisor` 运行它们并将结果发回。
jinfer 已通过 Spring AI 可重用工具调用顾问测试套件的验证。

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

jinfer 还可以与 [Tool Search Tool](../tools/tool-search-tool.md) 顾问配合使用。
为此，请在基于 `VectorStore` 的工具索引后配置 jinfer 嵌入模型。

::: tip
小型模型在工具调用的可靠性方面差异很大。
在多步工具循环中，`LiquidAI/LFM2.5-8B-A1B-GGUF:Q8_0`（一个包含约 1B 激活参数的混合专家模型）表现良好。
`0.0` 的温度值可提高循环的可重复性。
:::

对于大多数应用程序，请按照[工具调用](../tools.md)中所述，使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient`。
如需自行驱动循环，请参阅 [ChatModel 工具调用](../tools/chatmodel-tool-calling.md)。

## 结构化输出 {#structured-output}

`JinferChatOptions` 实现了 `StructuredOutputChatOptions`，因此 jinfer 支持[原生结构化输出](../structured-output/native.md)。
jinfer 将 JSON schema 编译为语法，并在采样过程中屏蔽所有可能破坏该语法的 token。
因此，除非 token 限制或取消操作导致回复中断，否则输出始终能够成功解析并且完全符合该 schema。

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
jinfer 不会在 prompt 中重复 schema。
使用 `useProviderStructuredOutput` 时，请自行描述任务和预期的字段。
如果不使用 `useProviderStructuredOutput`，Spring AI 默认的 `BeanOutputConverter` 会将格式说明添加到 prompt 中，且输出不受语法约束。
:::

如需将回复约束为任意结构而不是 JSON schema，可以传入 GBNF 语法：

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

## 推理（思考） {#_reasoning_thinking}

对于在回答前进行推理的模型（如 Qwen 3.5、gpt-oss 和 Nemotron-H），jinfer 将推理内容与回答分开处理：

- 在阻塞式调用中，推理文本存储在 `AssistantMessage` 元数据的 `thinking` 键下。当该消息作为对话历史记录重新发送时，推理内容会再次包含在内。
- 在流式传输中，推理数据块会标记有 `isThought` 元数据标志，因此您可以单独显示它们或将其丢弃。
- 原生用量信息会报告用于推理的补全 token 数量。参见[用量与响应元数据](#usage-metadata)。

```java
ChatResponse response = chatModel.call(new Prompt("How many r's are in strawberry?",
    JinferChatOptions.builder().maxReasoningTokens(512).build()));

AssistantMessage message = response.getResult().getOutput();
String reasoning = (String) message.getMetadata().get("thinking");
String answer = message.getText();
```

对于支持推理控制的模板，使用 `thinking(false)` 可以关闭推理；对于始终进行推理的模型，使用 `maxReasoningTokens` 可以限制推理长度。

::: warning
`ChatClient.stream().content()` 会返回每个数据块的文本，包括推理数据块。
对于推理模型，请改为对 `chatResponse()` 进行流式处理并跳过标记为 `isThought` 的数据块，或者关闭推理功能。
:::

```java
Flux<String> answerOnly = chatClient.prompt("How many r's are in strawberry?")
    .stream()
    .chatResponse()
    .filter(r -> r.getResult() != null
            && !Boolean.TRUE.equals(r.getResult().getOutput().getMetadata().get("isThought")))
    .map(r -> r.getResult().getOutput().getText())
    .filter(StringUtils::hasLength);
```

## 多模态 {#_multimodal}

当加载的模型支持相应的输入类型时，jinfer 可以通过 Spring AI 的 `Media` 类型接收图像、音频和视频。
遵循 llama.cpp 的 `mmproj` 约定，多模态模型需要将其投影器配置为 `media` companion：

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-VL-3B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM2.5-VL-3B-GGUF/mmproj-LFM2.5-VL-3B-Q8_0.gguf
```

```java
String description = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Describe this image in one sentence.")
                .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
    .call()
    .content();
```

媒体在本地解码并转换为模型嵌入向量。
jinfer 在推理过程中绝不会通过网络获取媒体。
图像通过平台图像 API 进行解码。
音频通过 `javax.sound` 解码为 16 kHz 单声道 PCM，对于其无法读取的格式（如 MP3），则回退到 `ffmpeg`（需在 `PATH` 中）。
视频帧通过 `ffmpeg` 进行采样。要更改帧的选择方式，请声明一个 `VideoSampler` Bean；默认情况下按均匀采样。

Gemma 4 支持图像、音频和视频输入。LFM 2.5-VL 和 Qwen 3.5 支持图像输入。

## Prompt 缓存 {#prompt-caching}

jinfer 通过以下三种方式重用先前计算的模型状态（KV 缓存）：

- **共享前缀。** `withCachedPrompt(messages, tools)` 返回具有固定前缀的模型视图，例如长系统提示、工具定义或少样本示例。该前缀仅处理一次，通过该视图发送的每个请求都从该保存的状态开始。
- **对话重用。** `spring.ai.jinfer.chat.retained-sessions` 将已完成的对话保留在内存中，因此后续轮次只需处理新消息。
- **持久化缓存。** `saveCachedPrompts(path)` 将定义的前缀写入 `.jkv` 文件。另一个进程可以通过 `spring.ai.jinfer.chat.prompt-cache`（或构建器上的 `promptCache(path)`）加载该文件，完全跳过前缀处理。

```java
List<Message> instructions = List.of(new SystemMessage(
    "You are a support assistant for AcmeCloud. Answer in one sentence."));

JinferChatModel support = jinferChatModel.withCachedPrompt(instructions, List.of());
support.call("How do I reset my password?"); // 指令已在缓存中

jinferChatModel.saveCachedPrompts(Path.of("personas.jkv"));
```

缓存绝不会改变输出：使用缓存的请求产生的 token 与未使用缓存的完全相同。
视图与其基础模型共享生命周期，因此请关闭基础模型，而不是关闭视图。
使用缓存时，重用的 token 数量会报告在 `Usage.getCacheReadInputTokens()` 中。

## 推测解码 {#_speculative_decoding}

附带草稿头的模型（例如 Gemma 4 和 Qwen 3.5）可以使用它进行推测解码。
将草稿头配置为 `speculation` companion：

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: unsloth/gemma-4-E2B-it-GGUF:Q8_0
        companions:
          speculation: unsloth/gemma-4-E2B-it-GGUF/MTP/mtp-gemma-4-E2B-it-Q8_0.gguf
```

加速效果取决于草稿头预测文本的准确程度，而非模型本身。
jinfer 在 16 核 CPU 上对 Gemma 4 E2B 进行的测试显示：列表生成加速约 2.0 倍，代码生成加速约 1.7 倍，散文生成加速约 0.9 倍。
请在您自己的工作负载上验证提升效果。原生用量会报告草稿生成的 token 数和被接受的 token 数。

## 用量与响应元数据 {#usage-metadata}

`ChatResponse` 元数据包含：

- `Usage.getPromptTokens()` 和 `getCompletionTokens()`，由模型的真实分词器统计，而非估算值。
- `Usage.getCacheReadInputTokens()`，从缓存中恢复的 prompt token 数量。对于未使用缓存的请求，此值为 `null`。
- `Usage.getNativeUsage()`，一个 `JinferChatModel.JinferUsage` 记录，包含 prompt 和解码耗时、推理 token 计数、提供 prompt 服务的缓存层级以及推测解码计数器。
- `prompt-eval-duration` 和 `eval-duration` 元数据条目。
- 结束原因，为 `stop`、`length`、`tool_calls` 或 `other` 之一。

## 可观测性 {#_observability}

`JinferChatModel` 使用 `jinfer` 提供商名称记录 Spring AI 的标准聊天模型观测数据。
自动配置使用应用程序的 `ObservationRegistry` 和可选的 `ChatModelObservationConvention` Bean。
参见[可观测性](../../observability/index.md)。

## 并发与资源 {#_concurrency_and_resources}

一个 `JinferChatModel` 实例一次处理一个请求：并发请求将在公平队列中排队等待。
对于并行处理，请自行将权重加载到由您的代码管理的 arena 中（`Models.load(path, arena)`），并使用 `model(loaded)` 构建模型。
然后使用 `fork()` 创建额外的流水线。
每次复刻只需消耗一个额外的上下文，而不会增加权重的额外副本。
自行加载权重的模型（包括自动配置的 Bean）无法被复刻。

该模型将权重、最多 `retained-sessions` 个对话状态以及最多 2 GiB 的 KV 块缓存保留在内存中。
请相应调整 JVM 主机的内存大小。
`close()` 会一直阻塞，直到正在进行的请求执行完成，然后释放原生内存。

## 示例控制器 {#_sample_controller}

使用 Java 25 [创建](https://start.spring.io/)一个新的 Spring Boot 项目，添加[自动配置](#_auto_configuration)中描述的依赖项，并按照[聊天属性](#_chat_properties)在 `application.yaml` 中配置模型。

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

要在不使用 Spring Boot 自动配置的情况下使用 jinfer，请将 starter 替换为核心集成和 `ChatClient` API：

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
        .model("LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0")   // 或 .modelPath(Path.of("model.gguf"))
        .contextCapacity(8192)
        .options(JinferChatOptions.builder().maxTokens(512).build())
        .build()) {

    ChatResponse response = chatModel.call(new Prompt("What is the capital of France?"));

    // 或者使用流式响应
    Flux<ChatResponse> stream = chatModel.stream(new Prompt("Write a haiku about rivers."));
}
```

当您自行构建模型时，您的应用程序拥有其所有权：请使用 try-with-resources 或在关闭时将其关闭。
通过 `companion(capability, ref)` 或 `companionPath(capability, path)` 配置 companion。

## 相关页面 {#_related_pages}

- [Qxotic jinfer 嵌入与重排](../embeddings/jinfer-embeddings.md)
- [Qxotic jinfer 文本转语音](../audio/speech/jinfer-speech.md)
- [Qxotic jinfer 语音转录](../audio/transcriptions/jinfer-transcriptions.md)
- [示例：单 JVM 中的本地 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)
- [示例：自我优化顾问中受语法约束的本地评判器](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-judge-advisor)