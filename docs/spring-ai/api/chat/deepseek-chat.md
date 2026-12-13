# DeepSeek Chat

Spring AI 支持 DeepSeek 的多种 AI 语言模型。你可以与 DeepSeek 语言模型进行交互，并基于 DeepSeek 模型创建多语言对话助手。

## 前提条件 {#_prerequisites}

你需要使用 DeepSeek 创建一个 API 密钥以访问 DeepSeek 语言模型。

在 [DeepSeek 注册页面](https://platform.deepseek.com/sign_up)创建账户，并在 [API 密钥页面](https://platform.deepseek.com/api_keys)生成令牌。

Spring AI 项目定义了一个名为 `spring.ai.deepseek.api-key` 的配置属性，你应该将其设置为从 API 密钥页面获取的 `API Key` 的值。

你可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.deepseek.api-key=<your-deepseek-api-key>
```

为了在处理 API 密钥等敏感信息时提高安全性，你可以使用 Spring 表达式语言（SpEL）来引用自定义环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    deepseek:
      api-key: ${DEEPSEEK_API_KEY}
```

```bash
# 在你的环境或 .env 文件中
export DEEPSEEK_API_KEY=<your-deepseek-api-key>
```

你也可以在应用程序代码中以编程方式设置此配置：

```java
// 从安全源或环境变量中检索 API 密钥
String apiKey = System.getenv("DEEPSEEK_API_KEY");
```

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构件发布在 Spring 里程碑（Milestone）和快照（Snapshot）仓库中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，将这些仓库添加到你的构建系统中。

为了辅助依赖管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建系统中。

## 自动配置 {#_auto_configuration}

Spring AI 为 DeepSeek Chat 模型提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-deepseek</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-deepseek'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

### Chat 属性 {#_chat_properties}

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作属性前缀，用于配置 DeepSeek Chat 模型的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时长。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时长。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，且不对 `4xx` 客户端错误码进行重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.deepseek` 用作属性前缀，用于连接到 DeepSeek。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.deepseek.base-url | 要连接的 URL | `https://api.deepseek.com` |
| spring.ai.deepseek.api-key | API 密钥 | - |

#### 配置属性 {#_configuration_properties}

::: info
Chat 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶层属性进行配置。

要启用：spring.ai.model.chat=deepseek（默认启用）

要禁用：spring.ai.model.chat=none（或任何不匹配 deepseek 的值）

做出此更改是为了支持多模型的配置。
:::

前缀 `spring.ai.deepseek.chat` 是用于配置 DeepSeek 的 chat 模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.deepseek.chat.enabled（已移除且不再有效） | 启用 DeepSeek chat 模型。 | true |
| spring.ai.model.chat | 启用 DeepSeek chat 模型。 | deepseek |
| spring.ai.deepseek.chat.base-url | 可选地重写 spring.ai.deepseek.base-url 以提供特定于 chat 的 URL | `https://api.deepseek.com/` |
| spring.ai.deepseek.chat.api-key | 可选地重写 spring.ai.deepseek.api-key 以提供特定于 chat 的 API 密钥 | - |
| spring.ai.deepseek.chat.completions-path | chat completions 端点的路径 | `/chat/completions` |
| spring.ai.deepseek.chat.beta-prefix-path | Beta 功能端点的前缀路径 | `/beta` |
| spring.ai.deepseek.chat.model | 要使用的模型 ID。你可以使用 deepseek-v4-flash、deepseek-v4-pro、deepseek-chat 或 deepseek-reasoner。 | deepseek-v4-flash |
| spring.ai.deepseek.chat.frequency-penalty | 介于 -2.0 和 2.0 之间的数值。正值会根据新 token 在已有文本中的出现频率对其进行惩罚，从而降低模型逐字重复同一行内容的可能性。 | 0.0f |
| spring.ai.deepseek.chat.max-tokens | 在 chat completion 中生成的最大 token 数量。输入 token 与生成 token 的总长度受限于模型的上下文长度。 | - |
| spring.ai.deepseek.chat.presence-penalty | 介于 -2.0 和 2.0 之间的数值。正值会根据新 token 是否已在文本中出现对其进行惩罚，从而增加模型讨论新主题的可能性。 | 0.0f |
| spring.ai.deepseek.chat.stop | 最多 4 个序列，API 将在遇到这些序列时停止生成后续 token。 | - |
| spring.ai.deepseek.chat.temperature | 要使用的采样温度，介于 0 和 2 之间。较高的值（如 0.8）会使输出更具随机性，而较低的值（如 0.2）会使其更加专注和确定。通常建议调整此参数或 top_p，但不要同时调整两者。 | 1.0F |
| spring.ai.deepseek.chat.top-p | 采样温度的替代方案，称为核采样（nucleus sampling），其中模型会考虑具有 top_p 概率质量的 token 的结果。例如 0.1 表示仅考虑占概率质量前 10% 的 token。通常建议调整此参数或 temperature，但不要同时调整两者。 | 1.0F |
| spring.ai.deepseek.chat.logprobs | 是否返回输出 token 的对数概率。如果为 true，则返回消息内容中每个输出 token 的对数概率。 | - |
| spring.ai.deepseek.chat.top-logprobs | 介于 0 到 20 之间的整数，指定在每个 token 位置返回的最有可能的 token 数量，每个 token 都带有关联的对数概率。如果使用此形参，必须将 logprobs 设置为 true。 | - |
| spring.ai.deepseek.chat.thinking.type | 控制思考模式和非思考模式之间的切换。当设置为 `enabled` 时，使用思考模式；当设置为 `disabled` 时，使用非思考模式。 | - |
| spring.ai.deepseek.chat.reasoning-effort | 控制 DeepSeek 模型的推理力度级别。对于普通请求，默认为 `high`；对于复杂的 Agent 类请求（例如 Claude Code、OpenCode），会自动使用 `max`。 | - |
| spring.ai.deepseek.chat.tool-callbacks | 注册到 ChatModel 的工具回调。 | - |

::: info
你可以为 `ChatModel` 实现重写通用的 `spring.ai.deepseek.base-url` 和 `spring.ai.deepseek.api-key`。
如果设置了 `spring.ai.deepseek.chat.base-url` 和 `spring.ai.deepseek.chat.api-key` 属性，它们将优先于通用属性生效。
如果你想针对不同的模型和不同的模型端点使用不同的 DeepSeek 账户，这会非常有用。
:::

::: tip
所有以 `spring.ai.deepseek.chat` 为前缀的属性都可以在运行时通过向 `Prompt` 调用添加特定于请求的[运行时选项](#chat-options)来进行重写。
:::

## 运行时选项 {#chat-options}

[DeepSeekChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 提供了模型配置，例如要使用的模型、采样温度、频率惩罚等。

在启动时，可以使用 `DeepSeekChatModel(api, options)` 构造函数或 `spring.ai.deepseek.chat.*` 属性来配置默认选项。

在运行时，你可以通过向 `Prompt` 调用添加特定于请求的新选项来重写默认选项。
例如，为特定请求重写默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates. Please provide the JSON response without any code block markers such as ```json```.",
        DeepSeekChatOptions.builder()
            .withModel(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
            .withTemperature(0.8f)
        .build()
    ));
```

::: tip
除了特定于模型的 [DeepSeekChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 之外，你还可以使用通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建的可移植 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例。
:::

## 控制器示例（自动配置） {#_sample_controller_auto_configuration}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-deepseek` 添加到你的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加一个 `application.properties` 文件，以启用并配置 DeepSeek Chat 模型：

```application.properties
spring.ai.deepseek.api-key=YOUR_API_KEY
spring.ai.deepseek.chat.model=deepseek-v4-pro
spring.ai.deepseek.chat.temperature=0.8
```

::: tip
请将 `api-key` 替换为你的 DeepSeek 凭据。
:::

这将创建一个你可以注入到类中的 `DeepSeekChatModel` 实现。
以下是一个使用 chat 模型进行文本生成的简单 `@Controller` 类示例。

```java
@RestController
public class ChatController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public ChatController(DeepSeekChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        var prompt = new Prompt(new UserMessage(message));
        return chatModel.stream(prompt);
    }
}
```

## 工具调用 {#_tool_calling}

`DeepSeekChatModel` 支持工具调用。模型可以请求执行工具，但本身不运行工具——由 Spring AI 负责处理执行。

对于大多数应用程序，请使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient`——请参阅[工具调用](../tools.md)。如果需要由自己驱动循环的底层控制，请参阅 [ChatModel 工具调用](../tools/chatmodel-tool-calling.md)。

## Chat 前缀补全 {#_chat_prefix_completion}

Chat 前缀补全遵循 Chat Completion API，用户为 assistant 提供前缀消息，由模型补全消息的其余部分。

使用前缀补全时，用户必须通过将 `DeepSeekChatModel.PREFIX_METADATA_KEY` (`deepseek.prefix`) 元数据条目设置为 `true`，以确保消息列表中的最后一条消息是被标记为前缀的 `AssistantMessage`。

以下是 chat 前缀补全的完整 Java 代码示例。在此示例中，我们将 assistant 的前缀消息设置为 "```python\n" 以强制模型输出 Python 代码，并将 stop 形参设置为 [‘`’] 以防止模型输出额外的解释。

```java
@RestController
public class CodeGenerateController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public ChatController(DeepSeekChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generatePythonCode")
    public String generate(@RequestParam(value = "message", defaultValue = "Please write quick sort code") String message) {
		UserMessage userMessage = new UserMessage(message);
		Message assistantMessage = AssistantMessage.builder()
			.content("```python\\n")
			.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
			.build();
		Prompt prompt = new Prompt(List.of(userMessage, assistantMessage), ChatOptions.builder().stopSequences(List.of("```")).build());
		ChatResponse response = chatModel.call(prompt);
		return response.getResult().getOutput().getText();
    }
}
```

## 推理支持 {#_reasoning_support}

支持该功能的模型会将其思维链（CoT）内容作为 `AssistantMessage` 的 `ReasoningPart` 返回，可通过 `getReasoning()` 获取（参见[消息组成部分](#message-parts)）。

```java
public void deepSeekReasoningExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    // 获取模型生成的思维链（CoT）内容
    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

### 思考模式 {#_thinking_mode}

DeepSeek 模型支持在思考模式和非思考模式之间进行切换。
思考模式可以通过 `Thinking` 选项进行控制，该选项接受 `Thinking.ENABLED`（思考模式）或 `Thinking.DISABLED`（非思考模式）。
禁用思考模式时，模型不会生成任何推理内容。

```java
public void deepSeekThinkingExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .thinking(Thinking.DISABLED)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    // 禁用思考模式时不生成推理部分
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

思考模式还可以通过 `enableThinking()` 和 `disableThinking()` 构建器便捷方法进行切换，或者通过 `spring.ai.deepseek.chat.thinking.type` 属性进行全局配置。

### 推理力度 {#_reasoning_effort}

DeepSeek 模型允许你通过 `ReasoningEffort` 选项控制推理力度级别。
对于普通请求，默认为 `ReasoningEffort.HIGH`；而对于复杂的 Agent 类请求（例如 Claude Code、OpenCode），会自动使用 `ReasoningEffort.MAX`。

```java
public void deepSeekReasoningEffortExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .reasoningEffort(ReasoningEffort.MAX)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

推理力度也可以通过 `reasoningEffortHigh()` 和 `reasoningEffortMax()` 构建器便捷方法进行设置，或者通过 `spring.ai.deepseek.chat.reasoning-effort` 属性进行全局配置。

## 推理模型多轮对话 {#_reasoning_model_multi_round_conversation}

在每一轮对话中，模型都会输出思维链（CoT，即 `reasoning_content`）和最终答案（`content`）。在下一轮对话中，前面轮次的思维链不会被拼接到上下文中，如下图所示：

![Multimodal Test Image](/spring-ai/deepseek_r1_multiround_example.png)

Spring AI 会将之前 assistant 消息的推理内容作为 `reasoning_content` 发回，当请求不携带工具时，API 会忽略该内容。

在思考模式下，携带工具的请求有所不同：根据 DeepSeek 文档，对话中的每条 assistant 消息都必须携带其 `reasoning_content`，否则 API 可能会拒绝该请求。
Spring AI 会将每条 assistant 消息的推理部分作为其 `reasoning_content` 重放（参见[消息组成部分](#message-parts)），因此由 `ChatClient` 或 `ToolCallingManager` 驱动的工具调用循环（无论是流式还是非流式）都能保持正常工作。
如果对话中包含由其他提供商签名的推理内容（例如 Anthropic thinking），则无法以这种方式继续，因为此类推理不会被重放。
注意：只有内存中的[聊天记忆](../chat-memory.md)仓库会保留消息组成部分。
从任何其他仓库恢复的对话都会丢失其推理内容，因此在思考模式下携带工具的后续请求将无法满足该要求。

## 消息组成部分 {#message-parts}

响应的每个候选（choice）都是一个 `Generation`，其 `AssistantMessage` 将该候选保存为有序的[消息组成部分](../chatmodel.md#message-parts)：

| DeepSeek 字段 | 消息组成部分 |
| --- | --- |
| `reasoning_content` | 包含推理文本且无有效负载（payload）的 `ReasoningPart` |
| `content` | `TextPart` |
| 工具调用 | `ToolCallPart` |

各部分遵循以下顺序：推理、文本、工具调用，这也是 DeepSeek 生成它们的唯一顺序。
DeepSeek 消息对每种内容类型都设有一个字段，而不是内容块列表；在思考模式下与工具调用交错的推理会跨越多个 assistant 消息，每轮工具调用对应一条。
内容为空的候选没有 `TextPart`（除非它也没有其他部分），在这两种情况下，`getText()` 均返回空字符串。

::: info
返回的消息是 `DeepSeekAssistantMessage`，已被弃用并将被移除。
其 `getReasoningContent()` 和 `getPrefix()` 访问器是基于推理部分和 `DeepSeekChatModel.PREFIX_METADATA_KEY` 元数据条目的视图；请改用这些部分和元数据。
:::

当 assistant 消息被发回时，其各个部分会被折叠为单个 DeepSeek 消息：

- 文本部分合并为 `content`；
- 推理部分合并为 `reasoning_content`，除非其中某些部分由其他提供商签名（例如 Anthropic thinking），在这种情况下不会发送任何推理内容；
- `ToolCallPart` 转换为 `tool_calls`；
- 其他任何部分均不发送。

进行流式传输时，每个分块（chunk）的推理与文本增量（delta）是标记有合成索引的部分片段，以便 `MessageAggregator` 重新构建为一个 `ReasoningPart` 和一个 `TextPart`。
当工具调用进行流式传输时，其每个实参增量都会作为局部的 `ToolCallPart` 立即到达，这仅适用于展示目的，并不是完整的工具调用（参见[流式工具调用实参](../tools.md#streaming-tool-call-arguments)）。
一旦模型完成了工具调用，会有一个额外的分块携带完整的 `ToolCallPart`（位于与其增量相同的索引处），并且只有这些完整的部件会被 `getToolCalls()` 返回。

## 手动配置 {#_manual_configuration}

[DeepSeekChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatModel.java) 实现了 `ChatModel` 和 `StreamingChatModel`，并使用[底层 DeepSeekApi 客户端](#low-level-api)连接到 DeepSeek 服务。

将 `spring-ai-deepseek` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-deepseek</artifactId>
</dependency>
```

或添加到 Gradle 的 `build.gradle` 文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-deepseek'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建一个 `DeepSeekChatModel` 并将其用于文本生成：

```java
DeepSeekApi deepSeekApi = DeepSeekApi.builder()
        .apiKey(System.getenv("DEEPSEEK_API_KEY"))
        .build();
DeepSeekChatOptions options = DeepSeekChatOptions.builder()
        .model(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
        .temperature(0.4)
        .maxTokens(200)
        .build();
DeepSeekChatModel chatModel = DeepSeekChatModel.builder()
        .deepSeekApi(deepSeekApi)
        .options(options)
        .build();
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或使用流式响应
Flux<ChatResponse> streamResponse = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`DeepSeekChatOptions` 为 chat 请求提供配置信息。
`DeepSeekChatOptions.Builder` 是一个流式选项构建器。

### 底层 DeepSeekApi 客户端 {#low-level-api}

[DeepSeekApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 是 [DeepSeek API](https://platform.deepseek.com/api-docs/) 的轻量级 Java 客户端。

以下是一个展示如何以编程方式使用该 API 的简单代码段：

```java
DeepSeekApi deepSeekApi =
    new DeepSeekApi(System.getenv("DEEPSEEK_API_KEY"));

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 同步请求
ResponseEntity<ChatCompletion> response = deepSeekApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, false));

// 流式请求
Flux<ChatCompletionChunk> streamResponse = deepSeekApi.chatCompletionStream(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, true));
```

`chatCompletionStream` 会将流式工具调用的多个分块合并为一个分块。
`chatCompletionStreamRaw` 则按服务器发送的原样返回分块，包括每个工具调用的实参增量。

有关更多信息，请遵循 [DeepSeekApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 的 JavaDoc。

#### DeepSeekApi 示例 {#_deepseekapi_samples}

- [DeepSeekApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/test/java/org/springframework/ai/deepseek/api/DeepSeekApiIT.java) 测试提供了一些关于如何使用该轻量级库的常规示例。