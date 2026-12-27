# 使用 ChatModel 進行工具呼叫

`ChatModel` 是與聊天提供者互動的底層介面。
它將工具定義傳送給模型並傳回模型的回應，但它不會執行該回應中的工具呼叫：那是呼叫者的工作。

對於大多數應用程式，[`ChatClient`](./index.md) 是更好的入口點。
它的 [`ToolCallingAdvisor`](./tool-calling-advisor.md) 會執行工具呼叫迴圈，並與記憶（memory）、擷取（retrieval）和其他 [advisors](../advisors/index.md) 協同運作。
本頁面適用於明確需要使用較底層 API 的程式碼。

## 何時直接使用 `ChatModel` {#when-to-use}

在以下情況下直接使用 `ChatModel`：

- 你將工具呼叫整合到自己的協調器（orchestrator）中，例如執行其自身迴圈的工作流程引擎或另一個 agent 架構；
- 你在 Spring AI 之上建置基礎結構，例如擁有其自身高階 API 的程式庫。

對於聊天應用程式、擷取、agents 與助理，請使用 `ChatClient`。

## 無內部工具執行機制 {#no-internal-tool-execution}

`ChatModel.call(prompt)` 和 `ChatModel.stream(prompt)` 會傳回模型的回應（包含任何工具呼叫請求），而不會執行它們。
若要執行工具並再次呼叫模型，請參閱[手動驅動迴圈](#driving-the-loop-manually)。

::: info
在 Spring AI 1.x 中，每個 `ChatModel` 都會執行自己的工具執行迴圈。
有關變更內容，請參閱[將工具呼叫從 1.x 升級至 2.0](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x)。
:::

## 傳遞工具至 `ChatModel` {#passing-tools}

工具是透過提供者的聊天選項（chat options）傳遞，這些選項皆實作了 `ToolCallingChatOptions`。
請使用符合你提供者的選項類別，例如 `OpenAiChatOptions`、`AnthropicChatOptions` 或 `OllamaChatOptions`：
聊天模型預期接收其自身的選項型別，有些甚至會拒絕或忽略其他型別。

`ToolCallbacks.from(…)` 可將帶有 `@Tool` 方法的物件轉換為回呼。

### 針對個別請求的工具 {#per-request-tools}

```java
ToolCallback[] tools = ToolCallbacks.from(new DateTimeTools());

OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(tools)
	.build();

ChatResponse response = chatModel.call(new Prompt("What day is tomorrow?", options));
```

如果模型決定呼叫工具，回應將包含該呼叫請求，並由你自己執行它。

### 預設工具 {#default-tools}

在聊天模型選項中設定的工具，將隨每個未自訂選項的請求一起傳送：

```java
ChatModel chatModel = OpenAiChatModel.builder()
	.options(OpenAiChatOptions.builder()
		.model("gpt-5.4-mini")
		.toolCallbacks(ToolCallbacks.from(new DateTimeTools()))
		.build())
	.build();
```

::: warning
預設工具會在每個請求中都提供給模型。
若工具會變更資料或存在其他風險，請改為按請求個別新增。
:::

### 請求選項會取代預設選項 {#override-semantics}

當 `Prompt` 帶有選項時，聊天模型會整體使用它們來取代預設選項。
沒有任何內容會被合併：模型名稱、溫度（temperature）、工具以及工具上下文（tool context）全部皆來自請求選項。
預設選項僅適用於不帶選項的 `Prompt`。

若要使用預設工具再加上一個工具，請從預設值建構請求選項：

```java
OpenAiChatOptions defaults = (OpenAiChatOptions) chatModel.getOptions();

List<ToolCallback> tools = new ArrayList<>();
if (defaults.getToolCallbacks() != null) {
	tools.addAll(defaults.getToolCallbacks());
}
tools.add(otherTool);

OpenAiChatOptions options = defaults.mutate()
	.toolCallbacks(tools)
	.build();
```

::: info
OpenAI Responses API 模型是一個例外：當請求選項不是 `OpenAiResponsesChatOptions` 時，它會將其與預設選項合併。
`ChatClient` 也有所不同：其每次呼叫的 `.tools(…)` 會累加到其 `.defaultTools(…)`，請參閱[定義工具](./defining.md)。
:::

## 手動驅動迴圈 {#driving-the-loop-manually}

當回應包含工具呼叫時，請執行它們並帶著執行結果再次呼叫模型，直到模型傳回不包含工具呼叫的回答為止。
這就是 `ToolCallingAdvisor` 為 `ChatClient` 執行的迴圈。

### 阻塞式 {#blocking-loop}

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(ToolCallbacks.from(new WeatherTools()))
	.build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", options);
ChatResponse response = chatModel.call(prompt);

while (response.hasToolCalls()) {
	ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
	if (result.returnDirect()) {
		break; // 工具結果即為答案，請參閱 Return Direct
	}
	prompt = new Prompt(result.conversationHistory(), options);
	response = chatModel.call(prompt);
}
```

- `ToolCallingManager` 負責執行工具呼叫。
  Spring Boot 會自動設定 `DefaultToolCallingManager`；若未搭配 Spring Boot，可以使用 `ToolCallingManager.builder().build()` 來建構。
- `executeToolCalls(prompt, response)` 會執行模型請求的工具，並傳回 `ToolExecutionResult`。
- `result.conversationHistory()` 包含 prompt 的訊息、模型的工具呼叫請求以及工具結果。
  請將其作為下一次 prompt 的訊息。
- 當所有被呼叫的工具都直接傳回其結果時，`result.returnDirect()` 為 `true`，請參閱[直接傳回](#return-direct)。

### 串流式 {#streaming-loop}

使用 `stream()` 時，在檢查是否有工具呼叫之前，請先使用 `MessageAggregator` 彙總每一輪的資料區塊（chunks）。
在進行彙總的同時，你也可以將這些區塊轉發出去，例如傳送到 Server-Sent Events 端點：

```java
Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", options);

while (true) {
	AtomicReference<ChatResponse> aggregated = new AtomicReference<>();
	new MessageAggregator()
		.aggregate(chatModel.stream(prompt).doOnNext(chunk -> forwardToClient(chunk)), aggregated::set)
		.blockLast();

	ChatResponse response = aggregated.get();
	if (!response.hasToolCalls()) {
		break;
	}
	ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
	if (result.returnDirect()) {
		break;
	}
	prompt = new Prompt(result.conversationHistory(), options);
}
```

有關 `ChatClient` 及其 advisors 的相同模式，請參閱 [ToolCallingAdvisor：使用者控制的串流](./tool-calling-advisor.md#user-controlled-streaming)。

## 工具上下文 {#tool-context}

工具上下文用於將不打算傳送給模型的資料（例如租戶 ID）傳遞給工具。
在選項中設定它：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
	.model("gpt-5.4-mini")
	.toolCallbacks(ToolCallbacks.from(new CustomerTools()))
	.toolContext(Map.of("tenantId", "acme"))
	.build();

chatModel.call(new Prompt("Tell me about customer 42", options));
```

與工具相同，請求選項中的工具上下文會取代預設的上下文。
有關工具如何讀取它的資訊，請參閱[工具上下文](./reference.md#tool-context)。

## 直接傳回 {#return-direct}

`executeToolCalls(…)` 會遵循工具的 `returnDirect` 旗標。
只有在該輪次中被呼叫的每個工具都有 `returnDirect = true` 時，`ToolExecutionResult.returnDirect()` 才會為 `true`。
此時工具結果即為答案，你可以略過下一次的模型呼叫。
有關如何在工具上設定該旗標，請參閱[直接傳回](./reference.md#return-direct)。

## 相關資訊 {#see-also}

- [工具呼叫](./index.md)，`ChatClient` 的路徑
- [`ToolCallingAdvisor`](./tool-calling-advisor.md)，負責為 `ChatClient` 執行迴圈
- [將工具呼叫從 1.x 升級至 2.0](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x)