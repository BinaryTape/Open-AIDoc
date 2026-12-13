# Google GenAI Image

[Gemini 2.5 Flash 图像模型](https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash-image)和 [Gemini 3.1 Flash 图像模型](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-image)通过 Gemini Developer API 或 Vertex AI，使用 Google 的图像模型提供图像生成功能。

它们以主流的价格和低延迟提供高质量的图像生成与对话式编辑功能。

它是 [Gemini 3 Pro 图像模型](https://ai.google.dev/gemini-api/docs/models/gemini-3-pro-image)的高效对应版本，针对速度以及大容量开发者用例进行了优化。

该实现提供了两种身份验证模式：

- ***Gemini Developer API***：使用 API 密钥进行快速原型设计和开发
- ***Vertex AI***：使用 Google Cloud 凭据进行具有企业级功能的生产部署

## 先决条件 {#_prerequisites}

选择以下身份验证方法之一：

### 选项 1：Gemini Developer API (API 密钥) {#_option_1_gemini_developer_api_api_key}

- 从 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取 API 密钥
- 将该 API 密钥设置为环境变量或配置在你的应用程序属性中

### 选项 2：Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 安装适用于你操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 运行以下命令进行身份验证。
  将 `PROJECT_ID` 替换为你的 Google Cloud 项目 ID，并将 `ACCOUNT` 替换为你的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，将这些仓库添加到你的构建系统中。

为帮助进行依赖管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置、Starter 模块的构件名称发生了重大变更。
更多信息请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 Google GenAI 图像模型提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-image</artifactId>
</dependency>
```

或者添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-image'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

### 图像生成属性 {#_image_generation_properties}

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.google.genai.image` 用作连接到 Google GenAI 图像生成 API 的属性前缀。

::: info
连接属性与 Google GenAI Chat 模块共享。如果你同时使用聊天和图像功能，只需使用 `spring.ai.google.genai` 前缀（用于聊天）或 `spring.ai.google.genai.image` 前缀（用于图像）配置一次连接即可。
:::

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.image.api-key | Gemini Developer API 的 API 密钥。提供后，客户端将使用 Gemini Developer API 代替 Vertex AI。 | - |
| spring.ai.google.genai.image.project-id | Google Cloud Platform 项目 ID（Vertex AI 模式下必需） | - |
| spring.ai.google.genai.image.location | Google Cloud 区域（Vertex AI 模式下必需） | - |
| spring.ai.google.genai.image.credentials-uri | Google Cloud 凭据的 URI。提供后，它将用于创建用于身份验证的 `GoogleCredentials` 实例。 | - |

::: info
自动配置的启用和禁用现在通过带有前缀 `spring.ai.model.image` 的顶级属性进行配置。

若要启用，设置 `spring.ai.model.image=google-genai`（默认启用）

若要禁用，设置 `spring.ai.model.image=none`（或任何不匹配 `google-genai` 的值）

进行此更改是为了支持多模型的配置。
:::

#### 图像生成属性 {#_image_generation_properties_2}

前缀 `spring.ai.google.genai.image` 是用于配置 Google GenAI 图像模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.image | 启用 Google GenAI API 模型。 | google-genai |
| spring.ai.google.genai.image.n | 生成图像的数量。必须在 1 到 4 之间。 | - |
| spring.ai.google.genai.image.model | 要使用的 [Google GenAI 模型](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models)。支持的模型包括 `gemini-2.5-flash-image`、`gemini-3-pro-image` 和 `gemini-3.1-flash-image` | - |
| spring.ai.google.genai.image.aspect-ratio | 生成图像的长宽比。支持的值为 1:1、3:4、4:3、9:16 和 16:9 | 1:1 |
| spring.ai.google.genai.image.seed | 图像生成的随机种子。当 `add-watermark` 设置为 true 时不可用。 | - |
| spring.ai.google.genai.image.safety-filter-level | 安全过滤的过滤级别。支持的值包括 BLOCK_LOW_AND_ABOVE、BLOCK_MEDIUM_AND_ABOVE、BLOCK_ONLY_HIGH 和 BLOCK_NONE。 | - |
| spring.ai.google.genai.image.person-generation | 允许模型生成人物。支持的值包括 DONT_ALLOW、ALLOW_ADULT 和 ALLOW_ALL。 | - |
| spring.ai.google.genai.image.output-mime-type | 生成图像的 MIME 类型。 | - |
| spring.ai.google.genai.image.output-compression-quality | 生成图像的压缩质量（仅适用于 `image/jpeg`）。 | - |
| spring.ai.google.genai.image.labels | 用户指定的用于跟踪计费使用情况的标签。 | - |
| spring.ai.google.genai.image.image-size | 生成图像最大维度的尺寸。支持的尺寸为 1K 和 2K。 | - |
| spring.ai.google.genai.image.temperature | 控制 token 选择的随机程度。较低的值会产生确定性更强的响应，较高的值会产生更多样化或创造性的结果。 | - |
| spring.ai.google.genai.image.top-p | 按照概率从高到低选择 token，直到它们的概率总和达到此值为止。 | - |
| spring.ai.google.genai.image.top-k | 在每个 token 选择步骤中，对概率最高的 `top-k` 个 token 进行采样。 | - |
| spring.ai.google.genai.image.max-output-tokens | 响应中可以生成的最大 token 数量。 | - |

## 控制器示例 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-google-genai-image` 添加到 pom（或 Gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用并配置 Google GenAI 图像模型：

### 使用 Gemini Developer API (API 密钥) {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.image.api-key=YOUR_API_KEY
spring.ai.google.genai.image.model=gemini-2.5-flash-image
```

### 使用 Vertex AI {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.image.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.image.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.image.model=gemini-2.5-flash-image
```

这将创建一个你可以注入到类中的 `GoogleGenAiImageModel` 实现。
以下是一个使用图像模型生成图像的简单 `@Controller` 类示例。

```java
@RestController
public class ImageController {

    private final ImageModel imageModel;

    @Autowired
    public ImageController(ImageModel imageModel) {
        this.imageModel = imageModel;
    }

    @GetMapping("/ai/image")
    public Map generate(@RequestParam(value = "message", defaultValue = "A painting of a sunset over a mountain") String message) {
        ImagePrompt imagePrompt = new ImagePrompt(message);
        ImageResponse imageResponse = this.imageModel.call(imagePrompt);
        return Map.of("images", imageResponse);
    }
}
```

## 手动配置 {#_manual_configuration}

[GoogleGenAiImageModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai-image/src/main/java/org/springframework/ai/google/genai/image/GoogleGenAiImageModel.java) 实现了 `ImageModel`。

将 `spring-ai-google-genai-image` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-image</artifactId>
</dependency>
```

或者添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-image'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建一个 `GoogleGenAiImageModel` 并将其用于图像生成：

### 使用 API 密钥 {#_using_api_key}

```java
GoogleGenAiImageConnectionDetails connectionDetails =
    GoogleGenAiImageConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build();

GoogleGenAiImageOptions options = GoogleGenAiImageOptions.builder()
    .model(GoogleGenAiImageOptions.DEFAULT_MODEL_NAME)
    .build();

var imageModel = new GoogleGenAiImageModel(connectionDetails, options);

ImageResponse imageResponse = imageModel
	.call(new ImagePrompt("A painting of a sunset over a mountain"));
```

### 使用 Vertex AI {#_using_vertex_ai_2}

```java
GoogleGenAiImageConnectionDetails connectionDetails =
    GoogleGenAiImageConnectionDetails.builder()
        .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
        .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
        .build();

GoogleGenAiImageOptions options = GoogleGenAiImageOptions.builder()
    .model(GoogleGenAiImageOptions.DEFAULT_MODEL_NAME)
    .build();

var imageModel = new GoogleGenAiImageModel(connectionDetails, options);

ImageResponse imageResponse = imageModel
	.call(new ImagePrompt("A painting of a sunset over a mountain"));
```

## 安全过滤级别 {#_safety_filter_levels}

Google GenAI 图像 API 支持用于安全过滤的不同过滤级别：

- `BLOCK_LOW_AND_ABOVE`：当存在低、中或高概率的不安全内容时进行拦截
- `BLOCK_MEDIUM_AND_ABOVE`：当存在中或高概率的不安全内容时进行拦截
- `BLOCK_ONLY_HIGH`：仅当存在高概率的不安全内容时进行拦截
- `BLOCK_NONE`：无论不安全内容的概率如何，始终显示
- `SAFETY_FILTER_LEVEL_UNSPECIFIED`：未指定阈值，使用默认阈值进行拦截

## 人物生成 {#_person_generation}

Google GenAI 图像 API 允许模型以不同的级别生成人物图像：

- `DONT_ALLOW`：禁止生成人物图像
- `ALLOW_ADULT`：生成成年人图像，但不生成儿童图像
- `ALLOW_ALL`：生成包含成年人和儿童的图像
- `PERSON_GENERATION_UNSPECIFIED`：未指定阈值，使用默认阈值生成人物图像