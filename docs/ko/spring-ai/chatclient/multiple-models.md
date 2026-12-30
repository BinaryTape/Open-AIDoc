# 여러 챗 모델 다루기

단일 애플리케이션에서 여러 챗 모델을 다루어야 하는 시나리오는 다음과 같이 다양합니다.

- 다양한 작업 유형에 맞춰 서로 다른 모델 사용 (예: 복잡한 추론에는 강력한 모델을, 단순한 작업에는 더 빠르고 저렴한 모델 사용)
- 특정 모델 서비스를 사용할 수 없을 때 대체(fallback) 메커니즘 구현
- 서로 다른 모델이나 구성에 대한 A/B 테스팅 수행
- 사용자 취향에 따라 모델을 선택할 수 있는 옵션 제공
- 특화된 모델 결합 (예: 코드 생성용 모델, 창의적 콘텐츠 생성용 모델 등)

기본적으로 Spring AI는 단일 `ChatClient.Builder` 빈(bean)을 자동 구성합니다.
하지만 애플리케이션에서 여러 챗 모델을 함께 다루어야 할 수도 있습니다.
이러한 시나리오를 처리하는 방법은 다음과 같습니다.

## 단일 모델 타입으로 여러 ChatClient 사용하기 {#_multiple_chatclients_with_a_single_model_type}

이 섹션에서는 동일한 기본 모델 타입을 사용하지만 구성이 서로 다른 여러 ChatClient 인스턴스를 생성해야 하는 일반적인 사용 사례를 다룹니다.
자동 구성된 `ChatClient.Builder`는 프로토타입 스코프(prototype-scoped)이므로 각 주입 지점마다 새 인스턴스가 생성되므로 그대로 활용할 수 있습니다.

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

## 서로 다른 모델 타입을 위한 ChatClient {#_chatclients_for_different_model_types}

여러 AI 모델을 다룰 때 `ChatClient.create(chatModel)`이나 `ChatClient.builder(chatModel)`을 사용하여 별도의 `ChatClient` 빈을 정의하고 싶을 수 있습니다.
그러나 이렇게 하면 자동 구성된 `ChatClient.Builder`를 우회하게 되므로 관찰 가능성(observability) 설정 및 `ChatClientBuilderCustomizer` 빈이 무시됩니다.

관찰 가능성과 커스터마이저를 유지하려면 `ChatClientBuilderConfigurer`를 주입받아 커스텀 빌더를 생성해야 합니다.
`ChatClientBuilderConfigurer`는 등록된 모든 `ChatClientBuilderCustomizer` 빈을 적용하고 관찰 가능성을 연결하여, 자동 구성이 내부적으로 수행하는 작업을 그대로 반영합니다.

애플리케이션 컨텍스트에 여러 개의 `ChatModel` 빈이 존재하는 경우, Spring은 모호함 없이 자동 구성된 `ChatClient.Builder` 빈의 `ChatModel` 의존성을 해결할 수 없습니다.
이를 해결하려면 `ChatClient` 빈 중 하나를 `@Primary`로 지정할 수 있습니다.
빈을 수동으로 정의하는 경우 `ChatModel` 빈 중 하나를 `@Primary`로 지정해야 할 수도 있으며, 또는 직접 `ChatClient.Builder` 빈을 정의하여 자동 구성된 빈을 재정의(override)할 수도 있습니다.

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

그런 다음 `@Qualifier` 애너테이션을 사용하여 애플리케이션 컴포넌트에 이러한 빈들을 주입할 수 있습니다.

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

            // Model selection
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

            // Use the selected chat client
            System.out.print("\nEnter your question: ");
            String input = scanner.nextLine();
            String response = chat.prompt(input).call().content();
            System.out.println("ASSISTANT: " + response);

            scanner.close();
        };
    }
}
```

## 여러 OpenAI 호환 API 엔드포인트 다루기 {#_multiple_openai_compatible_api_endpoints}

빌더를 사용하여 서로 다른 OpenAI 호환 API에 연결하는 여러 개의 `OpenAiChatModel` 인스턴스를 생성할 수 있습니다.
이는 여러 제공자(provider)와 함께 작업해야 할 때 특히 유용합니다.

```java

@Service
public class MultiModelService {

    private static final Logger logger = LoggerFactory.getLogger(MultiModelService.class);

    public void multiClientFlow() {
        try {
            // An OpenAiChatModel for Groq
            OpenAiChatModel groqModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.groq.com/openai/v1")
                    .apiKey(System.getenv("GROQ_API_KEY"))
                    .model("openai/gpt-oss-120b")
                    .build())
                .build();

            // An OpenAiChatModel for OpenAI
            OpenAiChatModel openAiModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.openai.com/v1")
                    .apiKey(System.getenv("OPENAI_API_KEY"))
                    .model("gpt-5.4-mini")
                    .build())
                .build();

            // Simple prompt for both models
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