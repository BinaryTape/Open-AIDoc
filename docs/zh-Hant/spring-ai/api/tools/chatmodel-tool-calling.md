---
title: "ChatModel 工具呼叫"
---

# ChatModel 工具呼叫 {#_title}

`ChatModel` 是與聊天供應商互動的底層請求/回應介面。它接受工具定義，將其傳送給模型，並傳回模型的回應。該回應中的工具呼叫***不會***自動執行 — 這是呼叫者的責任。

對於大多數應用程式，[`ChatClient`](./tools.md) 是建議的進入點：它透過 [`ToolCallingAdvisor`](./tool-calling-advisor.md) 處理工具呼叫迴圈、與記憶體（Memory）和可觀測性（Observability）Advisor 組合，並支援自動設定擴充點。本頁面適用於明確希望使用更底層路徑的使用者。

## 何時直接使用 `ChatModel` {#when-to-use}

在以下情況下，`ChatModel` 是合適的選擇：

- 你不需要 Advisor 鏈（沒有記憶體 Advisor、沒有可觀測性 Advisor，也沒有 `ToolCallingAdvisor`）。
- 你正在將工具呼叫整合到擁有自己迴圈的自訂協調器中（領域特定工作流程引擎、非 Spring 的 Agent 架構）。
- 你正在 Spring AI 之上建構基礎結構 — 例如自訂的 `ChatClient` 實作，或公開其自身較高層級 API 的程式庫。

對於其他所有情況 — 聊天應用程式、RAG、Agent 式工作流程、高度依賴工具的助手 — 請使用 `ChatClient`。

## 無內部工具執行 {#no-internal-tool-execution}

`ChatModel` 不會執行工具呼叫。`ChatModel.call(prompt)` 和 `ChatModel.stream(prompt)` 會傳回模型的原始回應（包括任何工具呼叫請求），而不執行它們。執行請求的工具並重新呼叫模型是呼叫者的責任 — 請參閱[手動驅動迴圈](#driving-the-loop-manually)。

::: info
如果你來自 Spring AI 1.x（其中每個 `ChatModel` 都執行自己的內部工具執行迴圈），請參閱[將工具呼叫從 1.x 升級至 2.0](../../upgrade-notes.md#tool-calling-1x-to-2x)，以了解變更內容以及如何進行遷移。
:::

## 傳遞工具至 `ChatModel` {#passing-tools}

工具是透過 `ToolCallingChatOptions.toolCallbacks(…)` 傳遞的。該選項接受 `List<ToolCallback>` 或 `ToolCallback[]`。使用 `ToolCallbacks.from(…)` 可將帶有 `@Tool` 註解的物件轉換為回呼（Callback）。

### 單次請求工具 {#per-request-tools}

```java
ChatModel chatModel = ...
ToolCallback[] tools = ToolCallbacks.from(new DateTimeTools());

ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What day is tomorrow?", chatOptions);
ChatResponse response = chatModel.call(prompt);
```

這會將工具定義傳送給模型。如果模型決定呼叫工具，回應中會包含呼叫請求；由你自行執行它（請參閱[手動驅動迴圈](#driving-the-loop-manually)）。

### 預設工具（在模型上設定） {#default-tools}

某些 `ChatModel` 建構器接受預設選項。除非被覆寫，否則在預設選項中設定的工具會套用至每個請求：

```java
ToolCallback[] dateTimeTools = ToolCallbacks.from(new DateTimeTools());

ChatModel chatModel = OllamaChatModel.builder()
    .ollamaApi(OllamaApi.builder().build())
    .options(ToolCallingChatOptions.builder()
        .toolCallbacks(dateTimeTools)
        .build())
    .build();
```

::: warning
透過此 `ChatModel` 執行個體發出的每個請求都會將預設工具傳送給模型。這對於應該始終可用的工具非常方便，但也可能帶來風險 — 風險層級較高和具破壞性的工具通常應按個別請求新增，而不是作為預設值。
:::

### 覆寫語意 {#override-semantics}

當同時在 `ChatModel` 的預設選項和單次請求選項中設定工具時，***單次請求的工具清單將完全取代預設值***：

```java
ChatModel chatModel = OllamaChatModel.builder()
    .options(ToolCallingChatOptions.builder()
        .toolCallbacks(defaultTools)  // 5 個預設工具
        .build())
    .build();

ChatOptions runtimeOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(otherTool)          // 1 個工具
    .build();

ChatResponse response = chatModel.call(new Prompt("...", runtimeOptions));
// 模型僅看到 otherTool — defaultTools 已被取代，而非附加。
```

若要在單一請求中使用預設工具加上額外的工具，請在執行階段選項中明確包含預設值：

```java
List<ToolCallback> combined = new ArrayList<>(Arrays.asList(defaultTools));
combined.add(otherTool);

ChatOptions runtimeOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(combined)
    .build();
```

::: info
此覆寫行為是 `ChatModel` API 所特有的。使用 `ChatClient` 時，每次呼叫的 `.tools(…)` 會***附加***到 `.defaultTools(…)` — 兩層自然地組合在一起。請參閱[傳遞工具至 ChatClient](./tools.md#passing-tools)。
:::

## 手動驅動迴圈 {#driving-the-loop-manually}

當模型傳回包含工具呼叫的回應時，你執行工具並將結果再次呼叫模型。這就是 `ToolCallingAdvisor` 自動為 `ChatClient` 執行的迴圈。使用 `ChatModel` 時，你需要自行編寫它。

### 阻塞式 {#blocking-loop}

```java
ChatModel chatModel = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", chatOptions);
ChatResponse response = chatModel.call(prompt);

while (response.hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);

    if (result.returnDirect()) {
        // 工具的 returnDirect=true — 跳出迴圈且不傳回給模型
        return result.conversationHistory();
    }

    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatModel.call(prompt);
}

String finalAnswer = response.getResult().getOutput().getText();
```

關鍵元件：

- `ToolCallingManager` — 執行工具呼叫。預設的 `DefaultToolCallingManager` 由 Spring Boot 自動設定。當未使用自動設定時，可以使用 `ToolCallingManager.builder().build()` 手動建置一個。
- `response.hasToolCalls()` — 如果模型請求了至少一個工具，則為 `true`。
- `toolCallingManager.executeToolCalls(prompt, response)` — 查詢每個被請求的工具，執行它，並傳回包含更新後對話歷程記錄的 `ToolExecutionResult`。
- `result.returnDirect()` — 如果***所有***被呼叫的工具都具有 `returnDirect = true`，則為 `true`。請參閱 [Return Direct](#return-direct)。
- `result.conversationHistory()` — 原始訊息加上 Assistant 的工具呼叫請求和工具回應。將此用作下一個 Prompt 的訊息。

### 串流式 {#streaming-loop}

串流變體在檢查工具呼叫之前，會透過 `ChatClientMessageAggregator` 彙總每個反覆運算的資料區塊（Chunks）。你可以在彙總的同時將原始區塊串流轉發給下游訂閱者（例如 SSE 端點）：

```java
ChatModel chatModel = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", chatOptions);

while (true) {
    AtomicReference<ChatResponse> aggregated = new AtomicReference<>();

    new MessageAggregator().aggregate(
        chatModel.stream(prompt).doOnNext(chunk -> forwardToSse(chunk)),
        aggregated::set
    ).blockLast();

    ChatResponse response = aggregated.get();
    if (!response.hasToolCalls()) {
        break;
    }

    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
    if (result.returnDirect()) {
        break;
    }
    prompt = new Prompt(result.conversationHistory(), chatOptions);
}
```

有關具備完整 Advisor 組合的 `ChatClient` 驅動串流，請參閱 [ToolCallingAdvisor：使用者控制的串流](./tool-calling-advisor.md#user-controlled-streaming)。

## 工具上下文 {#tool-context}

工具上下文（傳遞給工具方法的非模型資料）在 `ChatModel` 中的運作方式與在 `ChatClient` 中相同。透過 `ToolCallingChatOptions` 進行設定：

```java
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new CustomerTools()))
    .toolContext(Map.of("tenantId", "acme"))
    .build();

Prompt prompt = new Prompt("Tell me about customer 42", chatOptions);
chatModel.call(prompt);
```

當同時設定了預設和執行階段的 `toolContext` 時，產生的上下文是兩者的***合併***（不像 `toolCallbacks` 會被取代）— 對於相符的索引鍵，執行階段項目優先於預設值。

有關工具端 API，請參閱[工具上下文](./tools.md#tool-context)。

## 直接傳回 {#return-direct}

`returnDirect` 旗標由 `ToolCallingManager.executeToolCalls(…)` 處理。執行後，請檢查 `ToolExecutionResult.returnDirect()`：

```java
ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);

if (result.returnDirect()) {
    // 跳過下一次模型呼叫 — 將工具結果傳回給呼叫者
    return result.conversationHistory();
}
```

如果模型在單次反覆運算中請求了多個工具呼叫，則僅當***所有***被呼叫的工具都具有 `returnDirect = true` 時，`returnDirect()` 才為 `true`。有關在工具上宣告該旗標的詳細資訊，請參閱[直接傳回](./tools.md#return-direct)。

## 相關內容 {#see-also}

- [工具呼叫](./tools.md) — 建議的基於 `ChatClient` 的途徑
- [`ToolCallingAdvisor`](./tool-calling-advisor.md) — 為 `ChatClient` 執行迴圈的 Advisor
- [使用 ChatClient 進行使用者控制的串流](./tool-calling-advisor.md#user-controlled-streaming) — 在保留 Advisor 鏈的情況下的類似模式
- [將工具呼叫從 1.x 升級至 2.0](../../upgrade-notes.md#tool-calling-1x-to-2x)