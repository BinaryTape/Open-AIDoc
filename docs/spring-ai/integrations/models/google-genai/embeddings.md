# Google GenAI 文本嵌入 (Text Embeddings)

[Google GenAI Embeddings API](https://ai.google.dev/gemini-api/docs/embeddings) 通过 Gemini Developer API 或 Vertex AI，使用 Google 的嵌入模型提供文本嵌入生成。
本文档介绍了如何使用 Google GenAI 文本嵌入 API 创建文本嵌入。

Google GenAI 文本嵌入 API 使用稠密向量（dense vector）表示。
与倾向于将词语直接映射为数字的稀疏向量不同，稠密向量旨在更好地表达一段文本的含义。
在生成式 AI 中使用稠密向量嵌入的好处在于：与其搜索字面词语或语法的精确匹配，不如更好地搜索与查询语义相符的段落，即使这些段落使用的不是相同的语言。

::: info
目前，Google GenAI SDK 仅支持文本嵌入。
多模态嵌入支持尚在规划中，将在 SDK 支持后加入。
:::

此实现提供了两种身份验证模式：

- ***Gemini Developer API***：使用 API 密钥进行快速原型设计与开发
- ***Vertex AI***：使用 Google Cloud 凭据进行具有企业级功能的生产部署

## 先决条件 {#_prerequisites}

选择以下身份验证方法之一：

### 选项 1：Gemini Developer API（API 密钥） {#_option_1_gemini_developer_api_api_key}

- 从 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取 API 密钥
- 将 API 密钥设置为环境变量或配置在应用程序属性中

### 选项 2：Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 安装适用于您操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 运行以下命令进行身份验证。
  将 `PROJECT_ID` 替换为您的 Google Cloud 项目 ID，并将 `ACCOUNT` 替换为您的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 添加仓库与 BOM {#_add_repositories_and_bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../../get-started/project-setup.md#artifact-repositories)小节，将这些仓库添加到您的构建系统中。

为了辅助依赖管理，Spring AI 提供了一个 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

Spring AI 为 Google GenAI 嵌入模型提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-embedding</artifactId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-embedding'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建文件中。
:::

### 嵌入属性 {#_embedding_properties}

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.google.genai.embedding` 用作属性前缀，用于连接到 Google GenAI Embedding API。

::: info
嵌入模型不与聊天共享连接：它仅读取 `spring.ai.google.genai.embedding.*` 连接属性。
如果您同时使用聊天和嵌入，请在两个前缀下分别配置连接。
:::

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.embedding.api-key | Gemini Developer API 的 API 密钥。提供后，客户端将使用 Gemini Developer API 代替 Vertex AI。 | - |
| spring.ai.google.genai.embedding.project-id | Google Cloud Platform 项目 ID（Vertex AI 模式必需） | - |
| spring.ai.google.genai.embedding.location | Google Cloud 区域（Vertex AI 模式必需） | - |

::: info
`spring.ai.google.genai.embedding.credentials-uri` 和 `spring.ai.google.genai.embedding.vertex-ai` 虽可接受但目前无效。
当设置了 `api-key` 时，嵌入模型使用 Gemini Developer API；否则使用带有 Google 应用默认凭据（Application Default Credentials）的 Vertex AI。
:::

::: info
嵌入自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

启用：spring.ai.model.embedding.text=google-genai（默认已启用）

禁用：spring.ai.model.embedding.text=none（或任何不匹配 google-genai 的值）

此项变更旨在支持多模型的配置。
:::

#### 文本嵌入属性 {#_text_embedding_properties}

前缀 `spring.ai.google.genai.embedding.text` 是用于配置 Google GenAI 文本嵌入的模型实现属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.embedding.text | 启用 Google GenAI Embedding API 模型。 | google-genai |
| spring.ai.google.genai.embedding.text.model | 要使用的 [Google GenAI 文本嵌入模型](https://ai.google.dev/gemini-api/docs/models/gemini#text-embedding)。支持的模型包括 `gemini-embedding-001`、`text-embedding-004` 和 `text-multilingual-embedding-002`。 | `gemini-embedding-001` |
| spring.ai.google.genai.embedding.text.task-type | 目标下游应用类型，以帮助模型生成更高质量的嵌入。可用的 [task-types](https://ai.google.dev/api/embeddings#tasktype)：`RETRIEVAL_QUERY`、`RETRIEVAL_DOCUMENT`、`SEMANTIC_SIMILARITY`、`CLASSIFICATION`、`CLUSTERING`、`QUESTION_ANSWERING`、`FACT_VERIFICATION` | `RETRIEVAL_DOCUMENT` |
| spring.ai.google.genai.embedding.text.title | 可选标题，仅在 task_type=RETRIEVAL_DOCUMENT 时有效。 | - |
| spring.ai.google.genai.embedding.text.dimensions | 最终输出嵌入应具有的维度数。支持 004 及更高版本的模型。您可以使用此参数减小嵌入大小，例如用于存储优化。 | - |

## 示例控制器 {#_sample_controller}

[创建](https://start.spring.io/) 一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-google-genai-embedding` 添加到您的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用和配置 Google GenAI 嵌入模型：

### 使用 Gemini Developer API（API 密钥） {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.embedding.api-key=YOUR_API_KEY
spring.ai.google.genai.embedding.text.model=gemini-embedding-001
```

### 使用 Vertex AI {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.embedding.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.embedding.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.embedding.text.model=gemini-embedding-001
```

这将创建一个可以注入到类中的 `GoogleGenAiTextEmbeddingModel` 实现。
以下是使用嵌入模型生成嵌入的简单 `@Controller` 类的示例。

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

[GoogleGenAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai-embedding/src/main/java/org/springframework/ai/google/genai/text/GoogleGenAiTextEmbeddingModel.java) 实现了 `EmbeddingModel`。

将 `spring-ai-google-genai-embedding` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-embedding</artifactId>
</dependency>
```

或者添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-embedding'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建 `GoogleGenAiTextEmbeddingModel` 并将其用于文本嵌入：

### 使用 API 密钥 {#_using_api_key}

```java
GoogleGenAiEmbeddingConnectionDetails connectionDetails =
    GoogleGenAiEmbeddingConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build();

GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model(GoogleGenAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .build();

var embeddingModel = new GoogleGenAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### 使用 Vertex AI {#_using_vertex_ai_2}

```java
GoogleGenAiEmbeddingConnectionDetails connectionDetails =
    GoogleGenAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
        .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
        .build();

GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model(GoogleGenAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .build();

var embeddingModel = new GoogleGenAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

## 任务类型 {#_task_types}

Google GenAI 嵌入 API 支持不同的任务类型，以针对特定用例优化嵌入：

- `RETRIEVAL_QUERY`：针对检索系统中的搜索查询进行了优化
- `RETRIEVAL_DOCUMENT`：针对检索系统中的文档进行了优化
- `SEMANTIC_SIMILARITY`：针对衡量文本间的语义相似度进行了优化
- `CLASSIFICATION`：针对文本分类任务进行了优化
- `CLUSTERING`：针对聚类相似文本进行了优化
- `QUESTION_ANSWERING`：针对问答系统进行了优化
- `FACT_VERIFICATION`：针对事实核查任务进行了优化

使用不同任务类型的示例：

```java
// 用于为文档建立索引
GoogleGenAiTextEmbeddingOptions docOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .title("Product Documentation")  // 文档的可选标题
    .build();

// 用于搜索查询
GoogleGenAiTextEmbeddingOptions queryOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .taskType(TaskType.RETRIEVAL_QUERY)
    .build();
```

## 维度缩减 {#_dimension_reduction}

对于 004 及更高版本的模型，您可以缩减嵌入维度以进行存储优化：

```java
GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .dimensions(256)  // 从默认的 3072 维度减少到 256 维度
    .build();
```

## 从 Vertex AI 文本嵌入迁移 {#_migration_from_vertex_ai_text_embeddings}

如果您当前正在使用 Vertex AI 文本嵌入实现（`spring-ai-vertex-ai-embedding`），只需进行极小的改动即可迁移到 Google GenAI：

主要区别：

1. ***SDK***：Google GenAI 使用新的 `com.google.genai.Client` 代替 Vertex AI SDK
2. ***身份验证***：同时支持 API 密钥和 Google Cloud 凭据（Vertex AI 模式）
3. ***包名***：类位于 `org.springframework.ai.google.genai.text`，而不是 `org.springframework.ai.vertexai.embedding`
4. ***属性前缀***：使用 `spring.ai.google.genai.embedding` 代替 `spring.ai.vertex.ai.embedding`
5. ***连接详情***：使用 `GoogleGenAiEmbeddingConnectionDetails` 代替 `VertexAiEmbeddingConnectionDetails`

Google GenAI 既支持使用 API 密钥进行快速原型设计，也支持通过 Google Cloud 凭据使用 Vertex AI 进行生产部署。