# Chat Client API

`ChatClient`는 AI 모델과 통신하기 위한 플루언트 API(fluent API)를 제공합니다.
동기식 및 스트리밍 프로그래밍 모델을 모두 지원합니다.

::: info
`ChatClient`에서 명령형 및 리액티브 프로그래밍 모델을 함께 사용하는 것과 관련된 내용은 이 문서 하단의 [구현 참고 사항](./chatclient.md#_implementation_notes)을 참조하세요.
:::

플루언트 API에는 AI 모델의 입력으로 전달되는 [Prompt](./prompt.md#_prompt)의 구성 요소를 빌드하기 위한 메서드들이 포함되어 있습니다.
`Prompt`는 AI 모델의 출력과 동작을 안내하는 지침 텍스트를 포함합니다. API 관점에서 프롬프트는 메시지 모음으로 구성됩니다.

AI 모델은 두 가지 주요 유형의 메시지를 처리합니다. 사용자의 직접 입력인 사용자 메시지(user message)와 대화를 안내하기 위해 시스템에서 생성하는 시스템 메시지(system message)입니다.

이러한 메시지에는 사용자 입력을 기반으로 런타임에 치환되는 플레이스홀더가 포함되는 경우가 많으며, 이를 통해 사용자 입력에 맞게 AI 모델의 응답을 커스터마이징합니다.

또한 사용할 AI 모델의 이름이나 생성된 출력의 무작위성 또는 창의성을 제어하는 temperature 설정과 같은 프롬프트 옵션을 지정할 수도 있습니다.

## ChatClient 생성하기 {#_creating_a_chatclient}

`ChatClient`는 `ChatClient.Builder` 객체를 사용하여 생성합니다.
모든 [ChatModel](./chatmodel.md) Spring Boot 자동 구성에서 자동 구성된 `ChatClient.Builder` 인스턴스를 가져오거나 프로그래밍 방식으로 직접 생성할 수 있습니다.

### 자동 구성된 ChatClient.Builder 사용하기 {#_using_an_autoconfigured_chatclient_builder}

가장 단순한 사용 사례의 경우, Spring AI는 Spring Boot 자동 구성을 제공하여 클래스에 주입할 수 있는 프로토타입 `ChatClient.Builder` 빈을 생성합니다.
다음은 단순한 사용자 요청에 대해 `String` 응답을 가져오는 간단한 예제입니다.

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

이 간단한 예제에서 사용자 입력은 사용자 메시지의 내용을 설정합니다.
`call()` 메서드는 AI 모델에 요청을 보내고, `content()` 메서드는 AI 모델의 응답을 `String`으로 반환합니다.

### 여러 Chat Model 다루기 {#_working_with_multiple_chat_models}

단일 애플리케이션에서 여러 챗 모델을 다루어야 하는 시나리오는 다양합니다.

- 작업 유형별로 서로 다른 모델 사용 (예: 복잡한 추론을 위한 고성능 모델과 단순한 작업을 위한 더 빠르고 저렴한 모델)
- 특정 모델 서비스를 사용할 수 없을 때 폴백(fallback) 메커니즘 구현
- 다양한 모델 또는 구성에 대한 A/B 테스트
- 사용자 선호도에 따른 모델 선택권 제공
- 특화된 모델 결합 (코드 생성을 위한 모델, 창의적인 콘텐츠를 위한 모델 등)

기본적으로 Spring AI는 단일 `ChatClient.Builder` 빈을 자동 구성합니다.
하지만 애플리케이션에서 여러 챗 모델을 다루어야 할 수도 있습니다.
이 시나리오를 처리하는 방법은 다음과 같습니다.

#### 단일 모델 타입의 다중 ChatClient {#_multiple_chatclients_with_a_single_model_type}

이 섹션에서는 모두 동일한 기본 모델 타입을 사용하지만 구성이 다른 여러 ChatClient 인스턴스를 생성해야 하는 일반적인 사용 사례를 다룹니다.
자동 구성된 `ChatClient.Builder`는 프로토타입 스코프(prototype-scoped)이므로 각 주입 시점마다 새 인스턴스가 생성되므로 이를 활용할 수 있습니다.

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

#### 서로 다른 모델 타입을 위한 ChatClient {#_chatclients_for_different_model_types}

여러 AI 모델을 다룰 때 `ChatClient.create(chatModel)` 또는 `ChatClient.builder(chatModel)`을 사용하여 개별 `ChatClient` 빈을 정의하고 싶을 수 있습니다.
그러나 이렇게 하면 자동 구성된 `ChatClient.Builder`를 우회하게 되어 관찰 가능성(observability) 및 `ChatClientBuilderCustomizer` 빈이 무시됩니다.

관찰 가능성과 커스터마이저를 유지하려면 `ChatClientBuilderConfigurer`를 주입하여 커스텀 빌더를 생성해야 합니다.
`ChatClientBuilderConfigurer`는 등록된 모든 `ChatClientBuilderCustomizer` 빈을 적용하고 관찰 가능성을 연결하여 내부적으로 자동 구성이 수행하는 작업을 그대로 반영합니다.

애플리케이션 컨텍스트에 여러 `ChatModel` 빈이 존재하는 경우, Spring은 모호함 없이 자동 구성된 `ChatClient.Builder` 빈의 `ChatModel` 의존성을 해결할 수 없습니다.
이를 해결하기 위해 `ChatClient` 빈 중 하나를 `@Primary`로 지정할 수 있습니다. 수동으로 정의하는 경우 `ChatModel` 빈 중 하나를 `@Primary`로 지정해야 할 수도 있으며, 또는 직접 `ChatClient.Builder` 빈을 정의하여 자동 구성된 빈을 재정의할 수도 있습니다.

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

그런 다음 `@Qualifier` 애너테이션을 사용하여 이러한 빈들을 애플리케이션 컴포넌트에 주입할 수 있습니다.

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

            // 모델 선택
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

            // 선택된 챗 클라이언트 사용
            System.out.print("\nEnter your question: ");
            String input = scanner.nextLine();
            String response = chat.prompt(input).call().content();
            System.out.println("ASSISTANT: " + response);

            scanner.close();
        };
    }
}
```

#### 여러 OpenAI 호환 API 엔드포인트 {#_multiple_openai_compatible_api_endpoints}

빌더를 사용하여 여러 `OpenAiChatModel` 인스턴스를 생성함으로써 서로 다른 OpenAI 호환 API에 연결할 수 있습니다.
이는 여러 공급자(provider)와 함께 작업해야 할 때 특히 유용합니다.

```java

@Service
public class MultiModelService {

    private static final Logger logger = LoggerFactory.getLogger(MultiModelService.class);

    public void multiClientFlow() {
        try {
            // Groq (Llama3)용 새 OpenAiChatModel 생성
            OpenAiChatModel groqModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.groq.com/openai/v1")
                    .apiKey(System.getenv("GROQ_API_KEY"))
                    .model("llama3-70b-8192")
                    .temperature(0.5)
                    .build())
                .build();

            // GPT-4용 새 OpenAiChatModel 생성
            OpenAiChatModel gpt4Model = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.openai.com")
                    .apiKey(System.getenv("OPENAI_API_KEY"))
                    .model("gpt-4")
                    .temperature(0.7)
                    .build())
                .build();

            // 두 모델을 위한 간단한 프롬프트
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

## ChatClient 플루언트 API {#_chatclient_fluent_api}

`ChatClient` 플루언트 API를 사용하면 오버로드된 `prompt` 메서드를 통해 세 가지 고유한 방식으로 플루언트 API를 시작하여 프롬프트를 생성할 수 있습니다.

- `prompt()`: 인자가 없는 이 메서드를 통해 플루언트 API 사용을 시작하여 프롬프트의 user, system 및 기타 부분을 구성할 수 있습니다.
- `prompt(Prompt prompt)`: `Prompt` 인자를 받는 메서드로, 프롬프트의 비플루언트(non-fluent) API를 사용하여 생성한 `Prompt` 인스턴스를 전달할 수 있습니다.
- `prompt(String content)`: 이전 오버로드와 유사한 편의 메서드로, 사용자의 텍스트 콘텐츠를 받습니다.

## ChatClient 응답 {#_chatclient_responses}

`ChatClient` API는 플루언트 API를 사용하여 AI 모델의 응답 형식을 지정하는 여러 가지 방법을 제공합니다.

### ChatResponse 반환하기 {#_returning_a_chatresponse}

AI 모델의 응답은 `[ChatResponse](./chatmodel.md#ChatResponse)` 타입으로 정의되는 풍부한 구조를 갖습니다.
응답이 생성된 방식에 대한 메타데이터가 포함되며, [Generation](./chatmodel.md#Generation)으로 알려진 여러 응답이 포함될 수도 있으며 각각 고유한 메타데이터를 가집니다.
메타데이터에는 응답 생성에 사용된 토큰 수(각 토큰은 대략 3/4 단어에 해당)가 포함됩니다.
호스팅된 AI 모델은 요청당 사용된 토큰 수를 기준으로 비용을 청구하므로 이 정보는 중요합니다.

메타데이터가 포함된 `ChatResponse` 객체를 반환하는 예는 아래와 같이 `call()` 메서드 뒤에 `chatResponse()`를 호출하는 것입니다.

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();
```

#### 종료 사유 카테고리 (Finish Reason Categories) {#finish-reason-categories}

각 `Generation`은 모델이 중단된 이유를 공급자가 사용하는 명칭(`stop`, `end_turn`, `STOP`, `content_filter`, `refusal`, `SAFETY` 등)으로 보고합니다.
`getFinishReason()`은 해당 원본 명칭을 반환합니다.
`getFinishReasonCategory()`는 이를 모든 공급자에게 공통적인 `FinishReasonCategory`로 매핑합니다.

| 카테고리 | 의미 |
| --- | --- |
| `COMPLETED` | 모델이 답변을 완료했습니다. |
| `TRUNCATED` | 길이 또는 토큰 제한으로 인해 답변이 잘렸습니다. |
| `TOOL_CALL` | 모델이 툴 호출을 요청했습니다. |
| `FILTERED` | 안전 필터가 답변을 차단했거나 모델이 답변을 거부했습니다. |
| `OTHER` | 공급자 간에 공유되는 의미가 없거나 Spring AI가 인식하지 못하는 사유입니다. |
| `UNSPECIFIED` | 공급자가 사유를 제공하지 않았습니다. |

이 카테고리는 원본 종료 사유와 함께 확인할 수 있습니다.

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();

ChatGenerationMetadata metadata = chatResponse.getResult().getMetadata();
if (metadata.getFinishReasonCategory() == FinishReasonCategory.FILTERED) {
    // 안전 필터가 답변을 중단했거나 모델이 답변을 거부했습니다.
    String reason = metadata.getFinishReason();
}
```

`ChatResponse.hasFinishReasonCategory(…)`는 응답의 생성 결과 중 특정 카테고리로 종료된 것이 있는지 확인합니다.

각 챗 모델은 공급자 명칭의 의미를 알고 전체 공급자 응답을 확인하므로 자체적인 종료 사유를 분류합니다.
여기에는 종료 사유만으로는 알 수 없는 중단도 포함됩니다.

- OpenAI는 일반적인 `stop`과 함께 모델의 거부(refusal)를 별도의 필드로 보고합니다.
  이 생성은 `FILTERED`로 분류되며, 거부 내용은 메시지의 `refusal` 메타데이터에 포함됩니다.
- Gemini와 Ollama는 모델이 툴을 요청할 때 일반적인 중단(stop)으로 보고합니다.
  이 생성은 `TOOL_CALL`로 분류됩니다.

커스텀 `ChatModel`은 `ChatGenerationMetadata.builder().finishReasonCategory(…)`를 사용하여 카테고리를 설정합니다.
카테고리가 지정되지 않은 생성의 경우 `stop`, `length`, `content_filter`와 같은 일반적인 명칭을 기반으로 원본 종료 사유에서 파생됩니다.

스트림의 경우 각 청크는 해당 청크가 담고 있는 내용에 따라 분류됩니다.
따라서 공급자가 여러 청크에 걸쳐 전달하는 중단(예: OpenAI의 거부나 Gemini의 툴 호출 후 종료 사유가 포함된 청크가 이어지는 경우)은 마지막 청크의 카테고리도 아니고, 집계된 응답의 카테고리도 아닙니다.

### 엔티티 반환하기 {#_returning_an_entity}

반환된 `String`에서 매핑된 엔티티 클래스를 반환하고 싶은 경우가 많습니다.
`entity()` 메서드가 이 기능을 제공합니다.

예를 들어, 다음과 같은 Java record가 있을 때:

```java
record ActorFilms(String actor, List<String> movies) {}
```

아래와 같이 `entity()` 메서드를 사용하여 AI 모델의 출력을 이 record에 쉽게 매핑할 수 있습니다.

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class);
```

제네릭 List와 같은 타입을 지정할 수 있는 `entity(ParameterizedTypeReference<T> type)` 시그니처의 오버로드된 `entity` 메서드도 있습니다.

```java
List<ActorFilms> actorFilms = chatClient.prompt()
    .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorFilms>>() {});
```

#### 신뢰성 스위치: EntityParamSpec {#_reliability_switches_entityparamspec}

모든 `entity()` 오버로드는 독립적이고 조합 가능한 두 가지 동작을 활성화하는 선택적 `Consumer<EntityParamSpec>`을 지원합니다.

- `validateSchema()` — 엔티티 스키마에 대해 JSON 응답의 유효성을 검사하고 실패 시 오류 피드백과 함께 자동으로 재시도합니다.
- `useProviderStructuredOutput()` — 스키마를 프롬프트 텍스트 대신 API 수준의 제약 조건으로 공급자에게 전송합니다.

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

이러한 스위치, 지원되는 공급자, 제한 사항 및 하위 수준의 변환기 API에 대한 자세한 내용은 [정형화된 출력(Structured Output)](./structured-output.md) 레퍼런스를 참조하세요.

#### 안전 필터가 응답을 중단하는 경우 {#_when_a_safety_filter_stops_the_response}

안전 필터에 의해 차단되었거나 모델이 응답을 거부한 응답은 일반적으로 비어 있거나 도중에 잘리거나 명시적인 거부 문구로 구성됩니다.
이는 요청된 엔티티가 아니므로 이를 파싱하려고 하면 원인을 알 수 없는 오류와 함께 실패하게 됩니다.
`entity()`가 변환하려는 생성이 `FILTERED` [카테고리](#finish-reason-categories)로 종료되었고 해당 텍스트가 비어 있거나 변환할 수 없는 경우, `entity()`는 `ContentFilteredException`을 던집니다.

```java
try {
    ActorFilms actorFilms = chatClient.prompt()
        .user("Generate the filmography for a random actor.")
        .call()
        .entity(ActorFilms.class);
}
catch (ContentFilteredException ex) {
    String reason = ex.getFinishReason(); // 공급자가 명명한 사유 (예: "content_filter")
    String text = ex.getText();           // 공급자가 반환한 텍스트 (비어 있을 수 있음)
}
```

파싱 오류가 발생한 경우 해당 오류가 예외의 원인(cause)이 됩니다.
필터링된 응답이라도 정상적으로 변환될 수 있다면 엔티티로 반환됩니다.

가드레일 어드바이저(guardrail advisor)의 거부도 동일한 방식으로 `ContentFilteredException`의 일종인 `GuardrailRefusalException`을 통해 보고됩니다([Advisors](./advisors.md) 참조).

`responseEntity()`는 필터링된 응답에 대해 예외를 던지지 않습니다.
`null` 엔티티와 함께 응답을 반환하며, 종료 사유는 응답에서 확인할 수 있습니다.
`content()`, `chatResponse()` 및 스트리밍은 공급자가 반환한 그대로의 응답을 반환합니다.

### 스트리밍 응답 {#_streaming_responses}

`stream()` 메서드를 사용하면 아래와 같이 비동기 응답을 얻을 수 있습니다.

```java

Flux<String> output = chatClient.prompt()
    .user("Tell me a joke")
    .stream()
    .content();
```

`Flux<ChatResponse> chatResponse()` 메서드를 사용하여 `ChatResponse`를 스트리밍할 수도 있습니다.

향후에는 리액티브 `stream()` 메서드로 Java 엔티티를 반환할 수 있는 편의 메서드를 제공할 예정입니다.
그전까지는 아래와 같이 [정형화된 출력 변환기(Structured Output Converter)](./structured-output/converters.md)를 사용하여 집계된 응답을 명시적으로 변환해야 합니다.
이 예제는 문서의 이후 섹션에서 더 자세히 설명할 플루언트 API의 매개변수 사용법도 보여줍니다.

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

## 프롬프트 템플릿 {#_prompt_templates}

`ChatClient` 플루언트 API를 사용하면 런타임에 대체되는 변수가 포함된 템플릿 형태로 사용자 및 시스템 텍스트를 제공할 수 있습니다.

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by {composer}")
            .param("composer", "John Williams"))
    .call()
    .content();
```

내부적으로 ChatClient는 `PromptTemplate` 클래스를 사용하여 사용자 및 시스템 텍스트를 처리하고, 지정된 `TemplateRenderer` 구현에 의존하여 런타임에 제공된 값으로 변수를 대체합니다.
기본적으로 Spring AI는 Terence Parr가 개발한 오픈 소스 [StringTemplate](https://www.stringtemplate.org/) 엔진 기반의 `StTemplateRenderer` 구현을 사용합니다.

또한 Spring AI는 템플릿 처리를 원하지 않는 경우를 위해 `NoOpTemplateRenderer`도 제공합니다.

::: info
`ChatClient`에 직접 구성된 `TemplateRenderer`(`.templateRenderer()`를 통해 설정)는 `ChatClient` 빌더 체인에 직접 정의된 프롬프트 콘텐츠(예: `.user()`, `.system()`을 통한 설정)에만 적용됩니다.
자체적인 템플릿 커스터마이징 메커니즘을 가진 `QuestionAnswerAdvisor`와 같은 [Advisors](./retrieval-augmented-generation.md#_questionansweradvisor)에서 내부적으로 사용하는 템플릿에는 영향을 주지 **않습니다**([Custom Advisor Templates](./retrieval-augmented-generation.md#_custom_template) 참조).
:::

다른 템플릿 엔진을 사용하고 싶다면 `TemplateRenderer` 인터페이스의 커스텀 구현을 ChatClient에 직접 제공할 수 있습니다. 기본 `StTemplateRenderer`를 계속 사용하면서 사용자 정의 구성을 적용할 수도 있습니다.

예를 들어, 기본적으로 템플릿 변수는 `{}` 구문으로 식별됩니다.
프롬프트에 JSON을 포함할 계획이라면 JSON 구문과의 충돌을 피하기 위해 다른 구문을 사용하고 싶을 수 있습니다. 예를 들어 `<` 및 `>` 구분 기호를 사용할 수 있습니다.

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by <composer>")
            .param("composer", "John Williams"))
    .templateRenderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .call()
    .content();
```

## call() 반환값 {#_call_return_values}

`ChatClient`에서 `call()` 메서드를 지정한 후 사용할 수 있는 응답 타입 옵션은 다음과 같습니다.

- `String content()`: 응답의 문자열(String) 콘텐츠를 반환합니다.
- `ChatResponse chatResponse()`: 여러 생성 결과와 함께 응답 생성에 사용된 토큰 수 등의 응답 메타데이터가 포함된 `ChatResponse` 객체를 반환합니다.
- `ChatClientResponse chatClientResponse()`: `ChatResponse` 객체 및 ChatClient 실행 컨텍스트가 포함된 `ChatClientResponse` 객체를 반환하여, 어드바이저 실행 중에 사용된 추가 데이터(예: RAG 흐름에서 검색된 관련 문서)에 액세스할 수 있도록 합니다.
- Java 타입을 반환하는 `entity()`

  - `entity(ParameterizedTypeReference<T> type)`: 엔티티 타입의 `Collection`을 반환하는 데 사용됩니다.
  - `entity(Class<T> type)`: 특정 엔티티 타입을 반환하는 데 사용됩니다.
  - `entity(StructuredOutputConverter<T> structuredOutputConverter)`: `String`을 엔티티 타입으로 변환하기 위한 `StructuredOutputConverter` 인스턴스를 지정하는 데 사용됩니다.
  - `entity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적 [EntityParamSpec](./chatclient.md#_entityparamspec) 구성이 추가됩니다.
  - `entity(Class<T> type, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적 [EntityParamSpec](./chatclient.md#_entityparamspec) 구성이 추가됩니다.
  - `entity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적 [EntityParamSpec](./chatclient.md#_entityparamspec) 구성이 추가됩니다.

- `ChatResponse`와 Java 타입을 모두 반환하는 `responseEntity()`: 단일 호출로 완전한 AI 모델 응답(메타데이터 및 생성 결과 포함)과 정형화된 출력 엔티티에 모두 접근해야 할 때 유용합니다.

  - `responseEntity(Class<T> type)`: 완전한 `ChatResponse` 객체와 특정 엔티티 타입을 모두 포함하는 `ResponseEntity`를 반환하는 데 사용됩니다.
  - `responseEntity(Class<T> type, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적 [EntityParamSpec](./chatclient.md#_entityparamspec) 구성이 추가됩니다.
  - `responseEntity(ParameterizedTypeReference<T> type)`: 완전한 `ChatResponse` 객체와 엔티티 타입의 `Collection`을 모두 포함하는 `ResponseEntity`를 반환하는 데 사용됩니다.
  - `responseEntity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적 [EntityParamSpec](./chatclient.md#_entityparamspec) 구성이 추가됩니다.
  - `responseEntity(StructuredOutputConverter<T> structuredOutputConverter)`: 완전한 `ChatResponse` 객체와 지정된 `StructuredOutputConverter`를 사용하여 변환된 엔티티를 모두 포함하는 `ResponseEntity`를 반환하는 데 사용됩니다.
  - `responseEntity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적 [EntityParamSpec](./chatclient.md#_entityparamspec) 구성이 추가됩니다.

`call()` 대신 `stream()` 메서드를 호출할 수도 있습니다.

::: info
`call()` 메서드를 호출한다고 해서 실제로 AI 모델 실행이 트리거되는 것은 아닙니다. 대신 Spring AI에 동기 호출을 사용할지 스트리밍 호출을 사용할지만 지시합니다.
실제 AI 모델 호출은 `content()`, `chatResponse()`, `responseEntity()`와 같은 메서드가 호출될 때 발생합니다.
:::

## stream() 반환값 {#_stream_return_values}

`ChatClient`에서 `stream()` 메서드를 지정한 후 사용할 수 있는 응답 타입 옵션은 다음과 같습니다.

- `Flux<String> content()`: AI 모델에서 생성되는 문자열의 `Flux`를 반환합니다.
- `Flux<ChatResponse> chatResponse()`: 응답에 대한 추가 메타데이터가 포함된 `ChatResponse` 객체의 `Flux`를 반환합니다.
- `Flux<ChatClientResponse> chatClientResponse()`: `ChatResponse` 객체 및 ChatClient 실행 컨텍스트가 포함된 `ChatClientResponse` 객체의 `Flux`를 반환하여, 어드바이저 실행 중에 사용된 추가 데이터(예: RAG 흐름에서 검색된 관련 문서)에 액세스할 수 있도록 합니다.

## 메시지 메타데이터 {#_message_metadata}

ChatClient는 사용자 메시지와 시스템 메시지 모두에 메타데이터를 추가하는 기능을 지원합니다.
메타데이터는 AI 모델이나 후속 처리에 사용할 수 있는 메시지에 대한 추가 컨텍스트와 정보를 제공합니다.

### 사용자 메시지에 메타데이터 추가하기 {#_adding_metadata_to_user_messages}

`metadata()` 메서드를 사용하여 사용자 메시지에 메타데이터를 추가할 수 있습니다.

```java
// 개별 메타데이터 키-값 쌍 추가
String response = chatClient.prompt()
    .user(u -> u.text("What's the weather like?")
        .metadata("messageId", "msg-123")
        .metadata("userId", "user-456")
        .metadata("priority", "high"))
    .call()
    .content();

// 여러 메타데이터 항목을 한 번에 추가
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

### 시스템 메시지에 메타데이터 추가하기 {#_adding_metadata_to_system_messages}

마찬가지로 시스템 메시지에도 메타데이터를 추가할 수 있습니다.

```java
// 시스템 메시지에 메타데이터 추가
String response = chatClient.prompt()
    .system(s -> s.text("You are a helpful assistant.")
        .metadata("version", "1.0")
        .metadata("model", "gpt-4"))
    .user("Tell me a joke")
    .call()
    .content();
```

### 기본 메타데이터 지원 {#_default_metadata_support}

ChatClient 빌더 레벨에서 기본 메타데이터를 구성할 수도 있습니다.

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

### 메타데이터 유효성 검사 {#_metadata_validation}

ChatClient는 데이터 무결성을 보장하기 위해 메타데이터의 유효성을 검사합니다.

- 메타데이터 키는 null이거나 비어 있을 수 없습니다.
- 메타데이터 값은 null일 수 없습니다.
- Map을 전달할 때 키와 값 모두 null 요소를 포함할 수 없습니다.

```java
// IllegalArgumentException 발생
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata(null, "value"))  // 유효하지 않음: null 키
    .call()
    .content();

// 이 역시 IllegalArgumentException 발생
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata("key", null))    // 유효하지 않음: null 값
    .call()
    .content();
```

### 메타데이터 접근하기 {#_accessing_metadata}

메타데이터는 생성된 UserMessage 및 SystemMessage 객체에 포함되며 메시지의 `getMetadata()` 메서드를 통해 접근할 수 있습니다.
이는 어드바이저에서 메시지를 처리하거나 대화 기록을 검사할 때 특히 유용합니다.

## 기본값 사용 {#_using_defaults}

`@Configuration` 클래스에서 기본 시스템 텍스트를 사용하여 `ChatClient`를 생성하면 런타임 코드가 단순해집니다.
기본값을 설정하면 `ChatClient`를 호출할 때 사용자 텍스트만 지정하면 되므로 런타임 코드 경로의 각 요청마다 시스템 텍스트를 설정할 필요가 없습니다.

### 기본 시스템 텍스트 {#_default_system_text}

다음 예제에서는 항상 해적의 어조로 응답하도록 시스템 텍스트를 구성합니다.
런타임 코드에서 시스템 텍스트를 반복하지 않도록 `@Configuration` 클래스에서 `ChatClient` 인스턴스를 생성합니다.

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

그리고 이를 호출하기 위한 `@RestController`:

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

curl을 통해 애플리케이션 엔드포인트를 호출한 결과는 다음과 같습니다.

```bash
❯ curl localhost:8080/ai/simple
{"completion":"Why did the pirate go to the comedy club? To hear some arrr-rated jokes! Arrr, matey!"}
```

### 매개변수가 포함된 기본 시스템 텍스트 {#_default_system_text_with_parameters}

다음 예제에서는 설계 시점이 아닌 런타임에 완성(completion)의 어조를 지정하기 위해 시스템 텍스트에 플레이스홀더를 사용합니다.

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

httpie를 통해 애플리케이션 엔드포인트를 호출한 결과는 다음과 같습니다.

```
http localhost:8080/ai voice=='Robert DeNiro'
{
    "completion": "You talkin' to me? Okay, here's a joke for ya: Why couldn't the bicycle stand up by itself? Because it was two tired! Classic, right?"
}
```

### 기타 기본값 {#_other_defaults}

`ChatClient.Builder` 레벨에서 기본 프롬프트 구성을 지정할 수 있습니다.

- `defaultOptions(ChatOptions chatOptions)`: `ChatOptions` 클래스에 정의된 이식 가능한 옵션이나 `OpenAiChatOptions`의 옵션과 같은 모델별 옵션을 전달합니다.
  모델별 `ChatOptions` 구현에 대한 자세한 내용은 JavaDoc을 참조하세요.
- `defaultTools(Object… tools)`: 모든 요청에서 사용할 수 있는 하나 이상의 기본 툴을 등록합니다. `ToolCallback`, `ToolCallbackProvider` 또는 `@Tool` 애너테이션이 달린 메서드가 있는 POJO의 다양한 조합을 허용합니다.
- `defaultToolContext(Map<String, Object> toolContext)`: 툴 실행을 위한 기본 컨텍스트를 설정합니다.
- `defaultSystem(String text)`, `defaultSystem(Resource text)`, `defaultSystem(Consumer<PromptSystemSpec> systemSpecConsumer)`: 기본 시스템 텍스트를 정의할 수 있는 메서드입니다.
- `defaultUser(String text)`, `defaultUser(Resource text)`, `defaultUser(Consumer<UserSpec> userSpecConsumer)`: 기본 사용자 텍스트를 정의할 수 있는 메서드입니다.
  `Consumer<UserSpec>`을 사용하면 람다를 통해 사용자 텍스트와 기본 매개변수를 지정할 수 있습니다.
- `defaultTemplateRenderer(TemplateRenderer templateRenderer)`: 프롬프트 템플릿에 사용할 기본 `TemplateRenderer`를 설정합니다.
- `defaultAdvisors(Advisor… advisor)`, `defaultAdvisors(List<Advisor> advisors)`: 어드바이저는 `Prompt` 생성에 사용되는 데이터를 수정할 수 있도록 합니다.
  `QuestionAnswerAdvisor` 구현은 사용자 텍스트와 관련된 컨텍스트 정보를 프롬프트에 추가하여 `Retrieval Augmented Generation`(검색 증강 생성) 패턴을 가능하게 합니다.
- `defaultAdvisors(Consumer<AdvisorSpec> advisorSpecConsumer)`: 이 메서드를 사용하면 `AdvisorSpec`을 사용하여 여러 어드바이저를 구성하는 `Consumer`를 정의할 수 있습니다. 어드바이저는 최종 `Prompt`를 생성하는 데 사용되는 데이터를 수정할 수 있습니다.
  `Consumer<AdvisorSpec>`을 사용하면 람다를 지정하여 사용자 텍스트를 기반으로 관련 컨텍스트 정보를 프롬프트에 추가함으로써 `Retrieval Augmented Generation`을 지원하는 `QuestionAnswerAdvisor`와 같은 어드바이저를 추가할 수 있습니다.

`default` 접두사가 없는 해당 메서드를 사용하여 런타임에 이러한 기본값을 재정의할 수 있습니다.

- `options(ChatOptions.Builder optionsCustomizer)`
- `tools(Object… tools)`
- `toolContext(Map<String, Object> toolContext)`
- `messages(Message… messages)`, `messages(List<Message> messages)`
- `system(String text)`, `system(Resource text)`, `system(Consumer<PromptSystemSpec> systemSpecConsumer)`
- `user(String text)`, `user(Resource text)`, `user(Consumer<UserSpec> userSpecConsumer)`
- `templateRenderer(TemplateRenderer templateRenderer)`
- `advisors(Advisor… advisor)`, `advisors(List<Advisor> advisors)`
- `advisors(Consumer<AdvisorSpec> advisorSpecConsumer)`

![chat client options merging](/spring-ai/chat-client-options-merging.png)

## ChatClient 변경하기 (Mutating) {#_mutating_the_chatclient}

`mutate()` 메서드를 사용하면 기존 클라이언트의 설정을 복제하여 새 `ChatClient`(또는 `ChatClientRequestSpec`)를 생성할 수 있습니다.

- `ChatClient`에서: `Builder mutate()`는 클라이언트의 기본 설정으로 초기화된 `ChatClient.Builder`를 반환합니다.
- `ChatClientRequestSpec`에서: `Builder mutate()`는 요청의 현재 설정으로 초기화된 `ChatClient.Builder`를 반환합니다.

이는 모든 옵션을 다시 정의하지 않고 파생된 클라이언트나 요청을 생성하는 데 유용합니다.

## Advisors {#_advisors}

[Advisors API](./advisors.md)는 Spring 애플리케이션에서 AI 기반 상호 작용을 가로채고 수정하며 향상시킬 수 있는 유연하고 강력한 방법을 제공합니다.

사용자 텍스트로 AI 모델을 호출할 때 일반적인 패턴은 컨텍스트 데이터를 프롬프트에 추가하거나 프롬프트를 보강하는 것입니다.

이 컨텍스트 데이터는 다양한 유형일 수 있습니다. 일반적인 유형은 다음과 같습니다.

- ***자체 데이터 (Your own data)***: AI 모델이 학습하지 않은 데이터입니다.
  모델이 유사한 데이터를 본 적이 있더라도, 추가된 컨텍스트 데이터가 응답 생성 시 우선권을 갖습니다.
- ***대화 기록 (Conversational history)***: 챗 모델의 API는 무상태(stateless)입니다.
  AI 모델에 이름을 알려주더라도 후속 상호 작용에서는 이를 기억하지 못합니다.
  응답을 생성할 때 이전 상호 작용이 고려되도록 하려면 각 요청마다 대화 기록을 함께 전송해야 합니다.

### ChatClient의 어드바이저 구성 {#_advisor_configuration_in_chatclient}

ChatClient 플루언트 API는 어드바이저 구성을 위한 `AdvisorSpec` 인터페이스를 제공합니다.
이 인터페이스는 매개변수를 추가하고, 여러 매개변수를 한 번에 설정하며, 하나 이상의 어드바이저를 체인에 추가하는 메서드를 제공합니다.

```java
interface AdvisorSpec {
    AdvisorSpec param(String k, Object v);
    AdvisorSpec params(Map<String, Object> p);
    AdvisorSpec advisors(Advisor... advisors);
    AdvisorSpec advisors(List<Advisor> advisors);
}
```

::: warning
체인에 어드바이저가 추가되는 순서는 실행 순서를 결정하므로 매우 중요합니다.
각 어드바이저는 어떤 방식으로든 프롬프트나 컨텍스트를 수정하며, 한 어드바이저가 변경한 내용은 체인의 다음 어드바이저로 전달됩니다.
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

이 구성에서는 `MessageChatMemoryAdvisor`가 먼저 실행되어 프롬프트에 대화 기록을 추가합니다.
그런 다음 `QuestionAnswerAdvisor`가 사용자의 질문과 추가된 대화 기록을 기반으로 검색을 수행하여 잠재적으로 더 관련성 높은 결과를 제공합니다.

::: info
`MemoryAdvisor.CONVERSATION_ID`는 메모리 어드바이저를 사용하는 모든 호출에서 `.param()`을 통해 반드시 제공되어야 합니다. 이를 생략하면 런타임에 `IllegalArgumentException`이 발생합니다.
:::

[Question Answer Advisor 알아보기](./retrieval-augmented-generation.md#_questionansweradvisor)

### 검색 증강 생성 (Retrieval Augmented Generation) {#_retrieval_augmented_generation}

[검색 증강 생성(Retrieval Augmented Generation)](./retrieval-augmented-generation.md) 가이드를 참조하세요.

### 로깅 {#_logging}

`SimpleLoggerAdvisor`는 `ChatClient`의 `request` 및 `response` 데이터를 로깅하는 어드바이저입니다.
이는 AI 상호 작용을 디버깅하고 모니터링하는 데 유용할 수 있습니다.

::: tip
Spring AI는 LLM 및 벡터 저장소 상호 작용에 대한 관찰 가능성(observability)을 지원합니다.
자세한 내용은 [관찰 가능성(Observability)](../observability/index.md) 가이드를 참조하세요.
:::

로깅을 활성화하려면 ChatClient를 생성할 때 어드바이저 체인에 `SimpleLoggerAdvisor`를 추가하세요.
체인의 끝부분에 추가하는 것이 좋습니다.

```java
ChatResponse response = ChatClient.create(chatModel).prompt()
        .advisors(new SimpleLoggerAdvisor())
        .user("Tell me a joke?")
        .call()
        .chatResponse();
```

로그를 확인하려면 어드바이저 패키지의 로깅 레벨을 `DEBUG`로 설정하세요.

```text
logging.level.org.springframework.ai.chat.client.advisor=DEBUG
```

이를 `application.properties` 또는 `application.yaml` 파일에 추가합니다.

다음 생성자를 사용하여 `AdvisedRequest` 및 `ChatResponse`에서 로깅할 데이터를 커스터마이징할 수 있습니다.

```java
SimpleLoggerAdvisor(
    Function<ChatClientRequest, String> requestToString,
    Function<ChatResponse, String> responseToString,
    int order
)
```

사용 예시:

```java
SimpleLoggerAdvisor customLogger = new SimpleLoggerAdvisor(
    request -> "Custom request: " + request.prompt().getUserMessage(),
    response -> "Custom response: " + response.getResult(),
    0
);
```

이를 통해 로깅되는 정보를 특정 요구에 맞게 조정할 수 있습니다.

::: tip
운영 환경에서는 민감한 정보가 로깅되지 않도록 주의하세요.
:::

### 툴 호출 (Tool Calling) {#_tool_calling}

`ChatClient`는 자동 등록을 명시적으로 비활성화하지 않는 한(아래 참조) 항상 어드바이저 체인에 `ToolCallingAdvisor`를 자동 등록합니다.
이를 통해 호출 시 정적 툴이 구성되지 않은 경우에도 다른 어드바이저에 의해 런타임에 동적으로 주입된 툴이 올바르게 처리되도록 보장합니다.

```java
String response = ChatClient.builder(chatModel)
    .build()
    .prompt("What day is tomorrow?")
    .tools(new DateTimeTools())   // ToolCallingAdvisor가 자동 등록됨
    .call()
    .content();
```

`ToolCallingAdvisor`는 기본적으로 `Ordered.HIGHEST_PRECEDENCE + 300` 순서로 등록됩니다.

#### 자동 등록 비활성화 {#_disabling_auto_registration}

##### 전역 설정 (모든 호출) {#_globally_all_calls}

자동 구성된 `ChatClient`에서 이루어지는 모든 호출에 대해 자동 등록을 비활성화하려면 `spring.ai.chat.client.tool-calling.enabled=false`를 설정합니다.

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

이 속성이 설정되면 툴은 여전히 정의(definition) 형태로 AI 모델에 전송되지만, 응답에 포함된 툴 호출은 자동으로 실행되지 않습니다.
루프를 직접 구동하려면 [사용자 제어 툴 실행](./tools.md#user-controlled-tool-execution)을 사용하세요.

##### 호출 단위 설정 {#_per_call}

`AdvisorParams.toolCallingAdvisorAutoRegister(false)`를 사용하여 단일 호출에 대해 자동 등록을 비활성화할 수 있습니다.

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

또는 자체 `ToolCallingAdvisor`(또는 `ToolAdvisor`를 구현하는 다른 어드바이저)를 제공할 수도 있습니다. 이 경우 체인에 이미 `ToolAdvisor`가 포함되어 있으므로 자동 등록이 자동으로 억제됩니다.

`.advisors()`를 통해 커스텀 어드바이저를 전달할 수 있습니다.

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(customAdvisor)    // 자동 등록이 억제됨
    .call()
    .content();
```

#### 기본 ToolCallingAdvisor 커스터마이징 {#_customizing_the_default_toolcallingadvisor}

`spring.ai.chat.client.tool-calling.*` 속성은 자동 구성된 `ToolCallingAdvisor`를 제어합니다.

| 속성 | 기본값 | 설명 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.enabled` | `true` | 모든 호출에 대해 `ToolCallingAdvisor` 자동 등록을 비활성화하려면 `false`로 설정합니다. 툴은 모델에 계속 전송되지만 툴 호출은 자동으로 실행되지 않습니다. |
| `spring.ai.chat.client.tool-calling.advisor-order` | `Ordered.HIGHEST_PRECEDENCE + 300` | 어드바이저 체인에서 자동 등록된 `ToolCallingAdvisor`의 위치입니다. |

##### Spring Boot: 어드바이저 순서 속성 {#_spring_boot_advisor_order_property}

자동 등록된 어드바이저를 조정하는 가장 간단한 방법은 `spring.ai.chat.client.tool-calling.advisor-order` 속성을 사용하는 것입니다.
이 속성은 `ToolCallingAdvisor`가 어드바이저 체인의 어느 위치에 삽입될지를 제어합니다.

```properties
spring.ai.chat.client.tool-calling.advisor-order=0
```

이 값은 툴 호출 루프 *내부*에서 실행되어야 하는(즉, 매 반복마다 재실행되어야 하는) 모든 어드바이저의 order보다 낮아야 하고, 루프 *외부*에서 실행되어야 하는(즉, 사용자 요청당 한 번만 실행되는) 모든 어드바이저보다 높아야 합니다.
기본값은 `ToolCallingAdvisor.DEFAULT_ORDER`입니다.

##### Spring Boot: 사용자 제어 툴 실행 {#_spring_boot_user_controlled_tool_execution}

툴 호출 루프의 각 반복을 관찰하려면(예: 중간 청크를 UI로 전달하기 위해) 호출별로 자동 등록된 어드바이저를 비활성화하고 `AdvisorParams.toolCallingAdvisorAutoRegister(false)`를 사용하여 루프를 직접 구동합니다.
전체 예제는 [사용자 제어 툴 실행 — ChatClient 사용](./tools.md#user-controlled-tool-execution)을 참조하세요.

##### Spring Boot: 커스텀 `ToolCallingAdvisor.Builder` 빈 {#_spring_boot_custom_toolcallingadvisor_builder_bean}

더 깊은 커스터마이징(예: 커스텀 `ToolCallingManager` 제공)을 위해서는 `ToolCallingAdvisor.Builder<?>` 빈을 선언하세요.
자동 구성된 빈에 적용된 Spring Boot의 `@ConditionalOnMissingBean`으로 인해 사용자가 정의한 빈이 우선권을 갖게 됩니다.

```java
@Bean
ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager myToolCallingManager) {
    return ToolCallingAdvisor.builder()
        .toolCallingManager(myToolCallingManager)
        .advisorOrder(Ordered.LOWEST_PRECEDENCE);
}
```

그러면 `ChatClient.Builder` 빈이 이 커스텀 빌더로 자동 연결(wire)됩니다.

##### Spring Boot를 사용하지 않는 경우 {#_without_spring_boot}

Spring Boot 자동 구성을 사용하지 않는 경우, 사전 구성된 `ToolCallingAdvisor.Builder`를 `ChatClient.builder()`에 직접 전달하세요.

```java
ToolCallingManager customManager = ToolCallingManager.builder()
    // 커스텀 resolver, exception processor 등
    .build();

ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(customManager))
    .build();

// 툴을 등록하는 모든 프롬프트는 자동 등록된 어드바이저에서 customManager를 사용합니다.
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .call()
    .content();
```

#### ToolAdvisor 마커 인터페이스 {#_tooladvisor_marker_interface}

`ToolAdvisor`는 어드바이저 체인이 이미 툴 실행을 처리하고 있음을 `ChatClient`에 알리는 마커 인터페이스입니다. 커스텀 어드바이저에 이 인터페이스를 구현하면 두 번째 `ToolCallingAdvisor`의 자동 등록을 방지할 수 있습니다.

자세한 내용은 [루프 확장: 커스텀 ToolAdvisor](./tools.md#extending-the-loop)를 참조하세요.

## 챗 메모리 (Chat Memory) {#_chat_memory}

::: info
`MessageChatMemoryAdvisor` 및 `ChatMemory` API는 2.1.0부터 지원 중단(deprecated)되었으며, 3.0.0에서 [세션 메모리(session memory)](./session.md)를 지원하기 위해 제거될 예정입니다. 자세한 내용은 [세션 메모리로 마이그레이션](./chat-memory.md#chat-memory-migration)을 참조하세요.
:::

`ChatMemory` 인터페이스는 채팅 대화 메모리를 위한 스토리지를 나타냅니다.
대화에 메시지를 추가하고, 대화에서 메시지를 검색하며, 대화 기록을 지우는 메서드를 제공합니다.

현재 기본 제공되는 구현체는 `MessageWindowChatMemory` 하나입니다.

`MessageWindowChatMemory`는 지정된 최대 크기(기본값: 20개 메시지)까지 메시지 윈도우를 유지하는 챗 메모리 구현체입니다.
메시지 수가 이 한도를 초과하면 오래된 메시지는 제거되지만 시스템 메시지는 보존됩니다.
새로운 시스템 메시지가 추가되면 이전의 모든 시스템 메시지가 메모리에서 제거됩니다.
이를 통해 메모리 사용량을 제한된 상태로 유지하면서 대화에 가장 최근 컨텍스트를 항상 사용할 수 있도록 보장합니다.

`MessageWindowChatMemory`는 채팅 대화 메모리의 스토리지 구현을 제공하는 `ChatMemoryRepository` 추상화를 기반으로 동작합니다.
`InMemoryChatMemoryRepository`, `JdbcChatMemoryRepository`, `CassandraChatMemoryRepository`, `Neo4jChatMemoryRepository`, `MongoChatMemoryRepository`, `RedisChatMemoryRepository`를 포함한 여러 구현체를 사용할 수 있습니다.

::: warning
`MemoryAdvisor.CONVERSATION_ID` 매개변수는 모든 메모리 어드바이저에 **필수**입니다. 모든 호출 시 `.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))`를 통해 제공되어야 합니다. 이를 생략하면 `IllegalArgumentException`이 발생합니다. 기본 대화 ID는 없습니다.
:::

자세한 내용과 사용 예시는 [챗 메모리(Chat Memory)](./chat-memory.md) 문서를 참조하세요.

### MemoryAdvisor 마커 인터페이스 {#_memoryadvisor_marker_interface}

`MemoryAdvisor`는 `BaseChatMemoryAdvisor`가 확장하는 마커 인터페이스입니다.
`DefaultChatClient`는 이 마커를 사용하여 자동 등록 로직에서 다운스트림 메모리 어드바이저를 감지합니다.

`BaseChatMemoryAdvisor`를 상속하지 않지만 이 감지 과정에 참여해야 하는 커스텀 메모리 어드바이저는 `MemoryAdvisor`를 구현해야 합니다.

## 구현 참고 사항 {#_implementation_notes}

`ChatClient`에서 명령형 및 리액티브 프로그래밍 모델을 결합하여 사용하는 것은 이 API의 고유한 특징입니다.
일반적으로 애플리케이션은 리액티브이거나 명령형 중 하나만을 사용하며, 둘 다 사용하지는 않습니다.

- Model 구현체의 HTTP 클라이언트 상호 작용을 커스터마이징할 때는 RestClient와 WebClient를 모두 구성해야 합니다.
- 스트리밍은 리액티브 스택을 통해서만 지원됩니다.
  따라서 명령형 애플리케이션이라 하더라도 이러한 이유로 리액티브 스택(예: `spring-boot-starter-webflux`)을 포함해야 합니다.
- 비스트리밍은 서블릿 스택을 통해서만 지원됩니다.
  따라서 리액티브 애플리케이션이라 하더라도 이러한 이유로 서블릿 스택(예: `spring-boot-starter-web`)을 포함해야 하며 일부 호출이 블로킹될 수 있음을 감안해야 합니다.
- 툴 호출은 명령형으로 작동하므로 블로킹 워크플로가 발생합니다.
  이로 인해 부분적이거나 중단된 Micrometer 관찰(observation)이 발생할 수도 있습니다(예: ChatClient 스팬과 툴 호출 스팬이 연결되지 않고, 그로 인해 첫 번째 스팬이 불완전한 상태로 남음).
- 내장 어드바이저는 일반 호출에 대해서는 블로킹 작업을 수행하고, 스트리밍 호출에 대해서는 비블로킹(non-blocking) 작업을 수행합니다.
  어드바이저 스트리밍 호출에 사용되는 Reactor Scheduler는 각 Advisor 클래스의 Builder를 통해 구성할 수 있습니다.