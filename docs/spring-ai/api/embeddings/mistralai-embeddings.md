# Mistral AI Embeddings

Spring AI 支持 Mistral AI 的文本嵌入模型。
嵌入是文本的向量化表示，通过其在高维向量空间中的位置来捕获段落的语义含义。Mistral AI Embeddings API 提供了业界顶尖的最先进文本嵌入，可用于许多 NLP 任务。

## 可用模型 {#_available_models}

Mistral AI 提供了两个嵌入模型，分别针对不同的用例进行了优化：

| 模型 | 维度 | 用例 | 描述 |
| --- | --- | --- | --- |
| `mistral-embed` | 1024 | 通用文本 | 适用于语义搜索、聚类和文本相似度任务的通用嵌入模型。非常适合自然语言内容。 |
| `codestral-embed` | 1536 | 代码 | 专为代码相似度、代码搜索以及结合代码仓库的检索增强生成（RAG）而优化的专用嵌入模型。提供更高维度的嵌入，专门用于理解代码语义。 |

选择模型时：

- 将 `mistral-embed` 用于文档、文章或用户查询等常规文本内容
- 在处理代码、技术文档或构建具备代码感知能力的 RAG 系统时使用 `codestral-embed`

## 先决条件 {#_prerequisites}

您需要通过 MistralAI 创建 API 以访问 MistralAI 嵌入模型。

在 [MistralAI 注册页面](https://auth.mistral.ai/ui/registration) 创建账号，并在 [API Keys 页面](https://console.mistral.ai/api-keys/) 生成令牌。

Spring AI 项目定义了一个名为 `spring.ai.mistralai.api-key` 的配置属性，您应该将其设置为从 console.mistral.ai 获取的 `API Key` 值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

在处理 API 密钥等敏感信息时，为了提高安全性，您可以使用 Spring 表达式语言（SpEL）来引用环境变量：

```yaml
# In application.yml
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# In your environment or .env file
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

您也可以在应用程序代码中以编程方式设置此配置：

```java
// Retrieve API key from a secure source or environment variable
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### 添加仓库与 BOM {#_add_repositories_and_bom}

Spring AI 构建工件已发布到 Maven Central 和 Spring 快照仓库。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，将这些仓库添加到您的构建系统中。

为了辅助依赖管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置、starter 模块的构件名称发生了重大变化。
更多信息请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 MistralAI 嵌入模型提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 嵌入属性 {#_embedding_properties}

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作属性前缀，供您配置 Mistral AI 嵌入模型的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时长。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时长。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，且不对 `4xx` 客户端错误码尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.mistralai` 用作属性前缀，供您连接到 MistralAI。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 要连接的 URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API 密钥 | - |

#### 配置属性 {#_configuration_properties}

::: info
启用和禁用嵌入自动配置现在通过带有前缀 `spring.ai.model.embedding` 的顶级属性进行配置。

若要启用，spring.ai.model.embedding=mistral（默认已启用）

若要禁用，spring.ai.model.embedding=none（或任何不匹配 mistral 的值）

做出此更改是为了支持多模型的配置。
:::

前缀 `spring.ai.mistralai.embedding` 是用于为 MistralAI 配置 `EmbeddingModel` 实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.mistralai.embedding.enabled（已移除且不再有效） | 启用 OpenAI 嵌入模型。 | true |
| spring.ai.model.embedding | 启用 OpenAI 嵌入模型。 | mistral |
| spring.ai.mistralai.embedding.base-url | 可选，覆盖 spring.ai.mistralai.base-url 以提供嵌入专用的 url | - |
| spring.ai.mistralai.embedding.api-key | 可选，覆盖 spring.ai.mistralai.api-key 以提供嵌入专用的 api-key | - |
| spring.ai.mistralai.embedding.metadata-mode | 文档内容提取模式。 | EMBED |
| spring.ai.mistralai.embedding.model | 要使用的模型 | mistral-embed |
| spring.ai.mistralai.embedding.encoding-format | 返回嵌入的格式。可以是 float 或 base64。 | - |

::: info
您可以为 `ChatModel` 和 `EmbeddingModel` 实现覆盖通用的 `spring.ai.mistralai.base-url` 和 `spring.ai.mistralai.api-key`。
如果设置了 `spring.ai.mistralai.embedding.base-url` 和 `spring.ai.mistralai.embedding.api-key` 属性，它们将优先于通用属性。
类似地，如果设置了 `spring.ai.mistralai.chat.base-url` 和 `spring.ai.mistralai.chat.api-key` 属性，它们也将优先于通用属性。
当您想对不同的模型和不同的模型端点使用不同的 MistralAI 账号时，这会非常有用。
:::

::: tip
所有以前缀 `spring.ai.mistralai.embedding` 开头的属性均可在运行时通过向 `EmbeddingRequest` 调用添加特定于请求的[运行时选项](#embedding-options)来进行覆盖。
:::

## 运行时选项 {#embedding-options}

[MistralAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiEmbeddingOptions.java) 提供了 MistralAI 配置，例如要使用的模型等。

也可以使用 `spring.ai.mistralai.embedding` 属性来配置默认选项。

在启动时，使用 `MistralAiEmbeddingModel` 构造函数来设置用于所有嵌入请求的默认选项。
在运行时，您可以通过在 `EmbeddingRequest` 中使用 `MistralAiEmbeddingOptions` 实例来覆盖默认选项。

例如，为特定请求覆盖默认模型名称：

```java
// Using mistral-embed for general text
EmbeddingResponse textEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        MistralAiEmbeddingOptions.builder()
            .withModel("mistral-embed")
        .build()));

// Using codestral-embed for code
EmbeddingResponse codeEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("public class HelloWorld {}", "def hello_world():"),
        MistralAiEmbeddingOptions.builder()
            .withModel("codestral-embed")
        .build()));
```

## 示例控制器 {#_sample_controller}

这将创建一个您可以注入到自己类中的 `EmbeddingModel` 实现。
下面是一个使用 `EmbeddingModel` 实现的简单 `@Controller` 类示例。

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.embedding.model=mistral-embed
```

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
        var embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手动配置 {#_manual_configuration}

如果您未使用 Spring Boot，可以手动配置 OpenAI 嵌入模型。为此，请将 `spring-ai-mistral-ai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

::: info
`spring-ai-mistral-ai` 依赖项还提供了对 `MistralAiChatModel` 的访问。
有关 `MistralAiChatModel` 的更多信息，请参阅 [MistralAI Chat Client](../chat/mistralai-chat.html) 部分。
:::

接下来，创建一个 `MistralAiEmbeddingModel` 实例，并使用它来计算两个输入文本之间的相似度：

```java
var mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

var embeddingModel = new MistralAiEmbeddingModel(this.mistralAiApi,
        MistralAiEmbeddingOptions.builder()
                .withModel("mistral-embed")
                .withEncodingFormat("float")
                .build());

EmbeddingResponse embeddingResponse = this.embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`MistralAiEmbeddingOptions` 为嵌入请求提供配置信息。
该选项类提供了 `builder()`，便于创建选项。