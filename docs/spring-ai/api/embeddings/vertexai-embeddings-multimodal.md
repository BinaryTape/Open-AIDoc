# Google VertexAI 多模态嵌入

::: info
实验性功能。仅用于实验目的。目前尚不兼容 `VectorStores`。
:::

Vertex AI 支持两种类型的嵌入模型：文本和多模态。
本文档介绍如何使用 Vertex AI [多模态嵌入 API](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings) 创建多模态嵌入。

多模态嵌入模型会根据您提供的输入生成 1408 维向量，输入可以包含图像、文本和视频数据的组合。
随后，这些嵌入向量可用于图像分类或视频内容审核等后续任务。

图像嵌入向量与文本嵌入向量位于相同的语义空间中，且具有相同的维度。
因此，这些向量可以互换使用，适用于以文搜图或以图搜视频等用例。

::: info
VertexAI 多模态 API 施加了[以下限制](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings#api-limits)。
:::

::: tip
对于纯文本嵌入用例，我们建议改用 [Vertex AI 文本嵌入模型](./vertexai-embeddings-text.md)。
:::

## 前提条件 {#_prerequisites}

- 安装适合您操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 运行以下命令进行身份验证。
  将 `PROJECT_ID` 替换为您的 Google Cloud 项目 ID，并将 `ACCOUNT` 替换为您的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，将这些仓库添加到您的构建系统中。

为了协助依赖项管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置及 starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 VertexAI 嵌入模型提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-vertex-ai-embedding</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-vertex-ai-embedding'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 嵌入属性 {#_embedding_properties}

前缀 `spring.ai.vertex.ai.embedding` 用作连接到 VertexAI Embedding API 的属性前缀。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 项目 ID | - |
| spring.ai.vertex.ai.embedding.location | 区域 | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API 端点。 | - |

::: info
嵌入自动配置的启用和禁用现在通过带有前缀 `spring.ai.model.embedding` 的顶级属性进行配置。

要启用：spring.ai.model.embedding.multimodal=vertexai（默认启用）

要禁用：spring.ai.model.embedding.multimodal=none（或任何与 vertexai 不匹配的值）

此项更改旨在允许配置多个模型。
:::

前缀 `spring.ai.vertex.ai.embedding.multimodal` 是用于配置 VertexAI 多模态嵌入的模型实现属性前缀。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.multimodal.enabled（已移除且不再有效） | 启用 Vertex AI Embedding API 模型。 | true |
| spring.ai.model.embedding.multimodal=vertexai | 启用 Vertex AI Embedding API 模型。 | vertexai |
| spring.ai.vertex.ai.embedding.multimodal.model | 您可以通过使用以下模型获取多模态嵌入： | multimodalembedding@001 |
| spring.ai.vertex.ai.embedding.multimodal.dimensions | 指定较低维度的嵌入。默认情况下，嵌入请求会为特定数据类型返回 1408 维浮点向量。您也可以为文本和图像数据指定较低维度的嵌入（128、256 或 512 维浮点向量）。 | 1408 |
| spring.ai.vertex.ai.embedding.multimodal.video-start-offset-sec | 视频片段的起始偏移量（以秒为单位）。若未指定，则通过 max(0, endOffsetSec - 120) 计算得出。 | - |
| spring.ai.vertex.ai.embedding.multimodal.video-end-offset-sec | 视频片段的结束偏移量（以秒为单位）。若未指定，则通过 min(视频长度, startOffSec + 120) 计算得出。若同时指定了 startOffSec 和 endOffSec，则 endOffsetSec 会调整为 min(startOffsetSec+120, endOffsetSec)。 | - |
| spring.ai.vertex.ai.embedding.multimodal.video-interval-sec | 将生成嵌入的视频间隔。interval_sec 的最小值为 4。若间隔小于 4，将返回 InvalidArgumentError。对于间隔的最大值没有限制。但是，如果间隔大于 min(视频长度, 120s)，则会影响生成的嵌入质量。默认值：16。 | - |

## 手动配置 {#_manual_configuration}

[VertexAiMultimodalEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/VertexAiMultimodalEmbeddingModel.java) 实现了 `DocumentEmbeddingModel`。

将 `spring-ai-vertex-ai-embedding` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-embedding</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-vertex-ai-embedding'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `VertexAiMultimodalEmbeddingModel` 并将其用于生成嵌入：

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiMultimodalEmbeddingOptions options = VertexAiMultimodalEmbeddingOptions.builder()
    .model(VertexAiMultimodalEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiMultimodalEmbeddingModel(this.connectionDetails, this.options);

Media imageMedial = new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/test.image.png"));
Media videoMedial = new Media(new MimeType("video", "mp4"), new ClassPathResource("/test.video.mp4"));

var document = new Document("Explain what do you see on this video?", List.of(this.imageMedial, this.videoMedial), Map.of());

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));

DocumentEmbeddingRequest embeddingRequest = new DocumentEmbeddingRequest(List.of(this.document),
        EmbeddingOptions.EMPTY);

EmbeddingResponse embeddingResponse = multiModelEmbeddingModel.call(this.embeddingRequest);

assertThat(embeddingResponse.getResults()).hasSize(3);
```