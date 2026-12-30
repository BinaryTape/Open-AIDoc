# Chat Model API

Chat Model API 為開發人員提供了將 AI 支援的對話補全（chat completion）功能整合至其應用程式的能力。
它利用預先訓練的語言模型（例如 GPT，Generative Pre-trained Transformer），以自然語言針對使用者輸入產生類似人類的自然回應。

該 API 的典型運作方式是向 AI 模型傳送一個提示（prompt）或部分對話，接著模型會根據其訓練資料以及對自然語言模式的理解，產生對話的補全或接續內容。
補全後的回應隨後會傳回給應用程式，應用程式可以將其呈現給使用者，或用於後續處理。

`Spring AI Chat Model API` 旨在提供一個簡單且具可攜性的介面，用於與各種 [AI 模型](../concepts.md#_models) 互動，讓開發人員只需變更極少的程式碼即可在不同的模型之間切換。
此設計符合 Spring 模組化與可互換性的哲學。

此外，在用於封裝輸入的 `Prompt` 和處理輸出的 `ChatResponse` 等配套類別的協助下，Chat Model API 統一了與 AI 模型的通訊方式。
它管理了請求準備與回應剖析的複雜性，提供了直接且簡化的 API 互動體驗。

您可以在[可用實作](./chat.md#_available_implementations)章節中進一步了解可用的實作，並在 [Chat 模型比較](../integrations/models/comparison.md)章節中查看詳細的比較。

## API 概覽 {#_api_overview}

本節提供 Spring AI Chat Model API 介面及相關類別的指南。

### ChatModel {#_chatmodel}

以下是 [ChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatModel.java) 介面的定義：

```java
public interface ChatModel extends Model<Prompt, ChatResponse>, StreamingChatModel {

	default String call(String message) {...}

    @Override
	ChatResponse call(Prompt prompt);
}

```

帶有 `String` 參數的 `call()` 方法簡化了初始使用流程，避免了處理更複雜的 `Prompt` 與 `ChatResponse` 類別。
在實際應用程式中，更常見的做法是使用接收 `Prompt` 執行個體並傳回 `ChatResponse` 的 `call()` 方法。

### StreamingChatModel {#_streamingchatmodel}

以下是 [StreamingChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/StreamingChatModel.java) 介面的定義：

```java
public interface StreamingChatModel extends StreamingModel<Prompt, ChatResponse> {

    default Flux<String> stream(String message) {...}

    @Override
	Flux<ChatResponse> stream(Prompt prompt);
}
```

`stream()` 方法與 `ChatModel` 類似，接收 `String` 或 `Prompt` 參數，但它使用反應式（reactive）Flux API 以串流方式傳回回應。

### Prompt {#_prompt}

[Prompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/Prompt.java) 是一個 `ModelRequest`，封裝了一組 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 物件清單以及選用的模型請求選項。
下列程式碼展示了 `Prompt` 類別的精簡版本，省略了建構函式與其他公用程式方法：

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions modelOptions;

	@Override
	public ChatOptions getOptions() {...}

	@Override
	public List<Message> getInstructions() {...}

    // constructors and utility methods omitted
}
```

#### Message {#_message}

`Message` 介面封裝了 `Prompt` 的文字內容、一組元資料屬性，以及稱為 `MessageType` 的分類。

該介面的定義如下：

```java
public interface Content {

	String getText();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

多模態（multimodal）訊息型別也實作了 `MediaContent` 介面，以提供 `Media` 內容物件的清單。

```java
public interface MediaContent extends Content {

	List<Media> getMedia();

}
```

`Message` 介面具有多種實作，對應於 AI 模型可以處理的訊息類別：

![Message API](/spring-ai/spring-ai-message-api.svg)

對話補全端點會根據對話角色來區分訊息類別，並由 `MessageType` 進行有效對應。

例如，OpenAI 能夠識別 `system`（或 `developer`）、`user`、`assistant` 和 `tool` 等角色。

雖然 `MessageType` 這個術語可能暗示著特定的訊息格式，但在這個上下文中，它實際上代表了訊息在對話中所扮演的角色。

對於不使用特定角色的 AI 模型，`UserMessage` 實作可作為標準類別，通常代表使用者產生的查詢或指令。
若要了解 `Prompt` 與 `Message` 之間的實際應用與關聯性（特別是在這些角色或訊息類別的上下文中），請參閱 [Prompts](../prompts/index.md) 章節中的詳細說明。

#### Chat Options {#_chat_options}

表示可以傳遞給 AI 模型的選項。
`ChatOptions` 介面繼承了 `ModelOptions`，並定義了所有對話模型共用的少數選項。
其定義如下：

```java
public interface ChatOptions extends ModelOptions {

	String getModel();
	Double getFrequencyPenalty();
	Integer getMaxTokens();
	Double getPresencePenalty();
	List<String> getStopSequences();
	Double getTemperature();
	Integer getTopK();
	Double getTopP();
	ChatOptions.Builder<?> mutate();

}
```

此外，每個模型特定的 ChatModel/StreamingChatModel 實作都可以擁有自己可傳遞給 AI 模型的專屬選項。
例如，OpenAI Chat Completion 模型擁有專屬選項，如 `logitBias`、`seed` 和 `user`。

Spring AI 提供了一套完善的系統來設定和使用 Chat Models。
它允許在啟動時設定預設設定，同時也提供了針對單一請求覆蓋這些設定的彈性。
這種方法讓開發人員能夠在 Spring AI 架構所提供的統一介面下，輕鬆處理不同的 AI 模型並視需要調整參數。

當您直接呼叫 `ChatModel.call()` 或 `ChatModel.stream()` 時，請傳入該模型的選項型別，例如 `OpenAiChatOptions`。
大多數模型會直接採用 Prompt 中的選項：它們會替換模型的預設選項，而不會與其合併。
若要更改其中一個選項並保留其他預設值，請從模型的選項開始建構，例如 `chatModel.getOptions().mutate().model("gpt-5.4").build()`，這也能提供正確的選項型別。
若 Prompt 的選項為 `null`，則會使用模型的預設值。

而 [ChatClient](../chatclient/index.md) 則採用合併策略：在用戶端或請求上設定的選項會與模型的預設選項結合，因此只有您設定的值才會覆寫預設值。
請參閱[其他預設值](../chatclient/defaults.md#_other_defaults)。

以下流程圖說明了 Spring AI 如何處理 Chat Models 的設定與執行：

![chat model conversions](/spring-ai/chat-model-conversions.png)

1. 啟動設定（Start-up Configuration）- ChatModel/StreamingChatModel 使用「啟動」Chat Options 進行初始化。這些選項在 ChatModel 初始化期間設定，旨在提供預設設定。
2. 執行期設定（Runtime Configuration）- 對於每個請求，Prompt 都可以包含執行期對話選項。在直接呼叫 `ChatModel` 時，大多數模型會使用這些選項來取代啟動選項；而 `ChatClient` 會先將它們與啟動選項進行結合。
3. 輸入處理（Input Processing）- 「轉換為 LLM 請求」（Convert to LLM request）步驟將輸入指令轉換為原生的、模型特定的格式。
4. 輸出處理（Output Processing）- 「轉換為 ChatResponse」（Convert to ChatResponse）步驟將模型的回應轉換為標準化的 `ChatResponse` 格式。

### ChatResponse {#ChatResponse}

`ChatResponse` 類別的結構如下：

```java
public class ChatResponse implements ModelResponse<Generation> {

    private final ChatResponseMetadata chatResponseMetadata;
	private final List<Generation> generations;

	@Override
	public ChatResponseMetadata getMetadata() {...}

    @Override
	public List<Generation> getResults() {...}

    // other methods omitted
}
```

[ChatResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatResponse.java) 類別保存了 AI 模型的輸出，其中每個 `Generation` 執行個體包含單一提示所產生的可能多個輸出之一。

`ChatResponse` 類別還攜帶了關於 AI 模型回應的元資料 `ChatResponseMetadata`。

### Generation {#Generation}

最後，[Generation](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/Generation.java) 類別繼承自 `ModelResult`，用來表示模型輸出（助理訊息）與相關元資料：

```java
public class Generation implements ModelResult<AssistantMessage> {

	private final AssistantMessage assistantMessage;
	private ChatGenerationMetadata chatGenerationMetadata;

	@Override
	public AssistantMessage getOutput() {...}

	@Override
	public ChatGenerationMetadata getMetadata() {...}

    // other methods omitted
}
```

### Message 組件 {#message-parts}

`AssistantMessage`、`UserMessage`、`ToolResponseMessage` 的內容是一個有序的 `MessagePart` 項目清單，可透過 `getParts()` 取得。
組件為下列型別之一，全部位於 `org.springframework.ai.chat.messages.part` 套件中：

| 組件 | 內容 |
| --- | --- |
| `TextPart` | 一段文字。 |
| `ReasoningPart` | 模型的推理過程：包含文字、選用的摘要、`redacted` 旗標，以及必須原封不動傳回的提供者有效負載（例如簽名）。 |
| `ToolCallPart` | 工具呼叫，包裝了 `AssistantMessage.ToolCall`；特定提供者的額外欄位儲存於其屬性中。 |
| `ToolResultPart` | 包含內容組件清單的工具結果，在工具結果傳回的不僅是文字時使用。 |
| `MediaPart` | 圖片、音訊、視訊或文件的 `Media`。 |
| `UnknownPart` | Spring AI 未建模的提供者區塊，保留為原始 JSON 格式，以便可以重新回放給相同的提供者。 |

常見的存取子是依照組件順序對組件進行的檢視：`getText()` 會串接所有的 `TextPart` 項目，`getMedia()` 會選取 `MediaPart` 項目，而在 `AssistantMessage` 上，`getToolCalls()` 會選取完整的 `ToolCallPart` 項目，`getReasoning()` 則選取 `ReasoningPart` 項目。
包含組件但沒有文字組件的訊息，其文字為空字串。

透過建構函式或 `content(…)`、`text(…)`、`toolCalls(…)` 及 `media(…)` 建置器方法所建立的訊息，會採用舊版的組件順序：文字優先，接著是工具呼叫，最後是媒體，以確保現有程式碼能繼續正常運作。
若要控制順序，請直接新增組件：

```java
UserMessage question = UserMessage.builder()
    .part(TextPart.of("What changed between these two charts?"))
    .part(MediaPart.of(firstChart))
    .part(MediaPart.of(secondChart))
    .build();

ChatResponse response = chatModel.call(new Prompt(question));
AssistantMessage answer = response.getResult().getOutput();
for (ReasoningPart reasoning : answer.getReasoning()) {
    System.out.println("Reasoning: " + reasoning.text());
}
System.out.println(answer.getText());
```

組件可以攜帶包含 `provider`、`kind` 以及不透明 `data` 的 `OpaquePayload`，例如 Anthropic 的思考簽名（thinking signature）或 Gemini 的思維簽名（thought signature）。
產生該有效負載的對話模型會在下一次請求中將其原封不動地回放，而其他對話模型則會跳過它，因此對話歷程可以在不同提供者之間轉移。
提供者頁面記錄了每個對話模型產生的有效負載與屬性。

進行串流傳輸時，每個區塊（chunk）都會攜帶其所屬組件，並標註它們所屬內容區塊的索引以及 `partial` 旗標，請參閱 `StreamingParts`。
`ChatClient` 和 advisor 所使用的 `MessageAggregator` 會從這些區塊中重建完整的組件，並去除串流屬性，因此聚合後的訊息與阻塞式呼叫傳回的訊息完全相同。
部分（partial）的 `ToolCallPart` 是工具呼叫引數的增量差異（delta），僅供串流顯示之用：它並非工具呼叫且聚合器會跳過它，完整的呼叫將在相同索引處接續傳回，請參閱[串流工具呼叫引數](../tools/loop.md#streaming-tool-call-arguments)。

## 可用實作 {#_available_implementations}

每個對話模型都同時實作了 `ChatModel` 和 `StreamingChatModel`，因此針對這些介面撰寫的程式碼可以與任何提供者相容運作。
[模型提供者](../integrations/models/index.md)頁面列出了實作對話模型的提供者，而 [Chat 模型比較](../integrations/models/comparison.md)則比較了它們的功能特性，例如工具呼叫（tool calling）、多模態（multimodality）以及結構化輸出（structured output）。

## Chat Model API {#_chat_model_api}

Spring AI Chat Model API 建置於 Spring AI 的 `Generic Model API` 之上，提供對話特有的抽象層與實作。
這使得在不同 AI 服務之間的整合與切換變得更加容易，同時為用戶端應用程式維持一致的 API。
下列類別圖展示了 Spring AI Chat Model API 的主要類別與介面。

![Chat Model API 與 generic Model API](/spring-ai/spring-ai-chat-api.svg)