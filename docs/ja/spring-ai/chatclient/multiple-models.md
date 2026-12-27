# 複数のチャットモデルの利用

単一のアプリケーション内で複数のチャットモデルを扱う必要があるシナリオには、以下のようなものがあります。

- 異なる種類のタスクに対して異なるモデルを使用する（例: 複雑な推論には高性能なモデルを使用し、単純なタスクにはより高速で安価なモデルを使用する）
- 特定のモデルサービスが利用できない場合のフォールバックメカニズムを実装する
- 異なるモデルや構成のA/Bテストを実施する
- ユーザーの好みに応じてモデルの選択肢を提供する
- 特化型モデルを組み合わせる（コード生成用モデル、クリエイティブコンテンツ用モデルなど）

デフォルトでは、Spring AIは単一の `ChatClient.Builder` Beanを自動構成します。
しかし、アプリケーション内で複数のチャットモデルを扱う必要がある場合もあります。
このシナリオに対応する方法は以下のとおりです。

## 単一モデルタイプでの複数ChatClientの利用 {#_multiple_chatclients_with_a_single_model_type}

このセクションでは、すべて同じ基盤モデルタイプを使用しつつ、異なる構成を持つ複数の `ChatClient` インスタンスを作成する必要がある一般的なユースケースについて説明します。
自動構成される `ChatClient.Builder` はプロトタイプスコープ（prototype-scoped）であるため、インジェクションポイントごとに新しいインスタンスが作成されます。これを利用できます。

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

## 異なるモデルタイプ向けのChatClient {#_chatclients_for_different_model_types}

複数のAIモデルを扱う場合、`ChatClient.create(chatModel)` や `ChatClient.builder(chatModel)` を使用して個別の `ChatClient` Beanを定義したくなるかもしれません。
しかし、この方法をとると自動構成された `ChatClient.Builder` がバイパスされるため、可観測性（observability）や `ChatClientBuilderCustomizer` Beanが無視されてしまいます。

可観測性とカスタマイザーを維持するには、`ChatClientBuilderConfigurer` を注入してカスタムビルダーを作成する必要があります。
`ChatClientBuilderConfigurer` は、登録されているすべての `ChatClientBuilderCustomizer` Beanを適用し、可観測性をセットアップします。これは、自動構成が内部で行う処理と同様です。

アプリケーションコンテキストに複数の `ChatModel` Beanが存在する場合、Springは曖昧さを排除して自動構成された `ChatClient.Builder` Beanの `ChatModel` 依存関係を解決することができません。
これを解決するには、いずれか1つの `ChatClient` Beanに `@Primary` のマークを付けます。
また、手動で定義している場合はいずれか1つの `ChatModel` Beanに `@Primary` のマークを付けるか、あるいは独自の `ChatClient.Builder` Beanを定義して自動構成されたものをオーバーライドすることもできます。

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

その後、`@Qualifier` アノテーションを使用して、これらのBeanをアプリケーションコンポーネントに注入できます。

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

            // モデルの選択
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

            // 選択したチャットクライアントを使用
            System.out.print("\nEnter your question: ");
            String input = scanner.nextLine();
            String response = chat.prompt(input).call().content();
            System.out.println("ASSISTANT: " + response);

            scanner.close();
        };
    }
}
```

## 複数のOpenAI互換APIエンドポイント {#_multiple_openai_compatible_api_endpoints}

ビルダーを使用して複数の `OpenAiChatModel` インスタンスを作成し、異なるOpenAI互換APIに接続することができます。
これは、複数のプロバイダーを扱う必要がある場合に特に便利です。

```java

@Service
public class MultiModelService {

    private static final Logger logger = LoggerFactory.getLogger(MultiModelService.class);

    public void multiClientFlow() {
        try {
            // Groq用のOpenAiChatModel
            OpenAiChatModel groqModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.groq.com/openai/v1")
                    .apiKey(System.getenv("GROQ_API_KEY"))
                    .model("openai/gpt-oss-120b")
                    .build())
                .build();

            // OpenAI用のOpenAiChatModel
            OpenAiChatModel openAiModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.openai.com/v1")
                    .apiKey(System.getenv("OPENAI_API_KEY"))
                    .model("gpt-5.4-mini")
                    .build())
                .build();

            // 両モデル共通のシンプルなプロンプト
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