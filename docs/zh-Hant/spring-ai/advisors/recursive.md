# 遞迴 Advisor

遞迴 Advisor 會在單次 `ChatClient` 呼叫中，多次呼叫 Advisor 鏈的其餘部分。
這是任何圍繞模型執行迴圈的標準模式：

- 執行工具，直到模型不再要求呼叫工具為止；
- 驗證結構化輸出，並在輸出無效時重新詢問；
- 評估回答並要求更好的回答；
- 使用修改後的請求進行重試。

![遞迴 Advisor](/spring-ai/spring-ai-advisor-recursive.svg)

## 運作原理 {#_how_it_works}

`CallAdvisorChain.copy(CallAdvisor after)` 會傳回一個新鏈，由當前鏈中位於 `after` 之後的 Advisor 所組成。
遞迴 Advisor 在每一輪中都會呼叫透過 `copy(this)` 建立的副本：

- 位於遞迴 Advisor 之前的 Advisor 每次呼叫僅執行一次。
- 位於其後的 Advisor 以及模型會在每一輪都執行，並且可以觀察與修改每一輪。
- 遞迴 Advisor 可以巢狀嵌套：位於兩個遞迴 Advisor 之後的 Advisor 會在兩者的每一輪中都執行。
- 每一輪都從遞迴 Advisor 傳遞給副本的請求開始。後續 Advisor 對先前輪次請求所做的變更不會包含在其中。
- 每一輪的觀察方式與該鏈的任何其他呼叫相同。

位於遞迴 Advisor 之後的 Advisor 必須是可重複執行的，請參閱 [Advisor 執行多次](./index.md#advisors-repeatable)。

每一輪都請建立一個新副本。
鏈在執行過程中會被消耗殆盡：每個 Advisor 都會從中取得下一個 Advisor，因此已執行過的鏈無法再次執行。

對於串流，`StreamAdvisorChain.copy(StreamAdvisor after)` 也具有相同作用。

由於順序決定了哪些 Advisor 會重複執行，請謹慎選擇順序，請參閱 [順序](./index.md#_order)。
例如，`ToolCallingAdvisor` 在 `HIGHEST_PRECEDENCE + 300` 執行，因此置於其後的記憶體可以觀察到每個工具輪次。

## 編寫遞迴 Advisor {#_writing_a_recursive_advisor}

以下 Advisor 會在模型傳回空白答案時重新詢問模型，最多達到指定的次數：

```java
public class RetryOnEmptyAnswerAdvisor implements CallAdvisor {

	private final int maxRetries;

	public RetryOnEmptyAnswerAdvisor(int maxRetries) {
		this.maxRetries = maxRetries;
	}

	@Override
	public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
		UsageAccumulator usage = new UsageAccumulator();
		ChatClientResponse response = chain.copy(this).nextCall(request);
		usage.addRoundResponse(response.chatResponse());

		for (int retry = 0; retry < this.maxRetries && isEmpty(response); retry++) {
			response = chain.copy(this).nextCall(request);
			usage.addRoundResponse(response.chatResponse());
		}
		return usage.applyAccumulatedUsage(response);
	}

	private boolean isEmpty(ChatClientResponse response) {
		ChatResponse chatResponse = response.chatResponse();
		return chatResponse == null || chatResponse.getResult() == null
				|| !StringUtils.hasText(chatResponse.getResult().getOutput().getText());
	}

	@Override
	public String getName() {
		return "RetryOnEmptyAnswerAdvisor";
	}

	@Override
	public int getOrder() {
		return Ordered.LOWEST_PRECEDENCE - 1000;
	}
}
```

### 累計 Token 使用量 {#_accumulating_token_usage}

遞迴 Advisor 會呼叫模型多次，但它傳回的回應來自最後一輪。
若要回報所有輪次的使用量，請使用 `UsageAccumulator` 進行收集，如範例所示：

- 每次呼叫 `adviseCall(…)` 時建立一個 `UsageAccumulator`。對於串流，請在 `Flux.defer(…)` 內部建立，以確保每個訂閱都有其獨立的執行個體。
- 使用 `addRoundResponse(…)` 新增每一輪的回應。
- 透過 `applyAccumulatedUsage(…)` 傳回已套用總使用量的最後一個回應。

`UsageAccumulator` 使用了來自 `org.springframework.ai.support` 套件的 `UsageCalculator`（`accumulateResponseUsage` 與 `withUsage`）。
請參閱 [跨多步驟流程的累積使用量](../chatclient/response-metadata.md#_cumulative_usage_across_multi_step_flows)。

## 內建的遞迴 Advisor {#_built_in_recursive_advisors}

### `ToolCallingAdvisor` {#toolcallingadvisor}

`ToolCallingAdvisor` 負責執行工具呼叫迴圈。
除非將其停用或鏈中已有 `ToolAdvisor`，否則 `ChatClient` 會在每次呼叫時註冊它。

- 它會呼叫鏈的其餘部分、執行模型所要求的工具，並帶著結果再次呼叫鏈的其餘部分，直到 `ToolExecutionEligibilityChecker` 判定不再有工具呼叫為止。
- 當某個工具被標記為直接傳回其結果時，它會結束迴圈並傳回工具結果，而不會將其傳送給模型。
- 它同時支援 `call()` 與 `stream()`。
- 它會累加所有輪次的 Token 使用量。
- 它實作了 `ToolAdvisor` 標記介面，因此您註冊的子類別將會取代預設的類別。

若要自行設定，請註冊您自己的執行個體：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
	.toolCallingManager(toolCallingManager)
	.build();

var chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(toolCallingAdvisor)
	.build();
```

請參閱 [ToolCallingAdvisor](../tools/tool-calling-advisor.md) 了解其選項與擴充點、[工具呼叫迴圈](../tools/loop.md) 了解相關概念，以及 [工具搜尋](../tools/tool-search.md) 了解其子類別。

### `StructuredOutputValidationAdvisor` {#structured-output-validation-advisor}

`StructuredOutputValidationAdvisor` 會根據 JSON 架構驗證回答，並在不符時重新詢問。

- 它可以透過 `outputType(…)` 從型別推導出架構，或透過 `outputJsonSchema(…)` 接收架構。這兩個選項互斥。
- 當回答不符合時，它會將驗證錯誤新增至使用者訊息中，並再次呼叫鏈的其餘部分。
- `maxRepeatAttempts(…)` 設定首次呼叫後重新詢問的次數，預設為 3，因此模型最多會被呼叫四次。
- 它不會驗證模型要求呼叫工具的輪次，而是將其傳回給工具呼叫 Advisor。
- 當回答屬於[防護欄拒絕](../resilience/guardrails.md#_refusals)，或提供者的安全篩選器阻擋了回答時，它會停止且不再重新詢問。
- 它會累加所有嘗試的 Token 使用量。
- 它僅支援 `call()`：若搭配 `stream()`，會失敗並擲出 `UnsupportedOperationException`。

其預設順序 `LOWEST_PRECEDENCE - 2000` 將其置於模型呼叫旁邊，因此重試時只會重複模型呼叫。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
	.outputType(ActorFilms.class)
	.maxRepeatAttempts(3)
	.build();

var chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(validationAdvisor)
	.build();
```

大多數應用程式不會自行註冊它，而是在單次 `entity(…)` 呼叫中啟用它：

```java
ActorFilms actorFilms = chatClient.prompt()
	.user("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class, spec -> spec.validateSchema());
```

請參閱 [架構驗證與自我修正](../structured-output/validation.md)。