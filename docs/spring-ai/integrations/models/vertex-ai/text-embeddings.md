# Google Vertex AI 文本嵌入

Vertex AI 支持两种类型的嵌入模型：文本和多模态。
本文档介绍了如何使用 Vertex AI [文本嵌入 API](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api) 创建文本嵌入。

Vertex AI 文本嵌入 API 使用稠密向量表示。
与倾向于直接将单词映射到数字的稀疏向量不同，稠密向量旨在更好地表示一段文本的语义。
在生成式 AI 中使用稠密向量嵌入的优势在于，无需进行直接的词语或句法匹配搜索，而是可以更好地搜索与查询意图相符的段落，即使这些段落使用的不是相同的语言。

## 前置条件 {#_prerequisites}

- 安装适用于您操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 运行以下命令进行身份验证。
  将 `PROJECT_ID` 替换为您的 Google Cloud 项目 ID，并将 `ACCOUNT` 替换为您的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../../get-started/project-setup.md#artifact-repositories)章节，将这些仓库添加到您的构建系统中。

为了辅助依赖管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

Spring AI 为 VertexAI 嵌入模型提供了 Spring Boot 自动配置。
若要启用该功能，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-vertex-ai-embedding</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-vertex-ai-embedding'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到您的构建文件中。
:::

### 嵌入属性 {#_embedding_properties}

前缀 `spring.ai.vertex.ai.embedding` 用作连接 VertexAI Embedding API 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 项目 ID | - |
| spring.ai.vertex.ai.embedding.location | 区域 | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API 端点。 | - |

::: info
嵌入自动配置的启用与禁用现在通过带有前缀 `spring.ai.model.embedding` 的顶级属性进行配置。

启用：spring.ai.model.embedding.text=vertexai（默认已启用）

禁用：spring.ai.model.embedding.text=none（或任何不匹配 vertexai 的值）

此项变更旨在支持多模型配置。
:::

前缀 `spring.ai.vertex.ai.embedding.text` 是用于配置 VertexAI 文本嵌入模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.embedding.text | 启用 Vertex AI Embedding API 模型。 | vertexai |
| spring.ai.vertex.ai.embedding.text.model | 要使用的 [Vertex 文本嵌入模型](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-text-embeddings#supported-models) | text-embedding-004 |
| spring.ai.vertex.ai.embedding.text.task-type | 预期的下游应用程序类型，用于帮助模型生成更高质量的嵌入。可用的 [task-types](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api#request_body) | `RETRIEVAL_DOCUMENT` |
| spring.ai.vertex.ai.embedding.text.title | 可选标题，仅在 task_type=RETRIEVAL_DOCUMENT 时有效。 | - |
| spring.ai.vertex.ai.embedding.text.output-dimensionality | 生成的输出嵌入应具有的维度数量。模型版本 004 及更高版本支持该参数。您可以使用此参数来减小嵌入大小，例如用于存储优化。 | - |

## 控制器示例 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-vertex-ai-embedding` 添加到您的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用和配置 VertexAi 聊天模型：

```application.properties
spring.ai.vertex.ai.embedding.project-id=<YOUR_PROJECT_ID>
spring.ai.vertex.ai.embedding.location=<YOUR_PROJECT_LOCATION>
spring.ai.vertex.ai.embedding.text.model=text-embedding-004
```

这将创建一个 `VertexAiTextEmbeddingModel` 实现，您可以将其注入到您的类中。
以下是一个使用嵌入模型生成嵌入的简单 `@Controller` 类示例。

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

[VertexAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/text/VertexAiTextEmbeddingModel.java) 实现了 `EmbeddingModel`。

将 `spring-ai-vertex-ai-embedding` 依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-embedding</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-vertex-ai-embedding'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `VertexAiTextEmbeddingModel` 并将其用于文本生成：

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
    .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### 从 Google 服务账号加载凭据 {#_load_credentials_from_a_google_service_account}

若要以编程方式从服务账号的 json 文件加载 GoogleCredentials，可以使用以下代码：

```java
GoogleCredentials credentials = GoogleCredentials.fromStream(<INPUT_STREAM_TO_CREDENTIALS_JSON>)
        .createScoped("https://www.googleapis.com/auth/cloud-platform");
credentials.refreshIfExpired();

VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .apiEndpoint(endpoint)
        .predictionServiceSettings(
            PredictionServiceSettings.newBuilder()
                .setEndpoint(endpoint)
                .setCredentialsProvider(FixedCredentialsProvider.create(credentials))
                .build())
        .build();
```