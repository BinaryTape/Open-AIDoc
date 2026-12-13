# Transformers (ONNX) 嵌入

`TransformersEmbeddingModel` 是一个 `EmbeddingModel` 实现，它使用选定的[句子 transformer](https://www.sbert.net/)在本地计算[句子嵌入 (sentence embeddings)](https://www.sbert.net/examples/applications/computing-embeddings/README.html#sentence-embeddings-with-transformers)。

您可以使用任意 [HuggingFace 嵌入模型](https://huggingface.co/spaces/mteb/leaderboard)。

它使用序列化为 [Open Neural Network Exchange (ONNX)](https://onnx.ai/) 格式的[预训练](https://www.sbert.net/docs/pretrained_models.html) transformer 模型。

应用了 [Deep Java Library](https://djl.ai/) 和 Microsoft [ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html) 库来运行 ONNX 模型并在 Java 中计算嵌入。

## 前提条件 {#_prerequisites}

要在 Java 中运行，我们需要**将 Tokenizer 和 Transformer 模型序列化**为 `ONNX` 格式。

使用 optimum-cli 序列化 - 实现此目的的一种快速方法是使用 [optimum-cli](https://huggingface.co/docs/optimum/exporters/onnx/usage_guides/export_a_model#exporting-a-model-to-onnx-using-the-cli) 命令行工具。
以下代码段准备了一个 Python 虚拟环境，安装所需的软件包，并使用 `optimum-cli` 序列化（例如导出）指定的模型：

```bash
python3 -m venv venv
source ./venv/bin/activate
(venv) pip install --upgrade pip
(venv) pip install optimum onnx onnxruntime sentence-transformers
(venv) optimum-cli export onnx --model sentence-transformers/all-MiniLM-L6-v2 onnx-output-folder
```

该代码段将 [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) transformer 导出到 `onnx-output-folder` 文件夹中。后者包含嵌入模型所使用的 `tokenizer.json` 和 `model.onnx` 文件。

您也可以选择任意 Hugging Face transformer 标识符或提供直接的文件路径来替代 all-MiniLM-L6-v2。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置以及 starter 模块的构件名称发生了重大变化。
详情请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 ONNX Transformer 嵌入模型提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-transformers</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-transformers'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，以将 Spring AI BOM 添加到您的构建文件中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，以将这些仓库添加到您的构建系统中。
:::

若要对其进行配置，请使用 `spring.ai.embedding.transformer.*` 属性。

例如，将以下内容添加到您的 *application.properties* 文件中，以使用 [intfloat/e5-small-v2](https://huggingface.co/intfloat/e5-small-v2) 文本嵌入模型配置客户端：

```text
spring.ai.embedding.transformer.onnx.model-uri=https://huggingface.co/intfloat/e5-small-v2/resolve/main/model.onnx
spring.ai.embedding.transformer.tokenizer.uri=https://huggingface.co/intfloat/e5-small-v2/raw/main/tokenizer.json
```

支持的完整属性列表如下：

### 嵌入属性 {#_embedding_properties}

::: info
现在通过带有前缀 `spring.ai.model.embedding` 的顶级属性来配置嵌入自动配置的启用和禁用。

若要启用，设置 spring.ai.model.embedding=transformers（默认启用）

若要禁用，设置 spring.ai.model.embedding=none（或任何与 transformers 不匹配的值）

此项变更旨在支持多模型的配置。
:::

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.embedding.transformer.enabled（已移除且不再有效） | 启用 Transformer 嵌入模型。 | true |
| spring.ai.model.embedding | 启用 Transformer 嵌入模型。 | transformers |
| spring.ai.embedding.transformer.tokenizer.uri | 由 ONNX 引擎创建的预训练 HuggingFaceTokenizer 的 URI（例如 tokenizer.json）。 | onnx/all-MiniLM-L6-v2/tokenizer.json |
| spring.ai.embedding.transformer.tokenizer.options | HuggingFaceTokenizer 选项，例如 ‘addSpecialTokens’、‘modelMaxLength’、‘truncation’、‘padding’、‘maxLength’、‘stride’、‘padToMultipleOf’。留空则回退到默认值。 | empty |
| spring.ai.embedding.transformer.cache.enabled | 启用远程资源缓存。 | true |
| spring.ai.embedding.transformer.cache.directory | 用于缓存远程资源（例如 ONNX 模型）的目录路径 | ${java.io.tmpdir}/spring-ai-onnx-model |
| spring.ai.embedding.transformer.onnx.model-uri | 现有的预训练 ONNX 模型。 | onnx/all-MiniLM-L6-v2/model.onnx |
| spring.ai.embedding.transformer.onnx.model-output-name | ONNX 模型的输出节点名称，用于嵌入计算。 | last_hidden_state |
| spring.ai.embedding.transformer.onnx.gpu-device-id | 要在其上执行的 GPU 设备 ID。仅当 &gt;= 0 时适用，否则忽略。（需要额外的 onnxruntime_gpu 依赖项） | -1 |
| spring.ai.embedding.transformer.metadata-mode | 指定将 Document 内容和元数据的哪些部分用于计算嵌入。 | NONE |

### 错误与特殊情况 {#_errors_and_special_cases}

::: info
如果您看到类似 `Caused by: ai.onnxruntime.OrtException: Supplied array is ragged,..` 的错误，您还需要在 `application.properties` 中启用分词器填充（padding），如下所示：

```text
spring.ai.embedding.transformer.tokenizer.options.padding=true
```
:::

::: info
如果您遇到类似 `The generative output names don’t contain expected: last_hidden_state. Consider one of the available model outputs: token_embeddings, ….` 的错误，您需要根据您的模型将模型输出名称设置为正确的值。
请参考错误消息中列出的名称。
例如：

```text
spring.ai.embedding.transformer.onnx.model-output-name=token_embeddings
```
:::

::: info
如果您遇到类似 `ai.onnxruntime.OrtException: Error code - ORT_FAIL - message: Deserialize tensor onnx::MatMul_10319 failed.GetFileLength for ./model.onnx_data failed:Invalid fd was supplied: -1` 的错误，
这意味着您的模型大于 2 GB，并且被序列化为两个文件：`model.onnx` 和 `model.onnx_data`。

`model.onnx_data` 被称为[外部数据 (External Data)](https://onnx.ai/onnx/repo-docs/ExternalData.html#external-data)，并且应当位于与 `model.onnx` 相同的目录下。

目前唯一的临时解决方案是将较大的 `model.onnx_data` 复制到运行 Boot 应用程序的文件夹中。
:::

::: info
如果您遇到类似 `ai.onnxruntime.OrtException: Error code - ORT_EP_FAIL - message: Failed to find CUDA shared provider` 的错误，
这意味着您使用了 GPU 参数 `spring.ai.embedding.transformer.onnx.gpu-device-id`，但缺少 onnxruntime_gpu 依赖项。

```text
<dependency>
    <groupId>com.microsoft.onnxruntime</groupId>
    <artifactId>onnxruntime_gpu</artifactId>
</dependency>
```

请根据 CUDA 版本选择适当的 onnxruntime_gpu 版本（[ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html)）。
:::

## 手动配置 {#_manual_configuration}

如果您没有使用 Spring Boot，可以手动配置 Onnx Transformers 嵌入模型。
为此，请将 `spring-ai-transformers` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-transformers</artifactId>
</dependency>
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，以将 Spring AI BOM 添加到您的构建文件中。
:::

然后创建一个新的 `TransformersEmbeddingModel` 实例，并使用 `setTokenizerResource(tokenizerJsonUri)` 和 `setModelResource(modelOnnxUri)` 方法设置导出的 `tokenizer.json` 和 `model.onnx` 文件的 URI。（支持 `classpath:`、`file:` 或 `https:` URI 方案）。

如果未显式设置模型，`TransformersEmbeddingModel` 默认使用 [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2)：

<table>
<tbody>
<tr>
<td>

维度

</td>
<td>

384

</td>
</tr>
<tr>
<td>

平均性能

</td>
<td>

58.80

</td>
</tr>
<tr>
<td>

速度

</td>
<td>

14200 句子/秒

</td>
</tr>
<tr>
<td>

大小

</td>
<td>

80 MB

</td>
</tr>
</tbody>
</table>

以下代码段演示了如何手动使用 `TransformersEmbeddingModel`：

```java
TransformersEmbeddingModel embeddingModel = new TransformersEmbeddingModel();

// （可选）默认值为 classpath:/onnx/all-MiniLM-L6-v2/tokenizer.json
embeddingModel.setTokenizerResource("classpath:/onnx/all-MiniLM-L6-v2/tokenizer.json");

// （可选）默认值为 classpath:/onnx/all-MiniLM-L6-v2/model.onnx
embeddingModel.setModelResource("classpath:/onnx/all-MiniLM-L6-v2/model.onnx");

// （可选）默认值为 ${java.io.tmpdir}/spring-ai-onnx-model
// 默认情况下仅缓存 http/https 资源。
embeddingModel.setResourceCacheDirectory("/tmp/onnx-zoo");

// （可选）如果您看到类似以下错误，请设置分词器 padding：
// "ai.onnxruntime.OrtException: Supplied array is ragged, ..."
embeddingModel.setTokenizerOptions(Map.of("padding", "true"));

embeddingModel.afterPropertiesSet();

List<List<Double>> embeddings = this.embeddingModel.embed(List.of("Hello world", "World is big"));

```

::: info
如果您手动创建 `TransformersEmbeddingModel` 实例，则必须在设置属性之后且在使用客户端之前调用 `afterPropertiesSet()` 方法。
:::

首次调用 `embed()` 会下载大型 ONNX 模型并将其缓存到本地文件系统上。
因此，首次调用可能比平时耗时更长。
使用 `#setResourceCacheDirectory(<path>)` 方法可以设置存储 ONNX 模型的本地文件夹。
默认缓存文件夹为 `${java.io.tmpdir}/spring-ai-onnx-model`。

将 `TransformersEmbeddingModel` 创建为 `Bean` 会更加方便（也是推荐的做法）。
这样您就不必手动调用 `afterPropertiesSet()`。

```java
@Bean
public EmbeddingModel embeddingModel() {
   return new TransformersEmbeddingModel();
}
```