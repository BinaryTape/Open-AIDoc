# Qxotic jinfer 嵌入 (Embeddings)

[jinfer](https://qxotic.ai/jinfer) 是来自 [Qxotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
它可以在应用程序的 JVM 内部运行 GGUF 嵌入与重排（reranking）模型，无需单独的推理服务器或外部服务。

Spring AI 应用程序通过两个类使用 jinfer：

- `JinferEmbeddingModel` 实现了 Spring AI 的 `EmbeddingModel`。
- `JinferDocumentPostProcessor` 实现了 RAG 的 `DocumentPostProcessor`，并通过本地重排模型对检索到的文档进行重排。请参阅[重排](#reranking)。

::: info
jinfer 的 Spring AI 集成是由 Qxotic AI 项目维护的外部模块，不属于 Spring AI 仓库的一部分。
其构件发布在 Maven Central 的 `com.qxotic` group 下。
:::

## 先决条件 {#_prerequisites}

jinfer 嵌入模型与 [jinfer 对话模型](../chat/jinfer-chat.md#_prerequisites)具有相同的要求：

- Java 25 或更高版本。
- JVM 标志 `--add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED`。
- Spring Boot 4.1 与 Spring AI 2.0。

模型可配置为本地 `.gguf` 路径或[模型引用](../chat/jinfer-chat.md#_model_references)，例如 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`。
模型引用会在首次使用时下载并缓存。

### 支持的模型 {#_supported_models}

<table>
<tbody>
<tr>
<td>

模型

</td>
<td>

构件

</td>
<td>

说明

</td>
</tr>
<tr>
<td>

[Qwen3-Embedding](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B-GGUF) (0.6B, 4B, 8B)

</td>
<td>

`jinfer-qwen3`

</td>
<td>

采用 Matryoshka（俄罗斯套娃）训练：输出维度可按请求缩减。

</td>
</tr>
<tr>
<td>

[LFM2.5-Embedding-350M](https://huggingface.co/LiquidAI/LFM2.5-Embedding-350M-GGUF)

</td>
<td>

`jinfer-lfm2`

</td>
<td>

固定输出维度。

</td>
</tr>
<tr>
<td>

[Qwen3-Reranker](https://huggingface.co/mradermacher/Qwen3-Reranker-0.6B-GGUF)

</td>
<td>

`jinfer-qwen3`

</td>
<td>

重排器。分数为 `[0, 1]` 范围内的概率值。

</td>
</tr>
<tr>
<td>

[LFM2.5-ColBERT-350M](https://huggingface.co/LiquidAI/LFM2.5-ColBERT-350M-GGUF)

</td>
<td>

`jinfer-lfm2`

</td>
<td>

重排器。分数为无界的 MaxSim 之和。

</td>
</tr>
</tbody>
</table>

`jinfer-models-all` 包含了所有模型系列。

## 自动配置 {#_auto_configuration}

添加 jinfer Spring Boot starter 以及您所需的模型系列。
按照 [jinfer 对话模型](../chat/jinfer-chat.md#_auto_configuration)文档中的说明导入两个 BOM。

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-qwen3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.0.1')
    implementation platform('com.qxotic:jinfer-bom:0.3.1')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-qwen3'
}
```

:::

可选的 `jam-native` 和 `jam-vector` 运行时依赖项可以加速推理。
请参阅[可选的矩阵乘法后端](../chat/jinfer-chat.md#_optional_matrix_multiplication_backends)。

### 嵌入属性 {#_embedding_properties}

::: info
与对话模型不同，jinfer 嵌入模型必须通过 `spring.ai.model.embedding=jinfer` 显式选择。
仅配置 `spring.ai.jinfer.embedding.model` 并不会启用它。
:::

前缀 `spring.ai.jinfer.embedding` 是 jinfer 嵌入模型的属性前缀。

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

选择嵌入提供者。将其设置为 `jinfer`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.model

</td>
<td>

**必填。** 本地 GGUF 路径或模型引用，例如 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.context-capacity

</td>
<td>

批处理窗口以及每个嵌入文本的最大长度（以 token 为单位）。较大的值可以在一次前向传播中容纳更多文本并接受更长的文本，但会占用更多内存。`0` 表示使用模型的最大上下文长度。

</td>
<td>

`2048`

</td>
</tr>
</tbody>
</table>

```yaml
spring:
  ai:
    model:
      embedding: jinfer
    jinfer:
      embedding:
        model: Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0
        context-capacity: 2048
```

对话模型和嵌入模型可以并存配置。
例如，RAG 应用程序可以在单个 JVM 中同时运行其对话模型、嵌入模型以及内存中的 `SimpleVectorStore`。

## 运行时选项 {#embedding-options}

`JinferEmbeddingModel` 接受标准的 Spring AI `EmbeddingOptions`：

- `dimensions` 将向量截断为更小的尺寸并重新进行 L2 归一化。这仅适用于采用 Matryoshka 训练的模型：Qwen3-Embedding 接受从 32 到其原生维度的任意尺寸。具有固定输出维度的模型会拒绝此选项，而不是返回截断的前缀。
- `model` 必须是已加载的模型，或者不设置。每个实例均绑定到一个 GGUF 文件。

```java
EmbeddingResponse response = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        EmbeddingOptions.builder().dimensions(256).build()));
```

`JinferEmbeddingModel` 采用批处理方式处理输入：单次前向传播即可一次性嵌入多段文本。
因此，摄入数百个 RAG 分块仅需几次前向传播，而不是每个分块执行一次。
返回的 usage（使用量）中的 token 计数来自模型真实的分词器，而非估算值。

`JinferEmbeddingModel` 使用 `jinfer` 提供者名称记录 Spring AI 的标准嵌入模型观测指标。

## 重排 {#reranking}

重排器根据每个检索到的文档是否真正回答了查询来进行评分，而不是依据嵌入相似度。
`JinferDocumentPostProcessor` 实现了 RAG 的 `DocumentPostProcessor` 接口，并运行本地重排模型。

### 重排属性 {#_reranking_properties}

当设置了 `spring.ai.jinfer.rerank.model` 时，将创建重排器 Bean。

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

spring.ai.jinfer.rerank.model

</td>
<td>

重排器的本地 GGUF 路径或模型引用，例如 `mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0`。设置此项将创建 Bean。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.context-capacity

</td>
<td>

查询与文档合并的最大长度（以 token 为单位）。`0` 表示使用模型的最大上下文长度。

</td>
<td>

`2048`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.instruction

</td>
<td>

提供给重排器的任务指令。未设置时，使用来自模型卡（model card）的说明表述。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.top-k

</td>
<td>

仅保留前 `top-k` 个最佳文档。`0` 表示保留全部文档。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.min-score

</td>
<td>

丢弃评分低于此值的文档。Qwen3-Reranker 的分数为概率值，其中 `0.5` 意味着模型会回答“是”。LFM2.5-ColBERT 的分数是无界的，因此仅可用于排序或相对阈值。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 在 RAG 流水线中使用重排器 {#_using_the_reranker_in_a_rag_pipeline}

将自动配置的 `DocumentPostProcessor` 添加到 `RetrievalAugmentationAdvisor` 中：

```java
@Bean
RetrievalAugmentationAdvisor ragAdvisor(VectorStore vectorStore, DocumentPostProcessor reranker) {
    return RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
            .vectorStore(vectorStore)
            .topK(20)                       // 宽泛检索 ...
            .build())
        .documentPostProcessors(reranker)   // ... 然后由重排器保留最佳结果
        .build();
}
```

返回的文档按从优到劣排序。
每个文档的 `getScore()` 包含重排器的相关性分数，该分数会替换来自向量存储的相似度分数。
分数相同的文档保持其原始顺序。
单次调用中的所有文档共享已处理的查询前缀，因此查询仅处理一次，而不是针对每个文档分别处理。

## 手动配置 {#_manual_configuration}

若要在不使用 Spring Boot 自动配置的情况下使用 jinfer，请依赖 `com.qxotic:jinfer-spring-ai` 以及您所需的模型系列。
对于重排功能，还需添加 `org.springframework.ai:spring-ai-rag`。

```java
try (var embeddingModel = JinferEmbeddingModel.builder()
            .model("Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0")   // or .modelPath(Path.of("embed.gguf"))
            .contextCapacity(2048)
            .build();
     var reranker = JinferDocumentPostProcessor.builder()
            .model("mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0")
            .topK(1)
            .build()) {

    float[] vector = embeddingModel.embed("How do I reset my password?");
    System.out.println("Dimensions: " + vector.length);

    List<Document> ranked = reranker.process(new Query("How do I reset my password?"), List.of(
            new Document("Use the password reset link on the sign-in page."),
            new Document("Standard shipping takes three business days.")));
}
```

当您自行构建模型时，应用程序将拥有其所有权：请使用 try-with-resources 或在关闭时将其关闭。

每个实例一次处理一个请求。
如需并行处理，请构建多个实例：操作系统的页缓存（page cache）会在它们之间共享内存映射的权重。
或者，将权重加载到由您的代码管理的 arena 中，通过 `model(loaded)` 构建，并使用 `fork()` 创建额外的流水线。

## 相关页面 {#_related_pages}

- [Qxotic jinfer 对话](../chat/jinfer-chat.md)
- [检索增强生成 (RAG)](../retrieval-augmented-generation.md)
- [示例：单个 JVM 中的本地 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)