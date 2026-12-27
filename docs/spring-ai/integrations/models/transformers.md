# Transformers (ONNX) 嵌入

`TransformersEmbeddingModel` 是一个 `EmbeddingModel` 实现，它使用选定的 [sentence transformer](https://www.sbert.net/) 在本地计算[句子嵌入 (sentence embeddings)](https://sbert.net/examples/sentence_transformer/applications/computing-embeddings/README.html)。

你可以使用任何 [HuggingFace 嵌入模型](https://huggingface.co/spaces/mteb/leaderboard)。

它使用[预训练](https://www.sbert.net/docs/pretrained_models.html)的 Transformer 模型，并将其序列化为 [Open Neural Network Exchange (ONNX)](https://onnx.ai/) 格式。

使用 [Deep Java Library](https://djl.ai/) 和 Microsoft [ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html) 库在 Java 中运行 ONNX 模型并计算嵌入。

## 先决条件 {#_prerequisites}

要在 Java 中运行，我们需要**将分词器 (Tokenizer) 和 Transformer 模型序列化**为 `ONNX` 格式。

使用 optimum-cli 序列化 - 实现此操作的一个快捷方法是使用 [optimum-cli](https://huggingface.co/docs/optimum/exporters/onnx/usage_guides/export_a_model#exporting-a-model-to-onnx-using-the-cli) 命令行工具。
以下代码段准备了一个 Python 虚拟环境，安装所需的软件包，并使用 `optimum-cli` 序列化（例如导出）指定的模型：

```bash
python3 -m venv venv
source ./venv/bin/activate
(venv) pip install --upgrade pip
(venv) pip install optimum onnx onnxruntime sentence-transformers
(venv) optimum-cli export onnx --model sentence-transformers/all-MiniLM-L6-v2 onnx-output-folder
```

该代码段将 [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) transformer 导出到 `onnx-output-folder` 文件夹中。
后者包含嵌入模型所使用的 `tokenizer.json` 和 `model.onnx` 文件。

你可以选择任意 HuggingFace transformer 标识符来替代 all-MiniLM-L6-v2，也可以直接提供文件路径。

## 自动配置 {#_auto_configuration}

Spring AI 为 ONNX Transformer 嵌入模型提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-transformers</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-transformers'
}
```

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到你的构建文件中。
请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)章节，将这些仓库添加到你的构建系统中。
:::

若要对其进行配置，请使用 `spring.ai.embedding.transformer.*` 属性。

例如，将以下内容添加到你的 *application.properties* 文件中，以使用 [intfloat/e5-small-v2](https://huggingface.co/intfloat/e5-small-v2) 文本嵌入模型配置客户端：

```text
spring.ai.embedding.transformer.onnx.model-uri=https://huggingface.co/intfloat/e5-small-v2/resolve/main/model.onnx
spring.ai.embedding.transformer.tokenizer.uri=https://huggingface.co/intfloat/e5-small-v2/raw/main/tokenizer.json
```

支持的完整属性列表如下：

### 嵌入属性 {#_embedding_properties}

::: info
嵌入自动配置的启用和禁用现已通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

若要启用：spring.ai.model.embedding=transformers（默认启用）

若要禁用：spring.ai.model.embedding=none（或任何不匹配 transformers 的值）

进行此项更改是为了支持多模型的配置。
:::

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.embedding | 启用 Transformer 嵌入模型。 | transformers |
| spring.ai.embedding.transformer.tokenizer.uri | 由 ONNX 引擎创建的预训练 HuggingFaceTokenizer 的 URI（例如 tokenizer.json）。 | 从 Spring AI GitHub 仓库下载的 `all-MiniLM-L6-v2` `tokenizer.json` |
| spring.ai.embedding.transformer.tokenizer.options | HuggingFaceTokenizer 选项，例如 ‘addSpecialTokens’、‘modelMaxLength’、‘truncation’、‘padding’、‘maxLength’、‘stride’、‘padToMultipleOf’。留空以回退到默认值。 | 空 |
| spring.ai.embedding.transformer.cache.enabled | 启用远程资源缓存。 | true |
| spring.ai.embedding.transformer.cache.directory | 用于缓存远程资源（例如 ONNX 模型）的目录路径 | 每次启动时创建的新临时目录 |
| spring.ai.embedding.transformer.onnx.model-uri | 现有的预训练 ONNX 模型。 | 从 Spring AI GitHub 仓库下载的 `all-MiniLM-L6-v2` `model.onnx` |
| spring.ai.embedding.transformer.onnx.model-output-name | ONNX 模型的输出节点名称，我们将用于嵌入计算。 | last_hidden_state |
| spring.ai.embedding.transformer.onnx.gpu-device-id | 要在其上执行的 GPU 设备 ID。仅当 &gt;= 0 时适用。否则将被忽略。（需要额外的 onnxruntime_gpu 依赖项） | -1 |
| spring.ai.embedding.transformer.metadata-mode | 指定文档内容和元数据的哪些部分将用于计算嵌入。 | NONE |

### 错误与特殊情况 {#_errors_and_special_cases}

::: info
如果你看到类似 `Caused by: ai.onnxruntime.OrtException: Supplied array is ragged,..` 的错误，你还需要在 `application.properties` 中启用分词器填充（padding），如下所示：

```text
spring.ai.embedding.transformer.tokenizer.options.padding=true
```
:::

::: info
如果你收到类似 `The generative output names don’t contain expected: last_hidden_state. Consider one of the available model outputs: token_embeddings, ….` 的错误，你需要根据你的模型将模型输出名称设置为正确的值。
请参考错误消息中列出的名称。
例如：

```text
spring.ai.embedding.transformer.onnx.model-output-name=token_embeddings
```
:::

::: info
如果你收到类似 `ai.onnxruntime.OrtException: Error code - ORT_FAIL - message: Deserialize tensor onnx::MatMul_10319 failed.GetFileLength for ./model.onnx_data failed:Invalid fd was supplied: -1` 的错误，
这意味着你的模型大于 2 GB，并且序列化为两个文件：`model.onnx` 和 `model.onnx_data`。

`model.onnx_data` 被称为[外部数据 (External Data)](https://onnx.ai/onnx/repo-docs/ExternalData.html#external-data)，并且需要与 `model.onnx` 位于同一目录下。

目前唯一的变通解决方案是将较大的 `model.onnx_data` 复制到你运行 Boot 应用程序的文件夹中。
:::

::: info
如果你收到类似 `ai.onnxruntime.OrtException: Error code - ORT_EP_FAIL - message: Failed to find CUDA shared provider` 的错误，
这意味着你使用了 GPU 参数 `spring.ai.embedding.transformer.onnx.gpu-device-id`，但缺少 onnxruntime_gpu 依赖项。

```text
<dependency>
    <groupId>com.microsoft.onnxruntime</groupId>
    <artifactId>onnxruntime_gpu</artifactId>
</dependency>
```

请根据 CUDA 版本选择适当的 onnxruntime_gpu 版本（[ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html)）。
:::

## 手动配置 {#_manual_configuration}

如果你没有使用 Spring Boot，可以手动配置 Onnx Transformers 嵌入模型。
为此，请将 `spring-ai-transformers` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-transformers</artifactId>
</dependency>
```

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到你的构建文件中。
:::

然后创建一个新的 `TransformersEmbeddingModel` 实例，并使用 `setTokenizerResource(tokenizerJsonUri)` 和 `setModelResource(modelOnnxUri)` 方法设置导出的 `tokenizer.json` 和 `model.onnx` 文件的 URI。
（支持 `classpath:`、`file:` 或 `https:` URI 方案）。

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

14200 句/秒

</td>
</tr>
<tr>
<td>

大小

</td>
<td>

80MB

</td>
</tr>
</tbody>
</table>

以下代码段演示了如何手动使用 `TransformersEmbeddingModel`：

```java
TransformersEmbeddingModel embeddingModel = new TransformersEmbeddingModel();

// （可选）默认为 Spring AI GitHub 仓库中的 all-MiniLM-L6-v2 分词器
embeddingModel.setTokenizerResource("classpath:/onnx/all-MiniLM-L6-v2/tokenizer.json");

// （可选）默认为 Spring AI GitHub 仓库中的 all-MiniLM-L6-v2 模型
embeddingModel.setModelResource("classpath:/onnx/all-MiniLM-L6-v2/model.onnx");

// （可选）默认为新的临时目录
// 默认情况下仅缓存 http/https 资源。
embeddingModel.setResourceCacheDirectory("/tmp/onnx-zoo");

// （可选）如果看到类似如下错误，请设置分词器填充：
// "ai.onnxruntime.OrtException: Supplied array is ragged, ..."
embeddingModel.setTokenizerOptions(Map.of("padding", "true"));

embeddingModel.afterPropertiesSet();

List<float[]> embeddings = embeddingModel.embed(List.of("Hello world", "World is big"));

```

::: info
如果手动创建 `TransformersEmbeddingModel` 实例，必须在设置属性之后、使用客户端之前调用 `afterPropertiesSet()` 方法。
:::

首次调用 `embed()` 时会下载大型 ONNX 模型并将其缓存到本地文件系统中。
因此，首次调用可能需要比平时更长的时间。
使用 `#setResourceCacheDirectory(<path>)` 方法设置存储 ONNX 模型的本地文件夹。
默认的缓存文件夹是每次启动时创建的新临时目录，因此每次重启后模型都会重新下载。
设置一个固定的缓存目录（`spring.ai.embedding.transformer.cache.directory`）以保留已下载的文件。

将 TransformersEmbeddingModel 创建为 `Bean` 会更加方便（也是推荐做法）。
这样你就不必手动调用 `afterPropertiesSet()`。

```java
@Bean
public EmbeddingModel embeddingModel() {
   return new TransformersEmbeddingModel();
}
```