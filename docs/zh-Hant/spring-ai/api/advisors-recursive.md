# 遞迴 Advisor

## 什麼是遞迴 Advisor？ {#_what_is_a_recursive_advisor}

![Advisors Recursive](/spring-ai/advisors-recursive.png)
遞迴 Advisor 是一種特殊類型的 Advisor，它可以多次循環周遊下游的 Advisor 鏈。
當你需要重複呼叫 LLM 直到滿足特定條件時，這種模式非常有用，例如：

- 在迴圈中執行工具呼叫，直到不再需要呼叫任何工具為止
- 驗證結構化輸出，並在驗證失敗時重試
- 實作評估邏輯並修改請求
- 實作重試邏輯並修改請求

`CallAdvisorChain.copy(CallAdvisor after)` 方法是啟用遞迴 Advisor 模式的關鍵實用工具。
它會建立一個新的 Advisor 鏈，其中僅包含原始鏈中位於指定 Advisor 之後的 Advisor，並允許遞迴 Advisor 視需要呼叫此子鏈。
這種做法可確保：

- 遞迴 Advisor 可以在鏈中的其餘 Advisor 之間循環執行
- 鏈中的其他 Advisor 可以觀察並攔截每次反覆運算
- Advisor 鏈維持適當的順序與可觀察性
- 遞迴 Advisor 不會重複執行位於其之前的 Advisor

## 內建遞迴 Advisor {#_built_in_recursive_advisors}

Spring AI 提供兩個示範此模式的內建遞迴 Advisor。

### `ToolCallingAdvisor` {#toolcallingadvisor}

`ToolCallingAdvisor` 將工具呼叫迴圈實作為 Advisor 鏈的一部分，而不是依賴各個 `ChatModel` 的內部執行。每當存在工具時，它都會由 `DefaultChatClient` 自動註冊，並且是 `ChatClient` 驅動工具擴增對話的預設機制。

重點特色：

- 循環周遊 Advisor 鏈，直到 `ToolExecutionEligibilityChecker` 回報不再有工具呼叫為止。
- 使用 `callAdvisorChain.copy(this)` 建立用於遞迴呼叫的子鏈——其他 Advisor 可以觀察並攔截每次反覆運算。
- 支援直接返回（return-direct）：當工具的結果具有 `returnDirect = true` 時，Advisor 會跳出迴圈並將工具結果返回給呼叫端，而無需將其傳回給 LLM。
- 實作 `ToolAdvisor` 標記介面，`DefaultChatClient` 使用該介面來強制執行單一工具 Advisor 的不變性——自訂子類別可透明地註冊作為替代品。
- 在迴圈的每次反覆運算中累計 Token 使用量，因此最終的 `ChatResponse` 會回報所有模型呼叫的累計使用量，而不僅僅是最後一次呼叫的使用量（請參閱[跨多步驟流程的累計使用量](./usage-handling.md#_cumulative_usage_across_multi_step_flows)）。

簡短範例：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .toolCallingManager(toolCallingManager)
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(toolCallingAdvisor)
    .build();
```

如需完整的 Builder API、掛鉤方法、組態選項、記憶體 Advisor 順序互動、使用者控制的執行模式以及自訂子類別擴充模式，請參閱 [`ToolCallingAdvisor`](./tools/tool-calling-advisor.md)。

如需了解工具迴圈如何融入更廣泛的工具呼叫架構的概念概述，請參閱[工具呼叫：工具呼叫迴圈](./tools.md#the-tool-calling-loop)。

如需查看使用 `ToolCallingAdvisor` 的擴充掛鉤實作漸進式工具揭露的具體子類別，請參閱[工具搜尋工具](./tools/tool-search-tool.md)。

### `StructuredOutputValidationAdvisor` {#structured-output-validation-advisor}

`StructuredOutputValidationAdvisor` 會根據 JSON 架構驗證結構化的 JSON 輸出，並在驗證失敗時重試呼叫，重試次數可透過設定進行調整。

主要功能：

- 從預期的輸出型別衍生 JSON 架構，或接受預先提供的架構字串。
- 根據架構驗證 LLM 回應。
- 當驗證失敗時重試呼叫（預設：最多 3 次嘗試）。
- 在重試嘗試時使用驗證錯誤訊息擴充提示詞，以協助模型自我修正。
- 使用 `callAdvisorChain.copy(this)` 建立用於遞迴呼叫的子鏈。
- 在每次驗證嘗試中累計 Token 使用量，因此回傳的 `ChatResponse` 會回報所有重試的累計使用量，而不僅僅是最後一次嘗試的使用量（請參閱[跨多步驟流程的累計使用量](./usage-handling.md#_cumulative_usage_across_multi_step_flows)）。
- 可選擇性支援自訂 `JsonMapper`。

該 Advisor 可透過 `outputType`（自動衍生架構）或 `outputJsonSchema`（預先提供的架構字串）進行設定；這兩個選項互斥。

使用 `outputType` 的範例：

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(MyResponseType.class)
    .maxRepeatAttempts(3)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

使用預先提供 JSON 架構的範例：

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

或者，透過 `EntityParamSpec` 取用者直接在 `entity()` 呼叫上啟用架構驗證，而無需手動設定 Advisor：

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec.validateSchema());
```

高階用法請參閱[架構驗證與自我修正](./structured-output/validation.md)。

## 在自訂遞迴 Advisor 中累計 Token 使用量 {#_accumulating_token_usage_in_custom_recursive_advisors}

遞迴 Advisor 每次調用會執行多次模型呼叫，因此它必須累計每次呼叫的 Token 使用量以回報正確的累計總數；否則呼叫端只能看到最後一次呼叫的使用量。
Spring AI 提供 `org.springframework.ai.chat.client.advisor.UsageAccumulator` 讓這項操作變得簡單直接。
為每次 `adviseCall` 調用（或每個串流訂閱，在 `Flux.defer` 內部，以保持其在訂閱本機範圍內）建立一個執行個體，使用 `addRoundResponse(…)` 將每輪的回應摺疊進去，並使用 `applyAccumulatedUsage(…)` 將累計總數套用到最終回應上：

```java
UsageAccumulator usage = new UsageAccumulator();
ChatClientResponse response;
do {
    response = callAdvisorChain.copy(this).nextCall(request);
    usage.addRoundResponse(response.chatResponse());
    // ... decide whether to loop again ...
}
while (loopAgain);
return usage.applyAccumulatedUsage(response);
```

底層的 Token 運算位於 `org.springframework.ai.support.UsageCalculator`（`accumulateResponseUsage` 與 `withUsage`），由 `UsageAccumulator` 進行封裝。