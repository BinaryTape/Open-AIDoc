# Mistral AI Chat

Spring AI 支持来自 Mistral AI 的各种 AI 语言模型。你可以与 Mistral AI 语言模型进行交互，并基于 Mistral 模型创建多语言对话助手。

::: tip
Mistral AI 还提供了一个兼容 OpenAI API 的端点。
请查看 [OpenAI API 兼容性](#_openai_api_compatibility)章节，了解如何使用 [Spring AI OpenAI](./openai-chat.md) 集成与 Mistral 端点进行通信。
:::

## 先决条件 {#_prerequisites}

你需要向 Mistral AI 创建 API 访问凭据以访问 Mistral AI 语言模型。

在 [Mistral AI 注册页面](https://auth.mistral.ai/ui/registration)创建帐户，并在 [API Keys 页面](https://console.mistral.ai/api-keys/)生成令牌。

Spring AI 项目定义了一个名为 `spring.ai.mistralai.api-key` 的配置属性，你应该将其设置为从 console.mistral.ai 获取的 `API Key` 的值。

你可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

为了在处理 API 密钥等敏感信息时增强安全性，你可以使用 Spring 表达式语言（SpEL）来引用自定义环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# 在你的环境或 .env 文件中
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

你也可以在应用程序代码中以编程方式设置此配置：

```java
// 从安全源或环境变量中检索 API 密钥
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### 添加仓库与 BOM {#_add_repositories_and_bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)章节将这些仓库添加到你的构建系统中。

为了辅助依赖管理，Spring AI 提供了 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖管理](../../getting-started.md#dependency-management)章节将 Spring AI BOM 添加到你的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置以及 Starter 模块的构件名称发生了重大变化。
欲了解更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 Mistral AI Chat Client 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)章节将 Spring AI BOM 添加到你的构建文件中。
:::

### 聊天属性 {#_chat_properties}

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作属性前缀，供你配置 Mistral AI 聊天模型的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试尝试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时长。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时长。 | 3 min. |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，且不对 `4xx` 客户端错误代码尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态代码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应触发重试的 HTTP 状态代码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.mistralai` 用作连接到 OpenAI 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 要连接的 URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API 密钥 | - |

#### 配置属性 {#_configuration_properties}

::: info
聊天自动配置的启用和禁用现已通过前缀为 `spring.ai.model.chat` 的顶层属性进行配置。

要启用：spring.ai.model.chat=mistral（默认已启用）

要禁用：spring.ai.model.chat=none（或任何不匹配 mistral 的值）

进行此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.mistralai.chat` 是允许你为 Mistral AI 配置聊天模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.mistralai.chat.enabled（已移除且不再有效） | 启用 Mistral AI 聊天模型。 | true |
| spring.ai.model.chat | 启用 Mistral AI 聊天模型。 | mistral |
| spring.ai.mistralai.chat.base-url | 可选覆盖 `spring.ai.mistralai.base-url` 属性，以提供特定于聊天的 URL。 | - |
| spring.ai.mistralai.chat.api-key | 可选覆盖 `spring.ai.mistralai.api-key`，以提供特定于聊天的 API 密钥。 | - |
| spring.ai.mistralai.chat.model | 要使用的 Mistral AI 聊天模型 | `open-mistral-7b`, `open-mixtral-8x7b`, `open-mixtral-8x22b`, `mistral-small-latest`, `mistral-large-latest` |
| spring.ai.mistralai.chat.temperature | 用于控制生成补全内容表面创造力的采样温度。较高的值会使输出更加随机，而较低的值会使结果更加聚焦且确定。不建议在同一个补全请求中同时修改 `temperature` 和 `top_p`，因为这两个设置之间的相互作用难以预测。 | 0.8 |
| spring.ai.mistralai.chat.max-tokens | 在聊天补全中生成的最大 token 数量。输入 token 和生成 token 的总长度受模型上下文长度的限制。 | - |
| spring.ai.mistralai.chat.safe-prompt | 指示是否在所有对话前注入安全提示词。 | false |
| spring.ai.mistralai.chat.random-seed | 此功能处于 Beta 阶段。如果指定，系统将尽最大努力进行确定性采样，以使具有相同种子和参数的重复请求返回相同的结果。 | - |
| spring.ai.mistralai.chat.stop | 如果检测到此 token，则停止生成。或者在提供数组时，检测到其中任意一个 token 则停止生成。 | - |
| spring.ai.mistralai.chat.top-p | 温度采样的替代方案，称为核采样（nucleus sampling），模型会考虑具有 top_p 概率质量的 token 的结果。因此 0.1 意味着只考虑占前 10% 概率质量的 token。通常建议修改此项或 `temperature`，但不要两者同时修改。 | - |
| spring.ai.mistralai.chat.response-format | 指定模型必须输出的格式的对象。设置为 `{ "type": "json_object" }` 可启用 JSON 模式，确保模型生成的消息是有效的 JSON。设置为 `{ "type": "json_schema" }` 并提供 schema，可启用原生结构化输出，确保模型与提供的 JSON schema 相匹配。详情请参阅[结构化输出](#structured-output)章节。 | - |
| spring.ai.mistralai.chat.reasoning-effort | 控制可调推理模型的推理工作量级别。有效值包括 `high` 或 `none`。 | - |
| spring.ai.mistralai.chat.tools | 模型可调用的工具列表。目前仅支持函数作为工具。使用此属性提供模型可为其生成 JSON 输入的函数列表。 | - |
| spring.ai.mistralai.chat.tool-choice | 控制模型调用哪个函数（如果有）。`none` 表示模型不会调用函数，而是生成消息。`auto` 表示模型可以在生成消息或调用函数之间进行选择。通过 `{"type: "function", "function": {"name": "my_function"}}` 指定特定函数将强制模型调用该函数。未提供函数时，默认为 `none`。提供函数时，默认为 `auto`。 | - |
| spring.ai.mistralai.chat.tool-callbacks | 注册到 ChatModel 的工具回调（Tool Callbacks）。 | - |

::: info
你可以针对 `ChatModel` 和 `EmbeddingModel` 实现覆盖通用的 `spring.ai.mistralai.base-url` 和 `spring.ai.mistralai.api-key`。
如果设置了 `spring.ai.mistralai.chat.base-url` 和 `spring.ai.mistralai.chat.api-key` 属性，它们将优先于通用属性。
如果你希望为不同的模型和不同的模型端点使用不同的 Mistral AI 帐户，这将非常有用。
:::

::: tip
所有以 `spring.ai.mistralai.chat` 为前缀的属性都可以在运行时通过向 `Prompt` 调用添加特定于请求的[运行时选项](#chat-options)来覆盖。
:::

## 运行时选项 {#chat-options}

[MistralAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) 提供了模型配置，例如要使用的模型、温度、频率惩罚等。

在启动时，可以通过 `MistralAiChatModel(api, options)` 构造函数或 `spring.ai.mistralai.chat.*` 属性来配置默认选项。

在运行时，你可以通过在 `Prompt` 调用中添加特定于请求的新选项来覆盖默认选项。
例如，要针对特定请求覆盖默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        MistralAiChatOptions.builder()
            .model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue())
            .temperature(0.5)
        .build()
    ));
```

::: tip
除了特定于模型的 [MistralAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) 之外，你还可以使用通用的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，该实例通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 工具调用 {#_tool_calling}

`MistralAiChatModel` 支持工具调用。模型可以请求执行工具，但本身并不运行工具——由 Spring AI 负责处理执行。

对于大多数应用程序，请使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient`——请参阅[工具调用](../tools.md)。对于需要自行驱动循环的底层控制，请参阅 [ChatModel 工具调用](../tools/chatmodel-tool-calling.md)。

## 结构化输出 {#structured-output}

Mistral AI 通过 JSON Schema 支持原生结构化输出，确保模型生成的响应严格符合你指定的结构。
此功能适用于 Mistral Small 及更新的模型。

### 将 ChatClient 与原生结构化输出配合使用 {#_using_chatclient_with_native_structured_output}

使用结构化输出最简单的方法是使用 `ChatClient` 高级 API 和 `ENABLE_NATIVE_STRUCTURED_OUTPUT` advisor：

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography of 5 movies for Tom Hanks.")
    .call()
    .entity(ActorsFilms.class);
```

此方法会自动：
- 从你的 Java 类生成 JSON schema
- 配置模型以使用原生结构化输出
- 将响应解析为指定的类型

### 直接使用 ResponseFormat {#_using_responseformat_directly}

为了获得更多控制，你可以将 `ResponseFormat` 类与 `MistralAiChatOptions` 配合使用：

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
- `ResponseFormat.jsonObject()` - 返回有效 JSON（无 schema 强制约束）
- `ResponseFormat.jsonSchema(Class<?>)` - 从 Java 类生成 schema
- `ResponseFormat.jsonSchema(String)` - 使用 JSON schema 字符串
- `ResponseFormat.jsonSchema(Map)` - 使用 JSON schema Map

### JSON 模式 vs 结构化输出 {#_json_mode_vs_structured_output}

Mistral AI 支持两种与 JSON 相关的模式：

- ***JSON 模式*** (`json_object`)：保证有效的 JSON 输出，但不强制特定结构
- ***结构化输出*** (`json_schema`)：保证输出符合你的 JSON schema

```java
// JSON 模式 - 任意有效 JSON
var jsonMode = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonObject())
    .build();

// 结构化输出 - 强制执行特定 schema
var structuredOutput = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonSchema(MyClass.class))
    .build();
```

有关结构化输出的更多信息，请参阅[结构化输出](../structured-output.md)文档。

## 推理模型 {#_reasoning_models}

Mistral 提供了两种推理方法：

- 可调式：通过 `reasoning_effort` 参数在 Mistral Small 4 和 Mistral Medium 3.5 上可用。使模型能够进行不同程度的思考。
- 原生式：适用于 Magistral 模型系列。这些模型始终生成推理轨迹，专为深度推理任务而构建。

### 推理工作量 {#_reasoning_effort}

你可以使用 `MistralAiChatOptions` 中的 `reasoningEffort` 属性配置推理工作量。
这使你可以调整模型在生成响应之前用于推理的计算工作量。

```java
var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue()) // 或任何可调推理模型
    .reasoningEffort(MistralAiApi.ChatCompletionRequest.ReasoningEffort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Solve this complex math problem...", options));
```

### 推理内容 {#_reasoning_content}

Mistral 将回答的内容以有序分块（chunks）列表的形式返回：推理模型的思考、文本以及引用的参考资料。
Spring AI 按分块顺序将每个分块映射到 `AssistantMessage` 的一个 `MessagePart`：

- 思考分块变为 `ReasoningPart`，可通过 `getReasoning()` 读取。
  其 `provider` 特性（`MessagePart.PROVIDER_ATTRIBUTE`）被设置为 `mistral_ai`，并且 Mistral 附加到思考上的签名会保存在其有效负载中。
- 文本分块变为 `TextPart`，由 `getText()` 连接它们。
- 引用参考或图像分块会变为以 JSON 形式保存该分块的 `UnknownPart`，从而使其就地重放。
  思考过程中的参考资料不会保留在 `ReasoningPart` 中；需从 `reference_thinking_content` 元数据中读取它们。
- Mistral 在单独字段中返回的工具调用会变为跟在内容之后的 `ToolCallPart`。

流式传输时，思考与文本的增量（deltas）会被 `MessageAggregator` 聚合为每次增量运行对应的一个 part。

```java
ChatResponse response = chatModel.call(new Prompt("Solve this complex math problem..."));

AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's thinking process:");
    System.out.println(reasoning.text());
}
```

Mistral 建议将推理模型的思考与对话的其余部分一起发回。
因此，助手消息按 part 顺序作为内容分块重放，其推理作为思考分块重放，这样推理就能在工具调用循环的各轮次之间得以保留。
仅会重放由 Mistral 生成的推理（由其 `provider` 特性标明）：如果在存储或重建对话历史记录时没有保留其消息部分，则该推理会丢失，并且由其他提供商生成的推理不会被发送。
没有推理部分（reasoning parts）的助手消息（例如由较早版本构建的消息）会回退到 `thinking_content` 元数据键下的思考，并在文本之前作为思考分块重放。
不包含推理或其他 Mistral 分块的助手消息将像以前一样作为纯文本发送。

`AssistantMessage` 上还提供以下元数据键：

- `reference_content`：将模型响应链接到其源文档的唯一键，用于可追溯性和引用。
- `reference_thinking_content`：将模型的推理步骤链接到其源文档的唯一键，用于可追溯性和引用（可能仅对推理模型可访问）。
- `thinking_content`：思考文本，已弃用，建议使用 `getReasoning()`。

## 多模态 {#_multimodal}

多模态是指模型同时理解和处理来自各种来源（包括文本、图像、音频和其他数据格式）的信息的能力。
Mistral AI 支持文本和视觉模态。

### 视觉 {#_vision}

Mistral AI 模型提供视觉多模态支持。
有关更多信息，请参阅[视觉](https://docs.mistral.ai/capabilities/vision/)指南。

Mistral AI [User Message API](https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post) 可以在消息中包含 Base64 编码的图像列表或图像 URL。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-client-chat/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
该类型包含有关消息中媒体附件的数据和详细信息，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 处理原始媒体数据。

下面是摘自 `MistralAiChatModelIT.java` 的代码示例，展示了用户文本与图像的结合。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue()).build()));
```

或者等效的图像 URL 方式：

```java
var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG,
                URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue()).build()));
```

::: tip
你也可以传递多个图像。
:::

该示例展示了一个以 `multimodal.test.png` 图像作为输入的模型：

![Multimodal Test Image](/spring-ai/multimodal.test.png)

配合文本消息 "Explain what do you see on this picture?"，并生成如下响应：

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

## OpenAI API 兼容性 {#_openai_api_compatibility}

Mistral 与 OpenAI API 兼容，你可以使用 [Spring AI OpenAI](./openai-chat.md) 客户端与 Mistral 通信。
为此，你需要将 OpenAI 基础 URL 配置为 Mistral AI 平台：`spring.ai.openai.chat.base-url=https://api.mistral.ai/v1`，选择 Mistral 模型：`spring.ai.openai.chat.model=mistral-small-latest` 并设置 Mistral AI API 密钥：`spring.ai.openai.chat.api-key=<YOUR MISTRAL API KEY>`。

请查看 [MistralWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/MistralWithOpenAiChatModelIT.java) 测试，了解通过 Spring AI OpenAI 使用 Mistral 的示例。

## 示例控制器（自动配置） {#_sample_controller_auto_configuration}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-mistral-ai` 添加到你的 POM（或 Gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件以启用并配置 Mistral AI 聊天模型：

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.chat.model=mistral-small-latest
spring.ai.mistralai.chat.temperature=0.7
```

::: tip
将 `api-key` 替换为你的 Mistral AI 凭据。
:::

这将创建一个可以注入到类中的 `MistralAiChatModel` 实现。
下面是一个使用聊天模型进行文本生成的简单 `@RestController` 类示例。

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

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)章节将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建 `MistralAiChatModel` 并将其用于文本生成：

```java
var mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

var chatModel = new MistralAiChatModel(this.mistralAiApi, MistralAiChatOptions.builder()
                .model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue())
                .temperature(0.4)
                .maxTokens(200)
                .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或者使用流式响应
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`MistralAiChatOptions` 为聊天请求提供配置信息。
`MistralAiChatOptions.Builder` 是一个流式选项构建器。

### 底层 MistralAiApi 客户端 {#low-level-api}

[MistralAiApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) 提供了用于 [Mistral AI API](https://docs.mistral.ai/api/) 的轻量级 Java 客户端。

下面是一个展示如何以编程方式使用该 API 的简单代码段：

```java
MistralAiApi mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 同步请求
ResponseEntity<ChatCompletion> response = this.mistralAiApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_LARGE.getValue(), 0.8, false));

// 流式请求
Flux<ChatCompletionChunk> streamResponse = this.mistralAiApi.chatCompletionStream(
        new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_LARGE.getValue(), 0.8, true));
```

欲了解更多信息，请参阅 [MistralAiApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) 的 JavaDoc。

#### MistralAiApi 示例 {#_mistralaiapi_samples}

- [MistralAiApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralAiApiIT.java) 测试提供了一些关于如何使用此轻量级库的常规示例。
- [PaymentStatusFunctionCallingIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/tool/PaymentStatusFunctionCallingIT.java) 测试展示了如何使用底层 API 调用工具函数。
  基于 [Mistral AI 函数调用](https://docs.mistral.ai/guides/function-calling/)教程。

## Mistral AI OCR {#_mistral_ai_ocr}

Spring AI 支持使用 Mistral AI 进行光学字符识别（OCR）。这使你能够从文档中提取文本和图像数据。

## 先决条件 {#_prerequisites_2}

你需要向 Mistral AI 创建 API 访问凭据以访问 Mistral AI 语言模型。
在 [Mistral AI 注册页面](https://auth.mistral.ai/ui/registration)创建帐户，并在 [API Keys 页面](https://console.mistral.ai/api-keys/)生成令牌。

### 添加依赖项 {#_add_dependencies}

要使用 Mistral AI OCR API，你需要在项目中添加 `spring-ai-mistral-ai` 依赖项。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

### 底层 MistralOcrApi 客户端 {#_low_level_mistralocrapi_client}

[MistralOcrApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralOcrApi.java) 提供了用于 [Mistral AI OCR API](https://docs.mistral.ai/api/#tag/OCR) 的轻量级 Java 客户端。

下面是一个展示如何以编程方式使用该 API 的简单代码段：

```java
MistralOcrApi mistralAiApi = new MistralOcrApi(System.getenv("MISTRAL_AI_API_KEY"));

String documentUrl = "https://arxiv.org/pdf/2201.04234";
MistralOcrApi.OCRRequest request = new MistralOcrApi.OCRRequest(
        MistralOcrApi.OCRModel.MISTRAL_OCR_LATEST.getValue(), "test_id",
        new MistralOcrApi.OCRRequest.DocumentURLChunk(documentUrl), List.of(0, 1, 2), true, 5, 50);

ResponseEntity<MistralOcrApi.OCRResponse> response = mistralAiApi.ocr(request);
```

欲了解更多信息，请参阅 [MistralOcrApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralOcrApi.java) 的 JavaDoc。

#### MistralOcrApi 示例 {#_mistralocrapi_sample}

- [MistralOcrApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralOcrApiIT.java) 测试提供了一些关于如何使用此轻量级库的常规示例。