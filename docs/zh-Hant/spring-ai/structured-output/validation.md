# 架構驗證與自我修正

預設的 [`.entity(…)`](./index.md) 呼叫會*要求*模型產生符合結構結構（schema）的 JSON，但無法*強制*它。
當模型回傳額外欄位、遺漏必要欄位，或將 JSON 包裹在散文敘述中時，剖析器就會擲出例外。

處理格式錯誤輸出的最簡單方法就是偵測它並重試。
Spring AI 透過 `EntityParamSpec` consumer 上的一個開關自動完成此操作：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

## 自我修正迴圈的運作方式 {#_how_the_self_correcting_loop_works}

`spec -> spec.validateSchema()` consumer 會啟用自我修正的重試迴圈：

1. 模型回應。
2. Spring AI 會根據目標型別的 JSON 架構驗證回應。
3. 如果驗證通過，你將取得型別化的記錄。
4. 如果驗證失敗，驗證錯誤（例如「遺漏必要欄位 `actor`」、「預期為 `array`，卻得到 `string`」）會附加到使用者提示詞（prompt）中，並重新發出呼叫。
   預設情況下，呼叫最多會重複 3 次，因此模型最多會被呼叫 4 次。

模型在每次重試時都會看到*具體*的錯誤，因此第二次嘗試並非盲目重試：模型知道哪裡出錯了，並能進行修正。

![結構化輸出自我修正迴圈](/spring-ai/structured-output-self-correction.png)

這是由 `StructuredOutputValidationAdvisor` 提供支援，這是一個在呼叫 `validateSchema()` 時會自動註冊的[遞迴 advisor](../advisors/recursive.md)。
你不需要手動連接任何組件；該開關就是完整的設定。

::: info
當啟用 `validateSchema()` 時，不支援串流（Streaming）。
Advisor 需要完整的回應才能進行驗證。
:::

## 自訂 Advisor {#_customizing_the_advisor}

`StructuredOutputValidationAdvisor` 在第一次呼叫後預設為 **3 次重複嘗試**，並使用 Spring AI 的預設 `JsonMapper`。
若要自訂（例如增加嘗試次數、使用預先提供的架構或不同的對應器），請建構自己的執行個體並將其註冊到 `ChatClient` 上。

明確註冊的 advisor 不會取代 `validateSchema()` 所新增的 advisor：如果兩者並存，將會執行兩個驗證器，且各自擁有自己的重複嘗試次數。
請註冊你自己的 advisor，**而非**呼叫 `validateSchema()`，並在不呼叫該方法的情況下呼叫 `entity(…)`。

預設 advisor 會驗證透過 `ChatClient` 發出的每一次呼叫，包括未要求此型別的呼叫（例如 `content()`）。
只有在僅用於此型別的 `ChatClient` 上，才使用 `defaultAdvisors(…)` 註冊它，如下例所示。
否則，請使用 `.advisors(validationAdvisor)` 將其新增至單次呼叫中。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(ActorsFilms.class)
    .maxRepeatAttempts(5)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

Advisor 可透過 `outputType`（自動推導架構）或 `outputJsonSchema`（預先提供的架構字串）進行設定；這兩個選項互斥。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

關鍵行為：

- 從預期的輸出型別推導 JSON 架構，或接受預先提供的架構字串。
- 使用 JSON Schema `DRAFT_2020_12` 根據架構驗證 LLM 回應。
- 驗證失敗時重試呼叫（預設：最多重複 3 次，因此最多呼叫 4 次）。
- 在重試嘗試時，將驗證錯誤訊息加入提示詞中，以協助模型進行自我修正。
- 若回應並非模型的輸出，則會原樣回傳，不進行驗證或再次嘗試：例如工具呼叫以及 guardrail advisor 的拒絕。
  Guardrail 會以 `GuardrailRefusal.FINISH_REASON` 完成原因標記其拒絕。
  接著 `entity(…)` 會擲出帶有該拒絕內容的 `GuardrailRefusalException`，而不是在轉換時失敗。
- 不會重試因安全篩選器或模型拒絕而停止的回應，因為驗證錯誤並非其無效的原因（請參閱[完成原因類別](../chatclient/responses.md#finish-reason-categories)）。
- 累計每次驗證嘗試的權杖使用量（token usage），因此回傳的 `ChatResponse` 會回報所有重試的累積使用量，而非僅回報最後一次嘗試（請參閱[多步驟流程中的累積使用量](../chatclient/response-metadata.md#_cumulative_usage_across_multi_step_flows)）。
- 可選支援自訂的 `JsonMapper`。

有關此 advisor 背後的遞迴 advisor 機制詳細資訊，請參閱 [`StructuredOutputValidationAdvisor`](../advisors/recursive.md#structured-output-validation-advisor)。

## 與提供者原生輸出結合使用 {#_combining_with_provider_native_output}

`validateSchema()` 是*回應端*的安全防護網——它在事後攔截不良輸出並進行重試。
[`useProviderStructuredOutput()`](./native.md) 則是互補的*請求端*條件約束。
兩者可以自然地組合使用：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

這對於提供者僅部分支援原生強制執行的邊緣情況特別有用——例如 Ollama 推理模型可能會輸出純文字的推理追蹤（reasoning trace）而非 JSON。
請參閱[已知限制](./native.md#_known_limitations)。