# Chat Model API

Chat Model API 讓開發人員能夠將 AI 驅動的聊天補全功能整合到其應用程式中。它利用預先訓練的語言模型（例如 GPT，Generative Pre-trained Transformer），針對使用者以自然語言輸入的內容產生類似人類的回應。

該 API 的運作方式通常是向 AI 模型發送提示（prompt）或部分對話，接著 AI 模型會根據其訓練資料和對自然語言模式的理解，產生對話的補全或接續內容。產生的回應隨後會傳回給應用程式，應用程式可以將其呈現給使用者或用於進一步的處理。

`Spring AI Chat Model API` 旨在提供一個簡單且具可移植性的介面，以與各種 [AI 模型](../concepts.md#_models) 互動，讓開發人員只需最少量的程式碼變更即可在不同模型之間切換。
此設計符合 Spring 的模組化與可互換性哲學。

此外，藉助用於輸入封裝的 `Prompt` 和用於輸出處理的 `ChatResponse` 等配套類別，Chat Model API 統一了與 AI 模型的通訊。
它管理了請求準備與回應剖析的複雜性，提供直接且簡化的 API 互動。

你可以在[可用實作](./chatmodel.md#_available_implementations)章節中進一步了解可用實作的資訊，並在[聊天模型比較](./chat/comparison.md)章節中查看詳細比較。

## API 概觀 {#_api_overview}

本章節提供 Spring AI Chat Model API 介面及相關類別的指南。

### ChatModel {#_chatmodel}

以下是 [ChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatModel.java) 介面定義：

```java
public interface ChatModel extends Model<Prompt, ChatResponse>, StreamingChatModel {

	default String call(String message) {...}

    @Override
	ChatResponse call(Prompt prompt);
}

```

帶有 `String` 參數的 `call()` 方法簡化了初始使用，避免了更複雜的 `Prompt` 和 `ChatResponse` 類別所帶來的複雜性。
在實際應用程式中，更常見的做法是使用接受 `Prompt` 執行個體並傳回 `ChatResponse` 的 `call()` 方法。

### StreamingChatModel {#_streamingchatmodel}

以下是 [StreamingChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/StreamingChatModel.java) 介面定義：

```java
public interface StreamingChatModel extends StreamingModel<Prompt, ChatResponse> {

    default Flux<String> stream(String message) {...}

    @Override
	Flux<ChatResponse> stream(Prompt prompt);
}
```

`stream()` 方法接受與 `ChatModel` 類似的 `String` 或 `Prompt` 參數，但它使用反應式 Flux API 來串流傳輸回應。

### Prompt {#_prompt}

[Prompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-client-chat/src/main/java/org/springframework/ai/chat/prompt/Prompt.java) 是一個 `ModelRequest`，封裝了一系列 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 物件和選用的模型請求選項。
下列清單顯示了 `Prompt` 類別的節錄版本，排除了建構函式和其他公用方法：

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

`Message` 介面封裝了 `Prompt` 的文字內容、元資料屬性集合，以及稱為 `MessageType` 的分類。

該介面定義如下：

```java
public interface Content {

	String getText();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

多模態訊息型別還實作了 `MediaContent` 介面，提供 `Media` 內容物件的清單。

```java
public interface MediaContent extends Content {

	Collection<Media> getMedia();

}
```

`Message` 介面具有對應於 AI 模型可處理訊息分類的多種實作：

![Spring AI Message API](/spring-ai/spring-ai-message-api.jpg)

聊天補全端點根據對話角色來區分訊息類別，並由 `MessageType` 有效對應。

例如，OpenAI 辨識對話角色的訊息類別，如 `system`、`user`、`function` 或 `assistant`。

雖然 `MessageType` 這個術語可能意味著特定的訊息格式，但在這種情況下，它有效地指定了訊息在對話中所扮演的角色。

對於不使用特定角色的 AI 模型，`UserMessage` 實作可作為標準類別，通常代表使用者產生的查詢或指示。
若要了解實際應用以及 `Prompt` 與 `Message` 之間的關係，特別是在這些角色或訊息類別的背景下，請參閱 [Prompts](./prompt.md) 章節中的詳細說明。

#### Chat Options {#_chat_options}

代表可傳遞給 AI 模型的選項。`ChatOptions` 類別是 `ModelOptions` 的子類別，用於定義可傳遞給 AI 模型的少數可移植選項。
`ChatOptions` 類別定義如下：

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

此外，每個特定模型的 ChatModel/StreamingChatModel 實作都可以擁有自己可傳遞給 AI 模型的選項。例如，OpenAI Chat Completion 模型擁有自己的選項，如 `logitBias`、`seed` 和 `user`。

Spring AI 提供了一套用於設定和使用 Chat Model 的精細系統。
它允許在啟動時設定預設組態，同時也具備針對個別請求覆寫這些設定的彈性。
這種方法讓開發人員能夠輕鬆處理不同的 AI 模型並視需求調整參數，這一切都在 Spring AI 架構所提供的統一介面內完成。

當使用 `ChatModel.call() / ChatModel/stream()` 時，傳入的 prompt 需要包含一組完整的選項，這些選項將完全優先於模型中設定的選項（或者在 `Prompt` 中使用 `null` 選項以採用模型的預設值）。

[ChatClient](./chatclient.md) 抽象允許採用漸進式方法，讓使用者可以提供針對個別請求覆寫預設選項的「delta」自訂器。

以下流程圖說明了 Spring AI 如何處理 Chat Model 的設定與執行：

![chat model conversions](/spring-ai/chat-model-conversions.png)

1. 啟動組態 - ChatModel/StreamingChatModel 使用「啟動（Start-Up）」Chat Options 進行初始化。這些選項是在 ChatModel 初始化期間設定的，旨在提供預設組態。
2. 執行期組態 - 對於每個請求，Prompt 可以包含執行期（Runtime）Chat Options：這些選項會完全覆寫啟動選項。
3. 輸入處理 - 「轉換輸入（Convert Input）」步驟會將輸入指示轉換為原生、特定於模型的格式。
4. 輸出處理 - 「轉換輸出（Convert Output）」步驟會將模型的回應轉換為標準化的 `ChatResponse` 格式。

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

[ChatResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatResponse.java) 類別保存 AI 模型的輸出，其中每個 `Generation` 執行個體包含單一 prompt 所產生的多個潛在輸出之一。

`ChatResponse` 類別還攜帶有關 AI 模型回應的 `ChatResponseMetadata` 元資料。

### Generation {#Generation}

最後，[Generation](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/Generation.java) 類別繼承自 `ModelResult`，用以表示模型輸出（assistant 訊息）及相關的元資料：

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

### Message Parts {#message-parts}

`AssistantMessage`、`UserMessage`、`ToolResponseMessage` 的內容是 `MessagePart` 項目的有序清單，可透過 `getParts()` 取得。
part 是下列型別之一，皆位於 `org.springframework.ai.chat.messages.part` 套件中：

| Part | Content |
| --- | --- |
| `TextPart` | 一段文字。 |
| `ReasoningPart` | 模型的推理過程：文字、選用的摘要、`redacted` 旗標，以及必須原封不動傳回的提供者 payload（例如簽章）。 |
| `ToolCallPart` | 工具呼叫，包裝 `AssistantMessage.ToolCall`；特定提供者的額外欄位位於其屬性中。 |
| `ToolResultPart` | 包含內容 parts 清單的工具結果，用於工具結果攜帶超過純文字的內容時。 |
| `MediaPart` | 影像、音訊、影片或文件 `Media`。 |
| `UnknownPart` | Spring AI 未建立模型的提供者區塊，保留為原始 JSON，以便可以重播給同一個提供者。 |

常見的存取子是 parts 依 part 順序排列的檢視：`getText()` 連接 `TextPart` 項目，`getMedia()` 選取 `MediaPart` 項目，而在 `AssistantMessage` 上，`getToolCalls()` 選取完整的 `ToolCallPart` 項目，`getReasoning()` 則選取 `ReasoningPart` 項目。
包含 parts 但沒有文字 part 的訊息其文字為空。

透過建構函式或 `content(…)`、`text(…)`、`toolCalls(…)` 與 `media(…)` 等 builder 方法建立的訊息，其 parts 會按照舊版順序排列：先是文字，接著是工具呼叫，最後是媒體，因此現有程式碼可繼續運作不受影響。
若要控制順序，請直接新增 parts：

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

part 可以攜帶一個包含 `provider`、`kind` 以及不透明 `data` 的 `OpaquePayload`，例如 Anthropic 的 thinking 簽章或 Gemini 的 thought 簽章。
產生該 payload 的聊天模型會在下一次請求中原封不動地重新傳遞它，而其他聊天模型則會略過它，因此對話歷程可以在不同提供者之間轉移。
各提供者頁面記載了每個聊天模型所產生的 payload 與屬性。

在串流傳輸時，每個區塊（chunk）攜帶的 parts 都標記有所屬內容區塊的索引以及 `partial` 旗標，請參閱 `StreamingParts`。
由 `ChatClient` 和 advisors 使用的 `MessageAggregator` 會從區塊中重新建構出完整的 parts 並去除串流屬性，因此聚合後的訊息與阻塞式呼叫所傳回的訊息完全相同。
部分 `ToolCallPart` 是一個工具呼叫引數差異（delta），僅用於串流顯示：它不是工具呼叫，aggregator 會略過它，完整的呼叫會在相同索引處隨後提供，請參閱[串流工具呼叫引數](./tools.md#streaming-tool-call-arguments)。

## 可用實作 {#_available_implementations}

此圖表說明了統一介面 `ChatModel` 與 `StreamingChatModel` 用於與來自不同提供者的各種 AI 聊天模型進行互動，在為用戶端應用程式維持一致 API 的同時，實現輕鬆整合與在不同 AI 服務之間切換。

![spring ai chat completions clients](/spring-ai/spring-ai-chat-completions-clients.jpg)

- [OpenAI Chat Completion](./chat/openai-chat.md)（支援串流、多模態與函式呼叫）
- [Ollama Chat Completion](./chat/ollama-chat.md)（支援串流、多模態與函式呼叫）
- [Amazon Bedrock](./bedrock.md)
- [Mistral AI Chat Completion](./chat/mistralai-chat.md)（支援串流與函式呼叫）
- [Anthropic Chat Completion](./chat/anthropic-chat.md)（支援串流與函式呼叫）
- [Qxotic jinfer Chat](./chat/jinfer-chat.md)（JVM 內本機推論；支援串流、多模態與函式呼叫）

::: tip
在[聊天模型比較](./chat/comparison.md)章節中尋找可用 Chat Model 的詳細比較。
:::

## Chat Model API {#_chat_model_api}

Spring AI Chat Model API 建置於 Spring AI `Generic Model API` 之上，提供聊天特有的抽象與實作。
這使得在不同 AI 服務之間的整合與切換變得容易，同時為用戶端應用程式保持一致的 API。
下列類別圖展示了 Spring AI Chat Model API 的主要類別與介面。

![spring ai chat api](/spring-ai/spring-ai-chat-api.jpg)