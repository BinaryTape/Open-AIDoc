# Ollama Chat

借助 [Ollama](https://ollama.ai/)，你可以在本地运行各种大型语言模型（LLM）并从中生成文本。
Spring AI 通过 `OllamaChatModel` API 支持 Ollama 聊天补全功能。

::: tip
Ollama 也提供了兼容 OpenAI API 的端点。
[OpenAI API 兼容性](#_openai_api_compatibility)小节说明了如何使用 [Spring AI OpenAI](./openai-chat.md) 连接到 Ollama 服务器。
:::

## 前提条件 {#_prerequisites}

你首先需要访问一个 Ollama 实例。有几种选择，包括：

- 在本地计算机上[下载并安装 Ollama](https://ollama.com/download)。
- 配置并通过 [Testcontainers 运行 Ollama](../testcontainers.md)。

你可以从 [Ollama 模型库](https://ollama.com/library)拉取想要在应用程序中使用的模型：

```shellscript
ollama pull <model-name>
```

你也可以拉取数以千计的免费 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)：

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

或者，你也可以启用自动下载所需模型的选项：[自动拉取模型](#auto-pulling-models)。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置以及 starter 模块的工件（artifact）名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Ollama 聊天集成提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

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
请参阅[依赖项管理](../../getting-started.md#dependency-management)小节将 Spring AI BOM 添加到你的构建文件中。
:::

### 基础属性 {#_base_properties}

前缀 `spring.ai.ollama` 是用于配置与 Ollama 连接的属性前缀。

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

spring.ai.ollama.base-url

</td>
<td>

Ollama API 服务器运行的基础 URL。

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

以下是用于初始化 Ollama 集成和[自动拉取模型](#auto-pulling-models)的属性。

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

spring.ai.ollama.init.pull-model-strategy

</td>
<td>

是否在启动时拉取模型以及拉取方式。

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

等待模型拉取的超时时长。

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

模型拉取操作的最大重试次数。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.chat.include

</td>
<td>

是否在初始化任务中包含此类模型。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.chat.additional-models

</td>
<td>

除通过默认属性配置的模型外，需要初始化的其他模型。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 聊天属性 {#_chat_properties}

::: info
聊天自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

启用：spring.ai.model.chat=ollama（默认已启用）

禁用：spring.ai.model.chat=none（或任何不匹配 ollama 的值）

此项更改旨在允许配置多个模型。
:::

前缀 `spring.ai.ollama.chat` 是用于配置 Ollama 聊天模型的属性前缀。
它包括 Ollama 请求（高级）参数（例如 `model`、`keep-alive` 和 `format`）以及 Ollama 模型的 `options` 属性。

以下是 Ollama 聊天模型的高级请求参数：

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

spring.ai.ollama.chat.enabled（已废弃且不再有效）

</td>
<td>

启用 Ollama 聊天模型。

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.model.chat

</td>
<td>

启用 Ollama 聊天模型。

</td>
<td>

ollama

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.model

</td>
<td>

要使用的[受支持模型](https://github.com/ollama/ollama?tab=readme-ov-file#model-library)名称。

</td>
<td>

mistral

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.format

</td>
<td>

返回响应的格式。接受 `"json"`（任意 JSON 结构）或 JSON Schema 对象（强制结构）。有关详细信息，请参阅[结构化输出](#_structured_outputs)。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.keep_alive

</td>
<td>

控制在请求之后模型保持加载到内存中的时长

</td>
<td>

5m

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.think

</td>
<td>

控制模型是否在给出最终答案之前输出其推理跟踪。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

其余的 `options` 属性基于 [Ollama 有效参数与值](https://github.com/ollama/ollama/blob/main/docs/modelfile.md#valid-parameters-and-values) 和 [Ollama 类型](https://github.com/ollama/ollama/blob/main/api/types.go)。默认值基于 [Ollama 类型默认值](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364)。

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

spring.ai.ollama.chat.numa

</td>
<td>

是否使用 NUMA。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-ctx

</td>
<td>

设置用于生成下一个 token 的上下文窗口大小。

</td>
<td>

2048

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-batch

</td>
<td>

Prompt 处理的最大批次大小。

</td>
<td>

512

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-gpu

</td>
<td>

发送到 GPU 的层数。在 macOS 上默认为 1 以启用 metal 支持，0 表示禁用。此处的 1 表示应动态设置 NumGPU

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.main-gpu

</td>
<td>

当使用多个 GPU 时，此选项控制哪个 GPU 用于小张量，因为在所有 GPU 之间分配计算的开销不划算。该 GPU 将使用稍多的 VRAM 来存储临时结果的暂存缓冲区。

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.low-vram

</td>
<td>

-

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.f16-kv

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.logits-all

</td>
<td>

返回所有 token 的 logits，而不仅仅是最后一个。若要使补全能够返回 logprobs，必须将此项设为 true。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.vocab-only

</td>
<td>

仅加载词表，不加载权重。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.use-mmap

</td>
<td>

默认情况下，模型会映射到内存中，这允许系统仅在需要时按需加载模型的必要部分。但是，如果模型大于 RAM 总量，或者系统可用内存较低，使用 mmap 可能会增加换页（pageouts）的风险，从而对性能产生负面影响。禁用 mmap 会导致加载时间变慢，但如果您未使用 mlock，则可能会减少换页。请注意，如果模型大于 RAM 总量，关闭 mmap 将导致模型根本无法加载。

</td>
<td>

null

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.use-mlock

</td>
<td>

将模型锁定在内存中，防止其在进行内存映射时被交换出去。这可以提高性能，但会牺牲内存映射的一些优势，因为它需要更多 RAM 才能运行，并且由于模型需要加载到 RAM 中，可能会降低加载速度。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-thread

</td>
<td>

设置计算期间使用的线程数。默认情况下，Ollama 将检测此项以获得最佳性能。建议将此值设置为系统拥有的物理 CPU 核心数（而非逻辑核心数）。0 = 由运行时决定

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-keep

</td>
<td>

-

</td>
<td>

4

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.seed

</td>
<td>

设置用于生成的随机数种子。将其设置为特定数字将使模型针对相同的 Prompt 生成相同的文本。

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-predict

</td>
<td>

生成文本时要预测的最大 token 数量。（-1 = 无限生成，-2 = 填满上下文）

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.top-k

</td>
<td>

降低生成无意义内容的概率。较高的值（例如 100）将给出更多样化的答案，而较低的值（例如 10）将更加保守。

</td>
<td>

40

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.top-p

</td>
<td>

与 top-k 协同工作。较高的值（例如 0.95）将产生更多样化的文本，而较低的值（例如 0.5）将生成更集中和保守的文本。

</td>
<td>

0.9

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.min-p

</td>
<td>

top_p 的替代方案，旨在确保质量和多样性的平衡。形参 p 表示相对于最可能 token 的概率，某个 token 被考虑的最小概率。例如，当 p=0.05 且最可能 token 的概率为 0.9 时，值小于 0.045 的 logits 将被过滤掉。

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.tfs-z

</td>
<td>

无尾采样（Tail-free sampling）用于减少输出中可能性较低的 token 的影响。较高的值（例如 2.0）将进一步降低影响，而值 1.0 则禁用此设置。

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.typical-p

</td>
<td>

-

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.repeat-last-n

</td>
<td>

设置模型回溯多远以防止重复。（默认值：64，0 = 禁用，-1 = num_ctx）

</td>
<td>

64

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.temperature

</td>
<td>

模型的温度。提高温度会使模型的回答更具创造性。

</td>
<td>

0.8

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.repeat-penalty

</td>
<td>

设置对重复内容的惩罚力度。较高的值（例如 1.5）将更强力地惩罚重复，而较低的值（例如 0.9）将更加宽松。

</td>
<td>

1.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.presence-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.frequency-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat

</td>
<td>

启用 Mirostat 采样以控制困惑度（perplexity）。（默认值：0，0 = 禁用，1 = Mirostat，2 = Mirostat 2.0）

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat-tau

</td>
<td>

控制输出的一致性与多样性之间的平衡。较低的值将产生更集中、更一致的文本。

</td>
<td>

5.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat-eta

</td>
<td>

影响算法对生成文本反馈做出响应的速度。较低的学习率会导致调整较慢，而较高的学习率将使算法响应更敏捷。

</td>
<td>

0.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.penalize-newline

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.stop

</td>
<td>

设置要使用的停止序列。当遇到此模式时，LLM 将停止生成文本并返回。可以通过在 modelfile 中指定多个独立的 stop 参数来设置多个停止模式。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.tool-callbacks

</td>
<td>

要向 ChatModel 注册的工具回调。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: tip
所有以 `spring.ai.ollama.chat` 为前缀的属性都可以通过在 `Prompt` 调用中添加特定于请求的[运行时选项](#chat-options)在运行时进行重写。
:::

## 运行时选项 {#chat-options}

[OllamaChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) 类提供了模型配置，例如要使用的模型、温度、思考模式等。

::: warning
`OllamaOptions` 类已被弃用。请改用适用于聊天模型的 `OllamaChatOptions` 和适用于嵌入模型的 `OllamaEmbeddingOptions`。新类提供了类型安全、特定于模型的配置选项。
:::

启动时，可以使用 `OllamaChatModel(api, options)` 构造函数或 `spring.ai.ollama.chat.*` 属性配置默认选项。

在运行时，你可以通过向 `Prompt` 调用添加特定于请求的新选项来重写默认选项。
例如，为特定请求重写默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_1)
            .temperature(0.4)
            .build()
    ));
```

::: tip
除了特定于模型的 [OllamaChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) 之外，你还可以使用通用的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，该实例通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 自动拉取模型 {#auto-pulling-models}

当 Ollama 实例中没有相应模型时，Spring AI Ollama 可以自动拉取模型。
该功能对于开发和测试以及将应用程序部署到新环境特别有用。

::: tip
你也可以按名称拉取数以千计的免费 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
:::

拉取模型有三种策略：

- `always`（定义在 `PullModelStrategy.ALWAYS` 中）：始终拉取模型，即使该模型已存在也是如此。适用于确保使用的是最新版本的模型。
- `when_missing`（定义在 `PullModelStrategy.WHEN_MISSING` 中）：仅在模型尚不可用时才拉取。这可能会导致使用旧版本的模型。
- `never`（定义在 `PullModelStrategy.NEVER` 中）：从不自动拉取模型。

::: danger
由于下载模型可能存在延迟，不建议在生产环境中使用自动拉取。建议预先评估并提前下载所需的模型。
:::

通过配置属性和默认选项定义的所有模型都可以在启动时自动拉取。
你可以使用配置属性来配置拉取策略、超时时间和最大重试次数：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        timeout: 60s
        max-retries: 1
```

::: danger
在 Ollama 中所有指定的模型准备就绪之前，应用程序不会完成初始化。根据模型大小和网络连接速度，这可能会显著减慢应用程序的启动时间。
:::

你可以在启动时初始化其他模型，这对于运行时动态使用的模型非常有用：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          additional-models:
            - llama3.2
            - qwen2.5
```

如果你希望将拉取策略仅应用于特定类型的模型，可以在初始化任务中排除聊天模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          include: false
```

此配置会将拉取策略应用于除聊天模型之外的所有模型。

## 工具调用 {#_tool_calling}

`OllamaChatModel` 支持工具调用。模型可以请求执行工具，但本身不运行工具——由 Spring AI 处理执行。

::: tip
你需要 Ollama 0.2.8 或更高版本才能使用工具调用，需要 Ollama 0.4.6 或更高版本才能在流式模式下使用它。
:::

对于大多数应用程序，请使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient`——请参阅[工具调用](../tools.md)。对于需要自行驱动循环的底层控制，请参阅 [ChatModel 工具调用](../tools/chatmodel-tool-calling.md)。

## 思考模式（推理） {#_thinking_mode_reasoning}

Ollama 为推理模型支持思考模式，这些模型在提供最终答案之前可以输出其内部推理过程。此功能适用于 Qwen3、DeepSeek-v3.1、DeepSeek R1 和 GPT-OSS 等模型。

::: tip
思考模式有助于你了解模型的推理过程，并可以提高复杂问题的回答质量。
:::

::: warning
**默认行为（Ollama 0.12+）**：具备思考能力的模型（例如 `qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1`）在未显式设置 think 选项时**默认自动启用思考**。标准模型（例如 `qwen2.5:*`、`llama3.2`）默认不启用思考。要显式控制此行为，请使用 `.enableThinking()` 或 `.disableThinking()`。
:::

### 启用思考模式 {#_enabling_thinking_mode}

大多数模型（Qwen3、DeepSeek-v3.1、DeepSeek R1）支持简单的布尔值启用/禁用：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "How many letter 'r' are in the word 'strawberry'?",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

// 访问思考过程
String thinking = response.getResult().getMetadata().get("thinking");
String answer = response.getResult().getOutput().getText();
```

你也可以显式禁用思考：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What is 2+2?",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .disableThinking()
            .build()
    ));
```

### 思考级别（仅限 GPT-OSS） {#_thinking_levels_gpt_oss_only}

GPT-OSS 模型需要显式的思考级别，而不是布尔值：

```java
// 低思考级别
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate a short headline",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkLow()
            .build()
    ));

// 中思考级别
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this dataset",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkMedium()
            .build()
    ));

// 高思考级别
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex problem",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkHigh()
            .build()
    ));
```

### 访问思考内容 {#_accessing_thinking_content}

思考内容可以在响应元数据中获取：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Calculate 17 × 23",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .enableThinking()
            .build()
    ));

// 获取推理过程
String thinking = response.getResult().getMetadata().get("thinking");
System.out.println("Reasoning: " + thinking);
// 输出: "17 × 20 = 340, 17 × 3 = 51, 340 + 51 = 391"

// 获取最终答案
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
// 输出: "The answer is 391"
```

### 带有思考的流式传输 {#_streaming_with_thinking}

思考模式同样适用于流式响应：

```java
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt(
        "Explain quantum entanglement",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

stream.subscribe(response -> {
    String thinking = response.getResult().getMetadata().get("thinking");
    String content = response.getResult().getOutput().getText();

    if (thinking != null && !thinking.isEmpty()) {
        System.out.println("[Thinking] " + thinking);
    }
    if (content != null && !content.isEmpty()) {
        System.out.println("[Response] " + content);
    }
});
```

::: info
当思考被禁用或未设置时，`thinking` 元数据字段将为 null 或为空。
:::

## 多模态 {#_multimodal}

多模态是指模型同时理解和处理来自不同来源的信息（包括文本、图像、音频和其他数据格式）的能力。

Ollama 中支持多模态的一些模型包括 [LLaVA](https://ollama.com/library/llava) 和 [BakLLaVA](https://ollama.com/library/bakllava)（请参阅[完整列表](https://ollama.com/search?c=vision)）。
有关更多详细信息，请参阅 [LLaVA: Large Language and Vision Assistant](https://llava-vl.github.io/)。

Ollama [Message API](https://github.com/ollama/ollama/blob/main/docs/api.md#parameters-1) 提供了一个 "images" 参数，用于在消息中合并 Base64 编码的图像列表。

Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
该类型包含有关消息中媒体附件的数据和详细信息，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来获取原始媒体数据。

以下是摘自 [OllamaChatModelMultimodalIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/test/java/org/springframework/ai/ollama/OllamaChatModelMultimodalIT.java) 的简单代码示例，演示了用户文本与图像的结合。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OllamaChatOptions.builder().model(OllamaModel.LLAVA)).build());
```

该示例展示了一个模型将 `multimodal.test.png` 图像作为输入：

![多模态测试图像](/spring-ai/multimodal.test.png)

以及文本消息 "Explain what do you see on this picture?"，并生成如下响应：

```text
The image shows a small metal basket filled with ripe bananas and red apples. The basket is placed on a surface,
which appears to be a table or countertop, as there's a hint of what seems like a kitchen cabinet or drawer in
the background. There's also a gold-colored ring visible behind the basket, which could indicate that this
photo was taken in an area with metallic decorations or fixtures. The overall setting suggests a home environment
where fruits are being displayed, possibly for convenience or aesthetic purposes.
```

## 结构化输出 {#_structured_outputs}

Ollama 提供了自定义的[结构化输出](https://ollama.com/blog/structured-outputs) API，以确保模型生成的响应严格符合你提供的 `JSON Schema`。
除了现有的 Spring AI 与模型无关的[结构化输出](../structured-output.md)之外，这些 API 还提供了更强的控制力和精度。

### 结构化输出的两种模式 {#_two_modes_for_structured_output}

Ollama 通过 `format` 参数支持两种不同的结构化输出模式：

1. ***简单的 "json" 格式***：指示 Ollama 返回任意有效的 JSON 结构（模式不可预测）
2. ***JSON Schema 格式***：指示 Ollama 返回符合特定模式的 JSON（结构可预测）

#### 简单的 "json" 格式 {#_simple_json_format}

当你需要 JSON 输出但不需要特定结构时使用此选项：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .format("json")  // 任意有效 JSON
            .build()
    ));
```

模型可以返回其选择的任意 JSON 结构：

```json
["France", "Germany", "Italy"]
// 或
{"countries": ["France", "Germany", "Italy"]}
// 或
{"data": {"european_countries": ["France", "Germany", "Italy"]}}
```

#### JSON Schema 格式（生产环境推荐） {#_json_schema_format_recommended_for_production}

当你需要有保证的、可预测的结构时使用此选项：

```java
String jsonSchema = """
{
    "type": "object",
    "properties": {
        "countries": {
            "type": "array",
            "items": { "type": "string" }
        }
    },
    "required": ["countries"]
}
""";

ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .outputSchema(jsonSchema)  // 强制执行的模式
            .build()
    ));
```

模型***必须***返回此完全相同的结构：

```json
{"countries": ["France", "Germany", "Italy"]}
```

### 配置 {#_configuration}

Spring AI 允许你使用 `OllamaChatOptions` 构建器以编程方式配置响应格式。

#### 将聊天选项构建器与 JSON Schema 结合使用 {#_using_the_chat_options_builder_with_json_schema}

你可以使用 `OllamaChatOptions` 构建器以编程方式设置响应格式：

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "steps": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "explanation": { "type": "string" },
                            "output": { "type": "string" }
                        },
                        "required": ["explanation", "output"],
                        "additionalProperties": false
                    }
                },
                "final_answer": { "type": "string" }
            },
            "required": ["steps", "final_answer"],
            "additionalProperties": false
        }
        """;

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_2.getName())
            .outputSchema(jsonSchema)  // 以字符串形式传递 JSON Schema
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
```

#### 与 BeanOutputConverter 实用工具集成 {#_integrating_with_beanoutputconverter_utilities}

你可以利用现有的 [BeanOutputConverter](../structured-output/converters.md#_bean_output_converter) 实用工具从领域对象自动生成 JSON Schema，并随后将结构化响应转换为领域特定实例：

```java
record MathReasoning(
    @JsonProperty(required = true, value = "steps") Steps steps,
    @JsonProperty(required = true, value = "final_answer") String finalAnswer) {

    record Steps(
        @JsonProperty(required = true, value = "items") Items[] items) {

        record Items(
            @JsonProperty(required = true, value = "explanation") String explanation,
            @JsonProperty(required = true, value = "output") String output) {
        }
    }
}

var outputConverter = new BeanOutputConverter<>(MathReasoning.class);

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_2.getName())
            .outputSchema(outputConverter.getJsonSchema())  // 以字符串形式获取 JSON Schema
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
```

::: info
请确保使用 `@JsonProperty(required = true,&#8230;&#8203;)` 注解来生成将字段准确标记为 `required` 的模式。
虽然这对于 JSON Schema 来说是可选的，但建议这样做以确保结构化响应正常工作。
:::

### API 方法：`.format()` 与 `.outputSchema()` {#_api_methods_format_vs_outputschema}

Spring AI 提供了两种配置结构化输出的方法：

| 方法 | 用例 | 示例 |
| --- | --- | --- |
| `.format("json")` | 简单 JSON 模式 - 任意结构 | `.format("json")` |
| `.outputSchema(jsonSchemaString)` | JSON Schema 模式 - 强制结构 | `.outputSchema("{\"type\":\"object\",…}")` |
| `.format(mapObject)` | JSON Schema 模式 - 替代 API | `.format(new JsonMapper().readValue(schema, Map.class))` |

::: tip
对于大多数用例，使用 `.outputSchema(jsonSchemaString)` 进行 JSON Schema 验证，或使用 `.format("json")` 进行简单的 JSON 输出。
系统也支持 `.format(Map)` 方法，但需要手动解析 JSON。
:::

## OpenAI API 兼容性 {#_openai_api_compatibility}

Ollama 兼容 OpenAI API，你可以使用 [Spring AI OpenAI](./openai-chat.md) 客户端与 Ollama 通信并使用工具。
为此，你需要将 OpenAI 基础 URL 配置为你的 Ollama 实例：`spring.ai.openai.chat.base-url=http://localhost:11434/v1`，并选择提供的 Ollama 模型之一：`spring.ai.openai.chat.model=mistral`。

::: tip
在 Ollama 中使用 OpenAI 客户端时，你可以使用 [`extraBody` 选项](./openai-chat.md#openai-compatible-servers)传递特定于 Ollama 的参数（如 `top_k`、`repeat_penalty`、`num_predict`）。
这使你可以在使用 OpenAI 客户端的同时充分利用 Ollama 的全部功能。
:::

![Ollama OpenAI API 兼容性](/spring-ai/spring-ai-ollama-over-openai.jpg)

### 通过 OpenAI 兼容性获取推理内容 {#_reasoning_content_via_openai_compatibility}

Ollama 兼容 OpenAI 的端点为具备思考能力的模型（例如 `qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1`）支持 `reasoning_content` 字段。
在将 Spring AI OpenAI 客户端与 Ollama 结合使用时，模型的推理过程会被自动捕获并通过响应元数据提供。

::: info
这是使用 Ollama 原生思考模式 API（如上文[思考模式（推理）](#_thinking_mode_reasoning)中所述）的替代方法。
这两种方法都适用于 Ollama 的思考模型，但兼容 OpenAI 的端点使用 `reasoning_content` 字段名而不是 `thinking`。
:::

以下是通过 OpenAI 客户端访问来自 Ollama 的推理内容的示例：

```java
// 配置 Spring AI OpenAI 客户端指向 Ollama
@Configuration
class OllamaConfig {
    @Bean
    OpenAiChatModel ollamaChatModel() {
        return OpenAiChatModel.builder()
            .options(OpenAiChatOptions.builder()
                .baseUrl("http://localhost:11434/v1")
                .apiKey("ollama")
                .model("deepseek-r1")  // 或 qwen3、deepseek-v3.1 等
                .build())
            .build();
    }
}

// 在具备思考能力的模型中使用该模型
ChatResponse response = chatModel.call(
    new Prompt("How many letter 'r' are in the word 'strawberry'?"));

// 从元数据中访问推理过程
String reasoning = response.getResult().getMetadata().get("reasoningContent");
if (reasoning != null && !reasoning.isEmpty()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning);
}

// 获取最终答案
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
```

::: tip
Ollama (0.12+) 中具备思考能力的新模型在通过兼容 OpenAI 的端点访问时会自动启用思考模式。
无需额外配置即可自动捕获推理内容。
:::

请查看 [OllamaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/OllamaWithOpenAiChatModelIT.java) 测试以获取基于 Spring AI OpenAI 使用 Ollama 的示例。

## HuggingFace 模型 {#_huggingface_models}

Ollama 开箱即用地支持访问所有 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 聊天模型。
你可以按名称拉取其中任意模型：`ollama pull hf.co/<username>/<model-repository>` 或配置自动拉取策略：[自动拉取模型](#auto-pulling-models)：

```
spring.ai.ollama.chat.model=hf.co/bartowski/gemma-2-2b-it-GGUF
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.chat.model`：指定要使用的 [Hugging Face GGUF 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
- `spring.ai.ollama.init.pull-model-strategy=always`：（可选）在启动时启用自动模型拉取。
  对于生产环境，应预先下载模型以避免延迟：`ollama pull hf.co/bartowski/gemma-2-2b-it-GGUF`。

## 示例控制器 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-ollama` 添加到你的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加一个 `application.yaml` 文件，以启用和配置 Ollama 聊天模型：

```yaml
spring:
  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        options:
          model: mistral
          temperature: 0.7
```

::: tip
将 `base-url` 替换为你的 Ollama 服务器 URL。
:::

这将创建一个你可以注入到类中的 `OllamaChatModel` 实现。
以下是一个使用聊天模型生成文本的简单 `@RestController` 类示例。

```java
@RestController
public class ChatController {

    private final OllamaChatModel chatModel;

    @Autowired
    public ChatController(OllamaChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }

}
```

## 手动配置 {#_manual_configuration}

如果你不想使用 Spring Boot 自动配置，可以在应用程序中手动配置 `OllamaChatModel`。
[OllamaChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/OllamaChatModel.java) 实现了 `ChatModel` 和 `StreamingChatModel`，并使用[底层 OllamaApi 客户端](#low-level-api)连接到 Ollama 服务。

若要使用它，请将 `spring-ai-ollama` 依赖项添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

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
请参阅[依赖项管理](../../getting-started.md#dependency-management)小节将 Spring AI BOM 添加到你的构建文件中。
:::

::: tip
`spring-ai-ollama` 依赖项还提供了对 `OllamaEmbeddingModel` 的访问。
有关 `OllamaEmbeddingModel` 的更多信息，请参阅 [Ollama 嵌入模型](../embeddings/ollama-embeddings.html)小节。
:::

接下来，创建一个 `OllamaChatModel` 实例并使用它发送文本生成请求：

```java
var ollamaApi = OllamaApi.builder().build();

var chatModel = OllamaChatModel.builder()
                    .ollamaApi(ollamaApi)
                    .options(
                        OllamaChatOptions.builder()
                            .model(OllamaModel.MISTRAL)
                            .temperature(0.9)
                            .build())
                    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或使用流式响应
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OllamaChatOptions` 提供了所有聊天请求的配置信息。

## 底层 OllamaApi 客户端 {#low-level-api}

[OllamaApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaApi.java) 为 Ollama 聊天补全 API [Ollama Chat Completion API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-a-chat-completion) 提供了一个轻量级 Java 客户端。

以下类图说明了 `OllamaApi` 聊天接口和构建块：

![OllamaApi 聊天补全 API 图](/spring-ai/ollama-chat-completion-api.jpg)

::: info
`OllamaApi` 是一个底层 API，不建议直接使用。请改用 `OllamaChatModel`。
:::

以下是一个简单的代码段，展示了如何以编程方式使用该 API：

```java
OllamaApi ollamaApi = new OllamaApi("YOUR_HOST:YOUR_PORT");

// 同步请求
var request = ChatRequest.builder("orca-mini")
    .stream(false) // 非流式
    .messages(List.of(
            Message.builder(Role.SYSTEM)
                .content("You are a geography teacher. You are talking to a student.")
                .build(),
            Message.builder(Role.USER)
                .content("What is the capital of Bulgaria and what is the size? "
                        + "What is the national anthem?")
                .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build())
    .build();

ChatResponse response = this.ollamaApi.chat(this.request);

// 流式请求
var request2 = ChatRequest.builder("orca-mini")
    .ttream(true) // 流式
    .messages(List.of(Message.builder(Role.USER)
        .content("What is the capital of Bulgaria and what is the size? " + "What is the national anthem?")
        .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build().toMap())
    .build();

Flux<ChatResponse> streamingResponse = this.ollamaApi.streamingChat(this.request2);
```