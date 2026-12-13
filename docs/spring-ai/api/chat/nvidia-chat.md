# NVIDIA Chat

[NVIDIA LLM API](https://docs.api.nvidia.com/nim/reference/llm-apis) 是一个代理 AI 推理引擎，提供了来自[不同提供商](https://docs.api.nvidia.com/nim/reference/llm-apis#models)的丰富模型。

Spring AI 通过复用现有的 [OpenAI](./openai-chat.md) 客户端与 NVIDIA LLM API 集成。
为此，你需要将 base-url 设置为 `https://integrate.api.nvidia.com`，选择所提供的 [LLM 模型](https://docs.api.nvidia.com/nim/reference/llm-apis#model)之一，并获取相应的 `api-key`。

![spring ai nvidia llm api 1](/spring-ai/spring-ai-nvidia-llm-api-1.jpg)

::: info
NVIDIA LLM API 要求显式设置 `max-tokens` 形参，否则将抛出服务器错误。
:::

请查看 [NvidiaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/NvidiaWithOpenAiChatModelIT.java) 测试，了解在 Spring AI 中使用 NVIDIA LLM API 的示例。

## 先决条件 {#_prerequisite}

- 创建拥有足够点数的 [NVIDIA](https://build.nvidia.com/explore/discover) 账户。
- 选择要使用的 LLM 模型。例如下方截图中的 `meta/llama-3.1-70b-instruct`。
- 从所选模型的页面中，你可以获取用于访问该模型的 `api-key`。

![spring ai nvidia registration](/spring-ai/spring-ai-nvidia-registration.jpg)

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置及 starter 模块的构件名称发生了重大变化。
更多信息请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 OpenAI Chat Client 提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或者添加到 Gradle 的 `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

### Chat 属性 {#_chat_properties}

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作属性前缀，用于配置 OpenAI 聊天模型的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时长。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时长。 | 3 min. |
| spring.ai.retry.on-client-errors | 若为 false，则抛出 NonTransientAiException，且不针对 `4xx` 客户端错误码进行重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应当触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作属性前缀，用于连接到 OpenAI。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要连接的 URL。必须设置为 `https://integrate.api.nvidia.com` | - |
| spring.ai.openai.api-key | NVIDIA API Key | - |

#### 配置属性 {#_configuration_properties}

::: info
聊天自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

若要启用，设置 spring.ai.model.chat=openai（默认启用）

若要禁用，设置 spring.ai.model.chat=none（或任何不匹配 openai 的值）

进行此项更改是为了支持多模型的配置。
:::

前缀 `spring.ai.openai.chat` 用作属性前缀，用于配置 OpenAI 的聊天模型实现。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（已移除且不再有效） | 启用 OpenAI 聊天模型。 | true |
| spring.ai.model.chat | 启用 OpenAI 聊天模型。 | openai |
| spring.ai.openai.chat.base-url | 可选，覆盖 spring.ai.openai.base-url 以提供聊天专用的 URL。必须设置为 `https://integrate.api.nvidia.com` | - |
| spring.ai.openai.chat.api-key | 可选，覆盖 spring.ai.openai.api-key 以提供聊天专用的 api-key | - |
| spring.ai.openai.chat.model | 要使用的 [NVIDIA LLM 模型](https://docs.api.nvidia.com/nim/reference/llm-apis#models) | - |
| spring.ai.openai.chat.temperature | 用于控制生成补全内容时表面创造力的采样温度。较高的值会使输出更具随机性，而较低的值会使结果更加集中且确定。不建议在同一个补全请求中同时修改 temperature 和 top_p，因为这两项设置的相互作用难以预测。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | 介于 -2.0 到 2.0 之间的数字。正值会根据新 token 在目前文本中出现的频率对其进行惩罚，从而降低模型逐字重复同一行内容的可能性。 | 0.0f |
| spring.ai.openai.chat.max-tokens | 在聊天补全中生成的最大 token 数。输入 token 和生成 token 的总长度受模型上下文长度的限制。 | 注意：NVIDIA LLM API 要求显式设置 `max-tokens` 形参，否则将抛出服务器错误。 |
| spring.ai.openai.chat.n | 针对每条输入消息生成的聊天补全候选选项数量。请注意，收费将基于所有候选选项生成的 token 总数。建议将 n 保持为 1 以最小化开销。 | 1 |
| spring.ai.openai.chat.presence-penalty | 介于 -2.0 到 2.0 之间的数字。正值会根据新 token 是否已在目前文本中出现对其进行惩罚，从而增加模型讨论新主题的可能性。 | - |
| spring.ai.openai.chat.response-format | 指定模型必须输出的格式的对象。设置为 `{ "type": "json_object" }` 可启用 JSON 模式，确保模型生成的消息是有效的 JSON。 | - |
| spring.ai.openai.chat.seed | 此功能处于 Beta 阶段。如果指定，系统将尽最大努力进行确定性采样，使得具有相同 seed 和形参的重复请求应当返回相同的结果。 | - |
| spring.ai.openai.chat.stop | 最多 4 个停止序列，API 将在遇到这些序列时停止生成后续 token。 | - |
| spring.ai.openai.chat.top-p | 温度采样的另一种替代方案，称为核采样（nucleus sampling），模型仅考虑包含 top_p 概率质量的 token 结果。例如 0.1 意味着仅考虑概率质量排名前 10% 的 token。通常建议修改此项或 temperature，但不要两者同时修改。 | - |
| spring.ai.openai.chat.tools | 模型可以调用的工具列表。目前仅支持将函数作为工具。使用此属性可提供模型可以为其生成 JSON 输入的函数列表。 | - |
| spring.ai.openai.chat.tool-choice | 控制模型调用哪个函数（如果有）。none 表示模型不会调用函数，而是生成一条消息。auto 表示模型可以在生成消息或调用函数之间自行选择。通过 {"type: "function", "function": {"name": "my_function"}} 指定特定函数可强制模型调用该函数。当没有提供函数时，默认值为 none。如果提供了函数，默认值为 auto。 | - |
| spring.ai.openai.chat.user | 代表最终用户的唯一标识符，有助于 OpenAI 监控和检测滥用行为。 | - |
| spring.ai.openai.chat.stream-usage | （仅限流式传输）设置为针对整个请求添加一个包含 token 使用统计信息的额外 chunk。该 chunk 的 `choices` 字段为空数组，所有其他 chunk 也会包含 usage 字段，但其值为 null。 | false |
| spring.ai.openai.chat.tool-callbacks | 要向 ChatModel 注册的工具回调（Tool Callbacks）。 | - |

::: tip
所有以前缀 `spring.ai.openai.chat` 开头的属性均可在运行时通过向 `Prompt` 调用中添加特定于请求的[运行时选项](#chat-options)来进行覆盖。
:::

## 运行时选项 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 提供了模型配置，例如要使用的模型、温度、频率惩罚等。

在启动时，可以使用 `OpenAiChatModel(api, options)` 构造函数或 `spring.ai.openai.chat.*` 属性来配置默认选项。

在运行时，你可以通过向 `Prompt` 调用中添加新的特定于请求的选项来覆盖默认选项。
例如，覆盖特定请求的默认模型和温度：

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
除了特定于模型的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 外，你还可以使用通用的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，该实例可通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 工具调用 {#_tool_calling}

当所选模型支持工具调用时，NVIDIA LLM API 支持工具调用。Spring AI 会处理工具执行循环。

对于大多数应用程序，请将 `ChatClient` 与自动注册的 `ToolCallingAdvisor` 配合使用 — 参见[工具调用](../tools.md)。如果你需要由自己驱动循环的底层控制，请参阅 [ChatModel 工具调用](../tools/chatmodel-tool-calling.md)。

## 示例控制器 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-openai` 添加到你的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用和配置 OpenAI 聊天模型：

```application.properties
spring.ai.openai.api-key=${NVIDIA_API_KEY}
spring.ai.openai.base-url=https://integrate.api.nvidia.com
spring.ai.openai.chat.model=meta/llama-3.1-70b-instruct

# NVIDIA LLM API 不支持嵌入（embeddings），因此我们需要将其禁用。
spring.ai.model.embedding=none

# NVIDIA LLM API 要求显式设置该形参，否则将抛出服务器内部错误。
spring.ai.openai.chat.max-tokens=2048
```

::: tip
请将 `api-key` 替换为你的 NVIDIA 凭据。
:::

::: info
NVIDIA LLM API 要求显式设置 `max-token` 形参，否则将抛出服务器错误。
:::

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