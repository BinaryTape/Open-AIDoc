# 架構驗證與自我修正

預設的 [`.entity(…)`](./structured-output.md) 呼叫會*要求*模型產生符合架構的 JSON，但無法*強制*它。
當模型傳回多餘的欄位、遺漏必要的欄位，或將 JSON 包裝在一般文字散文中時，剖析器便會擲出例外。

處理格式錯誤輸出最簡單的方法就是偵測它並重試。
Spring AI 透過 `EntityParamSpec` consumer 上的一個簡單開關自動完成此操作：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

## 自我修正迴圈的運作方式 {#_how_the_self_correcting_loop_works}

`spec -> spec.validateSchema()` consumer 會啟用自我修正重試迴圈：

1. 模型進行回應。
2. Spring AI 依據目標型別的 JSON 架構驗證回應。
3. 若驗證通過，您將取回具備型別的記錄。
4. 若驗證失敗，驗證錯誤（例如，「missing required field `actor`」、「expected `array`, got `string`」）會附加到使用者提示詞中，並重新發出呼叫——預設最多嘗試 3 次。

模型在每次重試時都能看到*具體的*錯誤，因此第二次嘗試並非盲目重試：模型知道哪裡出錯並能加以修正。

![Structured Output Self-Correction Loop](/spring-ai/structured-output-self-correction.png)

這由 `StructuredOutputValidationAdvisor` 提供支援，這是一個在您呼叫 `validateSchema()` 時會自動註冊的[遞迴 advisor](../advisors-recursive.md)。
您無需進行任何額外連接；這個開關就是全部的配置。

::: info
當 `validateSchema()` 處於啟用狀態時，不支援串流 (Streaming)。
Advisor 需要完整的回應才能進行驗證。
:::

## 自訂 Advisor {#_customizing_the_advisor}

`StructuredOutputValidationAdvisor` 預設為 **3 次重試嘗試**，並使用 Spring AI 的預設 `JsonMapper`。
若要自訂——例如增加嘗試次數、使用預先提供的架構或不同的對應器——請建構自己的執行個體並將其註冊到 `ChatClient` 上。
明確註冊的 advisor 會取代自動註冊的 advisor：

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(ActorsFilms.class)
    .maxRepeatAttempts(5)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

Advisor 可以透過 `outputType`（自動推導架構）或 `outputJsonSchema`（預先提供的架構字串）進行配置；這兩個選項互斥。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

主要行為：

- 從預期的輸出型別推導 JSON 架構，或接受預先提供的架構字串。
- 使用 JSON Schema `DRAFT_2020_12` 依據該架構驗證 LLM 回應。
- 當驗證失敗時重試呼叫（預設：最多嘗試 3 次）。
- 在重試嘗試時以驗證錯誤訊息擴充提示詞，協助模型自我修正。
- 原樣傳回並非模型輸出的回應，不進行驗證或再次嘗試：例如工具呼叫 (tool call) 以及 guardrail advisor 的拒絕回應。
  Guardrail 會使用 `GuardrailRefusal.FINISH_REASON` 完成原因來標記其拒絕。
  隨後 `entity(…)` 會擲出帶有該拒絕內容的 `GuardrailRefusalException`，而不是在轉換時失敗。
- 不會重試因安全篩選器或模型拒絕而停止的回應，因為驗證錯誤並非其無效的原因（請參閱 [Finish Reason Categories](../chatclient.md#finish-reason-categories)）。
- 累計每次驗證嘗試中的 Token 使用量，因此傳回的 `ChatResponse` 會回報所有重試的累計使用量，而不僅僅是最後一次嘗試（請參閱 [Cumulative Usage Across Multi-Step Flows](../usage-handling.md#_cumulative_usage_across_multi_step_flows)）。
- 可選支援自訂 `JsonMapper`。

有關此 advisor 背後的遞迴 advisor 機制之詳細資訊，請參閱 [`StructuredOutputValidationAdvisor`](../advisors-recursive.md#structured-output-validation-advisor)。

## 與提供者原生輸出結合 {#_combining_with_provider_native_output}

`validateSchema()` 是一個*回應端*的安全防護網——它在事後攔截不良輸出並重試。
[`useProviderStructuredOutput()`](./native.md) 則是一個互補的*請求端*條件約束。
兩者可以自然組合：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

這在提供者原生強制約束僅為部分支援的邊緣情況下特別有用——例如 Ollama 推理模型可能會發出純文字推理追蹤而非 JSON。
請參閱 [Known Limitations](./native.md#_known_limitations)。