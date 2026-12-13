# Chat Client API

`ChatClient` 提供了用於與 AI 模型進行通訊的 Fluent API。
它同時支援同步和串流（streaming）程式設計模型。

::: info
請參閱本文檔底部的[實作注意事項](./chatclient.md#_implementation_notes)，以了解有關在 `ChatClient` 中結合使用命令式（imperative）和響應式（reactive）程式設計模型的相關資訊。
:::

此 Fluent API 提供了用於建構 [Prompt](./prompt.md#_prompt) 各組成部分的方法，該 Prompt 會作為輸入傳遞給 AI 模型。
`Prompt` 包含引導 AI 模型輸出與行為的指示文字。從 API 的角度來看，Prompt 是由訊息集合所組成的。

AI 模型主要處理兩種類型的訊息：使用者訊息（user messages，來自使用者的直接輸入）以及系統訊息（system messages，由系統產生以引導對話）。

這些訊息通常包含占位符號，這些占位符號會在執行階段根據使用者輸入進行替換，以針對使用者輸入客製化 AI 模型的回答。

此外也可以指定 Prompt 選項，例如要使用的 AI 模型名稱，以及控制生成輸出隨機性或創造力的溫度（temperature）設定。

## 建立 ChatClient {#_creating_a_chatclient}

`ChatClient` 是使用 `ChatClient.Builder` 物件建立的。
你可以為任何 [ChatModel](./chatmodel.md) 的 Spring Boot 自動配置取得自動配置的 `ChatClient.Builder` 執行個體，也可以透過程式碼手動建立一個。

### 使用自動配置的 ChatClient.Builder {#_using_an_autoconfigured_chatclient_builder}

在最簡單的使用案例中，Spring AI 提供了 Spring Boot 自動配置，建立一個 prototype 範圍的 `ChatClient.Builder` Bean 供你注入到類別中。
以下是一個取得簡單使用者請求的 `String` 回應的簡單範例：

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

在這個簡單範例中，使用者輸入設定了使用者訊息的內容。
`call()` 方法向 AI 模型發送請求，而 `content()` 方法則將 AI 模型的回答以 `String` 形式傳回。

### 使用多個聊天模型 {#_working_with_multiple_chat_models}

在單一應用程式中，有幾種情境可能需要使用多個聊天模型：

- 針對不同類型的任務使用不同的模型（例如：使用強大的模型進行複雜推理，並使用更快、更便宜的模型處理較簡單的任務）
- 當某個模型服務無法使用時實作備援（fallback）機制
- 針對不同模型或配置進行 A/B 測試
- 根據使用者的偏好為其提供模型的選擇
- 結合專門的模型（一個用於程式碼產生，另一個用於創意內容等）

預設情況下，Spring AI 會自動配置單一 `ChatClient.Builder` Bean。
然而，你可能需要在應用程式中使用多個聊天模型。
以下是處理此情境的方法：

#### 單一模型類型搭配多個 ChatClient {#_multiple_chatclients_with_a_single_model_type}

本節涵蓋常見的使用案例：你需要建立多個 ChatClient 執行個體，它們全部使用相同的底層模型類型，但具有不同的配置。
你可以使用自動配置的 `ChatClient.Builder`，因為它是 prototype 範圍的，這表示每次注入時都會建立一個新的執行個體：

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

#### 不同模型類型的 ChatClient {#_chatclients_for_different_model_types}

當使用多個 AI 模型時，你可能會想透過 `ChatClient.create(chatModel)` 或 `ChatClient.builder(chatModel)` 來定義獨立的 `ChatClient` Bean。
然而，這樣做會繞過自動配置的 `ChatClient.Builder`，意味著可觀測性（observability）和 `ChatClientBuilderCustomizer` Bean 都將被忽略。

若要保留可觀測性和自訂器（customizer），你應該注入 `ChatClientBuilderConfigurer` 來建立自訂 builder。
`ChatClientBuilderConfigurer` 會套用所有已註冊的 `ChatClientBuilderCustomizer` Bean 並串接可觀測性，與自動配置在內部執行的操作相同。

當應用程式上下文中存在多個 `ChatModel` Bean 時，Spring 無法明確解析自動配置的 `ChatClient.Builder` Bean 的 `ChatModel` 相依性。
為了解決這個問題，你可以將其中一個 `ChatClient` Bean 標記為 `@Primary`。如果你是手動定義模型，可能也需要將其中一個 `ChatModel` Bean 標記為 `@Primary`，或者自行定義專屬的 `ChatClient.Builder` Bean 來覆寫自動配置的 Bean。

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

接著，你可以使用 `@Qualifier` 註解將這些 Bean 注入到應用程式組件中：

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

#### 多個與 OpenAI 相容的 API 端點 {#_multiple_openai_compatible_api_endpoints}

你可以使用其 builder 建立多個 `OpenAiChatModel` 執行個體，以連線到不同的 OpenAI 相容 API。
當你需要使用多個提供商時，這特別有用。

```java

@Service
public class MultiModelService {

    private static final Logger logger = LoggerFactory.getLogger(MultiModelService.class);

    public void multiClientFlow() {
        try {
            // Create a new OpenAiChatModel for Groq (Llama3)
            OpenAiChatModel groqModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.groq.com/openai/v1")
                    .apiKey(System.getenv("GROQ_API_KEY"))
                    .model("llama3-70b-8192")
                    .temperature(0.5)
                    .build())
                .build();

            // Create a new OpenAiChatModel for GPT-4
            OpenAiChatModel gpt4Model = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.openai.com")
                    .apiKey(System.getenv("OPENAI_API_KEY"))
                    .model("gpt-4")
                    .temperature(0.7)
                    .build())
                .build();

            // Simple prompt for both models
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

`ChatClient` Fluent API 允許你使用多載的 `prompt` 方法以三種不同的方式建立 prompt 來啟動 Fluent API：

- `prompt()`：此無引數方法可讓你開始使用 Fluent API，允許你建構使用者、系統和 prompt 的其他部分。
- `prompt(Prompt prompt)`：此方法接受一個 `Prompt` 引數，允許你傳入使用 Prompt 的非 Fluent API 所建立的 `Prompt` 執行個體。
- `prompt(String content)`：這是一個類似於前一個多載的便利方法。它接受使用者的文字內容。

## ChatClient 回應 {#_chatclient_responses}

`ChatClient` API 提供多種使用 Fluent API 格式化 AI 模型回應的方法。

### 傳回 ChatResponse {#_returning_a_chatresponse}

來自 AI 模型的回應是一個豐富的結構，由 `[ChatResponse](./chatmodel.md#ChatResponse)` 型別定義。
它包含有關回應是如何產生的元資料，並且還可以包含多個回應（稱為 [Generation](./chatmodel.md#Generation)），每個回應都有自己的元資料。
該元資料包含用於建立回應的權杖數量（token，每個 token 大約為 3/4 個單詞）。
這項資訊非常重要，因為託管的 AI 模型通常是根據每個請求所使用的 token 數量來計費的。

以下範例展示了在 `call()` 方法之後呼叫 `chatResponse()`，以傳回包含元資料的 `ChatResponse` 物件：

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();
```

#### 完成原因類別（Finish Reason Categories） {#finish-reason-categories}

每個 `Generation` 都會使用其提供商所使用的名稱回報模型停止的原因：`stop`、`end_turn`、`STOP`、`content_filter`、`refusal`、`SAFETY` 等。
`getFinishReason()` 會傳回該原始名稱。
`getFinishReasonCategory()` 則將其對應到對所有提供商皆通用的 `FinishReasonCategory`：

| 類別 | 意義 |
| --- | --- |
| `COMPLETED` | 模型已完成回答。 |
| `TRUNCATED` | 長度或 token 限制導致回答被截斷。 |
| `TOOL_CALL` | 模型要求呼叫工具。 |
| `FILTERED` | 安全篩選器停止了回答，或模型拒絕回答。 |
| `OTHER` | 提供商之間沒有共用意義的原因，或是 Spring AI 無法識別的原因。 |
| `UNSPECIFIED` | 提供商未給出原因。 |

類別可以在原始完成原因旁讀取：

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();

ChatGenerationMetadata metadata = chatResponse.getResult().getMetadata();
if (metadata.getFinishReasonCategory() == FinishReasonCategory.FILTERED) {
    // A safety filter stopped the answer, or the model refused to answer.
    String reason = metadata.getFinishReason();
}
```

`ChatResponse.hasFinishReasonCategory(…)` 可以判斷回應中的任何 generation 是否以某個類別結束。

每個聊天模型都會分類自己的完成原因，因為它了解其提供商名稱的意義，並能看到整個提供商的回應。
這也涵蓋了單憑完成原因無法辨識的停止情況：

- OpenAI 在自己的欄位中回報模型的拒絕，並帶有普通的 `stop`。
  此時 generation 為 `FILTERED`，而拒絕原因位於訊息的 `refusal` 元資料中。
- 當模型要求工具時，Gemini 和 Ollama 會回報普通的 stop。
  此時 generation 為 `TOOL_CALL`。

自訂的 `ChatModel` 會使用 `ChatGenerationMetadata.builder().finishReasonCategory(…)` 來設定類別。
對於未帶有類別的 generation，則會根據其常見名稱（例如 `stop`、`length` 和 `content_filter`）從原始完成原因推導出來。

在串流中，每個區塊（chunk）都會根據該區塊所包含的內容進行分類。
提供商分佈在多個區塊上的停止資訊（例如 OpenAI 的拒絕，或是 Gemini 呼叫工具後緊隨帶有完成原因的區塊），因此不會是最後一個區塊的類別，也不會是聚合回應的類別。

### 傳回實體（Entity） {#_returning_an_entity}

你通常會希望傳回一個從傳回的 `String` 對應而來的實體類別。
`entity()` 方法提供了這項功能。

例如，給定以下 Java record：

```java
record ActorFilms(String actor, List<String> movies) {}
```

你可以使用 `entity()` 方法輕鬆地將 AI 模型的輸出對應到此 record，如下所示：

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class);
```

還有一個帶有簽章 `entity(ParameterizedTypeReference<T> type)` 的多載 `entity` 方法，可讓你指定諸如泛型 List 之類的型別：

```java
List<ActorFilms> actorFilms = chatClient.prompt()
    .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorFilms>>() {});
```

#### 可靠性開關：EntityParamSpec {#_reliability_switches_entityparamspec}

所有的 `entity()` 多載都接受一個選用的 `Consumer<EntityParamSpec>`，用以啟用兩種獨立且可組合的行為：

- `validateSchema()` — 根據實體架構（schema）驗證 JSON 回應，並在失敗時自動夾帶錯誤回饋重試。
- `useProviderStructuredOutput()` — 將架構作為 API 層級的條件約束傳送給提供商，而非僅作為 prompt 文字。

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

有關這些開關、支援的提供商、限制以及底層轉換器 API 的完整詳細資訊，請參閱[結構化輸出](./structured-output.md)參考文檔。

#### 當安全篩選器停止回應時 {#_when_a_safety_filter_stops_the_response}

被安全篩選器停止的回應，或是模型拒絕回答的回應，通常是空的、被截斷的，或是以純文字表示的拒絕。
它並非所請求的實體，剖析它將會失敗，並拋出無法說明原因的錯誤。
當 `entity()` 轉換的 generation 以 `FILTERED` [類別](#finish-reason-categories)結束，且其文字為空或無法轉換時，`entity()` 會拋出 `ContentFilteredException`：

```java
try {
    ActorFilms actorFilms = chatClient.prompt()
        .user("Generate the filmography for a random actor.")
        .call()
        .entity(ActorFilms.class);
}
catch (ContentFilteredException ex) {
    String reason = ex.getFinishReason(); // as the provider named it, for example "content_filter"
    String text = ex.getText();           // what the provider returned, possibly empty
}
```

剖析錯誤（如果有的話）即為例外狀況的起因。
若被篩選的回應仍可成功轉換，則仍會作為實體傳回。

Guardrail advisor 的拒絕也會以相同方式回報，透過 `GuardrailRefusalException`（它是 `ContentFilteredException` 的子類別，請參閱 [Advisors](./advisors.md)）。

`responseEntity()` 遇到被篩選的回應時不會拋出例外。
它會傳回帶有 `null` 實體的回應，並且可以從回應中讀取完成原因。
`content()`、`chatResponse()` 和串流則會按提供商留下的原樣傳回回應。

### 串流回應 {#_streaming_responses}

`stream()` 方法可讓你取得非同步回應，如下所示：

```java

Flux<String> output = chatClient.prompt()
    .user("Tell me a joke")
    .stream()
    .content();
```

你也可以使用 `Flux<ChatResponse> chatResponse()` 方法來串流傳輸 `ChatResponse`。

未來我們將提供一個便利方法，允許你透過響應式的 `stream()` 方法傳回 Java 實體。
在此期間，你應使用[結構化輸出轉換器](./structured-output/converters.md)來明確轉換聚合後的回應，如下所示。
這同時也展示了在 Fluent API 中使用參數的方式，將在文檔後續章節中詳細討論。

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

## Prompt 範本 {#_prompt_templates}

`ChatClient` Fluent API 允許你將使用者和系統文字作為範本提供，其中包含在執行階段被替換的變數。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by {composer}")
            .param("composer", "John Williams"))
    .call()
    .content();
```

在內部，ChatClient 使用 `PromptTemplate` 類別來處理使用者和系統文字，並依賴給定的 `TemplateRenderer` 實作在執行階段將變數替換為提供的值。
預設情況下，Spring AI 使用 `StTemplateRenderer` 實作，該實作基於 Terence Parr 開發的開源 [StringTemplate](https://www.stringtemplate.org/) 引擎。

Spring AI 還為不需要範本處理的情況提供了 `NoOpTemplateRenderer`。

::: info
直接在 `ChatClient` 上配置的 `TemplateRenderer`（透過 `.templateRenderer()`）僅適用於直接在 `ChatClient` builder 鏈中定義的 prompt 內容（例如透過 `.user()`、`.system()`）。
它**不會**影響內部由 [Advisors](./retrieval-augmented-generation.md#_questionansweradvisor)（如 `QuestionAnswerAdvisor`）使用的範本，這些 Advisor 擁有自己的範本自訂機制（請參閱[自訂 Advisor 範本](./retrieval-augmented-generation.md#_custom_template)）。
:::

如果你希望使用不同的範本引擎，可以將 `TemplateRenderer` 介面的自訂實作直接提供給 ChatClient。你也可以繼續使用預設的 `StTemplateRenderer`，但採用自訂配置。

例如，預設情況下，範本變數由 `{}` 語法識別。
如果你計畫在 prompt 中包含 JSON，可能會想要使用不同的語法以避免與 JSON 語法發生衝突。例如，你可以使用 `<` 和 `>` 分隔符號。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by <composer>")
            .param("composer", "John Williams"))
    .templateRenderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .call()
    .content();
```

## call() 傳回值 {#_call_return_values}

在 `ChatClient` 上指定 `call()` 方法後，回應型別有幾種不同的選項：

- `String content()`：傳回回應的字串內容
- `ChatResponse chatResponse()`：傳回 `ChatResponse` 物件，該物件包含多個 generation 以及關於回應的元資料，例如用於建立回應的 token 數量。
- `ChatClientResponse chatClientResponse()`：傳回一個 `ChatClientResponse` 物件，該物件包含 `ChatResponse` 物件和 ChatClient 執行上下文，讓你存取在 advisor 執行期間使用的其他資料（例如在 RAG 流程中擷取的相關文件）。
- `entity()` 用於傳回 Java 型別

  - `entity(ParameterizedTypeReference<T> type)`：用於傳回實體型別的 `Collection`。
  - `entity(Class<T> type)`：用於傳回特定的實體型別。
  - `entity(StructuredOutputConverter<T> structuredOutputConverter)`：用於指定 `StructuredOutputConverter` 的執行個體，以將 `String` 轉換為實體型別。
  - `entity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`：同上，帶有選用的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。
  - `entity(Class<T> type, Consumer<EntityParamSpec> spec)`：同上，帶有選用的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。
  - `entity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`：同上，帶有選用的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。

- `responseEntity()` 用於同時傳回 `ChatResponse` 和 Java 型別。當你需要單次呼叫中同時存取完整的 AI 模型回應（包含元資料和 generation）以及結構化輸出實體時，這非常有用。

  - `responseEntity(Class<T> type)`：用於傳回包含完整 `ChatResponse` 物件和特定實體型別的 `ResponseEntity`。
  - `responseEntity(Class<T> type, Consumer<EntityParamSpec> spec)`：同上，帶有選用的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。
  - `responseEntity(ParameterizedTypeReference<T> type)`：用於傳回包含完整 `ChatResponse` 物件和實體型別 `Collection` 的 `ResponseEntity`。
  - `responseEntity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`：同上，帶有選用的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。
  - `responseEntity(StructuredOutputConverter<T> structuredOutputConverter)`：用於傳回包含完整 `ChatResponse` 物件和使用指定 `StructuredOutputConverter` 轉換後的實體的 `ResponseEntity`。
  - `responseEntity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`：同上，帶有選用的 [EntityParamSpec](./chatclient.md#_entityparamspec) 配置。

你也可以呼叫 `stream()` 方法來代替 `call()`。

::: info
呼叫 `call()` 方法實際上並不會觸發 AI 模型的執行。相反地，它只是指示 Spring AI 是使用同步呼叫還是串流呼叫。
實際的 AI 模型調用會在呼叫諸如 `content()`、`chatResponse()` 和 `responseEntity()` 等方法時發生。
:::

## stream() 傳回值 {#_stream_return_values}

在 `ChatClient` 上指定 `stream()` 方法後，回應型別有幾種選項：

- `Flux<String> content()`：傳回 AI 模型生成的字串 `Flux`。
- `Flux<ChatResponse> chatResponse()`：傳回 `ChatResponse` 物件的 `Flux`，其中包含有關回應的其他元資料。
- `Flux<ChatClientResponse> chatClientResponse()`：傳回 `ChatClientResponse` 物件的 `Flux`，該物件包含 `ChatResponse` 物件和 ChatClient 執行上下文，讓你存取在 advisor 執行期間使用的其他資料（例如在 RAG 流程中擷取的相關文件）。

## 訊息元資料（Message Metadata） {#_message_metadata}

ChatClient 支援將元資料新增至使用者訊息和系統訊息中。
元資料提供了有關訊息的額外上下文和資訊，可供 AI 模型或下游處理使用。

### 將元資料新增至使用者訊息 {#_adding_metadata_to_user_messages}

你可以使用 `metadata()` 方法將元資料新增至使用者訊息：

```java
// Adding individual metadata key-value pairs
String response = chatClient.prompt()
    .user(u -> u.text("What's the weather like?")
        .metadata("messageId", "msg-123")
        .metadata("userId", "user-456")
        .metadata("priority", "high"))
    .call()
    .content();

// Adding multiple metadata entries at once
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

### 將元資料新增至系統訊息 {#_adding_metadata_to_system_messages}

類似地，你也可以將元資料新增至系統訊息：

```java
// Adding metadata to system messages
String response = chatClient.prompt()
    .system(s -> s.text("You are a helpful assistant.")
        .metadata("version", "1.0")
        .metadata("model", "gpt-4"))
    .user("Tell me a joke")
    .call()
    .content();
```

### 預設元資料支援 {#_default_metadata_support}

你也可以在 ChatClient builder 層級配置預設元資料：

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

### 元資料驗證 {#_metadata_validation}

ChatClient 會驗證元資料以確保資料完整性：

- 元資料鍵（key）不能為 null 或空值
- 元資料值（value）不能為 null
- 當傳遞 Map 時，鍵和值都不能包含 null 元素

```java
// This will throw an IllegalArgumentException
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata(null, "value"))  // Invalid: null key
    .call()
    .content();

// This will also throw an IllegalArgumentException
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata("key", null))    // Invalid: null value
    .call()
    .content();
```

### 存取元資料 {#_accessing_metadata}

元資料包含在產生的 UserMessage 和 SystemMessage 物件中，可透過訊息的 `getMetadata()` 方法進行存取。
在 advisor 中處理訊息或檢查對話歷程記錄時，這特別有用。

## 使用預設值 {#_using_defaults}

在 `@Configuration` 類別中建立帶有預設系統文字的 `ChatClient` 可以簡化執行階段程式碼。
透過設定預設值，呼叫 `ChatClient` 時只需指定使用者文字即可，無需在執行階段程式碼路徑中為每個請求都設定系統文字。

### 預設系統文字 {#_default_system_text}

在以下範例中，我們將系統文字配置為一律以海盜的口吻回覆。
為了避免在執行階段程式碼中重複編寫系統文字，我們將在 `@Configuration` 類別中建立一個 `ChatClient` 執行個體。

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

以及一個用於調用它的 `@RestController`：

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

透過 curl 呼叫應用程式端點時，結果為：

```bash
❯ curl localhost:8080/ai/simple
{"completion":"Why did the pirate go to the comedy club? To hear some arrr-rated jokes! Arrr, matey!"}
```

### 帶有參數的預設系統文字 {#_default_system_text_with_parameters}

在以下範例中，我們將在系統文字中使用占位符號，以便在執行階段而非設計階段指定回答的語氣口吻。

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

透過 httpie 呼叫應用程式端點時，結果為：

```
http localhost:8080/ai voice=='Robert DeNiro'
{
    "completion": "You talkin' to me? Okay, here's a joke for ya: Why couldn't the bicycle stand up by itself? Because it was two tired! Classic, right?"
}
```

### 其他預設設定 {#_other_defaults}

在 `ChatClient.Builder` 層級，你可以指定預設的 prompt 配置：

- `defaultOptions(ChatOptions chatOptions)`：傳入在 `ChatOptions` 類別中定義的可攜式選項，或模型專屬選項（例如 `OpenAiChatOptions` 中的選項）。
  有關模型專屬 `ChatOptions` 實作的更多資訊，請參閱 JavaDocs。
- `defaultTools(Object… tools)`：註冊一個或多個適用於每個請求的預設工具。接受 `ToolCallback`、`ToolCallbackProvider` 或帶有 `@Tool` 註解方法的 POJO 之混合組合。
- `defaultToolContext(Map<String, Object> toolContext)`：為工具執行設定預設上下文。
- `defaultSystem(String text)`、`defaultSystem(Resource text)`、`defaultSystem(Consumer<PromptSystemSpec> systemSpecConsumer)`：這些方法可讓你定義預設系統文字。
- `defaultUser(String text)`、`defaultUser(Resource text)`、`defaultUser(Consumer<UserSpec> userSpecConsumer)`：這些方法可讓你定義使用者文字。
  `Consumer<UserSpec>` 允許你使用 Lambda 來指定使用者文字和任何預設參數。
- `defaultTemplateRenderer(TemplateRenderer templateRenderer)`：為 prompt 範本設定預設的 `TemplateRenderer`。
- `defaultAdvisors(Advisor… advisor)`、`defaultAdvisors(List<Advisor> advisors)`：Advisor 允許修改用於建立 `Prompt` 的資料。
  `QuestionAnswerAdvisor` 實作透過在 prompt 中附加與使用者文字相關的上下文資訊，實現了檢索增強生成（Retrieval Augmented Generation）模式。
- `defaultAdvisors(Consumer<AdvisorSpec> advisorSpecConsumer)`：此方法允許你定義一個 `Consumer`，使用 `AdvisorSpec` 配置多個 advisor。Advisor 可以修改用於建立最終 `Prompt` 的資料。
  `Consumer<AdvisorSpec>` 允許你指定 Lambda 來新增 advisor，例如支援檢索增強生成的 `QuestionAnswerAdvisor`，它會根據使用者文字在 prompt 後附加相關上下文資訊。

你可以使用對應的無 `default` 字首的方法在執行階段覆寫這些預設值：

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

## 變異 ChatClient（Mutating the ChatClient） {#_mutating_the_chatclient}

你可以使用 `mutate()` 方法從現有的執行個體複製設定來建立新的 `ChatClient`（或 `ChatClientRequestSpec`）：

- 在 `ChatClient` 上：`Builder mutate()` 傳回以該 client 的預設設定初始化的 `ChatClient.Builder`。
- 在 `ChatClientRequestSpec` 上：`Builder mutate()` 傳回以請求的目前設定初始化的 `ChatClient.Builder`。

這在建立衍生 client 或請求時非常有用，無需重新定義所有選項。

## Advisors {#_advisors}

[Advisors API](./advisors.md) 提供了一種彈性且強大的方式，可在 Spring 應用程式中攔截、修改和增強 AI 驅動的互動。

使用使用者文字呼叫 AI 模型時的常見模式是在 prompt 中附加或增強上下文資料。

此上下文資料可以有不同類型。常見類型包括：

- ***你自己的資料***：這是 AI 模型未經過訓練的資料。
  即使模型看過類似的資料，附加的上下文資料在產生回應時也會具有優先權。
- ***對話歷程記錄***：聊天模型的 API 是無狀態的。
  如果你告訴 AI 模型你的名字，它在後續互動中不會記得。
  對話歷程記錄必須隨每個請求一起傳送，以確保在產生回應時考慮先前的互動。

### ChatClient 中的 Advisor 配置 {#_advisor_configuration_in_chatclient}

ChatClient Fluent API 提供了一個用於配置 advisor 的 `AdvisorSpec` 介面。
該介面提供了新增參數、一次設定多個參數以及向鏈中新增一個或多個 advisor 的方法。

```java
interface AdvisorSpec {
    AdvisorSpec param(String k, Object v);
    AdvisorSpec params(Map<String, Object> p);
    AdvisorSpec advisors(Advisor... advisors);
    AdvisorSpec advisors(List<Advisor> advisors);
}
```

::: warning
Advisor 新增到鏈中的順序至關重要，因為它決定了它們的執行順序。
每個 advisor 都會以某種方式修改 prompt 或上下文，而一個 advisor 所做的變更會傳遞給鏈中的下一個 advisor。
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

在此配置中，`MessageChatMemoryAdvisor` 將首先執行，將對話歷程記錄新增至 prompt 中。
接著，`QuestionAnswerAdvisor` 將根據使用者的問題和新增的對話歷程記錄執行搜尋，從而可能提供更相關的結果。

::: info
在使用 memory advisor 的每個呼叫中，都必須透過 `.param()` 提供 `MemoryAdvisor.CONVERSATION_ID`。若省略它，將在執行階段拋出 `IllegalArgumentException`。
:::

[了解 Question Answer Advisor](./retrieval-augmented-generation.md#_questionansweradvisor)

### 檢索增強生成（Retrieval Augmented Generation） {#_retrieval_augmented_generation}

請參閱[檢索增強生成](./retrieval-augmented-generation.md)指南。

### 記錄（Logging） {#_logging}

`SimpleLoggerAdvisor` 是一個用於記錄 `ChatClient` 的 `request` 和 `response` 資料的 advisor。
這對於偵錯和監控你的 AI 互動非常有用。

::: tip
Spring AI 支援針對 LLM 和向量存儲庫（vector store）互動的可觀測性。
有關更多資訊，請參閱[可觀測性](../observability/index.md)指南。
:::

若要啟用日誌記錄，請在建立 ChatClient 時將 `SimpleLoggerAdvisor` 新增到 advisor 鏈中。
建議將其新增在鏈的尾端：

```java
ChatResponse response = ChatClient.create(chatModel).prompt()
        .advisors(new SimpleLoggerAdvisor())
        .user("Tell me a joke?")
        .call()
        .chatResponse();
```

若要查看日誌，請將 advisor 套件的日誌層級設定為 `DEBUG`：

```text
logging.level.org.springframework.ai.chat.client.advisor=DEBUG
```

將此設定新增到你的 `application.properties` 或 `application.yaml` 檔案中。

你可以使用以下建構函式來自訂要記錄來自 `AdvisedRequest` 和 `ChatResponse` 的哪些資料：

```java
SimpleLoggerAdvisor(
    Function<ChatClientRequest, String> requestToString,
    Function<ChatResponse, String> responseToString,
    int order
)
```

使用範例：

```java
SimpleLoggerAdvisor customLogger = new SimpleLoggerAdvisor(
    request -> "Custom request: " + request.prompt().getUserMessage(),
    response -> "Custom response: " + response.getResult(),
    0
);
```

這使你能夠根據具體需求調整記錄的資訊。

::: tip
在正式環境中記錄敏感資訊時請務必謹慎。
:::

### 工具呼叫（Tool Calling） {#_tool_calling}

除非明確停用自動註冊（見下文），否則 `ChatClient` 一律會在 advisor 鏈中自動註冊 `ToolCallingAdvisor`。
這確保了由另一個 advisor 在執行階段動態注入的工具能夠得到正確處理，即使呼叫時未配置靜態工具也是如此。

```java
String response = ChatClient.builder(chatModel)
    .build()
    .prompt("What day is tomorrow?")
    .tools(new DateTimeTools())   // ToolCallingAdvisor is auto-registered
    .call()
    .content();
```

`ToolCallingAdvisor` 預設註冊在 `Ordered.HIGHEST_PRECEDENCE + 300` 順序位置。

#### 停用自動註冊 {#_disabling_auto_registration}

##### 全域（所有呼叫） {#_globally_all_calls}

設定 `spring.ai.chat.client.tool-calling.enabled=false` 以針對自動配置的 `ChatClient` 所發起的每次呼叫停用自動註冊：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

設定此屬性後，工具仍會作為定義傳送給 AI 模型，但回應中的工具呼叫不會自動執行。
使用[使用者控制的工具執行](./tools.md#user-controlled-tool-execution)來自列控制循環。

##### 依呼叫（Per call） {#_per_call}

你可以使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 針對單次呼叫停用自動註冊：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

或者，你可以提供自己的 `ToolCallingAdvisor`（或任何其他實作 `ToolAdvisor` 的 advisor）——在這種情況下，自動註冊會自動被抑制，因為鏈中已經包含了一個 `ToolAdvisor`。

你可以透過 `.advisors()` 傳入自訂 advisor：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(customAdvisor)    // auto-registration suppressed
    .call()
    .content();
```

#### 自訂預設的 ToolCallingAdvisor {#_customizing_the_default_toolcallingadvisor}

`spring.ai.chat.client.tool-calling.*` 屬性控制自動配置的 `ToolCallingAdvisor`：

| 屬性 | 預設值 | 描述 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.enabled` | `true` | 設定為 `false` 以停用所有呼叫的 `ToolCallingAdvisor` 自動註冊。工具仍會發送給模型，但工具呼叫不會自動執行。 |
| `spring.ai.chat.client.tool-calling.advisor-order` | `Ordered.HIGHEST_PRECEDENCE + 300` | 自動註冊的 `ToolCallingAdvisor` 在 advisor 鏈中的位置。 |

##### Spring Boot：advisor 順序屬性 {#_spring_boot_advisor_order_property}

微調自動註冊 advisor 最簡單的方法是透過 `spring.ai.chat.client.tool-calling.advisor-order` 屬性。
它控制 `ToolCallingAdvisor` 插入到 advisor 鏈中的位置：

```properties
spring.ai.chat.client.tool-calling.advisor-order=0
```

該值必須低於任何應在工具呼叫循環*內部*執行的 advisor 順序（即每次迭代都重複執行），並且高於任何應在其*外部*執行的 advisor 順序（即每個使用者請求僅執行一次）。
預設值為 `ToolCallingAdvisor.DEFAULT_ORDER`。

##### Spring Boot：使用者控制的工具執行 {#_spring_boot_user_controlled_tool_execution}

若要觀察工具呼叫循環的每次迭代（例如將中繼區塊轉發給 UI），請在每次呼叫時停用自動註冊的 advisor，並使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 自行驅動循環。
完整範例請參閱[使用者控制的工具執行 — 搭配 ChatClient](./tools.md#user-controlled-tool-execution)。

##### Spring Boot：自訂 `ToolCallingAdvisor.Builder` Bean {#_spring_boot_custom_toolcallingadvisor_builder_bean}

若需進一步的自訂（例如提供自訂的 `ToolCallingManager`），請宣告一個 `ToolCallingAdvisor.Builder<?>` Bean。
由於 Spring Boot 在自動配置的 Bean 上使用了 `@ConditionalOnMissingBean`，這表示你的 Bean 將具有優先權：

```java
@Bean
ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager myToolCallingManager) {
    return ToolCallingAdvisor.builder()
        .toolCallingManager(myToolCallingManager)
        .advisorOrder(Ordered.LOWEST_PRECEDENCE);
}
```

隨後，`ChatClient.Builder` Bean 將自動裝配此自訂 builder。

##### 不使用 Spring Boot {#_without_spring_boot}

當不使用 Spring Boot 自動配置時，請直接將預先配置的 `ToolCallingAdvisor.Builder` 傳遞給 `ChatClient.builder()`：

```java
ToolCallingManager customManager = ToolCallingManager.builder()
    // custom resolver, exception processor, etc.
    .build();

ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(customManager))
    .build();

// Every prompt that registers tools will use customManager in the auto-registered advisor
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .call()
    .content();
```

#### ToolAdvisor 標記介面（Marker Interface） {#_tooladvisor_marker_interface}

`ToolAdvisor` 是一個標記介面，用於向 `ChatClient` 發出訊號，表示 advisor 鏈已經處理了工具執行。在自訂 advisor 上實作此介面可防止自動註冊第二個 `ToolCallingAdvisor`。

更多詳細資訊請參閱[擴展循環：自訂 ToolAdvisor](./tools.md#extending-the-loop)。

## 對話記憶體（Chat Memory） {#_chat_memory}

::: info
自 2.1.0 起，`MessageChatMemoryAdvisor` 和 `ChatMemory` API 已被棄用，並將在 3.0.0 中移除，改用[工作階段記憶體（session memory）](./session.md)；請參閱[遷移至 Session Memory](./chat-memory.md#chat-memory-migration)。
:::

介面 `ChatMemory` 代表聊天對話記憶的存儲庫。
它提供了向對話新增訊息、從對話檢索訊息以及清除對話歷程記錄的方法。

目前有一個內建實作：`MessageWindowChatMemory`。

`MessageWindowChatMemory` 是一個聊天記憶實作，可維持最多達到指定大小上限的訊息視窗（預設：20 條訊息）。
當訊息數量超過此限制時，較舊的訊息會被逐出，但系統訊息會被保留。
如果新增了新的系統訊息，則記憶體中的所有先前的系統訊息都會被移除。
這確保了對話始終可以使用最新的上下文，同時將記憶體使用量控制在邊界內。

`MessageWindowChatMemory` 由 `ChatMemoryRepository` 抽象支援，後者為聊天對話記憶體提供了儲存實作。
目前有多種實作可供使用，包括 `InMemoryChatMemoryRepository`、`JdbcChatMemoryRepository`、`CassandraChatMemoryRepository`、`Neo4jChatMemoryRepository`、`MongoChatMemoryRepository` 和 `RedisChatMemoryRepository`。

::: warning
所有 memory advisor 都**必須**提供 `MemoryAdvisor.CONVERSATION_ID` 參數。在每次呼叫時都必須透過 `.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))` 提供。若省略它，將拋出 `IllegalArgumentException`。沒有預設的對話 ID。
:::

有關更多詳細資訊和使用範例，請參閱[對話記憶體](./chat-memory.md)文件。

### MemoryAdvisor 標記介面 {#_memoryadvisor_marker_interface}

`MemoryAdvisor` 是一個由 `BaseChatMemoryAdvisor` 擴充的標記介面。
`DefaultChatClient` 在自動註冊邏輯中使用此標記來偵測下游的 memory advisor。

如果自訂 memory advisor 沒有繼承 `BaseChatMemoryAdvisor`，但應參與此偵測，則應實作 `MemoryAdvisor`。

## 實作注意事項 {#_implementation_notes}

在 `ChatClient` 中結合使用命令式（imperative）和響應式（reactive）程式設計模型是該 API 的一個獨特之處。
通常應用程式要么是響應式的，要么是命令式的，但不會兩者兼具。

- 自訂 Model 實作的 HTTP 用戶端互動時，必須同時配置 RestClient 和 WebClient。
- 串流功能僅透過 Reactive 堆疊支援。
  因此，命令式應用程式必須包含 Reactive 堆疊（例如 spring-boot-starter-webflux）。
- 非串流功能僅透過 Servlet 堆疊支援。
  因此，響應式應用程式必須包含 Servlet 堆疊（例如 spring-boot-starter-web），並預期部分呼叫會是阻塞式的。
- 工具呼叫是命令式的，會導致阻塞式工作流程。
  這也會導致部分/中斷的 Micrometer 觀測（例如 ChatClient span 與工具呼叫 span 未連線，第一個 span 因此保持不完整狀態）。
- 內建的 advisor 針對標準呼叫執行阻塞式操作，針對串流呼叫執行非阻塞式操作。
  用於 advisor 串流呼叫的 Reactor 排程器（Scheduler）可透過每個 Advisor 類別上的 Builder 進行配置。