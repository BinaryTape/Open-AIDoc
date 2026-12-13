# Advisors API

Spring AI Advisors API 提供了一種彈性且強大的方式，可在 Spring 應用程式中攔截、修改並增強 AI 驅動的互動。
透過利用 Advisors API，開發人員可以建立更精密、可重複使用且易於維護的 AI 組件。

其核心優勢包括封裝常見的生成式 AI（Generative AI）模式、轉換傳送給大型語言模型 (LLM) 以及從其接收的資料，並在各種模型與使用案例之間提供可攜性。

您可以使用 [ChatClient API](./chatclient.md#_advisor_configuration_in_chatclient) 設定現有的 Advisor，如下列範例所示：

```java

SessionService sessionService = ... // 初始化您的工作階段記憶體
VectorStore vectorStore = ... // 初始化您的向量存放庫

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build()) // 工作階段記憶體 advisor
    .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore).build()) // RAG advisor
    .build();

var conversationId = "678";

String response = this.chatClient.prompt()
    // 於執行階段設定 advisor 參數
    .advisors(advisor -> advisor.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .user(userText)
    .call()
	.content();
```

建議在建置階段使用 builder 的 `defaultAdvisors()` 方法註冊 Advisor。

Advisor 也參與可觀測性（Observability）技術堆疊，因此您可以檢視與其執行相關的指標和追蹤。

- [了解 Question Answer Advisor](./retrieval-augmented-generation.md#_questionansweradvisor)
- [了解 Chat Memory Advisor](./chat-memory.md#_memory_in_chat_client)

## 核心組件 {#_core_components}

此 API 包含用於非串流情境的 `CallAdvisor` 和 `CallAdvisorChain`，以及用於串流情境的 `StreamAdvisor` 和 `StreamAdvisorChain`。
它還包含代表未封裝 Prompt 請求的 `ChatClientRequest`，以及代表聊天補全（Chat Completion）回應的 `ChatClientResponse`。兩者皆持有一個 `advise-context`，以在 Advisor 鏈中共享狀態。

![Advisors API Classes](/spring-ai/advisors-api-classes.jpg)

`adviseCall()` 和 `adviseStream()` 是主要的 Advisor 方法，通常執行的操作包括：檢查未封裝的 Prompt 資料、自訂與增強 Prompt 資料、叫用 Advisor 鏈中的下一個實體、選擇性阻止請求、檢查聊天補全回應，以及拋出例外狀況以表示處理錯誤。

此外，`getOrder()` 方法決定 Advisor 在鏈中的順序，而 `getName()` 則提供唯一的 Advisor 名稱。

由 Spring AI 架構建立的 Advisor 鏈允許依據其 `getOrder()` 值所定義的順序，循序叫用多個 Advisor。
較小的值會先執行。
自動加入的最後一個 Advisor 會將請求傳送給 LLM。

下列流程圖說明了 Advisor 鏈與 Chat Model 之間的互動：

![Advisors API Flow](/spring-ai/advisors-flow.jpg)

1. Spring AI 架構會根據使用者的 `Prompt` 以及空白的 Advisor `context` 物件建立一個 `ChatClientRequest`。
2. 鏈中的每個 Advisor 都會處理該請求，並可能對其進行修改。或者，它可以選擇不發出呼叫以叫用下一個實體，進而阻止該請求。在後者的情況下，該 Advisor 負責填充回應。
3. 架構提供的最後一個 Advisor 會將請求傳送給 `Chat Model`。
4. 隨後，Chat Model 的回應會沿著 Advisor 鏈回傳，並轉換為 `ChatClientResponse`。後者包含共享的 Advisor `context` 執行個體。
5. 每個 Advisor 都可以處理或修改回應。
6. 最終的 `ChatClientResponse` 透過擷取 `ChatCompletion` 回傳給用戶端。

### Advisor 順序 {#_advisor_order}

鏈中 Advisor 的執行順序由 `getOrder()` 方法決定。需要理解的重點如下：

- 較小順序值的 Advisor 會先執行。
- Advisor 鏈的運作方式類似堆疊（stack）：

  - 鏈中的第一個 Advisor 會最先處理請求。
  - 它也是最後一個處理回應的 Advisor。

- 若要控制執行順序：

  - 將順序設定接近 `Ordered.HIGHEST_PRECEDENCE`，以確保 Advisor 在鏈中最先執行（請求處理排第一，回應處理排最後）。
  - 將順序設定接近 `Ordered.LOWEST_PRECEDENCE`，以確保 Advisor 在鏈中最後執行（請求處理排最後，回應處理排第一）。

- 較大的值被解讀為較低優先順序。
- 若多個 Advisor 具有相同的順序值，其執行順序無法保證。

::: info
順序與執行次序之間看似矛盾，是因為 Advisor 鏈具有類似堆疊的特性：

- 具有最高優先順序（最小順序值）的 Advisor 會被加入堆疊頂端。
- 當堆疊依序展開（unwind）時，它會是最先處理請求的。
- 當堆疊依序回捲（rewind）時，它會是最後處理回應的。
:::

順帶一提，以下是 Spring `Ordered` 介面的語意：

```java
public interface Ordered {

    /**
     * Constant for the highest precedence value.
     * @see java.lang.Integer#MIN_VALUE
     */
    int HIGHEST_PRECEDENCE = Integer.MIN_VALUE;

    /**
     * Constant for the lowest precedence value.
     * @see java.lang.Integer#MAX_VALUE
     */
    int LOWEST_PRECEDENCE = Integer.MAX_VALUE;

    /**
     * Get the order value of this object.
     * <p>Higher values are interpreted as lower priority. As a consequence,
     * the object with the lowest value has the highest priority (somewhat
     * analogous to Servlet {@code load-on-startup} values).
     * <p>Same order values will result in arbitrary sort positions for the
     * affected objects.
     * @return the order value
     * @see #HIGHEST_PRECEDENCE
     * @see #LOWEST_PRECEDENCE
     */
    int getOrder();
}
```

::: tip
對於在輸入端與輸出端都需要在鏈中排在第一位的使用案例：

1. 在兩端分別使用獨立的 Advisor。
2. 為它們設定不同的順序值。
3. 使用 Advisor context 在兩者之間共享狀態。
:::

## API 概觀 {#_api_overview}

主要的 Advisor 介面位於 `org.springframework.ai.chat.client.advisor.api` 套件中。以下是建立自訂 Advisor 時會遇到的關鍵介面：

```java
public interface Advisor extends Ordered {

	String getName();

}
```

同步與響應式（Reactive）Advisor 的兩個子介面為

```java
public interface CallAdvisor extends Advisor {

	ChatClientResponse adviseCall(
		ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

}

```

以及

```java
public interface StreamAdvisor extends Advisor {

	Flux<ChatClientResponse> adviseStream(
		ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

}
```

若要在您的 Advice 實作中繼續鏈的執行，請使用 `CallAdvisorChain` 和 `StreamAdvisorChain`：

其介面如下：

```java
public interface CallAdvisorChain extends AdvisorChain {

	/**
	 * Invokes the next {@link CallAdvisor} in the {@link CallAdvisorChain} with the given
	 * request.
	 */
	ChatClientResponse nextCall(ChatClientRequest chatClientRequest);

	/**
	 * Returns the list of all the {@link CallAdvisor} instances included in this chain at
	 * the time of its creation.
	 */
	List<CallAdvisor> getCallAdvisors();

}
```

以及

```java
public interface StreamAdvisorChain extends AdvisorChain {

	/**
	 * Invokes the next {@link StreamAdvisor} in the {@link StreamAdvisorChain} with the
	 * given request.
	 */
	Flux<ChatClientResponse> nextStream(ChatClientRequest chatClientRequest);

	/**
	 * Returns the list of all the {@link StreamAdvisor} instances included in this chain
	 * at the time of its creation.
	 */
	List<StreamAdvisor> getStreamAdvisors();

}
```

## 實作 Advisor {#_implementing_an_advisor}

若要建立 Advisor，請實作 `CallAdvisor` 或 `StreamAdvisor`（或兩者皆實作）。要實作的關鍵方法是非串流 Advisor 的 `nextCall()` 或串流 Advisor 的 `nextStream()`。

### 範例 {#_examples}

我們將提供幾個實作範例，說明如何針對觀察與增強的使用案例來實作 Advisor。

#### Logging Advisor {#_logging_advisor}

我們可以實作一個簡單的記錄 Advisor，在呼叫鏈中的下一個 Advisor 之前記錄 `ChatClientRequest`，並在之後記錄 `ChatClientResponse`。
請注意，該 Advisor 僅觀察請求與回應，不會修改它們。
此實作同時支援非串流與串流情境。

```java
public class SimpleLoggerAdvisor implements CallAdvisor, StreamAdvisor {

	private static final Logger logger = LoggerFactory.getLogger(SimpleLoggerAdvisor.class);

	@Override
	public String getName() { // (1)
		return this.getClass().getSimpleName();
	}

	@Override
	public int getOrder() { // (2)
		return 0;
	}

	@Override
	public ChatClientResponse adviseCall(ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain) {
		logRequest(chatClientRequest);

		ChatClientResponse chatClientResponse = callAdvisorChain.nextCall(chatClientRequest);

		logResponse(chatClientResponse);

		return chatClientResponse;
	}

	@Override
	public Flux<ChatClientResponse> adviseStream(ChatClientRequest chatClientRequest,
			StreamAdvisorChain streamAdvisorChain) {
		logRequest(chatClientRequest);

		Flux<ChatClientResponse> chatClientResponses = streamAdvisorChain.nextStream(chatClientRequest);

		return new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, this::logResponse); // (3)
	}

	private void logRequest(ChatClientRequest request) {
		logger.debug("request: {}", request);
	}

	private void logResponse(ChatClientResponse chatClientResponse) {
		logger.debug("response: {}", chatClientResponse);
	}

}
```

1. 為 Advisor 提供唯一名稱。
2. 您可以透過設定順序值來控制執行順序。較小的值會先執行。
3. `MessageAggregator` 是一個工具類別，可將 Flux 回應彙整為單一 `ChatClientResponse`。這對於記錄或觀察完整回應而非串流中個別項目的其他處理非常有用。請注意，您無法在 `MessageAggregator` 中修改回應，因為這是一個唯讀操作。

#### Re-Reading (Re2) Advisor {#_re_reading_re2_advisor}

「[Re-Reading Improves Reasoning in Large Language Models](https://arxiv.org/pdf/2309.06275)」一文介紹了一種稱為重讀（Re-Reading，簡稱 Re2）的技術，可提升大型語言模型的推理能力。
Re2 技術需要像這樣增強輸入提示詞（Prompt）：

```text
{Input_Query}
Read the question again: {Input_Query}
```

實作將 Re2 技術套用於使用者輸入查詢的 Advisor 方式如下：

```java

public class ReReadingAdvisor implements BaseAdvisor {

	private static final String DEFAULT_RE2_ADVISE_TEMPLATE = """
			{re2_input_query}
			Read the question again: {re2_input_query}
			""";

	private final String re2AdviseTemplate;

	private int order = 0;

	public ReReadingAdvisor() {
		this(DEFAULT_RE2_ADVISE_TEMPLATE);
	}

	public ReReadingAdvisor(String re2AdviseTemplate) {
		this.re2AdviseTemplate = re2AdviseTemplate;
	}

	@Override
	public ChatClientRequest before(ChatClientRequest chatClientRequest, AdvisorChain advisorChain) { // (1)
		String augmentedUserText = PromptTemplate.builder()
			.template(this.re2AdviseTemplate)
			.variables(Map.of("re2_input_query", chatClientRequest.prompt().getUserMessage().getText()))
			.build()
			.render();

		return chatClientRequest.mutate()
			.prompt(chatClientRequest.prompt().augmentUserMessage(augmentedUserText))
			.build();
	}

	@Override
	public ChatClientResponse after(ChatClientResponse chatClientResponse, AdvisorChain advisorChain) {
		return chatClientResponse;
	}

	@Override
	public int getOrder() { // (2)
		return this.order;
	}

	public ReReadingAdvisor withOrder(int order) {
		this.order = order;
		return this;
	}

}
```

1. `before` 方法透過套用重讀技術來增強使用者的輸入查詢。
2. 您可以透過設定順序值來控制執行順序。較小的值會先執行。

#### Spring AI 內建 Advisor {#_spring_ai_built_in_advisors}

Spring AI 架構提供了數個內建 Advisor 來增強您的 AI 互動。以下是可用 Advisor 的概觀：

##### 聊天記憶體 Advisor {#_chat_memory_advisors}

這些 Advisor 在聊天記憶體存放庫中管理對話歷程：

- `SessionMemoryAdvisor` 與 `SessionTurnAdvisor`，由 `SessionAdvisors` 共同建置

  將對話保留在[工作階段 (Session)](./session.md)（事件的僅可附加記錄）中，並從其檢視建置每個 Prompt。請參閱 [ChatClient 整合](./session/chat-client.md)。

- `MessageChatMemoryAdvisor`，自 2.1.0 起已棄用，將在 3.0.0 中移除，改用工作階段 Advisor

  擷取記憶體並將其作為訊息集合新增至 Prompt 中。此方法可維持對話歷程的結構。請注意，並非所有 AI 模型都支援此方法。

- `VectorStoreChatMemoryAdvisor`

  從 VectorStore 擷取記憶體並新增至 Prompt 的系統文字中。此 Advisor 有助於有效率地從大型資料集中搜尋並擷取相關資訊。

##### 問答 Advisor {#_question_answering_advisor}

- `QuestionAnswerAdvisor`

  此 Advisor 使用向量存放庫來提供問答功能，實作了 Naive RAG（檢索增強生成，Retrieval-Augmented Generation）模式。

- `RetrievalAugmentationAdvisor`

  此 Advisor 使用在 `org.springframework.ai.rag` 套件中定義的建構組件並遵循模組化 RAG 架構，實作常見的檢索增強生成 (RAG) 流程。

##### 推理 Advisor {#_reasoning_advisor}

- `ReReadingAdvisor`

  實作 LLM 推理的重讀策略（稱為 RE2），以增強輸入階段的理解能力。
  基於文章：[Re-Reading Improves Reasoning in LLMs](https://arxiv.org/pdf/2309.06275)。

##### 工具呼叫 Advisor {#_tool_calling_advisor}

- `ToolCallingAdvisor`

  處理作為 Advisor 鏈一部分的工具呼叫迴圈。此 Advisor 一律由 `ChatClient` 自動註冊（除非明確停用），因此即使未設定靜態工具，也支援另一個 Advisor 在執行階段注入的工具。它會執行模型請求的工具呼叫並傳回結果，持續反覆運算直到不再需要工具呼叫為止。實作了 `ToolAdvisor`，這是一個標記介面，可防止第二個 `ToolCallingAdvisor` 被重複自動註冊。

  如需完整文件，請參閱[遞迴 Advisor - ToolCallingAdvisor](./advisors-recursive.md#_toolcallingadvisor) 和 [ChatClient - 工具呼叫](./chatclient.md#_tool_calling)。

##### 內容安全 Advisor {#_content_safety_advisor}

- `SafeGuardAdvisor`

  專為防止模型產生有害或不適當內容而設計的簡單 Advisor。

  當它阻止請求時，回覆會是其失敗回應，以取代模型的回答。
  該回覆會標記有 `GuardrailRefusal.FINISH_REASON` 完成原因，並且 `GuardrailRefusal.isRefusal(chatResponse)` 可將其與正常回答區分開來。
  您自訂的護欄 Advisor 應使用 `GuardrailRefusal.generation(text)` 來建構其拒絕訊息，以便讓像 `StructuredOutputValidationAdvisor` 這樣的 Advisor 不會對其進行干預。
  `SemanticCacheAdvisor` 不會快取拒絕回覆。
  記憶體 Advisor 則會像儲存任何其他回覆一樣將其儲存。

  拒絕並不是 `entity(…)` 呼叫者所要求的結構化輸出。
  因此，`ChatClient.entity(…)` 會拋出帶有拒絕回應的 `GuardrailRefusalException`。
  該拒絕以 `FILTERED` [完成原因類別](./chatclient.md#finish-reason-categories) 結束，且該例外狀況為 `ContentFilteredException`，因此一個 `catch` 就能同時涵蓋護欄的拒絕與提供者的安全停止。
  `responseEntity(…)` 則會傳回實體為 `null` 的回應。

  ```java
  try {
      Order order = chatClient.prompt().user(message).call().entity(Order.class);
  }
  catch (GuardrailRefusalException ex) {
      reply(ex.getRefusal()); // 護欄用來取代回答的內容
  }
  ```

### 串流與非串流 {#_streaming_vs_non_streaming}

![Advisors Streaming vs Non-Streaming Flow](/spring-ai/advisors-non-stream-vs-stream.jpg)

- 非串流 Advisor 處理完整的請求與回應。
- 串流 Advisor 透過響應式程式設計概念（例如使用 Flux 處理回應）將請求與回應作為連續串流處理。

```java
@Override
public Flux<ChatClientResponse> adviseStream(ChatClientRequest chatClientRequest, StreamAdvisorChain chain) {

    return  Mono.just(chatClientRequest)
            .publishOn(Schedulers.boundedElastic())
            .map(request -> {
                // 這可以由阻塞與非阻塞執行緒執行。
                // 呼叫下一個區塊之前的 Advisor 邏輯
            })
            .flatMapMany(request -> chain.nextStream(request))
            .map(response -> {
                // 呼叫下一個區塊之後的 Advisor 邏輯
            });
}
```

### 最佳實務 {#_best_practices}

1. 讓 Advisor 專注於特定任務，以實現更好的模組化。
2. 必要時使用 `adviseContext` 在 Advisor 之間共享狀態。
3. 同時實作 Advisor 的串流與非串流版本，以獲得最大的彈性。
4. 仔細考量鏈中 Advisor 的順序，以確保適當的資料流。

## 重大 API 變更 {#_breaking_api_changes}

### Advisor 介面 {#_advisor_interfaces}

- 在 1.0 M2 中，有獨立的 `RequestAdvisor` 與 `ResponseAdvisor` 介面。

  - `RequestAdvisor` 在 `ChatModel.call` 與 `ChatModel.stream` 方法之前被叫用。
  - `ResponseAdvisor` 在這些方法之後被呼叫。

- 在 1.0 M3 中，這些介面已替換為：

  - `CallAroundAdvisor`
  - `StreamAroundAdvisor`

- 先前屬於 `ResponseAdvisor` 一部分的 `StreamResponseMode` 已被移除。
- 在 1.0.0 中，以下介面已替換：

  - `CallAroundAdvisor` → `CallAdvisor`、`StreamAroundAdvisor` → `StreamAdvisor`、`CallAroundAdvisorChain` → `CallAdvisorChain` 以及 `StreamAroundAdvisorChain` → `StreamAdvisorChain`。
  - `AdvisedRequest` → `ChatClientRequest` 與 `AdvisedResponse` → `ChatClientResponse`。

### Context Map 處理 {#_context_map_handling}

- 在 1.0 M2 中：

  - Context map 是一個獨立的方法引數。
  - 該 map 是可變的（mutable），並沿著鏈傳遞。

- 在 1.0 M3 中：

  - Context map 現在是 `AdvisedRequest` 和 `AdvisedResponse` 記錄（record）的一部分。
  - 該 map 是不可變的（immutable）。
  - 若要更新 context，請使用 `updateContext` 方法，該方法會建立一個包含更新內容的全新不可修改 map。