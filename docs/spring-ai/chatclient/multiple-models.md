# 使用多个聊天模型

在单个应用程序中，可能会有多种需要使用多个聊天模型的场景：

- 针对不同类型的任务使用不同的模型（例如，使用功能强大的模型进行复杂推理，使用速度更快、成本更低的模型处理简单任务）
- 当某个模型服务不可用时实现回退机制
- 对不同的模型或配置进行 A/B 测试
- 根据用户的偏好为他们提供模型选择
- 组合使用专用模型（一个用于代码生成，另一个用于创意内容等）

默认情况下，Spring AI 会自动配置单个 `ChatClient.Builder` Bean。
但是，你可能需要在应用程序中使用多个聊天模型。
以下是处理这种场景的方法：

## 单一模型类型的多个 ChatClient {#_multiple_chatclients_with_a_single_model_type}

本节介绍一个常见的用例：需要创建多个 `ChatClient` 实例，它们都使用相同的底层模型类型，但具有不同的配置。
你可以使用自动配置的 `ChatClient.Builder`，因为它是 prototype（原型）作用域的，这意味着会为每个注入点创建一个新实例：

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

## 不同模型类型的 ChatClient {#_chatclients_for_different_model_types}

当使用多个 AI 模型时，你可能会倾向于通过使用 `ChatClient.create(chatModel)` 或 `ChatClient.builder(chatModel)` 来定义单独的 `ChatClient` Bean。
但是，这样做会绕过自动配置的 `ChatClient.Builder`，这意味着可观测性（observability）和 `ChatClientBuilderCustomizer` Bean 将被忽略。

为了保留可观测性和定制器，你应该注入 `ChatClientBuilderConfigurer` 来创建自定义 Builder。
`ChatClientBuilderConfigurer` 会应用所有已注册的 `ChatClientBuilderCustomizer` Bean 并装配可观测性，镜像复现了自动配置在内部执行的操作。

当应用程序上下文中存在多个 `ChatModel` Bean 时，Spring 无法明确解析自动配置的 `ChatClient.Builder` Bean 所需的 `ChatModel` 依赖项。
要解决此问题，可以将其中一个 `ChatClient` Bean 标记为 `@Primary`。
如果你是手动定义它们，可能还需要将其中一个 `ChatModel` Bean 标记为 `@Primary`；或者，也可以定义自己的 `ChatClient.Builder` Bean 来覆盖自动配置的 Bean。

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

然后，你可以使用 `@Qualifier` 注解将这些 Bean 注入到你的应用程序组件中：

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

## 多个兼容 OpenAI 的 API 端点 {#_multiple_openai_compatible_api_endpoints}

你可以使用其 Builder 创建多个 `OpenAiChatModel` 实例，以连接到不同的兼容 OpenAI 的 API。
当你需要与多个提供商协同工作时，这尤其有用。

```java

@Service
public class MultiModelService {

    private static final Logger logger = LoggerFactory.getLogger(MultiModelService.class);

    public void multiClientFlow() {
        try {
            // 用于 Groq 的 OpenAiChatModel
            OpenAiChatModel groqModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.groq.com/openai/v1")
                    .apiKey(System.getenv("GROQ_API_KEY"))
                    .model("openai/gpt-oss-120b")
                    .build())
                .build();

            // 用于 OpenAI 的 OpenAiChatModel
            OpenAiChatModel openAiModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.openai.com/v1")
                    .apiKey(System.getenv("OPENAI_API_KEY"))
                    .model("gpt-5.4-mini")
                    .build())
                .build();

            // 适用于两个模型的简单提示词
            String prompt = "What is the capital of France?";

            String groqResponse = ChatClient.builder(groqModel).build().prompt(prompt).call().content();
            String openAiResponse = ChatClient.builder(openAiModel).build().prompt(prompt).call().content();

            logger.info("Groq response: {}", groqResponse);
            logger.info("OpenAI response: {}", openAiResponse);
        }
        catch (Exception e) {
            logger.error("Error in multi-client flow", e);
        }
    }
}
```