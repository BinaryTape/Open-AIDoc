# デフォルトとミューテーション

## デフォルトの使用 {#_using_defaults}

`@Configuration` クラスでデフォルトのシステムテキストを指定して `ChatClient` を作成すると、実行時コードがシンプルになります。
デフォルト値を設定することで、`ChatClient` の呼び出し時にはユーザーテキストを指定するだけで済み、実行時のコードパスでリクエストごとにシステムテキストを設定する必要がなくなります。

### デフォルトのシステムテキスト {#_default_system_text}

以下の例では、常に海賊のような口調で応答するようにシステムテキストを設定します。
実行時コードでシステムテキストを繰り返し指定するのを避けるため、`@Configuration` クラスで `ChatClient` インスタンスを作成します。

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

そして、それを呼び出す `@RestController` です:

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

curl 経由でアプリケーションのエンドポイントを呼び出すと、結果は次のようになります:

```bash
❯ curl localhost:8080/ai/simple
{"completion":"Why did the pirate go to the comedy club? To hear some arrr-rated jokes! Arrr, matey!"}
```

### パラメーター付きのデフォルトシステムテキスト {#_default_system_text_with_parameters}

以下の例では、設計時ではなく実行時に補完（completion）の口調を指定するために、システムテキスト内でプレースホルダーを使用します。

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

httpie 経由でアプリケーションのエンドポイントを呼び出すと、結果は次のようになります:

```
http localhost:8080/ai voice=='Robert DeNiro'
{
    "completion": "You talkin' to me? Okay, here's a joke for ya: Why couldn't the bicycle stand up by itself? Because it was two tired! Classic, right?"
}
```

### その他のデフォルト設定 {#_other_defaults}

`ChatClient.Builder` レベルでは、デフォルトのプロンプト構成を指定できます。

- `defaultOptions(ChatOptions.Builder chatOptions)`: `ChatOptions.builder()` からのポータブルオプション、または `OpenAiChatOptions.builder()` などのモデル固有オプションのビルダーを渡します。利用可能なオプションについては、[Chat Options](../models/chat.md#_chat_options) および各モデルプロバイダーのオプションを参照してください。
- `defaultTools(Object… tools)`: すべてのリクエストで利用可能になる1つ以上のデフォルトツールを登録します。`ToolCallback`、`ToolCallbackProvider`、または `@Tool` アノテーション付きメソッドを持つ POJO の混在を受け入れます。
- `defaultToolContext(Map<String, Object> toolContext)`: ツール実行用のデフォルトコンテキストを設定します。
- `defaultSystem(String text)`, `defaultSystem(Resource text)`, `defaultSystem(Consumer<PromptSystemSpec> systemSpecConsumer)`: これらのメソッドにより、デフォルトのシステムテキストを定義できます。
- `defaultUser(String text)`, `defaultUser(Resource text)`, `defaultUser(Consumer<PromptUserSpec> userSpecConsumer)`: これらのメソッドにより、ユーザーテキストを定義できます。`Consumer<PromptUserSpec>` を使用すると、ラムダを使ってユーザーテキストおよび任意のデフォルトパラメーターを指定できます。
- `defaultTemplateRenderer(TemplateRenderer templateRenderer)`: プロンプトテンプレート用のデフォルトの `TemplateRenderer` を設定します。
- `defaultAdvisors(Advisor… advisor)`, `defaultAdvisors(List<Advisor> advisors)`: Advisor は `Prompt` の作成に使用されるデータを変更できるようにします。`QuestionAnswerAdvisor` 実装は、ユーザーテキストに関連するコンテキスト情報をプロンプトに追加することで、Retrieval Augmented Generation（検索拡張生成）のパターンを実現します。
- `defaultAdvisors(Consumer<AdvisorSpec> advisorSpecConsumer)`: このメソッドを使用すると、`AdvisorSpec` を使用して複数の Advisor を構成する `Consumer` を定義できます。Advisor は最終的な `Prompt` を作成するために使用されるデータを変更できます。`Consumer<AdvisorSpec>` を使用すると、ラムダを指定して Advisor を追加できます。たとえば、ユーザーテキストに基づいて関連するコンテキスト情報をプロンプトに追加し、Retrieval Augmented Generation をサポートする `QuestionAnswerAdvisor` などがあります。

これらのデフォルト設定は、`default` プレフィックスのない対応するメソッドを使用して実行時にオーバーライドできます。

- `options(ChatOptions.Builder optionsCustomizer)`
- `tools(Object… tools)`
- `toolContext(Map<String, Object> toolContext)`
- `messages(Message… messages)`, `messages(List<Message> messages)`
- `system(String text)`, `system(Resource text)`, `system(Consumer<PromptSystemSpec> systemSpecConsumer)`
- `user(String text)`, `user(Resource text)`, `user(Consumer<PromptUserSpec> userSpecConsumer)`
- `templateRenderer(TemplateRenderer templateRenderer)`
- `advisors(Advisor… advisor)`, `advisors(List<Advisor> advisors)`
- `advisors(Consumer<AdvisorSpec> advisorSpecConsumer)`

実行時の値は、デフォルト値とさまざまな方法で結合されます:

- `tools(…)` はデフォルトツールにツールを追加します。リクエストには `defaultTools(…)` で登録されたツールと独自に指定されたツールの両方が含まれます。
- `advisors(…)` はデフォルトの Advisor に Advisor を追加します。
- `toolContext(…)` はデフォルトのツールコンテキストにエントリを追加し、同じキーを持つエントリを置き換えます。
- `options(…)` は `defaultOptions(…)` で設定されたオプションを置き換えます。その結果はチャットモデル自体のデフォルトオプションに対して適用されます。
- `system(…)` および `user(…)` は、テキストを設定した際にデフォルトテキストを置き換え、そのパラメーターとメタデータをデフォルトのものに追加します。

![How request values combine with the ChatClient defaults](/spring-ai/spring-ai-chat-client-defaults.svg)

たとえば、モデルのデフォルトとして `spring.ai.openai.chat.model=gpt-5.4-mini` が設定されている場合:

```java
// chatClientBuilder: 自動構成された ChatClient.Builder
ChatClient chatClient = chatClientBuilder
    .defaultOptions(ChatOptions.builder().model("gpt-5.4"))
    .build();

// gpt-5.4: モデルのオプションと結合されたクライアントのデフォルト
chatClient.prompt("Summarize this contract").call().content();

// gpt-5.4-mini（low reasoning effort）: リクエストのオプションがクライアントのデフォルトを置き換えるため、
// モデルは再びモデルのオプションから取得される
chatClient.prompt("Summarize this contract")
    .options(OpenAiChatOptions.builder().reasoningEffort("low"))
    .call()
    .content();
```

モデルなど、クライアントのデフォルト値を保持したい場合は、リクエストオプションで再度設定してください。
ポータブルオプションやモデル固有のオプション、および `ChatModel` の直接呼び出しがそれらをどのように使用するかについては、[Chat Options](../models/chat.md#_chat_options) を参照してください。

## ChatClient の変更（ミューテーション） {#_mutating_the_chatclient}

`mutate()` メソッドを使用すると、既存のインスタンスから設定を複製して新しい `ChatClient`（または `ChatClientRequestSpec`）を作成できます:

- `ChatClient` の場合: `Builder mutate()` は、クライアントのデフォルト設定で初期化された `ChatClient.Builder` を返します。
- `ChatClientRequestSpec` の場合: `Builder mutate()` は、リクエストの現在の設定で初期化された `ChatClient.Builder` を返します。
- `ChatClient.Builder` の場合: `Builder clone()` は、ビルダーのデフォルト設定のコピーを持つ新しいビルダーを返します。コピーへの変更は元のビルダーには影響しません。

これは、すべてのオプションを再定義することなく、派生したクライアントやリクエストを作成するのに便利です。