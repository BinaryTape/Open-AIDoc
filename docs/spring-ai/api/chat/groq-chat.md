# Groq Chat

[Groq](https://groq.com/) 是一个速度极快的、基于 LPU™ 的 AI 推理引擎，支持多种 [AI 模型](https://console.groq.com/docs/models)，支持 `Tool/Function Calling` 并公开了与 `OpenAI API` 兼容的端点。

Spring AI 通过复用现有的 [OpenAI](./openai-chat.md) 客户端与 [Groq](https://groq.com/) 进行集成。为此，你需要获取一个 [Groq API 密钥](https://console.groq.com/keys)，将 base-url 设置为 [api.groq.com/openai/v1](https://api.groq.com/openai/v1)，并选择所提供的 [Groq 模型](https://console.groq.com/docs/models)之一。

![spring ai groq integration](/spring-ai/spring-ai-groq-integration.jpg)

::: info
Groq API 与 OpenAI API 并不完全兼容。请注意以下[兼容性限制](https://console.groq.com/docs/openai)。此外，Groq 目前不支持多模态消息。
:::

有关在 Spring AI 中使用 Groq 的示例，请查看 [GroqWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/GroqWithOpenAiChatModelIT.java) 测试。

## 先决条件 {#_prerequisites}

- ***创建 API 密钥***：
  访问[此处](https://console.groq.com/keys)创建 API 密钥。Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，你应该将其设置为从 groq.com 获取的 `API Key` 值。
- ***设置 Groq URL***：
  你必须将 `spring.ai.openai.base-url` 属性设置为 `https://api.groq.com/openai/v1`。
- ***选择 Groq 模型***：
  使用 `spring.ai.openai.chat.model=<model name>` 属性从可用的 [Groq 模型](https://console.groq.com/docs/models)中进行选择。

你可以在 `application.properties` 文件中设置这些配置属性：

```properties
spring.ai.openai.api-key=<your-groq-api-key>
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.chat.model=llama3-70b-8192
```

为了在处理像 API 密钥这类敏感信息时提高安全性，你可以使用 Spring 表达式语言 (SpEL) 来引用自定义环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    openai:
      api-key: ${GROQ_API_KEY}
      base-url: ${GROQ_BASE_URL}
      chat:
        model: ${GROQ_MODEL}
```

```bash
# 在你的环境或 .env 文件中
export GROQ_API_KEY=<your-groq-api-key>
export GROQ_BASE_URL=https://api.groq.com/openai/v1
export GROQ_MODEL=llama3-70b-8192
```

你也可以在应用程序代码中以编程式方式设置这些配置：

```java
// 从安全来源或环境变量中检索配置
String apiKey = System.getenv("GROQ_API_KEY");
String baseUrl = System.getenv("GROQ_BASE_URL");
String model = System.getenv("GROQ_MODEL");
```

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 工件已发布在 Maven Central 和 Spring Snapshot 仓库中。请参阅[构件仓库](../../getting-started.md#artifact-repositories)小节将这些仓库添加到你的构建系统中。

为了辅助依赖管理，Spring AI 提供了一个 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖管理](../../getting-started.md#dependency-management)小节将 Spring AI BOM 添加到你的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置、Starter 模块的工件名称发生了重大变化。有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 OpenAI Chat 客户端提供了 Spring Boot 自动配置。要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)小节将 Spring AI BOM 添加到你的构建文件中。
:::

### Chat 属性 {#_chat_properties}

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作配置 OpenAI 聊天模型重试机制的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试尝试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时间。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持续时间。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，且不对 `4xx` 客户端错误码尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应当触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作连接到 OpenAI 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要连接的 URL。必须设置为 `https://api.groq.com/openai/v1` | - |
| spring.ai.openai.api-key | Groq API 密钥 | - |

#### 配置属性 {#_configuration_properties}

::: info
聊天自动配置的启用和禁用现在通过带有前缀 `spring.ai.model.chat` 的顶层属性进行配置。

要启用：spring.ai.model.chat=openai（默认启用）

要禁用：spring.ai.model.chat=none（或任何不匹配 openai 的值）

进行此项更改是为了支持多模型的配置。
:::

前缀 `spring.ai.openai.chat` 是用于配置 OpenAI 聊天模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（已移除且不再有效） | 启用 OpenAI 聊天模型。 | true |
| spring.ai.openai.chat | 启用 OpenAI 聊天模型。 | openai |
| spring.ai.openai.chat.base-url | 可选，覆盖 spring.ai.openai.base-url 以提供特定于聊天的 URL。必须设置为 `https://api.groq.com/openai/v1` | - |
| spring.ai.openai.chat.api-key | 可选，覆盖 spring.ai.openai.api-key 以提供特定于聊天的 API 密钥 | - |
| spring.ai.openai.chat.model | [可用模型](https://console.groq.com/docs/models)名称包括 `llama3-8b-8192`、`llama3-70b-8192`、`mixtral-8x7b-32768`、`gemma2-9b-it`。 | - |
| spring.ai.openai.chat.temperature | 控制所生成补全内容的表观创造力的采样温度。较高的值会使输出更具随机性，而较低的值会使结果更加集中且确定。不建议在同一个补全请求中同时修改 temperature 和 top_p，因为这两个设置之间的相互作用难以预测。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | 介于 -2.0 和 2.0 之间的数字。正值会根据新 token 在文本中迄今为止的出现频率对其进行惩罚，从而降低模型逐字重复同一行内容的可能性。 | 0.0f |
| spring.ai.openai.chat.max-tokens | 聊天补全中生成的最大 token 数。输入 token 和生成 token 的总长度受模型上下文长度的限制。 | - |
| spring.ai.openai.chat.n | 为每条输入消息生成的聊天补全候选数量。请注意，你将根据所有候选项中生成的 token 数量计费。将 n 保持为 1 以最大限度降低成本。 | 1 |
| spring.ai.openai.chat.presence-penalty | 介于 -2.0 和 2.0 之间的数字。正值会根据新 token 迄今为止是否在文本中出现过对其进行惩罚，从而增加模型讨论新主题的可能性。 | - |
| spring.ai.openai.chat.response-format | 指定模型必须输出格式的对象。设置为 `{ "type": "json_object" }` 可启用 JSON 模式，以保证模型生成的消息是有效的 JSON。 | - |
| spring.ai.openai.chat.seed | 此功能处于 Beta 阶段。如果指定，我们的系统将尽最大努力进行确定性采样，使得使用相同 seed 和参数的重复请求应返回相同的结果。 | - |
| spring.ai.openai.chat.stop | 最多 4 个序列，API 将在遇到这些序列时停止生成更多 token。 | - |
| spring.ai.openai.chat.top-p | 替代温度采样的另一种方法，称为核采样（nucleus sampling），其中模型考虑具有 top_p 概率质量的 token 的结果。因此 0.1 意味着只考虑包含前 10% 概率质量的 token。通常建议修改此项或 temperature，但不要两者同时修改。 | - |
| spring.ai.openai.chat.tools | 模型可调用的工具列表。目前仅支持将函数作为工具。使用此属性可提供模型可能为其生成 JSON 输入的函数列表。 | - |
| spring.ai.openai.chat.tool-choice | 控制模型调用哪个函数（如果有）。none 表示模型不会调用函数，而是生成消息。auto 表示模型可以在生成消息或调用函数之间进行选择。通过 {"type: "function", "function": {"name": "my_function"}} 指定特定函数会强制模型调用该函数。在没有函数时，none 是默认值。如果存在函数，auto 是默认值。 | - |
| spring.ai.openai.chat.user | 代表最终用户的唯一标识符，有助于 OpenAI 监控和检测滥用行为。 | - |
| spring.ai.openai.chat.stream-usage | （仅适用于流式传输）设置为针对整个请求添加一个包含 token 使用统计信息的额外区块。该区块的 `choices` 字段为空数组，所有其他区块也将包含 usage 字段，但其值为 null。 | false |
| spring.ai.openai.chat.tool-callbacks | 要向 ChatModel 注册的工具回调 (Tool Callbacks)。 | - |

::: tip
所有前缀为 `spring.ai.openai.chat` 的属性都可以在运行时通过向 `Prompt` 调用添加特定于请求的[运行时选项](#chat-options)来进行重写。
:::

## 运行时选项 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 提供了模型配置，例如要使用的模型、温度、频率惩罚等。

在启动时，可以使用 `OpenAiChatModel(api, options)` 构造函数或 `spring.ai.openai.chat.*` 属性来配置默认选项。

在运行时，你可以通过向 `Prompt` 调用添加特定于请求的新选项来重写默认选项。例如，为特定请求重写默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("mixtral-8x7b-32768")
            .temperature(0.4)
        .build()
    ));
```

::: tip
除了特定于模型的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，你还可以使用通用的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，该实例通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 工具调用 {#_tool_calling}

当所选模型支持时，Groq 支持[工具调用](https://console.groq.com/docs/tool-use)。Spring AI 会处理工具执行循环。

::: tip
查看[支持的模型](https://console.groq.com/docs/tool-use)。
:::

对于大多数应用程序，请将 `ChatClient` 与自动注册的 `ToolCallingAdvisor` 一起使用——请参阅[工具调用](../tools.md)。对于需要自行驱动循环的低级控制，请参阅 [ChatModel 工具调用](../tools/chatmodel-tool-calling.md)。

## 多模态 {#_multimodal}

::: info
目前 Groq API 不支持媒体内容。
:::

## 示例控制器 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-openai` 添加到你的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用并配置 OpenAI 聊天模型：

```application.properties
spring.ai.openai.api-key=<GROQ_API_KEY>
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.chat.model=llama3-70b-8192
spring.ai.openai.chat.temperature=0.7
```

::: tip
将 `api-key` 替换为你的 OpenAI 凭据。
:::

这将创建一个你可以注入到类中的 `OpenAiChatModel` 实现。以下是一个使用聊天模型进行文本生成的简单 `@Controller` 类示例。

```java
@RestController
public class ChatController {

    private final OpenAiChatModel chatModel;

    @Autowired
    public ChatController(OpenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 手动配置 {#_manual_configuration}

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java) 实现了 `ChatModel` 和 `StreamingChatModel`，并使用[底层 API](#low-level-api) 连接到 OpenAI 服务。

将 `spring-ai-openai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)小节将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建一个 `OpenAiChatModel` 并将其用于文本生成：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .baseUrl("https://api.groq.com/openai/v1")
        .apiKey(System.getenv("GROQ_API_KEY"))
        .model("llama3-70b-8192")
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或者使用流式响应
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions` 提供聊天请求的配置信息。`OpenAiChatOptions.Builder` 是流畅风格的选项构建器。