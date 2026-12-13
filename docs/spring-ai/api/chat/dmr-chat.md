# Docker Model Runner 聊天

[Docker Model Runner](https://docs.docker.com/desktop/features/model-runner/) 是一款 AI 推理引擎，提供来自[各类供应商](https://hub.docker.com/u/ai)的丰富模型。

Spring AI 通过复用现有的基于 [OpenAI](./openai-chat.md) 的 `ChatClient` 与 Docker Model Runner 进行集成。
为此，请将基础 URL 设置为 `http://localhost:12434/engines/v1`，并选择所提供的 [LLM 模型](https://hub.docker.com/u/ai)之一。

有关如何将 Docker Model Runner 与 Spring AI 结合使用的示例，请查看 [DockerModelRunnerWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/DockerModelRunnerWithOpenAiChatModelIT.java) 测试。

## 前提条件 {#_prerequisite}

- 下载 Docker Desktop for Mac 4.40.0。

选择以下选项之一来启用 Model Runner：

选项 1：

- 启用 Model Runner：`docker desktop enable model-runner --tcp 12434`。
- 将 base-url 设置为 `http://localhost:12434/engines/v1`

选项 2：

- 启用 Model Runner：`docker desktop enable model-runner`。
- 使用 Testcontainers 并按如下方式设置 base-url：

```java
@Container
private static final DockerModelRunnerContainer DMR = new DockerModelRunnerContainer("alpine/socat:1.7.4.3-r0");

@Bean
public OpenAiChatModel chatModel() {
	var baseUrl = DMR.getOpenAIEndpoint();
	return OpenAiChatModel.builder()
		.options(OpenAiChatOptions.builder().baseUrl(baseUrl).apiKey("test").build())
		.build();
}
```

你可以通过阅读 [Run LLMs Locally with Docker](https://www.docker.com/blog/run-llms-locally/) 这篇博客文章来详细了解 Docker Model Runner。

## 自动配置 {#_auto_configuration}

::: info
自 1.0.0.M7 版本起，Spring AI starter 模块的构件 ID 已重命名。依赖项名称现在应遵循针对模型、向量存储以及 MCP starter 的更新命名规范。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 OpenAI Chat Client 提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或者将以下内容添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)小节，以将 Spring AI BOM 添加到你的构建文件中。
:::

### 聊天属性 {#_chat_properties}

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作属性前缀，供你配置 OpenAI 聊天模型的重试机制。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试尝试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时长。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时长。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 若为 false，则抛出 NonTransientAiException，且不针对 `4xx` 客户端错误代码进行重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态代码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应触发重试的 HTTP 状态代码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作属性前缀，供你连接到 OpenAI。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要连接的 URL。必须设置为 `http://localhost:12434/engines/v1` | - |
| spring.ai.openai.api-key | 任意字符串 | - |

#### 配置属性 {#_configuration_properties}

::: info
现在通过带有前缀 `spring.ai.model.chat` 的顶级属性来启用和禁用聊天自动配置。

若要启用，设置 `spring.ai.model.chat=openai`（默认启用）

若要禁用，设置 `spring.ai.model.chat=none`（或任何不匹配 openai 的值）

此更改允许在应用程序中配置多个模型。
:::

前缀 `spring.ai.openai.chat` 是用于配置 OpenAI 聊天模型实现的属性前缀。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（已移除且不再有效） | 启用 OpenAI 聊天模型。 | true |
| spring.ai.model.chat | 启用 OpenAI 聊天模型。 | openai |
| spring.ai.openai.chat.base-url | 可选，重写 `spring.ai.openai.base-url` 以提供特定于聊天的 URL。必须设置为 `http://localhost:12434/engines/v1` | - |
| spring.ai.openai.chat.api-key | 可选，重写 spring.ai.openai.api-key 以提供特定于聊天的 API 密钥 | - |
| spring.ai.openai.chat.model | 要使用的 [LLM 模型](https://hub.docker.com/u/ai) | - |
| spring.ai.openai.chat.temperature | 采样温度，用于控制生成补全内容时的显式创造力。较高的值会使输出更具随机性，而较低的值会使结果更加聚焦且更具确定性。不建议在同一个补全请求中同时修改 temperature 和 top_p，因为这两个设置之间的相互作用难以预测。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | 介于 -2.0 和 2.0 之间的数值。正值会根据新 token 迄今在文本中出现的频率对其进行惩罚，从而降低模型逐字重复同一行内容的可能性。 | 0.0f |
| spring.ai.openai.chat.max-tokens | 聊天补全中要生成的最大 token 数量。输入 token 与生成 token 的总长度受模型上下文长度的限制。 | - |
| spring.ai.openai.chat.n | 为每个输入消息生成的聊天补全候选项数量。请注意，你将根据所有候选项中生成的 token 数量计费。将 n 保持为 1 可以最大限度降低开销。 | 1 |
| spring.ai.openai.chat.presence-penalty | 介于 -2.0 和 2.0 之间的数值。正值会根据新 token 迄今是否已在文本中出现对其进行惩罚，从而提高模型谈论新主题的可能性。 | - |
| spring.ai.openai.chat.response-format | 指定模型必须输出的格式的对象。设置为 `{ "type": "json_object" }` 可启用 JSON 模式，确保模型生成的消息是有效的 JSON。 | - |
| spring.ai.openai.chat.seed | 此功能处于公测版（Beta）阶段。如果指定，系统将尽最大努力进行确定性采样，使得具有相同种子和形参的重复请求应返回相同的结果。 | - |
| spring.ai.openai.chat.stop | API 将停止生成后续 token 的最多 4 个序列。 | - |
| spring.ai.openai.chat.top-p | 一种替代温度采样的称为核采样（nucleus sampling）的方法，模型在此方法中会考虑具有 top_p 概率质量的 token 的结果。因此 0.1 意味着仅考虑占前 10% 概率质量的 token。通常建议修改此参数或 temperature，但不要同时修改两者。 | - |
| spring.ai.openai.chat.tools | 模型可以调用的工具列表。目前仅支持将函数作为工具。使用此属性可提供模型可能为其生成 JSON 输入的函数列表。 | - |
| spring.ai.openai.chat.tool-choice | 控制模型调用哪个函数（如果有）。none 表示模型不会调用函数，而是生成一条消息。auto 表示模型可以在生成消息或调用函数之间进行选择。通过 {"type: "function", "function": {"name": "my_function"}} 指定特定函数会强制模型调用该函数。未提供函数时默认为 none。提供函数时默认为 auto。 | - |
| spring.ai.openai.chat.user | 代表最终用户的唯一标识符，可帮助 OpenAI 监控和检测滥用行为。 | - |
| spring.ai.openai.chat.stream-usage | （仅限流式传输）设置为添加一个包含整个请求的 token 使用统计信息的额外分块。该分块的 `choices` 字段为一个空数组，所有其他分块也将包含一个 usage 字段，但其值为 null。 | false |
| spring.ai.openai.chat.tool-callbacks | 要向 ChatModel 注册的工具回调。 | - |

::: tip
所有带有 `spring.ai.openai.chat` 前缀的属性都可以在运行时通过向 `Prompt` 调用中添加特定于请求的[运行时选项](#chat-options)来重写。
:::

## 运行时选项 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 提供了模型配置，例如要使用的模型、温度、频率惩罚等。

启动时，可以使用 `OpenAiChatModel(api, options)` 构造函数或 `spring.ai.openai.chat.*` 属性来配置默认选项。

在运行时，你可以通过向 `Prompt` 调用中添加新的特定于请求的选项来重写默认选项。
例如，为特定请求重写默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("ai/gemma3:4B-F16")
        .build()
    ));
```

::: tip
除了特定于模型的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，你还可以使用通用的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，该实例可通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 工具调用 {#_tool_calling}

当所选模型支持工具调用时，Docker Model Runner 也支持工具调用。Spring AI 会负责处理工具执行循环。

对于大多数应用程序，请将 `ChatClient` 与自动注册的 `ToolCallingAdvisor` 结合使用 —— 请参阅[工具调用](../tools.md)。对于需要自行驱动循环的底层控制，请参阅 [ChatModel 工具调用](../tools/chatmodel-tool-calling.md)。

## 控制器示例 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-openai` 添加到 pom（或 Gradle）依赖项中。

在 `src/main/resources` 目录下添加一个 `application.properties` 文件，以启用和配置 OpenAI 聊天模型：

```application.properties
spring.ai.openai.api-key=test
spring.ai.openai.base-url=http://localhost:12434/engines/v1
spring.ai.openai.chat.model=ai/gemma3:4B-F16

# Docker Model Runner 不支持嵌入（Embedding），因此我们需要禁用它们。
spring.ai.model.embedding=none
```

以下是一个使用聊天模型进行文本生成的简单 `@Controller` 类示例。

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