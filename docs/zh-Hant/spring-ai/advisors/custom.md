---
title: "撰寫 Advisor"
---

# 撰寫 Advisor {#_title}

自訂的 Advisor 會像內建的 Advisor 一樣，參與它所註冊的每一次 `ChatClient` 呼叫。
本頁面介紹如何撰寫自訂的 Advisor。
請先閱讀 [Advisor](./index.md)：該頁面解釋了 Advisor 鏈（Advisor chain）、順序與上下文。

## 選擇介面 {#_choosing_an_interface}

| 介面 | 適用時機 |
| --- | --- |
| `BaseAdvisor` | Advisor 在模型呼叫前修改或檢查請求，並在模型呼叫後修改或檢查回應。您只需實作 `before(…)` 與 `after(…)`，`BaseAdvisor` 便會據此實作 `call()` 與 `stream()`。 |
| `CallAdvisor` 與 `StreamAdvisor` | Advisor 需要控制後續 Advisor 鏈的呼叫：例如在不呼叫後續鏈的情況下直接回覆、呼叫多次，或是轉換串流回應的串流。同時實作這兩個介面即可同時支援 `call()` 與 `stream()`。 |

每個 Advisor 也都有一個名稱（來自 `getName()`，會出現在記錄與觀察指標中），以及一個順序值（來自 `getOrder()`）。

## 選擇順序 {#_choosing_an_order}

順序決定了 Advisor 在何處執行，請參閱[順序](./index.md#_order)：

- 若順序值小於 `ToolCallingAdvisor.DEFAULT_ORDER`（`HIGHEST_PRECEDENCE + 300`），Advisor 會被放置在工具迴圈之前：每次呼叫僅執行一次，且只會看到第一個請求與最終回應。
- 若順序值較大，則會將其置於工具迴圈內部：每輪工具呼叫都會執行，且會看到每一次的中間請求與回應。
- 若順序值接近 `LOWEST_PRECEDENCE`，則會將其置於緊鄰模型呼叫的位置。

這對鏈中的任何其他遞迴 Advisor 同樣適用：排在其後的 Advisor 都會在它的每一輪中執行。

請允許使用者透過建構函式或 Builder 修改順序，因為他們可能會將您的 Advisor 與其他 Advisor 結合使用。

## 修改請求：Re-Reading Advisor {#_changing_the_request_a_re_reading_advisor}

[Re-Reading](https://arxiv.org/pdf/2309.06275) 技術透過重複問題來提升模型的推理能力：

```text
{Input_Query}
Read the question again: {Input_Query}
```

`BaseAdvisor` 可以在 `before(…)` 中套用此技術：

```java
public class ReReadingAdvisor implements BaseAdvisor {

	private static final String TEMPLATE = """
			{query}
			Read the question again: {query}
			""";

	private final int order;

	public ReReadingAdvisor(int order) {
		this.order = order;
	}

	@Override
	public ChatClientRequest before(ChatClientRequest request, AdvisorChain chain) {
		String augmentedText = PromptTemplate.builder()
			.template(TEMPLATE)
			.variables(Map.of("query", request.prompt().getUserMessage().getText()))
			.build()
			.render();
		return request.mutate()
			.prompt(request.prompt().augmentUserMessage(augmentedText))
			.build();
	}

	@Override
	public ChatClientResponse after(ChatClientResponse response, AdvisorChain chain) {
		return response;
	}

	@Override
	public int getOrder() {
		return this.order;
	}
}
```

`BaseAdvisor` 提供了 `getName()`，該方法會傳回簡短類別名稱。

## 透過上下文共享狀態 {#_sharing_state_through_the_context}

Advisor 可以在 `before(…)` 中將項目放入請求的上下文中，並在 `after(…)` 中自回應讀取它，因為上下文會隨請求沿著鏈向下傳遞，並隨回應向上返回。
以下 Advisor 會測量鏈的其餘部分花費了多長時間：

```java
public class TimingAdvisor implements BaseAdvisor {

	private static final Logger logger = LoggerFactory.getLogger(TimingAdvisor.class);

	private static final String START = TimingAdvisor.class.getName() + ".start";

	@Override
	public ChatClientRequest before(ChatClientRequest request, AdvisorChain chain) {
		return request.mutate().context(START, System.nanoTime()).build();
	}

	@Override
	public ChatClientResponse after(ChatClientResponse response, AdvisorChain chain) {
		long start = (Long) response.context().get(START);
		logger.info("Model call took {} ms", (System.nanoTime() - start) / 1_000_000);
		return response;
	}

	@Override
	public int getOrder() {
		return Ordered.LOWEST_PRECEDENCE - 1000;
	}
}
```

請使用其他 Advisor 不會意外用到的鍵（Key），例如以您的類別名稱為開頭的名稱。
以同樣的方式從 `request.context()` 讀取使用者透過 `.advisors(a -> a.param(key, value))` 傳入的參數。

請將呼叫的狀態保留在上下文中，而不是 Advisor 的欄位中。
一個 Advisor 執行個體會為其註冊之 `ChatClient` 的所有呼叫提供服務，包括同時執行的呼叫。

迴圈內部的 Advisor 所新增的項目，僅存在於該輪次的剩餘過程（沿著鏈向下傳遞並返回）。
請勿在下一輪依賴該項目：遞迴 Advisor 會自行建置每一輪的請求。

## 讓 Advisor 具備可重複性 {#repeatable-advisors}

同一個使用者請求可能會讓 Advisor 執行不只一次：包含位於其前面的遞迴 Advisor 的每一輪，以及應用程式重新傳送該請求時。
Advisor 產生的結果必須與只執行一次時相同，請參閱 [Advisor 執行多次](./index.md#advisors-repeatable)。

| Advisor 執行的工作 | 如何保持可重複性 |
| --- | --- |
| 修改請求或回應 | 根據收到的請求計算變更。請勿假設最後一則訊息就是使用者訊息，也不要假設請求中一定包含使用者訊息：在工具迴圈內部，較後輪次的請求會以工具結果結尾；而在記錄輪次歷程記錄的記憶體 Advisor 之前，請求中可能幾乎沒有其他內容。 |
| 執行每次呼叫只能發生一次的工作，例如啟動計時器或計算呼叫次數 | 為該 Advisor 設定位於遞迴 Advisor 之前的順序，即小於 `ToolCallingAdvisor.DEFAULT_ORDER`。 |
| 執行絕不能重複發生的工作，例如發送通知或寫入存儲庫 | 將工作已完成的記錄儲存在存活時間超過該次呼叫的存放區中，例如作為[工作階段](../memory/session/index.md)中的事件，並在執行工作前檢查該記錄。僅使用上下文是不夠的：它不會在輪次之間傳遞，而且當應用程式重新傳送請求時就會消失。 |

## 雙向觀察：Logging Advisor {#_observing_both_directions_a_logging_advisor}

當 Advisor 需要串流呼叫的完整回應時，可以使用 `ChatClientMessageAggregator` 聚合串流，該聚合器會在聚合回應完成後進行回呼，並直接傳遞未變更的資料區塊（chunks）：

```java
public class LoggingAdvisor implements CallAdvisor, StreamAdvisor {

	private static final Logger logger = LoggerFactory.getLogger(LoggingAdvisor.class);

	@Override
	public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
		logger.debug("request: {}", request);
		ChatClientResponse response = chain.nextCall(request);
		logger.debug("response: {}", response);
		return response;
	}

	@Override
	public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
		logger.debug("request: {}", request);
		return new ChatClientMessageAggregator().aggregateChatClientResponse(chain.nextStream(request),
				response -> logger.debug("response: {}", response));
	}

	@Override
	public String getName() {
		return "LoggingAdvisor";
	}

	@Override
	public int getOrder() {
		return 0;
	}
}
```

Spring AI 包含類似的具體可設定 Advisor，即 `SimpleLoggerAdvisor`，請參閱[記錄](../chatclient/advisors.md#_logging)。

## 無需模型直接回覆 {#_answering_without_the_model}

`CallAdvisor` 可以在不呼叫後續鏈的情況下直接傳回回應，例如用以封鎖請求。
防護機制（Guardrail）應使用 `GuardrailRefusal.generation(text)` 建構其回覆，以便 `ChatClient` 與其他 Advisor 能將其辨識為拒絕，請參閱[防護機制](../resilience/guardrails.md)：

```java
@Override
public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
	if (isBlocked(request.prompt().getUserMessage().getText())) {
		ChatResponse refusal = ChatResponse.builder()
			.generations(List.of(GuardrailRefusal.generation("I can't help with that request.")))
			.build();
		return ChatClientResponse.builder().chatResponse(refusal).context(request.context()).build();
	}
	return chain.nextCall(request);
}
```

請為此類 Advisor 設定較低的順序值，以便它在其他 Advisor 和模型之前執行。

## 重新呼叫後續鏈 {#_calling_the_rest_of_the_chain_again}

Advisor 可以多次呼叫後續的鏈，例如用於重試或迴圈。
它必須呼叫從自身之後開始的鏈複本，該複本可透過 `chain.copy(this)` 建立。
請參閱[遞迴 Advisor](./recursive.md)。

## 串流處理 {#_streaming}

`BaseAdvisor` 會為您處理串流，如下圖所示：

![BaseAdvisor 如何執行 before() 與 after()](/spring-ai/spring-ai-advisor-call-stream.svg)

- `before(…)` 會在 `getScheduler()` 傳回的排程器上執行（預設為 `Schedulers.boundedElastic()`），因此它可以執行阻塞操作。
- `after(…)` 僅針對帶有完成原因（finish reason）的資料區塊執行，通常是最後一個區塊。
  所有其他資料區塊均原樣傳遞。

當您自行實作 `StreamAdvisor` 時，請勿阻塞傳送資料區塊的執行緒。
請將阻塞性工作轉移到其他排程器：

```java
@Override
public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
	return Mono.just(request)
		.publishOn(Schedulers.boundedElastic())
		.map(this::augment) // 可能會阻塞，例如查詢資料庫
		.flatMapMany(chain::nextStream)
		.map(this::inspect); // 針對每個區塊執行
}
```

## 最佳實務 {#_best_practices}

- 讓每個 Advisor 專注負責單一任務，並在鏈中組合多個 Advisor。
- 相對於工具迴圈與記憶體，深思熟慮地選擇順序值，並允許使用者進行修改。
- 同時支援 `call()` 與 `stream()`，或在文件中清楚註明您的 Advisor 支援哪一種。
- 使用上下文共享狀態，並採用不會與其他 Advisor 衝突的鍵，切勿將呼叫的狀態保留在 Advisor 的欄位中。
- 確保 Advisor 具備可重複性：它可能會在迴圈的每一輪中執行，也可能在應用程式重新傳送請求時再次執行。
- 當 Advisor 封鎖請求時，傳回使用 `GuardrailRefusal` 建構的拒絕回應。