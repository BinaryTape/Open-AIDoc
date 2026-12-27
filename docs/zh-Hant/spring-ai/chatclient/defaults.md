# 預設值與變更

## 使用預設值 {#_using_defaults}

在 `@Configuration` 類別中建立帶有預設系統文字的 `ChatClient`，可以簡化執行期程式碼。
透過設定預設值，你在呼叫 `ChatClient` 時只需指定使用者文字，而無需在執行期程式碼路徑中為每個請求都設定系統文字。

### 預設系統文字 {#_default_system_text}

在以下範例中，我們將設定系統文字始終以海盜的語氣回覆。
為了避免在執行期程式碼中重複編寫系統文字，我們將在 `@Configuration` 類別中建立一個 `ChatClient` 執行個體。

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

以及一個呼叫它的 `@RestController`：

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

透過 curl 呼叫應用程式端點時，結果如下：

```bash
❯ curl localhost:8080/ai/simple
{"completion":"Why did the pirate go to the comedy club? To hear some arrr-rated jokes! Arrr, matey!"}
```

### 帶參數的預設系統文字 {#_default_system_text_with_parameters}

在以下範例中，我們將在系統文字中使用占位符號，以便在執行期而非設計期指定補全的語氣。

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

透過 httpie 呼叫應用程式端點時，結果如下：

```
http localhost:8080/ai voice=='Robert DeNiro'
{
    "completion": "You talkin' to me? Okay, here's a joke for ya: Why couldn't the bicycle stand up by itself? Because it was two tired! Classic, right?"
}
```

### 其他預設值 {#_other_defaults}

在 `ChatClient.Builder` 層級，你可以指定預設的 prompt 配置。

- `defaultOptions(ChatOptions.Builder chatOptions)`：傳入來自 `ChatOptions.builder()` 的可移植選項建構器，或是如 `OpenAiChatOptions.builder()` 的模型專屬選項建構器。
  有關可用選項，請參閱 [Chat Options](../models/chat.md#_chat_options) 以及你的模型提供商選項。
- `defaultTools(Object… tools)`：註冊一個或多個可用於每個請求的預設工具。
  接受 `ToolCallback`、`ToolCallbackProvider` 或帶有 `@Tool` 註解方法的 POJO 之異質組合。
- `defaultToolContext(Map<String, Object> toolContext)`：為工具執行設定預設上下文。
- `defaultSystem(String text)`、`defaultSystem(Resource text)`、`defaultSystem(Consumer<PromptSystemSpec> systemSpecConsumer)`：這些方法讓你可以定義預設系統文字。
- `defaultUser(String text)`、`defaultUser(Resource text)`、`defaultUser(Consumer<PromptUserSpec> userSpecConsumer)`：這些方法讓你可以定義使用者文字。
  `Consumer<PromptUserSpec>` 允許你使用 Lambda 來指定使用者文字及任何預設參數。
- `defaultTemplateRenderer(TemplateRenderer templateRenderer)`：為 prompt 範本設定預設的 `TemplateRenderer`。
- `defaultAdvisors(Advisor… advisor)`、`defaultAdvisors(List<Advisor> advisors)`：Advisor 允許修改用於建立 `Prompt` 的資料。
  `QuestionAnswerAdvisor` 實作透過在 prompt 中附加與使用者文字相關的上下文資訊，來啟用檢索增強生成（Retrieval Augmented Generation）模式。
- `defaultAdvisors(Consumer<AdvisorSpec> advisorSpecConsumer)`：此方法允許你定義一個 `Consumer`，以使用 `AdvisorSpec` 配置多個 Advisor。
  Advisor 可以修改用於建立最終 `Prompt` 的資料。
  `Consumer<AdvisorSpec>` 讓你可以指定一個 Lambda 來新增 Advisor，例如 `QuestionAnswerAdvisor`，它透過根據使用者文字在 prompt 中附加相關的上下文資訊來支援檢索增強生成（Retrieval Augmented Generation）。

你可以在執行期使用不帶 `default` 前綴的對應方法來覆寫這些預設值。

- `options(ChatOptions.Builder optionsCustomizer)`
- `tools(Object… tools)`
- `toolContext(Map<String, Object> toolContext)`
- `messages(Message… messages)`、`messages(List<Message> messages)`
- `system(String text)`、`system(Resource text)`、`system(Consumer<PromptSystemSpec> systemSpecConsumer)`
- `user(String text)`、`user(Resource text)`、`user(Consumer<PromptUserSpec> userSpecConsumer)`
- `templateRenderer(TemplateRenderer templateRenderer)`
- `advisors(Advisor… advisor)`、`advisors(List<Advisor> advisors)`
- `advisors(Consumer<AdvisorSpec> advisorSpecConsumer)`

執行期數值與預設值會以不同的方式結合：

- `tools(…)` 會將工具新增至預設工具中：該請求同時擁有透過 `defaultTools(…)` 註冊的工具與其本身的工具。
- `advisors(…)` 會將 Advisor 新增至預設 Advisor 中。
- `toolContext(…)` 會將項目新增至預設工具上下文中，並取代具有相同鍵（key）的項目。
- `options(…)` 會取代透過 `defaultOptions(…)` 設定的選項。
  其結果會套用於聊天模型本身的預設選項之上。
- `system(…)` 與 `user(…)` 在設定文字時會取代預設文字，並將其參數與元資料新增至預設的參數與元資料中。

![請求值如何與 ChatClient 預設值結合](/spring-ai/spring-ai-chat-client-defaults.svg)

例如，以 `spring.ai.openai.chat.model=gpt-5.4-mini` 作為模型的預設值：

```java
// chatClientBuilder: 自動設定的 ChatClient.Builder
ChatClient chatClient = chatClientBuilder
    .defaultOptions(ChatOptions.builder().model("gpt-5.4"))
    .build();

// gpt-5.4: 用戶端預設值，套用於模型的選項之上
chatClient.prompt("Summarize this contract").call().content();

// gpt-5.4-mini，具備低推理力度 (low reasoning effort)：請求選項取代了用戶端預設值，
// 因此模型再次取自模型的選項
chatClient.prompt("Summarize this contract")
    .options(OpenAiChatOptions.builder().reasoningEffort("low"))
    .call()
    .content();
```

若要保留用戶端預設值（例如模型），請在請求選項中再次設定它。
有關可移植與模型專屬選項，以及直接呼叫 `ChatModel` 如何使用它們，請參閱 [Chat Options](../models/chat.md#_chat_options)。

## 變更 ChatClient {#_mutating_the_chatclient}

你可以使用 `mutate()` 方法，複製現有設定來建立新的 `ChatClient`（或 `ChatClientRequestSpec`）：

- 在 `ChatClient` 上：`Builder mutate()` 會傳回以該用戶端預設設定初始化的 `ChatClient.Builder`。
- 在 `ChatClientRequestSpec` 上：`Builder mutate()` 會傳回以該請求目前設定初始化的 `ChatClient.Builder`。
- 在 `ChatClient.Builder` 上：`Builder clone()` 會傳回一個帶有該建構器預設值複本的新建構器。
  對複本所做的變更不會影響原始建構器。

這在建立衍生用戶端或請求時非常有用，無需重新定義所有選項。