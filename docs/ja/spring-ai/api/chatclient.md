# Chat Client API

`ChatClient` は、AIモデルと通信するための Fluent API を提供します。
同期プログラミングモデルとストリーミングプログラミングモデルの両方をサポートしています。

::: info
`ChatClient` における命令型（Imperative）プログラミングモデルとリアクティブ（Reactive）プログラミングモデルの併用については、このドキュメントの最後にある [実装に関する注意事項](./chatclient.md#_implementation_notes) を参照してください。
:::

Fluent API には、AIモデルへの入力として渡される [Prompt](./prompt.md#_prompt) の構成要素を組み立てるためのメソッドが用意されています。
`Prompt` には、AIモデルの出力や動作をガイドするための指示テキストが含まれます。APIの観点からは、プロンプトはメッセージのコレクションで構成されています。

AIモデルは主に2種類のメッセージを処理します。ユーザーからの直接的な入力であるユーザーメッセージと、会話をガイドするためにシステムによって生成されるシステムメッセージです。

これらのメッセージには多くの場合プレースホルダーが含まれており、ユーザー入力に基づいてAIモデルの応答をカスタマイズするために実行時に置換されます。

また、使用するAIモデルの名前や、生成される出力のランダム性や創造性を制御する temperature 設定など、指定可能な Prompt オプションもあります。

## ChatClient の作成 {#_creating_a_chatclient}

`ChatClient` は `ChatClient.Builder` オブジェクトを使用して作成されます。
任意の [ChatModel](./chatmodel.md) Spring Boot 自動設定用の自動設定された `ChatClient.Builder` インスタンスを取得するか、プログラムで作成できます。

### 自動設定された ChatClient.Builder の使用 {#_using_an_autoconfigured_chatclient_builder}

最もシンプルなユースケースでは、Spring AI が Spring Boot 自動設定を提供し、クラスにインジェクトするためのプロトタイプ `ChatClient.Builder` Bean を作成します。
以下は、シンプルなユーザーリクエストに対して `String` の応答を取得する簡単な例です。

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

このシンプルな例では、ユーザー入力によってユーザーメッセージの内容が設定されます。
`call()` メソッドはAIモデルにリクエストを送信し、`content()` メソッドはAIモデルの応答を `String` として返します。

### 複数のチャットモデルの操作 {#_working_with_multiple_chat_models}

単一のアプリケーション内で複数のチャットモデルを扱う必要が生じるシナリオはいくつかあります。

- タスクの種類ごとに異なるモデルを使用する（例: 複雑な推論には高性能なモデルを使用し、単純なタスクにはより高速で安価なモデルを使用する）
- 特定のモデルサービスが利用できない場合のフォールバックメカニズムを実装する
- 異なるモデルや構成の A/B テストを実施する
- ユーザーの好みに応じてモデルの選択肢を提供する
- 特化したモデルを組み合わせる（コード生成用に1つ、クリエイティブコンテンツ用に別のモデルなど）

デフォルトでは、Spring AI は単一の `ChatClient.Builder` Bean を自動設定します。
しかし、アプリケーション内で複数のチャットモデルを扱う必要がある場合があります。
このシナリオに対処する方法は以下のとおりです。

#### 単一のモデルタイプでの複数の ChatClient {#_multiple_chatclients_with_a_single_model_type}

このセクションでは、すべて同じ基盤となるモデルタイプを使用しながら、異なる設定を持つ複数の ChatClient インスタンスを作成する必要がある一般的なユースケースについて説明します。
自動設定された `ChatClient.Builder` はプロトタイプスコープであるため、インジェクションポイントごとに新しいインスタンスが作成され、これを利用できます。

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

#### 異なるモデルタイプ用の ChatClient {#_chatclients_for_different_model_types}

複数のAIモデルを扱う場合、`ChatClient.create(chatModel)` や `ChatClient.builder(chatModel)` を使用して個別の `ChatClient` Bean を定義したくなるかもしれません。
しかし、そうすると自動設定された `ChatClient.Builder` がバイパスされ、オブザーバビリティ（可観測性）や `ChatClientBuilderCustomizer` Bean が無視されることになります。

オブザーバビリティとカスタマイザーを保持するには、`ChatClientBuilderConfigurer` をインジェクトしてカスタムビルダーを作成する必要があります。
`ChatClientBuilderConfigurer` は、登録されているすべての `ChatClientBuilderCustomizer` Bean を適用し、自動設定が内部で行う処理と同様にオブザーバビリティを接続します。

アプリケーションコンテキスト内に複数の `ChatModel` Bean が存在する場合、Spring は曖昧さを解消できず、自動設定された `ChatClient.Builder` Bean の `ChatModel` 依存関係を解決できません。
これを解決するには、いずれかの `ChatClient` Bean に `@Primary` を付与します。手動で定義している場合は、いずれかの `ChatModel` Bean にも `@Primary` を付与する必要がある場合があります。あるいは、独自の `ChatClient.Builder` Bean を定義して、自動設定されたものをオーバーライドすることもできます。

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

その後、`@Qualifier` アノテーションを使用して、これらの Bean をアプリケーションコンポーネントにインジェクトできます。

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

#### 複数の OpenAI 互換 API エンドポイント {#_multiple_openai_compatible_api_endpoints}

ビルダーを使用して複数の `OpenAiChatModel` インスタンスを作成し、異なる OpenAI 互換 API に接続できます。
これは、複数のプロバイダーを扱う必要がある場合に特に便利です。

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

`ChatClient` の Fluent API では、オーバーロードされた `prompt` メソッドを使用して Fluent API を開始し、以下の3つの異なる方法でプロンプトを作成できます。

- `prompt()`: 引数なしのこのメソッドを使用すると、Fluent API の利用を開始し、プロンプトのユーザー、システム、その他の部分を組み立てることができます。
- `prompt(Prompt prompt)`: `Prompt` 引数を受け取るメソッドで、Prompt の非 Fluent API を使用して作成した `Prompt` インスタンスを渡すことができます。
- `prompt(String content)`: 前述のオーバーロードに似た便利なメソッドです。ユーザーのテキストコンテンツを受け取ります。

## ChatClient のレスポンス {#_chatclient_responses}

`ChatClient` API は、Fluent API を使用して AI モデルからのレスポンスをフォーマットするための複数の方法を提供します。

### ChatResponse の返却 {#_returning_a_chatresponse}

AI モデルからのレスポンスは、`[ChatResponse](./chatmodel.md#ChatResponse)` 型によって定義されたリッチな構造です。
これには、レスポンスがどのように生成されたかに関するメタデータが含まれ、それぞれが独自のメタデータを持つ [Generation](./chatmodel.md#Generation) と呼ばれる複数のレスポンスが含まれることもあります。
メタデータには、レスポンスの生成に使用されたトークン数（各トークンはおよそ単語の 3/4 に相当）が含まれます。
ホストされている AI モデルはリクエストごとに使用されたトークン数に基づいて課金されるため、この情報は重要です。

メタデータを含む `ChatResponse` オブジェクトを返す例を以下に示します。`call()` メソッドの後に `chatResponse()` を呼び出します。

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();
```

#### 終了理由カテゴリ（Finish Reason Categories） {#finish-reason-categories}

各 `Generation` は、モデルが停止した理由を各プロバイダーが使用する名前（`stop`、`end_turn`、`STOP`、`content_filter`、`refusal`、`SAFETY` など）でレポートします。
`getFinishReason()` はその元の名前を返します。
`getFinishReasonCategory()` は、すべてのプロバイダーで共通の `FinishReasonCategory` にそれをマッピングします。

| カテゴリ | 意味 |
| --- | --- |
| `COMPLETED` | モデルが回答を完了した。 |
| `TRUNCATED` | 長さまたはトークンの制限により回答が途中で切り詰められた。 |
| `TOOL_CALL` | モデルがツールの呼び出しを要求した。 |
| `FILTERED` | セーフティフィルターが回答を停止したか、モデルが回答を拒否した。 |
| `OTHER` | プロバイダー間で共通の意味を持たない理由、または Spring AI が認識していない理由。 |
| `UNSPECIFIED` | プロバイダーが理由を提供しなかった。 |

このカテゴリは、生の終了理由の横で読み取られます。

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

`ChatResponse.hasFinishReasonCategory(…)` は、レスポンスのいずれかの generation が特定のカテゴリで終了したかどうかを示します。

各チャットモデルは、プロバイダー独自の名前が何を意味するかを理解し、プロバイダーのレスポンス全体を参照できるため、独自の終了理由を分類します。
これにより、終了理由だけでは判断できない停止理由もカバーされます。

- OpenAI はモデルの拒否（refusal）を専用のフィールドでレポートし、通常の `stop` を返します。
  この場合、generation は `FILTERED` となり、拒否内容はメッセージの `refusal` メタデータに含まれます。
- Gemini と Ollama は、モデルがツールを要求した際に通常の停止をレポートします。
  この場合、generation は `TOOL_CALL` となります。

カスタムの `ChatModel` は、`ChatGenerationMetadata.builder().finishReasonCategory(…)` を使用してカテゴリを設定します。
カテゴリを持たない generation の場合、`stop`、`length`、`content_filter` などの一般的な名前に基づいて生の終了理由から派生されます。

ストリーム上では、各チャンクはそのチャンクが保持している内容によって分類されます。
OpenAI の拒否や、終了理由を含むチャンクが後続する Gemini のツール呼び出しなど、プロバイダーが複数のチャンクにまたがって報告する停止は、最後のチャンクのカテゴリにも、集約されたレスポンスのカテゴリにもなりません。

### エンティティの返却 {#_returning_an_entity}

返された `String` からマッピングされたエンティティクラスを返したいことがよくあります。
`entity()` メソッドはこの機能を提供します。

例えば、次の Java レコードがあるとします。

```java
record ActorFilms(String actor, List<String> movies) {}
```

以下に示すように、`entity()` メソッドを使用して AI モデルの出力をこのレコードに簡単にマッピングできます。

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class);
```

ジェネリックな List などの型を指定できる、`entity(ParameterizedTypeReference<T> type)` というシグネチャを持つオーバーロードされた `entity` メソッドもあります。

```java
List<ActorFilms> actorFilms = chatClient.prompt()
    .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorFilms>>() {});
```

#### 信頼性スイッチ: EntityParamSpec {#_reliability_switches_entityparamspec}

すべての `entity()` オーバーロードは、独立して構成可能な2つの動作を有効にするオプションの `Consumer<EntityParamSpec>` を受け入れます。

- `validateSchema()` — JSON レスポンスをエンティティスキーマと照合して検証し、失敗した場合はエラーフィードバックを伴って自動的にリトライします。
- `useProviderStructuredOutput()` — プロンプトテキストとしてではなく、API レベルの制約としてスキーマをプロバイダーに送信します。

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

これらのスイッチ、サポートされているプロバイダー、制限事項、および低レベルのコンバーター API の詳細については、[構造化出力（Structured Output）](./structured-output.md) のリファレンスを参照してください。

#### セーフティフィルターがレスポンスを停止した場合 {#_when_a_safety_filter_stops_the_response}

セーフティフィルターによって停止されたレスポンス、またはモデルが回答を拒否したレスポンスは、通常、空であるか、途中で切れているか、平文での拒否メッセージになります。
これは要求されたエンティティではないため、パースしようとすると理由が明確でないエラーで失敗します。
`entity()` が変換する generation が `FILTERED` [カテゴリ](#finish-reason-categories) で終了し、そのテキストが空であるか変換できない場合、`entity()` は `ContentFilteredException` をスローします。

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

パースエラーがあった場合、それが例外の原因（cause）になります。
フィルターされたレスポンスであっても正常に変換できる場合は、エンティティとして返されます。

ガードレールアドバイザーによる拒否も同様に、`ContentFilteredException` である `GuardrailRefusalException` としてレポートされます（[Advisors](./advisors.md) を参照）。

`responseEntity()` は、フィルターされたレスポンスに対して例外をスローしません。
エンティティを `null` としてレスポンスを返し、終了理由はレスポンスから読み取られます。
`content()`、`chatResponse()`、およびストリーミングは、プロバイダーから返された状態のままレスポンスを返します。

### ストリーミングレスポンス {#_streaming_responses}

`stream()` メソッドを使用すると、以下に示すように非同期レスポンスを取得できます。

```java

Flux<String> output = chatClient.prompt()
    .user("Tell me a joke")
    .stream()
    .content();
```

また、`Flux<ChatResponse> chatResponse()` メソッドを使用して `ChatResponse` をストリーミングすることもできます。

将来的には、リアクティブな `stream()` メソッドで Java エンティティを返せる便利なメソッドを提供する予定です。
それまでは、以下に示すように [Structured Output Converter](./structured-output/converters.md) を使用して、集約されたレスポンスを明示的に変換する必要があります。
これは、ドキュメントの後半で詳しく説明する Fluent API でのパラメータの使用例でもあります。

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

## プロンプトテンプレート {#_prompt_templates}

`ChatClient` の Fluent API を使用すると、実行時に置換される変数を含むテンプレートとしてユーザーおよびシステムのテキストを提供できます。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by {composer}")
            .param("composer", "John Williams"))
    .call()
    .content();
```

内部的には、ChatClient は指定された `TemplateRenderer` 実装に依存し、`PromptTemplate` クラスを使用してユーザーおよびシステムのテキストを処理し、変数を実行時に提供された値に置き換えます。
デフォルトでは、Spring AI は Terence Parr によって開発されたオープンソースの [StringTemplate](https://www.stringtemplate.org/) エンジンに基づく `StTemplateRenderer` 実装を使用します。

Spring AI は、テンプレート処理を行わない場合のために `NoOpTemplateRenderer` も提供しています。

::: info
`ChatClient` 上で（`.templateRenderer()` を介して）直接設定された `TemplateRenderer` は、`ChatClient` ビルダーチェーンで（`.user()` や `.system()` などを介して）直接定義されたプロンプトコンテンツにのみ適用されます。
独自のテンプレートカスタマイズメカニズムを持つ `QuestionAnswerAdvisor` などの [Advisors](./retrieval-augmented-generation.md#_questionansweradvisor) によって内部的に使用されるテンプレートには影響**しません**（[カスタムアドバイザーテンプレート](./retrieval-augmented-generation.md#_custom_template) を参照）。
:::

別のテンプレートエンジンを使用したい場合は、`TemplateRenderer` インターフェースのカスタム実装を直接 ChatClient に提供できます。また、デフォルトの `StTemplateRenderer` をそのまま使いつつ、カスタム構成を適用することも可能です。

例えば、デフォルトではテンプレート変数は `{}` 構文で識別されます。
プロンプトに JSON を含める予定がある場合は、JSON 構文との競合を避けるために異なる構文を使用したい場合があります。例えば、`<` と `>` をデリミタとして使用できます。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by <composer>")
            .param("composer", "John Williams"))
    .templateRenderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .call()
    .content();
```

## call() の戻り値 {#_call_return_values}

`ChatClient` で `call()` メソッドを指定した後のレスポンス型には、いくつかの異なるオプションがあります。

- `String content()`: レスポンスの文字列コンテンツを返します。
- `ChatResponse chatResponse()`: 複数の generation や、レスポンスの生成に使用されたトークン数などのレスポンスに関するメタデータを含む `ChatResponse` オブジェクトを返します。
- `ChatClientResponse chatClientResponse()`: `ChatResponse` オブジェクトと ChatClient の実行コンテキストを含む `ChatClientResponse` オブジェクトを返します。これにより、アドバイザーの実行中に使用された追加データ（RAG フローで取得された関連ドキュメントなど）にアクセスできます。
- Java の型を返す `entity()`

  - `entity(ParameterizedTypeReference<T> type)`: エンティティ型の `Collection` を返すために使用されます。
  - `entity(Class<T> type)`: 特定のエンティティ型を返すために使用されます。
  - `entity(StructuredOutputConverter<T> structuredOutputConverter)`: `String` をエンティティ型に変換するための `StructuredOutputConverter` のインスタンスを指定するために使用されます。
  - `entity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`: 上記と同様ですが、オプションの [EntityParamSpec](./chatclient.md#_entityparamspec) 設定を指定できます。
  - `entity(Class<T> type, Consumer<EntityParamSpec> spec)`: 上記と同様ですが、オプションの [EntityParamSpec](./chatclient.md#_entityparamspec) 設定を指定できます。
  - `entity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`: 上記と同様ですが、オプションの [EntityParamSpec](./chatclient.md#_entityparamspec) 設定を指定できます。

- `ChatResponse` と Java 型の両方を返す `responseEntity()`。これは、完全な AI モデルのレスポンス（メタデータや generation を含む）と構造化出力エンティティの両方に単一の呼び出しでアクセスする必要がある場合に役立ちます。

  - `responseEntity(Class<T> type)`: 完全な `ChatResponse` オブジェクトと特定のエンティティ型の両方を含む `ResponseEntity` を返すために使用されます。
  - `responseEntity(Class<T> type, Consumer<EntityParamSpec> spec)`: 上記と同様ですが、オプションの [EntityParamSpec](./chatclient.md#_entityparamspec) 設定を指定できます。
  - `responseEntity(ParameterizedTypeReference<T> type)`: 完全な `ChatResponse` オブジェクトとエンティティ型の `Collection` の両方を含む `ResponseEntity` を返すために使用されます。
  - `responseEntity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`: 上記と同様ですが、オプションの [EntityParamSpec](./chatclient.md#_entityparamspec) 設定を指定できます。
  - `responseEntity(StructuredOutputConverter<T> structuredOutputConverter)`: 完全な `ChatResponse` オブジェクトと、指定された `StructuredOutputConverter` を使用して変換されたエンティティの両方を含む `ResponseEntity` を返すために使用されます。
  - `responseEntity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`: 上記と同様ですが、オプションの [EntityParamSpec](./chatclient.md#_entityparamspec) 設定を指定できます。

`call()` の代わりに `stream()` メソッドを呼び出すこともできます。

::: info
`call()` メソッドを呼び出しても、実際には AI モデルの実行はトリガーされません。同期呼び出しとストリーミング呼び出しのどちらを使用するかを Spring AI に指示するだけです。
実際の AI モデルの呼び出しは、`content()`、`chatResponse()`、`responseEntity()` などのメソッドが呼び出されたときに発生します。
:::

## stream() の戻り値 {#_stream_return_values}

`ChatClient` で `stream()` メソッドを指定した後のレスポンス型には、いくつかのオプションがあります。

- `Flux<String> content()`: AI モデルによって生成されている文字列の `Flux` を返します。
- `Flux<ChatResponse> chatResponse()`: レスポンスに関する追加のメタデータを含む `ChatResponse` オブジェクトの `Flux` を返します。
- `Flux<ChatClientResponse> chatClientResponse()`: `ChatResponse` オブジェクトと ChatClient の実行コンテキストを含む `ChatClientResponse` オブジェクトの `Flux` を返します。これにより、アドバイザーの実行中に使用された追加データ（RAG フローで取得された関連ドキュメントなど）にアクセスできます。

## メッセージのメタデータ {#_message_metadata}

ChatClient は、ユーザーメッセージとシステムメッセージの両方にメタデータを追加することをサポートしています。
メタデータは、AI モデルや後続の処理で使用できるメッセージに関する追加のコンテキストと情報を提供します。

### ユーザーメッセージへのメタデータの追加 {#_adding_metadata_to_user_messages}

`metadata()` メソッドを使用して、ユーザーメッセージにメタデータを追加できます。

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

### システムメッセージへのメタデータの追加 {#_adding_metadata_to_system_messages}

同様に、システムメッセージにメタデータを追加できます。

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

### デフォルトメタデータのサポート {#_default_metadata_support}

ChatClient ビルダーレベルでデフォルトのメタデータを設定することもできます。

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

### メタデータのバリデーション {#_metadata_validation}

ChatClient はデータの整合性を確保するためにメタデータを検証します。

- メタデータのキーは null や空にできません
- メタデータの値は null にできません
- Map を渡す場合、キーと値のどちらにも null 要素を含めることはできません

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

### メタデータへのアクセス {#_accessing_metadata}

メタデータは生成された UserMessage および SystemMessage オブジェクトに含まれており、メッセージの `getMetadata()` メソッドを介してアクセスできます。
これは、アドバイザーでメッセージを処理する場合や、会話履歴を調査する場合に特に役立ちます。

## デフォルト設定の使用 {#_using_defaults}

`@Configuration` クラスでデフォルトのシステムテキストを持つ `ChatClient` を作成すると、実行時のコードが簡潔になります。
デフォルトを設定することで、`ChatClient` を呼び出す際にユーザーテキストを指定するだけで済み、実行時コードのパスでリクエストごとにシステムテキストを設定する必要がなくなります。

### デフォルトのシステムテキスト {#_default_system_text}

次の例では、海賊の声で常に応答するようにシステムテキストを設定します。
実行時コードでシステムテキストを重複して記述することを避けるため、`@Configuration` クラスで `ChatClient` インスタンスを作成します。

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

そして、それを呼び出す `@RestController` を作成します。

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

curl を使用してアプリケーションのエンドポイントを呼び出すと、結果は次のようになります。

```bash
❯ curl localhost:8080/ai/simple
{"completion":"Why did the pirate go to the comedy club? To hear some arrr-rated jokes! Arrr, matey!"}
```

### パラメータ付きのデフォルトシステムテキスト {#_default_system_text_with_parameters}

次の例では、設計時ではなく実行時に補完の声（トーン）を指定するために、システムテキスト内でプレースホルダーを使用します。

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

httpie を使用してアプリケーションのエンドポイントを呼び出すと、結果は次のようになります。

```
http localhost:8080/ai voice=='Robert DeNiro'
{
    "completion": "You talkin' to me? Okay, here's a joke for ya: Why couldn't the bicycle stand up by itself? Because it was two tired! Classic, right?"
}
```

### その他のデフォルト設定 {#_other_defaults}

`ChatClient.Builder` レベルでは、デフォルトのプロンプト構成を指定できます。

- `defaultOptions(ChatOptions chatOptions)`: `ChatOptions` クラスで定義されたポータブルなオプション、または `OpenAiChatOptions` などのモデル固有のオプションを渡します。
  モデル固有の `ChatOptions` 実装の詳細については、JavaDoc を参照してください。
- `defaultTools(Object… tools)`: すべてのリクエストで利用可能になる1つ以上のデフォルトツールを登録します。`ToolCallback`、`ToolCallbackProvider`、または `@Tool` アノテーション付きメソッドを持つ POJO の混在を受け入れます。
- `defaultToolContext(Map<String, Object> toolContext)`: ツール実行のデフォルトコンテキストを設定します。
- `defaultSystem(String text)`, `defaultSystem(Resource text)`, `defaultSystem(Consumer<PromptSystemSpec> systemSpecConsumer)`: デフォルトのシステムテキストを定義するメソッドです。
- `defaultUser(String text)`, `defaultUser(Resource text)`, `defaultUser(Consumer<UserSpec> userSpecConsumer)`: ユーザーテキストを定義するメソッドです。
  `Consumer<UserSpec>` を使用すると、ラムダを使用してユーザーテキストとデフォルトパラメータを指定できます。
- `defaultTemplateRenderer(TemplateRenderer templateRenderer)`: プロンプトテンプレート用のデフォルト `TemplateRenderer` を設定します。
- `defaultAdvisors(Advisor… advisor)`, `defaultAdvisors(List<Advisor> advisors)`: Advisor を使用すると、`Prompt` の作成に使用されるデータを変更できます。
  `QuestionAnswerAdvisor` 実装は、ユーザーテキストに関連するコンテキスト情報をプロンプトに追加することで、`Retrieval Augmented Generation`（検索拡張生成）パターンを可能にします。
- `defaultAdvisors(Consumer<AdvisorSpec> advisorSpecConsumer)`: `AdvisorSpec` を使用して複数のアドバイザーを設定するための `Consumer` を定義できます。アドバイザーは、最終的な `Prompt` の作成に使用されるデータを変更できます。
  `Consumer<AdvisorSpec>` を使用すると、ラムダを指定してアドバイザーを追加できます。例えば、ユーザーテキストに基づいて関連するコンテキスト情報をプロンプトに追加することで `Retrieval Augmented Generation` をサポートする `QuestionAnswerAdvisor` などです。

これらのデフォルトは、`default` プレフィックスのない対応するメソッドを使用して、実行時にオーバーライドできます。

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

## ChatClient の変更（Mutating） {#_mutating_the_chatclient}

`mutate()` メソッドを使用すると、既存のクライアントから設定を複製した新しい `ChatClient`（または `ChatClientRequestSpec`）を作成できます。

- `ChatClient` の場合: `Builder mutate()` は、クライアントのデフォルト設定で初期化された `ChatClient.Builder` を返します。
- `ChatClientRequestSpec` の場合: `Builder mutate()` は、リクエストの現在の設定で初期化された `ChatClient.Builder` を返します。

これは、すべてのオプションを再定義することなく、派生したクライアントやリクエストを作成するのに役立ちます。

## アドバイザー（Advisors） {#_advisors}

[Advisors API](./advisors.md) は、Spring アプリケーションにおいて AI 主導のインタラクションをインターセプト、変更、強化するための柔軟かつ強力な方法を提供します。

ユーザーテキストを指定して AI モデルを呼び出す際の一般的なパターンは、コンテキストデータを用いてプロンプトを追加または拡張することです。

このコンテキストデータにはさまざまな種類があります。一般的な種類は以下のとおりです。

- ***独自のデータ***: AI モデルがトレーニングされていないデータです。
  モデルが同様のデータを見たことがある場合でも、追加されたコンテキストデータがレスポンスの生成において優先されます。
- ***会話履歴***: チャットモデルの API はステートレスです。
  AI モデルに名前を伝えても、その後のやり取りでは記憶していません。
  レスポンスを生成する際に過去のインタラクションが考慮されるようにするには、リクエストごとに会話履歴を送信する必要があります。

### ChatClient でのアドバイザー設定 {#_advisor_configuration_in_chatclient}

ChatClient Fluent API は、アドバイザーを設定するための `AdvisorSpec` インターフェースを提供します。
このインターフェースは、パラメータの追加、複数のパラメータの一括設定、およびチェーンへの1つ以上のアドバイザーの追加を行うメソッドを提供します。

```java
interface AdvisorSpec {
    AdvisorSpec param(String k, Object v);
    AdvisorSpec params(Map<String, Object> p);
    AdvisorSpec advisors(Advisor... advisors);
    AdvisorSpec advisors(List<Advisor> advisors);
}
```

::: warning
アドバイザーがチェーンに追加される順序は実行シーケンスを決定するため、極めて重要です。
各アドバイザーは何らかの方法でプロンプトまたはコンテキストを変更し、あるアドバイザーによって行われた変更はチェーン内の次のアドバイザーに渡されます。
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

この設定では、まず `MessageChatMemoryAdvisor` が実行され、会話履歴がプロンプトに追加されます。
その後、`QuestionAnswerAdvisor` がユーザーの質問と追加された会話履歴に基づいて検索を実行するため、より関連性の高い結果が得られる可能性があります。

::: info
`MemoryAdvisor.CONVERSATION_ID` は、メモリ系列のアドバイザーを使用するすべての呼び出しで `.param()` 経由で提供される必要があります。省略すると、実行時に `IllegalArgumentException` がスローされます。
:::

[Question Answer Advisor についての詳細はこちら](./retrieval-augmented-generation.md#_questionansweradvisor)

### 検索拡張生成（Retrieval Augmented Generation） {#_retrieval_augmented_generation}

[検索拡張生成（Retrieval Augmented Generation）](./retrieval-augmented-generation.md) ガイドを参照してください。

### ロギング {#_logging}

`SimpleLoggerAdvisor` は、`ChatClient` の `request` および `response` データをログに記録するアドバイザーです。
これは、AI インタラクションのデバッグや監視に役立ちます。

::: tip
Spring AI は、LLM およびベクトルストアのインタラクションに対するオブザーバビリティをサポートしています。
詳細については、[オブザーバビリティ（Observability）](../observability/index.md) ガイドを参照してください。
:::

ロギングを有効にするには、ChatClient の作成時にアドバイザーチェーンに `SimpleLoggerAdvisor` を追加します。
チェーンの末尾付近に追加することをお勧めします。

```java
ChatResponse response = ChatClient.create(chatModel).prompt()
        .advisors(new SimpleLoggerAdvisor())
        .user("Tell me a joke?")
        .call()
        .chatResponse();
```

ログを確認するには、アドバイザーパッケージのログレベルを `DEBUG` に設定します。

```text
logging.level.org.springframework.ai.chat.client.advisor=DEBUG
```

これを `application.properties` または `application.yaml` ファイルに追加します。

以下のコンストラクタを使用して、`AdvisedRequest` および `ChatResponse` からどのデータをログに記録するかをカスタマイズできます。

```java
SimpleLoggerAdvisor(
    Function<ChatClientRequest, String> requestToString,
    Function<ChatResponse, String> responseToString,
    int order
)
```

使用例:

```java
SimpleLoggerAdvisor customLogger = new SimpleLoggerAdvisor(
    request -> "Custom request: " + request.prompt().getUserMessage(),
    response -> "Custom response: " + response.getResult(),
    0
);
```

これにより、特定のニーズに合わせてログに記録される情報を調整できます。

::: tip
本番環境では、機密情報のロギングに注意してください。
:::

### ツール呼び出し（Tool Calling） {#_tool_calling}

`ChatClient` は、自動登録が明示的に無効化されていない限り（後述）、アドバイザーチェーンに常に `ToolCallingAdvisor` を自動登録します。
これにより、呼び出しで静的なツールが設定されていない場合でも、別のアドバイザーによって実行時に動的にインジェクトされたツールが正しく処理されるようになります。

```java
String response = ChatClient.builder(chatModel)
    .build()
    .prompt("What day is tomorrow?")
    .tools(new DateTimeTools())   // ToolCallingAdvisor is auto-registered
    .call()
    .content();
```

`ToolCallingAdvisor` は、デフォルトで `Ordered.HIGHEST_PRECEDENCE + 300` に登録されます。

#### 自動登録の無効化 {#_disabling_auto_registration}

##### グローバル（すべての呼び出し） {#_globally_all_calls}

自動設定された `ChatClient` から行われるすべての呼び出しに対して自動登録を無効にするには、`spring.ai.chat.client.tool-calling.enabled=false` を設定します。

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

このプロパティが設定されている場合でも、ツールは定義として AI モデルに送信されますが、レスポンス内のツール呼び出しは自動的に実行されません。
ループを自身で制御するには、[ユーザー制御のツール実行](./tools.md#user-controlled-tool-execution) を使用してください。

##### 呼び出し単位 {#_per_call}

`AdvisorParams.toolCallingAdvisorAutoRegister(false)` を使用して、単一の呼び出しに対して自動登録を無効にできます。

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

または、独自の `ToolCallingAdvisor`（または `ToolAdvisor` を実装した他のアドバイザー）を提供することもできます。その場合、チェーンにすでに `ToolAdvisor` が含まれているため、自動登録は自動的に抑制されます。

カスタムアドバイザーは `.advisors()` 経由で渡すことができます。

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(customAdvisor)    // auto-registration suppressed
    .call()
    .content();
```

#### デフォルトの ToolCallingAdvisor のカスタマイズ {#_customizing_the_default_toolcallingadvisor}

`spring.ai.chat.client.tool-calling.*` プロパティは、自動設定される `ToolCallingAdvisor` を制御します。

| プロパティ | デフォルト | 説明 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.enabled` | `true` | すべての呼び出しで `ToolCallingAdvisor` の自動登録を無効にするには `false` に設定します。ツールはモデルに送信されますが、ツール呼び出しは自動実行されません。 |
| `spring.ai.chat.client.tool-calling.advisor-order` | `Ordered.HIGHEST_PRECEDENCE + 300` | アドバイザーチェーン内の自動登録された `ToolCallingAdvisor` の位置。 |

##### Spring Boot: アドバイザーの順序プロパティ {#_spring_boot_advisor_order_property}

自動登録されたアドバイザーを調整する最も簡単な方法は、`spring.ai.chat.client.tool-calling.advisor-order` プロパティを使用することです。
これは、アドバイザーチェーンのどこに `ToolCallingAdvisor` を挿入するかを制御します。

```properties
spring.ai.chat.client.tool-calling.advisor-order=0
```

この値は、ツール呼び出しループの*内部*で実行される（すなわち、イテレーションごとに繰り返される）アドバイザーの順序より小さく、かつループの*外部*で実行される（すなわち、ユーザーリクエストごとに1回だけ実行される）アドバイザーより大きくする必要があります。
デフォルトは `ToolCallingAdvisor.DEFAULT_ORDER` です。

##### Spring Boot: ユーザー制御のツール実行 {#_spring_boot_user_controlled_tool_execution}

ツール呼び出しループの各イテレーションを観察する場合（例えば、中間チャンクを UI に転送する場合など）は、呼び出しごとに自動登録アドバイザーを無効にし、`AdvisorParams.toolCallingAdvisorAutoRegister(false)` を使用して自身でループを制御します。
完全な例については、[ユーザー制御のツール実行 — ChatClient を使用](./tools.md#user-controlled-tool-execution) を参照してください。

##### Spring Boot: カスタム `ToolCallingAdvisor.Builder` Bean {#_spring_boot_custom_toolcallingadvisor_builder_bean}

カスタムの `ToolCallingManager` を提供するなど、より高度なカスタマイズを行う場合は、`ToolCallingAdvisor.Builder<?>` Bean を宣言します。
自動設定された Bean には Spring Boot の `@ConditionalOnMissingBean` が付いているため、ユーザーが定義した Bean が優先されます。

```java
@Bean
ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager myToolCallingManager) {
    return ToolCallingAdvisor.builder()
        .toolCallingManager(myToolCallingManager)
        .advisorOrder(Ordered.LOWEST_PRECEDENCE);
}
```

その後、`ChatClient.Builder` Bean はこのカスタムビルダーで自動的にワイヤリングされます。

##### Spring Boot を使用しない場合 {#_without_spring_boot}

Spring Boot の自動設定を使用しない場合は、事前設定された `ToolCallingAdvisor.Builder` を `ChatClient.builder()` に直接渡します。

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

#### ToolAdvisor マーカーインターフェース {#_tooladvisor_marker_interface}

`ToolAdvisor` は、アドバイザーチェーンがすでにツール実行を処理していることを `ChatClient` に通知するマーカーインターフェースです。カスタムアドバイザーにこのインターフェースを実装すると、2つ目の `ToolCallingAdvisor` が自動登録されるのを防ぎます。

詳細については、[ループの拡張: カスタム ToolAdvisor](./tools.md#extending-the-loop) を参照してください。

## チャットメモリ {#_chat_memory}

::: info
`MessageChatMemoryAdvisor` および `ChatMemory` API は 2.1.0 以降非推奨となり、3.0.0 で削除される予定です。[セッションメモリ（session memory）](./session.md) を推奨します。[セッションメモリへの移行](./chat-memory.md#chat-memory-migration) を参照してください。
:::

`ChatMemory` インターフェースは、チャットの会話メモリ用のストレージを表します。
会話へのメッセージの追加、会話からのメッセージの取得、会話履歴のクリアを行うメソッドを提供します。

現在、組み込みの実装として `MessageWindowChatMemory` の1つが存在します。

`MessageWindowChatMemory` は、指定された最大サイズ（デフォルト: 20 メッセージ）までのメッセージウィンドウを保持するチャットメモリ実装です。
メッセージ数がこの制限を超えると、古いメッセージは削除（エビクト）されますが、システムメッセージは保持されます。
新しいシステムメッセージが追加された場合、以前のすべてのシステムメッセージはメモリから削除されます。
これにより、メモリ使用量を一定に保ちながら、会話で常に最新のコンテキストを利用できるようにします。

`MessageWindowChatMemory` は、チャット会話メモリのストレージ実装を提供する `ChatMemoryRepository` 抽象化によって支えられています。
`InMemoryChatMemoryRepository`、`JdbcChatMemoryRepository`、`CassandraChatMemoryRepository`、`Neo4jChatMemoryRepository`、`MongoChatMemoryRepository`、`RedisChatMemoryRepository` など、利用可能ないくつかの実装があります。

::: warning
`MemoryAdvisor.CONVERSATION_ID` パラメータは、すべてのメモリアドバイザーで**必須**です。`.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))` を介して呼び出しごとに提供する必要があります。省略すると `IllegalArgumentException` がスローされます。デフォルトの会話 ID は存在しません。
:::

詳細および使用例については、[チャットメモリ](./chat-memory.md) のドキュメントを参照してください。

### MemoryAdvisor マーカーインターフェース {#_memoryadvisor_marker_interface}

`MemoryAdvisor` は、`BaseChatMemoryAdvisor` によって拡張されるマーカーインターフェースです。
`DefaultChatClient` は、自動登録ロジックにおいて後続のメモリアドバイザーを検出するためにこのマーカーを使用します。

`BaseChatMemoryAdvisor` を拡張していないものの、この検出に参加させたいカスタムメモリアドバイザーは、`MemoryAdvisor` を実装する必要があります。

## 実装に関する注意事項 {#_implementation_notes}

`ChatClient` における命令型（Imperative）プログラミングモデルとリアクティブ（Reactive）プログラミングモデルの併用は、この API のユニークな側面です。
通常、アプリケーションはリアクティブまたは命令型のいずれかであり、両方が混在することはありません。

- Model 実装の HTTP クライアントインタラクションをカスタマイズする場合、RestClient と WebClient の両方を設定する必要があります。
- ストリーミングはリアクティブスタックを介してのみサポートされます。
  そのため、命令型アプリケーションであってもリアクティブスタック（例: spring-boot-starter-webflux）を含める必要があります。
- 非ストリーミングは Servlet スタックを介してのみサポートされます。
  そのため、リアクティブアプリケーションであっても Servlet スタック（例: spring-boot-starter-web）を含める必要があり、一部の呼び出しはブロッキング処理となることが想定されます。
- ツール呼び出しは命令型であり、ブロッキングワークフローにつながります。
  これにより、Micrometer の Observation（オブザベーション）が部分的または中断された状態になることもあります（例: ChatClient のスパンとツール呼び出しのスパンが接続されず、前者が不完全なまま残るなど）。
- 組み込みのアドバイザーは、標準的な呼び出しに対してはブロッキング操作を実行し、ストリーミング呼び出しに対しては非ブロッキング操作を実行します。
  アドバイザーのストリーミング呼び出しで使用される Reactor の Scheduler は、各 Advisor クラスの Builder 経由で設定できます。