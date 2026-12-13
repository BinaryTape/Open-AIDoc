# Ollama 嵌入

使用 [Ollama](https://ollama.ai/)，你可以在本地运行各种 [AI 模型](https://ollama.com/search?c=embedding)并从中生成嵌入（embeddings）。
嵌入是一个浮点数向量（列表）。
两个向量之间的距离用于衡量它们的相关性。
距离较小表示相关性较高，距离较大表示相关性较低。

`OllamaEmbeddingModel` 实现利用了 Ollama [Embeddings API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-embeddings) 端点。

## 前提条件 {#_prerequisites}

首先，你需要访问一个 Ollama 实例。有几种选择，包括以下几种：

- 在本地计算机上[下载并安装 Ollama](https://ollama.com/download)。
- 配置并通过 [Testcontainers 运行 Ollama](../testcontainers.md)。

你可以从 [Ollama 模型库](https://ollama.com/search?c=embedding)拉取希望在应用程序中使用的模型：

```shellscript
ollama pull <model-name>
```

你还可以拉取数以千计的免费 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)中的任意模型：

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

或者，你也可以启用自动下载所需模型的选项：[自动拉取模型](#auto-pulling-models)。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置和 starter 模块的构件名称发生了重大变化。
欲了解更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 Ollama 嵌入模型提供了 Spring Boot 自动配置。
要启用它，请在你的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中添加以下依赖项：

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
请参阅[依赖管理](../../getting-started.md#dependency-management)小节将 Spring AI BOM 添加到你的构建文件中。
Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅仓库（Repositories）小节以将这些仓库添加到你的构建系统中。
:::

### 基础属性 {#_base_properties}

前缀 `spring.ai.ollama` 是用于配置与 Ollama 连接的属性前缀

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

运行 Ollama API 服务器的基础 URL。

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

以下是用于初始化 Ollama 集成以及[自动拉取模型](#auto-pulling-models)的属性。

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

是否在启动时拉取模型以及如何拉取。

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

拉取模型时的等待超时时间。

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

拉取模型操作的最大重试次数。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.embedding.include

</td>
<td>

在初始化任务中包含此类模型。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.embedding.additional-models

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

### 嵌入属性 {#_embedding_properties}

::: info
嵌入自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

如需启用，设置 spring.ai.model.embedding=ollama（默认已启用）

如需禁用，设置 spring.ai.model.embedding=none（或任何不匹配 ollama 的值）

进行此项更改是为了支持配置多个模型。
:::

前缀 `spring.ai.ollama.embedding` 是配置 Ollama 嵌入模型的属性前缀。
它包含 Ollama 请求（高级）参数（例如 `model`、`keep-alive` 和 `truncate`）以及 Ollama 模型属性。

以下是 Ollama 嵌入模型的高级请求参数：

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

spring.ai.ollama.embedding.enabled（已移除且不再有效）

</td>
<td>

启用 Ollama 嵌入模型自动配置。

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

启用 Ollama 嵌入模型自动配置。

</td>
<td>

ollama

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.model

</td>
<td>

要使用的[受支持模型](https://github.com/ollama/ollama?tab=readme-ov-file#model-library)的名称。
你可以使用专用的[嵌入模型](https://ollama.com/search?c=embedding)类型

</td>
<td>

mxbai-embed-large

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.keep_alive

</td>
<td>

控制在请求之后模型将保留在内存中的时间

</td>
<td>

5m

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.truncate

</td>
<td>

截断每个输入的末尾以适应上下文长度。如果为 false 且超出了上下文长度，则返回错误。

</td>
<td>

true

</td>
</tr>
</tbody>
</table>

其余 `options` 属性基于 [Ollama 有效参数与取值](https://github.com/ollama/ollama/blob/main/docs/modelfile.md#valid-parameters-and-values)和 [Ollama Types](https://github.com/ollama/ollama/blob/main/api/types.go)。默认值基于：[Ollama 类型默认值](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364)。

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

spring.ai.ollama.embedding.numa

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

spring.ai.ollama.embedding.num-ctx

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

spring.ai.ollama.embedding.num-batch

</td>
<td>

Prompt 处理的最大批大小。

</td>
<td>

512

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-gpu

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

spring.ai.ollama.embedding.main-gpu

</td>
<td>

使用多个 GPU 时，此选项控制哪个 GPU 用于处理小张量（对于这些小张量，跨所有 GPU 拆分计算的开销是不划算的）。该 GPU 将使用稍多的显存来存储临时结果的暂存缓冲区。

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.low-vram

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

spring.ai.ollama.embedding.f16-kv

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

spring.ai.ollama.embedding.logits-all

</td>
<td>

返回所有 token 的 logits，而不仅仅是最后一个。要使补全返回 logprobs，必须将其设置为 true。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.vocab-only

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

spring.ai.ollama.embedding.use-mmap

</td>
<td>

默认情况下，模型会映射到内存中，这使系统能够根据需要仅加载模型的必要部分。但是，如果模型大于总 RAM 容量或系统可用内存不足，使用 mmap 可能会增加换出（pageouts）的风险，从而对性能产生负面影响。禁用 mmap 会导致加载时间变慢，但如果您未使用 mlock，则可能会减少换出。请注意，如果模型大于总 RAM 容量，关闭 mmap 将导致模型完全无法加载。

</td>
<td>

null

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.use-mlock

</td>
<td>

将模型锁定在内存中，防止其在内存映射时被换出。这可以提高性能，但会牺牲内存映射的部分优势，因为运行需要更多 RAM，且在模型加载到 RAM 中时可能会降低加载速度。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-thread

</td>
<td>

设置计算期间使用的线程数。默认情况下，Ollama 会自动检测以获得最佳性能。建议将此值设置为系统的物理 CPU 核心数（而非逻辑核心数）。0 = 由运行时决定

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-keep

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

spring.ai.ollama.embedding.seed

</td>
<td>

设置用于生成的随机数种子。将其设置为特定数字将使模型针对相同的 prompt 生成相同的文本。

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-predict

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

spring.ai.ollama.embedding.top-k

</td>
<td>

降低生成无意义内容的概率。较高的值（例如 100）将产生更多样化的答案，而较低的值（例如 10）将更加保守。

</td>
<td>

40

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.top-p

</td>
<td>

与 top-k 协同工作。较高的值（例如 0.95）将导致更多样化的文本，而较低的值（例如 0.5）将生成更加聚焦和保守的文本。

</td>
<td>

0.9

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.min-p

</td>
<td>

top_p 的替代方案，旨在确保质量和多样性之间的平衡。参数 p 表示候选 token 相对于最可能 token 概率的最小概率比例。例如，当 p=0.05 且最可能 token 的概率为 0.9 时，值小于 0.045 的 logits 将被过滤掉。

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.tfs-z

</td>
<td>

无尾采样（Tail-free sampling）用于减少不太可能的 token 对输出的影响。较高的值（例如 2.0）将进一步降低影响，而值为 1.0 时将禁用此设置。

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.typical-p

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

spring.ai.ollama.embedding.repeat-last-n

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

spring.ai.ollama.embedding.temperature

</td>
<td>

模型的温度。提高温度将使模型回答得更有创意。

</td>
<td>

0.8

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.repeat-penalty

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

spring.ai.ollama.embedding.presence-penalty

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

spring.ai.ollama.embedding.frequency-penalty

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

spring.ai.ollama.embedding.mirostat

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

spring.ai.ollama.embedding.mirostat-tau

</td>
<td>

控制输出的连贯性与多样性之间的平衡。较低的值将产生更加聚焦且连贯的文本。

</td>
<td>

5.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.mirostat-eta

</td>
<td>

影响算法对生成文本反馈的响应速度。较低的学习率会导致调整较慢，而较高的学习率会使算法响应更敏捷。

</td>
<td>

0.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.penalize-newline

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

spring.ai.ollama.embedding.stop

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

spring.ai.ollama.embedding.functions

</td>
<td>

在单次 prompt 请求中启用的函数调用（function calling）函数列表（按其名称标识）。具有这些名称的函数必须存在于 toolCallbacks 注册表中。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: tip
所有以 `spring.ai.ollama.embedding` 为前缀的属性都可以通过在 `EmbeddingRequest` 调用中添加特定于请求的[运行时选项](#embedding-options)在运行时进行覆盖。
:::

## 运行时选项 {#embedding-options}

[OllamaEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaEmbeddingOptions.java) 提供了 Ollama 配置，例如要使用的模型、底层 GPU 与 CPU 调优等。

::: warning
`OllamaOptions` 类已被弃用。请改为对聊天模型使用 `OllamaChatOptions`，对嵌入模型使用 `OllamaEmbeddingOptions`。这些新类提供了类型安全、特定于模型的配置选项。
:::

默认选项也可以使用 `spring.ai.ollama.embedding` 属性进行配置。

在启动时，使用 `OllamaEmbeddingModel(OllamaApi ollamaApi, OllamaEmbeddingOptions options)` 来配置用于所有嵌入请求的默认选项。
在运行时，你可以使用 `OllamaEmbeddingOptions` 实例作为 `EmbeddingRequest` 的一部分来覆盖默认选项。

例如，为特定请求覆盖默认模型名称：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name"))
            .truncates(false)
            .build());
```

## 自动拉取模型 {#auto-pulling-models}

当模型在你的 Ollama 实例中不可用时，Spring AI Ollama 可以自动拉取模型。
该功能对于开发和测试以及将应用程序部署到新环境特别有用。

::: tip
你还可以按名称拉取数以千计的免费 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)中的任意模型。
:::

拉取模型有三种策略：

- `always`（定义在 `PullModelStrategy.ALWAYS` 中）：始终拉取模型，即使它已可用。这对于确保使用最新版本的模型非常有用。
- `when_missing`（定义在 `PullModelStrategy.WHEN_MISSING` 中）：仅在模型尚不可用时才拉取模型。这可能会导致使用较旧版本的模型。
- `never`（定义在 `PullModelStrategy.NEVER` 中）：绝不自动拉取模型。

::: danger
由于下载模型时可能存在延迟，不建议在生产环境中使用自动拉取。建议提前评估并预先下载必要的模型。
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
在 Ollama 中所有指定的模型都就绪之前，应用程序将不会完成其初始化。根据模型大小和网络连接速度，这可能会显著减慢应用程序的启动时间。
:::

你可以在启动时初始化其他模型，这对于在运行时动态使用的模型非常有用：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          additional-models:
            - mxbai-embed-large
            - nomic-embed-text
```

如果只想将拉取策略应用于特定类型的模型，可以在初始化任务中排除嵌入模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          include: false
```

该配置会将拉取策略应用于除嵌入模型以外的所有模型。

## HuggingFace 模型 {#_huggingface_models}

Ollama 可以开箱即用访问所有 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 嵌入模型。
你可以按名称拉取这些模型中的任意一个：`ollama pull hf.co/<username>/<model-repository>`，或者配置自动拉取策略：[自动拉取模型](#auto-pulling-models)：

```
spring.ai.ollama.embedding.model=hf.co/mixedbread-ai/mxbai-embed-large-v1
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.embedding.model`：指定要使用的 [Hugging Face GGUF 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
- `spring.ai.ollama.init.pull-model-strategy=always`：（可选）在启动时启用自动模型拉取。
  对于生产环境，应预先下载模型以避免延迟：`ollama pull hf.co/mixedbread-ai/mxbai-embed-large-v1`。

## 示例控制器 {#_sample_controller}

这将创建一个你可以注入到类中的 `EmbeddingModel` 实现。
以下是使用 `EmbeddingModel` 实现的简单 `@Controller` 类示例。

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手动配置 {#_manual_configuration}

如果你没有使用 Spring Boot，可以手动配置 `OllamaEmbeddingModel`。
为此，请将 spring-ai-ollama 依赖项添加到项目的 Maven pom.xml 或 Gradle `build.gradle` 构建文件中：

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
请参阅[依赖管理](../../getting-started.md#dependency-management)小节将 Spring AI BOM 添加到你的构建文件中。
:::

::: info
`spring-ai-ollama` 依赖项还提供了对 `OllamaChatModel` 的访问。
有关 `OllamaChatModel` 的更多信息，请参阅 [Ollama 聊天客户端](../chat/ollama-chat.html)小节。
:::

接下来，创建一个 `OllamaEmbeddingModel` 实例，并使用专用嵌入模型 `chroma/all-minilm-l6-v2-f32` 为两个输入文本计算嵌入：

```java
var ollamaApi = OllamaApi.builder().build();

var embeddingModel = new OllamaEmbeddingModel(this.ollamaApi,
        OllamaEmbeddingOptions.builder()
			.model(OllamaModel.MISTRAL.id())
            .build());

EmbeddingResponse embeddingResponse = this.embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("chroma/all-minilm-l6-v2-f32"))
            .truncate(false)
            .build());
```

`OllamaEmbeddingOptions` 为所有嵌入请求提供配置信息。