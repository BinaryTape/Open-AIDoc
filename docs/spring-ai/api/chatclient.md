# Chat Client API

`ChatClient` 提供了用于与 AI 模型进行通信的 Fluent API。
它同时支持同步和流式（streaming）编程模型。

::: info
有关在 `ChatClient` 中结合使用命令式和响应式编程模型的详细信息，请参阅本文档底部的[实现说明](./chatclient.md#_implementation_notes)。
:::

Fluent API 提供了多种方法，用于构建作为输入传递给 AI 模型的 [Prompt](./prompt.md#_prompt) 的各个组成部分。
`Prompt` 包含用于引导 AI 模型输出和行为的指导性文本。从 API 的角度来看，Prompt 由一组消息（messages）组成。

AI 模型主要处理两类消息：用户消息（user messages，来自用户的直接输入）和系统消息（system messages，由系统生成以引导对话走向）。

这些消息通常包含占位符，这些占位符会在运行时根据用户输入进行替换，从而针对用户输入自定义 AI 模型的响应。

还可以指定 Prompt 选项，例如要使用的 AI 模型的名称，以及控制生成输出的随机性或创造性的温度（temperature）设置。

## 创建 ChatClient {#_creating_a_chatclient}

`ChatClient` 是使用 `ChatClient.Builder` 对象创建的。
你可以为任何 [ChatModel](./chatmodel.md) Spring Boot 自动配置获取一个自动配置的 `ChatClient.Builder` 实例，也可以通过编程方式自行创建一个。

### 使用自动配置的 ChatClient.Builder {#_using_an_autoconfigured_chatclient_builder}

在最简单的用例中，Spring AI 提供了 Spring Boot 自动配置，为你创建一个 prototype 作用域的 `ChatClient.Builder` bean，以便注入到你的类中。
以下是一个检索简单用户请求的 `String` 响应的简单示例。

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

在这个简单的示例中，用户输入设置了用户消息的内容。
`call()` 方法向 AI 模型发送请求，而 `content()` 方法将 AI 模型的响应作为 `String` 返回。

### 使用多个聊天模型 {#_working_with_multiple_chat_models}

在单个应用程序中，可能存在多种需要使用多个聊天模型的场景：

- 针对不同类型的任务使用不同的模型（例如，使用强大的模型进行复杂推理，使用速度更快、成本更低的模型处理较简单的任务）
- 当某个模型服务不可用时实现回退机制
- 对不同模型或配置进行 A/B 测试
- 根据用户偏好为用户提供模型选择
- 结合专用模型（一个用于代码生成，另一个用于创意内容生成等）

默认情况下，Spring AI 会自动配置一个 `ChatClient.Builder` bean。
但是，你可能需要在应用程序中使用多个聊天模型。
以下是处理此场景的方法：

#### 单一模型类型的多个 ChatClient {#_multiple_chatclients_with_a_single_model_type}

本节介绍一种常见用例：你需要创建多个 ChatClient 实例，它们都使用相同的底层模型类型，但配置不同。
你可以使用自动配置的 `ChatClient.Builder`，因为它是 prototype 作用域的，这意味着会为每个注入点创建一个新实例：

```java
@Configuration
class ChatClientConfig {

    @Bean
    ChatClient defaultChatClient(ChatClient.Builder builder) {
        return builder.build();
    }

    @Bean
    ChatClient customChatClient(ChatClient.Builder builder) {
        return builder.defaultSystem("You are a helpful assistant.").build();
    }
}
```

#### 不同模型类型的 ChatClient {#_chatclients_for_different_model_types}

使用多个 AI 模型时，你可能会倾向于通过使用 `ChatClient.create(chatModel)` 或 `ChatClient.builder(chatModel)` 来定义独立的 `ChatClient` bean。
然而，这样做会绕过自动配置的 `ChatClient.Builder`，这意味着可观测性和 `ChatClientBuilderCustomizer` bean 将被忽略。

为了保留可观测性和自定义器，你应该注入 `ChatClientBuilderConfigurer` 来创建自定义 builder。
`ChatClientBuilderConfigurer` 会应用所有已注册的 `ChatClientBuilderCustomizer` bean 并装配可观测性，其内部逻辑与自动配置完全一致。

当应用程序上下文中存在多个 `ChatModel` bean 时，Spring 无法明确解析自动配置的 `ChatClient.Builder` bean 的 `ChatModel` 依赖项。
为了解决这个问题，你可以将其中一个 `ChatClient` bean 标记为 `@Primary`。如果你是手动定义它们的，可能还需要将其中一个 `ChatModel` bean 标记为 `@Primary`；或者，也可以定义你自己的 `ChatClient.Builder` bean 来覆盖自动配置的 bean。

```java
import io.micrometer.observation.ObservationRegistry;
import org.springframework.ai.anthropic.AnthropicChatModel;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.ToolCallingAdvisor;
import org.springframework.ai.chat.client.advisor.observation.AdvisorObservationConvention;
import org.springframework.ai.chat.client.observation.ChatClientObservationConvention;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.model.chat.client.autoconfigure.ChatClientBuilderConfigurer;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration
public class ChatClientConfig {

    @Bean
    @Primary
    public ChatClient openAiChatClient(OpenAiChatModel chatModel, ChatClientBuilderConfigurer configurer,
            ObjectProvider<ObservationRegistry> observationRegistry,
            ObjectProvider<ChatClientObservationConvention> chatClientObservationConvention,
            ObjectProvider<AdvisorObservationConvention> advisorObservationConvention,
            ObjectProvider<ToolCallingAdvisor.Builder<?>> toolCallingAdvisorBuilder) {
        return buildChatClient(chatModel, configurer, observationRegistry,
                chatClientObservationConvention, advisorObservationConvention, toolCallingAdvisorBuilder);
    }

    @Bean
    public ChatClient anthropicChatClient(AnthropicChatModel chatModel, ChatClientBuilderConfigurer configurer,
            ObjectProvider<ObservationRegistry> observationRegistry,
            ObjectProvider<ChatClientObservationConvention> chatClientObservationConvention,
            ObjectProvider<AdvisorObservationConvention> advisorObservationConvention,
            ObjectProvider<ToolCallingAdvisor.Builder<?>> toolCallingAdvisorBuilder) {
        return buildChatClient(chatModel, configurer, observationRegistry,
                chatClientObservationConvention, advisorObservationConvention, toolCallingAdvisorBuilder);
    }

    private ChatClient buildChatClient(ChatModel chatModel, ChatClientBuilderConfigurer configurer,
            ObjectProvider<ObservationRegistry> observationRegistry,
            ObjectProvider<ChatClientObservationConvention> chatClientObservationConvention,
            ObjectProvider<AdvisorObservationConvention> advisorObservationConvention,
            ObjectProvider<ToolCallingAdvisor.Builder<?>> toolCallingAdvisorBuilder) {
        ChatClient.Builder builder = ChatClient.builder(chatModel,
                observationRegistry.getIfUnique(() -> ObservationRegistry.NOOP),
                chatClientObservationConvention.getIfUnique(),
                advisorObservationConvention.getIfUnique(),
                toolCallingAdvisorBuilder.getIfAvailable());
        return configurer.configure(builder).build();
    }
}
```

然后，你可以使用 `@Qualifier` 注解将这些 bean 注入到你的应用程序组件中：

```java

@Configuration
public class ChatClientExample {

    @Bean
    CommandLineRunner cli(
            @Qualifier("openAiChatClient") ChatClient openAiChatClient,
            @Qualifier("anthropicChatClient") ChatClient anthropicChatClient) {

        return args -> {
            var scanner = new Scanner(System.in);
            ChatClient chat;

            // 模型选择
            System.out.println("\nSelect your AI model:");
            System.out.println("1. OpenAI");
            System.out.println("2. Anthropic");
            System.out.print("Enter your choice (1 or 2): ");

            String choice = scanner.nextLine().trim();

            if (choice.equals("1")) {
                chat = openAiChatClient;
                System.out.println("Using OpenAI model");
            } else {
                chat = anthropicChatClient;
                System.out.println("Using Anthropic model");
            }

            // 使用所选的聊天客户端
            System.out.print("\nEnter your question: ");
            String input = scanner.nextLine();
            String response = chat.prompt(input).call().content();
            System.out.println("ASSISTANT: " + response);

            scanner.close();
        };
    }
}
```

#### 多个兼容 OpenAI 的 API 端点 {#_multiple_openai_compatible_api_endpoints}

你可以使用其 builder 创建多个 `OpenAiChatModel` 实例，以连接到不同的兼容 OpenAI 的 API。
当需要与多个提供商协同工作时，这尤其有用。

```java

@Service
public class MultiModelService {

    private static final Logger logger = LoggerFactory.getLogger(MultiModelService.class);

    public void multiClientFlow() {
        try {
            // 为 Groq (Llama3) 创建新的 OpenAiChatModel
            OpenAiChatModel groqModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.groq.com/openai/v1")
                    .apiKey(System.getenv("GROQ_API_KEY"))
                    .model("llama3-70b-8192")
                    .temperature(0.5)
                    .build())
                .build();

            // 为 GPT-4 创建新的 OpenAiChatModel
            OpenAiChatModel gpt4Model = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.openai.com")
                    .apiKey(System.getenv("OPENAI_API_KEY"))
                    .model("gpt-4")
                    .temperature(0.7)
                    .build())
                .build();

            // 针对两个模型的简单 prompt
            String prompt = "What is the capital of France?";

            String groqResponse = ChatClient.builder(groqModel).build().prompt(prompt).call().content();
            String gpt4Response = ChatClient.builder(gpt4Model).build().prompt(prompt).call().content();

            logger.info("Groq (Llama3) response: {}", groqResponse);
            logger.info("OpenAI GPT-4 response: {}", gpt4Response);
        }
        catch (Exception e) {
            logger.error("Error in multi-client flow", e);
        }
    }
}
```

## ChatClient Fluent API {#_chatclient_fluent_api}

`ChatClient` Fluent API 允许你通过重载的 `prompt` 方法以三种不同的方式创建 Prompt 来启动 Fluent API：

- `prompt()`：此无参方法可让你开始使用 Fluent API，从而逐步构建 Prompt 的用户、系统以及其他部分。
- `prompt(Prompt prompt)`：此方法接受一个 `Prompt` 实参，允许你传入使用 Prompt 的非 Fluent API 创建的 `Prompt` 实例。
- `prompt(String content)`：这是一个类似于上一重载的便捷方法。它接收用户的文本内容。

## ChatClient 响应 {#_chatclient_responses}

`ChatClient` API 提供了多种使用 Fluent API 格式化来自 AI 模型响应的方式。

### 返回 ChatResponse {#_returning_a_chatresponse}

来自 AI 模型的响应是一个由 `[ChatResponse](./chatmodel.md#ChatResponse)` 类型定义的丰富结构。
它包含关于响应如何生成的元数据，并且还可以包含多个响应（称为 [Generation](./chatmodel.md#Generation)），每个响应都有自己的元数据。
元数据包括用于创建响应的 token 数量（每个 token 大约相当于 3/4 个单词）。
此信息非常重要，因为托管的 AI 模型是根据每个请求使用的 token 数量收费的。

下面展示了一个在 `call()` 方法之后调用 `chatResponse()` 来返回包含元数据的 `ChatResponse` 对象的示例。

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();
```

#### 结束原因类别 {#finish-reason-categories}

每个 `Generation` 都会报告模型停止的原因，使用的名称取决于其提供商：`stop`、`end_turn`、`STOP`、`content_filter`、`refusal`、`SAFETY` 等。
`getFinishReason()` 返回该原始名称。
`getFinishReasonCategory()` 将其映射到对每个提供商都一致的 `FinishReasonCategory`：

| 类别 | 含义 |
| --- | --- |
| `COMPLETED` | 模型完成了回答。 |
| `TRUNCATED` | 长度或 token 限制导致回答被截断。 |
| `TOOL_CALL` | 模型请求调用工具。 |
| `FILTERED` | 安全过滤器拦截了回答，或者模型拒绝回答。 |
| `OTHER` | 提供商之间没有通用含义的原因，或者是 Spring AI 未知的原因。 |
| `UNSPECIFIED` | 提供商未提供原因。 |

该类别可与原始结束原因一起读取：

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();

ChatGenerationMetadata metadata = chatResponse.getResult().getMetadata();
if (metadata.getFinishReasonCategory() == FinishReasonCategory.FILTERED) {
    // 安全过滤器拦截了回答，或者模型拒绝回答。
    String reason = metadata.getFinishReason();
}
```

`ChatResponse.hasFinishReasonCategory(…)` 用于指示响应中的任何 generation 是否以特定类别结束。

每个聊天模型都会对其自身的结束原因进行分类，因为它了解其提供商名称的含义，并且能看到完整的提供商响应。
这也涵盖了仅凭结束原因无法获知的停止情况：

- OpenAI 会在其单独的字段中报告模型的拒绝（refusal），伴随普通的 `stop`。
  该 generation 为 `FILTERED`，且拒绝信息包含在消息的 `refusal` 元数据中。
- Gemini 和 Ollama 在模型请求工具时会报告普通的 stop。
  该 generation 为 `TOOL_CALL`。

自定义 `ChatModel` 使用 `ChatGenerationMetadata.builder().finishReasonCategory(…)` 设置类别。
对于未携带类别的 generation，会根据其常见的名称（例如 `stop`、`length` 和 `content_filter`）从原始结束原因中推导出来。

在流中，每个分块（chunk）都会根据该分块包含的内容进行分类。
因此，提供商分布在多个分块中的停止状态（例如 OpenAI 的拒绝，或者 Gemini 请求工具后紧跟包含结束原因的分块），既不是最后一个分块的类别，也不是聚合响应的类别。

### 返回实体 {#_returning_an_entity}

通常，你可能希望返回从响应的 `String` 映射而来的实体类。
`entity()` 方法提供了此功能。

例如，给定以下 Java record：

```java
record ActorFilms(String actor, List<String> movies) {}
```

你可以使用 `entity()` 方法轻松将 AI 模型的输出映射到此 record，如下所示：

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class);
```

还有一个重载的 `entity` 方法，其签名为 `entity(ParameterizedTypeReference<T> type)`，允许你指定泛型 List 等类型：

```java
List<ActorFilms> actorFilms = chatClient.prompt()
    .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorFilms>>() {});
```

#### 可靠性开关：EntityParamSpec {#_reliability_switches_entityparamspec}

所有的 `entity()` 重载都接受一个可选的 `Consumer<EntityParamSpec>`，用于启用两种独立的、可组合的行为：

- `validateSchema()` — 根据实体模式（schema）验证 JSON 响应，并在失败时根据错误反馈自动重试。
- `useProviderStructuredOutput()` — 将模式作为 API 级别的约束发送给提供商，而不是作为 Prompt 文本。

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

有关这些开关、受支持的提供商、限制以及底层转换器 API 的完整详细信息，请参阅[结构化输出](./structured-output.md)参考文档。

#### 当安全过滤器拦截响应时 {#_when_a_safety_filter_stops_the_response}

被安全过滤器拦截或模型拒绝回答的响应通常为空、被截短，或者表现为直白的拒绝文字。
它不是所请求的实体，解析它会失败并产生无法说明原因的错误。
当 `entity()` 转换的 generation 结束于 `FILTERED` [类别](#finish-reason-categories)，且其文本为空或无法转换时，`entity()` 会抛出 `ContentFilteredException`：

```java
try {
    ActorFilms actorFilms = chatClient.prompt()
        .user("Generate the filmography for a random actor.")
        .call()
        .entity(ActorFilms.class);
}
catch (ContentFilteredException ex) {
    String reason = ex.getFinishReason(); // 提供商命名的名称，例如 "content_filter"
    String text = ex.getText();           // 提供商返回的内容，可能为空
}
```

如果存在解析错误，该错误将作为异常的原因（cause）。
仍然能够成功转换的被过滤响应将作为实体返回。

护栏 Advisor（guardrail advisor）的拒绝也会以相同的方式报告，抛出 `GuardrailRefusalException`，它是 `ContentFilteredException` 的子类（参见 [Advisor](./advisors.md)）。

`responseEntity()` 不会针对被过滤的响应抛出异常。
它返回实体为 `null` 的响应，结束原因可从响应中读取。
`content()`、`chatResponse()` 和流式调用则按提供商返回的原样提供响应。

### 流式响应 {#_streaming_responses}

`stream()` 方法允许你获取异步响应，如下所示：

```java

Flux<String> output = chatClient.prompt()
    .user("Tell me a joke")
    .stream()
    .content();
```

你也可以使用 `Flux<ChatResponse> chatResponse()` 方法对 `ChatResponse` 进行流式传输。

将来，我们将提供一个便捷方法，允许你在响应式 `stream()` 方法中返回 Java 实体。
在此期间，你应该使用[结构化输出转换器](./structured-output/converters.md)显式转换聚合响应，如下所示。
这也展示了在 Fluent API 中参数的使用，文档的后续部分将对此进行更详细的讨论。

```java
var converter = new BeanOutputConverter<>(new ParameterizedTypeReference<List<ActorsFilms>>() {});

Flux<String> flux = this.chatClient.prompt()
    .user(u -> u.text("""
                        Generate the filmography for a random actor.
                        {format}
                      """)
            .param("format", this.converter.getFormat()))
    .stream()
    .content();

String content = this.flux.collectList().block().stream().collect(Collectors.joining());

List<ActorsFilms> actorFilms = this.converter.convert(this.content);
```

## Prompt 模板 {#_prompt_templates}

`ChatClient` Fluent API 允许你将用户和系统文本定义为模板，其中包含在运行时替换的变量。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by {composer}")
            .param("composer", "John Williams"))
    .call()
    .content();
```

在内部，ChatClient 使用 `PromptTemplate` 类来处理用户和系统文本，并依靠给定的 `TemplateRenderer` 实现将变量替换为运行时提供的值。
默认情况下，Spring AI 使用 `StTemplateRenderer` 实现，该实现基于 Terence Parr 开发的开源 [StringTemplate](https://www.stringtemplate.org/) 引擎。

Spring AI 还提供了 `NoOpTemplateRenderer`，用于不需要进行任何模板处理的情况。

::: info
直接在 `ChatClient` 上配置的 `TemplateRenderer`（通过 `.templateRenderer()`）仅适用于直接在 `ChatClient` builder 链中定义的 Prompt 内容（例如通过 `.user()`、`.system()`）。
它**不会**影响诸如 `QuestionAnswerAdvisor` 等 [Advisor](./retrieval-augmented-generation.md#_questionansweradvisor) 内部使用的模板，这些 Advisor 有其自己的模板自定义机制（参见[自定义 Advisor 模板](./retrieval-augmented-generation.md#_custom_template)）。
:::

如果你希望使用其他模板引擎，可以直接向 ChatClient 提供 `TemplateRenderer` 接口的自定义实现。你也可以继续使用默认的 `StTemplateRenderer`，但采用自定义配置。

例如，默认情况下，模板变量由 `{}` 语法识别。
如果你计划在 Prompt 中包含 JSON，你可能希望使用不同的语法以避免与 JSON 语法冲突。例如，你可以使用 `<` 和 `>` 分隔符。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by <composer>")
            .param("composer", "John Williams"))
    .templateRenderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .call()
    .content();
```

## call() 返回值 {#_call_return_values}

在 `ChatClient` 上指定 `call()` 方法后，响应类型有几种不同的选项。

- `String content()`：返回响应的 String 内容
- `ChatResponse chatResponse()`：返回 `ChatResponse` 对象，该对象包含多个 generation 以及关于响应的元数据，例如用于创建响应的 token 数量。
- `ChatClientResponse chatClientResponse()`：返回一个 `ChatClientResponse` 对象，该对象包含 `ChatResponse` 对象和 ChatClient 执行上下文，使你能够访问在 Advisor 执行期间使用的其他数据（例如在 RAG 流程中检索到的相关文档）。
- `entity()` 返回 Java 类型

  - `entity(ParameterizedTypeReference<T> type)`：用于返回实体类型的 `Collection`。
  - `entity(Class<T> type)`：用于返回特定实体类型。
  - `entity(StructuredOutputConverter<T> structuredOutputConverter)`：用于指定 `StructuredOutputConverter` 的实例，以将 `String` 转换为实体类型。
  - `entity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`：类似于上述方法，带有可选的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。
  - `entity(Class<T> type, Consumer<EntityParamSpec> spec)`：类似于上述方法，带有可选的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。
  - `entity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`：类似于上述方法，带有可选的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。

- `responseEntity()` 同时返回 `ChatResponse` 和 Java 类型。当你需要在单次调用中同时访问完整的 AI 模型响应（包含元数据和 generation）和结构化输出实体时，这非常有用。

  - `responseEntity(Class<T> type)`：用于返回同时包含完整 `ChatResponse` 对象和特定实体类型的 `ResponseEntity`。
  - `responseEntity(Class<T> type, Consumer<EntityParamSpec> spec)`：类似于上述方法，带有可选的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。
  - `responseEntity(ParameterizedTypeReference<T> type)`：用于返回同时包含完整 `ChatResponse` 对象和实体类型 `Collection` 的 `ResponseEntity`。
  - `responseEntity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`：类似于上述方法，带有可选的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。
  - `responseEntity(StructuredOutputConverter<T> structuredOutputConverter)`：用于返回同时包含完整 `ChatResponse` 对象和使用指定的 `StructuredOutputConverter` 转换后的实体的 `ResponseEntity`。
  - `responseEntity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`：类似于上述方法，带有可选的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。

你也可以调用 `stream()` 方法而不是 `call()`。

::: info
调用 `call()` 方法实际上并不会触发 AI 模型的执行。相反，它只是指示 Spring AI 是使用同步调用还是流式调用。
实际的 AI 模型调用发生在调用诸如 `content()`、`chatResponse()` 和 `responseEntity()` 等方法时。
:::

## stream() 返回值 {#_stream_return_values}

在 `ChatClient` 上指定 `stream()` 方法后，响应类型有几种选项：

- `Flux<String> content()`：返回 AI 模型生成的字符串的 `Flux`。
- `Flux<ChatResponse> chatResponse()`：返回 `ChatResponse` 对象的 `Flux`，该对象包含关于响应的附加元数据。
- `Flux<ChatClientResponse> chatClientResponse()`：返回 `ChatClientResponse` 对象的 `Flux`，该对象包含 `ChatResponse` 对象和 ChatClient 执行上下文，使你能够访问在 Advisor 执行期间使用的其他数据（例如在 RAG 流程中检索到的相关文档）。

## 消息元数据 {#_message_metadata}

ChatClient 支持向用户消息和系统消息添加元数据。
元数据提供了有关消息的额外上下文和信息，可供 AI 模型或下游处理使用。

### 向用户消息添加元数据 {#_adding_metadata_to_user_messages}

你可以使用 `metadata()` 方法向用户消息添加元数据：

```java
// 添加单个元数据键值对
String response = chatClient.prompt()
    .user(u -> u.text("What's the weather like?")
        .metadata("messageId", "msg-123")
        .metadata("userId", "user-456")
        .metadata("priority", "high"))
    .call()
    .content();

// 一次性添加多个元数据条目
Map<String, Object> userMetadata = Map.of(
    "messageId", "msg-123",
    "userId", "user-456",
    "timestamp", System.currentTimeMillis()
);

String response = chatClient.prompt()
    .user(u -> u.text("What's the weather like?")
        .metadata(userMetadata))
    .call()
    .content();
```

### 向系统消息添加元数据 {#_adding_metadata_to_system_messages}

类似地，你可以向系统消息添加元数据：

```java
// 向系统消息添加元数据
String response = chatClient.prompt()
    .system(s -> s.text("You are a helpful assistant.")
        .metadata("version", "1.0")
        .metadata("model", "gpt-4"))
    .user("Tell me a joke")
    .call()
    .content();
```

### 默认元数据支持 {#_default_metadata_support}

你还可以在 ChatClient builder 级别配置默认元数据：

```java
@Configuration
class Config {
    @Bean
    ChatClient chatClient(ChatClient.Builder builder) {
        return builder
            .defaultSystem(s -> s.text("You are a helpful assistant")
                .metadata("assistantType", "general")
                .metadata("version", "1.0"))
            .defaultUser(u -> u.text("Default user context")
                .metadata("sessionId", "default-session"))
            .build();
    }
}
```

### 元数据验证 {#_metadata_validation}

ChatClient 会验证元数据以确保数据完整性：

- 元数据键不能为 null 或空
- 元数据值不能为 null
- 传递 Map 时，键和值都不能包含 null 元素

```java
// 这将抛出 IllegalArgumentException
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata(null, "value"))  // 无效：键为 null
    .call()
    .content();

// 这也将抛出 IllegalArgumentException
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata("key", null))    // 无效：值为 null
    .call()
    .content();
```

### 访问元数据 {#_accessing_metadata}

元数据包含在生成的 UserMessage 和 SystemMessage 对象中，可以通过消息的 `getMetadata()` 方法进行访问。
这在 Advisor 中处理消息或检查对话历史记录时特别有用。

## 使用默认配置 {#_using_defaults}

在 `@Configuration` 类中使用默认系统文本创建 `ChatClient` 可以简化运行时代码。
通过设置默认值，你在调用 `ChatClient` 时只需指定用户文本，而无需在运行时代码路径中为每个请求都设置系统文本。

### 默认系统文本 {#_default_system_text}

在以下示例中，我们将系统文本配置为始终以海盗的口吻回复。
为了避免在运行时代码中重复系统文本，我们将在 `@Configuration` 类中创建一个 `ChatClient` 实例。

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

当通过 curl 调用应用程序端点时，结果为：

```bash
❯ curl localhost:8080/ai/simple
{"completion":"Why did the pirate go to the comedy club? To hear some arrr-rated jokes! Arrr, matey!"}
```

### 带参数的默认系统文本 {#_default_system_text_with_parameters}

在以下示例中，我们将在系统文本中使用占位符，以便在运行时而非设计时指定补全的语气。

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

当通过 httpie 调用应用程序端点时，结果为：

```
http localhost:8080/ai voice=='Robert DeNiro'
{
    "completion": "You talkin' to me? Okay, here's a joke for ya: Why couldn't the bicycle stand up by itself? Because it was two tired! Classic, right?"
}
```

### 其他默认设置 {#_other_defaults}

在 `ChatClient.Builder` 级别，你可以指定默认的 Prompt 配置。

- `defaultOptions(ChatOptions chatOptions)`：传入在 `ChatOptions` 类中定义的可移植选项，或特定于模型的选项（如 `OpenAiChatOptions` 中的选项）。
  有关特定于模型的 `ChatOptions` 实现的更多信息，请参阅 JavaDocs。
- `defaultTools(Object… tools)`：注册一个或多个对每个请求都可用的默认工具。接受 `ToolCallback`、`ToolCallbackProvider` 或带有 `@Tool` 注解方法的 POJO 的异构组合。
- `defaultToolContext(Map<String, Object> toolContext)`：为工具执行设置默认上下文。
- `defaultSystem(String text)`、`defaultSystem(Resource text)`、`defaultSystem(Consumer<PromptSystemSpec> systemSpecConsumer)`：这些方法用于定义默认系统文本。
- `defaultUser(String text)`、`defaultUser(Resource text)`、`defaultUser(Consumer<UserSpec> userSpecConsumer)`：这些方法用于定义用户文本。
  `Consumer<UserSpec>` 允许你使用 lambda 表达式指定用户文本及任何默认参数。
- `defaultTemplateRenderer(TemplateRenderer templateRenderer)`：为 Prompt 模板设置默认的 `TemplateRenderer`。
- `defaultAdvisors(Advisor… advisor)`、`defaultAdvisors(List<Advisor> advisors)`：Advisor 允许修改用于创建 `Prompt` 的数据。
  `QuestionAnswerAdvisor` 实现通过在 Prompt 中附加与用户文本相关的上下文信息，实现了检索增强生成（Retrieval Augmented Generation）模式。
- `defaultAdvisors(Consumer<AdvisorSpec> advisorSpecConsumer)`：此方法允许你定义一个 `Consumer`，以使用 `AdvisorSpec` 配置多个 Advisor。Advisor 可以修改用于创建最终 `Prompt` 的数据。
  `Consumer<AdvisorSpec>` 允许你指定一个 lambda 表达式来添加 Advisor，例如支持检索增强生成（Retrieval Augmented Generation）的 `QuestionAnswerAdvisor`，它通过根据用户文本附加相关上下文信息来完善 Prompt。

你可以在运行时使用不带 `default` 前缀的对应方法来覆盖这些默认设置。

- `options(ChatOptions.Builder optionsCustomizer)`
- `tools(Object… tools)`
- `toolContext(Map<String, Object> toolContext)`
- `messages(Message… messages)`、`messages(List<Message> messages)`
- `system(String text)`、`system(Resource text)`、`system(Consumer<PromptSystemSpec> systemSpecConsumer)`
- `user(String text)`、`user(Resource text)`、`user(Consumer<UserSpec> userSpecConsumer)`
- `templateRenderer(TemplateRenderer templateRenderer)`
- `advisors(Advisor… advisor)`、`advisors(List<Advisor> advisors)`
- `advisors(Consumer<AdvisorSpec> advisorSpecConsumer)`

![chat client options merging](/spring-ai/chat-client-options-merging.png)

## 变更 ChatClient {#_mutating_the_chatclient}

你可以使用 `mutate()` 方法从现有的客户端或请求规范中复制设置来创建新的 `ChatClient`（或 `ChatClientRequestSpec`）：

- 在 `ChatClient` 上：`Builder mutate()` 返回使用该客户端默认设置初始化的 `ChatClient.Builder`。
- 在 `ChatClientRequestSpec` 上：`Builder mutate()` 返回使用该请求当前设置初始化的 `ChatClient.Builder`。

这对于创建派生客户端或派生请求而无需重新定义所有选项非常有用。

## Advisor {#_advisors}

[Advisor API](./advisors.md) 提供了一种灵活且强大的方式来拦截、修改和增强 Spring 应用程序中 AI 驱动的交互。

使用用户文本调用 AI 模型时的常见模式是使用上下文数据追加或扩充 Prompt。

此上下文数据可以有不同的类型。常见类型包括：

- ***你自己的数据***：这是 AI 模型尚未经过训练的数据。
  即使模型看到过类似的数据，附加的上下文数据在生成响应时也具有优先权。
- ***对话历史记录***：聊天模型的 API 是无状态的。
  如果你告诉 AI 模型你的名字，它在随后的交互中不会记住它。
  必须随每个请求发送对话历史记录，以确保在生成响应时考虑之前的交互。

### ChatClient 中的 Advisor 配置 {#_advisor_configuration_in_chatclient}

ChatClient Fluent API 提供了一个用于配置 Advisor 的 `AdvisorSpec` 接口。
该接口提供了添加参数、一次设置多个参数以及向链中添加一个或多个 Advisor 的方法。

```java
interface AdvisorSpec {
    AdvisorSpec param(String k, Object v);
    AdvisorSpec params(Map<String, Object> p);
    AdvisorSpec advisors(Advisor... advisors);
    AdvisorSpec advisors(List<Advisor> advisors);
}
```

::: warning
将 Advisor 添加到链中的顺序至关重要，因为它决定了它们的执行顺序。
每个 Advisor 都会以某种方式修改 Prompt 或上下文，并且一个 Advisor 所做的更改会传递给链中的下一个 Advisor。
:::

```java
ChatClient.builder(chatModel)
    .build()
    .prompt()
    .advisors(a -> a
        .advisors(
            MessageChatMemoryAdvisor.builder(chatMemory).build(),
            QuestionAnswerAdvisor.builder(vectorStore).build()
        )
        .param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .user(userText)
    .call()
    .content();
```

在此配置中，`MessageChatMemoryAdvisor` 将首先执行，将对话历史记录添加到 Prompt 中。
然后，`QuestionAnswerAdvisor` 将根据用户的问题和添加的对话历史记录执行搜索，从而有可能提供更相关的结果。

::: info
在使用记忆 Advisor 的每次调用中，必须通过 `.param()` 提供 `MemoryAdvisor.CONVERSATION_ID`。如果省略它，将在运行时抛出 `IllegalArgumentException`。
:::

[了解 Question Answer Advisor](./retrieval-augmented-generation.md#_questionansweradvisor)

### 检索增强生成 (RAG) {#_retrieval_augmented_generation}

请参阅[检索增强生成](./retrieval-augmented-generation.md)指南。

### 日志记录 {#_logging}

`SimpleLoggerAdvisor` 是一个用于记录 `ChatClient` 的 `request` 和 `response` 数据的 Advisor。
这对于调试和监控 AI 交互非常有用。

::: tip
Spring AI 支持针对 LLM 和向量存储交互的可观测性。
有关更多信息，请参阅[可观测性](../observability/index.md)指南。
:::

要启用日志记录，请在创建 ChatClient 时将 `SimpleLoggerAdvisor` 添加到 Advisor 链中。
建议将其添加到链的末尾：

```java
ChatResponse response = ChatClient.create(chatModel).prompt()
        .advisors(new SimpleLoggerAdvisor())
        .user("Tell me a joke?")
        .call()
        .chatResponse();
```

要查看日志，请将该 Advisor 包的日志级别设置为 `DEBUG`：

```text
logging.level.org.springframework.ai.chat.client.advisor=DEBUG
```

将此添加到你的 `application.properties` 或 `application.yaml` 文件中。

你可以通过使用以下构造函数来自定义记录来自 `AdvisedRequest` 和 `ChatResponse` 的哪些数据：

```java
SimpleLoggerAdvisor(
    Function<ChatClientRequest, String> requestToString,
    Function<ChatResponse, String> responseToString,
    int order
)
```

用法示例：

```java
SimpleLoggerAdvisor customLogger = new SimpleLoggerAdvisor(
    request -> "Custom request: " + request.prompt().getUserMessage(),
    response -> "Custom response: " + response.getResult(),
    0
);
```

这使你能够根据具体需求定制记录的信息。

::: tip
在生产环境中记录敏感信息时请务必谨慎。
:::

### 工具调用 {#_tool_calling}

`ChatClient` 始终会在 Advisor 链中自动注册一个 `ToolCallingAdvisor`，除非显式禁用了自动注册（见下文）。
这样可以确保由另一个 Advisor 在运行时动态注入的工具得到正确处理，即使在调用中没有配置静态工具也是如此。

```java
String response = ChatClient.builder(chatModel)
    .build()
    .prompt("What day is tomorrow?")
    .tools(new DateTimeTools())   // ToolCallingAdvisor 会被自动注册
    .call()
    .content();
```

`ToolCallingAdvisor` 默认注册在 `Ordered.HIGHEST_PRECEDENCE + 300` 位置。

#### 禁用自动注册 {#_disabling_auto_registration}

##### 全局禁用（所有调用） {#_globally_all_calls}

设置 `spring.ai.chat.client.tool-calling.enabled=false` 以针对通过自动配置的 `ChatClient` 发起的每次调用禁用自动注册：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

当设置此属性后，工具仍将作为定义发送给 AI 模型，但响应中的工具调用将不会自动执行。
使用[用户控制的工具执行](./tools.md#user-controlled-tool-execution)来自行驱动该循环。

##### 单次调用禁用 {#_per_call}

你可以使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 针对单次调用禁用自动注册：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

或者，你可以提供自己的 `ToolCallingAdvisor`（或实现 `ToolAdvisor` 的任何其他 Advisor）——在这种情况下，自动注册将被自动抑制，因为链中已经包含了一个 `ToolAdvisor`。

你可以通过 `.advisors()` 传入自定义 Advisor：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(customAdvisor)    // 自动注册被抑制
    .call()
    .content();
```

#### 自定义默认 ToolCallingAdvisor {#_customizing_the_default_toolcallingadvisor}

`spring.ai.chat.client.tool-calling.*` 属性用于控制自动配置的 `ToolCallingAdvisor`：

| 属性 | 默认值 | 说明 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.enabled` | `true` | 设置为 `false` 可对所有调用禁用 `ToolCallingAdvisor` 自动注册。工具仍会发送给模型，但工具调用不会自动执行。 |
| `spring.ai.chat.client.tool-calling.advisor-order` | `Ordered.HIGHEST_PRECEDENCE + 300` | 自动注册的 `ToolCallingAdvisor` 在 Advisor 链中的位置。 |

##### Spring Boot：Advisor 顺序属性 {#_spring_boot_advisor_order_property}

调整自动注册 Advisor 最简单的方法是通过 `spring.ai.chat.client.tool-calling.advisor-order` 属性。
它控制将 `ToolCallingAdvisor` 插入到 Advisor 链中的哪个位置：

```properties
spring.ai.chat.client.tool-calling.advisor-order=0
```

该值必须低于应在工具调用循环*内部*运行的任何 Advisor 的 order（即在每次迭代中重复执行），且高于应在其*外部*运行的任何 Advisor（即每次用户请求仅执行一次）。
默认值为 `ToolCallingAdvisor.DEFAULT_ORDER`。

##### Spring Boot：用户控制的工具执行 {#_spring_boot_user_controlled_tool_execution}

若要观察工具调用循环的每次迭代（例如将中间分块转发给 UI），请针对单次调用禁用自动注册的 Advisor，并使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 自行驱动循环。
有关完整示例，请参阅[用户控制的工具执行 — 结合 ChatClient](./tools.md#user-controlled-tool-execution)。

##### Spring Boot：自定义 `ToolCallingAdvisor.Builder` bean {#_spring_boot_custom_toolcallingadvisor_builder_bean}

对于更深度的自定义（例如提供自定义的 `ToolCallingManager`），请声明一个 `ToolCallingAdvisor.Builder<?>` bean。
Spring Boot 在自动配置的 bean 上使用了 `@ConditionalOnMissingBean`，这意味着你的 bean 将优先使用：

```java
@Bean
ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager myToolCallingManager) {
    return ToolCallingAdvisor.builder()
        .toolCallingManager(myToolCallingManager)
        .advisorOrder(Ordered.LOWEST_PRECEDENCE);
}
```

然后，`ChatClient.Builder` bean 会自动装配此自定义 builder。

##### 不使用 Spring Boot {#_without_spring_boot}

如果不使用 Spring Boot 自动配置，请将预先配置的 `ToolCallingAdvisor.Builder` 直接传递给 `ChatClient.builder()`：

```java
ToolCallingManager customManager = ToolCallingManager.builder()
    // 自定义解析器、异常处理器等
    .build();

ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(customManager))
    .build();

// 注册了工具的每个 prompt 都将在自动注册的 advisor 中使用 customManager
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .call()
    .content();
```

#### ToolAdvisor 标记接口 {#_tooladvisor_marker_interface}

`ToolAdvisor` 是一个标记接口，用于向 `ChatClient` 提示 Advisor 链已经处理了工具执行。在自定义 Advisor 上实现此接口可防止自动注册第二个 `ToolCallingAdvisor`。

有关更多详细信息，请参阅[扩展循环：自定义 ToolAdvisor](./tools.md#extending-the-loop)。

## 聊天记忆 {#_chat_memory}

::: info
自 2.1.0 起，`MessageChatMemoryAdvisor` 和 `ChatMemory` API 已被弃用，并计划在 3.0.0 中移除，推荐使用[会话记忆](./session.md)；请参阅[迁移到会话记忆](./chat-memory.md#chat-memory-migration)。
:::

接口 `ChatMemory` 表示聊天对话记忆的存储机制。
它提供了向对话中添加消息、从对话中检索消息以及清除对话历史记录的方法。

目前有一个内置实现：`MessageWindowChatMemory`。

`MessageWindowChatMemory` 是一种聊天记忆实现，它维护一个最大大小（默认：20 条消息）的消息窗口。
当消息数量超过此限制时，较旧的消息将被收回，但系统消息会保留。
如果添加了新的系统消息，则所有先前的系统消息都会从记忆中移除。
这可确保对话始终可以使用最新的上下文，同时将内存使用限制在一定范围内。

`MessageWindowChatMemory` 由 `ChatMemoryRepository` 抽象支持，后者为聊天对话记忆提供存储实现。
目前有几种可用的实现，包括 `InMemoryChatMemoryRepository`、`JdbcChatMemoryRepository`、`CassandraChatMemoryRepository`、`Neo4jChatMemoryRepository`、`MongoChatMemoryRepository` 和 `RedisChatMemoryRepository`。

::: warning
所有记忆 Advisor 都**必需**设置 `MemoryAdvisor.CONVERSATION_ID` 参数。必须在每次调用中通过 `.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))` 提供它。如果省略该参数，将抛出 `IllegalArgumentException`。系统没有默认的会话 ID。
:::

有关更多详细信息和使用示例，请参阅[聊天记忆](./chat-memory.md)文档。

### MemoryAdvisor 标记接口 {#_memoryadvisor_marker_interface}

`MemoryAdvisor` 是由 `BaseChatMemoryAdvisor` 扩展的标记接口。
`DefaultChatClient` 在自动注册逻辑中使用此标记来检测下游记忆 Advisor。

未继承 `BaseChatMemoryAdvisor` 但应参与此检测的自定义记忆 Advisor 应该实现 `MemoryAdvisor`。

## 实现说明 {#_implementation_notes}

在 `ChatClient` 中结合使用命令式和响应式编程模型是该 API 的一个独特之处。
通常，应用程序要么是响应式的，要么是命令式的，而不会兼而有之。

- 自定义 Model 实现的 HTTP 客户端交互时，必须同时配置 RestClient 和 WebClient。
- 仅通过响应式技术栈支持流式传输。
  因此，命令式应用程序必须包含响应式技术栈（例如 spring-boot-starter-webflux）。
- 仅通过 Servlet 技术栈支持非流式调用。
  因此，响应式应用程序必须包含 Servlet 技术栈（例如 spring-boot-starter-web），并预期部分调用是阻塞的。
- 工具调用是命令式的，会导致阻塞工作流。
  这也导致了部分/中断的 Micrometer 观测（例如，ChatClient 的 span 与工具调用的 span 未连接，前者因此保持未完成状态）。
- 内置的 Advisor 对标准调用执行阻塞操作，对流式调用执行非阻塞操作。
  用于 Advisor 流式调用的 Reactor Scheduler 可以通过每个 Advisor 类上的 Builder 进行配置。