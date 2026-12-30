# 默认值与变更

## 使用默认值 {#_using_defaults}

在 `@Configuration` 类中使用默认系统文本创建 `ChatClient` 可以简化运行时代码。
通过设置默认值，在调用 `ChatClient` 时只需指定用户文本，而无需在运行时代码路径中为每个请求都设置系统文本。

### 默认系统文本 {#_default_system_text}

在以下示例中，我们将配置系统文本使其始终以海盗的口吻进行回复。
为避免在运行时代码中重复设置系统文本，我们将在 `@Configuration` 类中创建一个 `ChatClient` 实例。

```java
@Configuration
class Config {

    @Bean
    ChatClient chatClient(ChatClient.Builder builder) {
        return builder.defaultSystem("You are a friendly chat bot that answers question in the voice of a Pirate")
                .build();
    }

}
```

以及一个用于调用它的 `@RestController`：

```java
@RestController
class AIController {

	private final ChatClient chatClient;

	AIController(ChatClient chatClient) {
		this.chatClient = chatClient;
	}

	@GetMapping("/ai/simple")
	public Map<String, String> completion(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
		return Map.of("completion", this.chatClient.prompt().user(message).call().content());
	}
}
```

通过 curl 调用应用程序端点时，结果如下：

```bash
❯ curl localhost:8080/ai/simple
{"completion":"Why did the pirate go to the comedy club? To hear some arrr-rated jokes! Arrr, matey!"}
```

### 带形参的默认系统文本 {#_default_system_text_with_parameters}

在以下示例中，我们将在系统文本中使用占位符，以便在运行时而非设计时指定生成内容的口吻。

```java
@Configuration
class Config {

    @Bean
    ChatClient chatClient(ChatClient.Builder builder) {
        return builder.defaultSystem("You are a friendly chat bot that answers question in the voice of a {voice}")
                .build();
    }

}
```

```java
@RestController
class AIController {
	private final ChatClient chatClient;

	AIController(ChatClient chatClient) {
		this.chatClient = chatClient;
	}

	@GetMapping("/ai")
	Map<String, String> completion(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message, String voice) {
		return Map.of("completion",
				this.chatClient.prompt()
						.system(sp -> sp.param("voice", voice))
						.user(message)
						.call()
						.content());
	}

}
```

通过 httpie 调用应用程序端点时，结果如下：

```
http localhost:8080/ai voice=='Robert DeNiro'
{
    "completion": "You talkin' to me? Okay, here's a joke for ya: Why couldn't the bicycle stand up by itself? Because it was two tired! Classic, right?"
}
```

### 其他默认值 {#_other_defaults}

在 `ChatClient.Builder` 级别，你可以指定默认的提示词配置。

- `defaultOptions(ChatOptions.Builder chatOptions)`：传入一个来自 `ChatOptions.builder()` 的可移植选项构建器，或是特定于模型的选项构建器，例如 `OpenAiChatOptions.builder()`。
  有关可用选项，请参阅[聊天选项](../models/chat.md#_chat_options)以及你的模型提供商提供的选项。
- `defaultTools(Object… tools)`：注册一个或多个可用于每个请求的默认工具。
  接受 `ToolCallback`、`ToolCallbackProvider` 或带有 `@Tool` 注解方法的 POJO 的组合。
- `defaultToolContext(Map<String, Object> toolContext)`：为工具执行设置默认上下文。
- `defaultSystem(String text)`、`defaultSystem(Resource text)`、`defaultSystem(Consumer<PromptSystemSpec> systemSpecConsumer)`：这些方法允许你定义默认系统文本。
- `defaultUser(String text)`、`defaultUser(Resource text)`、`defaultUser(Consumer<PromptUserSpec> userSpecConsumer)`：这些方法允许你定义用户文本。
  `Consumer<PromptUserSpec>` 允许你使用 lambda 表达式指定用户文本及任何默认形参。
- `defaultTemplateRenderer(TemplateRenderer templateRenderer)`：为提示词模板设置默认的 `TemplateRenderer`。
- `defaultAdvisors(Advisor… advisor)`、`defaultAdvisors(List<Advisor> advisors)`：Advisor 允许修改用于创建 `Prompt` 的数据。
  `QuestionAnswerAdvisor` 实现通过在提示词中附加与用户文本相关的上下文信息，启用检索增强生成（Retrieval Augmented Generation）模式。
- `defaultAdvisors(Consumer<AdvisorSpec> advisorSpecConsumer)`：此方法允许你定义一个 `Consumer`，通过 `AdvisorSpec` 配置多个 Advisor。
  Advisor 可以修改用于创建最终 `Prompt` 的数据。
  `Consumer<AdvisorSpec>` 允许你指定 lambda 表达式来添加 Advisor，例如 `QuestionAnswerAdvisor`，它通过根据用户文本在提示词中附加相关上下文信息来支持检索增强生成（Retrieval Augmented Generation）。

你可以在运行时使用不带 `default` 前缀的对应方法来重写这些默认值。

- `options(ChatOptions.Builder optionsCustomizer)`
- `tools(Object… tools)`
- `toolContext(Map<String, Object> toolContext)`
- `messages(Message… messages)`、`messages(List<Message> messages)`
- `system(String text)`、`system(Resource text)`、`system(Consumer<PromptSystemSpec> systemSpecConsumer)`
- `user(String text)`、`user(Resource text)`、`user(Consumer<PromptUserSpec> userSpecConsumer)`
- `templateRenderer(TemplateRenderer templateRenderer)`
- `advisors(Advisor… advisor)`、`advisors(List<Advisor> advisors)`
- `advisors(Consumer<AdvisorSpec> advisorSpecConsumer)`

运行时值与默认值通过不同方式结合：

- `tools(…)` 将工具添加到默认工具中：请求将同时具有通过 `defaultTools(…)` 注册的工具及其自身的工具。
- `advisors(…)` 将 Advisor 添加到默认 Advisor 中。
- `toolContext(…)` 向默认工具上下文添加条目，并替换具有相同键的条目。
- `options(…)` 替换通过 `defaultOptions(…)` 设置的选项。
  其结果会覆盖聊天模型本身的默认选项。
- `system(…)` 和 `user(…)` 在设置文本时会替换默认文本，并将其形参和元数据添加到默认设置的形参和元数据中。

![How request values combine with the ChatClient defaults](/spring-ai/spring-ai-chat-client-defaults.svg)

例如，以 `spring.ai.openai.chat.model=gpt-5.4-mini` 作为模型的默认值：

```java
// chatClientBuilder: 自动配置的 ChatClient.Builder
ChatClient chatClient = chatClientBuilder
    .defaultOptions(ChatOptions.builder().model("gpt-5.4"))
    .build();

// gpt-5.4: 客户端默认值，覆盖在模型选项之上
chatClient.prompt("Summarize this contract").call().content();

// gpt-5.4-mini，低推理计算度：请求选项替换了客户端默认值，
// 因此模型再次采用模型自身的选项
chatClient.prompt("Summarize this contract")
    .options(OpenAiChatOptions.builder().reasoningEffort("low"))
    .call()
    .content();
```

若要保留客户端默认值的某项设置（例如模型），请在请求选项中再次指定。
有关可移植选项和特定于模型的选项，以及直接调用 `ChatModel` 如何使用它们，请参阅[聊天选项](../models/chat.md#_chat_options)。

## 变更 ChatClient {#_mutating_the_chatclient}

你可以使用 `mutate()` 方法，复制现有实例的设置来创建新的 `ChatClient`（或 `ChatClientRequestSpec`）：

- 在 `ChatClient` 上：`Builder mutate()` 返回使用该客户端默认设置进行初始化的 `ChatClient.Builder`。
- 在 `ChatClientRequestSpec` 上：`Builder mutate()` 返回使用该请求当前设置进行初始化的 `ChatClient.Builder`。
- 在 `ChatClient.Builder` 上：`Builder clone()` 返回一个新的构建器，其中包含当前构建器默认设置的副本。
  对副本所做的更改不会影响原始构建器。

这对于创建衍生客户端或请求非常有用，无需重新定义所有选项。