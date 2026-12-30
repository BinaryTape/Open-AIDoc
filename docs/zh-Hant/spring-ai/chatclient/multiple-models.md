# 使用多個聊天模型 (Chat Models)

在單一應用程式中，您可能會遇到需要使用多個聊天模型的幾種情境：

- 針對不同類型的任務使用不同的模型（例如：使用強大的模型處理複雜推理，並使用更快、更便宜的模型處理較簡單的任務）
- 當某個模型服務無法使用時，實作備援機制
- 針對不同的模型或設定進行 A/B 測試
- 根據使用者的偏好提供模型選項
- 結合專用模型（一個用於程式碼產生，另一個用於創意內容等）

預設情況下，Spring AI 會自動配置一個 `ChatClient.Builder` bean。
然而，您可能需要在應用程式中使用多個聊天模型。
以下是如何處理這種情境的方法：

## 單一模型類型搭配多個 ChatClient {#_multiple_chatclients_with_a_single_model_type}

本節涵蓋常見的使用案例：您需要建立多個 ChatClient 執行個體，它們底層使用相同的模型類型，但採用不同的設定。
您可以使用自動配置的 `ChatClient.Builder`，因為它的作用域為 prototype，這意味著每個注入點都會建立一個新的執行個體：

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

## 適用於不同模型類型的 ChatClient {#_chatclients_for_different_model_types}

在使用多個 AI 模型時，您可能會想透過 `ChatClient.create(chatModel)` 或 `ChatClient.builder(chatModel)` 來定義個別的 `ChatClient` bean。
然而，這樣做會繞過自動配置的 `ChatClient.Builder`，意味著可觀測性 (observability) 與 `ChatClientBuilderCustomizer` bean 都會被忽略。

為了保留可觀測性與自訂器 (customizer)，您應該注入 `ChatClientBuilderConfigurer` 來建立自訂 builder。
`ChatClientBuilderConfigurer` 會套用所有已註冊的 `ChatClientBuilderCustomizer` bean 並設定好可觀測性，鏡像還原了自動設定內部所執行的動作。

當應用程式上下文中存在多個 `ChatModel` bean 時，Spring 無法毫無歧義地解析自動配置的 `ChatClient.Builder` bean 的 `ChatModel` 相依性。
為了解決這個問題，您可以將其中一個 `ChatClient` bean 標記為 `@Primary`。
若您是手動定義它們，可能也需要將其中一個 `ChatModel` bean 標記為 `@Primary`；或者，定義您自己的 `ChatClient.Builder` bean 來覆寫自動配置的 bean。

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

接著，您可以使用 `@Qualifier` 註解將這些 bean 注入到應用程式組件中：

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

            // 選擇模型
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

            // 使用所選的 chat client
            System.out.print("\nEnter your question: ");
            String input = scanner.nextLine();
            String response = chat.prompt(input).call().content();
            System.out.println("ASSISTANT: " + response);

            scanner.close();
        };
    }
}
```

## 多個相容 OpenAI 的 API 端點 {#_multiple_openai_compatible_api_endpoints}

您可以使用其 builder 建立多個 `OpenAiChatModel` 執行個體，以連線到不同的 OpenAI 相容 API。
當您需要使用多個供應商時，這特別有用。

```java

@Service
public class MultiModelService {

    private static final Logger logger = LoggerFactory.getLogger(MultiModelService.class);

    public void multiClientFlow() {
        try {
            // 用於 Groq 的 OpenAiChatModel
            OpenAiChatModel groqModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.groq.com/openai/v1")
                    .apiKey(System.getenv("GROQ_API_KEY"))
                    .model("openai/gpt-oss-120b")
                    .build())
                .build();

            // 用於 OpenAI 的 OpenAiChatModel
            OpenAiChatModel openAiModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.openai.com/v1")
                    .apiKey(System.getenv("OPENAI_API_KEY"))
                    .model("gpt-5.4-mini")
                    .build())
                .build();

            // 給兩個模型的簡單 prompt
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