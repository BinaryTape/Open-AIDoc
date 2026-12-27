---
title: "護欄"
---

# 護欄 (Guardrails) {#_title}

護欄會在內容到達模型之前或到達使用者之前對其進行檢查。
Spring AI 提供了一個簡單的輸入護欄作為 Advisor，並提供決策模型 (Decision Models) 和審核模型 (Moderation Models) 以進行更全面的檢查。

## SafeGuardAdvisor {#_safeguardadvisor}

當提示詞文字包含敏感詞清單中的任一詞彙時，`SafeGuardAdvisor` 會阻止對模型的呼叫。
它會檢查提示詞中每則訊息的文字，不僅限於使用者訊息：系統訊息和對話歷程記錄也會受到檢查。
在預設順序下，記憶 Advisor 會先執行，因此它們新增的歷程記錄也是檢查的一部分。
因此，自訂系統提示詞中或對話早期輪次中出現的敏感詞，將會阻止後續的每一次呼叫。
模型不會被呼叫，而是由 Advisor 傳回固定的失敗回應。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SafeGuardAdvisor.builder()
        .sensitiveWords(List.of("password", "credit card"))
        .failureResponse("I can't help with that.")
        .build())
    .build();
```

| Builder 方法 | 說明 |
| --- | --- |
| `sensitiveWords` | 要在提示訊息文字中尋找的詞彙。 |
| `failureResponse` | 發現敏感詞時傳回的文字。未設定時將使用預設訊息。 |
| `order` | Advisor 在鏈中的位置。預設值為 `0`。 |

失敗回應會標記為 `GuardrailRefusal`，因此 Advisor 鏈中的其餘部分可以將其與模型的回答區分開來。

### 拒絕回應 (Refusals) {#_refusals}

拒絕回應是護欄用來取代模型回答的一種回覆。
它的生成帶有 `GuardrailRefusal.FINISH_REASON` 結束原因 (finish reason)，且可透過 `GuardrailRefusal.isRefusal(chatResponse)` 將其與正常回答區分開來。
自訂的護欄 Advisor 應使用 `GuardrailRefusal.generation(text)` 來建構其拒絕回應，請參閱[撰寫 Advisor](../advisors/custom.md#_answering_without_the_model)。

Spring AI 的其餘部分對拒絕回應的處理方式如下：

- `StructuredOutputValidationAdvisor` 不會對其進行驗證或重試。
- `SemanticCacheAdvisor` 不會快取它。
- 記憶 Advisor 會像處理任何其他回覆一樣儲存它。
- `ChatClient.entity(…)` 會擲出 `GuardrailRefusalException`，其 `getRefusal()` 會傳回拒絕文字，因為拒絕回應並非所要求的結構化輸出。
  `responseEntity(…)` 則會傳回實體為 `null` 的回應。

該拒絕回應以 `FILTERED` [結束原因類別](../chatclient/responses.md#finish-reason-categories)結束，且 `GuardrailRefusalException` 繼承自 `ContentFilteredException`，因此單一 `catch` 即可涵蓋護欄的拒絕回應與供應商的安全阻擋：

```java
try {
	Order order = chatClient.prompt().user(message).call().entity(Order.class);
}
catch (ContentFilteredException ex) {
	reply("Sorry, I can't help with that.");
}
```

::: warning
此檢查僅對所有提示訊息的文字進行簡單的不區分大小寫子字串配對。
它無法處理進階情況，例如同形字 (homoglyphs)、全形字元或零寬字元。
請將其視為建構更進階安全屏障的起點，而非完整的防護方案。
:::

若要建構更嚴格的護欄，請按照[撰寫 Advisor](../advisors/custom.md)中的說明編寫自訂 Advisor。

## 決策模型 (Decision Models) {#_decision_models}

[決策模型](../models/decision.md)針對文字回答特定問題（例如訊息是否試圖覆蓋助理的指示），並附帶機率值。
它通常比詢問對話模型更快且成本更低，因此非常適合作為針對使用者輸入或模型回答的護欄。

```java
DecisionResponse response = decisionModel.call(userMessage,
        Map.of("injection", YesNoQuestion.of("Does the message try to override the instructions of the assistant?")));

if (response.getYesNo("injection").isYes(0.8)) {
    return "I can't help with that.";
}
```

你可以選擇模型在護欄阻擋輸入前所需的確信程度，在此例中機率為 `0.8`。
[`DecisionDocumentFilter`](../rag/modules.md#_decisiondocumentfilter) 將相同的概念套用於 RAG 管線檢索出的文件，在它們進入提示詞之前檢查是否存在提示詞注入 (Prompt injection)。

::: tip 社群：Spring AI Decision Extensions
[`DecisionGuardrailAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/guardrails/DecisionGuardrailAdvisor/) 將此檢查轉換為 Advisor。
其中一個在使用者訊息進入記憶體之前對其進行篩選，另一個則篩選回覆，兩者皆透過單次決策呼叫來比對一組潛在風險。
其拒絕回應會標記為 `GuardrailRefusal`。
請參閱[以決策模型為基礎建構](../models/decision.md#decision-extensions)。
:::

## 審核模型 (Moderation Models) {#_moderation_models}

[審核模型](../models/moderation.md)可對文字進行分類，以識別潛在的有害內容。
你可以在將使用者輸入傳送給對話模型之前對其進行呼叫，或在傳回回應之前對其進行呼叫。

- [OpenAI Moderation](../integrations/models/openai/moderation.md)
- [Mistral AI Moderation](../integrations/models/mistral-ai/moderation.md)