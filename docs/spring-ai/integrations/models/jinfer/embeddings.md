# Quixotic AI 嵌入

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) 是来自 [Quixotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
它可以在应用程序的 JVM 内部运行 GGUF 嵌入与重排序（reranking）模型，而无需单独的推理服务器或外部服务。

Spring AI 应用程序通过两个类使用 jinfer：

- `JinferEmbeddingModel` 实现了 Spring AI 的 `EmbeddingModel`。
- `JinferDocumentPostProcessor` 实现了 RAG 的 `DocumentPostProcessor`，并使用本地重排序模型对检索到的文档进行重排序。
  参见 [重排序](#reranking)。

::: info
jinfer Spring AI 集成是由 Quixotic AI 项目维护的外部模块，不属于 Spring AI 仓库的一部分。
其构件以 `com.qxotic` 组名发布至 Maven Central。
:::

## 先决条件 {#_prerequisites}

- 与 [Quixotic AI 聊天](./chat.md#_prerequisites) 相同的 Java 25、JVM 标志以及 Spring Boot 要求。
- 类路径上包含 [支持的模型](#_supported_models) 中列出的嵌入或重排序模型族。

模型可配置为本地 `.gguf` 路径或[模型引用](./chat.md#_model_references)，例如 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`。
模型引用会在应用程序启动时或自行构建模型时下载，然后进行缓存。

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

[EmbeddingGemma 2](https://huggingface.co/unsloth/embeddinggemma-2-GGUF)

</td>
<td>

`jinfer-gemma-embedding2`

</td>
<td>

文本，并通过其 `media` 投影器支持图像、音频与视频。参见[媒体嵌入](#media-embeddings)。768 维，经 Matryoshka 训练可缩减至 128 维。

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

经 Matryoshka 训练：可按请求减少输出维度。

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

重排序器。得分为 `[0, 1]` 区间内的概率值。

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

重排序器。得分为每个 token 的 32 个 MaxSim 余弦之和，而非概率值，且可能为负数。

</td>
</tr>
</tbody>
</table>

`jinfer-models-all` 包含所有模型族。

## 自动配置 {#_auto_configuration}

添加 jinfer Spring Boot starter 以及所需的模型族。
按照 [Quixotic AI 聊天](./chat.md#_auto_configuration) 中所示导入这两个 BOM。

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
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-qwen3'
}
```

:::

可选的 `jam-native` 和 `jam-vector` 运行时依赖项可加速推理。
参见 [可选的矩阵乘法后端](./chat.md#_optional_matrix_multiplication_backends)。

### 嵌入属性 {#_embedding_properties}

::: info
与聊天模型不同，jinfer 嵌入模型必须通过 `spring.ai.model.embedding=jinfer` 显式选择。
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

选择嵌入提供程序。将其设置为 `jinfer`。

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

**必需。** 本地 GGUF 路径或模型引用，例如 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.companions.media

</td>
<td>

多模态嵌入器（如 EmbeddingGemma 2）的多模态投影器（`mmproj`），以本地路径或模型引用形式提供。它用于启用[媒体文档](#media-embeddings)。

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

批处理窗口以及每个待嵌入文本的最大长度（以 token 为单位）。图像、音频和视频输入也会计入其位置数。较大的值可以在单次前向传播中容纳更多文本并接受更长的文本，但会占用更多内存。`0` 表示使用 4096 个 token，或者在模型的最大上下文长度更小时使用该最大值。`-1` 表示使用模型的最大上下文长度。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.dimensions

</td>
<td>

所有未设置维度的调用所使用的嵌入宽度，以及 `dimensions()` 向向量存储报告的宽度。`0` 表示使用模型的原生宽度。Matryoshka 模型支持其范围内的任意宽度（EmbeddingGemma 2：128 到 768，Qwen3-Embedding：32 到其原生宽度）。固定宽度模型仅接受其原生宽度。任何其他值都会在启动时报错。

</td>
<td>

`0`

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

聊天模型和嵌入模型可以并行配置。
例如，RAG 应用程序可以在单个 JVM 中运行其聊天模型、嵌入模型以及内存中的 `SimpleVectorStore`。

## 运行时选项 {#embedding-options}

`JinferEmbeddingModel` 接受标准的 Spring AI `EmbeddingOptions`：

- `dimensions` 将向量截断为更小的尺寸并重新进行 L2 归一化。
  这仅适用于经 Matryoshka 训练的模型：EmbeddingGemma 2 接受 128 到 768 之间的任意尺寸，Qwen3-Embedding 接受 32 到其原生维度之间的任意尺寸。
  具有固定输出维度的模型会拒绝此选项，而不是返回截断的前缀。
- `model` 必须是已加载的模型，或者不设置。
  每个实例都绑定到一个 GGUF 文件。

```java
EmbeddingResponse response = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        EmbeddingOptions.builder().dimensions(256).build()));
```

构建器方法 `dimensions(int)` 或 `spring.ai.jinfer.embedding.dimensions` 属性可为所有未设置维度的调用设置宽度，并且 `dimensions()` 会报告该宽度。
向量存储在进行嵌入时不会传入选项，且某些向量存储会根据 `dimensions()` 来确定其表的大小，因此这是存储较短 Matryoshka 向量的方式。
按请求指定的 `dimensions` 值对于该请求仍然具有最高优先级。

`JinferEmbeddingModel` 批量处理输入：单次前向传播即可同时嵌入多个文本。
因此，摄取数百个 RAG 分块仅需几次传递，而不是每个分块执行一次传递。
返回的使用量中的 token 计数来自模型真实的 tokenizer，而非估算值。

### 查询与文档组帧（Framing） {#_query_and_document_framing}

检索嵌入模型在训练时会在查询、文档或两者的前面加上任务提示词。
`JinferEmbeddingModel` 会根据您调用的方法应用模型卡中指定的提示词：

- `embed(String)` 用于嵌入搜索查询，因此会添加查询提示词。
  `VectorStore.similaritySearch` 使用此方法。
- `embed(Document)` 和 `embed(List<Document>, EmbeddingOptions, BatchingStrategy)` 用于嵌入文档，因此会添加文档提示词。
  向量存储在 `add` 中使用这些方法。
- `call(EmbeddingRequest)`、`embed(List<String>)` 以及 `embedForResponse(List<String>)` 会完全按照传入的原样嵌入文本。

例如，LFM2.5-Embedding 会为查询添加前缀 `query:`，为文档添加前缀 `document:`（后各带一个空格）；Qwen3-Embedding 会为查询添加一条指令前缀并保持文档不变；EmbeddingGemma 2 则使用其特定的搜索查询和文档提示词。
因此，向量存储可以通过单个 `JinferEmbeddingModel` bean 正确地对两端进行嵌入。
在构建索引和进行搜索时，请保持模型文件、量化版本、宽度和组帧（framing）方式一致。

## 媒体嵌入 {#media-embeddings}

当将 EmbeddingGemma 2 的多模态投影器配置为 `media` 伴随模型时，它可以将图像、音频和视频嵌入到与文本相同的向量空间中。
设置 `spring.ai.jinfer.embedding.companions.media`，或在构建器上调用 `companion("media", …)` 或 `companionPath("media", …)`。

```yaml
spring:
  ai:
    model:
      embedding: jinfer
    jinfer:
      embedding:
        model: unsloth/embeddinggemma-2-GGUF:Q8_0
        companions:
          media: unsloth/embeddinggemma-2-GGUF/mmproj-BF16.gguf
        context-capacity: 8192
        dimensions: 256
```

包含图像、音频或视频 `Media`（而非文本）的 `Document` 会根据模型卡的规定，直接从该媒体进行嵌入且不带任务提示词。
文本文档和查询则保留其提示词，因此文本查询可以找到匹配的媒体文档。

```java
float[] photo = embeddingModel.embed(Document.builder()
        .media(new Media(MimeTypeUtils.IMAGE_PNG, Path.of("photo.png").toUri()))
        .build());
float[] query = embeddingModel.embed("a photo of a cat");
```

`embed(List<Document>, EmbeddingOptions, BatchingStrategy)` 接受混合的文本和媒体文档，并按文档顺序返回向量。
每个媒体文档均在各自独立的前向传播中进行嵌入。

媒体从内联字节或本地文件中读取，不支持远程 URL。
视频必须以 `file:` URI 传递，并使用（位于 `PATH` 中的）`ffmpeg` 以每秒一帧的速率进行采样，最多 32 帧。
其他媒体类型（如 PDF）均不受支持。
未加载投影器的模型将拒绝媒体文档。

::: info
Spring AI 向量存储在 `add` 中仅接受文本文档，因此请自行存储来自 `EmbeddingModel` 的媒体向量。
:::

## 可观测性 {#_observability}

`JinferEmbeddingModel` 会记录 Spring AI 的标准嵌入模型观测指标，并使用 `jinfer` 作为提供程序名称。
自动配置会使用应用程序的 `ObservationRegistry` 以及可选的 `EmbeddingModelObservationConvention` bean。
参见 [EmbeddingModel 可观测性](../../../observability/index.md#_embeddingmodel)。

## 重排序 {#reranking}

重排序器根据检索到的文档是否真正回答了查询来进行评分，而不是依据嵌入相似度。
`JinferDocumentPostProcessor` 实现了 RAG 的 `DocumentPostProcessor` 接口，并运行本地重排序模型。

### 重排序属性 {#_reranking_properties}

当设置了 `spring.ai.jinfer.rerank.model` 时，将创建重排序器 bean。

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

重排序器的本地 GGUF 路径或模型引用，例如 `mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0`。设置此项将创建该 bean。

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

查询与文档合计的最大长度（以 token 为单位）。`0` 表示使用 4096 个 token，或者在模型的最大上下文长度更小时使用该最大值。`-1` 表示使用模型的最大上下文长度。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.instruction

</td>
<td>

提供给重排序器的任务指令。未设置时，将使用模型卡中的表述。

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

仅保留前 `top-k` 个最佳文档。`0` 表示保留所有文档。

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

舍弃得分低于此值的文档。Qwen3-Reranker 的得分为概率值，其中 `0.5` 表示模型会回答“是”。LFM2.5-ColBERT 的得分可能为负数且非概率值，因此仅可用于排序或相对阈值。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 在 RAG 流水线中使用重排序器 {#_using_the_reranker_in_a_rag_pipeline}

将自动配置的 `DocumentPostProcessor` 添加到 `RetrievalAugmentationAdvisor`：

```java
@Bean
RetrievalAugmentationAdvisor ragAdvisor(VectorStore vectorStore, DocumentPostProcessor reranker) {
    return RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
            .vectorStore(vectorStore)
            .topK(20)                       // 宽泛检索 ...
            .build())
        .documentPostProcessors(reranker)   // ... 然后让重排序器保留最佳结果
        .build();
}
```

返回的文档按从优到劣排序。
每个文档的 `getScore()` 保存了重排序器的相关性得分，该得分会替换向量存储的相似度得分。
得分相同的文档保留其原始顺序。
单次调用中的所有文档共享已处理的查询前缀，因此查询仅处理一次，而不是每个文档处理一次。

## 手动配置 {#_manual_configuration}

若要在不使用 Spring Boot 自动配置的情况下使用 jinfer，请添加对 `com.qxotic:jinfer-spring-ai` 以及所需模型族的依赖。
对于重排序，还需添加 `org.springframework.ai:spring-ai-rag`。

```java
try (var embeddingModel = JinferEmbeddingModel.builder()
            .model("Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0")   // 或 .modelPath(Path.of("embed.gguf"))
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

当您自行构建模型时，应用程序将拥有它们的所有权：请使用 try-with-resources 或在关机时将其关闭。

## 并发与资源 {#_concurrency_and_resources}

每个实例一次处理一个请求。
对于并行处理，请构建多个实例：操作系统的页缓存会在它们之间共享内存映射权重。
或者，使用 `Models.loadEmbedder(…)` 或 `Models.loadReranker(…)` 将权重一次性加载到由您的代码管理的 arena 中，并使用 `model(loaded)` 构建每个实例。
仅当基于该 arena 构建的所有实例都关闭后，方可关闭该 arena。

## 相关页面 {#_related_pages}

- [Quixotic AI 聊天](./chat.md)
- [Quixotic AI 决策模型](./decision.md)
- [嵌入模型 API](../../../models/embeddings.md)
- [检索增强生成 (RAG)](../../../rag/index.md)
- [示例：单 JVM 中的本地 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)