# Google VertexAI 文本嵌入

Vertex AI 支持两种类型的嵌入模型：文本和多模态。
本文档介绍如何使用 Vertex AI [文本嵌入 API (Text embeddings API)](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api) 创建文本嵌入。

Vertex AI 文本嵌入 API 使用稠密向量表示。
与倾向于直接将词语映射到数字的稀疏向量不同，稠密向量旨在更好地表达一段文本的语义。
在生成式 AI 中使用稠密向量嵌入的优势在于，与其搜索直接的字词或语法匹配，你可以更好地检索与查询含义相契合的段落，即使这些段落使用的并非同一种语言。

## 前提条件 {#_prerequisites}

- 安装适用于你的操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 运行以下命令进行身份验证。
  将 `PROJECT_ID` 替换为你的 Google Cloud 项目 ID，将 `ACCOUNT` 替换为你的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 工件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分将这些仓库添加到你的构建系统中。

为了辅助依赖项管理，Spring AI 提供了一个 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖项管理](../../getting-started.md#dependency-management)部分将 Spring AI BOM 添加到你的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置以及 Starter 模块的工件名称发生了重大变更。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 VertexAI 嵌入模型提供了 Spring Boot 自动配置。
若要启用该功能，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-vertex-ai-embedding</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-vertex-ai-embedding'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分将 Spring AI BOM 添加到你的构建文件中。
:::

### 嵌入属性 {#_embedding_properties}

前缀 `spring.ai.vertex.ai.embedding` 用作连接 VertexAI Embedding API 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 项目 ID | - |
| spring.ai.vertex.ai.embedding.location | 区域 | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API 端点。 | - |

::: info
嵌入自动配置的启用与禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

启用：spring.ai.model.embedding.text=vertexai（默认启用）

禁用：spring.ai.model.embedding.text=none（或任何不匹配 vertexai 的值）

此变更旨在允许对多个模型进行配置。
:::

前缀 `spring.ai.vertex.ai.embedding.text` 是用于配置 VertexAI Text Embedding 的嵌入模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.text.enabled（已移除且不再有效） | 启用 Vertex AI Embedding API 模型。 | true |
| spring.ai.model.embedding.text | 启用 Vertex AI Embedding API 模型。 | vertexai |
| spring.ai.vertex.ai.embedding.text.model | 要使用的 [Vertex 文本嵌入模型](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-text-embeddings#supported-models) | text-embedding-004 |
| spring.ai.vertex.ai.embedding.text.task-type | 预期的下游应用程序，用于帮助模型生成更高质量的嵌入。可用的 [task-types](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api#request_body) | `RETRIEVAL_DOCUMENT` |
| spring.ai.vertex.ai.embedding.text.title | 可选标题，仅在 task_type=RETRIEVAL_DOCUMENT 时有效。 | - |
| spring.ai.vertex.ai.embedding.text.dimensions | 输出嵌入结果应具有的维度数。支持 004 及更高版本的模型。你可以使用此参数减小嵌入大小，例如用于存储优化。 | - |
| spring.ai.vertex.ai.embedding.text.auto-truncate | 设置为 true 时，输入文本将被截断。设置为 false 时，如果输入文本长度超过模型支持的最大长度，则会返回错误。 | true |

## 示例控制器 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-vertex-ai-embedding` 添加到你的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用和配置 VertexAi 聊天模型：

```application.properties
spring.ai.vertex.ai.embedding.project-id=<YOUR_PROJECT_ID>
spring.ai.vertex.ai.embedding.location=<YOUR_PROJECT_LOCATION>
spring.ai.vertex.ai.embedding.text.model=text-embedding-004
```

这将创建一个可以注入到你的类中的 `VertexAiTextEmbeddingModel` 实现。
下面是一个使用嵌入模型生成嵌入的简单 `@Controller` 类示例。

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

[VertexAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/VertexAiTextEmbeddingModel.java) 实现了 `EmbeddingModel`。

将 `spring-ai-vertex-ai-embedding` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-embedding</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-vertex-ai-embedding'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分将 Spring AI BOM 添加到你的构建文件中。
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

var embeddingModel = new VertexAiTextEmbeddingModel(this.connectionDetails, this.options);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### 从 Google 服务账号加载凭据 {#_load_credentials_from_a_google_service_account}

要以编程方式从服务账号（Service Account）JSON 文件中加载 GoogleCredentials，可以使用以下代码：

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
                .build());
```