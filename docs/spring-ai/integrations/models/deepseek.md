# DeepSeek Chat

Spring AI 支持来自 DeepSeek 的各种 AI 语言模型。
你可以与 DeepSeek 语言模型进行交互，并基于 DeepSeek 模型创建多语言对话助手。

## 前提条件 {#_prerequisites}

你需要创建一个 DeepSeek 的 API 密钥来访问 DeepSeek 语言模型。

请在 [DeepSeek 注册页面](https://platform.deepseek.com/sign_up) 创建账户，并在 [API Keys 页面](https://platform.deepseek.com/api_keys) 生成一个令牌（token）。

Spring AI 项目定义了一个名为 `spring.ai.deepseek.api-key` 的配置属性，你应该将其设置为从 API Keys 页面获取的 `API Key` 的值。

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
// 从安全来源或环境变量中检索 API 密钥
String apiKey = System.getenv("DEEPSEEK_API_KEY");
```

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构建工件已发布在 Spring Milestone 和 Snapshot 仓库中。
请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)小节，将这些仓库添加到你的构建系统中。

为了帮助进行依赖管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建系统中。

## 自动配置 {#_auto_configuration}

Spring AI 为 DeepSeek Chat Model 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-deepseek</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-deepseek'
}
```

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建文件中。
:::

### 聊天属性 {#_chat_properties}

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作允许你配置 DeepSeek Chat 模型的重试机制的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试尝试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时长。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时长。 | 3 min. |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，且不对 `4xx` 客户端错误代码尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态代码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应该触发重试的 HTTP 状态代码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.deepseek` 用作允许你连接到 DeepSeek 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.deepseek.base-url | 要连接的 URL | `https://api.deepseek.com` |
| spring.ai.deepseek.api-key | API 密钥 | - |

#### 配置属性 {#_configuration_properties}

::: info
聊天自动配置的启用和禁用现在通过带有前缀 `spring.ai.model.chat` 的顶层属性进行配置。

若要启用：spring.ai.model.chat=deepseek（默认已启用）

若要禁用：spring.ai.model.chat=none（或与 deepseek 不匹配的任意值）

做出此更改是为了支持多模型的配置。
:::

前缀 `spring.ai.deepseek.chat` 是允许你为 DeepSeek 配置聊天模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.chat | 启用 DeepSeek 聊天模型。 | deepseek |
| spring.ai.deepseek.chat.base-url | 可选，重写 spring.ai.deepseek.base-url 以提供特定于聊天的 URL | `https://api.deepseek.com/` |
| spring.ai.deepseek.chat.api-key | 可选，重写 spring.ai.deepseek.api-key 以提供特定于聊天的 API 密钥 | - |
| spring.ai.deepseek.chat.completions-path | 聊天补全端点的路径 | `/chat/completions` |
| spring.ai.deepseek.chat.beta-prefix-path | Beta 功能端点的前缀路径 | `/beta` |
| spring.ai.deepseek.chat.model | 要使用的模型 ID。你可以使用 deepseek-v4-flash、deepseek-v4-pro、deepseek-chat 或 deepseek-reasoner。 | deepseek-v4-flash |
| spring.ai.deepseek.chat.frequency-penalty | 介于 -2.0 和 2.0 之间的数值。正值会根据新 token 迄今为止在文本中出现的现有频率对其进行惩罚，从而降低模型逐字重复同一行内容的可能性。 | 0.0f |
| spring.ai.deepseek.chat.max-tokens | 聊天补全中生成的最大 token 数量。输入 token 和生成 token 的总长度受模型上下文长度的限制。 | - |
| spring.ai.deepseek.chat.presence-penalty | 介于 -2.0 和 2.0 之间的数值。正值会根据新 token 迄今为止是否已在文本中出现对其进行惩罚，从而增加模型谈论新主题的可能性。 | 0.0f |
| spring.ai.deepseek.chat.stop | 最多 4 个序列，API 在遇到这些序列时将停止继续生成 token。 | - |
| spring.ai.deepseek.chat.temperature | 要使用的采样温度，介于 0 和 2 之间。较高的值（如 0.8）会使输出更具随机性，而较低的值（如 0.2）会使其更加专注和确定。我们通常建议修改此项或 top_p，但不要同时修改两者。 | 1.0F |
| spring.ai.deepseek.chat.top-p | 替代温度采样的另一种方法，称为核采样（nucleus sampling），模型会考虑具有 top_p 概率质量的 token 的结果。因此 0.1 意味着仅考虑构成前 10% 概率质量的 token。我们通常建议修改此项或温度，但不要同时修改两者。 | 1.0F |
| spring.ai.deepseek.chat.logprobs | 是否返回输出 token 的对数概率。如果为 true，则返回消息内容中返回的每个输出 token 的对数概率。 | - |
| spring.ai.deepseek.chat.top-logprobs | 介于 0 和 20 之间的整数，指定在每个 token 位置返回的最有可能的 token 数量，每个 token 都带有关联的对数概率。如果使用此参数，logprobs 必须设置为 true。 | - |
| spring.ai.deepseek.chat.thinking.type | 控制思考模式与非思考模式之间的切换。设置为 `enabled` 时，使用思考模式；设置为 `disabled` 时，使用非思考模式。 | - |
| spring.ai.deepseek.chat.reasoning-effort | 控制 DeepSeek 模型的推理力度级别。对于常规请求，默认为 `high`；对于复杂的 Agent 风格请求（如 Claude Code、OpenCode），会自动使用 `max`。 | - |

::: info
你可以针对 `ChatModel` 实现重写通用的 `spring.ai.deepseek.base-url` 和 `spring.ai.deepseek.api-key`。
如果设置了 `spring.ai.deepseek.chat.base-url` 和 `spring.ai.deepseek.chat.api-key` 属性，它们将优先于通用属性。
如果你希望针对不同模型和不同模型端点使用不同的 DeepSeek 账户，这会非常有用。
:::

::: tip
所有带有 `spring.ai.deepseek.chat` 前缀的属性都可以在运行时通过向 `Prompt` 调用添加特定于请求的[运行时选项](#chat-options)来进行重写。
:::

## 运行时选项 {#chat-options}

[DeepSeekChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 提供了模型配置，例如要使用的模型、温度、频率惩罚等。

在启动时，可以使用 `DeepSeekChatModel.builder().options(…)` 构建器方法或 `spring.ai.deepseek.chat.*` 属性来配置默认选项。

在运行时，你可以通过向 `Prompt` 调用添加新的、特定于请求的选项来重写默认选项。
例如，要为特定请求重写默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates. Please provide the JSON response without any code block markers such as ```json```.",
        DeepSeekChatOptions.builder()
            .model(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
            .temperature(0.8)
        .build()
    ));
```

::: tip
除了特定于模型的 [DeepSeekChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 之外，你还可以使用通用的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，该实例通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 示例控制器（自动配置） {#_sample_controller_auto_configuration}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-deepseek` 添加到你的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用和配置 DeepSeek Chat 模型：

```application.properties
spring.ai.deepseek.api-key=YOUR_API_KEY
spring.ai.deepseek.chat.model=deepseek-v4-pro
spring.ai.deepseek.chat.temperature=0.8
```

::: tip
请将 `api-key` 替换为你的 DeepSeek 凭据。
:::

这将创建一个可以注入到你的类中的 `DeepSeekChatModel` 实现。
以下是一个使用聊天模型进行文本生成的简单 `@Controller` 类示例。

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

`DeepSeekChatModel` 支持工具调用。
模型可以请求执行工具，但本身并不运行工具——由 Spring AI 处理执行。

对于大多数应用程序，请使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient`——请参阅[工具调用](../../tools/index.md)。
对于需要自行驱动循环的低层级控制，请参阅 [ChatModel 工具调用](../../tools/chatmodel.md)。

## 聊天前缀补全 {#_chat_prefix_completion}

聊天前缀补全遵循 Chat Completion API，用户提供助手的初始前缀消息，以便模型补全消息的其余部分。

使用前缀补全时，用户必须通过将 `DeepSeekChatModel.PREFIX_METADATA_KEY`（`deepseek.prefix`）元数据条目设置为 `true`，以确保消息列表中的最后一条消息是标记为前缀的 `AssistantMessage`。

以下是聊天前缀补全的完整 Java 代码示例。
在此示例中，我们将助手的前缀消息设置为 "```python\n" 以强制模型输出 Python 代码，并将 stop 参数设置为 [‘`’] 以防止模型输出额外的解释。

```java
@RestController
public class CodeGenerateController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public CodeGenerateController(DeepSeekChatModel chatModel) {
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

支持该功能的模型会将其思维链（CoT）内容作为 `AssistantMessage` 的 `ReasoningPart` 返回，可通过 `getReasoning()` 获取（请参阅[消息组成部分](#message-parts)）。

```java
public void deepSeekReasoningExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    // 获取模型生成的 CoT 内容
    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

### 思考模式 {#_thinking_mode}

DeepSeek 模型支持在思考模式和非思考模式之间进行切换。
思考模式可以通过 `Thinking` 选项进行控制，该选项接受 `Thinking.ENABLED`（思考模式）或 `Thinking.DISABLED`（非思考模式）。
当禁用思考时，模型不会生成任何推理内容。

```java
public void deepSeekThinkingExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .thinking(Thinking.DISABLED)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    // 禁用思考时不会生成任何推理部分
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

思考模式也可以使用构建器便捷方法 `enableThinking()` 和 `disableThinking()` 进行切换，或者通过 `spring.ai.deepseek.chat.thinking.type` 属性进行全局配置。

### 推理力度 {#_reasoning_effort}

DeepSeek 模型允许你通过 `ReasoningEffort` 选项控制推理力度级别。
`ReasoningEffort.HIGH` 是常规请求的默认设置，而 `ReasoningEffort.MAX` 则自动用于复杂的 Agent 风格请求（如 Claude Code、OpenCode）。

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

推理力度也可以使用构建器便捷方法 `reasoningEffortHigh()` 和 `reasoningEffortMax()` 进行设置，或者通过 `spring.ai.deepseek.chat.reasoning-effort` 属性进行全局配置。

## 推理模型多轮对话 {#_reasoning_model_multi_round_conversation}

在对话的每一轮中，模型都会输出 CoT（`reasoning_content`）和最终答案（`content`）。
在下一轮对话中，前面轮次的 CoT 不会被串联到上下文中，如下图所示：

![多模态测试图片](/spring-ai/deepseek_r1_multiround_example.png)

Spring AI 会将早期助手消息的推理内容作为 `reasoning_content` 发送回去，当请求不携带工具时，API 会忽略该内容。

携带工具的请求在思考模式下有所不同：根据 DeepSeek 文档，对话中的每条助手消息都必须携带其 `reasoning_content`，否则 API 可能会拒绝该请求。
Spring AI 会将每条助手消息的推理部分作为其 `reasoning_content` 进行重放（请参阅[消息组成部分](#message-parts)），因此由 `ChatClient` 或 `ToolCallingManager` 驱动的工具调用循环无论是否为流式都能继续工作。
包含由其他提供商签名的推理（例如 Anthropic thinking）的对话无法通过这种方式继续，因为此类推理不会被重放。
注意：仅有内存中的[聊天记忆](../../memory/chat-memory.md)仓库会保留这些消息部分。
从任何其他仓库恢复的对话都已丢失其推理内容，因此在思考模式下携带工具的后续请求将无法满足该要求。

## 消息组成部分 {#message-parts}

响应中的每个候选选项（choice）都是一个 `Generation`，其 `AssistantMessage` 将该选项保存为有序的[消息组成部分](../../models/chat.md#message-parts)：

| DeepSeek 字段 | 消息组成部分 |
| --- | --- |
| `reasoning_content` | 带有推理文本且无有效负载的 `ReasoningPart` |
| `content` | `TextPart` |
| 工具调用 | `ToolCallPart` |

各部分遵循以下顺序：推理、文本、工具调用，这也是 DeepSeek 生成它们的唯一顺序。
DeepSeek 消息针对每种内容类型都有一个字段，而不是内容块列表，并且在思考模式下与工具调用交错的推理会跨越多个助手消息，每个工具调用轮次对应一条。
内容为空的候选选项不包含 `TextPart`，除非它也没有其他组成部分；在这两种情况下，`getText()` 都会返回空字符串。

::: info
返回的消息是 `DeepSeekAssistantMessage`，该类已被弃用并计划移除。
它的 `getReasoningContent()` 和 `getPrefix()` 访问器是基于推理部分和 `DeepSeekChatModel.PREFIX_METADATA_KEY` 元数据条目的视图；请改用这些部分读取。
:::

当助手消息被发回时，其各组成部分会被合并到单个 DeepSeek 消息中：

- 文本部分合并为 `content`；
- 推理部分合并为 `reasoning_content`，除非其中某些部分由其他提供商签名（例如 Anthropic thinking），在这种情况下不会发送任何推理；
- ``ToolCallPart` 变为 `tool_calls``；
- 任何其他部分均不会发送。

在流式传输时，每个分块的推理和文本增量是带有合成索引的局部部分，以便 `MessageAggregator` 重新构建出一个 `ReasoningPart` 和一个 `TextPart`。
在工具调用流式传输期间，其每个实参增量都会立即作为局部的 `ToolCallPart` 到达，这仅适用于展示目的，并不是工具调用（请参阅[流式传输工具调用实参](../../tools/loop.md#streaming-tool-call-arguments)）。
一旦模型完成其工具调用，还会有一个分块携带它们作为完整的 ``ToolCallPart``，其索引与其增量相同，并且只有这些才会被 `getToolCalls()` 返回。

## 手动配置 {#_manual_configuration}

[DeepSeekChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatModel.java) 实现了 `ChatModel` 和 `StreamingChatModel`，并使用[底层 DeepSeekApi 客户端](#low-level-api)连接到 DeepSeek 服务。

将 `spring-ai-deepseek` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-deepseek</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-deepseek'
}
```

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建 `DeepSeekChatModel` 并将其用于文本生成：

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

// 或者使用流式响应
Flux<ChatResponse> streamResponse = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`DeepSeekChatOptions` 为聊天请求提供配置信息。
`DeepSeekChatOptions.Builder` 是一个流式选项构建器。

### 底层 DeepSeekApi 客户端 {#low-level-api}

[DeepSeekApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 是针对 [DeepSeek API](https://platform.deepseek.com/api-docs/) 的轻量级 Java 客户端。

以下是一个展示如何以编程方式使用该 API 的简单代码段：

```java
DeepSeekApi deepSeekApi = DeepSeekApi.builder()
    .apiKey(System.getenv("DEEPSEEK_API_KEY"))
    .build();

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 同步请求
ResponseEntity<ChatCompletion> response = deepSeekApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, false));

// 流式请求
Flux<ChatCompletionChunk> streamResponse = deepSeekApi.chatCompletionStream(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, true));
```

`chatCompletionStream` 会将流式工具调用的各个分块合并为一个分块。
`chatCompletionStreamRaw` 则按服务器发送的原样返回分块，包括每个工具调用实参增量。

有关更多信息，请参阅 [DeepSeekApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 的 JavaDoc。

#### DeepSeekApi 示例 {#_deepseekapi_samples}

- [DeepSeekApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/test/java/org/springframework/ai/deepseek/api/DeepSeekApiIT.java) 测试提供了一些关于如何使用该轻量级库的常规示例。