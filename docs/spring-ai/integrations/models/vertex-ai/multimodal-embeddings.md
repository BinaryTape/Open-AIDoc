# Google Vertex AI 多模态嵌入

::: info
实验性功能。
仅用于实验目的。
尚不兼容 `VectorStores`。
:::

Vertex AI 支持两种类型的嵌入模型：文本和多模态。
本文档介绍了如何使用 Vertex AI [多模态嵌入 API](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings) 创建多模态嵌入。

多模态嵌入模型会根据您提供的输入生成 1408 维的向量，输入可以包含图像、文本和视频数据的组合。
然后，这些嵌入向量可用于后续任务，例如图像分类或视频内容审核。

图像嵌入向量与文本嵌入向量处于相同的语义空间，且具有相同的维度。
因此，这些向量可以互换使用，适用于以文本搜索图像或以图像搜索视频等用例。

::: info
VertexAI 多模态 API 具有[以下限制](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings#api-limits)。
:::

::: tip
对于仅文本的嵌入用例，建议改用 [Vertex AI 文本嵌入模型](./text-embeddings.md)。
:::

## 先决条件 {#_prerequisites}

- 安装适用于您操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 运行以下命令进行身份验证。
  将 `PROJECT_ID` 替换为您的 Google Cloud 项目 ID，并将 `ACCOUNT` 替换为您的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 工件已发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[工件仓库](../../../get-started/project-setup.md#artifact-repositories)部分，将这些仓库添加到您的构建系统中。

为了辅助依赖管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

Spring AI 为 VertexAI 嵌入模型提供了 Spring Boot 自动配置。
要启用该功能，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-vertex-ai-embedding</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-vertex-ai-embedding'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 嵌入属性 {#_embedding_properties}

前缀 `spring.ai.vertex.ai.embedding` 用作连接到 VertexAI Embedding API 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 项目 ID | - |
| spring.ai.vertex.ai.embedding.location | 区域 | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API 端点。 | - |

::: info
嵌入自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

要启用：spring.ai.model.embedding.multimodal=vertexai（默认启用）

要禁用：spring.ai.model.embedding.multimodal=none（或任何不匹配 vertexai 的值）

此项变更旨在支持多个模型的配置。
:::

前缀 `spring.ai.vertex.ai.embedding.multimodal` 是用于配置 VertexAI 多模态嵌入的模型实现属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.embedding.multimodal=vertexai | 启用 Vertex AI Embedding API 模型。 | vertexai |
| spring.ai.vertex.ai.embedding.multimodal.model | 您可以使用以下模型获取多模态嵌入： | multimodalembedding@001 |
| spring.ai.vertex.ai.embedding.multimodal.output-dimensionality | 指定较低维度的嵌入。默认情况下，嵌入请求会为对应数据类型返回 1408 维浮点向量。您也可以为文本和图像数据指定较低维度的嵌入（128、256 或 512 维浮点向量）。 | 1408 |

## 手动配置 {#_manual_configuration}

[VertexAiMultimodalEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/multimodal/VertexAiMultimodalEmbeddingModel.java) 实现了 `DocumentEmbeddingModel`。

将 `spring-ai-vertex-ai-embedding` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-embedding</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-vertex-ai-embedding'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建 `VertexAiMultimodalEmbeddingModel` 并将其用于生成嵌入：

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiMultimodalEmbeddingOptions options = VertexAiMultimodalEmbeddingOptions.builder()
    .model(VertexAiMultimodalEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiMultimodalEmbeddingModel(connectionDetails, options);

// 文档包含文本或单个媒体项：每个输入嵌入一个文档
var textDocument = Document.builder().text("Hello World").build();

var imageDocument = Document.builder()
    .media(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/test.image.png")))
    .build();

var videoDocument = Document.builder()
    .media(new Media(new MimeType("video", "mp4"), new ClassPathResource("/test.video.mp4")))
    .build();

DocumentEmbeddingRequest embeddingRequest = new DocumentEmbeddingRequest(
        List.of(textDocument, imageDocument, videoDocument));

// 每个文档对应一个结果，顺序相同：文本、图像、视频
EmbeddingResponse embeddingResponse = embeddingModel.call(embeddingRequest);
```