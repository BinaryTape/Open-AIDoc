# Mistral AI 聊天

Spring AI 支持来自 Mistral AI 的各种 AI 语言模型。
你可以与 Mistral AI 语言模型交互，并基于 Mistral 模型创建多语言对话助手。

::: tip
Mistral AI 还提供了与 OpenAI API 兼容的端点。
请查看 [OpenAI API 兼容性](#_openai_api_compatibility)章节，了解如何使用 [Spring AI OpenAI](../openai/chat.md) 集成与 Mistral 端点进行通信。
:::

## 前提条件 {#_prerequisites}

你需要创建一个 Mistral AI API 密钥以访问 Mistral AI 语言模型。

在 [Mistral AI 注册页面](https://auth.mistral.ai/ui/registration)创建帐户，并在 [API 密钥页面](https://console.mistral.ai/api-keys/)生成令牌。

Spring AI 项目定义了一个名为 `spring.ai.mistralai.api-key` 的配置属性，你应该将其设置为从 console.mistral.ai 获取的 `API Key` 值。

你可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

为了在处理 API 密钥等敏感信息时提高安全性，你可以使用 Spring 表达式语言（SpEL）来引用自定义环境变量：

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

你还可以在应用程序代码中以编程方式设置此配置：

```java
// Retrieve API key from a secure source or environment variable
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../../get-started/project-setup.md#artifact-repositories)章节，将这些仓库添加到你的构建系统中。

为了帮助进行依赖项管理，Spring AI 提供了一个 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到你的构建系统中。

## 自动配置 {#_auto_configuration}

Spring AI 为 Mistral AI Chat Client 提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

或添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到你的构建文件中。
:::

### 聊天属性 {#_chat_properties}

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作属性前缀，可用于配置 Mistral AI 聊天模型的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试尝试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时长。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时长。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，且不对 `4xx` 客户端错误码尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应该触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.mistralai` 用作允许你连接到 OpenAI 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 要连接的 URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API 密钥 | - |

#### 配置属性 {#_configuration_properties}

::: info
聊天自动配置的启用和禁用现已通过前缀为 `spring.ai.model.chat` 的顶层属性进行配置。

若要启用：spring.ai.model.chat=mistral（默认启用）

若要禁用：spring.ai.model.chat=none（或任何不匹配 mistral 的值）

进行此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.mistralai.chat` 是用于配置 Mistral AI 聊天模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.chat | 启用 Mistral AI 聊天模型。 | mistral |
| spring.ai.mistralai.chat.base-url | 可选覆盖 `spring.ai.mistralai.base-url` 属性，以提供聊天专用的 URL。 | - |
| spring.ai.mistralai.chat.api-key | 可选覆盖 `spring.ai.mistralai.api-key`，以提供聊天专用的 API 密钥。 | - |
| spring.ai.mistralai.chat.model | 要使用的 Mistral AI 聊天模型。 | `mistral-small-2603` |
| spring.ai.mistralai.chat.temperature | 用于控制生成补全内容创意度的采样温度。较高的值会使输出更具随机性，而较低的值会使结果更加聚焦且确定。不建议在同一个补全请求中同时修改 `temperature` 和 `top_p`，因为这两个设置之间的相互作用难以预测。 | 0.7 |
| spring.ai.mistralai.chat.max-tokens | 聊天补全中生成的最大 token 数量。输入 token 与生成 token 的总长度受模型上下文长度的限制。 | - |
| spring.ai.mistralai.chat.safe-prompt | 指示是否在所有对话前注入安全提示。 | false |
| spring.ai.mistralai.chat.random-seed | 此功能处于 Beta 阶段。如果指定，系统将尽最大努力进行确定性采样，使得具有相同种子和形参的重复请求应返回相同的结果。 | - |
| spring.ai.mistralai.chat.stop | 如果检测到此 token 则停止生成。如果提供数组，则在检测到其中任一 token 时停止。 | - |
| spring.ai.mistralai.chat.top-p | 替代温度采样的核采样（nucleus sampling）方法，模型会考虑概率质量在 top_p 内的 token 结果。因此 0.1 意味着仅考虑构成前 10% 概率质量的 token。我们通常建议仅调整此项或 `temperature`，而不要两者同时调整。 | - |
| spring.ai.mistralai.chat.response-format | 一个指定模型必须输出的格式的对象。设置为 `{ "type": "json_object" }` 会启用 JSON 模式，以确保模型生成的消息是有效的 JSON。在提供 schema 的情况下设置为 `{ "type": "json_schema" }` 会启用原生结构化输出，以确保模型符合你提供的 JSON schema。有关详细信息，请参阅[结构化输出](#structured-output)章节。 | - |
| spring.ai.mistralai.chat.reasoning-effort | 控制可调节推理模型的推理工作量（reasoning effort）级别。有效值包括 `high` 或 `none`。 | - |
| spring.ai.mistralai.chat.tools | 模型可以调用的工具列表。目前仅支持将函数作为工具。使用此属性可提供模型可为其生成 JSON 输入的函数列表。 | - |
| spring.ai.mistralai.chat.tool-choice | 控制模型调用哪个（如果有）函数。`none` 表示模型不会调用函数，而是生成消息。`auto` 表示模型可以在生成消息或调用函数之间进行选择。通过 `{"type: "function", "function": {"name": "my_function"}}` 指定特定函数会强制模型调用该函数。在没有函数时，默认为 `none`。如果存在函数，则默认为 `auto`。 | - |

::: info
你可以为 `ChatModel` 和 `EmbeddingModel` 实现覆盖通用的 `spring.ai.mistralai.base-url` 和 `spring.ai.mistralai.api-key`。
如果设置了 `spring.ai.mistralai.chat.base-url` 和 `spring.ai.mistralai.chat.api-key` 属性，它们将优先于通用属性。
如果你想为不同的模型和不同的模型端点使用不同的 Mistral AI 帐户，这将非常有用。
:::

::: tip
所有以前缀 `spring.ai.mistralai.chat` 开头的属性都可以在运行时通过向 `Prompt` 调用添加请求特定的[运行时选项](#chat-options)进行覆盖。
:::

## 运行时选项 {#chat-options}

[MistralAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) 提供了模型配置，例如要使用的模型、温度、频率惩罚等。

在启动时，可以使用 `MistralAiChatModel.builder().options(…)` 构建器方法或 `spring.ai.mistralai.chat.*` 属性来配置默认选项。

在运行时，你可以通过向 `Prompt` 调用添加新的、特定于请求的选项来覆盖默认选项。
例如，为特定请求覆盖默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        MistralAiChatOptions.builder()
            .model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue())
            .temperature(0.5)
        .build()
    ));
```

::: tip
除模型特定的 [MistralAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) 外，你还可以使用通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建的可移植 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例。
:::

## 工具调用 {#_tool_calling}

`MistralAiChatModel` 支持工具调用。
模型可以请求执行工具，但本身并不运行工具 —— Spring AI 负责处理执行。

对于大多数应用程序，请使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient` —— 请参阅[工具调用](../../../tools/index.md)。
对于由你自行驱动循环的底层控制，请参阅 [ChatModel 工具调用](../../../tools/chatmodel.md)。

## 结构化输出 {#structured-output}

Mistral AI 通过 JSON Schema 支持原生结构化输出，确保模型生成的响应严格符合你指定的结构。
此功能适用于 Mistral Small 及更高版本模型。

### 将 ChatClient 与原生结构化输出配合使用 {#_using_chatclient_with_native_structured_output}

使用结构化输出最简单的方法是使用 `ChatClient` 高级 API 和 `ENABLE_NATIVE_STRUCTURED_OUTPUT` Advisor：

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography of 5 movies for Tom Hanks.")
    .call()
    .entity(ActorsFilms.class);
```

该方法会自动：
- 从你的 Java 类生成 JSON schema
- 配置模型以使用原生结构化输出
- 将响应解析为你指定的类型

### 直接使用 ResponseFormat {#_using_responseformat_directly}

若需更多控制，可以将 `ResponseFormat` 类与 `MistralAiChatOptions` 结合使用：

```java
record MovieRecommendation(String title, String director, int year, String plotSummary) {}

var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue())
    .responseFormat(ResponseFormat.jsonSchema(MovieRecommendation.class))
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Recommend a classic science fiction movie.", options));
```

`ResponseFormat` 类提供了几个工厂方法：

- `ResponseFormat.text()` - 返回纯文本输出（默认）
- `ResponseFormat.jsonObject()` - 返回有效 JSON（不强制执行 schema）
- `ResponseFormat.jsonSchema(Class<?>)` - 从 Java 类生成 schema
- `ResponseFormat.jsonSchema(String)` - 使用 JSON schema 字符串
- `ResponseFormat.jsonSchema(Map)` - 使用 JSON schema Map

### JSON 模式对比结构化输出 {#_json_mode_vs_structured_output}

Mistral AI 支持两种与 JSON 相关的模式：

- ***JSON 模式***（`json_object`）：保证输出有效的 JSON，但不强制执行特定结构
- ***结构化输出***（`json_schema`）：保证输出符合你的 JSON schema

```java
// JSON 模式 - 任意有效的 JSON
var jsonMode = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonObject())
    .build();

// 结构化输出 - 强制执行特定 schema
var structuredOutput = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonSchema(MyClass.class))
    .build();
```

有关结构化输出的更多信息，请参阅[结构化输出](../../../structured-output/index.md)文档。

## 推理模型 {#_reasoning_models}

Mistral 提供了两种推理方式：

- 可调节：在 Mistral Small 4 和 Mistral Medium 3.5 上通过 `reasoning_effort` 形参提供。使模型能够进行不同程度的思考。
- 原生：适用于 Magistral 模型系列。这些模型始终会生成推理跟踪，并且是专为深度推理任务而构建的。

### 推理工作量 {#_reasoning_effort}

你可以使用 `MistralAiChatOptions` 中的 `reasoningEffort` 属性来配置推理工作量。
这允许你调整模型在生成响应之前用于推理的计算工作量。

```java
var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue()) // 或任何可调节推理模型
    .reasoningEffort(MistralAiApi.ChatCompletionRequest.ReasoningEffort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Solve this complex math problem...", options));
```

### 推理内容 {#_reasoning_content}

Mistral 将回答的内容作为有序的块（chunk）列表返回：推理模型的思考过程、文本以及引用的参考来源。
Spring AI 按照块的顺序将每个块映射为 `AssistantMessage` 的一个 `MessagePart`：

- 思考块会转换为一个 `ReasoningPart`，可通过 `getReasoning()` 读取。其 `provider` 特性（`MessagePart.PROVIDER_ATTRIBUTE`）设置为 `mistral_ai`，并且 Mistral 附加在思考上的签名保存在其有效负载（payload）中。
- 文本块会转换为 `TextPart`，`getText()` 会将它们拼接在一起。
- 引用参考或图像块会转换为以 JSON 形式保存该块的 `UnknownPart`，以便在原位重放。思考过程中的参考不会保留在 `ReasoningPart` 中；可从 `reference_thinking_content` 元数据中读取它们。
- Mistral 在单独字段中返回的工具调用会转换为紧跟在内容之后的 `ToolCallPart`。

在流式传输时，思考与文本的增量（deltas）会被 `MessageAggregator` 聚合，每一连串增量聚合为一个 part。

```java
ChatResponse response = chatModel.call(new Prompt("Solve this complex math problem..."));

AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's thinking process:");
    System.out.println(reasoning.text());
}
```

Mistral 建议将推理模型的思考过程与对话的其余部分一起发回。
因此，助手消息按 part 顺序作为内容块重放，其推理作为思考块重放，从而使推理能够在工具调用循环的各轮次之间得以保留。
只有由其 `provider` 特性标识为 Mistral 生成的推理才会被重放：如果在存储或重建对话历史记录时缺少其消息部分（message parts），则推理将丢失；并且由其他提供商生成的推理不会被发送。
没有推理部分（reasoning parts）的助手消息（例如由早期版本构建的消息）会回退到 `thinking_content` 元数据键下的思考内容，并将其在文本之前作为思考块重放。
与之前一样，不包含推理或其他 Mistral 块的助手消息将仅作为其文本发送。

以下元数据键也可在 `AssistantMessage` 上使用：

- `reference_content`：将模型响应链接到其源文档的唯一键，用于可追溯性和引用。
- `reference_thinking_content`：将模型的推理步骤链接到其源文档的唯一键，用于可追溯性和引用（可能仅适用于推理模型）。
- `thinking_content`：思考文本，已被弃用，建议改用 `getReasoning()`。

## 多模态 {#_multimodal}

多模态是指模型同时理解和处理来自各种来源（包括文本、图像、音频和其他数据格式）信息的能力。
Mistral AI 支持文本和视觉模态。

### 视觉 {#_vision}

Mistral AI 模型提供视觉多模态支持。
有关详细信息，请参阅[视觉](https://docs.mistral.ai/capabilities/vision/)指南。

Mistral AI [用户消息 API](https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post) 可以在消息中包含一组经 base64 编码的图像或图像 URL。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
该类型包含有关消息中媒体附件的数据和详细信息，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来获取原始媒体数据。

以下代码示例摘自 `MistralAiChatModelIT.java`，演示了用户文本与图像的结合。

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

:::

或等效的图像 URL 形式：

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png"))))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

:::

::: tip
你也可以传递多张图像。
:::

该示例展示了一个模型将 `multimodal.test.png` 图像作为输入：

![Multimodal Test Image](/spring-ai/multimodal.test.png)

并附带文本消息 "Explain what do you see on this picture?"，生成如下响应：

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

## OpenAI API 兼容性 {#_openai_api_compatibility}

Mistral 与 OpenAI API 兼容，你可以使用 [Spring AI OpenAI](../openai/chat.md) 客户端与 Mistral 通信。
为此，你需要将 OpenAI 基础 URL 配置为 Mistral AI 平台：`spring.ai.openai.chat.base-url=https://api.mistral.ai/v1`，选择 Mistral 模型：`spring.ai.openai.chat.model=mistral-small-latest`，并设置 Mistral AI API 密钥：`spring.ai.openai.chat.api-key=<YOUR MISTRAL API KEY>`。

查看 [MistralWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/MistralWithOpenAiChatModelIT.java) 测试，了解通过 Spring AI OpenAI 使用 Mistral 的示例。

## 示例控制器（自动配置） {#_sample_controller_auto_configuration}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-mistral-ai` 添加到你的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用并配置 Mistral AI 聊天模型：

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.chat.model=mistral-small-latest
spring.ai.mistralai.chat.temperature=0.7
```

::: tip
将 `api-key` 替换为你自己的 Mistral AI 凭据。
:::

这将创建一个 `MistralAiChatModel` 实现，你可以将其注入到你的类中。
以下是一个使用聊天模型进行文本生成的简单 `@RestController` 类示例。

```java
@RestController
public class ChatController {

    private final MistralAiChatModel chatModel;

    @Autowired
    public ChatController(MistralAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        var prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 手动配置 {#_manual_configuration}

[MistralAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatModel.java) 实现了 `ChatModel` 和 `StreamingChatModel`，并使用[底层 MistralAiApi 客户端](#low-level-api)连接到 Mistral AI 服务。

将 `spring-ai-mistral-ai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)章节，将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建 `MistralAiChatModel` 并将其用于文本生成：

```java
var mistralAiApi = MistralAiApi.builder()
    .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
    .build();

var chatModel = MistralAiChatModel.builder()
    .mistralAiApi(mistralAiApi)
    .options(MistralAiChatOptions.builder()
        .model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue())
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// Or with streaming responses
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`MistralAiChatOptions` 提供了聊天请求的配置信息。
`MistralAiChatOptions.Builder` 是一个连贯的（fluent）选项构建器。

### 底层 MistralAiApi 客户端 {#low-level-api}

[MistralAiApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) 提供了适用于 [Mistral AI API](https://docs.mistral.ai/api/) 的轻量级 Java 客户端。

以下是一个展示如何以编程方式使用该 API 的简单代码段：

```java
MistralAiApi mistralAiApi = MistralAiApi.builder()
    .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
    .build();

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// Sync request
ResponseEntity<ChatCompletion> response = this.mistralAiApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue(), 0.8, false));

// Streaming request
Flux<ChatCompletionChunk> streamResponse = this.mistralAiApi.chatCompletionStream(
        new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue(), 0.8, true));
```

有关更多信息，请参阅 [MistralAiApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) 的 JavaDoc。

#### MistralAiApi 示例 {#_mistralaiapi_samples}

- [MistralAiApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralAiApiIT.java) 测试提供了一些关于如何使用该轻量级库的常规示例。
- [PaymentStatusFunctionCallingIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/tool/PaymentStatusFunctionCallingIT.java) 测试展示了如何使用底层 API 调用工具函数。基于 [Mistral AI 函数调用](https://docs.mistral.ai/guides/function-calling/)教程。

## Mistral AI OCR {#_mistral_ai_ocr}

Spring AI 支持通过 Mistral AI 进行光学字符识别（OCR）。
这允许你从文档中提取文本和图像数据。

## 前提条件 {#_prerequisites_2}

你需要创建一个 Mistral AI API 密钥以访问 Mistral AI 语言模型。
在 [Mistral AI 注册页面](https://auth.mistral.ai/ui/registration)创建帐户，并在 [API 密钥页面](https://console.mistral.ai/api-keys/)生成令牌。

### 添加依赖项 {#_add_dependencies}

若要使用 Mistral AI OCR API，你需要在项目中添加 `spring-ai-mistral-ai` 依赖项。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或添加到你的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

### 自动配置 {#_auto_configuration_2}

`spring-ai-starter-model-mistral-ai` starter 还会自动配置一个 `MistralOcrApi` bean（`MistralAiOcrAutoConfiguration`）。
与其他 Mistral AI 模型一样，它默认启用。
Spring AI 没有通用的可移植 OCR 模型：请注入 `MistralOcrApi` 并按如下所示进行调用。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.ocr | 启用 Mistral AI OCR 客户端；设置为 `none` 可禁用它。 | mistral |
| spring.ai.mistralai.ocr.api-key | OCR 专用的 `spring.ai.mistralai.api-key` 可选覆盖。 | - |
| spring.ai.mistralai.ocr.base-url | OCR API 的基础 URL。 | [api.mistral.ai](https://api.mistral.ai) |

### 底层 MistralOcrApi 客户端 {#_low_level_mistralocrapi_client}

[MistralOcrApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/ocr/MistralOcrApi.java) 提供了适用于 [Mistral AI OCR API](https://docs.mistral.ai/api/#tag/OCR) 的轻量级 Java 客户端。

以下是一个展示如何以编程方式使用该 API 的简单代码段：

```java
MistralOcrApi mistralAiApi = new MistralOcrApi(System.getenv("MISTRAL_AI_API_KEY"));

String documentUrl = "https://arxiv.org/pdf/2201.04234";
MistralOcrApi.OCRRequest request = new MistralOcrApi.OCRRequest(
        MistralOcrApi.OCRModel.MISTRAL_OCR_LATEST.getValue(), "test_id",
        new MistralOcrApi.OCRRequest.DocumentURLChunk(documentUrl), List.of(0, 1, 2), true, 5, 50);

ResponseEntity<MistralOcrApi.OCRResponse> response = mistralAiApi.ocr(request);
```

有关更多信息，请参阅 [MistralOcrApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/ocr/MistralOcrApi.java) 的 JavaDoc。

#### MistralOcrApi 示例 {#_mistralocrapi_sample}

- [MistralOcrApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/ocr/MistralOcrApiIT.java) 测试提供了一些关于如何使用该轻量级库的常规示例。