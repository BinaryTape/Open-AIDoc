# Ollama Embeddings

使用 [Ollama](https://ollama.ai/)，你可以在本地运行各种 [AI 模型](https://ollama.com/search?c=embedding)并从中生成向量嵌入（Embeddings）。
向量嵌入是一个由浮点数构成的向量（列表）。
两个向量之间的距离用于衡量它们的相关性。
距离较小表示相关性较高，距离较大表示相关性较低。

`OllamaEmbeddingModel` 实现利用了 Ollama [Embeddings API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-embeddings) 端点。

## 前提条件 {#_prerequisites}

首先，你需要访问一个 Ollama 实例。
有几种选择，包括以下方式：

- 在本地计算机上[下载并安装 Ollama](https://ollama.com/download)。
- 配置并[通过 Testcontainers 运行 Ollama](../../../evaluation/testcontainers.md)。

你可以从 [Ollama 模型库](https://ollama.com/search?c=embedding)中拉取要在应用程序中使用的模型：

```shellscript
ollama pull <model-name>
```

你也可以拉取数千个免费 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)中的任意一个：

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

此外，你还可以启用自动下载所需模型的选项：[自动拉取模型](#auto-pulling-models)。

## 自动配置 {#_auto_configuration}

Spring AI 为 Ollama 向量嵌入模型（Embedding Model）提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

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
有关将 Spring AI BOM 添加到构建文件的说明，请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分。
Spring AI 构件已发布在 Maven Central 和 Spring Snapshot 仓库中。
有关将这些仓库添加到构建系统的说明，请参阅“仓库”部分。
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

等待拉取模型的超时时间。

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

spring.ai.ollama.init.embedding.include

</td>
<td>

在初始化任务中是否包含此类型的模型。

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

除了通过默认属性配置的模型之外，还需要初始化的其他模型。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 向量嵌入属性 {#_embedding_properties}

::: info
向量嵌入自动配置的启用与禁用现在通过带有前缀 `spring.ai.model.embedding` 的顶级属性进行配置。

若要启用，设置 spring.ai.model.embedding=ollama（默认已启用）

若要禁用，设置 spring.ai.model.embedding=none（或任何不匹配 ollama 的值）

进行此项更改是为了支持配置多个模型。
:::

前缀 `spring.ai.ollama.embedding` 是配置 Ollama 向量嵌入模型的属性前缀。
它包括 Ollama 请求（高级）参数（例如 `model`、`keep-alive` 和 `truncate`）以及 Ollama 模型属性。

以下是 Ollama 向量嵌入模型的高级请求参数：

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

spring.ai.model.embedding

</td>
<td>

启用 Ollama 向量嵌入模型自动配置。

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

要使用的[受支持模型](https://github.com/ollama/ollama?tab=readme-ov-file#model-library)名称。
你可以使用专用的[向量嵌入模型](https://ollama.com/search?c=embedding)类型

</td>
<td>

mxbai-embed-large

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.keep-alive

</td>
<td>

控制请求完成后模型在内存中保持加载状态的时长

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

截断每个输入的末尾以适应上下文长度。如果为 false 且超出上下文长度，则返回错误。

</td>
<td>

true

</td>
</tr>
</tbody>
</table>

::: tip
所有以 `spring.ai.ollama.embedding` 为前缀的属性都可以在运行时通过向 `EmbeddingRequest` 调用添加特定于请求的[运行时选项](#embedding-options)来进行重写。
:::

## 运行时选项 {#embedding-options}

[OllamaEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaEmbeddingOptions.java) 提供了 Ollama 配置，例如要使用的模型、底层 GPU 与 CPU 调优等。

::: warning
`OllamaOptions` 类已被移除。
聊天模型请使用 `OllamaChatOptions`，向量嵌入模型请使用 `OllamaEmbeddingOptions`。
:::

也可以使用 `spring.ai.ollama.embedding` 属性来配置默认选项。

在启动时，使用 `OllamaEmbeddingModel.builder().options(…)` 配置用于所有向量嵌入请求的默认选项。
在运行时，你可以使用 `OllamaEmbeddingOptions` 实例作为 `EmbeddingRequest` 的一部分来重写默认选项。

例如，为特定请求重写默认模型名称：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name")
            .truncate(false)
            .build()));
```

## 自动拉取模型 {#auto-pulling-models}

当 Ollama 实例中不存在所需模型时，Spring AI Ollama 可以自动拉取模型。
该功能对于开发和测试以及将应用程序部署到新环境尤为实用。

::: tip
你也可以按名称拉取数千个免费 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)中的任意一个。
:::

拉取模型有三种策略：

- `always`（定义在 `PullModelStrategy.ALWAYS` 中）：始终拉取模型，即使该模型已存在。适用于确保使用最新版本的模型。
- `when_missing`（定义在 `PullModelStrategy.WHEN_MISSING` 中）：仅在模型尚不可用时才拉取。这可能会导致使用旧版本的模型。
- `never`（定义在 `PullModelStrategy.NEVER` 中）：从不自动拉取模型。

::: danger
由于下载模型可能会造成延迟，因此不建议在生产环境中使用自动拉取。
相反，请考虑提前评估并预先下载所需的模型。
:::

所有通过配置属性和默认选项定义的模型均可在启动时自动拉取。
你可以使用配置属性配置拉取策略、超时时间以及最大重试次数：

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
在 Ollama 中所有指定的模型准备就绪之前，应用程序不会完成初始化。
根据模型大小和网络连接速度，这可能会显著延长应用程序的启动时间。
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

如果你希望仅对特定类型的模型应用拉取策略，可以从初始化任务中排除向量嵌入模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          include: false
```

此配置将把拉取策略应用于除向量嵌入模型之外的所有模型。

## HuggingFace 模型 {#_huggingface_models}

Ollama 开箱即用支持访问所有 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 向量嵌入模型。
你可以按名称拉取这些模型：`ollama pull hf.co/<username>/<model-repository>`，或者配置自动拉取策略：[自动拉取模型](#auto-pulling-models)：

```
spring.ai.ollama.embedding.model=hf.co/mixedbread-ai/mxbai-embed-large-v1
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.embedding.model`：指定要使用的 [Hugging Face GGUF 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
- `spring.ai.ollama.init.pull-model-strategy=always`：（可选）在启动时启用自动模型拉取。
  对于生产环境，应预先下载模型以避免延迟：`ollama pull hf.co/mixedbread-ai/mxbai-embed-large-v1`。

## 控制器示例 {#_sample_controller}

这将创建一个可以注入到类中的 `EmbeddingModel` 实现。
下面是一个使用 `EmbeddingModel` 实现的简单 `@Controller` 类示例。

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
为此，请将 spring-ai-ollama 依赖项添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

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
有关将 Spring AI BOM 添加到构建文件的说明，请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分。
:::

::: info
`spring-ai-ollama` 依赖项还提供了对 `OllamaChatModel` 的访问。
有关 `OllamaChatModel` 的更多信息，请参阅 [Ollama 聊天客户端](./chat.md)部分。
:::

接下来，创建一个 `OllamaEmbeddingModel` 实例，并使用专用的 `chroma/all-minilm-l6-v2-f32` 向量嵌入模型计算两个输入文本的向量嵌入：

```java
var ollamaApi = OllamaApi.builder().build();

var embeddingModel = OllamaEmbeddingModel.builder()
    .ollamaApi(ollamaApi)
    .options(OllamaEmbeddingOptions.builder()
        .model("chroma/all-minilm-l6-v2-f32")
        .build())
    .build();

EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("chroma/all-minilm-l6-v2-f32")
            .truncate(false)
            .build()));
```

`OllamaEmbeddingOptions` 为所有向量嵌入请求提供配置信息。