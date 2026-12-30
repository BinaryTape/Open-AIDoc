# jitLLM Chat

[jitLLM](https://github.com/beehive-lab/jitllm) 在应用程序的 JVM 内部运行 GGUF 模型，支持在 CPU 上运行，或者通过 [TornadoVM](https://github.com/beehive-lab/TornadoVM) 在 GPU（CUDA、OpenCL 或 Metal）上运行。
它无需独立的推理服务器、Docker 容器或 Python 运行时：模型可直接从本地文件加载，或者一次性下载并缓存，推理生成过程完全在应用程序的 JVM 中进行。

Spring AI 应用程序通过 `JitLlmChatModel` 使用 jitLLM，该类实现了 Spring AI 的 `ChatModel` 和 `StreamingChatModel` 接口。

::: info
jitLLM Spring AI 集成是由 jitLLM 项目维护的外部模块，不属于 Spring AI 仓库的一部分。
其构件随每次 jitLLM 版本发布到 Maven Central 的 `io.github.beehive-lab` 分组下。
有关最新详细信息，请参阅 [jitLLM Spring AI README](https://github.com/beehive-lab/jitllm/tree/main/spring-ai)。
:::

## 先决条件 {#_prerequisites}

- **Java 21 或更高版本。** jitLLM 使用了孵化中的 Vector API，因此运行它的每个 JVM 都需要添加 `--add-modules jdk.incubator.vector`，在 JDK 21 上还需要添加 `--enable-preview`。
- **Spring Boot 4.2 和 Spring AI 2.1。** 包含该集成的首个版本 jitLLM `3.1.1` 是基于 Spring Boot `4.2.0` 和 Spring AI `2.1.0` 构建和测试的。
- jitLLM 所支持系列的 **GGUF 模型**（FP16、Q8_0 或 Q4_0），例如 Llama 3、Mistral、Qwen 2.5 和 3、Phi-3、IBM Granite、Gemma 4 或 DeepSeek-R1-Distill。
- **仅限 GPU：** 对应你的 JDK 系列和 GPU 后端的 [TornadoVM SDK](https://www.tornadovm.org/downloads)，也可通过 SDKMAN! 获取（`sdk install tornadovm`）。

无需 API 密钥或外部服务。

每个 jitLLM 发布版本都提供两条 JDK 产品线：适用于 JDK 22 及更新版本的 `<version>-jdk22plus`，以及适用于 JDK 21 的 `<version>-jdk21`。
每个 jitLLM 构件都应使用相同的后缀：每条产品线都依赖于相同产品线的 jitLLM。

## 自动配置 {#_auto_configuration}

jitLLM Spring Boot starter 为聊天模型提供自动配置。
导入 Spring AI BOM，然后添加该 starter：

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
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>io.github.beehive-lab</groupId>
        <artifactId>jitllm-spring-ai-spring-boot-starter</artifactId>
        <version>3.1.1-jdk22plus</version> <!-- 在 JDK 21 上为 3.1.1-jdk21 -->
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.1.0')
    implementation 'io.github.beehive-lab:jitllm-spring-ai-spring-boot-starter:3.1.1-jdk22plus'
}
```

:::

该 starter 还会引入 `spring-ai-client-chat` 以及用于 `ChatClient.Builder`、工具调用（tool calling）和聊天记忆的自动配置。

jitLLM 将 TornadoVM 交由 TornadoVM SDK 处理，`tornado` 启动器会将其放置在模块路径上。
它的 CPU 路径仍然使用 TornadoVM 的数组类型，因此在没有 SDK 的情况下在 CPU 上运行的应用程序还需要 jitLLM 构建时对应的 TornadoVM 版本的 `tornado-api`，其作用域为 `runtime`：

```xml
<dependency>
    <groupId>io.github.beehive-lab</groupId>
    <artifactId>tornado-api</artifactId>
    <version>8.2.0-jdk22plus</version> <!-- 在 JDK 21 上为 8.2.0-jdk21 -->
    <scope>runtime</scope>
</dependency>
```

当应用程序通过 TornadoVM 运行时，请勿添加它：SDK 已经提供了该依赖项。

::: tip
对于从 [start.spring.io](https://start.spring.io) 生成的 Spring Boot 项目，请选择 Java 21 或更高版本以及 Spring Boot 4.2，且不要添加 Spring AI 模型 starter。
jitLLM 未在其中列出，因此你需要手动添加上述依赖项。
:::

### 聊天属性 {#_chat_properties}

::: info
当设置了 `spring.ai.jitllm.chat.model-path` 或 `spring.ai.jitllm.chat.model-url`，且 `spring.ai.model.chat` 设置为 `jitllm` 或未设置时，聊天自动配置生效。

要禁用它，请将 `spring.ai.model.chat` 设置为任何其他值，例如 `none`。
:::

前缀 `spring.ai.jitllm.chat` 是 jitLLM 聊天模型的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.chat | 选择聊天提供商。将其设置为 `jitllm`。 | - |
| spring.ai.jitllm.chat.model-path | 要加载的 GGUF 模型文件。设置此属性或 `model-url`。 | - |
| spring.ai.jitllm.chat.model-url | 要下载到缓存目录（仅下载一次）的 GGUF 模型：可以是 `https` URL，或者 Hugging Face 仓库 `main` 分支上文件的 `hf://<owner>/<repository>/<file>.gguf` 格式。设置此属性或 `model-path`。 | - |
| spring.ai.jitllm.chat.cache-directory | 下载模型的保存位置。 | `~/.cache/jitllm/models` |
| spring.ai.jitllm.chat.hugging-face-token | 用于门控（gated）或私有模型的 Hugging Face 访问令牌。仅在 `model-url` 为 `hf://` 时发送给 Hugging Face。 | - |
| spring.ai.jitllm.chat.thinking | 具有推理阶段的模型（如 Qwen 3）是否使用该阶段：`default`（模型自身的行为）、`enabled` 或 `disabled`。无法表示该控制项的模型会拒绝 `enabled` 和 `disabled`。 | `default` |
| spring.ai.jitllm.chat.model-name | 响应元数据中报告的模型名称。 | 模型文件名 |
| spring.ai.jitllm.chat.on-gpu | 通过 TornadoVM 在 GPU 上运行。JVM 必须通过 TornadoVM 启动，并附带 `-Duse.tornadovm=true`。后端为 SDK 提供的任意可用后端。 | `false` |
| spring.ai.jitllm.chat.context-length | 要分配的上下文长度（以 token 为单位）。`0` 表示使用模型自身的长度。 | `0` |
| spring.ai.jitllm.chat.max-tokens | 生成的最大 token 数量。 | `512` |
| spring.ai.jitllm.chat.temperature | 采样温度。 | `0.1` |
| spring.ai.jitllm.chat.top-p | 核采样（nucleus sampling）概率质量。 | `0.95` |
| spring.ai.jitllm.chat.seed | 采样种子。 | - |
| spring.ai.jitllm.chat.stop-sequences | 出现在输出中时将终止生成的序列。 | - |

`ChatOptions` 中接受 `topK`、`frequencyPenalty` 和 `presencePenalty`，但会将其忽略：jitLLM 的采样器不支持这些参数。

::: tip
采样属性（`max-tokens`、`temperature`、`top-p`、`seed`、`stop-sequences`）可以通过 `JitLlmChatOptions` 在每次请求时进行重写覆盖。
其他属性在模型加载后即固定不变。
:::

## 下载模型 {#_downloading_models}

可以指定要下载的模型，而不是使用本地文件：

```properties
spring.ai.jitllm.chat.model-url=hf://unsloth/Qwen3-0.6B-GGUF/Qwen3-0.6B-Q8_0.gguf
```

该文件在启动时会下载到 `<cache-directory>/<owner>/<repository>/<file>`（对于 `https` URL 则为 `<cache-directory>/<host>/<path>`），后续启动将直接使用缓存的副本。
下载内容会先写入 `.part` 文件，仅在完全下载完成后才移动至目标位置。

## 运行时选项 {#chat-options}

`JitLlmChatOptions` 提供了针对每个请求的选项配置：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        JitLlmChatOptions.builder()
            .temperature(0.4)
            .maxTokens(256)
        .build()
    ));
```

## 工具调用 {#_tool_calling}

jitLLM 使用模型自身的聊天模板来提供工具并解析其发起的调用，而 Spring AI 则负责执行这些调用；请参阅[工具调用](../../../tools/index.md)。
该集成运行了 Spring AI 的共享 `ToolCallingAdvisor` 测试套件，Qwen3.8-27B 在 `call` 和 `stream` 下完全通过了该套件。
较小的模型也可以调用工具，但在单轮对话中使用多个工具或要求其自行填充工具模式（schema）时可靠性较差。
工具调用需要支持该功能的聊天格式，例如 Llama 3、Qwen 3、Gemma 4、IBM Granite 和 LFM2。
Mistral 和 Phi-3 则不支持：向它们提供工具的请求将失败并抛出 `UnsupportedOperationException`，可以通过 `JitLlmChatModel.supportsToolCalling()` 查询模型是否支持该功能。
暂不支持强制工具选择（forced tool choice）以及将工具与 JSON 响应格式组合使用。
当请求提供工具时，流式调用将以单个分块（chunk）的形式返回响应，因为只有在生成结束时才能确定这些调用。

## 推理（Thinking） {#_reasoning_thinking}

对于诸如 Qwen 3 之类的推理模型，`<think>` 块的内容会从回答中移除，并作为助手消息的 `ReasoningPart` 返回：

- `getReasoning()` 返回推理内容，而 `getText()` 仅返回最终回答。
- 在流中，推理过程作为独立的分块到达，包含 `ReasoningPart` 且无文本，因此 `ChatClient.stream().content()` 仅返回回答内容，并且 `MessageAggregator` 会将推理内容与其分开。

```java
AssistantMessage message = chatModel.call(new Prompt("How many r's are in strawberry?"))
    .getResult().getOutput();
String reasoning = message.getReasoning().stream()
    .map(ReasoningPart::text)
    .collect(Collectors.joining());
String answer = message.getText();
```

设置 `spring.ai.jitllm.chat.thinking=disabled` 可跳过推理阶段，从而节省所需的 token 和时间。
jitLLM 将推理模式视为模型配置，因此它是在模型加载时设置的，而不是按每个请求设置。

::: info
推理过程会占用 `max-tokens` 配额。
使用默认值 512 时，推理模型可能会将全部预算消耗在思考上并返回空回答，且完成原因（finish reason）为 `LENGTH`，这尤其会破坏结构化输出。
请提高 `max-tokens`（2048 适合 Qwen 3）或禁用 thinking。
:::

## 在 GPU 上运行 {#_running_on_a_gpu}

设置 `spring.ai.jitllm.chat.on-gpu=true` 并通过 TornadoVM 启动器启动应用程序：

```bash
tornado --jvm="-Duse.tornadovm=true --add-modules jdk.incubator.vector -Dtornado.device.memory=8GB" \
  -cp "target/classes:$(cat cp.txt)" com.example.Application
```

响应元数据中会报告 `on-gpu` 以及提示词和生成 token 的速率。

在加载到 GPU 之前，系统会根据模型的元数据预测其所需的设备内存并记录日志，同时与 TornadoVM 的预算 `-Dtornado.device.memory` 进行比较；预测超限将被记录为警告。
当模型耗尽设备内存时，启动时或在首次请求时（针对在此时构建执行计划的后端）会失败并抛出 `IllegalStateException`，指明需要调整的内容（更大的预算、更短的上下文，或者更小/更高量化程度的模型）。

::: info
每个 JVM 仅加载一个 GPU 模型。关闭某个 GPU 模型会重置 TornadoVM 状态，而该状态可能仍被同一 JVM 中的另一个 GPU 模型所使用。
:::

## 手动配置 {#_manual_configuration}

要在没有 Spring Boot 自动配置的情况下使用 jitLLM，请将 starter 替换为核心集成模块和 `ChatClient` API：

::: code-group

```xml [Maven]
<dependency>
    <groupId>io.github.beehive-lab</groupId>
    <artifactId>jitllm-spring-ai</artifactId>
    <version>3.1.1-jdk22plus</version> <!-- 在 JDK 21 上为 3.1.1-jdk21 -->
</dependency>
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-client-chat</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'io.github.beehive-lab:jitllm-spring-ai:3.1.1-jdk22plus'
    implementation 'org.springframework.ai:spring-ai-client-chat'
}
```

:::

`JitLlmChatModel` 在构建时加载模型。
自行构建模型时，应用程序拥有其生命周期管理权：请使用 try-with-resources 或在停机时将其关闭。

```java
try (JitLlmChatModel chatModel = JitLlmChatModel.builder()
        .modelPath(Path.of("/models/Qwen3-0.6B-F16.gguf"))
        .onGpu(true)
        .defaultOptions(JitLlmChatOptions.builder().temperature(0.2).build())
        .build()) {
    String answer = ChatClient.create(chatModel).prompt("Tell me a joke").call().content();
}
```

## 相关页面 {#_related_pages}

- [Chat Model API](../../../models/chat.md)
- [工具调用](../../../tools/index.md)
- [jitLLM Spring AI README](https://github.com/beehive-lab/jitllm/tree/main/spring-ai)