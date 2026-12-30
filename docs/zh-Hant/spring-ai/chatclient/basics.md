# 建立與呼叫 ChatClient

## 建立 ChatClient {#_creating_a_chatclient}

`ChatClient` 是使用 `ChatClient.Builder` 物件建立的。
你可以針對任何 [ChatModel](../models/chat.md) Spring Boot 自動設定取得一個自動設定好的 `ChatClient.Builder` 執行個體，或者以程式化方式建立一個。

### 使用自動設定的 ChatClient.Builder {#_using_an_autoconfigured_chatclient_builder}

在最單純的使用案例中，Spring AI 提供了 Spring Boot 自動設定，建立一個 prototype `ChatClient.Builder` bean 供你注入到類別中。
以下為針對簡單的使用者請求取得 `String` 回應的簡易範例。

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
`call()` 方法會傳送請求給 AI 模型，而 `content()` 方法則以 `String` 形式傳回 AI 模型的回應。

::: tip
自動設定的 Builder 會繫結到單一 `ChatModel` bean。
若要使用多個模型或多個提供者，請參閱[使用多個聊天模型](./multiple-models.md)。
:::

## ChatClient Fluent API {#_chatclient_fluent_api}

`ChatClient` Fluent API 允許你透過多載的 `prompt` 方法以三種不同的方式建立提示詞（Prompt），藉此啟動 Fluent API：

- `prompt()`：此無引數方法可讓你開始使用 Fluent API，逐步建構提示詞的使用者、系統以及其他部分。
- `prompt(Prompt prompt)`：此方法接受一個 `Prompt` 引數，讓你傳入使用 Prompt 的非 Fluent API 所建立的 `Prompt` 執行個體。
- `prompt(String content)`：這是類似前一個多載的便利方法。它接受使用者的文字內容。

## 提示詞範本 {#_prompt_templates}

`ChatClient` Fluent API 允許你將使用者和系統文字作為範本提供，其中的變數會在執行期被取代。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by {composer}")
            .param("composer", "John Williams"))
    .call()
    .content();
```

在內部，ChatClient 使用 `PromptTemplate` 類別來處理使用者和系統文字，並依賴給定的 `TemplateRenderer` 實作在執行期將變數取代為提供的值。
預設情況下，Spring AI 使用 `StTemplateRenderer` 實作，該實作基於 Terence Parr 開發的開源 [StringTemplate](https://www.stringtemplate.org/) 引擎。

Spring AI 也為不需要進行範本處理的情況提供了 `NoOpTemplateRenderer`。

::: info
直接在 `ChatClient` 上設定的 `TemplateRenderer`（透過 `.templateRenderer()`）僅適用於直接在 `ChatClient` Builder 鏈（例如透過 `.user()`、`.system()`）中定義的提示詞內容。
它**不會**影響諸如 `QuestionAnswerAdvisor` 等 [Advisor](../rag/index.md#_questionansweradvisor) 內部使用的範本，後者具有自訂範本的專屬機制（請參閱[自訂 Advisor 範本](../rag/index.md#_custom_template)）。
:::

如果你想使用其他範本引擎，可以直接為 ChatClient 提供 `TemplateRenderer` 介面的自訂實作。
你也可以繼續使用預設的 `StTemplateRenderer`，但採用自訂配置。

例如，在預設情況下，範本變數是透過 `{}` 花括號語法來識別的。
如果你計劃在提示詞中包含 JSON，可能會想要使用不同的語法，以避免與 JSON 語法發生衝突。
例如，你可以使用 `<` 與 `>` 分隔符號。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by <composer>")
            .param("composer", "John Williams"))
    .templateRenderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .call()
    .content();
```