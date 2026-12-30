# 创建与调用 ChatClient

## 创建 ChatClient {#_creating_a_chatclient}

`ChatClient` 是使用 `ChatClient.Builder` 对象创建的。
你可以通过任何 [ChatModel](../models/chat.md) 的 Spring Boot 自动配置获取一个已自动配置的 `ChatClient.Builder` 实例，或者以编程方式创建一个。

### 使用已自动配置的 ChatClient.Builder {#_using_an_autoconfigured_chatclient_builder}

在最简单的用例中，Spring AI 提供了 Spring Boot 自动配置，为你创建一个原型 `ChatClient.Builder` bean 以便注入到你的类中。
下面是一个针对简单用户请求获取 `String` 响应的简单示例。

```java
@RestController
class MyController {

    private final ChatClient chatClient;

    public MyController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping("/ai")
    String generation(String userInput) {
        return this.chatClient.prompt()
            .user(userInput)
            .call()
            .content();
    }
}
```

在这个简单示例中，用户输入设置了用户消息的内容。
`call()` 方法向 AI 模型发送请求，而 `content()` 方法则以 `String` 形式返回 AI 模型的响应。

::: tip
已自动配置的构建器绑定到了一个 `ChatModel` bean。
若要使用多个模型或多个提供商，请参阅[使用多个聊天模型](./multiple-models.md)。
:::

## ChatClient Fluent API {#_chatclient_fluent_api}

`ChatClient` fluent API 允许你通过重载的 `prompt` 方法启动 fluent API，以三种不同方式创建提示词：

- `prompt()`：此无参方法允许你开始使用 fluent API，使你能够构建提示词的 user、system 以及其他部分。
- `prompt(Prompt prompt)`：此方法接受一个 `Prompt` 实参，允许你传入使用 Prompt 的非 fluent API 所创建的 `Prompt` 实例。
- `prompt(String content)`：这是一个类似于上述重载的便捷方法。它接收用户的文本内容。

## 提示词模板 {#_prompt_templates}

`ChatClient` fluent API 允许你将 user 和 system 文本作为带有变量的模板提供，这些变量会在运行时被替换。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by {composer}")
            .param("composer", "John Williams"))
    .call()
    .content();
```

在内部，ChatClient 使用 `PromptTemplate` 类来处理 user 和 system 文本，并依赖指定的 `TemplateRenderer` 实现将变量替换为运行时提供的值。
默认情况下，Spring AI 使用 `StTemplateRenderer` 实现，它基于 Terence Parr 开发的开源 [StringTemplate](https://www.stringtemplate.org/) 引擎。

对于不需要进行任何模板处理的情况，Spring AI 还提供了 `NoOpTemplateRenderer`。

::: info
直接在 `ChatClient` 上配置的 `TemplateRenderer`（通过 `.templateRenderer()`）仅适用于直接在 `ChatClient` 构建链中定义的提示词内容（例如通过 `.user()`、`.system()`）。
它**不会**影响像 `QuestionAnswerAdvisor` 这样的 [Advisor](../rag/index.md#_questionansweradvisor) 内部使用的模板，这些 Advisor 具有自己的模板自定义机制（请参阅[自定义 Advisor 模板](../rag/index.md#_custom_template)）。
:::

如果你希望使用不同的模板引擎，可以直接向 ChatClient 提供 `TemplateRenderer` 接口的自定义实现。
你也可以继续使用默认的 `StTemplateRenderer`，但采用自定义配置。

例如，默认情况下，模板变量通过 `{}` 语法进行标识。
如果你打算在提示词中包含 JSON，可能需要使用不同的语法以避免与 JSON 语法发生冲突。
例如，你可以使用 `<` 和 `>` 分隔符。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by <composer>")
            .param("composer", "John Williams"))
    .templateRenderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .call()
    .content();
```